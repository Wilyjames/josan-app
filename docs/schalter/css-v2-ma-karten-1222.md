# css:v2_ma_karten_1222 — Mitarbeiter-App : Kartentitel und Einleitung beginnen am selben Rand wie der Inhalt (V2-Stil)

**Clé** : `read_from["css:v2_ma_karten_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture, aucun réseau. STYLE SEUL : `src/lib/maKarten1222.jsx` (`MA_KARTEN_REGELN`, `maKartenStil`), posé à la racine de
l'app MA (`src/modules/ma-design/MaKopfTor.jsx`, l'en-tête MA rendu sur chaque onglet dans `<div className="maapp">` : deux lignes complétées, import et fragment rendu ; aucune ajoutée). `src/legacy/App.jsx` n'est PAS touché (épinglé par une dizaine de gardes). Repli d'en-tête « ma.kopf = alt » (réglage de l'appareil) : l'en-tête d'avant est rendu tel quel, la feuille n'est alors pas posée.
Lot C2-CSS-RESSOURCEN P7 (compte 2, 22.12.2026), demande de COORD2 (« app MA : même revue de style V2, écran par écran »).

**Profil** : Mitarbeiter (App : Heute, Plan, Stunden, Team, Tank, Material, Anträge, Profil). Kein neues Recht, kein Lohn,
kein Betrag.

**Empfehlung: an**

## Relevé écran par écran (vraie app, banc PGlite, données inventées, 390, Europe/Berlin ; 0 erreur, 0 défilement en largeur)
| Écran | Constat | Paquet |
|---|---|---|
| Heute | cartes « Diese Woche », « Für dich » : titre à 4 px du bord, contenu à 16 px | ce paquet |
| Plan | liste des jours, carte « keine Einsätze » : régulier | — |
| Stunden | « Netto je Woche », « Verlauf », « Urlaub & Stundenkonto » : titre et texte d'introduction (« So rechnet … ») à 4 px, contenu à 16 px ; « Bestätigte Bürotage » (bloc .mx-q-buero dans la carte Urlaub) : titre à 4 px, lignes à 16 px | ce paquet |
| Team | section « Abteilungen » pleine largeur (0 px de marge, les autres 16 px), son titre à 4 px du bord de l'écran ; salut « Guten Mor-gen » coupé en plein mot (serré par « Antrag stellen ») | ce paquet |
| Tank | « Mein Kraftstoff-Konto », « Meine Anfragen », « Meine Woche · Kraftstoff » : titre à 4 px, contenu à 16 px | ce paquet |
| Material | régulier | — |
| Anträge | tuiles et carte « Urlaub / Abwesenheit » : régulier ; « EINGEREICHT » en capitales (texte) | — (signalé) |
| Profil | titres de carte écrits EN MAJUSCULES dans le texte (« PROFILFOTO », « MEINE DATEN », « MEINE LOHNABRECHNUNGEN »…) | signalé : texte (comme P5), pas style |

## Was die Clé AN ändert
| Vorher | AN |
|---|---|
| Kartenkopf `.mx-sec-h` : Innenabstand links/rechts 4 px (Titel fast am Rand) | `1rem` — wie der Inhalt der Karte |
| Einleitung `.mx-lead` : 4 px vom Rand | `1rem` |
| Team · « Abteilungen » : volle Breite, Titel 4 px vom Bildschirmrand | `1rem` Rand wie die anderen Karten, Titel am Seitenrand |
| Team · Gruß : « Guten Mor-gen » (Trennung im Wort) | Umbruch nur zwischen Wörtern |

Die Mitarbeiter-App behält ihre eigenen Maße (Radius, Schriftgrößen der App) ; nur der Rand wird einheitlich, wie in der
V2-Karte, wo alles vom selben Rand ausgeht. Bas de page : la clé n'ajoute aucun bloc.
Jetons et rem seulement ; aucune unité px hors 1px ; pas de `<select>`.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : `maKartenStil()` rend `null` → la racine MA rend l'arbre d'hier
(banc ①). Rien n'est écrit en base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (style seul ; source : `maKarten1222.jsx`).

## À allumer avec
Seule.

## Fichiers
- `src/lib/maKarten1222.jsx` — clé, règles, `maKartenStil`.
- `src/modules/ma-design/MaKopfTor.jsx` — import complété ; `{maKartenStil()}` au début du fragment rendu. `src/legacy/App.jsx` intouché.

## Bancs
- `src/lib/__tests__/ma-karten-1222.test.jsx` : ① AUS → null ; ② AN : une feuille ; ③ portée `.maapp`, rem, marges seulement ;
  ④ MaKopfTor.jsx : 2 lignes complétées contre h88 ; App.jsx identique à h88.
- Vraie app : `scripts/c2-css-ressourcen/releve.mjs --rollen mitarbeiter --probe ".mx-sec-h h3|.mx-card>*"` : AN, le bord
  gauche du titre est celui du contenu (Heute, Stunden, Tank : 33 px ; AUS 21 px, contre-épreuve) ; Team : « Abteilungen » à 16 px
  (AUS 0 px) ; 8 écrans, 0 erreur, 0 défilement en largeur.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
