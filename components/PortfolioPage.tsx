import React, { useState } from 'react';

interface Project {
  id: string;
  label: string;
  url: string;
  isInternal: boolean;
  liveUrl?: string;
  userRole: string;
  challenge: string;
  solution: string;
  tags: string[];
}

const PROJECTS: Project[] = [
  {
    id: 'bgc-sensor',
    label: 'Project Alpha',
    url: '#dashboard',
    isInternal: true,
    userRole: 'Engineering Manager at a mid-size SaaS company',
    challenge:
      'Leadership had no early-warning system for team health. Burnout and siloing went undetected until attrition hit, costing months of productivity and institutional knowledge.',
    solution:
      'BGC Sensor provides real-time signal monitoring across key team health dimensions — Bandwidth, Trust, Process, and Morale — with a 60-second AI-powered heartbeat that surfaces targeted interventions before problems escalate.',
    tags: ['React', 'TypeScript', 'Gemini API', 'Recharts', 'Vite'],
  },
  {
    id: 'project-beta',
    label: 'Project Beta',
    url: 'https://example.com',
    isInternal: false,
    liveUrl: 'https://example.com',
    userRole: 'Data Analyst at a financial institution',
    challenge:
      'Data silos prevented cross-departmental reporting, leading to disjointed business intelligence and delayed decision-making processes.',
    solution:
      'A unified analytics platform that aggregates disparate data sources into a single queryable layer, enabling real-time dashboards and automated reporting pipelines across all business units.',
    tags: ['Node.js', 'PostgreSQL', 'Docker'],
  },
  {
    id: 'project-gamma',
    label: 'Project Gamma',
    url: 'https://example.com',
    isInternal: false,
    liveUrl: 'https://example.com',
    userRole: 'Product Owner at a SaaS startup',
    challenge:
      'User onboarding was a multi-step, friction-heavy process resulting in a 60% drop-off rate before account activation.',
    solution:
      'A streamlined onboarding flow with contextual guidance, reducing required steps by 70% and integrating progressive disclosure to surface features at the right moment in the user journey.',
    tags: ['Kubernetes', 'Terraform', 'Docker'],
  },
];

const ACCOMPLISHMENTS = [
  'Led the architectural redesign of a global logistics platform, reducing system latency by 40%.',
  'Engineered a real-time data pipeline processing 10M+ events per day with 99.99% uptime.',
  'Scaled infrastructure for a fintech startup from 10k to 1M+ active users.',
];

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    style={{ flexShrink: 0, marginTop: 2 }}
  >
    <circle cx="8" cy="8" r="7.5" stroke="var(--color-secondary)" />
    <path
      d="M5 8l2 2 4-4"
      stroke="var(--color-secondary)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="var(--color-on-surface-variant)"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3H3a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3" />
    <path d="M10 2h4v4" />
    <path d="M14 2L7 9" />
  </svg>
);

const UserIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    <circle cx="7" cy="5" r="2.5" />
    <path d="M2 12c0-2.761 2.239-4 5-4s5 1.239 5 4" />
  </svg>
);

const TrendIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="var(--color-secondary)"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 13l4-4 3 3 5-6" />
    <path d="M12 6h4v4" />
  </svg>
);

