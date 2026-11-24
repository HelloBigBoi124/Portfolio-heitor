// Traduções do site (EN / PT)
const translations = {
    en: {
        "meta.title": "Heitor Janko | Fullstack Developer",
        "nav.home": "Home",
        "nav.about": "About",
        "nav.skills": "Skills",
        "nav.projects": "Projects",
        "nav.contact": "Contact",

        "hero.role": "Fullstack Developer",
        "hero.tagline": "Turning ideas into reality through clean code, intuitive design, and innovative solutions.",
        "hero.seeProjects": "See Projects",
        "hero.contact": "Contact",

        "about.title": "About Me",
        "about.subtitle": "Full-stack Developer Passionate About Technology.",
        "about.p1": "I'm Heitor Janko, a full-stack developer passionate about technology and innovation. With expertise in HTML, CSS, JavaScript, Bootstrap, and React on the front-end, and proficiency in Java and Python on the back-end, I build scalable and high-performance web solutions.",
        "about.p2": "My experience with databases such as MySQL, PostgreSQL, Oracle, and SQL Server allows me to develop efficient and well-structured systems. Always seeking improvement, I constantly challenge myself to create innovative solutions that add value and positively impact the projects I work on.",
        "about.web": "Web Development",
        "about.software": "Software Development",
        "about.database": "Database Engineering and Administration.",
        "about.devops": "DevOps",
        "about.resume": "Download Resume/CV",

        "skills.title": "My Skills",
        "skills.backend": "Backend & Others",
        "skills.tech": "Technologies I use",
        "skills.database": "Database",

        "projects.title": "My Projects",
        "projects.details": "View Details",
        "projects.seeAll": "See all Projects",
        "p1.title": "Project - GreenLeaf's AI Assistant",
        "p1.desc": "GreenLeaf's AI Assistant uses the LLAMA3 AI model to give personalized answers based on the logged-in company's data, stored in JSON along with credentials and a saved interaction history.",
        "p2.title": "Project - Zeroducci Store",
        "p2.desc": "An online catalog that presents children's clothing in a responsive and visually appealing format. Using HTML5, CSS3, JavaScript, and Tailwind CSS, it ensures a structured layout, clean design, interactive functionality, and modern styling for an engaging shopping experience.",
        "p3.title": "Project - Race Timer - Timing System",
        "p3.desc": "A complete system developed with Java for team race timing, with database storage and report generation using MySQL.",
        "p4.title": "Project - Cryptography with the Caesar Cipher",
        "p4.desc": "Python Project for Message Encryption with a Password Using the Historic Caesar Cipher.",
        "p5.title": "Project - Landing Page about the Wildfires in the Brazilian Cerrado",
        "p5.desc": "Created a website on Brazilian Cerrado wildfires using HTML5 and CSS3, with a downloadable calculator made in MIT App Inventor.",
        "p6.title": "Project - GreenLeaf",
        "p6.desc": "A Carbon Reduction Calculator built with MIT App Inventor, designed to estimate carbon footprint reductions efficiently.",
        "p7.title": "Project - Yes or No Suspense Game",
        "p7.desc": "A small suspense game I created as a gift, developed in HTML5, CSS3, and primarily JavaScript, utilizing Timeout functions extensively for dynamic effects.",
        "p8.title": "Project - Wii Portfolio",
        "p8.desc": "An interactive portfolio inspired by the Nintendo Wii menu, built with React and Vite, with an Express and Supabase backend.",
        "p9.title": "Project - Audio Reactive Website",
        "p9.desc": "A website whose visuals react in real time to audio, built with React, Vite and Tailwind CSS.",

        "contact.title": "Contact Me",
        "contact.getInTouch": "Get In Touch",
        "contact.text": "I'm interested in freelance opportunities, challenging projects, or simply chatting about technology. Feel free to reach out, and I'll respond as soon as possible!",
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

        "footer.role": "Fullstack Developer",
        "footer.rights": "© 2024 Heitor Janko. All Rights Reserved.",

        "lang.switchLabel": "Mudar para Português"
    },
    pt: {
        "meta.title": "Heitor Janko | Desenvolvedor Fullstack",
        "nav.home": "Início",
        "nav.about": "Sobre",
        "nav.skills": "Habilidades",
        "nav.projects": "Projetos",
        "nav.contact": "Contato",

        "hero.role": "Desenvolvedor Fullstack",
        "hero.tagline": "Transformando ideias em realidade com código limpo, design intuitivo e soluções inovadoras.",
        "hero.seeProjects": "Ver Projetos",
        "hero.contact": "Contato",

        "about.title": "Sobre Mim",
        "about.subtitle": "Desenvolvedor Full-stack Apaixonado por Tecnologia.",
        "about.p1": "Sou Heitor Janko, desenvolvedor full-stack apaixonado por tecnologia e inovação. Com experiência em HTML, CSS, JavaScript, Bootstrap e React no front-end, e domínio de Java e Python no back-end, construo soluções web escaláveis e de alto desempenho.",
        "about.p2": "Minha experiência com bancos de dados como MySQL, PostgreSQL, Oracle e SQL Server me permite desenvolver sistemas eficientes e bem estruturados. Sempre buscando evoluir, me desafio constantemente a criar soluções inovadoras que agreguem valor e impactem positivamente os projetos em que trabalho.",
        "about.web": "Desenvolvimento Web",
        "about.software": "Desenvolvimento de Software",
        "about.database": "Engenharia e Administração de Banco de Dados.",
        "about.devops": "DevOps",
        "about.resume": "Baixar Currículo",

        "skills.title": "Minhas Habilidades",
        "skills.backend": "Backend e Outros",
        "skills.tech": "Tecnologias que uso",
        "skills.database": "Banco de Dados",

        "projects.title": "Meus Projetos",
        "projects.details": "Ver Detalhes",
        "projects.seeAll": "Ver todos os Projetos",
        "p1.title": "Projeto - GreenLeaf's AI Assistant",
        "p1.desc": "O GreenLeaf's AI Assistant usa o modelo de IA LLAMA3 para dar respostas personalizadas com base nos dados da empresa logada, armazenados em JSON junto com as credenciais e um histórico de interações salvo.",
        "p2.title": "Projeto - Zeroducci Store",
        "p2.desc": "Um catálogo online que apresenta roupas infantis em um formato responsivo e visualmente atraente. Usando HTML5, CSS3, JavaScript e Tailwind CSS, garante um layout estruturado, design limpo, funcionalidades interativas e um visual moderno para uma experiência de compra envolvente.",
        "p3.title": "Projeto - Race Timer - Sistema de Cronometragem",
        "p3.desc": "Um sistema completo desenvolvido em Java para cronometragem de corridas em equipe, com armazenamento em banco de dados e geração de relatórios usando MySQL.",
        "p4.title": "Projeto - Criptografia com a Cifra de César",
        "p4.desc": "Projeto em Python para criptografar mensagens com senha usando a histórica Cifra de César.",
        "p5.title": "Projeto - Landing Page sobre as Queimadas no Cerrado Brasileiro",
        "p5.desc": "Criei um site sobre as queimadas no Cerrado brasileiro usando HTML5 e CSS3, com uma calculadora para download feita no MIT App Inventor.",
        "p6.title": "Projeto - GreenLeaf",
        "p6.desc": "Uma Calculadora de Redução de Carbono feita no MIT App Inventor, criada para estimar reduções da pegada de carbono de forma eficiente.",
        "p7.title": "Projeto - Jogo de Suspense Sim ou Não",
        "p7.desc": "Um pequeno jogo de suspense que criei como presente, desenvolvido em HTML5, CSS3 e principalmente JavaScript, usando bastante funções de Timeout para efeitos dinâmicos.",
        "p8.title": "Projeto - Portfólio Wii",
        "p8.desc": "Um portfólio interativo inspirado no menu do Nintendo Wii, feito com React e Vite, com backend em Express e Supabase.",
        "p9.title": "Projeto - Site Reativo a Áudio",
        "p9.desc": "Um site cujo visual reage ao áudio em tempo real, feito com React, Vite e Tailwind CSS.",

        "contact.title": "Fale Comigo",
        "contact.getInTouch": "Entre em Contato",
        "contact.text": "Tenho interesse em oportunidades freelance, projetos desafiadores ou simplesmente conversar sobre tecnologia. Fique à vontade para me chamar, responderei o mais rápido possível!",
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

        "footer.role": "Desenvolvedor Fullstack",
        "footer.rights": "© 2024 Heitor Janko. Todos os direitos reservados.",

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

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    // Atualiza os botões de idioma (desktop e mobile)
    document.querySelectorAll('.lang-toggle').forEach(btn => {
        btn.setAttribute('aria-label', t('lang.switchLabel'));
        btn.title = t('lang.switchLabel');
        btn.querySelectorAll('[data-lang]').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.lang === currentLang);
        });
    });
}

document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        applyLanguage(currentLang === 'en' ? 'pt' : 'en');
    });
});

applyLanguage(currentLang);
