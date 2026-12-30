import React, { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-hero">
          <img src={project.image} alt={project.title} />
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-content">
          <div className="mono-label">
            {project.category} · {project.year}
          </div>
          <h2 id="project-modal-title">{project.title}</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>{project.summary}</p>

          <div className="tag-row">
            {project.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="modal-sections">
            <div className="modal-section-block">
              <h4>Problem</h4>
              <p>{project.problem}</p>
            </div>
            <div className="modal-section-block">
              <h4>Approach</h4>
              <p>{project.approach}</p>
            </div>
            <div className="modal-section-block">
              <h4>Outcome &amp; Demo Note</h4>
              <p>{project.outcome}</p>
            </div>
          </div>

          <div className="modal-actions">
            <a
              href={project.demoUrl}
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                if (project.demoUrl === '#') {
                  e.preventDefault();
                }
              }}
              title="Placeholder link — update in src/data/portfolioData.js"
            >
              <ExternalLink size={15} />
              <span>Live Demo (Add Link Later)</span>
            </a>
            <a
              href={project.repoUrl}
              className="btn btn-secondary btn-sm"
              onClick={(e) => {
                if (project.repoUrl === '#') {
                  e.preventDefault();
                }
              }}
              title="Placeholder link — update in src/data/portfolioData.js"
            >
              <Github size={15} />
              <span>Source Code (Add Link Later)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
