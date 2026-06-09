# QSB.sys — Audit avance & plan de migration Tailwind 4 + shadcn/ui (Base UI)

> Version 2 — Juin 2026
> Document de reference pour la migration du projet depuis inline styles + objet `T` vers Tailwind CSS 4 + shadcn/ui (Base UI).

---

## 1. Etat des lieux du codebase

### 1.1 Metriques

| Metrique | Valeur |
|---|---|
| Fichiers source (JSX + JS + CSS) | 25 |
| Lignes totales | 2 361 |
| `style={{` inline | **546 occurrences** dans 12 fichiers |
| References `T.*` (objet theme) | **389** dans 8 fichiers |
| CSS custom properties deja definies | ~110 (colors, typo, spacing, elevation) |
| Fichiers CSS tokens existants | 6 (fonts, colors, typography, spacing, elevation, base) |
| Composants react-router-dom | 6 routes |
| Composants modales custom | 7 (affaire edit, creation, facture, societe, individu, user, agence) |
| Boutons inline styles | ~45 instances |
| Inputs/selects inline styles | ~30 instances |

### 1.2 Repartition de la dette par fichier

| Fichier | Lignes | `style={{` | `T.*` | Complexite |
|---|---|---|---|---|
| **FicheAffaire.jsx** | 785 | 238 | 185 | Critique — decomposition prealable obligatoire |
| Contacts.jsx | 346 | 91 | 61 | Haute — 2 modales imbriquees |
| Parametrage.jsx | 243 | 53 | 47 | Moyenne |
| ListeAffaires.jsx | 158 | 42 | 31 | Moyenne |
| FicheUtilisateurDialog.jsx | 126 | 33 | 23 | Faible |
| ListeUtilisateurs.jsx | 108 | 28 | 23 | Faible |
| CreationDialog.jsx | 107 | 24 | 18 | Faible |
| Sidebar.jsx | 97 | 17 | 0 (utilise CSS vars directement) | Faible |
| Topbar.jsx | 50 | 15 | 0 (utilise CSS vars directement) | Faible |
| AppLayout.jsx | 19 | 3 | 1 | Trivial |

### 1.3 Probleme architectural : double source de verite

Le systeme de theming actuel est **redondant** :

```
src/data/theme.js          →  Objet JS `T` avec valeurs brutes (#1c2024, 8px, etc.)
  ↓ buildVars(T)           →  Injecte des CSS variables dans AppLayout
src/styles/tokens/*.css    →  CSS custom properties definies independamment
```

Les deux coexistent mais **ne sont pas synchronises**. Exemples de divergences :
- `T.ink` = `#1c2024` mais `--text-primary` = `var(--zinc-900)` = `#18181b`
- `T.borderInput` = `#d8dde3` mais `--border-input` = `var(--zinc-200)` = `#e4e4e7`
- `T.sunken` = `#f1f3f5` mais `--surface-sunken` = `var(--gray-50)` = `#f9fafb`

**Decision** : les tokens CSS (`src/styles/tokens/`) deviennent la source de verite unique.
L'objet `T` et `buildVars()` seront supprimes.

### 1.4 Points forts existants

- Tokens CSS deja tres bien structures (6 fichiers, semantique claire)
- Spacing sur grille 4px coherente
- Elevation system complet (xs → overlay)
- Focus ring et motion tokens deja definis
- Font scale coherente (11px → 34px)
- Pas de TypeScript — migration plus simple

---

## 2. Stack cible

| Outil | Version | Role |
|---|---|---|
| **Tailwind CSS** | 4.x | Utility-first CSS (CSS-first config via `@theme`) |
| **@tailwindcss/vite** | 4.x | Plugin Vite pour Tailwind 4 |
| **shadcn/ui** | latest | Composants copie-colles (Button, Input, Select, Dialog, Tabs, Badge, etc.) |
| **Base UI** | latest | Primitives headless sous-jacentes de shadcn (remplace Radix depuis shadcn v2) |
| **tailwind-merge** | latest | Merge intelligent de classes (`cn()` helper) |
| **class-variance-authority** | latest | Variants de composants (cva) |
| **clsx** | latest | Concatenation conditionnelle de classes |

