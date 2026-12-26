# `business:nachtrag_wartet_1226` — « Nachtrag ohne Antwort — beim Kunden nachfassen » (A6, 26.12.2026)

**Constat.** Le délai de relance d'un Nachtrag (14 jours, réglable par projet ou au Regler) ne se lisait que dans le tableau d'un projet ouvert. Ni la Geschäftsführung ni le Projektmanager n'étaient prévenus.

- **AN** : règle de file `nachtrag_wartet`, une ligne par Nachtrag « eingereicht » depuis plus longtemps que ce délai.
  - Responsable : **Projektmanager**. La voient les profils qui ont déjà l'écran Projekte, dont la Geschäftsführung. Aucun droit ne change.
  - La ligne dit depuis combien de jours, et depuis quand la relance est due. « Nachtrag öffnen » ouvre le projet, à la carte du Nachtrag.
  - Elle part quand le Nachtrag est genehmigt, abgelehnt ou storniert, ou quand le projet est archivé ou supprimé.
  - Sans date d'envoi lisible, le Nachtrag n'y est pas : rien n'est inventé.
- **Aucun montant**, aucune paie, aucun message au client.
- **Lecture** : `lvCockpitLesen`, la même que l'alarme LV (même clé de cache). Elle ne part que sous AN, pour un profil qui a l'écran Projekte.
- **AUS** (défaut) : rien ne change. **Retour** : la clé ≠ « an ». Aucune migration.

Fichiers : `src/modules/projekte/nachtragWartet1226.js`, `src/lib/entscheidungen.js` (`N3_REGELN`), `src/hooks/useC2Quellen.js`, `src/lib/business1213.js`, `src/modules/zwillingNeu/kern/zielOrt.js`.
Banc : `src/__tests__/a6-smart-1226/nachtrag-wartet.test.js`.
