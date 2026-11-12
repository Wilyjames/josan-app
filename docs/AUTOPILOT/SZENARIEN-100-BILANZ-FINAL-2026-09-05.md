# BILAN FINAL DES CENT SCÉNARIOS — 05.09.2026

**Superviseur des Cent (Opus), à blanc.**
Ordre de le propriétaire du 05.09, 11 h 30, au-dessus de tout :
« tout ce qui reste se fait À BLANC, la correction ET la vérification, sur le
code et au banc, jamais sur l'application ».

Aucune sonde SCHIRM, aucun navigateur, aucun serveur local, aucune capture,
aucune comparaison à l'écran n'a été employée pour établir ce document.
La preuve d'une correction est **son banc vitest**, rien d'autre.

---

## 1. CE QUE CE DOCUMENT DIT, ET CE QU'IL NE DIT PAS

Les cent scénarios ont été **joués à l'écran** les 04 et 05.09 ; leurs verdicts
de terrain sont dans `docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-0{4,5}/<nr>.json`
(et les passages de confirmation dans les `<nr>.confirm.json` /
`<nr>.confirmation.json`). Quatre-vingt-neuf ont reçu un correctif, décrit dans
un `<nr>.fix.json`.

La **confirmation**, elle, ne se fait plus à l'écran. Elle se fait ici, et sa
règle est une seule phrase :

> **un correctif est confirmé quand un banc PROUVE ce qu'il prétend.**

Un banc qui reste vert quand on retire la ligne corrigée ne prouve pas la ligne.
Un `beweis` qui dit « eslint propre », « 853 tests verts » ou « data-testid posés
pour la sonde » n'est pas une preuve : le linter dirait la même chose demain, les
853 tests étaient verts avant, et la sonde ne sera pas rejouée.

Ce document sépare donc trois états, et jamais deux :

| état | ce que cela veut dire |
|---|---|
| **tenu** | un banc nomme le scénario ET mesure ce que le correctif prétend |
| **renforcé** | le banc d'origine ne tenait pas une ou plusieurs lignes de `repariert` ; un banc `agenten-hundert-<nr>-*` a été écrit ici pour les tenir |
| **sans preuve** | rien ne tient la ligne, et la raison est nommée |

---

## 2. LE TABLEAU DES CENT

Colonnes : numéro · titre · **verdict mesuré à l'écran** (le dernier lauf, avec
sa date ; « → conf. » = passage de confirmation) · correctif écrit (oui/non) ·
banc qui le tient · état du banc au 05.09.

Les bancs en **gras** sont ceux que ce passage a écrits (`agenten-hundert-*`).
Tous les chemins sont relatifs à `src/`, sans le suffixe `.test.js`.

