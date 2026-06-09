import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon';
import { useRole } from '../data/roleContext';
import { ROLE_USER, ROLE_ADMIN_ONLY } from '../data/constants';
import { cn } from '../lib/utils';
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

  const cls = cn(
    'flex items-center gap-[11px] w-full box-border px-[11px] py-[9px] rounded-md no-underline transition-[background,color] duration-[120ms]',
    active && 'bg-sidebar-active text-white font-semibold',
    !active && linkable && 'text-zinc-400 cursor-pointer',
    !active && linkable && hover && 'bg-white/[0.06] text-zinc-200',
    !active && !linkable && 'text-zinc-400',
    disabled && 'opacity-40 cursor-default',
  );

  const inner = (
    <>
      <span className={cn('inline-flex w-[18px] h-[18px] flex-none', active ? 'text-white' : 'text-zinc-500')}>
        <Icon name={item.icon} size={18} />
      </span>
      <span className="text-sm leading-none font-sans">{item.label}</span>
      {disabled && <span className="ml-auto text-[9.5px] leading-none font-sans tracking-[0.04em] uppercase text-zinc-600">à venir</span>}
    </>
  );

  if (linkable) {
    return <Link to={item.to} title={item.label} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className={cls}>{inner}</Link>;
  }
  return <div title={disabled ? 'Module à venir' : item.label} className={cls}>{inner}</div>;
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
    <aside className="w-[250px] flex-none bg-sidebar flex flex-col text-white">
      <Link to="/" className="flex items-center gap-[10px] px-[22px] pt-5 pb-[22px] no-underline text-white">
        <img src={qsbMark} alt="" className="w-[30px] h-[30px]" />
        <span className="font-bold text-xl leading-none font-sans tracking-[-0.01em]">
          QSB<span className="text-[var(--brand)] font-semibold">.sys</span>
        </span>
      </Link>
      <nav className="flex-1 px-[14px] py-1">
        {groups.map((g) => (
          <div key={g.key} className="mb-[18px]">
            <div className="font-semibold text-[11px] leading-none font-sans tracking-[0.06em] uppercase text-zinc-500 px-[11px] pt-[6px] pb-[9px]">{g.label}</div>
            <div className="flex flex-col gap-[3px]">
              {NAV.filter((n) => n.group === g.key && n.to && (role !== 'user' || !ROLE_ADMIN_ONLY.includes(n.id))).map((n) => (
                <NavItem key={n.id} item={n} active={activePage === n.id} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-[11px] px-[18px] py-[14px] border-t border-white/[0.07]">
        <span className="w-[34px] h-[34px] rounded-full flex-none inline-flex items-center justify-center bg-zinc-800 text-white font-semibold text-[12.5px] leading-none font-sans">{u.initials}</span>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[13.5px] leading-[1.2] font-sans text-white">{u.name}</div>
          <div className="text-xs leading-[1.3] font-sans text-zinc-500">{u.role}</div>
        </div>
        <span className="inline-flex text-zinc-500"><Icon name="log-out" size={17} /></span>
      </div>
    </aside>
  );
}
