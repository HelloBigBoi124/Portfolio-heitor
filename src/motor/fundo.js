// Fundo 3D: cubos flutuando, dithering na paleta do site e revelação pelo mouse.
// Como funciona, a cada frame:
//   1. a cena (luz, cubos, montanha) é desenhada limpa numa textura
//   2. essa textura é redesenhada em "pixels" só com as cores da paleta (dithering)
//   3. onde o mouse passou, os pixels encolhem, aparece a cena limpa e eles voam como partículas
import { Site } from './site.js';
import { Cores } from './cores.js';

export function ligarFundo(canvas) { // devolve como desligar
    const raiz = document.documentElement;
    const desligar = new AbortController(), ouvir = { passive: true, signal: desligar.signal };
    const opcoes = { alpha: false, antialias: false, powerPreference: 'high-performance' };
    let gl = canvas.getContext('webgl2', { ...opcoes, failIfMajorPerformanceCaveat: true });
    if (!gl) { // sem aceleração de vídeo: já começa no modo leve
        gl = canvas.getContext('webgl2', opcoes);
        Site.aliviar(3);
    }

    if (!gl) {
        raiz.classList.add('sem-webgl'); // o CSS mostra um degradê no lugar
        return;
    }

    // ===== Ajustes =====
    const PIXEL = 3;             // tamanho de cada pixel do dithering (px)
    const MAX_PIXELS = 5.3e6;    // telas maiores que isso (4K, 5K) são desenhadas menores e ampliadas em pixels inteiros
    const RAIO_MOUSE = 150;      // tamanho máximo do círculo que o mouse limpa (px)
    const CRESCE = 0.22;         // quanto o círculo cresce a cada px que o mouse anda
    const ENCOLHE_MS = 650;      // parado, o círculo se fecha nesse ritmo
    const VOLTA_MS = 1700;       // tempo até o dithering voltar
    const MAX_PARTICULAS = 900;
    const CHANCE_PARTICULA = 0.1;

    // Mesmos cubos do Audio Reactive Website:
    // size = tamanho | radius = distância até o centro | angle = posição inicial na órbita
    // orbit = segundos por volta | spin = segundos por volta no próprio eixo | grow = quanto cresce na batida
    // (z é novo: a profundidade de cada cubo, agora que eles são 3D; z2 = profundidade da segunda cópia)
    const CUBOS = [
        { size: 0.50, radius: 0.45, angle: 0,   orbit: 40, spin: 60, reverse: false, grow: 0.30, z: -1.10, z2: -1.72 },
        { size: 0.90, radius: 0.65, angle: 72,  orbit: 70, spin: 90, reverse: true,  grow: 0.20, z: -3.40 },
        { size: 0.30, radius: 0.35, angle: 144, orbit: 30, spin: 50, reverse: false, grow: 0.40, z: -0.25, z2: -0.62 },
        { size: 0.70, radius: 0.55, angle: 216, orbit: 55, spin: 75, reverse: true,  grow: 0.25, z: -2.45 },
        { size: 0.20, radius: 0.25, angle: 288, orbit: 25, spin: 40, reverse: false, grow: 0.45, z: 0.30,  z2: 0.05 }
    ];
    const CAMERA = 3; // distância da câmera
    const FLUTUAM = CUBOS.flatMap((c) => [{ c, z: c.z, copia: 0 }, { c, z: c.z2, copia: 1 }])
        .filter((f) => f.z !== undefined);

    // ===== Shaders =====
    const PALETA = `
        uniform vec3 uFundo, uTons[8]; uniform int uN;                                      // uTons: da cor mais apagada pra mais forte
        float lugar(float l) { return smoothstep(.12, .92, l) * float(uN - 1); }            // qual cor da paleta representa esse brilho
        vec3 tom(float l) { float x = lugar(l); int i = int(x); return mix(uTons[i], uTons[min(i + 1, uN - 1)], fract(x)); }
        vec3 ramp(float l) { l = clamp(l, 0., 1.); return mix(uFundo, tom(l), l); }         // 0 = cor do fundo, 1 = cor mais forte
        float pontos(float l) { return pow(l, 1.7); }                                       // quanto de pixel com tinta representa esse brilho
        float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
        float bayer8(vec2 a) { return bayer2(a * .25) * .0625 + bayer2(a * .5) * .25 + bayer2(a) + .0078; }`;
    const HEAD = '#version 300 es\nprecision highp float;\n';
    const VS_TELA = HEAD + 'const vec2 V[3] = vec2[3](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.)); void main() { gl_Position = vec4(V[gl_VertexID], 0., 1.); }';

    // luz de fundo: a borda iluminada de um planeta, na diagonal
    const FS_CEU = HEAD + `
        uniform vec2 uRes, uMouse; uniform float uTempo, uScroll, uBatida; out vec4 cor;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ruido(vec2 p) {
            vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
        }
        void main() {
            vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
            p += uMouse * .03;
            float onda = sin(uScroll * .9) * .5;
            vec2 centro = vec2(.95 - onda * 1.5, -1.5 + onda * .35);
            float d = length(p - centro) - 1.72;
            float n = ruido(p * 2.2 + uTempo * .03) * .6 + ruido(p * 5. - uTempo * .04) * .4;
            float fora = exp(-max(d, 0.) * (3.1 - n * 1.2));
            float dentro = exp(min(d, 0.) * 8.5);
            float lado = smoothstep(-.35, .75, p.x / max(1., uRes.x / uRes.y * .75));
            float l = fora * dentro * (.2 + .95 * lado) * (.7 + .45 * n) * (1. + uBatida * .1);
            l += .1 * n;
            l = min(l, mix(1., .12 + .46 * lado, smoothstep(.15, .7, uScroll))); // fora do hero a luz baixa pros títulos ficarem legíveis
            cor = vec4(vec3(l), 1.);
        }`;

    const VS_CUBO = HEAD + `
        layout(location = 0) in vec3 aPos; layout(location = 1) in vec3 aNor; layout(location = 2) in vec2 aUv;
        layout(location = 3) in vec3 iPos; layout(location = 4) in vec3 iEsc; layout(location = 5) in vec3 iRot; layout(location = 6) in float iTom;
        uniform vec2 uRes; out vec3 vNor; out vec2 vUv; out float vTom, vZ, vAlt;
        mat3 giro(vec3 a) {
            vec3 s = sin(a), c = cos(a);
            return mat3(c.z, s.z, 0., -s.z, c.z, 0., 0., 0., 1.) * mat3(c.y, 0., -s.y, 0., 1., 0., s.y, 0., c.y) * mat3(1., 0., 0., 0., c.x, s.x, 0., -s.x, c.x);
        }
        void main() {
            mat3 r = giro(iRot);
            vec3 w = r * (aPos * iEsc) + iPos;
            float ww = (${CAMERA}. - w.z) / ${CAMERA}.;
            vNor = r * aNor; vUv = aUv; vTom = iTom; vZ = w.z; vAlt = aPos.y + .5;
            gl_Position = vec4(w.xy * 2. * min(uRes.x, uRes.y) / uRes, 1.2727 * ww - .6818, ww);
        }`;
    const FS_CUBO = HEAD + `
        in vec3 vNor; in vec2 vUv; in float vTom, vZ, vAlt; uniform float uBatida, uLinha; out vec4 cor;
        void main() {
            vec3 n = normalize(vNor);
            float luz = max(dot(n, normalize(vec3(.6, .7, .4))), 0.);
            float l;
            if (vTom < 0.) { // cubos flutuantes
                vec2 b = abs(vUv - .5) * 2.;
                vec2 f = fwidth(vUv) * 2. * uLinha, q = smoothstep(1. - f * 3.4, 1. - f * 1.4, b);       // cada lado com a sua grossura: de perfil a linha não falha
                float quina = max(q.x, q.y);
                l = .17 + luz * .42 + (vUv.x + vUv.y - 1.) * .09 + uBatida * .1 * luz;
                l = mix(l, .95, quina);
                l *= 1. - clamp(-vZ * .2, 0., .55); // os de longe ficam mais apagados
            } else { // montanha do final da página
                l = mix(.12, 1., smoothstep(.2, .85, vTom + (vAlt - 1.) * .3)) * (.45 + .7 * luz) + uBatida * .05;
                l *= 1. - clamp(-vZ * .12, 0., .3);
            }
            cor = vec4(vec3(l), 1.);
        }`;

    const FS_FINAL = HEAD + PALETA + `
        uniform sampler2D uCena, uMascara; uniform vec2 uRes; uniform float uPixel; out vec4 cor;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
            vec2 cel = floor(gl_FragCoord.xy / uPixel);
            float grao = (hash(gl_FragCoord.xy) - .5) / 128.;                               // sem isso o degradê liso fica em faixas
            vec3 limpo = ramp(texture(uCena, gl_FragCoord.xy / uRes).r + grao);
            float m = texelFetch(uMascara, ivec2(cel), 0).r;
            m = smoothstep(.1 + hash(cel) * .35, .62 + hash(cel) * .25, m);
            vec2 b = abs(fract(gl_FragCoord.xy / uPixel) - .5) * 2.;
            if (m > 0. && max(b.x, b.y) >= 1. - m) { cor = vec4(limpo, 1.); return; }
            float l = texture(uCena, (cel + .5) * uPixel / uRes).r;
            float sorteio = fract(52.9829 * fract(dot(cel, vec2(.0671, .00584))));          // espalha a troca de uma cor pra outra
            vec3 ponto = uTons[int(min(lugar(l) + sorteio, float(uN - 1)))];
            cor = vec4(pontos(l) > bayer8(cel) ? ponto : uFundo, 1.);
        }`;

    // partículas claras no escuro e escuras no claro
    const VS_PART = HEAD + PALETA + `
        layout(location = 0) in vec2 aPos; layout(location = 1) in vec2 aOrigem; layout(location = 2) in float aTam;
        uniform sampler2D uCena; uniform vec2 uRes; uniform float uPixel; flat out vec3 vCor;
        void main() {
            float l = textureLod(uCena, aOrigem / uRes, 0.).r;
            vCor = pontos(l) > .5 ? uFundo : tom(l);
            vec2 p = (floor(aPos / uPixel) + .5) * uPixel;
            gl_Position = vec4(p / uRes * 2. - 1., 0., 1.);
            gl_PointSize = aTam;
        }`;
    const FS_PART = HEAD + 'flat in vec3 vCor; out vec4 cor; void main() { cor = vec4(vCor, 1.); }';

    function programa(vs, fs) {
        const p = gl.createProgram();
        [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([tipo, src]) => {
            const s = gl.createShader(tipo);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
            gl.attachShader(p, s);
        });
        gl.linkProgram(p);
        const u = {};
        const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) {
            const nome = gl.getActiveUniform(p, i).name;
            u[nome] = gl.getUniformLocation(p, nome);
        }
        return { p, u };
    }

    function usar(prog) {
        gl.useProgram(prog.p);
        if (!prog.u.uFundo) return;
        gl.uniform3fv(prog.u.uFundo, Cores.fundo);
        gl.uniform3fv(prog.u['uTons[0]'], Cores.tons.flat());
        gl.uniform1i(prog.u.uN, Cores.tons.length);
    }

    const ceu = programa(VS_TELA, FS_CEU);
    const cubo = programa(VS_CUBO, FS_CUBO);
    const final = programa(VS_TELA, FS_FINAL);
    const part = programa(VS_PART, FS_PART);

    // ===== Geometria: um cubo só, repetido por instância =====
    const vaoVazio = gl.createVertexArray();
    const malha = [];
    for (let eixo = 0; eixo < 3; eixo++) {
        for (const s of [-1, 1]) {
            [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([u, v]) => {
                const pos = [0, 0, 0], nor = [0, 0, 0];
                pos[eixo] = s * 0.5;
                pos[(eixo + 1) % 3] = u - 0.5;
                pos[(eixo + 2) % 3] = v - 0.5;
                nor[eixo] = s;
                malha.push(...pos, ...nor, u, v);
            });
        }
    }
    const bufMalha = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufMalha);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(malha), gl.STATIC_DRAW);

    function instancias(max) {
        const dados = new Float32Array(max * 10);
        const vao = gl.createVertexArray();
        const buf = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufMalha);
        [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([loc, n, off]) => {
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, off);
        });
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, dados.byteLength, gl.DYNAMIC_DRAW);
        [[3, 3, 0], [4, 3, 12], [5, 3, 24], [6, 1, 36]].forEach(([loc, n, off]) => {
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 40, off);
            gl.vertexAttribDivisor(loc, 1);
        });
        gl.bindVertexArray(null);
        return { dados, vao, buf, n: 0 };
    }
    const COL = 72, LIN = 16;
    const PULO = 0.022; // quanto a montanha sobe na batida mais forte (1 = a altura da tela)
    const voando = instancias(FLUTUAM.length);
    const montanha = instancias(COL * LIN);

    function desenhar(inst) {
        gl.bindVertexArray(inst.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, inst.buf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.dados, 0, inst.n * 10);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, inst.n);
    }

    // ===== Tamanhos e texturas =====
    let W = 0, H = 0, dpr = 1, cena = null, nivel = 0, telaDpr = 0, mudou = true, linha = 1;
    let gw = 0, gh = 0, mascara = null;
    const texMascara = gl.createTexture();
    const amostras = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

    function montarCena() {
        if (cena) {
            gl.deleteFramebuffer(cena.ms); gl.deleteFramebuffer(cena.fb); gl.deleteTexture(cena.tex);
            gl.deleteRenderbuffer(cena.cor); gl.deleteRenderbuffer(cena.prof);
        }
        const q = Site.leve > 2 ? 0.5 : 1, w = Math.max(2, Math.round(W * q)), h = Math.max(2, Math.round(H * q));
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        const fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        const ms = gl.createFramebuffer(), cor = gl.createRenderbuffer(), prof = gl.createRenderbuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
        gl.bindRenderbuffer(gl.RENDERBUFFER, cor);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, amostras, gl.RGBA8, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, cor);
        gl.bindRenderbuffer(gl.RENDERBUFFER, prof);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, amostras, gl.DEPTH_COMPONENT16, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof);
        cena = { w, h, tex, fb, ms, cor, prof };
    }

    const tamanho = new ResizeObserver(() => { mudou = true; });
    tamanho.observe(canvas);
    function redimensionar() {
        const tela = window.devicePixelRatio || 1;
        if (!mudou && tela === telaDpr && nivel === Site.leve) return; // medir o canvas a cada quadro forçaria o layout
        const cw = canvas.clientWidth, ch = canvas.clientHeight;
        let novoDpr = Math.min(tela, 2);
        const menor = tela > 1 && (Site.leve > 0 || cw * ch * novoDpr * novoDpr > MAX_PIXELS);
        if (menor) novoDpr = tela / Math.ceil(tela); // divisão inteira: cada ponto continua com o mesmo tamanho e nítido
        const w = Math.round(cw * novoDpr), h = Math.round(ch * novoDpr);
        const igual = w === W && h === H && novoDpr === dpr && nivel === Site.leve;
        mudou = false; telaDpr = tela; nivel = Site.leve;
        if (igual) return;
        canvas.style.imageRendering = menor ? 'pixelated' : '';
        particulas.length = 0;
        linha = novoDpr / Math.min(tela, 2) * (Site.leve > 2 ? 0.5 : 1); // com menos pixels a linha dos cubos não engrossa
        dpr = novoDpr; W = canvas.width = w; H = canvas.height = h;
        const px = Math.round(PIXEL * dpr);
        gw = Math.ceil(W / px); gh = Math.ceil(H / px);
        mascara = new Uint8Array(gw * gh);
        gl.bindTexture(gl.TEXTURE_2D, texMascara);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gw, gh, 0, gl.RED, gl.UNSIGNED_BYTE, mascara);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        montarCena();
    }

    // os cubos e o efeito do mouse só existem no portfólio, não na abertura
    // quando a página aparece, o fundo começa nítido e vira dithering
    let aberta = false;

    // ===== Mouse: limpa o dithering e solta partículas =====
    const mouse = { x: -1, y: -1, px: -1, py: -1, vx: 0, vy: 0, dentro: false, raio: 0 };
    let ativa = false;
    const particulas = [];
    const dadosPart = new Float32Array(MAX_PARTICULAS * 5);
    const vaoPart = gl.createVertexArray(), bufPart = gl.createBuffer();
    gl.bindVertexArray(vaoPart);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufPart);
    gl.bufferData(gl.ARRAY_BUFFER, dadosPart.byteLength, gl.DYNAMIC_DRAW);
    [[0, 2, 0], [1, 2, 8], [2, 1, 16]].forEach(([loc, n, off]) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 20, off);
    });
    gl.bindVertexArray(null);

    const mover = (e) => {
        if (!aberta) return;
        mouse.x = e.clientX; mouse.y = e.clientY;
        if (!mouse.dentro) { mouse.px = mouse.x; mouse.py = mouse.y; }
        mouse.dentro = true;
    };
    window.addEventListener('pointermove', mover, ouvir);
    window.addEventListener('pointerdown', mover, ouvir);
    window.addEventListener('touchmove', (e) => mover(e.touches[0]), ouvir);
    const sair = () => { mouse.dentro = false; mouse.raio = 0; };
    window.addEventListener('touchend', sair, ouvir);
    document.addEventListener('pointerleave', sair, ouvir);
    window.addEventListener('blur', sair, ouvir);

    function carimbar(cx, cy, px) {
        const r = mouse.raio * dpr / px;
        const gx = cx * dpr / px, gy = (H - cy * dpr) / px;
        const x0 = Math.max(0, Math.floor(gx - r)), x1 = Math.min(gw - 1, Math.ceil(gx + r));
        const y0 = Math.max(0, Math.floor(gy - r)), y1 = Math.min(gh - 1, Math.ceil(gy + r));
        for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
                const dx = x - gx, dy = y - gy;
                const f = 1 - (dx * dx + dy * dy) / (r * r);
                if (f <= 0) continue;
                const i = y * gw + x, novo = Math.min(255, f * 420), velho = mascara[i];
                if (novo <= velho) continue;
                mascara[i] = novo;
                if (velho < 90 && novo >= 90 && particulas.length < MAX_PARTICULAS && Math.random() < CHANCE_PARTICULA) {
                    const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9;
                    const vel = (50 + Math.random() * 190) * dpr;
                    const ox = (x + 0.5) * px, oy = (y + 0.5) * px;
                    particulas.push({
                        x: ox, y: oy, ox, oy,
                        vx: Math.cos(ang) * vel + mouse.vx * 0.16 * dpr,
                        vy: Math.sin(ang) * vel - mouse.vy * 0.16 * dpr + 30 * dpr,
                        tam: px * (1 + Math.floor(Math.random() * 3)), vida: 1, dur: 0.45 + Math.random() * 0.75
                    });
                }
            }
        }
        ativa = true;
    }

    function atualizarMascara(dt, px) {
        if (ativa) {
            const cai = Math.max(1, Math.round(255 * dt / VOLTA_MS));
            let resta = false;
            for (let i = 0; i < mascara.length; i++) {
                const v = mascara[i];
                if (v) { mascara[i] = v > cai ? v - cai : 0; resta = true; }
            }
            ativa = resta;
        }
        if (mouse.dentro) {
            const dx = mouse.x - mouse.px, dy = mouse.y - mouse.py, dist = Math.hypot(dx, dy);
            const s = Math.max(dt, 8) / 1000;
            mouse.vx = dx / s; mouse.vy = dy / s;
            if (dist < 0.5) mouse.raio *= Math.exp(-dt / ENCOLHE_MS);
            const antes = mouse.raio, depois = Math.min(RAIO_MOUSE, antes + dist * CRESCE);
            const passos = Math.min(16, Math.max(1, Math.ceil(dist / Math.max(12, depois * 0.4))));
            for (let i = 1; i <= passos; i++) {
                mouse.raio = antes + (depois - antes) * i / passos;
                if (mouse.raio > 5) carimbar(mouse.px + dx * i / passos, mouse.py + dy * i / passos, px);
            }
            mouse.px = mouse.x; mouse.py = mouse.y;
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texMascara);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RED, gl.UNSIGNED_BYTE, mascara);
        gl.activeTexture(gl.TEXTURE0);
    }

    function atualizarParticulas(dt) {
        const s = dt / 1000, freio = Math.exp(-2.6 * s);
        let n = 0;
        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i];
            p.vida -= s / p.dur;
            if (p.vida <= 0) { particulas[i] = particulas[particulas.length - 1]; particulas.pop(); continue; }
            p.vx *= freio; p.vy *= freio;
            p.x += p.vx * s; p.y += p.vy * s;
        }
        for (const p of particulas) {
            dadosPart.set([p.x, p.y, p.ox, p.oy, Math.max(dpr, p.tam * Math.ceil(p.vida * 3) / 3)], n * 5);
            n++;
        }
        return n;
    }

    // ===== Cubos e montanha =====
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const voltas = (v, m) => ((v % m) + m) % m;

    function posicionarCubos(t, e) {
        const meia = 0.5 * H / Math.min(W, H);
        const asp = Math.max(1, W / H);
        const largura = 1 + (asp - 1) * 0.75;                             // em tela larga a órbita abre pros lados
        const noHero = Math.max(0, 1 - e.telas) * Math.min(0.42, asp - 1); // no hero eles ficam à direita do nome
        let n = 0;
        for (const { c, z, copia } of FLUTUAM) {
            const sinal = c.reverse ? -1 : 1;
            const ang = c.angle * Math.PI / 180 + copia * 2.2 + sinal * t / c.orbit * Math.PI * 2;
            const giro = -sinal * t / c.spin * Math.PI * 2 + copia;
            const persp = (CAMERA - z) / CAMERA;
            const parado = c.size * 0.56 * Math.sqrt(persp);
            const tam = parado * (1 + e.glow * c.grow);               // cresce com a batida
            const alcance = meia * persp + parado * (1 + c.grow) * 1.2; // só dá a volta quando já saiu da tela (não pode mudar com a batida: o cubo pularia)
            const prof = 1 / persp;
            let y = Math.sin(ang) * c.radius * persp + copia * alcance + e.telas * 0.55 * prof;
            y = voltas(y + alcance, alcance * 2) - alcance;
            const x = (Math.cos(ang) * c.radius * (largura - noHero) + noHero) * persp - e.mx * 0.07 * prof;
            voando.dados.set([x, y + e.my * 0.05 * prof, z, tam, tam, tam, giro * 0.8 + 0.5, giro + 0.6, giro * 0.5, -1], n * 10);
            n++;
        }
        voando.n = n;
    }

    function posicionarMontanha(e) {
        const meia = 0.5 * H / Math.min(W, H), asp = W / Math.min(W, H);
        const sobe = 1 - Math.pow(1 - e.fim, 2);
        let n = 0;
        for (let l = LIN - 1; l >= 0; l--) {
            const fundo = l / (LIN - 1), z = 0.3 - l * 0.12;
            const largura = asp * (CAMERA - z) / CAMERA * 1.04, cel = largura / COL;
            for (let c = 0; c < COL; c++) {
                const u = (c + 0.5) / COL;
                const pico = Math.exp(-Math.abs(u - 0.66) / 0.15) + 0.5 * Math.exp(-Math.abs(u - 0.93) / 0.09) + 0.34 * Math.exp(-Math.abs(u - 0.4) / 0.1);
                let alt = 0.07 + pico * 0.86 * Math.pow(fundo, 0.9) + hash(c, l) * 0.1 * (0.35 + pico) * (0.3 + fundo);
                const alvo = alt;
                alt *= Math.min(1, 0.45 + asp * 0.4);               // mais baixa no celular, pra não encostar no texto
                alt = Math.round(alt / 0.014) * 0.014;
                alt += e.glow * PULO * hash(c, 9);                  // sobe um pouco com a batida, igual nas colunas altas e baixas
                const base = -meia * (CAMERA - z) / CAMERA - 0.06;
                const y = base + alt / 2 - (1 - sobe) * (0.95 + fundo * 0.35);
                montanha.dados.set([(u - 0.5) * largura - e.mx * 0.03 * (1 - fundo), y, z, cel * 0.97, alt, 0.12, 0, 0, 0, Math.min(1, alvo * 1.1)], n * 10);
                n++;
            }
        }
        montanha.n = n;
    }

    // ===== Frame =====
    let espera = 0;
    const parar = Site.aoQuadro((agora, passou) => {
        espera += passou;
        if (espera < (Site.leve > 2 ? 30 : 10.5)) return; // em telas de 120 Hz o fundo fica em 60 quadros por segundo
        const dt = espera;
        espera = 0;
        redimensionar();
        if (!aberta && Site.estado.aberta) { aberta = true; if (!Site.calmo) { mascara.fill(255); ativa = true; } }
        const e = Site.estado, t = Site.calmo ? 20 : agora / 1000, px = Math.round(PIXEL * dpr);

        atualizarMascara(dt, px);

        // 1. cena limpa
        gl.bindFramebuffer(gl.FRAMEBUFFER, cena.ms);
        gl.viewport(0, 0, cena.w, cena.h);
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.bindVertexArray(vaoVazio);
        usar(ceu);
        gl.uniform2f(ceu.u.uRes, cena.w, cena.h);
        gl.uniform2f(ceu.u.uMouse, e.mx, -e.my);
        gl.uniform1f(ceu.u.uTempo, t);
        gl.uniform1f(ceu.u.uScroll, e.telas);
        gl.uniform1f(ceu.u.uBatida, e.glow);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.enable(gl.DEPTH_TEST);
        usar(cubo);
        gl.uniform2f(cubo.u.uRes, cena.w, cena.h);
        gl.uniform1f(cubo.u.uBatida, e.glow);
        gl.uniform1f(cubo.u.uLinha, linha);
        if (aberta) { posicionarCubos(t, e); desenhar(voando); }
        if (e.fim > 0.001) { posicionarMontanha(e); desenhar(montanha); }

        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, cena.ms);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, cena.fb);
        gl.blitFramebuffer(0, 0, cena.w, cena.h, 0, 0, cena.w, cena.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);

        // 2. dithering + revelação
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        usar(final);
        gl.bindVertexArray(vaoVazio);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, cena.tex);
        gl.uniform1i(final.u.uCena, 0);
        gl.uniform1i(final.u.uMascara, 1);
        gl.uniform2f(final.u.uRes, W, H);
        gl.uniform1f(final.u.uPixel, px);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // 3. partículas
        const n = atualizarParticulas(dt);
        if (n && !Site.calmo) {
            usar(part);
            gl.bindVertexArray(vaoPart);
            gl.bindBuffer(gl.ARRAY_BUFFER, bufPart);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, dadosPart, 0, n * 5);
            gl.uniform1i(part.u.uCena, 0);
            gl.uniform2f(part.u.uRes, W, H);
            gl.uniform1f(part.u.uPixel, px);
            gl.drawArrays(gl.POINTS, 0, n);
        }
    });

    return () => { parar(); tamanho.disconnect(); desligar.abort(); };
}
