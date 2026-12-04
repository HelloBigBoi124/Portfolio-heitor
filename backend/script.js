// Núcleo da página: um único loop de animação, parallax, fade-up, carrossel travado e menu.
const Site = window.Site = {
    calmo: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    // y = scroll em px | telas = scroll em alturas de tela (suavizado) | mx, my = mouse de -1 a 1 (suavizado)
    // chega = quanto o retângulo da foto já subiu | fim = quanto a montanha já subiu | lift, glow = batida da música (0 a 1)
    estado: { y: 0, vh: window.innerHeight, telas: 1, mx: 0, my: 0, chega: 0, fim: 0, lift: 0, glow: 0 },
    som() {}, // audio.js troca por quem toca os efeitos
    quadros: [],
    aoQuadro(fn) { this.quadros.push(fn); },
    // modo leve, pra quem não acompanha: 1 = fundo com menos pixels | 2 = e vidro sem borrado | 3 = e sem brilho no nome, fundo a 30 quadros
    leve: 0,
    aliviar(nivel) {
        this.leve = nivel;
        document.documentElement.classList.toggle('sem-vidro', nivel > 1);
    },
    // o brilho do nome é um elemento à parte: na batida só a opacidade dele muda, sem redesenhar o texto
    brilhar(el) {
        const b = document.createElement('i');
        b.className = 'brilho';
        b.dataset.t = el.textContent;
        b.setAttribute('aria-hidden', 'true');
        el.append(b);
    }
};

