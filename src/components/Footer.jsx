export default function Footer(){
  return (
    <footer className="footer site-footer">
      <div className="container footer-grid">
        {/* Marca + redes */}
        <div className="footer-brand">
          <div className="brand-row">
            <img src="/logo-estimaflow.png" alt="EstimaFlow" className="footer-logo" />
            <span className="footer-title">EstimaFlow</span>
          </div>
          <p className="muted">Planejamento ágil com clareza e colaboração.</p>

          <div className="socials">
            {/* IFSP */}
            <a className="social-btn" aria-label="IFSP São João da Boa Vista"
               href="https://www.sbv.ifsp.edu.br/" target="_blank" rel="noreferrer">
              {/* ícone 'instituição' simples */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 10l9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-9z"/>
              </svg>
            </a>

            {/* LinkedIn */}
            <a className="social-btn" aria-label="LinkedIn"
               href="https://www.linkedin.com/in/suzanavieirabenicio" target="_blank" rel="noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.5 8h4v15h-4V8zm7.5 0h3.8v2.05h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V23H15.4v-6.6c0-1.57-.03-3.6-2.2-3.6-2.2 0-2.54 1.72-2.54 3.5V23H8V8z"/></svg>
            </a>

            {/* GitHub */}
            <a className="social-btn" aria-label="GitHub"
               href="https://github.com/SuzanaVS" target="_blank" rel="noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.73.5.98 5.24.98 11.5c0 4.86 3.15 8.98 7.51 10.43.55.1.75-.24.75-.53 0-.26-.01-1.12-.02-2.04-3.05.66-3.7-1.3-3.7-1.3-.5-1.27-1.23-1.61-1.23-1.61-1-.69.08-.68.08-.68 1.11.08 1.7 1.14 1.7 1.14.99 1.69 2.6 1.2 3.24.92.1-.72.39-1.2.71-1.48-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.14-2.95-.11-.28-.5-1.41.11-2.94 0 0 .95-.3 3.12 1.12A10.8 10.8 0 0 1 12 6.8c.96 0 1.92.13 2.82.38 2.16-1.42 3.11-1.12 3.11-1.12.61 1.53.23 2.66.12 2.94.71.77 1.13 1.75 1.13 2.95 0 4.24-2.58 5.15-5.03 5.42.41.35.77 1.04.77 2.1 0 1.52-.01 2.74-.01 3.12 0 .29.2.64.76.53A10.52 10.52 0 0 0 23 11.5C23 5.24 18.27.5 12 .5z"/></svg>
            </a>

            {/* Instagram — usei o link direto limpo */}
            <a className="social-btn" aria-label="Instagram"
               href="https://www.instagram.com/hay_suh?igsh=ZGx0czN5MXBvaXMx" target="_blank" rel="noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm10 2H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm-5 3.5A5.5 5.5 0 1 1 6.5 13 5.5 5.5 0 0 1 12 7.5zm0 2A3.5 3.5 0 1 0 15.5 13 3.5 3.5 0 0 0 12 9.5zM18 6.3a1 1 0 1 1-1 1 1 1 0 0 1 1-1z"/></svg>
            </a>
          </div>
        </div>

        {/* Colunas */}
        <div className="footer-col">
          <h4>Sobre</h4>
          <ul>
            <li><a href="#sobre">O EstimaFlow</a></li>
            <li><a href="#diferenciais">Diferenciais</a></li>
            <li><a href="#dev">Desenvolvedora</a></li>
            <li><a href="/roadmap">Roadmap</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Recursos</h4>
          <ul>
            <li><a href="/#sobre">Planning Poker</a></li>
            <li><a href="/#sobre">Decks & voto secreto</a></li>
            <li><a href="/room">Criar sala</a></li>
            <li><a href="/faq">Ajuda / FAQ</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Políticas</h4>
          <ul>
            <li><a href="/privacy">Privacidade</a></li>
            <li><a href="/data-usage">Uso de dados</a></li>
            <li><a href="/terms">Termos de uso</a></li>
            <li><a href="/contact">Contato</a></li>
          </ul>
        </div>
      </div>

      {/* Barra final centralizada */}
      <div className="footer-bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} EstimaFlow — feito com ♥ por Suzana.</p>
        </div>
      </div>
    </footer>
  )
}
