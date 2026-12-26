# `zwilling:leitstand_1226` — le Zwilling, un véritable poste de pilotage

**État livré : AUS** (ordre du Chef du 26.12.2026 ; document : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`, parties A, B, E). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la ville reste exactement comme avant.
- **AN, dans la ville** (`host/buehne.js` envoie `ZUSATZ.leitstand1226` avec chaque lecture, la dernière gardée comprise ; page : `seite/leitstand.js`, `LST.an`) :
  - **A** : en haut de la carte, l'état en une phrase (« 15 Schichten in Gefahr. 3 laufen schon. Die nächste beginnt morgen um 06:00 Uhr. »). Les trois chiffres d'avant sont au-dessus de la liste entière.
  - **B** : à droite, « Jetzt entscheiden », trois affaires au plus : Was · Wo · Bis wann · Wirkung (nette : trajet, repos, qualification et arrivée déduits) · Wer · un bouton. « Alle », « Betrieb », « Woche », « Neu » restent à un appui ; ce qui échoit aujourd'hui est compté et nommé.
  - **E** : cas, Schicht, véhicule, bâtiment et dossier ont la même forme : Was ist los · Warum · Ohne Entscheidung · Wer ist dran · Möglichkeiten · Ja.
- Rien ne part tout seul : le bouton ouvre la vérification « Das passiert nach deinem Ja ».

**Calcul** : `src/modules/planspielFassung/leitstand/leitstand1226.js` (pur, commun à l'app et à la page par `kern.js`). **Migration** : aucune. **Droits** : aucun nouveau. **Retour** : `aus`.
**Bancs** : `src/modules/planspielFassung/leitstand/__tests__/leitstand-1226.test.js`, `src/modules/planspielFassung/host/__tests__/host.test.js`, page `abnahme/test-95-leitstand.mjs`.
