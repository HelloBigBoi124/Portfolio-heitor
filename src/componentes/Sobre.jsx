import { memo, useEffect, useRef } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { limitar } from '../motor/contas.js';
import { aoMedir, Site, topo } from '../motor/site.js';
import Icone from './Icone.jsx';
import Letras from './Letras.jsx';
import Retrato from './Retrato.jsx';
import Vivo from './Vivo.jsx';

const AREAS = ['about.web', 'about.software', 'about.database', 'about.devops'];

// A página trava aqui: o retângulo com a foto sobe girando, e depois o texto aparece palavra por palavra
export default memo(function Sobre() {
    const { t, lang } = useIdioma();
    const secao = useRef(null), palco = useRef(null), rolo = useRef(null), palavras = useRef([]);

    useEffect(() => { palavras.current = secao.current.querySelectorAll('[data-letras] > span'); }, [lang]); // outro idioma, outras palavras

    useEffect(() => {
        if (Site.calmo) return undefined;
        const e = Site.estado, el = secao.current;
        const depoisDaFoto = el.querySelectorAll('[data-sobe="chega"]'); // só entram quando o retângulo chega
        let inicio = 0, entrada = 1, leitura = 1, sobeTexto = 0, lido = 0, chegou = null;

        const soltar = aoMedir(({ vh }) => {
            entrada = vh * 0.6; // o retângulo termina de subir
            leitura = vh * 1.4;
            sobeTexto = Math.max(0, rolo.current.offsetHeight - palco.current.clientHeight); // se o texto não cabe na tela, ele sobe enquanto aparece
            el.style.height = `${palco.current.offsetHeight + entrada + leitura}px`;
            inicio = topo(el);
        }, rolo.current);

        const parar = Site.aoQuadro((agora, dt) => {
            const k = 1 - Math.exp(-dt / 110);
            e.chega += (limitar((e.y - inicio + e.vh * 0.45) / (entrada + e.vh * 0.45)) - e.chega) * k;
            if (chegou !== e.chega > 0.6) {
                chegou = !chegou;
                depoisDaFoto.forEach((p) => p.classList.toggle('visto', chegou));
            }
            lido += (limitar((e.y - inicio - entrada) / leitura) - lido) * k;
            rolo.current.style.transform = sobeTexto ? `translate3d(0, ${(-sobeTexto * lido).toFixed(1)}px, 0)` : '';
            const ponta = lido * 1.12 * (palavras.current.length + 10); // termina um pouco antes de a página soltar
            palavras.current.forEach((p, i) => {
                const o = Math.round((0.12 + 0.88 * limitar((ponta - i) / 10)) * 50) / 50;
                if (o !== p.opaca) p.style.opacity = p.opaca = o;
            });
        });
        return () => { soltar(); parar(); };
    }, []);

    return (
        <section ref={secao} id="about" className="sobre">
            <div ref={palco} className="sobre-palco"><div ref={rolo} className="sobre-rolo">
                <div className="sobre-lado">
                    <Vivo como="h2" sobe bate={10}>{t('about.title')}</Vivo>
                    <Vivo className="vidro painel corrido" sobe="chega" bate={12}>
                        <Letras como="h3" texto="about.subtitle" />
                        <Letras texto="about.p1" />
                    </Vivo>
                    <Vivo como="a" className="botao" sobe="chega" bate={9} href="figuras/Curriculo/Currículo Heitor Carnielo Janko.pdf" target="_blank"><span>{t('about.resume')}</span><Icone nome="baixar" /></Vivo>
                </div>

                <Retrato />

                <div className="sobre-lado">
                    <Vivo className="vidro painel corrido" sobe="chega" bate={12} style={{ '--atraso': '120ms' }}>
                        <Letras texto="about.p2" />
                        <ul className="areas">{AREAS.map((a) => <Letras key={a} como="li" texto={a} />)}</ul>
                    </Vivo>
                </div>
            </div></div>
        </section>
    );
});
