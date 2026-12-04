// Traduções do site (EN / PT)
const translations = {
    en: {
        "meta.title": "Heitor Janko | Front-End & Full-Stack Developer",
        "meta.description": "Portfolio of Heitor Janko, a Front-End and Full-Stack developer in Goiânia, Brazil. See projects in React, Tailwind CSS, Java and Python, and get in touch.",
        "nav.home": "Home",
        "nav.about": "About",
        "nav.skills": "Skills",
        "nav.projects": "Projects",
        "nav.contact": "Contact",

        "theme.light": "Light mode",

        "hero.role": "Front-End & Full-Stack Developer",
        "hero.scroll": "Scroll down",

        "about.title": "About Me",
        "about.subtitle": "Full-stack Developer Passionate About Technology.",
        "about.p1": "I'm Heitor Janko, a Front-End and Full-Stack developer in the 6th semester of Computer Science at UNIP. My current focus is React and responsive interfaces with Tailwind CSS, and I'm studying TypeScript.",
        "about.p2": "On the back end I work with Java and Python, and with MySQL, PostgreSQL, Oracle and SQL Server databases. I'm open to junior roles (remote, hybrid or on-site in Goiânia), freelance work and collaborations.",
        "about.web": "Web Development",
        "about.software": "Software Development",
        "about.database": "Database Engineering and Administration.",
        "about.devops": "DevOps",
        "about.resume": "Download Resume/CV",

        "exp.title": "Experience",
        "exp.support": "Technical Support",
        "exp.supportAt": "Soluti Digital, internship",
        "exp.supportDate": "Apr 2026 to Nov 2026",
        "exp.supportText": "Found and fixed software problems using logs, tests and the command line, on Windows, macOS and Linux.",
        "exp.admin": "Administrative Apprentice",
        "exp.adminAt": "Hospital Otorrino de Goiânia",
        "exp.adminDate": "Apr 2024 to Mar 2025",
        "exp.adminText": "Entered, checked and corrected data records. That work got me interested in databases and automation, and led me to programming.",
        "exp.degree": "Computer Science",
        "exp.degreeAt": "Universidade Paulista (UNIP)",
        "exp.degreeDate": "Feb 2024 to Dec 2027",
        "exp.degreeText": "Bachelor's degree, currently in the 6th semester.",
        "exp.jsDate": "freeCodeCamp, Sep 2025",
        "exp.webDate": "freeCodeCamp, Feb 2025",
        "exp.english": "Intermediate English",

        "skills.title": "My Skills",
        "skills.backend": "Backend & Others",
        "skills.database": "Database",

        "skills.tools": "Tools",
        "skills.learning": "Learning now",

        "projects.title": "My Projects",
        "projects.details": "View Details",
        "projects.seeAll": "See all Projects",
        "p1.title": "GreenLeaf's AI Assistant",
        "p1.desc": "GreenLeaf's AI Assistant uses the LLAMA3 AI model to give personalized answers based on the logged-in company's data, stored in JSON along with credentials and a saved interaction history.",
        "p2.title": "Zeroducci Store",
        "p2.desc": "An online catalog that presents children's clothing in a responsive and visually appealing format. Using HTML5, CSS3, JavaScript, and Tailwind CSS, it ensures a structured layout, clean design, interactive functionality, and modern styling for an engaging shopping experience.",
        "p3.title": "Race Timer - Timing System",
        "p3.desc": "A complete system developed with Java for team race timing, with database storage and report generation using MySQL.",
        "p4.title": "Cryptography with the Caesar Cipher",
        "p4.desc": "Python Project for Message Encryption with a Password Using the Historic Caesar Cipher.",
        "p5.title": "Landing Page about the Wildfires in the Brazilian Cerrado",
        "p5.desc": "Created a website on Brazilian Cerrado wildfires using HTML5 and CSS3, with a downloadable calculator made in MIT App Inventor.",
        "p6.title": "GreenLeaf",
        "p6.desc": "A Carbon Reduction Calculator built with MIT App Inventor, designed to estimate carbon footprint reductions efficiently.",
        "p7.title": "Yes or No Suspense Game",
        "p7.desc": "A small suspense game I created as a gift, developed in HTML5, CSS3, and primarily JavaScript, utilizing Timeout functions extensively for dynamic effects.",
        "p8.title": "Wii Portfolio",
        "p8.desc": "An interactive portfolio inspired by the Nintendo Wii menu, built with React and Vite, with an Express and Supabase backend.",
        "p9.title": "Audio Reactive Website",
        "p9.desc": "A website whose visuals react in real time to audio, built with React, Vite and Tailwind CSS.",
        "p11.title": "This Portfolio",
        "p11.desc": "The site you are on right now. The 3D background and the interface move to the beat of the music, all built without frameworks.",

        "p10.title": "EarthLens",
        "p10.desc": "A Python script that downloads CBERS-4A satellite images from INPE, Brazil's National Institute for Space Research, shrinks them and stores them in a MySQL database.",

        "contact.title": "Contact Me",
        "contact.text": "I'm open to junior roles, freelance work and collaborations, or simply chatting about technology. Feel free to reach out, and I'll respond as soon as possible!",
        "contact.phone": "Phone",
        "contact.location": "Location",
        "contact.locationValue": "Goiânia, Goiás, Brazil",
        "form.name": "Name",
        "form.namePh": "Your name",
        "form.emailPh": "Your email",
        "form.subject": "Subject",
        "form.subjectPh": "Message subject",
        "form.message": "Message",
        "form.messagePh": "Your message",
        "form.send": "Send Message",
        "form.sent": "Message sent successfully! I will get in touch with you soon.",
        "form.error": "Please fill out all fields of the form before submitting!",
        "form.sending": "Sending...",
        "form.fail": "Your message wasn't sent. Please try again or email me.",

        "nav.palette": "Color palette",
        "hero.menu": "Menu",
        "intro.title": "Continue with audio?",
        "intro.text": "The site moves to the beat of the music.",
        "intro.on": "With audio",
        "intro.off": "Without audio",
        "intro.welcome": "Welcome",

        "player.play": "Play or pause the music",
        "player.mute": "Mute",
        "player.volume": "Volume",
        "player.seek": "Song position",

        "close.l1": "Clean code.",
        "close.l2": "Intuitive design.",
        "close.l3": "Innovative solutions.",

        "credits.title": "Credits",
        "credits.music": "Music on this site",

        "footer.rights": "© 2026 Heitor Janko. All Rights Reserved.",

        "lang.switchLabel": "Mudar para Português"
    },
    pt: {
        "meta.title": "Heitor Janko | Desenvolvedor Front-End e Full-Stack",
        "meta.description": "Portfólio de Heitor Janko, desenvolvedor Front-End e Full-Stack em Goiânia. Veja projetos em React, Tailwind CSS, Java e Python e entre em contato.",
        "nav.home": "Início",
        "nav.about": "Sobre",
        "nav.skills": "Habilidades",
        "nav.projects": "Projetos",
        "nav.contact": "Contato",

        "theme.light": "Modo claro",

        "hero.role": "Desenvolvedor Front-End e Full-Stack",
        "hero.scroll": "Role para baixo",

        "about.title": "Sobre Mim",
        "about.subtitle": "Desenvolvedor Full-stack Apaixonado por Tecnologia.",
        "about.p1": "Sou Heitor Janko, desenvolvedor Front-End e Full-Stack no 6º período de Ciência da Computação na UNIP. Meu foco atual é React e interfaces responsivas com Tailwind CSS, e estou estudando TypeScript.",
        "about.p2": "No back-end trabalho com Java e Python, e com os bancos de dados MySQL, PostgreSQL, Oracle e SQL Server. Estou aberto a vagas júnior (remoto, híbrido ou presencial em Goiânia), freelas e colaborações.",
        "about.web": "Desenvolvimento Web",
        "about.software": "Desenvolvimento de Software",
        "about.database": "Engenharia e Administração de Banco de Dados.",
        "about.devops": "DevOps",
        "about.resume": "Baixar Currículo",

        "exp.title": "Experiência",
        "exp.support": "Suporte Técnico",
        "exp.supportAt": "Soluti Digital, estágio",
        "exp.supportDate": "abr 2026 a nov 2026",
        "exp.supportText": "Encontrei e resolvi problemas em softwares com logs, testes e linha de comando, em Windows, macOS e Linux.",
        "exp.admin": "Jovem Aprendiz Administrativo",
        "exp.adminAt": "Hospital Otorrino de Goiânia",
        "exp.adminDate": "abr 2024 a mar 2025",
        "exp.adminText": "Lancei, conferi e corrigi registros de dados. Foi o que despertou meu interesse por bancos de dados e automação e me levou à programação.",
        "exp.degree": "Ciência da Computação",
        "exp.degreeAt": "Universidade Paulista (UNIP)",
        "exp.degreeDate": "fev 2024 a dez 2027",
        "exp.degreeText": "Bacharelado, atualmente no 6º período.",
        "exp.jsDate": "freeCodeCamp, set 2025",
        "exp.webDate": "freeCodeCamp, fev 2025",
        "exp.english": "Inglês intermediário",

        "skills.title": "Minhas Habilidades",
        "skills.backend": "Backend e Outros",
        "skills.database": "Banco de Dados",

        "skills.tools": "Ferramentas",
        "skills.learning": "Estudando agora",

        "projects.title": "Meus Projetos",
        "projects.details": "Ver Detalhes",
        "projects.seeAll": "Ver todos os Projetos",
        "p1.title": "GreenLeaf's AI Assistant",
        "p1.desc": "O GreenLeaf's AI Assistant usa o modelo de IA LLAMA3 para dar respostas personalizadas com base nos dados da empresa logada, armazenados em JSON junto com as credenciais e um histórico de interações salvo.",
        "p2.title": "Zeroducci Store",
        "p2.desc": "Um catálogo online que apresenta roupas infantis em um formato responsivo e visualmente atraente. Usando HTML5, CSS3, JavaScript e Tailwind CSS, garante um layout estruturado, design limpo, funcionalidades interativas e um visual moderno para uma experiência de compra envolvente.",
        "p3.title": "Race Timer - Sistema de Cronometragem",
        "p3.desc": "Um sistema completo desenvolvido em Java para cronometragem de corridas em equipe, com armazenamento em banco de dados e geração de relatórios usando MySQL.",
        "p4.title": "Criptografia com a Cifra de César",
        "p4.desc": "Projeto em Python para criptografar mensagens com senha usando a histórica Cifra de César.",
        "p5.title": "Landing Page sobre as Queimadas no Cerrado Brasileiro",
        "p5.desc": "Criei um site sobre as queimadas no Cerrado brasileiro usando HTML5 e CSS3, com uma calculadora para download feita no MIT App Inventor.",
        "p6.title": "GreenLeaf",
        "p6.desc": "Uma Calculadora de Redução de Carbono feita no MIT App Inventor, criada para estimar reduções da pegada de carbono de forma eficiente.",
        "p7.title": "Jogo de Suspense Sim ou Não",
        "p7.desc": "Um pequeno jogo de suspense que criei como presente, desenvolvido em HTML5, CSS3 e principalmente JavaScript, usando bastante funções de Timeout para efeitos dinâmicos.",
        "p8.title": "Portfólio Wii",
        "p8.desc": "Um portfólio interativo inspirado no menu do Nintendo Wii, feito com React e Vite, com backend em Express e Supabase.",
        "p9.title": "Site Reativo a Áudio",
        "p9.desc": "Um site cujo visual reage ao áudio em tempo real, feito com React, Vite e Tailwind CSS.",
        "p11.title": "Este Portfólio",
        "p11.desc": "O site em que você está agora. O fundo 3D e a interface se movem na batida da música, tudo feito sem frameworks.",

        "p10.title": "EarthLens",
        "p10.desc": "Um script em Python que baixa imagens do satélite CBERS-4A, do INPE, reduz o tamanho delas e salva tudo em um banco de dados MySQL.",

        "contact.title": "Fale Comigo",
        "contact.text": "Estou aberto a vagas júnior, freelas e colaborações, ou simplesmente conversar sobre tecnologia. Fique à vontade para me chamar, responderei o mais rápido possível!",
        "contact.phone": "Telefone",
        "contact.location": "Localização",
        "contact.locationValue": "Goiânia, Goiás, Brasil",
        "form.name": "Nome",
        "form.namePh": "Seu nome",
        "form.emailPh": "Seu email",
        "form.subject": "Assunto",
        "form.subjectPh": "Assunto da mensagem",
        "form.message": "Mensagem",
        "form.messagePh": "Sua mensagem",
        "form.send": "Enviar Mensagem",
        "form.sent": "Mensagem enviada com sucesso! Entrarei em contato em breve.",
        "form.error": "Preencha todos os campos do formulário antes de enviar!",
        "form.sending": "Enviando...",
        "form.fail": "A mensagem não foi enviada. Tente de novo ou me mande um email.",

        "nav.palette": "Paleta de cores",
        "hero.menu": "Menu",
        "intro.title": "Continuar com áudio?",
        "intro.text": "O site se move com a batida da música.",
        "intro.on": "Com áudio",
        "intro.off": "Sem áudio",
        "intro.welcome": "Bem-vindo",

        "player.play": "Tocar ou pausar a música",
        "player.mute": "Silenciar",
        "player.volume": "Volume",
        "player.seek": "Posição da música",

        "close.l1": "Código limpo.",
        "close.l2": "Design intuitivo.",
        "close.l3": "Soluções inovadoras.",

        "credits.title": "Créditos",
        "credits.music": "Músicas deste site",

        "footer.rights": "© 2026 Heitor Janko. Todos os direitos reservados.",

        "lang.switchLabel": "Switch to English"
    }
};

let currentLang = localStorage.getItem('lang') || 'en';

// Retorna o texto traduzido de uma chave no idioma atual
const t = (key) => (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || key;

function applyLanguage(lang) {
    currentLang = translations[lang] ? lang : 'en';
    localStorage.setItem('lang', currentLang);

    document.documentElement.lang = currentLang === 'pt' ? 'pt-BR' : 'en';
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]').content = t('meta.description');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-label]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nLabel));
    });

    // Atualiza os botões de idioma (desktop e mobile)
    document.querySelectorAll('.lang-toggle').forEach(btn => {
        btn.setAttribute('aria-label', t('lang.switchLabel'));
        btn.title = t('lang.switchLabel');
        btn.querySelectorAll('[data-lang]').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.lang === currentLang);
        });
    });
    document.dispatchEvent(new Event('idioma')); // quem divide texto em palavras refaz a divisão
}

document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        applyLanguage(currentLang === 'en' ? 'pt' : 'en');
    });
});

applyLanguage(currentLang);
