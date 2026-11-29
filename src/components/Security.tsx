const reviews = [
  {
    t: 'Review the critical paths',
    d: 'Authentication and session handling; object-level access control; tenant isolation between businesses; injection classes; and payment and order flows.',
  },
  {
    t: 'Challenge the trust boundaries',
    d: 'I manually review systems I architect and threat-model where tenant data meets shared infrastructure, testing assumptions with adversarial scenarios.',
  },
  {
    t: 'Findings from my own system',
    d: 'In an audit of my own production multi-tenant platform, I confirmed resistance to prompt injection and cross-business data exposure. I also verified that database access uses parameterised queries to mitigate SQL injection. These findings are from my own system, not client engagements.',
  },
];

export default function Security() {
  return (
    <section className="procedure sheet" id="security" aria-labelledby="security-title">
      <div className="sheet-head mono">
        <span>DWG. AG-09</span>
        <span className="rule" aria-hidden="true" />
        <span>Security review</span>
      </div>
      <div className="proc-intro">
        <h2 id="security-title" className="display">Security begins at the boundary.</h2>
        <p>
          Security review is part of the engineering work: map the boundary, challenge
          assumptions, and verify access where data crosses it.
        </p>
      </div>
      <div className="proc-wrap">
        <div className="proc-rail" aria-hidden="true"><i /></div>
        <ol className="proc-list">
          {reviews.map((review, index) => (
            <li className="proc-step" key={review.t}>
              <span className="proc-no mono">{String(index + 1).padStart(2, '0')}</span>
              <h3>{review.t}</h3>
              <p>{review.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
