// Toca as músicas e acha a batida (portado do Audio Reactive Website, sem a tremida: aqui tudo só sobe).
import { useSyncExternalStore } from 'react';
import { MUSICAS } from '../dados/musicas.js';
import { limitar } from './contas.js';
import { Site } from './site.js';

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

export const audio = new Audio();
audio.loop = true;
audio.preload = 'none';

// ===== O que os componentes mostram =====
let estado = { faixa: 0, tocando: false, volume: 1 };
const ouvintes = new Set();
function mudar(novo) {
    estado = { ...estado, ...novo };
    ouvintes.forEach((fn) => fn());
}
const assinar = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
export const useMusica = () => useSyncExternalStore(assinar, () => estado);

['play', 'pause', 'ended'].forEach((ev) => audio.addEventListener(ev, () => mudar({ tocando: !audio.paused })));

// ===== Detector de batida =====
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
    ganho.gain.value = estado.volume;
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

// ===== Tocar, pausar e trocar de música =====
let vez = 0;
export async function tocar(faixa = estado.faixa) {
    const minha = ++vez, trocou = faixa !== estado.faixa;
    if (!audio.paused && trocou) {
        if (!await fade(0, FADE_OUT_MS) || minha !== vez) return;
        audio.pause();
    }
    mudar({ faixa });
    if (trocou) acerto?.abort();
    if (trocou || !audio.getAttribute('src')) {
        audio.src = MUSICAS[faixa].src;
        audio.volume = 0;
    }
    ligarAnalise();
    try { await audio.play(); } catch { return; } // navegador bloqueou ou a música foi trocada
    if (minha === vez) fade(MAX_VOL, FADE_IN_MS);
}

export async function pausar() {
    const minha = ++vez;
    if (await fade(0, FADE_OUT_MS) && minha === vez) audio.pause();
}

export function mudarVolume(volume) {
    mudar({ volume });
    if (ganho) ganho.gain.setTargetAtTime(volume, ctx.currentTime, 0.015);
}

// usado pela abertura: deixa a primeira música carregada no ponto certo antes do clique.
// Alguns celulares só carregam a música depois do clique e ignoram o tempo marcado antes disso:
// o #t= no endereço e o acerto quando ela carrega garantem que ela comece no ponto certo.
let acerto = null;
export function preparar(segundo) {
    acerto?.abort();
    acerto = new AbortController();
    audio.volume = 0;
    audio.preload = 'auto';
    audio.src = `${MUSICAS[0].src}#t=${segundo.toFixed(2)}`;
    const acertar = () => { if (audio.currentTime < segundo - 0.5) audio.currentTime = segundo; };
    ['loadedmetadata', 'canplay', 'playing'].forEach((ev) => audio.addEventListener(ev, acertar, { signal: acerto.signal }));
    audio.addEventListener('timeupdate', () => { if (audio.currentTime >= segundo - 0.5) acerto.abort(); }, { signal: acerto.signal }); // chegou: para de acertar
    try { audio.currentTime = segundo; } catch { /* ainda sem a música: o acerto resolve */ }
}
export function soltar() {
    acerto?.abort();
    audio.removeAttribute('src');
    audio.load();
}
