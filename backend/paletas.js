// Paletas de cores do site. Pra adicionar outra, é só mais uma linha: nome e cores (de 2 a 8, na ordem do degradê, da mais clara pra mais escura ou o contrário).
// O fundo e o texto saem das duas pontas; as cores pintam títulos, botões, bordas e o fundo 3D.
document.documentElement.classList.add('js', 'abrindo');
if (localStorage.getItem('tema') === 'claro') document.documentElement.classList.add('modo-claro'); // o padrão é escuro

(() => {
    const PALETAS = [
        { nome: 'Original', cores: ['#120E2F', '#F3EEFF'] }, // a primeira é a padrão
        { nome: 'Synthwave', cores: ['#F7CC18', '#F78B1E', '#F72871', '#EA21F7', '#881DF7'] }
    ];

    const raiz = document.documentElement;
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const luz = (c) => c.reduce((soma, v, i) => soma + Math.pow(v / 255, 2.2) * [0.2126, 0.7152, 0.0722][i], 0);
    const misturar = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p));

    function montar(hexes) {
        const cores = hexes.map(rgb);
        if (luz(cores[0]) > luz(cores[cores.length - 1])) cores.reverse(); // da mais escura pra mais clara
        const escuro = luz(cores[0]) < 0.02 ? cores.shift() : misturar(cores[0], [0, 0, 0], 0.84);
        const ultima = cores[cores.length - 1];
        const claro = luz(ultima) > 0.8 ? cores.pop() : misturar(ultima, [255, 255, 255], 0.8);
        return { escuro, claro, cores };
    }

    const Paleta = window.Paleta = {
        lista: PALETAS,
        atual: Math.max(0, PALETAS.findIndex((p) => p.nome === localStorage.getItem('paleta'))),
        fundo: null, tons: null, // cores de 0 a 1, usadas pelo fundo 3D
        pintar() {
            const { escuro, claro, cores } = montar(PALETAS[this.atual].cores);
            const modoClaro = raiz.classList.contains('modo-claro');
            const tons = cores.length ? (modoClaro ? cores.reverse() : cores) : [modoClaro ? escuro : claro]; // da mais apagada pra mais forte contra o fundo
            const foto = cores.length ? misturar(tons[tons.length >> 1], [255, 255, 255], 0.76) : claro; // parte clara das fotos
            const vars = { escuro, claro, foto, forte: tons[tons.length - 1], meio: tons[tons.length >> 1], fraca: tons[0] };
            for (const nome in vars) raiz.style.setProperty(`--${nome}-n`, vars[nome].join(' '));
            this.fundo = (modoClaro ? claro : escuro).map((v) => v / 255);
            this.tons = tons.map((c) => c.map((v) => v / 255));
            document.querySelector('meta[name="theme-color"]').content = `rgb(${(modoClaro ? claro : escuro).join(',')})`;
        },
        trocar(i) {
            this.atual = i;
            localStorage.setItem('paleta', PALETAS[i].nome);
            this.pintar();
        }
    };
    Paleta.pintar();
})();
