import { useState, useRef, Fragment } from 'react';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import { T } from '../data/theme';

const FAMILLES = ['ARCHITECTE','MOA PUBLIC','MOA PRIVEE','M.O.E','FOURNISSEU','BET BÉTON','BET FLUIDE','BET METAL','BET BOIS','BET ACOUST','BE GÉNÉRAL','ECONOMISTE','OPC','SPS','AMO','G-O','CHARPENTE','COUVREUR','PLOMBIER','ELEC','CLIM','SERRURIER','MENUISIER','ETANCHEUR','ENT GNRALE','PAYSAGISTE','CUISINISTE','LAMELLISTE','DEMOL','MAIRIE','SYNDIC','TRIBUNAL','EXPERT','AVOCAT','COMPTABLE','ASSURANCE','INTERPRO','LOGICIELS','FABRICANT','DISTRIBUT','EQUIPEMENT','SOLAIRE','THERMICIEN','DIAGNOSTIC','GÉOTECHNIC','BIM MANAGE','SCAN','B.D.C','PRESSE','FORMATEUR','INTERIM'];
const CIVILITES = ['Monsieur', 'Madame'];
const TYPE_COLOR = { Client: T.accent, Fournisseur: '#5b8def' };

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

const fi = { height: 38, padding: '0 12px', borderRadius: T.rMd, border: `1px solid ${T.borderInput}`, background: T.cardBg, font: `400 14px/1 ${T.font}`, color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' };
const fl = { font: `500 12px/1 ${T.font}`, color: T.ink2, marginBottom: 7, display: 'block' };
const eye = (txt) => <div style={{ font: `600 11px/1 ${T.font}`, letterSpacing: '0.05em', textTransform: 'uppercase', color: T.eyebrow, marginBottom: 14 }}>{txt}</div>;

function TypePill({ type }) {
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 9px', borderRadius: 999, border: `1px solid ${T.border}`, background: T.cardBg, font: `500 11.5px/1 ${T.font}`, color: T.ink2, whiteSpace: 'nowrap' }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: TYPE_COLOR[type] }} />{type}</span>;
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

// ─── Modale contact individuel ──────────────────────────────────────
function IndividuModal({ individu, onClose, onSave, societes }) {
  const isEdit = !!individu;
  const [d, setD] = useState(individu || { civilite: '', nom: '', prenom: '', societeId: '', fonction: '', email: '', telStd: '', telDirect: '', portable: '', fax: '', numContact: '' });
  const [errors, setErrors] = useState({});
  const [showAddr, setShowAddr] = useState(false);
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };
  const validate = () => { const e = {}; if (!d.nom) e.nom = true; if (!d.prenom) e.prenom = true; if (!d.societeId) e.societeId = true; setErrors(e); return Object.keys(e).length === 0; };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', zIndex: 50 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 580, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 80px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 22px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h3 style={{ font: `600 16px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>{isEdit ? `${d.prenom} ${d.nom}` : 'Nouveau contact'}</h3>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={18} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: '18px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section>
            {eye('Identité')}
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr', gap: 14, marginBottom: 14 }}>
              <label><span style={fl}>Civilité</span><select value={d.civilite} onChange={(e) => set('civilite', e.target.value)} style={{ ...fi, appearance: 'none', cursor: 'pointer' }}><option value="">—</option>{CIVILITES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label><span style={fl}>Prénom <span style={{ color: '#d64a40' }}>*</span></span><input value={d.prenom} onChange={(e) => set('prenom', e.target.value)} style={{ ...fi, borderColor: errors.prenom ? '#d64a40' : T.borderInput }} /></label>
              <label><span style={fl}>Nom <span style={{ color: '#d64a40' }}>*</span></span><input value={d.nom} onChange={(e) => set('nom', e.target.value)} style={{ ...fi, borderColor: errors.nom ? '#d64a40' : T.borderInput }} /></label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label><span style={fl}>Fonction</span><input value={d.fonction} onChange={(e) => set('fonction', e.target.value)} placeholder="Ex. : Directeur technique" style={fi} /></label>
              <label><span style={fl}>Société rattachée <span style={{ color: '#d64a40' }}>*</span></span>
                <select value={d.societeId} onChange={(e) => set('societeId', parseInt(e.target.value) || '')} style={{ ...fi, appearance: 'none', cursor: 'pointer', borderColor: errors.societeId ? '#d64a40' : T.borderInput }}>
                  <option value="">— Sélectionner —</option>
                  {societes.map((s) => <option key={s.id} value={s.id}>{s.raison}</option>)}
                </select>
              </label>
            </div>
            <div style={{ marginTop: 14 }}>
              <label><span style={fl}>N° contact (réf. interne)</span><input value={d.numContact} onChange={(e) => set('numContact', e.target.value)} placeholder="CT-…" style={{ ...fi, maxWidth: 200 }} /></label>
            </div>
          </section>
          <div style={{ height: 1, background: T.borderSubtle }} />
          <section>
            {eye('Coordonnées')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label><span style={fl}>Email</span><input value={d.email} onChange={(e) => set('email', e.target.value)} type="email" style={fi} /></label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <label><span style={fl}>Téléphone standard</span><input value={d.telStd} onChange={(e) => set('telStd', e.target.value)} style={fi} /></label>
                <label><span style={fl}>Ligne directe</span><input value={d.telDirect} onChange={(e) => set('telDirect', e.target.value)} style={fi} /></label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <label><span style={fl}>Portable</span><input value={d.portable} onChange={(e) => set('portable', e.target.value)} style={fi} /></label>
                <label style={{ opacity: 0.6 }}><span style={fl}>Fax</span><input value={d.fax} onChange={(e) => set('fax', e.target.value)} style={fi} /></label>
              </div>
            </div>
          </section>
          <button onClick={() => setShowAddr(!showAddr)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', font: `500 12px/1 ${T.font}`, color: T.ink3, padding: 0 }}>
            <Icon name={showAddr ? 'chevron-down' : 'chevron-right'} size={14} />Adresse individuelle (si différente de la société)
          </button>
          {showAddr && (
            <section>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <label><span style={fl}>Adresse ligne 1</span><input value={d.adresse1 || ''} onChange={(e) => set('adresse1', e.target.value)} style={fi} /></label>
                <label><span style={fl}>Adresse ligne 2</span><input value={d.adresse2 || ''} onChange={(e) => set('adresse2', e.target.value)} style={fi} /></label>
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr', gap: 14 }}>
                  <label><span style={fl}>CP</span><input value={d.cp || ''} onChange={(e) => set('cp', e.target.value)} style={fi} /></label>
                  <label><span style={fl}>Ville</span><input value={d.ville || ''} onChange={(e) => set('ville', e.target.value)} style={fi} /></label>
                  <label><span style={fl}>Pays</span><input value={d.pays || 'France'} onChange={(e) => set('pays', e.target.value)} style={fi} /></label>
                </div>
              </div>
            </section>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '14px 22px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
          <button onClick={onClose} style={{ height: 38, padding: '0 14px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink2, border: `1px solid ${T.borderInput}`, font: `500 14px/1 ${T.font}` }}>Annuler</button>
          <button onClick={() => { if (validate()) onSave(d); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 18px', borderRadius: T.rMd, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, font: `600 14px/1 ${T.font}` }}><Icon name="check" size={16} />Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

// ─── Modale société (client / fournisseur) ───────────────────────────
function SocieteModal({ contact, onClose, onSave, individus, onAddIndividu, onEditIndividu }) {
  const isEdit = !!contact;
  const [d, setD] = useState(contact || { type: 'Client', raison: '', numRef: '', categorie: '', adresse1: '', adresse2: '', cp: '', ville: '', pays: 'France', tel: '', email: '', terme: '30 J', actif: true });
  const [errors, setErrors] = useState({});
  const [actif, setActif] = useState(contact ? contact.actif : true);
  const set = (k, v) => { setD((x) => ({ ...x, [k]: v })); setErrors((e) => (e[k] ? { ...e, [k]: null } : e)); };
  const validate = () => { const e = {}; if (!d.raison) e.raison = true; if (!d.numRef) e.numRef = true; setErrors(e); return Object.keys(e).length === 0; };

  const rattaches = isEdit ? individus.filter((i) => i.societeId === contact.id) : [];

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', zIndex: 40 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 660, maxWidth: '92%', background: T.cardBg, borderRadius: T.rLg, boxShadow: '0 24px 70px rgba(0,0,0,0.34)', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 80px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '18px 24px', borderBottom: `1px solid ${T.borderSubtle}` }}>
          <h2 style={{ font: `600 18px/1.2 ${T.font}`, color: T.ink, flex: 1 }}>{isEdit ? d.raison : 'Nouveau contact'}</h2>
          <span onClick={onClose} style={{ display: 'inline-flex', color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></span>
        </div>
        <div style={{ padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section>
            {eye('Identité')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 16 }}>
                <label><span style={fl}>Raison sociale <span style={{ color: '#d64a40' }}>*</span></span><input value={d.raison} onChange={(e) => set('raison', e.target.value)} style={{ ...fi, borderColor: errors.raison ? '#d64a40' : T.borderInput }} /></label>
                <label><span style={fl}>Type</span><select value={d.type} onChange={(e) => set('type', e.target.value)} style={{ ...fi, appearance: 'none', cursor: 'pointer' }}><option>Client</option><option>Fournisseur</option></select></label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <label><span style={fl}>N° référence <span style={{ color: '#d64a40' }}>*</span></span><input value={d.numRef} onChange={(e) => set('numRef', e.target.value)} placeholder="CL-… / FO-…" style={{ ...fi, borderColor: errors.numRef ? '#d64a40' : T.borderInput }} /></label>
                <label><span style={fl}>Catégorie / Secteur</span><select value={d.categorie} onChange={(e) => set('categorie', e.target.value)} style={{ ...fi, appearance: 'none', cursor: 'pointer' }}><option value="">— Sélectionner —</option>{FAMILLES.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
              </div>
            </div>
          </section>
          <div style={{ height: 1, background: T.borderSubtle }} />
          <section>
            {eye('Coordonnées')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label><span style={fl}>Adresse ligne 1</span><input value={d.adresse1} onChange={(e) => set('adresse1', e.target.value)} style={fi} /></label>
              <label><span style={fl}>Adresse ligne 2</span><input value={d.adresse2} onChange={(e) => set('adresse2', e.target.value)} placeholder="Complément" style={fi} /></label>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr', gap: 16 }}>
                <label><span style={fl}>Code postal</span><input value={d.cp} onChange={(e) => set('cp', e.target.value)} style={fi} /></label>
                <label><span style={fl}>Ville</span><input value={d.ville} onChange={(e) => set('ville', e.target.value)} style={fi} /></label>
                <label><span style={fl}>Pays</span><input value={d.pays} onChange={(e) => set('pays', e.target.value)} style={fi} /></label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <label><span style={fl}>Téléphone standard</span><input value={d.tel} onChange={(e) => set('tel', e.target.value)} style={fi} /></label>
                <label><span style={fl}>Email</span><input value={d.email} onChange={(e) => set('email', e.target.value)} type="email" style={fi} /></label>
              </div>
            </div>
          </section>
          <div style={{ height: 1, background: T.borderSubtle }} />
          <section>
            {eye('Commercial')}
            <label><span style={fl}>Terme de paiement</span><input value={d.terme} onChange={(e) => set('terme', e.target.value)} placeholder="Ex. : 30 J" style={{ ...fi, maxWidth: 200 }} /></label>
          </section>
          {isEdit && (
            <>
              <div style={{ height: 1, background: T.borderSubtle }} />
              <section>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  {eye('Contacts rattachés')}
                  <button onClick={() => onAddIndividu(contact.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 10px', borderRadius: T.rSm, border: `1px dashed ${T.borderInput}`, background: 'transparent', font: `500 12px/1 ${T.font}`, color: T.ink3, cursor: 'pointer' }}><Icon name="plus" size={13} />Ajouter</button>
                </div>
                {rattaches.length === 0 ? (
                  <span style={{ font: `400 13px/1.4 ${T.font}`, color: T.ink3 }}>Aucun contact individuel rattaché.</span>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {rattaches.map((ind) => (
                      <div key={ind.id} onClick={() => onEditIndividu(ind)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: T.rSm, cursor: 'pointer', transition: 'background .1s' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = T.sunken)}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                        <Avatar name={`${ind.prenom} ${ind.nom}`} size="sm" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ font: `600 13px/1.2 ${T.font}`, color: T.ink }}>{ind.prenom} {ind.nom}</span>
                          {ind.fonction && <span style={{ font: `400 12px/1.2 ${T.font}`, color: T.ink3, marginLeft: 8 }}>{ind.fonction}</span>}
                        </div>
                        <span style={{ font: `400 12px/1 ${T.font}`, color: T.ink3 }}>{ind.email}</span>
                        <Icon name="chevron-right" size={14} color={T.ink3} />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
        <div style={{ padding: '16px 24px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken, display: 'flex', alignItems: 'center' }}>
          {isEdit && (
            <button onClick={() => { setActif(!actif); setD((x) => ({ ...x, actif: !actif })); }} style={{ height: 34, padding: '0 14px', borderRadius: T.rSm, cursor: 'pointer', background: 'transparent', color: actif ? '#d64a40' : T.accentText, border: `1px solid ${actif ? '#d64a40' : T.accent}`, font: `500 13px/1 ${T.font}` }}>{actif ? 'Désactiver' : 'Réactiver'}</button>
          )}
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={{ height: 38, padding: '0 16px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink2, border: `1px solid ${T.borderInput}`, font: `500 14px/1 ${T.font}` }}>Annuler</button>
            <button onClick={() => { if (validate()) onSave({ ...d, actif }); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 18px', borderRadius: T.rMd, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, font: `600 14px/1 ${T.font}` }}><Icon name="check" size={16} />Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page principale ────────────────────────────────────────────────
const CCOLS = 'minmax(180px,1.5fr) 100px 120px 100px 110px minmax(160px,1.2fr) 90px 36px';

export default function Contacts() {
  const [contacts, setContacts] = useState(INIT_CONTACTS);
  const [individus, setIndividus] = useState(INIT_INDIVIDUS);
  const [q, setQ] = useState('');
  const [fType, setFT] = useState('');
  const [fCat, setFC] = useState('');
  const [fVille, setFV] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | contact id
  const [indModal, setIndModal] = useState(null); // null | { mode: 'add', societeId } | { mode: 'edit', individu }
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
  const th = (label) => <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</span>;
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
      <div style={{ padding: '24px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ font: `600 28px/1.1 ${T.font}`, color: T.ink, letterSpacing: '-0.015em' }}>Contacts</h1>
            <p style={{ font: `400 13.5px/1 ${T.font}`, color: T.ink3, marginTop: 8 }}>{contacts.length} sociétés · {individus.length} contacts individuels</p>
          </div>
          <button onClick={() => setModal('add')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px', borderRadius: T.rMd, font: `600 14px/1 ${T.font}`, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}` }}>
            <Icon name="plus" size={17} />Nouveau contact
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, height: 38, padding: '0 12px', flex: '1 1 280px', maxWidth: 360, border: `1px solid ${T.borderInput}`, borderRadius: T.rMd, background: T.cardBg, color: T.ink3 }}>
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" style={{ border: 'none', outline: 'none', background: 'transparent', font: `400 13.5px/1 ${T.font}`, color: T.ink, flex: 1, minWidth: 0 }} />
          </div>
          <div style={{ flex: 1 }} />
          <FilterSelect label="Type" value={fType} onChange={setFT} options={['Client', 'Fournisseur']} />
          <FilterSelect label="Catégorie" value={fCat} onChange={setFC} options={catsUsed} />
          <FilterSelect label="Ville" value={fVille} onChange={setFV} options={villes} />
        </div>
        <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: CCOLS, gap: 14, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderBottom: `1px solid ${T.borderSubtle}` }}>
            {th('Raison sociale')}{th('Type')}{th('Catégorie')}{th('Ville')}{th('Téléphone')}{th('Email')}{th('Terme')}<span />
          </div>
          {filtered.length > 0 ? filtered.map((c, i) => {
            const nb = countIndividus(c.id);
            return (
              <div key={c.id} onClick={() => setModal(c.id)}
                style={{ display: 'grid', gridTemplateColumns: CCOLS, gap: 14, alignItems: 'center', padding: '12px 18px', borderTop: i ? `1px solid ${T.borderSubtle}` : 'none', opacity: c.actif ? 1 : 0.55, cursor: 'pointer', transition: 'background .12s' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = T.sunken)}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ font: `600 13.5px/1.2 ${T.font}`, color: T.ink }}>{c.raison}</span>
                  {nb > 0 && <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 18, height: 18, borderRadius: 999, background: T.track, font: `600 10px/1 ${T.font}`, color: T.ink2 }}>{nb}</span>}
                </span>
                <TypePill type={c.type} />
                <span style={{ font: `400 12px/1 ${T.font}`, color: T.ink2 }}>{c.categorie || '—'}</span>
                <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{c.ville}</span>
                <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{c.tel}</span>
                <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.email}</span>
                <span style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink3 }}>{c.terme || '—'}</span>
                <span style={{ display: 'inline-flex', justifyContent: 'flex-end', color: T.ink3 }}><Icon name="chevron-right" size={16} /></span>
              </div>
            );
          }) : (
            <div style={{ padding: '52px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <Icon name="building" size={26} color={T.ink3} />
              <span style={{ font: `500 14px/1.4 ${T.font}`, color: T.ink }}>Aucun contact trouvé.</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
            <span style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink3 }}>{filtered.length} résultat{filtered.length > 1 ? 's' : ''} sur {contacts.length}</span>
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
