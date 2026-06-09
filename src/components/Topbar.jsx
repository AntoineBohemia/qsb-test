import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useRole } from '../data/roleContext';
import { cn } from '../lib/utils';
import { AFFAIRES_DATA, USERS_DATA } from '../data/constants';

const NOTIFS = [
  { id: 1, icon: 'receipt', text: 'Facture F-2026-026 en attente de validation', time: 'Il y a 12 min', unread: true },
  { id: 2, icon: 'clock', text: 'Saisie des temps semaine 23 incomplète — 3 collaborateurs', time: 'Il y a 2h', unread: true },
  { id: 3, icon: 'alert-triangle', text: 'Plafond 39h atteint pour A. Bernard', time: 'Hier', unread: false },
  { id: 4, icon: 'trending-up', text: 'Marge défavorable sur Réhab. Lycée Ampère', time: 'Lundi', unread: false },
];

function SearchModal({ onClose }) {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const norm = (s) => (s || '').toLowerCase();
  const qn = norm(q);

  const affaires = q.length >= 2
    ? AFFAIRES_DATA.filter((a) => norm(a.nom).includes(qn) || norm(a.client).includes(qn)).slice(0, 5)
    : [];
  const users = q.length >= 2
    ? USERS_DATA.filter((u) => norm(`${u.prenom} ${u.nom}`).includes(qn) || norm(u.email).includes(qn)).slice(0, 3)
    : [];
  const hasResults = affaires.length > 0 || users.length > 0;

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-start justify-center pt-[15vh] z-50">
      <div onClick={(e) => e.stopPropagation()} className="w-[540px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-border-subtle">
          <Icon name="search" size={18} className="text-ink3 flex-none" />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une affaire, un collaborateur…"
            className="flex-1 h-12 border-none outline-none bg-transparent font-normal text-[15px] leading-none font-sans text-ink" />
          <kbd className="inline-flex px-[6px] py-[2px] bg-zinc-100 rounded-xs font-medium text-[11px] leading-none font-sans text-ink3">Esc</kbd>
        </div>
        {q.length < 2 && (
          <div className="px-4 py-6 text-center font-normal text-[13px] leading-[1.4] font-sans text-ink3">
            Tapez au moins 2 caractères pour lancer la recherche.
          </div>
        )}
        {q.length >= 2 && !hasResults && (
          <div className="px-4 py-6 text-center font-normal text-[13px] leading-[1.4] font-sans text-ink3">
            Aucun résultat pour « {q} ».
          </div>
        )}
        {affaires.length > 0 && (
          <div className="px-2 pt-2 pb-1">
            <div className="px-2 pb-1 font-medium text-[10px] leading-none font-sans uppercase tracking-[0.06em] text-ink3">Affaires</div>
            {affaires.map((a) => (
              <div key={a.nom} onClick={() => { navigate('/affaires/1'); onClose(); }}
                className="flex items-center gap-3 px-2 py-[10px] rounded-md cursor-pointer transition-colors hover:bg-surface-sunken">
                <Icon name="folder-kanban" size={15} className="text-ink3 flex-none" />
                <div className="flex-1 min-w-0">
                  <span className="block font-medium text-[13.5px] leading-[1.2] font-sans text-ink overflow-hidden text-ellipsis whitespace-nowrap">{a.nom}</span>
                  <span className="block font-normal text-xs leading-[1.2] font-sans text-ink3 mt-[2px]">{a.client} · {a.agence}</span>
                </div>
                <span className={cn('inline-flex items-center gap-[5px] px-[7px] py-[2px] rounded-full border border-border-default text-[10.5px] font-medium leading-none font-sans text-ink2')}>
                  <span className="w-[5px] h-[5px] rounded-full bg-ink3" />{a.statut}
                </span>
              </div>
            ))}
          </div>
        )}
        {users.length > 0 && (
          <div className={cn('px-2 pt-2 pb-1', affaires.length > 0 && 'border-t border-border-subtle')}>
            <div className="px-2 pb-1 font-medium text-[10px] leading-none font-sans uppercase tracking-[0.06em] text-ink3">Collaborateurs</div>
            {users.map((u) => (
              <div key={u.email} onClick={() => { navigate('/utilisateurs'); onClose(); }}
                className="flex items-center gap-3 px-2 py-[10px] rounded-md cursor-pointer transition-colors hover:bg-surface-sunken">
                <Icon name="user" size={15} className="text-ink3 flex-none" />
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-[13.5px] leading-none font-sans text-ink">{u.prenom} {u.nom}</span>
                  <span className="font-normal text-xs leading-none font-sans text-ink3 ml-2">{u.email}</span>
                </div>
                <span className="font-normal text-xs leading-none font-sans text-ink3">{u.agence}</span>
              </div>
            ))}
          </div>
        )}
        {hasResults && (
          <div className="px-4 py-2 border-t border-border-subtle bg-surface-sunken">
            <span className="font-normal text-xs leading-none font-sans text-ink3">{affaires.length + users.length} résultat{affaires.length + users.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function NotifsPopover({ onClose }) {
  const ref = useRef(null);
  const [read, setRead] = useState({});

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const markRead = (id) => setRead((r) => ({ ...r, [id]: true }));
  const unreadCount = NOTIFS.filter((n) => n.unread && !read[n.id]).length;

  return (
    <div ref={ref} className="absolute top-full right-0 mt-2 w-[360px] bg-surface-card rounded-lg shadow-overlay border border-border-default overflow-hidden z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <span className="font-semibold text-[14px] leading-none font-sans text-ink">Notifications</span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-[5px] rounded-full bg-red-500 text-white font-semibold text-[10px] leading-none font-sans">{unreadCount}</span>
        )}
      </div>
      <div className="max-h-[320px] overflow-y-auto">
        {NOTIFS.map((n) => {
          const isUnread = n.unread && !read[n.id];
          return (
            <div key={n.id} onClick={() => markRead(n.id)}
              className={cn('flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-surface-sunken border-b border-border-subtle last:border-b-0', isUnread && 'bg-brand-tint')}>
              <span className={cn('inline-flex mt-[2px] flex-none', isUnread ? 'text-brand' : 'text-ink3')}>
                <Icon name={n.icon} size={15} />
              </span>
              <div className="flex-1 min-w-0">
                <span className={cn('block text-[13px] leading-[1.35] font-sans', isUnread ? 'font-medium text-ink' : 'font-normal text-ink2')}>{n.text}</span>
                <span className="block font-normal text-[11px] leading-none font-sans text-ink3 mt-[5px]">{n.time}</span>
              </div>
              {isUnread && <span className="w-[7px] h-[7px] rounded-full bg-brand flex-none mt-[5px]" />}
            </div>
          );
        })}
      </div>
      {unreadCount > 0 && (
        <div className="px-4 py-2 border-t border-border-subtle bg-surface-sunken">
          <button onClick={() => setRead(Object.fromEntries(NOTIFS.map((n) => [n.id, true])))}
            className="font-medium text-xs leading-none font-sans text-brand cursor-pointer bg-transparent border-none p-0 hover:underline">
            Tout marquer comme lu
          </button>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ crumbs = [] }) {
  const { role, setRole } = useRole();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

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
      <div onClick={() => setSearchOpen(true)} className="flex items-center gap-[9px] w-[250px] h-[38px] px-3 border border-border-input rounded-md text-ink3 cursor-pointer transition-colors hover:border-ink3">
        <Icon name="search" size={16} />
        <span className="text-[13.5px] leading-none font-sans flex-1">Recherche rapide…</span>
        <kbd className="inline-flex px-[6px] py-[2px] bg-zinc-100 rounded-xs font-medium text-[11px] leading-none font-sans text-ink2">⌘K</kbd>
      </div>
      <div className="relative">
        <button onClick={() => setNotifsOpen(!notifsOpen)} className="relative w-[38px] h-[38px] inline-flex items-center justify-center bg-transparent border-none cursor-pointer text-ink2 rounded-md transition-colors hover:bg-surface-sunken">
          <Icon name="bell" size={19} />
          {NOTIFS.filter((n) => n.unread).length > 0 && (
            <span className="absolute top-2 right-[9px] w-[7px] h-[7px] rounded-full bg-red-500 border-[1.5px] border-surface-card" />
          )}
        </button>
        {notifsOpen && <NotifsPopover onClose={() => setNotifsOpen(false)} />}
      </div>
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </header>
  );
}