const IframePreview: React.FC<{ project: Project }> = ({ project }) => {
  const [errored, setErrored] = useState(false);

  if (project.isInternal) {
    return (
      <div className="iframe-container">
        <div className="iframe-fallback">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-outline)"
            strokeWidth="1.5"
          >
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
          <span
            className="type-label-md"
            style={{ color: 'var(--color-on-surface-variant)' }}
          >
            Live Demo
          </span>
          <a
            href="#dashboard"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--color-surface)',
              background: 'var(--color-primary)',
              padding: '8px 20px',
              borderRadius: 'var(--radius-default)',
              textDecoration: 'none',
              letterSpacing: '0.03em',
            }}
          >
            Open Dashboard →
          </a>
        </div>
      </div>
    );
  }

  if (errored) {
    return (
      <div className="iframe-container">
        <div className="iframe-fallback">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-outline)"
            strokeWidth="1.5"
          >
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
          <span
            className="type-label-md"
            style={{ color: 'var(--color-on-surface-variant)' }}
          >
            Preview unavailable
          </span>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                color: 'var(--color-secondary)',
                textDecoration: 'underline',
              }}
            >
              Open in new tab
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="iframe-container">
      <iframe
        src={project.url}
        sandbox="allow-scripts allow-same-origin allow-forms"
        title={project.label}
        loading="lazy"
        onError={() => setErrored(true)}
      />
    </div>
  );
};

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => (
  <section
    style={{
      borderBottom: '1px solid var(--color-grid-line)',
    }}
  >
    <div
      style={{
        maxWidth: 1440,
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
      }}
    >
      {/* Left: screenshot */}
      <div
        style={{
          borderRight: '1px solid var(--color-grid-line)',
          padding: '32px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <span
            className="type-label-md"
            style={{ color: 'var(--color-secondary)' }}
          >
            {project.label}
          </span>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', opacity: 0.7 }}
              title="Open live project"
            >
              <ExternalLinkIcon />
            </a>
          )}
          {project.isInternal && (
            <a
              href="#dashboard"
              style={{ display: 'flex', opacity: 0.7 }}
              title="Open dashboard"
            >
              <ExternalLinkIcon />
            </a>
          )}
        </div>
        <IframePreview project={project} />
      </div>

      {/* Right: narrative */}
      <div style={{ padding: '32px' }}>
        {/* User persona */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--color-on-surface-variant)',
          }}
        >
          <UserIcon />
          <span
            className="type-label-md"
            style={{ color: 'var(--color-on-surface-variant)' }}
          >
            User&nbsp;&nbsp;
          </span>
          <span
            className="type-body-sm"
            style={{ color: 'var(--color-on-surface-variant)', textTransform: 'none' }}
          >
            {project.userRole}
          </span>
        </div>

        {/* Challenge */}
        <h3
          className="type-headline-sm"
          style={{ color: 'var(--color-on-surface)', marginTop: 24 }}
        >
          The Challenge
        </h3>
        <p
          className="type-body-md"
          style={{ color: 'var(--color-on-surface-variant)', marginTop: 8 }}
        >
          {project.challenge}
        </p>

        {/* Solution */}
        <div className="solution-panel" style={{ marginTop: 20 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
            }}
          >
            <h3
              className="type-headline-sm"
              style={{ color: 'var(--color-on-surface)' }}
            >
              The Solution
            </h3>
            <TrendIcon />
          </div>
          <p
            className="type-body-md"
            style={{ color: 'var(--color-on-surface-variant)', marginTop: 10 }}
          >
            &ldquo;{project.solution}&rdquo;
          </p>
        </div>

        {/* Tech chips */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 20,
          }}
        >
          {project.tags.map((tag) => (
            <span key={tag} className="tech-chip">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export const PortfolioPage: React.FC = () => (
  <div style={{ background: 'var(--color-surface)', minHeight: '100vh' }}>
    {/* Nav */}
    <nav className="portfolio-nav">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            background: 'var(--color-primary)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
        </div>
        <span
          className="type-label-md"
          style={{ color: 'var(--color-primary)', letterSpacing: '0.08em' }}
        >
          Portfolio
        </span>
      </div>
      <a
        href="#dashboard"
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          fontWeight: 500,
          color: 'var(--color-on-surface-variant)',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 14px',
          border: '1px solid var(--color-outline-variant)',
          borderRadius: 'var(--radius-default)',
        }}
      >
        BGC Sensor Dashboard
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M2.5 6h7M6 2.5l3.5 3.5L6 9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </nav>

    {/* Hero */}
    <section
      style={{
        maxWidth: 1440,
        margin: '0 auto',
        padding: '64px 32px 56px',
        borderBottom: '1px solid var(--color-grid-line)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 64,
          alignItems: 'flex-start',
        }}
      >
        {/* Identity */}
        <div>
          <div className="hero-grid-line">
            <h1
              className="type-display-lg"
              style={{ color: 'var(--color-on-surface)' }}
            >
              Alex Chen.
            </h1>
          </div>
          <h2
            className="type-headline-lg"
            style={{ color: 'var(--color-on-surface-variant)', marginTop: 4 }}
          >
            Systems Architect.
          </h2>
          <p
            className="type-body-lg"
            style={{ color: 'var(--color-on-surface-variant)', marginTop: 28, maxWidth: 480 }}
          >
            Systems Architect with over a decade of experience designing and
            deploying high-performance digital infrastructure. Specializing in
            scalable cloud architectures, real-time data processing, and technical
            leadership for complex engineering projects.
          </p>
        </div>

        {/* Accomplishments */}
        <div style={{ paddingTop: 8 }}>
          <p
            className="type-label-md"
            style={{ color: 'var(--color-secondary)', marginBottom: 20 }}
          >
            Key Accomplishments
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {ACCOMPLISHMENTS.map((item, i) => (
              <li key={i} className="accomplishment-item">
                <CheckIcon />
                <span
                  className="type-body-md"
                  style={{ color: 'var(--color-on-surface-variant)' }}
                >
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>

    {/* Projects */}
    {PROJECTS.map((project) => (
      <ProjectCard key={project.id} project={project} />
    ))}

    {/* Footer */}
    <footer
      style={{
        maxWidth: 1440,
        margin: '0 auto',
        padding: '48px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <span
        className="type-label-md"
        style={{ color: 'var(--color-outline)' }}
      >
        Alex Chen · Systems Architect
      </span>
      <div style={{ display: 'flex', gap: 24 }}>
        {['GitHub', 'LinkedIn', 'Email'].map((label) => (
          <span
            key={label}
            className="type-label-md"
            style={{ color: 'var(--color-on-surface-variant)', cursor: 'pointer' }}
          >
            {label}
          </span>
        ))}
      </div>
    </footer>
  </div>
);
