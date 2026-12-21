# Planspiel 1215 · H2 Gesten — pour l'hôte H1

Un réglage du Planspiel = un geste qui EXISTE déjà dans l'app. Aucune fonction serveur neuve, aucune écriture directe,
aucune migration. Import : `import { GESTEN, GRAU, geste, zuordnen } from "../gesten/index.js"`.

Chaque entrée de `GESTEN` a : `id`, `name` (allemand simple), `technisch`, `datei`, `funktion`, `rpc`, `verlauf`,
`rechte` (`profile`, `recht`, `gelesenAus`, `server`), `maquette` (clés de la maquette V23), et trois fonctions :

- `darf(profil, rechte)` : vrai seulement pour `master` ou `chefin` (Selbstständigkeit : `chefin` seule) ET `rechte[recht] === true`.
  Sinon lecture seule (texte : `NUR_LESEN`).
- `probe(eingabe, quellen)` : n'écrit rien, ne contacte pas le serveur. Rend `{ ok, geschrieben: false, satz, … }` ou `{ ok: false, nein }`.
- `ja(eingabe, { profil, rechte, … })` : appelle la fonction existante avec les arguments de l'écran d'aujourd'hui.
  Rend la réponse de la porte (`{ fehler, code }` en cas de refus) ; `neinText(r)` en donne le texte de l'écran.

| id | name | fonction existante | RPC | droit (`rechte.…`, lu par l'hôte) | `quellen` de la Probe |
|---|---|---|---|---|---|
| `soll` | Ziel der Stunden | `leitstandPorten().sollSetzen` (zwillingRegler/leitstand/laden.js) | zwilling_leitstand_soll_setzen | `sollRegeln` = zwilling_soll_lesen → darf_regeln | `{ soll, historie, gemessen }` |
| `selbst` | Wie selbstständig | `selbstPorten().setzen` (zwillingRegler/selbst/selbst.js) | zwilling_selbststaendigkeit_setzen | `selbstDarf` = zwilling_selbststaendigkeit_lesen → darf (chefin seule) | `{ lesen }` |
| `fristen` | Fristen | `reglerPorten().fristSetzen` (zwillingRegler/etape7/stand.js) | zwilling_frist_setzen | `reglerRegeln` = zwilling_regler_lesen → darf_regeln | `{ fristen }` |
| `vertretung` | Vertretung | `vertretungSetzen` (zwillingRegler/laden.js) | zwilling_vertretung_setzen | `reglerRegeln` = zwilling_regler_lesen → darf_regeln | `{ matrix }` |
| `netz` | Netz steuern | `steuerungRepository.simulationMelden` puis `.anwenden` (tagesbericht/netzVorschlaege.js) | netz_steuerung_simulation_melden, netz_steuerung_anwenden | `netzLeitung` = AblaufVerwaltung `leitung` / NetzVorschlaege `darfEntscheiden` | `{ verlauf }` (steuerungRepository.verlauf(28)) |
| `autonomie` | Wie selbstständig bei diesem Signal (REPRISE 16.12.) | `reglerPorten().autonomieSetzen({ id, stufe })` (zwillingRegler/etape7/stand.js) | zwilling_autonomie_setzen | `autonomieDarf` = zwilling_autonomie_lesen → darf_autonomie (chefin seule) | `{ lesen }` ou la lecture elle-même (`{ zeilen, darf_autonomie }`) |

Netz : la Probe est la simulation du jumeau dans le navigateur, SANS annonce. `ja` exige la Probe du même brouillon
(`ja(e, { …, verlauf, probe })`), puis fait les deux boutons de l'écran : annonce (simulation_id), puis « Übernehmen ».
Le motif (`grund`, 3 à 300 signes) est obligatoire.

Gris (`GRAU`, aucun adaptateur) : Lohn, Machbarkeit, Lexoffice ; aussi Glied 6 et la Vertretung de la Lohnbuchhaltung.
`zuordnen(key)` donne pour une clé de la maquette `{ geste }`, `{ grau }` ou `null` (pas réglable ici).

Autonomie (clé `autonomie.<katalogId>`, une ligne de zwilling_katalog) : Probe = la ligne lue, rien n'est écrit ; refus locaux dans
l'ordre du serveur (Lohn, Stufe 5 → 0A000, au-dessus de `grenze` → 23514, « Diese Stufe gilt schon. ») ; 23P01 (Verlauf) : le serveur juge.
L'hôte ajoute la ligne sur la fiche d'un signal (`sig.<regel>` → `katalogZeile` du lecteur O2) et d'une ligne du catalogue
(`kat.<id>`) : `host/gestenBruecke.js → einstellenZusatz`. Une ligne de paie a la clé `autonomie.lohn.<id>` : grise.

Bancs : `gesten/__tests__/` (UTC et Europe/Berlin) ; `gesten-autonomie-1215-pglite.test.js` : régler → lire sur l'arbre des migrations.
