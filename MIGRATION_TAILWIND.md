# QSB.sys — Plan de migration Tailwind 4 + shadcn/ui

> Document de reference pour la migration future du projet depuis inline styles vers Tailwind CSS + shadcn/ui.
> A executer quand le scope fonctionnel sera stabilise.

---

## Etat actuel du codebase

| Metrique | Valeur |
|---|---|
| Fichiers JSX | 15 |
| Lignes totales | ~2 000 |
| `style={{` inline | 513 occurrences |
| References theme `T.*` | 181 dans FicheAffaire seul |
| CSS custom properties (tokens) | 25 |
| Systeme de theming | Objet JS `T` (theme.js) injecte en inline |

---

## Phase 0 — Setup (faire en premier)

### Installer Tailwind 4 + dependances

```bash
pnpm add -D tailwindcss @tailwindcss/vite
```

Modifier `vite.config.js` :
```js
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

Creer `src/styles/app.css` :
```css
@import "tailwindcss";
@import "./tokens/fonts.css";
@import "./tokens/colors.css";
/* ... autres tokens */
```

### Installer shadcn/ui

```bash
pnpm dlx shadcn@latest init
```

Choisir : TypeScript Non, Style Default, Base color Zinc, CSS variables Oui.

### Mapper le theme T vers Tailwind

Le fichier `src/data/theme.js` exporte un objet `T` avec des valeurs brutes.
Il faut les transformer en variables CSS dans `tailwind.config.js` ou en `@theme` dans le CSS.

Mapping a faire :

| `T.*` | Variable CSS existante | Classe Tailwind cible |
|---|---|---|
| `T.ink` (#1c2024) | `--text-primary` | `text-primary` |
| `T.ink2` (#565d66) | `--text-secondary` | `text-secondary` |
| `T.ink3` (#8a929c) | `--text-muted` | `text-muted` |
| `T.accent` (#9cc33d) | `--brand` | `text-brand` / `bg-brand` |
| `T.accentText` (#688526) | `--green-800` | `text-brand-dark` |
| `T.accentSoft` (#e9f1cd) | `--brand-soft-bg` | `bg-brand-soft` |
| `T.cardBg` (#ffffff) | `--surface-card` | `bg-card` |
| `T.sunken` (#f1f3f5) | `--surface-sunken` | `bg-sunken` |
| `T.border` (#e3e6ea) | `--border-default` | `border-default` |
| `T.borderInput` (#d8dde3) | `--border-input` | `border-input` |
| `T.rLg` (10px) | `--radius-lg` | `rounded-lg` |
| `T.rMd` (8px) | `--radius-md` | `rounded-md` |
| `T.rSm` (6px) | `--radius-sm` | `rounded-sm` |
| `T.font` (Hanken Grotesk) | `--font-sans` | `font-sans` |
| `T.shadowSm` | `--shadow-sm` | `shadow-sm` |

**Objectif** : supprimer l'objet `T` et utiliser les classes Tailwind partout.
Les CSS custom properties dans `tokens/` deviennent la source de verite unique.

---

## Phase 1 — Composants partages (petits, reutilises partout)

Ordre recommande :

### 1.1 Icon.jsx (56 lignes)
- Aucun inline style a convertir (juste un wrapper lucide-react)
- Rien a faire

### 1.2 Avatar.jsx (30 lignes)
- Remplacer par `<Avatar>` shadcn
- 1 composant, conversion rapide

### 1.3 AppLayout.jsx (19 lignes)
- Convertir les 3-4 `style={{}}` en classes Tailwind
- Supprimer `buildVars(T)` — les CSS variables sont deja dans les tokens

### 1.4 Sidebar.jsx (97 lignes)
- Pas d'equivalent shadcn direct
- Convertir manuellement les ~20 `style={{}}` en classes
- Pattern : `flex flex-col bg-sidebar text-white` etc.

### 1.5 Topbar.jsx (50 lignes)
- Convertir ~10 `style={{}}` en classes
- Les `<select>`, `<kbd>`, `<button>` deviennent composants shadcn

---

## Phase 2 — Composants de formulaire (reutilises dans les modales)

### Creer les composants shadcn necessaires

```bash
pnpm dlx shadcn@latest add button input select dialog badge tabs checkbox label separator
pnpm dlx shadcn@latest add sonner  # pour remplacer Toast custom
```

### Patterns de conversion recurrents

**Boutons** (le plus frequent) :
```jsx
// AVANT
<button style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
  height: 38, padding: '0 16px', borderRadius: T.rMd, font: `600 14px/1 ${T.font}`,
  background: T.accent, color: T.onAccent, border: `1px solid ${T.accent}` }}>

