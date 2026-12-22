# `concept:v2_lesejournal_1222` — Lesejournal: wer hat wann was geöffnet, ohne Inhalt, mit einstellbarer Aufbewahrung (Konzept §16.5)

Empfehlung: an (C2-KONZEPT-RECHTE P2, 22.12.2026), **nach** der Migration. Les personnes doivent savoir que ce journal existe :
à annoncer à l'équipe (et au Betriebsrat, s'il y en a un) avant d'allumer.

**Profil** : noté : tout compte du bureau. Lire le journal et régler la durée : `sonder.vollzugriff` (Geschäftsführung, Administrator).

**Clé** : `read_from["concept:v2_lesejournal_1222"] = "an"` — livrée **AUS**. Lue par le client et par le serveur (AUS : 55000).

## Ce qui existait, ce qui manquait
Existait : `v2_sicht_audit` (20.12), une empreinte par dossier V2 lu, 2 mois ; et le journal médical de la Verwaltung. Manquait : aucun
écran pour lire le journal, une empreinte qui ne dit pas QUOI, un seul écran couvert, une durée fixe.

## Ce que fait la clé AN
- **Ce qui est noté** : l'ouverture d'un écran sensible (Lohn, Löhne, Abwesenheiten, Anträge, Urlaub, Medizinisch, Notation, Finanzen,
  Kosten, Stammdaten, Dokumente, Verlauf) ou d'une chose précise (Personalakte, Akte d'une Baustelle, dossier, pièce du Datencenter).
  Compte, heure, écran, Kennung. Même chose : une ligne par quart d'heure.
- **Jamais le contenu** : le client n'envoie que l'adresse interne de l'app, qui porte des empreintes ; la table refuse toute autre
  forme (ni nom, ni texte, ni montant ne peut y entrer). Le nom d'une personne est retrouvé à la lecture, dans les Stammdaten.
- **L'écran n'attend jamais** : la ligne est notée après le rendu, groupée, envoyée quand le navigateur est libre. Hors ligne, elle attend.
- **Lire** : sous le « Verlauf », section « Lesejournal » : période, compte, date et heure. Le journal du 20.12 y figure aussi.
- **Durée** : « Nie löschen » au départ. Une durée (2, 6, 12, 24, 36 mois) se pose à la main, avec confirmation et trace au Verlauf ; la tâche
  de nuit (03:47 UTC) n'efface que dans ce cas.

## À décider (COORD2 / Chef)
Le 20.12, le Chef avait fixé 2 mois pour le journal des dossiers V2. Cette règle n'est **pas** touchée. Le nouveau journal, lui, garde tout tant
qu'une durée n'est pas choisie (ordre de mission du 22.12). Pour la même règle partout : choisir « 2 Monate » dans l'écran.

## Limites
- File d'attente dans la mémoire de l'onglet : fermer l'onglet hors ligne perd les lignes pas encore envoyées.
- C'est l'app qui signale l'ouverture ; une lecture directe par l'API n'est pas notée. Les téléphones des Mitarbeiter non plus.

## Migration (écrite seulement, COORD2 la pose)
`supabase/migrations/20261222151000_lesejournal_1222.sql` ; inverse `supabase/rollback/…_inverse.sql` (retire fonctions et tâche, garde les
lignes). Sans elle : le premier envoi se tait pour la session, l'écran dit « nicht gelesen ».

## Rückweg
« aus » : plus rien n'est noté ni montré, effet immédiat ; les lignes restent.

## Fichiers
`src/lib/lesejournal1222.js`, `src/modules/verlauf/{lesejournalZeilen1222.js,components/Lesejournal1222.jsx}`, `src/legacy/App.jsx` (4 lignes complétées),
`src/modules/v2/pilot/plan.js` (1 ligne).

## Bancs (UTC et Europe/Berlin)
`src/__tests__/c2-konzept-rechte-1222/lesejournal.test.jsx` ; `…/lesejournal-pglite.test.js`.

## Dans la ville du Planspiel (ligne I.15b)
Bâtiment « Verwaltung » (`prof.verwaltung`) › sous l'intérieur : « Wer hat was geöffnet », le même écran que sous le Verlauf, avec la durée.
Fichiers : `host/pied1221/lesejournal.js`, `host/plan1222/rechte/JournalOrt.jsx`. Banc : `…/rechte/__tests__/journal-ort-1222.test.jsx`.
Ouvrir un bâtiment sensible dans la ville est noté comme l'écran d'où viennent ses données (`host/plan1222/rechte/stadtJournal1222.js`) :
Finanzen, Anträge, Verwaltung, les bureaux Geschäftsführung, Statistik et Administrator, et chaque Personne ouverte. Un bâtiment refusé n'est pas noté.
La branche est empilée sur `c2/konzept-rechte-p1-1222` (habillage commun `ortCss.js`).
