# RENDU · train11 (M3, branche m3/tb-train11, base 8db2be9d19 = la prod)

Deux demandes de la propriétaire (27.11.2026). Le visuel est sous la clé `tagesbericht:design` (`designFrueh` /
`designEigen` / `fach.navi`) ; CSS dans `src/styles/tagesbericht.js`, bloc « M3 · train11 », sous `.tb-modul[data-design]`,
jetons `--tbd-*` / `--tb-st*` (pastilles `tb-status-*`), `--fs-*`, `var(--jf)` ; aucun hex, `!important`, `z-index`, sticky.
**Aucune migration.** Aucune table ni fonction de paie, de congés, d'Abwesenheit, de Zeitbefund ni de Stundenzettel lue
ou écrite : « Urlaub » reste un libellé du Tagesbericht.

## Statuts (konstanten.js, clés du serveur)
Büro, Einsatz, Außendienst, Bereitschaft, Schulung, Homeoffice, Urlaub, Krank, **Frei**, **Feiertag**.
De la même nature que Urlaub / Krank / Schulung : **Feiertag** (ajouté au repli) et **Frei** (pas ajouté : hors de la
demande ; il compte déjà « saisi » sans texte).

## A1 · Mein › Tag (clé design)
- Urlaub, Krank, Schulung, Feiertag (`STATUS_KEIN_ARBEITSTAG`) : les Aufgaben, le Geplant du jour, « Seit deinem
  letzten Bericht » / Cockpit se replient. Une ligne à la couleur du statut : « Urlaub — kein Arbeitstag, kein Bericht
  nötig » (Schulung : « kein Bürotag »), « Bereits Geschriebenes bleibt gespeichert. » s'il y a du texte, et le lien
  « Trotzdem Bericht schreiben » (↔ « Felder wieder einklappen »). Rien n'est effacé ni envoyé : c'est un état d'écran,
  le brouillon garde tout. Un statut de travail (Büro …) rouvre ; une saisie proposée (40001) aussi.
- Clé AUS : la ligne prend la case du hinweis « keine Aufgaben » (aucune case d'enfant de plus) → mêmes useId, mêmes octets.
- **Le statut suffit (règle de tous, clé ou non)** : `tagErfasst` compte Urlaub, Krank, Frei (déjà) **et Schulung**
  (`STATUS_ERFASST_OHNE_TEXT`). Une Schulung sans tâche n'est plus « offen » dans les Kennzahlen, le Kalender, le Cockpit.
- **Serveur** : `tagesbericht_tag_schreiben` (dernière : 20261126100000) n'exige **aucune tâche** — un statut seul s'écrit.
  **Mais** `tagesbericht_tag_erfasst` (rappels, Stand, `tagesbericht_soll_tage`) et le marqueur `nachgetragen` ne comptent
  saisi que urlaub/krank/frei : **un jour Schulung sans texte reste « offen » côté serveur** (Erinnerung / Stand) tant
  qu'une migration n'ajoute pas `'schulung'` à `tagesbericht_tag_erfasst` (et, si voulu, aux deux lignes `v_war_erfasst` /
  `v_nach` de `tag_schreiben`). Non écrite ici (hors du mandat « migration seulement pour le week-end », et elle déplace
  le monde d'une vingtaine de bancs PGlite) : à décider.

## A2 · « Diese Woche » et vue KW (clé design)
- `kalenderZustand.wocheAnsicht` : chaque jour son vrai statut (pastille `tb-status-*`) et « erfasst » / « offen » /
  « kommt noch » ; « frei » seulement pour un week-end ou un férié non saisi. La somme compte la liste :
  « 4 von 4 Arbeitstagen erfasst · + 1 am Wochenende oder Feiertag · 12 Std. » (un jour posé Feiertag sort des
  Arbeitstage).
- Mise à jour immédiate : le TagEditor envoie le jour tel qu'il est saisi (`onLokal` : statut, heures, saisi) à la carte,
  seulement sous la clé ; mesuré dans le navigateur 300 ms après le tap Urlaub, avant l'envoi : « Fr 27.11. heute
  Urlaub ● erfasst ».
- Vue KW et colonne KW du Monat (clé AN) : `KwFortschritt` prend la même somme (« 4 / 4 Tage », « + 1 am Wochenende … »).
  Clé AUS : `wochenZahlen` d'hier.

## B · Écrire le week-end
- Vérifié : aucun refus nulle part. Serveur (`tagesbericht_tag_schreiben`, aucune garde isodow), démo, Mein › Tag,
  ‹ › (jour ± 1), KW, Monat, Diese Woche : Sa et So sont des boutons ouverts et saisissables. Ce que la GF voyait :
  « – frei » grisé pour tout jour non « erfasst » — c'est la carte qui mentait, pas un blocage.
- Règle inchangée : le week-end n'est jamais dans le Soll ni « offen » ; saisi, il dit « erfasst » avec ses heures et
  se compte à part (« + 1 am Wochenende »).
- **Migration : non** (le serveur accepte déjà le samedi et le dimanche).

## Empreintes remesurées (clé design AN seulement)
`kompakt-aus-empreintes`, deux cartes « saisie an… » : « mein tag / gestern / band » (Diese Woche : pastilles et somme)
et « mein monat » (colonne KW : le 16.11. de la démo est posé Feiertag). Note dans le fichier. Aucune empreinte « aus ».
Bancs adaptés pour la règle : `logic.test.js` (Schulung passe de « un statut seul ne suffit pas » à « saisi sans
texte ») ; `design8-miniwoche` (le vendredi posé Frei dit « erfasst » + pastille, « 2 von 5 »).

## Banc neuf : `src/modules/tagesbericht/__tests__/train11.test.jsx` (24 tests)
A1 (repli des 4 statuts, texte gardé, rien envoyé, Büro/Frei ouverts, clé AUS et lecture sans trace, statut seul =
saisi, serveur/démo sans tâche, feuille) · A2 (vrai statut, somme = liste, férié, rendu, `lokal`, KW AN/AUS) ·
B (démo écrit un samedi, aucune garde isodow dans la dernière `tag_schreiben`, hors Soll, Diese Woche, boutons ouverts).

## Bancs
`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles`
: 135 fichiers verts, 2813 tests verts, 1 ignoré (passage à 08:08Z, sur l’état final).

## Captures (`docs/tagesbericht/captures-train11/`, avant = 8db2be9d19, après = cette branche)
`tag-urlaub`, `tag-urlaub-offen` (après seulement), `diese-woche`, `tag-samstag`, `samstag-woche`, `kw-wochenende`, à
1440 (réduites de moitié) et 390, 128 couleurs ; démo `?demo=dispo`, Administrator, clés de la prod ; port 5319 (arrêté).
Le samedi 21.11. de la démo est déjà saisi (Bereitschaft 10:00–13:30) : la frappe dans l'éditeur riche fait tomber le
Chromium sans tête (avant comme après), le samedi est donc montré tel quel. Sonde : aucune page ne déborde.

droits : document de travail ; données de démo seulement ; aucun nom réel
