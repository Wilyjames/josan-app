# zwilling:buero_frage_1224 — « Wer fehlt im Büro? » wieder erreichbar (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:buero_frage_1224"] = "an"`. Client seulement ; aucune écriture.
Modules : `src/modules/v2/ansicht/zwilling/bueroFrage1224.jsx`, `bueroAnsicht1224.jsx` (la présentation, relue par CSS-BUERO et MA-TELEFON ; `BueroEcht.jsx` calcule et la lui passe) ; une ligne dans `V2Zwilling.jsx` (`V2Szenarien`, branche « semaine réelle »).

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → `bueroFrageDazu` rend l'élément lui-même : l'onglet « Szenarien » d'hier, à l'octet.

## Le défaut

Mesuré au banc avec les clés de production : l'écran « Wer fehlt im Büro? » (`BueroEcht.jsx`, lecture `zwilling_buero_offen_lesen`, concept 11.2) n'avait plus aucune porte. Depuis que l'onglet « Szenarien » montre la semaine réelle (`concept:v2_szenarien_echt_1219`), `V2Szenarien` rend `SzenarienEcht` avant d'arriver au relais du 19.12 (`echtZugang.jsx`, `fix:v2_zwilling_echt_zugang_1219`). Les corrections de l'audit 11 posées sur cet écran (« Erste Frist in Gefahr », une personne à plusieurs comptes) n'étaient donc vues par personne.

## Ce qui change, clé allumée

Onglet « Szenarien » des réglages du Zwilling, sous les quatre questions de la semaine réelle : une carte « Büro » avec une question, « Wer fehlt im Büro? ». Un appui ouvre l'écran existant dessous ; un second le referme.

Conditions, toutes requises : cette clé, `concept:v2_zwilling_echt_1218`, `concept:v2_echte_daten_1217`, et un compte du bureau (Mitarbeiter ou compte sans profil : rien de plus).

## Ce qui ne change pas

La question « Einstellen oder schulen » n'est pas reprise ici : elle a son écran sous « Vergleich ». La feuille existante du Zwilling (`stil.js`) est posée avec la carte, sans elle les quatre listes sortaient sans mise en forme. Les profils sont dits par leur nom (`DROLE_LABEL`), plus par leur code. Rien n'est écrit ; la lecture du serveur ne part qu'à l'appui sur la question.

## Essais

`src/modules/v2/ansicht/zwilling/__tests__/buero-frage-1224.test.jsx`.
