# Interrupteur `ln:offenbach_signal_1208` — LN Offenbach : cloche du retour signé, signal de sa confirmation, filet « LN der KW noch nicht erzeugt », import du Rechnungsausgang pour lnb

M3-LN, 08.12.2026 (branche `m3/ln-offenbach-signal-1208`, base production c7856fce90). Suite des audits du 07.12
(DIAGNOSTICS-CIRCUITS §B, AUDIT-CIRCUITS §C). `read_from["ln:offenbach_signal_1208"] = "an"` allume ; absente, `"AN"`,
`"aus"`, `true`… = AUS = la base à l'octet (prouvé par les bancs).

## Ce que la clé allume

1. **Cloche à l'arrivée d'un retour** (serveur). Migration `20261208003400_ln_offenbach_signal.sql` : déclencheur AFTER INSERT
   sur `ln_mail_eingang` (la ligne écrite par `ln_mail_eingang_ablegen`, appelée par la fonction de bord ln-mail). Cloche
   `ln_ruecklauf_eingegangen` « Rücklauf eingegangen — zuordnen » vers `dispo:lnb` (lnb + master), `wichtig`, ziel LN-Versand,
   quelle `ln-ruecklauf-eingang:<id>` (une par retour, même relu). Texte : numéros lus ou nom de la pièce, « Zuordnung
   vorgeschlagen » / « bitte zuordnen », « Absender unbekannt » ; jamais une adresse. Retirée quand le retour est
   confirmé ou verworfen.
2. **Signal à la confirmation** (serveur). Déclencheur AFTER UPDATE OF status : `ln_mail_eingang_erledigen(…, 'bestaetigt', LN)`
   (le geste de LnVersandSchirm après `dokumentAblage.rueckgabe`) émet `ln_ruecklauf_bestaetigt` « Rücklauf bestätigt — LN zur
   Abrechnung » (`info`, dispo:lnb), objet `ln-ruecklauf-ok:<id du LN>`. C'est un **fait du jumeau** : `tagesbericht_netz_lage`
   (glocken) et `netz_motor_fakt_da` (`glocke:`) le lisent sans autre pose.
3. **Import du Rechnungsausgang dans LN-Management › Rechnungen** (client). Le composant existant
   `src/modules/lohn/components/RechnungsausgangImport.jsx` (non réécrit) est monté sous la clé ; la garde client
   `darfImportieren` ajoute `lnb` à sa liste de repli sous la clé seulement. Le serveur l'accorde déjà : `rechnung.register.import`
   à `ln_manager` (20260912160000, instantané des droits de production) et l'écriture de `state:rechnreg` avec ce droit
   (20261103180000).

4. **Filet « LN der KW noch nicht erzeugt »** (serveur ; demande M3 du 08.12, corrigé après la revue du 08.12 — la naissance
   automatique des LN Büro est le lot `m3/ln-audit-fix-1208`, non touché ici). `ln_offenbach_ln_fehlt_kaesten` reprend la
   règle du jour du CLIENT : planifié (`tagGeplant`, marque « geplant » objet/tableau, true/1/"1"/"x"/"X"/nombre 1), une
   personne posée (`tagBesetzt` : gemeldet ou abgerechnet non vide), dû (`needsLn` : seul Storniert dispense, un Ausfall reste
   dû), appartenance `gehoertZuProjekt` (clean + minuscules : Projekt-Nr., A-Nr., titre du jour). Un jour est couvert par un LN
   né (`LNW-*` hors Papier, `lnProjekt`, ni archivé ni effacé) si `zeitraum.von ≤ jour ≤ coalesce(zeitraum.bis, von)` et,
   quand `zeitraum.einsatzTage` existe, si le jour y figure. `ln_offenbach_ln_fehlt_pruefen` : pour la semaine écoulée, une
   cloche `ln_kw_fehlt` « LN der KW <n> noch nicht erzeugt » (KW sans zéro, `wichtig`, ziel LN-Management) vers **dispo:lnb et
   dispo:chefin**, texte « <Projekt> · KW <n>/<année> · <Baustelle> · <k> Tag(e) ohne LN », une par Kasten et par KW ; à chaque
   passage, la KW écoulée et les 6 d'avant sont rejugées et les cloches ouvertes désormais couvertes sont retirées (jamais
   effacées). Exige aussi `ln:projekt_buero_1203 = "an"`. Tic `ln_offenbach_ln_fehlt_ticken()`, job pg_cron
   `ln-offenbach-ln-fehlt` `'30 5 * * 1'` (UTC : 06:30 Berlin en hiver, 07:30 en été — avant l'envoi ln-mail de 08:00), posé
   si pg_cron existe ; retiré par l'inverse. Lecture seule de `plan_wochen` (kopf non nul) / `plan_bloecke` / `schichten` /
   `schicht_zeilen`. La cloche d'arrivée d'un retour ne cite jamais le nom de la pièce (« Anhang ohne Nummer »).

5. **Circuit d'envoi visible** (client) : Projekte › LN-Versand › onglet « Verlauf », section « Stand je KW (versendet · Fehler ·
   wartet) » : par KW et par projet Büro, chaque LN avec son état — versendet (date), Fehler (code), läuft, wartet
   (« freigegeben, geht beim nächsten Termin raus » / « noch nicht freigegeben ») — lu dans ln_mail_versand / ln_mail_versand_ln
   (RLS : lnb, chefin, master) et les documents. `lnVersandStand.js` (pur), `LnVersandStandListe` dans `LnVersandSchirm.jsx` (classes .lnv-* de la
   carte, aucune couleur en dur). Captures 440 / 1280, clair / sombre : scène
   `src/modules/projekte/__tests__/browser/ln-versand-stand-1208.(html|jsx)`.

