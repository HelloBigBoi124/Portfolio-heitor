import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { MUSICAS } from '../dados/musicas.js';
import { useFechar } from '../motor/useFechar.js';
import { audio, mudarVolume, pausar, tocar, useMusica } from '../motor/musica.js';
import { pausarBatida } from '../motor/site.js';
import Icone from './Icone.jsx';
import Vivo from './Vivo.jsx';

const relogio = (s) => (Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function LinhaDoTempo() {
    const { t } = useIdioma();
    const [parte, setParte] = useState(0); // de 0 a 1
    const barra = useRef(null);

    useEffect(() => { // o tempo da música só muda quando a pessoa solta
        const el = barra.current, desligar = new AbortController(), ouvir = { signal: desligar.signal };
        let arrastando = false;
        audio.addEventListener('timeupdate', () => { if (!arrastando && audio.duration) setParte(audio.currentTime / audio.duration); }, ouvir);
        el.addEventListener('input', () => { arrastando = true; }, ouvir);
        el.addEventListener('change', () => {
            if (Number.isFinite(audio.duration)) audio.currentTime = Number(el.value) * audio.duration;
            arrastando = false;
        }, ouvir);
        return () => desligar.abort();
    }, []);

    return (
        <>
            <input ref={barra} type="range" id="musica-tempo" min="0" max="1" step="0.001" value={parte} onChange={(ev) => setParte(Number(ev.target.value))} style={{ '--p': `${parte * 100}%` }} aria-label={t('player.seek')} />
            <div className="tempos"><span>{relogio(parte * audio.duration)}</span><span>{relogio(audio.duration)}</span></div>
        </>
    );
}

function Volume({ volume }) {
    const { t } = useIdioma();
    const ultimo = useRef(1);
    const mudar = (v) => { if (v > 0) ultimo.current = v; mudarVolume(v); };
    return (
        <div className="volume">
            <button type="button" id="musica-mudo" onClick={() => mudar(volume > 0 ? 0 : ultimo.current)} aria-pressed={volume === 0} aria-label={t('player.mute')}>
                <Icone nome="volume" className="v-som" /><Icone nome="mudo" className="v-mudo" />
            </button>
            <input type="range" id="musica-volume" min="0" max="1" step="0.01" value={volume} onChange={(ev) => mudar(Number(ev.target.value))} style={{ '--p': `${volume * 100}%` }} aria-label={t('player.volume')} />
        </div>
    );
}

// Fixo no canto inferior direito; o nome da música abre a lista, a linha do tempo e o volume
export default function Player(props) {
    const { t } = useIdioma();
    const { faixa, tocando, volume } = useMusica();
    const [aberto, setAberto] = useState(false);
    const caixa = useRef(null), nome = useRef(null);
    useFechar(aberto, setAberto, caixa, nome);

    return (
        <aside ref={caixa} className={`som ${aberto ? 'aberto' : ''} ${tocando ? 'tocando' : ''}`} {...props}
            onPointerEnter={() => pausarBatida('som', Infinity)} onPointerLeave={() => pausarBatida('som', 3000)}>
            <div id="som-painel" className="som-painel vidro">
                <div className="capas">
                    {MUSICAS.map((m, i) => (
                        <button key={m.titulo} type="button" className="capa foto" aria-label={`${m.titulo}, ${m.autor}`} aria-pressed={i === faixa} onClick={() => (i === faixa && tocando ? pausar() : tocar(i))}>
                            <img src={m.capa} alt="" loading="lazy" />
                        </button>
                    ))}
                </div>
                <LinhaDoTempo />
                <Volume volume={volume} />
            </div>
            <Vivo className="som-barra vidro" bate={15}>
                <i className="borda-giro" aria-hidden="true"><i /></i>
                <button ref={nome} type="button" className="som-faixa" onClick={() => setAberto(!aberto)} aria-expanded={aberto} aria-controls="som-painel"><strong>{MUSICAS[faixa].titulo}</strong><small>{MUSICAS[faixa].autor}</small></button>
                <button type="button" className="tocar" onClick={() => (tocando ? pausar() : tocar())} aria-pressed={tocando} aria-label={t('player.play')}><Icone nome="play" className="v-play" /><Icone nome="pausa" className="v-pausa" /></button>
            </Vivo>
        </aside>
    );
}
