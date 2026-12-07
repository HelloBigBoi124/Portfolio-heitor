import { createContext, useContext, useLayoutEffect, useState } from 'react';
import { textos } from '../dados/textos.js';

const Idioma = createContext(null);
export const useIdioma = () => useContext(Idioma); // { lang, t, trocar }: t('chave') devolve o texto no idioma atual

export function IdiomaProvider({ children }) {
    const [lang, setLang] = useState(() => (localStorage.getItem('lang') === 'pt' ? 'pt' : 'en'));
    const t = (chave) => textos[lang][chave] || textos.en[chave] || chave;

    useLayoutEffect(() => {
        localStorage.setItem('lang', lang);
        document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
        document.title = t('meta.title');
        document.querySelector('meta[name="description"]').content = t('meta.description');
    }, [lang]);

    return <Idioma value={{ lang, t, trocar: () => setLang(lang === 'en' ? 'pt' : 'en') }}>{children}</Idioma>;
}
