import React, { useEffect, useState } from 'react';

interface ProjectDetails {
  lgNumber: string;
  collegeName: string;
  groupMembers: string;
}

const STORAGE_KEY = 'one-bit-memory-project-info-v1';

const DEFAULT_PROJECT_DETAILS: ProjectDetails = {
  lgNumber: 'LG-06',
  collegeName: 'Department of Computer Engineering (B.Tech COA)',
  groupMembers: 'Pravallika, Shashank, Rishi, Abhiram, Manivardhan, Arjun',
};

const UNDERSTAND_ITEMS = [
  {
    term: 'What is a binary bit?',
    explanation: 'A binary bit is the smallest unit of digital data. It holds only 0 or 1.',
  },
  {
    term: 'What is a multiplexer?',
    explanation:
      'A multiplexer (2:1 MUX) is a digital switch. It chooses one of two inputs (I0 or I1) using the SAVE line.',
  },
  {
    term: 'What is a D flip-flop?',
    explanation:
      'A D flip-flop is a one-bit storage element. It copies its D input to output Q only when the clock rises.',
  },
  {
    term: 'What is a clock?',
    explanation:
      'A clock is a timing pulse that switches between 0 and 1. The rising edge (0 → 1) tells the flip-flop when to update.',
  },
  {
    term: 'What is feedback?',
    explanation:
      'Feedback sends the stored output Q back into MUX input I0. This lets the circuit remember its old value.',
  },
  {
    term: 'What is the difference between saving and holding?',
    explanation:
      'Saving (SAVE = 1) loads new DATA on the next rising clock edge. Holding (SAVE = 0) keeps the old value through feedback.',
  },
];

const VIVA_QUESTIONS = [
  {
    q: '1. What is one-bit memory?',
    a: 'A circuit that stores one binary value.',
  },
  {
    q: '2. Why is a D flip-flop used?',
    a: 'It stores the selected bit on the rising clock edge.',
  },
  {
    q: '3. Why is a multiplexer used?',
    a: 'It selects new data or the previously stored value.',
  },
  {
    q: '4. What happens when SAVE is 0?',
    a: 'The circuit keeps the previous value.',
  },
  {
    q: '5. What happens when SAVE is 1?',
    a: 'The next rising clock edge stores DATA.',
  },
  {
    q: '6. What is the memory capacity?',
    a: 'One bit.',
  },
];

export const UnderstandCircuitSection: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="panel collapsible-panel" aria-label="Understand the Circuit">
      <button
        type="button"
        className="collapse-toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <div>
          <h2>Understand the Circuit</h2>
          <p className="panel-subtitle">Simple beginner explanations of every building block</p>
        </div>
        <span className="collapse-pill">{expanded ? 'Hide ▲' : 'Show ▼'}</span>
      </button>

      {expanded && (
        <div className="collapsible-content understand-grid">
          {UNDERSTAND_ITEMS.map((item) => (
            <article key={item.term} className="info-card">
              <h3>{item.term}</h3>
              <p>{item.explanation}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export const VivaSection: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="panel collapsible-panel" aria-label="Viva Preparation">
      <button
        type="button"
        className="collapse-toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <div>
          <h2>Viva Preparation</h2>
          <p className="panel-subtitle">Quick questions and answers for your COA presentation</p>
        </div>
        <span className="collapse-pill">{expanded ? 'Hide ▲' : 'Show ▼'}</span>
      </button>

      {expanded && (
        <div className="collapsible-content viva-list">
          {VIVA_QUESTIONS.map((item) => (
            <article key={item.q} className="viva-item">
              <h3>{item.q}</h3>
              <p>
                <strong>Answer:</strong> {item.a}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export const ProjectInfoSection: React.FC = () => {
  const [details, setDetails] = useState<ProjectDetails>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PROJECT_DETAILS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PROJECT_DETAILS;
  });

  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(details));
    } catch {
      // Ignore storage errors
    }
  }, [details]);

  return (
    <section className="panel project-info-panel" aria-label="Project Information">
      <div className="panel-heading">
        <div>
          <span className="project-tag">B.Tech COA Project Information</span>
          <h2>One-Bit Memory Using D Flip-Flop and Multiplexer</h2>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setEditing((prev) => !prev)}
        >
          {editing ? 'Done Editing' : 'Edit Details'}
        </button>
      </div>

      {editing ? (
        <div className="project-form">
          <label className="form-field">
            <span>LG Number</span>
            <input
              type="text"
              value={details.lgNumber}
              onChange={(e) => setDetails({ ...details, lgNumber: e.target.value })}
              placeholder="e.g. LG-04"
            />
          </label>
          <label className="form-field">
            <span>College Name</span>
            <input
              type="text"
              value={details.collegeName}
              onChange={(e) => setDetails({ ...details, collegeName: e.target.value })}
              placeholder="Enter college name"
            />
          </label>
          <label className="form-field form-field--wide">
            <span>Group Members</span>
            <input
              type="text"
              value={details.groupMembers}
              onChange={(e) => setDetails({ ...details, groupMembers: e.target.value })}
              placeholder="Names of group members"
            />
          </label>
        </div>
      ) : (
        <div className="project-meta-grid">
          <div className="meta-box">
            <span className="meta-label">LG Number</span>
            <span className="meta-value">{details.lgNumber || '—'}</span>
          </div>
          <div className="meta-box">
            <span className="meta-label">College Name</span>
            <span className="meta-value">{details.collegeName || '—'}</span>
          </div>
          <div className="meta-box meta-box--wide">
            <span className="meta-label">Group Members</span>
            <span className="meta-value">{details.groupMembers || '—'}</span>
          </div>
        </div>
      )}
    </section>
  );
};
