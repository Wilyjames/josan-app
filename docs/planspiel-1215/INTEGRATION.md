# Planspiel 1215 — intégration dans l'app (contrat commun des agents)

**À lire d'abord : `docs/planspiel-1215/SOURCES.md`** (décisions de la Chefin, concept, maquette, fond V23, canal de communication). Le concept complet est dans `docs/planspiel-1215/konzept/`.

Base : prod **6346443653**. Clé : **`concept:planspiel_1215`**, AUS par défaut. Clé AUS = app identique à l'octet.
Maquette validée par la Chefin : branche `reprise/planspiel-maquette-1215` (V23), lisible avec `git show origin/reprise/planspiel-maquette-1215:<chemin>`.
La pose (staging → prod → clé, contrôle de paie avant et après) est faite par REPRISE seule. Aucun agent n'écrit en staging ni en prod.

## Règles de la Chefin
- Tous les profils VOIENT. Seuls Administrator et Geschäftsführung RÈGLENT, et il faut AUSSI le droit du geste existant (le droit serveur gagne toujours : selbststaendigkeit = chefin seule).
- Chaque profil voit les Abläufe qu'il porte et quand c'est son tour (« Du bist dran »).
- Source de vérité de la répartition : `src/modules/tagesbericht/profilVerteilungV2.json` (clés netz:profil_verteilung_1207 et netz:profil_empfang_1206 « an » en prod). Jamais l'ancien rattachement fonction → profil.
- Paie : grise, jamais jouée, jamais réglable. Machbarkeit : jamais jouée. Lexoffice jamais automatique. Netz : motif → Simulieren → Übernehmen.
- Mitarbeiter : hors étape 1.

## Découpage (un dossier par lot, aucun fichier partagé entre lots)
Tout le code nouveau vit sous `src/modules/planspiel1215/`.

| Lot | Dossier | Contenu | Qui |
|---|---|---|---|
| H1 Hôte | `host/` | montage dans MeinZwilling.jsx (complète une ligne existante), port du dessin validé, chargement des données par les lectures EXISTANTES, droits, banc AUS à l'octet | session maquette |
| H2 Gestes | `gesten/` | réglage = appel du geste existant (même fonction serveur, mêmes droits, même Verlauf) : Soll, Selbstständigkeit, Fristen, Vertretung, Netz-Steuerung ; « Probe » sans écriture puis « Ja » | REPRISE agent |
| H3 Meine Schritte | hors planspiel1215 | « Meine Schritte » et Leitstand Netz comptent par profilVerteilungV2, clé `hotfix:meine_schritte_v2_1215` | REPRISE agent |
| H4 Gardes | `__tests__/planspiel-1215-garde/` | bancs transverses : paie grise, clés interdites jamais exposées, aucune nouvelle fonction serveur, aucun appel direct en base, AUS à l'octet | REPRISE agent |
| O1 Abläufe | `lesen/ablaeufe.js` | Abläufe et pas par profil, « Du bist dran » | autre compte |
| O2 Signaux | `lesen/signale.js` | signaux (REGEL_ANKER → catalogue → profils), événements (destinataires, ce qu'ils démarrent) | autre compte |
| O3 Regelkreis | `lesen/regelkreis.js` | Regelkreis, autonomie, Fristen, escalade, Drähte | autre compte |
| O4 Was wäre wenn | `lesen/wasWaere.js` | effet d'un réglage recalculé par les fonctions de l'app (jamais paie, jamais Machbarkeit) | autre compte |
| O5 Einstellen | `host/einstellen/` | onglet « Einstellen » de la fiche : Probe puis Ja, branché sur `gesten/` (H2) ; profils sans droit en lecture seule (boutons gris, raison dite) | session cloud |
| O6 Vues | `host/vues/` | Leitstand = Planspiel vue « exceptions », Regler = Planspiel mode réglage (ReglerSeite.jsx complété en ligne) | session cloud |
| O7 Fiches | `lesen/fiche.js` | fiche à 4 onglets de chaque bâtiment, maison, élément et ligne du catalogue (« Was ist das? », « Was passiert hier? ») ; noms techniques → mots allemands simples, noms exacts dans « Für die Technik » | session cloud |
| O8 Was läuft? | `lesen/laeuft.js` | « Was läuft? », les 5 crans et « Zusehen », « Mein Platz », « Alles finden » | session cloud |

## Interface des lecteurs (`lesen/*.js`)
- Modules PURS : aucun import React, aucun fetch, aucun supabase. Entrée = objets déjà chargés par l'hôte ; sortie = JSON simple.
- Signature : `export function lesen<Nom>(quellen, { profil, heute })` → `{ stand, eintraege: [...], nichtGemessen: [...] }`.
- `quellen` : chaque lecteur documente en tête de fichier QUELLES lectures existantes (hook, RPC, kv, json) il attend, avec leur nom exact dans le code. L'hôte H1 les fournit.
- Pas de valeur connue → « nicht gemessen », jamais 0.
- Textes allemands simples, « du », « Std. » jamais « h ».
- Chaque lecteur a son banc à côté (`lesen/__tests__/<nom>.test.js`) avec des données inventées, et un contre-calcul sur la maquette V23 quand elle a la même donnée.

## Règles dures (tous)
- Paie intouchable : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx.
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. Ne pas toucher au bloc WORTLAUT 489.
- Nombres de lignes épinglés : App.jsx 22520, LeitstandPremium 236, NetzCockpit 717, KommTeam 1270, BandPremium 91, ModulBand 195, ZwillingBefund 131, AppZwilling.jsx 202.
- Pas de <select>, pas de type date/time, pas de px sauf 1px, pas de #000. Crème et or.
- Aucun nom réel, aucun secret, ne jamais afficher de variable d'environnement.
- Jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR. Pas de ligne Co-Authored-By qui nomme un modèle.
- Bancs en TZ=UTC ET TZ=Europe/Berlin, plus build ; jamais la suite entière, seulement le delta.
- Fichiers générés seulement par script : `node scripts/zwilling-fichen-index.mjs`, `node scripts/messung-schalter-manifest.mjs`, `node scripts/echtzeit-karte.mjs --check`.
- Clés interdites (jamais lues ni exposées) : notifications:kv, verlauf:kv, tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen, netz:testmodus_1201, netz:qe_saisie_1202, planung:arbzg_streng, planung:woche_archivieren, plan:treffpunkt_nur_uk_kraft, josan.arbzg_tor, ui:responsive_gesamt, gf:profil_v2, auth:ma_sitzung_id, zeit:zf_mineurs, rechte:gesundheit_lesen_katalog_1122, kvs:lohnsaetze.

## Livraison
Chaque lot : branche `reprise/planspiel-<lot>-1215` partie de 6346443653 (O1 = `reprise/planspiel-o1-ablaeufe-1215`, etc.), poussée, puis un rapport « PRÊT À FUSIONNER » : SHA, fichiers, quellen attendues, bancs UTC/Berlin. La session maquette (H1) fusionne les lots dans `reprise/planspiel-prod-1215`, puis REPRISE pose.
