import { memo, useEffect, useRef } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { CERTIFICADOS, PERCURSO } from '../dados/experiencia.js';
import { limitar } from '../motor/contas.js';
import { aoMedir, Site, topo } from '../motor/site.js';
import Icone from './Icone.jsx';
import Vivo from './Vivo.jsx';

const Parte = (props) => <Vivo como="li" className="parte vidro painel" bate={12} {...props} />;

// A página trava e cada parte aparece conforme o scroll
export default memo(function Experiencia() {
    const { t } = useIdioma();
    const secao = useRef(null), palco = useRef(null), rolo = useRef(null);
    const irPara = useRef(null);

    useEffect(() => {
        if (Site.calmo) return undefined;
        const e = Site.estado, el = secao.current;
        const partes = [...el.querySelectorAll('.parte')].map((li) => ({ el: li, p: -1, sobe: 0 })); // na ordem em que aparecem
        let inicio = 0, cada = 1, mostrado = 0, subiu = 0;

        const soltar = aoMedir(({ tela }) => {
            cada = tela * 0.3; // quanto rola pra aparecer cada parte
            el.style.height = `${palco.current.offsetHeight + cada * (partes.length + 0.5)}px`;
            inicio = topo(el);
            const visivel = palco.current.clientHeight, naoCabe = Math.max(0, rolo.current.offsetHeight - visivel);
            const beirada = parseFloat(getComputedStyle(rolo.current).paddingBottom);
            partes.forEach((p) => { p.sobe = limitar(p.el.offsetTop + p.el.offsetHeight + beirada - visivel, 0, naoCabe); }); // onde a lista precisa estar pra parte caber na tela
        }, rolo.current);

        const parar = Site.aoQuadro((agora, dt) => { // se não couber tudo na tela, a lista sobe junto
            mostrado += (limitar((e.y - inicio) / cada + 0.35, 0, partes.length) - mostrado) * (1 - Math.exp(-dt / 110));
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
            if (sobe !== subiu) rolo.current.style.transform = `translate3d(0, ${(-(subiu = sobe)).toFixed(1)}px, 0)`;
        });

        irPara.current = (alvo) => { // Tab num certificado que ainda não apareceu
            const i = partes.findIndex((p) => p.el.contains(alvo));
            if (i >= 0 && Site.tab) requestAnimationFrame(() => window.scrollTo({ top: inicio + cada * (i + 1), behavior: 'smooth' }));
        };
        return () => { soltar(); parar(); irPara.current = null; };
    }, []);

    return (
        <section ref={secao} id="experience" className="experiencia" data-link="about" onFocus={(ev) => irPara.current?.(ev.target)}>
            <div ref={palco} className="exp-palco"><div ref={rolo} className="exp-rolo">
                <Vivo como="h2" sobe bate={10}>{t('exp.title')}</Vivo>
                <ol className="percurso">
                    {PERCURSO.map((id) => (
                        <Parte key={id}>
                            <small>{t(`exp.${id}Date`)}</small>
                            <div><h3>{t(`exp.${id}`)}</h3><small>{t(`exp.${id}At`)}</small></div>
                            <p>{t(`exp.${id}Text`)}</p>
                        </Parte>
                    ))}
                </ol>
                <ul className="certificados">
                    {CERTIFICADOS.map((c) => (
                        <Parte key={c.nome}><a href={c.link} target="_blank" rel="noopener"><span>{c.nome}</span><Icone nome="seta" /></a><small>{t(c.data)}</small></Parte>
                    ))}
                    <Parte><span>{t('exp.english')}</span><small>Duolingo Score 115</small></Parte>
                </ul>
            </div></div>
        </section>
    );
});
