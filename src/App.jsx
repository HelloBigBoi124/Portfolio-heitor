import { useEffect, useState } from 'react';
import Abertura from './componentes/Abertura.jsx';
import Contato from './componentes/Contato.jsx';
import Encerramento from './componentes/Encerramento.jsx';
import Experiencia from './componentes/Experiencia.jsx';
import Fundo from './componentes/Fundo.jsx';
import Habilidades from './componentes/Habilidades.jsx';
import Hero from './componentes/Hero.jsx';
import Menu from './componentes/Menu.jsx';
import Player from './componentes/Player.jsx';
import Projetos from './componentes/Projetos.jsx';
import Sobre from './componentes/Sobre.jsx';
import { medir, Site } from './motor/site.js';

export default function App() {
    const [fase, setFase] = useState('abertura'); // abertura -> clareando (a página já aparece atrás do branco) -> pronta
    const [menu, setMenu] = useState(false);
    const fechada = fase === 'abertura';

    useEffect(() => { // com o menu aberto a página não rola
        document.documentElement.classList.toggle('menu-aberto', menu);
        if (!menu) medir();
    }, [menu]);

    return (
        <>
            {fase !== 'pronta' && <Abertura aoAbrir={() => { Site.abrir(); setFase('clareando'); }} aoTerminar={() => setFase('pronta')} />}
            <Menu aberto={menu} mudar={setMenu} inert={fechada} />
            <main inert={fechada || menu}>
                <Hero aberta={!fechada} />
                <Sobre />
                <Experiencia />
                <Habilidades />
                <Projetos />
                <Contato />
            </main>
            <Encerramento inert={fechada || menu} />
            <Player inert={fechada} />
            <Fundo />
        </>
    );
}
