import { memo, useEffect, useRef } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { HABILIDADES } from '../dados/habilidades.js';
import { limitar } from '../motor/contas.js';
import { aoMedir, Site, topo } from '../motor/site.js';
import Vivo from './Vivo.jsx';

const ICONES = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';
const NIVEIS = 32;                             // o bloco sai em dithering e fica nítido ao encaixar
const FOLHAS = Site.calmo ? [] : [5, 4, 3, 2, 1]; // folhas que formam a espessura de cada bloco

// uma máscara pra cada densidade, com a mesma matriz (Bayer 8x8) do fundo
function pontilhar(px) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const b2 = (x, y) => { x = Math.floor(x); y = Math.floor(y); return (x / 2 + y * y * 0.75) % 1; };
    c.width = c.height = px * 8;
    return Array.from({ length: NIVEIS }, (_, n) => {
        g.clearRect(0, 0, c.width, c.height);
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                if (b2(x / 4, y / 4) * 0.0625 + b2(x / 2, y / 2) * 0.25 + b2(x, y) < n / NIVEIS) g.fillRect(x * px, y * px, px, px);
            }
        }
        return `url(${c.toDataURL()})`;
    });
}

// A página trava e os blocos voam do canto inferior esquerdo até o slot de cada um
export default memo(function Habilidades() {
    const { t } = useIdioma();
    const secao = useRef(null), palco = useRef(null);

    useEffect(() => {
        if (Site.calmo) return undefined;
        const e = Site.estado, el = secao.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 2), px = Math.round(3 * dpr), pontilhado = pontilhar(px);
        const blocos = [...el.querySelectorAll('.slot')].map((slot) => ({ slot, el: slot.querySelector('.bloco'), face: slot.querySelector('.habilidade'), dx: 0, dy: 0, p: -1, nivel: -1 }));
        blocos.forEach((b) => { b.face.style.maskSize = `${px * 8 / dpr}px`; });
        let inicio = 0, cada = 1, voos = 0, lancado = 0;

        const soltar = aoMedir(({ tela }) => {
            cada = tela * 0.14; // quanto rola pra lançar cada bloco
            voos = cada * (blocos.length + 0.6);
            el.style.height = `${palco.current.offsetHeight + voos + tela * 0.15}px`;
            el.style.scrollMarginTop = `${(-voos).toFixed(0)}px`; // o link do menu chega com tudo encaixado
            inicio = topo(el);
            const pr = palco.current.getBoundingClientRect();
            blocos.forEach((b) => { // de onde cada um sai: logo fora do canto
                const r = b.slot.getBoundingClientRect();
                b.dx = -r.width * 0.8 - (r.left - pr.left + r.width / 2);
                b.dy = pr.height + r.height * 0.8 - (r.top - pr.top + r.height / 2);
            });
        });

        function voar(b, p) { // p: 0 = fora da tela, 1 = encaixado
            if (p === b.p) return;
            if (p === 1 && b.p > 0 && e.y < inicio + voos + e.vh) Site.som('appear'); // encaixou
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
        const parar = Site.aoQuadro((agora, dt) => { // cada pedaço do scroll lança um bloco
            const voo = limitar(e.y - inicio, 0, voos);
            lancado += (voo - lancado) * (1 - Math.exp(-dt / 110));
            if (Math.abs(voo - lancado) < 0.5) lancado = voo;
            blocos.forEach((b, i) => voar(b, limitar((lancado - i * cada) / (cada * 1.6))));
        });
        return () => { soltar(); parar(); };
    }, []);

    return (
        <section ref={secao} id="skills" className="habilidades">
            <div ref={palco} className="habilidades-palco">
                <Vivo como="h2" sobe bate={10}>{t('skills.title')}</Vivo>
                <ul className="habilidades-grade">
                    {HABILIDADES.map((h) => (
                        <li key={h.nome} className={h.larga ? 'slot larga' : 'slot'}>
                            <Vivo className="bloco" bate={12}>
                                {FOLHAS.map((i) => <i key={i} style={{ transform: `translateZ(${-i * 5}px)` }} />)}
                                <div className="habilidade vidro" style={{ '--icone': `url('${ICONES}${h.icone}.svg')`, '--escala': h.escala }}>
                                    <i className="icone" aria-hidden="true" />
                                    <div><strong>{h.nome}</strong><small>{h.area ? t(h.area) : 'Front-End'}</small></div>
                                </div>
                            </Vivo>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
});
