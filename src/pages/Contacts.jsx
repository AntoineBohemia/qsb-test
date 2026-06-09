import { useState, useRef } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { NativeSelect, FilterSelect } from '@/components/ui/select';
import { Field, Eyebrow } from '@/components/ui/field';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const FAMILLES = ['ARCHITECTE','MOA PUBLIC','MOA PRIVEE','M.O.E','FOURNISSEU','BET BÉTON','BET FLUIDE','BET METAL','BET BOIS','BET ACOUST','BE GÉNÉRAL','ECONOMISTE','OPC','SPS','AMO','G-O','CHARPENTE','COUVREUR','PLOMBIER','ELEC','CLIM','SERRURIER','MENUISIER','ETANCHEUR','ENT GNRALE','PAYSAGISTE','CUISINISTE','LAMELLISTE','DEMOL','MAIRIE','SYNDIC','TRIBUNAL','EXPERT','AVOCAT','COMPTABLE','ASSURANCE','INTERPRO','LOGICIELS','FABRICANT','DISTRIBUT','EQUIPEMENT','SOLAIRE','THERMICIEN','DIAGNOSTIC','GÉOTECHNIC','BIM MANAGE','SCAN','B.D.C','PRESSE','FORMATEUR','INTERIM'];
const CIVILITES = ['Monsieur', 'Madame'];
const TYPE_COLOR = { Client: 'var(--brand)', Fournisseur: '#5b8def' };

const INIT_CONTACTS = [
  { id: 1, type: 'Client', raison: 'Groupe Mercier', numRef: 'CL-001', categorie: 'MOA PRIVEE', adresse1: '14 rue de la République', adresse2: '', cp: '69001', ville: 'Lyon', pays: 'France', tel: '04 72 11 22 33', email: 'p.mercier@groupe-mercier.fr', terme: '30 J', actif: true },
  { id: 2, type: 'Client', raison: 'Région Auvergne-Rhône-Alpes', numRef: 'CL-002', categorie: 'MOA PUBLIC', adresse1: '1 esplanade F. Mitterrand', adresse2: 'CS 20033', cp: '69269', ville: 'Lyon', pays: 'France', tel: '04 26 73 40 00', email: 'bati@auvergnerhonealpes.fr', terme: '45 J', actif: true },
  { id: 3, type: 'Client', raison: 'Ville de Bron', numRef: 'CL-003', categorie: 'MOA PUBLIC', adresse1: 'Place Weingarten', adresse2: '', cp: '69500', ville: 'Bron', pays: 'France', tel: '04 72 36 13 13', email: 'technique@ville-bron.fr', terme: '30 J', actif: true },
  { id: 4, type: 'Client', raison: 'Aménageur SPL Lyon', numRef: 'CL-004', categorie: 'AMO', adresse1: '48 rue Quivogne', adresse2: '', cp: '69002', ville: 'Lyon', pays: 'France', tel: '04 78 92 55 10', email: 'a.roussel@spl-lyon.fr', terme: '30 J', actif: true },
  { id: 5, type: 'Fournisseur', raison: 'Bureau Études Thermiques', numRef: 'FO-001', categorie: 'THERMICIEN', adresse1: '22 rue Pasteur', adresse2: '', cp: '69100', ville: 'Villeurbanne', pays: 'France', tel: '04 78 44 90 12', email: 'contact@bet-thermique.fr', terme: '30 J', actif: true },
  { id: 6, type: 'Fournisseur', raison: 'Sous-traitant Élec Pro', numRef: 'FO-002', categorie: 'ELEC', adresse1: '8 avenue Berthelot', adresse2: '', cp: '69200', ville: 'Vénissieux', pays: 'France', tel: '04 72 60 18 40', email: 'devis@elecpro.fr', terme: '45 J', actif: true },
  { id: 7, type: 'Client', raison: 'SIVU Est Lyonnais', numRef: 'CL-005', categorie: 'MOA PUBLIC', adresse1: '35 avenue Jean Jaurès', adresse2: '', cp: '69150', ville: 'Décines', pays: 'France', tel: '04 78 03 44 21', email: 'contact@sivu-est.fr', terme: '45 J', actif: true },
  { id: 8, type: 'Fournisseur', raison: 'Transports Régionaux SARL', numRef: 'FO-003', categorie: 'ENT GNRALE', adresse1: '15 bd Gambetta', adresse2: '', cp: '38000', ville: 'Grenoble', pays: 'France', tel: '04 74 05 22 88', email: 'logistique@transreg.fr', terme: '30 J', actif: false },
];

