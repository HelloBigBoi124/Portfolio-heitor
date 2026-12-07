// Núcleo das animações: um único loop de quadros, as medidas da página, a batida e o modo leve.
// Fica fora do estado do React de propósito: redesenhar componentes 60 vezes por segundo travaria o site.
import { limitar } from './contas.js';

const raiz = document.documentElement;

export const Site = {
    calmo: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    // y = scroll em px | telas = scroll em alturas de tela (suavizado) | mx, my = mouse de -1 a 1 (suavizado)
    // chega = quanto o retângulo da foto já subiu | fim = quanto a montanha já subiu | lift, glow = batida da música (0 a 1)
    estado: { y: 0, vh: window.innerHeight, telas: 1, mx: 0, my: 0, chega: 0, fim: 0, lift: 0, glow: 0, aberta: false, fimProjetos: Infinity },
    tab: false, // a pessoa está andando com a tecla Tab
    som() {},   // musica.js troca por quem toca os efeitos

    // cada função roda a cada quadro e recebe (agora, ms desde o último quadro); devolve como desligar
    quadros: [],
    aoQuadro(fn) {
        this.quadros.push(fn);
        return () => { this.quadros = this.quadros.filter((f) => f !== fn); };
    },

    // modo leve, pra quem não acompanha: 1 = fundo com menos pixels | 2 = e vidro sem borrado | 3 = e sem brilho no nome, fundo a 30 quadros
    leve: 0,
    aliviar(nivel) {
        this.leve = nivel;
        raiz.classList.toggle('sem-vidro', nivel > 1);
    },

    // a abertura terminou: a página aparece
    abrir() {
        raiz.classList.remove('abrindo');
        e.aberta = true;
        e.telas = window.scrollY / e.vh;
        setTimeout(() => { vigiando = Site.leve === 0; }, 3000);
    }
};
const e = Site.estado;

if (Site.calmo) raiz.classList.add('calmo');
history.scrollRestoration = 'manual'; // recarregar a página recomeça do topo
// o endereço não guarda a seção clicada, pelo mesmo motivo
window.addEventListener('hashchange', () => history.replaceState(null, '', location.pathname + location.search));

// ===== Medidas: cada seção travada calcula a própria altura, de cima pra baixo, e só quando o layout muda =====
let medidas = [], larg = 0, alt = 0, lugar = null, devolvido = -1;
const mudouTamanho = new ResizeObserver(medir);

// fn recebe { vh, tela } (altura da janela, e a mesma com mínimo de 640); "el" também avisa quando muda de tamanho
export function aoMedir(fn, el) {
    medidas.push(fn);
    if (el) mudouTamanho.observe(el);
    return () => {
        medidas = medidas.filter((f) => f !== fn);
        if (el) mudouTamanho.unobserve(el);
    };
}

export const topo = (el) => el.getBoundingClientRect().top + window.scrollY;

export function medir() {
    if (raiz.classList.contains('menu-aberto')) return; // sem a barra de rolagem a largura engana
    const w = raiz.clientWidth, h = raiz.clientHeight;  // no celular não mudam quando a barra do navegador some
    if (w < 200 || h < 200) { larg = 0; return; }       // janela minimizada: espera ela voltar
    const mudou = w !== larg || h !== alt;
    larg = w;
    alt = e.vh = h;
    for (const fn of medidas) fn({ vh: h, tela: Math.max(640, h) });
    if (mudou) voltarAoLugar();
}

