import { useEffect } from 'react';

// Um clique fora da caixa ou a tecla Esc fecha o que estiver aberto; com Esc o foco volta pro botão
export function useFechar(aberto, mudar, caixa, botao) {
    useEffect(() => {
        if (!aberto) return undefined;
        const desligar = new AbortController(), ouvir = { signal: desligar.signal };
        document.addEventListener('pointerdown', (ev) => { if (!caixa.current.contains(ev.target)) mudar(false); }, ouvir);
        window.addEventListener('keydown', (ev) => {
            if (ev.key !== 'Escape') return;
            mudar(false);
            botao.current.focus();
        }, ouvir);
        return () => desligar.abort();
    }, [aberto, mudar, caixa, botao]);
}
