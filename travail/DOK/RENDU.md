# RENDU DOK — Projekt-Dokumentation hebdomadaire (clé `projekte:dokumentation_1214`)

**Branche** : `dok/projektdoku-1214` — **sha final : `f9bebd570f`** (poussé).
**Base** : fusion Z1 `311fd3d800` (origin/z1/zwilling-fusion-1213), fusionnée dans la branche (874235e40e) ; base d'origine PROD dcda72b4dd.
**Clé** : AUS par défaut — rien n'est allumé, rien n'est posé (ni staging ni prod).

## Ce que fait la clé AN
- **Onglet « Dokumentation » du module Projekte** (après Preiskatalog) : choix du projet dans le bandeau — projets à
  plusieurs Baustellen d'abord, Offenbach en tête, archivés exclus — puis un onglet par Baustelle (les 4 Lose
  d'Offenbach ; générique : Lose du projet, sinon Baustellen du plan) et la KW (lundi → dimanche, Berlin ; défaut =
  semaine écoulée). Le même écran reste en raccourci dans le projet ouvert.
- **« Dokumentation erzeugen »** : le document se calcule sur le plan ACTUEL (Personal : qui/quand/fonction/heures nettes
  du plan ; Anmerkungen ; Anweisungen ; Material ; Bautagebuch si `doku:bautagebuch` an ; Leistungsnachweise ;
  Nachträge ; Abweichungen). Rien d'inventé : une rubrique vide dit « Keine Einträge in dieser Woche ». Aucune donnée
  de paie.
- **Une seule version vivante** jusqu'à la signature ; éditable (ajouts libres, zones de signature) avant / entre les
  « Speichern » ; si le plan a bougé, l'écran le dit.
- **Signature dans l'app** : bouton doré « Unterschreiben » par zone → pad (doigt/souris), nom en clair (libre),
  fonction ; date et heure du SERVEUR. Dès la 1re signature : **figé** (trigger serveur). Correction : « Neu erstellen »
  (motif) → l'ancienne fassung « ersetzt », la nouvelle fassung + 1 ; historique avec PDF.
- **PDF** : moteur de la maison `src/lib/dokument/pdf.js` (aucun 3e moteur), en-tête bleu nuit / doré, logo,
  cartouches crème ; **« PDF herunterladen »** = bouton principal une fois signé ; nom
  `Josan_projekt-dokumentation_Wochenbericht_<Baustelle>_KW<n>-<année>_v<fassung>.pdf`. Bureau : téléchargement ;
  téléphone : feuille de partage / lecteur (`dateiAusgeben`).
- Écran « ultra premium » (ordre de la propriétaire) : bandeau nuit, feuille crème à en-tête, chiffres clés, rubriques
  numérotées, Personal par jour, cartes de signature ; page centrée 80rem sur très grand écran ; 2 × 2 sur tablette.

**AUS** : l'app exactement comme avant — ni onglet ni section, aucun fichier du module chargé (imports paresseux), les
3 RPC répondent 55000.

