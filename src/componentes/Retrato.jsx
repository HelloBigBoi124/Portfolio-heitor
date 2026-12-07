import { useEffect, useRef } from 'react';
import { Site } from '../motor/site.js';
import Nome from './Nome.jsx';
import Vivo from './Vivo.jsx';

// O retângulo com a foto sobe girando de baixo da tela, para no centro e flutua;
// um anel de letras gira em volta dele. O mouse inclina tudo (parallax) e dá pra girar o retângulo arrastando.
const FRASE = [['Heitor Janko', 'nome'], ['Portfolio', 'vazada']]; // [texto, estilo]; a frase dá a volta repetida
const REPETE = 2;
const CAMADAS = 8;        // folhas que formam a espessura do retângulo
const ESPESSURA = 26;     // px
const VOLTA = 26;         // segundos pro anel dar uma volta
const GIROS = 1.5;        // voltas que o retângulo dá enquanto sobe
const POR_PX = 0.0096;    // radianos por px arrastado

const FOLHAS = Array.from({ length: CAMADAS }, (_, i) => ((CAMADAS - 1 - i) / (CAMADAS - 1) - 0.5) * (ESPESSURA - 2));
const LETRAS = Array.from({ length: REPETE }, () => FRASE.flatMap(([texto, estilo]) => [...`${texto} `].map((c) => [c, estilo]))).flat();

