import { memo, useEffect, useRef, useState } from 'react';
import { useIdioma } from '../contextos/Idioma.jsx';
import { enviarMensagem } from '../motor/mensagem.js';
import { aoMedir, mexeuNoContato, Site, usouContato } from '../motor/site.js';
import Vivo from './Vivo.jsx';

const CAMPOS = [ // o "name" é o nome do campo no banco
    { name: 'name', id: 'nameId', type: 'text', maxLength: 100, autoComplete: 'name' },
    { name: 'email', id: 'emailId', type: 'email', maxLength: 200, autoComplete: 'email' },
    { name: 'subject', id: 'subjectId', type: 'text', maxLength: 150, inteiro: true },
    { name: 'message', id: 'messageId', maxLength: 5000, rows: 5, inteiro: true }
];
const AVISOS = { // como o botão fica depois do envio, e por quantos ms
    'form.sent': ['form-sent', 5000],
    'form.error': ['form-error error-clicked', 1000],
    'form.fail': ['form-error error-clicked', 5000]
};

function efeito(arquivo) {
    const som = new Audio(`audio/${arquivo}.mp3`);
    som.volume = 0.2;
    som.play().catch(() => {});
}

function Formulario() {
    const { t } = useIdioma();
    const [estado, setEstado] = useState('form.send'); // o texto do botão
    const enviando = estado === 'form.sending', aviso = AVISOS[estado];

    useEffect(() => {
        if (!aviso) return undefined;
        const id = setTimeout(() => setEstado('form.send'), aviso[1]);
        return () => clearTimeout(id);
    }, [aviso]);

    function avisar(novo) {
        setEstado(novo);
        efeito(novo === 'form.sent' ? 'bell_sfx' : `hit${Math.random() < 0.5 ? 1 : 2}_sfx`);
    }

    async function enviar(ev) {
        ev.preventDefault();
        if (enviando) return; // um clique, uma mensagem
        const form = ev.currentTarget;
        const dados = Object.fromEntries([...new FormData(form)].map(([nome, v]) => [nome, v.trim()]));
        if (Object.values(dados).some((v) => !v)) { avisar('form.error'); return; }
        setEstado('form.sending');
        try {
            await enviarMensagem(dados);
            form.reset();
            avisar('form.sent');
        } catch {
            avisar('form.fail');
        }
    }

    return (
        <Vivo como="form" id="contactForm" className="vidro painel" sobe bate={12} style={{ '--atraso': '120ms' }} onSubmit={enviar}>
            {CAMPOS.map(({ inteiro, ...campo }) => {
                const Campo = campo.rows ? 'textarea' : 'input';
                return (
                    <label key={campo.id} htmlFor={campo.id} className={inteiro && 'inteiro'}>
                        <span>{t(`form.${campo.name}`)}</span><Campo placeholder={t(`form.${campo.name}Ph`)} {...campo} />
                    </label>
                );
            })}
            <button type="submit" id="form-button" className={`botao cheio inteiro ${aviso ? aviso[0] : 'form-button'}`} disabled={enviando} aria-live="polite">{t(estado)}</button>
        </Vivo>
    );
}

// A página segura um pouco aqui antes de seguir
export default memo(function Contato() {
    const { t } = useIdioma();
    const secao = useRef(null), palco = useRef(null);

    useEffect(() => (Site.calmo ? undefined : aoMedir(({ vh, tela }) => {
        const alt = palco.current.offsetHeight;
        palco.current.style.top = `${Math.min(0, vh - alt)}px`; // maior que a tela: só segura quando chega no fim dele
        secao.current.style.height = `${alt + tela * 0.5}px`;
    }, palco.current)), []);

    return (
        <section ref={secao} id="contact" className="contato" onPointerDown={usouContato} onFocus={usouContato} onInput={usouContato} onKeyDown={usouContato} onPointerMove={mexeuNoContato}>
            <div ref={palco} className="contato-palco">
                <div className="contato-info">
                    <Vivo como="h2" sobe bate={10}>{t('contact.title')}</Vivo>
                    <Vivo className="vidro painel" sobe bate={12}>
                        <p>{t('contact.text')}</p>
                        <dl>
                            <div><dt>Email</dt><dd><a href="mailto:heitorcarnielo@gmail.com">heitorcarnielo@gmail.com</a></dd></div>
                            <div><dt>{t('contact.phone')}</dt><dd><a href="tel:+5562981915101">+55 (62) 98191-5101</a></dd></div>
                            <div><dt>{t('contact.location')}</dt><dd>{t('contact.locationValue')}</dd></div>
                        </dl>
                    </Vivo>
                </div>
                <Formulario />
            </div>
        </section>
    );
});
