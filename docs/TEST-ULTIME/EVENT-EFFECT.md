# TEST-ULTIME — EVENT TO EFFECT

| événement métier | geste écran | commande/handler | écriture | trigger/event | consommateur(s) | écran aval | preuve | état |
|---|---|---|---|---|---|---|---|---|

But : détecter la famille (iii) `déclencheur manquant`.

Un `useEffect` à l'ouverture d'un écran n'est pas automatiquement un déclencheur métier valable.

| Verwaltung crée une Schulung (Speichern) | `state:verwaltung.schulungen` | `kategorienAusDaten` (Schulungen→UP) | Nachweis ligne `UP` + damier + Lohnkosten ; Lohn-Monat chips/€ | JOUÉ 17.08 : P-TEST45-Schulung 12.08 → `Mi 12.08. UP 8 · 144,00 €` (TEST 45) |
| Date ajoutée à 🎌 FEIERTAGE (+ Feiertag) | `sd.zuschlaege.feiertage` | n223 : `kategorienAusDaten` émet la journée (Werktag, pas de jour travaillé) | Nachweis + Lohn-Monat + DATEV 1004 | JOUÉ 17.08 : 11.08 posé → 3 surfaces à 1143,00 € ; retiré → sol 0,00/88,00 |
| Antrag Urlaub/Krank genehmigt | `state:antraege` | `kategorienAusDaten` (Werktage) | mêmes 4 surfaces + règle n°64/n°104 via `kategorienLohn` | JOUÉ 17.08 : 3 Krank + 2 Urlaub de T14-MA-B (TEST 45 B1/B2) |
| Antrag genehmigt / Schulung / date 🎌 (mois QUELCONQUE) | découverte des mois `nachweis.js#kategorienVerlauf` (n225) | lecture pure (aucune écriture) | — | `maVerlauf` (module) · legacy `maWochen` · legacy `printLohnabrechnung` | Mitarbeiter-Verlauf (écran/CSV/PDF), Wochen-Verlauf legacy, Lohnabrechnung PDF | joué 17.08 : septembre découvert d'une Schulung seule (banc n225 KETTE) ; à l'écran, mois de fériés sans Einsatz visibles (144,00 € pièce sous sonde) — le déclencheur manquant de la famille (iii) n'existe pas ici : les surfaces recalculent à chaque rendu depuis les sources |
| Geste sur un réglage de paie (grille n°104, %-Sätze, Stundensätze, Pausen, Konfig, Zuschlag-Regeln, Feiertage — module ET legacy) | `logEreignis({domaene:"lohn", aktion, ref, vorher, nachher})` (n226 ; frappe libre via `spur` focus→blur) | écriture `state:eventlog` (sSeriell) | écran VERLAUF (`verlaufListe("lohn")`) : qui, quand, avant→après, sujet rendu (`ref`) | JOUÉ 17.08 (build Ces0J63c) : case Krank Vollzeit + « Standard » → 2 Einträge « bezahlt → unbezahlt » / « abweichend → Standard » ; le même filtre rendait 0 avant correctif. AVANT n226, ce déclencheur N'EXISTAIT PAS : 7 surcharges `urlaub:false` sans auteur (famille iii) |
| Le statut d'une Schicht ARRIVE sur l'un des 4 états d'annulation (Wortlaut 16.07) | Baustellen-Kasten → `select.st-sel` (carte du Wochenplan) | `App.jsx#setDay` → `stornoMeldungFaellig(alt,neu)` | `w.blocks[bi].days[d].status` (écriture D'ABORD, correction 06.08) | `meldeStorno` → `stornoNotifikationen` (+ `schichtStatusSpur` au Verlauf, + cascade FG) | `notificationsRepository.sende` (id déterministe MA×semaine×bloc×jour) → cloche du Mitarbeiter | Mitarbeiter → 🔔 : « Baustelle storniert · … Ausfall · unbezahlt … Grund: … » | JOUÉ 17.08 (n°234) : le déclencheur EXISTAIT mais ne s'allumait qu'à l'ENTRÉE dans la famille — `bezahlt → unbezahlt` ne l'atteignait pas. Corrigé et re-mesuré aux deux bouts : dialogue + message « Jetzt », badge 11 inchangé (remplacement, pas empilement) | `RÉSOLU` |
| Le statut d'une Schicht QUITTE la famille (elle a de nouveau lieu) | idem | `App.jsx#setDay` → `stornoAufgehoben(alt,neu)` | idem | `zieheStornoMeldungZurueck` → `hinfaelligeStornoNotifs` → `zurueckziehen` | cloche du Mitarbeiter (retrait) | l'entrée « Baustelle storniert » doit DISPARAÎTRE | **JOUÉ 17.08 ~23:25** (chunk `index-6CfVH45m.js`) : `Ausfallschicht unbezahlt` → VIDE sur P-TEST48-ZUSCHLAG (So 23.08.26) ⇒ l'annonce disparaît de la cloche de T14-MA-B, badge **11 → 10**, et le plan du Mitarbeiter réaffiche la Schicht `✓ bestätigt`. Retrait CHIRURGICAL : l'annonce sœur (P-TEST17-STORNO, autre jour) survit. Constat d'origine — annonce vivante 40 min après le retour à `geplant` — ne se reproduit plus | `RÉSOLU` |

| n°235 · un fait plus fort reprend un jour d'Urlaub déjà réservé | Verwaltung → décision Krank/Büro sur un jour déjà couvert par un Urlaub approuvé | `urlaubVerbuchen` a écrit `genommen += tage` À L'APPROBATION, puis plus rien ne repasse | `state:verwaltung#urlaubKonto.genommen` (compteur STOCKÉ) | **AUCUN** — le déclassement est calculé au RENDU du Nachweis (`einTagEineKategorie`), il ne remonte à personne | Urlaub-Verwaltung (tableau + fiche) et écran du Mitarbeiter | `MANQUANT → ÉCRIT (non déployé)` : les trois écrans lisent désormais `urlaubGenommenEffektiv(konto, belegteTageAusFakten(...))`, qui interroge l'autorité du Nachweis au lieu de croire le compteur. Re-mesure en production due — `RETEST-QUEUE` P1 |

| n°236 · un point de paie entre (ou sort) de la discussion Lohn ⇄ Einsatzleitung | Lohn → Klärung → `Fall anlegen` / `für Lohn freigeben` | `lohnKlaerungRepository.anlegen` … `#freigeben` | `state:lohnklaerung[].status` | **AUCUN vers la paie** avant le 18.08 — le statut ne remontait à personne | Lohn-Monat (ligne du mois) et Monatsabschluss | `MANQUANT → RÉSOLU (0b25208, déployé et re-mesuré le 18.08)` : les deux portes lisent `offeneFaelleImMonat`. Prod, chunk `index-FnGe9bZ7.js` — cas ouvert ⇒ `17 OFFEN` + bandeau nommant le Mitarbeiter ; libéré ⇒ `16 OFFEN`, bandeau retiré ; argent identique dans les deux sens |
| TEST 51 · le Lohnbüro pose une question à l'Einsatzleitung | Lohn → Klärung → `📨 Frage an Einsatzleitung` | `lohnKlaerungRepository.fragen` | `status = Frage gesendet` + `frageTs` | `melde({ an: "dispo:einsatzleiter", typ: "lohn_klaerung", ziel:{view:"plan"} })` | cloche de l'Einsatzleitung **et** section `KLÄRUNGEN DES LOHNBÜROS` du Durchführung-Board | `RÉSOLU` — joué 18.08 : notification unique pour un clic, âge `1 Min.`, bouton `Öffnen` présent (acquis du n°52 tenu) |
| TEST 51 · l'Einsatzleitung répond | Durchführung → `KLÄRUNGEN DES LOHNBÜROS` → `💬 Antworten` | `lohnKlaerungRepository.antworten` | `status = Antwort erhalten` + `antwortTs`/`antwortVon` | `melde({ an: "dispo:lohn", ziel:{view:"lohn"} })` | cloche du Lohn + le fil sur le cas | `RÉSOLU` — joué 18.08 : cloche Lohn `5 → 6`, âge `Jetzt`, et la section de l'Einsatzleitung se vide aussitôt |

| n°237 · la paie REFUSE une coupure carburant proposée | Lohn → Abzüge → `Ablehnen` + motif → `Ablehnung senden` | `kraftstoffRepository.lohnabzugAblehnen` | `S.lohnabzuege[].status = "abgelehnt"` + `abgelehntGrund` | `melde({ an: "dispo:kraftstoff" })` **SEUL** — rien vers `ma:`, aucun retrait de l'annonce en attente | cloche du Kraftstoff-Manager ✓ · **cloche du Mitarbeiter ✗** | `MANQUANT → RÉSOLU (n237, `75118a3`, déployé `index-CY8XYQjG.js` et RE-MESURÉ le 18.08)` : `melde({ an: "ma:"+maId, id: "ks-lohnabzug-ma:"+id, titel: "Kein Abzug vom Lohn" })`, MÊME id que la proposition ⇒ l'annonce « du wirst informiert » est REMPLACÉE, pas doublée. **Prouvé à l'écran** sur `dorian-hellmann` / 28,48 € : cloche « Kein Abzug vom Lohn … Die Differenz bleibt offen » (`Jetzt`), badge **6 → 6**, filtre `Alle` = **0** promesse / **1** issue ; compte `−28,48 €` et mois `88,00 € · −6,98 € · 81,02 €` inchangés |
| TEST 52 · le Kraftstoff propose une coupure sur salaire | Kraftstoff → Belege & Konten → `💶 Vom Lohn abziehen` | `kraftstoffRepository.lohnabzugVorschlagen` | `S.lohnabzuege[]` status `vorgeschlagen`, betrag = la dette du moment | `melde` vers `dispo:lohn` (« Lohnabzug prüfen ») **et** vers `ma:` (« Abzug vom Lohn vorgeschlagen … du wirst informiert ») | file de la Lohnbuchhaltung + cloche du Mitarbeiter | `RÉSOLU` — joué 18.08 : `⏳ LOHNABZUG VORGESCHLAGEN: 6,98 €` côté Kraftstoff, `1 OFFEN · 6,98 €` côté Lohn, et **aucun mouvement d'argent** (proposer ne coupe rien) |
| TEST 52 · la paie CONFIRME la coupure | Lohn → Abzüge → `💶 Abzug bestätigen` | `kraftstoffRepository.lohnabzugBestaetigen` | mouvement compensatoire `+betrag` sur le compte carburant **et** `status = bestaetigt` (lu par le Lohn-Monat) | `melde` vers `ma:` (« Vom Lohn abgezogen ») et vers `dispo:kraftstoff` (« Lohnabzug bestätigt ») | compte carburant à 0 · colonnes ABZÜGE/AUSZAHLUNG du mois · cloches des deux camps | `RÉSOLU` — joué 18.08 : `−6,98 € → 0,00 €`, mois `88,00 € → 81,02 €`, ligne `✓ ABGEZOGEN · Kraftstoff 01:07 · ✓ Lohnbuchhaltung 01:08` |
| n°239 · l'Einsatzleitung retourne une Präsenz-Kontrolle d'un mois **clos et payé** | Durchführung → Präsenz-Kontrolle → `↩ wieder öffnen` (ou `✓ Situation bestätigen`, `🔒 Kontrolle abschließen`, `Ist von/bis`, `🟢/🔴`) | `kontrolleRepository.setzen` — **`korrekturKontext` jamais appelé** ; `setIst`/`setAnwesen` — aucun repository du tout | `state:elkontrolle` écrasé · `state:ist`/`state:anwesen` écrits en silence | `logEreignis` sous le nom ORDINAIRE `kontrolle_<status>`, sans motif, sans `schichtDatum` — et **rien du tout** pour les Ist-Zeiten et la présence | écran Verlauf : indiscernable d'une réouverture dans un mois ouvert | `MANQUANT → RÉSOLU (n239, déployé `index-8kawEb7z.js`, RE-MESURÉ le 18.08)` : la garde vit dans `kontrolle.js#setzen`, l'écran la demande via `frage({ eingabe: { pflicht: true } })`, et les quatre portes sans repository passent par `korrekturFreigabe`. **Prouvé à l'écran** : boîte à motif obligatoire (`disabled` à vide), sonde `prompt`/`confirm` VIDE, `Abbrechen` n'écrit rien, et le Verlauf dit `korrektur nachtrag · bestaetigt → offen · 💬 motif · schichtDatum: 2026-08-20` — juste au-dessus de l'ancien `kontrolle offen` muet |
| TEST 54 · le Mitarbeiter DÉPOSE une demande de carburant | Mitarbeiter → Anträge → ⛽ Kraftstoff → assistant 5 pas → `⛽ Anfrage senden` | `kraftstoffRepository.einreichen` | `S.anfragen[]` statut `eingereicht`, `betragVorschlag` figé | `melde({ an: "dispo:kraftstoff", typ: "kraftstoff_anfrage", ziel: { view: "fuel" } })` | badge de la barre latérale `Kraftstoff` (∅ → `1`) · cloche de la Disposition · `ANFRAGEN — FREIGABE (0 → 1 offen)` | `RÉSOLU` — joué 18.08 : « Neue Kraftstoff-Anfrage — T14-MA-B — 8,62 € · **4 Min.** ». ⚠ **piège de mesure** : la ligne naît **repliée** dans le groupe `3× Neue Kraftstoff-Anfrage ▸` — non dépliée, la cloche paraît muette et le défaut paraît réel |
| TEST 54 · le Kraftstoff-Manager APPROUVE en changeant le montant | Kraftstoff → Leitstand → champ `Betrag €` → `✓ Annehmen` → motif → `✓ Annehmen & senden` | `kraftstoffRepository.annehmen({ betragFreigegeben, notiz })` | `betragFreigegeben` + `notiz` + statut `angenommen` ; transaction créée (Beleg dû) | `melde` vers `ma:` (montant, **écart ET motif**) **et** `meldeUeberwachung` vers `dispo:chefin` + `dispo:teamleiter` + `dispo:statistiker` | cloche du MA (**10 → 11**) · 3 cloches de surveillance (`Jetzt`) · cumul du mois `6,98 € → 13,98 €` · `Belege & Konten 1 → 2` · bandeau `🚨 2 Tankbeleg(e) FEHLEN` · **Wochen-Tabelle réécrite** (`53,9 · 4.3 · 7,00 € ⛽ AUS ANFRAGE`) | `RÉSOLU` — quatre destinataires et quatre effets d'écran mesurés au même geste. **Le déclencheur qui compte** : celui qui porte l'écart `-1,62 €` *avec son motif* jusqu'à l'homme amputé — sans lui, l'arbitrage serait muet tout en restant tracé côté gestionnaire |
| TEST 54 · le Kraftstoff-Manager REFUSE | Kraftstoff → Leitstand → `✕ Ablehnen` → motif → `✕ Ablehnen` | `kraftstoffRepository.ablehnen({ grund })` | statut `abgelehnt` + `grund` ; **aucun** `betragFreigegeben`, **aucune** transaction | `melde({ an: "ma:", typ: "kraftstoff_anfrage_abgelehnt" })` | cloche du MA (**11 → 12**) « Kraftstoff-Anfrage abgelehnt — Grund: … » · fiche `ABGELEHNT` + `Freigegeben —` des deux côtés · cumul du mois **inchangé** | `RÉSOLU` — joué 18.08 : le motif arrive **mot pour mot** dans la cloche de l'homme, et le mois ne bouge pas d'un centime |
| TEST 55 · le Mitarbeiter DEPOSE plusieurs justificatifs | Mitarbeiter → Anträge → ⛽ Kraftstoff → `📷 Beleg oder PDF hinzufügen` (multi) puis `📷 weiteren Beleg hinzufügen` → `Betrag €` → `Beleg senden` | `ocr.js#erkenneDateien` (lecture) puis `kraftstoffRepository.belegEinreichen` | `S.belege` (+ `dateien[3]`, `ocrTickets[4]`, `ocrBetrag 7,00`, `ocrNichtGelesen`), `file:<id>` ×3, `state:tankbelegzuordnung` ; `anfrage.status → beleg_erhalten` | `melde({an:"dispo:kraftstoff"})` « Tankbeleg eingereicht — bitte prüfen » **+** `notificationsRepository.zurueckziehen("beleg-fehlt:"+id)` | Kraftstoff-Manager ; `nachPhasen` | Leitstand → `🧾 Belege & Konten` → `BELEG ERHALTEN — PRÜFUNG` | joue le 18.08, `📎 Beleg 1/2/3` + 4 tickets a l'ecran du gestionnaire | **TENU** |
| TEST 55 · l'OCR ECHOUE sur un fichier | (aucun geste — effet de la lecture) | `ocr.js#erkenneDateien` → `ungeleseneDateien` | `beleg.ocrNichtGelesen` (**ecriture creee au n°242**) | aucun trigger : c'est une **lecture** que l'ecran doit faire | `logic.js#ocrLuecken` | `MeineAnfragen` **et** `LeitstandBelege` | avant n°242 : consommateur aval **INEXISTANT** — la valeur n'etait meme pas ecrite. Famille (ii) | **TENU depuis `d3d4a78`** |

## n°243 — geste → refus → étape manquante (TEST 56)