| Nr | Titre | Verdict à l'écran | Corr. | Banc qui le tient | État |
|---|---|---|---|---|---|
| S01 | Der Kasten am Sonntagabend | ROUGE (05.09) | oui | `agenten-szenario-s01-der-kasten-am-sonntagabend` | vert |
| S02 | Das Tor der Bestaetigung (Vollmacht §3.4) | ROUGE (05.09) | oui | `modules/bestaetigung/agenten-szenario-S02-vollmacht-3-4` | vert |
| S03 | Der Kasten, der sich nach der Bestaetigung bewegt | ROUGE (05.09) | oui | `modules/antraege/agenten-szenario-s03-doppelt-am-selben-tag` | vert |
| S04 | Ist-Zeiten unter dem Regen | ROUGE (05.09) | oui | `modules/durchfuehrung/agenten-szenario-s04-die-differenz-in-klartext` | vert |
| S05 | Praesenz-Kontrolle : der Mann, der nicht kam | ROUGE (05.09) | oui | `modules/abwesenheit/agenten-szenario-s05-au-eingegangen-glocke` | vert |
| S06 | Der Leistungsnachweis, den der Kunde zurueckschickt | ROUGE (05.09) | oui | `modules/ln/agenten-szenario-S06-ln-zurueckgeschickt` **+ `agenten-hundert-s06-s13-s35-s60-vier-tueren-von-app-jsx`** | vert · renforcé |
| S07 | Stundenzettel und AZK: was der Monat mitnimmt | ROUGE (05.09) → conf. ROUGE | oui | `modules/lohn/agenten-szenario-s07-stundenzettel-spur-und-glocke` | vert |
| S08 | Der Mann ohne Satz und der Funktionszusatz | ROUGE (05.09) | oui | `modules/lohn/agenten-szenario-s08-ohne-satz-funktionszusatz` **+ `modules/lohn/agenten-hundert-s08-s24-die-zeile-sagt-woher-und-warum`** | vert · renforcé |
| S09 | Der Cent des Sonntagsabends (Zuschlaege kumuliert) | ROUGE (05.09) → conf. ROUGE | oui | `modules/lohn/agenten-szenario-S09-cent-sonntagabend` | vert |
| S10 | Der Vorschuss, der im September geschnitten wird | ROUGE (05.09) → conf. ROUGE | oui | `modules/antraege/agenten-phase2-antraege-entscheidung9-ein-vorschuss-pro-tag` | vert |
| S11 | Der Tankbeleg, der zur Lohnart 2000 wird | ROUGE (05.09) | oui | `modules/kraftstoff/agenten-phase2-kraftstoff-entscheidung-11-tuev-an-der-tuer` | vert |
| S12 | Die Klaerung, die die Freigabe anhaelt | ROUGE (05.09) | oui | `modules/lohn/agenten-szenario-S12-klaerung-haelt-freigabe` | vert |
| S13 | Ein geschlossener Monat, den man aufbrechen will | ROUGE (05.09) | oui | `modules/abschluss/agenten-szenario-s13-das-netz-vor-der-wiedereroeffnung` **+ `modules/diagnose/agenten-hundert-s13-der-rueckweg-hat-einen-knopf`** | vert · renforcé |
| S14 | Zwei DATEV-Dateien: das Buero und die Baustelle | ROUGE (05.09) → conf. ROUGE | oui | `modules/lohn/agenten-szenario-14-zwei-datev-tueren` | vert |
| S15 | Export unter Beschuss: Loeschung, Konkurrenz, Sprache | ROUGE (05.09) | oui | `agenten-szenario-s15-export-unter-beschuss` | vert |
| S16 | Eine Rechnung, eine Baustelle | VERT (05.09) | oui | `modules/ln/agenten-szenario-s16-rechnung-glocke` | vert |
| S17 | Der Ausfall, der Storno und das Defizit | ROUGE (05.09) | oui | `modules/notifications/agenten-szenario-s17-zwei-glocken-zwei-wahrheiten` **+ `agenten-hundert-s17-s33-die-zwei-schirme-die-nichts-sagten`** | vert · renforcé |
| S18 | Die Richtigstellung, die nichts loescht (garde n°158) | ROUGE (05.09) | oui | `modules/verlauf/agenten-szenario-s18-richtigstellung-porte` | vert |
| S19 | Das entzogene Recht mitten in der Lohnwoche | conf. ROUGE (05.09) | oui | `modules/antraege/agenten-szenario-s19-recht-entzogen-lohnwoche` | vert |
| S20 | Die Schicht auf der Monatsgrenze (30.09 → 01.10) | conf. ROUGE (05.09) | oui | `agenten-szenario-s20-monatsgrenze-geste-und-monatsleiste` | vert |
| S21 | Der neue Mann : von der Stammdaten bis zur ersten Schicht | conf. ROUGE (05.09) | oui | `modules/verwaltung/agenten-szenario-s21-der-neue-mann-tuer-und-sprache` | vert |
| S22 | Die Ablauf-Treppe : 60, 30, 7 Tage | ROUGE (05.09) → conf. ROUGE | oui | `modules/verwaltung/agenten-szenario-22-die-ablauf-treppe` | vert |
| S23 | Gruppenschulung « alle » | ROUGE (05.09) → conf. ROUGE | oui | `modules/verwaltung/agenten-szenario-s23-die-gruppenschulung-laeutet` | vert |
| S24 | Der abgelaufene Schein sperrt die Lohn-Freigabe | ROUGE (05.09) → conf. ROUGE | oui | `modules/lohn/agenten-szenario-s24-abgelaufener-schein-…` **+ `modules/lohn/agenten-hundert-s08-s24-die-zeile-sagt-woher-und-warum`** | vert · renforcé |
| S25 | Urlaub : Antrag am Sonntag, Freigabe am Montag | ROUGE (05.09) | oui | `modules/abwesenheit/agenten-szenario-s25-der-zweite-antrag-auf-denselben-tagen` | vert |
| S26 | Krank um 05:12 : die AU, die Mahnung, die Eskalation | VERT (04.09) | oui | `lib/agenten-szenario-s26-die-tuer-oeffnete-ins-leere` | vert |
| S27 | Übertrag und Verfall : der 30.03, der die Reste tötet | VERT (05.09) | non | — | *sans banc nommé* |
| S28 | Schichttausch : deux hommes, deux Schichten, un seul geste | SANS_MESURE (04.09) | oui | `agenten-szenario-s28-mitarbeiter-ohne-akte` | vert |
| S29 | Der Tausch, der entfällt | ROUGE (04.09) | oui | `modules/antraege/agenten-szenario-s29-der-tausch-der-entfaellt` | vert |
| S30 | Vorschuss : der 15., der schneidet, und die Lohnart 2000 | SANS_MESURE (04.09) | oui | `modules/antraege/agenten-szenario-s30-vorschuss-tor-und-monat` | vert |
| S31 | Ein Recht wird entzogen, während die Sitzung lebt | VERT (04.09) | oui | `agenten-szenario-s31-recht-entzogen-bei-lebender-sitzung` | vert |
| S32 | KEIN_PROFIL : der Unbekannte an der Tür | VERT (04.09) | oui | `lib/agenten-szenario-s32-die-liste-luegt-nicht` | vert |
| S33 | Der Austritt : was ein Abgang durch ALLE Module mitnimmt | SANS_MESURE (04.09) | oui | `modules/verwaltung/agenten-szenario-s33-austritt-kaskade` **+ `agenten-hundert-s17-s33-die-zwei-schirme-die-nichts-sagten`** | vert · renforcé |
| S34 | Der Abgang mitten im Monat : die Waisenzeile | VERT (04.09) | oui | `lib/agenten-szenario-s34-die-waisenzeile-behaelt-ihren-namen` | vert |
| S35 | Sonntagabend, 20:40 : die Tür des Plans sagt WARUM | VERT (04.09) | oui | `modules/verwaltung/agenten-szenario-s35-die-tuer-des-plans-sagt-warum` **+ `agenten-hundert-s06-s13-s35-s60-vier-tueren-von-app-jsx`** | vert · renforcé |
| S36 | Nebenläufigkeit : Freigabe et Erfassung dans la même seconde | ROUGE (05.09) | oui | `modules/abwesenheit/agenten-szenario-s36-ein-tag-zaehlt-nie-zweimal` | vert |
| S37 | Sonstiger Antrag : six langues, un trou de réseau | ROUGE (05.09) | oui | `modules/antraege/agenten-phase2-antraege-s37-enum-sonstige` (PGlite) | vert |
| S38 | Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND | ROUGE (05.09) | oui | `agenten-szenario-s38-die-matrix-der-stellvertretung` | vert |
| S39 | Das Medizinische ist löschbar | ROUGE (05.09) → conf. ROUGE | oui | `modules/verwaltung/agenten-szenario-s39-medizinisch-loeschbar` | vert |
| S40 | Der Monat schließt über den Männern : die Synthese | VERT (05.09) | oui | `modules/lohn/agenten-szenario-s40-tueren-am-richtigen-schirm` | vert |
| S41 | Acht Rotlichter am Sonntagabend | ROUGE (05.09) | oui | `agenten-szenario-s41-die-stumme-sperre-der-ausgabe` | vert |
| S42 | Die Übergabe im Regen: A → B und ein Fehlschlag | ROUGE (05.09) | oui | `modules/material/agenten-szenario-s42-die-uebergabe-im-regen` | vert |
| S43 | Verlust, Schaden und der Abzug am 2. des Monats | ROUGE (05.09) → conf. ROUGE | oui | `modules/material/agenten-szenario-s43-schaden-bleibt-im-bestand` **+ `modules/material/agenten-hundert-s43-der-radar-bleibt-wach`** | vert · renforcé |
| S44 | Der abgelaufene TÜV sagt nein bis an die Tanksäule | ROUGE (05.09) → conf. ROUGE | oui | `modules/fuhrpark/agenten-szenario-s44-der-tuev-sagt-nein-mit-datum` | vert |
| S45 | Kein Schein, keine Zuordnung | VERT (05.09) | oui | `modules/fuhrpark/agenten-phase2-fuhrpark-s45-das-entzogene-recht-beisst-am-netz` | vert |
| S46 | Das Auto geht, die Leiter bleibt | ROUGE (05.09) → conf. ROUGE | oui | `modules/fuhrpark/agenten-phase2-fuhrpark-s46-die-anfrage-nennt-ihr-fahrzeug` | vert |
| S47 | Der Vorschlag, der aus dem Plan geboren wird | ROUGE (05.09) → conf. ROUGE | oui | `modules/fahrgemeinschaft/agenten-szenario-s47-eine-tuer-ein-umweg` | vert |
| S48 | Der Fahrer verliert am Mittwoch seinen Schein | ROUGE (05.09) → conf. ROUGE | oui | `modules/fuhrpark/agenten-szenario-s48-der-schein-sagt-nein-mit-datum` | vert |
| S49 | Ausfall bezahlt: die Fahrt fällt, das Bett bleibt | ROUGE (05.09) | oui | `lib/agenten-szenario-49-die-woche-die-niemand-anlegen-konnte` | vert |
| S50 | 5 Uhr im Transporter: der Stepper und die genaue Adresse | ROUGE (05.09) | oui | `modules/kraftstoff/agenten-szenario-50-stepper-eintritt` | vert |
| S51 | Ein Beleg, zweimal eingereicht | ROUGE (05.09) | oui | `modules/dateien/agenten-szenario-s51-ein-beleg-zwei-dateien` | vert |
| S52 | Rückzahlung, Lohnart 2000 und der geschlossene Monat | ROUGE (05.09) | oui | `modules/kraftstoff/agenten-szenario-s52-abzug-im-geschlossenen-monat` | vert |
| S53 | Das Bett folgt dem Plan | ROUGE (05.09) | oui | `modules/unterkunft/agenten-szenario-s53-das-bett-folgt-dem-plan` **+ `modules/unterkunft/agenten-hundert-s53-s54-s98-…`** | vert · renforcé |
| S54 | Teilzahlung, Restsoll und das « je Kopf » ohne Nenner | ROUGE (05.09) | oui | `modules/unterkunft/agenten-szenario-s54-teilzahlung-restsoll-…` **+ `modules/unterkunft/agenten-hundert-s53-s54-s98-…`** | vert · renforcé |
| S55 | Die Glocke des Namenlosen | ROUGE (05.09) | oui | `modules/unterkunft/agenten-szenario-s55-glocke-des-namenlosen` | vert |
| S56 | Das Baustellen-Postfach im September | ROUGE (05.09) | oui | `modules/dateien/agenten-szenario-s56-die-falsch-einsortierte-datei` **+ `modules/dateien/agenten-hundert-s56-der-knopf-und-die-boxe`** | vert · renforcé |
| S57 | Offline im Tunnel Ost | ROUGE (04.09) → conf. VERT | oui | `lib/agenten-szenario-s57-der-tunnel-ohne-ende` | vert |
| S58 | Eine Rechnung, eine Baustelle | VERT (05.09) | oui | `agenten-szenario-s58-eine-rechnung-eine-baustelle` | vert |
| S59 | Das Defizit und das entzogene Recht | ROUGE (05.09) → conf. ROUGE | oui | `modules/statistik/agenten-phase2-lohn-s59-zwei-schloesser-und-fuenf-posten` | vert |
| S60 | Die ganze Woche KW38: vom Lager bis zur Bilanz | ROUGE (05.09) → conf. VERT | oui | `lib/agenten-szenario-s60-die-woche-mit-fuenf-kaesten` **+ `agenten-hundert-s06-s13-s35-s60-vier-tueren-von-app-jsx`** | vert · renforcé |
| S61 | Der Schichtfaden, der niemanden vergisst | ROUGE (04.09) → conf. VERT | oui | `modules/chat/agenten-szenario-s61-das-buero-schrieb-ohne-namen` | vert |
| S62 | Der Aushang, den drei nicht gelesen haben | VERT (05.09) | oui | `modules/anschlaege/agenten-szenario-s62-lesebestaetigung-fuer-angesprochene` | vert |
| S63 | Die Glocke des negativen Befunds | ROUGE (05.09) | oui | `modules/durchfuehrung/agenten-szenario-s63-glocke-des-negativen-befunds` | vert |
| S64 | Die Aufgabe, die eine Abteilung annimmt | ROUGE (05.09) | oui | `modules/koordination/agenten-szenario-s64-die-aufgabe-die-eine-abteilung-annimmt` | vert |
| S65 | Die Note, die einer Entscheidung folgt — nie umgekehrt | ROUGE (05.09) | oui | `modules/notation/agenten-szenario-s65-die-antwort-fand-nicht-zurueck` | vert |
| S66 | Eine Rechnung, eine Baustelle — und der Registerimport | ROUGE (05.09) | oui | `modules/ln/agenten-szenario-S66-die-woche-des-vorschlags` | vert |
| S67 | Der LN, der seine Datei mitbringt | ROUGE (05.09) | oui | `modules/ln/agenten-szenario-s67-ln-bringt-seine-datei` | vert |
| S68 | Das Datencenter prüft ein Dokument, das ablaufen wird | ROUGE (04.09) → conf. VERT | oui | `modules/datencenter/agenten-szenario-s68-dokumentpruefung-…` **+ `modules/datencenter/agenten-hundert-s68-die-pruefbox-ist-gebaut`** | vert · renforcé |
| S69 | Wer hat was getan — der Verlauf über sechs Sprachen | VERT (04.09) | oui | `modules/verlauf/agenten-szenario-s69-verlauf-zeitraum` | vert |
| S70 | Ein Türke, ein Pole, ein Rumäne — dieselbe Woche | ROUGE (05.09) | oui | `lib/agenten-szenario-s70-anmeldung-ohne-antwort` | vert |
| S71 | Der Kraftstoff-Faden in Echtzeit, und das Recht mitten drin | ROUGE (05.09) | oui | `modules/kraftstoff/agenten-szenario-s71-recht-mitten-drin` | vert |
| S72 | Ein Aushang, der sich ändert, und einer, der verschwindet | ROUGE (04.09) → conf. VERT | oui | `modules/anschlaege/agenten-szenario-s72-aushang-aendert-sich` | vert |
| S73 | Nichts klingelt zweimal — Push, Serverspiegel, Snooze | ROUGE (05.09) | oui | `modules/notifications/agenten-szenario-s73-die-zurueckgezogene-glocke-vergisst` | vert |
| S74 | Ein Ziel, das erreicht bleibt — und die Eskalation | ROUGE (05.09) | oui | `modules/koordination/agenten-szenario-s74-das-ziel-das-erreicht-bleibt` | vert |
| S75 | Das Barème, das sich ändert und die Vergangenheit nicht anfasst | VERT (05.09) | oui | `modules/notation/agenten-szenario-s75-erste-note-ohne-tuer` | vert |
| S76 | Rentabilität über vier Perioden | ROUGE (04.09) → conf. VERT | oui | `modules/statistik/agenten-szenario-s76-periode-ueberlebt-f5` | vert |
| S77 | Wenn eine Baustelle verschwindet — die Kaskade der Akten | ROUGE (05.09) | oui | `lib/agenten-phase2-kaskade-s77-was-draussen-ist-kommt-nicht-zurueck` | vert |
| S78 | Herkunft, Papierkorb und das Original | VERT (04.09) | non | — | *sans banc nommé* |
| S79 | Der Verlauf, der nichts vergisst — auch nicht den Irrtum | ROUGE (04.09) → conf. VERT | oui | `modules/abschluss/agenten-szenario-s79-die-tuer-zur-wiedereroeffnung` | vert |
| S80 | Der Sprachwechsel mitten im Satz | VERT (04.09) | non | — | *sans banc nommé* |
| S81 | Die Tür spricht sechs Sprachen | VERT (04.09) | non | — | *sans banc nommé* |
| S82 | Die tote Sitzung mitten in der Lohnrunde | VERT (04.09) | non | — | *sans banc nommé* |
| S83 | Ein Recht, das mitten in der Sitzung fällt | **ROUGE (04.09)** | **non** | mécanisme tenu par `agenten-szenario-s31-recht-entzogen-bei-lebender-sitzung` | vert, mais **pas de banc au nom de S83** |
| S84 | Profil wechseln, ohne sich zu verlieren | VERT (04.09) | non | — | *sans banc nommé* |
| S85 | Fünf Uhr morgens, kein Netz im Tunnel | ROUGE (04.09) → conf. VERT | oui | `components/agenten-szenario-s85-band-im-tunnel` | vert |
| S86 | Die Warteschlange gehört dem Konto, nicht dem Telefon | ROUGE (04.09) → conf. VERT | oui | `modules/diagnose/agenten-szenario-s86-warteschlange-konto` | vert |
| S87 | Die Kamera im Regen: QR, Material und Fahrzeug | **ANNULÉ (04.09)** | non | — | **non joué — décision du 05.09 : plus d'écran** |
| S88 | Der Service Worker wechselt den Boden unter der Hand | ROUGE (04.09) → conf. VERT (sur le mesurable) | oui | `modules/pwa/agenten-szenario-s88-neue-version-wartet` **+ `modules/pwa/agenten-hundert-s88-nichts-laedt-unter-den-fingern`** | vert · renforcé |
| S89 | Die Warteschlange spielt zurück, der Tunnel bricht mittendrin | ROUGE (05.09) | oui | `lib/agenten-szenario-s89-der-tunnel-bricht-mittendrin` | vert |
| S90 | Der Master legt den Schalter um, während sechs Sitzungen leben | VERT (05.09) | non | — | *sans banc nommé* |
| S91 | Ein ganzer Tag im Parallelmonde | VERT (05.09) | non | — | *sans banc nommé* |
| S92 | Zwei Besucher im Parallelmonde sehen sich | VERT (05.09) | non | — | *sans banc nommé* |
| S93 | Kein Foto der Demo kommt je ins Echte | ROUGE (05.09) | oui | `agenten-szenario-s93-die-spur-des-abgelehnten-fotos` | vert |
| S94 | Das gebaute Foto, die Platte voll, und die Blobs zuerst | ROUGE (05.09) | oui | `lib/agenten-szenario-94-wiederherstellung-glocke-und-abbruch` | vert |
| S95 | Der Knopf « Tabellen » : was er nimmt, was er niemals nimmt | ROUGE (05.09) | oui | `lib/agenten-szenario-s95-glocke-der-tabellen` | vert |
| S96 | Werksausgang: was sich einstellt bleibt | VERT (05.09) | oui | `modules/abschluss/agenten-szenario-s96-die-regel-des-schlosses` | vert |
| S97 | Zwei Hände auf derselben Zelle | ROUGE (05.09) | oui | `lib/agenten-szenario-s97-zwei-haende-auf-derselben-zelle` | vert |
| S98 | Dasselbe Bett, derselbe Antrag | ROUGE (05.09) | oui | `modules/unterkunft/agenten-szenario-s98-dasselbe-bett-sagt-sich` **+ `modules/unterkunft/agenten-hundert-s53-s54-s98-…`** | vert · renforcé |
| S99 | Der geschlossene Monat, überall zugleich | ROUGE (05.09) | oui | `agenten-szenario-99-monat-geschlossen-ueberall` | vert |
| S100 | Die ganze Nacht: Panne, Demo, Foto, Werksausgang | ROUGE (05.09) | oui | `lib/agenten-szenario-100-backup-spur` | vert |