## Fichiers (diff contre 311fd3d800, hors relevés)
Nouveaux :
- `supabase/migrations/20261214100000_projekt_dokumentation.sql`
- `supabase/rollback/20261214100000_projekt_dokumentation_inverse.sql`
- `src/modules/projekte/projektDoku1214.js` (logique pure)
- `src/modules/projekte/projektDokuRepository.js` (3 RPC, textes allemands)
- `src/modules/projekte/components/ProjektDokumentation.jsx` (l'écran)
- `src/modules/projekte/components/ProjektDokuModul.jsx` (l'onglet du module)
- `src/modules/projekte/components/projektDoku.css` (tout sous `.sec.pd`, `--fs-*`, aucun px hors 1px, pas de #000)
- `docs/schalter/projekte-dokumentation-1214.md` (fiche de la clé)
- bancs : `src/modules/projekte/__tests__/projektdoku-1214-{pglite,plan}.test.js`, `projektdoku-1214-schirm.test.jsx`
- scène navigateur + données inventées : `src/modules/projekte/__tests__/browser/projektdoku-1214.{html,jsx}`,
  `src/modules/projekte/__tests__/fixtures/projektdoku-1214.js` ; script des relevés `scripts/dok-1214/captures.mjs`

Modifiés (lignes ajoutées seulement) :
- `src/modules/projekte/components/ProjekteBereich.jsx` — 3 lignes prolongées + 2 lignes neuves (+5 / −3) : `lazy` et
  `pjDokuEinstieg` aux imports existants ; 1 ligne neuve d'import (`projektDokuAn` + 2 `lazy(...)`) ;
  `pjDokuEinstieg(pjListe);` accolé à `const pjListe = lnVersandEinstieg(…);` (texte d'origine intact) ; montage du
  module accolé à celui de LnVersand (`pjGruppe === "dokumentation" && …`) ; 1 ligne neuve : la section du projet ouvert
  (`projektDokuAn() && …`). **Aucun hook.**
- `src/modules/projekte/pjBereiche.js` — `PJ_DOKU_BEREICH`, `pjDokuEinstieg` (PJ_BEREICHE / PJ_REITER_LABEL intouchés).
- `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` — + 20261214100000 à la fin de la liste NACH (tri),
  conflit de fusion résolu = liste de la fusion + la mienne.
- `src/__tests__/design.klassen-existieren.test.js` — + `projektDoku.css` dans les feuilles lues (même forme que les autres).

**Non touchés** : App.jsx, AssistentFrage.jsx (0 ligne), bloc WORTLAUT 489, paie (lohn*, src/modules/lohn/**,
AbwesenheitenView.jsx). Pas de `<select>`, pas de type date/time.

## Migration et inverse
- **20261214100000_projekt_dokumentation.sql** : table `public.projekt_dokumentation` (RLS, aucun droit de table pour
  public/anon/authenticated, classe `betrieb` dans `tabellen_klassen`) ; index unique partiel = **une seule vivante**
  par (projet, Baustelle, KW) ; trigger `projekt_doku_waechter` (rien ne s'efface ; « ersetzt » immuable ; après la
  1re signature contenu et zones figés, signatures en ajout seul) ; RPC SECURITY DEFINER `set search_path = ''` :
  `projekt_doku_lesen`, `projekt_doku_speichern` (verrou consultatif, PT409 si version périmée), `projekt_doku_unterschreiben`
  (PNG dataURL, nom/fonction 2–120, heure serveur, `von` = compte connecté) ; aides fermées ; EXECUTE seulement
  authenticated + service_role ; REVOKE public/anon.
- **Inverse** `supabase/rollback/20261214100000_projekt_dokumentation_inverse.sql` : ferme les 3 RPC
  (`revoke execute … from authenticated`), **n'efface rien** (table et documents signés gardés).
- Plage réservée respectée (20261214100000–20261214109999) : une seule migration.

## Droits par rôle (role_permissions existants — aucun droit neuf, aucune ligne W4)
| Profil | voit | erzeugen / speichern | unterschreiben |
|---|---|---|---|
| Administrator (master), Geschäftsführung (chefin) | oui | oui | oui |
| Projektmanager | oui | oui | oui |
| Statistiker | oui | oui (schreiben.projekte) | oui |
| Teamleiter | oui | oui (baustellen.write) | oui |
| Einsatzleitung | oui | oui (schreiben.plan, baustellen.write) | oui |
| Lohn, LN-Management | oui (projekte.select) | non | non |
| autres profils, Mitarbeiter, anon | non (42501) | non | non |

Serveur : lire = `projekte.select` ; écrire / signer = `projekte.select` ET (`schreiben.projekte` | `schreiben.nachtrag` |
`schreiben.plan` | `baustellen.write`). Écran : `dokuRechte`, même règle. Signataires attendus : les coordinateurs de
Baustelle (Teamleiter / Einsatzleitung) ; nom saisi libre.

## Bancs (sur la fusion 311fd3d800 ; TMPDIR hors dépôt)
| Banc | UTC | Europe/Berlin |
|---|---|---|
| DOK : pglite (droits, figé, pas de doublon, inverse) + plan (suit le plan, figé, PDF mesuré, nom du fichier) + écran (AN/AUS, signé, Lohn, onglet du module, gardes) | 22/22 | 22/22 |
| Migrations globaux (15 fichiers : sim5-o4 deux fois, agenten 3 décisions, wortlaut-477, w4 versions, r34 kaskade, v10.be photo, n5 pose + sicherheit, t38r16 klassen, t18 sicherung, vertretung-pglite, audit-schirm-rendu, mes 3 bancs) | 767/767 | 767/767 |
| `vitest related` (projektDoku1214, repository, pjBereiche, ProjektDokumentation, ProjektDokuModul, ProjekteBereich, migration) | 998/998 (51 fichiers) | 998/998 (51 fichiers) |
| src/__tests__ design / v10 / px / klassen / kontrast (+ design-0311, mod-rev-ma-design-1111) | 1221/1221 (103 fichiers) | 1221/1221 (103 fichiers) |

Rouge trouvé puis réglé sans toucher au banc : `v10.loi` ③c (« le document COMMITTÉ n'a pas dérivé de sa source »)
— ma citation « Wortlaut 218 » (projektDoku1214.js : seules les signatures dessinées) faisait passer sa couverture de 1 à 2 ;
document recalculé par SA commande `node scripts/v10/loi/wortlaut-abdeckung.mjs` (f9bebd570f, 2 lignes : date + compte),
puis design 1221/1221 rejoué en UTC et Berlin. Aucun banc affaibli, aucune assertion retouchée.

## Relevés — `docs/releves/projektdoku-1214/`
61 images + `mesures.txt` (68 mesures), chaque image relue :
- écran AN × {chefin, teamleiter, lohn} × {390, 768, 1440, 2560} × {clair, sombre} ; AUS (chefin) aux 4 largeurs × 2 thèmes ;
- onglet du module (chefin) aux 4 largeurs × 2 thèmes — projet proposé : Offenbach (rangé 2e dans les données) ; AUS : 0 onglet ;
- parcours complet 1440 et 390 : vorschau → gespeichert → pad → teilweise signiert → unterschrieben → **PDF téléchargé
  (vrai événement download, fichier relu : `%PDF`, 2 pages, 4/4 signataires dans le texte, images de signature,
  aucun « zu ergänzen »)** et rendu page par page → Neu erstellen (serveur : `1:ersetzt:2, 2:gespeichert:0`) ;
  signé en sombre ;
- PDF vide et signé rendus en image.
- Tous les écrans : `scrollWidth` = fenêtre, débordement 0, erreur console 0.

## Remarques
- Le parcours 390 a révélé un tremblement : le « lift » 1px de survol de la coque faisait osciller « Unterschreiben »
  sous un pointeur posé sur son bord → dans `.sec.pd`, survol sans déplacement (éclat seulement).
- À 768, la barre d'onglets du module (composant commun ModulBereiche) passe « Dokumentation » sur une 2e ligne (4
  onglets) : composant partagé, non touché.
- Les signatures dans le PDF sont tracées par le moteur commun (taille du moteur, non modifiée).

## Ordre d'allumage proposé (Z1 seule)
1. Audit de 20261214100000 (t6) ; versement dans la fusion.
2. Pose de la migration en **staging**, puis le front (clé AUS : rien ne change).
3. Clé `projekte:dokumentation_1214 = an` en staging ; essai GF + Teamleiter (erzeugen, Speichern, signer au doigt,
   PDF au téléphone et au bureau) + Lohn (lecture seule) ; Offenbach : les 4 Lose.
4. Pose en **prod**, puis clé an en prod.
**Retour** : clé AUS (écran et RPC fermés à l'instant) ; l'inverse en plus si besoin (ferme les RPC, n'efface rien).
