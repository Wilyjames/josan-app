# `qm:lage_zuerst_1223` — « Läuft alles so, wie es soll? »

**État livré : AUS** (A2-TERRAIN, 23.12.2026, ordres du Chef de 18:59 et 19:40). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la QM-Übersicht et « Mein digitaler Zwilling » d'aujourd'hui ; la ville ne montre pas « Als Abweichung festhalten ».
- **AN** : en haut de la QM-Übersicht, et à la place de « Was jetzt bei dir liegt » chez le Quality Manager, la question, sa réponse en une phrase et les cas par partie, une ligne par cas. Même fonction (`audit/qmLeitwerk.js`) et même liste que la ville : mêmes cas, mêmes nombres, même ordre. Les trois phases et les six espaces restent dessous, fermés.
- **« Als Abweichung festhalten »** (feuille d'un cas, ou la ville) ouvre « Abweichung erfassen » déjà remplie : Baustelle, Titel, Tag. Jamais de nom de personne. Rien n'est écrit avant « Erfassen ».
- **« Bei … nachfassen »** : une question, un Ja ; la cloche va au profil qui porte la règle, avec la sorte du cas et le lieu, jamais une personne. Droit `nachfassen` inchangé.
- Des lectures en plus, après la première liste : les sources de la Audit-Mappe (parties « Kontrollen » et « Audit bereit? ») ; et le registre des Abweichungen, que le Quality Manager lit déjà dans « Abweichungen & Maßnahmen ».

**Retour** : `aus`. **Bancs** : `src/modules/audit/__tests__/qm-tafel-1223.test.jsx`, `qm-leitwerk-1223.test.js`.
