import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Segurança: no site publicado só roda script daqui, e a página só fala com o Firebase (o formulário)
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://cdn.jsdelivr.net; connect-src 'self' https://*.firebaseio.com https://identitytoolkit.googleapis.com; object-src 'none'; base-uri 'none'; form-action 'self'";

const publicado = {
    name: 'publicado',
    apply: 'build',
    transformIndexHtml: {
        order: 'post',
        handler: (html) => html
            .replace('<meta name="viewport"', `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n    <meta name="viewport"`)
            .replace('<script type="module"', '<script type="module" blocking="render"') // a página só aparece já com o tema e a paleta certos
    }
};

export default defineConfig({
    base: './', // funciona em qualquer pasta, como a do GitHub Pages
    plugins: [react(), publicado]
});
