import { useIdioma } from '../contextos/Idioma.jsx';
import { MUSICAS } from '../dados/musicas.js';
import Icone from './Icone.jsx';
import Vivo from './Vivo.jsx';

const REDES = [
    ['github', 'GitHub', 'https://github.com/hellobigboi124'],
    ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/heitorcjanko'],
    ['instagram', 'Instagram', 'https://instagram.com/heitorjanko']
];

// A montanha de cubos atrás é do fundo 3D
export default function Encerramento(props) {
    const { t } = useIdioma();
    return (
        <footer className="encerramento" data-link="contact" {...props}>
            <Vivo como="p" className="fecho" sobe="linhas" bate={15}><span>{t('close.l1')}</span><span>{t('close.l2')}</span><span>{t('close.l3')}</span></Vivo>
            <Vivo como="section" className="creditos vidro painel" sobe bate={12}>
                <div><h2>{t('credits.title')}</h2><p>{t('credits.music')}</p></div>
                <ul>{MUSICAS.map((m) => <li key={m.titulo}><a href={m.link} target="_blank" rel="noopener">{m.titulo}</a><small>{m.autor}</small></li>)}</ul>
            </Vivo>
            <Vivo className="rodape" bate={9}>
                <div className="redes">{REDES.map(([icone, nome, link]) => <a key={icone} href={link} target="_blank" rel="noopener" aria-label={nome}><Icone nome={icone} /></a>)}</div>
                <p>{t('footer.rights')}</p>
            </Vivo>
        </footer>
    );
}