const INIT_INDIVIDUS = [
  { id: 1, societeId: 1, civilite: 'Monsieur', nom: 'Mercier', prenom: 'Paul', fonction: 'Directeur général', email: 'p.mercier@groupe-mercier.fr', telStd: '', telDirect: '04 72 11 22 34', portable: '06 12 34 56 78', fax: '', numContact: 'CT-001' },
  { id: 2, societeId: 1, civilite: 'Madame', nom: 'Duval', prenom: 'Claire', fonction: 'Responsable projets', email: 'c.duval@groupe-mercier.fr', telStd: '', telDirect: '04 72 11 22 35', portable: '06 23 45 67 89', fax: '', numContact: 'CT-002' },
  { id: 3, societeId: 2, civilite: 'Monsieur', nom: 'Blanc', prenom: 'Thierry', fonction: 'Chef du service bâti', email: 'bati@auvergnerhonealpes.fr', telStd: '04 26 73 40 00', telDirect: '', portable: '', fax: '', numContact: 'CT-003' },
  { id: 4, societeId: 3, civilite: 'Monsieur', nom: 'Carel', prenom: 'Marc', fonction: 'Directeur technique', email: 'technique@ville-bron.fr', telStd: '04 72 36 13 13', telDirect: '04 72 36 13 20', portable: '06 45 67 89 01', fax: '', numContact: 'CT-004' },
  { id: 5, societeId: 4, civilite: 'Madame', nom: 'Roussel', prenom: 'Anne', fonction: 'Chargée d\'opérations', email: 'a.roussel@spl-lyon.fr', telStd: '', telDirect: '', portable: '06 78 90 12 34', fax: '', numContact: 'CT-005' },
  { id: 6, societeId: 5, civilite: 'Monsieur', nom: 'Vidal', prenom: 'Christophe', fonction: 'Gérant', email: 'contact@bet-thermique.fr', telStd: '04 78 44 90 12', telDirect: '', portable: '06 56 78 90 12', fax: '04 78 44 90 13', numContact: 'CT-006' },
];

function TypePill({ type }) {
  return (
    <Badge variant="default" className="gap-[6px]">
      <span className="w-[6px] h-[6px] rounded-full" style={{ background: TYPE_COLOR[type] }} />{type}
    </Badge>
  );
}

