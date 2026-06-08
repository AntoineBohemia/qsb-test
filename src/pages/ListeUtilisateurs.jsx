import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { T } from '../data/theme';
import { USERS_DATA } from '../data/constants';
import FicheUtilisateurDialog from './FicheUtilisateurDialog';

const UCOLS = 'minmax(190px,1.5fr) minmax(190px,1.7fr) 128px 168px 110px 104px 36px';

function UStatus({ actif }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 9px', borderRadius: 999, border: `1px solid ${T.border}`, background: T.cardBg, font: `500 11.5px/1 ${T.font}`, color: T.ink2, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: actif ? T.accent : T.ink3 }} />{actif ? 'Actif' : 'Inactif'}
    </span>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  const on = !!value;
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      style={{ appearance: 'none', height: 36, padding: '0 30px 0 12px', borderRadius: T.rMd, border: `1px solid ${on ? T.accent : T.borderInput}`, background: `${on ? T.accentSoft : T.cardBg} url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>") no-repeat right 10px center`, color: on ? T.accentText : T.ink2, font: `500 13px/1 ${T.font}`, cursor: 'pointer', outline: 'none' }}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export default function ListeUtilisateurs() {
  const [q, setQ] = useState('');
  const [fAgence, setFA] = useState('');
  const [fRole, setFR] = useState('');
  const [fStatut, setFSt] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const norm = (s) => (s || '').toLowerCase();
  const filtered = USERS_DATA.filter((u) =>
    (!q || norm(`${u.nom} ${u.prenom}`).includes(norm(q)) || norm(u.email).includes(norm(q)))
    && (!fAgence || u.agence === fAgence)
    && (!fRole || u.role === fRole)
    && (!fStatut || (fStatut === 'Actif' ? u.actif : !u.actif)));

  const agences = [...new Set(USERS_DATA.map((u) => u.agence))];
  const roles = [...new Set(USERS_DATA.map((u) => u.role))];

  const th = (label, align) => (
    <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textAlign: align || 'left', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</span>
  );

  return (
    <AppLayout crumbs={['Collaborateurs']}>
      <div style={{ padding: '24px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ font: `600 28px/1.1 ${T.font}`, color: T.ink, letterSpacing: '-0.015em' }}>Collaborateurs</h1>
            <p style={{ font: `400 13.5px/1 ${T.font}`, color: T.ink3, marginTop: 8 }}>{USERS_DATA.length} utilisateurs</p>
          </div>
          <button onClick={() => { setEditUser(null); setDialogOpen(true); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px', borderRadius: T.rMd, font: `600 14px/1 ${T.font}`, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}` }}>
            <Icon name="plus" size={17} />Créer un utilisateur
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, height: 38, padding: '0 12px', flex: '1 1 280px', maxWidth: 360, border: `1px solid ${T.borderInput}`, borderRadius: T.rMd, background: T.cardBg, color: T.ink3 }}>
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un collaborateur…" style={{ border: 'none', outline: 'none', background: 'transparent', font: `400 13.5px/1 ${T.font}`, color: T.ink, flex: 1, minWidth: 0 }} />
          </div>
          <div style={{ flex: 1 }} />
          <FilterSelect label="Agence" value={fAgence} onChange={setFA} options={agences} />
          <FilterSelect label="Rôle" value={fRole} onChange={setFR} options={roles} />
          <FilterSelect label="Statut" value={fStatut} onChange={setFSt} options={['Actif', 'Inactif']} />
        </div>
        <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: UCOLS, gap: 14, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderBottom: `1px solid ${T.borderSubtle}` }}>
            {th('Nom Prénom')}{th('Email')}{th('Agence')}{th('Rôle')}{th('Taux', 'right')}{th('Statut')}<span />
          </div>
          {filtered.length > 0 ? filtered.map((u, i) => (
            <div key={u.email} onClick={() => { setEditUser(u); setDialogOpen(true); }}
              style={{ display: 'grid', gridTemplateColumns: UCOLS, gap: 14, alignItems: 'center', padding: '12px 18px', borderTop: i ? `1px solid ${T.borderSubtle}` : 'none', opacity: u.actif ? 1 : 0.55, cursor: 'pointer', transition: 'background .12s' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = T.sunken)}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <Avatar name={`${u.prenom} ${u.nom}`} tone={u.role !== 'Utilisateur' ? 'dark' : 'light'} size="sm" />
                <span style={{ font: `600 13.5px/1.2 ${T.font}`, color: T.ink }}>{u.nom} {u.prenom}</span>
              </span>
              <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</span>
              <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{u.agence}</span>
              <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{u.role}</span>
              <span className="num" style={{ font: `500 13.5px/1 ${T.font}`, color: T.ink, textAlign: 'right' }}>{u.taux} €/h</span>
              <UStatus actif={u.actif} />
              <span style={{ display: 'inline-flex', justifyContent: 'flex-end', color: T.ink3 }}><Icon name="chevron-right" size={16} /></span>
            </div>
          )) : (
            <div style={{ padding: '52px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <Icon name="users" size={26} color={T.ink3} />
              <span style={{ font: `500 14px/1.4 ${T.font}`, color: T.ink }}>Aucun utilisateur trouvé.</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
            <span style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink3 }}>{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
      {dialogOpen && <FicheUtilisateurDialog user={editUser} onClose={() => setDialogOpen(false)} />}
    </AppLayout>
  );
}
