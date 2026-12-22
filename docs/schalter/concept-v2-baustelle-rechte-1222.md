# `concept:v2_baustelle_rechte_1222` — Rechte je Baustelle: von Hand setzen, niemand wird ausgesperrt (Konzept §16.5, §10.2)

Empfehlung: an (C2-KONZEPT-RECHTE P1, 22.12.2026), **nach** der Migration und **zusammen mit** `concept:v2_sicht_baustelle_1220` und
`concept:v2_sicht_kanal_1220` (beide in Prod schon an).

**Profil** : „Alle Rechte › Baustellen“: nur wer „Rechte ändern“ hat (Administrator). Eingeschränkt wird nur ein Konto, das dort
ausdrücklich eingeschränkt wurde. Alle anderen: wie heute.

**Clé** : `read_from["concept:v2_baustelle_rechte_1222"] = "an"` — livrée **AUS**. Lue par le client et par le serveur.

## Ce qui existait, ce qui manquait
Existait (prod, 20.12) : la table `v2_baustelle_sicht_1220`, sa lecture et le filtre des écrans V2. Manquait : aucun écran pour poser
une restriction ; une panne réseau cachait **tous** les chantiers à **tout le monde** ; la ville du Planspiel ne filtrait rien.

## Ce que fait la clé AN
- **Départ = aujourd'hui.** Aucune ligne n'est écrite par la migration. Une restriction n'existe que si un humain la pose.
- **Onglet « Baustellen »** de « Alle Rechte » : choisir une personne, cocher les chantiers visibles, enregistrer ;
  « Wieder alle Baustellen zeigen » lève tout d'un geste.
- **Personne n'est enfermé dehors** : la Leitung (`rechte.write` ou `sonder.vollzugriff`) n'est jamais restreinte, même si une ligne
  traîne ; on ne restreint pas son propre compte ; une liste vide est refusée. Lecture en cours, panne ou refus : le dernier droit lu
  pour ce compte sur cet appareil ; jamais lu : tout est visible. Un compte restreint reste donc restreint pendant une panne.
- **Planspiel** : un chantier caché s'appelle « nicht verfügbar » (ni adresse, ni client, ni numéro) ; ses postes restent comptés, une
  personne engagée là-bas ne passe jamais pour libre.
- Verlauf : une trace par geste (compte, nombre de chantiers), jamais le nom d'un chantier.

## Limites dites à l'écran et ici
- Le Wochenplan et le Tagesplan classiques ne sont pas filtrés, ni la tuile « Heute im Einsatz » de la Lage (l'écran le dit). C'est un filtre d'affichage : le plan reste lisible par l'API pour un
  compte qui a le droit « plan ». Un vrai verrou au serveur demanderait de découper `plan:week:*`.
- Premier démarrage d'un compte restreint sur un appareil neuf, réseau en panne : tout est visible jusqu'à la première lecture réussie.
- Un nouveau chantier reste caché pour un compte restreint jusqu'à ce qu'on le coche. Effet chez la personne : au plus 10 minutes.
- Planspiel : les bâtiments qui lisent leur propre source (factures, constats, délais, rue de la semaine) passent par un dernier filet
  (`host/plan1222/rechte/ortMaske1222.js`, AU-8.8) : le nom d'un chantier caché y devient « nicht verfügbar » avant d'être peint. La ligne
  reste (numéro de facture, somme) ; seul le nom du chantier est tu. Compte sans restriction : rien n'est chargé.

## Migration (écrite seulement, COORD2 la pose)
`supabase/migrations/20261222150000_rechte_je_baustelle_1222.sql` ; inverse `supabase/rollback/…_inverse.sql` (garde la table et ses
lignes). Sans elle : l'onglet dit « nicht gelesen », les écrans restent ouverts.

## Rückweg
« aus » : onglet retiré, lecture comme avant (fermée en cas de panne), ville inchangée. Les restrictions posées restent en base.

## Fichiers
`src/modules/v2/anschluss/{baustelleRechte1222,baustelleSicht1220,leserHook}.js`, `src/modules/rechte/{BaustellenJeKonto.jsx,baustellenJeKonto.js,RechteMatrix.jsx}`,
`src/modules/planspiel1215/host/{baustelleSicht1222.js,appDaten.jsx}`.

## Bancs (UTC et Europe/Berlin)
`src/__tests__/c2-konzept-rechte-1222/baustelle-rechte.test.jsx` ; `…/baustelle-rechte-pglite.test.js`.

## Dans la ville du Planspiel (ligne I.15b)
Bâtiment « Administrator » (`prof.master`) › sous l'intérieur : « Wer sieht welche Baustelle », le même écran que Stammdaten › Alle Rechte ›
Baustellen, pour qui règle les droits. Fichiers : `host/pied1221/baustellenRechte.js`, `host/plan1222/rechte/{RechteOrt.jsx,ortCss.js}`.
Banc : `host/plan1222/rechte/__tests__/rechte-ort-1222.test.jsx`.
