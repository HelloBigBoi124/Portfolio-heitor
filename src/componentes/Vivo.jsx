import { useEffect, useRef } from 'react';
import { aparecer, pular, Site } from '../motor/site.js';

// Um elemento que reage à página.
//   bate: quantos px ele sobe na batida mais forte da música
//   sobe: entra subindo quando chega na tela ("chega" = quem manda é a seção Sobre; "linhas" = cada linha de dentro entra sozinha)
export default function Vivo({ como: Como = 'div', bate, sobe, ...resto }) {
    const ref = useRef(null);
    useEffect(() => (bate ? pular(ref.current, bate) : undefined), [bate]);
    useEffect(() => (sobe && (sobe !== 'chega' || Site.calmo) ? aparecer(ref.current) : undefined), [sobe]);
    return <Como ref={ref} data-sobe={sobe === 'linhas' ? undefined : sobe === true ? '' : sobe} {...resto} />;
}