export default function Retrato() {
    const refs = { cena: useRef(null), placa: useRef(null), anel: useRef(null), foto: useRef(null) };

    useEffect(() => {
        const cena = refs.cena.current, placa = refs.placa.current, anel = refs.anel.current, foto = refs.foto.current;
        const e = Site.estado, sobre = cena.closest('section'), lados = sobre.querySelectorAll('.sobre-lado');
        const desligar = new AbortController(), ouvir = { signal: desligar.signal };

        // ===== Anel: cada letra tem a frente e o avesso (mais apagado, visto por trás) =====
        function montarAnel() {
            const frentes = [...anel.children].filter((_, i) => i % 2 === 0);
            const larguras = frentes.map((s) => s.offsetWidth);
            const soma = larguras.reduce((a, b) => a + b, 0);
            const raio = soma / (2 * Math.PI); // o texto fecha a volta certinho
            let ate = 0;
            frentes.forEach((frente, i) => {
                const volta = (ate + larguras[i] / 2) / soma;
                const t = `translate(-50%, -50%) rotateY(${(volta * 360).toFixed(2)}deg) translateZ(${raio.toFixed(1)}px)`;
                frente.style.transform = t;
                if (frente.lastElementChild) frente.lastElementChild.angulo = volta * 2 * Math.PI;
                frente.nextElementSibling.style.transform = `${t} rotateY(180deg) scaleX(-1)`;
                ate += larguras[i];
            });
            cena.style.setProperty('--anel', `${(raio * 2).toFixed(0)}px`);
        }
        const tamanho = new ResizeObserver(montarAnel);
        tamanho.observe(placa);
        document.fonts?.ready.then(montarAnel);
        montarAnel();

        // ===== Arrastar gira o retângulo em qualquer direção; ao soltar ele volta a ficar de frente =====
        let pose = [0, 0, 0, 1];             // rotação feita com a mão (quatérnio: assim nenhuma direção trava a outra)
        let vel = [0, 0, 0], dedo = null;    // velocidade do giro (radianos por segundo) | última posição do mouse
        function girar(x, y, z) {
            const ang = Math.hypot(x, y, z);
            if (ang < 1e-6) return;
            const s = Math.sin(ang / 2) / ang, [a, b, c, d] = [x * s, y * s, z * s, Math.cos(ang / 2)], [e2, f, g, h] = pose;
            pose = [d * e2 + a * h + b * g - c * f, d * f - a * g + b * h + c * e2, d * g + a * f - b * e2 + c * h, d * h - a * e2 - b * f - c * g];
            const n = Math.hypot(...pose);
            pose = pose.map((v) => v / n);
        }
        function eixo() { // a pose como eixo x ângulo, pelo caminho mais curto até ficar de frente
            const [x, y, z, w] = pose[3] < 0 ? pose.map((v) => -v) : pose;
            const s = Math.hypot(x, y, z), r = s < 1e-6 ? 0 : 2 * Math.atan2(s, w) / s;
            return [x * r, y * r, z * r];
        }
        placa.addEventListener('pointerdown', (ev) => { dedo = [ev.clientX, ev.clientY]; vel = [0, 0, 0]; }, ouvir);
        window.addEventListener('pointermove', (ev) => { // na janela: continua girando mesmo se o mouse sair de cima
            if (!dedo) return;
            const passo = [(dedo[1] - ev.clientY) * POR_PX, (ev.clientX - dedo[0]) * POR_PX, 0];
            dedo = [ev.clientX, ev.clientY];
            girar(...passo);
            vel = vel.map((v, i) => v * 0.6 + passo[i] * 60 * 0.4);
        }, ouvir);
        const soltar = () => { dedo = null; };
        window.addEventListener('pointerup', soltar, ouvir);
        window.addEventListener('pointercancel', soltar, ouvir);

        // ===== Frame =====
        const suave = (p) => 1 - Math.pow(1 - p, 3);
        let giro = -20, antesY = 0, posto = false;
        function posicionar(agora, dt) {
            lados.forEach((l) => { l.style.transform = `translate3d(${(-e.mx * 12).toFixed(1)}px, ${(-e.my * 8).toFixed(1)}px, 0)`; });
            if (posto && e.chega < 0.001) { antesY = e.y; return; } // a foto e o anel ainda estão embaixo da tela
            posto = true;
            const t = agora / 1000, baixo = e.vh * 1.15; // distância até sair de baixo da tela
            const falta = 1 - suave(e.chega);
            const faltaAnel = 1 - suave(Math.min(1, Math.max(0, (e.chega - 0.4) / 0.6))); // o anel vem logo atrás

            let [ex, ey, ez] = eixo();
            if (!dedo) {
                const s = Math.min(dt, 32) / 1000;
                vel = [ex, ey, ez].map((r, i) => vel[i] + (-r * 26 - vel[i] * 7) * s);
                girar(vel[0] * s, vel[1] * s, vel[2] * s);
                [ex, ey, ez] = eixo();
            }
            const mao = Math.hypot(ex, ey, ez);
            giro -= dt / 1000 * 360 / VOLTA + (e.y - antesY) * 0.03; // o scroll empurra o anel
            antesY = e.y;

            placa.style.transform = `translate(-50%, -50%) translate3d(0, ${(falta * baixo + Math.sin(t * 1.1) * 9).toFixed(1)}px, 0)`
                + (mao > 0.001 ? ` rotate3d(${(ex / mao).toFixed(4)}, ${(ey / mao).toFixed(4)}, ${(ez / mao).toFixed(4)}, ${mao.toFixed(4)}rad)` : '')
                + ` rotateX(${(falta * 70 - e.my * 11).toFixed(2)}deg)`
                + ` rotateY(${(-falta * 360 * GIROS + e.mx * 20 + Math.sin(t * 0.6) * 4).toFixed(2)}deg)`
                + ` rotateZ(${(-falta * 30 + Math.sin(t * 0.8) * 1.1).toFixed(2)}deg)`;
            anel.style.transform = `translate3d(0, ${(faltaAnel * baixo + Math.sin(t * 1.1 - 0.7) * 7).toFixed(1)}px, 0)`
                + ` rotateX(${(-11 - e.my * 6).toFixed(2)}deg) rotateZ(${(-6 + e.mx * 3).toFixed(2)}deg) rotateY(${giro.toFixed(2)}deg)`;
            foto.style.transform = `translate3d(${(-e.mx * 4).toFixed(2)}%, ${(-e.my * 3).toFixed(2)}%, 0) scale(1.1)`;
        }

        if (Site.calmo) {
            e.chega = 1;
            posicionar(0, 0);
            return () => { tamanho.disconnect(); desligar.abort(); };
        }
        let perto = true;
        const vigia = new IntersectionObserver(([i]) => { perto = i.isIntersecting; }, { rootMargin: '20%' });
        vigia.observe(sobre);
        // "Heitor Janko" no início, no anel e no texto: brilha com a batida (só o que está na tela)
        const grupos = [[document.getElementById('home'), () => e.y < e.vh], [sobre, () => perto && e.chega > 0.001]]
            .map(([el, aparece]) => ({ nomes: el.getElementsByClassName('brilho'), aparece }));
        const parar = Site.aoQuadro((agora, dt) => {
            if (perto) posicionar(agora, dt);
            else antesY = e.y;
            const brilho = (Site.leve > 2 ? 0 : e.glow).toFixed(2);
            for (const g of grupos) {
                if (!g.aparece()) continue;
                for (const el of g.nomes) {
                    if (el.valor === brilho || (el.angulo !== undefined && Math.cos(el.angulo + giro * Math.PI / 180) < -0.15)) continue; // letra do anel de costas
                    el.style.opacity = el.valor = brilho;
                }
            }
        });
        return () => { tamanho.disconnect(); desligar.abort(); vigia.disconnect(); parar(); };
    }, []);

    return (
        <div ref={refs.cena} className="cena">
            <Vivo className="flutua" bate={16}>
                <div ref={refs.placa} className="placa">
                    {FOLHAS.map((z) => <i key={z} style={{ transform: `translateZ(${z}px)` }} />)}
                    <div className="verso" aria-hidden="true">HJ</div>
                    <div className="foto"><img ref={refs.foto} src="figuras/heitor.webp" width="460" height="460" alt="Heitor Janko" draggable="false" /></div>
                </div>
                <div ref={refs.anel} className="anel" aria-hidden="true">
                    {LETRAS.flatMap(([c, estilo], i) => [
                        estilo === 'nome' ? <Nome key={i}>{c}</Nome> : <span key={i} className={estilo}>{c}</span>,
                        <span key={`${i}a`} className={`${estilo} avesso`}>{c}</span>
                    ])}
                </div>
            </Vivo>
        </div>
    );
}
