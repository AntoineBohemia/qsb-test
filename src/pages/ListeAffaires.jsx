import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Icon from '../components/Icon';
import { T } from '../data/theme';
import { AFFAIRES_DATA, CAT_COLORS, NEG_COLOR } from '../data/constants';
import CreationDialog from './CreationDialog';

function StatusPill({ statut }) {
  const map = { 'En cours': T.ink3, 'En attente': '#fb923c', 'Clôturée': T.ink3 };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 9px', borderRadius: '999px', border: `1px solid ${T.border}`, background: T.cardBg, font: `500 11.5px/1 ${T.font}`, color: T.ink2, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: map[statut] || T.ink3 }} />{statut}
    </span>
  );
}

function Money({ v, kind }) {
  if (v === null) return <span style={{ textAlign: 'right', font: `500 13.5px/1 ${T.font}`, color: T.ink3 }}>—</span>;
  const neg = v.startsWith('-');
  const disp = neg ? `(${v.slice(1)} €)` : `${v} €`;
  const color = (kind === 'marge' && neg) ? NEG_COLOR : (kind === 'marge' && !neg ? T.positive : T.ink);
  return (
    <span className="num" style={{ textAlign: 'right', font: `${kind === 'marge' ? 600 : 500} 13.5px/1 ${T.font}`, color, fontVariantNumeric: 'tabular-nums slashed-zero', whiteSpace: 'nowrap' }}>
      {neg && kind === 'marge' && <span style={{ marginRight: 3 }}>▼</span>}{disp}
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

const LCOLS = '13px minmax(210px,1.7fr) 1.1fr 116px 116px 1fr 1fr 1fr 1fr 26px';

function ListeRow({ r, i }) {
  const [hover, setHover] = useState(false);
  return (
    <Link to="/affaires/1" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: 'grid', gridTemplateColumns: LCOLS, gap: 14, alignItems: 'center', padding: '13px 18px', borderTop: i ? `1px solid ${T.borderSubtle}` : 'none', opacity: r.closed ? 0.55 : 1, textDecoration: 'none', color: 'inherit', cursor: 'pointer', background: hover ? T.sunken : 'transparent', transition: 'background .12s' }}>
      <span style={{ width: 9, height: 9, borderRadius: '50%', background: CAT_COLORS[r.cat], display: 'inline-block' }} title={r.mission} />
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', font: `600 14px/1.25 ${T.font}`, color: T.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nom}</span>
        <span style={{ display: 'block', font: `400 12px/1.2 ${T.font}`, color: T.ink3, marginTop: 3 }}>{r.mission}</span>
      </span>
      <span style={{ font: `400 13.5px/1.3 ${T.font}`, color: T.ink2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.client}</span>
      <span><StatusPill statut={r.statut} /></span>
      <span style={{ font: `400 13px/1 ${T.font}`, color: T.ink2 }}>{r.agence}</span>
      <Money v={r.ca} /><Money v={r.cout} /><Money v={r.marge} kind="marge" /><Money v={r.reste} kind="reste" />
      <span style={{ display: 'inline-flex', justifyContent: 'flex-end', color: T.ink3 }}><Icon name="chevron-right" size={16} /></span>
    </Link>
  );
}

export default function ListeAffaires() {
  const [q, setQ] = useState('');
  const [fStatut, setFS] = useState('');
  const [fType, setFT] = useState('');
  const [fAgence, setFA] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const norm = (s) => (s || '').toLowerCase();
  const filtered = AFFAIRES_DATA.filter((r) =>
    (!q || norm(r.nom).includes(norm(q)) || norm(r.client).includes(norm(q)))
    && (!fStatut || r.statut === fStatut)
    && (!fType || r.mission === fType)
    && (!fAgence || r.agence === fAgence));

  const active = [
    q && { l: `« ${q} »`, clear: () => setQ('') },
    fStatut && { l: `Statut : ${fStatut}`, clear: () => setFS('') },
    fType && { l: `Type : ${fType}`, clear: () => setFT('') },
    fAgence && { l: `Agence : ${fAgence}`, clear: () => setFA('') },
  ].filter(Boolean);

  const resetAll = () => { setQ(''); setFS(''); setFT(''); setFA(''); };
  const statuts = ['En cours', 'En attente', 'Clôturée'];
  const types = [...new Set(AFFAIRES_DATA.map((r) => r.mission))];
  const agences = [...new Set(AFFAIRES_DATA.map((r) => r.agence))];

  const th = (label, align) => (
    <span style={{ font: `500 12px/1 ${T.font}`, color: T.ink3, textAlign: align || 'left', textTransform: 'uppercase', letterSpacing: '0.03em', whiteSpace: 'nowrap' }}>{label}</span>
  );

  return (
    <AppLayout crumbs={['Affaires']}>
      <div style={{ padding: '24px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 20 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h1 style={{ font: `600 28px/1.1 ${T.font}`, color: T.ink, letterSpacing: '-0.015em' }}>Affaires</h1>
              <span style={{ font: `500 13px/1 ${T.font}`, color: T.ink3 }}>{AFFAIRES_DATA.length} affaires</span>
            </div>
            <p style={{ font: `400 13.5px/1 ${T.font}`, color: T.ink3, marginTop: 8 }}>Périmètre : Agence Lyon · pilotage quotidien</p>
          </div>
          <button onClick={() => setDialogOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px', borderRadius: T.rMd, font: `600 14px/1 ${T.font}`, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, whiteSpace: 'nowrap', flex: 'none' }}>
            <Icon name="plus" size={17} />Nouvelle affaire
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: active.length ? 12 : 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, height: 38, padding: '0 12px', flex: '1 1 280px', maxWidth: 360, border: `1px solid ${T.borderInput}`, borderRadius: T.rMd, background: T.cardBg, color: T.ink3 }}>
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une affaire, un client…"
              style={{ border: 'none', outline: 'none', background: 'transparent', font: `400 13.5px/1 ${T.font}`, color: T.ink, flex: 1, minWidth: 0 }} />
          </div>
          <div style={{ flex: 1 }} />
          <FilterSelect label="Statut" value={fStatut} onChange={setFS} options={statuts} />
          <FilterSelect label="Type de mission" value={fType} onChange={setFT} options={types} />
          <FilterSelect label="Agence" value={fAgence} onChange={setFA} options={agences} />
        </div>

        {active.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 16, flexWrap: 'wrap' }}>
            {active.map((a, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 26, padding: '0 4px 0 11px', borderRadius: 999, background: T.accentSoft, color: T.accentText, font: `600 12px/1 ${T.font}` }}>
                {a.l}
                <span onClick={a.clear} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: '50%', cursor: 'pointer' }}><Icon name="plus" size={12} style={{ transform: 'rotate(45deg)' }} /></span>
              </span>
            ))}
            <span onClick={resetAll} style={{ font: `500 12.5px/1 ${T.font}`, color: T.ink3, cursor: 'pointer' }}>Tout effacer</span>
          </div>
        )}

        <div style={{ background: T.cardBg, border: `1px solid ${T.border}`, borderRadius: T.rLg, boxShadow: T.shadowSm, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: LCOLS, gap: 14, alignItems: 'center', padding: '11px 18px', background: T.sunken, borderBottom: `1px solid ${T.borderSubtle}` }}>
            <span />{th('Nom de l\u2019affaire')}{th('Client')}{th('Statut')}{th('Agence')}{th('CA', 'right')}{th('Coût', 'right')}{th('Marge', 'right')}{th('Reste à facturer', 'right')}<span />
          </div>
          {filtered.length > 0 ? filtered.map((r, i) => <ListeRow key={r.nom} r={r} i={i} />) : (
            <div style={{ padding: '52px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <span style={{ display: 'inline-flex', color: T.ink3 }}><Icon name={active.length ? 'search' : 'folder-kanban'} size={26} /></span>
              <span style={{ font: `500 14px/1.4 ${T.font}`, color: T.ink, textAlign: 'center' }}>{active.length ? 'Aucune affaire ne correspond à votre recherche.' : 'Aucune affaire dans ce périmètre pour le moment.'}</span>
              {active.length
                ? <button onClick={resetAll} style={{ height: 34, padding: '0 14px', borderRadius: T.rMd, cursor: 'pointer', background: T.cardBg, color: T.ink, border: `1px solid ${T.borderInput}`, font: `500 13px/1 ${T.font}` }}>Réinitialiser les filtres</button>
                : <button onClick={() => setDialogOpen(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 36, padding: '0 14px', borderRadius: T.rMd, cursor: 'pointer', background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}`, font: `600 13px/1 ${T.font}` }}><Icon name="plus" size={15} />Créer une affaire</button>}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: `1px solid ${T.borderSubtle}`, background: T.sunken }}>
            <span style={{ font: `400 12.5px/1 ${T.font}`, color: T.ink3 }}>{filtered.length} résultat{filtered.length > 1 ? 's' : ''} sur {AFFAIRES_DATA.length}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {['‹', '1', '›'].map((p, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 28, height: 28, padding: '0 8px', borderRadius: T.rSm, border: `1px solid ${p === '1' ? T.accent : T.borderInput}`, background: p === '1' ? T.accentSoft : T.cardBg, color: p === '1' ? T.accentText : T.ink2, font: `500 12.5px/1 ${T.font}` }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      {dialogOpen && <CreationDialog onClose={() => setDialogOpen(false)} />}
    </AppLayout>
  );
}
