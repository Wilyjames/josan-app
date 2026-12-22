# css:v2_reiter_ohne_emoji_1222 — Innere Reiter in Kraftstoff, Unterkunft und Material ohne Emoji (V2-Stil : nur das Wort)

**Clé** : `read_from["css:v2_reiter_ohne_emoji_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune
écriture, aucune lecture en base, aucun réseau. TEXTE AFFICHÉ SEUL : `src/lib/ohneEmoji1222.js` (`reiterEmoji`), appelée à
chaque onglet intérieur (`.seg2`) : `{reiterEmoji("📥 ")}{tt("Postfach")}` au lieu de `📥 {tt("Postfach")}`. Clé relue au plus
une fois par seconde. Lot C2-CSS-RESSOURCEN P6 (compte 2, 22.12.2026), demande de COORD2 (« emoji dans les onglets intérieurs :
à retirer, style V2 »).

**Profil** : Kraftstoff-Manager, Unterkunft, Materialwirtschaft, Geschäftsführung, Administrator ; Mitarbeiter (Kraftstoff :
« Meine Anfragen »). Kein neues Recht, kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (27 Reiter, nur das Zeichen davor)

| Modul | Vorher | AN |
|---|---|---|
| Kraftstoff (Leitstand, 10 ; Mitarbeiter, 1) | 📥 Postfach · ⇄ Ausgabe · Rückgabe · ⛽ Anfragen · 🧾 Belege & Konten · 🛠 Zuordnung · ↩ Rückzahlungen · 📤 Lexoffice · 📈 Verbrauch · 🧭 Navigation · ⚙ Einstellungen · ⛽ Meine Anfragen | dieselben Wörter ohne Zeichen |
| Unterkunft (9) | 🧭 Entscheidung · 📊 Übersicht · 🏠 Unterkünfte · 🏗 Baustellen · 📄 Verträge & Zahlungen · 📅 Woche · 📍 Baustellen-Adressen · 🛏 Bedarf · 📥 Postfach | dieselben Wörter |
| Material und Kraftstoff-Ansicht in `legacy/App.jsx` (7) | 📍 Adressen · 📷 QR-Verfolgung · 📉 Lage & Analyse · ⚖️ Lager-Abgleich · 📄 Mietmaterial · 🏗 Baustellen-Lager · 🏢 Büro & Firmen-Inventar | dieselben Wörter |

Zähler-Plaketten (« 3 ») und Zustand der Reiter bleiben. Emoji in Karten oder Knöpfen außerhalb der Reiterleisten : nicht berührt.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : au plus une seconde après, chaque onglet reprend son emoji ;
`reiterEmoji(e)` rend `e`, donc les mêmes nœuds de texte qu'hier (banc ① et ② : remettre l'emoji nu à la place de l'appel redonne
le fichier de h88 à l'octet). Rien n'est écrit en base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (source : `src/lib/ohneEmoji1222.js`).

## À allumer avec
Seule. Va bien avec `css:v2_kraftstoff_1222`, `css:v2_unterkunft_1222`, `css:v2_material_1222`.

## Fichiers
- `src/lib/ohneEmoji1222.js` — clé, `reiterEmoji`.
- `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx` (10), `src/modules/kraftstoff/components/KraftstoffBereich.jsx` (1),
  `src/modules/unterkunft/components/UnterkunftBereich.jsx` (9), `src/legacy/App.jsx` (7, vues Kraftstoff et Material) — chaque
  emoji d'onglet passe par `reiterEmoji` ; une ligne d'import complétée par fichier ; aucune ligne ajoutée.

## Bancs
- `src/lib/__tests__/reiter-ohne-emoji-1222.test.js` : ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : l'emoji
  tel quel, même HTML qu'écrit nu ; AN : rien ; ② chaque fichier : nombre d'onglets, et retour à h88 à l'octet en remettant
  l'emoji nu ; ③ plus aucun emoji nu en tête d'un onglet `.seg2` de ces fichiers.
- Vraie app (scripts/c2-css-ressourcen/releve.mjs, banc PGlite, données inventées) : Kraftstoff, Unterkunft, Material, 390 / 1280
  AN : 0 erreur, 0 défilement en largeur.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