## Préparé en PROPOSITION (validation de la propriétaire)

- `src/lib/zwilling/drahtLnOffenbach1208.js` : **R39** `glocke:ln_ruecklauf_bestaetigt` *meldet* `ln_anforderung#3` (jumeau de R03)
  et **S109** *startet* `einsatz_zur_rechnung` (jumeau de S41). « offen » jusqu'au « Ja » de la Leitung
  (`tagesbericht_draht_entscheidungen`, plafond 1) ; niveau ≤ 1 : proposer, la GF décide ; aucun `schutz` des étapes
  contourné (einsatz_zur_rechnung#4 « kunde », #8 « unumkehrbar »).
- **Non encore accroché** (fichier neuf, importé par aucun fichier) : il reste à poser, avec la porte visuelle des écrans
  « Verbindungen » / propositions, une ligne dans `supabase/functions/netz-vorschlaege/index.ts` (catalogue :
  `drahtKatalogLnOffenbach(…, lnOffenbachSchalter(karte))`) et dans `netzVerbindungen.js` / `netzVorschlaege.js` (textes),
  puis **redéployer netz-vorschlaege**. La ligne actuelle du catalogue est figée par `t15bis-accroches.test.js` : la
  changer demande d'ajuster cette assertion avec son lot.
- `katalog.js` ENDE_FAKT `"ln_anforderung#3": "glocke:ln_ruecklauf_bestaetigt"` (et sa copie `netz_schritt_ende_katalog`) :
  seulement après le « Ja » à R39 (la règle n'y admet qu'un lien `meldet` validé).

## Mise en service

- **ln-mail n'est PAS à redéployer** : aucune ligne de la fonction de bord ne change ; tout est dans la base.
- Poser la migration (staging d'abord), puis `read_from["ln:offenbach_signal_1208"] = "an"`.
- Inverse : `supabase/rollback/20261208003400_ln_offenbach_signal_inverse.sql` (refuse 55000 sous la clé ; retire le job
  pg_cron, 2 déclencheurs et 7 fonctions ; les cloches émises restent ; aucun DELETE).

## Bancs

- `src/modules/projekte/lnVersand/__tests__/ln-offenbach-signal-1208-pglite.test.js` (serveur ; monde avec / sans la migration).
- `src/lib/zwilling/__tests__/ln-offenbach-draht-1208.test.js` (liens proposés, noyau netzLauf).
- `src/modules/ln/__tests__/ln-offenbach-rechnungsausgang-1208.test.jsx` (import pour lnb, montage).
- `src/modules/projekte/lnVersand/__tests__/ln-versand-stand-1208.test.jsx` (Stand je KW).

Paie : aucun lien. Aucune donnée réelle, aucun nom.
