import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { audio, preparar, soltar, tocar } from '../motor/musica.js';
import Ajustes from './Ajustes.jsx';
import Icone from './Icone.jsx';
import Vivo from './Vivo.jsx';

// Abertura: pergunta do áudio -> boas-vindas -> tela 100% branca, junto com o drop da música -> a página aparece.
const DROP = 96.12;   // segundo exato do drop (1:36)
const TROCA = 300;    // a pergunta sai
const OLA = 3000;     // "Bem-vindo" na tela
const CLAREIA = 250;  // fade-in do branco
const REVELA = 2000;  // fade-out do branco, mostrando a página
const ESPERA = 6000;  // se a música não carregar nesse tempo, segue sem ela

const branco = TROCA + OLA, pagina = branco + CLAREIA, fim = pagina + REVELA;
const inicio = DROP - pagina / 1000; // a música começa aqui pra cair no drop quando a tela fica 100% branca

export default function Abertura({ aoAbrir, aoTerminar }) {
    const { t } = useIdioma();
    const [etapa, setEtapa] = useState(''); // '' -> pronta -> entrou
    const luz = useRef(null);

    useEffect(() => {
        preparar(inicio);
        const id = requestAnimationFrame(() => setEtapa('pronta'));
        return () => cancelAnimationFrame(id);
    }, []);

    function entrar(comAudio) {
        if (etapa === 'entrou') return;
        setEtapa('entrou');
        let t0 = performance.now(), aberta = false;
        if (comAudio) tocar();
        else soltar();

        // com áudio, o relógio da abertura é a própria música: nunca sai de sincronia
        const relogio = (agora) => {
            if (!comAudio) return agora - t0;
            if (audio.currentTime <= inicio && agora - t0 > ESPERA) { comAudio = false; t0 = agora; }
            return Math.max(0, (audio.currentTime - inicio) * 1000);
        };
        const passo = (agora) => {
            const ms = relogio(agora);
            luz.current.style.opacity = ms < pagina ? Math.max(0, (ms - branco) / CLAREIA) : Math.max(0, 1 - (ms - pagina) / REVELA);
            if (ms >= pagina && !aberta) { aberta = true; aoAbrir(); }
            if (ms >= fim) aoTerminar();
            else requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
    }

    return (
        <div className={`abertura ${etapa && 'pronta'} ${etapa === 'entrou' ? 'entrou' : ''}`} role="dialog" aria-modal="true" aria-labelledby="abertura-titulo">
            <Ajustes />
            <div className="pergunta">
                <h2 id="abertura-titulo">{t('intro.title')}</h2>
                <p>{t('intro.text')}</p>
                <div className="acoes">
                    <div className="opcao">
                        <button type="button" className="botao cheio" onClick={() => entrar(true)} aria-describedby="aviso-com"><span>{t('intro.on')}</span><Icone nome="volume" /></button>
                        <small id="aviso-com">{t('intro.onHint')}</small>
                    </div>
                    <div className="opcao">
                        <button type="button" className="botao" onClick={() => entrar(false)} aria-describedby="aviso-sem"><span>{t('intro.off')}</span><Icone nome="mudo" /></button>
                        <small id="aviso-sem">{t('intro.offHint')}</small>
                    </div>
                </div>
            </div>
            <p className="ola" role="status"><Vivo como="span" bate={15}>{etapa === 'entrou' && t('intro.welcome')}</Vivo></p>
            <i ref={luz} className="luz" />
        </div>
    );
}
