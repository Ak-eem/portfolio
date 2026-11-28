import { toolchain, type Tech } from '../data/stack';

function Item({ tech }: { tech: Tech }) {
  return (
    <li className="tool">
      {tech.path ? (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tech.path} /></svg>
      ) : (
        <span className="tool-mono" aria-hidden="true">{tech.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2)}</span>
      )}
      <span>{tech.name}</span>
    </li>
  );
}

/**
 * Two rows of tools drifting in opposite directions. Each row is rendered twice so the loop is seamless;
 * the copy is hidden from assistive tech. With reduced motion it becomes a static, wrapping list.
 */
export default function Toolchain() {
  return (
    <div className="toolchain">
      <p className="mono toolchain-title">Toolchain: what I build with</p>
      {toolchain.map((row, i) => (
        <div className={`loop${i % 2 ? ' is-reverse' : ''}`} key={i}>
          <ul className="loop-track" aria-label={i ? 'AI, data and real-time tools' : 'Product engineering tools'}>
            {row.map((tech) => <Item tech={tech} key={tech.name} />)}
          </ul>
          <ul className="loop-track" aria-hidden="true">
            {row.map((tech) => <Item tech={tech} key={tech.name} />)}
          </ul>
        </div>
      ))}
    </div>
  );
}
