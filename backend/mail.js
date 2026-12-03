// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDcMg-F0VZ0pR7tygTbadQ2pfMYcKvqE54",
    authDomain: "contactform-c546f.firebaseapp.com",
    databaseURL: "https://contactform-c546f-default-rtdb.firebaseio.com",
    projectId: "contactform-c546f",
    storageBucket: "contactform-c546f.firebasestorage.app",
    messagingSenderId: "187022137870",
    appId: "1:187022137870:web:0d1525bae7ccbcefe4fa5f"
  };  

  document.getElementById('contactForm').addEventListener('submit', submitForm);
  const formButton = document.getElementById('form-button');
  const bellSFX =  new Audio('audio/bell_sfx.mp3');
  const hit1SFX = new Audio('audio/hit1_sfx.mp3');
  const hit2SFX = new Audio('audio/hit2_sfx.mp3');
  bellSFX.volume = 0.2;
  hit1SFX.volume = 0.2;
  hit2SFX.volume = 0.2;
  var playSFX = 1;
  const numberSFX = () => {
    playSFX = Math.floor(Math.random() * 2) + 1
  }

  //Formulário
  function submitForm(e) {
    e.preventDefault();
    
    var nameContent = getElementVal('nameId').trim();
    var emailContent = getElementVal('emailId').trim();
    var subjectContent = getElementVal('subjectId').trim();
    var messageContent = getElementVal('messageId').trim();

    if (nameContent === "" || emailContent === "" || subjectContent === "" || messageContent === "") {        
            numberSFX();
            buttonFormError();
        } else {
            formButton.disabled = true; // um clique, uma mensagem
            formButton.innerText = t('form.sending');
            saveMessages(nameContent, emailContent, subjectContent, messageContent)
                .then(() => { this.reset(); buttonFormSent(); })
                .catch(() => buttonFormError('form.fail', 5000))
                .finally(() => { formButton.disabled = false; });
        }
  };

// o Firebase só é ligado quando alguém envia uma mensagem; sem resposta em 15 segundos, avisa que não foi
const saveMessages = (nameContent, emailContent, subjectContent, messageContent) => {
    const enviar = async () => {
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
        await firebase.auth().signInAnonymously();
        await firebase.database().ref('contactForm').push().set({
            name : nameContent,
            email : emailContent,
            subject : subjectContent,
            message : messageContent
        });
    };
    return Promise.race([enviar(), new Promise((_, falhar) => setTimeout(falhar, 15000))]);
}

const getElementVal = (id) => {
    return document.getElementById(id).value;
};

const buttonFormSent = () => {
    formButton.innerText = t('form.sent');
    formButton.classList.remove('form-button');
    formButton.classList.add('form-sent');
    bellSFX.play();
    setTimeout(() => {
        formButton.innerText = t('form.send');
        formButton.classList.remove('form-sent');
        formButton.classList.add('form-button');
    }, 5000)  
}

const buttonFormError = (texto = 'form.error', tempo = 1000) => {
    formButton.innerText = t(texto);
    formButton.classList.remove('form-button');
    formButton.classList.add('form-error');
    formButton.classList.add('error-clicked')
    if (playSFX === 1) {
        hit1SFX.play();
    }  else {
        hit2SFX.play();
    }
    
    setTimeout(() => {
        formButton.innerText = t('form.send');
        formButton.classList.remove('form-error');
        formButton.classList.add('form-button');
    }, tempo)
    setTimeout(() => {
        formButton.classList.remove('error-clicked')
    }, 150)
}
