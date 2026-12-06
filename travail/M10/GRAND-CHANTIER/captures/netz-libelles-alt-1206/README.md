# Porte visuelle — libellés des liens plus anciens (lot netz-libelles-alt, M40-P8, 06.12)

- **AVANT** = `d5f6d44218` (netz-libelles). **APRÈS** = `p8/netz-libelles-alt-1206` @27b1e4e7df.
- Aucune clé : ces liens n'en ont pas.
- Scène `src/modules/tagesbericht/__tests__/browser/netz-libelles-alt.html` :
  - les vrais écrans « Vorschläge des Netzes », avec 6 propositions de liens d'hier (S03, S02, S04, S11, S41, S45) ;
  - « Verbindungen (Stufe) », ouvert, avec le début du groupe S.
- Chromium, réseau bloqué hors 127.0.0.1, deviceScaleFactor 2, 390 et 1280, clair et sombre. Données inventées.
- Les modèles d'Ablauf de la scène portent un nom de démonstration : la **cible** d'un lien vient de la table des Abläufe de l'app et n'est pas l'objet du lot. Les cibles sans modèle dans la scène restent en id (« wochenplan bestaetigung »), selon la règle existante.
- Relevés : les 8 à 0 débordement, 0 pageerror, 0 erreur de console, 0 appel réseau extérieur.

## Défaut → capture (chaque image regardée)
| # | source | AVANT | APRÈS | captures |
|---|---|---|---|---|
| ① | Meldung (75 liens) | « Meldung · ma absage », « Meldung · ln akzeptiert » | « Meldung · Absage zu einer Schicht », « Meldung · Leistungsnachweis akzeptiert » (le texte que la proposition montrait déjà) | `*-verbindungen-anfang.png` |
| ② | Regel (19 règles) | « Regel · tausch offen », Quelle « Tausch offen » | « Regel · Schichttausch wartet auf Entscheidung » (titre de la décision dans entscheidungen.js) | `*-verbindungen-anfang.png`, `*-vorschlaege.png` |
| ③ | Kette (9) | « Kette · abwesenheit » | « Kette · Abwesenheit » ; titres de l'app quand ils existent (« Neue Baustelle aus dem Auftrag », « TÜV-Erneuerung »…) | `*-verbindungen-anfang.png` |
| ④ | Ereignis sans libellé (3) | « Ereignis · antrag:auslagen », Quelle « Auslagen » / « Eingang » | « Auslagen beantragt », « Rechnung eingegangen » (**textes neufs**), « Führerschein läuft ab » | `*-vorschlaege.png` |

**Hors lot, vu et non touché** : le texte `wenn` de S45 dit « Rechnung ohne eigenes Ablauf » (accord : « eigenen Ablauf »). C'est un texte du catalogue `drahtVorschlaege.js`.