**Comptes.** 100 scénarios · 89 correctifs (`<nr>.fix.json`, 19 le 04.09 et
70 le 05.09) · **89 scénarios sur 89 ont au moins un banc qui les nomme** ·
15 scénarios ont été **renforcés** ici par 9 bancs neufs (98 mesures) ·
1 scénario (**S87**) n'a jamais pu être joué · 10 scénarios verts à l'écran
n'ont aucun correctif et aucun banc portant leur numéro.

---

## 3. CE QUE CE PASSAGE A FAIT

### 3.1 Les 15 scénarios renforcés, et pourquoi

Le critère a été mécanique, jamais d'humeur : **une ligne de `repariert` dont le
`beweis` ne nomme aucun banc**. Le balayage des 89 `.fix.json` en a trouvé **58,
réparties sur 37 scénarios**. Elles se rangent en deux familles :

**(a) Corrections de SONDE (`scripts/v10/schirm/proben/*.mjs`) — 25 lignes.**
Ce sont de vrais faux rouges d'instrument, corrigés dans la sonde et non dans
l'application. Elles ne peuvent PAS recevoir de banc : elles ne touchent pas
`src/`. Et depuis la décision du 05.09 elles ne seront pas rejouées non plus.
Elles sont listées au § 5.1.

**(b) Corrections de `src/` sans banc — 33 lignes.**
Celles-là sont des lignes vivantes de l'application que rien ne retenait. Une
partie était en réalité couverte par un banc que le `beweis` ne nommait pas
(S12, S18, S55, S64, S96 : le `wo` désignait directement le fichier de banc) ;
restaient **15 scénarios** dont une correction d'ÉCRAN n'était tenue par rien.
**Neuf bancs neufs, 98 mesures**, ont été écrits pour elles :

