import { useIdioma } from '../contextos/Idioma.jsx';
import { useTema } from '../contextos/Tema.jsx';
import Icone from './Icone.jsx';

// EN/PT e modo claro/escuro
export default function Ajustes() {
    const { lang, t, trocar } = useIdioma();
    const { claro, trocarTema } = useTema();
    return (
        <div className="ajustes vidro">
            <button type="button" className="lang-toggle" onClick={trocar} aria-label={t('lang.switchLabel')} title={t('lang.switchLabel')}>
                {['en', 'pt'].map((l) => <span key={l} className={l === lang ? 'active' : undefined}>{l.toUpperCase()}</span>)}
            </button>
            <button type="button" className="tema" onClick={trocarTema} aria-label={t('theme.light')} aria-pressed={claro}>
                <Icone nome="sol" className="v-sol" /><Icone nome="lua" className="v-lua" />
            </button>
        </div>
    );
}
