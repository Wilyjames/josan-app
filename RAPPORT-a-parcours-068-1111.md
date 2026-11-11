ARRÊT : ordre du coordinateur (11.11, 02:30). Prochaine étape : Bücher par Abteilung, écritures Zahlen-Cockpit/Berichte, onglets Kosten & Erlöse, réouverture du mois.

# PARCOURS 068 — Geschäftsführung (chefin) · Lohn, Statistik, Dokumentation, Bücher (WIP, arrêt sur ordre)

Local seulement : build de prod, monde de banc PGlite (scripts/r33/boot-bank), Playwright réseau coupé hors 127.0.0.1 (`src/__tests__/parcours-068-1111/sonde.mjs`).

| id | gravité | écran et geste | obtenu → attendu | cause | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| F1 | MAJEUR | Controlling › Kostenmodell › Betrag « 1.234,50 » → Speichern | 1,23 € enregistré (« 12abc » → 12 €) → 1 234,50 € ; illisible refusé | src/modules/statistik/components/StatistikBereich.jsx:88 (`parseFloat(replace(",", "."))`) | l.23 importer `zahlAusDe` (lib/format.js) ; l.88 `const zahl = (s) => (clean(String(s)) === "" ? null : zahlAusDe(s));` | statistik | kosten-tausender.rouge.test.js |
| F2 | MAJEUR | Lohn (automatisch) › Nachweis › AZK-Korrektur « 7:30 » → buchen | champ en erreur mais bouton actif, +7 h buchées (Verlauf + cloche MA) → bouton grisé | src/modules/lohn/components/NachweisTab.jsx:578-622 (n'écoute pas `onGueltig` de ZahlFeld) | même ligne que `useState("")` du grund : `const [gueltig, setGueltig] = useState(true);` ; ZahlFeld `onGueltig={setGueltig}` ; `disabled={!stunden \|\| !gueltig \|\| …}` | lohn | azk-ungueltig.rouge.test.js |
| F3 | MAJEUR | AZK-Korrektur / AZK-Einstellungen / Sonderfall par la GF | auteur « Lohnbüro » au compte, au Verlauf, à la cloche → nom de la session | azk.js:55, azkEinstellungen.js:36, sonderfall.js:46 lisent `verlaufAkteur().person` (n'existe pas, lib/verlauf.js:200) | `.person` → `.name` (3 lignes) | lohn | lohn-akteur-name.rouge.test.js |
| F4 | mineur | Lohn-Monat › DATEV-Export sans Personalnummer | boîte « danger » (🗑, bouton rouge) → boîte neutre | src/lib/datevPersonalnr.js:121-123 (pas de `gefahr: false`, FrageHost.jsx:67) | ajouter `gefahr: false` à l'appel `frage` | lohn (lib) | datev-pnr-kein-loeschdialog.rouge.test.js |
| F5 | mineur | Dokumentation › Schwellen « 5.5 » Tage | accepté → refusé (jours entiers ; l'Euro garde ses centimes) | src/modules/dokumentation/regeln.js:63 | `\|\| (/Tage$/.test(s.id) && !Number.isInteger(n))` dans la condition | dokumentation | doku-schwellen-ganze-tage.rouge.test.js |

Preuve : les 5 correctifs appliqués temporairement → mes 8 tests verts (exit 0) et 173 bancs existants lisant ces fichiers verts (2411 tests, exit 0) ; correctifs retirés, aucun fichier existant modifié.

## Gestes joués sans faute
14 écrans de la zone au bureau (1366×768) et au téléphone (390×844) : pas d'écran blanc, pas d'erreur console, pas de débordement. Lohn-Monat CSV ; DATEV refuse avec motif ; Stundenlöhne (ZahlFeld lit « 1.234,50 », refuse « 12abc ») ; Dokumentation aperçu < 1 s + PDF (Lohn/Monat, Statistik/Jahr, Einsatzleitung/Woche) ; Verlauf CSV ; deux onglets Kostenmodell (aucune perte) ; hors ligne puis retour (saisie gardée, envoyée) ; horloge 30.11 23:50 et 01.12 00:30 (mois justes partout) ; clôture de novembre (motif + SCHLIESSEN) puis « geschlossen » identique Lohn/Monat & Statistik ; profils statistiker, fuhrpark, mitarbeiter : aucun menu Lohn, aucun montant.

## Décisions à prendre (pas de banc)
- « Link kopieren » copie /<vue>, mais la règle du 05.11 (lib/startAnsicht.js) ramène tout démarrage à l'accueil : le lien n'ouvre jamais l'écran.
- MonatsAbschluss.jsx:536 affiche toujours « 🏭 Werksreset ausgeführt: Monat geschlossen → offen » (règle, mais lu comme un fait).
- Monat & Statistik : « 🔒 Monat schließen — Öffnen in Lohn-Monat » est un texte, pas un lien (goto disponible).
- Monat & Statistik compte les Einsätze planés du mois entier (4, 30 h), le Lohn s'arrête à aujourd'hui (1, 7:30) : même libellé « Netto-Stunden ».

## Non joué (arrêt sur ordre)
Bücher par Abteilung en détail, Zahlen-Cockpit/Berichte gestes d'écriture, Kosten & Erlöse onglets, réouverture du mois.