| banc neuf | scénarios tenus | ce qu'il mesure |
|---|---|---|
| `modules/unterkunft/__tests__/agenten-hundert-s53-s54-s98-die-hauskarte-haelt-ihre-drei-zusagen` | S53 · S54 · S98 | le champ Betrag suit le MOIS choisi ; la colonne « Wer » nomme l'autre maison ; la colonne 🛏 Bett et sa puce « ⚠ n doppelt » — chacune lisant la MÊME autorité que le magasin (10 mesures) |
| `modules/pwa/__tests__/agenten-hundert-s88-nichts-laedt-unter-den-fingern` | S88 | une saisie en cours ARRÊTE le rechargement d'un chunk périmé, et le laisse repartir quand elle est finie ; l'écran du LN de Sakra déclare sa saisie ; le okLabel de la bascule change avec elle (10 mesures) |
| `__tests__/agenten-hundert-s06-s13-s35-s60-vier-tueren-von-app-jsx` | S06 · S13 · S35 · S60 | quatre corrections d'`App.jsx` dont le seul `beweis` était « eslint propre » : le dialogue de refus d'un LN nomme le Nachweis ; le renvoi vers System-Health ; la bascule du régime documentaire est une décision ; les trois commandes de la semaine ont un nom (15 mesures) |
| `modules/lohn/__tests__/agenten-hundert-s08-s24-die-zeile-sagt-woher-und-warum` | S08 · S24 | 16,50 € « eigen » et 16,50 € « global » ne se confondent plus ; `satzHerkunft.satz` **est** ce que `rateFor` paie ; le cadenas documentaire se lit sur la ligne, avec son motif (11 mesures) |
| `modules/material/__tests__/agenten-hundert-s43-der-radar-bleibt-wach` | S43 | 8 pièces, seuil 6, 3 cassées ⇒ 5 disponibles ⇒ **la cloche sonne** — le radar lit le DISPONIBLE, pas le patrimoine (6 mesures) |
| `modules/datencenter/__tests__/agenten-hundert-s68-die-pruefbox-ist-gebaut` | S68 | la boîte de Prüfung existe, le Datencenter l'ouvre sur la pièce RELUE, elle n'écrit que par ses deux crochets, et « prüfen » n'est pas « bearbeiten » (15 mesures) |
| `modules/dateien/__tests__/agenten-hundert-s56-der-knopf-und-die-boxe` | S56 | le bouton « ↪ verschieben » et son choix de Baustelle ; la boîte de suppression nomme fichier · date · auteur (11 mesures) |
| `modules/diagnose/__tests__/agenten-hundert-s13-der-rueckweg-hat-einen-knopf` | S13 | le SEUL chemin de retour après la réouverture d'un mois de paie : la photo se lit, le bouton n'existe que si elle existe, la question porte ses quatre repères (8 mesures) |
| `__tests__/agenten-hundert-s17-s33-die-zwei-schirme-die-nichts-sagten` | S17 · S33 | le message en morceaux se traduit morceau par morceau sans casser la branche plate ; les deux chips « ⚠ Fahrer fehlt » et « 🚪 Empfänger entfernt », avec leur motif (12 mesures) |

