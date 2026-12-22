# css:v2_titel_normal_ma_1222 — App MA (Profil), Anträge-Plakette und Datencenter : Titel in normaler Schreibweise (V2-Stil)

**Clé** : `read_from["css:v2_titel_normal_ma_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune
écriture, aucune lecture en base, aucun réseau. TEXTE ET STYLE AFFICHÉS SEULS : seconde table `TITEL_V2_MA` de
`src/lib/titelV2_1222.js` (texte exact → casse normale, écrite à la main), appliquée par `normalTitel()` (donc par `tt()` et
`ttSatz()`) ; clé relue au plus une fois par seconde. Lot C2-CSS-RESSOURCEN P8 (compte 2, 22.12.2026), mission 3 de COORD2
(« titres en MAJUSCULES de l'app MA, badge EINGEREICHT dans Anträge, DATENCENTER (3) : même règle que P5, sous clé AUS »).
Indépendante de `css:v2_titel_normal_1222` (P5) : les deux tables sont disjointes, chaque texte n'obéit qu'à sa clé.

**Profil** : Mitarbeiter (App : Profil, Anträge) ; Disposition / Verwaltung (Datencenter). Kein neues Recht, kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert

| Ort | Vorher | AN |
|---|---|---|
| App MA · Profil (15 Karten) | PROFILFOTO · JOSAN FOLGEN · MEINE LOHNABRECHNUNGEN · MEINE DATEN · MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …) · MEINE UNTERWEISUNGEN & SCHULUNGEN · ANZEIGE · GEBURTSTAG & NOTFALLKONTAKT · MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN · BENACHRICHTIGUNGEN · PASSWORT ÄNDERN · MEIN FAHRZEUG · MEINE UNTERKUNFT · MEINE FAHRGEMEINSCHAFT · MEINE UNTERSCHRIFTEN | Profilfoto · Josan folgen · Meine Lohnabrechnungen · Meine Daten · Meine Nachweise (Sehtest, Tauglichkeit …) · Meine Unterweisungen & Schulungen · Anzeige · Geburtstag & Notfallkontakt · Meine Verfügbarkeit — nächste 3 Wochen · Benachrichtigungen · Passwort ändern · Mein Fahrzeug · Meine Unterkunft · Meine Fahrgemeinschaft · Meine Unterschriften |
| App MA · Anträge | Plakette « EINGEREICHT » (CSS : Großbuchstaben) | « Eingereicht » (geschrieben wie im Text ; ebenso « Genehmigt », « Abgelehnt ») |
| App MA · Profil, Karte « Meine Unterschriften » | Großbuchstaben (CSS) | wie die anderen Karten |
| Datencenter | « DATENCENTER (3) » | « Datencenter (3) » |

Wo derselbe Text anderswo durch `tt()` läuft (z. B. das alte Profil in `legacy/App.jsx`), folgt er derselben Tabelle.
Nur die Schreibweise ändert sich ; Bedeutung, Reihenfolge und Zähler bleiben.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : au plus une seconde après, chaque titre reprend ses majuscules et
l'insigne son style ; `normalTitel` rend le texte tel quel et `titelMaCss()` rend "" (aucun nœud <style>). Rien n'est écrit en
base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (source : `src/lib/titelV2_1222.js`).

## À allumer avec
Seule. Va bien avec `css:v2_titel_normal_1222` (P5, mêmes titres V2 dans Kraftstoff, Unterkunft, Material) et `css:v2_ma_karten_1222`.

## Fichiers
- `src/lib/titelV2_1222.js` — clé, `TITEL_V2_MA`, `titelNormalMaAn`, `normalTitel` (les deux tables), `titelMaCss`.
- `src/modules/ma-profil/ProfilMaquette.jsx` — `Kopf` : `<h3>{normalTitel(t)}</h3>` (+ l'import) ; 2 lignes complétées.
- `src/modules/ma-design/MaKopfTor.jsx` — la feuille (`.maapp .st-chip` und Titel der Karte « Meine Unterschriften ») après `KopfSlotPlatz` (+ l'import) ; 2 lignes
  complétées, d'autres lignes que celles de `css:v2_ma_karten_1222` (pas de conflit de fusion).
- Non touchés : `src/legacy/App.jsx`, `src/modules/datencenter/components/DatencenterView.jsx` (« DATENCENTER » y passe déjà par `tt`).

## Bancs
- `src/lib/__tests__/titel-normal-ma-1222.test.js` : ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) = tel quel, aucune
  feuille ; tables disjointes, chaque clé ne commande que la sienne ; ② AN = casse normale (tt, ttSatz, normalTitel), la table ne
  change que la casse, aucune entrée morte, feuille sous `.maapp` sans px ; ③ hôtes : 2 lignes complétées chacun, App.jsx et
  DatencenterView.jsx intouchés.
- Vraie app (scripts/c2-css-ressourcen/releve.mjs `--gross`, banc PGlite, données inventées) : Profil, Anträge (Mitarbeiter),
  Datencenter (Chefin), 390 / 1280, AN/AUS.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