// APRES
<Button variant="default" size="default">
```

**Inputs** :
```jsx
// AVANT
<input style={{ height: 38, padding: '0 12px', borderRadius: T.rMd,
  border: `1px solid ${T.borderInput}`, background: T.cardBg,
  font: `400 14px/1 ${T.font}`, color: T.ink }} />

// APRES
<Input />
```

**Modales** :
```jsx
// AVANT
<div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(...)' }}>
  <div onClick={e => e.stopPropagation()} style={{ width: 640, ... }}>

// APRES
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent className="max-w-[640px]">
```

**Font shorthand** (le plus penible) :
```jsx
// AVANT
font: `600 14px/1 ${T.font}`

// APRES
className="font-semibold text-sm leading-none"
```

Table de correspondance font :
| Inline | Tailwind |
|---|---|
| `400` | `font-normal` |
| `500` | `font-medium` |
| `600` | `font-semibold` |
| `700` | `font-bold` |
| `11px` | `text-2xs` (custom) |
| `12px` | `text-xs` |
| `13px` | `text-sm` |
| `14px` | `text-sm` ou `text-base` |
| `18px` | `text-lg` |
| `28px` | `text-2xl` |

---

## Phase 3 — Pages (de la plus petite a la plus grande)

### 3.1 Parametrage.jsx (114 lignes)
- Page simple, bon candidat pour debuter
- Tableau editable + toast

### 3.2 CreationDialog.jsx (107 lignes)
- Modale formulaire → `<Dialog>` shadcn
- Champs → `<Input>`, `<Select>`, `<Label>`

### 3.3 ListeUtilisateurs.jsx (108 lignes)
- Tableau + filtres + modale
- Pattern identique a ListeAffaires

### 3.4 FicheUtilisateurDialog.jsx (125 lignes)
- Modale formulaire → `<Dialog>`

### 3.5 ListeAffaires.jsx (158 lignes)
- Tableau principal + filtres + badges actifs
- Grid CSS → classes Tailwind grid

### 3.6 Contacts.jsx (339 lignes)
- Deux modales (societe + individu)
- Tableau + filtres

### 3.7 FicheAffaire.jsx (785 lignes) — EN DERNIER
- Plus gros fichier, 181 refs a T
- Decomposer en sous-composants avant de migrer :
  - `TempsGrid` → fichier separe
  - `LiveFacturation` + `FacturesClientsTable` → fichier separe
  - `LiveSynthese` → fichier separe
  - `LivePhases` → fichier separe
  - `AffaireEditDialog` → fichier separe
- Puis migrer chaque sous-composant individuellement

---

## Phase 4 — Nettoyage

- [ ] Supprimer `src/data/theme.js` (objet T)
- [ ] Supprimer `buildVars()` dans `theme.js`
- [ ] Supprimer les CSS tokens dupliques (garder soit tokens/ soit tailwind config)
- [ ] Verifier que les fonts Google sont chargees (Hanken Grotesk, Inter)
- [ ] Supprimer les `style={{}}` restants (grep pour verifier)
- [ ] Tester chaque page visuellement

---

## Risques et pieges

| Risque | Mitigation |
|---|---|
| Regression visuelle | Comparer screenshot avant/apres pour chaque page |
| Font shorthand non supportee par Tailwind | Decomposer systematiquement en font-weight + text-size + leading |
| Grid templates complexes (TCOLS, CCOLS) | Garder en `style` ou utiliser `grid-cols-[...]` arbitrary values |
| Theme dynamique `buildVars(T)` | Supprimer — les CSS variables dans :root suffisent |
| Modales empilees (societe → individu) | `<Dialog>` shadcn gere le stacking nativement |
| Les 51 familles Everwin dans les selects | `<Select>` shadcn avec `<SelectItem>` — pas de probleme |

---

## Checklist pre-migration

- [ ] Scope fonctionnel stabilise (pas de nouvelle page prevue)
- [ ] Tous les audits Everwin integres
- [ ] Screenshots de reference de chaque page (avant migration)
- [ ] Branche git dediee `feat/tailwind-migration`
- [ ] S'assurer que `pnpm build` passe avant de commencer

---

## Ordre d'execution resume

```
1. Setup Tailwind 4 + shadcn
2. Mapper theme T → CSS variables + tailwind.config
3. Composants partages : Icon → Avatar → AppLayout → Sidebar → Topbar
4. Installer composants shadcn (Button, Input, Select, Dialog, Badge, Tabs, Sonner)
5. Pages par taille croissante : Parametrage → CreationDialog → ListeUtilisateurs → FicheUtilisateurDialog → ListeAffaires → Contacts
6. Decomposer FicheAffaire.jsx en sous-fichiers
7. Migrer FicheAffaire sous-composant par sous-composant
8. Nettoyage final
```
