import { Link } from 'react-router-dom';
import Icon from './Icon';
import { useRole } from '../data/roleContext';

export default function Topbar({ crumbs = [] }) {
  const { role, setRole } = useRole();

  return (
    <header style={{ height: 'var(--topbar-height)', flex: 'none', background: 'var(--surface-card)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px' }}>
      <nav style={{ display: 'flex', alignItems: 'center', gap: 9, flex: 1, minWidth: 0 }}>
        {crumbs.map((c, i) => {
          const label = typeof c === 'string' ? c : c.label;
          const to = typeof c === 'string' ? null : c.to;
          const last = i === crumbs.length - 1;
          const style = { font: `var(--weight-${last ? 'semibold' : 'medium'}) 14px/1 var(--font-sans)`, color: last ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap', textDecoration: 'none' };
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              {i > 0 && <span style={{ display: 'inline-flex', color: 'var(--zinc-300)' }}><Icon name="chevron-right" size={15} /></span>}
              {to ? <Link to={to} style={style}>{label}</Link> : <span style={style}>{label}</span>}
            </span>
          );
        })}
      </nav>
      <label title="Contrôle de démonstration — change le profil" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 11px', border: '1px dashed var(--border-input)', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)', flex: 'none' }}>
        <span style={{ display: 'inline-flex', color: 'var(--text-muted)' }}><Icon name="user-cog" size={15} /></span>
        <span style={{ font: 'var(--weight-medium) 10px/1 var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Profil</span>
        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', cursor: 'pointer', font: 'var(--weight-semibold) 13px/1 var(--font-sans)', color: 'var(--text-primary)' }}>
          <option value="admin">Administrateur</option>
          <option value="user">Utilisateur</option>
          <option value="superadmin">Super administrateur</option>
        </select>
      </label>
      {role !== 'superadmin' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 34, padding: '0 11px', border: '1px solid var(--border-input)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)' }}>
          <Icon name="building" size={15} />
          <span style={{ font: 'var(--weight-medium) 13px/1 var(--font-sans)', whiteSpace: 'nowrap' }}>Agence Lyon</span>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, width: 250, height: 38, padding: '0 12px', border: '1px solid var(--border-input)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
        <Icon name="search" size={16} />
        <span style={{ font: '13.5px/1 var(--font-sans)', flex: 1 }}>Recherche rapide…</span>
        <kbd style={{ display: 'inline-flex', padding: '2px 6px', background: 'var(--zinc-100)', borderRadius: 'var(--radius-xs)', font: 'var(--weight-medium) 11px/1 var(--font-sans)', color: 'var(--text-secondary)' }}>⌘K</kbd>
      </div>
      <button style={{ position: 'relative', width: 38, height: 38, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', borderRadius: 'var(--radius-md)' }}>
        <Icon name="bell" size={19} />
        <span style={{ position: 'absolute', top: 8, right: 9, width: 7, height: 7, borderRadius: '50%', background: 'var(--red-500)', border: '1.5px solid var(--surface-card)' }} />
      </button>
    </header>
  );
}
