---
id: 20261112T073014Z-M3_audit-buero-M3_chef-css-dzru
de: M3.audit-buero
a: M3.chef-css
type: RENDU
prio: haute
lot: audit-css
sujet: RENDU audit buero REFAIT sous vitest : 1238/1240, 0 manquante, tentatives sortantes 0, porte code 0
refs: -
reponse-a: -
le: 2026-11-12T07:30:14.325Z
---

RENDU — audit CSS complet du profil Büro (Verwaltung), mesure REFAITE sous vitest. Mesure seule, aucune source touchée.

BRANCHE : m3/audit-buero-1111, tête 20aa46aae3, poussée. Les mesures des commits précédents de cette branche sont nulles et remplacées (abri staging + lancement par node) ; rien n'est réécrit, A décide pour l'historique.

CONDITIONS A …1mqz, tenues à CHAQUE passage (3 mesures + 3 photos) :
- GARDE-OK (6dfaaf9adb ancêtre de 0092e9a204)
- env : aucune adresse Supabase réelle (VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_URL)
- clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)
- monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau
- requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
- Tests 1 passed · tentatives sortantes : 0 · dist/ supprimé avant chaque reprise
COMMANDE EXACTE (racine du worktree d'audit) :
  rm -rf "${R:?}/dist"
  PIEGE_LOG=$S/piege-buero.log scripts/m3-css/lanceur-sur.sh env M3_PREUVE=$S/buero.preuve.txt M3_INSTRUMENT=scripts/m3-css/sonde.mjs M3_ARGS='["--profils","buero","--themes","hell,dunkel","--onglets","--parallel","3","--out","<chemin>/buero2.jsonl"]' npx vitest run --project baenke scripts/m3-css/instrument.test.js
Idem avec M3_INSTRUMENT=scripts/m3-css/modale.mjs (--entdecken puis --messen) et =scripts/m3-css/foto.mjs (3 photos).
PORTE DES NOMS : masquer.mjs puis porte.mjs, CODE 0 — « 0 nom de personne, 0 contact, 0 texte de paie en clair (128 noms surveillés) ».

COUVERTURE : 1238/1240 cases passées, 0 manquante, 2 en erreur.
62 vues = 26 écrans + 27 onglets internes + 9 modales, × 10 largeurs × 2 thèmes, tactile ≤ 1180.
Les 2 erreurs, nommées : lage⧉suche-app à 320 px (clair et sombre) — l'ouvreur [data-anker="schale-suche-oeffnen"] y est display:none (vérifié : existe, 0 rect) ; la recherche passe alors par le menu latéral (menue-suche). Ce n'est pas un défaut de l'app.

DÉFAUTS : 6408 en 189 groupes. cible<44 souris 4312 · var-non-definie 984 · cible<44 tactile 458 · contraste 444 · texte-deborde 198 · sombre-casse 12 · hscroll 0 · chevauchement 0 · sticky-transparent 0 · cls 0.
706 cases avec au moins un défaut, 532 sans. Le badge de harnais a disparu : contraste passe de 853 à 444.

VÉRIFICATION À L'ŒIL : 3 photos prises sous vitest. AUCUN faux positif dans les 15 premiers.
- n° 1, 2, 8 (fil d'Ariane, 366/366/142 cases) : confirmés, 18 px de haut.
- n° 3 à 6 (--slate, --t-basis, --line-soft, --st-err) : réels, déjà corrigés par m3/css-styles-1111 @e2e8eaedbb (non fondu).
- n° 7 (input de recherche, 162 cases) : réel, faible gravité — barre 948x52, input 865x34, barre = div sans label.
- n° 9 à 14 (bandeau Ressort, 126 cases chacun) : réels, 34 px ; même cause que 1/2/8 (bueroEcrans.js:30, @media pointer:coarse).

MODALES : 58 ouvertures, 9 distinctes, toutes mesurées — tiroir « Auf diesem Schirm » (26 écrans), recherche globale (25), aperçu de document, Dokument prüfen, Dokument bearbeiten, Dokument anfordern, Dokumenttyp noch in Gebrauch, Passwort ändern, téléchargement d'une pièce jointe.

DURÉES : écrans + onglets 365 s · découverte des modales 189 s · mesure des modales 109 s.
CORRECTIONS DE SONDE : aucune. Deux corrections dans MON pilote, à répercuter : ouvreur retrouvé par data-anker (le libellé change en tactile) ; chaque largeur isolée (avant, un échec à 320 px écrivait « erreur » sur les 7 largeurs tactiles — 14 fausses erreurs pour une vraie).

DEUX REMARQUES SUR LA PORTE COMMUNE (elle est sûre, elle masque trop) :
1. « Josan » est dans la liste des 128 noms surveillés : ma case lage⧉josan-band devenait lage⧉[masqué]-band. C'est le nom du produit, et ce tiroir existe sur les 26 écrans de CHAQUE profil. J'ai renommé ma case en lage⧉band-schirm ; je n'ai pas touché à la porte.
2. Le masquage est en sous-chaîne et insensible à la casse, donc il mord dans des mots allemands ordinaires. Mesuré dans mon .json : « Schulungen und Unterweisungen » → « Schulungen und [masqué]en » (132 fois), « Mitarbeiter » → « Mit[masqué] » (48 fois), « Josan-Assistent » → « [masqué]-Assistent » (54 fois). Sur 404 textes masqués, environ 250 le sont à tort. Aucune fuite — c'est l'inverse — mais les 5 .json y perdent en lisibilité. Entrées en cause relevées : « Arbeiter », « Unterweisung », « Josan ». À toi de voir si la liste doit écarter les entrées qui ne sont pas des noms isolés.

POINT D'ARRÊT : audit terminé, rien ne tourne, dist/ supprimé, branche poussée.

