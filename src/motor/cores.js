// Pinta o site: transforma uma paleta nas cores do CSS e do fundo 3D.
import { PALETAS } from '../dados/paletas.js';

const raiz = document.documentElement;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luz = (c) => c.reduce((soma, v, i) => soma + Math.pow(v / 255, 2.2) * [0.2126, 0.7152, 0.0722][i], 0);
const misturar = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p));

function montar(hexes) {
    const cores = hexes.map(rgb);
    if (luz(cores[0]) > luz(cores[cores.length - 1])) cores.reverse(); // da mais escura pra mais clara
    const escuro = luz(cores[0]) < 0.02 ? cores.shift() : misturar(cores[0], [0, 0, 0], 0.84);
    const ultima = cores[cores.length - 1];
    const claro = luz(ultima) > 0.8 ? cores.pop() : misturar(ultima, [255, 255, 255], 0.8);
    return { escuro, claro, cores };
}

export const Cores = { fundo: null, tons: null }; // de 0 a 1, usadas pelo fundo 3D

export function pintar({ paleta, claro: modoClaro }) {
    const { escuro, claro, cores } = montar(PALETAS[paleta].cores);
    const tons = cores.length ? (modoClaro ? cores.reverse() : cores) : [modoClaro ? escuro : claro]; // da mais apagada pra mais forte contra o fundo
    const foto = cores.length ? misturar(tons[tons.length >> 1], [255, 255, 255], 0.76) : claro; // parte clara das fotos
    const vars = { escuro, claro, foto, forte: tons[tons.length - 1], meio: tons[tons.length >> 1], fraca: tons[0] };
    for (const nome in vars) raiz.style.setProperty(`--${nome}-n`, vars[nome].join(' '));
    raiz.classList.toggle('modo-claro', modoClaro);
    const cor = (c, a = 1) => `rgb(${c.join(' ')} / ${a})`; // borda que gira em volta da música: as cores da paleta em roda
    raiz.style.setProperty('--giro', tons.length > 1 ? [...tons, tons[0]].map((c) => cor(c)).join(', ') : `${cor(tons[0])}, ${cor(tons[0], 0.08)} 35%, ${cor(tons[0], 0.08)} 65%, ${cor(tons[0])}`);
    Cores.fundo = (modoClaro ? claro : escuro).map((v) => v / 255);
    Cores.tons = tons.map((c) => c.map((v) => v / 255));
    document.querySelector('meta[name="theme-color"]').content = `rgb(${(modoClaro ? claro : escuro).join(',')})`;
}

export const corSalva = {
    paleta: Math.max(0, PALETAS.findIndex((p) => p.nome === localStorage.getItem('paleta'))),
    claro: localStorage.getItem('tema') === 'claro' // o padrão é escuro
};
pintar(corSalva); // antes de a página aparecer
