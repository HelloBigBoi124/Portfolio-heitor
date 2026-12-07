import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { useTema } from '../contextos/Tema.jsx';
import { PALETAS } from '../dados/paletas.js';
import { useFechar } from '../motor/useFechar.js';
import Ajustes from './Ajustes.jsx';

const LINKS = ['home', 'about', 'skills', 'projects', 'contact'];
const listras = (cores) => `linear-gradient(135deg, ${cores.map((c, i) => `${c} ${i / cores.length * 100}% ${(i + 1) / cores.length * 100}%`).join(', ')})`;

// Uma bolinha no canto; as opções aparecem uma por uma
export default function Menu({ aberto, mudar, ...resto }) {
    const { t } = useIdioma();
    const { paleta, trocarPaleta } = useTema();
    const [atual, setAtual] = useState('home');
    const nav = useRef(null), botao = useRef(null);

    useEffect(() => { // link da seção que está na tela
        const secoes = new IntersectionObserver((itens) => {
            itens.forEach((i) => { if (i.isIntersecting) setAtual(i.target.dataset.link || i.target.id); });
        }, { rootMargin: '-45% 0px -50% 0px' });
        document.querySelectorAll('main > section, [data-link]').forEach((s) => secoes.observe(s)); // data-link: seções sem link próprio
        return () => secoes.disconnect();
    }, []);

    useFechar(aberto, mudar, nav, botao);

    return (
        <nav ref={nav} className="nav" {...resto}>
            <Ajustes />
            <button ref={botao} type="button" id="menu-botao" className="vidro" onClick={() => mudar(!aberto)} aria-expanded={aberto} aria-controls="menu" aria-label={t('hero.menu')}><i /><i /><i /></button>
            <div id="menu" className={aberto ? 'menu aberto' : 'menu'}>
                {LINKS.map((id) => <a key={id} href={`#${id}`} onClick={() => mudar(false)} aria-current={id === atual || undefined}>{t(`nav.${id}`)}</a>)}
                <div className="paletas" role="group" aria-label={t('nav.palette')}>
                    {PALETAS.map((p, i) => <button key={p.nome} type="button" title={p.nome} aria-label={p.nome} aria-pressed={i === paleta} style={{ background: listras(p.cores) }} onClick={() => trocarPaleta(i)} />)}
                </div>
            </div>
        </nav>
    );
}
