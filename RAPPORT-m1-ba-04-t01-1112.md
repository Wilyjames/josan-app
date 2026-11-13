# RAPPORT M1.ba-04 · T01 « Arbeitsunfall melden (MA) + case Krankmeldung » (12.11.2026, URGENT)

Branche `m1/ba-04-t01-1112`, depuis la prod @bcf6e6d236 (33a, garde 6dfaaf9adb présente). Bancs vitest et PGlite, aucun navigateur.
Interrupteur `read_from["ma:arbeitsunfall"] = "an"`, ABSENT = AUS : l'app d'aujourd'hui à l'identique (aucune ligne, aucune case, aucun registre ; toute RPC rend 42501).

## Livré
| Demande (concept T01) | Où |
|---|---|
| Catégorie « Arbeitsunfall / Verletzung » dans Problem melden | MaC2ProblemWahl.jsx (`mitUnfall`), MaC2EinreichenBlatt.jsx (vue `unfall`) → arbeitsunfall/components/ArbeitsunfallMelden.jsx |
| Champs : date et heure, Baustelle (passées comprises : texte libre, aucune liste fermée), hergang, partie du corps, témoin (facultatif), Erste Hilfe oui/non, Arbeitsunfähig oui/non, photo facultative | ArbeitsunfallMelden.jsx ; règles arbeitsunfall/logic.js#unfallFehler = mots du serveur |
| Case « Arbeitsunfall » dans la Krankmeldung, liée à la déclaration | MaC2Antrag.jsx + C2Krank `zusatz` → KrankUnfallFeld.jsx ; le lien (`krank_antrag_id` = entwurfId) vit dans le Verbandbuch, RIEN n'est écrit sur la Krankmeldung |
| Verbandbuch lisible par Verwaltung et Lohn, export PDF | arbeitsunfall/components/Verbandbuch.jsx, monté dans Verwaltung › medizinisch (VerwaltungBereich.jsx:3104) et Lohn › Büro (LohnBereich.jsx) ; PDF paysage arbeitsunfall/verbandbuchPdf.js (lib/export) |
| Rien de médical aux autres profils | table `arbeitsunfaelle` : RLS sans policy, tout révoqué, 4 RPC SECURITY DEFINER ; droit neuf `lesen.verbandbuch` (administrator, geschaeftsfuehrung, verwaltung, lohn) |
| Cloche immédiate Verwaltung + Dispo ; Verlauf | `dispo:verwaltung` et `dispo:einsatzleiter` ; `arbeitsunfall_gemeldet` au Verlauf — nom, Baustelle, heure SEULEMENT (ni corps, ni hergang, ni AU) |

## Migration 20261112418460 — À RELIRE PAR A.mig, à poser par A (staging avant prod)
- `public.arbeitsunfaelle` (+ classe `betrieb` dans tabellen_klassen, DANS la même migration) ; jamais de DELETE : `archiviert_am`.
- `rechte_katalog` + `role_permissions` : `lesen.verbandbuch`, semis au premier passage. AUCUN droit retiré (banc ⑦).
- RPC : `arbeitsunfall_melden` (MA actif, SA fiche, idempotent par id, futur refusé), `arbeitsunfall_krank_verknuepfen` (SA ligne), `arbeitsunfaelle_eigene` (les siennes), `verbandbuch_lesen` (lesen.verbandbuch).
- Manifeste : `ausstehend["20261112418460"]` (40 objets).

## Bancs (concept T01)
- `src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-pglite.test.js` (serveur, 7) : déclaration complète enregistrée ; Baustelle passée acceptée, futur et champ manquant refusés ; un autre MA ne la lit pas (liste, registre, table, lien, id d'autrui) ; Verwaltung et Lohn lisent, Teamleiter / Einsatzleitung / MA : 42501 ; idempotence ; classe, droits, aucune policy. ROUGE sans la migration, VERT avec.
- `src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-client.test.jsx` (client, 6) : AUS = écran inchangé ; EIN : la feuille envoie tout ; refus à l'écran ; hors ligne la saisie reste ; cloche et Verlauf sans rien de médical ; Krankmeldung puis lien ; Verbandbuch PDF avec ses lignes. ROUGE sans le correctif (module absent), VERT avec.
- Non-régression, liste explicite de 320 fichiers (aucun banc qui lance Chromium : `git grep playwright|chromium|puppeteer` retirés, contrôlé par `vitest list`) : 3352 tests verts. Verrous 1:1 tenus : VerwaltungBereich.jsx 3113 lignes, LohnBereich.jsx 2807 lignes.

## Réserves
- Hors ligne : la déclaration NE PART PAS (RPC) ; l'écran le dit et garde la saisie (« bei einer schweren Verletzung sofort anrufen »). Pas de file d'attente : à trancher si voulu.
- La photo est un `file:<id>` du magasin (id aléatoire `unfall-<uuid>`) : sa lecture suit les règles des fichiers, pas lesen.verbandbuch.
- Entrée de menu dédiée « Verbandbuch » : non posée (App.jsx = remplacement seulement) ; le registre est dans les vues existantes.