(() => {
    const raiz = document.documentElement;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const e = Site.estado;

    if (Site.calmo) raiz.classList.add('calmo');

    // ===== Modo claro / escuro e paleta de cores =====
    const suave = (troca) => {
        if (document.startViewTransition && !Site.calmo) document.startViewTransition(troca);
        else troca();
    };
    const temas = $$('.tema'), caixaPaletas = $('.paletas');
    const quadrados = Paleta.lista.map((p, i) => {
        const b = document.createElement('button'), n = p.cores.length;
        b.type = 'button';
        b.title = p.nome;
        b.setAttribute('aria-label', p.nome);
        b.style.background = `linear-gradient(135deg, ${p.cores.map((c, j) => `${c} ${j / n * 100}% ${(j + 1) / n * 100}%`).join(', ')})`;
        b.addEventListener('click', () => suave(() => { Paleta.trocar(i); marcar(); }));
        caixaPaletas.append(b);
        return b;
    });
    function marcar() {
        temas.forEach((b) => b.setAttribute('aria-pressed', raiz.classList.contains('modo-claro')));
        quadrados.forEach((b, i) => b.setAttribute('aria-pressed', i === Paleta.atual));
    }
    temas.forEach((b) => b.addEventListener('click', () => suave(() => {
        localStorage.setItem('tema', raiz.classList.toggle('modo-claro') ? 'claro' : 'escuro');
        Paleta.pintar();
        marcar();
    })));
    marcar();

    // ===== Menu: a bolinha do canto mostra as opções uma por uma =====
    const nav = $('.nav'), botaoMenu = $('#menu-botao'), menu = $('#menu');
    const fundoPagina = [$('main'), $('.encerramento')];
    const abrirMenu = (aberto) => {
        if (aberto === menu.classList.contains('aberto')) return;
        menu.classList.toggle('aberto', aberto);
        raiz.classList.toggle('menu-aberto', aberto);           // com o menu aberto a página não rola
        fundoPagina.forEach((el) => { el.inert = aberto; });    // nem pelo Tab
        botaoMenu.setAttribute('aria-expanded', aberto);
        if (!aberto) requestAnimationFrame(medir);
    };
    botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
    menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) abrirMenu(false); });
    document.addEventListener('pointerdown', (ev) => { if (!nav.contains(ev.target)) abrirMenu(false); });
    window.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Escape' || !menu.classList.contains('aberto')) return;
        abrirMenu(false);
        botaoMenu.focus();
    });

    // o endereço não guarda a seção clicada: recarregar a página sempre recomeça do topo
    window.addEventListener('hashchange', () => history.replaceState(null, '', location.pathname + location.search));

    // ===== Fade-up ao descer, fade-down ao subir =====
    // Passou da linha (18% acima da base da tela): entra. Voltou pra baixo dela: desce e some.
    const observador = new IntersectionObserver((itens) => {
        itens.forEach((i) => i.target.classList.toggle('visto', i.isIntersecting));
    }, { rootMargin: '99999px 0px -18% 0px' }); // a margem de cima mantém visível tudo que já passou
    const depoisDaFoto = Site.calmo ? [] : $$('[data-sobe="chega"]'); // no Sobre, os textos só entram quando o retângulo chega
    $$('[data-sobe], .fecho').forEach((el) => { if (!el.closest('#home') && !depoisDaFoto.includes(el)) observador.observe(el); });

    // o hero entra quando a abertura termina
    let abrindo = true;
    document.addEventListener('abriu', () => {
        abrindo = false;
        e.telas = window.scrollY / e.vh;
        $$('#home [data-sobe]').forEach((el) => el.classList.add('visto'));
    });

    // ===== Sobre: as palavras aparecem conforme o scroll =====
    let palavras = [];
    function dividirTexto() {
        palavras = [];
        if (Site.calmo) return;
        $$('[data-letras]').forEach((el) => {
            const partes = el.textContent.split(' ').map((p) => {
                const s = document.createElement('span');
                s.textContent = p;
                if (/^(Heitor|Janko)/.test(p)) { s.className = 'nome'; Site.brilhar(s); }
                palavras.push({ el: s, o: -1 });
                return s;
            });
            el.replaceChildren(...partes.flatMap((s, i) => (i ? [' ', s] : [s])));
        });
    }
    dividirTexto();
    document.addEventListener('idioma', dividirTexto);

    // ===== Habilidades: blocos 3D que voam do canto inferior esquerdo até o slot =====
    const NIVEIS = 32;     // o bloco sai em dithering e fica nítido ao encaixar
    const FOLHAS = 5;      // folhas que formam a espessura de cada bloco
    const habilidades = $('#skills'), habPalco = $('.habilidades-palco');
    const blocos = $$('.slot').map((slot) => ({ slot, el: $('.bloco', slot), face: $('.habilidade', slot), dx: 0, dy: 0, p: -1, nivel: -1 }));
    const pontilhado = []; // uma máscara pra cada densidade, com a mesma matriz (Bayer 8x8) do fundo
    if (!Site.calmo) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2), px = Math.round(3 * dpr);
        const c = document.createElement('canvas'), g = c.getContext('2d');
        const b2 = (x, y) => { x = Math.floor(x); y = Math.floor(y); return (x / 2 + y * y * 0.75) % 1; };
        c.width = c.height = px * 8;
        for (let n = 0; n < NIVEIS; n++) {
            g.clearRect(0, 0, c.width, c.height);
            for (let y = 0; y < 8; y++) {
                for (let x = 0; x < 8; x++) {
                    if (b2(x / 4, y / 4) * 0.0625 + b2(x / 2, y / 2) * 0.25 + b2(x, y) < n / NIVEIS) g.fillRect(x * px, y * px, px, px);
                }
            }
            pontilhado.push(`url(${c.toDataURL()})`);
        }
        blocos.forEach((b) => {
            b.face.style.maskSize = `${px * 8 / dpr}px`;
            for (let i = 1; i <= FOLHAS; i++) {
                const folha = document.createElement('i');
                folha.style.transform = `translateZ(${-i * 5}px)`;
                b.el.prepend(folha);
            }
        });
    }
    function voar(b, p) { // p: 0 = fora da tela, 1 = encaixado
        if (p === b.p) return;
        if (p === 1 && b.p > 0 && e.y < topoHab + voos + e.vh) Site.som('appear'); // encaixou
        b.p = p;
        b.slot.classList.toggle('voando', p > 0 && p < 1);
        b.slot.classList.toggle('pousou', p === 1);
        const falta = (n) => Math.pow(1 - p, n); // sobe primeiro, atravessa depois: o caminho sai curvo
        b.el.style.transform = p === 1 ? '' : `perspective(1300px) translate3d(${(b.dx * falta(2.2)).toFixed(1)}px, ${(b.dy * falta(3.2)).toFixed(1)}px, ${(Math.sin(Math.PI * p) * 240).toFixed(1)}px)`
            + ` rotateX(${(falta(1.7) * 75).toFixed(1)}deg) rotateY(${(falta(1.7) * -230).toFixed(1)}deg) rotateZ(${(falta(1.7) * -50).toFixed(1)}deg)`;
        const nivel = Math.round(limitar(0.3 + p * 0.8) * NIVEIS);
        if (nivel !== b.nivel) {
            b.nivel = nivel;
            b.face.style.maskImage = nivel < NIVEIS ? pontilhado[nivel] : '';
        }
    }

    // ===== Link da seção atual =====
    const links = $$('#menu a[href^="#"]');
    const secoes = new IntersectionObserver((itens) => {
        itens.forEach((i) => {
            if (!i.isIntersecting) return;
            links.forEach((a) => {
                if (a.hash === `#${i.target.dataset.link || i.target.id}`) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const s = $(a.hash); if (s) secoes.observe(s); });
    $$('[data-link]').forEach((s) => secoes.observe(s)); // seções sem link próprio: Experiência conta como Sobre, o fim da página como Contato

    // ===== Elementos que sobem com a batida (data-beat = px na batida mais forte) =====
    const naTela = new Set();
    const vigia = new IntersectionObserver((itens) => {
        itens.forEach((i) => {
            i.target.style.willChange = i.isIntersecting ? 'translate' : ''; // camada própria: pular não redesenha o texto e as sombras
            if (i.isIntersecting) naTela.add(i.target);
            else { naTela.delete(i.target); i.target.style.translate = ''; }
        });
    }, { rootMargin: '60px' });
    $$('[data-beat]').forEach((el) => {
        el.beat = parseFloat(el.dataset.beat) || 15;
        el.noContato = !!el.closest('#contact');
        vigia.observe(el);
    });

    // o contato para de pular enquanto a pessoa usa; volta depois de 10 segundos sem interação
    const PAUSA = 10000;
    const contato = $('#contact');
    let pausadoAte = 0, pulo = 1;
    const usou = () => { pausadoAte = performance.now() + PAUSA; };
    ['pointerdown', 'focusin', 'input', 'keydown'].forEach((tipo) => contato.addEventListener(tipo, usou));
    contato.addEventListener('pointermove', () => { if (performance.now() < pausadoAte) usou(); }, { passive: true });

    // ===== Medidas (só mudam quando o layout muda) =====
    const sobre = $('#about'), sobrePalco = $('.sobre-palco'), sobreRolo = $('.sobre-rolo');
    const experiencia = $('#experience'), expPalco = $('.exp-palco'), expRolo = $('.exp-rolo');
    const partes = $$('.parte').map((el) => ({ el, p: -1, sobe: 0 })); // na ordem em que aparecem
    const contatoPalco = $('.contato-palco');
    const projetos = $('#projects'), palco = $('.projetos-palco');
    const trilho = $('.trilho');
    const cartoes = $$('.projeto', trilho).map((el) => ({ el, sombra: $('.sombra', el) }));
    const FATIA = 360 / cartoes.length; // graus de cada projeto no cilindro
    const GIRO_SOZINHO = 0.2;           // projetos por segundo enquanto ninguém rolou
    const contador = $('#projeto-atual');
    const barra = $('.progresso i');
    const camadas = $$('[data-par], [data-mouse]').map((el) => ({
        el, par: parseFloat(el.dataset.par) || 0, mouse: parseFloat(el.dataset.mouse) || 0, centro: 0, alt: 0, hero: !!el.closest('#home')
    }));
    let topoSobre = 0, entrada = 0, leitura = 0, sobeTexto = 0, lido = 0, chegou = false;
    let topoExp = 0, cadaParte = 0, mostrado = 0, subiuExp = 0;
    let topoHab = 0, cada = 0, voos = 0, lancado = 0;
    let topoProjetos = 0, giros = 0, folga = 0, segura = 0, passo = 0, sobra = 0, raio = 0, x = 0, fimProjetos = 0;
    let base = 0; // projeto que está de frente antes do scroll começar (o cilindro gira sozinho até lá)

    // As seções travadas mudam de altura junto com a janela. Sem isto, minimizar ou redimensionar jogava a pessoa em outra seção.
    const trechos = $$('main > section, footer');
    let larg = 0, alt = 0, lugar = null, devolvido = -1;
    function guardarLugar() {
        if (raiz.clientWidth !== larg || raiz.clientHeight !== alt || Math.abs(window.scrollY - devolvido) < 2) return; // quem mexeu foi a janela, não a pessoa
        devolvido = -1;
        for (const el of trechos) {
            const r = el.getBoundingClientRect();
            if (r.bottom <= alt / 2) continue;
            const travada = r.top <= 0 && r.bottom >= alt && r.height > alt;
            lugar = { el, travada, parte: travada ? -r.top / (r.height - alt) : (alt / 2 - r.top) / r.height };
            return;
        }
    }
    function voltarAoLugar() {
        if (!lugar) return;
        const r = lugar.el.getBoundingClientRect();
        const desce = lugar.travada ? r.top + lugar.parte * (r.height - alt) : r.top + lugar.parte * r.height - alt / 2;
        window.scrollTo({ top: window.scrollY + desce, behavior: 'instant' });
        devolvido = window.scrollY;
    }
    window.addEventListener('scroll', guardarLugar, { passive: true });

    const topo = (el) => el.getBoundingClientRect().top + window.scrollY;
    function medir() {
        if (raiz.classList.contains('menu-aberto')) return; // sem a barra de rolagem a largura engana
        const w = raiz.clientWidth, h = raiz.clientHeight; // no celular não mudam quando a barra do navegador some
        if (w < 200 || h < 200) { larg = 0; return; }      // janela minimizada: espera ela voltar
        const mudou = w !== larg || h !== alt;
        larg = w;
        alt = e.vh = h;

        // as seções travadas ganham a altura do que falta rolar dentro delas
        if (!Site.calmo) {
            entrada = e.vh * 0.6; // o retângulo termina de subir
            leitura = e.vh * 1.4;
            sobeTexto = Math.max(0, sobreRolo.offsetHeight - sobrePalco.clientHeight); // se o texto não cabe na tela, ele sobe enquanto aparece
            sobre.style.height = `${sobrePalco.offsetHeight + entrada + leitura}px`;
            topoSobre = topo(sobre);

            const tela = Math.max(640, e.vh);
            cadaParte = tela * 0.3; // quanto rola pra aparecer cada parte da experiência
            experiencia.style.height = `${expPalco.offsetHeight + cadaParte * (partes.length + 0.5)}px`;
            topoExp = topo(experiencia);
            const naoCabe = Math.max(0, expRolo.offsetHeight - expPalco.clientHeight), beirada = parseFloat(getComputedStyle(expRolo).paddingBottom);
            partes.forEach((p) => { p.sobe = limitar(p.el.offsetTop + p.el.offsetHeight + beirada - expPalco.clientHeight, 0, naoCabe); }); // onde a lista precisa estar pra parte caber na tela

            const altContato = contatoPalco.offsetHeight;
            contatoPalco.style.top = `${Math.min(0, e.vh - altContato)}px`; // maior que a tela: só segura quando chega no fim dele
            contato.style.height = `${altContato + tela * 0.5}px`;

            folga = tela * 0.25;         // a página trava e o cilindro ainda gira sozinho
            segura = tela * 0.32;        // quanto cada projeto fica parado de frente
            passo = segura + tela * 0.36; // + o giro até o próximo
            giros = passo * (cartoes.length - 1) + segura;
            sobra = folga + giros + folga; // no fim ele volta a girar sozinho, como no começo
            projetos.style.height = `${palco.offsetHeight + sobra}px`;
            raio = (cartoes[0].el.offsetWidth * 1.04) / 2 / Math.tan(Math.PI / cartoes.length);
            cartoes.forEach((c, i) => { c.el.style.transform = `rotateY(${i * FATIA}deg) translateZ(${raio.toFixed(1)}px)`; });

            cada = tela * 0.14; // quanto rola pra lançar cada bloco
            voos = cada * (blocos.length + 0.6);
            habilidades.style.height = `${habPalco.offsetHeight + voos + tela * 0.15}px`;
            habilidades.style.scrollMarginTop = `${(-voos).toFixed(0)}px`; // o link do menu chega com tudo encaixado
            topoHab = topo(habilidades);
            const pr = habPalco.getBoundingClientRect();
            blocos.forEach((b) => { // de onde cada um sai: logo fora do canto inferior esquerdo
                const r = b.slot.getBoundingClientRect();
                b.dx = -r.width * 0.8 - (r.left - pr.left + r.width / 2);
                b.dy = pr.height + r.height * 0.8 - (r.top - pr.top + r.height / 2);
            });
        }
        topoProjetos = topo(projetos);
        fimProjetos = topoProjetos + (Site.calmo ? projetos.offsetHeight - e.vh : folga + giros);

        camadas.forEach((c) => {
            const antes = c.el.style.transform;
            c.el.style.transform = 'none';
            const r = c.el.getBoundingClientRect();
            c.el.style.transform = antes;
            c.alt = r.height;
            c.centro = r.top + window.scrollY + r.height / 2;
        });
        if (mudou) voltarAoLugar();
    }
    new ResizeObserver(medir).observe(document.body);
    [trilho, sobreRolo, expRolo, contatoPalco].forEach((el) => new ResizeObserver(medir).observe(el));
    window.addEventListener('resize', medir);
    window.addEventListener('load', medir);
    if (document.fonts) document.fonts.ready.then(medir);
    medir();

    // Tab dentro do carrossel: leva a página até o cartão focado
    // (só com Tab de verdade: ao voltar pra janela o navegador devolve o foco pro último link clicado, e isso puxava a página pros projetos)
    let tab = false;
    window.addEventListener('keydown', (ev) => { tab = ev.key === 'Tab' && !ev.altKey && !ev.ctrlKey; }, true);
    ['keyup', 'pointerdown', 'blur'].forEach((tipo) => window.addEventListener(tipo, () => { tab = false; }));
    trilho.addEventListener('focusin', (ev) => {
        const cartao = ev.target.closest('.projeto');
        if (!cartao || Site.calmo || !tab) return;
        base = Math.round(base / cartoes.length) * cartoes.length; // no teclado a ordem é sempre a da lista
        const alvo = folga + cartoes.findIndex((c) => c.el === cartao) * passo + segura / 2;
        requestAnimationFrame(() => window.scrollTo({ top: topoProjetos + alvo, behavior: 'smooth' })); // depois do scroll do próprio navegador
    });

    // Projetos no celular: arrastar o dedo na horizontal gira o cilindro.
    // Quem manda na posição continua sendo o scroll, então o dedo só leva a página até o ponto certo.
    let dedo = null, encaixa = null, andado = 0; // andado = quantos projetos já passaram (0 = o primeiro)
    const rolagem = (a) => { // posição do scroll que deixa o cilindro em "a"
        const n = Math.floor(a), f = a - n;
        let de = 0, ate = 1;
        if (f < 0.001) return topoProjetos + folga + n * passo + segura / 2;
        for (let i = 0; i < 18; i++) {
            const p = (de + ate) / 2;
            if (p * p * p * (p * (p * 6 - 15) + 10) < f) de = p;
            else ate = p;
        }
        return topoProjetos + folga + n * passo + segura + de * (passo - segura);
    };
    const levar = (a, behavior = 'instant') => window.scrollTo({ top: rolagem(a), behavior });
    palco.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'mouse' || !ev.isPrimary || Site.calmo) return;
        const presa = e.y >= topoProjetos - 2 && e.y <= topoProjetos + sobra + 2;
        dedo = { x: ev.clientX, y: ev.clientY, antes: ev.clientX, hora: ev.timeStamp, vel: 0, de: andado, em: andado, gira: false, presa };
    });
    window.addEventListener('pointermove', (ev) => {
        if (!dedo || !ev.isPrimary) return;
        const dx = ev.clientX - dedo.x;
        if (!dedo.gira) {
            if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(ev.clientY - dedo.y)) return;
            dedo.gira = true;
            dedo.x = ev.clientX; // começa daqui, sem pulo
        }
        dedo.vel = dedo.vel * 0.4 + (ev.clientX - dedo.antes) / Math.max(1, ev.timeStamp - dedo.hora) * 0.6; // px por ms
        dedo.antes = ev.clientX;
        dedo.hora = ev.timeStamp;
        dedo.em = limitar(dedo.de - (ev.clientX - dedo.x) / cartoes[0].el.offsetWidth, 0, cartoes.length - 1);
        if (dedo.presa) levar(dedo.em);
    }, { passive: true });
    window.addEventListener('pointerup', (ev) => {
        if (dedo && dedo.gira) {
            const rapido = Math.abs(dedo.vel) > 0.25 && ev.timeStamp - dedo.hora < 80;
            const para = rapido ? (dedo.vel < 0 ? Math.ceil(dedo.em) : Math.floor(dedo.em)) : Math.round(dedo.em + Math.sign(dedo.em - dedo.de) * 0.25); // um quarto de cartão já passa
            if (dedo.presa) encaixa = { em: dedo.em, para };
            else levar(para, 'smooth');
        }
        dedo = null;
    });
    window.addEventListener('pointercancel', () => { // o navegador assumiu: é scroll vertical
        if (dedo && dedo.gira && dedo.presa) encaixa = { em: dedo.em, para: Math.round(dedo.em) };
        dedo = null;
    });
    ['pointerdown', 'wheel', 'keydown'].forEach((tipo) => window.addEventListener(tipo, () => { encaixa = null; }, { passive: true, capture: true }));

    experiencia.addEventListener('focusin', (ev) => { // Tab num certificado que ainda não apareceu
        const i = partes.findIndex((p) => p.el.contains(ev.target));
        if (i >= 0 && tab && !Site.calmo) requestAnimationFrame(() => window.scrollTo({ top: topoExp + cadaParte * (i + 1), behavior: 'smooth' }));
    });

    // ===== Mouse (parallax) =====
    let alvoX = 0, alvoY = 0;
    window.addEventListener('pointermove', (ev) => {
        if (ev.pointerType === 'touch') return;
        alvoX = ev.clientX / window.innerWidth * 2 - 1;
        alvoY = ev.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });

    // ===== Loop =====
    let virou = 0;
    let ultimoLift = -1, indice = -1, aberto = null, numero = 1;
    Site.aoQuadro((agora, dt) => {
        const y = window.scrollY;
        e.y = y;
        const k = 1 - Math.exp(-dt / 110);
        if (!abrindo && y > 8) raiz.classList.add('rolou'); // some com o "role para baixo"
        if (Math.abs(y - virou) > 14) { // no celular, EN/PT e o tema somem ao descer e voltam ao subir
            raiz.classList.toggle('descendo', y > virou && y > 60);
            virou = y;
        }

        const subiu = limitar((y - fimProjetos) / (e.vh * 0.8)); // a montanha aparece quando os projetos acabam
        e.fim += (subiu - e.fim) * (Site.calmo ? 1 : k);
        if (!Site.calmo) {
            e.telas += ((abrindo ? 1 : y / e.vh) - e.telas) * k; // na abertura a luz do fundo fica baixa
            e.mx += ((abrindo ? 0 : alvoX) - e.mx) * k * 0.6;
            e.my += ((abrindo ? 0 : alvoY) - e.my) * k * 0.6;

            for (const c of camadas) {
                const meio = c.hero ? y : y + e.vh / 2 - c.centro;
                if (Math.abs(y + e.vh / 2 - c.centro) > e.vh + c.alt) continue;
                c.el.style.transform = `translate3d(${(-e.mx * c.mouse).toFixed(2)}px, ${(meio * c.par - e.my * c.mouse * 0.7).toFixed(2)}px, 0)`;
            }

            // sobre: o retângulo sobe, e depois o texto aparece palavra por palavra
            e.chega += (limitar((y - topoSobre + e.vh * 0.45) / (entrada + e.vh * 0.45)) - e.chega) * k;
            if (chegou !== e.chega > 0.6) {
                chegou = !chegou;
                depoisDaFoto.forEach((el) => el.classList.toggle('visto', chegou));
            }
            lido += (limitar((y - topoSobre - entrada) / leitura) - lido) * k;
            sobreRolo.style.transform = sobeTexto ? `translate3d(0, ${(-sobeTexto * lido).toFixed(1)}px, 0)` : '';
            const ponta = lido * 1.12 * (palavras.length + 10); // termina um pouco antes de a página soltar
            palavras.forEach((p, i) => {
                const o = Math.round((0.12 + 0.88 * limitar((ponta - i) / 10)) * 50) / 50;
                if (o !== p.o) p.el.style.opacity = p.o = o;
            });

            // experiência: cada pedaço do scroll traz uma parte; se não couber tudo na tela, a lista sobe junto
            mostrado += (limitar((y - topoExp) / cadaParte + 0.35, 0, partes.length) - mostrado) * k;
            let sobe = 0;
            partes.forEach((parte, i) => {
                const p = Math.round(limitar((mostrado - i) / 0.85) * 500) / 500, f = Math.pow(1 - p, 2);
                sobe += (parte.sobe - sobe) * (1 - f);
                if (p === parte.p) return;
                parte.p = p;
                parte.el.style.opacity = p;
                parte.el.style.visibility = p ? '' : 'hidden';
                parte.el.style.transform = p === 1 ? '' : `perspective(1200px) translate3d(0, ${(f * 110).toFixed(1)}px, 0) rotateX(${(f * -32).toFixed(2)}deg)`;
            });
            if (sobe !== subiuExp) expRolo.style.transform = `translate3d(0, ${(-(subiuExp = sobe)).toFixed(1)}px, 0)`;

            // habilidades: cada pedaço do scroll lança um bloco
            const voo = limitar(y - topoHab, 0, voos);
            lancado += (voo - lancado) * k;
            if (Math.abs(voo - lancado) < 0.5) lancado = voo;
            blocos.forEach((b, i) => voar(b, limitar((lancado - i * cada) / (cada * 1.6))));

            // projetos: o cilindro gira sozinho até o scroll chegar; daí ele para em cada projeto e passa pro próximo
            if (encaixa) { // soltou o dedo: desliza até o projeto
                encaixa.em += (encaixa.para - encaixa.em) * (1 - Math.exp(-dt / 95));
                if (Math.abs(encaixa.para - encaixa.em) < 0.002) encaixa.em = encaixa.para;
                levar(encaixa.em);
            }
            const alvo = limitar((encaixa ? window.scrollY : y) - topoProjetos, 0, sobra); // ler o scroll de novo custa caro
            x += (alvo - x) * (1 - Math.exp(-dt / 90));
            if (Math.abs(alvo - x) < 0.1 || encaixa || (dedo && dedo.gira && dedo.presa)) x = alvo; // colado no dedo
            if (encaixa && encaixa.em === encaixa.para) encaixa = null;
            const total = cartoes.length;
            const rolado = limitar(x - folga, 0, giros), n = Math.min(total - 1, Math.floor(rolado / passo));
            const p = limitar((rolado - n * passo - segura) / (passo - segura));
            const andou = n + p * p * p * (p * (p * 6 - 15) + 10); // quantos projetos já passaram
            andado = andou;
            if (y > topoProjetos - e.vh && y < topoProjetos + sobra + e.vh) {
                const sozinho = alvo < folga || alvo > folga + giros;
                if (sozinho) base += dt / 1000 * GIRO_SOZINHO;
                else base += (Math.round(base) - base) * (1 - Math.exp(-dt / 260));

                const giro = base + andou;
                trilho.style.transform = `translateZ(${(-raio).toFixed(1)}px) rotateY(${(-giro * FATIA).toFixed(3)}deg)`;
                cartoes.forEach((c, i) => {
                    const frente = Math.cos((i - giro) * FATIA * Math.PI / 180); // 1 = de frente, -1 = do outro lado
                    c.sombra.style.opacity = (limitar((1 - frente) * 0.75, 0, 0.86)).toFixed(3);
                });
                barra.style.transform = `scaleX(${limitar(rolado / giros).toFixed(4)})`;

                const perto = Math.round(giro), novo = ((perto % total) + total) % total;
                if (novo !== indice) {
                    indice = novo;
                    cartoes.forEach((c, i) => c.el.classList.toggle('atual', i === novo));
                }
                if (numero !== Math.round(andou) + 1) {
                    contador.textContent = numero = Math.round(andou) + 1;
                    Site.som('hover');
                }
                const parado = !sozinho && Math.abs(giro - perto) < 0.07 ? novo : -1; // parou de frente: mostra os detalhes
                if (parado !== aberto) {
                    aberto = parado;
                    cartoes.forEach((c, i) => c.el.classList.toggle('aberto', i === parado));
                }
            }

            // batida: só sobe, sem tremer
            const puloAlvo = performance.now() < pausadoAte ? 0 : 1, puloAntes = pulo;
            pulo = Math.abs(puloAlvo - pulo) < 0.01 ? puloAlvo : pulo + (puloAlvo - pulo) * k;
            if (e.lift !== ultimoLift || pulo !== puloAntes) {
                ultimoLift = e.lift;
                naTela.forEach((el) => {
                    const sobe = e.lift * el.beat * (el.noContato ? pulo : 1);
                    el.style.translate = sobe ? `0 ${(-sobe).toFixed(2)}px` : '';
                });
            }
        }
    });

    // ===== Modo leve: a cada 2 segundos vê se a página está lenta e corta o que pesa, um nível por vez =====
    const LENTO = 22; // ms por quadro (abaixo de uns 45 quadros por segundo)
    let vigiando = false, quadros = 0, lentos = 0, soma = 0, comeco = 0;
    document.addEventListener('abriu', () => setTimeout(() => { vigiando = Site.leve === 0; }, 3000));
    function vigiar(ms) {
        if (!vigiando || ms > 1000) return; // a aba estava escondida
        quadros++; soma += ms;
        if (ms > LENTO) lentos++;
        if (soma < 2000) return;
        const media = soma / quadros, lenta = lentos > quadros * 0.4;
        quadros = lentos = soma = 0;
        if (!lenta) return;
        if (!comeco) comeco = media;
        if (Site.leve < 3) return Site.aliviar(Site.leve + 1);
        vigiando = false;
        if ([comeco, media].every((m) => Math.abs(m - 33.3) < 1.5)) Site.aliviar(1); // cravado em 30 quadros do começo ao fim: é a economia de bateria do aparelho, então o visual volta
    }

    // fotos dos projetos: ficam prontas, uma por vez, antes de a pessoa chegar lá (senão dá um tranco na primeira passada)
    const fotos = new IntersectionObserver(([i]) => {
        if (!i.isIntersecting) return;
        fotos.disconnect();
        $$('img', trilho).reduce((antes, img) => antes.then(() => { img.loading = 'eager'; return img.decode(); }).catch(() => {}), Promise.resolve());
    }, { rootMargin: '0px 0px 250% 0px' });
    fotos.observe(projetos);

    let antes = performance.now();
    const loop = (agora) => {
        const dt = Math.min(100, agora - antes);
        vigiar(agora - antes);
        antes = agora;
        for (const fn of Site.quadros) fn(agora, dt);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
})();
