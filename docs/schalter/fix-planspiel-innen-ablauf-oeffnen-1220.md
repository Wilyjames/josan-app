# fix:planspiel_innen_ablauf_oeffnen_1220

**Clé** : `read_from["fix:planspiel_innen_ablauf_oeffnen_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Profil mit Planspiel, das das Innere „Mitarbeiter“ öffnet. Wirkt nur mit `planspiel:innen_mitarbeiter_1218` und `planspiel:ablauf_innen_1218` (sans elle, l'hôte ne passe pas `ablaufZiel` : aucun bouton). Lue dans `quellen.karte` (la carte que l'hôte passe à chaque lecteur), comme `fix:planspiel_gesten_null_1219`.
**Rückweg** : clé absente, illisible ou différente de "an" → `lesen/innen/mitarbeiter.js` rend le modèle d'avant : modèle et HTML de la vue Mitarbeiter identiques à l'octet à la prod d427e8be69 (banc ①, empreintes `src/modules/planspiel1215/lesen/innen/__tests__/fixtures/ablauf-oeffnen-1220-aus.json`, calculées sur d427e8be69). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_ablauf_oeffnen_1220' where key = 'read_from';`

**Pourquoi** : ordre n°107 (COORD2 → COORD3). Relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` : les intérieurs Mitarbeiter et Zwilling n'ont aucun « Ablauf öffnen ».

**Ce que fait la clé AN** :
- **Mitarbeiter** : le modèle portait déjà les Abläufe du Mitarbeiter (ses dossiers : `kette.kontext.ma` = son id, dans la KW), mais sans l'id de catalogue. AN : chaque ligne reçoit `ablaufId` (= `folge.modell.id`, l'id du modèle) et `laufend` (1 si un pas est ouvert ou attend, 0 sinon). La vue (Liste : `InnenAnsicht#AblaufListe` ; Bild : `universModell`, la maison d'un Ablauf qui tourne) offre alors « Ablauf öffnen », qui ouvre l'intérieur de CET Ablauf (`lesen/innen/ablauf.js#ablaufZiel` : « ablauf:<id 1217> » ; un id sans intérieur → pas de bouton).
- **Jamais pour la paie ni une absence** : un Ablauf de paie (`lohn` dans l'id) ou d'absence (`istAbwesenheitsAblauf`) ne reçoit NI `ablaufId` NI bouton ; la ligne reste « Abwesenheit » (l'id du modèle d'une absence peut dire le motif). Banc PIÈGE.
- **Zwilling : BESOIN** — son modèle n'a aucun Ablauf (`ablaeufe: []`), et aucune des 1412 maisons du relevé (`lesen/fiche.gen.json`) ne se rattache à un Ablauf du catalogue (banc ④ : `ablaufInnenId` = null pour toutes, aussi sans préfixe `abl.` / `kette.`). Rien n'est inventé : rien ne change pour le Zwilling. Il faudrait une table « maison → Ablauf du catalogue ».

**Ce que la clé ne fait PAS** : aucune lecture de plus, aucune écriture, aucune paie, aucun nom, aucun motif.

**Fichiers** : `src/lib/fixPlanspielInnenAblaufOeffnen1220.js` (`ABLAUF_OEFFNEN_1220_SCHALTER`, `ablaufOeffnenAn`) ; `src/modules/planspiel1215/lesen/innen/mitarbeiter.js` (import, 1 ligne, la ligne d'un Ablauf).
**Bancs** : `src/modules/planspiel1215/lesen/innen/__tests__/ablauf-oeffnen-1220.test.jsx` — ① AUS = octet ; ② AN : le bouton ouvre par le vrai pont l'intérieur de l'Ablauf, maison dans le dessin ; ③ PIÈGE paie/absence ; ④ Zwilling BESOIN.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture.
**Paie/Projekte : non concernées** (la paie est explicitement exclue).
