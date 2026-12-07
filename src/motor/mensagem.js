// Envia a mensagem do formulário pro Firebase (Realtime Database), direto pela API: entra como anônimo e grava em contactForm.
const CHAVE = 'AIzaSyDcMg-F0VZ0pR7tygTbadQ2pfMYcKvqE54'; // chave pública do projeto; quem protege o banco são as regras dele
const BANCO = 'https://contactform-c546f-default-rtdb.firebaseio.com';

async function postar(url, dados) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
    return r.json();
}

export async function enviarMensagem(mensagem) { // { name, email, subject, message }
    const { idToken } = await postar(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${CHAVE}`, { returnSecureToken: true });
    await postar(`${BANCO}/contactForm.json?auth=${idToken}`, mensagem);
}
