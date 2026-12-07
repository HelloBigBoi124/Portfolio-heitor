import { memo, useEffect, useRef } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { PROJETOS } from '../dados/projetos.js';
import { ligarCilindro } from '../motor/cilindro.js';
import Icone from './Icone.jsx';
import Vivo from './Vivo.jsx';

function Projeto({ id, foto, avif, tags, link }) {
    const { t } = useIdioma();
    const img = <img src={`figuras/projetos/${foto}.webp`} alt="" loading="lazy" decoding="async" />;
    return (
        <li className="projeto">
            <div className="projeto-foto foto">{avif ? <picture><source srcSet={`figuras/projetos/${foto}.avif`} type="image/avif" />{img}</picture> : img}</div>
            <div className="projeto-texto vidro">
                <h3>{t(`${id}.title`)}</h3>
                <p>{t(`${id}.desc`)}</p>
                <ul className="tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                {link && <a className="link-seta" href={link} target="_blank" rel="noopener"><span>{t('projects.details')}</span><Icone nome="seta" /></a>}
            </div>
            <i className="sombra" />
        </li>
    );
}

// Um cilindro que gira com o scroll; a página trava até o último projeto
export default memo(function Projetos() {
    const { t } = useIdioma();
    const secao = useRef(null);
    useEffect(() => ligarCilindro(secao.current), []);

    return (
        <section ref={secao} id="projects" className="projetos">
            <div className="projetos-palco">
                <div className="cabeca">
                    <Vivo como="h2" sobe bate={10}>{t('projects.title')}</Vivo>
                    <Vivo className="progresso vidro" sobe bate={10} aria-hidden="true"><span id="projeto-atual">1</span><b><i /></b><span>{PROJETOS.length}</span></Vivo>
                    <Vivo como="a" className="botao" sobe bate={10} href="https://github.com/hellobigboi124" target="_blank" rel="noopener"><span>{t('projects.seeAll')}</span><Icone nome="seta" /></Vivo>
                </div>
                <Vivo className="cilindro" sobe>
                    <Vivo como="ol" className="trilho" bate={12}>{PROJETOS.map((p) => <Projeto key={p.id} {...p} />)}</Vivo>
                </Vivo>
            </div>
        </section>
    );
});