| geste écran | commande / handler | écriture | déclencheur | conséquence | écran aval |
|---|---|---|---|---|---|
| clic sur une carte Schicht non confirmée (étape ①) | `KraftstoffAnfrage#waehleSchicht` → `bestaetigungFehlt` | **AUCUNE** — c'est le point : le refus n'écrit rien | — | `setFehler(...)` + toast `warn` | message sous la liste : `Diese Schicht ist noch NICHT bestätigt — erst bestätigen, dann Kraftstoff anfragen.` |
| clic sur `✅ Zur Bestätigung — Meine Schichten` | `onZurBestaetigung({weekTag, block, tag})` → `KraftstoffBereich#onZuSchichten` → `MaAntraege#zurSchicht` | aucune | `setWi(idx)` + `setSchichtZiel({block, tag, t})` + `setTab("plan")` | la vue MA change d'onglet ET de semaine ET déplie la Schicht | Plan · KW 34 · `NICHT BESTÄTIGT · offen` · bouton `✓ Bestätigen` |
| `✓ Bestätigen` (l'étape manquante) | `bestaetigungRepository.antwort` | `state:conf2[TAG_Name].schichten[bKey]` | `spure("schicht_bestaetigt")` + `list()` → `setBestaetigungsTor` | `weekEinsaetze` cesse de poser `unbestaetigt`, `wirk.fuel` redevient vrai | la carte perd sa puce `⛔` et devient choisissable — **prouvé au banc (⑨), pas encore à l'écran** |

**Déclencheur qui manquait (famille iii)** : entre « la Schicht est non
confirmée » et « la règle du Bloc 17 s'exécute », il n'y avait **rien** — le
filtre `!e.wirk.fuel` retirait l'objet avant que la règle ne le voie.

## n°244 — l'annulation d'une Schicht et les deux actes qu'elle ne coupait pas

    geste          Einsatzleitung passe le jour a « Storniert »
      ↓
    ecriture       `D.status = "Storniert"` dans le bloc du plan (`state:plan…`)
      ↓
    lecture        `lib/woche.js#weekEinsaetze` — pose `e.status` et `e.wirk`
                   (`zaehlt:false`), MAIS NE FILTRE RIEN : « c'est au LECTEUR
                   de trier » (woche.js l. 444)
      ↓
    consommateurs  ① Plan du MA .......... `geplanteSchicht` → refuse (n°184)
                   ② Kraftstoff .......... `schichtWaehlbar` → exclut (n°243)
                   ③ Check-in ............ **AUCUN LECTEUR** → offrait
                   ④ Schicht-Tausch ...... **AUCUN LECTEUR** → offrait
      ↓
    ecran aval     ③ `📍 Ich bin vor Ort` sur un jour que personne ne travaille
                   → `checkinBuchen` → `puenktlichkeitBuchen` → note → LN → paie

**Ce que le chemin apprend.** Ici l'evenement ARRIVE bien jusqu'aux quatre
consommateurs — la donnee est la, sur l'objet, correcte. Ce n'est donc **pas**
la famille (iii) : rien ne manque au declenchement. C'est la famille **(ii)** —
deux consommateurs recevaient le fait et ne le lisaient pas. La difference
compte pour le remede : il n'y avait pas un appel a ajouter quelque part, mais
une **question a poser** dans deux `filter`.

Depuis le n°244, ③ et ④ passent par `schichtFindetStatt`, qui delegue a
`niemandVorOrt` — et le chemin se referme au meme endroit que ① et ②.

**Reste ouvert** (ligne P3 de la file, elargie ce tick) : ③ et ④ gardent leur
regle **a l'ecran seulement**. `checkinBuchen` ne relit pas le plan, exactement
comme `kraftstoffRepository.einreichen`. La decision « regle de magasin ou
regle d'ecran » couvre desormais ces TROIS portes.

---

## §4.3 BELEGVERLUST — geste d'ecran → commande → ecriture → consommateurs (n°248)

Chasse a la famille (iii) : la regle etait juste, elle etait meme dedoublonnee
expres (Wortlaut 136), et **rien ne l'appelait quand le fait arrivait**.

Chemin **AVANT** le 18.08 :

```
[geste d'ecran]            ABSENT       <-- le maillon manquant
       |
commande   repository.js#belegverlustErfassen   (ecrite, gardee, tracee)
       |
regle      plausibilitaet.js#belegverlustPruefung (§4.3, limite + profil + motif du refus)
       |
ecriture   fuelreq.belegverluste[] + anfrage.belegVerlust = true + logEreignis
       |
consommateurs
       |-- logic.js#belegFehlt              -> badge + Mahnungen s'arretent
       |-- logic.js#belegFehltSeitTagen     -> « BELEG FEHLT SEIT n TAGEN »
       |-- KraftstoffLeitstand#ohneBeleg    -> bandeau rouge « n Tankbeleg(e) FEHLEN »
       |-- logic.js#stornoKandidaten        -> « perte reconnue : autre regime »
       +-- Verlauf §4.3 (qui, quand, pourquoi)  <-- NE RECEVAIT RIEN :
                                                    leitstand() ne rapportait pas
                                                    `belegverluste`
```

Chemin **APRES** :

```
LeitstandBelege.jsx#TransaktionsKarte  « 🚫 Beleg verloren » + motif obligatoire
       |  (profils kraftstoff/master ; le repository regarde le role de toute facon)
hooks.js#useLeitstand.belegverlustErfassen   (akteur, rolle) — meme signature
       |                                      que vorschussFehlend
repository.js#belegverlustErfassen  ->  plausibilitaet.js#belegverlustPruefung
       |
repository.js#leitstand()  rapporte desormais `belegverluste`
       |
les CINQ consommateurs ci-dessus, dont le Verlauf, tous mesures a l'ecran
le 18.08 sur `index-BuWM6pTz.js`.
```

**Lecon generale, deja vue au n°247 et confirmee ici** : une commande metier
exportee par un repository n'est pas un chemin. Le balayage utile ne cherche
pas un fichier, il cherche le motif — *une commande sans appelant d'ecran*.
Sur la facade Kraftstoff il en restait **deux** : `belegverlustErfassen`
(corrige) et `belegErgaenzen` (ligne P2 de la file).

**Corollaire** : `leitstand()` est le goulot de TOUT ce que cet ecran peut
dire. Exposer l'action sans elargir le modele de lecture aurait donne une
perte enregistree mais muette — le motif de « garde-fou qui cache le manque »,
retourne : ici c'est le modele de lecture qui cachait le fait.


### n°249 — le geste « j ai retrouve mon ticket » n avait aucun handler

`MeineAnfragen#kf-belegok` (l ecran ou le MA relit son Beleg depose) -> **RIEN** : aucun bouton, aucun handler,
aucune entree de hook. La commande `kraftstoffRepository.belegErgaenzen` existait au bout de la chaine, mais rien
ne partait vers elle. Chemin complet apres correctif, mesure en production le 18.08 :

`➕ Beleg nachreichen` (geste) -> `BelegNachreichen#senden` -> `saveFile(uid)` (I/O fichier) ->
`useKraftstoff#belegErgaenzen` (porte du hook, akteur = nom du MA) -> `kraftstoffRepository.belegErgaenzen` ->
ecriture `state:fuelreq` -> **trois effets aval, tous constates a l ecran** :
  ① `invalidateQueries([kraftstoff])` -> l ecran du MA rend la piece de plus (`📎 4`, puis `📎 5`) ;
  ② `melde(dispo:kraftstoff, tankbeleg_ergaenzt)` -> la Pruefung du gestionnaire montre la piece **et** son doute OCR
     (`⚠️ 2 Datei(en) ohne lesbaren Betrag … P-N249-zweiter-beleg.pdf`) — un dossier qui change pendant qu il decide
     doit se dire, meme raison que le n°242 ;
  ③ `melde(ma:<id>, tankbeleg_korrektur)` **seulement si l euro bouge** (`delta !== 0`) — au geste joue, 0 € declare,
     donc **aucune** notification inutile : le silence est ici la bonne reponse.

⚠ Ce que la mesure a ajoute a la lecon du n°248 : ouvrir la porte ne suffit pas, il faut verifier ce que le nouvel
ecrivain fait aux LECTEURS deja en place. Ici `ocrLuecken` changeait de regime en silence (voir IMPACT-GRAPH).

---

## `📎 LN hochladen` — LE CHEMIN COMPLET, MESURE LE 19.08 (RETEST P1 n°262)

Geste ecran : `Baustellen-Postfach ▸ <Kasten> ▸ DOKUMENT HINZUFUEGEN ▸ ✅ Leistungsnachweis ▸ 📎 LN hochladen`
  -> `BaustellenPostfach.jsx#addLn(file)`
  -> **GARDE d abord** : `zielBefund(...)` -> `ziele` ; si `ziele.length === 0`, `toast(keinZielWort(), "warn")`
     et **retour AVANT `prepFile`/`saveFile`** — donc aucun blob, aucun rec, aucune requete d ecriture.
     Mesure : deux depots refuses sur `T12-C` = **939 GET 200, zero POST/PATCH** sur `/rest/v1`.
  -> si `ziele` non vide : `prepFile(file, 1600)` + `uid()` + `saveFile(fileId, pf)` (`lib/files.js`, base64 dans `app_state`)
  -> pour CHAQUE cible :
     ① `lnManagementRepository.lnHochladen({key: "<weekTag>|<bi>|<jour>", fileId, fname, akteur, baustelle, von, bis, tage})`
        -> `state:ln` recoit le `rec` **et** `state:eventlog` recoit `datei_hochgeladen`
        -> **effet aval 1** : volet `LEISTUNGSNACHWEISE & RECHNUNG` du dossier — `postfachLn` lit `lnState[key]`
           et rend `LN ✓`, `📎 öffnen` (ouvre le blob dans un `iframe blob:`) et `ZUGEORDNET VON <nom · date>` ;
           le chip `OHNE LN` decroit (`1 → 0` a la mesure).
     ② `lnManagementRepository.boxManuellZuordnen({...})` -> la box porte son Leistungszeitraum.
     ③ `updateWeek(z.wi, ...)` -> `week.blocks[bi].days[d].ln = "X"`
        -> **effet aval 2** : `Wochenplan` — pastille `wm-tick` prend la classe `on` sur **le seul jour vise**.
  -> `setLnState(await sGet("state:ln", {}))` -> le volet du dossier se rafraichit sans rechargement.

Chemin INVERSE, prouve le meme jour : `🗑 LN entfernen` -> `frage(...)` -> `dateiLoeschen` par cle
  -> `sSet("file:"+fileId, null)` (le blob est rendu) + le `rec` **survit** avec `fileId: null`
  -> `updateWeek` remet `days[d].ln = ""` -> les deux ecrans reviennent au sol,
  **sauf** `ZUGEORDNET VON` qui garde nom+date : c est l audit voulu (Wortlaut 24.07), pas un residu.

⚠ Lecon d instrument : le bouton d upload n est PAS `disabled` quand la cible est vide. Lire l ecran
(`🎯 0 BAUSTELLE` + motif) prouve l intention ; seul le depot REEL prouve que la garde tient. La difference
entre les deux, ici, valait la moitie du tick.

## Refus d'une remise au Einsatzort → l'état du matériel remonte au stock (établi le 19.08, à l'écran)

Chaîne mesurée aux deux bouts, sur un semis `P-*` joué puis effacé (`index-BMIaj4gX.js`) :

`MITARBEITER-ANSICHT ▸ <homme> ▸ Material ▸ ÜBERGABE AM EINSATZORT BESTÄTIGEN` (geste `✗ Ablehnen`,
`<select>` d'état + `Mängel beschreiben` obligatoire dès `defekt`/`beschaedigt`)
→ `MaterialMaBereich.jsx` (bouton `✗ Ablehnen`, `frage()` « Ja, komplett ablehnen »)
→ `materialRepository.uebergabeBestaetigen(id, maName, { zustand, notiz, maengel, annahme: "abgelehnt" })`
→ ÉCRITURE : l'Ausgabe d'origine reçoit `annahme: "abgelehnt"` + `empfangZustand` **et** un mouvement
   compensatoire `typ: "rueckgabe"` naît avec `zustand: (zs === "defekt" || zs === "beschaedigt")
   ? "defekt" : "einsatzbereit"` (repository.js l. 357)
→ ÉVÉNEMENTS : `materialMelden(...)` (`state:notifv2`) et `logEreignis({domaene:"material",
   aktion:"annahme_abgelehnt"})` (`state:eventlog` + `eventlog_archiv`) — les quatre écritures ont été
   vues au réseau
→ CONSOMMATEURS PROUVÉS À L'ÉCRAN : `MEIN VERLAUF` de l'homme (`Zustand: defekt`) · `Material-QR ▸ Journal`
   (`defekt`, Ausgabe marquée `ANNAHME ABGELEHNT`) · `artikelStand` → `lagerInventar` →
   `Material ▸ Bestand & Radar` (`DEFEKT 1`, `VERFÜGBAR 3`).

**Ce que cette entrée ferme** : le déclencheur EXISTE et il est appelé au bon moment — ce n'est pas une
famille (iii). L'état saisi au refus atteint le stock sans être remplacé par un défaut de repli.

**Ce qu'elle ouvre** : la porte SŒUR — `MaterialAktionSheet ▸ ↩ Zurücknehmen` — accepte `defekt` **sans**
exiger de `Mängel`, là où `uebergabeBestaetigen` lève « Mängel beschreiben — was genau ist
defekt/beschädigt? ». Deux portes, une seule exigence : à surveiller (non nommé défaut ce tick, aucune
clause du Wortlaut n'a encore été lue sur ce point).

| **l'Einsatz est terminé et du matériel est encore dehors** | aucun geste : la sentinelle est montée dans le shell Dispo (`App.jsx` l. 1531) et se déclenche à l'ouverture de l'app | `MaterialWaechter` → `offeneRueckgaben` (`ueberfaellig = baustelleEnde(weeks, baustelle) < now`) → `traegerAnteile` → `rueckgabeFaelligNotifikationen` | `notificationsRepository.sendeAlle` sur `state:notifv2`, ids déterministes `material-rg-faellig:<artikel>:<baustelle>:ma:<maId>` (un par porteur) et `…:dispo` | émission au montage, remplacement si le texte change (`meldungUnveraendert` garde l'âge), **retrait** de l'ancien id global `…:ma` (`zurueckziehen`, §11.1) | cloche de CHAQUE porteur (`an:"ma:<id>"`, livraison par `wirdGeliefert`) + cloche `dispo:material` | `Mitarbeiter-Ansicht ▸ <MA> ▸ 🔔` et cloche de la Disposition | **n°265, 19.08** : semis `2 · T14-MA-B` + `1 · T14-MA-C` sur `T10-BAU-CONFIRM` (terminée le 16.08) → `ÜBERFÄLLIG 0 → 1` et **une relance par porteur, chacune avec SA quantité** ; le storno de la position, re-joué, ne crée pas de doublon | **PROUVÉ DANS LES DEUX SENS** — l'ALLER par le `n°265` (une relance par porteur, chacune avec SA quantité) ; le **RETOUR** par le `n°266` (`raeumeAuf` + `hinfaelligeMeldungIds` : la relance vit tant que la règle la rééméttrait), mesuré sur **les TROIS destinataires** — Dispo `78→77`, T14-MA-B `13→12`, T14-MA-C `7→6` (le 3ᵉ le 19.08 04:36, chunk `index-BnEeSyBk.js`) |

| **le Tankbeleg manquant arrive enfin** (la SORTIE de la sentinelle carburant) | ① le Mitarbeiter dépose son justificatif : `Anträge ▸ ⛽ Meine Anfragen ▸ 📷 Beleg oder PDF hinzufügen` + `Betrag` + `Beleg senden` — ② **aucun geste** pour la sortie elle-même : `KraftstoffWaechter` est monté dans le shell Dispo (`App.jsx` l. 1538) et son effet rejoue à chaque ouverture | ① `kraftstoffRepository.belegEinreichen` → Beleg `fehlt → eingereicht`, Anfrage `angenommen → beleg_erhalten` — ② l'effet recalcule `soll` par `belegFehlt` / `belegFehltSeitTagen` / `MAHN_STUFEN` puis appelle `notificationsRepository.raeumeAuf({praefix:"ks-beleg-mahnung:", typen:["tankbeleg_mahnung"], sollIds})` | ① `state:fuelreq` (+ retrait de `beleg-fehlt:<belegId>` s'il existe) — ② `hinfaelligeMeldungIds` → `zurueckziehenAlle` sur `state:notifv2` | **le déclencheur EST le montage du shell Dispo** — c'est la limite honnête : tant que personne n'ouvre le cockpit, la relance obsolète reste dans la cloche du MA. Le dépôt du Beleg, à lui seul, ne la retire pas (il ne retire que `beleg-fehlt:`) | cloche du Mitarbeiter (`an:"ma:<maId>"`), et à 14 j `dispo:kraftstoff` | `INFOS` de la cloche MA · Leitstand `FREIGEGEBEN — BELEG FEHLT` / `BELEG ERHALTEN — PRÜFUNG` | **JOUÉ 19.08 05:00** (`index-BnEeSyBk.js`, semis `P-N266K`) : `INFOS` **2× → 1×**, cloche **39 → 37**, la sœur `…BELEG-2:3` survit ; `state:notifv2` inchangé au 2ᵉ passage (**v768**) ; argent immobile (`0,00 €`, `verbuchtDifferenz: 0`) | `PROUVÉ` — avec la réserve du déclencheur nommée ci-dessus |

| **un Mitarbeiter prend du matériel au Lager** (et l'avis qui en découle) | `Material-QR ▸ 📦 Artikel ▸ Ausgabe` (Disposition), ou le scan QR côté MA | `materialRepository.bewegungBuchen` — émission **au moment du geste** | mouvement dans `state:material` + avis `Material übernommen` dans `state:notifv2` | **aucun** : producteur d'ÉVÉNEMENT, pas sentinelle — personne ne repasse jamais devant le fait | cloche du porteur (`an:"ma:<id>"`) ; `meinMaterial` → `NOCH BEI MIR` | `Mitarbeiter-Ansicht ▸ <MA> ▸ 🔔` **et** `▸ 📦 MEIN MATERIAL` | **19.08 04:38, T14-MA-C** : cloche = `2× Material übernommen · FINALTEST Funkgerät · 1 Stück · T10-BAU-CONFIRM — bitte Rückgabe im Blick behalten`, comptés dans `ZU ERLEDIGEN` ; **même homme, même instant** : `NOCH BEI MIR (0)`, `0 Teile bei dir`, « ✓ Alles zurückgegeben » ; `MEIN VERLAUF (4)` = les DEUX remises `⊘ storniert` (03:25→03:27, 03:39→03:41) | ⚠ **PROUVÉ à l'ALLER, LE RETOUR MANQUE** — l'`Ausgabe storniert` (et sans doute la restitution normale) ne retire pas l'avis : **famille (iii), une porte plus loin que le `n°266`**, qui n'a donné la sortie qu'aux sentinelles. Inscrit en `RETEST-QUEUE` `P2`, à trancher à l'écran |

| **la TÜV d'un véhicule est repoussée** (et la relance qui doit se retirer) | `Fuhrpark ▸ Fahrzeugliste ▸ ✎ Bearbeiten ▸ TÜV bis ▸ Speichern` | `fuhrparkRepository` (écriture du véhicule) → la dépendance `[fp.fahrzeuge]` de `FuhrparkWaechter` change | `fahrzeug.tuevBis` dans le store Fuhrpark ; le `soll` recalculé par `tuevMeldungStufen` perd les 3 étages du véhicule | `FuhrparkWaechter` → `notificationsRepository.raeumeAuf({praefix:"fz-tuev:", typen:["fz_tuev"], sollIds})` → `hinfaelligeMeldungIds` → `zurueckziehenAlle` → `invalidateQueries(["notifications"])` | cloches `dispo:fuhrpark` **et** `dispo:chefin` ; KPI `⚠ TÜV fällig` ; écran `TÜV & Wartung ▸ TÜV FÄLLIG / DEMNÄCHST` | `Fuhrpark ▸ 🔔` · `Geschäftsführung ▸ 🔔` · `TÜV & Wartung` | **19.08 05:20** : `2026-08-09 → 2027-06-30` → **sans rechargement** cloches `12 → 9` et `29 → 26`, KPI `4 → 3`, panneau `(4) → (3)`, véhicule `30.06.27 · ✓ IN ORDNUNG`, `FINALTEST-FZ-02` = 0 occurrence dans les panneaux, les 3 véhicules témoins gardent 3 messages chacun ; 2 rechargements complets → 9 puis 9 ; A′ `2026-08-09` → `12 / 29 / KPI 4` | `PROUVÉ` — aux **deux** destinataires, à l'aller et au retour. Le déclencheur n'est pas un événement métier mais le **montage du composant sur une source changée** : même forme que la sentinelle ①, même réserve — hors session ouverte, personne ne balaie (aucun trigger serveur) |

| **l'AU manquante arrive enfin** (la SORTIE de la sentinelle Abwesenheit) | ① le bureau dépose la pièce : `Abwesenheiten ▸ 📎 KRANKMELDUNG OHNE AU-BESCHEINIGUNG ▸ 📎 AU nachreichen` (porte du n°213) — ② **aucun geste** pour la sortie elle-même : `AbwesenheitWaechter` est monté dans le shell Dispo (`legacy/App.jsx` l. 1542) et son effet rejoue à chaque changement de `antraege` | ① `prepFile` → `saveFile(uid())` → `auNachreichenFehler` → `mitAuNachgereicht` → `setAntraege` → `logEreignis(au_nachgereicht)` — ② l'effet recalcule `soll` par `krankOhneAU` / `AU_MAHN_STUFEN` / `AU_ESKALATION_EMPFAENGER` puis appelle `notificationsRepository.raeumeAuf({praefix:"au-fehlt:", typen:["au_fehlt"], sollIds})` | ① `antrag.fileId` + `fname` + `auNachgereicht{am,von}` dans `state:antraege`, blob `file:<id>` + `state:fileindex` — ② `hinfaelligeMeldungIds` → `zurueckziehenAlle` sur `state:notifv2` | **le déclencheur est la DÉPENDANCE `[antraege]` de l'effet** — donc la sortie part **dans le même rendu** que le dépôt, sans rechargement : c'est mieux que ① (Kraftstoff) et ② (Fuhrpark), où il fallait un montage. Même réserve de fond malgré tout : hors session Dispo ouverte, aucun trigger serveur ne balaie | cloche du Mitarbeiter (`an:"ma:<maId>"`) **et**, à 14 j, `dispo:verwaltung` **et** `dispo:lohn` (l'id porte le rôle) | `Mitarbeiter-Ansicht ▸ <MA> ▸ 🔔` · `Verwaltung ▸ 🔔` · `Lohnbuchhaltung ▸ 🔔` · `Abwesenheiten ▸ 📎 KRANKMELDUNG OHNE AU-BESCHEINIGUNG` | **JOUÉ 19.08 05:47–06:02** (`index-BnEeSyBk.js`, semis `P-N266A` par le chemin de l'app) : `(3) → (2)` sans rechargement ; cloches `master 81→79`, `verwaltung 24→23`, `lohn 12→11`, `ma 39→38` ; la sœur (même préfixe, même typ, même étage) survit **aux trois adresses** ; `state:notifv2` figée à **v775** aux 2 rechargements ; argent immobile (`Summe 3 · 19:00 · 88,00 €`) | `PROUVÉ` — aux **trois** destinataires, à l'aller et au retour, **et une seconde porte de sortie** : l'Antrag effacé fait tomber ses relances tout seul (`354 = compte de départ`) |

## 19.08 · n°268 — le déclencheur manquant, une porte plus loin que le n°266

**Ce que le n°266 avait réglé** : une SENTINELLE qui savait entrer et pas sortir.
Elle repasse devant son fait à chaque tour ; il suffisait de lui donner le geste
de retrait.

**Ce que le n°268 règle** : un avis écrit par le GESTE, que personne ne relit.
Ce n'est pas la même forme du défaut (iii) — la première est « la sentinelle ne
sait pas conclure », la seconde est « il n'y a pas de sentinelle du tout ».

| geste d'écran | commande | écriture | déclencheur | conséquence | écran aval |
|---|---|---|---|---|---|
| Ausgabe QR / remise au Lager | `bewegungBuchen({typ:"ausgabe"})` | `state:material.bewegungen` | `materialAusgegebenNotif` | avis « bitte Rückgabe im Blick behalten » | cloche du MA |
| Transfert entre chantiers | `transferBuchen` | idem (rueck + aus) | `materialAusgegebenNotif` | même avis, au receveur | cloche du MA |
| **Storno de l'Ausgabe** | `ausgabeStornieren` | mouvement compensatoire | **AUCUN — c'était le trou** | l'avis survivait | cloche du MA (mesuré) |
| **Rückgabe scannée / bookée** | `bewegungBuchen({typ:"rueckgabe"})` | idem | **AUCUN — même trou** | l'avis survivait | cloche du MA |
| Chargement de l'app (Dispo) | `MaterialWaechter` | — | **arête neuve** | l'avis tombe si l'homme ne porte plus rien | cloche du MA |
| Ausgabe qui passe sous le seuil | `meldeNiedrigenBestand` | — | `materialBestandNiedrigNotif` | « bitte nachbestellen » | cloche `dispo:material` |
| **Retour qui repasse au-dessus** | `bewegungBuchen({typ:"rueckgabe"})` | — | **AUCUN** (`if (typ === "ausgabe")`) | l'avis de seuil survivait | cloche `dispo:material` (mesuré) |
| Chargement de l'app (Dispo) | `MaterialWaechter` | — | **arête neuve** | l'avis de seuil tombe si `imLager ≥ mindest` | cloche `dispo:material` |

**LA LEÇON, à relire avant les prochains axes** : chercher les avis dont le
producteur est un ÉVÉNEMENT et dont le texte est une OBLIGATION. Un producteur
d'événement ne repasse jamais ; sa phrase, elle, continue de réclamer. Le bon
porteur de la sortie est celui qui repasse — la sentinelle —, jamais la porte
qui a agi (il y en a toujours une de plus qu'on ne croit : ici cinq).

**HORS FAMILLE, et il faut le dire** : `materialMitgenommenNotif`
(« X a Y mitgenommen ») énonce un FAIT, pas une obligation. Un fait passé reste
vrai : il ne se retire pas. C'est la frontière du balayage.

## 19.08 · `n°278` — arêtes NEUVES (la quatrième porte)

`BstManuell#add` (geste écran) → `fin.rechnungen` (écriture) → `buildGeld#alloc`
→ `G.erloes` → **carte *Kosten & Erlöse*** (`500,00 €`, `GEWINN 412,00 €`).
`BstManuell#add` → `propagateNr` → **`lib/geld.js#kaestenFuerZeitraum`** (NŒUD
NEUF, autorité unique) → `updateWeek` → `blocks[bi].rechnr` → `geld.js#rnOf`.
`propagateNr` → `auditZuordnung(…,{betrag})` → `rechnungRepository.bestaetigen`
→ `state:rechnungzuordnung` **+** `logEreignis` → **Verlauf** (une ligne, une
seule) et → `herkunftFuerRechnung` → **Baustellen-Postfach**.
`BstManuell#add` → `auditManuell` (NŒUD NEUF) → **même journal**, seulement
quand `propagateNr` n'a rien écrit (pas de numéro / aucun Kasten libre).
`BstManuell#×` → `auditManuellWeg` (NŒUD NEUF) → `aufheben` **si la trace parle
de CETTE facture**, sinon `logEreignis` seul — l'audit d'une autre facture
n'est jamais détruit.
`fin.rechnungen` → **`lib/geld.js#manuelleRechnungenFuer`** (NŒUD NEUF) →
**Baustellen-Postfach ▸ RECHNUNG** (l'arête qui MANQUAIT : le Postfach ne lisait
que `rechnreg.rows`).
`setFin` → `queryClient.invalidateQueries(["fin"])` → la requête `["fin","raw"]`
du Postfach (arête exigée par le banc `interaktion.invalidation-clefs`).

**ARÊTE QUI N'EXISTE TOUJOURS PAS, nommée** : `LN ▸ Rechnungen` ne lit pas
`fin.rechnungen` — il ne connaît que le Rechnungsausgang importé. Une recette
manuelle y reste donc « OHNE RECHNUNG IM REGISTER ». Vrai par construction (le
LN rapproche des factures du **registre**), mais non prouvé comme voulu :
inscrit en RETEST `P2`.

## 19.08 · `n°278` — INVARIANTS touchés

**MONEY** : 500,00 € entrés puis retirés ; la carte et le Postfach affichent le
**même** euro (`500,00 €`) ; sol rendu à `0,00 € ERLÖS DER PERIODE` /
`VERLUST -88,00 €`. Aucun euro perdu, inventé ni compté deux fois.
**SINGLE_SOURCE** : deux autorités neuves (`kaestenFuerZeitraum`,
`manuelleRechnungenFuer`) remplacent deux règles recopiées ; la borne de période
n'a plus qu'une maison (`lib/dates.js#tagStart`/`#tagEnde`).
**STATUS** : le `RE ✓` du Postfach ne peut plus apparaître seul — la facture qui
le justifie est nommée sur la même page.

## 19.08 · `n°278` — EVENT → EFFECT (famille iii)

geste **« speichern ✓ » de la voie Manuell** → `BstManuell#add` → écriture
`state:finanzen` **+** `blocks[bi].rechnr` **+** `state:rechnungzuordnung` **+**
`state:eventlog` → consommateurs : carte *Kosten & Erlöse*, Baustellen-Postfach,
Verlauf. **AVANT** : les trois dernières écritures n'avaient **aucun
déclencheur** dès que `propagateNr` ne trouvait pas de cible — la fonction était
juste, personne ne l'appelait au moment où le fait arrivait.
geste **« × » (retrait)** → `auditManuellWeg` → `aufheben` **ou** `logEreignis` →
Verlauf. **AVANT** : aucun déclencheur du tout.

## n°279 — du geste à l'euro du troisième écran (19.08, worker 37)

geste **`speichern ✓`** (carte `Kosten & Erlöse ▸ Baustellen`, porte
« 2 · Manuell ») → `BstManuell` → écriture dans `state:finanzen ▸ rechnungen[]`
(+ `propagateNr` marque le Kasten et coche le `RE`, + le journal de l'ACTE posé
au `n°278`) → `queryClient.invalidateQueries(["fin"])` → **trois** requêtes
`["fin","raw"]` réveillées : la carte, le Baustellen-Postfach **et, depuis ce
tick, `useLnManagement`** → `rechnungAbgleich(week, rechnreg, zuordnung, data,
fin)` → `zugeordnetListe` → **LN ▸ Rechnungen ▸ ZUGEORDNET** affiche montant,
écart et auteur.

**AVANT** : le déclencheur existait, la donnée existait, l'autorité existait —
**le consommateur ne s'était jamais abonné**. Ce n'est pas la famille (iii)
(rien ne l'appelle) mais bien la (ii) : la valeur arrivait jusqu'au bord de
l'écran et personne ne la relisait.

geste **`×`** (retrait de la chip manuelle) → `auditManuellWeg` → la recette
quitte `fin.rechnungen` → **le même chemin en sens inverse** : l'euro du LN
disparaît dans le même mouvement, `RE ✓` devient `RE FEHLT`. Mesuré, pas
supposé.

geste **`✕ aufheben`** (bloc `ZUGEORDNET` du LN) → efface `rechnr` au Kasten →
le chantier revient dans `OHNE RECHNUNG IM REGISTER`. C'est le second temps du
différentiel : le montant et le NUMÉRO sont deux faits distincts, retirés par
deux gestes distincts — et l'écran le montre entre les deux.

---

## `n°280` — LE GESTE QUI ATTEINT LA COMPTABILITÉ (20.08.2026)

geste **`speichern ✓`** (porte « 2 · Manuell », carte de chantier)
→ `App.jsx#BstManuell` → `setFin` → `state:finanzen.rechnungen`
→ **quatre consommateurs**, tous mesurés à l'écran ou dans le fichier :
① la carte (`buildGeld` → `ERLÖS DER PERIODE`), ② le Baustellen-Postfach
(`manuelleRechnungenFuer`), ③ le module LN (`rechnungAbgleich`, `n°279`),
④ **et désormais l'export DATEV** (`manuelleRechnungenZuBuchungen`) — le
quatrième était le trou du `n°280`.

geste **`DATEV Buchungen`** (table `Rentabilität je Baustelle`)
→ `StatistikBereich#datevBuchungen` → `buchungsstapelSaetze`
→ `datevBuchungenCsv` → `csvDownload` → **fichier remis au Steuerberater**.

**CE N'EST PAS UN DÉCLENCHEUR MANQUANT (famille iii), C'EST UN LECTEUR
MANQUANT (famille ii).** La distinction a été vérifiée, pas devinée : le geste
appelait bien la porte d'export, la porte s'exécutait bien, le fichier
descendait bien — il lui manquait un **canal dans sa liste**. Le déclencheur
existait ; c'est la valeur que personne ne relisait. C'est pourquoi le
correctif ne pose aucun appel neuf : il ajoute un canal à une composition, et
sort cette composition du JSX pour qu'un banc puisse la compter (`13/13`,
cas ⑬ : « les QUATRE canaux sont dans le stapel »).

**CE QUE LE GESTE N'A PAS DÉCLENCHÉ, ET QUI EST NORMAL.** Le bouton d'export
est une **lecture** : il n'écrit rien, ne journalise rien, et rejoué deux fois
il rend le même octet (mesuré : `A` et `A′`, 2 004 o tous les deux). Aucun
NO-REENTRY à prouver ici — il n'y a pas d'effet de bord à répéter.

## `n°283` — FAMILLE (iii) : LA RÈGLE EXISTAIT, RIEN NE LA RAPPELAIT (20.08)

geste écran → commande → écriture → **événement** → conséquence :

`speichern ✓` (« 2 · Manuell »)
  → `App.jsx#BstManuell.add`
  → `setFin` → `spiegelSchreiben` → `sSet("state:finanzen")` → **serveur OK**
  → …et, EN PARALLÈLE, l'événement que personne n'attendait :
     **la réponse d'une lecture partie AVANT ce geste** revient
  → `lade(...)` → `setFinS(état d'AVANT)` → l'écran perd la recette.

La garde `kuerzlichGeschrieben` **existait**, elle était **juste**, elle était
**lue** — mais une seule fois, **avant** l'aller-retour. Rien ne la rappelait
au moment où le fait arrive (la réponse qui revient). C'est la 3ᵉ forme de
défaut, exactement : *le déclencheur manquant*.

Et la question posée n'était pas la bonne : « l'écriture est-elle récente ? »
(fenêtre 1 600 ms) ne peut pas répondre à « l'écriture est-elle partie
**pendant cette lecture-ci** ? ». D'où `antwortAnwenden(clé, instantDuDépart)`,
qui compare à l'instant du départ et non à une durée forfaitaire.

**BALAYAGE DE FAMILLE, même fichier, même forme** : la garde de frappe du plan
(`inTipparbeit`, branche `plan:week:` de `refresh`) était elle aussi jugée
avant son `await` puis appliquée sans re-contrôle. C'est le bug signalé par
le propriétaire le 06.08 — « la saisie est compromise et s'efface seule » — gardé à
l'entrée seulement. Corrigé dans le même commit.

**Portée** : `lade` sert **20 clés `state:*`** + `plan:week:<tag>`. Le
déclencheur manquant ne concernait donc pas la seule recette manuelle — c'est
tout ce que ce navigateur écrit qui pouvait être écrasé par sa propre lecture
en vol. Aucune autre occurrence de cette forme n'a été trouvée dans `refresh` :
la branche `plan:index` applique déjà `inTipparbeit` **à l'intérieur** de
`setData`, donc après l'aller-retour — elle est saine, et c'est vérifié.

---

## 20.08.2026 — LE CHEMIN INVERSE, MESURÉ : *écriture d'un AUTRE appareil → écran d'ici*

Le `n°283` a documenté le déclencheur **manquant**. Cette entrée documente le
même chemin pris **dans l'autre sens** : non plus « notre saisie doit survivre à
notre lecture », mais « la saisie d'un autre doit **arriver** ». C'est le
risque que crée toute garde, et il se mesure.

**LE CHEMIN, DE BOUT EN BOUT** (mesuré à l'écran le 20.08, build
`index-B2n9kXbV.js`, sans aucun rechargement) :

```
autre appareil : UPDATE app_state SET value=… WHERE key=<K>
  → Supabase realtime  postgres_changes            (supabase.js#storage.subscribe)
  → planifie(change)   debounce 180 ms             (App.jsx l.694)
  → refresh({key: K})
      ├─ K commence par "plan:week:"  → branche propre :
      │     inTipparbeit(tag)  = saveT.current[tag] ?? kuerzlichGeschrieben(K)
      │     losAm = Date.now() ; w = planungRepository.readWeek(tag)
      │     re-contrôle inTipparbeit + antwortAnwenden(K, losAm)   ← garde n°283
      │     setData → la semaine est REMPLACÉE EN PLACE
      └─ sinon → lade(K, setter, fb) :
            kuerzlichGeschrieben(K) ? on sort : losAm = Date.now()
            wert = sGet(K)                       (toujours le réseau en mode équipe)
            antwortAnwenden(K, losAm) ? setter(wert) : on jette
  → queryClient.invalidateQueries()  → les repositories recalculent
  → écran
```

**POURQUOI LES DEUX GARDES LAISSENT PASSER** : `kuerzlichGeschrieben` et
`seitherGeschrieben` lisent **toutes deux** `LETZTE_LOKALE_SCHREIBUNG`, qui
n'est écrit **que** par `sSet`. Une écriture venue d'ailleurs n'y laisse rien.
Les deux gardes sont donc structurellement aveugles au distant — et c'est
exactement ce qu'on veut. La sonde le prouve en fabriquant le distant par le
pont brut, sans second navigateur.

**TROIS EFFETS MESURÉS À L'ÉCRAN, UN PAR BEREICH** :

| événement (autre appareil) | effet mesuré, sans rechargement |
|---|---|
| `plan:week:10.08-16.08.76` reçoit un bloc | Wochenplan : colonne « 10 MO » passe de **0 à 1 carte** `P-N283-FERN · 08:00-16:00 · 0/0` ; les six autres colonnes restent à 0 |
| `state:msgs` reçoit une ligne `from:"ma"` | Mitteilungen : `Alain Pierre Nguemnang` passe de `— noch keine Nachrichten —` à la **tête de liste** avec le texte et la date `20.08.` |
| `state:ist` change un `bis` de `13:00` à `14:00` | Lohn-Monat : `4:00 → 4:30`, `88,00 € → 99,00 €`, `Auszahlung 81,02 € → 92,02 €`, `Summe 19:00 → 19:30` |

**UN EFFET DE PLUS, TROUVÉ SANS ÊTRE CHERCHÉ — ET QUI N'EST PAS UN DÉFAUT.**
L'arrivée distante déclenche une **réaction locale** : `App.jsx` l.5255-5257,
`useEffect` sur `[sel, msgs.length]`, marque lus les messages du fil ouvert et
**réécrit la clé**. Mesuré : la ligne posée `rd:false` revient au serveur
`rd:true`, et le badge `Mitteilungen` reste à `1`. La boucle *arrivée distante →
rendu → réaction → réécriture* est donc prouvée entière. Le compteur n'a pas
raté un message : il a compté un message **lu**, parce que son fil était ouvert.

---

## TEST 60 · 20.08 — DU SCAN À L'EFFET, ET LE DÉCLENCHEUR QUI MANQUE

**CHEMIN COMPLET, MESURÉ** (Ausgabe par QR d'unité) :

```
geste : appareil photo lit le QR  ->  ?mat=std-sh2-scheibe&unit=1
  -> App.jsx l.1311 (matDeepId/matDeepUnit) + nettoyage de l'URL
  -> MaterialVerfolgung l.221-232 (openId/openEinheit -> setAktiv/setAktivEinheit)
  -> MaterialAktionSheet (titre « SH2 Scheibe · Einheit 1 », code M-CHEIBE-001)
  -> buchen("ausgabe") -> mat.bewegungBuchen
  -> repository.bewegungBuchen (garde einheitFehler, garde Baustelle, garde Empfänger)
  -> ecran : toast « ✓ Ausgegeben an P-TEST13-BAU · 1 »
  -> ecran : carte article « 36 im Lager · 1 draußen »
  -> ecran : Echtzeit-Übersicht (ligne du mouvement)
```

Chemin **symétrique** pour le retour, mesuré : toast
« ✓ Zurück ins Lager · 1 » puis carte « 37 im Lager ».

**CHEMIN DU REFUS — LE QR PÉRIMÉ, MESURÉ** :
```
?mat=<id inconnu> -> App.jsx -> MaterialVerfolgung l.228
  -> toast « Artikel nicht gefunden (QR veraltet? ) »  (aucun article ouvert)
```
Le déclencheur existe et il part au bon moment. ✔

**LE DÉCLENCHEUR QUI MANQUE — `n°288`, famille (iii).**
```
fait  : l'unité 1 est DÉJÀ dehors
règle : logic.js#einheitFehler({typ:"ausgabe", …}) -> « bereits ausgegeben »
lue par : repository.js#bewegungBuchen          <- AU MOMENT DE L'ÉCRITURE
lue par : MaterialAktionSheet                   <- JAMAIS (pas même importée)
```
Conséquence mesurée : le sheet propose l'action, le formulaire s'ouvre en
entier, le bouton s'active, **et le refus n'arrive qu'après le clic final**.
La règle est juste, elle est lue — **rien ne l'appelle quand le fait arrive
sous les yeux de l'homme**. C'est la troisième forme de défaut, et elle
contredit une décision écrite de le propriétaire (08.08).

**LE SENS MIROIR, MESURÉ LE 20.08 — même déclencheur manquant.**
```
fait  : l'unité 3 est AU LAGER (jamais sortie), mais l'ARTICLE a 6 pièces dehors
règle : logic.js#einheitFehler({typ:"rueckgabe", …}) -> « bereits im Lager »
lue par : repository.js#bewegungBuchen          <- AU MOMENT DE L'ÉCRITURE
lue par : MaterialAktionSheet                   <- JAMAIS
porte lue à la place : draussenListe.length > 0 <- une porte d'ARTICLE
```
Mesuré sur `P-TEST40-Kegel · Einheit 3` : bouton **actif**, formulaire entier
(`T12-C (6)`, Menge `1`), `.warnrow` **absent de la branche entière**, refus
au seul clic final, stock **4 · 6** intact. **La porte d'article dit oui là
où la porte d'unité dit non** — et c'est la première qui parlait.

**LE DÉCLENCHEUR POSÉ — correctif du 20.08.**
```
fait sous les yeux de l'homme
  -> MaterialAktionSheet : einheitAusgabeFehler / einheitRueckgabeFehler
       -> bouton d'entrée FERMÉ (disabled)
       -> ligne « 🚫 <motif> » AFFICHÉE au-dessus, AVANT le formulaire
       -> et, si `startModus` ouvre le formulaire sans passer par là,
          warnrow + bouton final fermés par le MÊME verdict
  -> MaterialMaBereich : même juge, et le cas MIROIR nommé lui aussi
  -> repository.js#bewegungBuchen : inchangé — dernier rempart, pas premier
```
Le banc `n288` prouve l'accord **aux deux bouts** : sur les quatre
combinaisons unité × sens, `einheitFehler(...) === null` ⟺ l'écriture passe,
et non nul ⟺ l'écriture refuse **avec ce mot exact**.
⚠ **Le chemin n'est POSÉ QUE DANS LE DÉPÔT** : `Q4` gèle le déploiement, donc
l'écran de production porte **encore** le déclencheur manquant.

**GESTE SANS EFFET — `n°289`, famille (ii).**
```
geste : clic « 🖨 Einzeletikett » sur un article à Bestand 0, catégorie Einzel-QR
  -> etikettenDrucken(a) : auswahl=[a] (garde passée), labels=[] (jamais lu)
  -> druckeQrEtiketten([]) -> fenêtre ouverte, ZÉRO étiquette
```
Un geste qui produit une page blanche est un geste sans effet : il doit dire
qu'il n'a rien à imprimer, comme le fait déjà le retour groupé vide (08.08,
Wortlaut 123).

---

## n°289 — LE MÊME GESTE, APRÈS CORRECTION (20.08, non déployé)

Le chemin **groupé** manquait à ce ledger. Il a été joué à l'écran :

```
geste : « Nach Kategorie » -> « ATWS / Warnsysteme » -> clic « 🖨 Etiketten drucken »
  -> etikettenDrucken() : auswahl = 4 articles (garde passée), labels = [] (jamais lu)
  -> druckeQrEtiketten([]) -> fenêtre OUVERTE, 0 .etikett, 0 svg, 0 toast
```

Après correction, les deux chemins s'arrêtent **avant** la fenêtre :

```
mat.qrEinzelKategorien + bestand
  -> qrEinheiten -> etikettenAnzahl = 0
  -> le bouton est FERMÉ et l'écran NOMME le motif (chip 🚫)
  -> si le geste survient malgré tout (formulaire contourné) :
       etikettenFehler([]) -> MOTIF -> toast « warn », AUCUNE fenêtre
```

Et le motif remonte jusqu'à l'homme dans **les quatre** portes : Verfolgung,
AktionSheet, Fuhrpark ×2. Une fenêtre bloquée par le navigateur se taisait de
la même façon ; elle parle désormais par le même canal.

---

## TEST 61 — UMBUCHUNG A → B · 20.08.2026

**ÉVÉNEMENT → EFFET, prouvé aux deux bouts (aucun maillon supposé) :**

`⇄ Transferieren` (écran `MaterialVerfolgung`, liste des retours ouverts)
→ `mat.transferBuchen` (`hooks.js` l. 52) → `materialRepository.transferBuchen`
(`repository.js` l. 469) → **deux** écritures `bewegungen` de même `transferId`
(`rueckgabe` sur la source, `ausgabe` `uebergabeArt: "depot"` sur la cible)
→ `logEreignis({domaene:"material", aktion:"transfer"})` → **journal 56 → 58**
→ `materialAusgegebenNotif(empfaengerId)` → **cloche du destinataire**
(« Material übernommen · P-TEST40-Kegel · 2 Stück · T12-A », âge « 5 Min. »)
→ écran du porteur : **`ÜBERGABE AM EINSATZORT BESTÄTIGEN (1)`**
→ `uebergabeBestaetigen(id, maName, {annahme:"voll"})`
→ `empfangBestaetigt: true` → **côté Lager**, `⚠ Nicht angekommen` disparaît
du journal et la ligne passe **`UNTERWEGS` → `ZUGEWIESEN`**.

**Le déclencheur EXISTE et il est appelé** — c'est la contre-épreuve de la
famille (iii) sur ce chemin : le `n°142` avait trouvé `uebergabeArt: "direkt"`
écrit **en dur** dans `transferBuchen`, ce qui **fermait** la confirmation ; la
mesure du 20.08 montre `depot` par défaut et la confirmation réellement offerte,
notifiée, jouée et visible aux deux bouts.

**LIGNAGE — le fait « depuis quand cette position est-elle dehors ».**
Autorité **unique** depuis le `n°290` : `material/logic.js#seitFuerMenge`.
Écrivains du fait sous-jacent : `bewegungBuchen` et `transferBuchen` (les `ts`
des `ausgabe`). Lecteurs : `offeneRueckgaben` (Lager) et `meinMaterial`
(porteur). Consommateurs d'écran : `MaterialVerfolgung` l.653 ·
`MaterialMaBereich` l.225 · `BaustellenPostfach` l.813 · `legacy/App.jsx`
l.3159 et l.6508. **Avant le `n°290` il y avait DEUX calculs pour le même
fait** — et tous deux comptaient des sorties éteintes.

---

## `n°287` — DE L'ÉTIQUETTE AU LECTEUR : la boucle fermée en production

Mesuré de bout en bout le 20.08 09:23-09:24 sur `index-2U8b9eXL.js`. Ce
chemin n'était **pas** dans ce registre : jusqu'ici on prouvait l'impression
d'un côté et la lecture de l'autre, jamais le passage de l'une à l'autre.

geste écran **« 🖨 3 Etiketten auf einmal drucken (Nr. 1–3) »**
→ `MaterialVerfolgung.jsx#etikettenDrucken` (l. 269)
→ `#etikettenListe` (l. 264) — `qrEinheiten(a, mat.qrEinzelKategorien)`
   rend `[1,2,3]`, et **fabrique le texte du code** :
   `matArtikelCode(a) + "-" + String(nr).padStart(3,"0")`
→ `QrCode.jsx#druckeQrEtiketten` (l. 51) → fenêtre « Material-Etiketten ·
   P-TEST40-Kegel », `.et-code` = **`M-DAFD86-002`** (lu dans son DOM)
⟹ **l'objet physique porte maintenant ce texte**
→ un humain le retape dans `Material-QR ▸ 📷 Scannen`
→ `MaterialScan.jsx#treffer` (l. 29) → `logic.js#scanArtikel` (l. 517)
→ `matTrefferListe("M-DAFD86-002")` **vide** → repli suffixe (l. 529) →
   base `M-DAFD86` résolue, `einheitNr = 2`
→ `onErkannt(id, 2)` (`MaterialVerfolgung.jsx` l. 995) → `setAktivEinheit(2)`
→ `MaterialAktionSheet` : titre **`📦 P-TEST40-Kegel · Einheit 2`**, code
   recomposé l. 77 par **la même expression** que l'imprimeuse →
   **`📦M-DAFD86-002`**, et `matDeepLink(id, undefined, 2)` pour son QR.

**Le déclencheur existe et il est appelé** — contre-épreuve de la famille (iii)
sur ce chemin. Et la boucle est **fermée sur elle-même** : ce que
l'imprimeuse écrit (l. 266) et ce que la fiche réaffiche après lecture
(l. 77) sont la même expression ; c'est ce qui interdit à l'étiquette et au
lecteur de re-diverger sans qu'un banc le voie.

**Le chemin du REFUS, lui, s'arrête volontairement avant l'effet** :
`M-MAGNET` → `scanArtikel` rend `{artikelId: null, mehrdeutig:[…]}` →
`treffer` **retourne `false` sans appeler `onErkannt`** → le panneau de scan
reste ouvert. Mesuré : aucun article ouvert. **Un non-effet est ici l'effet
correct**, et il se prouve par ce que l'écran n'a PAS fait.

---

## 20.08.2026 — `n°288` re-mesuré, et un déclencheur qui manque encore (`n°293`)

**LE CHEMIN QUI EXISTE MAINTENANT (famille (iii) refermée).**
Geste : ouvrir une unité déjà sortie (QR ou code manuel) →
`MaterialAktionSheet` calcule `einheitAusgabeFehler` **au rendu** →
`disabled` sur `➡ Materialausgabe starten` **et** `.warnrow` « 🚫 … bereits
ausgegeben » **au-dessus** des boutons → le formulaire **ne s'ouvre plus**.
Avant : le formulaire entier s'ouvrait, le bouton final s'activait, et le
refus remontait du repository **au seul clic**. Mesuré dans les deux sens et
sur les deux écrans (Lager et Mitarbeiter).

**LE CHEMIN QUI MANQUE ENCORE (famille (ii), `n°293`).**
Geste : le Lager reprend l'unité (`✓ Zurücknehmen`) → `bewegungBuchen` écrit
un `rueckgabe` **portant l'`einheitNr`** → `state:material.bewegungen` →
`artikelStand` **le lit** (stock rendu, `4 · 6`) → **`meinMaterial` ne le lit
pas** → l'écran du Mitarbeiter **ne change pas** : `NOCH BEI MIR (1)`,
`seit 10:41`, et `MEIN VERLAUF` sans le retour. L'événement a bien eu lieu,
un consommateur l'a vu, l'autre est resté aveugle **parce qu'il regarde une
quantité d'article là où le fait est une unité**.

---

## Refus d'une remise au chantier — geste → effet, prouvé aux deux bouts (20.08)

| étape | ce qui se passe | preuve à l'écran |
|---|---|---|
| geste | `MaterialMaBereich` ▸ `✗ Ablehnen` (carte « ÜBERGABE AM EINSATZORT BESTÄTIGEN ») | clic joué en production, `index-CsxoSj3H.js` |
| **garde** | `if(!clean(d.notiz))` → `toast(…, "err")` **et `return`** — **avant** `await frage(…)` | journal `MutationObserver` : **1 `toast err`, 0 `.modal`** |
| commande | `materialRepository.uebergabeBestaetigen(id, maName, {annahme:"abgelehnt", notiz})` | fenêtre confirmée, `toast ok` « Ablehnung dokumentiert — Material geht zurück » |
| verrou serveur | `repository.js` l. 338-339 — `"Ablehnung: der Grund ist Pflicht"` | l'écran n'en est que le porte-voix : le refus sans motif ne l'atteint plus |
| écriture 1 | l'`ausgabe` d'origine est **marquée** `annahme: "abgelehnt"` (elle n'est pas effacée) | section « (1) » disparue, `MEIN VERLAUF` conserve la ligne d'Ausgabe |
| écriture 2 | mouvement compensatoire `quelle: "annahme_abgelehnt"`, `menge` = ce qui **revient** | `MEIN VERLAUF (19)` : « ↩ zurückgebracht · T12-A · **2** · Annahme abgelehnt — … » |
| **déclencheur** | `materialMelden` → `materialUebergabeAnnahmeNotif` → `notificationsRepository` (`an: "dispo:material"`, `prioritaet: "wichtig"`) | cloche du profil **Materialwirtschaft**, section **ZU ERLEDIGEN**, « 4 Min. » |
| consommateur | Lager : stock rendu, avis à traiter | `4 im Lager · 6 draußen`, `T12-A = 0`, KPI `6 MENGE DRAUSSEN` |

**Contre-épreuve dans la même cloche** : une acceptation produit
« Material-Übergabe **bestätigt** … · 2 · T12-A », **sous INFOS**, **sans**
« zurück ins Lager ». Le déclencheur distingue donc bien les deux issues, et la
quantité citée est celle qui revient — jamais `erhalten || gesamt` (règle
`n°144`).

---

## 20.08.2026 · `n°293` — LE GESTE DU COMPTOIR QUI N'ARRIVAIT PAS CHEZ LA PERSONNE

Chaîne mesurée à l'écran, de bout en bout, sur `index-DNwK51yk.js` :

| maillon | ce qui se passe | mesuré |
|---|---|---|
| geste | `MaterialAktionSheet` ▸ `↩ Zurücknehmen`, opérateur **Geschäftsführung**, unité 3 | mouvement du 20.08 10:45 (posé au tick précédent) |
| écriture | `repository.js#bewegungBuchen({typ:"rueckgabe", einheitNr:3, wer:"Geschäftsführung"})` — `menge` forcée à **1** dès qu'une unité est portée | déjà en base |
| déclencheur | **aucun** — le fait est une **dérivation pure** des `bewegungen`, recalculée à chaque rendu | c'est pourquoi la correction n'a rien écrit |
| consommateur 1 | `#einheitHalter` → `#meinMaterial` → `MaterialMaBereich` | `NOCH BEI MIR (0)`, KPI `0 · 0 · 0 · 0`, badge éteint |
| consommateur 2 | `#einheitTraeger` → `#traegerAnteile` → `echtzeitUebersicht` | `6 · Alex Nguefack`, la ligne du rendeur a disparu |
| consommateur 3 | `#meinVerlauf` | `MEIN VERLAUF` 19 → **20** : `↩ zurückgebracht · T12-C · 1 · 10:45` |

**CE QUE CE CAS AJOUTE À LA CHASSE (iii).** Le défaut n'était **pas** un
déclencheur manquant : l'écriture existait, elle était juste, elle était
horodatée, et trois écrans la lisaient — mais aucun ne la **reconnaissait**
comme la sienne, parce qu'ils comparaient un `wer` au lieu de suivre l'objet.
C'est la famille **(ii)** dans sa forme la plus coûteuse : la donnée est là,
lisible, gratuite, et six mois de rendus peuvent passer sans que personne la
lise. Le repère pour la prochaine fois : **quand une écriture porte un
identifiant d'objet (`einheitNr`, un id de pièce, un numéro de série), tout
lecteur qui raisonne en quantité est suspect.**


## 20.08 · n°295 — LE GESTE « RENDRE AU COMPTOIR » N'ATTEIGNAIT PAS SON EFFET

geste écran : `Material-QR ▸ ↩ Zurücknehmen` (le LAGER saisit, pas le porteur)
→ commande : `materialRepository.bewegungBuchen({ typ: "rueckgabe", wer: <opérateur> })`
→ écriture : `state:material.bewegungen` += une Rückgabe, `wer` = l'opérateur
→ **DÉCLENCHEUR QUI MANQUAIT** : la règle « une reprise décharge celui qui TENAIT »
  (n°293) n'était armée que si `einheitNr != null`. Pour une pièce sans numéro,
  l'effet n'atteignait aucun porteur : le débit tombait sur un non-porteur et son
  solde négatif était jeté. **La commande partait, l'effet n'arrivait pas.**
→ consommateurs restés faux : `#positionsTraeger` → puce « noch bei » ;
  `#echtzeitUebersicht` → aperçu ; `#meinMaterial` → carte du MA ;
  `MaterialWaechter` → cloche « Rückgabe fällig ».
→ **DEPUIS CE TICK** : toute Rückgabe décharge un porteur — nommé s'il l'est
  (`wer` porteur, ou registre de l'unité), sinon le dernier servi. L'effet
  atteint les quatre écrans dans le même rendu.

**NO-REENTRY** : rejouer la même reprise n'est pas idempotent *par nature* (deux
reprises = deux pièces rendues), et ce n'est pas le sujet ici ; ce qui est prouvé,
c'est qu'une reprise unique produit **un** effet unique sur **un** porteur
(banc `n295` ⑯) et jamais un solde négatif (banc ⑧).

---

## 20.08 · RETEST `P2` l.149 — le chemin de la CLOCHE, mesuré dans les deux sens

Ce que le `n°295` a changé n'atteint pas seulement des écrans : il atteint un
**émetteur**. `MaterialWaechter` est une sentinelle invisible montée dans le
shell Dispo — elle décide qui reçoit quoi. Jusqu'ici son chemin n'avait été
prouvé qu'à l'entrée. Ce tick le prouve **à l'entrée ET à la sortie**.

**ENTRÉE** — geste : `Material-QR ▸ Artikel ▸ unité 3 ▸ ➡ Ausgabe verbindlich
buchen` (Geschäftsführung, 15:35)
→ commande `MaterialAktionSheet.jsx#buchen` → `material/repository.js#bewegungBuchen`
  (écrit `empfaengerId`) → **`MaterialWaechter` re-calcule** :
  `offeneRueckgaben` → `traegerVon` = **`traegerAnteile`** (l.49) →
  `porteurs` → `uebernommenSoll` / `traegerMitBestand` →
  `notificationsRepository.sendeAlle`
→ **écran du porteur** : cloche `ZU ERLEDIGEN` **9 → 10**, avis « **Material
  übernommen** — *P-TEST40-Kegel · **1 Stück** · T12-C — bitte Rückgabe im Blick
  behalten.* » — **sa part, pas le total (7)**.

**SORTIE** — geste : `↩ Zurücknehmen (zurück ins Lager)` **au comptoir**, bookée
par la Geschäftsführung et **non par le porteur** (15:39)
→ `bewegungBuchen` (Rückgabe) → **`MaterialWaechter` re-calcule** :
  `traegerAnteile` ne nomme plus T14-MA-B → il quitte `traegerMitBestand` →
  `hinfaelligeUebernommenIds` → `notificationsRepository.zurueckziehenAlle`
→ **écran du porteur** : cloche **10 → 9**, l'avis **a disparu**, et un `INFOS`
  neuf le remplace : « **Material-Rückgabe akzeptiert** … *P-RT149-20260820-001* ».

**CE QUE ÇA FERME** : la famille (iii) — *le déclencheur manquant* — sur cette
branche précise. La sortie ne dépend pas d'un geste du porteur : **c'est le fait
qui cesse**, et la sentinelle, qui repasse devant son propre fait, le constate.
C'est la règle du `n°266`, ici vérifiée sur l'autorité **neuve** du `n°295`.

**CE QUI N'EST PAS MESURÉ, ET POURQUOI** : le message
`material_rueckgabe_faellig` lui-même ne peut pas naître aujourd'hui —
`rueckgabeFaelligNotifikationen` s'ouvre sur `if (!o.ueberfaellig) continue`
(`ereignisse.js` l.561) et **`ÜBERFÄLLIG = 0`** (l'Einsatz de T12-C est daté
17.02.2027). Le `n°295` n'a pas touché ce garde. Sortie de réserve : une
position dehors sur une Baustelle dont l'Einsatz au plan est **passé**
(même condition que `RETEST-QUEUE` `P3` l.148).

### n°297 — « sortir de la vue empruntée » (20.08)

| geste écran | commande / handler | écriture | déclencheur | consommateur | écran aval |
|---|---|---|---|---|---|
| clic sur l'unique sortie de l'en-tête, vue `Mitarbeiter-Ansicht ›` | `onHome` = `setViewAsMa(null)` (App l. 1036) | **AUCUNE** — état React local, rien ne part au serveur | démontage de `<MA>`, montage de `<Dispo>` | `screen==="dispo" && !viewAsMa` (App l. 1039) | **`Zahlen-Cockpit`**, sidebar Dispo revenue |

**Mesuré des deux côtés, avant et après correctif** : le jeton
`sb-…-auth-token` reste présent et de **longueur identique (1921)**, et
`sessionStorage.josan_drole` reste **`chefin`** — la session ne traverse aucun
effet. **Le déclencheur ne manquait pas** (l'acte partait bien) : ce que le
`n°297` a corrigé, c'est le NOM que l'écran donnait à cet effet.

Le geste jumeau — clic sur `Abmelden` **de la Disposition** — mène, lui, à
`onSignOut` (App l. 1046). **Non joué volontairement** : il détruirait la
session de campagne, et l'invariant qui compte ici (l'acte du bouton de la vue
empruntée) est prouvé sans lui.

---

## `n°298` — ÉCRITURE D'UNE ENTRÉE `[→ (n)` DANS LE WORTLAUT · 20.08.2026

**LA TROISIÈME FAMILLE À L'ÉTAT PUR** : la règle existait, elle était juste,
elle était lue — et **aucun événement ne l'appelait**. Le chemin complet, tel
qu'il était et tel qu'il est.

### AVANT — le chemin s'arrêtait avant son consommateur

```
geste           : une entrée « [→ (n) » est ecrite dans docs/ANFORDERUNGEN-WORTLAUT.md
                  (par une session en conversation DIRECTE avec le propriétaire — jamais par un worker)
commande        : Write / Edit, puis git add, puis git commit
ecriture        : le fichier, puis l'objet git, puis l'histoire
declencheur     : ***AUCUN***
consommateur    : szenario.28-rezeptur § 1.4  — atteint SEULEMENT quand un tick
                  ulterieur lance la suite complete, c'est-a-dire quand il touche du CODE
ecran aval      : aucun ; le symptome sort a la porte du DEPLOIEMENT (suite rouge)
```

**Le coût mesuré de ce trou** : `11611c0d` (20.08 03:23:04) écrit le doublon ;
deux ticks se ferment (TEST 48 à 04:01, RETEST `P1` l.132 à 04:25) sans lancer
la suite ; **cinq correctifs prouvés restent immobilisés ~5 h**.

### APRÈS — le déclencheur est à l'instant où l'écriture devient durable

```
geste           : une entree « [→ (n) » est ecrite dans le Wortlaut
commande        : git commit
declencheur     : *** scripts/githooks/pre-commit ***  (core.hooksPath -> dossier VERSIONNE)
                  ne s'arme QUE si le Wortlaut est INDEXE ; juge la version INDEXEE
                  (git show :docs/...), jamais l'arbre de travail
regle           : scripts/wortlaut-registre.mjs#pruefeRegister   <- UNIQUE implementation
consommateur 1  : git lui-meme — EXIT=1, le commit N'ENTRE PAS dans l'histoire
consommateur 2  : szenario.28-rezeptur § 1.4 — meme implementation, second filet
ecran aval      : le terminal de l'auteur, qui recoit le numero ET ses lignes
```

**Preuve aux deux bouts, dans ce dépôt, sur le vrai document** :

- **amont → règle** : `git rev-parse --git-path hooks/pre-commit` répond
  **`scripts/githooks/pre-commit`** — git déclare lui-même qu'il ira chercher
  ce fichier ; et un `git commit` réel (dépôt jetable, fichiers livrés) est
  **refusé** avec « COMMIT REFUSE » ;
- **règle → consommateur** : le verdict remonte jusqu'à git — `EXIT=1`,
  rien n'entre dans l'histoire — et le message cite **`(155)`, lignes 696 et
  3499** du **vrai** Wortlaut, dont l'empreinte est **identique avant/après**
  (`0b02c047…`).

### CE QUE LE DÉCLENCHEUR NE FAIT PAS, ET POURQUOI

- il **ne s'exécute pas** quand le Wortlaut n'est pas dans le commit — donc il
  **ne peut pas arrêter le marathon**, qui n'indexe jamais ce fichier ;
- il **ne bloque pas** pour une raison d'outillage (node hors PATH,
  vérificateur absent) : il **avertit à voix haute** et laisse passer ;
- il **ne propose aucun numéro** : numéroter le Wortlaut est un acte de
  le propriétaire ;
- `git commit --no-verify` reste ouvert : **un garde, pas une serrure**. Un
  garde qui pourrait enfermer le propriétaire hors de son propre document serait un
  défaut de plus.

### BALAYAGE — LE MÊME MOTIF AILLEURS

Motif : « une règle de campagne qui n'existe qu'au bout de la suite, alors que
le fait qu'elle juge arrive ailleurs ». Les autres règles mécaniques de
`szenario.28` jugent des documents **que la campagne écrit elle-même** (donc
le tick qui les modifie lance la suite), ou sont **déjà déclenchées au bon
instant** (les migrations, par la porte `migration-supabase.ps1`, à chaque
tick, avant la production). **Le Wortlaut était le seul fichier écrit par un
auteur que la suite ne suit pas — et c'est le seul que le worker n'a pas le
droit d'écrire.** C'est ce croisement qui faisait le trou.


---

## `n°300` — LE GESTE « JE TAPE LE CODE QUE JE LIS SUR L'OBJET »

```
geste écran            → commande/handler        → écrit ? → déclencheur       → consommateur        → écran aval
─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
taper « M-DAFD86-002 » → GlobalSearch onChange   → NON     → useMemo(q)        → sucheAlles          → ligne « M-DAFD86-002 »
dans la loupe            (lecture pure)                      + scanTreffer

cliquer la ligne       → GlobalSearch#waehle     → NON     → onNavigate(v,z)   → App.jsx l.1591      → setMatDeepId
                                                                                 z.einheitNr         + setMatDeepUnit(2)
                                                           → prop openEinheit  → MaterialVerfolgung  → fiche
                                                                                 l.227               « Einheit 2 »
```

**LE DÉCLENCHEUR QUI MANQUAIT — FAMILLE (iii), ET IL ÉTAIT DÉJÀ CONSTRUIT DES
DEUX CÔTÉS.** `openEinheit` existe depuis le `n°287` ; `setMatDeepUnit` existe
et est lu ; le deep-link `?mat=…&unit=…` l'alimente correctement. Mais les
**deux** portes de navigation issues d'une recherche écrivaient
`setMatDeepUnit(null)` **en dur** — le pont était bâti, la travée du milieu
manquait. C'est la forme la plus coûteuse à trouver : rien n'est faux, rien
n'échoue, et la valeur juste n'arrive jamais.

**CE QUI L'A RÉVÉLÉ** : non pas la lecture des fichiers de la ligne de file,
mais la question « *qui lit `matId` à l'arrivée ?* » — et la réponse portait
`setMatDeepUnit(null)` sur la même ligne.

**AUCUNE ÉCRITURE** dans toute cette chaîne : les deux gestes sont des
lectures. Confirmé au réseau — **307** requêtes `/rest/v1/`, **toutes des
`GET`**.
| Vorschlag `rueckgabe_faellig` accepté | `Material-QR ▸ 🤖 Vorschläge ▸ ✓ Rückgabe-Prozess öffnen · 3` | `MaterialVorschlaege#entscheiden` → `onAktion(v)` (`MaterialVerfolgung` l.729-734) — **court-circuite `vorschlagEntscheiden`** : accepter n'écrit RIEN, cela **ouvre la procédure** | aucune à ce stade (l'écran le dit : « Die Buchung erfolgt erst am Ende der geöffneten QR-Prozedur. ») | `frage()` puis `setVorschlagAktion(v)` + `setAktiv(a)` | `MaterialAktionSheet` (`vorgabe`) → `mat.bewegungBuchen` | fiche de Rückgabe **pré-remplie** puis `Bestand & Radar` / `RÜCKGABEN OFFEN` / KPI | **20.08, l.148** : la fiche s'ouvre sur `T6-BAU-AUSFALL` et `3` — **et non sur `T12-C`, pourtant PREMIÈRE de la liste** : la pré-sélection vient bien du Vorschlag, pas de l'ordre. Puis `✓ Zurücknehmen` → `4 im Lager · 6 draußen`, les DEUX Vorschläge disparaissent ensemble (le `rueckgabe_faellig` faute de matériel dehors, le `nachbestellen` parce que le Lager repasse à 4 ≥ Mindest 3) | **PROUVÉ** — déclencheur présent aux deux bouts |
| Materialausgabe bookée (porte du magasin) | `Material-QR ▸ 📦 Artikel ▸ Ausgeben / Zurücknehmen ▸ ➡ Materialausgabe starten ▸ ✓ Ausgabe verbindlich buchen` | `MaterialAktionSheet#buchen` → `mat.bewegungBuchen` | `state:material` (`v133→134`, `134→135`) **+ `state:notifv2` ×3 par Ausgabe** | recalcul `artikelStand` / `offeneRueckgaben` / `materialVorschlaege` | KPI `verfolgungKennzahlen`, `RÜCKGABEN OFFEN`, `🤖 Vorschläge`, `NACHBESTELL-RADAR`, `RÜCKGABE-RADAR`, `INVENTAR` | **six écrans** ont bougé du même geste | **20.08, l.148** : `ÜBERFÄLLIG 0→1`, `VORSCHLÄGE (0)→(2)`, `RÜCKGABE-RADAR (0)→(1)`, `NACHBESTELL-RADAR` allumé — **sans rechargement**. Réseau : **aucune autre clé du KV écrite** que `state:material` et `state:notifv2`, verrou optimiste `version=eq.N` **chaîné sans trou** | **PROUVÉ** |
## `n°301` — « FERMER UNE MODALE » : LE CHEMIN EXISTAIT, LE GESTE N'Y ARRIVAIT PLUS

| étape | avant `n°301` (`index-CFQtxrWI.js`) | après (`index-CCWaamHi.js`) |
|---|---|---|
| geste d'écran | clic sur `<button class="m-x">×` | idem |
| **le geste atteint-il la cible ?** | **NON** — `elementFromPoint` rend `null` (bouton hors écran) ou `<header class="mainbar">` | **OUI** — rend `BUTTON.m-x` |
| commande / handler | `onClick={() => { stopKamera(); onClose(); }}` — **présent, correct, jamais appelé** | **appelé** |
| écriture | aucune (fermeture d'écran) | aucune |
| conséquence écran | la modale reste ouverte ; sortie possible **seulement** par la barre latérale | `modaleEncoreLa: false` |

**Second chemin du même geste — le clic sur le FOND** : `onClick` du `.modal-bg` (`e.target === e.currentTarget` pour `DateiVorschau`/`DatencenterView`, direct pour `MaterialScan`). Avant : le point `(40, 40)` était **hors du voile** (le voile commençait à `x=262, y=91`) — le fond n'existait pas là où la main clique. Après : `elementFromPoint(40, 40)` rend **`DIV.modal-bg`**. Chemin rendu.

**Troisième chemin, ABSENT et non inventé** : `Escape`. `MaterialScan` n'a pas de gestionnaire de touche ; `DateiVorschau` (l.40), `Bestaetigen` (l.58), `GlobalSearch` (l.24), `MaSearch` (l.26) et `NotificationBell` (l.39) en ont un. Mesuré à la vraie touche après correction : `modaleEncoreLa: true`. **Aucune clause du Wortlaut n'exige `Escape`** — donc aucun défaut nommé, aucune règle écrite. Observation datée, rien de plus.

**Ce que ce cas apprend à la chasse (iii)** : un déclencheur peut être coupé **en aval du code**, par la mise en page. Chercher les handlers manquants ne l'aurait jamais trouvé — il fallait mesurer **qui reçoit le clic**.


## 20.08 · `n°302` — UN EFFET SANS ÉVÉNEMENT

**Le chemin, tel qu'il était** : `clic sur le segment « Disposition »` (une **navigation**) → `useEffect` de `MaChat` → `setMsgs(rm:true × tous)` → `state:msgs` → `dispoUnread` du salarié = 0.

**Ce que ce cas ajoute à la chasse** : les familles connues cherchent un **déclencheur manquant** (iii) ou une **valeur que personne ne lit** (ii). Ici l'inverse existe aussi — **un effet dont l'événement n'est pas celui qu'on croit** : le geste enregistré est « je te MONTRE la conversation », l'effet écrit est « il l'A LUE ». Entre les deux, une personne a changé. À chercher partout où un `useEffect` écrit un fait **sur quelqu'un** à partir d'un changement d'onglet, de segment ou de route.

**Le chemin, après `n°302`** : même clic → `maAnsichtLesequittung(viewAs)` → `quittiert === false` → **aucune écriture** ; la conversation s'affiche entièrement (18 bulles mesurées), le badge reste à 15. Dans la vue propre du salarié, le chemin est **identique à avant** (`quittiert === true`).

**Les deux autres portes du même balayage** : `NotificationBell.oeffne` → `markGelesen` (geste = « ouvrir la notification ») et `MaAnschlaege` → `alsGelesen` (geste = signer). Toutes deux passent désormais par le même drapeau. **Laissée intacte, et motivée** : l'écriture d'anniversaire de `MA` (l. 8491) — elle n'affirme aucun acte du salarié.


## 21.08 · TEST 60 ③ — le déclencheur est là **avant** le geste, plus après

| geste écran | commande | écriture | effet lu à l'écran |
|---|---|---|---|
| scan QR d'une unité **au Lager** | ouverture du sheet | *aucune* | `↩ Zurücknehmen` **`disabled`** + « 🚫 bereits im Lager » |
| `✓ Ausgabe verbindlich buchen` | `ausgabe` | `state:material` v139→140 | toast « ✓ Ausgegeben an P-TEST13-BAU · 1 » · carte `36 im Lager · 1 draußen` · Journal +1 |
| scan du **même** QR, unité **dehors** | ouverture du sheet | *aucune* | `➡ Materialausgabe starten` **`disabled`** + « 🚫 bereits ausgegeben » · **le formulaire ne s'ouvre pas** |
| `✓ Zurücknehmen` | `rueckgabe` | `state:material` v140→141 | toast « ✓ Zurück ins Lager · 1 » · carte `37 im Lager` · Journal +1 |

**CE QUE CE TABLEAU PROUVE, ET QUI EST LA FORME MÊME DU `n°288`** : la règle
n'a jamais été fausse — elle était **lue trop tard**, par le magasin, après que
l'homme ait rempli tout le formulaire. Famille **(iii)**. Le déclencheur est
désormais **l'ouverture du sheet**, pas le clic final : deux lignes de ce
tableau sont des refus **sans aucune écriture**.

## TEST 62 — LE REFUS D'UNE REMISE · 21.08.2026

| geste d'écran | commande / handler | écriture | déclencheur | consommateur | écran aval | mesuré |
|---|---|---|---|---|---|---|
| `✗ Ablehnen`, **motif vide** | garde `MaterialMaBereich.jsx` l. 209 | **AUCUNE** | — | — | `toast err` + **aucune fenêtre** | **1 197 `rest/v1` tous `[GET]`** |
| `✗ Ablehnen`, motif renseigné | `frage()` → `uebergabeBestaetigen` | `state:material` | `sSet` | `artikelStand` | 📦 Artikel : **6 im Lager · 4 draußen** | ✔ |
| ″ | ″ | ″ | ″ | `meinMaterial` | NOCH BEI MIR : **4** | ✔ |
| ″ | ″ | ″ | ″ | `MaterialVerfolgung` l. 865 | Journal : chip **`Annahme abgelehnt`** | ✔ |
| ″ | ″ | ″ | ″ | `MaterialVerfolgung` l. 900-902 | Journal : `⚠ Nicht angekommen` **retiré** | ✔ |
| ″ | `materialMelden(...AnnahmeNotif)` | `state:notifv2` | `materialMelden` | centre de notifications | « Material-Übergabe abgelehnt · **2 zurück ins Lager** · Grund: … », `p-wichtig` | ✔ |
| ″ | `logEreignis` | `state:eventlog` | `logEreignis` | Protokoll | « Ausgabe in Prüfung → abgelehnt » + `menge 2 / erhalten 0 / abgelehnt 2` | ✔ |
| ″ | ″ | ″ | ″ | `materialPlanStatus` | Echtzeit « Plan (Mosaik) » : `STANDORT` **bascule** | ✔ — **et c'est le constat `P2` l.160** |

**CE QUE CE TABLEAU PROUVE.** Un seul geste, **sept** consommateurs atteints,
**quatre** écritures et pas une de plus. La première ligne est la plus
importante : **un refus refusé n'écrit rien** — c'est la forme même du
`n°291`, où le déclencheur était lu **après** la fenêtre de confirmation, et
où l'homme croyait avoir refusé.

**NO-REENTRY — la porte est fermée en amont ET en aval.** À l'écran, la carte
**disparaît** dès le refus : le geste n'est pas re-jouable. Au code,
`uebergabeBestaetigen` l. 328 (`if (alt.empfangBestaetigt || alt.annahme)
return alt;`) rend l'appel **idempotent** — une deuxième commande ne produit
pas un second retour au stock. **Non re-joué à l'écran faute de porte**, et
c'est écrit plutôt que supposé.


## `n°303` — TROIS GESTES QUI N'ÉTAIENT PAS DES GESTES (21.08)

Cette entrée relève l'inverse de la famille (iii) : non pas un déclencheur
MANQUANT, mais un déclencheur **DE TROP** — un effet métier qui naissait d'une
simple NAVIGATION, sans que personne n'ait rien demandé. Le `n°302` en avait
nommé trois ; en voici trois de plus, mesurées au code et fermées ce jour.

| geste d'écran | commande / handler | écriture | déclencheur | conséquence AVANT | après `n°303` |
|---|---|---|---|---|---|
| **ouvrir un fil de chat de Schicht** (aucun clic sur un message) | `MaChatSchichten/ChatFil` `useEffect` l.124 | `chatRepository.alsGelesen(konvId, michId)` | le MONTAGE du fil | une quittance de lecture au nom du salarié **par fil ouvert** — le visiteur pouvait en effacer douze en douze clics | garde `if (nurLesen) return;` — à l'écran, le fil `T12-C` s'ouvre, se lit, et le badge du chat reste **15** |
| **cliquer la pastille d'un coéquipier** | `MaChatSchichten#oeffneDirekt` | `chatRepository.direktOeffnen(...)` — **CRÉE** la conversation | le clic du visiteur | une conversation privée **existant au nom du salarié**, qu'il n'a jamais ouverte | garde en tête du `useCallback` + pastille `disabled` (RESERVE écran : aucun Schicht à deux chez les deux sujets) |
| **ouvrir la vue un jour d'anniversaire** | `MA` `useEffect` l.8491 | `setMsgs([... message 🎂])` | le MONTAGE de la vue | un message déposé dans sa boîte par une visite ; le vœu naissait du visiteur, pas de l'entreprise pour lui | garde `\|\|nurLesen` — le vœu n'est pas perdu : l'id `bday-<id>-<année>` le rend idempotent, il naîtra quand LUI ouvrira |
| **afficher une semaine entièrement verte** | `MaPlan` `useBestaetigung({onLegacy})` | `setConf({...conf,[k]:ts})` → `state:conf` | le RENDU de la semaine | la projection v1 de sa confirmation s'écrivait au seul affichage sous des yeux étrangers | garde `if(nurLesen)return;` en tête de `onLegacy` |
| **ouvrir la vue d'un salarié qui n'a jamais démarré** | `FirstLogin` | `setStammdaten` (langue, contact d'urgence, `setupOk`) | le MONTAGE, si `!me.setupOk` | la visite **consommait son premier démarrage** : il ne le verrait jamais | l'assistant ne se monte plus sous `nurLesen` |

**LA LEÇON, ÉCRITE POUR LA SUITE** : dans une vue empruntée, tout `useEffect`
qui écrit est suspect par construction — il se déclenche au REGARD. Les cinq
ci-dessus n'avaient aucun clic derrière eux. Quand une vue peut être ouverte
par quelqu'un d'autre que son sujet, « monter » n'est pas « agir ».


### `n°304` — les trois actes de la Geschäftsführung, du clic à l'écran aval (21.08)

| événement métier | geste écran | commande/handler | écriture | trigger/event | consommateur(s) | écran aval | preuve | état |
|---|---|---|---|---|---|---|---|---|
| une catégorie reçoit un QR par pièce | case `🚩 Signalmittel` dans `◈ Individuelle QR-Codes je Kategorie` | `qrEinzelKategorieSetzen(k, checked, wer)` | `state:material.qrEinzelKategorien` + ligne `audit` | aucun (réglage) | `material/logic.js#etikettenAnzahl`, `#qrEinheiten` | `🖨 Etiketten drucken (n)` | **joué** : 17 → **47** → 17 ; Audit `01:43 · wilfried_r@yahoo.fr · qr_einzel_kategorie` | **PROUVÉ** |
| une Ausgabe est annulée, la menge revient | `↩ Storno` sur une ligne du Journal → dialogue `Grund des Stornos?` (motif OBLIGATOIRE) | `ausgabeStornieren(id, wer, grund)` | `bewegungen` (origine marquée `storniert` + mouvement compensatoire) + `audit` + `logEreignis` | `logEreignis` → `state:eventlog`/`eventlog_archiv` | `echtzeitUebersicht`, `artikelStand`, la carte de l'article | Journal (2 lignes) + carte `6 im Lager · 4 draußen` | **joué** sur objet P-* : 87→88, stock rendu, Audit `01:46 · … · ausgabe_storniert` | **PROUVÉ** |
| une ligne de Verlauf est retirée | `🗑` sur une ligne du Journal → dialogue `Diese Verlaufszeile wirklich löschen?` (motif OBLIGATOIRE) | `bewegungLoeschen(id, wer, grund)` | `bewegungen` (ligne retirée) + `audit` (avec les DONNÉES supprimées) | aucun | `echtzeitUebersicht`, `artikelStand` | Journal + carte de l'article | **joué ×2** : 88→87→86, `P-N304` 0 ligne restante, Audit (102)→(104) | **PROUVÉ** |

**CE QUE CE TICK CONFIRME SUR LE DÉCLENCHEUR** : les cinq pouvoirs n'étaient pas
absents du code — ils étaient **inatteignables** pour un profil que la règle
autorise. Une fonction correcte que rien n'appelle au moment métier requis reste
défectueuse ; ici la variante est plus discrète encore — la fonction était
appelable, mais l'écran refusait de la rendre à celle qui y avait droit.
| **matériel jamais rendu devient « überfällig »** (Wortlaut 160) | aucun geste : c'est le TEMPS ou le PLAN qui déclenche | `offeneRueckgaben` recalculé à chaque montage (`useMemo` sur `heute = today0()`) | aucune écriture — c'est une LECTURE dérivée | ② `baustelleEnde(weeks) < now` **ou** ① `seit < now − RADAR_TAGE` | `legacy/App.jsx#radar`, `verfolgungKennzahlen`, `MaterialVerfolgung`, `BaustellenPostfach`, Wochenplan, `GfCockpit` | `Material ▸ Bestand & Radar` · `Material-QR ▸ 📊 Übersicht` · `Baustellen-Postfach` | **joué le 21.08**, `index-BysazaKA.js` : le transfert vers une Baustelle **finie** fait apparaître la ligne **dans la seconde**, avec son motif ; sa suppression la fait disparaître. `n305` | **PROUVÉ pour ②** |
| **… et la relance qui NE part PAS** | idem | `materialVorschlaege` / `rueckgabeFaelligNotifikationen` lisent `einsatzVorbei` | `notificationsRepository.sende` (id déterministe) | uniquement ② | `🤖 Vorschläge` · cloche `ma:<id>` | — | **déclencheur volontairement NON armé pour ①** (Q8 gelée) — banc `n305` ⑬⑯⑰ ; à l'écran, non observable tant qu'aucune position ① n'existe en production | **RESERVE — voir `P2` du 27.08** |
| **une remise est DÉFAITE par un mouvement compensatoire** (retour au comptoir, transfert, teilannahme) | le magasinier booke la Rückgabe au `🕓 Journal` ou au QR — jamais un geste sur la ligne de plan | `material/repository.js#bewegungBuchen` (`typ: "rueckgabe"`, `wer` = l'opérateur, `empfaenger` vide par construction) | 1 mouvement `rueckgabe` sur `state:material` | aucun : le déclencheur est le **rejeu** de la position par `#traegerAnteile` au montage suivant | `#traegerAnteile` → `#echtzeitUebersicht`, `#positionsTraeger`, `#meinMaterial`, `MaterialWaechter` → **et, depuis le `n°306`, `#materialPlanStatus`** | ligne « Plan (Mosaik) » · Einsatztabelle · mosaïque du Wochenplan · volet Material du Baustellen-Postfach | **joué le 21.08**, `index-BnxFKHir.js` : `T14-MA-B` sert 1 pièce à 15:35, la rend à 15:39 — son nom **quitte** le `STANDORT` des trois écrans et celui du porteur réel le remplace. **AVANT le `n°306`, le retour de 15:39 n'avait AUCUN effet sur ces écrans** : le lecteur ne regardait que la dernière `ausgabe`. C'était un **effet manquant**, pas un événement manquant — le mouvement existait, il était écrit, personne ne le rejouait ici | **PROUVÉ** |

---

## `n°307` — 21.08.2026 · L'AUTO-INSCRIPTION À L'ANNUAIRE DISPO

| étape | ce qui se passe |
|---|---|
| **geste écran** | la personne choisit un profil (`ProfilWahl`) ou entre dans la Disposition |
| **commande / handler** | `App.jsx#Dispo`, effet d'auto-inscription (montage + chaque nouvelle identité de `dispoProfiles`) |
| **décision** | `lib/roles.js#dispoEintragFaellig` — absent → inscrire ; même rôle → rien ; autre rôle **déjà établi par cette session** → rien ; autre rôle, session neuve → écrire |
| **écriture** | `setDispoProfiles` → `spiegelSchreiben` → `sSet("state:dispoprofiles")` (compare-and-swap) |
| **déclencheur en retour** | balayage 15 s + temps réel → `lade("state:dispoprofiles")` → nouvelle identité d'objet → l'effet **re-tourne** |
| **consommateur** | `ShowroomView` : liste des fonctions présentes, adressage d'un message **par fonction** |
| **écran aval** | Showroom (destinataires proposés) · messagerie Dispo (roster) |

**⚠ CE N'EST PAS UN DÉCLENCHEUR MANQUANT — C'EST UN DÉCLENCHEUR QUI REVENAIT.** Le retour par le
balayage est légitime (il fait vivre le temps réel) ; ce qui manquait, c'est **la mémoire de ce que
cette session avait déjà inscrit**, sans laquelle chaque retour rejugeait le fait d'une AUTRE session
et le corrigeait. Famille (ii) : la valeur écrite ne changeait rien pour personne — elle défaisait
seulement celle d'en face.

**Idempotence (NO-REENTRY)** : rejouer le montage n'a plus d'effet (mesuré avant correctif à rôle
inchangé : 0 écriture ; à prouver après correctif dans le cas à deux sessions — `RETEST-QUEUE` l.10).

**✅ NO-REENTRY PROUVÉ À L'ÉCRAN LE 21.08** (chunk `index-BWey5M1p.js`, `RETEST-QUEUE` l.10 `CLOSED`).
Le déclencheur revient toujours — **39 balayages `GET` mesurés sur le tick** — et il ne produit plus
qu'**UN SEUL effet**, celui du geste réel :

| commande métier | 1ᵉʳ passage | passages suivants |
|---|---|---|
| entrer dans la Disposition **à rôle inchangé** (`Profil wechseln` même profil, aller-retour `Mitarbeiter-Ansicht`, 45 s) | **0 écriture** | **0** |
| **changer vraiment de profil** (`Administrator` → `Geschäftsführung`) | **1 `PATCH`** `3482→3483` | **0** sur 40 s |
| **une 2ᵉ session** du même accès établit un **autre** profil | **1 `PATCH`** `3483→3484` | **0** des DEUX côtés sur ~110 s |
| revenir à un profil que l'annuaire porte déjà | **0** | **0** sur 35 s |

Le retour du balayage rejuge désormais le fait **de cette session** (`zuletzt`), plus celui d'en face :
la session `chefin` voit `master` dans la case partagée et **ne le corrige pas**
(`grund:"fremde_sitzung"`, **11 `GET` / 0 `PATCH`**). L'écran aval — `Showroom`, adressage **par
fonction** — rend **6 personnes / 5 fonctions**, identique sous `chefin` et sous `master`.

- **`n°308` — LE DÉCLENCHEUR EXISTAIT, IL LISAIT LA MAUVAISE VALEUR.** Chemin : *le temps passe (ou le plan se termine)* → `offeneRueckgaben` (calcul, `MaterialVerfolgung.useMemo` + `MaterialWaechter.useMemo`) → `ueberfaellig` + `grund` → **① `materialVorschlaege`** → `MaterialVorschlaege.jsx` → écran `🤖 Vorschläge` de la Disposition ; **② `rueckgabeFaelligNotifikationen`** (autre module) → `MaterialWaechter` → `notificationsRepository.sendeAlle` → cloche du Mitarbeiter **et** cloche `dispo:material`.
  Avant le `n°308`, ① et ② lisaient la MÊME condition (`einsatzVorbei`). Depuis, ① lit l'union et ② reste sur la fin d'Einsatz : **deux effets, deux déclencheurs, par décision de le propriétaire** (Wortlaut 163).
- ⚠ **UNE TROISIÈME CLOCHE QUE LE WORTLAUT 163 NE NOMME PAS** : `rueckgabeFaelligNotifikationen` émet AUSSI `…:dispo` (`an: "dispo:material"`, texte « Einsatz beendet, Material noch draußen »). Ce n'est ni la notification au Mitarbeiter de ① ni le Vorschlag de ②. Elle reste **exactement où elle était** (`einsatzVorbei`) — ne rien changer est le seul choix qui n'invente pas de règle. Question ouverte consignée dans `FRAGEN-LE PROPRIÉTAIRE.md`.

## `rueckgabe_faellig` — chemin geste → effet, PROUVÉ AUX DEUX BOUTS (21.08.2026)

Wortlaut 163 ①② · `n°308` · build `index-KQZOijNm.js`. Deux producteurs,
**un seul fait d'entrée**, et ils ne disent pas la même chose — c'est voulu.

```
geste écran : ⇄ Transferieren (MaterialVerfolgung.jsx l.174)
  → mat.transferBuchen (material/repository.js)
  → écriture state:material (Ausgabe sur la Baustelle cible)
  → offeneRueckgaben : ende = baustelleEnde(weeks, baustelle) = 15.08.2026
                       einsatzVorbei = true · zuLangeDraussen = false
                       grund = RUECKGABE_GRUND.einsatz
  ├─ CANAL DISPOSITION (Wortlaut 163 ②) ────────────────────────────────
  │   materialVorschlaege  (lit l'UNION `ueberfaellig`)
  │     → filtre entscheidungen[key]   ⚠ clé SANS temps — voir Q11
  │     → vorschlagGrundText(grund, ende)
  │     → MaterialVorschlaege.jsx `.kf-item-g`
  │   MESURÉ : « 1 noch draußen — Einsatz laut Plan beendet (2026-08-15). »
  └─ CANAL HOMME (Wortlaut 163 ①) ──────────────────────────────────────
      MaterialWaechter (sentinelle, au montage)
        → rueckgabeFaelligNotifikationen  (lit `einsatzVorbei` SEUL)
        → materialRueckgabeFaelligNotif(t.id, …)   → cloche du salarié
        → notification `an: "dispo:material"`      → cloche Disposition
      MESURÉ, cloche MA  : « … T8-BAU-KASKADE — bitte ins Lager
                             zurückbringen. » (1 Min.)
      MESURÉ, cloche Dispo: « … — Einsatz beendet, Material noch
                             draußen. » (Jetzt)
```

**LE DÉCLENCHEUR EXISTE ET IL EST TIRÉ** (famille (iii) écartée pour ce
chemin) : aucun geste supplémentaire n'a été nécessaire — le transfert
seul a produit le Vorschlag **et** les deux cloches.

**LA SORTIE EXISTE AUSSI** (règle `n°266`, re-prouvée sans la chercher) :
au transfert `T6 → T8`, la cloche `T6` **a disparu** ; au retour du
matériel au Lager, la cloche `T8` **a disparu** — cloche `84 → 85 → 84`.
Le fait cesse, le message cesse.

**LE CHEMIN QUI NE PART PAS** — mesuré le même jour, même écran :
`T12-A` (Einsatz **ouvert** au 15.02.2027, 1 dehors depuis le 21.08) et
`T12-C` (ouvert au 17.02.2027, 3 dehors depuis le 20.08) ne produisent
**ni Vorschlag ni cloche**. `einsatzVorbei = false` et `zuLangeDraussen`
pas encore vrai : les deux canaux se taisent, et c'est le comportement
exigé.

## n°309 (21.08) — LE GESTE DU PLAN, ET LES QUATRE PORTES QU'IL NE FRANCHIT PAS

```
geste écran : Material ▸ Woche (bearbeiten) ▸ T8-BAU-KASKADE ▸ + Material
              (TAG Mo 10.08.26 · P-N309-PLANRADAR · 2 · auf Baustelle)
   ↓ commande  updateWeek(wi, fn) → setPlanMaterial
   ↓ écriture  PATCH app_state key=plan:week:10.08-16.08.26  (v246→v251, verrou optimiste)
   ↓ lecture   materialVerlauf → materialBestand → planDraussenVorwochen
   ↓ écran     tuile GF « ⚠ Plan: draußen aus Vorwochen: 1 »              ← MESURÉ

PORTES NON FRANCHIES — chacune vérifiée à l'écran, pas déduite :
   ✗ offeneRueckgaben      → RÜCKGABE-RADAR (0), RÜCKGABEN OFFEN (2)     ← MESURÉ
   ✗ verfolgungKennzahlen  → ÜBERFÄLLIG 0                                ← MESURÉ
   ✗ MaterialWaechter/notif→ cloche 84 inchangée                         ← MESURÉ
   ✗ BaustellenPostfach    → T8-BAU-KASKADE : rien                       ← MESURÉ
   ~ materialVorschlaege   → VORSCHLÄGE DES RADARS (0)                   ← lu au SOL RENDU,
                             pas pendant le semis : fonction PURE de offeneRueckgaben,
                             dont l'état B est mesuré inchangé. Déduit, et dit comme tel.
   ✓ echtzeitUebersicht    → ligne « Plan (Mosaik) », qui NOMME sa source ← MESURÉ
```

**Ce n'est pas un déclencheur manquant** (famille iii) : ces portes **doivent** rester fermées.
Wortlaut 164 ③ l'exige mot pour mot — « pas de matériel sans `artikelId`, sans porteur et sans
`Rückgabe erfassen` possible dans le radar QR, le BaustellenPostfach, la sentinelle ou les
relances ». Le fait mesuré est qu'elles le sont, **et qu'elles l'étaient déjà** : le tick n'a
pas eu à les fermer, il a eu à prouver qu'il ne les avait pas ouvertes.


## 21.08.2026 — TEST 63 : du geste du salarié jusqu'aux cinq surfaces

```
geste     : ◐ Teilannahme bestätigen   (MaterialMaBereich.jsx l.207)
commande  : mat.uebergabeBestaetigen(id, maName, {annahme:"teilweise", mengeErhalten})
écriture  : bewegungen[origine] ← {annahme, mengeErhalten, empfangBestaetigt:true, …}
            + bewegungen[+1]    ← {typ:"rueckgabe", menge: gesamt-erhalten,
                                   quelle:"teilannahme", annahmeVon: id}
            + audit[+1]         ← {aktion:"uebergabe_teilweise", vorher/nachher}
déclencheurs :
   ├─ materialMelden(materialUebergabeAnnahmeNotif(…))  → cloche dispo:material
   └─ logEreignis({domaene:"material", aktion:"annahme_teilweise"}) → Protokoll
consommateurs d'écran :
   ├─ Journal du Lager   : chip `teilweise erhalten (6)` + ligne `↩ 4`
   ├─ ECHTZEIT-ÜBERSICHT : la remise quitte UNTERWEGS
   ├─ MEIN VERLAUF (MA)  : la paire 10 / 4
   ├─ NOCH BEI MIR (MA)  : le résidu 6
   └─ cloche (Dispo)     : « 6 angenommen, 4 zurück ins Lager », p-wichtig
```

**CHAQUE MAILLON EST VÉRIFIÉ À L'ÉCRAN** sur `P-TEST45-partiell` — aucun
déclencheur manquant (famille (iii)) sur ce chemin : les cinq surfaces
portent le fait.

**MAIS LE PREMIER MAILLON EST VERROUILLÉ** : le geste lui-même n'est
atteignable par aucun profil de la campagne (`n°303` + comptes `mitarbeiter`
désactivés). Un chemin complet dont l'entrée est fermée reste un chemin
prouvé **en aval**, non rejoué **en amont** — c'est exactement ce que dit la
`RESERVE ③` du TEST 63, et pourquoi elle n'est pas déguisée en `PASS`.



---

## `n°311` — ÉVÉNEMENT → EFFET : la veille qui écrit sans qu'on la regarde

| geste / événement | commande | écriture | déclencheur | consommateur | écran |
|---|---|---|---|---|---|
| ⇄ Transfert `A → B` | `MaterialVerfolgung` formulaire | `transferBuchen` → **paire** `rueckgabe(A)` + `ausgabe(B, uebergabeArt: "depot")` | — | `echtzeitUebersicht` | ligne `UNTERWEGS` sur `B` **✔ mesuré** |
| ↩ Zurücknehmen `B → Lager` | `MaterialAktionSheet` | `bewegungBuchen(rueckgabe)` | — | `unterwegsAnteile` | la ligne `UNTERWEGS` **disparaît ✔ mesuré** ; **avant le `n°311` elle restait** |
| **rien — le temps passe** | `useEffect` de `MaterialVerfolgung` l. 87-95 | `fehlschlagVerbuchen(id, « System (automatisch) », …)` | **âge > 14 jours** (`fehlgeschlageneKandidaten`) | stock de l'article | **AUCUN écran ne le demande ni ne l'annonce** — c'est une écriture **sans geste** |

**CE QUE CE TICK A TROUVÉ, ET QUI EST LA LEÇON** : un déclencheur **automatique** qui
écrit du stock est un consommateur comme un autre — et il lisait la mauvaise question.
Une famille **(iii)** n'est pas seulement « le déclencheur manque » : elle a une jumelle,
**« le déclencheur existe et se déclenche sur un fait faux »**. Personne ne l'aurait vu
avant le 03.09.2026, et il aurait signé de son propre nom.

**Chemin fermé aux deux bouts** : à la lecture (`fehlgeschlageneKandidaten` ne voit plus
que ce qui est dehors) **et** à la porte (`fehlschlagVerbuchen` refuse avec son motif
nommé). L'écran, lui, ne propose plus le bouton — les trois moitiés de la même règle,
une seule fonction.

---

## `n°312` — LE CHEMIN « UNE REMISE N'ARRIVE PAS » MESURÉ DE BOUT EN BOUT (21.08.2026, file l.170)

**GESTE D'ÉCRAN → COMMANDE → ÉCRITURE → CONSOMMATEURS**, tout mesuré dans le même clic :

```
🕓 Journal ▸ ⚠ Nicht angekommen  (MaterialVerfolgung.jsx)
   └─ boîte « Warum ist die Ausgabe nicht angekommen? » · Grund (Pflicht)
        └─ repository.js#fehlschlagVerbuchen(id, wer, grund)
             ├─ logic.js#uebergabeUnterwegsMenge  ← LE PLAFOND (= 2, pas 4)
             ├─ refus nommé si draussen = 0  (« bereits zurück im Lager »)
             └─ sSet("state:material")   ─── PATCH v161 [200]
                  ├─ bewegung marquée fehlgeschlagen (reste debout)
                  ├─ rueckgabe { menge: 2, notiz: « … (nur 2 von 4 noch draußen) » }
                  └─ audit { aktion: "ausgabe_fehlgeschlagen" }
             └─ logEreignis(domaene:"material", aktion:"ausgabe_fehlgeschlagen")
                  ├─ state:eventlog        ─── PATCH v816 [200]
                  ├─ state:eventlog_archiv ─── PATCH v229 [200]
                  └─ state:notifv2         ─── PATCH v938 [200]

CONSOMMATEURS EN AVAL, TOUS RE-LUS À L'ÉCRAN DANS LE MÊME TICK :
  logic.js#artikelStand        → fiche article : SH2 Scheibe 37 im Lager · 0 draußen
  logic.js#echtzeitUebersicht  → la ligne UNTERWEGS s'éteint : (31) → (30)
  KPI Material-QR              → 1 · 2 · 4 · 0   (retour exact au BEFORE)
  RÜCKGABEN OFFEN              → (2)
  🕓 Journal                    → (100) → (101), ligne FEHLSCHLAG-RÜCKBUCHUNG
  MaterialVerfolgung.jsx       → le bouton ⚠ disparaît de cette remise
```

**AUCUN DÉCLENCHEUR MANQUANT — FAMILLE (iii) ÉCARTÉE PAR LA MESURE** : les quatre
écritures attendues sont **toutes** parties (`state:material`, les deux journaux
d'événements, la notification), et **rien d'autre** n'a été écrit de tout le tick — 952
requêtes `/rest/v1/`, 4 `PATCH`, zéro `POST`, zéro `DELETE`, zéro 4xx/5xx. La règle est
appelée **au moment où le fait arrive**, et son effet atteint tous ses consommateurs.

⚠ **LE SEUL MAILLON QUI N'EST PAS JOUABLE** : la porte jumelle `uebergabeBestaetigen`
(`voll` / `teilweise` / `abgelehnt`) porte le même plafond, prouvé au banc aux quatre
cas, mais son **seul** déclencheur d'écran est la carte du salarié — `disabled` en vue
empruntée (Wortlaut 162). `RESERVE` l.172, condition de sortie : un compte `mitarbeiter`
réel. **La carte, elle, a été mesurée** : elle annonce `2`, la part exacte.

## `n°314` · ÉVÉNEMENT → EFFET — 21.08.2026

| geste écran | commande | écriture | déclencheur | consommateur | écran aval |
|---|---|---|---|---|---|
| clic `⚠ Nicht angekommen` | `frage({...})` — **lecture seule**, aucune écriture | — | — | `Bestaetigen.jsx` | **la boîte : `2/4` + le motif de l'écart** |
| `Fehlschlag melden` | `mat.fehlschlagVerbuchen(b.id, wer, grund)` | `bewegungen += rueckgabe{menge: draussen}` + `ausgabe.fehlgeschlagen` + `audit` | `logEreignis(material/ausgabe_fehlgeschlagen)` | `artikelStand` · Journal · cloche | ligne `↩ Rückgabe · 2 · … (nur 2 von 4 noch draußen)` · carte **37 im Lager** · bouton **disparu** |
| clic `↩ Storno` (ligne) | `frage({...})` — **lecture seule** | — | — | `Bestaetigen.jsx` | **la boîte : `2/3` + le motif** |
| `Stornieren` | `mat.ausgabeStornieren(b.id, wer, grund)` | `rueckgabe{menge: min(menge, jeBaustelle)}` + `ausgabe.storniert` + `audit` | `logEreignis(material/ausgabe_storniert)` | idem | ligne `↩ Rückgabe · 2 · « Storno der Ausgabe — … »` · carte **37 im Lager** |

**AUCUN DÉCLENCHEUR MANQUANT (famille iii) ICI** : le chemin geste → commande → écriture →
événement → écran était **complet avant ce tick** et l'est resté. Ce défaut-ci était de la
**famille (ii)** — une valeur calculée, déjà lue par deux consommateurs, qu'un troisième
ignorait.

⚠ **CE QUE CE TICK AJOUTE À CE REGISTRE, ET QUI VAUT AU-DELÀ DU MATÉRIEL** : une boîte de
confirmation est **un consommateur du fait**, au même titre qu'un écran ou qu'une porte.
Quand elle promet un effet, **elle doit lire l'autorité qui produira cet effet**. Trois
boîtes de ce module promettaient un retour ; **une seule** lisait la bonne source
(`n°261`). Le motif est cherchable ailleurs : *toute `frage()` dont le `details` promet un
mouvement et dont le `text` affiche une quantité issue de l'objet plutôt que du calcul de
la porte.*

---

## `n°315` — LE DÉCLENCHEUR DE **SORTIE** D'UN AVIS DE CAPACITÉ · 21.08.2026

**Famille (iii) fermée.** Le chemin d'**entrée** existait et fonctionnait ; le chemin de
**sortie** n'existait pas — la définition même de la troisième famille : la règle est
juste, elle est lue, et **rien ne l'appelle quand le fait arrive**.

**ENTRÉE (existait déjà, non régressée — re-mesurée)**

`Baustellen ▸ Neue Zuordnung ▸ Anlegen` → `_zuordnungen.anlegen` → `pruefeKapazitaet`
→ `kapazitaetsBilanz.ueberplant = true` → `melde({id:"uk-kap:<drole>:<uid>", prioritaet:"warnung"})`
→ `notificationsRepository.sende` → `state:notifv2` → `list(who)` → `gruppiere` → section
**INFOS** → `prioKlasse("warnung") = "info"` → `nc-item p-info erledigt` → **badge +2**.
*Mesuré : 84 → 88, puis 86 → 90, puis 88 → 92.*

**SORTIE (n'existait NULLE PART — c'est le défaut)**

| le fait qui règle le problème | le geste d'écran | ce qui était appelé AVANT | ce qui est appelé MAINTENANT | mesure |
|---|---|---|---|---|
| l'occupation planifiée cesse | `⏹ beenden` | **rien** | `pruefeKapazitaet` → `zieheKapazitaetZurueck` | badge **90 → 88** |
| la maison sort du parc | `🗑 Löschen` | **rien** (la cascade emportait Zuordnungen et contrats, pas la cloche) | `zieheKapazitaetZurueck` | badge **92 → 90** |
| le plan redescend sous la capacité | Zuordnung `aendern` | `pruefeKapazitaet` — **qui calculait `ueberplant === false` et ne faisait rien** (forme (ii)) | branche de retrait | banc ④ |
| la capacité monte au-dessus du plan | `✏️ Ändern` (`plaetze`) | **rien** | retrait **seulement** | badge **88 → 86** |

**LE CONTRE-CHEMIN, PROUVÉ AUSSI** : `✏️ Ändern` `plaetze 1 → 2` alors que `3 geplant`
→ `ueberplant` **reste vrai** → **aucun retrait**, badge **90 → 90**. Un déclencheur qui
tire toujours ne vaut pas mieux qu'un déclencheur absent.

**LE CHEMIN QUI RESTE MUET, ET C'EST DIT** : un avis dont l'**objet référencé n'existe
plus** n'a plus aucun geste pour l'atteindre — les deux `uk-kap:FINALTEST-UK-02` du 13.08
en sont la preuve vivante, mesurées présentes avant **et** après le correctif. Enfilé `P3`.

**TROIS AUTRES SORTIES MANQUANTES, RECENSÉES AU BALAYAGE, NON POSÉES** :
`uk-zahlung:*` et `uk-vertrag:*` (le fait « le loyer est payé » / « le contrat est
terminé » se produit, et le `useEffect` qui les a posées ne les retire pas → file `P2`) ·
`uk-belegt-namenlos:*` (le fait de clôture n'est **calculé nulle part** → file `P3`).

---

### 21.08 · `n°316` — DEUX SORTIES POSÉES SUR TROIS (RETEST `P2` l.180)

Le paragraphe ci-dessus recensait **trois** sorties manquantes. **Deux sont posées.**

| événement métier | geste d'écran | commande / écriture | déclencheur du RETRAIT | consommateur | écran aval | mesuré |
|---|---|---|---|---|---|---|
| le loyer est payé | `💶 erfassen` | `unterkunftZahlungRepository#erfassen` → `state:unterkunft_zahlungen` | `zahlungStatus → "Bezahlt"` ⇒ l'échéance quitte `faelligkeiten` ⇒ quitte le **soll** ⇒ `raeumeAuf("uk-zahlung:")` | `state:notifv2` | cloche · `ZU ERLEDIGEN` | **oui** — panneau `(12)→(11)`, badge `96→90`, `ZU ERLEDIGEN 45→43` |
| le contrat est terminé | `⏹ Vertrag beenden` | `unterkunftVertragRepository#beenden` → `state:unterkunft_vertraege` + `eventlog` | `status "Beendet"` ⇒ **les DEUX** alarmes quittent `vertragsAlarm` ⇒ quittent le soll ⇒ `raeumeAuf("uk-vertrag:")` | `state:notifv2` | cloche | **oui** — badge `90→92` (les 2 annonces de l'acte) puis `92→88` au rendu suivant |
| la deadline de résiliation passe | **aucun geste** — le temps | aucune écriture | `kr < 0` ⇒ sort de `vertragsAlarm` ⇒ sort du soll ⇒ retrait au **prochain rendu** de l'Übersicht | `state:notifv2` | cloche | **oui** — `Kündigungsfrist: 3 Tage (2026-08-16)` ×2, échue depuis 5 jours, **retirée** |
| l'objet référencé est supprimé | `🗑` sur la maison (le 13.08) | — | impossible à figurer dans le soll ⇒ retrait | `state:notifv2` | cloche | **oui** — les 4 avis `FINALTEST-VERMIETER-02` (maison `60bc9282…`) **partis** |

⚠ **CE QUE CE TABLEAU DÉMONTRE ET QUI N'ÉTAIT PAS ACQUIS** : les deux dernières lignes
n'ont **aucun geste d'écran**. Un événement peut donc se produire **sans que personne ne
l'émette** — le temps qui passe, un objet supprimé ailleurs. Une sortie **au geste** (la
forme du `n°315`) est structurellement incapable de les servir ; seule une sortie **par
comparaison de liste**, rejouée à chaque rendu de l'écran émetteur, les atteint. C'est la
distinction que la file `P3` l.184 doit trancher pour `uk-kap`, et elle est désormais
**mesurée**, pas supposée.

**LA SORTIE QUI RESTE MANQUANTE** : `uk-belegt-namenlos:*` — « Belegung ohne
Mitarbeiter-Konto ». Son fait de clôture n'est **calculé nulle part** : l'application ne
sait pas quand cette Belegung reçoit enfin un `maId`, ni quand la personne est prévenue
autrement. **On n'invente pas la condition.** File `P3`, inchangée.

---

### 21.08 — `uk-belegt-namenlos` : LA SORTIE MANQUANTE EST DEVENUE UNE **ABSENCE MESURÉE**

Le paragraphe ci-dessus disait « son fait de clôture n'est calculé nulle part ».
La mesure de la file `P3` l.182 (`SZENARIEN.md`, même jour) le **prouve** et va
plus loin : **il n'y a pas non plus de porte**.

| maillon | ce qui existe | mesuré |
|---|---|---|
| **geste d'écran** | `+ einquartieren`, champ **« NAME (FREI ODER AUS DER LISTE) »** — `input[type=text]`, `list="uk-manames"` (69 noms), **non requis** | la branche sans compte est **atteignable par conception** (formulaire ouvert, lu, **annulé**) |
| **commande** | `unterkunftZuordnen` → `unterkunftRepository.belegen` | `maId` résolu **au seul moment de la création** (`m.name === beleg.wer`) |
| **écriture** | `state:unterkunft` | l'occupation naît avec `maId: null` |
| **émission** | `melde({ id: "uk-belegt-namenlos:<drole>:<b.id>" })`, `an: "dispo:unterkunft"` | id **déterministe**, donc retrouvable sans registre |
| **consommateur** | cloche → `INFOS` | **0 en production** ce jour (171 lignes, période `Alle`, `einzeln`) |
| **RETRAIT** | **AUCUN** | ni dépôt (`zurueckziehen` jamais appelé sur ce préfixe), ni balai (`aufraeumen.js#PRUEFBARE` = 3 familles), ni `✕` par ligne (`NotificationCenter.jsx` n'a que `nc-close`), ni geste : **la colonne `WER` d'une occupation est du texte nu — 0 `input`, 0 `select`, 0 `button`** |

**FAMILLE (iii) SOUS SA FORME LA PLUS PURE** : le déclencheur ne manque pas à un
endroit, **il manque partout** — aucun des quatre mutateurs d'une Belegung
(`belegen`, `belegungAendern` qui n'écrit que `{von}`/`{bis}`, `freigeben` qui ne
pose que `bis`, `tagSetzen` qui ne travaille que sur des hommes du plan) ne peut
même **constater** le fait de clôture, puisque ce fait n'est pas défini.

⚠ **LE SEUL RETRAIT EXISTANT N'EN EST PAS UN** : `notifications/repository.js`
l.553-573 (`kuerzen`) supprime, au-delà de **2 000** notifications, celles que leur
destinataire a **LUES** — c'est-à-dire exactement le critère que le §11 interdit
(« la notification disparaît quand le problème est RÉSOLU, pas quand elle est
lue »). Une disparition par **pression mémoire** n'est pas une résolution.

**RIEN N'EST TRANCHÉ ICI** : « quand ce problème est-il réglé ? » est porté à
`FRAGEN-LE PROPRIÉTAIRE` **`Q14`** avec ses quatre branches opposées ; la file l.182 passe
`OPEN` → `RESERVE`, condition de sortie = cette réponse.


## `n°318` — LE MAILLON « RETRAIT » DE `uk-kap` EXISTE, ET IL EN A DEUX · 21.08.2026

**LE CHEMIN, DES DEUX CÔTÉS**

| étape | avant le `n°318` | après |
|---|---|---|
| geste d'écran | Zuordnung `anlegen`/`aendern`/`beenden`, Unterkunft `aendern`/`loeschen` | inchangé |
| commande | `_zuordnungen.*` / `_roh.*` | inchangé |
| écriture | `state:unterkunft_zuordnungen` / `state:unterkunft` | inchangé |
| déclencheur ENTRÉE | `pruefeKapazitaet` → `melde` | inchangé |
| déclencheur SORTIE | `zieheKapazitaetZurueck` — **seulement si l'objet existe** | **+ le rendu de `UnterkunftUebersicht`, qui repasse devant toutes les maisons** |
| consommateur | `notificationsRepository.list` → `gruppiere` | inchangé |
| écran aval | `NotificationCenter` | inchangé |

**L'ABSENCE QUE LE TICK DU 21.08 (l.182) AVAIT MESURÉE EST COMBLÉE** : le maillon RETRAIT
existait pour `uk-zahlung`, `uk-vertrag` (`n°316`) et pour `uk-kap` **au geste** (`n°315`) ;
il manquait pour `uk-kap` **hors geste**. C'est la troisième fois que la campagne rencontre la
même forme : `n°266` (sentinelle qui savait entrer, pas sortir), `n°268` (avis écrit **au
geste**, personne ne repasse), et ici. **Le motif structurel se lit maintenant en une phrase :
un avis à id déterministe a besoin d'un lieu qui repasse devant l'ENSEMBLE de ses objets ; le
geste ne suffit jamais, parce qu'un objet supprimé ne produit plus de geste.**

⚠ **LES FAMILLES QUI N'ONT TOUJOURS PAS CE MAILLON, RECENSÉES SANS ÊTRE TRANCHÉES** :
`uk-belegt-namenlos` (mesuré à la l.182 : **aucune** porte de sortie, gelé sur `Q14`) ·
`fg-vorschlag`, `fg-storno`, `fg-fz`, `fg-ausfall` (module Fahrgemeinschaft, jamais visité par
cette campagne) · `stat-alarm` · `nt-ein`. **Aucune n'est corrigée ici** : chacune demande de
savoir dire quand SON fait est réglé, et la doctrine de `aufraeumen.js` refuse de deviner.

## 21.08 · `n°320` — DE LA CELLULE DU PLAN À L'ÉCRAN DU SALARIÉ

`Einsatzplanung ▸ cellule (saisie libre)` → `weekEinsaetze` (`clean`) →
`allEinsaetze` → **`nextShifts(data, name)`** → ① `App.jsx` l.8688 (liste de
ses Schichten) · ② l.9027 (`NÄCHSTE SCHICHT`) · ③ l.9083 `buildICS` (le
calendrier de son téléphone).
`Stammdaten ▸ Name (saisie libre, écrite BRUTE)` → `MaViewSwitch` l.1543
`onPick(m.name)` → `MA({name})` → **le même `name`**, non normalisé.

`Anträge ▸ Urlaub/Krank genehmigt` → `buildAbsences` (clé `absKey`) →
`isAbsent` → ① cartes `ABWESEND`/`KRANK` du `Plan` · ② `Freie Tage` (l.9090)
· ③ l'avertissement « X ist krankgemeldet — aber eingeplant » ·
④ `teamHatSakra` (n°341, numéroté n°108 jusqu'au 26.08).

**Ce que le n°320 établit** : la jonction entre les deux chemins est un
**appariement de noms**, et il était fait à l'octet près à **30 endroits**.
Aucun déclencheur ne manquait — c'est la **porte** qui était trop étroite
(famille (i)). Le revers compte aussi : `x.name !== name` (exclusion de
soi-même) est **le même appariement**, et il produisait à l'écran
`👥 Mit: T4-MA-STORNO, T14-MA-B` — l'homme parmi ses propres collègues.

## 22.08 — `fahrgemeinschaft` : GESTE → COMMANDE → ÉCRITURE → CONSOMMATEUR → ÉCRAN

| geste écran | commande | écriture | déclencheur | consommateur | écran aval | mesuré |
|---|---|---|---|---|---|---|
| `+ Mitfahrer` → `Einsteigen` | `einsteigen(id,{maId,name})` | `state:fahrgemeinschaft` v28→v29 | `invalidiere()` | `freiePlaetze`, `fgAnalyse`, `fgAktualitaet` | `3 PLATZ/PLÄTZE FREI`, `🧑‍🤝‍🧑 T14-MA-B`, bandeau `🚫`, `Nicht optimiert (2)` | ✅ |
| `Einsteigen` **répété** | idem | **aucune** | — | — | toast `Sitzt schon in diesem Auto.` | ✅ |
| `↩ <nom>` | `aussteigen(id, maId)` | v29→v30 | `invalidiere()` | idem | `4 PLATZ/PLÄTZE FREI`, `noch niemand`, bandeau disparu, `Nicht optimiert (3)` | ✅ |
| `Einsteigen` sous nom divergent | `einsteigen` avec `maName()` à 9 car. | v30→v31 | `invalidiere()` | idem | mêmes surfaces, **identiques au caractère près** | ✅ |

**AUCUN DÉCLENCHEUR NE MANQUE** sur ce chemin : `invalidiere()` est appelé par
les deux commandes (`repository.js` l.124 et l.139) et l'écran s'est
**effectivement** rafraîchi aux quatre gestes, sans rechargement.

**DEUX EFFETS SECONDAIRES ÉCRITS PAR LA COMMANDE, ET NON VÉRIFIÉS À L'ÉCRAN** :
`logEreignis({domaene:"fahrgemeinschaft", aktion:"eingestiegen"|"ausgestiegen"})`
(l.122 et l.137) devrait produire quatre entrées au `Verlauf (wer hat was
getan)`. **Non ouvert ce tick** — dit plutôt que supposé.
*Condition de sortie* : ouvrir le `Verlauf` filtré sur le domaine
`fahrgemeinschaft` et compter les quatre lignes du `2026-08-22`.

### 22.08 — écriture d'une cellule de plan → charge hebdomadaire

`geste d'écran` : frappe dans `input.k2-in.cell` (`Gemeldet als`).
`commande` : `setP(bi, pi, d, "gemeldet", valeur)` (`App.jsx` l.3072).
`décision` : `zellenEntscheidung` (`einsatzsteuerung/logic.js` l.3058) →
`namensPatch` → porte `darfEingeplantWerden`.
`écriture` : `plan:week:<tag>` (mesuré : **v231 → v237**, six écritures, une
par frappe — **aucune écriture muette, aucune écriture double**).
`conséquence` : `weekEinsaetze` → `weekAuslastung` → pastille `Σ h/W` ;
`perMA` → `Wochen-Übersicht`.
`écran aval` : les **deux** vérifiés, valeurs citées.

**DÉCLENCHEUR PRÉSENT ET IMMÉDIAT** : la pastille a suivi **chaque** frappe
sans rechargement. Rien de dormant sur ce chemin.

⚠ **NON VÉRIFIÉ, ET DIT** : un nom inconnu écrit dans une cellule laisse un
`maId` **vide** ; je n'ai **pas** ouvert le `Verlauf (wer hat was getan)` pour
voir si ces six écritures y sont journalisées. *Condition de sortie* : ouvrir
le `Verlauf` après une écriture de cellule.
---

## `n°325` — L'ÉVÉNEMENT QUI N'ARRIVAIT NULLE PART

    fait        « la porte a écarté cette personne, pour ces motifs »
    producteur  einsatzsteuerung/logic.js#darfEingeplantWerden  (depuis le 09.08)
    AVANT       consommé par setP, l.3217, Team vom Vortag — et JETÉ par
                l'assistant (`zu(n)` ne gardait que le booléen)
    APRÈS       tuerLage le conserve -> kandidatenBefund.gesperrt -> le bouton
                et le panneau du Wochenplan

**C'EST UNE FAMILLE (ii), PAS UNE (iii).** Le déclencheur existait et se
déclenchait ; c'est le **consommateur** qui jetait la valeur. La distinction
compte pour le prochain balayage : chercher « la fonction n'est jamais
appelée » n'aurait rien trouvé ici. Le motif à chercher est **`.erlaubt` lu
sans ses `gruende`** — 18 occurrences dans `src/`, dont une seule produisait
un écran menteur.
---

## 22.08 — RETEST `P1` l.197 : GESTE → COMMANDE → ÉCRITURE → CONSOMMATEUR → ÉCRAN

**L'ÉVÉNEMENT** : « la Verwaltung déclare qu'un document devient obligatoire ».

 · **geste d'écran** — clic sur le bouton de la colonne
   `PFLICHT (SPERRT ALLES)`, ligne du type.
 · **handler** — `VerwaltungBereich.jsx#pflichtUmschalten` (l.268-271) :
   réenregistre **la fiche entière** avec `pflicht` inversé.
 · **commande** — `verwaltung/repository.js#dokumentTypSpeichern` : valide
   (`dokumentTypFehler`) **après** avoir ramené une catégorie illisible sur
   `sonstiges`, puis écrit.
 · **écriture** — `state:verwaltung.dokumentTypen[i].pflicht`.
 · **déclencheur** — aucun événement asynchrone : la lecture est **dérivée**.
   `queryClient` réinvalide, les consommateurs recalculent au rendu.
 · **consommateurs** — `logic#maPlanbar` → `#nichtPlanbar` (écran
   `WER IST NICHT PLANBAR`) ; `logic#istVoraussetzung` (colonnes de la matrice
   et rendu du bouton) ; `einsatzsteuerung#darfEingeplantWerden` (porte de
   planification) ; `planungsAssistent#tuerLage` (panneau `🧠`, via le `n°325`).
 · **écran final mesuré** — les 69 dossiers gagnent puis reperdent leur sixième
   motif, **dans le même tick**.

**FAMILLE (iii), CHERCHÉE ET NON TROUVÉE ICI** : le déclencheur ne manque pas.
La bascule est visible **immédiatement** en aval, sans rechargement de page et
sans second geste — mesuré aux deux sens. Ce qui manquait au `n°324` n'était pas
un déclencheur, c'était **une porte de trop en amont** (famille (i)) : la
commande refusait d'écrire, donc l'événement n'existait jamais.



## 22.08 — RETEST `P2` l.201 : TROIS CHEMINS ÉCRITS, TESTÉS, ET QUE RIEN N'ATTEINT

L'audit de la famille (iii) cherche d'ordinaire un **déclencheur manquant**. Ce
tick en a trouvé une variante voisine, trois fois : le déclencheur existe, le
consommateur existe, et **c'est la garde de l'appelant** qui coupe le fil avant
qu'il ne serve.

| # | geste d'écran | chaîne écrite | où le fil est coupé | ce que l'écran montre à la place |
|---|---|---|---|---|
| ① | ouvrir un Kasten sur un jour **sans personne nommée** | `k2-dayh` → `schichtBereitschaft` → contrôle `personal` « niemand eingeplant » (`blockierend`) + `loesung` « verfügbar: A, B, C » | `App.jsx` **l.3209** `if(!leute.length)return null;` — **avant** l'appel | **rien** : la pastille `⚙` n'existe pas. Mesuré sur `T18-BAU-KRANK` **Dienstag** et **Samstag** (`chips: []`) |
| ② | même Kasten, jour **avec** personnes, aucun conducteur | `schichtBereitschaft` → contrôle `fahrer` → `loesung` « möglich: X, Y » depuis `fahrerKandidaten` (`bereitschaft.js` l.102-106) | `App.jsx` **l.3259-3266** : le paramètre **n'est pas passé**, défaut `[]` | `• kein Fahrer mit einsetzbarem Fahrzeug`, **sans** son `→` |
| ③ | afficher le bandeau `Optimierbar` | `optimierbareSchichten` → `for(const sch of o.bewertbar)` → `befundFor` l.4181 → `.kandidaten` → proposition `💡` | `App.jsx` **l.4178** : `o.bewertbar` est **vide sur les onze semaines** (`0 / 23`) | `0 / 7` + les **quatre causes nommées** (`FAHRZEUGANTEIL`, `KRAFTSTOFF`, `LOHN + ZUSCHLÄGE`, `UNTERKUNFT`) |

**La différence qui compte, et qui décide de la suite.** ③ **n'est pas un
défaut** : le bandeau **dit** pourquoi il ne propose rien, cause par cause — un
optimiseur muet et un optimiseur qui n'a rien trouvé s'écrivent autrement, et
c'est écrit. ① et ② **sont** des défauts de forme (ii), consignés en file avec
leur motif de non-réparation : leur correctif serait **invérifiable à l'écran**
tant que la porte écarte les 69, et la campagne ne déploie pas ce qu'elle ne
peut pas mesurer.

**Chaîne confirmée vivante dans le même tick** (contre-épreuve, sans quoi le
tableau ci-dessus ne prouverait que du silence) : `clic 🧠 Assistent` →
`setFreiOpen` → `kandidatenBefund` → `gesperrt{anzahl, personen, nachCode}` →
panneau → `⛔ Gesperrt: 69 · Dokument 69 · abwesend 1` + **10 noms motivés** +
`… 59 weitere`. Le fil du `n°325` **conduit**, du geste jusqu'au texte.

---

## TEST 64 — LE STORNO D'UNE AUSGABE : GESTE → EFFET (22.08, mesuré de bout en bout)

| étage | ce qui se passe | mesuré |
|---|---|---|
| geste | `📷 QR-Verfolgung › 📊 Übersicht` → carte de position → `✕ Ganze Position stornieren` | bouton présent **sous Materialwirtschaft** (2×, une par position) ; le Storno **par remise** du Journal, lui, est gardé `admin` → `↩ Storno` = **0** dans ce profil |
| garde | `MaterialVerfolgung.jsx#ausgabeStornieren` l. 304-309 : `stornoReichweite` **avant** la question — rien à storner ⇒ refus **avant** de faire taper un motif | boîte ouverte, cible nommée : « 1× Ausgabe: • 21.08.2026, 05:23 · 1 · T4-MA-STORNO » |
| motif | `frage({eingabe:{pflicht:true}})` — le bouton reste fermé tant que le motif est vide **après `trim`** | `""` → `disabled:true` · `"   "` → `disabled:true` · motif → `disabled:false` |
| cible relue | l. 346 : `stornoReichweite(...).kandidaten` **relu à la seconde du oui**, pas au rendu | 1 cible, 1 appel |
| commande | `hooks.js#ausgabeStornieren` → `material/repository.js#ausgabeStornieren` l. 573-603 | — |
| écriture | `bewegungen` : l'Ausgabe passe `storniert:true` + `storniertGrund/Von/Ts` ; une `rueckgabe` neuve est poussée avec `quelle:"storno"` et `stornoVon:<id>` ; `audit` reçoit `ausgabe_storniert` | `state:material` **v178** |
| événement | `logEreignis({domaene:"material", aktion:"ausgabe_storniert", vorher:"auf Baustelle", nachher:"storniert"})` | `state:eventlog` **v874** + `state:eventlog_archiv` **v285** |
| notification | dérivée de l'événement | `state:notifv2` **v994** |
| consommateur 1 | Journal (`tab journal`) | ligne d'origine **présente** + `wchip red :: storniert` ; compensation + `wchip amber :: Storno-Rückbuchung` ; compte **117 → 118** |
| consommateur 2 | `Verlauf` (`logic.js#materialDokumentVerlauf` l. 205-211, `b.storniert ? "storniert"`) | colonne STATUS = **`storniert`** |
| consommateur 3 | fiche article (`artikelStand`) | `6 im Lager · 4 draußen` → **`7 · 3`**, `gesamt 10` immobile |
| consommateur 4 | KPI + `ECHTZEIT-ÜBERSICHT` (`logic.js#echtzeitUebersicht`) | `MENGE DRAUSSEN 4→3`, `BAUSTELLEN 2→1`, `(30)→(29)` |
| **non-consommateur, et c'est prouvé** | les **Vorschläge** | `ausgabeStornieren` **ne touche jamais** `vorschlagEntscheiden` : la clé `rueckgabe_faellig|<artikel>|<baustelle>` n'est **pas** consommée. Re-mesuré après re-semis : `VORSCHLÄGE DES RADARS (0)`, « Keine offenen Vorschläge ». **C'est la différence exacte avec le piège du `✓ Rückgabe-Prozess öffnen`, qui brûle la cible pour toujours.** |

**CE QUE CE CHEMIN ÉTABLIT POUR LA CHASSE À LA FAMILLE (iii).** Le déclencheur
existe et il est atteint : le geste d'écran appelle bien l'action métier
(acquis du `n°147`, re-vérifié — l'audit, le `quelle:"storno"` et le
`stornoVon` sont tous les trois présents dans la donnée écrite), et **quatre**
consommateurs distincts rendent l'effet. Aucun maillon muet sur ce chemin.

---

## TEST 65 — SORTIE JAMAIS ARRIVÉE · 22.08.2026 · geste → commande → écriture → conséquence → écran

Deux chaînes complètes, établies à l'écran sur `index-tdP2rsjq.js`, profil
Materialwirtschaft, corrélation `P-K65-20260822-001`.

### CHAÎNE 1 — SEMER UNE REMISE DÉPOSÉE

```
geste     : fiche article SH2 Scheibe › ➡ Materialausgabe starten
            ÜBERGABEART = depot  →  la garde photo apparaît DANS LE MÊME RENDU
            (« FOTO DES ABLAGEORTS * », 1 input[type=file], bouton disabled:true)
            photo attachée → disabled:false
commande  : materialRepository.ausgabeBuchen({ artikelId, baustelle:"T12-D-APRES",
            menge:2, uebergabeArt:"depot", empfaenger:"T4-MA-STORNO", fotoId })
écriture  : POST app_state [201]  → clé neuve file:<id> (le blob de la photo)
            PATCH state:fileindex v27
            PATCH state:material  v180
            PATCH state:notifv2   v996
conséquence: la remise entre dans l'ensemble « sans réponse ET encore dehors »
            (uebergabeUnbeantwortet ∧ unterwegsAnteile > 0)
écrans    : toast .toast ok « ✓ Ausgegeben an T12-D-APRES · 2 »
            fiche article        35 im Lager · 2 draußen
            ECHTZEIT-ÜBERSICHT   (30) → (31), ligne « … Ausgabe (Depot) · UNTERWEGS »
            KPI                  1/2/4/0 → 2/3/6/0
            JOURNAL              (119) → (120), la ligne porte ⚠ Nicht angekommen
```

### CHAÎNE 2 — LA DÉCLARER ÉCHOUÉE, PAR UN HUMAIN, SANS ATTENDRE

```
geste     : 🕓 Journal › ⚠ Nicht angekommen (profil NON-admin)
            boîte : « Warum ist die Ausgabe nicht angekommen? »
                    cible NOMMÉE avant le geste : SH2 Scheibe · 2 · T12-D-APRES
            motif "" → disabled:true · "   " → disabled:true · réel → disabled:false
commande  : materialRepository.fehlschlagVerbuchen(id, wer, grund)
écriture  : PATCH state:material        v181  (marquage + compensation)
            PATCH state:eventlog_archiv v286  ┐ logEreignis
            PATCH state:eventlog        v875  ┘
            PATCH state:notifv2         v997
conséquence: l'Ausgabe quitte l'ensemble des candidats — donc ni le bouton
            ni la veille des 14 jours ne peuvent la reprendre
écrans    : toast .toast ok « Fehlschlag gebucht — Material zurück im Lager ✓ »
            JOURNAL     (120) → (121) — +1 exactement
                        ligne d'origine : wchip red « fehlgeschlagen »,
                        title = motif + auteur ; notiz intacte ; 📎 Foto öffnen
                        compensation    : wchip amber « Fehlschlag-Rückbuchung »,
                        22.08.2026 03:15 · ↩ Rückgabe · 2 · T12-D-APRES → Lager
            Verlauf     STATUS « Ausgabe fehlgeschlagen » puis « im Lager »
            fiche       37 im Lager
            KPI         2/3/6/0 → 1/2/4/0 · ECHTZEIT (31) → (30)
            le bouton ⚠ Nicht angekommen retombe à 0  ← la porte se referme
```

### LE DÉCLENCHEUR AUTOMATIQUE — CÂBLÉ, ET MESURÉ EN TRAIN DE REFUSER

Famille (iii), « le déclencheur manquant », est ici **absente**, et c'est mesuré
plutôt que supposé :

```
déclencheur : MaterialVerfolgung.jsx l. 90-98
              useEffect(…, [bewegungen])  ← réarmé à CHAQUE changement
sélecteur   : logic.js#fehlgeschlageneKandidaten(bewegungen, new Date(), 14)
écrivain    : le MÊME que le geste humain — fehlschlagVerbuchen,
              signé « System (automatisch) »
présent dans le build servi : oui, offset 1 452 668 de index-tdP2rsjq.js,
              constante 14 littérale, lu par fetch DEPUIS la page
mesure en direct : bewegungen a changé 2× ce tick, avec sous les yeux un
              candidat depot non répondu et réellement dehors — 0 booking.
              Journal 119 → 120 → 121, JAMAIS 122. Le seuil travaille.
recensement : 0 ligne sur 121 signée « System (automatisch) » ou « 14 Tagen ».
              La veille n'a jamais tiré, et c'est correct : aucun candidat n'a
              survécu 14 jours en étant encore dehors (n°311/n°312 l'empêchent
              de tirer sur des remises fantômes).
```

### CE QUI N'ÉMET RIEN, ET QUI EST NOMMÉ PLUTÔT QUE PASSÉ SOUS SILENCE

`fehlschlagVerbuchen` **n'appelle jamais `materialMelden(...)`**. La
`uebergabeBestaetigen` voisine, elle, émet `materialUebergabeAnnahmeNotif`
(`n°144`). Conséquence mesurée : cloche du profil **11 avant / 11 après**,
et ni la remise ni son échec n'apparaissent au centre de notifications. Les
deux `state:notifv2` du tick ne sont donc **pas** cette notification-là.
L'énoncé du TEST 65 **n'exige aucune notification** : ce n'est pas un
déclencheur manquant au sens de la famille (iii), c'est une question de
conception. Rendue à le propriétaire, ligne `P3` en `RESERVE`.

## TEST 66 — événement → effet, 22.08.2026

* **geste** : `select.st-sel = Storniert` sur la carte du jour ·
  **commande** : mise à jour de `b.days[2].status` + motif ·
  **écriture** : `plan:week:24.08-30.08.26` (v16 → v33) ·
  **déclencheur** : re-rendu sur `planVerlauf` ·
  **consommateurs** : `#stornoMaterial` → bannière/cascade ;
  `#materialVorschlaege` (Bloc 23) → extinction des propositions ;
  colonne ZEITPUNKT du Verlauf → marque `STORNIERT` ·
  **écran aval** : les quatre mesurés. **Aucun déclencheur manquant relevé** :
  chacun des quatre consommateurs a été vu changer d'état dans le même tick.
* **geste** : `✓ Ausgabe verbindlich buchen` (2 `SH2 Scheibe` → `P-TEST17-STORNO`) ·
  **écriture** : `state:material` (v182 → …) + `notifv2` + `eventlog` ·
  **déclencheur** : `bewegungen` change ·
  **consommateurs** : `#artikelStand` (37→35 sur quatre surfaces),
  `#offeneRueckgaben` (une ligne de plus, `⏰ ÜBERFÄLLIG`),
  `#materialVorschlaege` branche 1 (carte rouge avec sa date) ·
  **effet inverse mesuré** : la Rückgabe éteint les trois d'un coup.
* **geste** : `Position entfernen` depuis la **bannière** ·
  **commande** : `updateWeek(v.wi, w => w.blocks[v.bi].mat.splice(v.mi,1))` ·
  **garde** : `frage(...)` **nommant sa cible** ·
  **effet** : cascade (6)→(5) **et** disparition de la sous-ligne 120,00 € —
  l'alerte n'est pas qu'un texte, elle porte le geste qui la fait taire.

---

---

## TEST 67 — Unterkunft : du geste au plan (22.08.2026)

**CHAÎNE ① — einquartieren → la 🏠 du plan.** *(le déclencheur EXISTE et il a été vu tirer)*
`bloc + einquartieren (module Unterkunft)` → `#belegungSetzen` → `PATCH state:unterkunft` → `#maHausStatus` (période couvrante) → **colonne 🏠 du Kasten déplié**, cellule de l'homme, **du jour couvert seulement**.
**Mesuré à l'écran** : A `—` / `—` → B `—` (Mi) / `🏠 P-TEST67-UNTERKUNFT` (Do). **Le déclencheur ne dépend d'aucun rafraîchissement manuel** : la valeur est présente au premier rendu du Kasten après navigation.

**CHAÎNE ② — modifier une période → le plan suit, dans les DEUX sens.** *(famille (iii) écartée par différentiel)*
`input[type=date]` **de la table** `WER / VON / BIS` → `#belegungSetzen` → `PATCH state:unterkunft` → `#maHausStatus` → colonne 🏠.
**Mesuré** : `VON` 20.08 → **19.08** allume le Mi ; **restauré** à 20.08, le Mi **se rééteint**. Le chemin n'est donc pas « écrit une fois à la création » : il est **relu à chaque rendu**. Et la valeur `2026-08-19` **a survécu à une navigation complète** vers le Wochenplan et retour — c'est une écriture, pas un état React effondré.

**CHAÎNE ③ — supprimer une maison → le plan et sa liste d'options.** *(effet de bord vérifié, pas supposé)*
`🗑 Löschen` (motif `trim` + mot `LÖSCHEN`) → `PATCH state:unterkunft` → colonne 🏠 : la cellule retombe à `—` **et** le `select` perd son option (**nOpts 6 → 5**). Aucune référence orpheline, aucune cellule pointant vers un objet mort.

**CHAÎNE ④ — chaque acte laisse sa trace.** *(compté, pas supposé)*
`6 actes métier` → `6 × PATCH state:unterkunft` → **`6 × state:eventlog` + `6 × state:eventlog_archiv`**. Une trace par acte, aucune écriture orpheline, aucun acte sans trace. La boîte de suppression l'annonçait avant de le faire : « **Die Löschung wird im Verlauf protokolliert** ».

**CE QUI N'EST PAS PROUVÉ ICI, ET QUI EST DIT PLUTÔT QUE SUPPOSÉ.**
· Le **SETZEN manuel** de la colonne 🏠 (Wortlaut 45bis : « choisir un logement **ferme proprement** la période couvrante d'un autre logement ») : les `select` sont **`disabled: true`** sous le profil `🏠 Unterkunft` (« 🔒 Nur Lesen »). Aucune chaîne inverse `plan → module` n'est donc revendiquée. → **TEST 68**.
· La remontée des **Kosten vers le Statistiker** : l'écran l'**annonce** (« die Mieten steigen automatisch zu den Kosten des Statistikers auf ») mais elle n'a **pas** été mesurée. Une phrase à l'écran n'est pas un déclencheur vu tirer. → **TEST 69**.
· Le `1 × PATCH state:notifv2` du tick n'est **pas** revendiqué comme notification d'un acte Unterkunft : je ne l'ai pas ouvert, donc je ne dis pas ce qu'il porte.

## TEST 68 — EVENT → EFFECT · le déplacement d'un homme dans le plan

**GESTE D'ÉCRAN** : dans le `Wochenplan`, retirer une ligne d'un Kasten
(`button.edp-del`) puis saisir le même nom dans une ligne d'un **autre** Kasten
du **même jour** (`input[list="k2-manames"]`).

**CHAÎNE MESURÉE, MAILLON PAR MAILLON** :

`input.onChange` → `App.jsx#setP` (l. 3072-3109) → `zellenEntscheidung`
(porte + patch) → `mut(...)` sur `week.blocks[bi].pers[pi].perDay[d]` →
**re-rendu de la cellule 🏠** → `maUnterkunftAm(unterkuenfte, nmw, dd)` →
`hausStufeVon(nmw, uh, b.addr, title)` → `unterkunftPasstZuBaustelle` →
**`stufe`** → ① `span.wchip amber` avec le **nom de la Baustelle du logement**,
② `style.borderColor`, ③ `title`.

**LE DÉCLENCHEUR EXISTE ET IL EST LE BON — PREUVE PAR LE CHANGEMENT DE NOM.**
Le chip affiche `⚠ P-TEST68-A` quand l'homme est en B, et **`⚠ P-TEST68-B`**
quand il est en A avec un logement rattaché à B. Un message figé au moment du
geste aurait gardé le premier libellé. Le signal est donc **recalculé à chaque
rendu depuis l'état**, pas émis une fois. C'est le contraire exact de la
famille (iii) « déclencheur manquant ».

**CHAÎNE INVERSE (plan → module), MESURÉE AUSSI** : `select.onChange` de la
cellule 🏠 → SETZEN → toast `Unterkunft gesetzt ✓` → **écriture dans le
module** : l'occupation couvrante de l'ancienne maison est **fermée**, une
occupation `2026-08-29 → 2026-08-29` est **ouverte** dans la nouvelle. Les deux
sens de (45bis) sont donc branchés.

---

---

## 22.08 · RETEST `P1` / défaut `n°326` — la dernière Schicht et la Baustelle entière

### EVENT-EFFECT

| geste écran | commande | écriture | déclencheur | conséquence en aval | écran aval |
|---|---|---|---|---|---|
| `×` gris d'une carte (Kasten multi-jours) | `delSchicht` → `setLoeschFrage` | aucune tant que non confirmé | `OK, Schicht löschen` | `delSchichtAusfuehren` vide le jour **et** `meldeEntfernt` prévient chaque MA confirmé | la carte disparaît, le Kasten reste |
| `×` **ambre** d'une carte (dernière Schicht) | `delSchicht` → `delB` | aucune tant que le mot n'est pas saisi | `LÖSCHEN` + `OK, löschen` | `baustellenLoeschplan` puis `baustelleSidecarsLoeschen` : ~48 `PATCH app_state`, tous `[200]` | **tous** les Kästen du même nom disparaissent, dans **toutes** les semaines |

**FAMILLE (iii) — DÉCLENCHEUR MANQUANT : RECHERCHÉE, NON TROUVÉE ICI.** La règle
était bien appelée au bon moment ; c'est l'**annonce** qui ne consultait pas le
fait. Famille **(ii)**.


---

## TEST 69 — 22.08 · GESTE → COMMANDE → ÉCRITURE → CONSOMMATEUR → ÉCRAN

**① CRÉER UN LOGEMENT.**
`🏠 Unterkünfte ▸ + Neue Unterkunft ▸ Anlegen` → `unterkunftRepository.anlegen`
→ garde `unterkunftFehler` (nom obligatoire, places > 0, coût ≥ 0) →
`PATCH app_state[state:unterkunft]` + `logEreignis(unterkunft/angelegt)` →
`invalidiere()` → **écran** : la carte apparaît (`UNTERKÜNFTE (4) → (5)`),
`0/2 BELEGT`, `🛏 2 Plätze frei`, et **aucune** ligne `€/MONAT` tant qu'aucun
loyer n'est connu. ✔ **mesuré**

**② CRÉER UN CONTRAT.**
`📄 Verträge & Zahlungen ▸ + Neuer Vertrag ▸ Anlegen` →
`unterkunftVertragRepository.anlegen` → garde `vertragFehler` (début
obligatoire, fin ≥ début, montant ≥ 0) → `PATCH app_state[state:unterkunft_vertraege]`
+ `logEreignis(vertrag_angelegt)` → **écran** : la carte du contrat, `AKTIV`,
`700,00 €/MONAT` (Miete + Nebenkosten), `✂ KÜNDBAR BIS 2026-10-01`, et — **en
cascade, sans autre geste** — le KPI `MIETE GESAMT` passe de `2300,00 €` à
`3000,00 €`, le KPI `LEERSTAND` de `2043,55 €` à `2743,55 €`, et le panneau de
gaspillage gagne `LEER` + `NUTZLOS` sur la maison. ✔ **mesuré**

**③ GÉNÉRER LE PLAN D'ÉCHÉANCES.**
`📅 Zahlungsplan bis heute` → `unterkunftZahlungRepository.planErzeugen(vertragId,
monatAktuel)` → ids **déterministes** `uz:<vertragId>:<monat>` → **écran** :
trois lignes `2026-06/07/08`, `700,00 €`, `ÜBERFÄLLIG`. **NO-REENTRY** : l'id
déterministe est la garantie que rejouer le geste ne crée pas de doublon —
propriété **de conception, non rejouée ce tick** (dette honnête, elle vaut un
clic de plus lors d'un axe). ✔ **mesuré (première émission)**

**④ ENCAISSER.**
`💶 erfassen` → boîte `frage()` **pré-remplie du RESTE** (`zahlungDifferenz`,
mesuré `700` puis `400`) → `unterkunftZahlungRepository.erfassen(id, {betrag})`
→ cumul sur `betragIst` → **écran** : `BEZAHLT` (le bouton `erfassen`
**disparaît**) ou `TEILBEZAHLT` avec la différence, **et** la ligne correspondante
apparaît/disparaît dans le panneau `OFFENE MIETEN` de l'Übersicht. ✔ **mesuré**

**⑤ LOGER QUELQU'UN (modèle legacy).**
`+ einquartieren ▸ Einquartieren` → `unterkunftRepository.belegen` → garde
« Beginn (von) ist Pflicht » → `PATCH app_state[state:unterkunft]` +
`logEreignis(belegt)` + **notification au Mitarbeiter** (`n°102`) → **écran** :
la carte passe `0/2 → 1/2 BELEGT`, `🛏 1 Plätze frei`, le KPI `KAPAZITÄT`
`1/16 → 2/16` (`6.25 % → 12.5 % genutzt`) **et — c'est le `n°327` — le KPI
`LEERSTAND` bouge enfin lui aussi** : `2743,55 € → 2630,65 €`. **Avant le
correctif, ce dernier maillon n'existait pas** : loger un homme ne changeait
rien à l'argent affiché. ✔ **mesuré dans les deux états**

**⑥ TERMINER UN CONTRAT.**
`⏹ Vertrag beenden` → boîte `frage()` **qui nomme sa cible** (`n°328`) et
**exige un motif** (bouton `[disabled]` sans lui) →
`unterkunftVertragRepository.beenden(id, heute, akteur, grund)` →
`status: Beendet` + `bis: <jour du geste>` + `logEreignis(vertrag_beendet,
vorher → nachher, grund)` + **avis** `unterkunft_vertrag_beendet` aux droles
`unterkunft` et `verwaltung` → **écran** : `BEENDET`, terme coupé, carte
**conservée**, table des paiements **intacte**, `VERTRÄGE (n)` inchangé, et les
KPI reviennent à leur valeur d'avant. ✔ **mesuré**

**⑦ SORTIR UNE MAISON DU PARC.**
`Status setzen ▸ Beendet` → `unterkunftRepository` (statut) → **écran** : la
maison quitte **les deux** agrégations de l'Übersicht (capacité **et** argent) —
`KAPAZITÄT 2/16 → 1/14`, `MIETE GESAMT → 2300,00 €`, `LEERSTAND → 2043,55 €` —
tout en restant lisible dans l'onglet `🏠 Unterkünfte`. C'est le geste de
retrait **réversible** (un `select`), pas une suppression. ✔ **mesuré**

**AUCUN DÉCLENCHEUR MANQUANT N'A ÉTÉ TROUVÉ SUR CES SEPT CHEMINS** — la famille
(iii) n'est pas en cause ici. Le `n°327` était bien une famille (ii) : le
maillon existait, il lisait simplement la mauvaise source.
---

## TEST 70 — 22.08.2026

| geste à l'écran | commande | écriture | déclencheur | consommateur | écran aval | vu ? |
|---|---|---|---|---|---|---|
| `＋ Fahrzeug hinzufügen` → `Speichern` | `fuhrparkRepository.speichern` | `state:fuhrpark.fahrzeuge` | — | `tuevInfo`, `statusInfo`, `effektiverVerbrauch` | Fahrzeugliste (44→45) | **oui** |
| `✎ Bearbeiten` → `Speichern` | idem | idem | — | idem | carte mise à jour, compte inchangé | **oui** |
| `➕ Neue Periode` → `✓ Periode speichern` | `zuordnungPeriodeSpeichern` | `.zuordnungen` | `meldeZuordnung` (bornée → `alterMaId: null`) | `historieVon` | `🕓 Historie (1)` | **oui** |
| choix d'un conducteur sans permis | `zuordnen` | **aucune** | — | toast `err` | `Zuordnung gesperrt: Führerschein fehlt — …` | **oui** |
| `＋ Ereignis` → `Speichern` | `ereignisSpeichern` | `.ereignisse` | — | `ereignisseAngereichert`, **`ereignisZeitlage`**, `unnoetigeFahrzeuge` | Ereignisse, TÜV & Wartung, panneau UNNÖTIG | **oui** |
| `＋ Kfz-Kosten` → `Speichern` | `kfzKostenSpeichern` | `.kfzKosten` | — | `kfzKostenSumme`, `unnoetigeFahrzeuge` | Kfz-Kosten, panneau UNNÖTIG | **oui** |
| `＋ Versicherung` → `Speichern` | `versicherungSpeichern` | `.versicherungen` | — | somme du bandeau | Versicherung | **oui** |
| `🗑 Löschen` → mot `LÖSCHEN` → `OK, löschen` | `loeschen` | **une seule** `PATCH state:fuhrpark` | — | les six écrans | tous re-mesurés | **oui** |
| TÜV passé à une date expirée | `speichern` | `.fahrzeuge[].tuevBis` | — | `fahrzeugNutzungssperre` | Auto ↔ Mitarbeiter **et** Übergabe/Rückgabe (depuis `n°331`) | **oui** |

**DÉCLENCHEUR ABSENT, nommé** : un entretien **planifié** (`typ: wartung`,
date future) n'appelle **rien** le jour venu — le seul radar du module lit
`fahrzeuge[].tuevBis`, jamais `ereignisse[].datum`. Le `n°329` rend l'état
**lisible** (`⏳ geplant · in N Tagen`) ; il ne crée **pas** de rappel, parce
qu'un rappel serait une **règle métier** et que le Wortlaut ne la porte pas.
Écrit ici pour que le manque soit visible, pas comblé en douce.


---

## EVENT-EFFECT — TEST 71

`geste : choisir un homme au <select> « Aktueller Fahrer (sofort) »`
→ `ZuordnungKarte#tuZuordnen` → **garde d'écran `fsRefus`** (neuve, `n°332`)
→ `fuhrparkRepository.zuordnen` → **garde de dépôt `fuehrerscheinSperrText`**
→ `sSet(state:fuhrpark)` → `meldeZuordnung` (cloche au nouveau ET à l'ancien conducteur)
→ écrans : carte de Zuordnung, `Fahrten je Fahrzeug`, colonne « mit Auto » du Wochenplan, Kraftstoff-Anfrage.
**Mesuré** : quand la garde lève, **rien n'est écrit** (`Historie` inchangée, `select` revenu à sa valeur d'avant, zéro `PATCH`).

`geste : enregistrer un permis (✎ puis Speichern)`
→ `FuehrerscheinPanel#speichern` → `fuehrerscheinSetzen` → `sSet(state:fuhrpark)`
→ **quatre surfaces se remettent à jour dans le même rendu** : ligne du tableau, chips du compteur, chip de la carte du véhicule qu'il conduit, libellé de son option.
⚠ **DÉCLENCHEUR ABSENT, CONSTATÉ, NON TRANCHÉ** : un permis qui **expire** ne
déclenche **rien** — aucune notification, aucune revue des Zuordnungen en
cours, alors que le Wortlaut 23.07 (3) impose des Meldungen étagées **pour le
TÜV** (2 mois / 1 mois / 1 semaine). Le permis n'a pas d'équivalent écrit.
**Aucun `n<NNN>` nommé** : aucune clause ne l'exige, et inventer une règle de
rappel serait décider à la place de le propriétaire. Posé ici comme **fait mesuré**.

### Geste → effet · POSER UN NOM DANS UNE CELLULE DU PLAN — 22.08.2026

`input.k2-in.cell[list=k2-manames]` (`onChange`) → `legacy/App.jsx#setP`
(l. 3107) → `einsatzsteuerung/logic.js#zellenEntscheidung` →
`namensPatch` (résout l'identité) → `personDerZelle` → `tuer(ma, funktion)`
= `#darfEingeplantWerden` (documents jugés **à la date de la Schicht**) →
**si refus** : `#zellenRefusText` → `toast(txt,"err")` puis **`return` —
l'écriture n'a pas lieu** (prouvé au réseau : trois refus, zéro `PATCH`) ;
**si accord** : `meldeEntfernt` / `schichtZuweisungNotif` →
`mut()` → `PATCH plan:week:<semaine>` + `PATCH state:notifv2`.

**Déclencheur vérifié présent** : la porte est appelée **à chaque frappe**
(`onChange` par caractère), donc jamais contournable par un chemin qui
« oublierait » de vérifier. Corollaire mesuré, à connaître : une saisie
**lettre par lettre** ferait passer chaque préfixe comme **nom inconnu** ; la
preuve du tick a donc été faite au geste de la liste déroulante (une seule
notification de valeur complète), qui est le geste réel de l'écran.

### Déclencheur ABSENT, constaté, **non tranché**

Un nom libre accepté ne déclenche **rien** : ni chip, ni ligne dans
`Planungsqualität`, ni notification. `unbekannt:true` existe et **aucun
consommateur ne le lit**. Aucun `n<NNN>` nommé : décider qu'un inconnu doit
être signalé ou refusé serait écrire une règle métier. → `Q17`
*(numérotée `Q12` jusqu'au 26.08, `n°340`)*.

## RETEST `P2` (22.08) — DÉPÔT D'UN DOCUMENT → LES QUATRE ÉCRANS

```text
geste   : Dokumente & Scheine ▸ Unterlagenkasten ▸ ＋ Dokument hinzufügen ▸ Speichern
commande: verwaltung — enregistrement d'un maDokument (typId, ablaufAm, notiz)
écriture: PATCH state:verwaltung 170 → 171 [200]
          + state:eventlog 937, state:eventlog_archiv 341, state:notifv2 1034
effets  : ① Verwaltung  LÄUFT DEMNÄCHST AB (0) → (1), la ligne nomme son statut
          ② Diagnose    Abgelaufene Dokumente 0 → 1, en-tête « + 1 kritisch »
          ③ GF tuile    Doku läuft ab 0 → 1
          ④ GF digest   MORGEN-DIGEST (4) → (5), une ligne de plus
          ⑤ notification `dokument_ablauf` priorité `hoch` (car abgelaufen)
retour  : 🗑 → OK, löschen ⇒ PATCH state:verwaltung 171 → 172 [200] ; les cinq
          effets reviennent à leur valeur de départ.
```

**AUCUN DÉCLENCHEUR MANQUANT SUR CE CHEMIN.** Les quatre écrans réagissent au
même dépôt, dans le même rendu, sans rechargement. Le défaut du tick n'était
pas un déclencheur absent : c'était **le mot** que le quatrième écran
employait pour dire l'effet.

**UNE PORTE QUI NE NOMME PAS SA CIBLE, MESURÉE ET NON POURSUIVIE.** La boîte
de suppression dit `🗑 Dokument wirklich entfernen?` — ni le type, ni le
porteur, ni la date d'expiration. L'effet est irréversible pour l'utilisateur
(l'exemplaire part avec son `deletedAt`) et la question ne dit pas sur quoi
elle porte. **Famille du `n°328`.** Ligne ouverte en file ; non traitée ce
tick, qui portait déjà deux défauts sur un autre terrain.

---

## n°338 — L'ÉVÉNEMENT QUI ARRIVAIT ET QUE PERSONNE NE LISAIT

**Chemin établi le 22.08, mesuré en production sur `index-adsIxyjg.js`.**

```
(aucun geste humain)
  -> jeton d'acces arrive a expiration (duree mesuree : 3600 s, exp - iat du JWT)
  -> @supabase/auth-js tente le renouvellement
       POST /auth/v1/token?grant_type=refresh_token
  -> le renouvellement ne passe pas          [400 mesure en production]
  -> _recoverAndRefresh supprime la session
  -> onAuthStateChange(event = "SIGNED_OUT", session = null)   <-- LE FAIT
  -> AuthGate : abmeldungAnzeige({gewollt, sitzungWarDa})      <-- LE LECTEUR, NEUF
  -> setInfo(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an."))
  -> encart d'information du formulaire de connexion           <-- L'ECRAN
```

**CE QUI MANQUAIT N'ÉTAIT PAS LE DÉCLENCHEUR.** L'événement partait, arrivait, et
`AuthGate` le recevait déjà : `event` était le premier paramètre du callback. Il
n'était lu que pour `PASSWORD_RECOVERY`. **Famille (ii) — une valeur que personne
ne lit** — et non la famille (iii), qu'on aurait pu croire de loin. La distinction
compte : aucun câble n'a été posé, un lecteur a été ajouté au bout d'un câble qui
existait.

**LE CHEMIN JUMEAU, QUI DOIT RESTER MUET.**

```
clic "Abmelden"  -> signOut()  -> abmeldungGewollt = true
                              -> supabase.auth.signOut()
                              -> onAuthStateChange("SIGNED_OUT")
                              -> abmeldungAnzeige -> "nichts"   <-- silence VOULU
```

Le même événement, la même fonction, un effet opposé : c'est pourquoi la règle vit
dans un module lisible sans DOM plutôt que dans le callback. **Deux entrées arment
ce chemin jumeau** (le bouton `Abmelden`, et la sortie du mode recovery après un
changement de mot de passe) ; le banc `n338` ⑧ compte les `signOut()` du fichier et
rougit si un troisième apparaît sans son drapeau.

**LE TROISIÈME CAS, CELUI QU'ON REFUSE DE FABRIQUER.** Un visiteur qui n'a jamais eu
de session dans cette page ne doit **rien** s'entendre dire. C'est le rôle de
`sitzungWarDa`, posé aux deux entrées (`getSession().then` et l'événement porteur
d'une session). Sans lui, réparer un mensonge en aurait créé le symétrique.

**UN CHEMIN VOISIN QUI, LUI, N'A TOUJOURS PAS DE LECTEUR — `n°339`, OUVERT.** Quand le
renouvellement échoue **sans** que la session soit retirée, les lectures repartent et
reçoivent des `401` : `window.storage.get` (`supabase.js` l.79) **lève**, et le jet n'a
**aucun consommateur** qui le porte à l'écran. Mesuré : **192 erreurs de console en une
minute**, application toujours affichée, pas un mot. Le fait existe, le câble existe,
le lecteur manque — **même famille (ii), autre bout du même événement**.

---

## `n°339` (22.08) — LE DECLENCHEUR QUI MANQUAIT

| geste / fait | ecriture | declencheur | consommateur | ecran |
|---|---|---|---|---|
| la session devient inutilisable *(aucun geste — c'est un fait SUBI)* | — | **AVANT : rien.** Le `401` etait jete par trois `catch` et n'appelait personne. La regle du `n°338` n'etait atteinte qu'a **+70,5 s**, par la bibliotheque, sur son **SECOND** essai de renouvellement. | `abmeldungAnzeige` | ecran de connexion + « Deine Sitzung ist abgelaufen » |
| idem | — | **APRES : le PREMIER `401` lu.** `istSitzungTot` → `sitzungTotMelden` (**une seule fois**, garde no-reentry) → `sitzungBeenden` → `josan:sitzung-tot`. | idem, **inchangee** | idem, a **+29,1 s** |

**Cas d'ecole de la famille (iii) vue depuis la famille (ii)** : la regle etait juste, elle
etait atteignable, elle avait meme ete **prouvee a l'ecran la veille** — et rien ne l'appelait
quand le fait arrivait, parce que le fait etait jete par un `catch` sans nom.

⚠ **Et le declencheur ne suffit pas s'il appelle une porte qui ne s'ouvre pas** : mesure ici,
`signOut({scope:"local"})` etait bien appele, terminait sans erreur, et **ne fermait rien**
(`auth-js` sort avant `_removeSession()` quand le rafraichissement echoue). Un declencheur
cable sur une fonction qui echoue en silence est un declencheur absent — deuxieme correctif
inerte du meme jour.

---

## Session morte — le chemin COMPLET, mesure le 22.08 (RETEST `P2` l.245)

Le `n°339` a cable le declencheur qui manquait. Ce tick a mesure ce qui se passe **apres**,
et il faut lire les deux chemins ensemble parce qu'ils ne partent pas du meme endroit.

**Chemin A — personne ne lit (page oisive)**

`battement d'auto-renouvellement de auth-js` → `POST /auth/v1/token?grant_type=refresh_token`
→ **`400`** → `auth-js` retire la session **lui-meme** → evenement `SIGNED_OUT` →
`AuthGate#onAuthStateChange` → ecran de connexion.
**Mesure** : `400` a `32,743 s`, cle presente a `32,505 s`, absente a `33,521 s`.
**`josan:sitzung-tot` n'est PAS emis** — la porte du `n°339` n'a pas a servir, puisqu'aucun
`401` n'est produit : rien ne lisait. **0 requete pendant les 63 s suivantes.**

**Chemin B — quelqu'un lit (cockpit ouvert)**

`sGet/sSet` → `401` `42501` → `lib/sitzung-tot.js#istSitzungTot` →
`window.storage.sitzungBeenden` → `supabase.js#sitzungBeenden` →
`CustomEvent("josan:sitzung-tot")` → `AuthGate#beiSitzungTot` → ecran de connexion.
**Mesure** : `400` `5,854 s` → premier `401` `6,020 s` → **evenement `6,225 s`** →
ecran bascule et cle absente `6,255 s`. **205 ms** entre le premier refus et l'annonce.

**Ce que le chemin A apprend et que le chemin B cachait** : le retrait de la cle n'appartient
a **aucun** des deux declencheurs de l'application. Il appartient au **battement de
`auth-js`**, qui s'execute meme quand la page est posee sur l'ecran de connexion sans que
personne y touche : cle morte deposee a `70,526 s`, retiree a `79,959 s` — **9,43 s**, une
seule requete en 54,4 s d'observation. Et au chargement suivant, `_recoverAndRefresh` fait le
meme travail en une requete, **sans toucher `/rest/v1/`**.

⚠ **Consequence pour la chasse au declencheur manquant** : ici il n'en manque aucun, et la
tentation etait d'en **ajouter** un (retirer la cle nous-memes). Un declencheur ajoute
par-dessus un effet qui se produit deja n'est pas une securite : c'est un second ecrivain sur
une cle qui appartient a quelqu'un d'autre, et `auth-js` la protege par `navigator.locks`.
**Verifier que l'effet manque AVANT de cabler ce qui devrait le produire.**

| **un autre navigateur ecrit une cle partagee** | selecteur de langue de l'en-tete (onglet A) | `sSet("app:ui")` → `storage.set` → `UPDATE app_state` | trame `postgres_changes` sur `realtime:app_state_rt` | `App.jsx` l.704 `planifie` → debounce 180 ms l.702 → `refresh` → `queryClient.invalidateQueries()` ; **et** `datencenter/hooks.js` l.39 | tout ecran monte de l'onglet B | **JOUE 26.08, deux onglets, production** : ecran de B a **+273 ms** de la trame (**+980 ms** du geste, apres correctif) | `PROVED` |
| **le canal temps reel est REFUSE par le serveur** | aucun — c'est un fait, pas un geste | `.subscribe(statut)` | `phx_reply {"status":"error"}` | `kanalstatus.kanalStatusLeser` | **AUCUN ecran, et c'est la decision : la regle d'affaires appartient a le propriétaire.** Le declencheur mene a la CONSOLE | **JOUE 26.08** : avant, 0 message pour 3 refus (famille (ii)) ; apres, 1 message pour 4 refus, puis `wieder verbunden`. Le filet des 15 s prend le relais des donnees : **+7 672 ms**, rien de perdu | `PROVED` |
| **l'application ferme elle-meme un canal** (demontage React, changement de topic) | quitter une conversation / demonter l'ecran | `subscribeBroadcast` → fonction de retour | `removeChannel` | `kanalstatus.kanalAbsichtlichSchliessen` puis `CLOSED` | aucun — l'attendu est **le silence** | **banc `n342` Ⓓ sur le VRAI module** ; ⚠ **NON joue a l'ecran** : l'arete `removeChannel` etait COUPEE avant ce tick (`null` passe a la place du canal, `catch` vide) — file `P3` neuve | `BANC` |
| **un nom sans dossier est saisi dans une cellule du plan** | champ `GEMELDET ALS` / `ABGERECHNET ALS` du Kasten | `App.jsx#setP` → `zellenEntscheidung` → `tuer(ma, funktion, NAME)` → `darfEingeplantWerden` | **AUCUNE écriture** — `patch: null`, aucun `PATCH app_state` (mesuré : 8 `GET`, 0 `PATCH`, version figée à 12) | toast `⛔ <nom> kann nicht eingeplant werden — Kein Mitarbeiter mit diesem Namen`, cellule **vide** · `n°343` |
| **le même nom est ressaisi (geste répété)** | idem | idem | **toujours aucune** écriture | même refus, même motif — le refus est idempotent · `n°343` |
| **un salarié ENREGISTRÉ mais bloqué par ses documents est saisi** | idem | idem → `verwaltung/logic#maPlanbar` | aucune écriture | toast nommant **les documents** (`Ausbildungs- & FIT-Zertifikate (fehlt)`, …) — **pas** le motif `unbekannt` : le verrou neuf n'a pas avalé les anciens · `n°343` |
| **un champ qui n'est PAS un nom change sur la même cellule** | `FUNKTION` du Kasten | `setP` → `zellenEntscheidung` (`istName = false`, la porte n'est pas consultée) | `PATCH plan:week` **200** (v12→13→14) | la valeur change à l'écran, **sans** toast — la cellule n'est pas gelée · `n°343` |
| **un salarié ENREGISTRÉ et planbar est saisi dans une cellule du plan** | champ `GEMELDET ALS` du Kasten | `setP` → `zellenEntscheidung` → `tuer(ma, funktion, NAME)` → `darfEingeplantWerden` (`erlaubt: true`) | `PATCH plan:week` **200** (v13→14) | **aucun toast** ; `✓ 0/0 → 0/1 bestätigt`, `🕒 0:00 h → 7:30 h geplant` ; `🧠 Assistent: 0 · ⛔ 69` → `1 · ⛔ 68` · `n°343` |
| **un document Pflicht est créé mais PAS encore contrôlé** | `＋ Dokument hinzufügen` → `Speichern` | `verwaltung` → `maPlanbar` | `PATCH state:*` | le compteur **ne bouge pas** (`(69)`) ; le motif passe de `(fehlt)` à `(noch nicht kontrolliert)` — **le contrôle est une deuxième condition** · `n°343` |
| **le dernier document Pflicht est contrôlé** | `✓ geprüft` | `verwaltung` → `maPlanbar` → `darfEingeplantWerden` | `PATCH state:*` | `WER IST NICHT PLANBAR (69) → (68)` **et** la cellule du plan accepte ce nom · `n°343` |
