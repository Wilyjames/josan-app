# TEST-ULTIME — REGISTRE P-* / FIXTURE POOL

| correlation_id | objet P-* | type | vrais IDs liés | état de départ | utilisé par | nettoyage requis | état |
|---|---|---|---|---|---|---|---|
| — (phase 1, pas de chaîne K) | `P-TEST49-Unterkunft` | Unterkunft | adresse `Bahnhofstr. 12, 67346 Speyer` · Baustelle `T12-C` · contrat 2027-02-01 → 2027-03-31 | `entfernungKm` vide au 17.08 avant le tick | TEST 15, clause finale | non — objet de campagne ; porte désormais `entfernungKm = 22.7`, valeur juste et documentée | **ACTIF** |
| — | `stammdaten.baustellenAdr["T12-C"]` | réglage (PAS un objet P-*) | carnet d'adresses des chantiers, **vraie configuration** | vide (0/14 chantiers adressés) | TEST 15, bascule du différentiel | **fait dans le même tick** : `Hauptstr. 12, 67059 Ludwigshafen` posé puis **remis à vide**, re-vérifié 0/14 | **RESTAURÉ** |

Règles :
- tout objet créé par la campagne commence par `P-` ;
- une chaîne K reçoit un `P-K<k>-YYYYMMDD-NNN` stable ;
- réutiliser une fixture seulement si son état peut être restauré proprement ;
- ne jamais recycler un vrai objet humain comme fixture ;
- lier les IDs réels entre modules ici quand l'application ne porte pas elle-même le correlation ID.
| — (P1, TEST 45) | `P-TEST45-Schulung` | Schulung (T14-MA-B, 12.08.26) | Verwaltung → Schulungen | créée au tick, SUPPRIMÉE au tick (modale « wirklich entfernen? ») | TEST 45 (UP) | fait | **NETTOYÉ** |
| — | date `2026-08-11` dans 🎌 FEIERTAGE | réglage (PAS un objet P-*) | `sd.zuschlaege.feiertage` | posée puis RETIRÉE — liste revenue à 9 dates | TEST 45 (n223) | fait dans le même tick | **RESTAURÉ** |
| — | T14-MA-B : Std=18 + Vertrag=Vollzeit + grille Krank OFF | réglages | Stundenlöhne / Konditionen | tous rendus : Std vide, « — kein Vertrag — », grille Vollzeit standard (5/5, sans badge) | TEST 45 (B1–B3) | fait | **RESTAURÉ** |
| — | grille : 7 contrats non-Vollzeit avec URLAUB décoché (ABWEICHEND) | constat pré-existant | `sd.absenzRegeln` | trouvé ainsi AVANT le tick — PAS touché (config réelle possible) | TEST 45 (constat B3) | NON — à trancher par le propriétaire si voulu | **CONSTATÉ** |
| — (P1, TEST 45-D) | T14-MA-B : Std=18 + Vertrag=Vollzeit (sonde n225) | réglages | Stundenlöhne | posés à l'écran, mesures d1–d4, puis rendus : Std vide (`input.value=""`), « — kein Vertrag — » ; Lohn-Monat re-mesuré au sol (`1× ohne Satz · 7:30 · 0,00 €`, Somme 88,00 €) | TEST 45 (n225) | fait dans le même tick | **RESTAURÉ** |
| — (P1, TEST 46) | T14-MA-B : Std=18 + Vertrag=teilzeit_80→vollzeit_168 + StKl=3 + volume teilzeit_80=90 | réglages sonde | Stundenlöhne | TOUS rendus le même tick : Std vide (`input.value=""`), « — kein Vertrag — », StKl « — », volume vide (miroir = `{vollzeit_168:168}` pré-existant) ; sol re-mesuré Lohn-Monat `1× ohne Satz · 0,00 €`, Somme 88,00 € | TEST 46 (A–D) | fait | **RESTAURÉ** |
| — (P1, TEST 46, n226 re-mesure) | grille n°104 : case Krank Vollzeit décochée puis « Standard » | réglage global (bref) | Lohn → Konditionen | rendu au standard exact dans la même minute (5/5, badge éteint, `absenzRegeln.vollzeit_168` absent du miroir) ; les 2 Einträge du Verlauf sont la PREUVE, pas un résidu | n226 | fait | **RESTAURÉ** (le journal, append-only, garde ses 2 lignes — voulu) |
| P-TEST48-ZUSCHLAG (P1, TEST 48) | Einsatz T14-MA-B · So 23.08.26 · 100 SI · 18:00–02:00 (7:30 net) — porte le cumul nuit + dimanche | objet de campagne | Wochenplan / Durchführung | **CONSERVÉ** volontairement : TEST 48 n'est pas clos (n230 ouvert), la Schicht du dimanche soir est la seule qui produise un cumul NZ+SZ. À supprimer à la clôture du TEST 48 — inscrit ici pour ne pas être oublié | TEST 48 (c1, d1, n229, n230) | à la clôture du TEST 48 | **À NETTOYER** |
| — (P1, TEST 48, n229 re-mesure) | T14-MA-B : Std=18 + Vertrag=teilzeit_80 + volume teilzeit_80=10 + regime UZ zuschlag→azk | reglages sonde | Stundenlohne | TOUS rendus le meme tick : Std vide, « — kein Vertrag — », volume vide (Katalogwert 80, le selecteur redit « Teilzeit 80 h » sans fleche), regime « azk » (= defaut) ; sol re-mesure Lohn-Monat `2× ohne Satz · 15:00 · 0,00 €`, Somme 88,00 € | TEST 48 (n229) | fait | **RESTAURE** |
| — (P1, TEST 47) | T14-MA-B : Vertrag=teilzeit_80 + volume teilzeit_80=40 + regime UZ azk→zuschlag→azk + Vormonat 10/0/−5/efface | reglages sonde | Stundenlohne + Nachweis (champ Vormonat) | TOUS rendus le meme tick : volume vide (blur reel, Katalogwert 80), « — kein Vertrag — », regime « azk » (= defaut, bascules tracees), memo Vormonat DETRUIT par le geste n228 (champ vide au blur → « wieder automatisch (Kette) ») ; sol re-mesure : Nachweis « Kein Vertrag hinterlegt » compte immobile, Lohn-Monat `1× ohne Satz · 7:30 · 0,00 €`, Somme 88,00 € | TEST 47 (A–F, n227, n228) | fait | **RESTAURE** (les traces Verlauf, append-only, restent — voulu) |
| P-TEST48-ZUSCHLAG (P1, RETEST n°234) | statut de la Schicht So 23.08.26 : VIDE → `Ausfallschicht bezahlt` → `unbezahlt` → (après correctif) `bezahlt` → `unbezahlt` | sonde d'état + 4 motifs au Verlauf (append-only, voulus) | Wochenplan → Baustellen-Kasten `select.st-sel` | **RENDU le 17.08 ~23:24** : `select.st-sel` ramené à VIDE (« — Status — »), vérifié `s.value === ""` et carte repassée `✓ 1/1` sans mention d'annulation. Le même geste a servi de preuve écran à la RETEST-QUEUE P1 (cloche 11 → 10) | RETEST n°234 | fait | **RESTAURÉ** (les 4 motifs au Verlauf, append-only, restent — voulu) |
| — (cloche de T14-MA-B) | 1 notification `baustelle_storniert` sur P-TEST48-ZUSCHLAG, motif `P-n234 R2 …` | conséquence de la sonde ci-dessus | cloche du Mitarbeiter | id déterministe (MA × semaine × bloc × jour) : elle a REMPLACÉ celle du TEST 49, elle n'a rien empilé. **DISPARUE le 17.08 ~23:25** avec le retour du statut à VIDE (ligne au-dessus) : zéro occurrence de P-TEST48-ZUSCHLAG dans la cloche, badge 11 → 10, les 10 autres lignes intactes | RETEST n°234 | fait, dans le même geste | **RESTAURÉ** |
| P-TEST51-KLAERUNG (P1, TEST 51) | cas de Lohn-Klärung sur `T4-MA-STORNO`, août 2026, mené des cinq statuts jusqu'à `für Lohn freigegeben` | objet de campagne (le fil : motif, question, réponse, décision) | Lohn → Klärung (visible seulement via « auch freigegebene zeigen ») | **CLOS, hors de la liste ouverte** — il ne pèse plus sur la clôture du mois (`Lohn-Klärungen erledigt ✓`, `16 OFFEN` = sol du boot). Objet conservé : c'est la PREUVE écran du TEST 51 et son fil est le référent du Verlauf `#f63573cd`. À supprimer à la sortie d'usine | TEST 51 (clauses question/réponse/délai/résolution/trace) | à la sortie d'usine | **CONSERVÉ, INERTE** |
| P-TEST51-REMESURE (P1, TEST 51, n°236) | second cas sur le même homme et le même mois, ouvert puis libéré pour prouver le différentiel A→B→A' du correctif | objet de campagne | Lohn → Klärung | **CLOS, hors de la liste ouverte** — `16 OFFEN` rendu à l'identique du boot, bandeau disparu. À supprimer à la sortie d'usine | n°236 (re-mesure) | à la sortie d'usine | **CONSERVÉ, INERTE** |
| — (cloches Einsatzleitung et Lohn) | 2 notifications `lohn_klaerung` : la question (vers `dispo:einsatzleiter`) et la réponse (vers `dispo:lohn`) | conséquence du circuit ci-dessus | cloches des deux profils | conservées : ce sont les preuves des deux bouts de la charnière (âges `1 Min.` et `Jetzt` au moment de la mesure). Aucune n'est bloquante — priorités `wichtig`/`normal`, toutes deux munies de `Öffnen` | TEST 51 | à la sortie d'usine | **CONSERVÉ** |
| P-TEST52-ABZUG (P1, TEST 52) | Kraftstoff-Lohnabzug sur `T4-MA-STORNO`, 6,98 €, mois 2026-08 — proposé, REFUSÉ avec motif, re-proposé, CONFIRMÉ | acte métier réel sur objet de campagne | Kraftstoff → Belege & Konten ; Lohn → Abzüge | **IRRÉVERSIBLE ET ASSUMÉ** : la confirmation est le seul geste qui prouve « effet sur le mois » (Wortlaut 24). Le compte carburant de `T4-MA-STORNO` est passé `−6,98 € → 0,00 €` et le mois d'août `88,00 € → 81,02 €`. **LE SOL DE RÉFÉRENCE DE LA CAMPAGNE CHANGE** : `Summe 19:00 / 88,00 € brut / −6,98 € / 81,02 €` remplace `19:00 / 88,00 €` cité aux TEST 48–51 | TEST 52 (montant, trace, effet sur le mois) | à la sortie d'usine | **CONSERVÉ — NOUVEAU SOL** |
| P-TEST52-ABLEHNUNG (P1, TEST 52) | 1ᵉʳ Lohnabzug du même 6,98 €, laissé en `abgelehnt` avec le motif « P-TEST52 : Beleg wurde nachgereicht, Differenz wird geprüft » | objet de campagne (preuve du motif obligatoire) | Lohn → Abzüge | **CONSERVÉ, INERTE** : un refus n'écrit aucun mouvement d'argent (mesuré : compte resté `−6,98 €`, mois resté `88,00 €`). C'est la preuve écran de la clause « motif obligatoire » | TEST 52 | à la sortie d'usine | **CONSERVÉ, INERTE** |
| P-TEST52-N237-A (P1, n°237) | Lohnabzug `22zxqsj` 0,59 € — proposé puis refusé sur le chunk NEUF, motif « P-TEST52 n237 Re-Messung … » | re-mesure du correctif, côté Lohn | Lohn → Abzüge | **CONSERVÉ, INERTE** — aucun argent déplacé. `22zxqsj` est un id ORPHELIN (absent de `sd.mitarbeiter`) : sa cloche n'est lue par aucun écran, d'où le report de la preuve sur `dorian-hellmann` | n°237 (re-mesure côté Lohn) | à la sortie d'usine | **CONSERVÉ, INERTE** |
| P-TEST52-N237-B (P1, n°237) | Lohnabzug `dorian-hellmann` **28,48 €, mois 2026-08 — REFUSÉ le 18.08 ~01:50** avec le motif « P-TEST52 n237 : Beleg nachgereicht, Differenz wird mit dem Mitarbeiter geklaert » | preuve écran du correctif n237, les deux côtés de la charnière | Lohn → Abzüge (ligne `✕ ABGELEHNT`) ; cloche de Dorian Hellmann | **CONSERVÉ, INERTE — aucun argent déplacé.** Le compte carburant reste `−28,48 €` et le badge `⏳ VORGESCHLAGEN` a cédé la place au bouton `💶 Vom Lohn abziehen` : la dette reste offerte à une prochaine proposition. La cloche du Mitarbeiter porte désormais UNE entrée « Kein Abzug vom Lohn … Die Differenz bleibt offen » à la place de la promesse (badge 6 → 6). Rien à nettoyer : un refus motivé est un état métier légitime | n°237 **CLOS** ; TEST 52 clause « trace » | à la sortie d'usine | **CONSERVÉ, INERTE** |
| P-K54 (TEST 54) | Kraftstoff-Anfrage de `T14-MA-B` sur `P-TEST17-STORNO · Do 20.08.26` — Umweg `Industriestr. 40, 68169 Mannheim`, Auto `DA-AB 1100`, `≈ 53,9 km`, **Vorschlag 8,62 € → freigegeben 7,00 €**, motif « P-K54 Arbitrage: Umweg Mannheim nur zur Haelfte betrieblich … » | acte métier réel sur objet de campagne | Kraftstoff → Leitstand ; MITARBEITER-ANSICHT `T14-MA-B` → Anträge → ⛽ Kraftstoff ; Auswertung (Wochen-Tabelle) | **CONSERVÉ — L'ARGENT A BOUGÉ.** `angenommen`, `Gesendet: 7,00 €`, **Tankbeleg dû** (bandeau `🚨 2 Tankbeleg(e) FEHLEN … T4-MA-STORNO, T14-MA-B`). Le cumul carburant d'août passe de `6,98 €` à **`13,98 €`** : c'est l'effet mesuré du test. Le compte du Mitarbeiter reste `0,00 €` tant qu'aucun Beleg n'est déposé (le compte porte la *différence*, pas le versement). La paie d'août n'est **pas** touchée (`88,00 € · −6,98 € · 81,02 €`) | TEST 54 (dépôt, contrôle, arbitrage, approbation, paiement, notifications, compte) | à la sortie d'usine | **CONSERVÉ — NOUVEAU CUMUL CARBURANT 13,98 €** |
| P-K54-B (TEST 54) | Kraftstoff-Anfrage **Besonderheit** de `T14-MA-B` — « P-K54-B Werkzeug beim Haendler abgeholt — keine Schicht », Bus `DA-AB 3900` (12 l/100 km), `≈ 24 km` nur Hinfahrt, `Vorschlag 5,76 €`, **REFUSÉE** avec le motif « P-K54-B Ablehnung: Werkzeugabholung war nicht beauftragt — bitte vorher bei der Einsatzleitung anmelden » | objet de campagne (preuve du refus motivé) | Kraftstoff → Leitstand ; écran du Mitarbeiter ; cloche du Mitarbeiter | **CONSERVÉ, INERTE — aucun argent déplacé** : `Freigegeben —`, cumul du mois inchangé à `13,98 €`, compte du Mitarbeiter `0,00 €`. C'est la preuve écran de la clause « refus **avec motif** » et de son arrivée chez l'homme (cloche `11 → 12`, motif mot pour mot). Rien à nettoyer : un refus motivé est un état métier légitime | TEST 54 (branche refus) | à la sortie d'usine | **CONSERVÉ, INERTE** |
| P-T55 (TEST 55) | `P-T55-beleg-A-aral.pdf` · `P-T55-beleg-B-zwei-tankungen.pdf` (2 pages) · `P-T55-beleg-C-unleserlich.pdf` | justificatifs PDF semes | attaches au Beleg de la demande `P-K54` de `T14-MA-B` (transaction `Gesendet 7,00 €`) ; ids `file:*` internes ; sha256(16) `44ca458f8cace63a` / `3fed57aabd2f95d9` / `1ab2969d28512854` | demande `ANGENOMMEN · TANKBELEG FEHLT` | TEST 55 (depot, lecture OCR, n°242) | **OUI** — trois `file:*` + le Beleg restent en production ; le Beleg est volontairement laisse **`BELEG ERHALTEN`** (non tranche) pour garder a l'ecran la preuve vivante du n°242. Generateur : `docs/AUTOPILOT/local/t55-belege.cjs` (regenerable) | ACTIF |
| P-N248 (TEST 58) | **Belegverlust enregistré** sur la transaction carburant de `T4-MA-STORNO` (`🛠 T12-A`, 6,98 € libérés le 14.08) — motif « P-N248 Tankstelle hat den Beleg nicht mehr — Ausdruck nicht rekonstruierbar », akteur `Kraftstoff`, 18.08 08:22 | acte métier réel sur objet de campagne | Kraftstoff → `⛽ Leitstand` → `🧾 Belege & Konten` → carte de `T4-MA-STORNO` | **CONSERVÉ — C'EST L'ISSUE CORRECTE.** Le reçu de cette course n'existe plus dans le monde ; le Belegverlust est la seule sortie que le Wortlaut prévoit (§4.3), et l'argent avait déjà été remboursé puis régularisé le 14.08 (`storno_vorschuss −6,98 €` + `Lohnabzug +6,98 €`, solde `0,00 €`). **Rien à nettoyer** : l'acte ne crée aucune dette, ne déplace aucun euro et ne change aucun statut. ⚠ **Conséquence à connaître pour la suite** : le droit mensuel de `T4-MA-STORNO` pour **août 2026** est désormais consommé — un second Belegverlust pour ce Mitarbeiter ce mois-ci sera refusé (`bereits 1× in 2026-08 — Grenze 1/Monat`). C'est précisément ce qui rend la RESERVE de TEST 58 injouable sans un semis `P-*` d'une seconde Anfrage libérée |

| P-N249 (RETEST P2 / n°249) | Fichier `P-N249-zweiter-beleg.pdf` (612 octets, PDF minimal, texte « P-N249 zweiter Tankbeleg nachgereicht ») **depose DEUX fois** par la porte neuve « ➕ Beleg nachreichen » sur le Beleg de `T14-MA-B` / `P-TEST17-STORNO` — chaque fois avec **0,00 €** declare (« seulement une autre photo du meme ticket ») | objet de campagne : preuve ecran que la porte existe, qu elle n ecrase rien et qu elle n invente aucun euro | ecran du Mitarbeiter (Antraege -> Kraftstoff) ; Pruefung du gestionnaire (Belege & Konten) | **CONSERVE, ADDITIF, SANS ARGENT** — le Beleg passe de 3 a **5 pieces jointes** (`goy9x7c, sangioy, x2lybwm, bqj4fup, 9lfpc1e`), `belegBetrag` et `ocrBetrag` restent **7,00 €**, `verbuchtDifferenz 0`, compte du MA **0,00 €**. ⚠ **Irreversible par l application** : `belegErgaenzen` n a pas d inverse — les deux pieces P-N249 resteront au dossier de cette transaction. Le fichier source vit dans `docs/AUTOPILOT/local/P-N249-zweiter-beleg.pdf` (gitignore) |

## n°253 — objets P-* de la mesure (18.08)

| objet | id | état final | à nettoyer ? |
|---|---|---|---|
| Vertrag `P-TEST49-Unterkunft · P-N253-VERMIETER` | `18f52f0d-e94c-45df-b24a-4a611ab0c844` | **`BEENDET`** le 18.08 (`📆 2026-08-18 → 2026-08-18`), motif consigné | **non** — « ein Vertrag wird nie gelöscht ». Il reste lisible par conception, à `1,00 €`, sans effet sur l'argent (beendet ⇒ ni loyer ni terme). Le laisser est le comportement du produit, pas un résidu. |

