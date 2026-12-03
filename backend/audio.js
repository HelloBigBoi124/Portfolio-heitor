// Player + detector de batida (portado do Audio Reactive Website, sem a tremida: aqui tudo só sobe).
(() => {
    const MUSICAS = [
        { titulo: 'Restless', autor: 'Arcane & Pantherium', src: 'audio/musicas/restless-arcane-pantherium.mp3' },
        { titulo: 'Corrupted', autor: 'Danimal Cannon & Zef', src: 'audio/musicas/corrupted-danimalcannon-zef.mp3' },
        { titulo: 'Final Boss', autor: 'Nitro Fun', src: 'audio/musicas/finalboss-nitrofun.mp3' }
    ];

    // ===== Detecção de batida =====
    const BEAT_STD = 1.0;          // desvios padrão acima da média da janela
    const BEAT_RATIO = 1.15;       // mínimo acima da média (protege músicas muito constantes)
    const BEAT_RISE = 1.05;        // a energia precisa estar subindo (ignora o lado descendente)
    const BEAT_MIN_ENERGY = 0.04;  // piso absoluto (ignora silêncio)
    const BEAT_COOLDOWN = 180;     // ms entre batidas
    const HISTORY = 60;            // ~1s de histórico a 60fps

    // ===== Resposta visual =====
    const BG_GAIN = 1.5;           // ganho do brilho: batidas fortes chegam no máximo
    const BG_DECAY_MS = 250;       // quanto tempo a batida "segura"
    const BG_ATTACK_MS = 45;
    const BG_RELEASE_MS = 120;
    const LIFT_ATTACK_MS = 40;     // quão rápido a UI sobe na batida
    const LIFT_RELEASE_MS = 10;    // quão rápido acompanha a descida

    const EFEITOS = { // arquivo e volume
        appear: ['audio/appear.mp3', 1.4], // uma habilidade encaixou
        hover: ['audio/hover.mp3', 0.6]    // mouse em cima de uma habilidade, ou trocou de projeto
    };

    const MAX_VOL = 0.8;
    const FADE_OUT_MS = 300;
    const FADE_IN_MS = 500;

    const $ = (s) => document.querySelector(s);
    const audio = $('#musica');
    const titulo = $('#musica-titulo'), autor = $('#musica-autor');
    const tempo = $('#musica-tempo'), atual = $('#tempo-atual'), total = $('#tempo-total');
    const volume = $('#musica-volume'), mudo = $('#musica-mudo');
    const botoesPlay = [...document.querySelectorAll('[data-play]')];
    const capas = [...document.querySelectorAll('.capa')];
    const som = $('.som'), abrir = $('.som-faixa');
    const limitar = (n) => Math.min(1, Math.max(0, n));
    const relogio = (s) => {
        if (!Number.isFinite(s) || s < 0) s = 0;
        return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    };

    function criarDetector() {
        const hist = new Float32Array(HISTORY);
        let idx = 0, filled = 0, prev = 0, lastBeat = 0;

        // devolve 0 (sem batida) ou a força da batida (0.4 a 1)
        return (energy, now) => {
            let sum = 0;
            for (let i = 0; i < filled; i++) sum += hist[i];
            const mean = filled ? sum / filled : 0;

            let v = 0;
            for (let i = 0; i < filled; i++) v += (hist[i] - mean) ** 2;
            const std = filled ? Math.sqrt(v / filled) : 0;
            const threshold = Math.max(mean * BEAT_RATIO, mean + BEAT_STD * std);

            let strength = 0;
            if (filled > 20 && energy > threshold && energy > prev * BEAT_RISE && energy > BEAT_MIN_ENERGY && now - lastBeat > BEAT_COOLDOWN) {
                lastBeat = now;
                strength = Math.min(1, Math.max(0.4, (energy / mean - 1) / 0.5));
            }
            hist[idx] = energy;
            idx = (idx + 1) % HISTORY;
            filled = Math.min(filled + 1, HISTORY);
            prev = energy;
            return strength;
        };
    }

    // ===== Áudio -> energia do grave =====
    let ctx = null, ganho = null, analisador = null, buf = null;
    const detectar = criarDetector();

    function ligarAnalise() {
        if (ctx) { ctx.resume(); return; }
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const fonte = ctx.createMediaElementSource(audio);

        // o volume do usuário fica DEPOIS do ponto de análise: mudo não para as animações
        ganho = ctx.createGain();
        ganho.gain.value = Number(volume.value);
        fonte.connect(ganho);
        ganho.connect(ctx.destination);

        const grave = ctx.createBiquadFilter();
        grave.type = 'lowpass';
        grave.frequency.value = 150;
        grave.Q.value = 0.7;
        analisador = ctx.createAnalyser();
        analisador.fftSize = 1024;
        fonte.connect(grave);
        grave.connect(analisador);
        buf = new Float32Array(analisador.fftSize);

        for (const [nome, [src]] of Object.entries(EFEITOS)) {
            fetch(src).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => {
                const onda = b.getChannelData(0);
                sons[nome] = { b, inicio: Math.max(0, onda.findIndex((v) => Math.abs(v) > 0.02)) / b.sampleRate }; // pula o silêncio do começo do arquivo
            }).catch(() => {}); // sem o arquivo, só não toca
        }
    }

    // ===== Efeitos sonoros (só depois que a pessoa liga o som; o volume e o mudo valem pra eles também) =====
    const sons = {}, tocou = {};
    Site.som = (nome) => {
        if (!sons[nome] || ctx.currentTime - tocou[nome] < 0.04) return;
        tocou[nome] = ctx.currentTime;
        const fonte = ctx.createBufferSource(), g = ctx.createGain();
        fonte.buffer = sons[nome].b;
        g.gain.value = EFEITOS[nome][1];
        fonte.connect(g);
        g.connect(ganho);
        fonte.start(0, sons[nome].inicio);
    };
    let mx = -1, my = -1;
    document.addEventListener('pointerover', (ev) => {
        if (ev.pointerType !== 'mouse' || (ev.clientX === mx && ev.clientY === my)) return; // foi o bloco que pulou na batida, não o mouse
        const alvo = ev.target.closest('.pousou');
        if (alvo && !alvo.contains(ev.relatedTarget)) Site.som('hover');
    });
    document.addEventListener('pointermove', (ev) => { mx = ev.clientX; my = ev.clientY; }, { passive: true });

    let env = 0, lift = 0, glow = 0;
    Site.aoQuadro((agora, dt) => {
        if (analisador && !audio.paused) {
            analisador.getFloatTimeDomainData(buf);
            let soma = 0;
            for (let i = 0; i < buf.length; i++) soma += buf[i] * buf[i];
            const forca = detectar(Math.sqrt(soma / buf.length), agora);
            if (forca > 0 && audio.volume >= MAX_VOL * 0.9) env = Math.max(env, forca); // ignora batidas durante o fade
        }
        env *= Math.exp(-dt / BG_DECAY_MS);
        lift += (env - lift) * (1 - Math.exp(-dt / (env > lift ? LIFT_ATTACK_MS : LIFT_RELEASE_MS)));
        glow += (env - glow) * (1 - Math.exp(-dt / (env > glow ? BG_ATTACK_MS : BG_RELEASE_MS)));
        Site.estado.lift = Site.calmo || lift < 0.005 ? 0 : lift;
        Site.estado.glow = Site.calmo || glow < 0.005 ? 0 : Math.min(1, glow * BG_GAIN);
    });

    // ===== Fade do volume =====
    let fadeId = 0;
    function fade(para, ms) {
        return new Promise((resolve) => {
            const id = ++fadeId, de = audio.volume, t0 = performance.now();
            const passo = (agora) => {
                if (id !== fadeId) return resolve(false); // outro fade começou, cancela este
                const p = limitar((agora - t0) / ms);
                audio.volume = limitar(de + (para - de) * p);
                if (p < 1) requestAnimationFrame(passo);
                else resolve(true);
            };
            requestAnimationFrame(passo);
        });
    }

    // ===== Troca de música =====
    let indice = 0, vez = 0;
    function pintarFaixa() {
        const m = MUSICAS[indice];
        titulo.textContent = m.titulo;
        autor.textContent = m.autor;
        capas.forEach((c, i) => c.setAttribute('aria-pressed', i === indice));
    }

    async function tocar(i, reiniciar) {
        const minha = ++vez;
        if (!audio.paused && reiniciar) {
            if (!await fade(0, FADE_OUT_MS) || minha !== vez) return;
            audio.pause();
        }
        indice = i;
        pintarFaixa();
        if (reiniciar || !audio.getAttribute('src')) {
            audio.src = MUSICAS[i].src;
            audio.volume = 0;
        }
        ligarAnalise();
        try { await audio.play(); } catch (err) { return; } // navegador bloqueou ou a música foi trocada
        if (minha === vez) fade(MAX_VOL, FADE_IN_MS);
    }

    async function pausar() {
        const minha = ++vez;
        if (await fade(0, FADE_OUT_MS) && minha === vez) audio.pause();
    }

    botoesPlay.forEach((b) => b.addEventListener('click', () => (audio.paused ? tocar(indice, false) : pausar())));
    capas.forEach((c, i) => c.addEventListener('click', () => {
        if (i === indice && !audio.paused) pausar();
        else tocar(i, i !== indice);
    }));

    // o nome da música abre a lista, a linha do tempo e o volume
    const abrirPainel = (aberto) => {
        som.classList.toggle('aberto', aberto);
        abrir.setAttribute('aria-expanded', aberto);
    };
    abrir.addEventListener('click', () => abrirPainel(!som.classList.contains('aberto')));
    document.addEventListener('pointerdown', (ev) => { if (!som.contains(ev.target)) abrirPainel(false); });
    window.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Escape' || !som.classList.contains('aberto')) return;
        abrirPainel(false);
        abrir.focus();
    });

    const sincronizar = () => {
        const tocando = !audio.paused;
        document.documentElement.classList.toggle('tocando', tocando);
        botoesPlay.forEach((b) => b.setAttribute('aria-pressed', tocando));
    };
    ['play', 'pause', 'ended'].forEach((ev) => audio.addEventListener(ev, sincronizar));

    // ===== Linha do tempo (o tempo só muda quando você solta) =====
    let arrastando = false;
    const pintarTempo = (r) => {
        tempo.style.setProperty('--p', `${r * 100}%`);
        atual.textContent = relogio(r * (audio.duration || 0));
        total.textContent = relogio(audio.duration);
    };
    tempo.addEventListener('input', () => { arrastando = true; pintarTempo(Number(tempo.value)); });
    tempo.addEventListener('change', () => {
        if (Number.isFinite(audio.duration)) audio.currentTime = Number(tempo.value) * audio.duration;
        arrastando = false;
    });
    audio.addEventListener('timeupdate', () => {
        if (arrastando || !audio.duration) return;
        const r = audio.currentTime / audio.duration;
        tempo.value = r;
        pintarTempo(r);
    });

    // ===== Volume =====
    let ultimo = 1;
    const aplicarVolume = (v) => {
        if (v > 0) ultimo = v;
        volume.value = v;
        volume.style.setProperty('--p', `${v * 100}%`);
        mudo.setAttribute('aria-pressed', v === 0);
        if (ganho) ganho.gain.setTargetAtTime(v, ctx.currentTime, 0.015);
    };
    volume.addEventListener('input', () => aplicarVolume(Number(volume.value)));
    mudo.addEventListener('click', () => aplicarVolume(Number(volume.value) > 0 ? 0 : ultimo));

    pintarFaixa();
    aplicarVolume(1);

    // usado pela abertura: deixa a primeira música carregada no ponto certo antes do clique
    Site.musica = {
        audio,
        preparar(segundo) {
            audio.volume = 0;
            audio.preload = 'auto';
            audio.src = MUSICAS[0].src;
            audio.currentTime = segundo;
        },
        tocar: () => tocar(0, false),
        soltar() { audio.removeAttribute('src'); audio.load(); }
    };
})();
