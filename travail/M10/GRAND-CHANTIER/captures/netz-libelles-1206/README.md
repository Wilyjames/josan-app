# Porte visuelle — libellés des liens S104–S108 (M40-P8, 06.12)

- **AVANT** = `ec0ec82ce7` (accroches T15-bis, avant les libellés).
- **APRÈS** = `p8/netz-libelles-1206` @d5f6d44218.
- Clé `netz:signale_server_plan_1204` **AN** dans les deux cas.
- Même scène que la porte des accroches : `src/modules/tagesbericht/__tests__/browser/t15bis-accroches.html`. Elle monte les vrais écrans « Vorschläge des Netzes » et « Verbindungen (Stufe) ».
- Chromium, réseau bloqué hors 127.0.0.1, deviceScaleFactor 2, 390 et 1280, clair et sombre.
- **Données inventées**, aucun nom.
- Script : `lib-captures.mjs`. Relevés : `releve-avant.json`, `releve-apres.json`.
- Les 8 relevés : 0 débordement de page, 0 élément hors écran, 0 débordement interne, 0 pageerror, 0 erreur de console, 0 appel réseau extérieur.

## Défaut → capture (chaque image regardée)
| # | défaut | AVANT | APRÈS | captures |
|---|---|---|---|---|
| ① | « planaenderung » sans umlaut (S107) | « Fahrt nach planaenderung », « plan:fahrt nach planaenderung » | « Fahrt nach Planänderung » | `*-vorschlaege.png`, `*-verbindungen-fin.png` |
| ② | id brut du fait dans le titre du lien | « Ereignis · plan:schicht problem → … » (S104, S105, S106, S108) | « Ereignis · Schicht mit Problem-Status », « Fahrzeug benötigt », « Unterkunft fehlt », « Material nicht bereit » | `*-verbindungen-fin.png` |
| ③ | « Anlass: Baustelle » pour les cinq | Baustelle ×5 | Schicht · Fahrzeugbedarf · Unterkunft · Fahrgemeinschaft · Materialmeldung | `*-vorschlaege.png` |
| ④ | « Fakt/Objekt » dans le texte de S108 (remarque RC) | « der Stand (…) steht im Fakt, nicht im Objekt » | « ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen » | les deux écrans |

**Hors lot, vu sur les captures et non touché** : les liens d'avant S104 gardent leur libellé technique en minuscules (« S93 · Meldung · unterkunft problem → startet unterkunft problem », « S95 · qm nachfass → startet prozess verbesserung »). C'est le même mécanisme générique, pour des liens qui ne sont pas de ce lot.