Aucune Unterkunft, Zuordnung, Zahlung ni Belegung créée ou modifiée. `MIETE GESAMT`
avant et après : `2300,00 €`.

## RETEST n°253 — objet P-* du différentiel (18.08)

| objet | corrélation | état final | à nettoyer ? |
|---|---|---|---|
| Vertrag `P-TEST51-FRIST-NAH · P-N254-RETEST-VERMIETER` | `P-N254-RETEST-VERMIETER` | **`BEENDET`** dans le MÊME tick (`📆 2026-06-01 → 2026-08-18`), motif obligatoire consigné | **non** — même raison qu'au n°253 : « ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar ». Beendet ⇒ `vertragsZeitraum` l'ignore : ni terme, ni loyer, aucun effet sur l'argent. Vérifié à l'écran : `MIETE GESAMT 2300,00 €` et `Summe KOSTEN 20308,36 €` **identiques avant/après**. |

Aucune Unterkunft, Zuordnung, Zahlung, Belegung ni donnée d'un autre module créée ou
modifiée. Le seul écrit de tout le tick est ce contrat, et son inverse.

---

## n°254 — objet P-* créé et rendu dans le même tick (18.08)

| objet | identité réelle | créé | rendu |
|---|---|---|---|
| Vertrag `P-N254-VERMIETER` | id `ca8abf95-c2ee-42f1-bc20-f8cc4d84e184`, Unterkunft `23cf259e-8004-428e-89d6-3335d96be502` (`P-TEST51-TEILBELEGT`) | 📄 Verträge & Zahlungen → `Anlegen` · `2026-08-18 → 2026-09-15` · `1,00 €/MONAT` · Zyklus `monatlich` | `⏹ Vertrag beenden` avec motif « P-N254 Kampagnen-Test beendet — Ausgangszustand wird wiederhergestellt » ⇒ **`BEENDET`, `📆 2026-08-18 → 2026-08-18`** |

L'objet n'est **pas supprimé** — règle 13 du module : « ein Vertrag wird nie gelöscht ». Il
reste lisible à côté des deux contrats P-* du n°253 et de son RETEST, dans le même état.
**Rien d'autre n'a été écrit de tout le tick** : aucune Unterkunft, Zuordnung, Zahlung,
Belegung, aucune Schicht, aucun statut de plan. La sélection 🏠 des deux hommes du Kasten
`P-TEST17-STORNO` (Do 20.08) est restée sur la même maison, valeur `23cf259e-…` inchangée
avant et après.

## n°258 (re-mesure d'ecran) — objet P-* cree et rendu dans le MEME tick (18.08 22:20→22:21)

| objet | identite reelle | cree | rendu | a nettoyer ? |
|---|---|---|---|---|
| Uebergabe de controle `P-n258-W4` | `P-TEST40-Kegel` · **1 piece** · Baustelle `T12-C` · `Übergabeart = depot` · Empfaenger `Alex Nguefack` · photo `P-N258-ablageort.png` · motif `P-n258-W4 Gegenprobe - Uebergabe wirklich offen` · bemerkung `P-n258-W4 Kontrollfall - danach sofort storniert` | `18.08.2026, 22:20` par `QR-Verfolgung ▸ 📦 Artikel ▸ Ausgeben` | `18.08.2026, 22:21` — storno **par la ligne du Journal** (cible annoncee `P-TEST40-Kegel · 1 · T12-C`), motif `P-n258-W4 Kontrollfall beendet - Kampagne raeumt auf` | **non** — le mouvement reste au Journal marque `STORNIERT` avec sa Rueckbuchung compensatoire ; c'est la trace d'audit, elle ne se supprime pas. **Le stock est rendu au centime** : `10 \| 6 \| – \| 4 \| 3`, `ECHTZEIT (29)`, KPI `1 · 1 · 6 · 0` |

**Marqueur d'attribution** : la chaine `P-n258-W4` n'existe nulle part ailleurs
dans la base ; les deux horodatages (`22:20`, `22:21`) sont ecrits **par le
produit**, pas par le worker. C'est ce qui permet de dire que ces gestes sont les
miens — la lecon du double superviseur du 18.08.

### n°260 — objets `P-*` du 18.08 (corrélation `P-N260`)

