# `fix:n91_euro_1219` — V2 · Euro-Beträge als « 480,00 € » (N91)

**Clé** : `read_from["fix:n91_euro_1219"]` = "an" (`schalterAn`, lue par `src/modules/v2/ansicht/euro1219.js`). Livrée **AUS** (absente). Aucune migration, aucune lecture, aucune écriture. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Profil** : jedes Profil, das heute schon die V2-Krise (Krise 16:40, Belastungsprobe, Chronik), die Plan-Nebeneinander-Ansicht des Zwillings, den Vergleich oder die echten Rechnungen sieht (Profile Geld; wer heute „Betrag nicht freigegeben“ sieht, sieht weiter keinen Betrag). Der Schlüssel ändert nicht, wer diese Bildschirme sieht.

**Rückweg** : clé remise à « aus » (ou retirée). Absente, illisible, « AN », vide ou lecteur qui lève → chaque écran garde sa mise en forme d'avant : app identique à l'octet (banc ②, or CALCULÉ à l'exécution sur le code d'avant le lot, worktree temporaire). Rien n'est écrit en base : aucune donnée ne reste.

**Empfehlung: an** — pur affichage, aucune valeur à régler.

**Standardwerte** : aucun. Format fixe : virgule décimale, 2 décimales, espace insécable avant « € », point comme séparateur de milliers ; négatif « −12,00 € » ; avec signe « +160,00 € ».

## Ce que fait la clé (AN)
- `euro1219.js` : formateur v2 propre (aucun import de `lib/format`), calcul en centimes entiers (même résultat en UTC et Europe/Berlin). `euroText`, `euroSigniert`, `preisText` (prix absent → « Preis nicht festgelegt », jamais un montant inventé), `euroImText` (les phrases des moteurs : « kostet jetzt 400 € » → « 400,00 € »).
- Écrans touchés (liste fermée) : `krise/Krise1640.jsx`, `krise/KriseBelastung.jsx`, `vergleich.js`, `zwilling/V2Zwilling.jsx` (Pläne nebeneinander), `rechnungen/RechnungenEcht.jsx`. Un montant absent reste « nicht gemessen » (jamais « 0,00 € »).

## Ce que la clé ne fait PAS
Aucun montant de paie (aucun fichier de paie ouvert ni touché) ; pas de nouveau montant ; pas de nouvelle donnée ; `src/styles.js` et les fichiers épinglés inchangés. Les textes des moteurs hors de ces six fichiers (ex. `ansicht/rechnungen/rechnungenEcht.js`, `libellen/modell.js`, et la ligne « Neues Angebot für Bett C: 70 € statt 55 € » de `krise/KriseChronik.jsx`, gardé non touché par le banc sprache-1219) ne sont pas dans ce lot.

**Banc** : `src/modules/v2/ansicht/__tests__/n91-euro-1219.test.jsx` (① formateur ② AUS = octet ③ AN ④ contre-épreuve ⑤ sources ⑥ fiche).
