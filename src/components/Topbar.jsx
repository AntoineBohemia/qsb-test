import { Link } from 'react-router-dom';
import Icon from './Icon';
import { useRole } from '../data/roleContext';
import { cn } from '../lib/utils';

export default function Topbar({ crumbs = [] }) {
  const { role, setRole } = useRole();

  return (
    <header className="h-[var(--topbar-height)] flex-none bg-surface-card border-b border-border-default flex items-center gap-4 px-[26px]">
      <nav className="flex items-center gap-[9px] flex-1 min-w-0">
        {crumbs.map((c, i) => {
          const label = typeof c === 'string' ? c : c.label;
          const to = typeof c === 'string' ? null : c.to;
          const last = i === crumbs.length - 1;
          return (
            <span key={i} className="inline-flex items-center gap-[9px]">
              {i > 0 && <span className="inline-flex text-zinc-300"><Icon name="chevron-right" size={15} /></span>}
              {to ? (
                <Link to={to} className={cn('text-sm leading-none font-sans no-underline whitespace-nowrap', last ? 'font-semibold text-ink' : 'font-medium text-ink3')}>{label}</Link>
              ) : (
                <span className={cn('text-sm leading-none font-sans whitespace-nowrap', last ? 'font-semibold text-ink' : 'font-medium text-ink3')}>{label}</span>
              )}
            </span>
          );
        })}
      </nav>
      <label title="Contrôle de démonstration — change le profil" className="flex items-center gap-2 h-[34px] px-[11px] border border-dashed border-border-input rounded-md bg-surface-card flex-none">
        <span className="inline-flex text-ink3"><Icon name="user-cog" size={15} /></span>
        <span className="font-medium text-[10px] leading-none font-sans uppercase tracking-[0.05em] text-ink3">Profil</span>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="border-none bg-transparent outline-none cursor-pointer font-semibold text-[13px] leading-none font-sans text-ink">
          <option value="admin">Administrateur</option>
          <option value="user">Utilisateur</option>
          <option value="superadmin">Super administrateur</option>
        </select>
      </label>
      {role !== 'superadmin' && (
        <div className="flex items-center gap-2 h-[34px] px-[11px] border border-border-input rounded-md text-ink2">
          <Icon name="building" size={15} />
          <span className="font-medium text-[13px] leading-none font-sans whitespace-nowrap">Agence Lyon</span>
        </div>
      )}
      <div className="flex items-center gap-[9px] w-[250px] h-[38px] px-3 border border-border-input rounded-md text-ink3">
        <Icon name="search" size={16} />
        <span className="text-[13.5px] leading-none font-sans flex-1">Recherche rapide…</span>
        <kbd className="inline-flex px-[6px] py-[2px] bg-zinc-100 rounded-xs font-medium text-[11px] leading-none font-sans text-ink2">⌘K</kbd>
      </div>
      <button className="relative w-[38px] h-[38px] inline-flex items-center justify-center bg-transparent border-none cursor-pointer text-ink2 rounded-md">
        <Icon name="bell" size={19} />
        <span className="absolute top-2 right-[9px] w-[7px] h-[7px] rounded-full bg-red-500 border-[1.5px] border-surface-card" />
      </button>
    </header>
  );
}