### 2.1 Pourquoi Tailwind 4 et pas 3

- **CSS-first config** : pas de `tailwind.config.js`, tout se fait dans le CSS avec `@theme`
- Nos tokens CSS existants se mappent directement dans `@theme`
- Import unique : `@import "tailwindcss"` au lieu de base/components/utilities
- Detection automatique des fichiers source (pas de `content: [...]`)
- Plus rapide (Lightning CSS sous le capot)

### 2.2 Pourquoi shadcn/ui (Base UI) et pas des composants custom

- **7 modales custom** a maintenir (overlay + stop propagation + animations + focus trap)
- **~45 boutons** avec 4-5 variants recurrentes (primary, outline, ghost, danger, sm/md)
- **~30 inputs/selects** avec focus ring + error states
- shadcn fournit tout cela avec accessibilite (ARIA), keyboard nav, et stacking natif des modales
- Base UI (headless) = on garde le controle total du style

---

## 3. Phases d'execution

### Phase 0 — Setup technique (~30 min)

#### 0.1 Installer les dependances

```bash
pnpm add -D tailwindcss @tailwindcss/vite
pnpm add tailwind-merge clsx class-variance-authority
```

#### 0.2 Configurer Vite

```js
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

#### 0.3 Creer le fichier CSS principal Tailwind 4

```css
/* src/styles/app.css */
@import "tailwindcss";

/* === Importer nos tokens existants === */
@import "./tokens/fonts.css";
@import "./tokens/colors.css";
@import "./tokens/typography.css";
@import "./tokens/spacing.css";
@import "./tokens/elevation.css";
@import "./tokens/base.css";

