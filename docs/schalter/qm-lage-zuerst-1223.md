# `qm:lage_zuerst_1223` — « Läuft alles so, wie es soll? »

**État livré : AUS** (A2-TERRAIN, 23.12.2026, ordres du Chef de 18:59 et 19:40). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la QM-Übersicht et « Mein digitaler Zwilling » d'aujourd'hui ; la ville ne montre pas « Als Abweichung festhalten ».
- **AN** : tout en bas de la QM-Übersicht, et de « Mein digitaler Zwilling » chez le Quality Manager, la question, sa réponse en une phrase et les cas par partie, une ligne par cas. Même fonction (`audit/qmLeitwerk.js`) et même liste que la ville : mêmes cas, mêmes nombres, même ordre. Le reste des deux pages ne change pas : les nombres du haut, les phases, les espaces, les demandes des autres et la bande « Zwilling · QM » restent comme aujourd'hui.
- **« Als Abweichung festhalten »** (feuille d'un cas, ou la ville) ouvre « Abweichung erfassen » déjà remplie : Baustelle, Titel, Tag. Jamais de nom de personne ni de document médical (« Ein Nachweis »). La Herkunft reste à choisir, sauf pour une Kontrolle ou l'Audit. Rien n'est écrit avant « Erfassen ».
- **« Bei … nachfassen »** : une question, un Ja ; la cloche va au profil qui porte la règle, avec la sorte du cas et le lieu, jamais une personne. Droit `nachfassen` inchangé.
- Des lectures en plus, après la première liste : les sources de la Audit-Mappe (parties « Kontrollen » et « Audit bereit? ») ; et le registre des Abweichungen, que le Quality Manager lit déjà dans « Abweichungen & Maßnahmen ».

**Retour** : `aus`. **Bancs** : `src/modules/audit/__tests__/qm-tafel-1223.test.jsx`, `qm-leitwerk-1223.test.js`.

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`).

**24.12. (C4-LOTS-VILLE)** : « Kontrolle jetzt machen » (ville et liste) ouvre le Bogen de la Schicht d'aujourd'hui, déjà sur « In der App ausfüllen » ; sans Schicht aujourd'hui, « Kontrolle vorbereiten » ouvre la prochaine. Rien n'est créé avant « Kontrolle beginnen ». Il faut la migration 20261224000600 et la clé `dokumente:kontrolle_vorbereiten` = `ein`, sinon l'app refuse le Bogen au QM. « Wochenbericht erstellen » pose une question, puis fait un PDF avec les nombres de l'écran, sans nom de personne ; rien n'est envoyé.

**24.12. (C4-LOTS-VILLE), la semaine d'avant à côté** : « Diese und letzte Woche » (ville, liste, PDF) montre par sorte ce qui est manqué, réglé et ouvert, cette semaine et la semaine d'avant jusqu'au même moment. Migration 20261224000700 (`planspiel_qm_woche_lesen`, lecture seule, Quality Manager et direction, sans paie), aucune clé. Sans la migration, la partie n'apparaît pas. « Verpasst » compte les cas connus avant leur Frist ; un cas entré après sa Frist reste dans « offen ».
