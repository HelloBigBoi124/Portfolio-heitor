import { useEffect, useRef } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { aoMedir, Site } from '../motor/site.js';
import Icone from './Icone.jsx';
import Nome from './Nome.jsx';
import Vivo from './Vivo.jsx';

const PARALLAX = -0.12; // quanto o nome anda junto com o scroll
const MOUSE = 10;       // e com o mouse (px)

export default function Hero({ aberta }) {
    const { t } = useIdioma();
    const nome = useRef(null);

    useEffect(() => {
        if (Site.calmo) return undefined;
        const el = nome.current, e = Site.estado;
        let fim = 0;
        const soltar = aoMedir(({ vh }) => { fim = el.parentElement.offsetHeight + vh / 2; });
        const parar = Site.aoQuadro(() => {
            if (e.y > fim) return;
            el.style.transform = `translate3d(${(-e.mx * MOUSE).toFixed(2)}px, ${(e.y * PARALLAX - e.my * MOUSE * 0.7).toFixed(2)}px, 0)`;
        });
        return () => { soltar(); parar(); };
    }, []);

    return (
        <section id="home" className="hero">
            <div ref={nome} className="hero-nome">
                {/* entra quando a abertura termina */}
                <div data-sobe="" className={aberta ? 'visto' : undefined}>
                    <Vivo como="h1" bate={15}><Nome>Heitor</Nome> <br /><Nome>Janko</Nome></Vivo>
                    <Vivo como="p" bate={15}>{t('hero.role')}</Vivo>
                </div>
            </div>
            <a className="role" href="#about"><span>{t('hero.scroll')}</span><Icone nome="desce" /></a>
        </section>
    );
}
