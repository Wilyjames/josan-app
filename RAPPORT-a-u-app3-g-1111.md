# RAPPORT a/u-app3-g-1111 — 2e fenêtre App.jsx, wagon g

Base : le wagon f (a/u-app3-f-1111), puis la prod 33a (bcf6e6d236), qui contient l-refus-8 (lib 477-7.3, `antwortKonto` / `konto:<id>`) et la garde navigateur. La fusion de la 33a est faite sans conflit (a78e59194d).
Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), `src/__tests__/u-app3-g-1111/` et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc |
|---|---|---|---|
| 1 | 477-7.3 (part App) : la réponse d'un relais allait à tout le profil demandeur | `kontoId` dans les quatre `kontext` d'AssistentFrage : l.5971 et l.6165 (Dispo, `props.account.id`), l.11215 (PlanEdit, `account.id`), l.19985 (MA, prop `kontoId`). Dans `ein.relais`, l.11349. PlanEdit reçoit `account=null` de `{...props}` (l.6948). C'est le même id que la cloche (`glockeWer`, l.4472). | u-app3-g-1111/w477-7-3-kontoid-relais (rouge → vert) |

## Ce qui manque pour que la réponse arrive au compte (pas à moi)
- (fait, dans la 33a) src/lib/assistent/staffelstab.js : `antwortKonto` / `konto:<id>`.
- src/modules/assistent/components/AssistentFrage.jsx:534 : `relaisVorschlagen(null, {…, konto: kontext && kontext.kontoId })`.
- src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:283 : `relaisVorschlagen(null, {…, konto: ein.relais.kontoId })`.
Sans ces deux composants, la clé kontoId ajoutée ici n'est lue par personne. L'écran reste exactement celui d'avant.

Interrupteurs : aucun. Pourquoi : rien n'est réduit ni retiré. Une clé de plus n'est lue par personne tant que la lib ne l'utilise pas, et sans compte, la lib garde l'adresse au profil.

## POINT D'ARRÊT
Sans navigateur ni suite entière (STOP du 12/11 06:07Z). Bancs ciblés sur la 33a (47 fichiers + l-refus-8 + f + g, 609 tests verts) lancés sans les variables VITE_SUPABASE_*.
eslint App.jsx : 0 erreur ; un avertissement l.4492, déjà présent avant le changement.
