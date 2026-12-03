// Abertura: pergunta do áudio -> boas-vindas -> tela 100% branca, junto com o drop da música -> a página aparece.
(() => {
    const DROP = 96.12;   // segundo exato do drop (1:36)
    const TROCA = 300;    // a pergunta sai
    const OLA = 3000;     // "Bem-vindo" na tela
    const CLAREIA = 250;  // fade-in do branco
    const REVELA = 2000;  // fade-out do branco, mostrando a página
    const ESPERA = 6000;  // se a música não carregar nesse tempo, segue sem ela

    const branco = TROCA + OLA, pagina = branco + CLAREIA, fim = pagina + REVELA;
    const inicio = DROP - pagina / 1000; // a música começa aqui pra cair no drop quando a tela fica 100% branca

    const raiz = document.documentElement;
    const tela = document.getElementById('abertura');
    const ola = tela.querySelector('.ola span'), luz = tela.querySelector('.luz');
    const resto = [...document.querySelectorAll('.nav, main, footer, .som')];
    const { audio, preparar, tocar, soltar } = Site.musica;

    history.scrollRestoration = 'manual'; // recarregar a página recomeça do topo
    resto.forEach((el) => { el.inert = true; });
    preparar(inicio);
    requestAnimationFrame(() => tela.classList.add('pronta'));

    function abrir() {
        raiz.classList.remove('abrindo');
        resto.forEach((el) => { el.inert = false; });
        document.dispatchEvent(new Event('abriu'));
    }

    function entrar(comAudio) {
        let t0 = performance.now(), aberta = false;
        tela.classList.add('entrou');
        ola.textContent = t('intro.welcome');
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
            luz.style.opacity = ms < pagina ? Math.max(0, (ms - branco) / CLAREIA) : Math.max(0, 1 - (ms - pagina) / REVELA);
            if (ms >= pagina && !aberta) { aberta = true; abrir(); }
            if (ms >= fim) tela.remove();
            else requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
    }

    tela.querySelectorAll('[data-entrar]').forEach((b) => {
        b.addEventListener('click', () => { if (!tela.classList.contains('entrou')) entrar(b.dataset.entrar === 'com'); });
    });
})();
