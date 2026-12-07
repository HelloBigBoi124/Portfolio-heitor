import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { IdiomaProvider } from './contextos/Idioma.jsx';
import { TemaProvider } from './contextos/Tema.jsx';
import './estilos.css';

createRoot(document.getElementById('raiz')).render(
    <StrictMode>
        <IdiomaProvider><TemaProvider><App /></TemaProvider></IdiomaProvider>
    </StrictMode>
);