function IndividuModal({ individu, onClose, onSave, societes }) {
  const isEdit = !!individu;
  const [d, setD] = useState(individu || { civilite: '', nom: '', prenom: '', societeId: '', fonction: '', email: '', telStd: '', telDirect: '', portable: '', fax: '', numContact: '' });
  const [errors, setErrors] = useState({});
  const [showAddr, setShowAddr] = useState(false);
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };
  const validate = () => { const e = {}; if (!d.nom) e.nom = true; if (!d.prenom) e.prenom = true; if (!d.societeId) e.societeId = true; setErrors(e); return Object.keys(e).length === 0; };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[580px] z-50">
        <DialogHeader onClose>
          <DialogTitle className="text-base">{isEdit ? `${d.prenom} ${d.nom}` : 'Nouveau contact'}</DialogTitle>
        </DialogHeader>
        <DialogBody className="px-[22px] py-[18px] flex flex-col gap-5">
          <section>
            <Eyebrow>Identité</Eyebrow>
            <div className="grid gap-[14px] mb-[14px]" style={{ gridTemplateColumns: '120px 1fr 1fr' }}>
              <Field label="Civilité">
                <NativeSelect value={d.civilite} onChange={(e) => set('civilite', e.target.value)}><option value="">—</option>{CIVILITES.map((c) => <option key={c}>{c}</option>)}</NativeSelect>
              </Field>
              <Field label="Prénom" req>
                <Input value={d.prenom} onChange={(e) => set('prenom', e.target.value)} className={errors.prenom ? 'border-danger' : ''} />
              </Field>
              <Field label="Nom" req>
                <Input value={d.nom} onChange={(e) => set('nom', e.target.value)} className={errors.nom ? 'border-danger' : ''} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-[14px]">
              <Field label="Fonction">
                <Input value={d.fonction} onChange={(e) => set('fonction', e.target.value)} placeholder="Ex. : Directeur technique" />
              </Field>
              <Field label="Société rattachée" req>
                <NativeSelect value={d.societeId} onChange={(e) => set('societeId', parseInt(e.target.value) || '')} className={errors.societeId ? 'border-danger' : ''}>
                  <option value="">— Sélectionner —</option>
                  {societes.map((s) => <option key={s.id} value={s.id}>{s.raison}</option>)}
                </NativeSelect>
              </Field>
            </div>
            <div className="mt-[14px]">
              <Field label="N° contact (réf. interne)">
                <Input value={d.numContact} onChange={(e) => set('numContact', e.target.value)} placeholder="CT-…" className="max-w-[200px]" />
              </Field>
            </div>
          </section>
          <Separator />
          <section>
            <Eyebrow>Coordonnées</Eyebrow>
            <div className="flex flex-col gap-[14px]">
              <Field label="Email"><Input value={d.email} onChange={(e) => set('email', e.target.value)} type="email" /></Field>
              <div className="grid grid-cols-2 gap-[14px]">
                <Field label="Téléphone standard"><Input value={d.telStd} onChange={(e) => set('telStd', e.target.value)} /></Field>
                <Field label="Ligne directe"><Input value={d.telDirect} onChange={(e) => set('telDirect', e.target.value)} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-[14px]">
                <Field label="Portable"><Input value={d.portable} onChange={(e) => set('portable', e.target.value)} /></Field>
                <Field label="Fax" className="opacity-60"><Input value={d.fax} onChange={(e) => set('fax', e.target.value)} /></Field>
              </div>
            </div>
          </section>
          <Button variant="ghost" size="xs" className="justify-start p-0" onClick={() => setShowAddr(!showAddr)}>
            <Icon name={showAddr ? 'chevron-down' : 'chevron-right'} size={14} />Adresse individuelle (si différente de la société)
          </Button>
          {showAddr && (
            <section>
              <div className="flex flex-col gap-[14px]">
                <Field label="Adresse ligne 1"><Input value={d.adresse1 || ''} onChange={(e) => set('adresse1', e.target.value)} /></Field>
                <Field label="Adresse ligne 2"><Input value={d.adresse2 || ''} onChange={(e) => set('adresse2', e.target.value)} /></Field>
                <div className="grid gap-[14px]" style={{ gridTemplateColumns: '120px 1fr 1fr' }}>
                  <Field label="CP"><Input value={d.cp || ''} onChange={(e) => set('cp', e.target.value)} /></Field>
                  <Field label="Ville"><Input value={d.ville || ''} onChange={(e) => set('ville', e.target.value)} /></Field>
                  <Field label="Pays"><Input value={d.pays || 'France'} onChange={(e) => set('pays', e.target.value)} /></Field>
                </div>
              </div>
            </section>
          )}
        </DialogBody>
        <DialogFooter className="justify-end">
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={() => { if (validate()) onSave(d); }}><Icon name="check" size={16} />Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SocieteModal({ contact, onClose, onSave, individus, onAddIndividu, onEditIndividu }) {
  const isEdit = !!contact;
  const [d, setD] = useState(contact || { type: 'Client', raison: '', numRef: '', categorie: '', adresse1: '', adresse2: '', cp: '', ville: '', pays: 'France', tel: '', email: '', terme: '30 J', actif: true });
  const [errors, setErrors] = useState({});
  const [actif, setActif] = useState(contact ? contact.actif : true);
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };
  const validate = () => { const e = {}; if (!d.raison) e.raison = true; if (!d.numRef) e.numRef = true; setErrors(e); return Object.keys(e).length === 0; };

  const rattaches = isEdit ? individus.filter((i) => i.societeId === contact.id) : [];

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[660px]">
        <DialogHeader onClose>
          <DialogTitle>{isEdit ? d.raison : 'Nouveau contact'}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-[22px]">
          <section>
            <Eyebrow>Identité</Eyebrow>
            <div className="flex flex-col gap-4">
              <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 140px' }}>
                <Field label="Raison sociale" req><Input value={d.raison} onChange={(e) => set('raison', e.target.value)} className={errors.raison ? 'border-danger' : ''} /></Field>
                <Field label="Type"><NativeSelect value={d.type} onChange={(e) => set('type', e.target.value)}><option>Client</option><option>Fournisseur</option></NativeSelect></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="N° référence" req><Input value={d.numRef} onChange={(e) => set('numRef', e.target.value)} placeholder="CL-… / FO-…" className={errors.numRef ? 'border-danger' : ''} /></Field>
                <Field label="Catégorie / Secteur"><NativeSelect value={d.categorie} onChange={(e) => set('categorie', e.target.value)}><option value="">— Sélectionner —</option>{FAMILLES.map((f) => <option key={f} value={f}>{f}</option>)}</NativeSelect></Field>
              </div>
            </div>
          </section>
          <Separator />
          <section>
            <Eyebrow>Coordonnées</Eyebrow>
            <div className="flex flex-col gap-4">
              <Field label="Adresse ligne 1"><Input value={d.adresse1} onChange={(e) => set('adresse1', e.target.value)} /></Field>
              <Field label="Adresse ligne 2"><Input value={d.adresse2} onChange={(e) => set('adresse2', e.target.value)} placeholder="Complément" /></Field>
              <div className="grid gap-4" style={{ gridTemplateColumns: '120px 1fr 1fr' }}>
                <Field label="Code postal"><Input value={d.cp} onChange={(e) => set('cp', e.target.value)} /></Field>
                <Field label="Ville"><Input value={d.ville} onChange={(e) => set('ville', e.target.value)} /></Field>
                <Field label="Pays"><Input value={d.pays} onChange={(e) => set('pays', e.target.value)} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Téléphone standard"><Input value={d.tel} onChange={(e) => set('tel', e.target.value)} /></Field>
                <Field label="Email"><Input value={d.email} onChange={(e) => set('email', e.target.value)} type="email" /></Field>
              </div>
            </div>
          </section>
          <Separator />
          <section>
            <Eyebrow>Commercial</Eyebrow>
            <Field label="Terme de paiement"><Input value={d.terme} onChange={(e) => set('terme', e.target.value)} placeholder="Ex. : 30 J" className="max-w-[200px]" /></Field>
          </section>
          {isEdit && (
            <>
              <Separator />
              <section>
                <div className="flex items-center justify-between mb-[14px]">
                  <Eyebrow>Contacts rattachés</Eyebrow>
                  <Button variant="ghost" size="xs" className="border border-dashed border-border-input" onClick={() => onAddIndividu(contact.id)}><Icon name="plus" size={13} />Ajouter</Button>
                </div>
                {rattaches.length === 0 ? (
                  <span className="font-normal text-[13px] leading-[1.4] font-sans text-ink3">Aucun contact individuel rattaché.</span>
                ) : (
                  <div className="flex flex-col gap-1">
                    {rattaches.map((ind) => (
                      <div key={ind.id} onClick={() => onEditIndividu(ind)} className="flex items-center gap-[10px] px-[10px] py-2 rounded-sm cursor-pointer transition-colors duration-100 hover:bg-surface-sunken">
                        <Avatar name={`${ind.prenom} ${ind.nom}`} size="sm" />
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-[13px] leading-[1.2] font-sans text-ink">{ind.prenom} {ind.nom}</span>
                          {ind.fonction && <span className="font-normal text-xs leading-[1.2] font-sans text-ink3 ml-2">{ind.fonction}</span>}
                        </div>
                        <span className="font-normal text-xs leading-none font-sans text-ink3">{ind.email}</span>
                        <Icon name="chevron-right" size={14} className="text-ink3" />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </DialogBody>
        <DialogFooter>
          {isEdit && (
            <Button variant={actif ? 'destructive' : 'outline'} size="sm"
              className={!actif ? 'border-brand text-positive' : ''}
              onClick={() => { setActif(!actif); setD((x) => ({ ...x, actif: !actif })); }}>
              {actif ? 'Désactiver' : 'Réactiver'}
            </Button>
          )}
          <div className="flex-1" />
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button onClick={() => { if (validate()) onSave({ ...d, actif }); }}><Icon name="check" size={16} />Enregistrer</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const CCOLS = 'minmax(180px,1.5fr) 100px 120px 100px 110px minmax(160px,1.2fr) 90px 36px';

export default function Contacts() {
  const [contacts, setContacts] = useState(INIT_CONTACTS);
  const [individus, setIndividus] = useState(INIT_INDIVIDUS);
  const [q, setQ] = useState('');
  const [fType, setFT] = useState('');
  const [fCat, setFC] = useState('');
  const [fVille, setFV] = useState('');
  const [modal, setModal] = useState(null);
  const [indModal, setIndModal] = useState(null);
  const nextContactId = useRef(contacts.reduce((m, c) => Math.max(m, c.id), 0) + 1);
  const nextIndId = useRef(individus.reduce((m, i) => Math.max(m, i.id), 0) + 1);

  const norm = (s) => (s || '').toLowerCase();
  const filtered = contacts.filter((c) =>
    (!q || norm(c.raison).includes(norm(q)) || norm(c.numRef).includes(norm(q)) || norm(c.email).includes(norm(q)))
    && (!fType || c.type === fType)
    && (!fCat || c.categorie === fCat)
    && (!fVille || c.ville === fVille));

  const villes = [...new Set(contacts.map((c) => c.ville))].sort();
  const catsUsed = [...new Set(contacts.map((c) => c.categorie).filter(Boolean))].sort();
  const th = (label) => <span className="font-medium text-xs leading-none font-sans text-ink3 uppercase tracking-[0.03em]">{label}</span>;
  const editContact = modal && modal !== 'add' ? contacts.find((c) => c.id === modal) : null;

  const handleSaveSociete = (d) => {
    if (modal === 'add') { setContacts([...contacts, { ...d, id: nextContactId.current++ }]); }
    else { setContacts(contacts.map((c) => c.id === modal ? { ...c, ...d } : c)); }
    setModal(null);
  };

  const handleSaveIndividu = (d) => {
    if (indModal.mode === 'add') { setIndividus([...individus, { ...d, id: nextIndId.current++, societeId: indModal.societeId }]); }
    else { setIndividus(individus.map((i) => i.id === indModal.individu.id ? { ...i, ...d } : i)); }
    setIndModal(null);
  };

  const countIndividus = (societeId) => individus.filter((i) => i.societeId === societeId).length;

  return (
    <AppLayout crumbs={['Contacts']}>
      <div className="p-6 px-[30px]">
        <div className="flex items-end gap-[14px] mb-5">
          <div className="flex-1">
            <h1 className="font-semibold text-[28px] leading-[1.1] font-sans text-ink tracking-[-0.015em]">Contacts</h1>
            <p className="font-normal text-[13.5px] leading-none font-sans text-ink3 mt-2">{contacts.length} sociétés · {individus.length} contacts individuels</p>
          </div>
          <Button onClick={() => setModal('add')}>
            <Icon name="plus" size={17} />Nouveau contact
          </Button>
        </div>
        <div className="flex items-center gap-[10px] flex-wrap mb-4">
          <div className="flex items-center gap-[9px] h-[38px] px-3 flex-[1_1_280px] max-w-[360px] border border-border-input rounded-md bg-surface-card text-ink3">
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="border-none outline-none bg-transparent font-normal text-[13.5px] leading-none font-sans text-ink flex-1 min-w-0" />
          </div>
          <div className="flex-1" />
          <FilterSelect label="Type" value={fType} onChange={setFT} options={['Client', 'Fournisseur']} />
          <FilterSelect label="Catégorie" value={fCat} onChange={setFC} options={catsUsed} />
          <FilterSelect label="Ville" value={fVille} onChange={setFV} options={villes} />
        </div>
        <div className="bg-surface-card border border-border-default rounded-lg shadow-sm overflow-hidden">
          <div className="items-center gap-[14px] px-[18px] py-[11px] bg-surface-sunken border-b border-border-subtle" style={{ display: 'grid', gridTemplateColumns: CCOLS }}>
            {th('Raison sociale')}{th('Type')}{th('Catégorie')}{th('Ville')}{th('Téléphone')}{th('Email')}{th('Terme')}<span />
          </div>
          {filtered.length > 0 ? filtered.map((c, i) => {
            const nb = countIndividus(c.id);
            return (
              <div key={c.id} onClick={() => setModal(c.id)}
                className={cn('items-center gap-[14px] px-[18px] py-3 cursor-pointer transition-colors duration-[120ms] hover:bg-surface-sunken', i && 'border-t border-border-subtle', !c.actif && 'opacity-55')}
                style={{ display: 'grid', gridTemplateColumns: CCOLS }}>
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-[13.5px] leading-[1.2] font-sans text-ink">{c.raison}</span>
                  {nb > 0 && <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-zinc-100 font-semibold text-[10px] leading-none font-sans text-ink2">{nb}</span>}
                </span>
                <TypePill type={c.type} />
                <span className="font-normal text-xs leading-none font-sans text-ink2">{c.categorie || '—'}</span>
                <span className="font-normal text-[13px] leading-none font-sans text-ink2">{c.ville}</span>
                <span className="font-normal text-[13px] leading-none font-sans text-ink2">{c.tel}</span>
                <span className="font-normal text-[13px] leading-none font-sans text-ink2 overflow-hidden text-ellipsis whitespace-nowrap">{c.email}</span>
                <span className="font-normal text-[12.5px] leading-none font-sans text-ink3">{c.terme || '—'}</span>
                <span className="inline-flex justify-end text-ink3"><Icon name="chevron-right" size={16} /></span>
              </div>
            );
          }) : (
            <div className="py-[52px] px-[18px] flex flex-col items-center gap-3">
              <Icon name="building" size={26} className="text-ink3" />
              <span className="font-medium text-sm leading-[1.4] font-sans text-ink">Aucun contact trouvé.</span>
            </div>
          )}
          <div className="flex items-center justify-between px-[18px] py-3 border-t border-border-subtle bg-surface-sunken">
            <span className="font-normal text-[12.5px] leading-none font-sans text-ink3">{filtered.length} résultat{filtered.length > 1 ? 's' : ''} sur {contacts.length}</span>
          </div>
        </div>
      </div>
      {modal && (
        <SocieteModal
          contact={editContact}
          onClose={() => setModal(null)}
          onSave={handleSaveSociete}
          individus={individus}
          onAddIndividu={(societeId) => setIndModal({ mode: 'add', societeId })}
          onEditIndividu={(ind) => setIndModal({ mode: 'edit', individu: ind })}
        />
      )}
      {indModal && (
        <IndividuModal
          individu={indModal.mode === 'edit' ? indModal.individu : null}
          onClose={() => setIndModal(null)}
          onSave={handleSaveIndividu}
          societes={contacts}
        />
      )}
    </AppLayout>
  );
}
