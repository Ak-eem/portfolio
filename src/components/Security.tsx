const checks = [
  { t: 'Sign-in and sessions', d: 'Who gets in, how long they stay signed in, and what happens after they leave.' },
  { t: 'Access to records', d: 'Whether one user can reach another user’s data by changing an ID or a link.' },
  { t: 'Separation between businesses', d: 'Where shared infrastructure holds several customers, each stays fenced off.' },
  { t: 'Injection', d: 'Whether typed input can be turned into database queries, commands or AI instructions.' },
  { t: 'Payments and orders', d: 'Whether a price, a status or a step in the flow can be skipped or altered.' },
];

const findings = [
  { t: 'Prompt injection', d: 'Resisted' },
  { t: 'Cross-business data exposure', d: 'Resisted' },
  { t: 'SQL injection', d: 'Mitigated with parameterised queries' },
];

export default function Security() {
  return (
    <section className="security sheet" id="security" tabIndex={-1} aria-labelledby="security-title">
      <div className="sheet-head mono">
        <span>DWG. AG-05</span><span className="rule" aria-hidden="true" /><span>Security review</span>
      </div>
      <div className="proc-intro">
        <h2 id="security-title" className="display">Security begins at the <em>boundary</em></h2>
        <p>
          Security review is part of the engineering work. I map the boundary, threat-model where customer data meets
          shared infrastructure, and test my assumptions with adversarial scenarios.
        </p>
      </div>
      <div className="sec-grid">
        <div>
          <h3 className="mono sec-label">What I check</h3>
          <ul className="sec-list">
            {checks.map((c) => (
              <li key={c.t}><h4>{c.t}</h4><p>{c.d}</p></li>
            ))}
          </ul>
        </div>
        <div className="sec-report">
          <h3 className="mono sec-label">Audit of my own production multi-tenant platform</h3>
          <dl>
            {findings.map((f) => (
              <div key={f.t}><dt>{f.t}</dt><dd className="mono">{f.d}</dd></div>
            ))}
          </dl>
          <p>These findings are from my own system, not client engagements.</p>
        </div>
      </div>
    </section>
  );
}