Aucun banc existant n'a été désarmé. Trois bancs voisins ont été rendus au vert
en corrigeant **le code**, jamais la mesure (§ 3.3).

### 3.2 Les clefs i18n de la phase 2 (digue n°337)

Quinze clefs manquaient dans les cinq langues au moment de la reprise. Elles ont
été posées dans `src/i18n.auto.js`, en tête de chaque bloc de langue :

`Bericht-Status geändert` · `Bericht-Anhang archiviert` ·
`Anfrage abgelehnt — TÜV abgelaufen` · `Anfrage blockiert — TÜV abgelaufen` ·
`Dein Bericht wurde gelesen` · `Meine Berichte` · `Berichte` ·
`BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO` · la phrase longue de la
Belegdifferenz · `Lohnabzug` · `ausgezahlt` · `laut Beleg` ·
`noch nicht geprüft` ·
`Zeilen ohne Lohn-Freigabe bleiben draußen. Die Datei nennt ihre Zahl.` ·
`Datei jetzt erstellen`.

Le vocabulaire de la maison a été suivi mot pour mot (`Lohnabzüge`, `geprüft`,
`Beleg`, `Bericht`, `TÜV abgelaufen`), jamais réinventé.
`i18n.coverage`, `i18n.logik`, `i18n.doublons` et `i18n.material-antraege` :
**32 mesures vertes**.

