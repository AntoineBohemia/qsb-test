import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon';
import { useRole } from '../data/roleContext';
import { ROLE_USER, ROLE_ADMIN_ONLY } from '../data/constants';
import qsbMark from '../assets/qsb-mark.webp';

const NAV = [
  { id: 'affaires', label: 'Affaires', icon: 'folder-kanban', group: 'workspace', to: '/affaires' },
  { id: 'devis', label: 'Devis', icon: 'file-text', group: 'workspace' },
  { id: 'previsionnel', label: 'Marges & Prévisionnel', icon: 'trending-up', group: 'workspace' },
  { id: 'conformite', label: 'Conformité', icon: 'shield', group: 'referentiel' },
  { id: 'contacts', label: 'Contacts', icon: 'building', group: 'referentiel', to: '/contacts' },
  { id: 'collaborateurs', label: 'Collaborateurs', icon: 'users', group: 'referentiel', to: '/utilisateurs' },
  { id: 'parametrage', label: 'Paramétrage', icon: 'user-cog', group: 'referentiel', to: '/parametrage' },
];

function NavItem({ item, active }) {
  const linkable = item.to && !active;
  const disabled = !item.to && !active;
  const [hover, setHover] = useState(false);

  const style = {
    display: 'flex', alignItems: 'center', gap: 11, width: '100%', boxSizing: 'border-box',
    padding: '9px 11px', borderRadius: 'var(--radius-md)', textDecoration: 'none',
    background: active ? 'var(--surface-sidebar-active)' : (linkable && hover ? 'rgba(255,255,255,0.06)' : 'transparent'),
    color: active ? '#fff' : (linkable && hover ? 'var(--zinc-200)' : 'var(--zinc-400)'),
    opacity: disabled ? 0.4 : 1, cursor: disabled ? 'default' : (linkable ? 'pointer' : 'default'),
    font: `var(--weight-${active ? 'semibold' : 'medium'}) 14px/1 var(--font-sans)`,
    transition: 'background var(--duration-fast), color var(--duration-fast)',
  };

  const inner = (
    <>
      <span style={{ display: 'inline-flex', width: 18, height: 18, color: active ? '#fff' : 'var(--zinc-500)', flex: 'none' }}>
        <Icon name={item.icon} size={18} />
      </span>
      {item.label}
      {disabled && <span style={{ marginLeft: 'auto', font: '9.5px/1 var(--font-sans)', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--zinc-600)' }}>à venir</span>}
    </>
  );

  if (linkable) {
    return <Link to={item.to} title={item.label} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={style}>{inner}</Link>;
  }
  return <div title={disabled ? 'Module à venir' : item.label} style={style}>{inner}</div>;
}

export default function Sidebar({ current }) {
  const { role } = useRole();
  const location = useLocation();
  const u = ROLE_USER[role] || ROLE_USER.admin;
  const groups = [{ key: 'workspace', label: 'Workspace' }, { key: 'referentiel', label: 'Référentiel' }];

  const getCurrent = () => {
    if (current) return current;
    const path = location.pathname;
    if (path.startsWith('/affaires')) return 'affaires';
    if (path.startsWith('/utilisateurs')) return 'collaborateurs';
    if (path.startsWith('/contacts')) return 'contacts';
    if (path.startsWith('/parametrage')) return 'parametrage';
    return 'dash';
  };

  const activePage = getCurrent();

  return (
    <aside style={{ width: 'var(--rail-width)', flex: 'none', background: 'var(--surface-sidebar)', display: 'flex', flexDirection: 'column', color: '#fff' }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 22px 22px', textDecoration: 'none', color: '#fff' }}>
        <img src={qsbMark} alt="" style={{ width: 30, height: 30 }} />
        <span style={{ font: 'var(--weight-bold) 20px/1 var(--font-sans)', letterSpacing: '-0.01em' }}>
          QSB<span style={{ color: 'var(--brand)', fontWeight: 600 }}>.sys</span>
        </span>
      </Link>
      <nav style={{ flex: 1, padding: '4px 14px' }}>
        {groups.map((g) => (
          <div key={g.key} style={{ marginBottom: 18 }}>
            <div style={{ font: 'var(--weight-semibold) 11px/1 var(--font-sans)', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--zinc-500)', padding: '6px 11px 9px' }}>{g.label}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {NAV.filter((n) => n.group === g.key && n.to && (role !== 'user' || !ROLE_ADMIN_ONLY.includes(n.id))).map((n) => (
                <NavItem key={n.id} item={n} active={activePage === n.id} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '14px 18px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <span style={{ width: 34, height: 34, borderRadius: '50%', flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--zinc-800)', color: '#fff', font: 'var(--weight-semibold) 12.5px/1 var(--font-sans)' }}>{u.initials}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ font: 'var(--weight-semibold) 13.5px/1.2 var(--font-sans)', color: '#fff' }}>{u.name}</div>
          <div style={{ font: '12px/1.3 var(--font-sans)', color: 'var(--zinc-500)' }}>{u.role}</div>
        </div>
        <span style={{ display: 'inline-flex', color: 'var(--zinc-500)' }}><Icon name="log-out" size={17} /></span>
      </div>
    </aside>
  );
}
