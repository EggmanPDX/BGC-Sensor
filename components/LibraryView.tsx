import React, { useState } from 'react';

interface Resource {
  title: string;
  author: string;
  description: string;
  url: string;
  type: 'Book' | 'Article' | 'Framework' | 'Database' | 'Paper';
  free?: boolean;
}

interface Section {
  category: string;
  icon: string;
  iconColor: string;
  resources: Resource[];
}

const LIBRARY: Section[] = [
  {
    category: 'Research Databases',
    icon: 'database',
    iconColor: 'text-secondary',
    resources: [
      {
        title: 'Google re:Work',
        author: 'Google',
        description: 'Full Project Oxygen and Project Aristotle research, manager training decks, facilitator guides, and downloadable workbooks. No registration required.',
        url: 'https://rework.withgoogle.com',
        type: 'Database',
        free: true,
      },
      {
        title: 'Gallup Workplace',
        author: 'Gallup',
        description: 'Hundreds of articles backed by their 75-year longitudinal dataset. Q12 research summaries are freely readable. Annual State of the Global Workplace report requires a form fill, no payment.',
        url: 'https://www.gallup.com/workplace/229424/employee-engagement.aspx',
        type: 'Database',
        free: true,
      },
      {
        title: 'MIT Sloan Management Review',
        author: 'MIT Sloan',
        description: 'Research-grade, peer-reviewed articles on leadership, team dynamics, and hybrid work. Free with email registration — no credit card, no paywall.',
        url: 'https://sloanreview.mit.edu',
        type: 'Database',
        free: true,
      },
      {
        title: 'Center for Creative Leadership (CCL)',
        author: 'CCL',
        description: 'Research articles freely readable. Full 23-model white paper on Leadership Development Models free to download. SBI feedback framework documented in full at no cost.',
        url: 'https://www.ccl.org/articles',
        type: 'Database',
        free: true,
      },
      {
        title: 'Semantic Scholar',
        author: 'Allen Institute for AI',
        description: 'AI-indexed academic papers — most with free PDFs. Search any researcher (Edmondson, Goleman, Hackman) and access their work directly.',
        url: 'https://www.semanticscholar.org',
        type: 'Database',
        free: true,
      },
      {
        title: 'ResearchGate',
        author: 'ResearchGate',
        description: "Edmondson's 1999 psychological safety paper, her 2014 review paper, and dozens of related studies downloadable as free PDFs.",
        url: 'https://www.researchgate.net',
        type: 'Database',
        free: true,
      },
      {
        title: 'Drucker Institute',
        author: 'Drucker Institute',
        description: "Free articles drawn from Peter Drucker's archives applied to modern management. Original Drucker texts also available free on Internet Archive.",
        url: 'https://www.drucker.institute/perspective/articles-and-insights',
        type: 'Database',
        free: true,
      },
    ],
  },
  {
    category: 'Academic Papers',
    icon: 'article',
    iconColor: 'text-emerald-600',
    resources: [
      {
        title: 'Psychological Safety and Learning Behavior in Work Teams',
        author: 'Amy Edmondson (1999)',
        description: 'The foundational paper that established psychological safety as a team-level construct. Free full-text PDF.',
        url: 'https://www.researchgate.net/publication/243774322',
        type: 'Paper',
        free: true,
      },
      {
        title: 'Psychological Safety: History, Renaissance, and Future',
        author: 'Amy Edmondson (2014)',
        description: "Edmondson's comprehensive 15-year review of the field — methodology, findings, and implications for practice. Free PDF.",
        url: 'https://www.researchgate.net/publication/275070993',
        type: 'Paper',
        free: true,
      },
      {
        title: 'Gallup Q12 Meta-Analysis Report',
        author: 'Gallup',
        description: "The world's largest study linking engagement behaviors to 11 performance outcomes including productivity, retention, and safety. Free download after brief form fill.",
        url: 'https://www.gallup.com/workplace/321725/gallup-q12-meta-analysis-report.aspx',
        type: 'Paper',
        free: true,
      },
      {
        title: 'Understand Team Effectiveness — Project Aristotle',
        author: 'Google re:Work',
        description: 'Full findings from Google\'s multi-year study of what makes teams effective. Psychological safety ranked #1 among all factors studied.',
        url: 'https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness',
        type: 'Paper',
        free: true,
      },
    ],
  },
  {
    category: 'Psychological Safety',
    icon: 'shield_person',
    iconColor: 'text-secondary',
    resources: [
      {
        title: 'The Fearless Organization',
        author: 'Amy Edmondson',
        description: 'The definitive guide to creating psychological safety — where people feel safe to speak up, take risks, and admit mistakes.',
        url: 'https://www.amazon.com/Fearless-Organization-Psychological-Workplace-Innovation/dp/1119477247',
        type: 'Book',
      },
      {
        title: 'High-Performing Teams Need Psychological Safety',
        author: 'Harvard Business Review',
        description: 'Why the best teams allow members to take risks without fear of punishment — and how to build that culture.',
        url: 'https://hbr.org/2017/08/high-performing-teams-need-psychological-safety-heres-how-to-create-it',
        type: 'Article',
      },
    ],
  },
  {
    category: 'Bandwidth & Essentialism',
    icon: 'battery_charging_full',
    iconColor: 'text-brand-orange',
    resources: [
      {
        title: 'Essentialism: The Disciplined Pursuit of Less',
        author: 'Greg McKeown',
        description: "A systematic approach to determining where your team's highest point of contribution is — and eliminating everything else.",
        url: 'https://www.amazon.com/Essentialism-Disciplined-Pursuit-Greg-McKeown/dp/0804137382',
        type: 'Book',
      },
      {
        title: 'Beware the Busy Manager',
        author: 'Harvard Business Review',
        description: "Why busyness is not the same as effectiveness, and how great managers protect their teams' focus.",
        url: 'https://hbr.org/2002/02/beware-the-busy-manager',
        type: 'Article',
      },
    ],
  },
  {
    category: 'Trust & Team Dynamics',
    icon: 'handshake',
    iconColor: 'text-brand-gold',
    resources: [
      {
        title: 'The Five Dysfunctions of a Team',
        author: 'Patrick Lencioni',
        description: 'The pyramid model of team trust — why absence of trust is the root cause of every team dysfunction.',
        url: 'https://www.amazon.com/Five-Dysfunctions-Team-Leadership-Fable/dp/0787960756',
        type: 'Book',
      },
      {
        title: 'The Neuroscience of Trust',
        author: 'Harvard Business Review',
        description: 'What managers can do to cultivate trust — backed by brain-scan research on oxytocin and performance.',
        url: 'https://hbr.org/2017/01/the-neuroscience-of-trust',
        type: 'Article',
      },
    ],
  },
  {
    category: 'Servant Leadership',
    icon: 'volunteer_activism',
    iconColor: 'text-emerald-600',
    resources: [
      {
        title: 'Leaders Eat Last',
        author: 'Simon Sinek',
        description: 'Why great leaders sacrifice personal gain for the good of their team — and the biology behind why it works.',
        url: 'https://www.amazon.com/Leaders-Eat-Last-Together-Others/dp/1591845327',
        type: 'Book',
      },
      {
        title: 'What Great Managers Do',
        author: 'Harvard Business Review',
        description: "Great managers don't try to change people. They discover what's unique and capitalize on it.",
        url: 'https://hbr.org/2005/03/what-great-managers-do',
        type: 'Article',
      },
    ],
  },
  {
    category: 'Burnout Prevention',
    icon: 'local_fire_department',
    iconColor: 'text-error',
    resources: [
      {
        title: 'Maslach Burnout Inventory',
        author: 'Christina Maslach & Michael Leiter',
        description: 'The research-based framework behind burnout: exhaustion, cynicism, and inefficacy — and how to reverse them.',
        url: 'https://www.amazon.com/Burnout-Challenge-Managing-Peoples-Workplace/dp/0674988086',
        type: 'Book',
      },
      {
        title: 'Employee Burnout Is a Problem with the Company, Not the Person',
        author: 'Harvard Business Review',
        description: 'Why burnout is a systemic failure, not a personal failing — and the 6 causes leaders must address.',
        url: 'https://hbr.org/2017/04/employee-burnout-is-a-problem-with-the-company-not-the-person',
        type: 'Article',
      },
    ],
  },
];