// As seções travadas mudam de altura junto com a janela. Sem isto, minimizar ou redimensionar jogava a pessoa em outra seção.
function guardarLugar() {
    if (raiz.clientWidth !== larg || raiz.clientHeight !== alt || Math.abs(window.scrollY - devolvido) < 2) return; // quem mexeu foi a janela, não a pessoa
    devolvido = -1;
    for (const el of document.querySelectorAll('main > section, footer')) {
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
window.addEventListener('resize', medir);
window.addEventListener('load', medir);
mudouTamanho.observe(document.body);
document.fonts?.ready.then(medir);

// só conta Tab de verdade: ao voltar pra janela o navegador devolve o foco pro último link clicado, e isso puxava a página
window.addEventListener('keydown', (ev) => { Site.tab = ev.key === 'Tab' && !ev.altKey && !ev.ctrlKey; }, true);
['keyup', 'pointerdown', 'blur'].forEach((tipo) => window.addEventListener(tipo, () => { Site.tab = false; }));

// ===== Fade-up ao descer, fade-down ao subir =====
// Passou da linha (18% acima da base da tela): entra. Voltou pra baixo dela: desce e some.
const entradas = new IntersectionObserver((itens) => {
    itens.forEach((i) => i.target.classList.toggle('visto', i.isIntersecting));
}, { rootMargin: '99999px 0px -18% 0px' }); // a margem de cima mantém visível tudo que já passou
export function aparecer(el) {
    entradas.observe(el);
    return () => entradas.unobserve(el);
}

// ===== Elementos que sobem com a batida (px = quanto sobe na batida mais forte) =====
const naTela = new Map();
const vigia = new IntersectionObserver((itens) => {
    itens.forEach((i) => {
        i.target.style.willChange = i.isIntersecting ? 'translate' : ''; // camada própria: pular não redesenha o texto e as sombras
        if (i.isIntersecting) naTela.set(i.target, i.target.closest('#contact') ? pausas.contato : i.target.closest('.som') ? pausas.som : null);
        else { naTela.delete(i.target); i.target.style.translate = ''; }
    });
}, { rootMargin: '60px' });
export function pular(el, px) {
    el.beat = px;
    vigia.observe(el);
    return () => { vigia.unobserve(el); naTela.delete(el); };
}

// Partes que param de pular: o contato enquanto a pessoa usa (volta depois de 10 segundos sem interação),
// e a música com o mouse em cima (volta 3 segundos depois que ele sai)
const pausas = { contato: { ate: 0, pulo: 1 }, som: { ate: 0, pulo: 1 } };
let ultimoLift = -1;
export const pausarBatida = (grupo, ms) => { pausas[grupo].ate = performance.now() + ms; };
export const usouContato = () => pausarBatida('contato', 10000);
export const mexeuNoContato = () => { if (performance.now() < pausas.contato.ate) usouContato(); };

function baterNaTela(k) { // só sobe, sem tremer
    let mudou = e.lift !== ultimoLift;
    const agora = performance.now();
    for (const g of Object.values(pausas)) {
        const alvo = agora < g.ate ? 0 : 1, antes = g.pulo;
        g.pulo = Math.abs(alvo - g.pulo) < 0.01 ? alvo : g.pulo + (alvo - g.pulo) * k;
        if (g.pulo !== antes) mudou = true;
    }
    if (!mudou) return;
    ultimoLift = e.lift;
    naTela.forEach((pausa, el) => {
        const sobe = e.lift * el.beat * (pausa ? pausa.pulo : 1);
        el.style.translate = sobe ? `0 ${(-sobe).toFixed(2)}px` : '';
    });
}

// ===== Mouse (parallax) =====
let alvoX = 0, alvoY = 0;
window.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'touch') return;
    alvoX = ev.clientX / window.innerWidth * 2 - 1;
    alvoY = ev.clientY / window.innerHeight * 2 - 1;
}, { passive: true });

// ===== Modo leve: a cada 2 segundos vê se a página está lenta e corta o que pesa, um nível por vez =====
const LENTO = 22; // ms por quadro (abaixo de uns 45 quadros por segundo)
let vigiando = false, quadros = 0, lentos = 0, soma = 0, comeco = 0;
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

// ===== Loop =====
let virou = 0;
function nucleo(dt) {
    const y = e.y = window.scrollY;
    const k = 1 - Math.exp(-dt / 110);
    if (e.aberta && y > 8) raiz.classList.add('rolou'); // some com o "role para baixo"
    if (Math.abs(y - virou) > 14) { // no celular, EN/PT e o tema somem ao descer e voltam ao subir
        raiz.classList.toggle('descendo', y > virou && y > 60);
        virou = y;
    }
    const subiu = limitar((y - e.fimProjetos) / (e.vh * 0.8)); // a montanha aparece quando os projetos acabam
    e.fim += (subiu - e.fim) * (Site.calmo ? 1 : k);
    if (Site.calmo) return;
    e.telas += ((e.aberta ? y / e.vh : 1) - e.telas) * k; // na abertura a luz do fundo fica baixa
    e.mx += ((e.aberta ? alvoX : 0) - e.mx) * k * 0.6;
    e.my += ((e.aberta ? alvoY : 0) - e.my) * k * 0.6;
    baterNaTela(k);
}

let antes = performance.now();
function loop(agora) {
    const dt = Math.min(100, agora - antes);
    vigiar(agora - antes);
    antes = agora;
    nucleo(dt);
    for (const fn of Site.quadros) fn(agora, dt);
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (import.meta.hot) import.meta.hot.dispose(() => location.reload()); // este arquivo não troca a quente
if (import.meta.env.DEV) window.Site = Site;
