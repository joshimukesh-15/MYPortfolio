import { Component } from 'react';

const EMAIL = 'joshimukesh2005@gmail.com';
const GITHUB_URL = 'https://github.com/joshimukesh-15';
const LINKEDIN_URL = 'https://www.linkedin.com/in/mukesh-joshi-433290379/';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('Portfolio render error:', error, info);
    }
  }

  handleReset() {
    this.setState({ hasError: false });
    if (this.props.onReset) {
      this.props.onReset();
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const base = import.meta.env.BASE_URL || './';
    const resumeHref = `${base}Mukesh_Joshi_Resume.pdf`;

    return (
      <div className="error-boundary-shell">
        <header className="site-nav" aria-label="Recovery navigation">
          <div className="site-nav-bar">
            <a href="#top" className="nav-brand" onClick={this.handleReset}>
              <span className="nav-brand-mark">MJ</span>
              <span className="nav-brand-name">Mukesh Joshi</span>
            </a>

            <nav className="nav-menu" aria-label="Main">
              <a href="#projects" className="nav-cell nav-link hud-label" onClick={this.handleReset}>Projects</a>
              <a href="#skills" className="nav-cell nav-link hud-label" onClick={this.handleReset}>Skills</a>
              <a href="#about" className="nav-cell nav-link hud-label" onClick={this.handleReset}>About</a>
              <a href="#contact" className="nav-cell nav-link hud-label" onClick={this.handleReset}>Contact</a>
            </nav>

            <div className="nav-right">
              <a
                href={resumeHref}
                download="Mukesh_Joshi_Resume.pdf"
                className="nav-cell nav-cta hud-label"
              >
                <span>Resume</span>
              </a>
            </div>
          </div>
        </header>

        <main className="error-boundary-main">
          <section className="wrap error-boundary-card" aria-labelledby="error-boundary-title">
            <p className="hud-label error-boundary-tag">00 / Recovery · Unexpected render error</p>
            <h1 id="error-boundary-title" className="display error-boundary-title">
              Something went <em>wrong.</em>
            </h1>
            <p className="error-boundary-copy">
              A component hit an unexpected error. You can retry rendering or reach out directly using the links below.
            </p>
            <div className="hero-actions error-boundary-actions">
              <button type="button" className="btn btn--solid" onClick={this.handleReset}>
                Try again
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
            </div>
            <div className="error-boundary-links hud-label">
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </div>
          </section>
        </main>
      </div>
    );
  }
}
