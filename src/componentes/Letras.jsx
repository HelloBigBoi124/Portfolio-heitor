import { Fragment } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { Site } from '../motor/site.js';
import Nome from './Nome.jsx';

// Texto separado em palavras, que a seção Sobre vai revelando conforme o scroll
export default function Letras({ como: Como = 'p', texto }) {
    const { t } = useIdioma();
    if (Site.calmo) return <Como>{t(texto)}</Como>;
    return (
        <Como data-letras="">
            {t(texto).split(' ').map((p, i) => (
                <Fragment key={i}>{i > 0 && ' '}{/^(Heitor|Janko)/.test(p) ? <Nome>{p}</Nome> : <span>{p}</span>}</Fragment>
            ))}
        </Como>
    );
}