/* === Mapper nos tokens vers le theme Tailwind 4 === */
@theme {
  /* Colors */
  --color-brand: var(--brand);
  --color-brand-hover: var(--brand-hover);
  --color-brand-soft: var(--brand-soft-bg);
  --color-brand-tint: var(--brand-tint);
  --color-on-brand: var(--on-brand);

  --color-surface-app: var(--surface-app);
  --color-surface-card: var(--surface-card);
  --color-surface-sunken: var(--surface-sunken);
  --color-surface-hover: var(--surface-hover);

  --color-ink: var(--text-primary);
  --color-ink2: var(--text-secondary);
  --color-ink3: var(--text-muted);
  --color-eyebrow: var(--text-eyebrow);

  --color-border: var(--border-default);
  --color-border-subtle: var(--border-subtle);
  --color-border-input: var(--border-input);
  --color-border-strong: var(--border-strong);

  --color-positive: var(--positive);
  --color-negative: var(--negative);
  --color-warning: var(--warning-text);

  --color-danger: #d64a40;
  --color-danger-bg: #fef2f2;

  /* Radii */
  --radius-xs: var(--radius-xs);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
  --radius-xl: var(--radius-xl);

  /* Shadows */
  --shadow-xs: var(--shadow-xs);
  --shadow-sm: var(--shadow-sm);
  --shadow-md: var(--shadow-md);
  --shadow-lg: var(--shadow-lg);
  --shadow-overlay: var(--shadow-overlay);

  /* Font family */
  --font-sans: var(--font-sans);
}
```

#### 0.4 Creer le helper `cn()`

```js
// src/lib/utils.js
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
```

#### 0.5 Initialiser shadcn/ui

```bash
pnpm dlx shadcn@latest init
```

Config : TypeScript **Non**, Style **Default**, Base color **Zinc**, CSS variables **Oui**, components path `src/components/ui`.

#### 0.6 Validation

```bash
pnpm build  # doit passer sans erreur
pnpm dev    # verifier visuellement que rien n'a change
```

A ce stade : Tailwind est installe, les tokens sont mappes, mais **aucun composant n'est encore modifie**. L'app doit etre 100% identique visuellement.

---

### Phase 1 — Composants partages (plus petits, plus utilises)

Ordre par nombre de lignes croissant et impact decroissant :

#### 1.1 AppLayout.jsx (19 lignes, 3 `style={{`)
- Supprimer l'appel `buildVars(T)` dans le `<div style={...}>`
- Les CSS variables sont deja injectees via les tokens CSS
- Convertir 3 styles → classes Tailwind : `flex min-h-screen bg-surface-app`
- **Verification** : toutes les pages doivent s'afficher normalement

#### 1.2 Avatar.jsx (30 lignes, 1 `style={{`)
```bash
pnpm dlx shadcn@latest add avatar
```
- Remplacer par `<Avatar>` + `<AvatarFallback>` shadcn
- Garder la logique d'initiales

#### 1.3 Sidebar.jsx (97 lignes, 17 `style={{`)
- Pas de composant shadcn equivalent
- Migration manuelle des inline styles vers classes Tailwind
- Pattern principal : `aside className="w-[250px] flex-none bg-zinc-900 flex flex-col text-white"`
- Les `style={{}}` dynamiques (hover, active) → `cn()` avec ternaires
- Les `var(--*)` dans les styles actuels → classes Tailwind directes

#### 1.4 Topbar.jsx (50 lignes, 15 `style={{`)
- Convertir vers classes Tailwind
- `<select>` role switcher → `<Select>` shadcn
- `<kbd>` shortcut → classes utilitaires

#### 1.5 Icon.jsx (56 lignes, 1 `style={{`)
- Rien a changer, c'est un wrapper lucide-react
- Ajouter eventuellement `className` prop pour la taille via Tailwind

---

### Phase 2 — Composants de formulaire (briques reutilisables)

#### 2.1 Installer les composants shadcn

```bash
pnpm dlx shadcn@latest add button input label select dialog badge tabs separator sonner checkbox
```

#### 2.2 Creer les composants intermediaires QSB

Ces composants encapsulent shadcn avec les conventions QSB :

**`src/components/ui/qsb-button.jsx`** — 4 variants recurrentes :

| Variant actuel (inline) | → shadcn variant |
|---|---|
| `bg: T.accent, color: T.onAccent, border: T.accent` | `<Button variant="default">` |
| `bg: T.cardBg, color: T.ink2, border: T.borderInput` | `<Button variant="outline">` |
| `bg: transparent, color: #d64a40, border: #d64a40` | `<Button variant="destructive">` |
| `bg: transparent, border: none, color: T.accent` | `<Button variant="ghost">` |

**Tailles** :
| Actuel | → shadcn size |
|---|---|
| `height: 30` | `size="sm"` |
| `height: 34` | `size="default"` |
| `height: 38` | `size="default"` (ou `size="lg"`) |

**`src/components/ui/qsb-field.jsx`** — le pattern `<Field>` est copie dans 4 fichiers :
```jsx
// Extraire le pattern Field + FInput + FSelect de FicheUtilisateurDialog
// en composants reutilisables
```

**`src/components/ui/qsb-modal.jsx`** — wrapper sur `<Dialog>` shadcn :
```jsx
// Encapsule : overlay, stopPropagation, header avec titre + close X, footer avec actions
// Remplace les 7 modales custom qui dupliquent toutes ce pattern
```

#### 2.3 Table de conversion des patterns recurrents

**Font shorthand** (389 occurrences de `T.*`, dont la majorite sont des fonts) :

```jsx
// AVANT
font: `600 14px/1 ${T.font}`

// APRES
className="font-semibold text-sm leading-none font-sans"
// ou via token semantique :
className="font-semibold text-base leading-none"
```

| Font inline | Classes Tailwind |
|---|---|
| `400 11px/1 ${T.font}` | `font-normal text-[11px] leading-none` |
| `500 12px/1.3 ${T.font}` | `font-medium text-xs leading-snug` |
| `500 13px/1 ${T.font}` | `font-medium text-sm leading-none` |
| `600 13px/1 ${T.font}` | `font-semibold text-sm leading-none` |
| `400 14px/1 ${T.font}` | `font-normal text-base leading-none` |
| `500 14px/1 ${T.font}` | `font-medium text-base leading-none` |
| `600 14px/1 ${T.font}` | `font-semibold text-base leading-none` |
| `600 18px/1.2 ${T.font}` | `font-semibold text-lg leading-tight` |
| `700 25px/1 ${T.font}` | `font-bold text-2xl leading-none` |
| `600 27px/1 ${T.font}` | `font-semibold text-3xl leading-none` |

**Couleurs** :

| `T.*` | Classe Tailwind |
|---|---|
| `T.ink` | `text-ink` |
| `T.ink2` | `text-ink2` |
| `T.ink3` | `text-ink3` |
| `T.accent` | `bg-brand` / `text-brand` / `border-brand` |
| `T.accentText` | `text-positive` |
| `T.accentSoft` | `bg-brand-soft` |
| `T.cardBg` | `bg-surface-card` |
| `T.sunken` | `bg-surface-sunken` |
| `T.border` | `border-border` |
| `T.borderInput` | `border-border-input` |
| `T.borderSubtle` | `border-border-subtle` |
| `#d64a40` (rouge erreur/danger) | `text-danger` / `border-danger` |
| `#fef2f2` (bg erreur) | `bg-danger-bg` |

**Espacements** :

| Inline | Classe |
|---|---|
| `padding: '18px 24px'` | `px-6 py-[18px]` |
| `padding: '0 16px'` | `px-4 py-0` |
| `gap: 8` | `gap-2` |
| `gap: 12` | `gap-3` |
| `gap: 18` | `gap-[18px]` |
| `borderRadius: T.rMd` | `rounded-md` |
| `borderRadius: T.rLg` | `rounded-lg` |

**Modales** (7 instances du meme pattern) :

```jsx
// AVANT (repete 7 fois)
<div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,25,30,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40 }}>
  <div onClick={(e) => e.stopPropagation()} style={{ width: 680, background: T.cardBg, borderRadius: T.rLg, boxShadow: '...', overflow: 'hidden' }}>

// APRES
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent className="max-w-[680px]">
```

---

### Phase 3 — Decomposition de FicheAffaire.jsx (PREALABLE obligatoire)

FicheAffaire.jsx fait **785 lignes** avec **238 `style={{`** et **185 `T.*`**.
Migrer ce fichier en un seul bloc est une recette pour les regressions.

#### 3.0 Extraction en sous-composants

Creer ces fichiers avant toute migration Tailwind :

| Nouveau fichier | Lignes approx | Contenu extrait |
|---|---|---|
| `src/pages/affaire/TempsGrid.jsx` | ~120 | Grille heures, plafond 39h, derogation, AddCollabModal |
| `src/pages/affaire/LivePhases.jsx` | ~80 | CRUD phases, toggle membres |
| `src/pages/affaire/FacturesClients.jsx` | ~100 | Tableau 14 champs audit Everwin + modale ajout/edit |
| `src/pages/affaire/FacturesSousTraitance.jsx` | ~60 | Tableau sous-traitance + depenses |
| `src/pages/affaire/LiveSynthese.jsx` | ~80 | Devis, recapitulatif marge, 2 colonnes |
| `src/pages/affaire/AffaireEditDialog.jsx` | ~80 | Modale edition champs affaire |
| `src/pages/affaire/AffaireHeader.jsx` | ~60 | Titre, KPIs, badges, bouton modifier |
| `src/pages/FicheAffaire.jsx` | ~120 | Orchestrateur : tabs, routing, compute(), state |

Chaque sous-composant recoit ses props/state via props drilling simple (pas de contexte necessaire pour un seul niveau).

La fonction `compute()` reste dans `FicheAffaire.jsx` car elle orchestre les donnees.

#### 3.1 Validation post-decomposition

```bash
pnpm build   # pas de regression
pnpm dev     # verification visuelle de chaque onglet
```

**IMPORTANT** : cette decomposition se fait AVANT la migration Tailwind, avec les inline styles actuels. On ne change que la structure, pas le rendu.

---

### Phase 4 — Migration des pages (par taille croissante)

#### 4.1 Parametrage.jsx (243 lignes, 53 `style={{`)
- Candidat ideal pour debuter : modale simple, tableau editable, tabs
- `<Tabs>` shadcn pour l'onglet Taux/Agences
- `<Dialog>` pour la modale agence
- Tableau editable → `<Input>` inline dans les cells

#### 4.2 CreationDialog.jsx (107 lignes, 24 `style={{`)
- Modale formulaire → `<Dialog>` + `<DialogContent>`
- Champs → `<Input>`, `<Select>`, `<Label>` shadcn

#### 4.3 ListeUtilisateurs.jsx (108 lignes, 28 `style={{`)
- Tableau + filtres + badge count
- `<Badge>` shadcn pour les roles
- Grid CSS → `grid grid-cols-[...]` avec arbitrary values

#### 4.4 FicheUtilisateurDialog.jsx (126 lignes, 33 `style={{`)
- Modale → `<Dialog>`
- Le pattern Field/FInput/FSelect custom → reutiliser les composants QSB extraits en Phase 2.2
- Footer split (desactiver a gauche / annuler+enregistrer a droite) → `flex justify-between`

#### 4.5 ListeAffaires.jsx (158 lignes, 42 `style={{`)
- Plus gros tableau, filtres actifs avec badges
- Grid CSS complexe (TCOLS) → garder en `style` ou `grid-cols-[...]`
- `<Badge>` pour les statuts

#### 4.6 Contacts.jsx (346 lignes, 91 `style={{`)
- 2 modales (societe + individu) → 2 `<Dialog>` shadcn
- Les 51 categories Everwin → `<Select>` shadcn (gere nativement les longues listes)
- Pattern footer identique a FicheUtilisateurDialog

#### 4.7 FicheAffaire.jsx decompose (Phase 3)
- Migrer chaque sous-composant individuellement
- Ordre : Header → Synthese → Phases → FacturesClients → FacturesSousTraitance → TempsGrid
- TempsGrid en dernier car le plus complexe (grille dynamique, modales imbriquees)

---

### Phase 5 — Nettoyage final

- [ ] Supprimer `src/data/theme.js` (objet `T` + `buildVars()`)
- [ ] Supprimer les imports de `T` dans tous les fichiers
- [ ] Supprimer `styles.css` et `index.css` (fusionnes dans `app.css`)
- [ ] Verifier : `grep -r "style={{" src/` → 0 resultats (sauf cas justifies comme grids dynamiques)
- [ ] Verifier : `grep -r "T\." src/` → 0 dans les JSX
- [ ] Verifier les fonts Google (Hanken Grotesk → a decider si on garde ou on passe a Inter)
- [ ] Tester chaque page visuellement
- [ ] Verifier accessibilite clavier sur toutes les modales (focus trap shadcn)
- [ ] `pnpm build` propre, 0 warning

---

## 4. Risques et mitigations

| Risque | Severite | Mitigation |
|---|---|---|
| **Regression visuelle** | Haute | Screenshots avant/apres pour chaque page. Comparer pixel par pixel. |
| **Divergence tokens T vs CSS vars** | Moyenne | Trancher maintenant : les CSS tokens gagnent. Les couleurs peuvent legerement changer (ex: `T.ink` #1c2024 → `--text-primary` #18181b). Valider visuellement. |
| **Font shorthand (`font: '600 14px/1 ...'`)** | Moyenne | 389 occurrences a decomposer en 3 classes chacune. Creer un script de regex si besoin. |
| **Grid templates complexes (TCOLS, CCOLS)** | Faible | Garder en `style={{gridTemplateColumns: ...}}` — les grids dynamiques ne se mappent pas bien en Tailwind. |
| **Modales empilees (societe → individu)** | Faible | `<Dialog>` shadcn/Base UI gere le stacking nativement (portal + z-index auto). |
| **Performance bundle** | Faible | Tailwind 4 = tree-shaking natif. shadcn = copie locale, pas de lib entiere. Bundle devrait diminuer. |
| **Perte de la font Hanken Grotesk** | Info | Le CSS actuel charge Inter, pas Hanken Grotesk. L'objet `T` reference Hanken Grotesk mais les tokens CSS utilisent Inter. A decider : garder Inter (gratuit, deja charge) ou ajouter Hanken Grotesk. |

---

## 5. Estimation d'effort

| Phase | Effort estime | Fichiers touches |
|---|---|---|
| Phase 0 — Setup | 30 min | vite.config.js, package.json, app.css, utils.js |
| Phase 1 — Composants partages | 2h | AppLayout, Avatar, Sidebar, Topbar, Icon |
| Phase 2 — Composants formulaire | 2h | Creation composants ui/ (button, field, modal wrappers) |
| Phase 3 — Decomposition FicheAffaire | 2h | 1 fichier → 8 fichiers (restructuration pure, 0 changement visuel) |
| Phase 4 — Migration pages | 6-8h | Tous les fichiers pages/ |
| Phase 5 — Nettoyage | 1h | Suppression theme.js, verification finale |
| **Total** | **~14-16h** | |

---

## 6. Checklist pre-migration

- [ ] Scope fonctionnel stabilise (pas de nouvelle page/audit prevus a court terme)
- [ ] Branche git dediee `feat/tailwind-migration`
- [ ] Screenshots de reference de chaque page/modale (8-10 screenshots)
- [ ] `pnpm build` passe avant de commencer
- [ ] Decision prise sur la font : Inter ou Hanken Grotesk ?
- [ ] Lecture de la doc Tailwind 4 : https://tailwindcss.com/docs/v4-beta
- [ ] Lecture de la doc shadcn/ui Base UI : https://ui.shadcn.com/docs

---

## 7. Ordre d'execution resume

```
 0. Setup Tailwind 4 + shadcn + cn()
 1. Composants partages : AppLayout → Avatar → Sidebar → Topbar
 2. Composants formulaire shadcn : Button, Input, Select, Dialog, Badge, Tabs, Sonner
 3. Extraire composants QSB reutilisables : qsb-field, qsb-modal
 4. Decomposer FicheAffaire.jsx en 7 sous-fichiers (inline styles conserves)
 5. Migrer pages : Parametrage → CreationDialog → ListeUtilisateurs → FicheUtilisateurDialog → ListeAffaires → Contacts
 6. Migrer FicheAffaire sous-composant par sous-composant
 7. Nettoyage : supprimer T, buildVars, tokens dupliques
 8. Verification finale build + visuelle
```

---

## 8. Script utilitaire : detecter les patterns a migrer

```bash
# Compter les inline styles restants
grep -rn "style={{" src/ --include="*.jsx" | wc -l

# Compter les references a T
grep -rn "T\." src/ --include="*.jsx" | grep -v "import" | grep -v "//" | wc -l

# Trouver les font shorthands
grep -rn "font:" src/ --include="*.jsx" | grep "T.font" | wc -l

# Lister les modales custom (pattern fixed inset)
grep -rn "position: 'fixed'" src/ --include="*.jsx"
```
