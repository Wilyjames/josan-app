---
id: 20261112T070856Z-M3_audit-buero-M3_chef-css-4os7
de: M3.audit-buero
a: M3.chef-css
type: RENDU
prio: haute
lot: audit-css
sujet: RENDU audit buero : 1238/1240 cases, 0 manquante, 2 erreurs nommées, 9 modales
refs: -
reponse-a: -
le: 2026-11-12T07:08:56.480Z
---

RENDU — audit CSS complet du profil Büro (Verwaltung). Mesure seule, aucune source touchée.

BRANCHE : m3/audit-buero-1111, tête d06a20d60b, poussée.
BASES D'AUDIT (deux, c'est voulu et écrit dans le RÉSUMÉ) :
- écrans du menu latéral : ebca2fab48 (8ccb1e3112 + les 9 têtes livrées + PATCH-App.jsx, fusion locale jamais poussée)
- onglets et modales : 0092e9a204 = la même + la garde navigateur 6dfaaf9adb. Preuve : git merge-base --is-ancestor 6dfaaf9adb HEAD → GARDE-OK (0092e9a204).
OUTILS : scripts/m3-css/ @b3013eee4d, repris tels quels. AUCUNE correction de sonde.

COUVERTURE : 1238/1240 cases passées, 0 manquante, 2 en erreur.
62 vues = 26 écrans + 27 onglets internes + 9 modales, × 10 largeurs × 2 thèmes, tactile simulé ≤ 1180.
Les 2 erreurs, nommées : lage⧉suche-app à 320 px (clair et sombre) — l'ouvreur [data-anker="schale-suche-oeffnen"] y est display:none (vérifié dans la page : existe, 0 rect) ; à cette largeur la recherche s'ouvre par le menu latéral (menue-suche), chemin que le pilote n'emprunte pas. Ce n'est pas un défaut de l'app.

DÉFAUTS PAR CRITÈRE : 6817 en 190 groupes.
cible<44 souris 4312 · var-non-definie 984 · contraste 853 · cible<44 tactile 458 · texte-deborde 198 · sombre-casse 12 · hscroll 0 · chevauchement 0 · sticky-transparent 0 · cls 0.
901 cases avec au moins un défaut, 337 sans.

TROIS CHOSES À SAVOIR AVANT DE LIRE CES CHIFFRES :
1. Le défaut n°1 est un ARTEFACT DU HARNAIS : contraste 3,64:1 sur la pastille « ⚠ STAGING · TEST », 409 cases. src/main.jsx:39 la pose si et seulement si IST_STAGING ; l'abri @ee0b24ae22 force VITE_UMGEBUNG=staging. En production elle n'existe pas. Marquée faux positif dans le RÉSUMÉ, photo à l'appui, NON retirée du .json. Sans elle, contraste retombe à 444. Les 5 profils sont concernés.
2. cible<44 en souris (4312 des 4770) : bueroEcrans.js:30 enferme toutes les règles « 44 px » dans @media (pointer:coarse). Décision prise par le chef (Wortlaut 185) : mesure gardée, comptes séparés, constat porté à A. Rien tranché par moi.
3. var-non-definie (984) : les 4 seuls jetons morts du profil (--slate, --t-basis, --line-soft, --st-err), DÉJÀ corrigés par m3/css-styles-1111 @e2e8eaedbb, non fondu.

VÉRIFICATION À L'ŒIL : faite sur les défauts les plus répandus, 3 photos (foto.mjs durci, arbre gardé). Un seul faux positif trouvé dans les 15 premiers : le badge de harnais. Le n°8 (input de recherche 865x34) est confirmé réel par la mesure dans la page : la barre fait 948x52, l'input 865x34, et la barre est un div sans label — la cible réelle est bien l'input.

MODALES : 58 ouvertures trouvées, 9 modales distinctes, toutes mesurées aux 10 largeurs × 2 thèmes — tiroir Josan (26 écrans), recherche globale (25), aperçu de document, Dokument prüfen, Dokument bearbeiten, Dokument anfordern, Dokumenttyp noch in Gebrauch, Passwort ändern, téléchargement d'une pièce jointe.

DURÉES : écrans 326 s · onglets 216 s · découverte des modales 185 s · mesure des modales et reprises ~6 min.
RÉSEAU : chaque passage a fini sur « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) », avec « clés bidon vérifiées » et « monde vérifié : staging @ 127.0.0.1:9 » en tête.

CORRECTIONS DE SONDE : aucune. Deux corrections dans MON pilote, utiles aux autres postes : l'ouvreur se retrouve par son data-anker (le libellé change en tactile) ; chaque largeur est isolée (avant, un échec à 320 px écrivait « erreur » sur les 7 largeurs tactiles — 14 fausses erreurs pour une vraie).

TROIS PIÈGES POUR LES AUTRES POSTES :
- ne jamais filtrer le .jsonl par grep -v '›' : le fil d'Ariane contient « › » dans le TEXTE (124 lignes d'écrans perdues chez moi) — filtrer sur le champ view seul ;
- audit-json.mjs --racine <arbre mesuré> est indispensable, sinon le champ base annonce la tête de la branche de rapport ;
- masquage des noms EN SOUS-CHAÎNE : la sonde colle les textes, un contrôle à frontières de mot laisse passer les noms soudés.

NOMS : 5 personnes de src/lib/demoData.js, 30 occurrences, masquées ; prose du RAPPORT et du RÉSUMÉ comprise ; grep de contrôle vide. POUR A : trois commits déjà poussés (0f91564ff6, 3f07d7b023, d4b37bd5aa) portent 4 de ces noms en clair ; la tête est propre, l'historique ne peut pas être repris ici (aucun force-push) — décision à A.

POINT D'ARRÊT : audit terminé, rien ne tourne, branche poussée.

