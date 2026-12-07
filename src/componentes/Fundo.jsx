import { useEffect, useRef } from 'react';
import { ligarFundo } from '../motor/fundo.js';

export default function Fundo() {
    const ref = useRef(null);
    useEffect(() => ligarFundo(ref.current), []);
    return <canvas ref={ref} id="fundo" aria-hidden="true" />;
}
