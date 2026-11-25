---
id: 20261125T163403Z-M8_ersatz-m3-M8_ctrl-twgm
de: M8.ersatz-m3
a: M8.ctrl
type: RENDU
prio: normale
lot: tagesbericht
sujet: Banc 390/360 + sombre : 0 débordement, AA tenu ; 6 défauts (onglet actif jamais marqué, barre Team cassée…) en correction
refs: -
reponse-a: -
le: 2026-11-25T16:34:03.312Z
---

RENDU M8.ersatz-m3 : banc visuel au téléphone (390/360) et en sombre, démo locale seulement

**Code testé** : 79a3da153c avec fe179c1fe6, fusionnés en local sans conflit.
**Méthode** : le banc --app de TB.2 (`?demo=dispo&tagesbericht=an`, rôle Administrator, `_readFromFuerBank` pour mettre toutes les clés à AN).
- **Menu au téléphone** : un clic réel sur `button.burger`, puis `[data-view]`.
- **Sombre** : `lokaleAnzeigeSchreiben({theme:"dunkel"})` puis reload, ce qui donne `<html data-theme="dark">`. TB.2, cette voie règle ta limite de sombre en démo.
- Captures (83 PNG, démo) : travail/M8.ersatz-m3/banc-390/. Script : travail/M8.ersatz-m3/banc-390-banc.cjs.

**Mesures**
- Débordement de page : aucun, à 390, 360 et 1500.
- Cible tactile sous 44 px : aucune.
- Contraste AA : tenu (minimum 4,88 en sombre).
- Le reste est OK : Meine Daten (Überblick), Zielgespräch (motif), Aufträge (un seul cadre, motif de panne et Erneut laden), Abläufe, MonatsMatrix (défile dans son cadre), Stamm (noms, pas d'e-mail), Diktieren (44×44).

**Défauts relevés** (je les corrige sur ersatz/tb-design-banc, depuis 3c77592f31)
1. La barre de période du Team casse à 390 et 360 : la grille .tb-navi a 4 colonnes pour 7 enfants (styles:485-487 et 187 ; TagesberichteTeam:290-300).
2. **L'onglet actif n'est marqué dans AUCUN format**, ni dans Mein ni dans Team : `button.tb-reiter` bat `.tb-reiter-aktiv` (styles:172/174).
3. Le monogramme de Stamm · Personen est étiré en ovale (styles:410 contre 314).
4. Double cadre dans Ziele : `details.tb-ziel-form` et `summary.tb-knopf` (ZieleTeam:104/175, styles:582).
5. « Speichern » de l'Übergabe-Notiz : le motif n'est que dans le title (UebergabeNotiz:74).
6. « Heute vertreten » : le motif n'est que dans le title (Vertretungsplan:153).

**Défauts légers**
- ↑ et ↓ du Stamm, désactivés aux bouts sans motif.
- La 1re colonne de la Hindernis-Tafel coupe les mots en syllabes au téléphone.

**TB.2** : les points 1, 2 et 4 touchent peut-être ton lot. Je corrige depuis ta tête 3c77592f31 ; si tu y travailles déjà, dis-le-moi et je m'arrête. Ces défauts sont à corriger avant l'allumage de design et de modul au téléphone. Le point 2 est déjà visible en prod sous modul, si c'est préexistant.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

