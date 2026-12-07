// Projetos: o cilindro que gira com o scroll, com o dedo ou sozinho. Devolve como desligar.
import { limitar } from './contas.js';
import { aoMedir, Site, topo } from './site.js';

const GIRO_SOZINHO = 0.2; // projetos por segundo enquanto ninguém rolou
const curva = (p) => p * p * p * (p * (p * 6 - 15) + 10);

export function ligarCilindro(secao) {
    const e = Site.estado;
    const palco = secao.querySelector('.projetos-palco'), trilho = secao.querySelector('.trilho');
    const contador = secao.querySelector('#projeto-atual'), barra = secao.querySelector('.progresso i');
    const cartoes = [...trilho.children].map((el) => ({ el, sombra: el.querySelector('.sombra') }));
    const total = cartoes.length, fatia = 360 / total; // graus de cada projeto
    const desligar = new AbortController(), ouvir = { passive: true, signal: desligar.signal };

    // fotos: ficam prontas, uma por vez, antes de a pessoa chegar lá (senão dá um tranco na primeira passada)
    const fotos = new IntersectionObserver(([i]) => {
        if (!i.isIntersecting) return;
        fotos.disconnect();
        [...trilho.querySelectorAll('img')].reduce((antes, img) => antes.then(() => { img.loading = 'eager'; return img.decode(); }).catch(() => {}), Promise.resolve());
    }, { rootMargin: '0px 0px 250% 0px' });
    fotos.observe(secao);

    // ===== Medidas =====
    let inicio = 0, giros = 1, folga = 0, segura = 0, passo = 1, sobra = 0, raio = 0;
    const soltar = aoMedir(({ vh, tela }) => {
        if (Site.calmo) { e.fimProjetos = topo(secao) + secao.offsetHeight - vh; return; }
        folga = tela * 0.25;          // a página trava e o cilindro ainda gira sozinho
        segura = tela * 0.32;         // quanto cada projeto fica parado de frente
        passo = segura + tela * 0.36; // + o giro até o próximo
        giros = passo * (total - 1) + segura;
        sobra = folga + giros + folga; // no fim ele volta a girar sozinho, como no começo
        secao.style.height = `${palco.offsetHeight + sobra}px`;
        raio = (cartoes[0].el.offsetWidth * 1.04) / 2 / Math.tan(Math.PI / total);
        inicio = topo(secao);
        e.fimProjetos = inicio + folga + giros;
    }, trilho);

    const fim = () => { soltar(); fotos.disconnect(); desligar.abort(); };
    if (Site.calmo) return fim;

    // x = scroll suavizado dentro da seção | base = projeto que está de frente antes do scroll começar | andado = quantos já passaram
    let x = 0, base = 0, andado = 0, indice = -1, aberto = null, numero = 1;

    // ===== Tab dentro do carrossel: leva a página até o cartão focado =====
    trilho.addEventListener('focusin', (ev) => {
        const i = cartoes.findIndex((c) => c.el.contains(ev.target));
        if (i < 0 || !Site.tab) return;
        base = Math.round(base / total) * total; // no teclado a ordem é sempre a da lista
        requestAnimationFrame(() => window.scrollTo({ top: inicio + folga + i * passo + segura / 2, behavior: 'smooth' })); // depois do scroll do próprio navegador
    }, ouvir);

    // ===== No celular, arrastar o dedo na horizontal gira o cilindro =====
    // Quem manda na posição continua sendo o scroll, então o dedo só leva a página até o ponto certo.
    let dedo = null, encaixa = null;
    const rolagem = (a) => { // posição do scroll que deixa o cilindro em "a"
        const n = Math.floor(a), f = a - n;
        if (f < 0.001) return inicio + folga + n * passo + segura / 2;
        let de = 0, ate = 1;
        for (let i = 0; i < 18; i++) {
            const p = (de + ate) / 2;
            if (curva(p) < f) de = p;
            else ate = p;
        }
        return inicio + folga + n * passo + segura + de * (passo - segura);
    };
    const levar = (a, behavior = 'instant') => window.scrollTo({ top: rolagem(a), behavior });
    palco.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'mouse' || !ev.isPrimary) return;
        const presa = e.y >= inicio - 2 && e.y <= inicio + sobra + 2;
        dedo = { x: ev.clientX, y: ev.clientY, antes: ev.clientX, hora: ev.timeStamp, vel: 0, de: andado, em: andado, gira: false, presa };
    }, ouvir);
    window.addEventListener('pointermove', (ev) => {
        if (!dedo || !ev.isPrimary) return;
        const dx = ev.clientX - dedo.x;
        if (!dedo.gira) {
            if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(ev.clientY - dedo.y)) return;
            dedo.gira = true;
            dedo.x = ev.clientX; // começa daqui, sem pulo
        }
        dedo.vel = dedo.vel * 0.4 + (ev.clientX - dedo.antes) / Math.max(1, ev.timeStamp - dedo.hora) * 0.6; // px por ms
        dedo.antes = ev.clientX;
        dedo.hora = ev.timeStamp;
        dedo.em = limitar(dedo.de - (ev.clientX - dedo.x) / cartoes[0].el.offsetWidth, 0, total - 1);
        if (dedo.presa) levar(dedo.em);
    }, ouvir);
    window.addEventListener('pointerup', (ev) => {
        if (dedo && dedo.gira) {
            const rapido = Math.abs(dedo.vel) > 0.25 && ev.timeStamp - dedo.hora < 80;
            const para = rapido ? (dedo.vel < 0 ? Math.ceil(dedo.em) : Math.floor(dedo.em)) : Math.round(dedo.em + Math.sign(dedo.em - dedo.de) * 0.25); // um quarto de cartão já passa
            if (dedo.presa) encaixa = { em: dedo.em, para };
            else levar(para, 'smooth');
        }
        dedo = null;
    }, ouvir);
    window.addEventListener('pointercancel', () => { // o navegador assumiu: é scroll vertical
        if (dedo && dedo.gira && dedo.presa) encaixa = { em: dedo.em, para: Math.round(dedo.em) };
        dedo = null;
    }, ouvir);
    ['pointerdown', 'wheel', 'keydown'].forEach((tipo) => window.addEventListener(tipo, () => { encaixa = null; }, { ...ouvir, capture: true }));

    // ===== Frame: o cilindro gira sozinho até o scroll chegar; daí ele para em cada projeto e passa pro próximo =====
    const parar = Site.aoQuadro((agora, dt) => {
        const y = e.y;
        if (encaixa) { // soltou o dedo: desliza até o projeto
            encaixa.em += (encaixa.para - encaixa.em) * (1 - Math.exp(-dt / 95));
            if (Math.abs(encaixa.para - encaixa.em) < 0.002) encaixa.em = encaixa.para;
            levar(encaixa.em);
        }
        const alvo = limitar((encaixa ? window.scrollY : y) - inicio, 0, sobra); // ler o scroll de novo custa caro
        x += (alvo - x) * (1 - Math.exp(-dt / 90));
        if (Math.abs(alvo - x) < 0.1 || encaixa || (dedo && dedo.gira && dedo.presa)) x = alvo; // colado no dedo
        if (encaixa && encaixa.em === encaixa.para) encaixa = null;
        const rolado = limitar(x - folga, 0, giros), n = Math.min(total - 1, Math.floor(rolado / passo));
        andado = n + curva(limitar((rolado - n * passo - segura) / (passo - segura)));
        if (y <= inicio - e.vh || y >= inicio + sobra + e.vh) return;

        const sozinho = alvo < folga || alvo > folga + giros;
        if (sozinho) base += dt / 1000 * GIRO_SOZINHO;
        else base += (Math.round(base) - base) * (1 - Math.exp(-dt / 260));

        const giro = base + andado;
        // cada cartão gira sozinho em volta do centro do cilindro. Girar o trilho inteiro dá o mesmo desenho,
        // mas o Chrome erra o clique nos cartões que ficam de frente depois de um giro perto de 90° ou 270°
        cartoes.forEach((c, i) => {
            const angulo = (i - giro) * fatia;
            c.el.style.transform = `translateZ(${(-raio).toFixed(1)}px) rotateY(${angulo.toFixed(3)}deg) translateZ(${raio.toFixed(1)}px)`;
            const frente = Math.cos(angulo * Math.PI / 180); // 1 = de frente, -1 = do outro lado
            c.sombra.style.opacity = (limitar((1 - frente) * 0.75, 0, 0.86)).toFixed(3);
        });
        barra.style.transform = `scaleX(${limitar(rolado / giros).toFixed(4)})`;

        const perto = Math.round(giro), novo = ((perto % total) + total) % total;
        if (novo !== indice) {
            indice = novo;
            cartoes.forEach((c, i) => c.el.classList.toggle('atual', i === novo));
        }
        if (numero !== Math.round(andado) + 1) {
            contador.textContent = numero = Math.round(andado) + 1;
            Site.som('hover');
        }
        const parado = !sozinho && Math.abs(giro - perto) < 0.07 ? novo : -1; // parou de frente: mostra os detalhes
        if (parado !== aberto) {
            aberto = parado;
            cartoes.forEach((c, i) => c.el.classList.toggle('aberto', i === parado));
        }
    });
    return () => { fim(); parar(); };
}
