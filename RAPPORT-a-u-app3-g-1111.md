# RAPPORT a/u-app3-g-1111 — 2e fenêtre App.jsx, wagon g

Base : le wagon f (a/u-app3-f-1111), lui-même sur la prod 33 (8ccb1e3112) avec m1/ba-02-ersatz-1111.
a/l-refus-8-1111 (lib 477-7.3) N'EST PAS fusionnée : elle entre en conflit avec la 33 elle-même
(src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js, ④), et c'est à son porteur de fondre la 33.
Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), `src/__tests__/u-app3-g-1111/` et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc |
|---|---|---|---|
| 1 | 477-7.3 (part App) : la réponse d'un relais allait à tout le profil demandeur | `kontoId` dans les quatre `kontext` d'AssistentFrage : l.5971 et l.6165 (Dispo, `props.account.id`), l.11215 (PlanEdit, `account.id`), l.19985 (MA, prop `kontoId`). Dans `ein.relais`, l.11349. PlanEdit reçoit `account=null` de `{...props}` (l.6948). C'est le même id que la cloche (`glockeWer`, l.4472). | u-app3-g-1111/w477-7-3-kontoid-relais (rouge → vert) |

## Ce qui manque pour que la réponse arrive au compte (pas à moi)
- src/lib/assistent/staffelstab.js : `antwortKonto` / `konto:<id>`. C'est a/l-refus-8-1111, qui doit fondre la 33 à cause du conflit.
- src/modules/assistent/components/AssistentFrage.jsx:534 : `relaisVorschlagen(null, {…, konto: kontext && kontext.kontoId })`.
- src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:283 : `relaisVorschlagen(null, {…, konto: ein.relais.kontoId })`.
Sans ces trois morceaux, la clé kontoId ajoutée ici n'est lue par personne. L'écran reste exactement celui d'avant.

Interrupteurs : aucun. Pourquoi : rien n'est réduit ni retiré. Une clé de plus n'est lue par personne tant que la lib ne l'utilise pas, et sans compte, la lib garde l'adresse au profil.

## POINT D'ARRÊT
Sans navigateur ni suite entière (STOP du 12/11 06:07Z). Bancs ciblés (35 fichiers, 459 tests) lancés sans les variables VITE_SUPABASE_*.
eslint App.jsx : 0 erreur ; un avertissement l.4492, déjà présent avant le changement.
