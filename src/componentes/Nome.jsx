// Texto que brilha na batida. O brilho é um elemento à parte: só a opacidade dele muda, sem redesenhar o texto.
export default function Nome({ children, className = 'nome', ...resto }) {
    return <span className={className} {...resto}>{children}<i className="brilho" data-t={children} aria-hidden="true" /></span>;
}
