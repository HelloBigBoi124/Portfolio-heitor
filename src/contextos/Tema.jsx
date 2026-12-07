import { createContext, useContext, useState } from 'react';
import { flushSync } from 'react-dom';
import { PALETAS } from '../dados/paletas.js';
import { corSalva, pintar } from '../motor/cores.js';
import { Site } from '../motor/site.js';

const Tema = createContext(null);
export const useTema = () => useContext(Tema); // { claro, paleta, trocarTema, trocarPaleta }

export function TemaProvider({ children }) {
    const [cor, setCor] = useState(corSalva);

    function mudar(nova) {
        const aplicar = () => { pintar(nova); flushSync(() => setCor(nova)); };
        if (document.startViewTransition && !Site.calmo) document.startViewTransition(aplicar);
        else aplicar();
    }
    const trocarTema = () => {
        localStorage.setItem('tema', cor.claro ? 'escuro' : 'claro');
        mudar({ ...cor, claro: !cor.claro });
    };
    const trocarPaleta = (paleta) => {
        localStorage.setItem('paleta', PALETAS[paleta].nome);
        mudar({ ...cor, paleta });
    };

    return <Tema value={{ ...cor, trocarTema, trocarPaleta }}>{children}</Tema>;
}
