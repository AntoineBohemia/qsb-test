import { useState, useRef } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { cn } from '../lib/utils';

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

const inputCls = 'h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input';
const inputErrCls = 'h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-danger';
const labelCls = 'font-medium text-xs leading-none font-sans text-ink2 mb-[7px] block';
const selectCls = 'h-[38px] w-full box-border px-3 rounded-md font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input appearance-none cursor-pointer';

function Eyebrow({ children }) {
  return <div className="font-semibold text-[11px] leading-none font-sans tracking-[0.05em] uppercase text-eyebrow mb-[14px]">{children}</div>;
}

function TypePill({ type }) {
  return (
    <span className="inline-flex items-center gap-[6px] px-[9px] py-[2px] rounded-full border border-border-default bg-surface-card font-medium text-[11.5px] leading-none font-sans text-ink2 whitespace-nowrap">
      <span className="w-[6px] h-[6px] rounded-full" style={{ background: TYPE_COLOR[type] }} />{type}
    </span>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  const on = !!value;
  const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className={cn(
        'appearance-none h-9 pl-3 pr-[30px] rounded-md border font-medium text-[13px] leading-none font-sans cursor-pointer outline-none bg-no-repeat',
        on ? 'border-brand bg-brand-soft text-positive' : 'border-border-input bg-surface-card text-ink2',
      )}
      style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 10px center' }}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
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
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-center justify-center p-10 z-50">
      <div onClick={(e) => e.stopPropagation()} className="w-[580px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden flex flex-col max-h-[calc(100vh-80px)]">
        <div className="flex items-center px-[22px] py-4 border-b border-border-subtle">
          <h3 className="font-semibold text-base leading-[1.2] font-sans text-ink flex-1">{isEdit ? `${d.prenom} ${d.nom}` : 'Nouveau contact'}</h3>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="px-[22px] py-[18px] overflow-y-auto flex flex-col gap-5">
          <section>
            <Eyebrow>Identité</Eyebrow>
            <div className="grid gap-[14px] mb-[14px]" style={{ gridTemplateColumns: '120px 1fr 1fr' }}>
              <label><span className={labelCls}>Civilité</span><select value={d.civilite} onChange={(e) => set('civilite', e.target.value)} className={selectCls}><option value="">—</option>{CIVILITES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label><span className={labelCls}>Prénom <span className="text-danger">*</span></span><input value={d.prenom} onChange={(e) => set('prenom', e.target.value)} className={errors.prenom ? inputErrCls : inputCls} /></label>
              <label><span className={labelCls}>Nom <span className="text-danger">*</span></span><input value={d.nom} onChange={(e) => set('nom', e.target.value)} className={errors.nom ? inputErrCls : inputCls} /></label>
            </div>
            <div className="grid grid-cols-2 gap-[14px]">
              <label><span className={labelCls}>Fonction</span><input value={d.fonction} onChange={(e) => set('fonction', e.target.value)} placeholder="Ex. : Directeur technique" className={inputCls} /></label>
              <label><span className={labelCls}>Société rattachée <span className="text-danger">*</span></span>
                <select value={d.societeId} onChange={(e) => set('societeId', parseInt(e.target.value) || '')} className={cn(selectCls, errors.societeId && '!border-danger')}>
                  <option value="">— Sélectionner —</option>
                  {societes.map((s) => <option key={s.id} value={s.id}>{s.raison}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-[14px]">
              <label><span className={labelCls}>N° contact (réf. interne)</span><input value={d.numContact} onChange={(e) => set('numContact', e.target.value)} placeholder="CT-…" className={cn(inputCls, 'max-w-[200px]')} /></label>
            </div>
          </section>
          <div className="h-px bg-border-subtle" />
          <section>
            <Eyebrow>Coordonnées</Eyebrow>
            <div className="flex flex-col gap-[14px]">
              <label><span className={labelCls}>Email</span><input value={d.email} onChange={(e) => set('email', e.target.value)} type="email" className={inputCls} /></label>
              <div className="grid grid-cols-2 gap-[14px]">
                <label><span className={labelCls}>Téléphone standard</span><input value={d.telStd} onChange={(e) => set('telStd', e.target.value)} className={inputCls} /></label>
                <label><span className={labelCls}>Ligne directe</span><input value={d.telDirect} onChange={(e) => set('telDirect', e.target.value)} className={inputCls} /></label>
              </div>
              <div className="grid grid-cols-2 gap-[14px]">
                <label><span className={labelCls}>Portable</span><input value={d.portable} onChange={(e) => set('portable', e.target.value)} className={inputCls} /></label>
                <label className="opacity-60"><span className={labelCls}>Fax</span><input value={d.fax} onChange={(e) => set('fax', e.target.value)} className={inputCls} /></label>
              </div>
            </div>
          </section>
          <button onClick={() => setShowAddr(!showAddr)} className="flex items-center gap-[6px] bg-transparent border-none cursor-pointer font-medium text-xs leading-none font-sans text-ink3 p-0">
            <Icon name={showAddr ? 'chevron-down' : 'chevron-right'} size={14} />Adresse individuelle (si différente de la société)
          </button>
          {showAddr && (
            <section>
              <div className="flex flex-col gap-[14px]">
                <label><span className={labelCls}>Adresse ligne 1</span><input value={d.adresse1 || ''} onChange={(e) => set('adresse1', e.target.value)} className={inputCls} /></label>
                <label><span className={labelCls}>Adresse ligne 2</span><input value={d.adresse2 || ''} onChange={(e) => set('adresse2', e.target.value)} className={inputCls} /></label>
                <div className="grid gap-[14px]" style={{ gridTemplateColumns: '120px 1fr 1fr' }}>
                  <label><span className={labelCls}>CP</span><input value={d.cp || ''} onChange={(e) => set('cp', e.target.value)} className={inputCls} /></label>
                  <label><span className={labelCls}>Ville</span><input value={d.ville || ''} onChange={(e) => set('ville', e.target.value)} className={inputCls} /></label>
                  <label><span className={labelCls}>Pays</span><input value={d.pays || 'France'} onChange={(e) => set('pays', e.target.value)} className={inputCls} /></label>
                </div>
              </div>
            </section>
          )}
        </div>
        <div className="flex justify-end gap-2 px-[22px] py-[14px] border-t border-border-subtle bg-surface-sunken">
          <button onClick={onClose} className="h-[38px] px-[14px] rounded-md cursor-pointer bg-surface-card text-ink2 border border-border-input font-medium text-sm leading-none font-sans">Annuler</button>
          <button onClick={() => { if (validate()) onSave(d); }} className="inline-flex items-center gap-2 h-[38px] px-[18px] rounded-md cursor-pointer bg-brand text-on-brand border border-brand font-semibold text-sm leading-none font-sans"><Icon name="check" size={16} />Enregistrer</button>
        </div>
      </div>
    </div>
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
    <div onClick={onClose} className="fixed inset-0 bg-black/[0.42] flex items-center justify-center p-10 z-40">
      <div onClick={(e) => e.stopPropagation()} className="w-[660px] max-w-[92%] bg-surface-card rounded-lg shadow-overlay overflow-hidden flex flex-col max-h-[calc(100vh-80px)]">
        <div className="flex items-center px-6 py-[18px] border-b border-border-subtle">
          <h2 className="font-semibold text-lg leading-[1.2] font-sans text-ink flex-1">{isEdit ? d.raison : 'Nouveau contact'}</h2>
          <span onClick={onClose} className="inline-flex text-ink3 cursor-pointer"><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div className="p-6 overflow-y-auto flex flex-col gap-[22px]">
          <section>
            <Eyebrow>Identité</Eyebrow>
            <div className="flex flex-col gap-4">
              <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 140px' }}>
                <label><span className={labelCls}>Raison sociale <span className="text-danger">*</span></span><input value={d.raison} onChange={(e) => set('raison', e.target.value)} className={errors.raison ? inputErrCls : inputCls} /></label>
                <label><span className={labelCls}>Type</span><select value={d.type} onChange={(e) => set('type', e.target.value)} className={selectCls}><option>Client</option><option>Fournisseur</option></select></label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label><span className={labelCls}>N° référence <span className="text-danger">*</span></span><input value={d.numRef} onChange={(e) => set('numRef', e.target.value)} placeholder="CL-… / FO-…" className={errors.numRef ? inputErrCls : inputCls} /></label>
                <label><span className={labelCls}>Catégorie / Secteur</span><select value={d.categorie} onChange={(e) => set('categorie', e.target.value)} className={selectCls}><option value="">— Sélectionner —</option>{FAMILLES.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
              </div>
            </div>
          </section>
          <div className="h-px bg-border-subtle" />
          <section>
            <Eyebrow>Coordonnées</Eyebrow>
            <div className="flex flex-col gap-4">
              <label><span className={labelCls}>Adresse ligne 1</span><input value={d.adresse1} onChange={(e) => set('adresse1', e.target.value)} className={inputCls} /></label>
              <label><span className={labelCls}>Adresse ligne 2</span><input value={d.adresse2} onChange={(e) => set('adresse2', e.target.value)} placeholder="Complément" className={inputCls} /></label>
              <div className="grid gap-4" style={{ gridTemplateColumns: '120px 1fr 1fr' }}>
                <label><span className={labelCls}>Code postal</span><input value={d.cp} onChange={(e) => set('cp', e.target.value)} className={inputCls} /></label>
                <label><span className={labelCls}>Ville</span><input value={d.ville} onChange={(e) => set('ville', e.target.value)} className={inputCls} /></label>
                <label><span className={labelCls}>Pays</span><input value={d.pays} onChange={(e) => set('pays', e.target.value)} className={inputCls} /></label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <label><span className={labelCls}>Téléphone standard</span><input value={d.tel} onChange={(e) => set('tel', e.target.value)} className={inputCls} /></label>
                <label><span className={labelCls}>Email</span><input value={d.email} onChange={(e) => set('email', e.target.value)} type="email" className={inputCls} /></label>
              </div>
            </div>
          </section>
          <div className="h-px bg-border-subtle" />
          <section>
            <Eyebrow>Commercial</Eyebrow>
            <label><span className={labelCls}>Terme de paiement</span><input value={d.terme} onChange={(e) => set('terme', e.target.value)} placeholder="Ex. : 30 J" className={cn(inputCls, 'max-w-[200px]')} /></label>
          </section>
          {isEdit && (
            <>
              <div className="h-px bg-border-subtle" />
              <section>
                <div className="flex items-center justify-between mb-[14px]">
                  <Eyebrow>Contacts rattachés</Eyebrow>
                  <button onClick={() => onAddIndividu(contact.id)} className="inline-flex items-center gap-[6px] h-[30px] px-[10px] rounded-sm border border-dashed border-border-input bg-transparent font-medium text-xs leading-none font-sans text-ink3 cursor-pointer"><Icon name="plus" size={13} />Ajouter</button>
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
        </div>
        <div className="px-6 py-4 border-t border-border-subtle bg-surface-sunken flex items-center">
          {isEdit && (
            <button onClick={() => { setActif(!actif); setD((x) => ({ ...x, actif: !actif })); }}
              className={cn('h-[34px] px-[14px] rounded-sm cursor-pointer bg-transparent font-medium text-[13px] leading-none font-sans border', actif ? 'border-danger text-danger' : 'border-brand text-positive')}>
              {actif ? 'Désactiver' : 'Réactiver'}
            </button>
          )}
          <div className="flex-1" />
          <div className="flex gap-2">
            <button onClick={onClose} className="h-[38px] px-4 rounded-md cursor-pointer bg-surface-card text-ink2 border border-border-input font-medium text-sm leading-none font-sans">Annuler</button>
            <button onClick={() => { if (validate()) onSave({ ...d, actif }); }} className="inline-flex items-center gap-2 h-[38px] px-[18px] rounded-md cursor-pointer bg-brand text-on-brand border border-brand font-semibold text-sm leading-none font-sans"><Icon name="check" size={16} />Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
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
          <button onClick={() => setModal('add')} className="inline-flex items-center gap-2 h-[38px] px-4 rounded-md font-semibold text-sm leading-none font-sans cursor-pointer bg-brand text-on-brand border border-brand">
            <Icon name="plus" size={17} />Nouveau contact
          </button>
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