### 3.3 Trois rouges de la suite, réparés dans le CODE

La reprise a trouvé la suite complète à **3 rouges sur 17 556**. Aucun n'a été
réparé en assouplissant sa mesure :

1. **`agenten-datumfeld ③`** — `modules/lohn/components/KlaerungTab.jsx:19`.
   Le garde balaie tout `src/**.jsx` à la recherche d'une balise de date native
   et lit le **texte** de la source, commentaires compris. Un commentaire de la
   vague coupée **citait entre guillemets la balise qu'il interdit**.
   *Réparé* : la règle est dite en toutes lettres, sans la citer. Garde intact.
2. **`agenten-bauD-app-zusage ①`** — la boîte « Mitarbeiter entfernen? ».
   Neuf lignes de commentaire écrites **entre** `details:` et le mot
   d'irréversibilité poussaient celui-ci au-delà de la fenêtre de 900 signes que
   le garde lit. *Réparé* : le commentaire remonte au-dessus de la boîte ; la
   phrase « Dieser Schritt ist unwiderruflich. » reste où elle doit être.
   Fenêtre du garde **inchangée**.
3. **`n147 ⑪`** — `modules/notation/components/StellungnahmeBereich.jsx`.
   Un handler local s'appelait `vorschlagEntscheiden` — le nom d'une action du
   **magasin matériel** — et ouvrait `ereignisEntscheiden`. C'est l'ombrage de
   nom que le n°147 interdit depuis le défaut qui l'a fait naître.
   *Réparé* : le handler prend le nom de la porte qu'il ouvre vraiment.

### 3.4 État final

* `npx vitest run --no-file-parallelism --reporter=dot` :
  **1 342 fichiers, 17 654 mesures — TOUT VERT** (719 s).
  Point de départ de la reprise : 1 333 fichiers, 17 556 mesures, **3 rouges**.
