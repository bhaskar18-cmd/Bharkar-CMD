import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Cpu,
  Mail,
  Send,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import Navbar from './components/Navbar';
import SpaceObservatory from './components/SpaceObservatory';
import ProjectModal from './components/ProjectModal';
import { PROFILE, PROJECTS, SKILL_GROUPS, TIMELINE } from './data/portfolioData';

const CATEGORIES = ['All', 'Electrical', 'AI Apps', 'Renewables'];

function SkillIcon({ groupKey }) {
  if (groupKey === 'electrical') return <Zap size={18} color="#f5b942" />;
  if (groupKey === 'ai') return <Sparkles size={18} color="#56b6d8" />;
  return <Wrench size={18} color="#94a3b8" />;
}

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [formNotice, setFormNotice] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const filteredProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeCategory);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setFormNotice('Please fill in your name, email, and message.');
      return;
    }
    setFormNotice(
      `Thanks ${formState.name}! This is a demo form — connect your preferred email service later to receive messages directly.`
    );
    setFormState({ name: '', email: '', message: '' });
  };

  return (
    <div id="top">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main>
        {/* Hero */}
        <section className="hero">
          <div className="container">
            <div className="hero-header">
              <div className="hero-kicker">
                <span>{PROFILE.role}</span>
                <span className="hero-kicker-sep">•</span>
                <span>{PROFILE.tagline}</span>
                <span className="hero-kicker-sep">•</span>
                <span>{PROFILE.location}</span>
              </div>

              <h1 className="hero-title">{PROFILE.name}</h1>

              <p className="hero-subtitle">{PROFILE.heroSummary}</p>

              <div className="hero-cta">
                <a href="#projects" className="btn btn-primary">
                  <span>View Demo Projects</span>
                  <ArrowUpRight size={17} />
                </a>
                <a href="#contact" className="btn btn-secondary">
                  <Mail size={16} />
                  <span>Contact Me</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Solar System & Live Satellites */}
        <SpaceObservatory />

        {/* About & Hobby */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-header">
              <div className="mono-label">About</div>
              <h2 className="section-title">Engineering fundamentals, powered by curiosity</h2>
              <p className="section-desc">
                Combining the analytical discipline of Electrical Engineering with the creative
                speed of building apps using AI.
              </p>
            </div>

            <div className="about-grid">
              <div>
                <div className="about-prose">
                  <p>
                    I am <strong>{PROFILE.name}</strong>, focused on{' '}
                    <strong>Electrical Engineering</strong> — drawn to how energy is generated,
                    controlled, and transformed into systems people rely on every day.
                  </p>
                  <p>
                    Beyond circuits, power systems, and lab work, my favorite hobby is{' '}
                    <strong>creating apps with AI</strong>. I love turning concepts, calculators,
                    and everyday ideas into clean, interactive software prototypes where technology
                    feels intuitive and genuinely helpful.
                  </p>
                  <p>
                    This portfolio is currently set up with demo projects and placeholder links so I
                    can easily plug in live demos, repositories, and social profiles as I ship more
                    work.
                  </p>
                </div>

                <div className="focus-cards">
                  <div className="focus-card">
                    <div className="focus-card-icon">
                      <Zap size={18} />
                    </div>
                    <h3>Electrical Engineering</h3>
                    <p>
                      Circuits, power flow, electrical machines, and renewable energy systems built
                      on solid analytical fundamentals.
                    </p>
                  </div>

                  <div className="focus-card">
                    <div className="focus-card-icon cyan">
                      <Cpu size={18} />
                    </div>
                    <h3>AI App Building (Hobby)</h3>
                    <p>
                      Rapidly prototyping web tools, dashboards, and helpful apps with modern AI
                      workflows whenever inspiration strikes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="timeline-card">
                <h3>
                  <span>Journey &amp; Focus</span>
                  <span className="mono-label">Overview</span>
                </h3>
                <div className="timeline-list">
                  {TIMELINE.map((item) => (
                    <div key={item.title} className="timeline-item">
                      <div className="timeline-period">{item.period}</div>
                      <h4 className="timeline-role">{item.title}</h4>
                      <p className="timeline-desc">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-header">
              <div className="mono-label">Projects</div>
              <h2 className="section-title">Selected Demo Showcase</h2>
              <p className="section-desc">
                A starter set of projects reflecting Electrical Engineering, AI apps, and renewable
                energy. Click any card to inspect the case study.
              </p>
            </div>

            <div className="projects-toolbar">
              <div className="filter-group" role="tablist" aria-label="Filter projects by category">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === category}
                    className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="demo-note">Placeholder demos — links editable later</div>
            </div>

            <div className="projects-grid">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="project-card"
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${project.title}`}
                >
                  <div className="project-thumb">
                    <img src={project.image} alt={project.title} loading="lazy" />
                  </div>
                  <div className="project-body">
                    <div className="project-meta">
                      <span>{project.category}</span>
                      <span>{project.year}</span>
                    </div>
                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-summary">{project.summary}</p>
                    <div className="tag-row">
                      {project.tags.map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="project-footer">
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        Demo preview
                      </span>
                      <span>
                        Case study <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="section">
          <div className="container">
            <div className="section-header">
              <div className="mono-label">Capabilities</div>
              <h2 className="section-title">Skills &amp; Interests</h2>
              <p className="section-desc">
                Core areas across Electrical Engineering, AI-assisted app creation, and practical
                software tooling.
              </p>
            </div>

            <div className="skills-grid">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="skill-group">
                  <div className="skill-group-header">
                    <SkillIcon groupKey={group.key} />
                    <h3>{group.title}</h3>
                  </div>
                  <div className="skill-list">
                    {group.skills.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section">
          <div className="container">
            <div className="section-header">
              <div className="mono-label">Contact</div>
              <h2 className="section-title">Let’s connect and build something</h2>
              <p className="section-desc">
                Placeholder contact links are ready below so you can drop in your real email,
                GitHub, LinkedIn, and resume later.
              </p>
            </div>

            <div className="contact-grid">
              <div className="contact-info-card">
                <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0, marginBottom: 6 }}>
                  Direct Email
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
                  Click to copy the placeholder address (easy to swap out later).
                </p>

                <div className="email-box">
                  <span className="email-address">{PROFILE.email}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                  >
                    {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <h4
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--text-muted)',
                    marginBottom: 12,
                  }}
                >
                  Social Links (Add Later)
                </h4>

                <div className="social-grid">
                  {PROFILE.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      className="social-link"
                      onClick={(e) => {
                        if (social.placeholder) {
                          e.preventDefault();
                          setFormNotice(
                            `${social.label} link is a placeholder right now — update it in src/data/portfolioData.js when ready.`
                          );
                        }
                      }}
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight size={15} />
                    </a>
                  ))}
                </div>
              </div>

              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-name">Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Your name"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    placeholder="Say hello or share a project idea..."
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  />
                </div>

                {formNotice && (
                  <div className="form-status" role="status">
                    {formNotice}
                  </div>
                )}

                <button type="submit" className="btn btn-primary">
                  <Send size={15} />
                  <span>Send Message (Demo)</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>
            © {new Date().getFullYear()} {PROFILE.name} — {PROFILE.role}
          </span>
          <a href="#top" className="nav-link">
            Back to top ↑
          </a>
        </div>
      </footer>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
