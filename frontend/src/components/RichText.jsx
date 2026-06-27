import { Link } from 'react-router-dom';

// Render text with clickable #hashtags and @mentions
export default function RichText({ text }) {
  const parts = text.split(/(#\w+|@\w+)/g);
  return (
    <span>
      {parts.map((p, i) => {
        if (p.startsWith('#')) {
          const tag = p.slice(1).toLowerCase();
          return <Link key={i} to={`/tag/${tag}`} className="tag">{p}</Link>;
        }
        if (p.startsWith('@')) {
          return <Link key={i} to={`/u/${p.slice(1)}`} className="mention">{p}</Link>;
        }
        return <span key={i}>{p}</span>;
      })}
    </span>
  );
}