* `npm run build` : **vert** (`✓ built`, service worker étampé).
* `npx eslint` sur les 13 fichiers touchés : **aucune remarque** (seule la note
  Babel « max of 500KB » sur `App.jsx`, qui n'est pas un défaut).
* Aucune sonde, aucun navigateur, aucun serveur, aucune capture.

---

## 4. LES MIGRATIONS QUI ATTENDENT LE GESTE DE LE PROPRIÉTAIRE

Trois fichiers sont **au dépôt et NON APPLIQUÉS**. Un fichier au dépôt n'est pas
un droit en base (leçon n°367) : c'est `scripts/v10/balayage/migrations-wache.mjs`
qui répondra à « appliquée ou pas ».

| fichier | ce qu'il fait | preuve |
|---|---|---|
| `supabase/migrations/20260905093000_s35_dokumentregel_serverseitig.sql` | ferme `app:stammdaten` côté serveur : un rôle qui déposerait le BLOB entier par REST ne peut plus changer `dokumentRegel` (résidu S35, `35.fix.json` `offen` ①) | banc PGlite en double application |
| `supabase/migrations/20260905130000_s37_sonstiger_antrag_typ_sonstige.sql` | ouvre `public.sonstiger_antrag_typ` à la valeur `'sonstige'` (défaut S37) | `modules/antraege/__tests__/agenten-phase2-antraege-s37-enum-sonstige` — PGlite, **double et triple** application, 10 mesures |
| `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql` | décision n°20 (contre la recommandation) : la ponctualité devient une PROPOSITION ; le retard ne fait plus descendre la note par trigger | banc PGlite en double application |

Tant qu'elles ne sont pas appliquées, **rien ne casse** : l'application se
comporte comme aujourd'hui. Aucune n'écrit de ligne, aucune n'accorde de droit
qu'elle ne nomme.

---

## 5. CE QUI RESTE OUVERT

### 5.1 Corrections d'instrument non rejouables — « non joué : décision du 05.09, plus d'écran »

Ces corrections portent sur les sondes SCHIRM, pas sur `src/`. Elles sont justes,
elles sont au dépôt, et elles ne seront **pas** vérifiées : la voie de l'écran est
fermée. Elles sont donc rendues telles quelles au prochain mesureur, si un jour
il y en a un.

S13 (acte 5-6) · S14 (acte 4) · S20 (sélecteurs de création) · S21 (dépôt sans
porteur ouvert) · S47 (chantier jamais choisi) · S48 (marquage ⛔ aplati) ·
S52 (§ 3, chemin du Kraftstoff) · S54 (mois du geste, sol du jour, « je Kopf »
sur la carte) · S55 (Wortlaut 168) · S64 (trois lectures fausses) · S66 (chevrons)
· S67 (attentes fixes → sondage) · S70 (les six langues sont un `<select>`) ·
S71 (Stepper atteignable) · S73 (bouton du formulaire) · S75 (boîte de
confirmation) · S86 (compteur « même à vide ») · S94 (écran Abschluss localisé) ·
S100 (toast lu trop tôt).

### 5.2 Ce qui n'a **jamais** pu être joué

* **S87 — « Die Kamera im Regen : QR, Material und Fahrzeug ».** Verdict
  `ANNULÉ` au 04.09 : la caméra d'un appareil réel n'est pas pilotable depuis la
  sonde, et le scénario n'a pas de moitié mesurable sans elle.
  **Non joué — décision du 05.09 : plus d'écran.** Aucun correctif, aucun banc.
* **Les gestes GLOBAUX** (S90 « le Master bascule pendant que six sessions
  vivent », S91-S92 « le monde parallèle ») ont été rendus VERTS le 05.09 mais
  sur des sessions simulées, pas sur six postes réels. Le réglage est global et
  l'application tourne en exploitation : un lauf complet aurait touché la
  maison. **Non rejouable — décision du 05.09.**
* **S26, bords (1) et (3)** : hors ligne puis retour d'un côté, la machine à
  années J+3/J+7/J+14 de l'autre — ni file d'attente pilotable ni horloge pilotée
  ne sont exposées à l'écran. La machine est verte au banc (S26 ⑮–⑲) ; l'écran
  est **annulé**.

### 5.3 Scénarios sans banc portant leur numéro

Dix scénarios sont **VERTS à l'écran**, n'ont reçu aucun correctif, et aucun banc
ne les cite par leur numéro : **S27, S78, S80, S81, S82, S84, S90, S91, S92** —
et **S83**, qui est le seul cas gênant.

**S83 (« Ein Recht, das mitten in der Sitzung fällt ») est le seul ROUGE des cent
sans correctif.** À lire son propre rendu, le mécanisme central *a* été prouvé à
l'écran (deux onglets, droit retiré à 08:12, « nur lesen » lu dans la session
vivante SANS F5, restitution à 08:30) ; le rouge porte sur des cellules
périphériques. Le mécanisme est par ailleurs tenu au banc par
`agenten-szenario-s31-recht-entzogen-bei-lebender-sitzung`, qui cite S83 dans son
texte. **Mais aucun banc ne porte le nom de S83, et son `.fix.json` n'existe
pas** : à trancher par le propriétaire — écrire le correctif, ou déclarer le rouge
périmé.