const TYPE_BADGE: Record<string, string> = {
  Book:      'bg-primary-container/20 text-on-primary-container',
  Article:   'bg-secondary-container text-on-secondary-container',
  Framework: 'bg-surface-container-high text-on-surface-variant',
  Database:  'bg-secondary-container text-on-secondary-container',
  Paper:     'bg-emerald-50 text-emerald-700',
};

const FREE_ICON = (
  <span className="inline-flex items-center gap-xs text-label-caps font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-sm py-xs rounded">
    <span className="material-symbols-outlined text-[12px]">lock_open</span>
    FREE
  </span>
);

export const LibraryView: React.FC = () => {
  const [openSection, setOpenSection] = useState<string | null>('Research Databases');

  const totalCount = LIBRARY.reduce((sum, s) => sum + s.resources.length, 0);

  return (
    <div className="max-w-4xl mx-auto py-lg">

      {/* Page header */}
      <div className="mb-lg">
        <p className="text-label-caps text-on-surface-variant uppercase mb-xs">Leadership Intelligence</p>
        <div className="flex items-end justify-between">
          <h2 className="text-headline-md">Intervention Library</h2>
          <span className="text-label-caps text-on-surface-variant">{totalCount} resources across {LIBRARY.length} categories</span>
        </div>
        <p className="text-body-sm text-on-surface-variant mt-xs">
          Research and books behind every Sensor intervention. Resources marked <span className="text-emerald-700 font-bold">FREE</span> require no purchase or subscription.
        </p>
      </div>

      {/* Accordion sections */}
      <div className="space-y-sm">
        {LIBRARY.map(section => {
          const isOpen = openSection === section.category;
          const freeCount = section.resources.filter(r => r.free).length;

          return (
            <div key={section.category} className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">

              {/* Section header — click to expand */}
              <button
                onClick={() => setOpenSection(isOpen ? null : section.category)}
                className="w-full flex items-center justify-between px-lg py-md hover:bg-surface-container-low transition-colors text-left"
              >
                <div className="flex items-center gap-md">
                  <span className={`material-symbols-outlined text-[20px] ${section.iconColor}`}>{section.icon}</span>
                  <div>
                    <p className="text-body-sm font-bold text-on-surface">{section.category}</p>
                    <p className="text-label-caps text-on-surface-variant">
                      {section.resources.length} resource{section.resources.length !== 1 ? 's' : ''}
                      {freeCount > 0 && <span className="text-emerald-600 ml-xs">· {freeCount} free</span>}
                    </p>
                  </div>
                </div>
                <span className={`material-symbols-outlined text-[20px] text-on-surface-variant transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                  expand_more
                </span>
              </button>

              {/* Resource cards */}
              {isOpen && (
                <div className="border-t border-outline-variant grid grid-cols-1 md:grid-cols-2 gap-md p-lg">
                  {section.resources.map(r => (
                    <a
                      key={r.title}
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group bg-surface-container-low border border-outline-variant rounded-xl p-md hover:border-secondary hover:bg-surface-bright transition-all block"
                    >
                      <div className="flex items-start justify-between gap-sm mb-sm">
                        <h3 className="text-body-sm font-bold text-on-surface group-hover:text-secondary transition-colors leading-snug">
                          {r.title}
                        </h3>
                        <span className={`text-label-caps font-bold px-sm py-xs rounded uppercase shrink-0 ${TYPE_BADGE[r.type]}`}>
                          {r.type}
                        </span>
                      </div>

                      <p className="text-label-caps text-secondary font-bold mb-sm">{r.author}</p>
                      <p className="text-body-sm text-on-surface-variant leading-relaxed mb-md">{r.description}</p>

                      <div className="flex items-center justify-between">
                        {r.free ? FREE_ICON : <span />}
                        <span className="flex items-center gap-xs text-label-caps text-on-surface-variant group-hover:text-secondary transition-colors">
                          <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                          Open
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
