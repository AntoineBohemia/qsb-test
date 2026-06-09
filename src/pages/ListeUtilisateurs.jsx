import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FilterSelect } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { USERS_DATA } from '../data/constants';
import FicheUtilisateurDialog from './FicheUtilisateurDialog';

const UCOLS = 'minmax(190px,1.5fr) minmax(190px,1.7fr) 128px 168px 110px 104px 36px';

function UStatus({ actif }) {
  return (
    <Badge variant={actif ? 'brand' : 'default'} className="gap-[6px] justify-self-center">
      <span className={cn('w-[6px] h-[6px] rounded-full', actif ? 'bg-brand' : 'bg-ink3')} />{actif ? 'Actif' : 'Inactif'}
    </Badge>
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
    <span className={cn('font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em]', align === 'right' && 'text-right')}>{label}</span>
  );

  return (
    <AppLayout crumbs={['Collaborateurs']}>
      <div className="p-6 px-[30px]">
        <div className="flex items-end gap-[14px] mb-5">
          <div className="flex-1">
            <h1 className="font-semibold text-[28px] leading-[1.1] font-sans text-ink tracking-[-0.015em]">Collaborateurs</h1>
            <p className="font-normal text-[13.5px] leading-none font-sans text-ink3 mt-2">{USERS_DATA.length} utilisateurs</p>
          </div>
          <Button onClick={() => { setEditUser(null); setDialogOpen(true); }}>
            <Icon name="plus" size={17} />Créer un utilisateur
          </Button>
        </div>
        <div className="flex items-center gap-[10px] flex-wrap mb-4">
          <div className="flex items-center gap-[9px] h-[38px] px-3 flex-[1_1_280px] max-w-[360px] border border-border-input rounded-md bg-surface-card text-ink3">
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un collaborateur…" className="border-none outline-none bg-transparent font-normal text-[13.5px] leading-none font-sans text-ink flex-1 min-w-0" />
          </div>
          <div className="flex-1" />
          <FilterSelect label="Agence" value={fAgence} onChange={setFA} options={agences} />
          <FilterSelect label="Rôle" value={fRole} onChange={setFR} options={roles} />
          <FilterSelect label="Statut" value={fStatut} onChange={setFSt} options={['Actif', 'Inactif']} />
        </div>
        <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
          <div className="items-center gap-[14px] px-[18px] py-[11px] bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: UCOLS }}>
            {th('Nom Prénom')}{th('Email')}{th('Agence')}{th('Rôle')}{th('Taux', 'right')}{th('Statut')}<span />
          </div>
          {filtered.length > 0 ? filtered.map((u, i) => (
            <div key={u.email} onClick={() => { setEditUser(u); setDialogOpen(true); }}
              className={cn('items-center gap-[14px] px-[18px] py-3 cursor-pointer transition-colors duration-[120ms] hover:bg-surface-sunken', i && 'border-t border-border-subtle', !u.actif && 'opacity-55')}
              style={{ display: 'grid', gridTemplateColumns: UCOLS }}>
              <span className="flex items-center gap-[10px] min-w-0">
                <Avatar name={`${u.prenom} ${u.nom}`} tone={u.role !== 'Utilisateur' ? 'dark' : 'light'} size="sm" />
                <span className="font-semibold text-[13.5px] leading-[1.2] font-sans text-ink">{u.nom} {u.prenom}</span>
              </span>
              <span className="font-normal text-[13px] leading-none font-sans text-ink2 overflow-hidden text-ellipsis whitespace-nowrap">{u.email}</span>
              <span className="font-normal text-[13px] leading-none font-sans text-ink2">{u.agence}</span>
              <span className="font-normal text-[13px] leading-none font-sans text-ink2">{u.role}</span>
              <span className="num font-medium text-[13.5px] leading-none font-sans text-ink text-right">{u.taux} €/h</span>
              <UStatus actif={u.actif} />
              <span className="inline-flex justify-end text-ink3"><Icon name="chevron-right" size={16} /></span>
            </div>
          )) : (
            <div className="py-[52px] px-[18px] flex flex-col items-center gap-3">
              <Icon name="users" size={26} className="text-ink3" />
              <span className="font-medium text-sm leading-[1.4] font-sans text-ink">Aucun utilisateur trouvé.</span>
            </div>
          )}
          <div className="flex items-center justify-between px-[18px] py-3 border-t border-border-subtle bg-surface-sunken">
            <span className="font-normal text-[12.5px] leading-none font-sans text-ink3">{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
      {dialogOpen && <FicheUtilisateurDialog user={editUser} onClose={() => setDialogOpen(false)} />}
    </AppLayout>
  );
}