> **RÉGLÉ le 05.09 (phase 6).** le propriétaire a tranché par la **décision n° 17** : un
> seul droit `material`, qui ferme le Lager **et** la colonne Material du plan —
> le rouge de S83 perd sa prémisse et est **périmé**. Le banc qui porte son
> numéro existe désormais
> (`src/modules/verwaltung/__tests__/agenten-szenario-s83-ein-recht-das-mitten-in-der-sitzung-faellt.test.js`,
> 25 mesures) et son rendu aussi
> (`docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/83.fix.json`). Le banc
> **resserre** l'ancien attendu au lieu de le désarmer : là où le 04.09 attendait
> « le Lager reste ouvert », il exige le refus, motif nommé, aux quatre portes
> gardées du magasin. Une découverte à retenir : la « preuve centrale » du 04.09
> — lire « nur lesen » à 08:13 — **n'était pas différentielle** (ce bandeau
> dépend du domaine `plan`, pas de `material`, et était déjà affiché à 08:05).
> Le mécanisme reste vrai ; c'est l'instrument qui lisait le mauvais repère.

### 5.4 Les questions d'argent rendues à le propriétaire, non tranchées ici

Elles viennent des rendus de la phase 2 et restent entières :

1. **CSV du mois et Freigabe** (`modules/lohn/logic.js#csvMonat`) — le DATEV ne
   sort que ce qui est libéré (décision 1) ; le CSV du mois, non. Le filtrer
   obligerait à publier une ligne « Summe » que personne n'a décidée.
2. **Les quatre autres portes de sortie de la paie** (PDF, Excel, Verlauf MA) —
   même question, même raison.
3. **`rechnungZeitraumSetzen` / `…Zuruecksetzen`** — un mois de paie clos doit-il
   figer aussi la période de prestation d'une facture ? C'est de l'**erlös**, pas
   un coût : S59 ne le nomme pas.
4. **La cloche de clôture compte 7 personnes depuis la photo du chantier** ; le
   cahier S14 additionne 6 hommes de chantier + 1 du bureau, qui a sa propre
   clôture. Les fondre suppose une décision non prise.
5. **Aucun dépôt des fichiers de paie sortis** — la cloche compte ce que le
   journal a vu partir, pas ce que la maison a gardé.
6. ~~**Décision 9, sa portée réelle**~~ — **RÉGLÉ le 05.09 (phase 6).** La règle
   n'était pas trop étroite, elle était **inappliquée** : la fenêtre de 24 h ne
   se consultait que sous `if (!(a && a.id))`, et l'écran du Mitarbeiter porte un
   id de brouillon. La garde vit désormais **à la porte** `antragStellen`
   (`modules/antraege/repository.js:277`), par homme et par **jour civil de
   Berlin** (`offenerVorschussAmTag`, `timeline.js:364`), quel que soit
   l'appelant. Le rejeu par `id` est jugé EN PREMIER : un double clic rend
   toujours la demande déjà déposée, il ne produit jamais de refus.
7. ~~**S36, troisième ouverture**~~ — **RÉGLÉ le 05.09 (phase 6).** La garde du
   chevauchement descend de l'écran dans une **porte** :
   `modules/abwesenheit/repository.js#abwesenheitTor`, sérialisée sur
   `state:antraege`, qui **relit le magasin** (`sGet`) juste avant d'écrire et
   n'écrit jamais elle-même (`setAntraege` reste l'unique plume, n° 213). Aucune
   règle neuve : elle appelle `abwesenheitUeberschneidung` et
   `ueberschneidungVerdikt` (décision 15). L'écran garde son avertissement
   précoce ; il perd le dernier mot.
8. **S51, l'écart de 12,57 €** — il vit sur le Kraftstoff-Konto et est
   **affiché** dans les Rückzahlungen (décision 7) ; ouvrir une vraie ligne de
   Rückzahlung ferait exister la même dette deux fois.
9. **S46, les Kraftstoff-Anfragen d'un véhicule supprimé** restent orphelines :
   `fuhrparkRepository.loeschen` ne connaît pas `state:kraftstoff`.
10. **`lohnartKollisionen`** signale un faux doublon dès qu'on date un changement
    de taux (décision 3) : jeton ambre « Nummer doppelt vergeben » sur deux
    versions qui ne s'appliquent jamais le même jour. **Aucun euro ne bouge.**
11. **`lohnartFuerZuschlagName`** prend la PREMIÈRE règle du nom, pas celle en
    vigueur à la date. Sans effet aujourd'hui (c'est un repli).
12. **Décision n°23** — aucun mécanisme de langue par destinataire n'existe dans
    `src/modules/notifications/` : `meldeZuordnung` reste en allemand en dur.

---

## 6. CE QUI EST VRAI AU 05.09, EN UNE PHRASE

Les cent scénarios ont été joués à l'écran ; quatre-vingt-neuf ont reçu un
correctif ; **les quatre-vingt-neuf ont maintenant un banc qui les nomme**, et
quinze d'entre eux ont vu leur correction d'écran passer d'une promesse faite à
une sonde à une mesure qui rougit si on la retire. La suite complète et le build
sont verts. Trois migrations attendent un geste de le propriétaire. Un scénario — la
caméra — n'a jamais été joué et ne le sera pas.

*Établi à blanc, sans écran, le 05.09.2026.*

> **Suite du soir — phase 6 (05.09).** Trois des points laissés ouverts ci-dessus
> sont soldés, et le sont **dans le code, jamais dans la mesure** : S83 (§ 5.3,
> rouge périmé par la décision n° 17, banc nominatif écrit), la décision 9
> (§ 5.4 · 6, garde portée à la porte `antragStellen`) et S36 (§ 5.4 · 7, porte
> `abwesenheitTor` qui relit avant d'écrire). Le détail, les mesures et ce qui
> reste ouvert : `docs/AUTOPILOT/V10/PHASE6-BILAN-2026-09-05.md`.