| objet | où | état à la fin du tick |
|---|---|---|
| positions `P-N260-KABEL` (Mg. 5 lundi, Mg. 2 mardi) et `P-N260-ROLLE` (Mg. 4 lundi) | `P-TEST13-BAU · KW 10 · 08.03-14.03.27` | **SUPPRIMÉES** — le Kasten est rendu tel quel |
| statut du lundi 08.03.27 (`Ausfallschicht bezahlt`, deux fois) | même Kasten | **RENDU VIDE** ; les deux `Grund` restent au Verlauf (trace d'audit, jamais effacée) |
| Kasten `P-N260-AUSFALL` créé par erreur en `KW 35 · 26.08-27.08.26` | Wochenplan août 2026 | **SUPPRIMÉ dans le même tick** (LÖSCHEN complet) — motif : un `Ausfallschicht bezahlt` PAIE, et août porte les témoins d'argent de la campagne ; le semis a été refait en mars 2027 |
| projet `P-N260-PROJEKT` (`Projekt-Nr. P-N260`, Baustelle `P-TEST13-BAU`, Soll `P-N260-KABEL: 3`) | Projekte & Nachträge | **CONSERVÉ, à nettoyer en fin de campagne** |
| Nachtrag `N-001` (`Material über Soll`, `4 Stück`, `0,00 €`) | dans ce projet | **CONSERVÉ** — **DÉCISION** : la boîte de suppression du projet annonce elle-même « 1 Nachtrag/Nachträge … bleiben bestehen » ; supprimer le projet ferait de `N-001` un orphelin injoignable. **MOTIF** : mieux vaut un objet `P-*` nommé et atteignable qu'un enregistrement sans porte. L'app n'offre aucune suppression de Nachtrag (seulement le circuit `Prüfung → eingereicht → abgelehnt`) |

## `P-n263` — semis du 19.08 (tous rendus, sauf un blob)

| objet | créé | effacé | reste |
|---|---|---|---|
| Rückgabe 1× `P-TEST40-Kegel` `zustand=defekt` (T12-C) | 19.08 01:23 | 🗑 audité, motif `P-n263 Sol rendu - Zustandsprobe defekt entfernt` | — |
| Rückgabe 1× `P-TEST40-Kegel` `zustand=einsatzbereit` (T12-C) | 19.08 01:25 | 🗑 audité, motif `P-n263 Sol rendu - Gegenprobe einsatzbereit entfernt` | — |
| Ausgabe (Depot) 1× `P-TEST40-Kegel` → Alex Nguefack, T12-C | 19.08 01:33 | 🗑 audité, motif `P-n263 Sol rendu - Ausgabe der Ablehnungsprobe entfernt` | — |
| Rückgabe compensatoire du refus (`defekt`, `Annahme abgelehnt`) | 19.08 01:34 | 🗑 audité, motif `P-n263 Sol rendu - Rueckgabe der Ablehnungsprobe entfernt` | — |
| **photo de l'Ablageort** (`P-N258-ablageort.png`, clé `file:` + entrée `state:fileindex` v21→22) | 19.08 01:33 | **non effacée** — le `🗑` supprime le mouvement, pas le fichier | ⚠ **blob orphelin, à retirer au ménage final** |

Sol vérifié rendu deux fois : `Bestand & Radar` = `10 Stück \| 6 \| – \| 4 \| 3`, KPI `AKTUELL DRAUSSEN 6 ·
UNTER MINDEST 0 · LAGERWERT 600,00 €`, `ECHTZEIT (29)`, `RÜCKGABEN OFFEN (1)`, et les quatre lignes Kegel
identiques au relevé de boot.
| `P-n265` (RETEST, pas de chaîne K) | `FINALTEST Funkgerät` (article jetable, créé au n°261) · position `× T10-BAU-CONFIRM` | position QR (2 Ausgaben) | article `M-4C3708`, bestand 5 · Baustelle **existante** `T10-BAU-CONFIRM` (KW 33 · 10.08-16.08.26, dernier jour So 16.08 — Einsatz TERMINÉ, d'où `überfällig`) · porteurs `T14-MA-B` et `T14-MA-C` (Mitarbeiter **de la campagne**, jamais un vrai salarié) | `5 im Lager · 0 draußen` | RETEST `n°265` (défaut, 1er et 2e correctifs, contre-épreuve) | **fait dans le même tick, deux fois** : `✕ Ganze Position stornieren` avec motif → `5 im Lager`, KPI `1 · 1 · 6 · 0`, `ECHTZEIT (29)`, `RÜCKGABEN OFFEN (1)`. **Aucune mutation du PLAN** : la Baustelle et ses jours n'ont pas été touchés | **RESTAURÉ** |
| `P-n265` | 3 notifications « Material-Rückgabe fällig » restées en production | notification | `ma:t14-ma-b` (« · 2 · »), `ma:t14-ma-c` (« · 1 · »), `dispo:material` (« · 2 · … Material noch draußen ») — ids `material-rg-faellig:<artikel>:t10-bau-confirm:ma:<maId>` et `…:dispo` | n'existaient pas | RETEST `n°265` | **OUI — non nettoyable par un geste de l'app** : ces messages n'offrent que `Öffnen`/`⏰ Erinnerung`, aucun « erledigt ». Elles disparaîtront quand la ligne `P2` « la relance ne se retire pas quand le matériel est rentré » sera jouée — leur retrait EST la preuve de cette ligne | **ACTIF (à nettoyer par le P2)** |
| `P-N266K` (RETEST `P1` l. 93, sentinelle ①) | `P-N266K-ANFRAGE-1` / `-TX-1` / `-BELEG-1` **et** `P-N266K-ANFRAGE-2` / `-TX-2` / `-BELEG-2` | Kraftstoff-Anfrage + transaktion + Beleg (semis dans `state:fuelreq`) | Mitarbeiter **réel de la campagne** `T4-MA-STORNO` = `74mhuf0` · Schicht `T12-A` (`15.02-21.02.27_0_0_0`) · transaktions datées **5 jours** avant le tick (`2026-08-14T02:57Z`) · Belege `fehlt`, `betragGesendet` **5,00 €** et **4,00 €** | aucun des deux n'existait ; `state:fuelreq` était en v67 avec 4 anfragen / 5 transaktionen / 5 belege | RETEST `P1` l. 93 — le fait « Beleg en retard ≥ 3 j » n'existait plus nulle part en production (le seul candidat est sous `Belegverlust`, qui clôt la chasse par la règle §4.3) | **FAIT DANS LE MÊME TICK** : les deux Anfragen/transaktionen/Belege retirés (`state:fuelreq` v70 → **v71**, retour à 4/5/5) ; `ks-beleg-mahnung:P-N266K-BELEG-2:3` retirée et l'avis `tankbeleg_eingereicht` `nx-1787108443967-nfsk2d` (« Beleg 5,00 € (gesendet 5,00 €) ») retiré (`state:notifv2` **354 = compte de départ**) ; entrée `P-N266K` purgée de `state:notifstatus` ; blob `file:6owuwvx` **vidé** et retiré de `state:fileindex` (22 → 21) — ⚠ la ligne KV reste comme coquille vide : `window.storage` n'a **pas** d'effacement de clé, c'est une limite du magasin, pas un oubli. Sol re-mesuré à l'écran : `6,98 € bisher diesen Monat`, `FREIGEGEBEN — BELEG FEHLT (1)`, `BELEG ERHALTEN (1)`, 4 Konten identiques, cloche `T4-MA-STORNO` **37** sans aucune ligne `Tankbeleg` | **EFFACÉ** (fichier local `docs/AUTOPILOT/local/P-N266K-tankbeleg.pdf` conservé comme pièce du semis) |

| **AUCUN objet créé — modification réversible d'un objet de campagne existant** (sentinelle ② `FuhrparkWaechter`, 19.08 ~05:20) | véhicule `FINALTEST-FZ-02 · FINALTEST TÜV heute` (objet de campagne, `niemand zugeordnet`, `verfügbar`) : champ `tuevBis` `2026-08-09` → `2027-06-30` → **`2026-08-09`** | pourquoi celui-là : les trois autres véhicules à TÜV périmée (`DA-ERB 550`, `DA-AB 4100`, `DA-AB 2070`) sont des données d'exploitation réelles — elles ont servi de **témoins**, jamais de cobayes | **RESTAURÉ** — valeur d'origine relue dans `input[type=date].value` et à l'écran (`TÜV 09.08.26 · ABGELAUFEN`) ; cloches `12 / 29`, KPI `⚠ TÜV fällig: 4`, panneau `TÜV FÄLLIG / DEMNÄCHST (4)` : sol rendu au message près |

| `P-N266A` — corrélation `P-N266A-20260819-001` (RETEST `P1` l. 93, sentinelle ③) | `758vf1f` (01.08→02.08, **cible**) et `p8t34vp` (04.08→05.08, **sœur / contre-épreuve**) | deux Krankmeldungen `genehmigt` **créées par le chemin de l'app** — `Anträge ▸ ☎ TELEFONISCH GEMELDET — ABSENZ ERFASSEN` (porte bureau du n°103), qui vaut `genehmigt` tout de suite pour l'Administrator | Mitarbeiter **de campagne** `T4-MA-STORNO` = `74mhuf0` (jamais un vrai salarié) · rétrodatées à 18 et 15 jours pour atteindre l'étage `14` · périodes **disjointes** et sans Urlaub genehmigt en regard (aucun `krank_im_urlaub` parasite) · `detail` portant `P-N266A` / `P-N266A-SCHWESTER` | aucun des deux n'existait ; `state:antraege` était en **v82 avec 10 Anträge**, et **aucune** Krankmeldung `genehmigt` sans AU n'était en retard | RETEST `P1` l. 93 — le fait « AU manquante depuis ≥ 3 j » n'existait nulle part en production : la seule ligne de l'écran (`T14-MA-B · 25.08–27.08`) est **future**, donc `0 Tage ohne AU` et `stufe = null` | **FAIT DANS LE MÊME TICK** : les deux Anträge retirés (`state:antraege` v85 → **v86**, retour à 10) ; les 3 relances restantes de la sœur se sont retirées **d'elles-mêmes** au rechargement (`state:notifv2` v775 → **v776**, **354 = compte de départ**, 0 id `au-fehlt:`) ; blob `file:g7rt4y6` **vidé** et retiré de `state:fileindex` (22 → 21). Sol re-mesuré à l'écran : `KRANKMELDUNG OHNE AU-BESCHEINIGUNG (1)` = `T14-MA-B · 0 Tage`, `KRANK (BESTÄTIGT) (2)`, `URLAUB (GENEHMIGT) (2)`, cloches **77 / 22 / 10 / 37**, `Lohn-Monat Summe 3 · 19:00 · 88,00 €` | **EFFACÉ** (fichier local `docs/AUTOPILOT/local/P-N266A-au-bescheinigung.pdf` conservé comme pièce du semis) |

⚠ **Coquilles KV vides à retirer au ménage final** (`window.storage` n'a **pas**
d'effacement de clé — c'est une limite du magasin, pas un oubli) :
`file:6owuwvx` (semis `P-N266K`, 19.08) et `file:g7rt4y6` (semis `P-N266A`,
19.08). Les deux sont hors de `state:fileindex` et ne sont référencées par aucun
objet métier.

## n°279 — objets `P-*` du 19.08 (worker 37) : créés et **retirés dans le même tick**

| objet | où | créé | retiré | reste-t-il quelque chose ? |
|---|---|---|---|---|
| recette manuelle `P-N279-M` · **250,00 €** · `bezahlt` · Leistungszeitraum `2026-08-20 → 2026-08-20` | `state:finanzen ▸ rechnungen[]`, chantier `P-TEST17-STORNO` (KW 34 · `17.08-23.08.26`, bloc `0`) | 19.08 ~16:01, porte « 2 · Manuell » de la carte `Kosten & Erlöse` | 19.08 ~16:36, bouton `×` de la chip « Manuell erfasst » | **non** — la carte est retombée à `0,00 € ERLÖS DER PERIODE` / `VERLUST -88,00 €` |
| `rechnr = P-N279-M` + haken `RE` sur le jour `Do 20.08.26` | `week.blocks[0].rechnr` et `.days[3].re` | posé par `propagateNr` lors du même `speichern ✓` | `RE` retiré par le `×` ; `rechnr` retiré par `✕ aufheben` (bloc `ZUGEORDNET` du LN) | **non** — `OHNE RECHNUNG IM REGISTER (5)` retrouve le chantier, Postfach `OHNE RE: 2` |
| trace d'audit `state:rechnungzuordnung` du Kasten `17.08-23.08.26\|0` | sidecar | même geste | retirée avec la Zuordnung (le LN n'affiche plus d'auteur) | **non** |

**Le Verlauf, lui, GARDE ses lignes** — et c'est voulu : le `n°278` a fait de
la saisie manuelle un ACTE qui se raconte. Un journal qu'un ménage effacerait
ne serait pas un journal. Rien à nettoyer de ce côté.

**Aucun objet `P-N279-*` ne subsiste en production.** Le sol des trois
surfaces a été re-mesuré après retrait et il est identique au sol d'avant le
geste, au centime.

---

## `n°280` — OBJETS `P-*` DE CE TICK (20.08.2026)

Corrélation : `P-N280-20260820-001`. Terrain : `P-TEST17-STORNO`, Kasten
`17.08-23.08.26|2`, jeudi 20.08.26, période d'export **août 2026**.

| objet | où | valeur | créé | retiré |
|---|---|---|---|---|
| recette manuelle `P-N280-M` | `state:finanzen.rechnungen` (id `lhl5os0`) | **1 234,56 €**, `bezahlt`, période `2026-08-20 → 2026-08-20` | tick précédent (interrompu), retrouvée VIVANTE en production au boot de ce tick | **oui**, par le `×` de la carte |
| recette manuelle `2167` | `state:finanzen.rechnungen` | **999,99 €**, `bezahlt` — numéro **VIVANT** du Rechnungsausgang, posé exprès pour éprouver la garde du double comptage | ce tick | **oui**, par le `×` de la carte |
| numéro au Kasten `P-N280-M` | `plan:week:17.08-23.08.26` → `blocks[2].rn` | — (propagé par la saisie manuelle, `n°278`) | tick précédent | **oui**, effacé par son propre champ |

**VÉRIFICATION DU SOL, LUE ET NON SUPPOSÉE** : `state:finanzen` →
`rechnungen = []` ; les **deux** champs Kasten relus **vides à
`input.value`** ; carte `0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 €` ;
`VERLUST -88,00 €` ; bandeau `323 bezahlte Rechnung(en)` inchangé ; et le
fichier DATEV re-exporté **identique à l'octet** au rouge-avant (2 004 o,
13 écritures, 5 871,98 €), **zéro résidu `P-*`**.

**Le Verlauf GARDE ses lignes** — voulu depuis le `n°278` : la saisie
manuelle est un ACTE qui se raconte, et un journal qu'un ménage effacerait ne
serait pas un journal. Rien à nettoyer de ce côté.

**Aucun objet `P-N280-*` ne subsiste en production.**

---

## `n°281` (20.08.2026) — objets `P-*` de la loupe

| objet | type | vrais IDs liés | état de départ | utilisé par | nettoyage | état |
|---|---|---|---|---|---|---|
| `P-N281-M` / **777,77 €** | recette manuelle (`fin.rechnungen[]`, id `pipfipr`) | Baustelle `P-TEST17-STORNO`, Kasten `17.08-23.08.26\|2`, jeudi 20.08.26, `von = bis = 2026-08-20`, `bezahlt` | `fin.rechnungen = []` au boot, `0 MIT ERLÖS · 0,00 €` | RETEST `P2` l.126, états `A` → `B` → `A′` | **fait dans le même tick** : puce retirée par son `×`, **puis** le champ Kasten `Rechnungs-Nr.` vidé (le `n°280` ⑬ avait nommé qu'il ne se vide pas seul) — les **deux** champs relus **vides à `input.value`** | **RETIRÉ** |
| chip `2167` / **111,11 €** | recette manuelle portant un numéro **VIVANT** du registre | même Kasten ; numéro `2167` = `DB Fahrwegdienste · Pirmasens · A628884`, statut `bez.` au Rechnungsausgang importé | — | RETEST `P2` l.126, état `B′` (garde du double comptage) | **aucun nettoyage n'a été nécessaire : l'objet a DISPARU SEUL** — relu deux fois à l'écran sur plus d'une minute, puis absent de `fin.rechnungen` **et** absent du serveur après rechargement. C'est le fait qui ouvre la file `P0` NEUVE ; ce n'est **pas** un nettoyage réussi et ce n'est pas écrit comme tel | **DISPARU (non nettoyé par la campagne)** |

**Aucun objet `P-N281-*` ne subsiste en production** — vérifié à
`fin.rechnungen = []`, aux deux champs Kasten vides, et à la carte revenue à
`0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 € · VERLUST -88,00 €`.

## `n°283` — objets `P-*` du 20.08 (carte `P-TEST17-STORNO`)

Corrélation : `P-N283-<lettre>`. Tous créés par la porte « 2 · Manuell » de
« Kosten & Erlöse », période pré-remplie `2026-08-20 → 2026-08-20`, `bezahlt`.

| objet | montant | rôle dans la mesure | état final |
|---|---|---|---|
| `P-N283-A` | 100,00 € | 1ʳᵉ saisie — `propagateNr` trouve le Kasten (n=1), le numéro s'y inscrit | **RETIRÉ** (puce ×, puis champ Kasten remis à vide) |
| `P-N283-B` | 55,55 € | 2ᵉ saisie sur Kasten **déjà rempli** (n=0, chemin `auditManuell`) — le cas suspecté par la file : **survit 130 s, aucun défaut** | **RETIRÉ** |
| `2167` | 111,11 € | numéro **VIVANT** du Rechnungsausgang — reproduit le geste du `n°281` ; avalé par `registerNummern`, `ERLÖS` inchangé (correct) | **RETIRÉ** |
| `P-N283-C` | 22,22 € | **LE DÉFAUT** : SET v54 → v55 accepté, écran à 3 puces / 155,55 € | **RETIRÉ** |
| `P-N283-D` | 33,33 € | témoin sous latence permanente | **RETIRÉ** |
| `P-N283-E` | 44,44 € | témoin | **RETIRÉ** |
| `P-N283-F` | 66,66 € | **2ᵉ occurrence du défaut** : SET v57 → v58 accepté, écran à 6 puces / 255,54 € | **RETIRÉ** |
| `P-N283-G` | 77,77 € | **re-mesure après correctif** sur `index-B2n9kXbV.js` — reste à l'écran | **RETIRÉ** |

**AUCUN objet `P-*` laissé en production.** Vérifié : `state:finanzen`
identique **à l'octet** au sol du boot (v51), les **deux** champs
« Rechnungs-Nr. (Kasten) » relus **vides à `input.value`**, carte revenue à
`NOCH OHNE ERLÖS · ⬆ 88,00 € · VERLUST -88,00 €`.

Ce que ces objets laissent DERRIÈRE eux, et qui n'est pas effaçable : les
entrées de `state:rechnungzuordnung` et du Verlauf écrites par `auditZuordnung`
/ `auditManuell` (le journal du `n°278` — un acte se raconte). C'est **voulu**,
c'est de l'audit, et le werksreset en a la charge : jamais le worker.

---

## RETEST `P1` l.129 (TEST 48 · cumuls) · 2026-08-20 — **AUCUN OBJET `P-*` CRÉÉ**

Ce tick n'a **rien créé** en production. Il a joué sur deux objets **conservés**
de la campagne, déjà inscrits ici, et sur des **réglages** rendus dans le même
tick.

| objet | nature | état |
|---|---|---|
| `P-TEST48-ZUSCHLAG` | Baustelle + Schicht `T14-MA-B`, So 23.08.2026, 18:00–02:00, pause 0,5, net 7:30, `100 SI`, confirmée | **CONSERVÉ** — c'est LE gabarit du cumul (une nuit un dimanche) ; conservé depuis le TEST 48, réutilisé par le TEST 49 |
| `P-TEST17-STORNO` | Baustelle + Schicht `T14-MA-B`, Do 20.08.2026, 07:00–15:00, net 7:30, `100 SI` | **CONSERVÉ** — témoin sans majoration, il prouve que seule la Schicht du dimanche en porte |

**Réglages touchés puis RENDUS — relus après rechargement complet :**

| réglage | valeur au boot | pendant la mesure | après restitution |
|---|---|---|---|
| `Stundenlöhne` ▸ `T14-MA-B` ▸ Grundlohn €/h | *(vide → « OHNE SATZ »)* | `18` | *(vide)* — lu à `input.value` |
| liste 🎌 `Feiertage` | **9** dates | **10** (`2026-08-23` ajouté) | **9**, mêmes dates, même ordre |
| règle `Nachtzuschlag` ▸ case `AKTIV` | cochée | décochée | **cochée** — lu à `.checked` |

Rien d'autre n'a été touché : les Zusätze par fonction restent vides, le contrat
de `T14-MA-B` reste `— kein Vertrag —`, les taux `25 / 50 / 125 / 20 %` et la
règle `Samstagszuschlag` (inactive) sont inchangés. Sol du mois rendu à
**88,00 €**, témoins `T4-MA-STORNO` et `T14-MA-C` immobiles.

---

## 20.08.2026 — RETEST `P1` l.132 · objets `P-*` du tick — **TOUS RETIRÉS**

Corrélation : `P-RETEST-283-20260820-001`. Trois écritures faites par le **pont
brut** `window.storage.set` (pas de `sSet` ⇒ « autre appareil »), **toutes
rendues dans le même tick**.

| # | clé touchée | objet `P-*` créé | contenu | état à la fin du tick |
|---|---|---|---|---|
| ① | `plan:week:10.08-16.08.76` | bloc `P-N283-FERN` | un bloc, titre lundi `P-N283-FERN`, `08:00-16:00`, **aucune ligne pers**, aucun matériel | **RETIRÉ** — `blocks: []`, valeur serveur relue **octet pour octet** l'originale (`{"tag":"10.08-16.08.76","monday":"2076-08-09T22:00:00.000Z","blocks":[]}`) |
| ② | `state:msgs` | message `P-N283-FERN-MSG` | `maId alain-pierre-nguemnang`, `from ma`, `topic allgemein`, texte `P-N283-FERN-CHAT — Nachricht von einem ANDEREN Geraet` | **RETIRÉ** — liste rendue à **69** entrées, recherche par `id` au serveur : **aucune trace** |
| ③ | `state:ist` | *(aucun objet créé)* | modification réversible d'une entrée existante : `17.08-23.08.26_2_3_0` `bis` `13:00` → `14:00` | **RENDU** — valeur d'origine complète réécrite, relue **caractère pour caractère** |

**SUJETS CONSERVÉS, NON CRÉÉS PAR CE TICK** (ils appartiennent à la campagne et
restent en place, comme au TEST 48) :

| sujet | rôle dans ce tick |
|---|---|
| `plan:week:10.08-16.08.76` (semaine **2076**) | artefact de campagne **vide** avant et après — choisi précisément parce qu'aucune donnée de le propriétaire n'y vit |
| `P-TEST17-STORNO` (Baustelle) | porte la Schicht du jeudi 20.08 dont l'Ist-Zeit a servi de témoin monétaire |
| `T4-MA-STORNO` (`74mhuf0`) | Mitarbeiter de cette Schicht — `std 15,00 € + Funktionszusatz « 100 » 7,00 €` = 22,00 €/h |

**RÉGLAGES : AUCUN N'A ÉTÉ TOUCHÉ.** Contrairement au tick du TEST 48, ce tick
n'a modifié **ni** un taux, **ni** une case `AKTIV`, **ni** la liste des fériés.
`pausenregel` et `loehne` ont été **lus** pour établir le SOLL, jamais écrits.

**FILET** : `docs/AUTOPILOT/local/RESTAURATION-RETEST-n283.md` a porté les trois
valeurs d'origine **avant** la première mutation, pour qu'un worker frais puisse
rendre le sol si le superviseur avait tué celui-ci en cours de mesure.

---

## 20.08 · tick `n°286` — objets `P-*` créés puis retirés

| objet | où | valeurs | état final |
|---|---|---|---|
| recette manuelle **`P-N286-C`** | carte `Kosten & Erlöse ▸ Baustellen ▸ août 2026`, chantier `P-TEST17-STORNO`, porte « 2 · Manuell » | `Betrag 250.49` · période **pré-remplie gardée** `2026-08-20 → 2026-08-20` · `bezahlt` coché · auteur `wilfried_r@yahoo.fr` | **RETIRÉE** — `×` sur la puce de la carte, puis `✕ aufheben` au module LN |
| numéro `P-N286-C` posé sur le **Kasten** `17.08-23.08.26 \| 2` | effet de bord de la porte manuelle (`propagateNr`) | — | **RETIRÉ** — champ relu **vide à `input.value`** |

**SOL RENDU, VÉRIFIÉ SUR LES TROIS SURFACES** : carte `0 MIT ERLÖS · 2 NOCH
OHNE ERLÖS · 0,00 € · VERLUST -88,00 €` ; Postfach `OHNE RE: 2` +
« Noch keine Rechnung zugeordnet. » ; LN `0/5 ZUGEORDNET · 5 OHNE RECHNUNG`.
`state:finanzen` → `rechnungen: []` (version **62**).
**Zéro objet `P-N286*` restant en production.**

**RÉGLAGES : AUCUN N'A ÉTÉ TOUCHÉ.** `state:rechnreg` (413 lignes) et
`state:fuelwk` ont été **lus** au pont, jamais écrits. Le panneau
« Tankbeleg zuordnen » du LN a été ouvert puis fermé par son propre
`Abbrechen` — aucune Zuordnung modifiée (le Tankbeleg `T14-MA-B · 7,00 €` est
resté sur son Kasten, revérifié à l'écran après coup).

---

## TEST 60 · 20.08 — OBJETS TOUCHÉS, ET CE QU'IL RESTE À NETTOYER

**RIEN À NETTOYER.** Aucun objet `P-*` n'a été créé par ce TEST : les deux
mouvements se compensent et le réglage touché est restauré.

| objet | nature | état à la fin |
|---|---|---|
| `SH2 Scheibe` (`std-sh2-scheibe`, `M-CHEIBE`) | article de production, **réel** | **37 im Lager**, comme avant. Deux lignes au Journal (Ausgabe 1 le 20.08, Rückgabe 1 le 20.08) — traçables, non effaçables, et c'est voulu |
| unité QR n° 1 de cet article | unité physique | **au Lager** (`einheitSaldo` = 0) |
| `P-TEST13-BAU` | Baustelle de campagne existante | **0 pièce** de SH2 Scheibe, comme avant |
| `P-TEST13-ABR` | destinataire de campagne existant | plus rien en cours de ce TEST |
| `qrEinzelKategorien.sonstiges` | **réglage**, pas une donnée | `false` → `true` → **`false`** |
| `P-TEST40-Kegel` (`M-DAFD86`) | article de campagne, **lu seulement** | « 4 im Lager · 6 draußen », **inchangé** |
| `std-fa-magnet` / `std-gleismagnet` | Stammdaten livrées | **lues seulement** — la collision `M-MAGNET` est un constat, aucune donnée n'a été modifiée pour la produire |
| `mat-charge-001`, `P-N287-Kegel`, `P-N287-Scheibe`, `P-N287-BAU`, `P-N287-MA`, `eigen-gleismagnet` | objets **de banc**, magasin en mémoire | n'existent **que** dans le banc `n287` — jamais écrits en production |

**CODES D'ÉTIQUETTE MESURÉS À L'ÉCRAN** (utiles à toute re-mesure) :
Baustellen-Lager — `M-DAFD86` (P-TEST40-Kegel), `M-ATWSSE`, `M-WSSETD`,
`M-OLLNER`, `M-LNERTD`, `M-STDBOX`, `M-SIGNAL`, `M-RNITUR`, **`M-MAGNET`
(FA Magnet ET Gleismagnet bis 1000 Hz)**, `M-NORMAL`, `M-WEICHE`,
`M-4C3708`, `M-TDGMSR`, `M-ALHORN`, `M-DLFSET`, `M-CHEIBE`.
Büro & Firmen-Inventar — `M-CHRANK`, `M-OTISCH`, `M-OSTUHL`, `M-MPUTER`,
`M-OHANDY`, `M-RUCKER`, `M-ONITOR`, `M-BTISCH` (tous distincts).

---

## TEST 61 — `P-K61-20260820-001` et `-002` · 20.08.2026

L'application n'expose **aucun** champ de corrélation : la corrélation est
portée par le **Grund** du transfert, qui voyage jusqu'au porteur (« Nachricht:
Transfer … — P-K61-… ») et jusqu'au journal. Objets **réels** employés :

| rôle | objet | identifiant mesuré |
|---|---|---|
| article | `P-TEST40-Kegel` | `8437e1c3-1789-4b3f-974c-2f37c4dafd86` · code `M-DAFD86` |
| chantier source ① | `T12-C` | 6 → 4 draußen |
| chantier cible ① | `T12-A` | 0 → 2 draußen |
| destinataire ① | `T4-MA-STORNO` | **EINGEPLANT** sur T12-A (unique option du groupe) |
| destinataire ② | `Alex Nguefack` | **NON planifié** sur T12-C → motif d'écart exigé et fourni |

**Aucun objet `P-*` neuf n'a été créé** : le test s'est joué sur un article de
test existant. **Restent en production** : 4 mouvements de journal
(`P-K61-20260820-001` ×2, `-002` ×2) — un mouvement ne s'efface pas, c'est la
loi du module (`ausgabeStornieren` marque, ne supprime pas). Le **solde** est
rendu à l'identique. Rien à nettoyer d'autre.

---

## RETEST `P1` l.135 — `n°287` · 20.08.2026 09:23-09:25

**Aucun objet `P-*` neuf.** Un seul objet emprunté, et rendu :

| rôle | objet | identifiant mesuré | état rendu |
|---|---|---|---|
| article support de la planche | `P-TEST40-Kegel` | `8437e1c3-1789-4b3f-974c-2f37c4dafd86` · code `M-DAFD86` | `qrAnzahl` **remis à vide**, vérifié à l'écran (bouton redevenu « 🖨 Einzeletikett »), stock intact `4 im Lager · 6 draußen · Bestand gesamt 10` |
| article de contre-épreuve (lecture seule) | `GMSR` | code `M-TDGMSR` · Bestand 0 | non touché — ouvert, refermé |
| articles de la collision (lecture seule) | `FA Magnet`, `Gleismagnet bis 1000 Hz` | tous deux code `M-MAGNET` | non touchés |

**RIEN À NETTOYER.** Aucune Bewegung créée, aucune étiquette persistée (la
planche est une fenêtre d'impression éphémère), aucun compte touché. Les
deux seules écritures du tick sont l'aller-retour de `qrAnzahl`
(`state:material` 114 → 115 → 116), tracées dans `STATE-DIFFS`.

⚠ **À signaler à le propriétaire, pas à corriger par le worker** : `FA Magnet` et
`Gleismagnet bis 1000 Hz` portent réellement le même code court `M-MAGNET`
en production. L'application le NOMME désormais partout (chip + refus de
scan) ; la **donnée** reste ambiguë. Changer le nom d'un article de
Stammdaten est une décision métier.

---

## `P-RT288-20260820-001` — re-mesure du `n°288` (20.08.2026)

| objet | identité réelle |
|---|---|
| article | `P-TEST40-Kegel` = `8437e1c3-1789-4b3f-974c-2f37c4dafd86`, code `M-DAFD86` |
| unité | **3** — code d'unité `M-DAFD86-003`, deep-link `?mat=8437e1c3-…&unit=3` |
| Baustelle | `T12-C` |
| Empfänger | `T4-MA-STORNO` (lu dans l'`optgroup` « Auf dieser Baustelle eingeplant ») |
| mouvements créés | `ausgabe` 20.08 10:41 · `rueckgabe` 20.08 10:45 — **de sens opposés, neutralisés dans le même tick** |
| article de contre-épreuve | le MÊME, ouvert **sans** `&unit=` (einheitNr `null`) — aucune écriture |
| second article touché | `SH2 Scheibe` (`std-sh2-scheibe`, `M-CHEIBE-001`) — **lecture seule**, mesuré `37 im Lager · 0 draußen` : son unité 1 était déjà rentrée, il a servi de seconde lecture du refus « bereits im Lager » |

**Aucun objet `P-*` neuf.** L'application n'a reçu que deux mouvements qui
s'annulent. **Reste à nettoyer : rien** — sauf la carte « NOCH BEI MIR (1) »
de `T4-MA-STORNO`, qui n'est **pas** une donnée mais l'affichage du `n°293`
et s'éteindra avec lui. **Ne pas la « rendre » à la main** (voir
`STATE-DIFFS`, ce serait `5 im Lager · 5 draußen`).

---

## `P-K62-20260820-003` — RETEST `P1` l.141, re-mesure du `n°291` · 20.08.2026

| objet | identité réelle | état de sortie |
|---|---|---|
| article | `P-TEST40-Kegel` · `M-DAFD86` · `8437e1c3-1789-4b3f-974c-2f37c4dafd86` | **inchangé** — `4 im Lager · 6 draußen · gesamt 10`, comme au boot |
| Baustelle | **T12-A** (choisie parce qu'elle était à **0** : ardoise vierge, aucun contact avec la preuve du `n°293` qui vit sur `T12-C`) | de retour à **0** |
| Empfänger | `T4-MA-STORNO` | `NOCH BEI MIR (1)` — la seule carte restante est celle du `n°293`, **inchangée** |
| mouvement 1 | Ausgabe `uebergabeArt: "depot"`, 2 pièces, 11:09, notiz `P-K62-20260820-003 Re-mesure n291 — Uebergabe zum Ablehnen` | **conservé** — c'est la preuve |
| mouvement 2 | Rückgabe `quelle: annahme_abgelehnt`, 2 pièces, 11:12, notiz `Annahme abgelehnt — P-K62-20260820-003 Falsche Ware geliefert — nicht bestellt (Re-mesure n291)` | **conservé** — c'est la preuve |
| pièce jointe | `P-K62-ablageort.png`, 147 octets, PNG 64×64 noir, photo d'Ablageort (obligatoire pour une Ausgabe `depot`) | **conservée**, attachée au mouvement 1 |
| avis | `material_uebergabe_abgelehnt` → `dispo:material`, priorité `wichtig` | **conservé** — lu à l'écran sous ZU ERLEDIGEN |

**À NETTOYER : RIEN.** Les deux mouvements s'annulent au stock
(`10 = 4+6 → 10 = 2+8 → 10 = 4+6`) et constituent la trace du RETEST — même
statut que `P-K62-20260820-002` (tick de 08:39). Aucun article, aucune
Baustelle, aucun compte n'a été créé.

**⚠ RAPPEL, TOUJOURS VRAI** : la carte « NOCH BEI MIR (1) » de
`T4-MA-STORNO` (`P-TEST40-Kegel · 1 · T12-C · seit 20.08.2026, 10:41`) **n'est
pas une donnée** — c'est l'affichage du `n°293`, une dérivation pure des
`bewegungen`. **Ne pas la « rendre » à la main** : cela donnerait
`5 im Lager · 5 draußen`, une vraie corruption de l'invariant MATERIAL.


---

## `P-n290-20260820-001` — le différentiel de re-mesure du `n°290` — 20.08.2026

**Ce que la corrélation couvre.** Deux mouvements de matériel créés à l'écran
pour retourner la condition du `seit`, puis neutralisés dans le même tick :

| # | geste | quand | objet réel | quantité | de → vers | Empfänger |
|---|---|---|---|---|---|---|
| 1 | `⇄ Transferieren` | 20.08.2026 **12:26** | `P-TEST40-Kegel` (code `M-DAFD86`) | 2 | `T12-C` → `T12-B` | Alex Nguefack |
| 2 | `⇄ Transferieren` (Rückumbuchung) | 20.08.2026 **12:44** | `P-TEST40-Kegel` (code `M-DAFD86`) | 2 | `T12-B` → `T12-C` | Alex Nguefack |

Le motif de chacun porte la corrélation en clair, donc elle est **retrouvable à
l'écran** dans `MEIN VERLAUF` du MA et au `Journal` de Material-QR — l'app
n'expose pas de champ de corrélation dédié, c'est le `Grund` qui la porte.

**État final du terrain** — identique à l'état d'entrée : `P-TEST40-Kegel`
`6 draußen` sur `T12-C` chez `Alex Nguefack`, `0` sur `T12-B`, `4 im Lager`.
**Aucun objet `P-*` neuf ne reste à nettoyer.** Les deux mouvements demeurent au
journal : un mouvement de matériel ne se supprime pas, il se neutralise par le
geste inverse de l'application — et sa trace est la preuve.

⚠ **Ce que ce terrain apprend au prochain worker.** La position de `T12-C`
porte désormais **quatre** sorties valides du 20.08 (`07:45 · 2`, `08:24 · 2`,
`08:40 · 2`, `12:44 · 2`) pour **6** pièces dehors : la plus ancienne des trois
couvrantes est celle de `08:24`. Toute preuve écran qui cite un `seit` sur cette
position doit donc lire **`20.08.2026, 08:24`**, plus `07:45`.



## 20.08 · n°295 — objets de production touchés

**AUCUNE DONNÉE CRÉÉE, MODIFIÉE NI DÉTRUITE EN PRODUCTION CE TICK.** Aucun geste
d'écriture n'a été joué : le différentiel est pris **entre deux builds sur la
même donnée**. Les objets `P-*` cités sont ceux du terrain existant.

| objet | id / clé | état à la fin du tick |
|---|---|---|
| `P-TEST40-Kegel` | `8437e1c3-1789-4b3f-974c-2f37c4dafd86` · code `M-DAFD86` | 4 im Lager · 6 draußen · gesamt 10 |
| position `P-TEST40-Kegel × T12-C` | — | **6 dehors, toutes chez Alex Nguefack** (`alex-nguefack`) ; T4-MA-STORNO (`74mhuf0`) n'y porte plus rien |
| deux Übergaben Depot non confirmées | `P-n290-20260820-001` | inchangées (2 pièces sur T12-C, 2 sur T12-B) — ce sont les deux lignes `unterwegs` de l'aperçu, pas une panne |
| corrélation qui a tranché le litige | `P-n294-20260820-001` | l'Ausgabe de 11:09:05 et la Rückgabe de 11:13:00 portent la même note : c'est elle qui prouve que la pièce de T4-MA-STORNO est rentrée |

Objets `P-*` créés par le banc : aucun en production (tout se joue en mémoire,
`setDemo(true)`, préfixe `P-n295`).

---

## RETEST `P2` l.149 — corrélation `P-RT149-20260820-001` · 20.08.2026

Deux mouvements **écrits en production**, de **somme nulle** : le terrain se
termine exactement comme il a commencé.

| objet | id / clé | ce que c'est | état à la fin du tick |
|---|---|---|---|
| `P-TEST40-Kegel` | `8437e1c3-1789-4b3f-974c-2f37c4dafd86` · code `M-DAFD86` | l'article du semis | **4 im Lager · 6 draußen · gesamt 10** — identique à l'entrée |
| unité **3** de cet article | `M-DAFD86-003` · lien profond `/?mat=8437e1c3-1789-4b3f-974c-2f37c4dafd86&unit=3` | l'objet numéroté du `n°293` | **im Lager** (rentrée à 15:39) |
| mouvement 1 — Ausgabe | note `P-RT149-20260820-001 Retest l149 Einheit 3 an zweiten Traeger` | unité 3 → **T14-MA-B**, T12-C, `direkt`, `einsatzbereit`, motif `n°291` rempli | 20.08.2026 **15:35** |
| mouvement 2 — Rückgabe **au comptoir** | note `P-RT149-20260820-001 Rueckgabe am Tresen der Einheit 3 - Retest l149` | rentrée par la **Geschäftsführung**, pas par le porteur | 20.08.2026 **15:39** |
| `T14-MA-B` | le second porteur du semis | KPI `0 · 0 · 0 · 0`, `NOCH BEI MIR (0)`, cloche `ZU ERLEDIGEN 9` | **ne porte plus rien** |
| `Alex Nguefack` | `alex-nguefack` — témoin latéral, **jamais touché** | `NOCH BEI MIR (1) · 6 · T12-C · seit 08:24` | inchangé aux trois temps |
| deux Übergaben Depot | `P-n290-20260820-001` | 2 sur T12-C + 2 sur T12-B, non confirmées | inchangées — ce sont les lignes `UNTERWEGS` de l'aperçu |

**RIEN À NETTOYER** : aucun objet n'a été créé, seulement deux écritures au
journal des mouvements, qui s'annulent. Supprimer une écriture de journal serait
une destruction, pas un nettoyage.

## 20.08 · RETEST `P3` l.132 — objets `P-*` créés puis retirés

| objet | porte | valeurs | sort |
|---|---|---|---|
| recette manuelle **`P-N286-D`** | carte `Kosten & Erlöse ▸ Baustellen ▸ août 2026`, chantier `P-TEST17-STORNO`, porte « 2 · Manuell » | `Betrag 250.49` · période **pré-remplie gardée** `2026-08-20 → 2026-08-20` · `bezahlt` coché · auteur `wilfried_r@yahoo.fr` | **RETIRÉ** par le `×` de la puce — `fin.rechnungen = []` |
| numéro `P-N286-D` posé sur le **Kasten** `17.08-23.08.26 \| 2` | effet de bord de la porte manuelle (`propagateNr`) | — | **RETIRÉ** par `✕ aufheben` au LN — deux champs relus **vides à `input.value`** |
| document Datencenter « Rechnung P-N286-D » | créé par la même porte (conséquence, non demandée) | catégorie `🧾 Rechnungen` | **DISPARU** avec la recette — `Alle (7) → (6)` |

**Zéro objet `P-N286*` restant en production**, vérifié **après rechargement
complet** (et non sur l'écran vivant, qui n'aurait rien prouvé du serveur).
| `P-RETEST-l148-20260820-001` | 3 mouvements Material (2 `ausgabe` + 1 `rueckgabe`) | mouvements QR — **pas** des objets nommés | article `P-TEST40-Kegel` / code `M-DAFD86` · Baustelle `T6-BAU-AUSFALL` (plan KW 33, seul jour Mo 10.08.26) · empfänger `Alain Pierre Nguemnang` (2) et `Azem Alija` (1) · corrélation écrite dans la **Notiz** des trois mouvements, l'application n'ayant pas de champ de corrélation | `4 im Lager · 6 draußen` (10 gesamt) ; `ÜBERFÄLLIG 0` ; `VORSCHLÄGE (0)` | RETEST `P3` l.148 (surface `MaterialVorschlaege` du `n°294`) — et, incidemment, `RESERVE (t)` levée + divergence `Q5`/l.146 rendue observable | **stock rendu dans le même tick** par `✓ Rückgabe-Prozess öffnen · 3` : `4 im Lager · 6 draußen` retrouvé, KPI `1 · 1 · 6 · 0`, `VORSCHLÄGE (0)`. **Les 3 mouvements RESTENT au Journal** : c'est de l'historique, et l'historique ne se supprime pas — les supprimer détruirait une trace réelle pour faire joli | **RESTAURÉ** (stock) · **HISTORIQUE CONSERVÉ** (mouvements) |


## 21.08 · TEST 60 — CLÔTURE · objets touchés et **rendus**

| objet | nature | ce qui a été fait | état à la fin |
|---|---|---|---|
| `SH2 Scheibe` unité 1 (`M-CHEIBE-001`) | article **réel** du Baustellen-Lager | Ausgabe puis Rückgabe (compensées) | **37 im Lager**, comme avant |
| `P-TEST13-BAU` / `P-TEST13-ABR` | objets `P-*` **préexistants** | destinataires de la sortie, puis source du retour | inchangés |
| `P-TEST40-Kegel` | objet `P-*` préexistant | **lu seulement** (témoin) | `4 im Lager · 6 draußen` |
| réglage `qrEinzelKategorien.atws` | réglage de production | `false → true → false` | **`false`**, revérifié après rechargement |

**Aucun objet `P-*` créé ce tick, donc aucun à nettoyer.** Les deux lignes de
journal (`00:01`, `00:02`) restent — c'est la trace, elle ne s'efface pas.

## TEST 62 — REFUS DU MATÉRIEL · corrélation `P-K62-20260821-001` · 21.08.2026

| objet | nature | rôle dans la chaîne | état à la fin |
|---|---|---|---|
| remise `depot` du **20.08 12:44** · `P-TEST40-Kegel` · **2** · T12-C · dest. **Alex Nguefack** | mouvement **préexistant**, réellement ouvert (jambe du différentiel `n°290`, jamais répondue) | **l'objet refusé** | `annahme: "abgelehnt"`, `empfangBestaetigt: false`, chip rouge au Journal, `⚠ Nicht angekommen` retiré — **état métier définitif, non réversible par l'application** |
| remise `depot` du **20.08 12:26** · `P-TEST40-Kegel` · **2** · T12-B · dest. **Alex Nguefack** | mouvement **préexistant** | **TÉMOIN — délibérément non touché** | **inchangée** : `UNTERWEGS`, chip `⇄ Transfer` seul, `⚠ Nicht angekommen` toujours offert. **Terrain déjà prêt pour le TEST 63** (réception partielle) |
| mouvement `rueckgabe` **2** · T12-C · `quelle: annahme_abgelehnt` | **créé par le refus lui-même**, pas par un montage | le retour au stock | présent au Journal (l. 1), `notiz` = « Annahme abgelehnt — P-K62-20260821-001 Falsche Ware — Kegel nicht bestellt » |
| `P-TEST40-Kegel` | article `P-*` préexistant | support de la mesure | **6 im Lager · 4 draußen** (était 4 / 6), gesamt **10** inchangé |
| `Alex Nguefack` | compte réel de production | auteur du refus | **aucun compte activé, désactivé ni déconnecté** — joué par la vue `Mitarbeiter-Ansicht ›` de l'Administrator |

**AUCUN OBJET `P-*` CRÉÉ CE TICK, DONC AUCUN À NETTOYER.** Et rien à rendre :
un refus **est** un acte métier abouti. Les 2 pièces restent au Lager, la
remise reste marquée — inventer un chemin pour « dé-refuser » serait fabriquer
une règle.


### Corrélation `P-N304-20260821-001` — Storno par la Geschäftsführung (21.08)

| objet | nature | état final |
|---|---|---|
| Ausgabe `P-TEST40-Kegel · 1 · P-TEST17-STORNO · T4-MA-STORNO` | mouvement créé pour prouver le Storno | **SUPPRIMÉ** par `🗑` (le geste même que le Wortlaut demandait de prouver) |
| `STORNO-RÜCKBUCHUNG` engendrée par le Storno | mouvement compensatoire | **SUPPRIMÉ** par `🗑` |
| réglage Einzel-QR `absperrung`… `signalmittel` | paramètre | **RESTAURÉ** : `🚩 Signalmittel` remis à `OFF`, étiquettes revenues à **17** |
| 6 lignes d'`audit` (`qr_einzel_kategorie` ×2, `ausgabe_gebucht`, `ausgabe_storniert`, `bewegung_geloescht` ×2) | trace | **CONSERVÉES À DESSEIN** — un audit qui s'efface n'est pas un audit ; la boîte `Administrator-Werkzeuge` le promet en toutes lettres |

**RIEN À NETTOYER** : le stock (`6 im Lager · 4 draußen`), le Journal (**86**) et
le compteur d'étiquettes (**17**) sont revenus à leurs valeurs d'avant, relues à
l'écran. Les objets réels employés (`P-TEST40-Kegel`, `P-TEST17-STORNO`,
`T4-MA-STORNO`) sont des objets de campagne déjà en place, non créés ici.
| `P-N305-20260821-001` | 1 × `P-TEST40-Kegel` transféré `T12-C → T6-BAU-AUSFALL` (**semis**, pas un objet neuf) | mouvement de matériel (1 `ausgabe` + 1 `rueckgabe`) | article `8437e1c3-…-2f37c4dafd86` (`M-DAFD86`) · Baustelle réelle `T6-BAU-AUSFALL` (dernier jour au plan : **10.08.26**) · Empfänger `Alex Nguefack` | `T12-C` **4 draußen** · `T6-BAU-AUSFALL` **0** · Journal **86** · radar **(0)** | RETEST `P2` l.11 — défaut `n°305` (rendre la clause ② observable pour le différentiel avant/après déploiement) | **FAIT — dans le même tick** : les 2 mouvements supprimés un par un au `🕓 Journal` avec motif ; Journal **86**, **0** ligne `P-N305`, `T12-C` **4 draußen**, radar **(0)**, stock `10 Stück · 4 draußen · 6 verfügbar`, `LAGERWERT 600,00 €` — sol identique au boot | **RENDU** |
⚠ **Aucun objet `P-*` neuf n'a été créé ce tick** : ni article, ni Baustelle, ni Mitarbeiter. Le semis n'a fait que **déplacer** une pièce déjà en campagne entre deux objets déjà en place, puis l'a remise. Les 3 lignes d'Audit (`104 → 107`) restent, comme le veut la règle : un audit ne se supprime pas.
⚠ **`n°306` (21.08) — AUCUN objet de test, AUCUN semis, AUCUNE corrélation.** Ce tick n'a créé, déplacé ni supprimé quoi que ce soit en production : **779** appels réseau, **tous `GET`**, **zéro écriture**. Le défaut était un mensonge d'affichage sur des données déjà en place (les mouvements du 20.08 de `P-TEST40-Kegel × T12-C`), et il se prouve en **lisant** — d'où l'absence de ligne de corrélation ici. **Rien à rendre, et donc rien à surveiller.**
| `P-N307-PLANRADAR` | ligne de **plan** (aucun article, aucun mouvement, aucun objet réel) : `KW 33 · 10.08-16.08.26` → Baustelle `T8-BAU-KASKADE` → `Mo 10.08.26` · Menge `2` · STATUS `auf Baustelle` | **semis** de mesure — RETEST `P2` l.165, prouver que la tuile GF et l'écran Material comptent deux populations différentes | Baustelle réelle `T8-BAU-KASKADE` (déjà au plan) · **aucun** article d'inventaire (le nom est neuf, et c'est la condition du semis) | ✅ **SUPPRIMÉ DANS LE MÊME TICK** par le `×` de sa ligne — `KW 33` revenue à `📦 0 Positionen`, `T8-BAU-KASKADE` de nouveau « Kein Material erfasst. », plus aucun `input` portant ce nom. **RIEN À NETTOYER.** |

⚠ **`l.165` (21.08) — un seul objet de test, et il est rendu.** Aucun article, aucune Baustelle,
aucun Mitarbeiter n'a été créé ; aucun mouvement de matériel n'a été bouké : **zéro** écriture sur
`state:material`. Les 7 `PATCH` du tick portent toutes `app_state / plan:week:*` — 5 pour le semis et
sa suppression, **2 pour une erreur de cible avouée et réparée à l'identique** (le sélecteur de
**jour** de la ligne `P-TEST17-MATERIAL` pris pour celui de la semaine : `Mi → Di → Mi`). Aucune
corrélation à surveiller.


## `P-RETEST-L7-20260821-001` / `-002` — RETEST `P2` l.7 (Q8 / Wortlaut 163), 21.08.2026

**Corrélation `P-RETEST-L7-20260821-001` — semis JOUÉ ET DÉFAIT dans le tick.**
Objets : 3 mouvements de `P-TEST40-Kegel` (Ausgabe `T6-BAU-AUSFALL` 1 par
transfert · Ausgabe `T8-BAU-KASKADE` 1 par transfert · Rückgabe
`T8-BAU-KASKADE → Lager` 1). **Rien ne reste dehors de ce semis.** Les
mouvements demeurent au Journal : c'est de l'**historique**, et
l'historique ne se supprime pas.

**Corrélation `P-RETEST-L7-20260821-002` — ⛔ PÉRIMÉE LE 22.08 : CE SEMIS A ÉTÉ
DÉTRUIT PAR LE STORNO DU TEST 64, PUIS RE-SEMÉ SOUS `P-RETEST-L7-20260822-001`.
LA DATE DE SORTIE EST LE 29.08.2026, PLUS LE 28.08. Tout ce qui suit décrit le
semis d'origine et n'est gardé que comme historique — l'entrée qui fait foi est
en FIN DE FICHIER (« ⚠ `P-RETEST-L7-20260821-002` — DÉTRUIT LE 22.08 »).**

*(historique, état du 21.08)* **⚠ SEMIS VIVANT, À NE PAS RENDRE
AVANT LE 28.08.2026.**
Objet : Ausgabe `P-TEST40-Kegel · 1 · T12-A · empfänger T4-MA-STORNO ·
einsatzbereit`, Notiz `P-RETEST-L7-20260821-002 Saat fuer Zweig alter -
NICHT zurueckgeben vor 28.08.2026`, posée le **21.08.2026 ~05:23**.
`T12-A` a son Einsatz **OUVERT jusqu'au 15.02.2027**, donc
`einsatzVorbei = false` en permanence.

- **RAISON D'ÊTRE** : c'est la seule façon d'atteindre la branche `alter`
  du `n°308`. `bewegungBuchen` écrit `ts: new Date().toISOString()` **sans
  champ date** — l'app ne sait pas antidater, et rien en production n'était
  dehors depuis avant le 14.08.
- **CE QU'ELLE PROUVE DÉJÀ** : `ÜBERFÄLLIG 0`, `VORSCHLÄGE (0)`, cloche
  **84 inchangée** — du matériel dehors sur un Einsatz qui tourne ne
  réveille **personne**.
- **SOLL LE 28.08.2026 APRÈS 05:23** : `⏰ ÜBERFÄLLIG`, `VORSCHLÄGE DES
  RADARS (1)`, `detail` = « `1 noch draußen — seit über 7 Tagen draußen
  (Einsatz läuft noch).` », **et AUCUNE notification au salarié**.
- **NETTOYAGE, APRÈS LA MESURE DU 28.08** : Rückgabe par
  `↩ Zurücknehmen / Details` **de la position `T12-A`** — **JAMAIS** par le
  bouton `✓ Rückgabe-Prozess öffnen` de la carte du Vorschlag, qui
  consommerait la clé `rueckgabe_faellig|<Kegel>|t12-a` **définitivement**
  (voir `Q11`).

**CIBLES BRÛLÉES — clé `rueckgabe_faellig` déjà consommée, un Vorschlag n'y
reparaîtra plus** : `P-TEST40-Kegel × T6-BAU-AUSFALL` (accepté le 20.08
22:10 par le tick `l148`). **CIBLE RESTÉE VIERGE** :
`P-TEST40-Kegel × T8-BAU-KASKADE` — nettoyée par la position, vérifié après
coup (aucun « Vorschlag übernommen » à la cloche). Réutilisable.

## `P-N309-PLANRADAR` — semis de PLAN, posé et retiré le 21.08 (n°309)

- **Objet** : une ligne de matériel de la mosaïque — **pas** un article d'inventaire, **pas**
  un mouvement QR. `KW 33 · 10.08-16.08.26` · `T8-BAU-KASKADE` · TAG `Mo` (10.08.26) ·
  MENGE `2` · STATUS `auf Baustelle` · STANDORT vide.
- **Pourquoi ce montage** : lundi de plan antérieur à la limite des `RADAR_TAGE` jours ;
  statut ∈ `DRAUSSEN_STATUS` ; **nom NEUF** (`materialBestand` ne garde qu'une ligne par NOM,
  un nom déjà employé aurait été écrasé) ; **absent des 25 articles du Lager**, donc
  structurellement invisible de `offeneRueckgaben`.
- **ÉTAT : RETIRÉ.** Supprimé par le `×` de la position (`button.edp-del`), re-mesuré :
  `📦 0 Positionen · KW 33`, `T8-BAU-KASKADE` = « Kein Material erfasst. ». **Rien à nettoyer.**
- ⚠ **NE PAS CONFONDRE avec `P-TEST40-Kegel · 1 · T12-A`**, qui reste **volontairement dehors**
  jusqu'à la mesure du ~~28.08.2026~~ **29.08.2026** (RETEST l.7, branche `alter`). Intact et re-vérifié ce
  tick : `RÜCKGABEN OFFEN (2)`, `T12-A · 1 draußen · seit 21.08.2026 · T4-MA-STORNO`.
  ⛔ **22.08 : cette sortie-là a été détruite par le Storno du TEST 64 et RE-SEMÉE le
  22.08 sous `P-RETEST-L7-20260822-001` — `seit 22.08.2026`, sortie au 29.08.**
- **Trace de l'écriture** : `plan:week:10.08-16.08.26` v`246 → 251` (5 `PATCH`), contenu final
  identique au contenu initial.


## 21.08.2026 — TEST 63 · corrélation LUE, aucun objet créé

- **`P-TEST45-partiell`** — corrélation **préexistante**, née le 14.08.2026.
  `P-TEST40-Kegel`, `10` pièces, `T12-B → T12-C`, destinataire
  **Alex Nguefack**. Réponse à 10:14 : `teilweise`, `mengeErhalten = 6`,
  motif « 4 Kegel beschädigt ». **Non créée par ce tick, non modifiée,
  non supprimée** — lue.
- **`P-K62-20260821-001`** — le refus total du 21.08 (borne « zéro »), lu de
  la même façon.
- **OBJETS `P-*` CRÉÉS PAR CE TICK : AUCUN.** Preuve : **399 appels
  `/rest/v1/`, 399 `GET`, zéro `POST`/`PATCH`/`DELETE`**.
- **OBJETS `P-*` PRÉSERVÉS, À NE PAS NETTOYER** :
  `P-RETEST-L7-20260821-002` (`P-TEST40-Kegel · 1 · T12-A`) — **l'arme du
  28.08**, ne pas rendre avant ; et la remise témoin **`T12-B`** (2 pièces
  chez Alex Nguefack) — **l'arme de la `RESERVE ③` du TEST 63 et de la
  `RETEST-QUEUE` l.11**, à ne consommer que le jour où un compte
  `mitarbeiter` existe.



---

## `n°311` — OBJETS `P-*` DE CE TICK

**Corrélation `P-N311-20260821-001`** — créée ET défaite dans le même tick, sol rendu.

| # | objet réel | geste | état final |
|---|---|---|---|
| 1 | `SH2 Scheibe` · Ausgabe **direkt** 1 → `T10-BAU-CONFIRM` · `T4-MA-STORNO` · 21.08 ~07:02 · notiz `P-N311-20260821-001 Zeuge fuer n311 - wird im selben Tick zurueckgegeben` | fabrication du témoin | **déchargé** par le transfert (2) |
| 2 | `SH2 Scheibe` · ⇄ Transfert `T10-BAU-CONFIRM → T11-BAU-NACHTRAG` 1 · `T4-MA-STORNO` · 21.08 07:03 · grund `P-N311-20260821-001 Zeuge unterwegs fuer n311` — **paire** `rueckgabe(T10)` + `ausgabe(T11, depot)` | **le témoin EN ROUTE** (moitié positive) | **muet, marchandise rentrée** — donc invisible, ce qui EST le verdict du `n°311` |
| 3 | `SH2 Scheibe` · ↩ Rückgabe 1 `T11-BAU-NACHTRAG → Lager` · 21.08 ~07:04 · notiz `P-N311-20260821-001 Zeuge zurueck ins Lager - Sol wiederhergestellt` | dénouement | **stock rendu : `37 im Lager · 0 draußen`** |

**À NETTOYER : rien.** Le stock est revenu à l'identique (`37`), aucun article n'a été
créé, aucun `P-*` ne subsiste comme objet. **Quatre lignes de journal demeurent**
(92 → 96 après le tick) : elles sont la **trace** du différentiel et portent toutes le
préfixe `P-N311-20260821-001`. La remise (2) reste un **témoin de non-régression
permanent** : muette, marchandise rentrée, elle doit rester **invisible** à
l'Echtzeit-Übersicht et **sans** bouton `⚠ Nicht angekommen`.

⚠ **NE PAS TOUCHER, RAPPEL** : `P-TEST40-Kegel · 1 · T12-A` (semis du 28.08, file l.7)
et `P-TEST40-Kegel · 3 · T12-C` (le `seit 20.08` dont dépend la sortie de RESERVE du
**27.08 ~12:44**, file l.166 — **toute Ausgabe neuve sur `T12-C` recouvrirait ce `seit`
et repousserait la date**). Le témoin `T12-B`, lui, **n'en est plus un** : voir la ligne
`P1` neuve de la file.

---

## Corrélation `P-N312-20260821-001` — décor du différentiel `n°312` (21.08.2026) — **ENTIÈREMENT DÉFAIT, RIEN À NETTOYER**

| objet créé | identité réelle dans l'application | sort |
|---|---|---|
| Ausgabe `direkt` | `SH2 Scheibe · 4 · T10-BAU-CONFIRM · Chris Tekoh` · 21.08 07:48 · notiz `P-N312-20260821-001` | **soldée** par le transfert (Rückgabe automatique de 4 vers le Lager, marquée `⇄ TRANSFER`) |
| Remise `depot` (issue du ⇄ Transfert) | `SH2 Scheibe · 4 · P-TEST13-BAU · Chris Tekoh` · 21.08 07:50 · `UNTERWEGS` | **soldée** par le Fehlschlag — reste debout, marquée `FEHLGESCHLAGEN` |
| Rückgabe partielle au comptoir | `SH2 Scheibe · 2 · P-TEST13-BAU → Lager` · 07:50 · notiz `… Teil-Rueckgabe am Tresen (2 von 4)` | ligne de journal (preuve) |
| Rückgabe du Fehlschlag | `SH2 Scheibe · 2 · P-TEST13-BAU → Lager` · 07:55 · `FEHLSCHLAG-RÜCKBUCHUNG` · « nur 2 von 4 noch draußen » | **LA PREUVE** |

**AUCUN OBJET `P-*` À SUPPRIMER** : le décor se défait par sa dernière écriture
(`SH2 Scheibe` **37 → 33 → 35 → 37`). Seules les **quatre lignes de journal** restent,
et elles sont la preuve — les effacer effacerait le verdict.

⚠ **BAUSTELLES UTILISÉES, ET POURQUOI CELLES-LÀ** : `T10-BAU-CONFIRM` puis
`P-TEST13-BAU` — jamais `T12-A`, `T12-B`, `T12-C` (semis protégés, files l.7 / l.11 /
l.166), jamais `T11-BAU-NACHTRAG` sur cet article (**témoin permanent du `n°311`**).

## `n°314` · OBJETS `P-*` — 21.08.2026

| corrélation | objets créés en production | état final |
|---|---|---|
| `P-N314-20260821-001` | `Ausgabe` 4 `T10-BAU-CONFIRM` (Dorian Hellmann) · `Transfer` → `P-TEST13-BAU` (P-TEST13-ABR, crée la remise `depot`) · `Rückgabe` 2 comptoir · `Rückgabe` 2 **Fehlschlag** | **soldé** — 0 dehors |
| `P-N314-20260821-002` | `Ausgabe` 3 `P-TEST13-BAU` (P-TEST13-ABR) · `Rückgabe` 1 comptoir · `Rückgabe` 2 **Storno** | **soldé** |
| `P-N314-20260821-003` | idem `-002`, **re-mesure sur le chunk final** | **soldé** |
| `P-N314-20260821-004` | idem `-001`, **re-mesure sur le chunk final** | **soldé** |

**Aucun objet à nettoyer** : le stock de `SH2 Scheibe` est revenu à **37** après chaque
cycle. Les lignes de journal restent comme **historique documenté** — convention de la
campagne ; leur suppression appartient à `werksreset`, pas au worker.
**Aucune Baustelle, aucun Mitarbeiter, aucun compte n'a été créé, modifié ou désactivé.**

---

---

## Objets `P-*` — RETEST `P3` l.176 / `n°315` · 21.08.2026

| objet | nature | créé par | état final |
|---|---|---|---|
| `P-L176-20260821-001` | Unterkunft, **1 puis 2 Plätze**, **0 €/Monat**, aucun contrat, aucune Belegung | `Unterkünfte ▸ Anlegen` | **SUPPRIMÉE** par `🗑 Löschen` (`Grund` renseigné + mot `LÖSCHEN`) — `UNTERKÜNFTE (5) → (4)` |
| `P-L176-BAU` | Zuordnung, `von 2026-08-21`, `offen`, **3 geplant / 0 untergebracht** | `Baustellen ▸ Neue Zuordnung` | **CLOSE** puis **emportée** par la cascade de suppression |
| `P-L176-BAU-2` | Zuordnung, **3 geplant** | idem | **CLOSE** puis **emportée** par la cascade |
| `P-L176-BAU-3` | Zuordnung, **5 geplant** | idem | **emportée vivante** par la cascade (c'est ce qui prouve le chemin `loeschen`) |

**AUCUNE Baustelle réelle, aucun Mitarbeiter, aucun compte, aucun contrat, aucun loyer
n'a été créé, modifié ou désactivé.** La maison a été créée sans loyer **exprès**, pour
que l'invariant `MONEY` reste hors du champ — vérifié : `MIETE GESAMT / MONAT` et
`LEERSTAND` immobiles à `2300,00 €` du début à la fin.

**CE QUI RESTE EN PRODUCTION, ET QUI EST REGISTRÉ POUR LE NETTOYAGE**

**6** notifications `Unterkunft zugeordnet: P-L176-BAU` / `-BAU-2` / `-BAU-3`
(3 Zuordnungen × 2 destinataires `dispo:unterkunft` et `dispo:einsatzleiter`), non lues —
**badge de la cloche `84 → 90`**. Elles n'ont **pas** d'id déterministe (le site d'écriture
n'en pose pas) et ne sont donc pas atteignables par le retrait du `n°315` ; ce ne sont pas
des cloches de **problème** mais des annonces d'**actes réellement survenus**, gardées comme
historique au même titre qu'une ligne de journal — convention de la campagne, `werksreset`
en est propriétaire.

Les lignes du `Verlauf` (`angelegt`, `zuordnung_angelegt` ×3, `zuordnung_beendet` ×2,
`geaendert` ×2, `geloescht`) restent également : ce qui a eu lieu ne cesse pas d'avoir eu
lieu.

---

### 21.08 · `n°316` — CORRÉLATION `P-L180` (RETEST `P2` l.180)

L'application n'expose **aucun champ de corrélation** sur ces objets : le rapprochement se
fait par les **vrais ids**, relevés à l'écran et au réseau. Aucun objet « au nom
ressemblant » n'a été présumé identique.

| objet | id / clé réelle | valeurs | état final | supprimable ? |
|---|---|---|---|---|
| Vertrag `P-L180-VERMIETER` | `9abb3f27-891a-4f0c-bb9d-78ab11a9f932` (`state:unterkunft_vertraege`) | `unterkunftId 916216b3-…` (`P-TEST49-Unterkunft`) · **1,00 €/Monat** · `von 2026-08-01` · `bis 2026-10-10` puis **`2026-08-21`** · `kuendigungsfristTage 30` | **BEENDET**, motif « *P-L180 n316 — Kontrolle Ruecknahme, Dekor wird abgebaut* » | **NON** — « *Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar* ». Même convention que `P-N253-VERMIETER`, `P-N254-VERMIETER`, `P-N254-RETEST-VERMIETER` |
| Zahlung du mois | `uz:9abb3f27-891a-4f0c-bb9d-78ab11a9f932:2026-08` (id **déterministe**, `state:unterkunft_zahlungen`) | `monat 2026-08` · `faelligAm 2026-08-01` · `betragSoll 1,00 €` · `betragIst 1,00 €` · `bezahltAm 2026-08-21` | **BEZAHLT**, `Differenz —` | **NON** — aucune porte de suppression dans l'écran. **Aucun euro ouvert** : Soll = Ist |
| avis `uk-vertrag:unterkunft\|verwaltung:ablauf\|kuendigung:9abb3f27-…` | 4 ids déterministes | « Vertrag endet in 50 Tagen » · « Kündigungsfrist: 20 Tage (2026-09-10) » | **RETIRÉS** par le balayage du `n°316` au palier H | — |
| avis `uk-zahlung:unterkunft\|verwaltung:uz:9abb3f27-…:2026-08` | 2 ids déterministes | « Miete Überfällig: P-TEST49-Unterkunft · 2026-08 · 1,00 € offen » | **RETIRÉS** au palier F | — |
| avis `Unterkunft-Vertrag beendet` ×2 | **id non déterministe** (`nx-…`) | « P-L180-VERMIETER: beendet zum 2026-08-21. » | **RESTENT** | non retirables par ce mécanisme : c'est l'annonce d'un **ACTE**, et un acte ne se « résout » pas. Convention de la campagne, `werksreset` en est propriétaire |

**OBJETS DE PRODUCTION TOUCHÉS PAR LE BALAYAGE, QUI N'APPARTIENNENT PAS À CE TICK** — ils
sont nommés pour que personne ne les cherche plus tard :
· 2 × `uk-vertrag:*:ablauf:*` de `P-TEST51-TEILBELEGT · P-N254-VERMIETER` (contrat BEENDET
  le 18.08) — **retirés**
· 2 × `uk-vertrag:*:ablauf:*` de `P-TEST49-Unterkunft · P-N253-VERMIETER` (contrat BEENDET
  le 18.08) — **retirés**
· 2 × `uk-vertrag:*:ablauf:*` + 2 × `uk-vertrag:*:kuendigung:*` de
  `FINALTEST-VERMIETER-02`, maison `60bc9282-fd65-4d02-826e-5fe5b098e2a4` **supprimée le
  13.08** — **retirés** (ils étaient **lus**, donc invisibles au badge)

**NON TOUCHÉS, ET RE-MESURÉS PRÉSENTS** : les 2 `uk-kap:*:FINALTEST-UK-02`
(« Kapazität überschritten »), hors d'atteinte de ce balayage comme de celui du `n°315` —
file `P3` l.184.

Les lignes du `Verlauf` (`vertrag_angelegt`, `zahlung_erfasst`, `vertrag_beendet`) restent :
ce qui a eu lieu ne cesse pas d'avoir eu lieu.


## `P-N318-20260821-001` — semis du `n°318` (RETEST `P3` l.184) · 21.08.2026

**OBJET CRÉÉ PAR LA VRAIE PORTE, PUIS CLOS PAR LA VRAIE PORTE** :
· `Zuordnung` id `3dcd8b95-a990-403c-b52c-f72ecc08fbe0` — Baustelle `P-N318-BAU`, Unterkunft
  `P-TEST51-FRIST-NAH` (id `ad10c484-fb14-4983-9276-b07420bedf2d`, **2 places**),
  `2026-08-21 → 2026-12-31`, 5 geplant / 0 untergebracht.
  **ÉTAT FINAL : `beendet`** (`⏹ beenden`, Grund « Semis de verification n318 - nettoyage »).
  La Zuordnung **reste, bornée** — l'application ne les supprime pas (« *l'histoire des coûts en
  a besoin* »), exactement comme les Verträge du `n°316`. `ZUORDNUNGEN (0)` à l'écran.

**AVIS ENGENDRÉS, ET LEUR SORT** :
· 2 × `uk-kap:{unterkunft,einsatzleiter}:ad10c484-…` — **retirés par le geste** (`n°315`),
  badge 92 → 90 ;
· 2 × « **Unterkunft zugeordnet: P-N318-BAU** · 5 Mitarbeiter geplant, 2026-08-21 →
  2026-12-31. » — **RESTENT EN PRODUCTION**, et ce n'est **pas** un défaut : id **non
  déterministe** (`repository.js` l.489 n'en pose aucun → `nx-…`), et surtout **annonce d'un
  ACTE**, pas d'un fait ouvert. Le §11.1 fait disparaître une notification quand le **problème**
  est résolu ; un acte n'a pas de problème à résoudre. Même statut que les
  « Unterkunft-Vertrag beendet » laissés par le `n°316`.

**MISE À JOUR DE LA LIGNE DU `n°316`** — les 2 `uk-kap:*:FINALTEST-UK-02`, qui y étaient notés
« **NON TOUCHÉS, ET RE-MESURÉS PRÉSENTS** … file `P3` l.184 », sont **RETIRÉS** depuis le
21.08 par le balayage du `n°318`. `FINALTEST-UK-02` a **0 occurrence** dans le panneau.

**INVENTAIRE `P-*` DE CE TICK** : 1 Zuordnung close (non supprimable par l'application) + 2
avis d'acte. **Aucun autre objet, aucune maison créée ou détruite, aucun compte touché.**

---

## RETEST `P3` l.186 — defaut `n°319` (21.08.2026)

**Correlation** : `P-N319-*` n'a pas ete employe comme prefixe : le geste sous test EXIGE
le nom d'un Mitarbeiter reellement connu. Les objets sont donc reperes par maison + dates.

| objet | ou | etat laisse | pourquoi il reste |
|---|---|---|---|
| Belegung `T14-MA-B` (bras de controle A, nom saisi EXACTEMENT) | `P-TEST49-Unterkunft` | ramenee a **`2027-02-01` -> `2027-02-01`**, verifiee apres rechargement | l'application ne sait pas supprimer une Belegung (4e colonne vide, `freigeben` ne pose qu'un `bis`). Le seul repli est de la sortir du present. **2027-02-01 est le debut du contrat de la maison** : la periode y est coherente, et surtout `aktivAb` n'est plus tire dans le mois courant. |
| Belegung `T14-MA-B` (bras B, nom saisi `" T14-MA-B"` avec espace de tete) | `P-TEST51-LEER-OHNE-BAUSTELLE` | **ETAT NON VERIFIE** — ramenee a `2026-08-19 -> 2026-08-19` par de vrais gestes, mais le navigateur MCP s'est bloque avant la relecture | meme raison. ⚠ **A VERIFIER AU PROCHAIN TICK** (RETEST-QUEUE l.186 ⑨). Si elle couvre encore le 2026-08-21, `KAPAZITÄT` lira `2/14` et une puce `DOPPELT` restera affichee. **AUCUN euro en jeu** : `MIETE GESAMT` et `LEERSTAND` ont ete mesures a **2300,00 €** occupation PRESENTE — cette maison etait deja vivante en aout. |

**AUCUNE cloche `uk-belegt-namenlos` deposee** — c'est tout l'objet du tick : le correctif
part AVANT le geste, donc la cloche que rien ne sait retirer n'a jamais eu lieu de naitre.
Les avis `uk-belegt:<maId>` emis vont a `ma:3r9br6e`, boite de l'homme, invisibles au profil
Administrator (`passtZuWho` : un profil `dispo` ne recoit pas les cibles `ma:`).

**LECON DE MANIPULATION, valable pour toute la campagne** : les champs `VON`/`BIS` d'une
periode d'occupation ecrivent sur **`onBlur`**, jamais sur `onChange` (`UnterkunftHaeuser.jsx`
l.289 et l.292). Un `fill()` seul ne change RIEN dans le magasin, meme si l'input affiche la
nouvelle valeur — et l'input est **non controle** (`defaultValue`), donc il garde ce qu'on y
a tape meme apres un refetch qui l'a ignore. Trois ecritures ont ete perdues avant que le
reseau ne le dise (`PATCH app_state?key=eq.state%3Aunterkunft` absent). **Geste sur : cliquer
dans le champ, `pressSequentially`, puis cliquer le champ voisin, puis RECHARGER et relire.**

**LECON MONETAIRE, mesuree et reversee** : creer une occupation dans une maison AVANT le
debut de son contrat tire son `aktivAb` (`logic.js` l.368 : le plus petit de vertragsBeginn,
premiere occupation, premier paiement) dans le mois courant — et `monatsKostenAm` cesse alors
de rendre 0. Mesure : `MIETE GESAMT` et `LEERSTAND` **2300,00 € -> 3200,00 €** (+900,00 €,
exactement le loyer de `P-TEST49-Unterkunft`), **puis 3200,00 € -> 2300,00 €** des que la
periode est repoussee au 2027-02-01. Ce n'est **pas un defaut** — c'est la regle du `n°150`
(« hors de sa vie, une maison ne coute rien ») qui fonctionne. Mais tout semis d'occupation
doit desormais choisir une maison **deja vivante dans le mois**, sous peine de deplacer un
chiffre d'argent chez le propriétaire.

## `n°319` — RETEST `P3` l.186 · OBJETS DE SEMIS, ET CE QU'IL EN RESTE · 21.08.2026

**Corrélation : aucune.** Le `n°319` n'a **créé aucun objet `P-*`** : il a **déplacé** des
Belegungen dans des maisons `P-*` qui existaient déjà, puis les a rendues. Rien n'a été
supprimé, l'application ne le permettant pas sans geste dédié.

État **relu à `input.value`** le 21.08 (worker 28), **après** remise en état :

| maison | occupant | VON | BIS | statut | couvre aujourd'hui ? |
|---|---|---|---|---|---|
| `P-TEST49-Unterkunft` | `T4-MA-STORNO` | `2027-02-01` | `2027-03-31` | décor **antérieur** au `n°319` (recensé à la l.182) | non |
| `P-TEST49-Unterkunft` | `T14-MA-B` | `2027-02-01` | `2027-02-01` | **résidu assumé du bras A** — repoussé hors du mois courant pour rendre `MIETE`/`LEERSTAND` au centime | non |
| `P-TEST51-LEER-OHNE-BAUSTELLE` | `T14-MA-B` | `2026-08-19` | `2026-08-19` | **résidu du bras B** — ramené à sa journée d'origine par de vrais gestes | non |
| `P-TEST51-TEILBELEGT` | `T14-MA-B` | `2026-08-01` | `2026-12-31` | décor **antérieur**, l'unique occupation vivante du jour | **oui** |

⚠ **DEUX RÉSIDUS `P-*` LAISSÉS, ET C'EST DIT** : les deux lignes `T14-MA-B` marquées
« résidu ». Elles ne coûtent **aucun euro** (hors du mois courant pour l'une, journée unique
passée pour l'autre) et ne faussent **aucun KPI** — le sol des onze grandeurs est retrouvé.
Elles restent listées ici pour le nettoyage final.

⚠ **PIÈGE DE RELECTURE À NE PAS REFAIRE.** Les colonnes `VON`/`BIS` sont des
`input[type=date]` **non contrôlés** (`defaultValue`) : dans l'`innerText` de la page elles
apparaissent **VIDES** (`T14-MA-B | | |`). Un worker qui compterait sur le texte conclurait
« pas de dates » et poserait un semis par-dessus. **Lire `input.value`.** Et pour *écrire* :
ces champs n'écrivent que sur **`onBlur`** (`UnterkunftHaeuser.jsx` l.289/292) — un `fill()`
seul **n'écrit RIEN** tout en **affichant** la valeur. Geste sûr : clic dans le champ,
`pressSequentially`, **clic sur le champ voisin**, rechargement, relecture. Le seul juge est
le `PATCH app_state?key=eq.state%3Aunterkunft`.

## 21.08 · `n°320` — AUCUN OBJET CRÉÉ, UN CHAMP MODIFIÉ ET RESTAURÉ

* **`T14-MA-B`** (Mitarbeiter, id `3r9br6e`) — champ `name` porté à
  `"T14-MA-B "` (espace finale) pour établir l'état B du différentiel, puis
  **RESTAURÉ à `"T14-MA-B"` dans le même tick**, relu à `input.value`
  (8 caractères) et confirmé par `PATCH …app%3Astammdaten&version=eq.268
  → [200]`. **Aucun euro, aucun KPI, aucune heure touchés.**
* **Aucun objet `P-*` créé par ce tick, aucun résidu laissé.**
* ⚠ **RÈGLE DE SEMIS UTILISABLE PAR LA LIGNE `P1` DE LA FILE** : pour
  rejouer les 8 surfaces non mesurées, reposer l'espace finale sur ce même
  champ. C'est **le seul levier** qui produit la divergence sans toucher au
  plan ni aux Anträge, et il est réversible d'une saisie. Le remettre
  **impérativement** dans le même tick — un nom divergent laissé en
  production prive un vrai salarié de son écran.

---

## RETEST `P1` l.195 — objets et semis (21.08.2026)

### `P-RETEST192-SAKRA` — OBJET `P-*` **ADOPTÉ**, NON CRÉÉ PAR CE TICK

| champ | valeur |
| --- | --- |
| type | Baustelle du plan, semaine `KW 34` `17.08-23.08.26` |
| jour | **vendredi 21.08.2026** — « HEUTE » au moment de la mesure |
| horaire | `07:00-15:00` (net 7:30) |
| équipe | `T14-MA-B` en **`150 SA`** (Sakra) · `Danel` en `200 ARB` |
| statut | `NICHT BESTÄTIGT` (`offen`) |
| origine | **worker tué par le superviseur** avant toute consignation. Nom formé sur le curseur du tick (`RETEST192`). Aucun registre ne le connaissait — trouvé au premier balayage du `Wochenplan`, **adopté** au sens de la règle d'adoption du contrat. |
| pourquoi il est nécessaire | les deux `P1` de DROIT de la ligne (`darfLn` l.9240 et le panneau « Team melden (Sakra) » l.9223) exigent un **Sakra** ET une Schicht **du jour**. Aucun autre objet de production ne réunit les deux. |
| ménage | **CONSERVÉ VOLONTAIREMENT** — la ligne `P1` l.195 reste `OPEN` et le prochain tick en a besoin pour l'état B′ du `n°323`. À retirer quand la ligne se ferme. |

### SEMIS DU TICK — LE FLIP D'IDENTITÉ

| champ | valeur |
| --- | --- |
| levier | champ `NAME` de `T14-MA-B` (id `3r9br6e`), écran `Stammdaten` |
| état d'origine | **8** caractères · `sprache = de` · `tel = null` |
| état de mesure | **9** caractères (une espace finale) |
| restauré | **OUI, dans le même tick**, AVANT que le navigateur ne tombe. Vérifié **au serveur après rechargement complet** : `app:stammdaten` **version 283**, **8** caractères. |
| écritures | `app:stammdaten` v279 → v283 : une par frappe (`upd` appelle `setStammdaten` à chaque `onChange`), plus le bouton `Speichern`. **Aucun `PATCH` visible au panneau réseau** — voir le piège ci-dessous. |

⚠ **PIÈGE DE MESURE, NEUF ET DURABLE — LE PANNEAU RÉSEAU NE VOIT PAS LES
ÉCRITURES DU STORE.** Après la frappe, après le `blur` et après `Speichern`,
`browser_network_requests` ne montrait **que des `GET`** sur `app_state`. Ne
jamais en conclure que l'écriture a échoué : `sSet` passe par
`window.storage.set`, dont la requête n'apparaît pas dans ce panneau. La
preuve se prend en deux temps — **①** `localStorage['spiegel:app:<clé>']`,
qui n'est écrit qu'**après** un `set` réussi (`lib/storage.js` l.170-176) ;
**②** **rechargement complet**, puis relecture. Le corollaire compte autant :
la phrase « ZÉRO écriture ce tick », qui revient dans plusieurs registres de
la campagne appuyée sur le seul panneau réseau, **ne prouve rien** ; seule une
relecture de version le prouve.

⚠ **DEUXIÈME PIÈGE, D'ÉCRAN CETTE FOIS** : les blocs du `Wochenplan` sont
**repliés** par défaut (vue `wm-card`). Tant qu'on n'a pas cliqué la carte du
jour, `input.k2-in.cell` **n'existe pas dans le DOM** et les pastilles
`Σ h/W` / ArbZG / note sont introuvables. Déplier avant de compter.

### CE QUE LE FLIP NE PEUT PAS ATTEINDRE — À SAVOIR AVANT DE LE REJOUER

Le flip pose la divergence **du côté des Stammdaten**. Il ne prouve donc que
les surfaces dont **un** bout vient de la fiche et **l'autre** du plan. Trois
surfaces de la ligne `P1` n'en sont pas :

* `auslChip` / `ruheChip` / classement de l'assistant : **les deux bouts
  viennent du plan** (`nmC = clean(pd.abgerechnet) || clean(pd.gemeldet)`,
  et `weekAuslastung` indexe le même). Pour les jouer il faut poser l'espace
  **dans la cellule**, pas dans la fiche.
* la **langue** et le **téléphone** : `T14-MA-B` porte `de` et `null`, le
  différentiel est muet — il faut un autre sujet, ou poser une langue et un
  téléphone `P-*` temporaires.


---

## 21.08 — TICK DE SUITE l.195 : OBJETS, ET DEUX PIÈGES DE PLUS

**AUCUN OBJET `P-*` CRÉÉ CE TICK.**

**CONSERVÉ VOLONTAIREMENT** : `P-RETEST192-SAKRA` (Baustelle du vendredi
21.08, `07:00-15:00`, `T14-MA-B` en `150 SA`, `Danel` en `200 ARB`,
couverture `state:conf2` `gedeckt.am = 2026-08-16T12:40:21.874Z`). Le point
① restant de la ligne l.195 en a besoin. **À retirer quand la ligne se
fermera.**

**SUJETS ET IDENTIFIANTS RELUS CE TICK** (utile : le nom ne suffit jamais) :

| nom | id | longueur | `sprache` | `tel` |
|---|---|---|---|---|
| `T14-MA-B` | `3r9br6e` | 8 | `de` | `""` |
| `T4-MA-STORNO` | `74mhuf0` | 12 | `tr` | `""` |
| `Danel` | `edjj4rr` | 5 | — | — |

### ⚠ PIÈGE NEUF n° 1 — L'EN-TÊTE COLLANT MANGE LE CLIC

Le clic Playwright sur une entrée de `MITARBEITER-ANSICHT` **échoue en
boucle** : `div.side-grp.mvs-grp`, `button.side-grp-h`, `nav.side-nav` et
`div.side-foot` interceptent tour à tour le pointeur — huit tentatives,
`TimeoutError` à 5 s. **Le geste qui passe** : `scrollIntoView({block:
'center'})` puis `click()` **sur le vrai bouton de l'application** (même
gestionnaire React ; seule la superposition est contournée). Artefact
d'outil : **aucun défaut applicatif n'est nommé là-dessus**.

### ⚠ PIÈGE NEUF n° 2 — L'ONGLET PEUT SE VIDER, FLIP OUVERT

`browser_console_messages` et `browser_tabs` ont annoncé
`Page URL: about:blank` ; `browser_evaluate` l'a **confirmé**
(`location.href = "about:blank"`, corps vide). L'onglet s'était réellement
vidé — **pendant qu'un flip était ouvert en production**. Ce n'est **pas** un
`BROWSER-WEDGED` : les appels revenaient. **La conduite : restaurer AVANT de
mesurer quoi que ce soit d'autre.** Corollaire de méthode : ne jamais laisser
un flip ouvert plus longtemps que la mesure qui le justifie.

### ⚠ RAPPEL CONFIRMÉ — LE `blur` SUFFIT, ET LE RÉSEAU NE VOIT RIEN

Le champ `Stammdaten` persiste **au `blur`**, sans `Speichern` : le miroir
`spiegel:app:stammdaten` portait déjà 9 caractères et le serveur était déjà à
v286. Et sur **413 requêtes** capturées pendant un tick à **trois écritures**
(v285→286→287), **aucun `PATCH` n'apparaît** — `window.storage.set` ne passe
pas par ce panneau.


---

## 21.08 (suite 2) — LE PLAN EST STOCKÉ EN TUPLES, ET DEUX FRAPPES ONT ÉCRIT

### ⚠ FORME DE STOCKAGE — À SAVOIR AVANT DE SONDER `plan:week:*`

Le blob **ne contient pas** de clés `gemeldet` / `abgerechnet` / `maId`.
Une sonde qui les cherche par nom de propriété **ne trouve rien** et conclut à
tort que la semaine est vide (piège rencontré ce tick). La forme réelle est un
**tuple compact** :

```
["150 SA","T14-MA-B","","","3r9br6e",""]     <- funktion, gemeldet, abgerechnet, ?, maId, ?
["100 SI","T14-MA-B","","","3r9br6e",""]
["200 ARB","Danel","","","edjj4rr",""]
```

La sonde qui marche cherche des **valeurs** dans des tableaux, pas des clés
dans des objets. Taille du blob de la semaine : **3 895 caractères**.

### ⚠ DEUX FRAPPES = DEUX ÉCRITURES, MÊME QUAND RIEN NE CHANGE

`plan:week:17.08-23.08.26` : **228** (ouverture) → **229** (dépliage de la
carte) → **231** (deux tentatives de frappe). **Le dépliage d'une carte écrit**,
et une frappe canonisée **écrit aussi**. Conséquence de méthode : un écart de
version entre deux relevés **ne prouve pas** qu'une valeur a changé, et une
valeur inchangée **ne prouve pas** qu'aucune écriture n'a eu lieu.

### ⚠ CE QUI N'EST PAS UN PIÈGE, ET QU'IL NE FAUT PAS ÉCRIRE COMME TEL

Les deux gestes (`browser_press_key` sur champ focalisé, puis
`browser_type`/`fill` sur sélecteur stable) ont **tous deux atteint** le
gestionnaire React — la double incrémentation de version le prouve. Le champ
est revenu à 8 caractères **parce que l'application canonise**, pas parce que
la frappe s'est perdue.

**AUCUN OBJET `P-*` CRÉÉ.** `P-RETEST192-SAKRA` reste conservé.

---

## 21.08 (suite 3) — OBJETS RÉELS DE L'UNITÉ « EXPORTS `CSV` / `DATEV` »

**Corrélation** : aucune chaîne `K` ; unité `RETEST` `P1` l.195, point ②.
Les objets sont identifiés par leur **id réel**, jamais par leur nom.

| objet | id réel | rôle dans la mesure |
|---|---|---|
| `T14-MA-B` | `3r9br6e` | **porteur du flip** — `sprache = de`, `tel = ""`, pas de `Steuerklasse`, pas de `personalnr` |
| `T14-MA-C` | `qj97n7h` | **témoin `Steuerklasse`** — `steuerklasse = 5`, 0 Einsatz, entre par la porte 2 (catégories) |
| `T4-MA-STORNO` | `74mhuf0` | **témoin `MONEY`** — `sprache = tr`, `4.00 h` / `88.00 €` en août 2026 |
| `P-RETEST192-SAKRA` | Schicht du 21.08.26, 07:00-15:00 | terrain `ln` — `T14-MA-B` y est le Sakra |
| `P-TEST48-ZUSCHLAG` | Schicht du 23.08.26, 18:00-02:00 | `Kein Sakra — ganzes Team: T14-MA-B` |
| `P-TEST17-STORNO` | Schicht du 20.08.26, `✓ AKZEPTIERT` | `ganzes Team: T4-MA-STORNO, T14-MA-B` |

**Clefs d'état touchées** : `app:stammdaten` **v290 → v291 → v292** (deux
écritures, aller **et** retour). Lues sans écriture :
`state:monatsabschluss` (par `vermerkFuerExport`), `app_config.read_from`.

**Artefacts produits, et où ils vivent** :
`Josan_Lohn-Grundlage_2026-08.csv` (383 o) et
`Josan_DATEV_Lohn-Grundlage_2026-08.csv` (364 o), téléchargés **quatre fois**
dans le répertoire de sortie du navigateur dédié. Contenu cité intégralement
au `SZENARIEN` § l.195 suite 3 ④.

**AUCUN OBJET `P-*` CRÉÉ CE TICK.** `P-RETEST192-SAKRA` reste conservé : il
porte le terrain de ces mesures.

---

## 21.08 (suite 4) — OBJETS DE LA MESURE « CHAT, CLOCHE ET LANGUE »

**Sujet** : `T4-MA-STORNO`, id **`74mhuf0`**, `sprache = tr`, `tel = ""`.
**Le seul des 69 Mitarbeiter à ne pas être `de`** — c'est ce qui en fait le
terrain de la langue.

**Semaines qui le portent** (relevées à `plan:index`, 11 semaines chargées) :
`03.08-09.08.26` (2 occ.) · `10.08-16.08.26` (4) · `17.08-23.08.26` (2) ·
`28.12-03.01.27` (2) · `15.02-21.02.27` (5).

**Baustellen rendues dans ses fils de chat** : `P-TEST22-JAHRESWECHSEL`,
`T12-A`, `T12-B`, `T12-C`, `T12-D-APRES`, `P-TEST17-STORNO`,
`T10-BAU-CONFIRM`, `T8-BAU-KASKADE`, `T4-BAU-STORNO`, `T6-BAU-AUSFALL`,
`T14-BAU-PRAESENZ`, `T11-BAU-NACHTRAG`. Coéquipiers nommés : `T14-MA-B`,
`T14-MA-C`, `Dorian Hellmann`.

**AUCUN OBJET `P-*` CRÉÉ CE TICK.** Aucune écriture métier : la seule donnée
touchée est le **nom** de `T4-MA-STORNO`, flippé et **restauré dans le même
tick** (`app:stammdaten` 292 → 293 → 294).

**MANQUE CONNU, POUR LE TICK QUI JOUERA LE TÉLÉPHONE** : aucun objet de
campagne ne porte de numéro. 28 des 69 Mitarbeiter en ont un
(`Dorian Hellmann` = `00491603341804`, etc.), mais ce sont de **vraies
personnes**. Le tick du téléphone devra **semer** un numéro d'essai sur
`T4-MA-STORNO` et l'effacer dans le même tick.

## 22.08 — `P-K195-20260822-001` (aucun objet créé)

| objet | id | rôle dans le tick | état à la fermeture |
|---|---|---|---|
| Mitarbeiter `T14-MA-B` | `3r9br6e` | sujet du flip de nom | **restauré**, 8 car. |
| Fahrt `T10-BAU-CONFIRM 08:00` | `4443f0cc-ef4d-4866-b29e-3a5732fad762` | voiture d'essai (`DA-AB 1130`, 4 places) | **vide**, comme à l'ouverture |
| Fahrt `T10-BAU-CONFIRM 07:00` | `c36b4f93-0791-46c9-8080-d7f139cfe0f5` | témoin non touché | `Dorian Hellmann`, 3 libres |
| Fahrt `2026-08-14 06:00` | `c85ae509-6c70-4262-ae09-0b63ac2f4cb8` | témoin non touché | `Alex Nguefack` |

**RIEN À NETTOYER** : aucun objet `P-*` créé ce tick. Les deux écritures de
`app:stammdaten` (v297 flip, v298 restauration) et les quatre de
`state:fahrgemeinschaft` (v29, v30, v31, v32) sont **toutes les miennes** et
se referment sur l'état d'ouverture.

⚠ **UNE ÉCRITURE ÉTRANGÈRE, NOMMÉE** : `state:fahrgemeinschaft` a fermé à
**v27** au tick précédent et ouvert à **v28** ici (ajout de
`mehrfahrzeugGrund: "Zweites Fahrzeug — TEST 52 Nachmessung"` sur la Fahrt
08:00). Elle n'a touché ni les Mitfahrer ni les places.

### Semis `P-L195-WOCHE` (22.08, 2ᵉ tick) — CRÉÉ ET EFFACÉ DANS LE MÊME TICK

| objet | emplacement | orthographe posée | effacé |
|---|---|---|---|
| `P-L195-WOCHE` | `plan:week:17.08-23.08.26` · bloc 0 (`T18-BAU-KRANK`) · ligne 0 · Di 18.08 `08:00-16:00` | **12 car.**, `maId` **vide** | ✅ v237 |
| `P-L195-WOCHE ` | idem · ligne 2 · Sa 22.08 `07:00-15:00` | **13 car.** (espace finale), `maId` **vide** | ✅ v237 |
| `P-L195-WOCHE-X` | idem · ligne 2 · Sa (état de contrôle `B` seulement) | 14 car. | ✅ remplacé en v235, puis effacé en v237 |

**POURQUOI CES EMPLACEMENTS ET PAS D'AUTRES** : ce sont des lignes de personne
**déjà vides**. Aucun homme réel n'a été déplacé, aucune Schicht écrasée,
aucune notification de retrait déclenchée. Le semis n'a **aucun taux** (absent
des Stammdaten), donc il ne peut pas toucher `MONEY`.

**RIEN À NETTOYER** : `plan:week:17.08-23.08.26` **v237**, **0** occurrence de
`P-L195` au blob, les cinq lignes du bloc 0 vides, en-tête revenu au caractère
(`✓ 1/4 bestätigt · 22:30 h` · `🕒 45:00 h geplant · Lohn ≈ 256,75 €`).
`app:stammdaten` **v298** — **non touché de tout le tick**.

**AUCUNE DÉRIVE HORS CAMPAGNE** : le tick précédent a fermé sur plan **v231** /
`app:stammdaten` **v298** ; ce tick a ouvert sur **exactement** ces deux
valeurs. Les six écritures du plan (v232→v237) sont **toutes les miennes**.

---

## 22.08 — RETEST `P1` l.197 (`n°324`) : UN SEUL OBJET `P-*`, CRÉÉ ET SUPPRIMÉ DANS LE MÊME TICK

**OBJET** : `P-N324-KETTE-PRUEFTYP` — un `Dokumenttyp` du registre de la
Verwaltung, catégorie `sonstiges`, créé par le formulaire `＋ Typ` de l'écran
`Dokumente & Scheine`, sous le profil `Administrator`.

**POURQUOI IL A EXISTÉ** : la condition de sortie écrite de la ligne l.197
demandait « une preuve d'écran sur un type `P-*` jetable ». Il était le seul
moyen de faire jouer la chaîne `pflichtUmschalten → dokumentTypSpeichern →
pflicht → maPlanbar/nichtPlanbar` à l'écran **sans toucher un seul des cinq
`Pflicht` de le propriétaire**, ce que la ligne interdisait explicitement.

**CE QU'IL A FAIT PENDANT SA VIE** : quatre écritures dans `state:verwaltung`
(**v142 → v146**) — créer, `Pflicht` ON, `Pflicht` OFF, supprimer. Pendant
l'état ON, il a ajouté un motif à 69 dossiers **déjà bloqués** par les cinq
`Pflicht` existants : il n'a donc **bloqué personne de nouveau**.

**NETTOYAGE — FAIT, ET VÉRIFIÉ À L'ÉCRAN** : supprimé par le `🗑` de sa ligne,
via le dialogue `Dokumenttyp löschen? — P-N324-KETTE-PRUEFTYP` → `OK, löschen`.
Après suppression : `DOKUMENTTYPEN — REGISTER (6)` aux six types d'origine,
`0` occurrence de `P-N324` sur toute la page, et le contenu de
`state:verwaltung` identique à l'état d'ouverture champ par champ
(`maDokumente` **17**, `schulungen` **1**, `kostenPositionen` **7**,
`psaArtikel` **0**).

**AUCUN AUTRE OBJET `P-*` N'A ÉTÉ CRÉÉ CE TICK**, et aucun objet `P-*` d'un tick
antérieur n'a été touché.

**CORRÉLATION** : ce tick n'ouvre pas de chaîne `K` ; l'identifiant de
corrélation est le nom de l'objet lui-même, unique dans le registre (le
repository refuse le doublon de nom, insensible à la casse — `n°70`).

---

**PRODUCTION À LA FERMETURE DE CE TICK, RELUE AU PONT** : `state:verwaltung`
**v146** · `app:stammdaten` **v298** (**non touché**). Le tick précédent avait
fermé sur `state:verwaltung` **v142** et `app:stammdaten` **v298** : les quatre
écritures qui séparent v142 de v146 sont **toutes les miennes**, toutes sur
l'objet `P-*`, et **aucune dérive hors campagne** n'a été observée.

---

## `P-K64-20260822-001` — TEST 64 (annulation d'une sortie), 22.08.2026

**Objet visé, PRÉEXISTANT** : Ausgabe `P-TEST40-Kegel · 1 · T12-A ·
empfänger T4-MA-STORNO · einsatzbereit`, posée le **21.08.2026 05:23**, notiz
`P-RETEST-L7-20260821-002 Saat fuer Zweig alter - NICHT zurueckgeben vor
28.08.2026`. **Non créée par ce tick.**

**Objets écrits par ce tick — deux mouvements, tous deux au Journal :**

1. `↩ Rückgabe · P-TEST40-Kegel · 1 · T12-A → Lager`, **22.08.2026 02:46**,
   `quelle: "storno"`, `stornoVon: <id de l'Ausgabe du 21.08>`, notiz
   « Storno der Ausgabe — **P-K64-20260822-001** Baustelle T12-A storniert -
   Material nie abgeholt », `wer: wilfried_r@yahoo.fr`. **C'est la
   compensation du Storno.**
2. `➡ Ausgabe · P-TEST40-Kegel · 1 · T12-A · T4-MA-STORNO`, **22.08.2026
   ~02:53**, notiz `P-RETEST-L7-20260822-001 Saat fuer Zweig alter NEU GESETZT
   - alte Saat vom 21.08 durch TEST 64 storniert - NICHT zurueckgeben vor
   29.08.2026`. **C'est le RE-SEMIS** (voir ci-dessous).

L'Ausgabe d'origine **reste** au Journal, marquée `storniert` : l'historique ne
se supprime pas.

**Solde net du tick sur le stock : ZÉRO.** `6 im Lager · 4 draußen` à
l'ouverture, `6 im Lager · 4 draußen` à la fermeture, `gesamt 10` immobile.

## ⚠ `P-RETEST-L7-20260821-002` — DÉTRUIT LE 22.08, RE-SEMÉ SOUS `P-RETEST-L7-20260822-001`

**Ce qui s'est passé.** Le TEST 64 a choisi comme cible la seule position d'une
Baustelle à Einsatz ouvert — et c'était **le semis armé de la branche `alter`**
du `n°308` (file `P2` l.7, Wortlaut 163). Le Storno l'a annulée. **Faute du
tick, pas découverte.**

**Ce qui a été fait, dans le même tick, par le chemin applicatif réel** : fiche
article → `➡ Materialausgabe starten` → `T12-A` / `1` / `direkt` /
`T4-MA-STORNO` / `einsatzbereit`, notiz `P-RETEST-L7-20260822-001 …`. Toast
**« ✓ Ausgegeben an T12-A · 1 »**. Position re-mesurée :
`🚧 T12-A · 1 draußen · **seit 22.08.2026** · 👤 noch bei T4-MA-STORNO · 1`.

**CE QUI CHANGE, ET C'EST LA SEULE CHOSE :**

| | avant | après |
|---|---|---|
| corrélation | `P-RETEST-L7-20260821-002` | **`P-RETEST-L7-20260822-001`** |
| posée le | 21.08.2026 05:23 | **22.08.2026 ~02:53** |
| **date de sortie de la branche `alter`** | **28.08.2026 après 05:23** | **29.08.2026 après ~02:53** |

Tout le reste est identique : même article, même Baustelle (`T12-A`, Einsatz
**ouvert au 15.02.2027**, donc `einsatzVorbei = false` en permanence), même
destinataire, même menge, `direkt`. Le SOLL du 29.08 est inchangé mot pour mot :
`⏰ ÜBERFÄLLIG`, `VORSCHLÄGE DES RADARS (1)`, `detail` = « `1 noch draußen —
seit über 7 Tagen draußen (Einsatz läuft noch).` », **et AUCUNE notification au
salarié**.

**LA CIBLE N'EST PAS BRÛLÉE.** `repository.js#ausgabeStornieren` (l. 573-603)
écrit `bewegungen`, `audit`, `logEreignis` — et **ne touche jamais**
`vorschlagEntscheiden`. La clé `rueckgabe_faellig|P-TEST40-Kegel|t12-a` n'a donc
pas été consommée. Vérifié à l'écran **après** le re-semis :
`VORSCHLÄGE DES RADARS (0)` · « Keine offenen Vorschläge — alles im grünen
Bereich. »

**NETTOYAGE, APRÈS LA MESURE DU 29.08 — inchangé** : Rückgabe par
`↩ Zurücknehmen / Details` **de la position `T12-A`**, **JAMAIS** par
`✓ Rückgabe-Prozess öffnen` de la carte du Vorschlag (voir `Q11`).

**⚠ SECONDE ARME, NATIVE, QUI NE COÛTE RIEN.** La position `T12-C`
(`P-TEST40-Kegel`, **3** pièces chez **Alex Nguefack**, dehors depuis le
**20.08.2026 12:44**, Einsatz ouvert au **17.02.2027**) franchit sept jours le
**27.08.2026 12:44** — **deux jours AVANT** le semis re-posé, et sans qu'aucun
objet ait été fabriqué. Le worker du 27.08 peut jouer la branche `alter` sur
elle. ⚠ Ne rien lui faire d'ici là : elle est **aussi** le témoin de la clause
⑤ du TEST 64 et de la `RETEST-QUEUE` l.7.

---

## `P-K65-20260822-001` — TEST 65, SORTIE JAMAIS ARRIVÉE · 22.08.2026

Profil Materialwirtschaft, build `index-tdP2rsjq.js`.

### OBJETS CRÉÉS EN PRODUCTION PAR CE TICK

| objet | identité réelle | état final | à nettoyer ? |
|---|---|---|---|
| Ausgabe `depot` | `SH2 Scheibe` · **2** · Baustelle `T12-D-APRES` · Empfänger `T4-MA-STORNO` · **22.08.2026 03:13** · notiz `P-K65-20260822-001 TEST 65 - Ablage am Ausgabeort, Lieferung kommt nie an` | **`fehlgeschlagen`** — dénouée dans le même tick | **non** : elle est la preuve de la clause ④ (« reste visible ET marquée ») ; la supprimer effacerait le verdict |
| Rückgabe compensatoire | `SH2 Scheibe` · **2** · `T12-D-APRES → Lager` · **22.08.2026 03:15** · notiz `Ausgabe fehlgeschlagen — P-K65-20260822-001 …` · `quelle: fehlschlag` · `fehlschlagVon` = l'Ausgabe ci-dessus | définitive | **non**, même motif |
| Photo de l'Ablageort | clé `file:<id>` (créée par le `POST [201]`), indexée dans `state:fileindex` **v27**, nom local `p-k65-ablageort.png`, **144 octets** | attachée à l'Ausgabe, ouvrable par `📎 Foto öffnen` | **à recenser pour le nettoyage final** — c'est le seul binaire déposé par ce tick ; il vit dans `app_state`, donc il sera repris par le chantier **M-9 (DATEIEN)** de la phase M |

**Aucune Baustelle, aucun Mitarbeiter, aucun article n'a été créé.**
`T12-D-APRES` et `T4-MA-STORNO` existaient déjà et n'ont pas été modifiés.

### OBJETS DÉLIBÉRÉMENT NON TOUCHÉS — ET RE-MESURÉS INTACTS

| objet armé | pourquoi il ne fallait pas y toucher | mesure finale |
|---|---|---|
| `P-RETEST-L7-20260822-001` — `P-TEST40-Kegel` · 1 · `T12-A` · `T4-MA-STORNO`, semé le 22.08 02:52 | arme de la branche `alter` du `n°308` ; **ne pas rendre avant le 29.08.2026 ~02:53** | `📦 P-TEST40-Kegel · 1 · T4-MA-STORNO · T12-A · **ZUGEWIESEN**` — intact |
| témoin du radar des 7 jours — `P-TEST40-Kegel` · 3 · `T12-C` · Alex Nguefack, dehors depuis le **20.08 12:44** | franchit les sept jours le **27.08.2026 12:44**, **deux jours avant** le semis ci-dessus | `📦 P-TEST40-Kegel · 3 · Alex Nguefack · T12-C · **ZUGEWIESEN**` — intact |
| témoin `T12-B` du TEST 63 (remise `depot` jamais répondue) | gardé pour le jour où un compte `mitarbeiter` réel existera (RESERVE ③ du TEST 63) | non approché — aucun geste de ce tick ne porte sur `T12-B` |

**C'est précisément pour ne pas répéter la dette du TEST 64** (qui avait storné
le semis armé sans le voir) que l'article de ce TEST a été choisi **hors** de
`P-TEST40-Kegel` : `SH2 Scheibe` ne porte ni semis ni témoin.

### RIEN N'EST ARMÉ POUR PLUS TARD PAR CE TICK

La clause ⑥ aurait pu être armée par une remise `depot` laissée sans réponse
quatorze jours (échéance **05.09.2026**). **Ce semis n'a PAS été posé**, et le
motif est écrit : il aurait déplacé le plancher `MENGE DRAUSSEN` de toute la
campagne pendant deux semaines et croisé le radar des sept jours que le TEST 66
doit mesurer. Le sol a été rendu à la place. La condition de sortie de la
`RESERVE` reste donc une remise réelle, pas un objet de campagne.

## TEST 66 — objets `P-*` du 22.08.2026 (`P-K66-20260822-001`)

| objet | nature | créé | supprimé | trace résiduelle |
|---|---|---|---|---|
| `P-TEST66-STORNO` | Baustelle, KW 35, **Mi 26.08.26**, `07:00-15:00`, sans Mitarbeiter | 22.08 ~03:44 | 22.08 ~04:03 (garde forte : mot `LÖSCHEN`) | **aucune** — vérifiée absente après rechargement complet ; la suppression a écrit `state:baustelle_delete_audit` |
| 3 positions de plan sur cette Baustelle | `P-TEST40-Kegel · 2 · Ausgabe geplant` · `SH2 Scheibe · 1 · auf Baustelle` · `FINALTEST Funkgerät · 1 · Ausgabe geplant` | 22.08 | 1 par `Position entfernen`, 2 avec la Baustelle | **aucune** — le Verlauf repasse de 139 à 136 |
| `P-TEST66-NACHBESTELL` (`M-F04302`) | article d'inventaire, Sonstiges, Mindest **5**, Bestand 2 → 0 → 5 | 22.08 | 22.08 | **aucune** — `INVENTAR (26)` → `(25)` |
| Ausgabe QR `SH2 Scheibe · 2` → `P-TEST17-STORNO` (`T14-MA-B`) | mouvement réel, témoin du `RÜCKGABE-RADAR` | 22.08 | rendu au Lager le même jour | ⚠ **PERMANENTE ET VOULUE** : les deux lignes restent au `MATERIAL-VERLAUF` (« … Zeuge fuer den Rueckgabe-Radar » puis « … Boden zurueckgegeben ») — un mouvement ne s'efface jamais |

⚠ **NE RIEN LEUR FAIRE — les deux objets armés, re-mesurés intacts ce tick** :
① `P-RETEST-L7-20260822-001` = `P-TEST40-Kegel · 1 · T12-A · T4-MA-STORNO`,
`seit 22.08.2026`, **ne pas rendre avant le 29.08.2026 ~02:53** ;
② témoin du radar des 7 jours = `P-TEST40-Kegel · 3 · T12-C · Alex Nguefack`,
dehors depuis le **20.08 12:44**, franchit sept jours le **27.08.2026 12:44** —
c'est **la condition de sortie de la RESERVE ⑧C du TEST 66**.

---

## TEST 67 — corrélation `P-K67-20260822-001` (22.08.2026)

**OBJET CRÉÉ ET DÉTRUIT DANS LE MÊME TICK — RIEN NE RESTE EN PRODUCTION.**

| Objet | Identité réelle | Cycle de vie |
|---|---|---|
| Unterkunft `P-TEST67-UNTERKUNFT` | `uuid = 7421534e-3d40-4b2f-9cb4-6465cdb78a6b` · Haus · `Wredestr. 20, 67059 Ludwigshafen` · Baustelle `P-TEST17-STORNO` · 3 places · 600 €/mois · contrat `2026-08-01 → 2026-09-30` | créée, configurée, **supprimée** (motif : « TEST 67 campagne - objet temporaire, sol rendu ») · **absente après rechargement complet** |
| Belegung | `T4-MA-STORNO` · `2026-08-20 → 2026-08-23` (puis 19.08, puis 20.08) | partie avec la maison |
| Zahlungen | `2026-08 : 250,00 €` + `2026-08 : 350,00 €` (tous deux datés `2026-08-22`) | parties avec la maison |

**AUCUN OBJET `P-*` RESTANT À NETTOYER POUR CE TEST.**

**OBJETS RÉELS EMPRUNTÉS, JAMAIS MODIFIÉS** — ils appartiennent à la production et n'ont servi que de **témoins lus** :
· `T4-MA-STORNO` — planifié Mi 19.08 + Do 20.08 sur `P-TEST17-STORNO` ; son occupation préexistante dans `P-TEST49-Unterkunft` (`2027-02-01 → 2027-03-31`) est **intacte** et a servi de **contrôle négatif** (« pas un logement d'ailleurs »).
· `T14-MA-B` — ses deux occupations (`P-TEST51-LEER-OHNE-BAUSTELLE` `2026-08-19 → 2026-08-19` et `P-TEST51-TEILBELEGT` `2026-08-01 → 2026-12-31`) sont **intactes** ; elles ont fourni **gratuitement** la preuve la plus forte de la clause ② (un même homme, deux jours consécutifs, deux maisons, chacune couvrant son jour).
· Les quatre Unterkünfte préexistantes (`P-TEST49`, `P-TEST51-LEER-OHNE-BAUSTELLE`, `P-TEST51-FRIST-NAH`, `P-TEST51-TEILBELEGT`) : **aucune écriture**, re-mesurées identiques après le sol rendu.

**⚠ LES DEUX OBJETS ARMÉS DE LA CAMPAGNE N'ONT PAS ÉTÉ APPROCHÉS** — ils vivent sur `P-TEST40-Kegel` (matériel), et ce tick n'a écrit que dans `state:unterkunft` :
· `P-RETEST-L7-20260822-001` — **ne pas rendre avant le 29.08.2026 ~02:53** (arme la branche `alter` du `n°308`) ;
· témoin du radar des 7 jours — `P-TEST40-Kegel · 3 · T12-C · Alex Nguefack`, dehors depuis le 20.08 12:44, **franchit sept jours le 27.08.2026 12:44** (sortie de la `RESERVE ⑧C` du TEST 66).

## TEST 68 — TEST-DATA · corrélation `P-K68-20260822-001`

**OBJETS CRÉÉS PUIS INTÉGRALEMENT SUPPRIMÉS DANS LE MÊME TICK** — vérifié après
rechargement complet : **`P-TEST68` = 0 occurrence** sur le module Unterkunft,
sur KW 34 et sur KW 35.

| objet | type | valeurs | sort |
|---|---|---|---|
| `P-TEST68-HAUS` | Unterkunft (uuid `ca8ebec0-d973-458a-a394-0f5011218cf6`) | `Teststr. 68, 67059 Ludwigshafen` · **🏗 P-TEST68-A** · 2 Plätze · 100,00 €/Monat · Vertrag `2026-08-01 → 2026-12-31` | **supprimée** (motif obligatoire saisi + mot `LÖSCHEN`) |
| `P-TEST68-HAUS2` | Unterkunft (uuid `bee0c432-d275-49b5-b229-c4782a6985d2`) | `Zielstr. 68, 67059 Ludwigshafen` · **🏗 P-TEST68-B** · 2 Plätze · 100,00 €/Monat · Vertrag `2026-08-01 → 2026-12-31` | **supprimée** |
| `P-TEST68-MANN` | occupant à **nom libre** (Wortlaut 45) | occupation `2026-08-29 → 2026-08-29`, déplacée de `HAUS` vers `HAUS2` par le SETZEN | disparu avec les deux maisons |
| `P-TEST68-A` | Kasten, Sa 29.08.2026, 07:00-15:00 | a porté l'homme à l'état **A** puis à l'état **A′** | **supprimé** (`✓ P-TEST68-A · 1 Kasten vollständig gelöscht`) |
| `P-TEST68-B` | Kasten, Sa 29.08.2026, 07:00-15:00, **même jour** | a porté l'homme à l'état **B** puis **C** | **supprimé** (`✓ P-TEST68-B · 1 Kasten vollständig gelöscht`) |
| `P-TEST68-TEMP` | Kasten, Mi 26.08.2026 | **né d'un renommage de sécurité** : créé sous le nom réel `T12-D-APRES`, renommé avant toute suppression (cf. `P1` à la file) | **supprimé** (`✓ P-TEST68-TEMP · 1 Kasten vollständig gelöscht`) |

**OBJETS ARMÉS DE LA CAMPAGNE — NON APPROCHÉS, PAR CONSTRUCTION** : ils vivent
sur `P-TEST40-Kegel` (matériel) et ce tick n'a écrit que dans `state:unterkunft`
et `plan:week`. ① `P-RETEST-L7-20260822-001` — **ne pas rendre avant le
29.08.2026 ~02:53**. ② témoin du radar des 7 jours —
`P-TEST40-Kegel · 3 · T12-C · Alex Nguefack`, dehors depuis le 20.08 12:44,
**franchit sept jours le 27.08.2026 12:44**.

---

---

## 22.08 · RETEST `P1` / défaut `n°326` — la dernière Schicht et la Baustelle entière

### TEST-DATA — corrélation `P-RETEST-KORB-20260822-001`

| objet | où | créé | sorti | état final |
|---|---|---|---|---|
| `P-RETEST-KORB` (bloc `KW 35`, Do 27.08) | Wochenplan KW 35 | 22.08 | supprimé par la cascade mesurée | **parti** |
| `P-RETEST-KORB` (bloc `KW 35`, Fr 28.08) | Wochenplan KW 35 | 22.08 | **emporté sans être cliqué** | **parti** |
| `P-RETEST-KORB` (bloc `KW 53`, Sa 02.01.27) | Wochenplan KW 53 | 22.08 | **emporté sans être cliqué, hors écran** | **parti** |
| `P-RETEST-KORB2` (bloc `KW 35`, Do 27.08) | Wochenplan KW 35 | 22.08, après déploiement | supprimé par son propre `×` ambre (`1 Baustellenkasten`) | **parti** |

**AUCUN OBJET `P-*` NE RESTE DE CE TICK.** Vérifié après rechargement complet :
`P-RETEST-KORB` = 0 occurrence en `KW 35` **et** en `KW 53`.


---

## TEST 69 — 22.08 · OBJETS `P-*` CRÉÉS, ET CE QUI RESTE

Corrélation `P-K69-20260822-001`. Le module n'expose **aucun** champ de
corrélation : la table ci-dessous est la carte des objets **réels**, par leur
nom, pour qu'un worker suivant ne confonde pas deux objets homonymes.

| objet | identité à l'écran | état à la fin du tick | à nettoyer ? |
|---|---|---|---|
| Unterkunft | `P-TEST69-VERTRAG` — 2 places, `P-TEST69-Str. 1, 67059 Ludwigshafen`, aucun loyer de fiche | **`BEENDET`** (statut posé au `select`, geste **réversible**) — hors des deux agrégations de l'Übersicht, toujours lisible dans `🏠 Unterkünfte` | **RESTE** — support des deux contrats et de leurs dettes ; à supprimer seulement quand ces dettes n'ont plus à être lues |
| Vertrag | `P-TEST69-VERTRAG · P-TEST69-VERMIETER` — 600 + 100 NK, `2026-06-01 → …`, préavis 30 j | **`BEENDET`**, terme coupé au **2026-08-22**, motif « TEST 69 — Vertrag beendet, bleibt lesbar » | **RESTE PAR CONSTRUCTION** — un contrat ne se supprime pas (c'est la clause même du test) |
| Vertrag | `P-TEST69-VERTRAG · P-TEST69-VERMIETER-2` — 700, `2026-08-01 → …`, préavis 30 j | **`BEENDET`**, terme coupé au **2026-08-22**, motif « n328 — differentiel TEST 69, sol rendu » | **RESTE PAR CONSTRUCTION** |
| Zahlungen | `uz:<vertragId>:2026-06 / -07 / -08` du premier contrat | `BEZAHLT 700,00 €` · `TEILBEZAHLT 300,00 € / 400,00 € offen` · `ÜBERFÄLLIG 700,00 € offen` | **RESTENT** — ce sont les dettes qui prouvent « reste lisible » ; visibles au panneau `OFFENE MIETEN` |
| Belegung | `P-TEST69-BEWOHNER`, `2026-08-22 → 2026-08-31` sur `P-TEST69-VERTRAG` | vivante, mais **sans effet** : la maison est `Beendet` et ne coûte plus rien | **RESTE** — la retirer exigerait `freigeben`, qui borne sans effacer ; sans effet mesurable sur aucun KPI |

**AUCUN OBJET RÉEL N'A ÉTÉ TOUCHÉ.** Les quatre maisons préexistantes
(`P-TEST49-Unterkunft`, `P-TEST51-LEER-OHNE-BAUSTELLE`, `P-TEST51-FRIST-NAH`,
`P-TEST51-TEILBELEGT`) sont toutes des objets `P-*` de campagne, et **aucune**
n'a reçu d'écriture : relues carte par carte à la fin du tick, elles portent
exactement les valeurs du boot.

**LES DEUX OBJETS ARMÉS DES TICKS PRÉCÉDENTS N'ONT PAS ÉTÉ APPROCHÉS** — ils
vivent sur `P-TEST40-Kegel` (matériel), et ce tick n'a écrit que dans
`state:unterkunft*`. ① `P-RETEST-L7-20260822-001` — **ne pas rendre avant le
29.08.2026 ~02:53**. ② témoin du radar des 7 jours — `P-TEST40-Kegel · 3 ·
T12-C · Alex Nguefack`, dehors depuis le 20.08 12:44, **franchit sept jours le
27.08.2026 12:44** : ce jour-là la **RESERVE ⑧C du TEST 66** devient jouable
seule, pour une simple lecture d'écran.

---

## `P-K70-20260822-001` — TEST 70, Fuhrpark · 22.08.2026

**Tous les objets de cette corrélation ont été SUPPRIMÉS pendant le tick, par
la cascade du TEST 70 elle-même. Rien ne reste à nettoyer.**

| objet | identifiant réel | créé par | état final |
|---|---|---|---|
| véhicule `P-TEST70-FZ` (« P-TEST70 Kampagnenwagen v2 ») | `5f55122e-29ee-405e-be60-6d4469ad8b33` | `＋ Fahrzeug hinzufügen` | **supprimé** (clause ②) |
| Zuordnung bornée 22.08 → 24.08, conducteur T4-MA-STORNO (`74mhuf0`) | dans `state:fuhrpark.zuordnungen` | `➕ Neue Periode (von–bis)` | **supprimée avec le véhicule** |
| Ereignis `Wartung` 10.08.26 · 120,00 € | dans `.ereignisse` | `＋ Ereignis` | **supprimé avec le véhicule** |
| Ereignis `Wartung` 15.10.26 (planifié) | dans `.ereignisse` | `＋ Ereignis` | **supprimé avec le véhicule** |
| Kfz-Kosten `Reparatur` 347,50 € | dans `.kfzKosten` | `＋ Kfz-Kosten` | **supprimé avec le véhicule** |
| Versicherung `P-TEST70-VS-0001` · 88,40 € | dans `.versicherungen` | `＋ Versicherung` | **supprimée avec le véhicule** |

**Objets d'autrui touchés, et comment ils ont été rendus** : aucun. La période
bornée a été choisie **précisément** pour ne pas déplacer le conducteur courant
de `DA-AB 1100` — l'écran l'annonçait (« Begrenzte Periode — ändert den
aktuellen Fahrer nicht »), le dépôt l'a tenu, et `DA-AB 1100` affiche toujours
`👤 T4-MA-STORNO · seit 16.08.26` à la clôture. **Aucun permis n'a été écrit** :
`FÜHRERSCHEIN-DATENBANK (5/69)` est identique à l'ouverture.

**Objets armés d'autres ticks, NON approchés** : `P-RETEST-L7-20260822-001`
(ne pas rendre avant le 29.08 ~02:53) et `P-TEST40-Kegel · 3 · T12-C` (franchit
sept jours le 27.08 12:44). Ce tick n'a écrit que dans `state:fuhrpark`.


---

## `P-K71-20260822-001` — TEST 71 (permis ↔ Zuordnung) · **TOUT RENDU DANS LE MÊME TICK**

| objet | identité réelle | créé | rendu |
|---|---|---|---|
| véhicule de campagne | `P-TEST71-FZ · TEST71 Fuehrerschein`, `typ auto`, `status verfuegbar`, **TÜV `2027-06-30`** | 22.08 ~07:48 | **supprimé** 22.08 ~08:26 — `FAHRZEUGE 45 → 44`, `P-TEST71` = **0 occurrence** |
| 4 périodes de Zuordnung | sur `P-TEST71-FZ`, conducteur `T4-MA-STORNO` (`74mhuf0`) | pendant le tick | **parties avec le véhicule** (cascade prouvée au TEST 70 : `Zuordnungen … werden ebenfalls gelöscht`) |
| permis modifié (jamais créé) | `fuehrerscheine["74mhuf0"]` — clé **préexistante**, seul son `gueltigBis` a bougé : `2028-12-31` → `2026-09-15` → `2026-07-31` → **`2028-12-31`** | — | **restauré à l'identique**, relu au tableau |

**AUCUNE CLÉ NEUVE AU MAGASIN DES PERMIS — ET C'ÉTAIT LE MOTIF DU CHOIX DES
SUJETS.** `fuehrerscheinSetzen` n'a **aucun effaceur** dans l'application : une
clé posée ne peut plus être retirée. Écrire un permis sur `T14-MA-C` pour jouer
l'état « absent » aurait donc laissé un résidu **définitif** et fait passer le
compteur de `(1/69)` à `(2/69)`. L'état « absent » a été joué sur `T14-MA-C`
**sans rien écrire** : le refus de la porte est lui-même la mesure. Le magasin
porte **exactement les cinq clés** qu'il portait au boot.

**OBJETS ARMÉS D'AUTRES TICKS — NON APPROCHÉS** : `P-RETEST-L7-20260822-001`
(ne rien rendre avant le **29.08.2026 ~02:53**) · `P-TEST40-Kegel · 3 · T12-C ·
Alex Nguefack`, dehors depuis le 20.08 12:44, franchit sept jours le
**27.08.2026 12:44** (RESERVE ⑧C du TEST 66).

**RÉSIDUS PRÉEXISTANTS, NOMMÉS ET LAISSÉS EN PLACE** : les quatre entrées de
permis sans porteur — `22zxqsj` (`FT-FS-01 · B · 2029-12-31`, résidu FINALTEST)
et `p-saat-alpha` / `p-saat-bravo` / `p-saat-delta` (résidus de semis `?saat=1`,
sans numéro). **Le worker n'efface pas de données** ; depuis le `n°333` elles
sont **visibles et nommées** à l'écran (chip `4 EINTRÄGE OHNE MITARBEITER`,
`title` = les quatre ids). Leur sort appartient au werksreset ou à le propriétaire.

### Corrélation `P-L204-20260822-001` — RETEST `P0` (Wortlaut 165)

| objet | où | état final |
|---|---|---|
| 5 documents `P-L204-DOK` sur `T14-MA-C` (un par type Pflicht) | Verwaltung ▸ Unterlagenkasten | **SUPPRIMÉS** par le chemin applicatif, compteur `5 → 0`, vérifié à l'écran |
| `T14-MA-C` dans la cellule Sa 22.08 · `T18-BAU-KRANK` · `100 SI` | `plan:week:17.08-23.08.26` | **RETIRÉ**, cellule à `(offen)`, semaine à `45:00 h · 256,75 €` |
| `T14-MA-C` dans la cellule Di 25.08 · `T19-BAU-URLAUB` | `plan:week:24.08-30.08.26` | **RETIRÉ** dans le tick |
| `P-L204-KEIN-MITARBEITER` (nom libre, clause ⑤) | même cellule Sa 22.08 | **RETIRÉ** |
| motif « P-L204 Kampagnenprobe … » sur le `? unklar` | `state:verwaltung` | parti avec le document supprimé |

**Aucun objet `P-*` de ce tick ne survit.** Les objets armés d'autres ticks
(`P-RETEST-L7-20260822-001` du 29.08 ; le témoin `T12-C · 3 ·
Alex Nguefack` du 27.08) **n'ont pas été touchés** : ce tick n'a rien fait
au magasin.

**Nom libre trouvé en production (relevé de la clause ⑤, onze semaines)** :
`P-TEST13-MA`, présent en `KW 09 · 01.03-07.03.27` et
`KW 10 · 08.03-14.03.27` — objet de campagne d'un tick antérieur, **pas** un
salarié. Aucun autre nom hors des 69.


## CORRÉLATION `P-L205-20260822-001` — RETEST `P2`, `n°335`, `n°336`

| objet | où | identité réelle | état à la clôture |
|---|---|---|---|
| document `P-L205-DOK-ABGELAUFEN` | `state:verwaltung` · `maDokumente` | porteur `T14-MA-C` (id `qj97n7h`) · type `Prüfungsschein` (id `d59c5b45-1cf3-4a93-a100-c93ebdf8fa5c`, **non-Pflicht**) · ausgestellt `2025-08-01` · Ablauf `2026-08-01` | **SUPPRIMÉ** par la porte de l'application (`🗑 → OK, löschen`), `state:verwaltung` `171 → 172`. Porte son `deletedAt`, comme les quinze suppressions antérieures de production. |

**Aucun autre objet créé.** Aucun type de document créé (le `Prüfungsschein`
existait, il fait partie des six du `REGISTER`). Aucun Mitarbeiter créé.
`WER IST NICHT PLANBAR (69)` identique avant et après — le choix d'un type
**non-Pflicht** garantissait que la mesure n'entraîne pas la porte du
planning, et c'est vérifié à l'écran, pas supposé.

**Réglages touchés puis rendus** : langue de l'interface `de → fr → de`
(quatre bascules, `app:ui` `62 → 65`) ; profil `Geschäftsführung ↔
Administrator` (`state:dispoprofiles` `3491 → 3492`). Aucun réglage
d'exploitation (régime `dokumentRegel`, liste des types, Pflicht) n'a été
touché.


### `n°343` (27.08) — objets de campagne du tick

| objet | où | état à la fin |
|---|---|---|
| `P-N343-ERFUNDEN` | `KW 09 · 01.03-07.03.27`, `P-TEST13-BAU`, cellule lundi `gemeldet` | **N'EXISTE PLUS.** Écrit **une seule fois**, avant correction, comme rouge-avant (`PATCH version=eq.10 => 200`) ; **effacé** dans le même tick. Les **quatre** tentatives suivantes, après correction, n'ont **rien** écrit (0 `PATCH`, version figée) |
| `P-TEST13-MA` (`gemeldet`) | `KW 09` **et** `KW 10` de 2027 | **NETTOYÉ** — c'est l'acte que la clause 171 demandait avant de fermer la porte |
| `P-TEST13-ABR` (`abgerechnet`) | `KW 09` **et** `KW 10` de 2027 | **NETTOYÉ** — jamais nommé par la mesure du 22.08, trouvé par le balayage de ce tick |
| `P-TEST13-BAU` (Baustelle) | `KW 09`, `KW 10` | **CONSERVÉE** — objet `P-*` préexistant, porteur de l'historique matériel des `n°260`/`n°288`/`n°311`/`n°312`/`n°314`. La supprimer aurait effacé bien plus que ce tick |
| `T14-MA-B` (Mitarbeiter de campagne) | différentiel du refus | **INCHANGÉ** — nom saisi, geste **refusé** par ses documents, donc rien d'écrit et **aucune** notification envoyée |

**Réglages touchés puis rendus** : `Funktion` de la cellule témoin
`150 SA → 100 SI → 150 SA` (deux `PATCH`, état d'origine rendu). **Aucun**
réglage d'exploitation (régime `dokumentRegel`, liste des types Pflicht,
documents d'un salarié, comptes) n'a été approché.

**Instrumentation** : un `MutationObserver` **passif** sur `.toasts`, pour
capturer des toasts qui vivent deux secondes — la capture d'écran ne les
attrape pas (`TimeoutError: element is not visible`, LEÇON déjà écrite).
**Retiré dans le même tick**, vérifié (`sondeEncoreLa: false`).

**Décor de la contre-épreuve (`n°343`, 27.08)** — **CRÉÉ ET RENDU DANS LE
MÊME TICK** : **4** documents `P-N343-DOK` sur `T14-MA-B` (Mitarbeiter **de
campagne**), `ausgestellt 27.08.26` / `bis 31.12.28`, marqués `✓ geprüft`,
puis **supprimés un par un**. Vérifié à l'écran : `P-N343-DOK` → **0
occurrence**, dossier revenu à ses **2** documents d'origine,
`WER IST NICHT PLANBAR` **(68) → (69)** avec les **quatre mêmes motifs**.
**Aucun document d'un salarié RÉEL n'a été créé, modifié ni contrôlé.**
