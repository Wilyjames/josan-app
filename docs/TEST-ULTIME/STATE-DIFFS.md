# TEST-ULTIME — STATE DIFFS

Une entrée seulement pour les gestes transversaux/à fort impact.

## TEMPLATE

### <correlation-id> · <geste> · <date>
- UNITÉ :
- PROFIL :
- OBJET :
- BEFORE :
- ACTION :
- AFTER :
- EXPECTED_CHANGES :
- UNEXPECTED_CHANGES :
- VERDICT :
- PREUVE :
- COMMIT/BUILD :

## TEST 45 · sonde Feiertag 2026-08-11 (17.08.2026)
BEFORE : Lohn-Monat 2026-08 = 2 lignes (T14-MA-B 0,00 € · T4-MA-STORNO 88,00 €), Somme 88,00 €.
ACTION : date 2026-08-11 ajoutée à 🎌 FEIERTAGE (build 0Ynp7eMY, n223 actif).
AFTER : 69 lignes — chaque MA porte « 🎌 1 FEIERTAG » ; payés : T14-MA-B +144 (18 €/h), T4-MA-STORNO +120 (15 €/h), T14-MA-C +120 ; les 66 autres 0,00 € (pas de Grundlohn). Somme 1471,00 €.
EXPECTED_CHANGES : toutes — Feiertagsvergütung pour tout MA à Satz (n°104, réglable par Vertragsart) ; un férié réel paie l'effectif.
UNEXPECTED_CHANGES : aucune. Retrait de la date → BEFORE re-mesuré à l'identique (Somme 88,00 €).

## TEST 48 · n229 — le régime ÜZ bascule (différentiel A → B), build `DiQc1xYb`, 17.08.2026

BEFORE (régime « ÜZ ausbezahlt (+%) », T14-MA-B, 2026-08, Std 18, Soll 10) :
Nachweis `UEZ – 25 % · 5 · 22,50 €`, Gesamt **355,79 €**, AZK Ist **10** / Aufbau **—** ;
Lohn-Monat Zuschläge **85,78 €**, Brutto **355,78 €**, ligne détail « Überzeit (Monat) · 5:00 · ÜZ 25% 22,50 € » ;
DATEV : ligne `8102;Überzeit (ÜZ);5.00;22.50` présente ; Somme du mois 443,78 €.
ACTION : un seul geste — sélecteur ÜZ de la ligne T14-MA-B remis sur « Überstunden → AZK ».
AFTER : Nachweis `UEZ – 25 % · —`, Gesamt **333,29 €**, AZK Ist **55** / Überschreitung 45 / **Aufbau +45** (journal : « Ist 55 h über Soll 10 h (Vertrag) », Saldo 0 → 45) ;
Lohn-Monat Zuschläge **63,28 €**, Brutto **333,28 €**, plus aucune ligne ÜZ ; Somme du mois 421,28 €.
EXPECTED_CHANGES : −22,50 € exactement aux deux bouts (la majoration cesse d'être due) et l'excédent repart au compte — « jamais les deux à la fois » (Wortlaut 46).
UNEXPECTED_CHANGES : aucune sur les autres MA (T14-MA-C 0,00 € · T4-MA-STORNO 88,00 € inchangés aux deux états). **Écart d'un centime constaté et NON attribuable à ce geste** : Nachweis 355,79/333,29 contre Lohn-Monat 355,78/333,28 aux DEUX états — c'est le défaut n230, pas un effet de la bascule.

## TEST 48 · clause F — une règle change SOUS un mois clos (A → B → A'), build `wQqmnooE`, 17.08.2026

Corrélation : `P-TEST48` · mois 2026-08 **CLOS** (Geschäftsführung), photo figée à **709,29 € · 3 MA · 19:00**.

BEFORE (A) : Konditionen SZ (Sonntag) **50 %** · Lohn-Monat Summe **709,29 €** (Zuschläge 63,29 : NZ 12,66 + SZ 50,63) · Monatsabschluss : photo 709,29 €, **aucun message d'écart**.
ACTION : un seul geste — Konditionen, champ « SZ (Sonntag) % » : `50` → `100`. Rien d'autre touché (ÜZ ∅, NZ 25, FZ 125 relus inchangés).
AFTER (B) : Lohn-Monat Summe **759,91 €** (Zuschläge 113,91 : NZ 12,66 + SZ **101,25**) · photo **709,29 € INCHANGÉE** · message : « Der Monat hat sich seit dem Abschluss verändert: 709,29 € → 759,91 € (+50,62 €). Bitte erklären oder Monat neu abschließen. »
EXPECTED_CHANGES : le SZ double (50,63 → 101,25, soit +50,62 au centime affiché) et le vivant seul bouge ; la photo d'un mois clos ne bouge pas. Les deux sont vérifiés.
UNEXPECTED_CHANGES : **une, et c'est le défaut n231** — les deux portes d'export, ouvertes dans l'état B, sortent **759,91 €** (DATEV `8101;…;101.25` ; CSV `"Summe";…;759.91`) sans nommer ni la clôture ni l'écart. La photo tient à l'écran et cède dans les fichiers. Aucun autre MA n'a bougé (T14-MA-C 0,00 € · T4-MA-STORNO 88,00 € identiques en A et en B).
RESTORE (A') : SZ remis à `50` → Summe **709,29 €**, Zuschläge **63,29 €**, message remplacé par « ✓ Unverändert seit dem Abschluss. » — le BEFORE est reconstruit **au centime**, l'alerte s'éteint seule (ce n'est pas un verrou), et le taux est prouvé restauré par le chiffre plutôt que par affirmation.

---

## TEST 48 · n231 — RE-MESURE DU CORRECTIF (build `index-CO6IyF9m.js`)

BEFORE (A) : August 2026 **clos**, photo **88,00 €** · Lohn-Monat Summe **88,00 €**
(`T14-MA-B` `2× OHNE SATZ · 15:00 · 0,00 €`) · Monatsabschluss : « ✓ Unverändert
seit dem Abschluss » · les quatre portes émettent `geschlossen;88.00;0.00`.
ACTION : un seul geste — Stundenlöhne, ligne `T14-MA-B`, 1re colonne `Std` : vide → `18`.
AFTER (B) : Summe **709,29 €** (Grundlohn 358,00 · Zuschläge 63,29 · ABW. BEZ. 288,00)
· photo **88,00 € INCHANGÉE** · écran : « Der Monat hat sich seit dem Abschluss
verändert: 88,00 € → 709,29 € (+621,29 €). Bitte erklären oder Monat neu abschließen. »
EXPECTED_CHANGES : seul le vivant bouge ; la photo d'un mois clos ne bouge pas ;
**et les fichiers nomment désormais les deux** — vérifiés aux quatre portes :
`geschlossen;88.00;+621.29`, la `Summe` du CSV valant toujours `709.29`.
UNEXPECTED_CHANGES : **aucun**. Les huit colonnes DATEV et les dix du CSV sont à
leur place d'origine ; les montants par Lohnart sont ceux du tick n230 au centime
(`270.00 · 288.00 · 12.66 · 50.63`) ; `T14-MA-C` 0,00 € et `T4-MA-STORNO` 88,00 €
identiques en A et en B ; zéro erreur console.
RESTORE (A') : `Std` vidée → Summe **88,00 €**, « ✓ Unverändert seit dem Abschluss »
— le BEFORE est reconstruit au centime. Puis August **ROUVERT** par le chemin
réversible (« Monat wieder öffnen », motif tracé au Verlauf) : retour à `16 OFFEN`,
Somme 88,00 € — l'état d'origine du tick précédent. Sonde navigateur retirée.

**Contre-état joué le même tick** (mois SANS enregistrement de clôture) :
Dezember 2026 → `;;` aux trois colonnes, montants intacts
(`1004;Feiertag;8.00;144.00`). Rien n'est affirmé d'un mois qu'on n'a pas arrêté.

## n°234 REVERS — la sortie de la famille retire l'annonce (17.08, chunk `index-6CfVH45m.js`)

Corrélation `P-n234-20260817-001` · objet `P-TEST48-ZUSCHLAG`, So 23.08.26,
18:00–02:00, T14-MA-B. Aucun code touché ce tick : on mesure le correctif
`34bad03` déjà déployé, à l'écran, après la relance forcée du navigateur.

BEFORE (A) : Wochenplan KW 34 · carte `AUSFALL · UNBEZAHLT`, `select.st-sel` =
`Ausfallschicht unbezahlt`. Cloche de T14-MA-B : badge **11**, DEUX entrées
« Baustelle storniert » — P-TEST48-ZUSCHLAG (« Ausfall · unbezahlt. Dieser
Einsatz findet nicht statt. Grund: P-n234 R2 … », 36 Min.) et P-TEST17-STORNO
(« Storniert … Grund: P-TEST21 — Endzustand », 1 Tg.).

ACTION : un seul geste — `select.st-sel` vers **VIDE** (« — Status — »).

AFTER (B) : carte sans mention d'annulation, `✓ 1/1` ; `st-sel` = `""`.
Cloche : badge **10**, **zéro occurrence** de P-TEST48-ZUSCHLAG. Plan du
Mitarbeiter, So 23.08 : l'Einsatz est affiché normalement, `✓ bestätigt`,
sans marqueur d'annulation (à comparer au Mi 19.08 qui, lui, porte toujours
`STORNIERT`).

EXPECTED_CHANGES : l'annonce devenue fausse est retirée, et elle seule.

UNEXPECTED_CHANGES : **aucun**. Les dix lignes restantes sont identiques une à
une à celles d'AVANT, dans le même ordre — y compris l'annonce SŒUR de la même
famille sur un autre jour (P-TEST17-STORNO), qui survit : le retrait vise la
Schicht, pas le type de message ni le Mitarbeiter. Aucun euro, aucune heure,
aucun autre statut touché.

**Ce que ce geste rend au sol** : le statut de P-TEST48-ZUSCHLAG revient à VIDE
— dernier reliquat de la sonde n°234 (voir TEST-DATA).

---

## n°235 — LE RESTE SUIT-IL LE DÉCLASSEMENT ? (différentiel A → B → A')

Sujet : **T14-MA-B**, année 2026. Chunk `index-DaSlNqXL.js`. 18.08, ~00:17.

Pourquoi ce détour : aux trois écrans, `Genommen` disait déjà **2** après le
correctif, mais `Rest` disait `—` — T14-MA-B n'a aucune Vertragsart, donc aucun
Anspruch dérivé, et la règle du n°215 refuse alors d'inventer un nombre. Or
`urlaubRestAnzeige` est un **site d'appel différent** de `urlaubGenommenEffektiv`
: un `Genommen` juste ne prouve pas un `Rest` juste. Il fallait faire apparaître
le Reste par un chemin applicatif réversible — le select `Vertragsart`, qui
porte une option vide au catalogue.

BEFORE (A) : Stammdaten, ligne T14-MA-B, `select` Vertragsart = `""`
(« — kein Vertrag — »). Urlaub-Verwaltung : `Anspruch —` · `Genommen 2` (puce
`−3 verdrängt`) · `Übertrag 0` · `Rest —`. Témoins : `Alain Pierre Nguemnang`
`12 · 0 · 0 · 12`, `T4-MA-STORNO` `12 · 0 · 0 · 12`, sans puce.

ACTION : un seul geste — `select` Vertragsart vers **`Vollzeit 168 h`**.

AFTER (B) : `Anspruch` **24** avec title `aus Vertrag` · `Genommen` **2** ·
`Übertrag 0` · **`Rest` 22**. La fiche individuelle du même homme dit
`Anspruch: 24 (aus Vertrag) · Genommen: 2 · Rest: 22`. La MITARBEITER-ANSICHT
→ Stunden dit `Urlaubsanspruch 2026 24 Tage · Genommen 2026 2 Tage · Resturlaub
verfügbar 22 Tage`.

EXPECTED_CHANGES : `24 + 0 − 2 = 22`. **L'ancien calcul aurait rendu 19**
(`24 − 5`) : les trois jours mangés par `Krank` reviennent au salarié, et le
Reste le dit aux trois portes, pas seulement le `Genommen`.

UNEXPECTED_CHANGES : **aucun** côté congés. Les deux témoins sans déclassement
restent `12 · 0 · 0 · 12`. 0 erreur console. Effets latéraux attendus et assumés
de ce détour : le Stundenkonto de la MITARBEITER-ANSICHT change de cible (le
Soll suit la Vertragsart) et le Verlauf enregistre deux `vertragsart geaendert`
— trace honnête d'un geste de campagne, un journal ne se réécrit pas.

RESTORE (A') : `select` ramené à `""`. Urlaub-Verwaltung : `Anspruch —` ·
`Genommen 2` (puce `−3 verdrängt`) · `Übertrag 0` · `Rest —` — **identique à A,
cellule par cellule** — et le select relu à la source dit bien
`— kein Vertrag —` (les autres selects de la ligne inchangés : Steuerklasse
`""`, ÜZ `azk`). Aucun reliquat.

Captures de ce tick, rangées comme les précédentes dans `docs/AUTOPILOT/local/`
(local, gitignoré) : `n235-a1-tableau-genommen-2-moins3-verdraengt.jpeg`,
`n235-a3-mitarbeiter-ansicht-genommen-2-gebucht-5.jpeg`,
`n235-b1-rest-22-anspruch-24-genommen-2.jpeg`,
`n235-b3-ma-ansicht-24-2-22.jpeg`,
`n235-a4-sol-rendu-anspruch-tiret-genommen-2.jpeg`. À noter pour les ticks
suivants : le serveur Playwright écrit ses captures dans le **répertoire du
dépôt**, pas dans son dossier de sortie — il faut les déplacer, sinon elles
apparaissent en `??` à la racine. Les nombres mesurés sont retranscrits
ci-dessus et au ledger A ; l'image n'est qu'un appui.

## n°236 — « für Lohn freigegeben » ne libérait rien (TEST 51)

Corrélation : cas `P-TEST51-KLAERUNG` puis `P-TEST51-REMESURE`, T4-MA-STORNO,
août 2026. Chunk d'origine `index-DaSlNqXL.js`, chunk du correctif
`index-FnGe9bZ7.js`.

**BEFORE (chunk d'origine, aucun cas ouvert)**
- Lohn-Monat août 2026 : `T4-MA-STORNO | 1 | 4:00 | 88,00 € | – | 88,00 € | – | 88,00 €`, `Summe | 3 | 19:00 | 88,00 €`
- Monatsabschluss : `16 OFFEN` — `Alle Stunden bestätigt 4` · `Ist-Zeiten ✓` · `Tankbelege ✓` · `Leistungsnachweise 6` · `Kosten-Vorschläge ✓` · `Lohn ohne schwere Auffälligkeit 6`
- aucun bandeau d'attente

**ACTION 1** — ouvrir un cas de Klärung sur ce Mitarbeiter et ce mois, puis le
mener jusqu'à `geklärt` **sans** le libérer.

**AFTER 1 (chunk d'origine) — LE DÉFAUT**
- Lohn-Monat : **inchangé au centime** (`88,00 € · Auszahlung 88,00 €`)
- Monatsabschluss : **`16 OFFEN`, six points inchangés**
- EXPECTED_CHANGES : au moins un signe que le point contesté attend
- **UNEXPECTED_CHANGES : aucun — et c'est précisément le défaut.** Un état
  métier neuf (un euro en discussion) ne produisait AUCUN effet du côté de la
  paie. Mesuré aux cinq statuts, y compris avant que la question soit posée.

**ACTION 2** — correctif `0b25208`, déployé, production rechargée
(`script[src]` = `index-FnGe9bZ7.js`).

**AFTER 2 — LA RÈGLE RENDUE (différentiel A→B→A')**

| | point `Lohn-Klärungen erledigt` | total | bandeau | T4-MA-STORNO | Summe |
|---|---|---|---|---|---|
| A — aucun cas | `✓ in Ordnung` | `16 OFFEN` | absent | `88,00 €` | `19:00 / 88,00 €` |
| B — cas `Klärung erforderlich` | `• 1 offen` | `17 OFFEN` | `Lohn-Freigabe wartet auf Klärung: T4-MA-STORNO (Klärung erforderlich) — erst wenn der Fall für Lohn freigegeben ist, ist dieser Punkt bezahlbar.` | `88,00 €` | `19:00 / 88,00 €` |
| A' — `für Lohn freigegeben` | `✓ in Ordnung` | `16 OFFEN` | disparu | `88,00 €` | `19:00 / 88,00 €` |

- EXPECTED_CHANGES : le point de contrôle et le bandeau suivent l'état du cas ✔
- **UNEXPECTED_CHANGES : aucune.** Les six points d'origine restent
  `4 · ✓ · ✓ · 6 · ✓ · 6` ; les trois lignes d'argent du mois sont identiques
  dans les trois états (`T14-MA-B 0,00 €`, `T14-MA-C 0,00 €`,
  `T4-MA-STORNO 88,00 €`). **Invariant MONEY tenu : la règle neuve retient un
  geste, elle ne déplace pas un euro.**
- Sol rendu à l'identique du boot (`16 OFFEN`), 0 erreur console.

---

## TEST 52 / n°237 — la coupure carburant confirmée (18.08, chunk `index-FnGe9bZ7.js`)

Corrélation : `P-TEST52-ABZUG` · objet `T4-MA-STORNO` · mois `2026-08`.

**BEFORE**

```
Kraftstoff-Konto T4-MA-STORNO   −6,98 €   Verlauf (1)
Lohn-Monat 2026-08              T4-MA-STORNO  Brutto 88,00 €  Abzüge –  Auszahlung 88,00 €
Summe                           19:00 · 88,00 € · – · 88,00 €
témoins                         dorian-hellmann −28,48 € · 22zxqsj −0,59 € · T14-MA-B 0,00 € · T14-MA-C 0,00 €
```

**ACTION** — Kraftstoff propose 6,98 € (01:07) ; Lohnbuchhaltung confirme (01:08).

**AFTER**

```
Kraftstoff-Konto T4-MA-STORNO   0,00 €    Verlauf (2)  ← « Tankbeleg-Differenz — mit Lohn 2026-08 verrechnet » +6,98 €
Lohn-Monat 2026-08              T4-MA-STORNO  Brutto 88,00 €  Abzüge −6,98 €  Auszahlung 81,02 €
Summe                           19:00 · 88,00 € · −6,98 € · 81,02 €
témoins                         INCHANGÉS
```

**EXPECTED_CHANGES** — les deux, et seulement les deux : le compte revient à
zéro (Wortlaut 24), le mois porte la retenue et le versement baisse d'autant.
`88,00 − 6,98 = 81,02` ✓ · `−6,98` sorti d'un livre, `+6,98` entré dans l'autre ✓

**UNEXPECTED_CHANGES** — **aucun** sur l'argent. Une seule surprise, et elle
n'est pas monétaire : la cloche du Mitarbeiter a gardé l'annonce « en cours
d'examen » du Abzug REFUSÉ, en plus de celle du Abzug confirmé — deux messages
pour un seul euro. C'est le défaut **n°237** (famille iii), corrigé et déployé,
preuve écran en file P1.

**ÉTAT INTERMÉDIAIRE MESURÉ (le refus)** — entre BEFORE et ACTION, un premier
Abzug du même montant a été proposé puis REFUSÉ : compte `−6,98 €` inchangé,
mois `88,00 €` inchangé, **aucun mouvement écrit**. Un refus ne coûte rien à
personne — c'est la contre-épreuve du diff ci-dessus.

---

## n°237 REVERS — la promesse remplacée par son issue (18.08, chunk `index-CY8XYQjG.js`)

Corrélation : `P-TEST52-N237-B` · objet `dorian-hellmann` · mois `2026-08` ·
montant `28,48 €`. Chunk lu au `script[src]` **avant** le geste.

**BEFORE**

```
cloche dorian-hellmann    badge 6   « Abzug vom Lohn vorgeschlagen — 28,48 € … Die Lohnbuchhaltung prüft; du wirst informiert. »   21 Min.
Lohn → Abzüge             dorian-hellmann 28,48 € ⏳ WARTET AUF ENTSCHEIDUNG   en-tête « 1 OFFEN · 28,48 € »
Kraftstoff-Konto          dorian-hellmann −28,48 €   badge ⏳ LOHNABZUG VORGESCHLAGEN: 28,48 €
Lohn-Monat 2026-08        Summe 19:00 · 88,00 € · −6,98 € · 81,02 €
témoins                   22zxqsj −0,59 € · T4-MA-STORNO 0,00 €
```

**ACTION** — Lohnbuchhaltung refuse avec motif : *« P-TEST52 n237 : Beleg
nachgereicht, Differenz wird mit dem Mitarbeiter geklaert »*. Le bouton
`Ablehnung senden` naît `disabled: true` et ne s'ouvre qu'au motif rempli.

**AFTER**

```
cloche dorian-hellmann    badge 6   « Kein Abzug vom Lohn — 28,48 € … Nicht vom Lohn abgezogen — <motif>. Die Differenz bleibt offen. »   Jetzt
                          filtre « Alle » : 0 × « Abzug vom Lohn vorgeschlagen » · 1 × « Kein Abzug vom Lohn »
Lohn → Abzüge             dorian-hellmann 28,48 € ✕ ABGELEHNT + motif   en-tête « 1 OFFEN » DISPARU
Kraftstoff-Konto          dorian-hellmann −28,48 €   ← INCHANGÉ ; badge remplacé par le bouton « 💶 Vom Lohn abziehen »
Lohn-Monat 2026-08        Summe 19:00 · 88,00 € · −6,98 € · 81,02 €   ← INCHANGÉ
témoins                   INCHANGÉS
```

**EXPECTED_CHANGES** — deux, et seulement deux, tous deux non monétaires : le
statut de la proposition passe à `abgelehnt`, et **la cloche de l'homme échange
une phrase contre une autre sous le même identifiant**. Le badge reste à 6 :
c'est la mesure qui prouve le remplacement plutôt que l'ajout.

**UNEXPECTED_CHANGES** — **aucun**. Pas un centime déplacé : la dette reste
entière au magasin, le mois reste intact à la paie, les témoins ne bougent pas.
0 erreur console.

**CE QUE CE DIFF ÉTABLIT** — un refus est une décision *terminale* qui ne touche
pas l'argent mais qui **doit** toucher la parole donnée. C'est la contre-épreuve
symétrique du diff précédent : là, confirmer déplaçait 6,98 € d'un livre à
l'autre ; ici, refuser ne déplace rien mais rend la promesse à celui qui
l'attendait. Invariants rendus : **MONEY** et **STATUS**.
### n°238 — la cinquième porte, différentiel A → B → A′ (18.08, TEST 53)

```
BEFORE (A, août 2026 « offen », chunk index-CY8XYQjG.js)
  Büro     Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag
           -> 8 colonnes, aucun mot du mois
  Chantier ...;Betrag;MonatStatus;MonatAbschlussBrutto;MonatAbweichung  ->  offen;;
  Lohn-Monat  Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €
  Monatsabschluss  16 OFFEN  (4 bestätigt + 6 LN + 6 lohnpruefung)

ACTION   « 🔒 Trotzdem schließen » — clôture forcée, profil Administrator/GESCHÄFTSFÜHRUNG

AFTER (B, août 2026 « geschlossen »)
  panneau  ✓ GESCHLOSSEN · GESCHÄFTSFÜHRUNG · photo 3 / 19:00 / 88,00 €
           ⚠ Beim Schließen waren noch 16 Punkte offen.
           ✓ Unverändert seit dem Abschluss.
  Chantier ->  geschlossen;88.00;0.00        (la porte SUIT)
  Büro     ->  OCTET POUR OCTET IDENTIQUE À A   <-- LE DÉFAUT

EXPECTED_CHANGES    les deux fichiers du mois nomment la clôture
UNEXPECTED_CHANGES  aucun montant n'a bougé (correct), mais un fichier sur deux est resté muet

APRÈS CORRECTIF (chunk index-BRufC70E.js, Version ID d746948d-b178-45bc-8d0a-1420a11be602)
  B   ...;135.00;geschlossen;88.00;0.00
      ...;3000.00;geschlossen;88.00;0.00
      ...;60.00;geschlossen;88.00;0.00
  A'  (réouverture motivée)
      ...;135.00;offen;;   ...;3000.00;offen;;   ...;60.00;offen;;
  montants identiques aux trois états · voisin chantier legacy inchangé · 0 erreur console

SOL RENDU   16 OFFEN, mois ouvert, 88,00 € / −6,98 € / 81,02 €
```

### n°239 — le verrou d'un mois clos, mesuré (18.08, TEST 53)

```
BEFORE  P-TEST17-STORNO · Do 20.08.26  (mois clos 3 minutes plus tôt)
        VOM EINSATZLEITER BESTÄTIGT · ma-4@example.invalid · 16.08.2026, 17:17

ACTION  un clic sur « ↩ wieder öffnen »
        sonde prompt/confirm/alert installée AVANT le geste

AFTER   ABWEICHUNG GEMELDET
        journal des demandes VIDE  -> aucun motif exigé, aucun contrôle de profil
        Verlauf : « kontrolle offen · bestaetigt → offen », SANS Grund,
                  sous le nom ordinaire (indiscernable d'un mois ouvert)

UNEXPECTED_CHANGES  en restaurant l'état, l'attestation d'origine est
        DÉFINITIVEMENT ÉCRASÉE : 18.08.2026, 02:08 remplace 16.08.2026, 17:17

EXPECTED (§5.2)  profil autorisé · motif obligatoire · entrée Verlauf nommée
        korrektur_spaet / korrektur_nachtrag
```

## n°239 — LE VERROU DU MOIS CLOS (18.08.2026, chunk `index-8kawEb7z.js`)

**BEFORE** — août 2026 **CLOS** (photo `3 / 19:00 / 88,00 €`, `⚠ 16 Punkte
offen`). `P-TEST17-STORNO · Do 20.08.26` = `VOM EINSATZLEITER BESTÄTIGT ·
ma-4@example.invalid · 18.08.2026, 02:08`. Lohn-Monat `Summe 3 · 19:00 ·
88,00 € · −6,98 € · 81,02 €`.

**ACTION 1** — `↩ wieder öffnen` puis **`Abbrechen`** (correction refusée).

**AFTER 1** — attestation `18.08.2026, 02:08` **inchangée mot pour mot**,
statut toujours `VOM EINSATZLEITER BESTÄTIGT`, aucune entrée au Verlauf.
`EXPECTED_CHANGES` : aucun. `UNEXPECTED_CHANGES` : **aucun**.
*(Avant le correctif, ce même clic écrivait `bestaetigt → offen` et écrasait
l'horodatage de l'attestation.)*

**ACTION 2** — `↩ wieder öffnen` + motif `P-n239 Stundenzettel nachgereicht —
Ist-Zeiten stimmen nicht` → `Korrektur speichern`.

**AFTER 2** — statut `ABWEICHUNG GEMELDET` ; Verlauf `✓ Durchführung ·
korrektur nachtrag · 18.08.2026, 02:49 · 👤 ma-4@example.invalid ·
Administrator · bestaetigt → offen · 💬 P-n239 … · tag: 17.08-23.08.26 · bi: 2 ·
d: 3 · schichtDatum: 2026-08-20 · baustelle: P-TEST17-STORNO`.
`EXPECTED_CHANGES` : statut + une entrée Verlauf nommée.
`UNEXPECTED_CHANGES` : **aucun** — Lohn-Monat `88,00 € / −6,98 € / 81,02 €`
immobile, photo du mois `✓ Unverändert seit dem Abschluss`.

**ACTION 3** (famille) — `🔴 abwesend` sur `T14-MA-B`, boîte ouverte puis
annulée.

**AFTER 3** — les deux boutons de présence restent **éteints** (`on: false`),
`state:anwesen` intact. `UNEXPECTED_CHANGES` : **aucun**.

**SOL RENDU** — contrôle re-confirmé avec motif (`P-n239 Sol wiederhergestellt
…`), mois rouvert avec motif : `16 OFFEN`, `Summe 19:00 · 88,00 € · −6,98 € ·
81,02 €`, bandeau et 🔒 disparus, **0 erreur console**.
## n°240 — LA PHOTO NE RETENAIT QUE LE BRUT (18.08.2026, chunk `index-B4sXBZmR.js`)

**BEFORE (A)** — August 2026 OUVERT. Lohn-Monat : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`. `MONATSABSCHLUSS 16 OFFEN`.

**ACTION 1** — `🔒 Trotzdem schließen`.

**AFTER 1** — la photo affiche `MITARBEITER 3 · NETTO-STUNDEN 19:00 · BRUTTO 88,00 € · AUSZAHLUNG € 81,02 €`.
*EXPECTED_CHANGES* : la case AUSZAHLUNG apparaît — **elle n'existait pas avant le n°240**. `✓ Unverändert seit dem Abschluss`.
*UNEXPECTED_CHANGES* : aucun. Aucune note « keine Auszahlung festgehalten » : la photo neuve porte bien le versé.

**ACTION 2 (B)** — Stammdaten, `T4-MA-STORNO` : taux de base `15` → `25` (fonction 100 SI : `22` → `32 €/h`). Aucune Schicht touchée.

**AFTER 2** — Lohn-Monat `Summe 3 · 19:00 · 128,00 € · −6,98 € · 121,02 €`. MONATSABSCHLUSS :
- `⚠ Der Monat hat sich seit dem Abschluss verändert: 88,00 € → 128,00 € (+40,00 €).`
- `⚠ Die Auszahlung hat sich seit dem Abschluss verändert: 81,02 € → 121,02 € (+40,00 €).`
*EXPECTED_CHANGES* : **le second bandeau**. Le `81,02 €` qu'il cite est un nombre qui NE POUVAIT PAS EXISTER avant le correctif — la photo n'avait pas de champ où le mettre.
*UNEXPECTED_CHANGES* : aucun. Les 8 colonnes d'origine du DATEV restent en position 1..8.

**ACTION 3 (A')** — taux ramené à `15`, puis `Monat wieder öffnen` (motif `P-n240`).

**AFTER 3** — les deux bandeaux disparaissent (`✓ Unverändert seit dem Abschluss`), puis `16 OFFEN` et `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` — **identique au relevé de boot**. 0 erreur console.

**PORTES D'EXPORT (mesurées en B)** — module : `…;geschlossen;88.00;+40.00;81.02;+40.00` ; legacy : `…;geschlossen;88.00;+40.00;81.02;` (écart du versé VIDE — cette porte ne calcule pas les retenues). Détail : `docs/AUTOPILOT/local/n240-cinq-portes-le-verse.txt`.

## n°241 — DEUX PORTES, UN SEUL NOM DE FICHIER (TEST 53, RETEST P2)

Production, 18.08.2026 ~03:40 · chunk `index-Bwz-hTro.js` vérifié au `script[src]`
AVANT le geste · Version ID `1b874854-0718-4dc3-9192-8a5b7835e352` · profil
GESCHÄFTSFÜHRUNG · mois August 2026 · **0 erreur console**.

**SONDE.** `URL.createObjectURL` et `HTMLAnchorElement.prototype.click` hookés
AVANT tout clic, dans un appel SÉPARÉ (un geste par appel). Le clic réel est
relayé : les fichiers descendent vraiment sur disque, et Playwright les nomme
dans ses événements « Downloaded file ». Sonde **désarmée dans le même tick**,
les deux originaux rendus (vérifié par identité de référence).

### BEFORE — ce que mesurait le TEST 53

Deux écrans, deux faits, **un seul nom** :

| écran | fichier | contenu |
|---|---|---|
| module `Lohn (automatisch)` → Lohn-Monat | `Josan_DATEV_Lohn_2026-08.csv` | Lohnarten `1000,1000,1000,`**`2000`** |
| legacy `Lohn-Monat` (LOHN-GRUNDLAGE) | `Josan_DATEV_Lohn_2026-08.csv` | Lohnarten `1000,1000,1000` |

Et la même collision sur le CSV mensuel (`Josan_Lohn_2026-08.csv` des deux
côtés) — **que la ligne de file n'avait pas vue**, trouvée au balayage de
famille.

### ACTION

Les cinq portes d'export de paie du mois, jouées une par une à l'écran, dans
l'ordre : module DATEV → module CSV → Grundlage DATEV → Grundlage CSV → Büro
DATEV.

### AFTER — cinq portes, cinq noms

```
1  module Lohn-Monat      -> Josan_DATEV_Lohn_2026-08.csv            (inchangé)
2  module Lohn-Monat      -> Josan_Lohn_2026-08.csv                  (inchangé)
3  legacy LOHN-GRUNDLAGE  -> Josan_DATEV_Lohn-Grundlage_2026-08.csv  NOUVEAU
4  legacy LOHN-GRUNDLAGE  -> Josan_Lohn-Grundlage_2026-08.csv        NOUVEAU
5  Büro (n°143)           -> DATEV-Buero-2026-08.csv                 (inchangé)

distincts = 5 / 5 · aucun doublon
```

### EXPECTED_CHANGES

- les deux portes de l'écran du BRUT prennent un nom qui dit leur portée ;
- le fichier de RÉFÉRENCE garde le nom des archives déjà livrées ;
- la porte du Büro ne bouge pas d'un caractère (prouvée au n°238 sous ce nom).

Les trois sont tenus.

### UNEXPECTED_CHANGES — aucun

Ce qui aurait pu bouger et n'a pas bougé, mesuré dans le même geste :

- sol du mois, écran module : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` ;
- `MONATSABSCHLUSS — August 2026 · 16 OFFEN` (identique au boot) ;
- écran legacy : `Summe 3 · 19:00 · 88,00 € – 88,00 €` (le brut seul, inchangé) ;
- `VERMERK_SPALTEN` (n°231/238/240) : toujours **5** colonnes, toujours en queue
  (`offen;;;;`), les **8** colonnes DATEV d'origine en position 1..8 — l'import
  positionnel du Steuerberater n'a pas été touché ;
- porte Büro : Lohnarten `1010,1011,1010` — nom ET contenu intacts.

### CE QUE LE NOM PARTAGÉ DÉTRUISAIT

```
Josan_DATEV_Lohn_2026-08.csv            4 lignes
  74mhuf0;T4-MA-STORNO;;2026-08;2000;Abzuege (Vorschuss/Kraftstoff);0.00;-6.98;offen;;;;

Josan_DATEV_Lohn-Grundlage_2026-08.csv  3 lignes
  AUCUNE ligne 2000
```

La différence entre les deux fichiers **était la retenue de −6,98 €**. Sous un
seul nom, ce n'était pas une préférence de lecture qui se perdait : c'était le
seul endroit du fichier où l'argent retenu était nommé.

> **LEÇON.** Un fichier qui sort de l'application n'emporte pas le titre de
> l'écran qui l'a produit. Deux vérités différentes, également justes chacune
> devant son écran, deviennent une seule vérité arbitraire dès qu'elles
> partagent un nom — et c'est l'ordre des clics qui tranche. **La question à
> poser devant toute porte d'export : si quelqu'un clique les deux, que
> reste-t-il ?**

## TEST 54 — le cycle complet du carburant (18.08, chunk `index-Bwz-hTro.js`)

**BEFORE** — Leitstand `ANFRAGEN — FREIGABE (0 offen)` · `bisher diesen Monat
6,98 €` · `hochgerechnet 12,02 €` · `🧾 Belege & Konten 1` · bandeau `🚨 1
Tankbeleg(e) FEHLEN … T4-MA-STORNO` · barre latérale `Kraftstoff` sans badge.
`T14-MA-B` : cloche **10** · `MEIN KRAFTSTOFF-KONTO 0,00 €` · aucune demande.
Paie d'août : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`.

**ACTION** — ① dépôt d'une demande liée à la Schicht `P-TEST17-STORNO`
(Umweg Mannheim, Auto `DA-AB 1100`, 53,9 km, Vorschlag 8,62 €) ; ② approbation
**à un montant différent** : `freigegeben 7,00 €`, motif obligatoire ;
③ dépôt d'une seconde demande `Besonderheit` (Bus, 24 km, Vorschlag 5,76 €) ;
④ **refus motivé** de celle-ci.

**AFTER** — Leitstand `0 offen` · `bisher diesen Monat` **`13,98 €`** ·
`hochgerechnet 24,08 €` · `🧾 Belege & Konten 2` · bandeau `🚨 2 Tankbeleg(e)
FEHLEN … T4-MA-STORNO, T14-MA-B`. `T14-MA-B` : cloche **12** ·
`MEIN KRAFTSTOFF-KONTO` **`0,00 €`** · une demande `ANGENOMMEN · 🧾 TANKBELEG
FEHLT · Gesendet: 7,00 €` et une `ABGELEHNT · Freigegeben —`.
Wochen-Tabelle : ligne neuve `Do · T14-MA-B · … +1 UMWEG(E) · 53,9 · 4.3 ·
7,00 € ⛽ AUS ANFRAGE`.

**EXPECTED_CHANGES** — file des demandes (+2, l'une approuvée l'autre refusée) ·
cumul du mois **+7,00 €** (le *libéré*) · une obligation de Tankbeleg de plus ·
4 notifications (1 MA + 3 surveillants) puis 1 de plus au refus · une ligne
réécrite dans la Wochen-Tabelle. **Tous observés.**

**UNEXPECTED_CHANGES** — **aucun.** Vérifiés immobiles : la paie d'août
(`88,00 € · −6,98 € · 81,02 €`), le compte carburant du Mitarbeiter (`0,00 €`
aux deux issues — il porte la *différence*, pas le versement), les deux demandes
historiques de `T4-MA-STORNO` (`ANGENOMMEN 6,98 €` et `ABGELEHNT`), et le cumul
du mois **après le refus** (`13,98 €`, pas un centime). 0 erreur console.

**CONTRE-ÉPREUVES DE GARDE** (rien ne devait bouger, rien n'a bougé) : deux
gestes de décision joués **motif vide** — `✓ Annehmen & senden` → toast
« Bearbeitungs-Notiz ist Pflicht », statut resté `EINGEREICHT` ; `✕ Ablehnen` →
toast « Ablehnungsgrund ist Pflicht », statut resté `EINGEREICHT`. Enregistreur
de toasts armé **avant** chaque geste, désarmé dans le même tick.

## n°242 — l'incertitude de l'OCR devant celui qui decide (TEST 55, 18.08)

**BEFORE** — chunk `index-Bwz-hTro.js`. Demande `P-K54` de `T14-MA-B`,
`ANGENOMMEN · 🧾 TANKBELEG FEHLT`, `Freigegeben 7,00 €`, `Gesendet 7,00 €`.
Compte Kraftstoff du MA `0,00 €`. Comptes voisins `dorian-hellmann −28,48 €`,
`22zxqsj −0,59 €`, `T4-MA-STORNO 0,00 €`. Brut d'aout `Summe 3 · 19:00 · 88,00 €`.

**ACTION ①** — depot de TROIS justificatifs sur la MEME demande, en DEUX gestes
(A+B ensemble par `multiple`, puis C par `weiteren Beleg hinzufügen`), puis
`Beleg senden` avec `Betrag 7,00`.

**ACTION ②** — correctif n°242 deploye (`index-DQj3LORe.js`), puis relecture du
MEME Beleg a l'ecran de la Prüfung.

**AFTER**

| mesure | avant depot | apres depot | apres correctif |
|---|---|---|---|
| statut de la demande | `ANGENOMMEN · TANKBELEG FEHLT` | **`BELEG ERHALTEN`** | `BELEG ERHALTEN` |
| pieces jointes (MA) | — | `📎 1 📎 2 📎 3` | idem |
| pieces jointes (Leitstand) | — | `📎 Beleg 1 · 2 · 3` | idem |
| `Erkannt` (MA, 2 fichiers) | — | `7,00 € (3 Tickets)`, **aucun** `.kf-ocr.warn` | — |
| `Erkannt` (MA, 3 fichiers) | — | `7,00 € (4 Tickets)` + `⚠️ 1 Datei(en) ohne lesbaren Betrag` | — |
| avertissement a la **Prüfung** | — | **ABSENT** ← le defaut | `⚠️ 1 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen: P-T55-beleg-C-unleserlich.pdf` |
| `mehrere Beträge` a la **Prüfung** | — | **ABSENT** ← le defaut | `1,20 € / 0,80 € / 2,00 €` |
| couleur de `.kf-ocr.warn` | classe non definie (bleu de `.kf-ocr`) | idem | `rgb(162,51,47)` / `rgb(247,233,231)` / `900` |

**EXPECTED_CHANGES** — statut → `beleg_erhalten` ; trois pieces attachees ;
`ocrBetrag 7,00` et 4 `ocrTickets` archives ; relance « Beleg fehlt » retiree.

**UNEXPECTED_CHANGES** — **aucun.** `belegDifferenz = 7,00 − 7,00 = 0` : pas de
`bewegung`, pas de notification de difference au MA, compte `0,00 €` avant ET
apres. Les trois autres comptes immobiles. Brut d'aout inchange. 0 erreur console.

**PREUVE MATIERE** — les trois `📎` cliques un par un, trois telechargements
descendus sur disque sous leurs noms d'origine, sha256 (16) compares aux
fichiers semes : `44ca458f8cace63a`, `3fed57aabd2f95d9`, `1ab2969d28512854` —
**IDENTIQUE** pour les trois. Trois fichiers distincts, pas le premier rendu
trois fois.

## n°244 — la Schicht annulee retiree des deux actes du Mitarbeiter

**Contexte** : `T4-MA-STORNO`, `KW 34`, `P-TEST17-STORNO`. Le `Mi 19.08` est
`STORNIERT`, le `Do 20.08` est `✓ bestätigt` — meme Baustelle, deux jours de
suite : le discriminant est le statut, pas la semaine.

### BEFORE (chunk `index-uFjM8ZXK.js`)

| point de mesure | valeur |
|---|---|
| Plan — refus | `🚫 Nicht bestätigbar: Mittwoch` |
| Check-in — cartes | **2** : `Mittwoch · P-TEST17-STORNO` **et** `Donnerstag · P-TEST17-STORNO`, toutes deux avec `📍 Ich bin vor Ort` |
| Tausch — options | **3** : `— keine bestimmte —`, **`19.08.26 · P-TEST17-STORNO · 07:00`**, `20.08.26 · P-TEST17-STORNO · 07:00` |
| Tausch — bouton, Schicht choisie | `disabled: true` + `Grund oder Schicht angeben` |
| Sol | `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · `16 OFFEN` |

### ACTION

Aucune donnee metier touchee. Deploiement du correctif n°244 (`9567acf`,
Version ID `043839b5-6003-4fcc-a239-a1d8cefb4d8f`), puis lectures d'ecran et un
differentiel A→B→A' sur le seul `<select>` du Tausch — **rien envoye**.

### AFTER (chunk `index-9eGpAGQS.js`, relu au `script[src]` avant chaque geste)

| point de mesure | valeur |
|---|---|
| Plan — refus | `🚫 Nicht bestätigbar: Mittwoch` — **inchange**, et le Mittwoch reste VISIBLE avec son `STORNIERT` |
| Check-in — cartes | **1** : `Donnerstag · P-TEST17-STORNO` seul ; **0** occurrence de « Mittwoch » |
| Tausch — options | **2** : `— keine bestimmte —`, `20.08.26 · P-TEST17-STORNO · 07:00` |
| Tausch — `TAUSCH MIT` | **69** — inchange (68 collegues + « egal ») |
| Tausch — bouton, Schicht choisie | **`disabled: false`**, message disparu (`value = "2:3:0"`) |
| Tausch — apres re-vidage | `disabled: true` + `Grund oder Schicht angeben` — l'etat A' est rendu |
| Sol | `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · `16 OFFEN` · `LOHN-GRUNDLAGE 88,00 €` |
| Comptes carburant | `dorian-hellmann −28,48 €` · `22zxqsj −0,59 €` · `T14-MA-B 0,00 €` · `T4-MA-STORNO 0,00 €` |
| Console | **0 erreur** |

### EXPECTED_CHANGES

Les deux listes du Mitarbeiter perdent le jour annule ; le jour qui a lieu
reste offert des deux cotes ; le bouton du Tausch s'ouvre enfin sur une Schicht
seule (« Grund **ODER** Schicht »).

### UNEXPECTED_CHANGES

**Aucun.** Le voisin immediat (`TAUSCH MIT`, 69 entrees) est immobile, le Plan
n'a rien perdu, la paie et les quatre comptes sont au centime du repere.

---

## n°247 — LA GARDE A VIDE LA COLONNE, PERSONNE N'EST VENU LA REMPLIR

Chunk AVANT `index-CjbboNC5.js` · chunk APRES **`index-DL6I_P48.js`**
(Version ID `6a51b6b8-b6b1-4e88-a626-7089f78a00f7`), relu au `script[src]`
AVANT le geste. Ecran : **Rentabilität je Baustelle**, vue **Jahr 2026**,
profil Administrator. Aucune donnee metier touchee — tout est en lecture.

### BEFORE (mesure de boot, avant tout correctif)

| BAUSTELLE | LOHN | **KRAFTSTOFF** | MATERIAL | **SONSTIGE** | DAVON PAUSCHAL | KOSTEN | GEWINN |
|---|---|---|---|---|---|---|---|
| P-TEST17-STORNO | 88,00 € | **0,00 €** | 0,00 € | **7,00 €** | 5847,12 € | 5942,12 € | −5942,12 € |
| T12-A | 0,00 € | **0,00 €** | 0,00 € | **6,98 €** | 0,00 € | 6,98 € | −6,98 € |
| T12-B (temoin) | 0,00 € | 0,00 € | 0,00 € | 1500,00 € | 0,00 € | 1500,00 € | −1500,00 € |
| P-TEST22 (temoin) | 165,00 € | 0,00 € | 0,00 € | 0,00 € | 5847,13 € | 6012,13 € | −6012,13 € |
| **Summe** | 253,00 € | **0,00 €** | 0,00 € | **2513,98 €** | 17541,38 € | **20308,36 €** | **−20308,36 €** |

Defizit-Analyse de `P-TEST17-STORNO`, postes tries par montant :

    Pauschal-Umlage   5847,12 €   98.4 %
    Lohn                88,00 €    1.5 %
    Sonstige Kosten      7,00 €    0.1 %
    Kraftstoff           0,00 €      0 %   median 0,00 €   Δ 0,00 €
    Material             0,00 €      0 %

7,00 € de carburant **reellement liberes** pour ce chantier (TEST 54/57,
`betragVorschlag 8,62 €` → `betragFreigegeben 7,00 €`), et la ligne qui
porte le nom « Kraftstoff » affiche zero. Capture `n247-A`.

### ACTION

Aucun geste metier. Correctif deploye, puis rechargement de la production et
relecture des memes ecrans.

`kostenSpalte(kategorie)` — point de passage unique — appele par les **trois**
sites de ventilation de `verteileKostenPositionen` : affectation directe,
`aufteilung` par pourcentage, `leistungszeitraum` au prorata des jours.

### AFTER

| BAUSTELLE | LOHN | **KRAFTSTOFF** | MATERIAL | **SONSTIGE** | DAVON PAUSCHAL | KOSTEN | GEWINN |
|---|---|---|---|---|---|---|---|
| P-TEST17-STORNO | 88,00 € | **7,00 €** | 0,00 € | **0,00 €** | 5847,12 € | 5942,12 € | −5942,12 € |
| T12-A | 0,00 € | **6,98 €** | 0,00 € | **0,00 €** | 0,00 € | 6,98 € | −6,98 € |
| T12-B (temoin) | 0,00 € | 0,00 € | 0,00 € | 1500,00 € | 0,00 € | 1500,00 € | −1500,00 € |
| P-TEST22 (temoin) | 165,00 € | 0,00 € | 0,00 € | 0,00 € | 5847,13 € | 6012,13 € | −6012,13 € |
| **Summe** | 253,00 € | **13,98 €** | 0,00 € | **2500,00 €** | 17541,38 € | **20308,36 €** | **−20308,36 €** |

Defizit-Analyse du meme chantier, apres :

    Pauschal-Umlage   5847,12 €   98.4 %
    Lohn                88,00 €    1.5 %
    Kraftstoff           7,00 €    0.1 %   median 0,00 €   Δ +7,00 €
    Material             0,00 €      0 %
    Sonstige Kosten      0,00 €      0 %

Captures `n247-B` (la table) et `n247-C` (la Defizit-Analyse).

### EXPECTED_CHANGES

1. `KRAFTSTOFF` de `P-TEST17-STORNO` : `0,00 → 7,00 €` — le montant **libere**,
   pas le `betragVorschlag` de 8,62 €. ✅
2. `SONSTIGE` du meme : `7,00 → 0,00 €`. ✅
3. `T12-A` : `0,00 → 6,98 €` en Kraftstoff, `6,98 → 0,00 €` en Sonstige. ✅
4. Somme : `KRAFTSTOFF 0,00 → 13,98 €` et `SONSTIGE 2513,98 → 2500,00 €`
   — **le meme −13,98 des deux cotes**. ✅
5. Le poste `Kraftstoff` de la Defizit-Analyse chiffre et **entre dans la
   comparaison au median** (`Δ +7,00 €`), donc dans l'analyse des leviers. ✅

### UNEXPECTED_CHANGES

**Aucun.** `KOSTEN 20308,36 €` et `GEWINN −20308,36 €` strictement immobiles,
ligne par ligne comme a la somme. Les 13 lignes, leur ordre de tri, le
`Pauschal-Umlage 17541,38 € auf 3 Baustellen … Schlüssel pro Kopf & Tag`, le
`BAUSTELLEN-PILOTAGE 🔴 0 · 🟠 0 · ⚪ 13 · 🟢 0`, les `WIRTSCHAFTS-ALARME (1)`,
le `DEFIZITÄR 0 · PROFITABEL 13` et les deux `MASSNAHMEN & HEBEL`
(`5942,12 €`, `5847,12 €`) sont identiques au mot pres. Les deux temoins a
cout NON carburant (`T12-B 1500,00 €`, `T12-D-APRES 1000,00 €`) restent en
SONSTIGE : la troisieme porte n'a pas avale les autres. Sol de campagne au
repere (`88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`, `−28,48 / −0,59 / 0,00 /
0,00`), **0 erreur console**.

---

## n°248 — BELEGVERLUST sur `T4-MA-STORNO` (18.08, `index-BuWM6pTz.js`)

**BEFORE**

```
Bandeau Leitstand : 🚨 1 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt: T4-MA-STORNO
FREIGEGEBEN — BELEG FEHLT (1)
  T4-MA-STORNO · 🛠 T12-A · 🧾 BELEG FEHLT SEIT 3 TAGEN · 14.08. 08:29
  Vorschlag 6,98 €  Freigegeben 6,98 €  Gesendet 6,98 €
  actions : [🔔 Erinnern] [🚫 Beleg verloren] [💬 Chat (0)]
MITARBEITER-KONTEN (4) : dorian-hellmann −28,48 € · 22zxqsj −0,59 €
                         T14-MA-B 0,00 € · T4-MA-STORNO 0,00 € (Verlauf 2)
BELEG ERHALTEN — PRUEFUNG (1) : T14-MA-B · 8,62 / 7,00 / 7,00 · Beleg 7,00 €
```

**ACTION**

`🚫 Beleg verloren` → motif **laisse vide** : `✓ Verlust erfassen`
mesure `disabled:true` (a `button.disabled`). Motif saisi
« P-N248 Tankstelle hat den Beleg nicht mehr — Ausdruck nicht
rekonstruierbar » → `disabled:false` (a `input.value`) → clic.

**AFTER**

```
Bandeau Leitstand : ABSENT (aucune occurrence de « Tankbeleg(e) »)
FREIGEGEBEN — BELEG FEHLT (1)          <- la carte RESTE
  T4-MA-STORNO · 🛠 T12-A · 14.08. 08:29     (plus de badge « seit 3 Tagen »)
  Vorschlag 6,98 €  Freigegeben 6,98 €  Gesendet 6,98 €
  🚫 Belegverlust erfasst · P-N248 Tankstelle hat den Beleg nicht mehr —
     Ausdruck nicht rekonstruierbar · Kraftstoff · 08:22
  « Keine Erinnerung mehr — der Beleg wird nicht weiter verfolgt.
    Ein Verlust erzeugt KEINE automatische Schuld. »
  actions : [💬 Chat (0)]                (« 🔔 Erinnern » retire)
MITARBEITER-KONTEN (4) : IDENTIQUES au centime
BELEG ERHALTEN — PRUEFUNG (1) : IDENTIQUE au centime
```

**EXPECTED_CHANGES** — les cinq lecteurs de `belegVerlust` documentes dans le
code : bandeau eteint, badge eteint, `Erinnern` retire, Verlauf affiche, carte
conservee. Tous observes.

**UNEXPECTED_CHANGES** — **aucun**. MONEY : `T4-MA-STORNO 0,00 € · Verlauf (2)`
avant et apres, les trois autres comptes intacts, les trois montants de la
carte immobiles a `6,98 €`. §4.3 l'exige explicitement (`erzeugtSchuld:false`)
et c'est mesure, pas suppose. STATUS : la phase de la transaction ne bouge pas
(`transaktionsPhase` lit `a.status`, que la perte ne touche pas) — la carte
reste donc dans « FREIGEGEBEN », ce qui est le comportement voulu : reconnaitre
une perte n'est pas l'effacer. **0 erreur console.**

**Objet P-\* cree** : aucun. L'acte porte sur une transaction de campagne
existante (`T4-MA-STORNO`, 6,98 € deja rembourses et regularises le 14.08) ;
le motif enregistre est prefixe `P-N248`. Le Belegverlust est l'issue metier
CORRECTE de cette transaction — le recu n'existe plus dans le monde — et non
un artefact a nettoyer. **Consequence a retenir** : le droit mensuel de
`T4-MA-STORNO` pour aout 2026 est desormais consomme (voir la RESERVE de
TEST 58).


## n°249 — LE TICKET RETROUVE PLUS TARD (18.08, chunks index-DqE10blv puis index-BXwscLlZ)

**BEFORE** (chunk `index-BuWM6pTz.js`, mesure de boot, AUCUN geste)
· Cote MITARBEITER, T14-MA-B -> Antraege -> Kraftstoff : `🧾 Beleg: 7,00 € 📎 1 📎 2 📎 3 · 🔍 Erkannt: 7,00 €` en lecture seule.
  Sonde DOM : `.kf-beleg` (le widget d upload) = **0**. La seule `input[type=file]` de la page est l import `.xlsx` global.
· Cote GESTIONNAIRE, Kraftstoff -> Belege & Konten -> BELEG ERHALTEN — PRUEFUNG (1) : pieces `📎 Beleg 1/2/3`,
  actions offertes = `✓ Eingabe behalten (7,00 €)` · `🔍 OCR übernehmen (7,00 €)` · `✎ Korrigieren`. Sonde DOM :
  `input[type=file]` dans `.kf-pruef` = **0**. Aucune occurrence de « nachreichen / hinzufügen / ergänz » dans la page.
· Comptes : `dorian-hellmann −28,48 € · 22zxqsj −0,59 € · T14-MA-B 0,00 € · T4-MA-STORNO 0,00 €`.

**ACTION**
· ① porte neuve « ➕ Beleg nachreichen » -> `P-N249-zweiter-beleg.pdf` + **0 €** declare -> `Nachreichen`.
· ② apres le 2e correctif (voir UNEXPECTED), meme geste une seconde fois avec le meme fichier.

**AFTER**
· MA : `📎 1 📎 2 📎 3 📎 4 📎 5`, toast `Beleg nachgereicht — danke!`, `Beleg: 7,00 €`, `Erkannt: 7,00 €`, solde `0,00 €`.
· Magasin (`state:fuelreq`, lecture seule par `window.storage.get`) : `dateien` `[goy9x7c, sangioy, x2lybwm, bqj4fup, 9lfpc1e]`,
  `belegBetrag 7`, `ocrBetrag 7`, `verbuchtDifferenz 0`, `ocrTickets` 4 -> 6.
· GESTIONNAIRE : `📎 Beleg 1..5`, `Eingabe Mitarbeiter 7,00 € = OCR gelesen 7,00 €`,
  `⚠️ 2 Datei(en) ohne lesbaren Betrag — Summe bitte selbst prüfen: P-T55-beleg-C-unleserlich.pdf · P-N249-zweiter-beleg.pdf`.
· Phases : `FREIGEGEBEN — BELEG FEHLT (1)` / `BELEG ERHALTEN — PRUEFUNG (1)` / `ABGESCHLOSSEN (0)` — **inchangees**.

**EXPECTED_CHANGES** — une piece de plus a chaque geste, sans en effacer aucune ; aucun euro deplace (0 € declare) ;
la transaction reste en Pruefung (nachreichen ne tranche rien) ; le gestionnaire apprend que le dossier a change.

**UNEXPECTED_CHANGES** — **OUI, et c est la mesure d ecran qui l a trouve.** Apres la PREMIERE passe (chunk
`index-DqE10blv.js`), l avertissement OCR du gestionnaire ne nommait plus que `P-N249-zweiter-beleg.pdf` : le doute
sur `P-T55-beleg-C-unleserlich.pdf` avait DISPARU. Cause : `ocrLuecken` a deux regimes — champ `ocrNichtGelesen`
ABSENT (Belege d avant le n°242) => il DEDUIT les trous des tickets sans montant ; champ PRESENT => il ne lit plus
que lui. Le nachreichen transformait « absent » en « present mais partiel ». **Corrige dans le meme tick** : la base
est desormais l UNION des deux regimes (deduit + mesure + nouveau), dedoublonnee par nom de fichier. Prouve a
l ecran : le second geste a **fait revenir** le doute perdu (`2 Datei(en) … P-T55-beleg-C-unleserlich.pdf ·
P-N249-zweiter-beleg.pdf`) — le Beleg ampute se repare de lui-meme au nachreichen suivant, sans reecriture manuelle
du magasin. Aucun autre ecart : sol `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`, comptes
`−28,48 / −0,59 / 0,00 / 0,00`, **0 erreur console**.

## n°250 — la photo qui manquait, et le reproche qui se lève puis revient

*18.08 · chunk `index-CeQROZBm.js` · corrélation `P-N250` · `P-TEST17-STORNO`, Kasten `17.08-23.08.26|2`*

**BEFORE (A)**
- Postfach → `📷 FOTOS` : chip `0`, « Noch keine Fotos. », `0` bouton, `0` `input[type=file]` dans la section
- `➕ DOKUMENT HINZUFÜGEN` : 3 modes ; `input[type=file]` de l'écran : `2`
- Datencenter → PRÜFUNG : `P-TEST17-STORNO 1/4` (RECHNUNGEN, TANKBELEGE, **BAUSTELLEN-FOTOS** = FEHLT) · `P-TEST22-JAHRESWECHSEL 1/4` (idem)
- Sol : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · `16 OFFEN` · comptes `−28,48 / −0,59 / 0,00 / 0,00`

**ACTION**
1. 4ᵉ mode `📷 Foto` → note `P-N250 Zustand bei Ankunft` → dépôt de `P-N250-zustand-bei-ankunft.png`
2. `🗑 entfernen` → **Abbrechen** (contre-épreuve)
3. `🗑 entfernen` → **OK, löschen**

**AFTER (B, après 1)**
- `📷 FOTOS` : chip **`1`**, vignette + nom + note + `👤 Administrator` + `🗑 entfernen`
- Datencenter : ligne neuve `📷 Baustellen-Fotos · P-N250-zustand-bei-ankunft.png · P-TEST17-STORNO · 18.08.26 · Administrator`
- PRÜFUNG : `P-TEST17-STORNO` **`2/4`**, `📷 BAUSTELLEN-FOTOS: FEHLT` **absent**

**EXPECTED_CHANGES** — exactement trois, toutes vérifiées :
`state:baustellenfotos[<kasten>]` `0 → 1` · un document `kategorie:"foto"` de plus au Datencenter · la quote §12.2 de CE chantier `1/4 → 2/4` avec la seule ligne `foto` qui change d'état.

**UNEXPECTED_CHANGES** — aucune :
`🧾 RECHNUNGEN: FEHLT` et `⛽ TANKBELEGE: FEHLT` **conservés** sur le même chantier (le nouveau canal n'avale pas les autres manques) · témoin `P-TEST22-JAHRESWECHSEL` **immobile à `1/4`** avec ses trois `FEHLT` · **Abbrechen n'écrit rien** (chip reste `1`) · MONEY/TIME intacts : sol identique au centime · `0` erreur console.

**A' (après 3)** — `📷 FOTOS` `0` / « Noch keine Fotos. » · PRÜFUNG `P-TEST17-STORNO 1/4` avec `📷 BAUSTELLEN-FOTOS: FEHLT` de retour et l'ordre de tri du boot · `P-N250` absent de toute la page · sol inchangé. **Production rendue à l'identique — aucun objet `P-*` résiduel.**

---

## n°252 — différentiel A → B à HORLOGE IDENTIQUE

Le fait mesuré ne dépend pas d'une donnée mais de l'heure : la condition qu'on retourne
n'est donc pas l'état de l'application, c'est **le code servi**. Les deux mesures sont
prises à la MÊME heure simulée (00:30 locale, `2026-08-18`), sous la même session.

**BEFORE (A)** — chunk `index-Cs6x6Yyt.js`
```
horloge page      : Tue Aug 18 2026 00:30:00 GMT+0200
ancienne formule  : new Date().toISOString().slice(0,10) = 2026-08-17
jour local réel   : 2026-08-18
Fahrgemeinschaft  · input[type=date]           = 2026-08-17   ✗
Unterkunft/Verträge · form.von                 = 2026-08-17   ✗
```

**ACTION** — correctif n°252 (`heuteIso`/`heuteMonat`), build, `npm run deploy`
(Version ID `abb354e6-35a8-496e-a1fe-2ead9276d8ab`), chunk `index-C3RR-e-o.js` relu au
`script[src]`.

**AFTER (B)** — chunk `index-C3RR-e-o.js`, **même horloge simulée**
```
horloge page      : Tue Aug 18 2026 00:30:09 GMT+0200
ancienne formule  : 2026-08-17   ← inchangée : la preuve que l'instant est le même
Fahrgemeinschaft  · input[type=date]           = 2026-08-18   ✓
Unterkunft/Verträge · form.von                 = 2026-08-18   ✓
```

**A′ — horloge rendue (11:59 réelle)** : shim retiré, rechargement complet, profil
Administrator. Fahrgemeinschaft = `2026-08-18` (jour local = jour UTC à cette heure :
l'ancienne formule y tombait juste, ce qui est exactement pourquoi le défaut a survécu
si longtemps).

**EXPECTED_CHANGES** : les valeurs par défaut de date passent de la veille au jour local
dans la fenêtre 00:00–02:00. Rien d'autre.

**UNEXPECTED_CHANGES** : **aucun**. Sol identique au centime —
`LOHN-GRUNDLAGE AUGUST 2026 Summe 3 · 19:00 · 88,00 € · – · 88,00 €`,
`MONATSABSCHLUSS — August 2026 · 16 OFFEN`,
`KONTEN — SALDEN & AUFRECHNUNG (4)` = `dorian-hellmann −28,48 € · 22zxqsj −0,59 € ·
T14-MA-B 0,00 € · T4-MA-STORNO 0,00 €`, badges de navigation `PLANUNG 6 · Kraftstoff 1 ·
Leistungsnachweise 5 · KOMMUNIKATION 4 · Bestätigungen 2 · Mitteilungen 1 · Anträge 1`.
**0 erreur console**, **705/706 requêtes en `200`, aucune `4xx/5xx`** sur
`/rest/v1/`, `/storage/v1/`, `/auth/v1/`.

**Aucun objet `P-*` créé** : les deux écrans mesurés sont des valeurs par défaut de
formulaire, lues sans jamais valider. La production est rendue à l'identique.

## n°253 — le contrat d'une Unterkunft, A → B → A' (18.08, aucune donnée métier hors le contrat P-*)

**BEFORE (A)** — `index-C3RR-e-o.js`, avant tout geste
`KPI VERTRÄGE: FRIST IM BLICK = 0` · `FRISTEN (8)` · `MIETE GESAMT 2300,00 €` ·
`LEERSTAND 2300,00 €` · `OPTIMIERUNG (7)` · onglet 📄 `VERTRÄGE (0)` ·
carte P-TEST49 : pas de chip €/Monat, `📄 Vertrag 2027-02-01 → 2027-03-31`.

**ACTION** — création par l'écran d'un Vertrag P-* sur P-TEST49
(`P-N253-VERMIETER`, `2026-08-18 → 2026-09-30`, `1,00 €`, Kündigungsfrist vide).

**AFTER (B)**
`KPI = 1` · `FRISTEN (10)` · carte P-TEST49 : **`1,00 €/MONAT · 1,00 € JE KOPF`**
au-dessus de **`📄 Vertrag 2027-02-01 → 2027-03-31`**.

**EXPECTED_CHANGES** — KPI `0 → 1` (le KPI lit la collection) ; `VERTRÄGE (0) → (1)`.

**UNEXPECTED_CHANGES — et c'est le défaut :**
1. la carte affiche le **prix** d'un engagement et la **période** d'un autre ;
2. le panneau imprime **deux** `VERTRAG ENDET` de deux plumes différentes
   (`— endet in 43 Tagen` depuis la collection, `: Vertrag endet in 28 Tagen` depuis
   la fiche) : deux gabarits de phrase pour un même fait, dans un même panneau ;
3. `MIETE GESAMT` reste `2300,00 €` alors que le panneau facture `1,00 €/Monat` à
   P-TEST49 — parce que `sollKostenMonat` sonde le **15 du mois** (le contrat commence
   le 18) tandis que `verschwendung` sonde **aujourd'hui**. Convention d'échantillonnage
   assumée, **notée mais non fondue** dans ce défaut : c'est un autre fait.

**AFTER FIX** — `index-BzHGVGly.js`, contrat toujours actif :
carte P-TEST49 `1,00 €/MONAT · 1,00 € JE KOPF` · **`📄 Vertrag 2026-08-18 → 2026-09-30`** ;
`FRISTEN (10)` avec **une seule** ligne par maison ; les trois maisons sans contrat
identiques au centime ; `MIETE GESAMT 2300,00 €`.

**RESTORE (A')** — `⏹ Vertrag beenden` (motif obligatoire donné) :
`KPI = 0` · `FRISTEN (8)` · `MIETE GESAMT 2300,00 €` · carte P-TEST49 sans chip
€/Monat et `📄 Vertrag 2027-02-01 → 2027-03-31`. **Identique à A, chiffre par chiffre.**

---

## RETEST P2 — revalidation après le n°253 · le Statistiker suit le contrat

**Chunk** `index-BzHGVGly.js` · **correlation** `P-N254-RETEST-VERMIETER` ·
invariants touchés : **SINGLE_SOURCE**, **MONEY**.

**BEFORE (A)** — aucun contrat actif dans la collection.
Amont (Unterkunft) : `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · KPI `0` ·
`FRISTEN (8)` · `FRIST-NAH 1500,00 € offen — 2026-06, 2026-07, 2026-08` ·
`LEER-OHNE-BAUSTELLE 800,00 € — 2026-08` · `TEILBELEGT 1000,00 € — 2026-08`.
Aval (Statistiker) : **5** positions `unterkunft` = `800 + 500 + 1000 + 500 + 500` =
`3300,00 €` ; `T12-B 1500,00 €` · `T12-D-APRES 1000,00 €` ·
`Summe SONSTIGE 2500,00 €` · `Summe KOSTEN 20308,36 €` · `Umlage 17541,38 €`.

**ACTION** — création par l'écran d'un contrat P-* sur `P-TEST51-FRIST-NAH` :
`1,00 €/MONAT`, `2026-06-01 → 2026-07-31`. Le terme s'arrête avant le mois courant et
le loyer contredit la fiche : les deux autorités du n°253 mises en désaccord exprès.

**AFTER (B)**
Amont : `MIETE GESAMT 1800,00 €` (`−500`) · `LEERSTAND 1800,00 €` · KPI `0 · 1 abgelaufen` ·
`FRISTEN (6)` · **`FRIST-NAH 2,00 € offen — 2026-06, 2026-07`**.
Aval : **4** positions — `FRIST-NAH · 2026-08` **disparue**, `2026-07` et `2026-06` à
**`1,00 €`** ; `T12-B 1500,00 € → 2,00 €` · `Summe SONSTIGE 1002,00 €` ·
`Summe KOSTEN 18810,36 €`.

**EXPECTED_CHANGES** — le jeu de mois et le montant du seul logement sous contrat, aux
deux écrans, dans le même sens et pour le même montant.
`Δ KOSTEN = 20308,36 − 18810,36 = 1498,00 € = 1500,00 − 2,00` : **MONEY tient**, l'euro
retiré à `T12-B` n'a reparu nulle part ailleurs.
`amont 2,00 € == aval 1,00 + 1,00` : **SINGLE_SOURCE tient**, un fait, une autorité.

**UNEXPECTED_CHANGES** — **aucun**. Témoins immobiles : `LEER-OHNE-BAUSTELLE 800,00 €`,
`TEILBELEGT 1000,00 €`, `T12-D-APRES 1000,00 €`, `T12-A 6,98 €`, `LOHN 253,00 €`,
`KRAFTSTOFF 13,98 €`, `Pauschal-Umlage 17541,38 €`, `Lohn-Monat Summe 3 · 19:00 · 88,00 €`.

**RESTORE (A')** — `⏹ Vertrag beenden`, motif obligatoire donné (sonde `prompt`/`confirm`
armée AVANT le geste : **restée vide**, le bouton `Beenden` naît `disabled`).
Amont et aval **identiques à A, chiffre par chiffre** : `2300,00 €` · KPI `0` ·
`FRISTEN (8)` · 5 positions · `Summe KOSTEN 20308,36 €`.
**0 erreur console · 3067/3067 `/rest/v1/` en `200`.**


---

## n°255 — A → B → (correctif) → B' → A' : UNE RÈGLE, DEUX ÉCRANS

**Objet muté** : `state:unterkunft_regeln`, champ `vertragWarnTage`. **Aucun objet
métier créé, aucun objet P-\* ajouté** — la seule écriture de production de ce tick est
un réglage, fait et défait par la porte du produit (`⚙ REGELN → ✏ Regeln ändern →
Speichern`, tracé `regeln_geaendert` par le dépôt).

### BEFORE (A) — chunk `index-0WhD2wZH.js`, règle `60`

| où | ce qui est écrit |
|---|---|
| Verträge ▸ ⚙ REGELN | `📏 Bedarf ab Entfernung: fern` · `📉 Warnung unterbelegt unter: 50 %` · `⏰ Vertragswarnung Tage vorher: 60` |
| Übersicht — KPI | `KAPAZITÄT 1/14 · 13 frei` · `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · `VERTRÄGE: FRIST IM BLICK 0` |
| Übersicht — panneau | `FRISTEN (8)`, dont **une seule** ligne `VERTRAG ENDET` : `P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15)` ; `UNTERBELEGT P-TEST51-TEILBELEGT: 1/4 belegt — 1000,00 € je Kopf · 750,00 €/Monat für 3 leere Plätze` |
| Wochenplan ▸ Do 20.08 ▸ colonne 🏠 `T14-MA-B` | `🏠 P-TEST51-TEILBELEGT · Marktplatz 1, 67059 Ludwigshafen · Zeitraum: 2026-08-01 – 2026-12-31 · Baustelle: T12-D-APRES · Vertragsende: 2026-12-31 · ⚠ Unterkunft gehört zu einer anderen Baustelle` |
| Wochenplan ▸ Planungsqualität | `Optimierbar 0/6` · `Unterkunft-Fälle 0` · `2× NICHT BEURTEILBAR` · `Plan/Ist 1/6 gemessen` |

### ACTION — `vertragWarnTage : 60 → 140` (une seule frappe, un seul Speichern)

### AFTER (B) — même chunk, avant tout correctif

`EXPECTED_CHANGES` — l'Übersicht doit annoncer les termes désormais dans la fenêtre :
✅ `FRISTEN (8) → (10)`, deux lignes neuves — `P-TEST51-LEER-OHNE-BAUSTELLE: Vertrag endet
in 135 Tagen (2026-12-31)` et `P-TEST51-TEILBELEGT: Vertrag endet in 135 Tagen
(2026-12-31)`. La ligne des 28 jours est inchangée.

`UNEXPECTED_CHANGES` — **aucun**. `MIETE GESAMT 2300,00 €`, `LEERSTAND 2300,00 €`,
`KAPAZITÄT 1/14`, `FRIST IM BLICK 0`, `UNTERBELEGT … 750,00 €/Monat` : immobiles.
**Une fenêtre d'alerte ne déplace pas un euro** — MONEY tient.

`CHANGE QUI AURAIT DÛ SE PRODUIRE ET NE S'EST PAS PRODUIT` — **c'est le défaut** : la
colonne 🏠 de `T14-MA-B`, même maison, même jour, rend **exactement la même chaîne qu'en
A**, sans `⚠ Vertrag endet in 135 Tagen`.

### AFTER (B') — chunk `index-DXCfsFb7.js`, règle toujours `140`

Colonne 🏠 : `… Vertragsende: 2026-12-31 · ⚠ Unterkunft gehört zu einer anderen Baustelle
· **⚠ Vertrag endet in 135 Tagen**`. Amont `135` = aval `135`.
Témoin voisin `T4-MA-STORNO` : `Adresse prüfen — Bedarf unklar`, inchangé.
Übersicht : `FRISTEN (10)` et les deux lignes de 135 jours, inchangées par le correctif.
Planungsqualité re-mesurée sur le nouveau chunk : `0/6` · `0` · `2×` — identiques.

### RESTORE (A') — `vertragWarnTage : 140 → 60`

Les deux écrans se taisent **ensemble** : Übersicht `FRISTEN (8)` avec la seule ligne des
28 jours ; colonne 🏠 sans avertissement de terme, **identique au caractère près à A**.
KPI `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · `FRIST IM BLICK 0` ·
`UNTERBELEGT … 1000,00 € je Kopf · 750,00 €/Monat`.
Sol `Lohn-Monat Summe 3 · 19:00 · 88,00 €`.
**0 erreur console · 0 réponse 4xx/5xx sur `/rest/v1/`** (189 requêtes au relevé final).

---

## RETEST P2 après le n°255 — `warnAuslastung` : 50 % → 20 % → 25 % → 50 %

Chunk `index-DXCfsFb7.js` aux quatre états (aucun code changé, aucun déploiement).
Écran : `Unterkunft ▸ 📊 Übersicht` ; levier : `Unterkunft ▸ 📄 Verträge ▸ ⚙ REGELN`.
Objet observable unique en production : `P-TEST51-TEILBELEGT`, **1/4 = 25 %**.

### BEFORE (A) — `📉 Warnung unterbelegt unter: 50 %`

`OPTIMIERUNG (7)` dont `UNTERBELEGT · P-TEST51-TEILBELEGT: 1/4 belegt (25 %)`.
`KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (8)` dont `UNTERBELEGT · P-TEST51-TEILBELEGT:
1/4 belegt — 1000,00 € je Kopf · 750,00 €/Monat für 3 leere Plätze`.
`KAPAZITÄT 1/14 · 13 frei · 7.14 %` · `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` ·
`FRIST IM BLICK 0` · `BIS ZU 1000,00 €/MONAT`.

### ACTION — un seul champ, trois écritures

`⚙ REGELN ▸ ✏ Regeln ändern ▸ WARNUNG UNTERBELEGT UNTER (0–1)` : `0.5 → 0.2`, `Speichern`
(le panneau relit `20 %`) ; puis `0.25` (`25 %`) ; puis `0.5` (`50 %`).
`VERTRAGSWARNUNG TAGE VORHER` **jamais touché** — relu `60` avant et après chaque écriture.

### AFTER (B) — `20 %`

`OPTIMIERUNG (6)` · `FRISTEN (7)` · **`UNTERBELEGT` absent de tout l'écran** (0 occurrence).

### AFTER (B2) — `25 %`, la borne exacte

`OPTIMIERUNG (6)` · `FRISTEN (7)` · **`UNTERBELEGT` toujours absent des deux**.
`25 % < 25 %` est faux **des deux côtés** : même seuil, **même opérateur strict**.

### RESTORE (A') — `50 %`

`OPTIMIERUNG (7)` · `FRISTEN (8)` · les **deux** lignes `UNTERBELEGT` revenues, avec leurs
textes exacts de A (`1/4 belegt (25 %)` et `1000,00 € je Kopf · 750,00 €/Monat für 3 leere
Plätze`). Écran **identique au caractère près à A**.

### EXPECTED_CHANGES

La seule ligne dont l'apparition dépend du seuil, dans les **deux** panneaux à la fois.

### UNEXPECTED_CHANGES

**Aucun.** `MIETE GESAMT 2300,00 €`, `LEERSTAND 2300,00 €`, `KAPAZITÄT 1/14 · 13 frei ·
7.14 %`, `FRIST IM BLICK 0`, `BIS ZU 1000,00 €/MONAT`, les 3 `ZUSAMMENLEGEN?`, les 3
`KRITISCH LEER`, `VERTRAG ENDET … 28 Tagen (2026-09-15)` : identiques aux quatre états.
Les 4 cartes de `🏠 Unterkünfte` : identiques en A et en B.
**0 erreur console · 0 réponse 4xx/5xx sur `/rest/v1/`** (1 040 requêtes au relevé final).

## n°256 — le KPI ne comptait qu'une moitié du fait (18.08)

Écran : `Unterkunft ▸ 📊 Übersicht`. Chunk **`index-DUeums3w.js`**
(Version ID `b044c557-9700-412c-8a86-fdbdc972ab1e`), vérifié au `script[src]`
AVANT tout geste. Levier : la porte du produit `📄 Verträge & Zahlungen ▸
⚙ REGELN ▸ ✏ Regeln ändern ▸ ⏰ Vertragswarnung Tage vorher`.

**BEFORE (avant correctif, chunk `index-DXCfsFb7.js`)**
- KPI `VERTRÄGE: FRIST IM BLICK` = **0**
- panneau `KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (8)`, dont
  `VERTRAG ENDET · P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15)`
- fiche 🏠 de la même maison : `AKTIV` · `📄 Vertrag 2026-06-01 → 2026-09-15`
- onglet 📄 : les **trois** Verträge sont `BEENDET` (bis `2026-08-18`)

**ACTION** — correctif n°256 déployé, puis la fenêtre réglée en quatre états.

**AFTER**

| état | fenêtre | KPI | panneau | ligne `VERTRAG ENDET` |
|---|---|---|---|---|
| A  | `60` (trouvé) | **1** | `FRISTEN (8)` | présente (28 Tagen · 2026-09-15) |
| B  | `27`          | **0** | `FRISTEN (7)` | **absente** |
| C  | `28` (borne)  | **1** | `FRISTEN (8)` | présente |
| A′ | `60` (rendu)  | **1** | `FRISTEN (8)` | présente |

**EXPECTED_CHANGES** — le KPI suit désormais la même frontière que le panneau :
ils entrent et sortent ENSEMBLE, et la borne `28` (le terme exact) est DEDANS
des deux côtés ⇒ même nombre **et** même comparaison `≤` inclusive.

**UNEXPECTED_CHANGES** — aucun. Immobiles aux quatre états :
`KAPAZITÄT GESAMT 1/14 · 13 frei · 7.14 % genutzt · 92.86 % leer`,
`MIETE GESAMT / MONAT 2300,00 €`, `LEERSTAND (BEZAHLT, UNBEWOHNT) 2300,00 €`,
`OPTIMIERUNG (7)` (3× `ZUSAMMENLEGEN?`, 3× `KRITISCH LEER`,
`UNTERBELEGT · P-TEST51-TEILBELEGT 1/4 belegt (25 %)`), et les 7 autres lignes
du panneau au caractère près. **Le panneau n'a gagné AUCUNE ligne** : le
correctif touche le compteur, pas l'affichage — la moitié « fiche » y était
déjà écrite par `verschwendung`.

**Console : 0 erreur.** **Réseau : 1 241 requêtes `/rest/v1/`, toutes `200`**
(aucune 4xx/5xx). Réglage rendu à sa valeur trouvée (`60`), les deux autres
règles jamais touchées (`fern`, `50 %`).

**Note de geste** — le premier `fill` a visé `KAUTION €` (les six `input
[type=number]` de l'onglet incluent le formulaire « + Neuer Vertrag »).
Détecté par relecture des `input.value` AVANT toute sauvegarde, champ remis à
vide, aucune écriture en production. Le piège « vérifier la cible réelle »
vaut aussi pour un `nth=` de sélecteur.

## MIGRATIONS DU 18.08 — QUATRE ONT TOUCHÉ LA PRODUCTION, VÉRIFIÉES UNE PAR UNE

**CE QUI S'EST PASSÉ, ET POURQUOI CE TICK EST UNE VÉRIFICATION.** Le superviseur
a ouvert la porte à `16:23:46` et a conclu `ECHEC_MIGRATION` (exit 7). Le statut
est trompeur : le journal
(`%LOCALAPPDATA%\JosanMarathon\runtime\MIGRATIONS.log`, l. 47-60) montre que
**quatre migrations ont bel et bien été écrites en production** avant l'échec de
la cinquième — dont **deux touchent les droits de `app_state`**, la table où vit
TOUT l'état de l'app. Aucun drapeau `MIGRATION-FRAICHE` n'a donc été posé, et
personne n'aurait vérifié. S'arrêter au statut, c'était refaire l'erreur de
juillet : croire une mécanique au lieu de regarder l'écran.

**PHOTO D'AVANT — gratuite, et c'est une chance.** L'onglet partagé était encore
chargé de la session du worker précédent (dernier rendu `16:23:12`), soit
**43 secondes avant** la première migration. Ses valeurs sont donc l'état
pré-migration réel, pas une reconstitution :
`✓ 2/3 bestätigt · 22:30 h` · `🕒 30:00 h geplant · Lohn ≈ 256,75 €` ·
`Benachrichtigungen (72)` · `Entfernungs-Matrix 23 / 23` · `44× ohne Startadresse` ·
`Optimierbar 0 / 6` · `Unterkunft-Fälle 0 · 2× nicht beurteilbar` ·
`Plan / Ist 1 / 6 gemessen · 1 / 5 Achsen`.
Capture : `migration-18-08-A-avant-reload-wochenplan.jpeg`.

### ① `20260806000000_app_state_version_cas.sql` — colonne `version` sur `app_state`

| objet touché | consommateur | écran | mesure |
|---|---|---|---|
| `app_state.version` (bigint not null default 0) | `src/supabase.js` `window.storage.get/set` → **tout écran** | Wochenplan, Unterkunft, Lohn-Monat, Mein Konto | **185 / 185** lectures `app_state` partent en `select=value,version` — **0 repli** sur l'ancien `select=value` |

La colonne n'est pas seulement présente : le client l'a **constatée et adoptée**
(`versionSpalteDa = true`), sur toutes les lectures sans exception.

### ② `20260807000000_app_state_rls.sql` — RLS + `revoke … from anon`

| objet touché | consommateur | écran | mesure |
|---|---|---|---|
| `app_state` : RLS activée, policies `app_state_lesen` / `_einfuegen` / `_aendern` (`to authenticated`), droits retirés à `anon` | tout écran | rechargement complet + 4 Bereiche | **187 requêtes `/rest/v1/`, toutes `200`** · **0 erreur console** |

Et la RLS passe **pour la bonne raison** : le JWT de la session porte
`role: "authenticated"`, `aud: "authenticated"`, non expiré — ce n'est donc pas
une RLS inerte qui laisse tout passer, c'est la session qui satisfait la policy.

### ③ + ④ `rolle_unterkunft_fg_pm` et `rolle_zuordnung_drei_neue`

| objet touché | consommateur | écran | mesure |
|---|---|---|---|
| enum `public.rolle` + 3 valeurs · `profiles.rolle` (rattrapage) | `AuthGate.jsx` l. 133/149 (`role, drole, droles, aktiv`) ; l'éditeur de rôles via `callAdmin({action:"setDroles"})` | **Mein Konto ▸ TEAM & ROLLEN** | **aucun « Unbekannte Rolle »** — le symptôme exact que ③ devait éteindre. Les trois profils s'affichent : **🏠 UNTERKUNFT · 🚗 FAHRGEMEINSCHAFT · 📐 PROJEKTMANAGER**, sur le compte (14 profils) **et** dans la liste d'invitation. `profiles` : 2 requêtes, `200`/`200` |

**Ce que ④ ne pouvait pas changer à l'écran, et il faut le dire** : l'app cliente
ne lit jamais `profiles.rolle` — elle lit `role`, `drole`, `droles`, `aktiv`
(seuls appels : `AuthGate.jsx`). `rolle` est la colonne **serveur**, consommée
par `authorize()` dans les policies. Comme ⑤ a été annulée, les policies de
`app_state` restent `using (true)` : **l'effet applicatif de ④ est nul par
construction aujourd'hui**. Ce n'est pas un trou de vérification, c'est la
topologie — et c'est écrit ici pour qu'on ne cherche pas un effet qui n'existe pas.

### LA PREUVE D'ÉCRITURE — une seule requête tranche ① et ②

L'écran seul ne prouve RIEN ici : `sSet` met à jour le miroir local **même quand
le réseau refuse** (file hors-ligne, `storage.js` l. 156-163). Un « 27 » affiché
pouvait donc être un mensonge. Geste joué par la porte du produit
(Unterkunft ▸ Verträge ▸ `✏ Regeln ändern`), cible relue en `input.value` avant
chaque sauvegarde (`VERTRAGSWARNUNG TAGE VORHER` — le piège `nth=` du n°256 ne
s'est pas refermé) :

```
[PATCH] app_state?key=eq.state%3Aunterkunft_regeln&version=eq.8&select=version => [200]
```

Une requête, deux migrations prouvées **vivantes sur une écriture réelle** :
`version=eq.8` est le compare-and-swap de ① (prédicat construit sur la colonne
née à 16:23:55) ; le `200` avec `select=version` rendu est la policy UPDATE **et**
la policy SELECT de ② accordées à `authenticated`.

**A → B → A′, chaque état constaté APRÈS rechargement complet** (donc relu depuis
la table, jamais depuis le miroir) :

| état | `Vertragswarnung` | `VERTRÄGE: FRIST IM BLICK` | ligne du panneau |
|---|---|---|---|
| A (sol trouvé) | `60` | **1** | `VERTRAG ENDET · P-TEST51-FRIST-NAH … 28 Tagen (2026-09-15)` |
| B (écrit) | `27` | **0** | **disparue** |
| A′ (rendu) | `60` | **1** | **revenue, à l'identique** |

C'est exactement le différentiel du n°256 rejoué à travers la base : le correctif
du tick précédent a survécu aux quatre migrations.

### INVARIANTS — aucun euro, aucune heure n'a bougé

| invariant | témoin | avant | après |
|---|---|---|---|
| MONEY | `MIETE GESAMT / MONAT` | `2300,00 €` | `2300,00 €` |
| MONEY | `LEERSTAND (BEZAHLT, UNBEWOHNT)` | `2300,00 €` | `2300,00 €` |
| MONEY | Wochenplan `Lohn ≈` | `256,75 €` | `256,75 €` |
| MONEY | Lohn-Monat août `Summe` | `88,00 €` | `88,00 €` (3 Einsätze, brutto `88,00 €`) |
| TIME | `bestätigt` | `2/3 · 22:30 h` | `2/3 · 22:30 h` |
| TIME | Lohn-Monat `NETTO H` | — | `19:00` (`15:00` + `0:00` + `4:00`) |
| — | `KAPAZITÄT GESAMT` | `1/14 · 13 frei · 7.14 %` | `1/14 · 13 frei · 7.14 % · 92.86 % leer` |
| — | `OPTIMIERUNG` | `(7) · bis zu 1000,00 €/Monat` | `(7) · bis zu 1000,00 €/Monat` |

La paie se lit encore : ⑤ ayant été annulée, `app_state_lesen` reste
`using (true)` — les clés `state:lohn*` répondent comme avant. Constaté, pas déduit.

### ⑤ `20260813120000_app_state_lohn_rollen.sql` — REFUSÉE, ET CE N'EST PAS SA FAUTE

Erreur rendue :
`42P01: relation "public.app_state_ist_lohn" does not exist`,
`QUERY: select count(*) from public."app_state_ist_lohn"`,
`CONTEXT: PL/pgSQL function inline_code_block line 6`.

Ce `select count(*)` **n'est pas dans le fichier de migration** — le fichier ne
contient aucun bloc `DO`. Il vient de la **vérification des droits de la porte**
(`migration-supabase.ps1`, ligne de journal « migration sensible aux droits →
verification du role applicatif sur : app_state_ist_lohn, app_state_lesbar,
app_state »). La porte extrait les identifiants du SQL et les interroge **comme
des tables** ; or `app_state_ist_lohn` et `app_state_lesbar` sont des
**FONCTIONS**. Le rejeu en mémoire était vert (l. 43) : le SQL de la migration
est sain, c'est le contrôle d'après qui se trompe d'objet — et il a fait annuler
un fichier correct. Forme **(i) une porte de trop**.

Conséquence à ne pas perdre de vue : la faille que ⑤ devait fermer — **toute
session connectée lit `state:lohn`** — est TOUJOURS OUVERTE en production.
Portée en `P0` dans RETEST-QUEUE. La porte appartient au superviseur : constaté
et documenté, **aucun contournement inventé**, aucune autre route vers la base.

---

## 18.08 16:44 — ⑤ EST PASSÉE : LA PAIE SE FERME, ET RIEN NE S'ÉTEINT

La porte a été réparée entre les deux ticks (`8e1dd1c` — ne sonder que ce qui est
une **relation**, Postgres en juge). Journal `MIGRATIONS.log` l. 61-76 :
`EN ATTENTE : 1` → `application de 20260813120000_app_state_lohn_rollen.sql…` →
`OK` à `16:44:40` → **« 1 migration(s) appliquee(s). Aucune ligne perdue »**
(photo avant : 75 tables sur 75, 4857 lignes). Drapeau `MIGRATION-FRAICHE` posé
`16:44:43`. Ce tick **est** la vérification ; le curseur TEST 59 n'a pas bougé.

### CE QUE LA MIGRATION TOUCHE, OBJET PAR OBJET

| objet | nature | effet |
|---|---|---|
| `public.role_permissions` | table | +3 lignes : `lohn`, `geschaeftsfuehrung`, `administrator` → `lohn.select` |
| `public.app_state_ist_lohn(text)` | fonction (neuve) | nomme les clés de paie : `like 'state:lohn%'` **ou** `in (state:nachweis, state:buero, state:buerokonfig, state:bueroabschluss, state:lohnklaerung)` |
| `public.app_state_lesbar(text)` | fonction (neuve, `security definer`) | `si clé de paie → authorize('lohn.select') ; sinon → true` |
| `app_state_lesen` (SELECT) | policy remplacée | `using (app_state_lesbar(key))` — avant : `using (true)` |
| `app_state_aendern` (UPDATE) | policy remplacée | `using` + `with check` sur la même fonction |
| `app_state_einfuegen` (INSERT) | policy remplacée | `with check` sur la même fonction |

Deux tables touchées : **`app_state`** (tout l'état de l'app y vit) et
**`role_permissions`** (aucun consommateur client — `grep role_permissions src/`
= 0 ; son seul lecteur est `authorize()` dans la base, donc sa preuve est
**indirecte et à l'écran** : voir le paragraphe « pourquoi ça passe »).

### LES ÉCRANS, UN PAR UN — clé → écran → valeurs citées

Session : compte Disposition, `Mein Konto` annonce 14 profils dont Administrator ·
Lohnbuchhaltung · Geschäftsführung. Build chargé `index-DUeums3w.js` (inchangé).
Toutes les lectures ci-dessous ont eu lieu **après rechargement complet**.

| clé fermée | écran ouvert | ce qui s'affiche (relevé) |
|---|---|---|
| `state:lohn` + `state:lohnkonfig` | Lohn (automatisch) ▸ **Lohn-Monat** août 2026 | `Summe 3 · 19:00 · 88,00 € · 88,00 € · −6,98 € · 81,02 €` ; lignes `T14-MA-B 2× OHNE SATZ 15:00 0,00 €`, `T14-MA-C 0:00`, `T4-MA-STORNO 4:00 88,00 €` ; Prüfassistent `88,00 € Brutto gesamt · 19 h · 4 SCHWERE PUNKTE` |
| `state:lohnkonfig` | ▸ **Konditionen** | valeurs de champ (pas d'innerText) : `NZ 25` · `SZ 50` · `FZ 125` · ÜZ vide=Standard ; 7 Vertragsarten portent `ABWEICHEND` ; `Ausfall (bezahlt): Zuschläge einrechnen` cochée |
| `state:nachweis` | ▸ **Nachweis** · T4-MA-STORNO · août | `Teilzeit 80 h` ; `Do 20.08. · 100 SI · 07:00-15:00 · Pause 0,5 · 7,5` ; `Grundlohn 7,5 × 15,00 € = 112,50 €` ; `100–SI 7,5 × 7,00 € = 52,50 €` ; **`Lohnkosten-Gesamt 165,00 €`** ; AZK `Soll 80 / Ist 7,5 / Abbau 72,5 / NEU −72,5` |
| `state:buero` + `state:buerokonfig` | ▸ **Büro** août | 3 lignes : `2026-08-03 T14-MA-B 6 ✓ADMIN`, `2026-08-10 T4-MA-STORNO 4 ✓ADMIN`, `2026-08-26 ⚠UNBEKANNT·22ZXQSJ 7,5 ✓ADMIN` ; Ventilation `T14-MA-B FIX 15 h/0,00 € · 6 h/3000,00 € · Soll 168`, `T4-MA-STORNO 4 h/88,00 € · 4 h/60,00 €`, `UNBEKANNT 7,5 h/135,00 €` |
| `state:lohnklaerung` | ▸ **Klärung** août | `FÜR LOHN FREIGEGEBEN · 3` ; 3 candidats nommés (`T4-MA-STORNO 06.08 T14-BAU-PRAESENZ`, `Dorian Hellmann 16.08 T10-BAU-CONFIRM`, `T14-MA-C 23.08 T18-BAU-NACH-KRANK`) |
| `state:lohnabschluss` | ▸ **Monatsabschluss** août | `16 OFFEN` (`4 · ✓ · ✓ · 6 · ✓ · 6`) — **non discriminant**, voir RÉSERVE (b) |

Un écran vide après migration serait un défaut, pas un creux : **aucun ne l'est**.

### POURQUOI ÇA PASSE — et pourquoi c'est la preuve de l'insertion

Jeton de la session : `role: authenticated`, **`user_role: administrator`**,
`user_roles` **absent** (jeton émis avant que le compte porte ses `droles`).
`authorize('lohn.select')` accorde donc par `jwt_rolle()` — **à condition que la
ligne `('administrator','lohn.select')` existe**. Elle n'existait pas avant :
« les 51 permissions de `role_permissions` n'en portaient aucune » (§1 du
fichier). Si l'insertion avait manqué, `app_state_lesbar` aurait rendu `false` et
les six écrans ci-dessus seraient **vides**. Ils sont pleins : l'insertion dans
`role_permissions` est prouvée **par l'écran**, sans jamais interroger la table.

### ÉCRITURE — A → B → A′ sur une clé fermée (`state:buero`)

Les policies UPDATE/INSERT ont changé aussi : lire sans écrire n'aurait rien prouvé.

| état | geste | écran | table |
|---|---|---|---|
| **A** | — | 3 lignes ; Ventilation `T4-MA-STORNO · Büro 4 h · 60,00 €` | — |
| **B** | `🕐 Büro-Tag erfassen` : `2026-08-18 · T4-MA-STORNO · 1 h · P-N257-RLS-SCHREIBPROBE` | 4ème ligne rendue, `Validieren` en attente ; Ventilation `4+1` h, **`60,00 €` inchangé** (seules les heures validées comptent) | **rechargement complet → la ligne est toujours là** : l'écriture a atteint la table, pas le miroir |
| **A′** | `×` sur la ligne P-* | retour à 3 lignes ; Ventilation `4`, `60,00 €` | `[PATCH] app_state?key=eq.state%3Abuero&version=eq.11&select=version => [200]` ; rechargement → la ligne P-* a disparu |

Aucun objet P-* ne reste en production. `Lohn-Monat` après l'aller-retour :
`Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN` — **au centime près
identique** au relevé d'avant migration.

### CE QUI N'EST PAS DE LA PAIE N'A PAS BOUGÉ (branche `else true`)

| écran | valeurs lues | sol du tick précédent |
|---|---|---|
| Unterkunft ▸ Übersicht | `KAPAZITÄT 1/14 · 13 frei · 7.14 %` · `MIETE 2300,00 €` · `LEERSTAND 2300,00 €` · `FRIST IM BLICK 1` · `OPTIMIERUNG (7) · bis zu 1000,00 €/Monat` | identiques |
| Wochenplan KW 34 (17.08-23.08.26) | `✓ 2/3 bestätigt · 22:30 h` · `🕒 30:00 h geplant · Lohn ≈ 256,75 €` · `Entfernungs-Matrix 23/23` | identiques |
| Zahlen-Cockpit | `ERLÖSE 0,00 €` · `KOSTEN 3768,00 €` · `GEWINN −3768,00 €` · `LOHN 660,00 €` · `VERWALTUNG 3108,00 €` · Lohnbuchhaltung `660,00 € · 69 Mitarbeiter · 45 Netto-Stunden` | — (nouveau témoin) |
| Material KW 34 | `📦 1 Positionen` · `MATERIAL-AUSGANG ANNULLIERT (3)` | — |
| Kraftstoff ▸ Leitstand | `6,98 € bisher diesen Monat` · `12,02 € hochgerechnet` · `Freigegeben 7,00 €` contre `Vorschlag 8,62 €` | cohérent avec l'`Abzug −6,98 €` du Lohn-Monat |
| Datencenter | `DATENCENTER (5)` · `3 NEU · 1 IN BEARBEITUNG · 1 BEARBEITET · 0 ARCHIVIERT` · `LÖSCH-PROTOKOLL (14)` | identiques |

**Le témoin le plus parlant est le Wochenplan** : `Lohn ≈ 256,75 €` est calculé
sur un écran **qui n'est pas de la paie** à partir d'une clé **fermée**
(`state:lohnkonfig`, les Stundensätze). Si la policy avait mordu trop large, ce
nombre se serait effondré à `0,00 €` sans la moindre erreur — la valeur de repli
du client est `[]`, silencieuse par conception (§3 du fichier). Il est intact.

### CONSOLE ET RÉSEAU

`browser_console_messages` niveau error : **0 message**.
`browser_network_requests` : **880 requêtes `/rest/v1/`, toutes `200`** — aucune
`4xx/5xx`, aucun `42501`, aucun `column/relation does not exist`. `0` requête
`/storage/`. Une seule requête d'auth : `[POST] /auth/v1/token?grant_type=
refresh_token => [200]` (le jeton expirait dans 11 min ; il s'est renouvelé
pendant la vérification et les lectures suivantes sont restées `200`).
Journal complet : `docs/AUTOPILOT/local/migr-1308-network-rest.txt`.
Captures : `migr-1308-B-buero-schreibprobe-avant-reload.jpeg`,
`migr-1308-C-wochenplan-kw34-256-75-inchange.jpeg`.

### DEUX RÉSERVES, DITES FRANCHEMENT

**(a) La fermeture elle-même n'est pas jouable depuis cette session.** Ce qui est
prouvé ci-dessus, c'est que **l'autorisé lit et écrit encore**. Que
`materialwirtschaft`, `kraftstoff`, `fuhrpark`, `mitarbeiter` **ne lisent plus**
`state:lohn` reste mesuré **au banc** (`db-test.mjs` section X, en-tête du
fichier), jamais à l'écran : le compte porte `administrator`, et
`🔀 Profil wechseln` ne change **que le profil affiché** — le jeton ne bouge pas,
c'est écrit noir sur blanc dans `20260724160000_p9g_jwt_multi_rollen.sql`. Les
comptes Zugänge sont désactivés (Proprietaire, 18.08) : ni réactivation, ni
déconnexion pour tester l'anon. **Condition de sortie** : un compte non-Lohn
réactivé par Proprietaire. Portée en `RESERVE(compte)` dans RETEST-QUEUE.

**(b) `state:lohnabschluss` et `state:bueroabschluss` n'ont aucun témoin
aujourd'hui.** Aucune clôture n'existe en production : août a été **rouvert** par
la campagne (n°231b) et la flèche `‹` du navigateur de mois est **disabled** —
août est le mois le plus ancien. Or le panneau rend exactement la même chose que
la lecture soit accordée ou refusée (repli `{}`) : **non discriminant**, donc
non déclaré prouvé. Ce qui est établi : ces deux clés passent par la **même
policy** et la **même branche** que des clés prouvées à l'écran —
`state:lohnabschluss` par `like 'state:lohn%'` (prouvée trois fois : `state:lohn`,
`state:lohnkonfig`, `state:lohnklaerung`), `state:bueroabschluss` par la liste
`in (…)` (prouvée en **lecture et en écriture** par `state:buero`).
**Condition de sortie** : à la prochaine clôture de mois jouée par la campagne,
relire la photo. Je n'ai pas clôturé un mois pour le plaisir de la preuve — la
case `abgerechnet` **est la libération d'un salaire** (audit 06.08) et déclenche
notification et Verlauf : trop cher pour une sonde.

**Ce que la migration laisse ouvert, et le dit** : `state:verwaltung`,
`state:qualis`, `state:psaq`, `state:antraege` et le plan restent lisibles par
toute session connectée — parce que `state:verwaltung` porte à la fois les
dossiers du personnel **et** le modèle d'Urlaubsantrag que chaque Mitarbeiter
doit télécharger. Dette nommée dans le fichier, pas oubli. Vérifié comme tel :
`VERWALTUNG 3108,00 €` et `Doku läuft ab: 0` rendent toujours au Zahlen-Cockpit.

## n°257 — DIFFÉRENTIEL A→B→A′ sur le statut d'une position (18.08, production)

**BEFORE (A)** — `Material ▸ Woche KW 34`, position `P-TEST17-MATERIAL` (Mg 3,
Mi 19.08, Baustelle P-TEST17-STORNO) : `select.value === ""`, option
sélectionnée `Automatisch: nicht im Bestand`, badge `QR · nicht im Bestand`,
Standort `""`. Aperçu temps réel : `AUSGABE GEPLANT`.

**ACTION (B)** — par la porte du produit : sélectionner `defekt` dans le
sélecteur de statut de la position (aucune notification, `setPlanMaterial`
n'écrit que la semaine).

**AFTER (B)** — aperçu temps réel : `DEFEKT`. **Cause isolée** : la table ne lit
que la surcharge manuelle.

**RESTAURATION (A′)** — remettre `Automatisch` : `select.value === ""`,
`Automatisch: nicht im Bestand`, badge `QR · nicht im Bestand` de retour ;
aperçu : `AUSGABE GEPLANT` (le défaut revient — c'est la preuve).

**EXPECTED_CHANGES** : la seule ligne de l'aperçu correspondant à cette
position. **UNEXPECTED_CHANGES** : aucune — `ECHTZEIT-ÜBERSICHT (29)` inchangé,
KPI `1 · 1 · 6 · 0` inchangés, `Bestand & Radar` `25 · 6 · 0 · 600,00 €`
inchangé, `P-TEST40-Kegel 10 | 6 | – | 4 | 3` inchangé.

**APRÈS CORRECTIF** (chunk `index-BQ6_N5qv.js`) : mêmes témoins, et les trois
lignes de plan passent à `AUSGABE IN PRÜFUNG` / `IM LAGER` / `NICHT IM BESTAND`
avec les Standorte `Alex Nguefack` / `Lager` / `—`. Aucun objet P-* créé, aucune
donnée de production laissée modifiée.

---

## n°258 — LA CONTRE-ÉPREUVE, JOUÉE ET RENDUE (18.08, worker « B » du double superviseur)

⚠ **À LIRE AVEC LE COMMIT `05fb13a`**, qui a refusé de fermer la ligne parce que
**deux workers tenaient le même navigateur** (voir `local/DOUBLE-SUPERVISEUR`).
Ce refus est juste comme règle générale. Ce que cette section ajoute est
la part **ATTRIBUABLE** de la mesure : les gestes ci-dessous portent MES
chaînes de caractères, tapées par moi, horodatées à la minute, et le produit
les a réécrites lui-même dans son Journal. Un lecteur peut donc dire quelle
main a posé quoi — c'est précisément ce qui manquait à l'autre worker.
**Aucune ligne n'est fermée ici** : le curseur reste `RETEST P1 n258`.

**Chunk** : `index-D7w4t--a.js` (Version ID `15d14533-19b6-4cd5-9427-d87004cc8f2b`),
relu au `script[src]` AVANT tout geste.

### A — AVANT le déploiement (chunk `index-BQ6_N5qv.js`)
`Material ▸ Woche ▸ KW 07 · 15.02-21.02.27`, position `T12-C · Mi 17.02.27`,
lue **par la valeur du champ** (`select.value = ""`, libellé de l'option
sélectionnée) : `Automatisch: Ausgabe in Prüfung`.
Au `Verlauf`, **5 lignes** disaient `Ausgabe in Prüfung` : la ligne `Planung`
de T12-C, et les Ausgaben de **11:17**, **10:06**, **09:56**, **09:23**.

### B — APRÈS le déploiement, aucun autre geste
- `T12-C · Mi 17.02.27` → **`Automatisch: bei Mitarbeiter`**, Standort automatique `Alex Nguefack`.
- Témoins **immobiles** dans le même relevé : `Automatisch: im Lager` (T12-A) et
  `Automatisch: nicht im Bestand` (P-TEST17-STORNO). **Une seule cellule a bougé.**
- `Verlauf`, comptage par statut sur les 31 lignes :
  `Ausgabe in Prüfung 0` · `bei Mitarbeiter 9` · `im Lager 15` ·
  `nicht im Bestand 1` · **`Ausgabe fehlgeschlagen 1`** · **`storniert 2`** · **`abgelehnt 3`**.
- Chaque mot neuf tombe en face de sa propre documentation, écrite le 14.08 :
  11:17 → `Ausgabe fehlgeschlagen` pendant que la Rückgabe de 11:44 dit
  « Ausgabe fehlgeschlagen — Material nie an der Baustelle angekommen » ;
  10:06 / 09:56 / 09:23 → `abgelehnt` pendant que 10:07 / 09:58 / 09:37 disent
  « Annahme abgelehnt — Material defekt ».
- **Corroboration indépendante** : l'`ECHTZEIT-ÜBERSICHT (29)` affiche la même
  position deux fois, par deux chemins différents, et les deux disent la même
  chose — `Plan (Mosaik) 17.02.2027 · BEI MITARBEITER` et
  `Ausgabe (Depot) 14.08.2026 · ZUGEWIESEN · 6 · Alex Nguefack`.
  `Bestand & Radar` : `25 · 6 · 0 · 600,00 €`, `P-TEST40-Kegel 10 | 6 | – | 4 | 3`.
  **Les 6 pièces sont réellement dehors** — l'écran le dit enfin.

### C — LA CONTRE-ÉPREUVE : fabriquer une remise VRAIMENT en attente
Il n'existait **plus aucune** Übergabe ouverte : le correctif aurait pu tout
fermer sans que rien ne le montre. J'en ai donc créé une, par l'application,
gestes réels (`QR-Verfolgung ▸ 📦 Artikel ▸ M-DAFD86 ▸ Ausgeben`) :
`T12-C · 1 pièce · Übergabeart = « Am Ausgabeort ablegen — spätere Bestätigung » ·
Alex Nguefack · einsatzbereit`, note `P-n258 contre-epreuve — Uebergabe wirklich
offen, danach storniert`, photo `P-N258-ablageort.png`.
**Deux portes obligatoires ont tenu** : `✓ Ausgabe verbindlich buchen` naît
`disabled: true` et ne s'ouvre qu'une fois remplis « WARUM NICHT EIN
EINGEPLANTER? (PFLICHT) » **et** « FOTO DES ABLAGEORTS * ».

**Résultat, à la minute (21:54)** :
- Journal : `Ausgabe · T12-C · P-TEST40-Kegel · 1 · **Ausgabe in Prüfung** · Alex Nguefack`
  → **le correctif ne ferme PAS ce qui est vraiment ouvert.**
- La ligne `Planung` de T12-C **repasse** à `Ausgabe in Prüfung` — parce
  qu'une remise pendante existe enfin. `bei Mitarbeiter 9 → 8`.
- `ECHTZEIT (29) → (30)`, KPI `MENGE DRAUSSEN 6 → 7`, nouvelle ligne
  `Ausgabe (Depot) 18.08.2026 · **UNTERWEGS** · 1 · Alex Nguefack`.

### A′ — RENDU, et la troisième branche prouvée à l'écran (21:56)
Storno **par le Journal**, ligne par ligne, motif `P-n258 Kontrollfall beendet —
Kampagne raeumt auf` :
- le mouvement 21:54 dit maintenant **`storniert`** — la branche neuve, vue en
  production et pas seulement au banc ; `storniert 2 → 3` ;
- sa Rückgabe compensatoire 21:56 dit `im Lager` ; `im Lager 15 → 16` ;
- la ligne `Planung` de T12-C **revient à `bei Mitarbeiter`**, `Ausgabe in Prüfung`
  retombe à **0**, `bei Mitarbeiter 8 → 9` ;
- `Bestand & Radar` **rendu au centime** : `25 · 6 · 0 · 600,00 €`,
  `P-TEST40-Kegel 10 | 6 | – | 4 | 3` — identique au relevé d'avant la
  contre-épreuve. **Invariant MATERIAL tenu** : `10 − 6 = 4`.

**EXPECTED_CHANGES** : la cellule T12-C et les 4 lignes du Verlauf nommées.
**UNEXPECTED_CHANGES** : aucun. Console **0 erreur** ; réseau **1782× `200`
+ 1× `201`**, **zéro 4xx/5xx** sur `/rest/v1/` et `/storage/`.
Captures : `local/n258-A-*.jpeg`, `n258-B-*.jpeg`, `n258-C-*.jpeg`.

### CE QUI RESTE HONNÊTEMENT NON PROUVÉ
Le second worker lisait le même onglet pendant ce tick. Les **valeurs** ci-dessus
sont attribuables (elles portent mes chaînes et ses horodatages), mais je ne peux
pas jurer qu'aucune de ses navigations ne s'est intercalée entre deux de mes
lectures. **La ligne `P1` reste donc `OPEN`** : ce qu'il manque n'est plus le
code ni le geste, c'est **un navigateur tenu par une seule main**.

---

## n°258 — LA MESURE D'ÉCRAN, D'UNE SEULE MAIN (18.08 22:14→22:23, production)

**Ce tick a la main seule, et il le prouve avant de mesurer** — pas après :
- le navigateur partagé n'avait **qu'un seul onglet, `about:blank`** à la reprise :
  aucun autre worker n'y tenait de page Josan ;
- `SUPERVISOR.log` n'a **plus une seule ligne du pid 25992** depuis 21:34:05 ;
  toute la chaîne depuis 21:38 est celle du pid 17552, et l'arithmétique le dit
  (`21:38:52 + 965 s = 21:54:57`, `21:58:07 + 626 s = 22:08:33`) ;
- l'URL n'a **jamais** porté de paramètre étranger (`?n258=remesure` absent d'un
  bout à l'autre) et **aucun** de mes appels n'a perdu sa référence d'élément ;
- pendant tout le tick : **aucun commit étranger, aucune écriture étrangère** dans
  les registres (`git status` en fin de tick = mes seules captures) ;
- chaque geste porte enfin **ma** marque, réécrite par le produit :
  `P-n258-W4`, horodatée `22:20` / `22:21`.

Chunk servi, relu au `script[src]` **avant tout geste** : **`index-D7w4t--a.js`**.

### A — l'état trouvé (aucun geste préalable)
Lu **par la valeur des champs**, jamais par le texte de la page :
- `Material ▸ Woche ▸ KW 07 · 15.02-21.02.27`, position **T12-C · Mi 17.02.27** :
  `<select>` de statut `value=""` (donc **aucune surcharge manuelle**),
  option zéro **`Automatisch: bei Mitarbeiter`**, `selectedIndex 0`, mention
  `QR · bei Mitarbeiter`, `Menge = 3`, **placeholder de Standort `Alex Nguefack`**.
  → **le défaut n'est plus là** : il disait `Automatisch: Ausgabe in Prüfung`.
- témoins immobiles de la même semaine : `T12-A` ligne 1 `Automatisch: im Lager`
  (placeholder `Lager`), ligne 2 `Automatisch: nicht im Bestand`.
- `Material ▸ Verlauf` (33 entrées, toutes semaines) — les deux lignes exigées :
  `QR 14.08.26 11:17 · Ausgabe · T12-C · 2 · **Ausgabe fehlgeschlagen** · Alex Nguefack`
  et `QR 14.08.26 10:06 · Ausgabe · T12-C · 2 · **abgelehnt** · Alex Nguefack`.
  La famille entière parle : `09:56 abgelehnt`, `09:23 abgelehnt`, `09:04 storniert`,
  `10:59 storniert`.
- témoins chiffrés : `Bestand & Radar` **`25 · 6 · 0 · 600,00 €`**,
  `P-TEST40-Kegel 10 | 6 | – | 4 | 3` ; `QR-Verfolgung ▸ Übersicht`
  **`1 · 1 · 6 · 0`**, `ECHTZEIT-ÜBERSICHT — MATERIAL (29)` ; bandeau
  `MATERIAL-AUSGANG ANNULLIERT (3)` (relu aussi sur KW 34 au démarrage).

### ACTION — fabriquer une remise VRAIMENT en attente (contre-épreuve)
`QR-Verfolgung ▸ 📦 Artikel ▸ P-TEST40-Kegel ▸ Ausgeben` — `T12-C`, **1 pièce**,
`Übergabeart = Am Ausgabeort ablegen — spätere Bestätigung` (`depot`),
`Empfänger = Alex Nguefack`, motif `P-n258-W4 Gegenprobe`, photo `Foto des
Ablageorts *`. Le bouton `✓ Ausgabe verbindlich buchen` **naît `disabled: true`**
et ne s'ouvre qu'une fois **motif ET photo** fournis — la garde tient.

### B — ce que la remise ouverte change (et ce qu'elle ne change pas)
- position **T12-C** : `Automatisch: **Ausgabe in Prüfung**` — **le correctif ne
  ferme pas ce qui est ouvert.** C'est la moitié qui manquait à la preuve.
- `ECHTZEIT (29) → (30)`, `MENGE DRAUSSEN 6 → 7`, ligne neuve
  `P-TEST40-Kegel · 1 · Alex Nguefack · T12-C · Ausgabe (Depot) · **UNTERWEGS**`,
  ligne de stock `… 3 · Lager · IM LAGER` ;
- **invariant MATERIAL tenu pendant le mouvement** : `3 im Lager + 7 draußen = 10`.

### A′ — rendu par la porte réversible, sol recomposé
Storno **par la ligne du Journal** (jamais par le bouton d'Übersicht : celui-là
vise **7 pièces**, cf. ligne `P2` de la RETEST-QUEUE). La boîte annonce sa cible
`P-TEST40-Kegel · 1 · T12-C` et `Stornieren` naît `disabled: true` sans motif.
- Journal : mon Ausgabe `22:20` porte **`STORNIERT`**, sa Rückgabe compensatoire
  `22:21` est écrite sous mon nom avec le motif ;
- `ECHTZEIT` **(30) → (29)**, KPI **`1 · 1 · 6 · 0`**, la ligne `UNTERWEGS`
  disparaît, la ligne `Plan (Mosaik)` de T12-C **revient à `BEI MITARBEITER`** ;
- `Bestand & Radar` rendu **au centime** : `25 · 6 · 0 · 600,00 €`,
  `P-TEST40-Kegel 10 | 6 | – | 4 | 3` ;
- position T12-C de nouveau `Automatisch: bei Mitarbeiter` / `Alex Nguefack`.

### LES QUATRE LECTEURS DE `materialPlanStatus`, UN PAR UN
La ligne `P2` du bundle neuf exigeait de savoir si **un mot qui change peut
changer un COMPTE**. Réponse mesurée, lecteur par lecteur :
1. **Einsatztabelle du module Material** (`App.jsx` l. 6314) — lue par la valeur
   du champ : `bei Mitarbeiter` (A), `Ausgabe in Prüfung` (B), `bei Mitarbeiter` (A′).
2. **Aperçu temps réel** (l. 3189 → `echtzeitUebersicht`) — `BEI MITARBEITER`,
   puis `AUSGABE IN PRÜFUNG`, puis `BEI MITARBEITER`. Les deux écrans disent
   **le même mot de la même position**, à chaque état.
3. **Kasten du Wochenplan** (l. 3700) — ouvert sur `KW 07 ▸ Mi 17.02 ▸ T12-C`,
   section `🧰 MATERIAL` : `P-TEST40-Kegel · 3 · select value "" ·
   **Automatisch: bei Mitarbeiter** · QR · bei Mitarbeiter · placeholder
   `Alex Nguefack``. Troisième écran, même autorité, même mot.
4. **Le COMPTEUR `materialOffen`** (l. 3238, Abschluss-Ampel) — **RESERVE, motif
   cité dans le code** : `if(!dd||dd>new Date())return null;` (l. 3222) — l'Ampel
   de clôture n'existe **qu'une fois le jour passé**. Or le `Verlauf` « ALLE
   WOCHEN » donne la population complète des positions de plan : **trois**, aux
   dates `17.02.2027`, `15.02.2027`, `19.08.2026` — **toutes à venir** le 18.08.26.
   Le compteur ne peut donc rien compter aujourd'hui, et le correctif ne peut pas
   le faire bouger. Ce n'est pas « non mesuré » : c'est mesuré **vide**, et la
   raison est structurelle. **Condition de sortie** : un jour PASSÉ portant une
   position dont le statut dérivé est `bei Mitarbeiter`/`auf Baustelle`.
   Le voisin `matProblem` (l. 3187) est, lui, insensible : son filtre est
   `/nicht im Bestand|fehlgeschlagen|defekt|nicht geliefert|abgelehnt/` — ni
   `Ausgabe in Prüfung` ni `bei Mitarbeiter` n'y entrent.

**EXPECTED_CHANGES** : la cellule T12-C sur les trois écrans, la ligne
`UNTERWEGS`, `ECHTZEIT ±1`, `MENGE DRAUSSEN ±1`, deux lignes de Journal.
**UNEXPECTED_CHANGES** : **aucun**. Console **0 erreur** (`level=error`, toute la
session) ; réseau **1798× `200` + 1× `201`**, **zéro 4xx/5xx** sur `/rest/v1/`,
`/storage/v1/` et `/auth/v1/`.
Captures : `local/n258-w4-A-kw07-t12c-bei-mitarbeiter.jpeg`,
`n258-w4-A2-verlauf-fehlgeschlagen-abgelehnt.jpeg`,
`n258-w4-B-gegenprobe-ausgabe-in-pruefung.jpeg`,
`n258-w4-A2prime-bestand-radar-zurueck.jpeg`.

---

## n°259 — LE DOSSIER DU CHANTIER TAISAIT L'ANNULATION DU JOUR

**Tick du 18.08 22:33→23:00 (worker 4, superviseur `pid 17552` — un seul).**
Curseur d'origine : ligne `P2` « le volet Material du Baustellen-Postfach n'a pas
pu être VU rempli ». Le volet a été vu rempli **puis** il a livré un défaut.

### ① LE VOLET, VU REMPLI (chunk `index-D7w4t--a.js`, relu au `script[src]` avant tout geste)

`Baustellen-Postfach ▸ P-TEST17-STORNO · 20.08.26` (clé `17.08-23.08.26|2`) :

    📦 MATERIAL  1
    TAG           MATERIAL            MENGE  STATUS             STANDORT
    Mi 19.08.26   P-TEST17-MATERIAL   3      nicht im Bestand   —

La mesure du tick précédent (« MATERIAL 0 · Kein Material geplant ») portait sur
le dossier affiché **par défaut** à l'ouverture de l'écran — `T11-BAU-NACHTRAG ·
05.08.26`, qui n'a effectivement aucun matériel (relu ce tick : `MATERIAL 0`).
Le volet n'a jamais été vide pour ce dossier-ci.

**Charnière prouvée aux deux bouts, même position :** `Material ▸ Woche
(bearbeiten) ▸ KW 34`, Kasten `02 P-TEST17-STORNO`, **valeurs de champ** —
`<select>` jour `value="2"` → `Mi`, date `19.08.26`, `input Material =
"P-TEST17-MATERIAL"`, `input Mg. = "3"`, `<select>` statut `value=""` (aucune
surcharge manuelle), option zéro `Automatisch: nicht im Bestand`, mention
`QR · nicht im Bestand`. Amont et aval citent **le même mot de la même position**.

### ② LE DÉFAUT — trois volets du MÊME dossier, deux vérités

Dans ce même écran, sans changer de dossier :

| volet | ce qu'il dit du **19.08.26** |
|---|---|
| LEISTUNGSNACHWEISE & RECHNUNG | `Mi 19.08.26 · — · **Storniert** · — · — · — · —` |
| EREIGNISSE | `⚠ **Storniert** · 19.08.26` |
| MATERIAL (avant correctif) | `Mi 19.08.26 · P-TEST17-MATERIAL · 3 · nicht im Bestand · —` |

Le dossier annonce l'annulation deux fois et présente le matériel de ce jour
comme ordinairement planifié. **Wortlaut n°116 (06.08)** : « lorsque un schicht
est storniert ou manuellement gelöscht..tout ce qui concerne le schicht doit etre
storniert ou geloscht dans toute l application ». La règle porte son nom métier
dans la maison — `niemandVorOrt` (woche.js l. 487), à qui `keinMaterialAusgang`
délègue — et **quatre** lecteurs l'appliquaient déjà : Wochenbilanz § 06
(App.jsx l. 4545), `stornoMaterial` (l. 1108), la pré-saisie d'Ausgabe (Bloc 23),
la liste de pénurie (l. 1043). `postfachMaterial` ne lisait pas le jour **du
tout** : famille **(ii)**, une valeur que personne ne lit ici.

### ③ CE QUI A ÉTÉ ÉCRIT — et ce qui a été refusé

Le jour parle par-dessus la dérivation QR, avec **le mot brut du plan**
(`Storniert`, `Ausfallschicht bezahlt`…), exactement comme le volet LN voisin :
aucun mot neuf, donc **aucune traduction inventée** (i18n intact).
La ligne **RESTE** : un dossier ne perd pas de données, et « Kein Material
geplant » ne saurait pas dire s'il n'y avait rien ou si tout est annulé — c'est
déjà la réserve écrite au TEST 24. `standort` garde sa dérivation (où le
matériel se trouve, c'est ce qu'il faut pour le rentrer).

**DÉCISION — le second cas de la famille n'a PAS été corrigé dans ce commit.**
`projekte/logic.js` l. 175 écarte le matériel d'un jour `Storniert` mais **pas**
celui d'un `Ausfallschicht` (test `tagStatus === "Storniert"` là où la maison
dit `keinMaterialAusgang`). **MOTIF** : cette ligne-là touche l'**Ist du projet**
et le **candidat Nachtrag facturable au client** — de l'argent ; un changement
de chiffre exige sa propre mesure d'écran, que ce tick ne pouvait plus porter.
Elle part en `RETEST P1` avec son emplacement exact, pas en correction aveugle.

### ④ A → B → A' SUR LE CHUNK NEUF `index-CUBvK4ZI.js`

Version ID `bfcfa3a4-e317-4eae-bcf3-6f0ceb97b15d`, `script[src]` relu **avant**
tout geste (le premier chargement servait encore `index-D7w4t--a.js` : c'est le
Service Worker ; le rechargement suivant a livré le neuf — vérifié, pas supposé).

**B — le cas qui échouait** · `P-TEST17-STORNO · 20.08.26` :

    Mi 19.08.26   P-TEST17-MATERIAL   3   **Storniert**   —      ← était « nicht im Bestand »

et les deux volets voisins, inchangés, disent le même mot du même jour.

**C — contre-épreuve dans le même geste : le correctif ne ferme pas ce qui est
ouvert.** Semis `P-*` sur un jour **non annulé** : `Material ▸ KW 07 ▸ Kasten 02
T12-B`, `+ Material` → `P-TEST40-Kegel`, `Mg. 2`, jour `Di 16.02.27`
(`📦 3 → 4 Positionen`), statut dérivé `Automatisch: im Lager`, placeholder de
Standort `Lager`. Le dossier `T12-B · 16.02.27` répond :

    Di 16.02.27   P-TEST40-Kegel   2   im Lager   Lager

— cinq colonnes, **même valeur qu'à l'Einsatztabelle**, et le volet LN du même
dossier confirme que ce jour n'a **aucun** statut (`Di 16.02.27 · — · — · …`).
La dérivation QR est donc intacte : seul un jour annulé change de mot.

**A' — sol rendu** : la ligne semée effacée par la croix `×` de sa propre ligne
(cible relue avant le clic : `T12-B [Material="P-TEST40-Kegel" Mg.="2"]`) →
`📦 4 → 3 Positionen`, `T12-B · Kein Material erfasst`, dossier `T12-B` de
nouveau `MATERIAL 0 · Kein Material geplant`. **Témoins immobiles** : `T12-A`
(deux lignes, `im Lager` / `nicht im Bestand`), `T12-C` (`P-TEST40-Kegel · 3 ·
Alex Nguefack · bei Mitarbeiter`).

### ⑤ VERDICTS TECHNIQUES

- banc `n259` **11/11** à deux étages · **rouge-avant 8/11 en échec** (les 3 qui
  passent avant sont les contre-épreuves — elles doivent passer des deux côtés) ;
- `eslint` sur les deux fichiers touchés : **exit 0**, aucune remarque ;
- suite complète **au calme** (aucun geste navigateur pendant) :
  **517 fichiers / 7 987 tests, 0 échec, 80 s** ;
- build `✓ built in 2.51s`, SW étampé `CUBvK4ZI` ; déploiement 30 fichiers,
  domaines `josan-cockpit.de` + `www` ;
- console **0 erreur** ; réseau **816 requêtes, 816× `200`, zéro 4xx/5xx**
  (toutes sur `/rest/v1/`) — `local/n259-reseau.txt`.

### ⑥ CE QUE LE TICK A MESURÉ SANS LE CORRIGER

`Material ▸ KW 07` porte quatre Kästen ; **deux** portent du matériel
(`T12-A` bi=0, `T12-C` bi=2) et **aucun des deux n'a de dossier** dans le
Postfach — la liste n'offre que `15.02-21.02.27|1` (T12-B) et `|3`
(T12-D-APRES), les deux SANS matériel. `postfachBaustellen` (logic.js l. 116)
n'ouvre un dossier que si un jour non storniert porte `uhrzeit|kunde|anr`. Le
matériel de T12-C — `3 · bei Mitarbeiter · Alex Nguefack`, six pièces dehors —
n'est donc atteignable par aucun dossier. Mesuré, non tranché : ligne `P2`.

Captures : `local/postfach-material-A-p-test17-rempli.png`,
`local/postfach-material-B-t12b-im-lager.png`,
`local/n259-B-dossier-dit-storniert.png`,
`local/n259-C-contre-epreuve-t12b-im-lager.png`.

### n°260 — BEFORE / ACTION / AFTER (18.08, `P-TEST13-BAU · KW 10 · 08.03-14.03.27`)

**BEFORE (A)** — lundi et mardi ordinaires, `P-N260-KABEL` 5 + 2 :
`VERLAUF 2 Schichten · 15.0 h` · candidat `P-N260-KABEL: 7 Stück geplant, 3 vereinbart`.

**ACTION 1** — le statut du **lundi seul** passe à `Ausfallschicht bezahlt` (motif
« P-N260 Kampagnenpruefung — Material eines Ausfalltages », Grund écrit au Verlauf).

**AFTER (B, ancien code)** — `VERLAUF 1 Schicht · 7.5 h` (attendu),
Wochenbilanz § 06 `DIENSTAG · Mg. 2` (attendu), **candidat matériel toujours
`7 Stück`** (INATTENDU = le défaut) + `AUSFALLSCHICHT (BEZAHLT)` (attendu).
`⚖ Als Nachtrag erfassen` → `N-001 · 4 Stück` + PDF client (INATTENDU).

**ACTION 2** — correctif déployé (`index-Cn_507Rb.js`).

**AFTER (B, code neuf)** — candidat matériel **absent**, `AUSFALLSCHICHT (BEZAHLT)`
présent, `7.5 h` inchangées. **UNEXPECTED_CHANGES : aucun** — `N-001`, déjà
`erfasst`, garde sa photo (`7 Stück geplant` / `4 Stück`) : un Nachtrag est un
ACTE, pas une vue ; le correctif empêche le suivant, il ne réécrit pas le passé.

**ACTION 3 (contre-épreuve, article vierge `P-N260-ROLLE · Mg. 4` sur le lundi)** :
jour `Erfolgreich` → candidat `P-N260-ROLLE ist nicht im Soll vereinbart`, `15.0 h` ;
jour `Ausfallschicht bezahlt` → candidat absent, `7.5 h`. Restauration : positions
supprimées, statut vidé, `0/1 · 0/0 · 0/0` comme avant le tick.

Captures : `local/n260-A1-stage-A-7-stueck-geplant-3-vereinbart.png`,
`local/n260-B1-defaut-7-stueck-obwohl-ausfall.png`,
`local/n260-B2-wochenbilanz-nur-dienstag-mg2.png`,
`local/n260-C1-nach-fix-kein-materialkandidat.png`,
`local/n260-C2-gegenprobe-rolle-verschwindet.png`.

## n°261 — LA PORTÉE D'UN STORNO, MESURÉE AVANT ET APRÈS (18.08 23:41 → 19.08 00:01)

Article JETABLE (`FINALTEST Funkgerät`, 5 im Lager) : les 6 pièces de
`P-TEST40-Kegel` chez Alex Nguefack — témoins du n°258 — n'ont pas bougé.

BEFORE (chunk `index-Cn_507Rb.js`)
- `FINALTEST Funkgerät` : `5 im Lager · 0 draußen` ; KPI `1 · 1 · 6 · 0` ; `ECHTZEIT (29)`.

ACTION 1 — deux remises sur la MÊME position, à DEUX porteurs
- `23:41 · Ausgabe · 2 · T12-B · Bertil Bornemann`
- `23:42 · Ausgabe · 1 · T12-B · Chris Tekoh`
- état : `2 im Lager · 3 draußen` ; KPI `2 · 2 · 9 · 0` ; `ECHTZEIT (30)`.

MESURE — les deux boîtes, au même instant, sur la même position
- Übersicht `✕ Ausgabe stornieren` → `Ausgabe stornieren?` (SINGULIER) ·
  `FINALTEST Funkgerät · 3 · T12-B` · `→ zurück ins Lager (sofort, ohne Prüfung)`
- Journal `↩ Storno` → `Grund des Stornos?` · `FINALTEST Funkgerät · 2 · T12-B`
- MÊME FORME, DEUX PORTÉES. Aucune des deux ne dit combien de remises tombent.

ACTION 2 — un seul `Stornieren` depuis l'Übersicht
- `23:42 · 1 · Chris Tekoh` → **STORNIERT**
- `23:41 · 2 · Bertil Bornemann` → **STORNIERT**
- `23:44` deux `STORNO-RÜCKBUCHUNG` (`2` puis `1`), retour au Lager.

UNEXPECTED_CHANGES — c'est LE défaut : le matériel de **Bertil Bornemann** est
rentré par un geste qui ne l'a nommé NULLE PART (la ligne disait
`👤 zuletzt bei Chris Tekoh`, la boîte ne portait qu'un total).

APRÈS CORRECTIF (chunk `index-CdpKXgYp.js`, Version ID
`5d1045b3-9165-4bcd-9b74-10f4f389b25b`, `script[src]` relu AVANT chaque geste)
- bouton : `✕ Ganze Position stornieren`
- boîte : `Ganze Position stornieren?` · `FINALTEST Funkgerät · 3 Stück · T12-B`
  `⚠ Betrifft die GANZE Position — nicht nur eine Übergabe`
  `2× Ausgabe:`
  `• 18.08.2026, 23:58 · 1 · Chris Tekoh`
  `• 18.08.2026, 23:57 · 2 · Bertil Bornemann`
  `→ zurück ins Lager (sofort, ohne Prüfung)`
- exécuté : **mêmes effets qu'avant** (deux `STORNIERT`, deux Rückbuchungen) —
  seule l'ANNONCE a changé, jamais le magasin.

CONTRE-ÉPREUVE — une position à UNE seule remise
- `1 Stück` · `1× Ausgabe:` · `• 18.08.2026, 23:59 · 1 · Bertil Bornemann`
  (le correctif ne gonfle pas ce qui est étroit).

VOISIN re-joué sur le bundle neuf — `↩ Storno` du Journal
- `Grund des Stornos?` · `FINALTEST Funkgerät · 1 · T12-B` → ne touche que sa
  ligne (`00:00 · STORNO-RÜCKBUCHUNG · 1`).

AFTER — SOL RENDU
- `FINALTEST Funkgerät 5 · Lager · ZURÜCK IM LAGER` ; KPI `1 · 1 · 6 · 0` ;
  `ECHTZEIT (29)` ; `RÜCKGABEN OFFEN (1)` = `P-TEST40-Kegel · T12-C · 6 draußen`.
- Invariant MATERIAL tenu à chaque état : `5 = 2 + 3`, puis `5 + 0`.
- Console **0 erreur** · réseau **1 063× `200` sur `/rest/v1/`, zéro 4xx/5xx**.

Captures : `local/n261-A1-uebersicht-dialog-3-ohne-zahl-der-ausgaben.png`,
`local/n261-B1-journal-zwei-ausgaben-storniert-ein-dialog.png`,
`local/n261-C1-nach-fix-zwei-uebergaben-benannt.png`,
`local/n261-C2-gegenprobe-eine-einzige-ausgabe.png`.

## n°262 · 19.08 — deux diffs : celui que j'ai causé et rendu, celui que le correctif ferme

### ① LE MIEN — une puce de jour n'est pas un onglet de lecture (sol rendu)

**BEFORE** (Wochenplan `KW 07`, 7 cartes) : `T12-C` lundi = `name T12-C · state "" · meta "" · crew "" · conf 0/0 · span ⇥ Mo–Mi · 2 Tage`.
**ACTION** : clic sur la puce `Mo` de l'éditeur, croyant sélectionner un jour à lire. `toggleDay` (App.jsx l. 2743) **ACTIVE** le jour : `D.uhrzeit="07:00-15:00"`, `titles[0]="T12-C"`.
**AFTER (fautif)** : la carte du lundi affichait `meta 07:00-15:00`. Aucune personne n'était posée ce jour-là ⇒ aucune notification émise, aucun retrait (branche `betroffen` vide, vérifiée dans le code AVANT de rejouer).
**RETOUR** : puce `Mo` (désactive, vide le jour ET son titre — la carte disparaît, le span tombe à `""`) → **insuffisant**, puis re-activation + **champ Uhrzeit vidé par le chemin de l'app** (`setDay(bi,d,"uhrzeit","")`, qui n'écrit que ce champ). **AFTER = BEFORE**, carte par carte, sur les 7 cartes — et re-vérifié après déploiement sur le chunk neuf.
**UNEXPECTED_CHANGES** : aucun. **LEÇON** : dans cet éditeur, la puce de jour est une COMMANDE, pas un onglet — lire un autre jour se paie d'une écriture si on ne le sait pas.

### ② CELUI QUE LE CORRECTIF FERME — `DOKUMENT HINZUFÜGEN`

**BEFORE** (`index-CdpKXgYp.js`) : `Baustelle (Name) = T12-C` + `Einsatzzeitraum 15.02.2027 → 21.02.2027` → **`🎯 1 BAUSTELLE`** (puce bleue), alors que le sélecteur de dossiers de cette semaine n'offre QUE `15.02-21.02.27|1` (T12-B) et `|3` (T12-D-APRES).
**EXPECTED_CHANGES** après correctif : cette cible tombe, et le refus dit pourquoi.
**AFTER** (`index-BMIaj4gX.js`) : **`🎯 0 BAUSTELLE`** (puce ambre) + **`⚠ Baustelle im Zeitraum ist storniert — keine Zuordnung möglich`**. Idem `T12-A` (0 + motif).
**CONTRE-ÉPREUVES, même écran, même geste** : `T12-B` sur la même période → `🎯 1 BAUSTELLE`, **sans** ligne de motif ; `T12-B` sur 01.03→07.03.27 (hors période) → `🎯 0 BAUSTELLE` **sans** motif — le message discrimine bien « annulé » de « absent » ; le dossier d'ouverture `T11-BAU-NACHTRAG · 05.08.26` (cas du n°251) → `🎯 1 BAUSTELLE` inchangé.
**UNEXPECTED_CHANGES** : aucun. La liste des dossiers `KW 07` est identique avant/après (`|1` et `|3`), console 0, réseau 463× `200`.

Capture : `local/n262-t12a-zero-baustelle-motif.png` (le serveur Playwright l'écrit dans SON répertoire de travail — ici la racine du dépôt — et elle a été rangée dans `docs/AUTOPILOT/local/`).

---

## RETEST `P1` n°262 — L'ÉCRITURE, ET CE QUE LE REFUS NE FAIT PAS (19.08, `index-BMIaj4gX.js`)

### ① LA ZUORDNUNG QUI DOIT PASSER — `T12-B · Di 16.02.27`

**BEFORE** — dossier : `OHNE LN: 1 · OHNE RE: 1`, ligne `Di 16.02.27 | — | — | — | — | — | —`.
Wochenplan `KW 07` : 7 cartes, **21 pastilles, 0 en classe `wm-tick on`**.
En-tête : `🕒 15:00 h geplant · Lohn ≈ 281,02 €` · `✓ 0/1 bestätigt · 7:30 h`.
**ACTION** — `DOKUMENT HINZUFÜGEN ▸ ✅ Leistungsnachweis ▸ 📎 LN hochladen` →
`P-N262R-leistungsnachweis.pdf` (cible `T12-B`, Zeitraum `2027-02-16 → 2027-02-16`, `🎯 1 BAUSTELLE`).
**AFTER** — dossier : **`OHNE LN: 0 · OHNE RE: 1`**, ligne `Di 16.02.27 · LN ✓ · 📎 öffnen · Administrator · 19.08.26`, bouton `🗑 LN entfernen` apparu.
Wochenplan : **une seule pastille passe `on`** — `Di 16.02 · T12-B · 08:00-16:00 · T4-MA-STORNO · 100 SI`.
**EXPECTED_CHANGES** : `days[16.02].ln = "X"` (via `updateWeek`), un `rec` dans `state:ln` avec `fileId`+`fname`+akteur, un `file:<id>`, un `boxManuellZuordnen` sur le Zeitraum. Tous constatés à l'écran, **et survivants à un rechargement complet**.
**UNEXPECTED_CHANGES** : **aucun**. En particulier ni heure ni euro ne bougent (en-tête identique), et aucune autre carte de la semaine — dont `T12-A` et `T12-C`, stornierts — ne prend la pastille.

### ② LE DÉPÔT QUI DOIT ÊTRE REFUSÉ — `T12-C · Mi 17.02.27` (storniert)

**BEFORE** — panneau : `select[3]=T12-C`, dates `2027-02-17/2027-02-17`, puce `wchip amber` `🎯 0 BAUSTELLE` + `⚠ Baustelle im Zeitraum ist storniert — keine Zuordnung möglich`. Compteur réseau du chargement en cours : 755 requêtes `/rest/v1`, **toutes `GET 200`**.
**ACTION** — dépôt réel du MÊME fichier, **deux fois** (le bouton n'est pas `disabled` : la garde est dans `addLn` l. 172, avant `prepFile`/`saveFile`).
**AFTER** — un unique nœud ajouté au DOM, capté par une sonde `MutationObserver` armée dans un appel séparé du geste : `toast warn :: Baustelle im Zeitraum ist storniert — keine Zuordnung möglich`. Réseau après les deux dépôts : **939 requêtes `/rest/v1`, 939× `GET 200`, 0 `POST`/`PATCH`/`PUT`/`DELETE`, 0 4xx/5xx**.
**EXPECTED_CHANGES** : aucun — le refus doit être stérile.
**UNEXPECTED_CHANGES** : **aucun**. `T12-C · Mi 17.02` reste `LN=off` après rechargement complet, la Zuordnung de `T12-B` n'est pas touchée, et aucun blob n'a été créé (une écriture KV serait un `PATCH`/`POST` sur `app_state` — `supabase.js` l. 86-104).

### ③ LE RETOUR AU SOL — et la seule trace qui reste

**ACTION** — `🗑 LN entfernen` → `Leistungsnachweis dieser Baustelle wirklich entfernen?` → `OK, löschen`.
**AFTER** (après rechargement) : `OHNE LN: 1 · OHNE RE: 1`, `LN —`, `DATEI —` ; `KW 07` = 7 cartes / **0** pastille `on` ; panneau revenu à `🎯 1 BAUSTELLE` · `T12-B` · `2027-02-16`.
**UNEXPECTED_CHANGES** : la colonne `ZUGEORDNET VON` conserve `Administrator · 19.08.26` là où le sol disait `—`. **Expliqué, non défectueux** : `dateiLoeschen` (`ln/managementRepository.js` l. 332-338) garde le `rec` et n'annule que `fileId` ; `postfachLn` (`dateien/logic.js` l. 203) en tire `lnHerkunft`, sous le commentaire « Wortlaut 24.07 : *dans tout les zuordnung il doit avoir le nom et la date* ». Le compteur métier, lui, est juste (`OHNE LN: 1`) — la trace documente qui a rattaché puis retiré, elle ne prétend pas qu'un LN existe.


## RETEST `P3` n°DEFEKT — LA COLONNE PROUVÉE DANS LES DEUX SENS (19.08 01:23→01:27, `index-BMIaj4gX.js`)

Chunk relu au `script[src]` **AVANT le premier geste ET après le dernier** : `/assets/index-BMIaj4gX.js`
des deux côtés — un seul bundle sur toute la mesure. Sonde `prompt`/`confirm` **armée avant** la première
suppression, **restée VIDE** (`[]`), puis **retirée** dans le même tick (`window.prompt`/`window.confirm`
re-testés `native code`).

La question de la file : la colonne `DEFEKT` vaut `–` partout et c'est exact — mais rien ne l'avait jamais
éprouvée dans l'autre sens. Un `–` qui ne peut pas devenir `1` ne prouve rien.

**BEFORE (état A)** — `Material ▸ Bestand & Radar`, ligne `P-TEST40-Kegel` :
`10 Stück | DRAUSSEN 6 | DEFEKT – | VERFÜGBAR 4 | MINDEST 3` · KPI `AKTUELL DRAUSSEN 6 · UNTER MINDEST 0 ·
LAGERWERT 600,00 €`. Troisième écran d'accord : le sheet d'action dit `4 im Lager · 6 draußen · Bestand
gesamt: 10 · T12-C 6` ; quatrième : `Material-QR ▸ Artikel` dit `4 im Lager · 6 draußen`.

**ACTION ①** — `Material-QR ▸ 📷 QR-Verfolgung ▸ RÜCKGABEN OFFEN (1) ▸ ↩ Zurücknehmen / Details ▸
↩ Zurücknehmen (zurück ins Lager)`. **Le formulaire porte bien la question** : `ZUSTAND BEI RÜCKGABE *`,
cinq options lues aux valeurs du `<select>` — `einsatzbereit · gebraucht · beschaedigt · unvollstaendig ·
defekt`. Bouton `✓ Zurücknehmen` **né `disabled: true`** (Menge vide). Champs remplis, relus à leur
`value` : `T12-C · 1 · defekt · P-n263 Zustandsprobe defekt`.

**AFTER (état B)** — `10 Stück | DRAUSSEN 5 | DEFEKT 1 | VERFÜGBAR 4 | MINDEST 3` · KPI `AKTUELL DRAUSSEN 5`.
`RÜCKGABEN OFFEN` : `5 draußen`. **La colonne s'allume.**

**ACTION ② — LA CONTRE-ÉPREUVE, MÊME GESTE, UN SEUL CHAMP CHANGÉ** : même porte, même quantité (1), même
Baustelle, `ZUSTAND = einsatzbereit` (`P-n263 Gegenprobe einsatzbereit`).

**AFTER (état C)** — `10 Stück | DRAUSSEN 4 | DEFEKT 1 | VERFÜGBAR 5` · KPI `AKTUELL DRAUSSEN 4`.

**CE QUE LE DIFFÉRENTIEL PROUVE, ET QU'UN SEUL ÉTAT N'AURAIT PAS DIT** — le `VERFÜGBAR` :
| état | geste | GESAMT | DRAUSSEN | DEFEKT | VERFÜGBAR |
|---|---|---|---|---|---|
| A | — | 10 | 6 | – | 4 |
| B | 1 rendue **defekt** | 10 | 5 | **1** | **4** (ne bouge pas) |
| C | 1 rendue **einsatzbereit** | 10 | 4 | 1 | **5** (+1) |

Deux retours identiques à un champ près : celui qui rentre `einsatzbereit` **augmente** le disponible,
celui qui rentre `defekt` **ne l'augmente pas**. La règle du 09.08 — « ce qui est cassé n'est pas
disponible » — est donc prouvée **à l'écran**, dans les deux sens, et pas seulement par un vide.
L'écran énonce lui-même sa règle au-dessus du tableau : « Verfügbar = Gesamtbestand − aktuell auf
Baustellen/bei Mitarbeitern − **als defekt zurückgegeben** … Defektes bleibt im Lager, zählt aber nicht
als einsatzbereit » — et la mesure la vérifie au lieu de la croire.

**EXPECTED_CHANGES** — dérivés de l'invariant MATERIAL (`gesamt = draußen + defekt + verfügbar`), **pas**
de l'implémentation : A `6+0+4=10` · B `5+1+4=10` · C `4+1+5=10`. **Les trois tiennent au centime.**
⚠ La file annonçait `DEFEKT 1 · VERFÜGBAR 3 · AKTUELL DRAUSSEN 5` : le `3` était une **erreur
d'arithmétique de la ligne de file** (elle laissait `draußen` à 6 tout en ajoutant un `defekt`, soit
`6+1+3=10` — la pièce rendue comptée à la fois dehors ET cassée). La conservation impose `VERFÜGBAR 4`,
et c'est ce que l'écran affiche.

**ACTION ③ — SOL RENDU** par la porte auditée du produit (`Journal ▸ 🗑`), deux fois. La boîte annonce sa
cible (`P-TEST40-Kegel · 1 · T12-C`), exige `Grund der Löschung (wird mit Ihrem Namen protokolliert) *`
et son bouton `OK, löschen` naît **`disabled: true`**. Motifs : `P-n263 Sol rendu - …`.

**AFTER (état A′)** — `10 Stück | 6 | – | 4 | 3`, KPI `AKTUELL DRAUSSEN 6 · UNTER MINDEST 0 · LAGERWERT
600,00 €`, et les **quatre** lignes Kegel de l'`ECHTZEIT-ÜBERSICHT` **identiques à l'état A** :
`3 · Alex Nguefack · T12-C · BEI MITARBEITER` / `0 · Lager · T12-A · IM LAGER` /
`4 · Lager · Rückgabe · 18.08.2026 · ZURÜCK IM LAGER` / `6 · Alex Nguefack · T12-C · ZUGEWIESEN`.
`ECHTZEIT (29)`, `RÜCKGABEN OFFEN (1)`.

**UNEXPECTED_CHANGES — un vrai, et il devient le n°263.** À l'état B, la ligne LAGER de
l'`ECHTZEIT-ÜBERSICHT` disait `📦 P-TEST40-Kegel | 4 | Lager | — | — | Rückgabe | 19.08.2026 | **DEFEKT**`
pendant que `Bestand & Radar` disait `DEFEKT 1 · VERFÜGBAR 4`. Les **4** nommés « DEFEKT » sont exactement
les 4 qui ne le sont PAS. À l'état C, la même ligne dit `5 | … | ZURÜCK IM LAGER` alors qu'**une pièce est
toujours cassée** — la cassée n'a plus de ligne du tout. Voir la ligne `n°263` de la RETEST-QUEUE.

**Console 0 erreur.** Réseau : **1 605 requêtes `/rest/v1/`, toutes `200`, zéro 4xx/5xx** — 1 599 `GET` et
**exactement 6 `PATCH`**, qui sont les quatre écritures voulues et leurs notifications :
`state:material` v74→75 (retour defekt) + `state:notifv2` 742→743, `state:material` v75→76 (retour
einsatzbereit) + `state:notifv2` 743→744, `state:material` v76→77 et v77→78 (les deux suppressions).
Aucun `POST`/`PUT`/`DELETE`. Contre-mesure indépendante par le Resource Timing de la page : 188 entrées,
toutes `200`. **Aucun code touché.** Captures : `n263-A-sol-bestand-radar`, `n263-B-defekt-1-verfuegbar-4`.

## RETEST `P3` n°DEFEKT — SECONDE MOITIÉ : LE REFUS PORTE L'ÉTAT (19.08 01:33→01:36, `index-BMIaj4gX.js`)

La ligne de file soupçonnait : « trois Rückgaben portent le motif *Annahme abgelehnt — Material defekt* et
sont pourtant enregistrées `ZUSTAND: einsatzbereit` — le matériel refusé POUR CAUSE DE CASSE revient donc
dans le disponible ». **Mesuré : c'est faux, et la mesure dit pourquoi.**

**Pourquoi il a fallu semer** : `MITARBEITER-ANSICHT ▸ Alex Nguefack ▸ Material` ne rendait AUCUNE section
`ÜBERGABE AM EINSATZORT BESTÄTIGEN` — la seule Depot-Ausgabe en attente avait été stornée au n°258
(18.08 22:21). Le formulaire de refus n'existe qu'en présence d'une remise à juger. Semis `P-*`, joué et
effacé dans le même tick.

**BEFORE (sol)** — `10 | 6 | – | 4 | 3`.

**ACTION ① — semis** : `Material-QR ▸ QR-Verfolgung ▸ ↩ Zurücknehmen / Details ▸ ➡ Materialausgabe starten`,
champs relus à leur `value` : `T12-C · 1 · ÜBERGABEART=depot · Alex Nguefack · ZUSTAND BEI AUSGABE=einsatzbereit
· FOTO DES ABLAGEORTS=P-N258-ablageort.png`. Le bouton `✓ Ausgabe verbindlich buchen` naît **`disabled: true`**
et ne s'ouvre qu'une fois la photo jointe ; le placeholder de Menge dit `max 4` (= le `VERFÜGBAR` du sol) ;
Alex n'étant pas planifié sur T12-C, le champ `WARUM NICHT EIN EINGEPLANTER? (PFLICHT)` apparaît et exige
son motif. → `MENGE DRAUSSEN 6→7`, `ECHTZEIT (29)→(30)`, ligne neuve `1 · Alex Nguefack · T12-C · UNTERWEGS`.

**ACTION ② — LE REFUS, PAR L'ÉCRAN DE L'HOMME** (`MITARBEITER-ANSICHT ▸ Alex Nguefack ▸ Material`).
**La réponse à la question de la file, lue au `<select>`** : le formulaire de refus **PORTE** un état —
`einsatzbereit · gebraucht · beschaedigt · unvollstaendig · defekt` — au-dessus des trois issues
`✓ Alles annehmen · ◐ Nur teilweise … · ✗ Ablehnen`. Choisi `defekt` → le champ
**`Mängel beschreiben (Pflicht)`** APPARAÎT dans le même geste (il n'existe pas pour un état sain).
Motif + Mängel remplis, `✗ Ablehnen` → boîte `Material wirklich KOMPLETT ablehnen? · Es geht zurück ins
Lager.` dont le bouton dit **`Ja, komplett ablehnen`** (le n°145 tient : le geste affiché est le geste
demandé). Sonde `prompt`/`confirm` armée AVANT, restée **VIDE**.

**AFTER (état D) — LA CHARNIÈRE PROUVÉE AUX DEUX BOUTS, MÊME OBJET** :
- **AMONT**, écran du Mitarbeiter, `MEIN VERLAUF (16)` : `↩ P-TEST40-Kegel · zurückgebracht · T12-C ·
  **Zustand: defekt** · Annahme abgelehnt — P-n263 … · 1 · 19.08.2026, 01:34` — et juste au-dessus la
  remise d'origine, `➡ … **Zustand: einsatzbereit**` : le Lager a livré du sain, l'homme a refusé du
  cassé, et **les deux états coexistent sans s'écraser**. `Teile bei dir 7→6`.
- **AVAL**, Journal du Lager : `↩ Rückgabe · P-TEST40-Kegel · 1 · T12-C · Lager · **defekt** · Annahme
  abgelehnt — …`, l'Ausgabe d'origine marquée `ANNAHME ABGELEHNT` avec sa photo (`📎 Foto öffnen`).
- **AVAL**, `Bestand & Radar` : **`10 Stück | 6 | 1 | 3 | 3`**.

**EXPECTED_CHANGES** — dérivés, pas copiés : sol `10/6/0/4` → semis d'1 pièce (`draußen 7`, `verfügbar 3`)
→ refus rendant 1 pièce `defekt` (`draußen 6`, `defekt 1`, `verfügbar 10−6−1=3`). **`6+1+3=10` ✓.**
**Ce que cela réfute** : la pièce refusée pour casse **ne revient PAS dans le disponible** — `VERFÜGBAR`
tombe de 4 à 3 et y reste. Les trois lignes du 14.08 portent `einsatzbereit` parce que le `<select>` du
refus est resté à sa valeur PAR DÉFAUT pendant que le motif libre disait « Material defekt » :
**saisie de campagne, pas défaut** — c'est la première branche de l'alternative posée par la file.
Note : `VERFÜGBAR 3` = `MINDEST 3` et `UNTER MINDEST` reste **0** — le radar se déclenche STRICTEMENT
en dessous du seuil, pas à l'égalité.

**ACTION ③ — SOL RENDU**, deux suppressions par le `🗑` audité (motifs `P-n263 Sol rendu - …`).
**AFTER (A′)** : `10 | 6 | – | 4 | 3`, KPI `AKTUELL DRAUSSEN 6 · UNTER MINDEST 0 · LAGERWERT 600,00 €`,
`ECHTZEIT (29)`, `RÜCKGABEN OFFEN (1)`, et les **quatre** lignes Kegel identiques à l'état A.
Chunk `index-BMIaj4gX.js` re-relu au `script[src]` APRÈS le dernier geste.

**Console 0 erreur.** Réseau de cette moitié : **1 063 requêtes `/rest/v1/`, zéro 4xx/5xx** — 1 053 `GET`,
**9 `PATCH`** et **1 `POST` (`201`)**, tous expliqués : `POST` = création de la clé `file:` de la photo,
`state:fileindex` v21→22, `state:material` v78→79 (semis) + `notifv2` 744→745, `state:material` v79→80
(refus) + `notifv2` 745→746 + `state:eventlog` 686→687 + `eventlog_archiv` 99→100 (`logEreignis`),
`state:material` v80→81 et v81→82 (les deux suppressions). Aucun `PUT`/`DELETE`. **Aucun code touché.**
Capture : `n263-D-refus-defekt-1-verfuegbar-3`.

⚠ **RESTE P-\* À NETTOYER** : le blob photo uploadé à 01:33 (`P-N258-ablageort.png`) demeure dans
`state:fileindex` (v21→22) — le mouvement qui le portait a été supprimé, le fichier est donc **orphelin**.
Rien ne l'affiche ; à retirer au ménage de fin de campagne.

---

## `n°263` — LA LIGNE DU DISPONIBLE PORTAIT LE NOM DE LA CASSE (19.08 01:56→02:01)

Chunk **`index-43JwmQQ0.js`**, Version ID `1bfbc438-9184-4a18-b8f2-78302f6cf768`, relu au `script[src]`
AVANT le premier geste et APRÈS le dernier. Article `P-TEST40-Kegel` (`bestand 10`, `mindest 3`).
Sonde `prompt`/`confirm`/`alert` armée AVANT, restée VIDE, retirée dans le tick.

**BEFORE (état A)** — `ECHTZEIT (29)` · KPI `1 · 1 · 6 · 0` · `RÜCKGABEN OFFEN (1)`
`Bestand & Radar` : `10 Stück | 6 | – | 4 | 3`
Aperçu, lignes de l'article : `4 | Lager | — | — | Rückgabe | 18.08.2026 | zurück im Lager` ·
`6 | Alex Nguefack | T12-C | Alex Nguefack | Ausgabe (Depot) | 18.08.2026 | zugewiesen` ·
2 lignes `Plan (Mosaik)` (`3 bei Mitarbeiter` 17.02.2027, `0 im Lager` 15.02.2027).
**Aucune ligne `defekt`** — et c'est exact : `DEFEKT` vaut `–`.

**ACTION 1** — `Material-QR ▸ 📊 Übersicht ▸ RÜCKGABEN OFFEN ▸ ↩ Zurücknehmen / Details ▸
↩ Zurücknehmen (zurück ins Lager)` : `Baustelle = T12-C (6)`, `Menge = 1`, `Zustand = defekt`,
`Notiz = P-N263 Kontrolle — Kegel gebrochen`. Champs relus à leur `value` ; `✓ Zurücknehmen` né
`disabled: true`, ouvert par la saisie.

**AFTER (état B)** — `ECHTZEIT (30)` — la table gagne UNE ligne, et c'est la bonne :

| | menge | standort | letzte Bewegung | datum | status |
|---|---|---|---|---|---|
| ligne DEFEKT (**neuve**) | **1** | Lager | Rückgabe | **19.08.2026** | **`defekt`** |
| ligne LAGER | **4** | Lager | Rückgabe | **18.08.2026** | **`zurück im Lager`** |
| ligne draußen | 5 | Alex Nguefack | Ausgabe (Depot) | 18.08.2026 | `zugewiesen` |

`Bestand & Radar` : `10 | 5 | 1 | 4 | 3`. **Somme des lignes = 4 + 1 + 5 = 10 = Bestand.**
AVANT le correctif, la même mesure donnait UNE ligne `4 … DEFEKT` et une somme de **9**.
Noter la date de la ligne LAGER : elle reste au **18.08** — un retour cassé ne change pas le
disponible, donc il ne date pas sa ligne. Chaque ligne date de SON propre dernier mouvement.

**ACTION 2** — sélecteur de statut de l'aperçu → `defekt`.
**AFTER** — **une seule ligne rendue : `📦 P-TEST40-Kegel | 1 | Lager | — | — | Rückgabe |
19.08.2026 | defekt`**. C'est la conséquence que la file nommait (« un chef de dépôt lit *4 cassés*
là où il y en a 1 ») : elle est levée. Capture `n263-B-filtre-defekt-une-ligne-1`.

**ACTION 3 (contre-épreuve)** — même porte, un seul champ changé : `Menge = 1`,
`Zustand = einsatzbereit`, `Notiz = P-N263 Gegenprobe — heil zurueck`.
**AFTER (état C)** — ligne LAGER `5 … 19.08.2026 … zurück im Lager` (le retour sain l'a datée) et
**la ligne `1 … defekt` EST TOUJOURS LÀ**. Avant le correctif, l'état C effaçait le mot :
l'écran disait `5 … ZURÜCK IM LAGER` pendant qu'une pièce restait cassée.
`Bestand & Radar` : `10 | 4 | 1 | 5 | 3`. Somme `5 + 1 + 4 = 10`.
Capture `n263-C-etat-C-5-zurueck-et-1-defekt-persiste`.

**ACTION 4 (sol rendu)** — `🕓 Journal ▸ 🗑` sur les deux mouvements de campagne. La boîte auditée
nomme sa cible (`P-TEST40-Kegel · 1 · T12-C`) et exige un motif (`P-N263 Sol rendu - Kontrollfall
beendet`), sous le nom de l'opérateur.

**AFTER (état A′)** — `ECHTZEIT (29)` · KPI `1 · 1 · 6 · 0` · `RÜCKGABEN OFFEN (1)` ·
`Bestand & Radar` `10 | 6 | – | 4 | 3` · les 4 lignes de l'article **identiques à l'état A**.
Capture `n263-D-sol-rendu-10-6-tiret-4-3`.

**EXPECTED_CHANGES** — la ligne LAGER perd le mot `defekt` ; une ligne `defekt` apparaît avec la
quantité de `artikelStand.defekt` ; le filtre `defekt` rend cette ligne ; la somme des lignes de
l'article vaut le `Bestand` à chaque état.
**UNEXPECTED_CHANGES** — **aucun**. Témoins immobiles sur le bundle neuf : `ARTIKEL IM LAGER 25`,
`AKTUELL DRAUSSEN 6`, `UNTER MINDEST 0`, `LAGERWERT 600,00 €`, `INVENTAR (25)`, et les 6 pièces du
n°258 chez Alex Nguefack rendues intactes. Console **0 erreur** ; réseau **1 315 requêtes
`/rest/v1/`, toutes `2xx`, zéro 4xx/5xx**, dont **6 écritures et pas une de plus** :
`state:material` v82→83 · `state:notifv2` v746→747 · `state:material` v83→84 ·
`state:notifv2` v747→748 · `state:material` v84→85 · `state:material` v85→86.
**Aucun blob photo** cette fois (le formulaire de Rückgabe n'en demande pas) : rien d'orphelin.

## n°264 — L'APERÇU NOMMAIT UN PORTEUR, ET COMPTAIT POUR DEUX (19.08 02:40 → 02:51)

Chunk `index-C8RPg4sN.js` · Version ID `bf898af3-6f12-4d68-880e-e125ef6387a5` —
`script[src]` relu AVANT le premier geste ET après le dernier.
Objet jetable : `FINALTEST Funkgerät` (`M-4C3708`, bestand 5) sur `T12-B`.
`P-TEST40-Kegel` n'a pas bougé d'un centime : c'est le témoin immobile.

### BEFORE (état A, sur le bundle neuf, avant tout geste)
| écran | valeur |
|---|---|
| `ECHTZEIT-ÜBERSICHT — MATERIAL` | **(29)** lignes |
| KPI du suivi | `1 ARTIKEL DRAUSSEN · 1 BAUSTELLE MIT MATERIAL · 6 MENGE DRAUSSEN · 0 ÜBERFÄLLIG` |
| `FINALTEST Funkgerät` | `5 \| Lager \| — \| — \| Rückgabe \| 19.08.2026 \| ZURÜCK IM LAGER` |
| `P-TEST40-Kegel` (dehors) | `6 \| Alex Nguefack \| T12-C \| Alex Nguefack \| Ausgabe (Depot) \| ZUGEWIESEN` |
| `RÜCKGABEN OFFEN` | (1) |

### ACTION
Deux Ausgaben par la vraie porte (`📦 Artikel ▸ Ausgeben / Zurücknehmen ▸ ➡ Materialausgabe
starten`), champs relus à leur `value`, bouton né `disabled: true` jusqu'au motif obligatoire
« Warum NICHT ein Eingeplanter? » :

1. `T12-B` · Menge **2** · `direkt` · **Bertil Bornemann** · `einsatzbereit` · « P-N264 Kampagnenkontrolle »
2. `T12-B` · Menge **1** · `direkt` · **Chris Tekoh** · `einsatzbereit` · « P-N264 … zweiter Traeger »

### AFTER (état B — LE VERDICT)
| écran | valeur |
|---|---|
| `ECHTZEIT-ÜBERSICHT` | **(31)** — deux lignes là où il y en avait une |
| ligne 1 | `📦 FINALTEST Funkgerät \| **1** \| Chris Tekoh \| T12-B \| Chris Tekoh \| Ausgabe \| 19.08.2026 \| ZUGEWIESEN` |
| ligne 2 | `📦 FINALTEST Funkgerät \| **2** \| Bertil Bornemann \| T12-B \| Bertil Bornemann \| Ausgabe \| 19.08.2026 \| ZUGEWIESEN` |
| ligne LAGER | `📦 FINALTEST Funkgerät \| 2 \| Lager \| — \| — \| Ausgabe \| 19.08.2026 \| IM LAGER` |
| KPI | `2 · 2 · 9 · 0` — la répartition ne crée ni article, ni chantier, ni pièce |
| contre-épreuve, même écran | `P-TEST40-Kegel \| 6 \| Alex Nguefack \| T12-C` — **UNE** ligne, un seul porteur |
| second écran | `MITARBEITER-ANSICHT ▸ Alex Nguefack ▸ Material` → `NOCH BEI MIR (1)` · `P-TEST40-Kegel · **6** · 🚧 T12-C · 🕒 seit **14.08.2026, 09:23**` |

**EXPECTED_CHANGES** — deux lignes au lieu d'une, `1 + 2 + 2 = 5` = le bestand (invariant
MATERIAL), compteur `(29) → (31)`, aucune valeur du Kegel touchée.

**UNEXPECTED_CHANGES** — **une seule, et c'est une correction** : la ligne du Kegel était
datée `18.08.2026`, elle dit désormais `14.08.2026`. Motif mesuré : l'Ausgabe du 18.08 22:21
a été **stornée** au n°258 ; la garde `!storniert` la retire donc du choix du « dernier
mouvement ». Le `14.08` est exactement le `seit 14.08.2026, 09:23` que « Noch bei mir »
affiche de son côté : les deux écrans se recoupent, et une ligne ne date plus d'un mouvement
annulé.

### ÉTAT INTERMÉDIAIRE — LE PREMIER CORRECTIF N'A PAS TENU L'ÉCRAN
Chunk `index-B6lhuXa_.js` (Version `a0f492b5-5939-4ab1-82a5-8f60e5e2dda9`), banc 14/14 vert :
l'aperçu a rendu `(30)` et **UNE** ligne `FINALTEST Funkgerät \| 3 \| Chris Tekoh \| T12-B` —
la ligne du défaut, mot pour mot. Cause lue au `🕓 Journal`, pas devinée : quatre Ausgaben
**STORNIERT** du 18.08 (`23:41 · 2 Bertil`, `23:42 · 1 Chris`, `23:58 · 1 Chris`,
`23:59 · 1 Bertil`) dont les `STORNO-RÜCKBUCHUNG` sont bookées par le LAGER
(`erfasst von ma-4@example.invalid`) : le solde du CHANTIER retombe juste, le solde PERSONNEL
gardait un fantôme — Chris pesait 3 au lieu de 1 et absorbait tout le disponible. Garde
ajoutée : `!storniert && !fehlgeschlagen`, déjà écrite deux fois dans le même fichier.

### SOL RENDU
`✕ Ganze Position stornieren` (n°261, re-joué sur le bundle neuf) : la boîte annonce
`FINALTEST Funkgerät · 3 Stück · T12-B` · `⚠ Betrifft die GANZE Position` · `2× Ausgabe:` ·
`• 19.08.2026, 02:40 · 1 · Chris Tekoh` · `• 19.08.2026, 02:40 · 2 · Bertil Bornemann`,
Grund obligatoire, bouton né `disabled: true`. Après : `ECHTZEIT (29)`, KPI `1 · 1 · 6 · 0`,
`FINALTEST Funkgerät 5 \| Lager \| ZURÜCK IM LAGER` (`5 im Lager` sur sa carte),
`P-TEST40-Kegel · 4 im Lager · 6 draußen`, `RÜCKGABEN OFFEN (1)` — état A à l'identique.

### CONSOLE / RÉSEAU
Console **0 erreur**. Réseau de la navigation du verdict : **398 appels `/rest/v1/`, ZÉRO
4xx/5xx** — 391 `GET 200` et **6 `PATCH 200`, toutes nommées** : `state:material` v88→89 puis
v89→90 (les deux stornos et leurs Rückbuchungen), `state:eventlog` v687→688 et v688→689,
`state:eventlog_archiv` v100→101 et v101→102. Aucun blob photo créé (l'Ausgabe directe n'en
demande pas) : rien d'orphelin. Dump : `docs/AUTOPILOT/local/n264-reseau.txt`.

---

## n°265 — LA RELANCE « RÜCKGABE FÄLLIG » PARTAIT AU DERNIER SERVI, AVEC LA QUANTITÉ DE TOUS

Tick du 19.08 01:04→01:45. Production, profil **Administrator** (session retrouvée sur disque,
AUCUN re-login). Trois bundles successifs, `script[src]` relu AVANT chaque geste :
`index-C8RPg4sN.js` (état du défaut) → `index-DKoRjjLf.js` (1er correctif, Version ID
`73944eca-07e8-4384-b915-fd2332422e27`) → `index-B0HKIlEv.js` (2e correctif, Version ID
`3894eba8-1ace-4515-9d06-90a04603ddde`).

### BEFORE — le sol, mesuré avant tout geste
`Material-QR ▸ 📊 Übersicht` : KPI **`1 · 1 · 6 · 0`** (Artikel draußen · Baustellen mit Material ·
Menge draußen · **überfällig**), `ECHTZEIT-ÜBERSICHT (29)`, `RÜCKGABEN OFFEN (1)`,
`FINALTEST Funkgerät 5 im Lager`. Cloches : **T14-MA-B = 10**, **T14-MA-C = 4**, aucune
« Material-Rückgabe fällig » chez l'un ni chez l'autre.

### ACTION 1 — le semis qui rend le cas jouable
La relance n'existe que si `baustelleEnde(weeks, baustelle) < now` : il fallait un Einsatz
**terminé**. `T10-BAU-CONFIRM` (KW 33 · 10.08-16.08.26, dernier jour planifié **So 16.08**,
`08:00-16:00`) est passée depuis trois jours — aucune mutation du PLAN n'a donc été nécessaire.
Deux Ausgaben par la vraie porte (`📦 Artikel ▸ Ausgeben ▸ ➡ Materialausgabe starten`, champs relus
à leur `value`, bouton né `disabled: true` jusqu'au motif obligatoire « Warum NICHT ein
Eingeplanter? ») : **2 pièces à T14-MA-B**, puis **1 à T14-MA-C** — deux Mitarbeiter **de la
campagne**, jamais un vrai salarié : une notification part sur un téléphone.

### AFTER 1 — LE DÉFAUT, DIT PAR LES CLOCHES
* KPI **`2 · 2 · 9 · 1`** — `ÜBERFÄLLIG` passe de 0 à **1** ; `ECHTZEIT (31)` ;
  `RÜCKGABEN OFFEN (2)` avec `📦 FINALTEST Funkgerät · 🚧 T10-BAU-CONFIRM · ⏰ ÜBERFÄLLIG ·
  3 draußen · 👤 zuletzt bei T14-MA-C`.
* **T14-MA-C (1 pièce) : `4 → 6`** — « Material-Rückgabe fällig — FINALTEST Funkgerät · **3** ·
  T10-BAU-CONFIRM — bitte ins Lager zurückbringen. »
* **T14-MA-B (2 pièces sur 3) : `10 → 11`, et AUCUNE relance.** Celui qui en porte le plus
  n'est prévenu de rien.
* **LE DISCRIMINANT EST DANS LA MÊME CLOCHE** : sous la relance à 3, T14-MA-C lit
  « Material übernommen — FINALTEST Funkgerät · **1 Stück** · T10-BAU-CONFIRM ». L'application
  connaît le bon nombre pour cet homme, et lui en réclame trois fois plus dans le message d'à côté.

### CORRECTIF 1 — la règle sort de l'aperçu et devient l'autorité des deux lecteurs
`material/logic.js#traegerAnteile` (neuf) porte la répartition par porteur que le n°264 avait
écrite DANS `echtzeitUebersicht` ; l'aperçu l'appelle désormais au lieu de la refaire, et
`rueckgabeFaelligNotifikationen` la lit aussi. L'id du destinataire vient du mouvement
(`empfaengerId`, écrit par le repository à l'Ausgabe) ; le rapprochement par NOM ne sert plus que
de repli. Effet de bord réparé au passage : `letzterEmpfaenger` se rabat sur `b.wer` quand
l'`empfaenger` manque — c'est-à-dire sur **l'opérateur du Lager**, à qui on demandait de rapporter
ce qu'il n'a jamais pris.

### AFTER 2 — le verdict d'écran (`index-DKoRjjLf.js`)
* **T14-MA-B : `11 → 12`** — « Material-Rückgabe fällig · **2** · T10-BAU-CONFIRM », et juste
  dessous son propre « Material übernommen · **2 Stück** » : **les deux messages disent enfin le
  même nombre**.
* **T14-MA-C : `6 → 6`** — la même entrée passe de **3** à **1** (id repris, donc remplacée et non
  doublée), d'accord avec son « Material übernommen · 1 Stück ».
* **VOISIN RE-JOUÉ (n°264, que le refactor rendait STALE)** : `ECHTZEIT (31)` rend toujours DEUX
  lignes — `1 · T14-MA-C · T10-BAU-CONFIRM · ZUGEWIESEN` et `2 · T14-MA-B · … · ZUGEWIESEN` —
  plus `2 · Lager · IM LAGER` : **1+2+2 = 5 = bestand** (invariant MATERIAL). Témoins immobiles :
  `P-TEST40-Kegel 4 · Lager` et `6 · Alex Nguefack · T12-C · 14.08.2026 · ZUGEWIESEN`.

### AFTER 3 — CE QUE LE SOL RENDU A RÉVÉLÉ : LE CORRECTIF AVAIT CRÉÉ UN DOUBLON
`✕ Ganze Position stornieren` (boîte du n°261, re-jouée sur le bundle neuf : `FINALTEST Funkgerät ·
3 Stück · T10-BAU-CONFIRM` · `2× Ausgabe: • 1 · T14-MA-C • 2 · T14-MA-B`, motif obligatoire) rend
bien le sol — KPI `1 · 1 · 6 · 0`, `ECHTZEIT (29)`, `5 im Lager`, `RÜCKGABEN OFFEN (1)`. **Mais la
cloche de T14-MA-B passe `12 → 13` et porte DEUX « Material-Rückgabe fällig · 2 ·
T10-BAU-CONFIRM » identiques.** Cause : un storno de position rend les Übergaben **une par une** ;
le temps d'un battement la position n'a plus qu'UN porteur, le survivant devient « le premier », et
mon id `…:ma` réservé au premier porteur s'ajoute à son `…:ma:<id>`. **Un id qui dépend de la
COMPOSITION DU GROUPE n'est pas déterministe.**

### CORRECTIF 2 — l'id ne dépend que de (position × personne), et l'ancien se RETIRE
`rueckgabeFaelligBasis(o)` (neuf, une seule autorité pour la clé) ; chaque porteur reçoit
`…:ma:<maId>`, jamais `…:ma`. L'ancienne notification globale d'avant le n°265 n'a plus d'émetteur
pour la remplacer : la sentinelle la **retire** (`notificationsRepository.zurueckziehen`, §11.1 —
« l'émetteur du fait est celui qui la retire, avec l'id déterministe qu'il avait utilisé » ; une
lecture, écriture seulement s'il retire vraiment).

### AFTER 4 — le verdict d'écran du 2e correctif (`index-B0HKIlEv.js`)
Même semis rejoué (2 → T14-MA-B, 1 → T14-MA-C, `T10-BAU-CONFIRM`) :
* **T14-MA-B : exactement UNE relance**, « · **2** · » (badge 13, inchangé : l'ancienne `…:ma`
  retirée compense la nouvelle « Material übernommen ») ;
* **T14-MA-C : exactement UNE relance**, « · **1** · » (`6 → 7`) ;
* **LE CAS QUI AVAIT ÉCHOUÉ, RE-JOUÉ TEL QUEL** : `✕ Ganze Position stornieren` → sol rendu
  (`1 · 1 · 6 · 0`, `ECHTZEIT (29)`, `5 im Lager`, `RÜCKGABEN OFFEN (1)`, témoins Kegel intacts)
  **et T14-MA-B garde UNE seule relance, badge 13 inchangé**. Le doublon ne revient pas.

### UNEXPECTED_CHANGES
Aucun sur les témoins de la campagne : `P-TEST40-Kegel` n'a pas bougé d'une pièce (4 im Lager /
6 chez Alex Nguefack sur T12-C, `seit 14.08.2026`) à AUCUN des six états.
**UN CONSTAT NEUF, non corrigé à dessein (unité atomique)** : après le retour du matériel, les
relances **restent** — T14-MA-B, T14-MA-C et la Disposition (« FINALTEST Funkgerät · 2 ·
T10-BAU-CONFIRM — Einsatz beendet, Material noch draußen ») portent encore une demande de retour
alors que `ÜBERFÄLLIG = 0` et que les 5 pièces sont au Lager. C'est la **sortie de la famille**,
la même forme que le n°234 REVERS, et la doctrine existe déjà (§11.1). Inscrit en `RETEST-QUEUE`,
`P2` — pas dans ce commit : décider QUAND la relance devient caduque est une décision d'écran.

### VERDICTS TECHNIQUES
Console **0 erreur** aux deux mesures. Réseau `/rest/v1/` : **195× `200`** (fenêtre du 1er
correctif) et **253× `200`** (fenêtre du 2e), **zéro 4xx/5xx** — dumps
`docs/AUTOPILOT/local/n265-reseau.txt` et `n265b-reseau.txt`. Banc `n265` **23/23 à deux étages**,
rouge-avant **10/19** (1er correctif) puis **4/23** (2e), les deux par MUTATION du producteur —
jamais par un import manquant. Suite complète **523 fichiers / 8 077 tests verts**, `eslint` 0.

---

## § `n°266` — LA RELANCE RESTAIT APRÈS QUE TOUT SOIT RENTRÉ

**BEFORE** (19.08 01:55→02:02, chunk `index-B0HKIlEv.js`, profil Administrator)

| lieu | valeur lue |
|---|---|
| `Material-QR ▸ Übersicht` | `ARTIKEL DRAUSSEN 1` · `BAUSTELLEN MIT MATERIAL 1` · `MENGE DRAUSSEN 6` · **`ÜBERFÄLLIG 0`** · `ECHTZEIT (29)` |
| `RÜCKGABEN OFFEN (1)` | le seul témoin `P-TEST40-Kegel · T12-C · 6 draußen · seit 14.08.2026 · zuletzt bei Alex Nguefack` — **la position `FINALTEST Funkgerät · T10-BAU-CONFIRM` a disparu** |
| cloche Disposition | badge **78** · `FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — Einsatz beendet, Material noch draußen. Zurückholen oder Träger anschreiben.` (16 Min.) |
| cloche T14-MA-B | badge **13** · `FINALTEST Funkgerät · 2 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen.` (34 Min.) |
| cloche T14-MA-C | badge **7** · `FINALTEST Funkgerät · 1 · T10-BAU-CONFIRM — bitte ins Lager zurückbringen.` (20 Min.) |

**ACTION** — aucun geste métier. Le correctif déployé (`index-BnEeSyBk.js`,
Version ID `5b9975e2-02e1-4877-bdc5-6de26f90bc0a`) fait travailler la sentinelle
au chargement du shell Dispo : elle se relit et retire ce qu'elle n'émettrait
plus (`notificationsRepository.raeumeAuf`).

**AFTER** (19.08 02:14→02:19, chunk `index-BnEeSyBk.js` relu au `script[src]`)

| lieu | valeur lue |
|---|---|
| cloche Disposition | badge **77** · filtre `Alle` : **0×** `Material-Rückgabe fällig`, **0×** `Material noch draußen`, **0×** `FINALTEST Funkgerät` |
| cloche T14-MA-B | badge **12** · filtre `Alle` : **0×** relance, **0×** `FINALTEST Funkgerät`, **`Material übernommen` toujours présent (1)** |
| cloche T14-MA-C | badge **6** (`aria-label="Benachrichtigungen (6)"`, `ZU ERLEDIGEN 6`) · filtre `Alle` **et groupes dépliés** (`einzeln zeigen`) : **0×** relance, **0×** `noch draußen`, **0×** `T10-BAU-CONFIRM` dans une relance · les six restants lus un par un : `2× Material übernommen` (56 Min., 1 Std.), `Neue Schicht zugewiesen` ×3 (`T18-BAU-KRANK` 2 Tg., `T18-BAU-NACH-KRANK` 5 Tg., `T14-BAU-PRAESENZ` 5 Tg.), `Schicht als NICHT durchgeführt erfasst` (06.08.26 · `T14-BAU-PRAESENZ`, 5 Tg.) — **2+3+1 = 6** · *mesuré le 19.08 04:36, même chunk `index-BnEeSyBk.js` relu au `script[src]`* |

**EXPECTED_CHANGES** — trois relances retirées, trois badges à −1.
**MESURÉ** : **les trois** (`78→77`, `13→12`, `7→6`). Aucune relance ne survit
chez aucun des trois destinataires.

**UNEXPECTED_CHANGES** — aucun **du fait du correctif**. Les familles voisines
de la même cloche sont intactes des deux côtés : `Material-Übergabe abgelehnt
(3×)`, `Mindestbestand unterschritten (2×)`, `Material geplant (4×)`,
`LN 2× abgelehnt — Eskalation`, `ZU ERLEDIGEN 40` côté Dispo ; `Material
übernommen` côté T14-MA-B et T14-MA-C — c'est précisément le message voisin que
le `n°265` avait pris pour discriminant, et il n'a pas bougé.

**MAIS l'immobilité de ce voisin, elle, n'était pas la bonne nouvelle qu'on a
crue** (relevé au tick de la 3ᵉ cloche, 19.08 04:38). Confronté au module
Material du même homme, il ment :

| lieu | valeur lue |
|---|---|
| cloche T14-MA-C | `2× Material übernommen — FINALTEST Funkgerät · 1 Stück · T10-BAU-CONFIRM — **bitte Rückgabe im Blick behalten.**`, comptés dans `ZU ERLEDIGEN` |
| `T14-MA-C ▸ 📦 MEIN MATERIAL` | `0 offene Positionen` · `0 Teile bei dir` · `0 Baustellen` · `0 in Prüfung` · **`NOCH BEI MIR (0)`** · « ✓ Alles zurückgegeben » |
| `MEIN VERLAUF (4)` | 03:25 ➡ `mitgenommen` **⊘ storniert** · 03:27 ↩ `Ausgabe storniert` · 03:39 ➡ `mitgenommen` **⊘ storniert** · 03:41 ↩ `Ausgabe storniert` — 1 pièce chacune |

Les DEUX remises qui ont produit les deux avis ont été **annulées** deux
minutes après chacune ; l'homme porte **0** et sa cloche lui demande deux fois
de garder la restitution à l'œil. Même famille (iii), **une porte plus loin** :
`Material übernommen` n'est pas émis par une sentinelle (donc hors périmètre du
balayage du `n°266`) mais par `materialRepository.bewegungBuchen`, au moment du
geste — personne ne repasse jamais devant lui. Les deux remises datent de 03:25
et 03:39, **après** le déploiement de 02:14 : ce n'est pas une régression, c'est
un angle mort jamais couvert. → file `P2`.

### VERDICTS TECHNIQUES
Banc `n266` **15/15 à deux étages** (UNIT 9 · KETTE 6), **rouge-avant 11/15**
par MUTATION de la règle de sortie (`hinfaelligeMeldungIds` rendue muette) —
jamais par un import manquant. `eslint` **0** sur les 7 fichiers touchés. Suite
complète **524 fichiers / 8 092 tests verts** (2ᵉ passage ; le 1ᵉʳ portait un
`Test timed out in 5000ms` de charge sur `szenario.27b · J5`, vert seul en
139 ms — voir `FLAKY.md`). Build vert `index-BnEeSyBk.js`, déploiement `EXIT=0`.
Console et réseau de la fenêtre AFTER, relevés le 19.08 04:37 sur la fenêtre de
la 3ᵉ cloche : **console niveau `error` = 0** (1 message en tout, ni erreur ni
avertissement) ; **réseau = 772 requêtes REST/Supabase, toutes `[200]`**, zéro
4xx et zéro 5xx sur `/rest/v1/`.

---

# § SENTINELLE ① `KraftstoffWaechter` — LA SORTIE DU TANKBELEG (19.08, 04:57 → 05:06)

Unité : RETEST `P1`, file ligne 93 (balayage de famille du `n°266` : quatre
Wächter portaient le même motif « elle sait entrer, pas sortir » ; une seule
avait été mesurée). **Aucun code touché ce tick** — mesure seule sur le chunk
déployé `index-BnEeSyBk.js`, relu au `script[src]` AVANT le premier geste.

## POURQUOI UN SEMIS

Le fait à juger n'existait plus. `state:fuelreq` ne portait qu'**une** Anfrage
« Beleg fehlt » (`3bc1df9c`, 6,98 €), et elle est sous `Belegverlust` depuis le
18.08 08:22 : `belegFehlt()` répond `false`, la chasse est close **par la
règle** (§4.3) — pas par un défaut. Sans fait, pas d'unité. Semis `P-N266K`
(cf. TEST-DATA), écrit par le pont de la page `window.storage.set` — jamais par
un `import('/src/…')` console, qui fabriquerait une seconde instance.

## BEFORE (sol, 19.08 04:56)

    Leitstand ▸ Belege & Konten   FREIGEGEBEN — BELEG FEHLT (1) · BELEG ERHALTEN — PRÜFUNG (1) · ABGESCHLOSSEN (0)
    Anfragen ▸ en-tête           6,98 € bisher diesen Monat · 11,39 € hochgerechnet
    Konten (4)                   dorian-hellmann −28,48 € · 22zxqsj −0,59 € · T14-MA-B 0,00 € · T4-MA-STORNO 0,00 €
    Cloche T4-MA-STORNO          aria-label="Benachrichtigungen (37)" · ZU ERLEDIGEN 35 · 0 ligne « Tankbeleg »
    state:notifv2                v764 · 354 entrées · 0 id `ks-beleg-mahnung:` · 0 id `beleg-fehlt:`
    state:fuelreq                v67 · 4 anfragen / 5 transaktionen / 5 belege

## ACTION

1. semis `P-N266K-ANFRAGE-1/-TX-1/-BELEG-1` (5,00 €, transaktion datée du
   14.08 02:57Z = **5 jours**), puis rechargement complet ;
2. semis `P-N266K-ANFRAGE-2/…-BELEG-2` (4,00 €, même âge) — **contre-épreuve** :
   même préfixe, même typ, elle doit SURVIVRE ;
3. dépôt du justificatif **par le chemin de l'app**, côté Mitarbeiter :
   `Öffnen` de la notification (son `ziel {tab:"antr", bereich:"kraftstoff"}`
   ouvre `⛽ Meine Anfragen`) → `📷 Beleg oder PDF hinzufügen`
   (`P-N266K-tankbeleg.pdf`, OCR lu **5,00 €**) → `Betrag 5.00` → Baustelle
   `T12-A` (déjà cochée) → `Beleg senden` ;
4. rechargement complet (le shell Dispo remonte la sentinelle) ;
5. second rechargement complet — épreuve de NO-REENTRY ;
6. purge du semis, puis re-mesure du sol.

## AFTER — CE QUI DEVAIT CHANGER

    Sentinelle → ENTRÉE (après 1 et 2)
      Leitstand                  FREIGEGEBEN — BELEG FEHLT (1) → (3), les 2 semis portant « 🧾 BELEG FEHLT SEIT 5 TAGEN »
      bandeau                    « 🚨 2 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt: T4-MA-STORNO, T4-MA-STORNO »
      Cloche T4-MA-STORNO        37 → 39 · INFOS = 2× « Tankbeleg fehlt noch — Bitte lade den Beleg deiner
                                 letzten Tankfüllung hoch. (5 Tage offen) »   (priorité `normal` → INFOS, pas ZU ERLEDIGEN)
      state:notifv2              v764 → v768 · ids `ks-beleg-mahnung:P-N266K-BELEG-1:3` et `…-BELEG-2:3`, typ `tankbeleg_mahnung`

    Sentinelle → SORTIE (après 3 et 4)
      Cloche T4-MA-STORNO        INFOS = 1× « Tankbeleg fehlt noch » · badge 37
      survivante                 `ks-beleg-mahnung:P-N266K-BELEG-2:3` — LE MÉNAGE RETIRE L'OBSOLÈTE, IL NE BALAIE PAS LA FAMILLE
      Leitstand                  FREIGEGEBEN — BELEG FEHLT (3) → (2) · BELEG ERHALTEN — PRÜFUNG (1) → (2)

    ARITHMÉTIQUE DE LA CLOCHE, RÉCONCILIÉE (et pas arrondie)
      37 (sol) + 2 (mahnungen) − 1 (lue) − 1 (retirée, non lue) = 37.
      `state:notifstatus` v87 porte `ks-beleg-mahnung:P-N266K-BELEG-2:3 → {g:"…T02:59:45Z"}` :
      le `Öffnen` que j'ai cliqué appartenait au semis 2, pas au 1. C'est bien
      UNE notification qui a été retirée, pas deux.

## AFTER — CE QUI NE DEVAIT PAS CHANGER (et n'a pas changé)

    MONEY   MEIN KRAFTSTOFF-KONTO (côté MA)    0,00 € avant → 0,00 € après
            Konten du Leitstand (4)            −28,48 · −0,59 · 0,00 · 0,00 — identiques au centime
            Beleg déposé                       belegBetrag 5,00 = betragGesendet 5,00 · `verbuchtDifferenz: 0`
            notification de différence         AUCUNE (`tankbeleg_differenz` : les 2 en base sont celles de `22zxqsj`, −0,12 € et −0,17 €, antérieures)
    STATUS  la sœur `…BELEG-2:3`               présente avant ET après — aucune transition muette sur un objet non concerné
    NO-REENTRY  2ᵉ chargement complet          `state:notifv2` toujours **v768**, 356 entrées, 1 seul `ks-beleg-mahnung:` — le ménage
                                               n'écrit RIEN quand il n'y a rien d'obsolète (pas même une version)

## CHANGEMENT INATTENDU — ET IL EST RÉEL

    Anfragen ▸ « bisher diesen Monat »   15,98 € → 10,98 € quand le Beleg de 5,00 € arrive.

L'argent est sorti, le justificatif le confirme, et le total du mois **baisse
de 5,00 €**. Cause lue dans le code : `LeitstandAnfragen.jsx` l. 256 ne compte
que `status === "angenommen"` ; `beleg_erhalten` quitte la population, et
`kraftstoffPrognose` extrapole le mois sur ce reste. Antérieur au `n°266`, donc
**pas une régression** — et **pas un euro perdu en base** : c'est la lecture qui
est fausse, pas l'écriture. Consigné en file `P1` (famille (ii)), non traité
ici : une unité atomique, un défaut.

## NETTOYAGE ET RE-MESURE DU SOL (05:05)

    state:fuelreq   v70 → v71 · retour à 4 anfragen / 5 transaktionen / 5 belege
    state:notifv2   v768 → v770 · retour à **354** entrées (mahnung de la sœur + avis `tankbeleg_eingereicht` du semis retirés)
    state:notifstatus v87 → v88 · entrée `P-N266K` purgée
    file:6owuwvx    vidé · retiré de `state:fileindex` (22 → 21) — la ligne KV subsiste en coquille : `window.storage` n'efface pas une clé
    ÉCRAN           6,98 € bisher diesen Monat · 11,39 € hochgerechnet · plus de bandeau 🚨
                    FREIGEGEBEN — BELEG FEHLT (1) · BELEG ERHALTEN — PRÜFUNG (1) · ABGESCHLOSSEN (0)
                    Konten (4) identiques · cloche T4-MA-STORNO **37** · 0 ligne « Tankbeleg »

## VERDICTS TECHNIQUES

Aucun code touché : ni lint, ni banc, ni build, ni déploiement — la mesure seule.
Console niveau `error` : **0**, aux deux relevés (après la sortie, puis après le
nettoyage). Réseau de la fenêtre finale : **448 requêtes `/rest/v1`, toutes
`[200]`** — zéro 4xx, zéro 5xx. Artefact d'outil consigné : le clic de la barre
latérale reste intercepté par l'en-tête sticky (`.side-grp-h`) → activation **au
clavier** sur le vrai contrôle, comme au tick précédent. Ce n'est pas un défaut
d'application.

---

## SENTINELLE ② `FuhrparkWaechter` — LA TÜV REPOUSSÉE (19.08, chunk `index-BnEeSyBk.js`)

### BEFORE (A) — 4 véhicules à TÜV périmée, aucun semis

    fahrzeug FINALTEST-FZ-02   tuevBis = 2026-08-09   (« abgelaufen », 10 jours)
    cloche dispo:fuhrpark      12   = 4× « TÜV läuft JETZT ab » + 8× « TÜV-Termin planen »
    cloche dispo:chefin        29   dont les 12 mêmes (groupe « 4× » + 8 INFOS)
    KPI cockpit                ⚠ TÜV fällig: 4
    écran TÜV & Wartung        TÜV FÄLLIG / DEMNÄCHST (4)
    témoins non touchés        DA-ERB 550 (01.02.26) · DA-AB 4100 (01.03.26) · DA-AB 2070 (22.07.26)

### ACTION

    Fuhrpark ▸ Fahrzeugliste ▸ FINALTEST-FZ-02 ▸ ✎ Bearbeiten
      TÜV bis : 2026-08-09 → 2027-06-30      (valeur relue dans input[type=date].value)
    ▸ Speichern

### AFTER (B) — sans rechargement

    cloche dispo:fuhrpark      12 → 9     (−3 : les 3 étages du véhicule réparé)
    cloche dispo:chefin        29 → 26    (−3 : les mêmes, à l'autre bout)
    KPI cockpit                4 → 3
    écran TÜV & Wartung        (4) → (3) ; ligne du véhicule  30.06.27 · ✓ IN ORDNUNG
    panneau (les 2 profils)    FINALTEST-FZ-02 : 0 occurrence
                               9 messages restants = 3 PAR véhicule survivant

### EXPECTED_CHANGES

Le retrait des 3 messages `fz-tuev:<id>:{60,30,7}` du véhicule réparé, à ses
DEUX adresses ; la baisse des deux badges de 3 ; la bascule du véhicule en
« ✓ IN ORDNUNG » ; le KPI et le panneau `TÜV FÄLLIG` qui passent de 4 à 3.

### UNEXPECTED_CHANGES

**Aucun.** Les trois véhicules témoins gardent leurs 3 messages chacun, aux deux
adresses. Les 17 autres notifications de la chefin (Kraftstoff-Freigabe,
Wirtschaftlichkeit, Nachtrag, Urlaubsantrag) sont intactes : 29 − 12 = 17, et
26 − 9 = 17. Aucun euro, aucune heure, aucun statut d'un autre module n'a bougé —
le geste ne touche qu'un champ de date sur un objet de campagne.

### DURABILITÉ / NO-REENTRY

    rechargement complet n°1   → 9    (le retrait a survécu au store)
    rechargement complet n°2   → 9    (rien retiré, rien ré-émis)

Le cache `gesendet` du composant repart vide à chaque montage : le lot complet
est réémis à chaque fois et le résultat ne bouge pas.

### A′ — SOL RENDU

    TÜV bis remis à 2026-08-09
    cloche dispo:fuhrpark      9 → 12    cloche dispo:chefin   26 → 29
    KPI                        3 → 4     panneau chefin  groupe « 4× » + 8 INFOS
    ligne du véhicule          TÜV 09.08.26 · ABGELAUFEN

Le sol est rendu au message près, et l'ENTRÉE est prouvée une seconde fois —
déclenchée par le changement, non par un premier chargement.

### VERDICTS TECHNIQUES

Aucun code touché. Console `error` : **0**. Réseau : **1 242 requêtes
`/rest/v1`, toutes `[200]`**. Invariants touchés : **STATUS** (une échéance ne
peut pas être « périmée » ici et « en ordre » là — les cinq surfaces disent la
même chose à chaque état) et **IDENTITY** (le message retiré est celui du
véhicule réparé, pas celui d'un homonyme de famille).

---

## § sentinelle ③ `AbwesenheitWaechter` — l'AU nachgereicht (19.08, corrélation `P-N266A-20260819-001`)

Chunk `index-BnEeSyBk.js`. Aucun code touché.

### BEFORE — le sol

    Abwesenheiten   KRANKMELDUNG OHNE AU-BESCHEINIGUNG (1)
                    T14-MA-B · 25.08–27.08 · 0 Tage ohne AU (sans puce ERINNERT)
    cloches         master 77 · verwaltung 22 · lohn 10 · ma:74mhuf0 37
    state:antraege  v82 · 10 Antraege · aucun krank genehmigt sans fileId en retard
    state:notifv2   v772 · 354 entrees · 0 id « au-fehlt: »
    Lohn-Monat      T4-MA-STORNO 1 · 4:00 · 88,00 €   |   Summe 3 · 19:00 · 88,00 €

### ACTION 1 — le semis, par le chemin de l'app

`Anträge ▸ ☎ Abwesenheit erfassen` ×2 sur `T4-MA-STORNO` :
`758vf1f` 01.08→02.08 (18 j) et `p8t34vp` 04.08→05.08 (15 j), tous deux
`genehmigt`, sans `fileId`, `quelle: buero`, `detail` portant `P-N266A`.

### AFTER 1 — l'entrée

    Abwesenheiten   (1) → (3)   18 Tage / 15 Tage, chacune « ERINNERT · 14 TAGE »
    master          77 → 79 → 81   (+2 par Antrag, sans rechargement)
    verwaltung      22 → 24        lohn  10 → 12        ma:74mhuf0  37 → 39
    state:antraege  v82 → v84 · 12 Antraege
    state:notifv2   v772 → v774 · 354 → 360 · 6 ids :
                      au-fehlt:758vf1f:14              → ma:74mhuf0
                      au-fehlt:758vf1f:14:verwaltung   → dispo:verwaltung
                      au-fehlt:758vf1f:14:lohn         → dispo:lohn
                      au-fehlt:p8t34vp:14 / :verwaltung / :lohn

EXPECTED_CHANGES : la liste des dossiers sans pièce, les 4 cloches, `state:antraege`,
`state:notifv2`. UNEXPECTED_CHANGES : **aucun** — `Lohn-Monat` inchangé au centime,
`URLAUB (GENEHMIGT) (2)` et `KRANK (BESTÄTIGT) (2)` inchangés, aucun
`krank_im_urlaub` émis (les périodes ne recouvrent aucun Urlaub genehmigt).

### ACTION 2 — la sortie, par le chemin de l'app

`Abwesenheiten ▸ ligne 01.08.26 – 02.08.26 ▸ 📎 AU nachreichen ▸
P-N266A-au-bescheinigung.pdf`.

### AFTER 2 — le retrait, aux TROIS destinataires

    Abwesenheiten   (3) → (2)                       (sans rechargement)
    master          81 → 79      verwaltung 24 → 23      lohn 12 → 11
    ma:74mhuf0      39 → 38
    reste a l ecran      partout : « 2026-08-04 – 2026-08-05 — 15 Tage » (la soeur)
    disparu partout      « 2026-08-01 – 2026-08-02 — 18 Tage »
    state:notifv2   v774 → v775 · 360 → 357 · restent au-fehlt:p8t34vp:14 / :verwaltung / :lohn
    antrag 758vf1f  fileId g7rt4y6 · fname P-N266A-au-bescheinigung.pdf
                    auNachgereicht { am 2026-08-19T03:54:35Z, von Administrator }

EXPECTED_CHANGES : les 3 relances de la cible, aux 3 adresses ; l'Antrag reçoit sa
pièce. UNEXPECTED_CHANGES : **aucun** — la sœur intacte aux 3 adresses,
`Lohn-Monat` inchangé, le témoin `T14-MA-B · 0 Tage` intact.

### NO-REENTRY

    rechargement complet n°1   → cloche 79 · state:notifv2 v775 · 357
    rechargement complet n°2   → cloche 79 · state:notifv2 v775 · 357

Le cache `gesendet` repart vide à chaque montage : le lot est ré-évalué en entier
et le résultat ne bouge pas.

### A′ — SOL RENDU (et seconde porte de sortie)

    semis efface : 758vf1f + p8t34vp retires   state:antraege v85 → v86 · 10 Antraege
    → la sentinelle retire d ELLE-MEME les 3 relances de la soeur (plus dans le soll)
    state:notifv2   v775 → v776 · 357 → 354 = le compte de depart · 0 id « au-fehlt: »
    cloches         77 · 22 · 10 · 37          (les quatre, au chiffre pres)
    Abwesenheiten   KRANKMELDUNG OHNE AU-BESCHEINIGUNG (1) · T14-MA-B · 0 Tage
    Lohn-Monat      T4-MA-STORNO 1 · 4:00 · 88,00 €   |   Summe 3 · 19:00 · 88,00 €
    state:fileindex 22 → 21 (g7rt4y6 retire) · blob file:g7rt4y6 vide

### VERDICTS TECHNIQUES

Aucun code touché. Console `error` : **0** (relevé `all`). Réseau : **202 requêtes
`/rest/v1`, toutes `[200]`** sur le dernier chargement complet. Invariants touchés :
**MONEY** (pas un centime, avant/pendant/après), **IDENTITY** (le retrait vise le
dossier qui a reçu sa pièce, pas un frère de famille), **STATUS** (un dossier ne
peut pas être « sans pièce » chez le Lohn et « réglé » chez la Verwaltung — les
trois boîtes disent la même chose au même instant).

## 19.08 · n°267 — la prévision du mois comptait une étape de file, pas de l'argent

**Objet** : panneau §4.3 « prévision du mois », profil ⛽ Kraftstoff → ⛽ Anfragen.
**Particularité de ce diff** : la condition retournée n'est PAS un état métier — c'est
le CODE. Aucune donnée de production n'a bougé de tout le tick, et c'est la preuve
la plus forte disponible ici : `state:fuelreq` est resté à la **version 71**, avec les
mêmes quatre Anfragen et les mêmes quatre statuts, avant comme après.

| | BEFORE (`index-BnEeSyBk.js`) | AFTER (`index-L0XS2Cyp.js`) |
|---|---|---|
| `bisher diesen Monat` | **6,98 €** | **13,98 €** |
| `hochgerechnet auf den Monat` | **11,39 €** | **22,81 €** |
| `teuerstes Fahrzeug` | `imp-da-ab-1100 · 6,98 €` | `imp-da-ab-1100 · 13,98 €` |
| `mit Fahrgemeinschaft vermeidbar` | absente | absente (`fgPotenzial 0`) |
| cartes de la file | 4 (`ABGELEHNT 5,76` · `BELEG ERHALTEN 8,62→7,00` · `ANGENOMMEN 6,98→6,98` · `ABGELEHNT 6,98`) | **les mêmes 4, inchangées** |
| `state:fuelreq` | **v71** | **v71** |
| comptes MA | `−28,48 / −0,59 / 0,00 / 0,00` | `−28,48 / −0,59 / 0,00 / 0,00` |
| Lohn | `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · `16 OFFEN` | **identique** |

**ACTION** : `LeitstandAnfragen.jsx` ne filtre plus sur `a.status === "angenommen"` ;
il appelle `genehmigteDesMonats(sortiert, monthKey(heute))`, qui lit l'autorité
`GENEHMIGT_STATUS` déjà en place dans le module.

**EXPECTED_CHANGES** : les trois chiffres du panneau, et eux seuls. Le delta est
**+7,00 €** — exactement le `betragFreigegeben` de l'Anfrage `3r9br6e` du 18.08, dont
le Tankbeleg est arrivé.

**UNEXPECTED_CHANGES** : aucun. Le total n'est pas devenu `26,72 €` (les deux refusées
sont restées dehors), la file affiche les mêmes cartes avec les mêmes statuts, aucun
compte n'a bougé d'un centime, et la paie est identique au centime.

## 19.08 · n°268 — la sortie des deux avis écrits par le geste

**CONTEXTE** — RETEST `P2` l. 96, chunk d'arrivée `index-L0XS2Cyp.js`,
chunk de sortie `index-rX2WSb4-.js` (Version ID `abc1b79d-5d55-46ab-bea6-4db9511c9823`).

**BEFORE** — `state:notifv2` **v776**, **354** messages.
· `material_ausgegeben` : **27**, chez **6 destinataires** —
`ma:74mhuf0` 8 · `ma:alex-nguefack` 8 · `ma:bertil-bornemann` 4 ·
`ma:chris-tekoh` 3 · `ma:3r9br6e` 2 · `ma:qj97n7h` 2.
· `material_bestand_niedrig` : **2** — `material-bestand:8437e1c3…`
« P-TEST40-Kegel: Bestand 2, Mindestbestand 3 » et `material-bestand:95212e15…`
« FINALTEST Funkgerät: Bestand 2, Mindestbestand 3 ».
· `state:material` **v98**, 54 mouvements, 25 articles ; `RÜCKGABEN OFFEN (1)` :
`P-TEST40-Kegel · T12-C · 6 draußen · seit 14.08.2026 · zuletzt bei Alex Nguefack`.
· Cloche de T14-MA-B : `ZU ERLEDIGEN` **12**, dont `2× Material übernommen`.

**ACTION** — déploiement du correctif, puis UN chargement de l'app en
Administrator (aucun geste métier, aucune écriture volontaire) : la sentinelle
`MaterialWaechter` fait son tour d'entrée puis de sortie.

**AFTER** — `state:notifv2` **v778**, **333** messages (**−21**).
· `material_ausgegeben` : **8**, chez **UN SEUL** destinataire —
`ma:alex-nguefack` (les mêmes 8 ids qu'avant, à la lettre).
· `material_bestand_niedrig` : **0**.
· Cloche de T14-MA-B : `ZU ERLEDIGEN` **10**, `Material übernommen` absent.

**EXPECTED_CHANGES** — 19 avis de remise (les 6 hommes qui ne portent plus rien)
+ 2 avis de seuil = **21**. Mesuré : **354 − 333 = 21**. Le compte tombe juste,
sans reste.

**UNEXPECTED_CHANGES** — **aucun**. `state:material` n'a pas bougé (**v98** avant
comme après) : la correction ne touche QUE la lecture des avis, elle ne déplace
pas un seul objet physique. Aucun autre `typ` de la cloche n'a changé de compte :
les 8 autres groupes de T14-MA-B sont inchangés, ligne pour ligne.

**CONTRE-ÉPREUVE DES DEUX RETRAITS DE SEUIL**, avec les chiffres de l'app
(`Material ▸ Bestand & Radar`) : `FINALTEST Funkgerät · GESAMT 5 · DRAUSSEN – ·
VERFÜGBAR 5 · MINDEST 3` et `P-TEST40-Kegel · GESAMT 10 · DRAUSSEN 6 ·
VERFÜGBAR 4 · MINDEST 3`. Les deux avis affirmaient bien un fait devenu faux —
et aucun article réellement sous son seuil n'a perdu le sien.

**TÉMOIN QUI DEVAIT SURVIVRE** — Alex Nguefack porte encore 6 `P-TEST40-Kegel`
sur `T12-C` : ses 8 avis de remise (non signés, d'avant le correctif) sont
INTACTS. C'est la loi du balayage tenue à la lettre : un avis qu'on ne sait pas
rattacher ne tombe que si son destinataire n'a plus AUCUNE obligation.

---

## n°268 — LE DIFF DE FERMETURE (19.08 07:26–07:31, chunk `index-rX2WSb4-.js`)

Le diff ci-dessus était mesuré au KV. Celui-ci est mesuré **à l'écran**, et il
porte sur ce que le tick précédent n'avait pas pu lire.

```
BEFORE (repère du 19.08 04:36 / 02:14, chunk index-BnEeSyBk.js)
  cloche T14-MA-C            badge 6 · ZU ERLEDIGEN 6
                             = 2× Material übernommen + 3× Neue Schicht + 1× NICHT durchgeführt
  cloche Alex Nguefack       (non relevée à cette date ; KV = 8 avis)
  cloche Materialwirtschaft  (non relevée ; Disposition portait 2× Mindestbestand unterschritten)
  cloche Disposition         badge 77 · ZU ERLEDIGEN 40 · 2× Mindestbestand unterschritten

ACTION  aucune. Lecture seule : ouverture des cloches, filtre `Alle`, dépliage
        des groupes. Le seul changement d'état est le DÉPLOIEMENT du n°268,
        déjà fait au tick précédent.

AFTER (19.08 07:26-07:31, chunk index-rX2WSb4-.js)
  cloche T14-MA-C            badge 4 · ZU ERLEDIGEN 4 · Material übernommen 0
  cloche Alex Nguefack       badge 12 = 8× Material übernommen + 4× INFOS
  cloche Materialwirtschaft  badge 9  = ZU ERLEDIGEN 8 + INFOS 1 · Mindestbestand 0
  cloche Disposition         badge 75 · ZU ERLEDIGEN 38 · Mindestbestand 0

EXPECTED_CHANGES
  T14-MA-C     −2  (ses deux Material übernommen, ses deux Ausgaben stornierten)
  Disposition  −2  (les deux avis de seuil, 2e occurrence du motif)
  Alex          0  (il porte encore 6 pièces : RIEN ne doit partir)

UNEXPECTED_CHANGES
  aucun. Les 4 survivants de T14-MA-C sont les 4 non-matériels du relevé
  d'origine, ligne pour ligne. Les 4× `Material geplant` sont TOUJOURS là,
  aux deux cloches qui les reçoivent — 3e occurrence laissée exprès.
  `Material-Rückgabe fällig` = 0 partout : le n°266 n'a pas régressé.
```

**ÉCRITURES DU TICK — une seule, et elle n'est pas métier.** Sur 480 requêtes
`/rest/v1/app_state`, un unique verbe d'écriture :
`[PATCH] key=eq.state:dispoprofiles&version=eq.2922 => [200]`. C'est l'effet de
`legacy/App.jsx` l. 1272-1275, qui enregistre le `drole` courant du compte
connecté — la conséquence mécanique de `🔀 Profil wechseln ▸ Materialwirtschaft`,
puis du retour à `Administrator`. **`state:notifv2`, `state:material`,
`state:fuelreq` : aucun `PATCH`, aucun `POST`, aucun `DELETE`.** Le sol est rendu
(profil `Administrator`), aucun objet `P-*` n'a été créé.

**LEÇON DE MESURE, à garder** : le panneau de notifications s'ouvre par défaut
sur le filtre **`Woche`**, pas `Alle`. Ici les deux rendaient le même compte —
mais lire `4` sous `Woche` et l'écrire comme un total aurait été un PASS obtenu
par accident. Le filtre est vérifié à `aria-selected`, jamais à l'œil.

---

## `n°274` — STATE DIFF : la même facture posée sur un second chantier

**BEFORE** (état A, `index-C2rmGkpH.js`) — `Kosten & Erlöse ▸ Monat ▸ August 2026` :
`2 BAUSTELLEN · 0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 € ERLÖS DER PERIODE`,
`323 bezahlte Rechnung(en)` hors portée ; `P-TEST17-STORNO` `VERLUST -88,00 €`,
`P-TEST48-ZUSCHLAG` `GEWINN 0,00 €` ; les deux champs `Rechnungs-Nr. (Kasten)`
vides (lus à `input.value`).

**ACTION 1** — `RK-2026-3` sur `P-TEST17-STORNO` (porte Statistik, `onBlur`).
**AFTER 1** : `1 MIT ERLÖS · 337,80 € ERLÖS DER PERIODE` ; carte `⬇ 337,80 € ·
⬆ 88,00 € · GEWINN 249,80 €` ; chip `✓ im Register: 337,80 € eingegangen · bez.`
**EXPECTED_CHANGES** : ceux-là exactement (déjà prouvés au `n°273`). **UNEXPECTED** : aucun.

**ACTION 2** — la **MÊME** `RK-2026-3` sur `P-TEST48-ZUSCHLAG`.
**AFTER 2** : `2 MIT ERLÖS · 0 NOCH OHNE ERLÖS · 337,80 € ERLÖS DER PERIODE` ;
`P-TEST17-STORNO` **`337,80 → 225,20 €`** (`GEWINN 249,80 → 137,20`) ;
`P-TEST48-ZUSCHLAG` **`0,00 → 112,60 €`**.
**EXPECTED_CHANGES** (SOLL écrit **avant** le geste, dérivé du prorata des minutes
nettes 15,0 h / 7,5 h) : `225,20` et `112,60`, total inchangé. ✅ au cent.
**UNEXPECTED_CHANGES — ET C'EST LE DÉFAUT** : ① les **deux** cartes continuent
d'afficher `im Register: 337,80 € eingegangen`, chacune annonçant le tout ;
② `Rentabilität je Baustelle` bascule `P-TEST17-STORNO` et `P-TEST48-ZUSCHLAG`
en `ROT` avec `ERLÖSE 225,20` / `112,60` **sans nommer la cause** ; ③ `LN ▸
ZUGEORDNET (2)` affiche **`338 €` sur chaque ligne** — `676 €` pour `338 €` ;
④ `Postfach P-TEST48-ZUSCHLAG` affiche `414,42 €`, la facture entière.
Un état correct dans les données, **quatre écrans faux**.

**ACTION 3** — déploiement `index-BpHsg73n.js` (Version ID
`bf318351-95e1-4804-80fe-2585ff488da5`), chunk relu au `script[src]`.
**AFTER 3** : chiffres **identiques au cent** (`225,20` / `112,60` / `337,80`),
**plus** `⚠ DIESELBE RECHNUNG LIEGT AUCH AUF: <l'autre> — BETRAG WIRD PRO-RATA
GETEILT` sur la carte Statistik, sur la ligne `ZUGEORDNET` et dans le Postfach.
**EXPECTED** : une trace, pas un euro. ✅ **UNEXPECTED** : aucun — `2/5
ZUGEORDNET`, `VORSCHLÄGE 0`, `MANUELL 0`, `ABGELEHNT 0`, `OHNE RECHNUNG 3` (les
trois mêmes chantiers) inchangés.

**ACTION 4** — retrait de la 2ᵉ affectation (contre-épreuve).
**AFTER 4** : alerte **0 occurrence** sur toute la page, `P-TEST17-STORNO`
retrouve `337,80 €` entiers et `GEWINN 249,80 €`, `P-TEST48-ZUSCHLAG` retombe à
`NOCH OHNE ERLÖS`. **L'alerte suit le fait** — ce n'est pas une décoration.

**ACTION 5** — retrait de la 1ʳᵉ affectation : **sol rendu à l'identique de A**
(`0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 €`, `VERLUST -88,00 €`,
`323 bezahlte Rechnung(en)`, deux champs vides).

**ÉCRITURES DE TOUT LE TICK — 8, toutes nommées** : les deux gestes de retrait,
chacun en quatre clés (`state:rechnungzuordnung` v26→v27,
`plan:week:17.08-23.08.26` v138→v139, `state:eventlog_archiv` v122→v123,
`state:eventlog` v709→v710). Aucune écriture n'est venue du correctif — il lit et
affiche. **console `error` = 0** ; **843 requêtes `/rest/v1/`, toutes `[200]`** ;
Resource Timing : 250 ressources, 189 `/rest/v1/`, **zéro ≥ 400**.

---

## 19.08 — STATE DIFF · RETEST `P2` (jour Büro `P-N272-BUERO-DEZ`)

**BEFORE** — Lohn-Monat Dez `Summe 1 · 7:30 · 165,00 €` ; Büro Dez **aucune écriture**,
ventilation `T4-MA-STORNO 7,5 · 165,00 € · — · — · —` ; Nachweis **document unique**,
`FEIERTAG —`, `BÜRO —`, `Lohnkosten-Gesamt 165,00 €`.

**ACTION 1** — « 🕐 Büro-Tag erfassen » : `T4-MA-STORNO · 2026-12-22 · 8 Std · P-N272-BUERO-DEZ`.
**ACTION 2** — `Validieren` (→ `✓ ADMIN`).
**ACTION 3** — `×` (suppression du jour `P-*`).

**AFTER (état B, entre ACTION 2 et 3)** — Nachweis **dédoublé** ; Büro : `FEIERTAG = 8`,
`BÜRO = 8`, `Grundlohn 16 × 15,00 = 240,00 €` dont `Feiertag 120,00 €` ; Baustelle
**inchangé** ; Lohn-Monat **inchangé** ; ventilation `… 7,5 · 165,00 € · 8 · 120,00 € · —`.

**EXPECTED_CHANGES** — exactement ceux-là, et écrits **avant** le geste (SOLL ⓪).

**UNEXPECTED_CHANGES** — **aucun sur les surfaces métier.** Les écritures du magasin sont
les **6** attendues : `state:buero` v12→v13→v14, `state:eventlog_archiv` v124→v125→v126,
`state:eventlog` v711→v712→v713. **Aucune clé de paie, aucun `plan:week:`, aucune clé
`state:nachweis`.** console `error` **0** ; **2407 `/rest/v1/`, toutes `[200]`**.
⚠ Ce que le diff a RÉVÉLÉ sans que le geste en soit la cause : le journal AZK du document
Büro (voir INVARIANTS · SINGLE_SOURCE, et RETEST-QUEUE `P1`).

**RESTORE** — sol rendu à l'identique : les deux onglets disparaissent, `FEIERTAG —`,
`BÜRO —`, `165,00 €` au Nachweis comme au Lohn-Monat. **Aucun objet `P-*` ne subsiste.**

---

## 19.08.2026 · `n°275` — UN TICK QUI N'A RIEN ÉCRIT, ET COMMENT ON LE PROUVE

Ce RETEST corrige un **calcul de lecture** : rien n'y est saisi, validé, supprimé
ni déplacé. Le STATE-DIFF ne porte donc pas sur une donnée mutée, mais sur ce
que les **écrans** rendent du MÊME sol, avant et après le correctif.

### BEFORE — production, chunk `index-BpHsg73n.js`

| surface | valeur lue |
|---|---|
| `Durchführung ▸ Präsenz-Kontrolle` · `P-TEST17-STORNO · Do 20.08.26` | `VOM EINSATZLEITER BESTÄTIGT · geplant: 2 · **mit Ist-Zeit: 1**` ; **`Ist von 09:00` / `Ist bis 13:00`** sur la ligne `T4-MA-STORNO` (valeurs de formulaire), les 3 autres lignes **vides** |
| `Lohn ▸ Lohn-Monat · 2026-08` | `T4-MA-STORNO 1 · **4:00** · **88,00 €** · −6,98 € · 81,02 €` — `Summe 3 · 19:00 · 88,00 € · 81,02 €` |
| `Lohn ▸ Nachweis · T4-MA-STORNO` | `07:00 / 15:00 · Pause 0,5 · **7,5** · Grundlohn 112,50 € · 100–SI 52,50 € · **Gesamt 165,00 €**` — `AZK Ist 7,5 · Abbau 72,5 · **NEU -72,5**` — journal `« Ist 7,5 h unter Soll 80 h (Vertrag) » · 0 → -72,5` |
| `Lohn ▸ Mitarbeiter-Verlauf ▸ MONATS-DETAIL` | `**07:00-15:00** · 4:00 · 22,00 € · 88,00 €` |
| `Lohn ▸ Nachweis · T14-MA-B` (témoin sans relevé) | `Do 20.08. 07:00/15:00 · 0,5 · 7,5` ; `So 23.08. 18:00/02:00 · 0,5 · 7,5 · NZ 2,81 · SZ 5,63` ; damier `100 SI 15 · KRANK 24 · URLAUB 16` ; `Grundlohn 31 Std.` ; `Iststunden 55` |

### ACTION

**Aucune sur la donnée.** Deux déploiements de code :
`index-DRc-yh0y.js` (Version ID `37ebcae9-04f3-4fcd-b88f-e40687eebf75`) puis
`index-BMYiMHUq.js` (Version ID `5a768e93-4f11-4ebe-886b-bd0c1bbfb7ae`).
Les seuls gestes joués dans l'app sont des **lectures** : choix de profil, de
Reiter, de Mitarbeiter, dépli d'une ligne.

### AFTER — chunk `index-BMYiMHUq.js`

| surface | valeur lue | verdict |
|---|---|---|
| `Lohn ▸ Nachweis · T4-MA-STORNO` | `**09:00 / 13:00** · Pause **—** · **4** · Grundlohn **60,00 €** · 100–SI **28,00 €** · **Gesamt 88,00 €** · en-tête **4 Std.** · damier **4**` — `AZK Ist **4** · Abbau **76** · **NEU -76**` — journal **`« Ist 4 h unter Soll 80 h (Vertrag) » · 0 → -76`** | **CHANGEMENT ATTENDU** — exactement le SOLL écrit avant le geste |
| `Lohn ▸ Mitarbeiter-Verlauf ▸ MONATS-DETAIL` | `**09:00-13:00** · 4:00 · 22,00 € · 88,00 €` | **CHANGEMENT ATTENDU** (balayage de famille) |
| `Lohn ▸ Lohn-Monat` ligne dépliée | `**09:00-13:00** · 4:00 · 88,00 € · – · 88,00 €` | **CHANGEMENT ATTENDU** (balayage de famille) |
| `Lohn ▸ Lohn-Monat` agrégats | `T4-MA-STORNO 1 · 4:00 · 88,00 € · −6,98 € · 81,02 €` — `Summe 3 · 19:00 · 88,00 € · 81,02 €` | **INCHANGÉ** ✔ |
| `Lohn ▸ Nachweis · T14-MA-B` | **identique ligne à ligne** à l'état BEFORE | **INCHANGÉ** ✔ |
| `Mitarbeiter-Verlauf` périodes du même homme | `Dez 2026 7:30 · 165,00 €` · `Jan 2027 7:30 · 165,00 €` · `Feb 2027 7:30 · 165,00 €` · `Summe 4 · 26:30 · 583,00 €` | **INCHANGÉ** ✔ |

### EXPECTED_CHANGES

Les quatre lignes marquées **CHANGEMENT ATTENDU** — et rien d'autre : seules les
surfaces qui affichaient une durée ou une plage issue du PLAN pour une Schicht
**porteuse d'une Ist-Zeit tranchée**.

### UNEXPECTED_CHANGES

**AUCUN.** Et la preuve ne repose pas seulement sur la relecture des écrans :
sur les deux passes cumulées, **765 requêtes `/rest/v1/`, zéro `3xx`/`4xx`/`5xx`,
et zéro `POST` / `PATCH` / `PUT` / `DELETE`**. Aucune clé n'a changé de version,
aucun objet `P-*` n'a été créé, donc **aucun n'a eu à être effacé** : le sol est
rendu à l'identique par construction, pas par nettoyage. Console `error` : **0**.

---

## `n°276` (19.08) — STATE DIFF : un tick sans la moindre écriture

**BEFORE** — `T4-MA-STORNO`, Nachweis Büro août : panneau `AZK NEU 0`, journal
`2026-08 · Abbau · −76 · « Ist 4 h unter Soll 80 h (Vertrag) » · 0 → -76` ; décembre
`AZK Vormonat` = `-76`. `T14-MA-B` Büro : `Soll 168 · Abbau 162 · NEU -162`, journal `−162`.
`Lohn-Monat` août : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`.

**ACTION** — aucune sur les données. Le seul « geste » du tick est un **déploiement de code**
(`index-BMYiMHUq.js` → `index-sGLLex_l.js`). Navigation en lecture seule : profil choisi à
l'écran d'accueil, sélecteurs de Mitarbeiter/mois, onglets Baustelle/Büro.

**AFTER** — panneau `AZK NEU 0` (inchangé), journal « *Noch keine AZK-Bewegung: kein Monat
lag über oder unter dem Vertragsvolumen.* », décembre `AZK Vormonat` = `0`.
`T14-MA-B` Büro **inchangé** (`-162` aux deux bouts). `Lohn-Monat` **inchangé au cent**.

**EXPECTED_CHANGES** — exactement deux, et tous deux sur des surfaces de LECTURE : la ligne
du journal disparaît ; le Vormonat de décembre passe de `-76` à `0`.

**UNEXPECTED_CHANGES** — **aucun**. Vérifié par la seule preuve qui vaut ici : **zéro verbe
d'écriture** (`POST`/`PATCH`/`PUT`/`DELETE`) dans toute la session — pas même
`state:dispoprofiles`, parce que le profil a été **choisi à l'accueil** et jamais changé en
cours de route. **188 requêtes `/rest/v1/`, toutes `200`** (`{"200":188}`), 250 ressources au
Resource Timing. Aucun objet `P-*` créé : il n'y a donc rien à nettoyer, et le sol est rendu
à l'identique **par construction**, pas par restauration.

---

## 19.08.2026 — `n°277` : UN TICK **SANS AUCUNE ÉCRITURE**

**BEFORE** — production, chunk `index-sGLLex_l.js`. `T4-MA-STORNO`, août 2026 : deux Nachweise
à l'écran (`88,00 €` / `NEU −76` et `60,00 €` / `NEU 0`), `Lohn-Monat` `Summe 3 · 19:00 ·
88,00 €`. PDF de la série : **4 pages**, page d'août fusionnée (`Gesamt 8`, `148,00`, `−72`).

**ACTION** — un seul geste applicatif répété : le bouton `PDF (Vorlage)` du
`Mitarbeiter-Verlauf` (2× avant/après correctif sur `T4-MA-STORNO`, 1× sur `T14-MA-B`), plus
des lectures d'écran. **Aucune création, aucune modification, aucun objet `P-*`.**

**AFTER** — chunk `index-DgUm5uUn.js`. PDF : **5 pages**, deux documents marqués pour août.
Écran : **strictement identique** aux quatre témoins relevés (les deux Nachweise de
`T4-MA-STORNO`, le Nachweis Baustelle de `T14-MA-B`, le `Lohn-Monat`).

**EXPECTED_CHANGES** — le contenu du fichier PDF, et lui seul.

**UNEXPECTED_CHANGES** — **aucun**, et c'est vérifié plutôt que supposé : `browser_network_requests`
sur `/rest/v1/` rend **526 requêtes, toutes `[200]`, verbes `{"GET":526}`** — pas un POST, pas
un PATCH, pas un PUT, pas un DELETE de tout le tick. Le sol est rendu à l'identique **par
construction**, pas par nettoyage. Console `error` : **0**.

## n°279 — la recette manuelle vue par trois fenêtres (19.08, worker 37)

**BEFORE** (`index-BQF7cRSz.js`, Geschäftsführung, KW 34 · 17.08-23.08.26 /
août 2026, chantier `P-TEST17-STORNO`)
* ① `Kosten & Erlöse ▸ Baustellen` : `2 BAUSTELLEN · 0 MIT ERLÖS · 2 NOCH OHNE
  ERLÖS · 0,00 € ERLÖS DER PERIODE` ; carte = `NOCH OHNE ERLÖS`, `⬆ 88,00 €`,
  `VERLUST -88,00 €` ; ligne `Do., 20.08. = – | 88,00 € | – | – | -88,00 €` ;
  la ligne des `323 bezahlte Rechnung(en)` présente (Wortlaut 155).
* ② `Baustellen-Postfach` : `OHNE LN: 1 · OHNE RE: 2` ; `Do 20.08.26` = `LN ✓ /
  RE —` ; bloc `RECHNUNG` = « Noch keine Rechnung zugeordnet. ».
* ③ `LN ▸ Rechnungen` : `0/5 ZUGEORDNET · 0 VORSCHLÄGE · 0 MANUELL · 0
  ABGELEHNT · 5 OHNE RECHNUNG` ; en-tête `5 OHNE LN · 6 OHNE RE · 0/6 KOMPLETT` ;
  `ZUGEORDNET (0)` vide ; `OHNE RECHNUNG IM REGISTER (5)` contient le chantier.

**ACTION** — porte « 2 · Manuell » de la carte : `Nr. = P-N279-M`,
`Betrag = 250`, période **pré-remplie gardée** (`2026-08-20 → 2026-08-20`),
`bezahlt` coché, `speichern ✓`. Valeurs relues à `input.value` avant l'envoi.

**AFTER**
* ① `1 MIT ERLÖS · 1 NOCH OHNE ERLÖS · **250,00 €** ERLÖS DER PERIODE` ; carte =
  `⬇ 250,00 € · ⬆ 88,00 € · **GEWINN 162,00 €**` ; `Do., 20.08. = 250,00 € |
  88,00 € | – | – | 162,00 €` ; chips `NR. P-N279-M NICHT IM REGISTER` et
  `Manuell erfasst: NR. P-N279-M · 250,00 € · BEZAHLT`.
* ② `OHNE RE: **1**` ; `Do 20.08.26` = `LN ✓ / **RE ✓**` ; `RECHNUNG` = « 🧾
  P-N279-M · MANUELL ERFASST · 2026-08-20 · **250,00 €** · BEZAHLT ·
  ma-4@example.invalid · 19.08.26 ».
* ③ `**1/5** ZUGEORDNET · **4** OHNE RECHNUNG` ; en-tête `5 OHNE RE · **1/6**
  KOMPLETT` ; `ZUGEORDNET (1)` = « P-TEST17-STORNO · NR. P-N279-M · nicht im
  Register · manuell · ma-4@example.invalid · RE ✓ » — **sans un euro**.

**EXPECTED_CHANGES** : la recette apparaît, le bénéfice devient `250 − 88 =
162,00 €`, le `RE` du jour se coche, le chantier quitte « ohne Rechnung ».
**Tous observés, au centime.**

**UNEXPECTED_CHANGES** : **aucun**. Le Lohn du jour (`88,00 €`), le Kraftstoff
(`7,00 €` / `54 km` / `4.3 L`), le matériel (`P-TEST17-MATERIAL`, `Storniert`),
le jour `Mi 19.08.26 Storniert`, le chantier voisin `P-TEST48-ZUSCHLAG`
(`0,00 €`) et la ligne des 323 factures sont inchangés. **Le défaut mesuré
n'est pas un changement inattendu mais une ABSENCE** : sur l'écran ③ le nombre
`250` n'apparaît nulle part (6 occurrences dans la page, toutes dans la liste
déroulante du Rechnungsausgang).

**AFTER-FIX** (`index-uddCsTrv.js`) : ③ devient « NR. P-N279-M · **250 € ·
manuell erfasst · nicht im Register** · ma-4@example.invalid · RE ✓ ». ① et ②
inchangés — pas de régression du `n°278`.

**RETOUR A′ (différentiel en deux temps, chacun mesuré)**
1. `×` sur la chip manuelle de la carte → ① retombe à `0,00 € / VERLUST
   -88,00 €` **et** ③ perd son euro dans le même mouvement : « NR. P-N279-M ·
   nicht im Register · **RE FEHLT** ». L'écran ③ **lit** le fait, il ne le
   mémorise pas. Le numéro reste au Kasten — c'est un fait distinct.
2. `✕ aufheben` au LN → sol rendu **à l'identique sur les trois surfaces** :
   `0 MIT ERLÖS · 0,00 €` / `OHNE RE: 2` + « Noch keine Rechnung zugeordnet. » /
   `0/5 ZUGEORDNET · 5 OHNE RECHNUNG` avec `P-TEST17-STORNO` de retour.

**Aucun objet `P-*` laissé en production.** `browser_console_messages` niveau
`error` : **0**. `browser_network_requests` sur `/rest/v1/` : **458 requêtes,
toutes `[200]`**, zéro 4xx/5xx.

---

## `n°280` — DIFF D'ÉTAT : L'ÉCRAN **ET** LE FICHIER, QUATRE ÉTATS (20.08.2026)

Build `index-XkzTkqXL.js` (Version ID `e91c8560-ad5e-44ab-a86d-fc11e26063cf`),
profil **Geschäftsführung**, `P-TEST17-STORNO`, Kasten `17.08-23.08.26|2`,
jeudi 20.08.26, période d'export **août 2026**.

**BEFORE (A)**
- carte `Kosten & Erlöse ▸ Baustellen` : `2 BAUSTELLEN · 0 MIT ERLÖS ·
  2 NOCH OHNE ERLÖS · 0,00 € ERLÖS DER PERIODE` ; `P-TEST17-STORNO` à
  `⬆ 88,00 € · VERLUST -88,00 €` ; deux champs Kasten **vides**.
- fichier `DATEV_Buchungen_2026-08.csv` : **2 004 o · 13 écritures ·
  5 871,98 €**, toutes en `S`.

**ACTION 1** — porte « 2 · Manuell », `Nr. = P-N280-M`, `Betrag = 1234.56`,
période pré-remplie `2026-08-20 → 2026-08-20` gardée, `bezahlt` coché
(valeurs relues à `input.value` avant `speichern ✓`).

**AFTER (B)**
- carte : `1 MIT ERLÖS · 1 NOCH OHNE ERLÖS · 1234,56 € ERLÖS DER PERIODE`,
  `GEWINN 1146,56 €`, ligne `Do., 20.08. = 1234,56 € | 88,00 € | – | – |
  1146,56 €`, chip `NR. P-N280-M · 1234,56 € · BEZAHLT`.
- table `Rentabilität je Baustelle` (août 2026) : `P-TEST17-STORNO · ERLÖS
  1234,56 € · LOHN 88,00 € · KRAFTSTOFF 7,00 €`.
- fichier : **2 086 o · 14 écritures · 7 106,54 €**, ligne neuve
  `1234,56;"S";"EUR";;;;19082026;"P-N280-M";"";"P-TEST17-STORNO · manuell erfasst"`.

**EXPECTED_CHANGES** : +1 écriture, +1 234,56 € au total du fichier, les 13
charges intactes. **Observé : exactement cela** (5 871,98 + 1 234,56 =
7 106,54).
**UNEXPECTED_CHANGES** : aucun.

**ACTION 2** — seconde saisie manuelle sur la MÊME carte, `Nr. = 2167`
(numéro **vivant** du Rechnungsausgang importé, ligne datée de décembre 2025),
`Betrag = 999.99`, même période, `bezahlt`.

**AFTER (B′)**
- carte : **DEUX chips** — `NR. P-N280-M · 1234,56 € · BEZAHLT` et
  `NR. 2167 · 999,99 € · BEZAHLT` — et `ERLÖS DER PERIODE` **reste
  1234,56 €**, `GEWINN 1146,56 €`, `1 MIT ERLÖS`.
- table : `ERLÖS 1234,56 €`, inchangée.
- fichier : **2 086 o · 14 écritures · 7 106,54 €** — **identique à l'octet**,
  **zéro ligne** portant `2167` ou `999,99`.

**EXPECTED_CHANGES** : aucun euro nulle part — le registre est l'autorité de
ce numéro. **Observé : exactement cela.**
**UNEXPECTED_CHANGES** : aucun.

**ACTION 3** — retrait des deux chips par leur `×`, puis effacement du numéro
`P-N280-M` resté au champ Kasten.

**AFTER (A′)**
- carte : `0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 €`, `VERLUST -88,00 €`,
  **deux champs Kasten vides relus à `input.value`**, `state:finanzen`
  `rechnungen = []`, bandeau `323 bezahlte Rechnung(en)` inchangé.
- fichier : **2 004 o · 13 écritures · 5 871,98 €** — **identique à A**,
  aucun résidu `P-*`.

**Aucun objet `P-*` laissé en production.** `browser_console_messages` niveau
`error` : **0**. `browser_network_requests` sur `/rest/v1/` : **891 requêtes,
toutes `[200]`** (874 `GET` + 17 `PATCH`), zéro 4xx/5xx.

**Instrumentation** : un seul crochet passif sur `URL.createObjectURL` pour
relire les blobs CSV ; **retiré dans le même tick** par rechargement de la
page. Aucune perturbation injectée dans l'application.

---

## `n°281` (20.08.2026) — LA LOUPE ET LA CARTE, QUATRE ÉTATS

**BEFORE (`A`, chunk `index-XkzTkqXL.js`)** — `fin.rechnungen = []` ; carte
`0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 € ERLÖS DER PERIODE` ; `P-TEST17-STORNO`
`⬆ 88,00 € · VERLUST -88,00 €` ; deux champs Kasten **vides** (`input.value`) ;
loupe : `P-N281-M` → **0**, `2167` → **1** (`DB Fahrwegdienste · Pirmasens ·
A628884`), `2169` (storniert) → **1**.

**ACTION 1** — recette manuelle `P-N281-M` / **777,77 €** par la porte
« 2 · Manuell », `von = bis = 2026-08-20`, `bezahlt`.

**AFTER (`B`)** — carte `1 MIT ERLÖS · 777,77 €` ; Kasten `⬇ 777,77 € ·
⬆ 88,00 € · GEWINN 689,77 €`, ligne `Do., 20.08. · 777,77 € · 88,00 € ·
689,77 €` ; puce `NR. P-N281-M · 777,77 € · BEZAHLT` ; champ Kasten rempli
`NR. P-N281-M NICHT IM REGISTER`. **Loupe AVANT correctif : `P-N281-M` → 0,
« Nichts gefunden. »** — c'est le défaut. **Loupe APRÈS déploiement
(`index-BiQaXqKH.js`) : `P-N281-M` → 2 lignes** (`🛠 P-TEST17-STORNO` et
`🧾 Nr. P-N281-M · P-TEST17-STORNO · 777,77 € · bezahlt`).

**ACTION 2 (`B′`)** — seconde recette manuelle sur le **même** Kasten portant
le numéro **VIVANT** `2167` / **111,11 €**.

**AFTER (`B′`)** — **deux puces** à l'écran ; `ERLÖS DER PERIODE` **reste
777,77 €**, `GEWINN 689,77 €` **inchangé** ; loupe `2167` → **1 seule** ligne,
celle du registre.

**EXPECTED_CHANGES** — la carte gagne exactement l'euro tapé, puis ne bouge
plus (le second numéro est avalé par `registerNummern`) ; la loupe gagne la
facture manuelle **et** le chantier qui porte son numéro ; le témoin du
registre ne change pas d'un caractère. **Tous observés.**

**UNEXPECTED_CHANGES** — **UN, et il est écrit** : la puce `2167 · 111,11 €`
a **disparu seule**, sans geste, sans message, et **n'a pas survécu au
rechargement complet** (le serveur ne connaît que `P-N281-M`). La première
saisie, elle, a survécu. Différence visible dans le code : `propagateNr` a
trouvé un Kasten libre pour la première (`n>0`) et **aucun** pour la seconde
(`n===0` → `auditManuell`, une promesse). **Aucun défaut nommé sur une seule
occurrence sans différentiel** → file RETEST `P0` NEUVE.

**RESTORE (`A′`)** — puce retirée, champ Kasten vidé : `fin.rechnungen = []`,
deux champs Kasten **vides à `input.value`**, carte
`0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 € · VERLUST -88,00 €` — **le sol exact
du boot**. `console error 0` · **303 `/rest/v1/` toutes `200`**.

**Instrumentation** : **aucune**. Toutes les mesures par les gestes réels de
l'application et par lecture passive du DOM / de l'arbre React.

---

## 20.08 · `n°282` — LE RÉGIME ÜZ, QUATRE ÉTATS SUR `T4-MA-STORNO`

Sujet choisi parce qu'il est le **seul** porteur du contrat `teilzeit_80`
(vérifié AVANT de toucher au volume : 67 Mitarbeiter sans contrat, 1 sur
`teilzeit_80_oz`, 1 sur `teilzeit_80`). Rayon d'impact sur les autres : **nul**.

**BEFORE (A)** — `index-BiQaXqKH.js`, volume par défaut, régime `azk`
```
Stand – Arbeitsvertrag : Teilzeit 80 h
UEZ – 25 %            : —  —  —
Lohnkosten-Gesamt     : 88,00 €
AZK  Soll 80 · Ist 4 · Überschreitung 0 · Vormonat 0 · Aufbau — · Abbau 76 · NEU −76
Journal 2026-08 · AZK Abbau · −76 · « Ist 4 h unter Soll 80 h (Vertrag) » · 0 → −76
Lohn-Monat : T4-MA-STORNO  88,00 € | – | 88,00 € | −6,98 € | 81,02 €
```

**ACTION 1** — volume `teilzeit_80` : *(vide)* → **2** (champ Stundenlöhne).
**AFTER (B0)** — régime toujours `azk`
```
Stand – Arbeitsvertrag : Teilzeit 80 h → 2 h
UEZ – 25 %            : —  —  —          ← l'excédent n'est PAS payé
Lohnkosten-Gesamt     : 88,00 €          ← inchangé
AZK  Soll 2 · Ist 4 · Überschreitung 2 · Aufbau 2 · Abbau — · NEU 2
Journal 2026-08 · AZK Aufbau · +2 · « Ist 4 h über Soll 2 h (Vertrag) » · 0 → 2
Lohn-Monat : inchangé
```
EXPECTED_CHANGES : Soll, Ist/Soll écart, Aufbau, NEU, ligne de journal. **Tenu.**
UNEXPECTED_CHANGES : **aucun.**

**ACTION 2** — régime de `T4-MA-STORNO` : `azk` → **`zuschlag`**.
**AFTER (B)**
```
UEZ – 25 %            : 2 h  —  7,50 €    ← 2 × 15,00 € × 25 %, SOLL écrit d'avance
Lohnkosten-Gesamt     : 95,50 €           ← +7,50 €
AZK  Soll 2 · Ist 2 · Überschreitung 0 · Aufbau — · Abbau — · NEU 0
Journal : « Noch keine AZK-Bewegung »     ← les 2 heures ont DISPARU du compte
Lohn-Monat : T4-MA-STORNO 88,00 € | 7,50 € | 95,50 € | −6,98 € | 88,52 €
Summe      :              88,00 € | 7,50 € | 95,50 € | −6,98 € | 88,52 €
```
EXPECTED_CHANGES : ligne ÜZ, Gesamt, Brutto, Auszahlung, plafond de l'Ist.
**Tenu.** UNEXPECTED_CHANGES : **aucun** — mais l'effet attendu EST le défaut :
les heures sont payées **et** effacées du compte. C'est ce que le Wortlaut 154
interdit.

**ACTION 3** — restauration : régime → `azk`, volume → *(vide)*.
**AFTER (A′)** = **A**, au caractère près, sur les deux écrans.

**ACTION 4** — déploiement `index--qAZ-wJW.js`, puis rejeu de `B0`.
```
select de régime sur toute la page : 69 → 0
en-tête Stundenlöhne : Mitarbeiter · Vertrag · StKl. · Std. · 100SI · …   (plus de « ÜZ »)
volume 2 h → AZK Soll 2 · Ist 4 · Überschreitung 2 · Aufbau 2 · NEU 2 · UEZ — · Gesamt 88,00 €
```
Le même état `B0`, **sans qu'aucun geste de l'application ne puisse encore
produire `B`**. Sol rendu ensuite : volume vide, `vollzeit_168` toujours `168`.

**CHAÎNE ③, aux deux bouts, après le correctif**
| bout | écran | valeur lue |
|---|---|---|
| amont | Nachweis **2026-08** | `AZK NEU = −76` |
| aval | Nachweis **2026-12** | `AZK Vormonat = −76` (à `input.value`, champ `AUTOMATISCH`) |

Journal continu : `2026-08 · −76 · 0 → −76` puis `2026-12 · −72,5 · −76 → −148,5`.

`console error` **0** · **617 `/rest/v1/` toutes `200`** · **aucun objet `P-*`
laissé en production.**

## `n°283` — DIFFÉRENTIEL À CINQ ÉTATS, 20.08 (carte `P-TEST17-STORNO`)

Sonde posée sur le pont réel (`window.storage.get`/`set`) : les versions du
magasin sont **lues**, pas supposées. Perturbation unique et réversible —
une **latence** sur la lecture du cycle de 15 s, restaurée dans le même tick.

| état | ACTION | ÉCRAN (lu à `innerText` / `input.value`) | SERVEUR `state:finanzen` |
|---|---|---|---|
| **A** (sol) | — | `2 BAUSTELLEN · 0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 € ERLÖS DER PERIODE` · carte `⬆ 88,00 € · VERLUST -88,00 €` · deux champs Kasten **vides** | **v51**, `rechnungen: []` |
| **B1** | saisie manuelle `P-N283-A` / 100,00 € | `1 MIT ERLÖS · 100,00 €` · `GEWINN 12,00 €` · Kasten reçoit **`P-N283-A`** (n=1) | **v51 → v52**, 1 ligne |
| **B2** | 2ᵉ saisie `P-N283-B` / 55,55 € sur le **Kasten déjà rempli** (n=0, chemin `auditManuell`) | `155,55 €` · `GEWINN 67,55 €` · **2 puces**, tenues **130 s** sans bouger | **v52 → v53**, 2 lignes |
| **B3** | 3ᵉ saisie `2167` / 111,11 € (**numéro VIVANT** du registre) | **3 puces**, `ERLÖS` reste **155,55 €** — avalé par `registerNummern`, correct | **v53 → v54**, 3 lignes |
| **C — LE DÉFAUT** | 4ᵉ saisie `P-N283-C` / 22,22 € **pendant** une lecture retenue | **3 puces · 155,55 € · GEWINN 67,55 €** — l'euro enregistré est **ABSENT**, **aucun message** ; revient **seul** au cycle suivant : `4 puces · 177,77 € · GEWINN 89,77 €` | **v54 → v55 ACCEPTÉ**, **4 lignes** |
| **C′** (2ᵉ occurrence) | 7ᵉ saisie `P-N283-F` / 66,66 € même construction | **6 puces · 255,54 €**, puis retour à `7 puces · 322,20 €` | **v57 → v58 ACCEPTÉ**, **7 lignes** |
| **D — APRÈS CORRECTIF** | saisie `P-N283-G` / 77,77 €, lecture **retenue 9 000 ms** livrée **2,9 s APRÈS** le SET | échantillonné **toutes les 40 ms pendant 26 s** → **UN SEUL état** : `7 puces · NR. P-N283-G · 77,77 € · 299,97 €` | **v59 → v60**, 7 lignes |
| **E — non-régression distante** | sol réécrit par le **pont brut** (pas d'estampille locale = un AUTRE appareil) | l'écran suit : `0 MIT ERLÖS · 0,00 € · VERLUST -88,00 €` | **sol**, identique à l'octet |
| **A′** (sol rendu) | champ Kasten remis à vide par l'app (onBlur) | `2 BAUSTELLEN · 0 MIT ERLÖS · 0,00 € · VERLUST -88,00 €` · **deux champs Kasten vides à `input.value`** | **identique à l'octet au sol A** |

**CHANGEMENTS INATTENDUS : aucun.** Les 88,00 € de lohn de la carte, les
`323 bezahlte Rechnung(en)` hors période et la 2ᵉ carte `P-TEST48-ZUSCHLAG`
(`7.5 h · GEWINN 0,00 €`) n'ont pas bougé d'un centime à travers les neuf
états. `state:rechnungzuordnung` a suivi chaque acte (v53→v54, v54→v55,
v55→v56, v56→v57, v58→v59) — le journal du `n°278` tient.

**FENÊTRE NATURELLE, SANS PERTURBATION** : au même écran, une lecture du cycle
est partie **131 ms** avant une saisie (GET `t=350660`, SET `t=350791`). La
latence injectée n'a pas créé la course — elle l'a rendue observable.

---

## RETEST `P1` l.129 · TEST 48 — LA CLAUSE DES CUMULS · 2026-08-20 · `index-B2n9kXbV.js`

**BEFORE / ACTION / AFTER sur une SEULE condition à la fois.** Sujet
`T14-MA-B`, août 2026, deux Einsätze conservés (`P-TEST17-STORNO` Do 20.08
07:00–15:00 · `P-TEST48-ZUSCHLAG` So 23.08 18:00–02:00, net 7:30 chacun).

| état | ACTION (une seule) | Lohn-Monat — T14-MA-B | Summe du mois | Nachweis `Lohnkosten-Gesamt` | DATEV — Lohnarten |
|---|---|---|---|---|---|
| **A** (sol) | — | `2× OHNE SATZ · 15:00 · 0,00 € · – · 0,00 €` | **88,00 €** | *(non lu — sans taux)* | `1000;0.00` pour ce MA |
| **B** | `Grundlohn` de T14-MA-B : *(vide)* → **18** | `ABW. BEZ. 288,00 € · 270,00 € · **63,29 €** · **621,29 €**` ; ligne `So 23.08 · **198,29 €**` (`NZ 12,66 · SZ 50,63`) | **709,29 €** | **621,29 €** | `1000;270.00` · `1003;288.00` · `8100;Nacht;2.81;12.66` · `8101;Sonntag;5.63;50.63` → **621.29** |
| **C** | liste 🎌 : `2026-08-23` **ajouté** (`FEIERTAGE 9 → 10`) | `270,00 € · **189,85 €** · **747,85 €**` ; ligne `So 23.08 · **324,85 €**` (`NZ 12,66 · SZ 50,63 · **FZ 126,56**`) | **835,85 €** | **747,85 €** | + `8102;Feiertag;5.63;126.56` → **747.85** |
| **D** | règle `Nachtzuschlag` : case `AKTIV` **décochée** | *(non relu à l'écran — la mesure porte sur le fichier)* | — | — | `8100;**Sonntag**;5.63;50.63` · `8101;**Feiertag**;5.63;126.56` — **les numéros ont glissé** |
| **C′** | case `AKTIV` **recochée** | — | — | — | numéros revenus à `8100 Nacht · 8101 Sonntag · 8102 Feiertag` |
| **B′** | `2026-08-23` **retiré** (`FEIERTAGE 10 → 9`) | — | — | — | — |
| **A′** (sol rendu) | `Grundlohn` remis à **vide**, puis **rechargement complet** | `2× OHNE SATZ · 15:00 · 0,00 € · – · 0,00 €` | **88,00 €** | — | — |

**EXPECTED_CHANGES.** ① le taux fait apparaître Grundlohn et majorations ;
② le férié ajoute UNE ligne de majoration et rien d'autre ; ③ tout revient.

**UNEXPECTED_CHANGES — UN SEUL, ET IL EST NOMMÉ.** État **D** : désactiver une
règle de majoration a **renuméroté** les Lohnarten des autres (`Sonntag`
`8101 → 8100`, `Feiertag` `8102 → 8101`) alors qu'aucun euro, aucune heure et
aucun `Bezeichnung` ne changeait. Le numéro est attribué par ordre d'apparition
dans l'export (`logic.js#datevZeilen`, `laNext = 8100`), pas par la nature du
Zuschlag. Invariant **IDENTITY**. Corroboré par le ledger du 17.08, qui porte
`8102 = « Überzeit (ÜZ) »` pour ce **même** Mitarbeiter et ce **même** mois.
**Non corrigé — plan comptable = décision de Proprietaire** : `Q3` ouverte,
sujet GELÉ, ligne `P1` à la file.

**TÉMOINS IMMOBILES à travers les sept états** : `T4-MA-STORNO` reste
`1 · 4:00 · 88,00 € · – · 88,00 €` (et `−6,98 €` d'Abzug, `81,02 €`) ;
`T14-MA-C` reste `0 · 0:00 · 0,00 €` ; les 9 fériés d'origine reviennent dans
le **même ordre** ; les 4 règles reviennent à `input.value`/`.checked`
identiques (`Nacht ✔ 25 % 23:00→06:00` · `Sonntag ✔ 50 % So` · `Feiertag ✔
125 %` · `Samstag ✗ 20 % Sa`).

---

## 20.08.2026 — RETEST `P1` l.132 · TROIS DIFFS `A → B → A′`, TROIS BEREICHE

Toutes les mutations sont faites par le **pont brut** `window.storage.set`
(aucune estampille locale ⇒ « un autre appareil »), et **rendues dans le même
tick**. Aucune ligne de code touchée. Build `index-B2n9kXbV.js`, profil
Geschäftsführung, **zéro rechargement** de tout le tick.

### DIFF 1 — `plan:week:10.08-16.08.76` (PLANUNG)

```
BEFORE   serveur : {"tag":"10.08-16.08.76","monday":"2076-08-09T22:00:00.000Z","blocks":[]}   (v5, 72 o)
         écran   : .wm-grid = 0 carte · marque absente
                   "✓ 0/0 bestätigt · 0:00 h" · "🕒 0:00 h geplant · Lohn ≈ 0,00 €"
ACTION   02:09:23.624Z  set(plan:week:10.08-16.08.76, {blocks:[{t:["P-N283-FERN",…],
                        d:[["08:00-16:00", …]], p:[], m:[]}]})      — 139 ms
AFTER    écran   : colonne « 10 MO » = 1 carte .wm-card st-b → "P-N283-FERN · 08:00-16:00 · 0/0"
                   six autres colonnes = 0 carte · total grille = 1
                   sélecteur TOUJOURS sur "KW 33 · 10.08-16.08.76"
EXPECTED_CHANGES    la carte apparaît dans la colonne du lundi ; rien d'autre
UNEXPECTED_CHANGES  aucun — "✓ 0/0 bestätigt · 0:00 h" et "🕒 0:00 h geplant · Lohn ≈ 0,00 €"
                    NE bougent pas, et c'est juste : le bloc n'a AUCUNE ligne pers
                    (p: []), or ces deux compteurs comptent des personnes, pas des blocs
RESTORE  02:10:29.434Z  set(…, blocks: []) → serveur relu OCTET POUR OCTET l'original
                        écran : 0 carte, marque absente, sélecteur inchangé
```

### DIFF 2 — `state:msgs` (KOMMUNIKATION)

```
BEFORE   serveur : 69 entrées (v95, 15 748 o)
         écran   : "Alain Pierre Nguemnang" → "— noch keine Nachrichten —"
                   badge "Mitteilungen 1" · onglet "Allgemein 1"
ACTION   02:11:23.636Z  set(state:msgs, [...69, {id:"P-N283-FERN-MSG",
                        maId:"alain-pierre-nguemnang", from:"ma", topic:"allgemein",
                        text:"P-N283-FERN-CHAT — …", ts:…, rd:false, rm:true}])   → 70
AFTER    écran   : "Alain Pierre Nguemnang" EN TÊTE DE LISTE,
                   "P-N283-FERN-CHAT — Nachricht von e…", daté "20.08."
         serveur : la ligne revient avec rd: TRUE
EXPECTED_CHANGES    le fil remonte en tête et porte le texte
UNEXPECTED_CHANGES  DEUX, tous deux EXPLIQUÉS ET CONFORMES :
                    (a) badge "Mitteilungen" reste 1 au lieu de 2 ;
                    (b) le serveur porte rd:true alors que j'ai écrit rd:false.
                    Même cause, lue au code : App.jsx l.5255-5257, useEffect
                    [sel, msgs.length] — un fil OUVERT marque ses messages lus puis
                    réécrit la clé. Le fil "alain-pierre-nguemnang" était le premier
                    de la liste, donc sélectionné. Le compteur compte les NON LUS :
                    il a raison. Ce n'est pas un défaut, c'est la boucle complète
                    arrivée distante → rendu → réaction locale → réécriture.
RESTORE  02:12:39.464Z  set(state:msgs, liste.filter(id ≠ P-N283-FERN-MSG)) → 69
                        écran : "— noch keine Nachrichten —" · badge 1
                        serveur : aucune trace P-* (vérifié par recherche d'id)
```

### DIFF 3 — `state:ist` (LOHN — l'argent)

Sujet : `17.08-23.08.26_2_3_0` = semaine `17.08-23.08.26` · bloc **2** · **jeudi
20.08** · pers **0** → `P-TEST17-STORNO` / `T4-MA-STORNO` (`74mhuf0`), planifié
`07:00-15:00`. **SOLL lu aux réglages avant la mesure** : `pausenregel
5h→30min · 9h→45 · 10h→60` ; `std 15,00 € + Funktionszusatz « 100 » 7,00 €` =
**22,00 €/h**.

```
BEFORE   serveur : {"10.08-16.08.26_3_6_0":{st:"ok",von:"09:30",bis:"14:00"},
                    "17.08-23.08.26_2_3_0":{st:"ok",von:"09:00",bis:"13:00"}}   (v42)
         écran Lohn-Monat août 2026 :
           T4-MA-STORNO   1 · 4:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €
           T14-MA-B       2 · 15:00 · 0,00 €      T14-MA-C  0 · 0:00 · 0,00 €
           Summe          3 · 19:00 · 88,00 € · −6,98 € · 81,02 €
           entête         88,00 € Brutto gesamt · 19 h
ACTION   02:14:09.246Z  set(state:ist, {… "17.08-23.08.26_2_3_0": bis "13:00" → "14:00"})
SOLL     4,00 h brut < 5 h → 0 pause → net 4:00 → 88,00 €   (état A)
         5,00 h brut ≥ 5 h → 30 min  → net 4:30 → 99,00 €   (état B attendu)
AFTER    T4-MA-STORNO   1 · 4:30 · 99,00 € · – · 99,00 € · −6,98 € · 92,02 €
         Summe          3 · 19:30 · 99,00 € · −6,98 € · 92,02 €
         entête         99,00 € · 19.5 h          → CONFORME AU SOLL
EXPECTED_CHANGES    +0:30 h et +11,00 € sur la SEULE ligne T4-MA-STORNO,
                    répercutés sur Summe et entête
UNEXPECTED_CHANGES  aucun. ABZÜGE reste −6,98 € (déduction fixe, non proportionnelle) ;
                    T14-MA-B et T14-MA-C IMMOBILES aux trois relevés ;
                    la colonne ZUSCHLÄGE reste "–" (aucune majoration en jeu un jeudi)
RESTORE  02:15:03.655Z  set(state:ist, valeur d'origine complète)
                        serveur relu CARACTÈRE POUR CARACTÈRE
         écran   : 4:00 · 88,00 € · −6,98 € · 81,02 € · Summe 19:00 · entête 88,00 € / 19 h
```

**FILET DE SÉCURITÉ DU TICK** : les trois valeurs d'origine ont été écrites dans
`docs/AUTOPILOT/local/RESTAURATION-RETEST-n283.md` **avant** la première
mutation — si le superviseur avait tué le worker entre l'écriture et la
restitution, le worker suivant avait de quoi rendre le sol sans deviner.

`console error` **0** · **2 802 requêtes `/rest/v1/` toutes `[200]`**, zéro
4xx/5xx sur tout le tick.

---

## 20.08 · tick `n°286` — UNE RECETTE À CENTIMES, TROIS ÉCRANS, A → B → A′

```
BEFORE (A) — production, chunk index-B2n9kXbV.js, KW 34
  carte Kosten & Erlöse : 2 BAUSTELLEN · 0 MIT ERLÖS · 2 NOCH OHNE ERLÖS
                          0,00 € ERLÖS DER PERIODE
                          P-TEST17-STORNO : ⬆ 88,00 € · VERLUST -88,00 €
                          champs Kasten (2) : "" et ""   (lus à input.value)
  Baustellen-Postfach   : OHNE LN: 1 · OHNE RE: 2
                          Do 20.08.26 → LN ✓ / RE —
                          RECHNUNG : « Noch keine Rechnung zugeordnet. »
  LN ▸ Rechnungen       : 0/5 ZUGEORDNET · 5 OHNE RECHNUNG IM REGISTER
  state:finanzen        : rechnungen = []   (v61)

ACTION
  porte « 2 · Manuell » de la carte P-TEST17-STORNO
  Nr. = P-N286-C · Betrag = 250.49 · période pré-remplie gardée
  (2026-08-20 → 2026-08-20) · bezahlt coché · speichern ✓
  — les quatre valeurs relues à input.value / .checked AVANT le clic

AFTER (B)
  carte                 : 1 MIT ERLÖS · 1 NOCH OHNE ERLÖS
                          250,49 € ERLÖS DER PERIODE
                          ⬇ 250,49 € · ⬆ 88,00 € · GEWINN 162,49 €
                          Do., 20.08. = 250,49 € · 88,00 € · – · – · 162,49 €
                          puce : NR. P-N286-C · 250,49 € · BEZAHLT
                          Kasten : « NR. P-N286-C NICHT IM REGISTER »
  Baustellen-Postfach   : OHNE RE: 1
                          Do 20.08.26 → LN ✓ / RE ✓
                          🧾 P-N286-C · MANUELL ERFASST · 2026-08-20
                             · 250,49 € · BEZAHLT · ma-4@example.invalid · 20.08.26
  LN ▸ Rechnungen       : 1/5 ZUGEORDNET · 4 OHNE RECHNUNG
                          P-TEST17-STORNO · NR. P-N286-C
                          · 250 €  ←←← L'ÉCART, MESURÉ
                          · manuell erfasst · nicht im Register
                          · ma-4@example.invalid · RE ✓
                          occurrences de « 250,49 » sur cette page : 0

EXPECTED_CHANGES
  ✔ +1 MIT ERLÖS, Erlös de la période = le montant saisi, au cent
  ✔ GEWINN = 250,49 − 88,00 = 162,49 €   (arithmétique de la carte, juste)
  ✔ OHNE RE 2 → 1, RE ✓ posé sur le seul jour d'Einsatz
  ✔ ZUGEORDNET 0 → 1, OHNE RECHNUNG 5 → 4
  ✔ le numéro descend sur le Kasten (propagateNr, réparé au n°278)

UNEXPECTED_CHANGES
  ✘ AUCUN état inattendu. L'ÉCART N'EST PAS UN CHANGEMENT D'ÉTAT :
    c'est le MÊME nombre publié différemment par le troisième écran.
    88,00 € de Lohn inchangés · P-TEST48-ZUSCHLAG intact (0,00 €)
    · 323 bezahlte Rechnung(en) inchangé · Tankbeleg 7,00 € intact

INTERMÉDIAIRE — retrait par le « × » de la carte
  carte                 : 0 MIT ERLÖS · 0,00 € · VERLUST -88,00 €
  LN ▸ Rechnungen       : NR. P-N286-C · nicht im Register · RE FEHLT
                          → l'euro disparaît du LN DANS LE MÊME MOUVEMENT :
                            il LIT, il ne mémorise pas (SINGLE_SOURCE)
  Kasten                : input.value = "P-N286-C"  (le numéro survit)

AFTER (A′) — « ✕ aufheben » au module LN
  carte                 : 0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 €
                          VERLUST -88,00 € · champs Kasten "" et ""
  Baustellen-Postfach   : OHNE LN: 1 · OHNE RE: 2 · Do 20.08.26 → LN ✓ / RE —
                          « Noch keine Rechnung zugeordnet. »
  LN ▸ Rechnungen       : 0/5 ZUGEORDNET · 5 OHNE RECHNUNG · 0 × « P-N286-C »
  state:finanzen        : rechnungen = []   (v62)
  → SOL RENDU À L'IDENTIQUE, aucun objet P-* laissé en production
```

**LECTURE HORS ÉCRAN, EN LECTURE SEULE** (`window.storage.get`, le pont réel) :
`state:rechnreg`, stand `2026-08-11T18:39:57.184Z`, **413 lignes**, dont **310 à
centimes**. Somme `eingNetto` **2 117 112,93 €** ; somme des mêmes valeurs
arrondies comme le LN les affiche **2 117 134,00 €** → **21,07 €** d'écart
cumulé, écart maximal **0,50 €** sur une ligne.

`console error` **0** · **2 018 requêtes `/rest/v1/` TOUTES `[200]`**
(2 004 GET + 14 PATCH), zéro 4xx/5xx sur tout le tick.

---

## TEST 60 · 20.08 — DEUX MUTATIONS, DEUX RESTITUTIONS

### DIFF 1 — sortie puis rentrée d'UNE unité QR

**BEFORE** — `SH2 Scheibe` (`std-sh2-scheibe`, `M-CHEIBE`) :
`37 im Lager` · `0 draußen` · aucune Baustelle · unité 1 au Lager.

**ACTION** — deep-link `?mat=std-sh2-scheibe&unit=1`, puis Ausgabe :
Baustelle `P-TEST13-BAU`, Menge `1` (readOnly), Übergabeart `direkt`,
Empfänger `P-TEST13-ABR`, Zustand `einsatzbereit`.

**AFTER** — `36 im Lager` · `1 draußen` · `🚧 P-TEST13-BAU 1` ·
toast `✓ Ausgegeben an P-TEST13-BAU · 1`.

**EXPECTED_CHANGES** : im Lager −1, draußen +1, une ligne au Journal, une
ligne à l'Echtzeit-Übersicht, l'unité 1 passe « dehors ». **Tous observés.**

**UNEXPECTED_CHANGES** : **aucun**. Les autres articles sont immobiles —
`P-TEST40-Kegel` reste « 4 im Lager · 6 draußen » avant, pendant et après.

**RESTITUTION** — Rückgabe de la même unité depuis `P-TEST13-BAU`, Zustand
`einsatzbereit` → toast `✓ Zurück ins Lager · 1`, carte `37 im Lager`, plus
aucune ligne « draußen ». **Sol rendu.**

### DIFF 2 — l'interrupteur Einzel-QR d'une catégorie

**BEFORE** : les six catégories à `false`
(Absperrung, ATWS, IT & Technik, Büromöbel, Signalmittel, Sonstiges),
relues à `input.checked`. `P-TEST40-Kegel` : aucun chip, bouton
« 🖨 Einzeletikett ».

**ACTION** : `📦 Sonstiges` → `true` (un seul clic sur la vraie case).

**AFTER** : `Sonstiges` seul à `true`. P-TEST40-Kegel « EINZEL-QR AKTIV ·
10 ETIKETTEN » + « 🖨 10 Etiketten auf einmal drucken (Nr. 1–10) » ;
FINALTEST Funkgerät « 5 ETIKETTEN » ; Box « 0 ETIKETTEN ».

**EXPECTED_CHANGES** : seuls les articles de la catégorie `sonstiges`
changent, et leur nombre d'étiquettes suit leur **Bestand**. **Observé.**

**UNEXPECTED_CHANGES** : **un seul, et c'est le `n°289`** — `Box`
(Bestand 0) annonce « 0 ETIKETTEN » mais garde un bouton d'impression, qui
ouvre une page à zéro étiquette. Écart consigné comme défaut, pas comme
détail d'affichage.

**RESTITUTION** : `📦 Sonstiges` → `false`. Les six interrupteurs relus à
`false`, `P-TEST40-Kegel` de retour à « 4 im Lager · 6 draußen » sans chip.
**Sol rendu.**

**CONSOLE / RÉSEAU sur l'ensemble du tick** : `browser_console_messages`
niveau `error` → **0**. `browser_network_requests` filtré `/rest/v1/` →
**806 requêtes, ZÉRO 4xx/5xx** (journal `t60-reseau-rest`).

---

## `n°288` · 20.08 — LE RETOUR IMPOSSIBLE, JOUÉ ET REFUSÉ (sens `rueckgabe`)

Le sens qui manquait au TEST 60, joué sur le chunk **`index-B2n9kXbV.js`**
(inchangé, relu au `script[src]`), profil **Geschäftsführung**.

Il fallait un article ayant du dehors **NON NUMÉROTÉ** : sinon la porte
d'**article** (`draussenListe.length`) grise le bouton avant que la porte
d'**unité** soit atteignable — c'est ce qui avait empêché la mesure au tick
précédent, et c'est écrit là-bas comme non joué.

**BEFORE** — `?mat=8437e1c3-1789-4b3f-974c-2f37c4dafd86&unit=3`
(`P-TEST40-Kegel`, code `M-DAFD86`) :

| lu à l'écran | valeur |
|---|---|
| titre du sheet | `📦 P-TEST40-Kegel · Einheit 3` |
| code sous le QR | `M-DAFD86-003` |
| im Lager | **4** |
| draußen (auf Baustellen) | **6** — `🚧 T12-C · 6` |
| Bestand gesamt | **10** |
| unité 3 | **jamais sortie** → au Lager → retour **impossible** |
| `↩ Zurücknehmen (zurück ins Lager)` | **ACTIF** (`disabled = false`) |
| occurrences de « bereits » | **0** sur 327 caractères |

**ACTION ①** — clic sur « ↩ Zurücknehmen ». Le **formulaire entier** s'ouvre :
`Von welcher Baustelle zurück?` = **`T12-C (6)`** · `Menge` = **`1`**
(readOnly) · `Zustand bei Rückgabe` = **`einsatzbereit`** · Notiz vide.
**`bereits` : 0 occurrence sur 360 caractères. `.warnrow` : 0 élément** — la
branche `rueckgabe` n'en portait aucun, pas même au niveau article.
« ✓ Zurücknehmen » : **ACTIF**.

**ACTION ②** — clic sur « ✓ Zurücknehmen », observateur `MutationObserver`
armé **dans un appel séparé, avant** le geste (leçon : armer et mesurer dans
le même bloc synchrone mesure l'état d'avant). Capté :
`.toast err` → « **Diese QR-Einheit ist bereits im Lager** ».

**AFTER** : `4 im Lager · 6 draußen` — **identique**.

**EXPECTED_CHANGES** : **aucun**. Le geste est illégal, il ne doit rien
écrire. ✔ Observé.

**UNEXPECTED_CHANGES** : **aucun sur les données**. L'écart est **dans le
chemin**, pas dans le compte : le refus existe, il est juste, et il n'arrive
qu'**après** le formulaire entier — `n°288`, famille (iii).

**CONSOLE / RÉSEAU** : `browser_console_messages` niveau `error` → **0**
(seul message : le log d'amorçage Supabase). `browser_network_requests`
filtré `/rest/v1/` → **563 requêtes, ZÉRO 4xx/5xx**.

**AUCUN OBJET `P-*` CRÉÉ, AUCUN RÉGLAGE TOUCHÉ.** Le sol est rendu tel quel :
la mesure a consisté à faire refuser un geste, pas à en réussir un.

**CAPTURE** : `n288-rueckgabe-formulaire-ouvert-sans-refus.png` (le
formulaire ouvert, bouton actif, aucun avertissement). La capture *par
élément* a expiré (`element screenshot … waiting for element to be stable`) —
consigné comme **artefact d'outil**, pas comme défaut de l'application ; la
capture pleine page l'a remplacée et les valeurs ci-dessus viennent du DOM,
pas de l'image.

---

## TEST 61 — UMBUCHUNG A → B · 20.08.2026 · `P-K61-20260820-001` / `-002`

**BEFORE** — `P-TEST40-Kegel` : **4 im Lager · 6 draußen**, les 6 sur `T12-C`
(porteur `Alex Nguefack`). KPI `ARTIKEL DRAUSSEN 1 · BAUSTELLEN MIT MATERIAL 1
· MENGE DRAUSSEN 6 · ÜBERFÄLLIG 0`. `RÜCKGABEN OFFEN (1)`. Journal **56**.

**ACTION** — ① `transferBuchen` 2 pcs `T12-C → T12-A`, destinataire planifié
`T4-MA-STORNO` ; ② confirmation de réception par le porteur ; ③
`transferBuchen` 2 pcs `T12-A → T12-C`, destinataire NON planifié
`Alex Nguefack` + motif d'écart ; ④ confirmation par `Alex Nguefack`.

**AFTER (après ①)** — T12-C **4**, T12-A **2**, Lager **4**, MENGE DRAUSSEN
**6**, BAUSTELLEN **2**, `RÜCKGABEN OFFEN (2)`, Journal **58**.
**AFTER (sol rendu)** — T12-C **6**, T12-A absent, Lager **4**, KPI **1/1/6/0**,
`RÜCKGABEN OFFEN (1)` — identique au BEFORE.

**EXPECTED_CHANGES** — deux mouvements par transfert (une `rueckgabe` sur la
source, une `ausgabe` sur la cible, même `transferId`) ; le chantier change,
la quantité dehors **ne change pas** ; une notification au destinataire ; une
confirmation à obtenir avant que la ligne quitte `UNTERWEGS`.

**UNEXPECTED_CHANGES** — **UN** : la date `seit` de la position d'arrivée, née
à 07:35, s'affiche « 14.08.2026 » (Lager) et « 14.08.2026, 08:48 » (porteur).
→ défaut **`n°290`**, famille (ii), corrigé au dépôt, non déployé.
Rien d'autre n'a bougé : ni euro, ni heure, ni statut de Schicht, ni compte.

---

## RETEST `P1` l.135 — `n°287` · emprunt et restitution de `qrAnzahl` · 20.08.2026 09:23-09:25

Pourquoi une écriture en production : la clause ④ du retest exige un code
d'unité **imprimé**. Or, mesuré à l'écran ce tick, **aucun** des 25 articles
n'avait d'Einzel-QR actif — les 25 boutons disaient « 🖨 Einzeletikett »,
donc aucune planche d'unités n'existait. Plutôt que de déclarer la clause
prouvée par lecture de code, j'ai fabriqué la donnée manquante sur un objet
**de la campagne** (`P-*`), joué la chaîne complète, puis restitué
(semis `P-*`, leçon du 10.08).

**BEFORE** — `Material ▸ Bestand & Radar`, fiche `P-TEST40-Kegel`
(`8437e1c3-1789-4b3f-974c-2f37c4dafd86`) : champ « Anzahl Einzel-QR
(optional) » = **vide**. Ligne d'inventaire : `10 Stück · 6 draußen · 4 Lager
· Mindest 3`. Carte QR : bouton « **🖨 Einzeletikett** ». `state:material`
version **114**.

**ACTION** — ① `qrAnzahl = 3`, `Speichern` (toast « ✓ Artikel gespeichert ») ;
② impression de la planche ; ③ lecture du code de l'étiquette n°2 dans le DOM
de la fenêtre d'impression ; ④ saisie de ce code à la porte manuelle du scan ;
⑤ `qrAnzahl` remis à **vide**, `Speichern`.

**AFTER (après ①)** — carte QR : « **🖨 3 Etiketten auf einmal drucken
(Nr. 1–3)** ». Planche : **3** étiquettes, `M-DAFD86-001 / -002 / -003`.
Ligne d'inventaire **inchangée** : `10 Stück · 6 draußen · 4 Lager · Mindest 3`.
`state:material` **115**.

**AFTER (restitué)** — champ vide, carte QR revenue à « **🖨 Einzeletikett** »,
ligne d'inventaire identique au BEFORE (`4 im Lager · 6 draußen`).
`state:material` **116**.

**EXPECTED_CHANGES** — un seul paramètre d'impression change, deux fois, sur
un seul article. `qrAnzahl` ne crée aucun mouvement, ne touche ni le Bestand
ni un chantier ni un compte.

**UNEXPECTED_CHANGES** — **AUCUN**, et c'est mesuré, pas supposé : le journal
réseau de la session ne contient que **deux** écritures, les miennes —
`PATCH app_state key=state:material version=114` puis `version=115`, toutes
deux `[200]`, chacune accompagnée de son `eventlog` (775 puis 776) et de son
`eventlog_archiv` (189 puis 190). Aucune autre `PATCH`/`POST` de toute la
session. Ni euro, ni heure, ni statut, ni mouvement de matériel.

⚠ **Note d'architecture** : `state:material` est encore une clé du blob KV
`app_state` — le Bereich `material` n'est pas migré ; c'est la **phase M**,
postérieure au TEST 100. Rien à corriger ici, c'est l'état attendu.

---

## `n°292` — DIFFÉRENTIEL DU NUMÉRO DE LOHNART · 20.08.2026

Sujet : `T4-MA-STORNO` · août 2026 · Einsatz `Do 20.08. · 100 SI · 09:00–13:00 ·
4 h · P-TEST17-STORNO` · 22,00 €/h. **Une seule variable change entre A et B :
la case `AKTIV` du Nachtzuschlag.**

**BEFORE (semis posé, `index-2U8b9eXL.js`)**

```
A  Zuschläge 66,00 € · Brutto 154,00 €
   8100;Nachtzuschlag;4.00;22.00
   8101;Sonntagszuschlag;4.00;44.00
B  Zuschläge 44,00 € · Brutto 132,00 €
   8100;Sonntagszuschlag;4.00;44.00     ← LE DÉFAUT
   (porte legacy, même état : 8100;Sonntagszuschlag;4.00;44.00)
```

**ACTION** : `n°292` — le numéro devient un réglage de la règle ; `laNext` retiré
des deux portes. Déployé `index-CsxoSj3H.js` / `371b81f0-33fd-4ab0-ad79-d147218086bb`.

**AFTER (même semis, mêmes gestes, `index-CsxoSj3H.js`)**

```
A  Zuschläge 66,00 € · Brutto 154,00 €
   8100;Nachtzuschlag;4.00;22.00
   8101;Sonntagszuschlag;4.00;44.00
B  Zuschläge 44,00 € · Brutto 132,00 €
   8101;Sonntagszuschlag;4.00;44.00     ← RÉPARÉ
   (porte legacy, même état : 8101;Sonntagszuschlag;4.00;44.00)
C  saisie manuelle 4711 au réglet Konditionen
   4711;Sonntagszuschlag;4.00;44.00     ← clause ③
```

**EXPECTED_CHANGES** : le numéro de la ligne `Sonntagszuschlag` en état `B`
(`8100 → 8101`) et rien d'autre.

**UNEXPECTED_CHANGES** : **aucun.** `1000;Grundlohn;4.00;88.00` et
`2000;Abzuege (Vorschuss/Kraftstoff);0.00;-6.98` identiques dans les quatre
fichiers. Heures `4.00` identiques. Euros `22.00` / `44.00` identiques.

**ÉTAT RENDU, RELU À L'ÉCRAN** : `Nachtzuschlag 25 % 23:00–06:00 AN` ·
`Sonntagszuschlag 50 % [So] AN` · `Feiertagszuschlag 125 % AN` ·
`Samstagszuschlag 20 % [Sa] AUS` · Lohn-Monat août `Summe 19:00 · 88,00 € · – ·
88,00 € · −6,98 € · 81,02 €`.

**ÉCRITURES DE CE TICK, TRACÉES** : `state:stammdaten` uniquement (les quatre
règles de Zuschlag), toutes journalisées au `Verlauf` sous
`zuschlag-regel geaendert`. **Aucun Einsatz, aucun Mitarbeiter, aucun objet
`P-*` neuf.** Différence voulue et conservée après restauration : les règles
portent désormais `lohnart 8100/8101/8102/8103` — c'est l'objet même du Wortlaut 159.

---

## RETEST `P1` l.137 — `n°288` · différentiel d'unité et sol rendu · 20.08.2026

Corrélation **`P-RT288-20260820-001`**. Objet : `P-TEST40-Kegel`
(`8437e1c3-1789-4b3f-974c-2f37c4dafd86`), **unité 3** (`M-DAFD86-003`).
Build `index-CsxoSj3H.js`, profil Geschäftsführung.

**BEFORE (état A, 10:37)** — sheet lu au DOM : `4 im Lager · 6 draußen
(auf Baustellen) · Bestand gesamt: 10`, `🚧 T12-C 6`. Boutons :
`➡ Materialausgabe starten` **actif**, `↩ Zurücknehmen (zurück ins Lager)`
**`disabled: true`**. `.warnrow` = **1** : « 🚫 Diese QR-Einheit ist bereits
im Lager ». Côté Mitarbeiter `T4-MA-STORNO` : `NOCH BEI MIR (0)` pour cet
article (son `MEIN VERLAUF` nette à zéro depuis 08:39).

**ACTION 1 (10:41)** — Ausgabe de l'unité 3 bookée par le geste réel de
l'application : Baustelle `T12-C`, Menge `1` (readOnly), Übergabeart
`direkt`, Empfänger `T4-MA-STORNO` (lu dans l'`optgroup` « Auf dieser
Baustelle eingeplant », 1 entrée ; « Andere (Grund Pflicht) », 68), Zustand
`einsatzbereit`. Toast `.toast ok` « ✓ Ausgegeben an T12-C · 1 ».

**AFTER 1 (état B)** — `3 im Lager · 7 draußen · Bestand gesamt: 10`,
`🚧 T12-C 7`. `➡ Materialausgabe starten` **`disabled: true`**,
`↩ Zurücknehmen` **actif**, `.warnrow` = 1 : « 🚫 Diese QR-Einheit ist
bereits ausgegeben ». Côté Mitarbeiter : `NOCH BEI MIR (1)` ·
`P-TEST40-Kegel · 1 · 🚧 T12-C · 🕒 seit 20.08.2026, 10:41` ; KPI
`1 offene Positionen · 1 Teile bei dir · 1 Baustellen · 0 in Prüfung`.

**ACTION 2 (10:45)** — Rückgabe de la MÊME unité, bookée **côté Lager**
(sheet `MaterialAktionSheet`, opérateur = la session Geschäftsführung) :
Baustelle `T12-C` (seule option), Menge `1` readOnly, Zustand
`einsatzbereit`. Toast `.toast ok` « ✓ Zurück ins Lager · 1 ».

**AFTER 2 (état A rendu)** — `4 im Lager · 6 draußen · Bestand gesamt: 10`,
`🚧 T12-C 6`, `↩ Zurücknehmen` **`disabled: true`**, « 🚫 … bereits im
Lager ». **Identique à BEFORE, champ par champ.**

**EXPECTED_CHANGES** : le stock de l'article et la porte d'unité, dans les
deux sens, puis leur retour exact. **Obtenus.**

**UNEXPECTED_CHANGES — UN, ET C'EST LE `n°293`** : côté Mitarbeiter
`T4-MA-STORNO`, l'état B **n'est pas revenu**. Après la reprise par le
Lager, son écran affiche toujours `NOCH BEI MIR (1) · P-TEST40-Kegel · 1 ·
🚧 T12-C · 🕒 seit 20.08.2026, 10:41`, KPI toujours `1 / 1 / 1 / 0`, et
`MEIN VERLAUF (17)` ne porte **que** l'aller (`➡ mitgenommen · T12-C · 1 ·
10:41`) — **le retour n'y figure pas**. Cause mesurée : `meinMaterial`
(l. 1311-1352) nette par **article + Baustelle**, ne compte « mien » qu'une
`rueckgabe` dont le `wer` est le MA, et son plafond de réconciliation
(l. 1334-1344) est **article-level** — `min(1, jeBaustelle['T12-C'] = 6) = 1` :
les **six pièces non numérotées** encore dehors masquent le retour de
l'unité 3. **Aucune donnée corrompue** : les deux mouvements sont réels,
tracés, et se neutralisent ; la carte fantôme est une **dérivation** qui
s'éteindra d'elle-même quand la règle lira l'`einheitNr`. **NE PAS « rendre »
une seconde fois** — ce serait `5 im Lager · 5 draußen`, une vraie
corruption de l'invariant MATERIAL.

**ÉCRITURES DE CE TICK, TRACÉES** : `state:material.bewegungen` seulement,
deux mouvements de sens opposés sur un objet `P-*` existant. **Aucun objet
`P-*` neuf, aucun euro, aucune Stammdaten.**

---

## STATE DIFF — RETEST `P1` l.141 · `n°291` re-mesuré · 20.08.2026

Corrélation **`P-K62-20260820-003`** · article `P-TEST40-Kegel` (`M-DAFD86`,
id `8437e1c3-1789-4b3f-974c-2f37c4dafd86`) · Baustelle **T12-A** · Empfänger
`T4-MA-STORNO` · build `index-CsxoSj3H.js`.

**Pourquoi T12-A et pas T12-C** : la carte fantôme du `n°293`
(`NOCH BEI MIR (1) · P-TEST40-Kegel · 1 · T12-C · seit 10:41`) est une preuve
en attente de correctif. `T12-A` était à **0** — ardoise vierge, blast radius
nul sur la preuve voisine. Vérifié après coup : la carte du `n°293` est
**inchangée**, même quantité, même chantier, **même `seit`**.

### BEFORE (11:07)

| grandeur | valeur |
|---|---|
| `P-TEST40-Kegel` | **4 im Lager · 6 draußen** · `Bestand gesamt: 10` |
| `T12-A` | **0** (`Lager` · `IM LAGER`) |
| `T12-C` | 3 `BEI MITARBEITER` (T4-MA-STORNO) + 1 `ZUGEWIESEN` (T4-MA-STORNO) + 5 `ZUGEWIESEN` (Alex Nguefack) |
| KPI QR-Verfolgung | `1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 6 MENGE DRAUSSEN · 0 ÜBERFÄLLIG` |
| `Übergabe` ouvertes | **0** (filtre « Ausgabe in Prüfung » : 0 ligne sur 30) |
| vue MA `T4-MA-STORNO` | `1 offene Positionen · 1 Teile bei dir · 1 Baustellen · 0 in Prüfung` · `MEIN VERLAUF (17)` |
| `ARTIKEL IM LAGER` | **17** |

### ACTION 1 — poser le cas (11:09)

`Material ▸ 📦 Artikel ▸ P-TEST40-Kegel ▸ Ausgeben / Zurücknehmen ▸
➡ Materialausgabe starten` — Baustelle `T12-A`, Menge **2**, ÜBERGABEART
`Am Ausgabeort ablegen — spätere Bestätigung`, Empfänger `T4-MA-STORNO`,
Zustand `einsatzbereit`, Foto `P-K62-ablageort.png`, Notiz
`P-K62-20260820-003 Re-mesure n291 — Uebergabe zum Ablehnen`.
*(Garde vérifiée en chemin : sans la photo, `✓ Ausgabe verbindlich buchen`
reste `disabled: true`.)*

### INTERMÉDIAIRE (11:09)

`2 im Lager · 8 draußen` · gesamt **10** · une `Übergabe` ouverte pour
`T4-MA-STORNO` sur `T12-A` · vue MA : `2 offene Positionen · 3 Teile bei dir ·
2 Baustellen`.

### ACTION 2 — le geste SANS motif (11:11)

`Mitarbeiter-Ansicht ▸ T4-MA-STORNO ▸ Material ▸ ✗ Ablehnen`, champ
« Zustand / Besonderheiten » **vide**.

**EXPECTED_CHANGES : AUCUN.** Le magasin refuse (repository l. 338-339) et
l'écran doit le dire **avant** la fenêtre.
**MESURÉ : AUCUN.** `toast err` « Grund oben in „Zustand / Besonderheiten“ —
Pflicht. », **`.modal` = 0**, section toujours « (1) », `2 · 8 · 10` inchangé.
**UNEXPECTED_CHANGES : aucun.**

### ACTION 3 — le geste AVEC motif (11:12)

Motif `P-K62-20260820-003 Falsche Ware geliefert — nicht bestellt
(Re-mesure n291)` → `✗ Ablehnen` → fenêtre « Material wirklich KOMPLETT
ablehnen? · Es geht zurück ins Lager. » → `Ja, komplett ablehnen`.

### AFTER (11:12-11:18)

| grandeur | valeur | verdict |
|---|---|---|
| `P-TEST40-Kegel` | **4 im Lager · 6 draußen** · gesamt **10** | **= BEFORE** |
| `T12-A` | **0** (`Lager` · `IM LAGER`) | **= BEFORE** |
| `T12-C` | les **cinq** mêmes lignes, mêmes quantités, mêmes porteurs | **= BEFORE** |
| KPI QR-Verfolgung | `1 · 1 · **6** · 0` | **= BEFORE** |
| vue MA | `1 offene Positionen · 1 Teile bei dir · 1 Baustellen · 0 in Prüfung` | **= BEFORE** |
| `MEIN VERLAUF` | **17 → 19** (l'Ausgabe et le retour, tous deux tracés) | attendu |
| carte `NOCH BEI MIR` du `n°293` | `1 · T12-C · **seit 20.08.2026, 10:41**` | **intacte** |
| `ARTIKEL IM LAGER` | **17** | **= BEFORE** |
| cloche `dispo:material` | **+1** sous ZU ERLEDIGEN : « Material-Übergabe abgelehnt … 2 zurück ins Lager … Grund: P-K62-20260820-003 … » | attendu |

**EXPECTED_CHANGES** : le stock revient à l'identique ; deux écritures de
journal ; un avis au Lager.
**UNEXPECTED_CHANGES : AUCUN.** Aucun autre chantier, aucun autre porteur,
aucun autre article n'a bougé. **Invariant MATERIAL fermé :
`10 = 4+6 → 10 = 2+8 → 10 = 4+6`.**

**⚠ CE QUI RESTE EN PRODUCTION** : les deux mouvements `P-K62-20260820-003`
(Ausgabe `depot` + `annahme_abgelehnt`) et la pièce jointe
`P-K62-ablageort.png` (147 octets). Ils **sont la preuve** et s'annulent
mutuellement au stock — même statut que `P-K62-20260820-002` du tick de 08:39.
**Rien à nettoyer.**

---

## 20.08.2026 · `n°293` — LE DIFF D'UNE CORRECTION QUI N'ÉCRIT RIEN

Cas rare et instructif : la mutation n'est pas une écriture, c'est un
**déploiement**. Le `BEFORE` et le `AFTER` portent sur les mêmes octets en base.

**BEFORE** — `index-CsxoSj3H.js`, 11:38 :

| lecteur | valeur |
|---|---|
| `MaterialMaBereich` (T4-MA-STORNO) | badge `Material 1` · KPI `1 · 1 · 1 · 0` · `NOCH BEI MIR (1)` · `P-TEST40-Kegel · 1 · T12-C · seit 10:41` |
| `MEIN VERLAUF` | **19** lignes, `mitgenommen · T12-C · 10:41` sans retour |
| `echtzeitUebersicht` | `1 · T4-MA-STORNO · T12-C` **+** `5 · Alex Nguefack · T12-C` |
| `RÜCKGABEN OFFEN` | `6 draußen · seit 20.08.2026` |
| `artikelStand` | `4 im Lager · 6 draußen · gesamt 10` |

**ACTION** — aucun geste métier. `npm run build` (`✓ 3.50s`) puis `npm run
deploy` (31 fichiers, version `20c2e7ab-…`), rechargement, `script[src]` et
`/index.html` en `no-store` concordant sur `index-DNwK51yk.js`.

**AFTER** — 11:49 → 11:56 :

| lecteur | valeur |
|---|---|
| `MaterialMaBereich` (T4-MA-STORNO) | badge **absent** · KPI **`0 · 0 · 0 · 0`** · **`NOCH BEI MIR (0)`** « ✓ Alles zurückgegeben » |
| `MEIN VERLAUF` | **20** lignes — la neuve : `↩ zurückgebracht · T12-C · 1 · 20.08.2026, **10:45**` |
| `echtzeitUebersicht` | **`6 · Alex Nguefack · T12-C`**, ligne `T4-MA-STORNO` disparue |
| `MaterialMaBereich` (Alex Nguefack) | `NOCH BEI MIR (1)` · **`6`** · `T12-C` · `seit 07:45` · KPI `1 · **6** · 1 · 0` |
| `RÜCKGABEN OFFEN` | `6 draußen · seit 20.08.2026` — **inchangé** |
| `artikelStand` | `4 im Lager · 6 draußen · gesamt 10` — **inchangé** |

**EXPECTED_CHANGES** : les soldes PERSONNELS se redistribuent (`1 + 5 = 6` →
`0 + 6 = 6`) ; le registre personnel gagne la ligne de décharge qui existait
déjà en base ; le badge s'éteint.

**UNEXPECTED_CHANGES : AUCUN.** Ni le stock, ni la position, ni un autre
chantier, ni un autre article, ni un autre porteur. La ligne « Plan (Mosaik) »
(`3 · T4-MA-STORNO · 17.02.2027`), qui vient du PLAN et non des mouvements, est
identique caractère pour caractère.

**LA PREUVE QUE RIEN N'A ÉTÉ ÉCRIT** : `6 draußen` et `10 = 4 + 6` avant comme
après. Une « correction à la main » de la carte fantôme aurait donné
`5 im Lager · 5 draußen` — la corruption que la file avait explicitement
interdite. Aucun `P-*` créé ce tick, **rien à nettoyer**.

---

## STATE-DIFF — `n°290` re-mesure · le transfert qui re-date les deux bouts — 20.08.2026

Corrélation **`P-n290-20260820-001`** · build `index-DNwK51yk.js` · profils
Geschäftsführung (Lager) et Mitarbeiter-Ansicht › Alex Nguefack.

**BEFORE (état A)**
· `Material-QR ▸ RÜCKGABEN OFFEN (1)` : `P-TEST40-Kegel · T12-C · 6 draußen ·
seit 20.08.2026` · `👤 zuletzt bei T4-MA-STORNO`
· KPI : `1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 6 MENGE DRAUSSEN ·
0 ÜBERFÄLLIG`
· MA Alex : `NOCH BEI MIR (1)` · `P-TEST40-Kegel · 6 · T12-C ·
🕒 seit 20.08.2026, **07:45**` · `MEIN VERLAUF (17)` · badge onglet `Material` = **1**
· Wochenplan carte T12-C : chip `P-TEST40-KEGEL: 6`, `title` = « seit 20.08.26 »
· `RÜCKGABE-RADAR (0)`

**ACTION**
`⇄ Transferieren` (Material-QR ▸ RÜCKGABEN OFFEN) : `T12-C → T12-B`, **2**
pièces, Empfänger `Alex Nguefack`, Zustand `einsatzbereit`, Grund
`P-n290-20260820-001 …`, motif d'écart obligatoire renseigné (Alex n'est pas
planifié sur T12-B — refus mesuré puis levé par le motif).

**AFTER (état B)**
· `RÜCKGABEN OFFEN (**2**)` : `T12-C · **4** draußen · seit 20.08.2026` **puis**
`T12-B · **2** draußen · seit 20.08.2026 · 👤 zuletzt bei **Alex Nguefack**`
· KPI : `1 ARTIKEL · **2** BAUSTELLEN · **6** MENGE DRAUSSEN · 0 ÜBERFÄLLIG`
· MA Alex : `NOCH BEI MIR (**2**)` · `4 · T12-C · 🕒 **08:24**` +
`2 · T12-B · 🕒 **12:26**` · `MEIN VERLAUF (**18**)` · badge = **2**
· Wochenplan : T12-C `…: 4` / T12-B `…: 2`, les deux `title` = « seit 20.08.26 »
· `Baustellen-Postfach ▸ 🛠 T12-B ▸ MATERIAL AKTUELL VOR ORT (QR) (1)` :
`P-TEST40-Kegel | M-DAFD86 | 2 | **20.08.26**`

**EXPECTED_CHANGES** — tous survenus, tous cités :
① la quantité se scinde `6 → 4 + 2` ; ② la position d'arrivée porte **la date du
jour** ; ③ **la position de départ SE RE-DATE** `07:45 → 08:24` (les deux pièces
qui portaient 07:45 ont quitté la position) ; ④ l'ordre de la liste suit le
`seit` croissant, T12-C avant T12-B ; ⑤ l'historique du MA gagne **une** ligne ;
⑥ le badge d'onglet compte **2** positions ; ⑦ un Postfach de Baustelle affiche
la nouvelle position.

**UNEXPECTED_CHANGES** — **aucun**. Vérifié explicitement : `MENGE DRAUSSEN`
reste `6` (pas de création), `ÜBERFÄLLIG` reste `0`, `ARTIKEL DRAUSSEN` reste
`1`, aucun autre article ni aucune autre Baustelle n'apparaît dans
`RÜCKGABEN OFFEN`, le `RÜCKGABE-RADAR` reste `(0)`.
**Un changement attendu ailleurs, et qui a bien eu lieu** : la puce
« 👤 zuletzt bei » de la position T12-C passe de `T4-MA-STORNO` à
`Alex Nguefack` après la Rückumbuchung — c'est `letzterEmpfaenger` (le `n°294`,
ouvert), qui nomme le dernier **destinataire** et non le porteur. Consigné ici
pour que la ligne `P2` l.145 sache que ce champ **bouge** avec les transferts.

**RESTORE (état A′)** — Rückumbuchung `T12-B → T12-C`, 2 pièces, même
corrélation. `RÜCKGABEN OFFEN (1)` · `T12-C · 6 draußen · seit 20.08.2026` ·
KPI `1 · 1 · 6 · 0` ; MA `NOCH BEI MIR (1)` · `6 · T12-C ·
🕒 seit 20.08.2026, **08:24**` · `MEIN VERLAUF (19)`.
⚠ **A′ ≠ A sur la date, et c'est LA RÈGLE, pas une dérive** : les deux pièces
sont revenues sous une **écriture neuve** (12:44). Le SOLL `08:24` a été calculé
et écrit **avant** la lecture — `12:44 (reste 4) → 08:40 (reste 2) → 08:24
(reste 0)`. Une valeur sur quatre candidates (`07:45`, `08:24`, `12:44`,
`14.08 09:23`), annoncée puis lue.

**OBJETS `P-*` CRÉÉS ET LEUR SORT** : deux mouvements de matériel portant
`P-n290-20260820-001` (aller `T12-C → T12-B` à 12:26, retour `T12-B → T12-C` à
12:44). Ils restent au journal — c'est **voulu** : la campagne ne supprime pas
un mouvement de matériel, elle le neutralise par le geste inverse de
l'application. Le stock est revenu à l'identique (`6` sur `T12-C`, `0` sur
`T12-B`, `4` au Lager). **Rien à nettoyer.**


## 20.08 · n°295 — DEUX ÉCRANS, MÊME DONNÉE, DEUX BUILDS

Aucune écriture en production : le différentiel est pris entre deux builds sur
la MÊME donnée (`P-TEST40-Kegel × T12-C`, `M-DAFD86`, 6 dehors), ce qui isole
le code comme seule variable.

**BEFORE** — chunk `index-BMq-Zt_M.js` (mesuré 13:50, capture `n295-01`) :
  · Lager `RÜCKGABEN OFFEN` : « 6 draußen · 👤 noch bei **T4-MA-STORNO · 1**
    · 👤 noch bei **Alex Nguefack · 5** »
  · ECHTZEIT-ÜBERSICHT : « 1 · T4-MA-STORNO · zugewiesen » + Alex 2 + 3
  · carte MA d'Alex : « NOCH BEI MIR (1) · P-TEST40-Kegel · **6** », KPI
    « 1 offene Positionen · **6 Teile bei dir** · 1 Baustellen »
  · carte MA de T4-MA-STORNO : **1** (calculé ; non capturé à l'écran)

**ACTION** — déploiement du correctif `n°295` (aucun geste métier joué).

**AFTER** — chunk `index-BOzQvyj0.js` (captures `n295-02`, `n295-03`) :
  · Lager : « 6 draußen · seit 20.08.2026 · 👤 noch bei **Alex Nguefack · 6** »,
    KPI « 1 Artikel draußen · 1 Baustellen · **6 Menge draußen** · 0 Überfällig »
  · ECHTZEIT-ÜBERSICHT : « **2** · Alex · T12-C · UNTERWEGS » + « **2** · Alex ·
    T12-B · UNTERWEGS » + « **4** · Alex · T12-C · ZUGEWIESEN » → 2 + 4 = 6 sur
    T12-C, T4-MA-STORNO n'y figure plus
  · carte MA d'Alex : « NOCH BEI MIR (1) · P-TEST40-Kegel · **6** · 🚧 T12-C ·
    🕒 seit 20.08.2026, 08:24 », KPI « **6 Teile bei dir** »
  · contact : « 💬 WhatsApp **Alex Nguefack** » → `wa.me/491635136353`, texte
    juste (surface du n°294, re-mesurée : voisin non regressé)

**EXPECTED_CHANGES** : le nom de T4-MA-STORNO quitte la ligne et l'aperçu ; la
part d'Alex passe de 5 à 6 ; les deux écrans citent le même nombre.
**UNEXPECTED_CHANGES** : aucun. Les totaux (6 dehors, 4 im Lager, 10 gesamt) et
l'horloge `seit` (08:24) sont inchangés.
**NON MESURÉ** : la carte MA de T4-MA-STORNO et le balayage console/réseau — le
serveur navigateur s'est figé juste après (drapeau `BROWSER-WEDGED`).

---

## RETEST `P2` l.149 — `P-RT149-20260820-001` · un second porteur, puis sa reprise au comptoir · 20.08.2026 15:35-15:44

Différentiel **A → B → A′**, `index-BOzQvyj0.js`, profil Geschäftsführung.
Objet : lever les quatre `STALE` du `n°295` (`n°264`, `n°265`, `n°290`, `n°293`)
par une VRAIE bascule, pas par une lecture statique.

**BEFORE (A)** — `P-TEST40-Kegel` (`M-DAFD86`, gesamt **10**)
  · article : **4 im Lager · 6 draußen**
  · `ECHTZEIT-ÜBERSICHT — MATERIAL` **(31)** ; T12-C = `2 Alex UNTERWEGS` +
    `4 Alex ZUGEWIESEN` = **6** ; plus `2 Alex T12-B UNTERWEGS` (Übergaben Depot
    `P-n290-20260820-001`, non confirmées) ; `4 Lager — Rückgabe ZURÜCK IM LAGER`
  · `RÜCKGABEN OFFEN (1)` = « 6 draußen · seit 20.08.2026 · noch bei
    **Alex Nguefack · 6** » — **un seul porteur nommé**
  · KPI : `1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 6 MENGE DRAUSSEN ·
    0 ÜBERFÄLLIG`
  · carte MA **T14-MA-B** : KPI `0 · 0 · 0 · 0`, `NOCH BEI MIR (0)`
    « ✓ Alles zurückgegeben », `MEIN VERLAUF (4)`, **pas de badge d'onglet**
  · cloche **T14-MA-B** : `ZU ERLEDIGEN` **9**, **aucun avis matériel**
  · carte MA **Alex Nguefack** : KPI `1 · 6 · 1 · 0`, « **6** · 🚧 T12-C ·
    🕒 seit 20.08.2026, **08:24** »
  · feuille de l'unité 3 : « 🚫 *Diese QR-Einheit ist bereits im Lager* »

**ACTION 1** — Ausgabe de l'**unité 3** (`M-DAFD86-003`) à **T14-MA-B** sur
**T12-C**, Übergabeart `direkt`, Zustand `einsatzbereit`, `MENGE` **1 readOnly**,
motif obligatoire du `n°291` rempli (il n'est pas l'eingeplanter de T12-C — le
formulaire a **refusé de se laisser booker** tant que le champ était vide :
bouton `disabled` mesuré), note `P-RT149-20260820-001 …`. **15:35**

**AFTER (B)**
  · article : **3 im Lager · 7 draußen** — gesamt **10** inchangé
  · `ECHTZEIT-ÜBERSICHT` **(32)** ; T12-C = `1 · **T14-MA-B** · ZUGEWIESEN` +
    `2 Alex UNTERWEGS` + `4 Alex ZUGEWIESEN` = **7 = MENGE DRAUSSEN**
  · `RÜCKGABEN OFFEN (1)` = « **7 draußen** · noch bei **T14-MA-B · 1** ·
    noch bei **Alex Nguefack · 6** » + « 📵 T14-MA-B — KEINE KONTAKTDATEN
    HINTERLEGT » (le contact par porteur du `n°294`, branche « sans contact »)
  · carte MA **T14-MA-B** : KPI `1 · 1 · 1 · 0`, `NOCH BEI MIR (1)` =
    « **1** · 🚧 T12-C · **🕒 seit 20.08.2026, 15:35** », `MEIN VERLAUF (5)`,
    badge d'onglet **`Material 1`**
  · cloche **T14-MA-B** : `ZU ERLEDIGEN` **10**, en tête « **Material
    übernommen** — *P-TEST40-Kegel · **1 Stück** · T12-C* »
  · carte MA **Alex** : KPI `1 · **6** · 1 · 0`, « **6** · 🕒 seit **08:24** »
  · feuille de l'unité 3 : « 🚫 *Diese QR-Einheit ist bereits ausgegeben* »

**ACTION 2** — **reprise AU COMPTOIR** : `↩ Zurücknehmen (zurück ins Lager)`
depuis la feuille du magasin, T12-C, `MENGE` **1**, `einsatzbereit`, note
`P-RT149-20260820-001 Rueckgabe am Tresen …`. **Bookée par la Geschäftsführung,
pas par T14-MA-B** — c'est exactement le cas du `n°295`. **15:39**

**AFTER (A′)** — **identique à A, valeur par valeur**
  · article : **4 im Lager · 6 draußen** · `ECHTZEIT` **(31)** · KPI
    `1 · 1 · 6 · 0` · `RÜCKGABEN OFFEN (1)` = « 6 draußen · noch bei
    **Alex Nguefack · 6** », **la ligne T14-MA-B a disparu**
  · carte MA **T14-MA-B** : KPI `0 · 0 · 0 · 0`, `NOCH BEI MIR (0)`
    « ✓ Alles zurückgegeben », badge d'onglet **effacé**
  · cloche **T14-MA-B** : `ZU ERLEDIGEN` **9** — l'avis « Material übernommen »
    **retiré par la sentinelle**

**EXPECTED_CHANGES** : un second porteur entre puis sort ; l'aperçu gagne puis
perd exactement UNE ligne ; la puce du magasin nomme deux hommes puis un ;
la cloche du nouveau porteur s'allume avec **sa** quantité puis s'éteint ;
son horloge `seit` naît à 15:35 ; le stock bascule 4/6 → 3/7 → 4/6.

**UNEXPECTED_CHANGES** : **aucun.** En particulier **Alex n'a rien perdu**
(6 avant, 6 pendant, 6 après, sur les DEUX écrans) et **son horloge est restée
08:24** alors que la position collective passait de 6 à 7 — l'horloge est bien
par porteur, pas par position.

**EFFET SECONDAIRE LÉGITIME, MESURÉ** : la reprise au comptoir a **notifié le
porteur** — `INFOS` « **Material-Rückgabe akzeptiert** — *die Rückgabe wurde
freigegeben und der Bestand aktualisiert (… P-RT149-20260820-001 …)* ».

**SANTÉ** : console `warning` **0 erreur / 0 avertissement** · **273 requêtes
`/rest/v1/`, toutes `[200]`**, aucune sans statut.

**DONNÉES LAISSÉES EN PRODUCTION** : les deux mouvements `P-RT149-20260820-001`
(Ausgabe + Rückgabe), **de somme nulle**. Rien n'est détruit, rien ne doit
l'être : le journal du matériel est un registre, pas un brouillon.

## 20.08 · RETEST `P3` l.132 — LA MÊME RECETTE, L'AUTRE BUILD · A → B → A′

Le tick du `n°286` avait joué ce différentiel sur `index-B2n9kXbV.js` et l'avait
laissé avec un écran menteur. Rejoué ici sur **`index-CC1A6IK4.js`**, cas
identique, pour que les deux diffs se lisent l'un contre l'autre.

```
A (sol)      carte  : 2 BAUSTELLEN · 0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 €
                      P-TEST17-STORNO : NOCH OHNE ERLÖS · ⬆ 88,00 € · VERLUST -88,00 €
             LN     : ZUGEORDNET (0) · OHNE RECHNUNG (5)
             fin    : state:finanzen.rechnungen = []
             Datenc.: Alle (6) — pas de categorie Rechnungen

ACTION       carte ▸ P-TEST17-STORNO ▸ porte « 2 · Manuell »
             Nr. = P-N286-D · Betrag = 250.49 · periode pre-remplie gardee
             bezahlt coche · speichern ✓
             (valeurs relues a input.value AVANT enregistrement)

B            carte  : 1 MIT ERLÖS · 1 NOCH OHNE ERLÖS · 250,49 € ERLÖS DER PERIODE
                      P-TEST17-STORNO : ⬇ 250,49 € · GEWINN 162,49 €
                      Do., 20.08. : 250,49 € | 88,00 € | – | – | 162,49 €
                      puce   : NR. P-N286-D · 250,49 € · BEZAHLT
                      Kasten : « NR. P-N286-D NICHT IM REGISTER »
             Postf. : OHNE LN: 1 · OHNE RE: 1
                      Do 20.08.26 : LN ✓ · RE ✓
                      🧾 P-N286-D · MANUELL ERFASST · 2026-08-20
                                  · 250,49 € · BEZAHLT · ma-4@example.invalid
                      KRAFTSTOFF & TANKBELEGE : 7,00 € (54 km · 4.3 L)
             LN     : ZUGEORDNET (1) — P-TEST17-STORNO · NR. P-N286-D
                                     · 250,49 € · manuell erfasst
                                     · nicht im Register · RE ✓
                      « 250 € » : 0 occurrence   ← LE FAIT DU TICK
                      « 250,49 » : 1 occurrence
             Datenc.: Alle (7) · 🧾 Rechnungen (1) · « Rechnung P-N286-D »

EXPECTED_CHANGES     l'erlos apparait sur les 3 surfaces, AU CENT sur les 3
UNEXPECTED_CHANGES   AUCUN

A' (retour)  geste 1 : × de la puce manuelle sur la carte
             carte  : 0 MIT ERLÖS · 2 NOCH OHNE · 0,00 € · VERLUST -88,00 €
                      fin.rechnungen = []
             LN     : NR. P-N286-D · nicht im Register · RE FEHLT
                      → AUCUN MONTANT : le LN lit, il ne memorise pas
             residu : Kasten porte encore « NR. P-N286-D NICHT IM REGISTER »

             geste 2 : ✕ aufheben au LN
             LN     : ZUGEORDNET (0) « Noch keine bestätigten Rechnungen »
                      OHNE RECHNUNG (4) → (5)
             carte  : Kasten input.value = ""  et  ""   (relus, pas au texte)
             Datenc.: Alle (7) → (6), categorie 🧾 Rechnungen disparue

PERSISTANCE  reseau : 530 requetes, 530 GET, AUCUN PATCH — trompeur.
             Tranche par RECHARGEMENT COMPLET de « / » :
             carte 0 MIT ERLÖS · 0,00 € · VERLUST -88,00 €
             Kasten vides a input.value · 0 occurrence de P-N286-D
             → le retrait EST au serveur, pas seulement a l'ecran.

SOL RENDU    identique a A sur les 4 surfaces. Zero objet P-* restant.
```

⚠ **LEÇON DE CE DIFF** : la persistance se prouve par **rechargement**. Le
journal réseau peut ne montrer aucune écriture alors que deux écritures ont eu
lieu — la lire comme « rien n'a été écrit » est un faux soulagement, et lire
l'écran vivant comme preuve de serveur est un faux verdict.

### n°297 — sortie de la Mitarbeiter-Ansicht, avant et après correctif (20.08)

**BEFORE** (`index-CC1A6IK4.js`, vue MA de `T4-MA-STORNO`, profil `chefin`)
écran = `T4-MA-STORNO` · `.mvs-grp` = absent · `josan_drole` = `chefin` ·
`sb-uvtruhrykxkvjutbzkup-auth-token` = présent, **1921 caractères** ·
sortie unique : `title="Abmelden"`, texte vide, SVG porte + flèche sortante.

**ACTION** un clic sur cette sortie, rien d'autre.

**AFTER** écran = `Zahlen-Cockpit` · `.mvs-grp` = présent · `josan_drole` =
`chefin` · jeton = présent, **1921 caractères** · `input[type=password]` = 0 ·
toasts = 0.

**EXPECTED_CHANGES** l'écran change (retour à la Disposition).
**UNEXPECTED_CHANGES** **aucun** — et c'est précisément le défaut : le mot
annonçait un changement de session qui n'a pas lieu.

---

**APRÈS CORRECTIF** (`index-CmRK5kEf.js`, même sujet, même geste)
sortie unique : `title="Zurück zur Disposition"`, SVG `M19 12H5M12 19l-7-7 7-7` ·
`button[title="Abmelden"]` dans cette vue = **0** (était 1) ·
après clic : `Zahlen-Cockpit`, jeton **1921**, `chefin` — **le diff d'état est
IDENTIQUE à celui d'avant**. L'acte n'a pas bougé d'un octet ; seul son nom
est devenu vrai. Contre-épreuve côté Dispo : `title="Abmelden"` toujours là,
pictogramme inchangé.

**Différentiel de langue A→B→C→A** (réglage du Master seul) : `de` → `fr`
« Retour à l'Exploitation » → `tr` « Sevkiyata dön » → `de` rendu.

## RETEST `P3` l.148 — semis `P-RETEST-l148-20260820-001` (20.08.2026, `index-CFQtxrWI.js`)

**BEFORE**
- `P-TEST40-Kegel` (`M-DAFD86`, bestand **10**) : `4 im Lager · 6 draußen`
- KPI `Material-QR ▸ 📊 Übersicht` : `1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 6 MENGE DRAUSSEN · **0 ÜBERFÄLLIG**`
- `RÜCKGABEN OFFEN (1)` : « 📦 P-TEST40-Kegel · 🚧 T12-C · 6 draußen · seit 20.08.2026 · 👤 noch bei Alex Nguefack · 6 »
- `🤖 VORSCHLÄGE DES RADARS (0)` — « Keine offenen Vorschläge — alles im grünen Bereich. »
- `Material ▸ Bestand & Radar` : `RÜCKGABE-RADAR (0)`
- `state:material` **v133**, `state:notifv2` **v889**

**ACTION**
1. Ausgabe `T6-BAU-AUSFALL` · **2** · `Alain Pierre Nguemnang` (motif d'écart exigé et fourni)
2. Ausgabe `T6-BAU-AUSFALL` · **1** · `Azem Alija` (idem)
3. lecture de la carte `rueckgabe_faellig`, du radar, des KPI
4. Rückgabe `T6-BAU-AUSFALL` · **3**, ouverte par `✓ Rückgabe-Prozess öffnen · 3` **de la carte elle-même**

**AFTER (au pic, avant nettoyage)**
- `1 im Lager · 9 draußen` — `10 = 1 + 9`
- KPI : `1 · **2** · **9** · **1 ÜBERFÄLLIG**`
- `RÜCKGABEN OFFEN (2)` : la ligne semée porte `⏰ ÜBERFÄLLIG`, « 3 draußen · seit 20.08.2026 · 👤 noch bei Azem Alija · 1 · 👤 noch bei Alain Pierre Nguemnang · 2 » + « 📵 AZEM ALIJA — KEINE KONTAKTDATEN HINTERLEGT »
- `🤖 VORSCHLÄGE DES RADARS (2)` : `rueckgabe_faellig` + `nachbestellen`
- `RÜCKGABE-RADAR (1)` : « P-TEST40-Kegel · 3 draußen (T6-BAU-AUSFALL · **seit 20.08.26**) »
- `NACHBESTELL-RADAR (1)` : « Verfügbar 1 < Mindest 3 — fehlen 2 Stück · 9 draußen »

**AFTER (après nettoyage) = BEFORE, à la pièce près**
`4 im Lager · 6 draußen` · KPI `1 · 1 · 6 · 0` · `RÜCKGABEN OFFEN (1)` (T12-C seule) · `VORSCHLÄGE (0)`

**EXPECTED_CHANGES** — `+3` dehors puis `−3` ; `BAUSTELLEN MIT MATERIAL` 1→2→1 ; `ÜBERFÄLLIG` 0→1→0 ; les deux radars allumés puis éteints ; `state:material` v133→**v137** (4 écritures), `state:notifv2` v889→**v900** (11).

**UNEXPECTED_CHANGES** — **AUCUN.**
- La position voisine `T12-C` est restée **mot pour mot** identique aux trois états, y compris pendant que le radar comptait `1 ÜBERFÄLLIG` : « 6 draußen · seit 20.08.2026 · 👤 noch bei Alex Nguefack · 6 ».
- `ARTIKEL DRAUSSEN` est resté **1** au pic (même article, deux chantiers) — le compteur ne s'est pas laissé tromper par la seconde position.
- **Aucune autre clé du KV n'a été écrite** que `state:material` et `state:notifv2` : le geste Material n'a pas débordé sur un autre Bereich (règle de collision).
- Verrou optimiste `version=eq.N` **chaîné sans trou** sur les 15 écritures — aucune écriture perdue.
- Console `error` **et** `warning` : **0 / 0**. `/rest/v1/` : **1 840 appels, 1840 × [200]**.

**INVARIANT** `MATERIAL` : `stock0 + entrées − sorties + retours = stock1` → `4 − 3 + 3 = 4` ✓, somme = **10** aux quatre états.
## `n°301` (RETEST `P2` l.156) — DIFF D'ÉTAT : **AUCUNE MUTATION**, ET LA PREUVE

**BEFORE** — `index-CFQtxrWI.js`. `Material-QR` : `P-TEST40-Kegel`, position `T12-C` ; `Datencenter` : `Alle (6)`, `📄 Leistungsnachweise (3)`, `⛽ Tankbelege (1)`, `📎 Kraftstoff-Anfragen (1)`, `● Nur unerledigte (5)`.
**ACTION** — ouverture/fermeture de modales, deux redimensionnements de fenêtre (`1440×900` → `1440×420` → `1440×900`, restauré), un déploiement CSS. **Aucun formulaire soumis, aucun `Speichern`.** L'édition en ligne ouverte par erreur dans `Fahrzeugliste` a été **abandonnée sans enregistrer** (navigation, pas de `Speichern`).
**AFTER** — `index-CCWaamHi.js`. Mêmes écrans, mêmes libellés, mêmes compteurs : `Datencenter` rend toujours `Alle (6)`, `Leistungsnachweise (3)`, `Tankbelege (1)`, `Kraftstoff-Anfragen (1)`, `● Nur unerledigte (5)` ; la modale ouverte y rend « **Tankbeleg 7,00 €** · ⛽ Tankbelege · 18.08.26 ».
**EXPECTED_CHANGES** — la **géométrie** des voiles `position:fixed` et l'ordre d'empilement vis-à-vis de l'en-tête. Rien d'autre.
**UNEXPECTED_CHANGES** — **aucun.** Réseau du tick : **996 appels `rest/v1|storage/v1|auth/v1`, 996 × `[200]`**, et **0 `POST` / `PATCH` / `PUT` / `DELETE`** (`local/n301-network.txt`). Console : **0 `error`, 0 `warning`**. Aucune clé KV n'a changé de version parce qu'aucune écriture n'a eu lieu.


## 20.08 · `n°302` — LE GESTE QUI DÉTRUISAIT, REJOUÉ SANS RIEN DÉTRUIRE

**BEFORE** (chunk **`index-DOh7t1Rx.js`**, vue empruntée `T4-MA-STORNO` sous `GESCHÄFTSFÜHRUNG`) : onglet **`Chat 15`**, cloche **`30`**, `select.ma-lang` = `tr`.
**ACTION** : onglet `Chat` → segment **`Disposition`** — *exactement* le geste qui, sur le chunk précédent, écrivait `rm:true` sur les 15 messages.
**AFTER** : segment `on`, **18 bulles rendues**, champ de saisie présent, **badge `Chat 15`**, cloche **`30`**.
**EXPECTED_CHANGES** : aucun. La vue empruntée doit tout MONTRER et ne rien SIGNER.
**UNEXPECTED_CHANGES** — **aucun.** `app_state` : **578 `GET`, 0 `POST`/`PATCH`/`PUT`/`DELETE`**. Réseau : **191 appels `rest/v1|storage/v1|auth/v1`, 191 × `200`**. Console : **0 `error`, 0 `warning`**. Aucune clé KV n'a changé de version — aucune écriture n'a eu lieu, ni pendant le recensement (six onglets, chunk `CCWaamHi`) ni pendant la re-mesure.

**CONTRE-ÉPREUVE, MÊME BUILD** : retour à la Disposition (`Zurück zur Disposition` — session intacte, jeton **1922** caractères), cloche du profil ouverte : « **Alle als gelesen markieren** » **présent**, comme avant le tick. Le voisin qui passait passe encore.


## 21.08 · TEST 60 ③ — SORTIE PUIS RETOUR D'UNE UNITÉ NUMÉROTÉE

**BEFORE** — `SH2 Scheibe · Einheit 1` : `37 im Lager`, `0 draußen`,
`Bestand gesamt: 37`, `↩ Zurücknehmen` `disabled`, garde « bereits im Lager ».
Témoins : `P-TEST40-Kegel` `4 im Lager · 6 draußen · gesamt 10` ;
`JOURNAL (83)` ; `state:material` version **139**.

**ACTION** — ① Ausgabe `P-TEST13-BAU` / `P-TEST13-ABR` / `direkt` /
`einsatzbereit`, Menge 1 *readOnly* ; ② re-scan du même QR (lecture seule) ;
③ Rückgabe, formulaire prérempli.

**AFTER** — `37 im Lager` de nouveau ; `JOURNAL (85)` avec `00:01 ➡ Ausgabe`
et `00:02 ↩ Rückgabe` ; `state:material` version **141**.

**EXPECTED_CHANGES** : stock 37→36→37 ; une pièce dehors puis rentrée ; deux
lignes de journal ; deux versions de `state:material` ; la garde d'unité qui
**bascule de sens** entre les deux états.

**UNEXPECTED_CHANGES** : **aucun**. Témoin `P-TEST40-Kegel` inchangé au chiffre
près ; aucun autre article touché ; console 0/0 ; **986 `rest/v1` toutes
`[200]`** ; **zéro `POST` / `PUT` / `DELETE`**.

## 21.08 · TEST 60 ⑤ — INTERRUPTEUR EINZEL-QR `ATWS`

**BEFORE** six interrupteurs `false`, groupé **(17)**, 0 chip, 0 garde.
**ACTION** `🚨 ATWS / Warnsysteme` allumé, puis éteint.
**AFTER (B)** 4 chips « 0 ETIKETTEN », 4 gardes « 🚫 KEIN BESTAND », groupé
**(13)**, portée `atws` → **(0) `disabled`**.
**AFTER (A′)** identique au BEFORE, **revérifié après rechargement complet**.
**UNEXPECTED_CHANGES** : aucun — aucun autre réglage, aucun stock touché.

## TEST 62 — REFUS D'UNE REMISE · 21.08.2026 · `P-K62-20260821-001`

**BEFORE** (Lager) `P-TEST40-Kegel` **4 im Lager · 6 draußen**, gesamt 10 ·
KPI MENGE DRAUSSEN **6** · Journal **(85)** · cloche **83**.
(Mitarbeiter) ÜBERGABE AM EINSATZORT BESTÄTIGEN **(2)** · NOCH BEI MIR **6** ·
T12-C · *seit 08:24* · MEIN VERLAUF **(24)**.
(Journal) l'Ausgabe du 12:44 porte `⇄ Transfer` **seul** et son bouton
`⚠ Nicht angekommen`. La jumelle du 12:26 (T12-B) est **identique**.

**ACTION** ① `✗ Ablehnen` **motif vide** (attendu : refusé sans écriture) ;
② même bouton, **motif renseigné**, puis `Ja, komplett ablehnen`.

**AFTER (A — motif vide)** `toast err` nommé · **`dialogs: []`** · section
toujours **(2)** · **1 197 `rest/v1`, TOUS `[GET]`**. **Rien n'a bougé.**

**AFTER (B — refus abouti)** (Lager) **6 im Lager · 4 draußen**, gesamt **10** ·
KPI **4** · Journal **(86)** · cloche **84**.
(Mitarbeiter) ÜBERGABE **(1)** · NOCH BEI MIR **4** · *seit 08:40* ·
MEIN VERLAUF **(25)**.
(Journal) l'Ausgabe du 12:44 porte **`⇄ Transfer` + `red :: Annahme
abgelehnt`** et **perd** `⚠ Nicht angekommen` ; ligne neuve
`↩ Rückgabe · 2 · T12-C · Lager · « Annahme abgelehnt — P-K62-20260821-001 … »`.

**EXPECTED_CHANGES** stock +2 au Lager / −2 dehors · une écriture `rueckgabe`
de 2 · l'Ausgabe marquée `abgelehnt` · une notification `wichtig` · une
entrée de Protokoll · le compte du salarié allégé de 2. **Toutes constatées.**

**UNEXPECTED_CHANGES — UN, NOMMÉ, NON DÉGUISÉ.** La ligne « Plan (Mosaik) »
`P-TEST40-Kegel · T12-C · 17.02.2027` est passée de
`AUSGABE IN PRÜFUNG / STANDORT = Alex Nguefack` à
**`BEI MITARBEITER / STANDORT = T14-MA-B`** — un homme qui a **tout rendu**
le 20.08 à 15:39. Cause lue au code : `materialPlanStatus` l. 1049-1051 prend
la dernière `ausgabe` de la Baustelle **sans vérifier qu'elle n'a pas été
défaite ni que son porteur détient encore quelque chose** ; la branche voisine
l. 1038-1044, elle, le vérifie depuis le `n°258`. Famille **(ii)**. Enfilé
`P2` (`RETEST-QUEUE` l.160), **non nommé `n<NNN>`** tant qu'il n'est pas
joué comme unité.

**Le témoin est la moitié de la preuve** : la remise jumelle T12-B, non
refusée, est **inchangée sur toutes les surfaces** — même stock, même chip,
même bouton, même statut `UNTERWEGS`.


## `n°303` — LA VISITE QUI NE CHANGE RIEN (21.08 · Wortlaut 162)

Ce diff est particulier : **l'ACTION est une VISITE ENTIÈRE**, et le SOLL est
qu'il ne se passe rien. C'est le seul cas de la campagne où `AFTER === BEFORE`
est le verdict attendu, et non un signe de test raté — d'où la mesure du
RÉSEAU en plus des écrans, sans quoi « rien n'a bougé » ne se distinguerait pas
de « je n'ai rien fait ».

**BEFORE** (chunk `index-DIK-kUDf.js`, GESCHÄFTSFÜHRUNG → Mitarbeiter-Ansicht)
 · `T4-MA-STORNO` : cloche **30**, onglet `Chat 15`, **18 bulles** avec la
   Disposition, PLAN « ✓ Plan bestätigt · danke » + « 🚫 Nicht bestätigbar:
   Mittwoch », STUNDEN `August 2026 · 7:30 h · 1 Einsätze · Gesamt 30:00 h`,
   ANTRÄGE « 🏖 Urlaub … erfasst von Administrator · ABGELEHNT », Kraftstoff
   `Verlauf ansehen (2)`, Check-in `🟢 Vor Ort gemeldet · 18.08.26` ;
 · `Alex Nguefack` : `1 offene Positionen · 4 Teile bei dir · 1 Baustellen ·
   0 in Prüfung`, `📦 P-TEST40-Kegel · 4 · T12-C · seit 20.08.2026, 08:40`,
   remise témoin `T12-B` encore ouverte (carte ÜBERGABE présente).

**ACTION** — la visite complète : deux sujets, six onglets chacun, plus les
sous-écrans Kraftstoff (+ chat Tankbeleg déplié), Vorschuss, Check-in, un fil
de chat de Schicht ouvert, le segment Disposition ouvert, deux accordéons PSA
dépliés. Aucun clic sur un contrôle d'écriture (ils étaient tous inertes).

**AFTER** — **identique, terme pour terme** : cloche **30**, `Chat 15`,
**18 bulles**, `4 Teile bei dir`, mêmes textes, mêmes chiffres.

**EXPECTED_CHANGES** : **AUCUN.** C'est la règle même (Wortlaut 162).

**UNEXPECTED_CHANGES** : **AUCUN sur un salarié.** Le réseau le prouve et
c'est là qu'il faut le lire, pas sur l'écran :
 · **1 521 appels `/rest/v1/`**, **ZÉRO 4xx/5xx** ;
 · **7 écritures en tout** — **1 `POST auth/v1/token`** (refresh du jeton) et
   **6 `PATCH` sur `state:dispoprofiles`** (versions 3340→3350) ;
 · corps du dernier `PATCH` **lu et cité** : sept e-mails de profils **Dispo**
   (`ma-4@example.invalid` `chefin`, `ma-23@example.invalid` `verwaltung`,
   `ma-10@example.invalid` `lnb`, `ma-27@example.invalid` `teamleiter`,
   `ma-11@example.invalid` `lohn`, `ma-6@example.invalid` `lnb`,
   `ma-29@example.invalid` `material`) — **pas une ligne sur un salarié** ;
 · horodatage `2026-08-20T23:08:34.535Z` : ces écritures ont lieu au MONTAGE de
   la Disposition, **avant** l'entrée dans la vue (23:08:36) et à la sortie ;
 · **ZÉRO `POST`/`PUT`/`DELETE` sur `/rest/v1/`** ;
 · console **0 erreur / 0 avertissement**.

**CE QUE LE DIFF A QUAND MÊME ATTRAPÉ** : la répétition de ces 6 `PATCH`
d'annuaire, identiques, là où le code promet « N'écrit que si absent / rôle
changé ». Ce n'est pas un fait sur un salarié — c'est le visiteur sous son nom
— donc pas une clause de cette unité : enfilé `P3` à la `RETEST-QUEUE`, sans
être déguisé en rien.

**SOL** : aucun à rendre. Aucun objet `P-*` créé, aucune donnée modifiée, aucun
semis posé. Journal réseau : `docs/AUTOPILOT/local/n303-reseau-visite.txt`.


### `n°304` — trois mutations, un sol rendu au chiffre près (21.08, `index-BMvYRbO1.js`)

**BEFORE** (profil GESCHÄFTSFÜHRUNG, Material-QR) :
`P-TEST40-Kegel` = **6 im Lager · 4 draußen** · `JOURNAL — MATERIALBEWEGUNGEN (86)`
· `Audit der administrativen Aktionen (98)` · `🖨 Etiketten drucken (17)` ·
6 interrupteurs Einzel-QR **tous OFF**.

**ACTION 1** — interrupteur `🚩 Signalmittel` OFF→ON.
**AFTER 1** : étiquettes **17 → 47**, Audit **(98) → (99)**, stock **inchangé**.
**ACTION 1′** — retour ON→OFF. **AFTER 1′** : étiquettes **47 → 17**.

**ACTION 2** — Ausgabe P-* (`P-TEST40-Kegel · 1 · P-TEST17-STORNO · T4-MA-STORNO`,
notiz `P-N304-20260821-001`). **AFTER 2** : stock **6·4 → 5·5**, Journal **86 → 87**.

**ACTION 3** — `↩ Storno` avec motif. **AFTER 3** : Journal **87 → 88** (origine
`STORNIERT` + `STORNO-RÜCKBUCHUNG`), stock **5·5 → 6·4**, Audit **(99) → (102)**.

**ACTION 4** — `🗑` ×2 sur les deux lignes `P-N304`. **AFTER 4** : Journal
**88 → 87 → 86**, `P-N304` **0 ligne**, stock **6·4**, Audit **(102) → (104)**.

**EXPECTED_CHANGES** : `state:material` six fois (les six actes), les compteurs
d'écran ci-dessus, l'Audit qui grossit et n'oublie rien.
**UNEXPECTED_CHANGES** : **aucun sur le matériel**. Le réseau montre en revanche
**26 `PATCH state:dispoprofiles`** (v.3372→3422) qu'aucun geste n'a demandés —
c'est le défaut déjà enfilé `P3` l.10, ici **confirmé et aggravé** (6 le 20.08).
Il ne touche aucun fait de salarié : c'est le visiteur sous son propre nom.

**SOL** : rendu à l'identique — stock, Journal et étiquettes retrouvent leurs
nombres d'avant ; **aucun objet `P-*` laissé en production**. L'Audit garde les
six traces, et c'est correct : la boîte le promet en toutes lettres.
Journal réseau : `docs/AUTOPILOT/local/n304-reseau.txt`.

## `n°305` — RÜCKGABE-RADAR : L'UNION (Wortlaut 160), 21.08.2026

**BEFORE** (chunk `index-BMvYRbO1.js`) — `ARTIKEL IM LAGER 25` · `AKTUELL DRAUSSEN 4` · `UNTER MINDEST 0` ·
`LAGERWERT 600,00 €` · `P-TEST40-Kegel 10 Stück · 4 draußen · 6 verfügbar · Mindest 3` ·
`RÜCKGABE-RADAR (0)` · Material-QR KPI `1 · 1 · 4 · 0` · `RÜCKGABEN OFFEN (1)` · Journal **86** · Audit **(104)**.

**ACTION 1 — semis** `P-N305-20260821-001` : transfert de **1** pièce `T12-C → T6-BAU-AUSFALL`
(Empfänger `Alex Nguefack`, motif obligatoire + justification « non planifié »).
**AFTER 1** (toujours l'ancien chunk) : `RÜCKGABE-RADAR (1)` — ligne « … `T6-BAU-AUSFALL · seit 21.08.26` », **sans
motif**, sous un texte qui exige 7 jours · KPI `1 · 2 · 4 · **1**` · `RÜCKGABEN OFFEN (2)` · Journal **88**.
**EXPECTED_CHANGES** : +1 position dehors sur une Baustelle finie, +1 überfällig, +2 mouvements. **Tous observés.**
**UNEXPECTED_CHANGES** : aucun — `MENGE DRAUSSEN` reste **4** (conservation), `AKTUELL DRAUSSEN` reste **4**.

**ACTION 2 — déploiement** `index-BysazaKA.js` (Version `db20fa03-6c21-4a67-aa91-050a20045154`).
**AFTER 2** : `RÜCKGABE-RADAR (1)` — **la même ligne**, désormais suivie de « **— Einsatz laut Plan vorbei** », sous
le sub qui nomme les DEUX conditions · KPI `ÜBERFÄLLIG` **1** · puce `⏰` avec `title="Einsatz laut Plan vorbei"` ·
Postfach : « `⏰ P-TEST40-Kegel · M-DAFD86 · 1 · 21.08.26` » · **`T12-C` toujours sans puce**.
**EXPECTED_CHANGES** : les textes, le motif, rien d'autre. **UNEXPECTED_CHANGES** : aucun — **aucune ligne neuve
n'est apparue**, ce qui était le risque du changement (l'union aurait pu réveiller des positions anciennes ; il n'y
en a pas en production, et le tick le dit au lieu de le taire).

**ACTION 3 — sol rendu** : suppression des **2** mouvements du semis au `🕓 Journal`, motif obligatoire à chaque fois.
**AFTER 3** : Journal **88 → 87 → 86**, **0** ligne `P-N305` ; `ARTIKEL IM LAGER 25 · AKTUELL DRAUSSEN 4 · UNTER
MINDEST 0 · LAGERWERT 600,00 €` ; `P-TEST40-Kegel 10 Stück · 4 draußen · 6 verfügbar` ; `RÜCKGABE-RADAR (0)` sous
le texte vide NEUF. **Sol identique au BEFORE**, au chiffre près. Audit **(104) → (107)**, trois actes signés
`ma-4@example.invalid`.

**SANTÉ** : console **0 erreur / 0 avertissement** ; **312** `/rest/v1/` à la vérification finale, **tous `[200]`,
tous `GET`, zéro écriture**.

---

## `n°306` — LE `STANDORT` D'UNE LIGNE DE PLAN (21.08.2026)

⚠ **CE DIFF N'A PAS D'`ACTION` MÉTIER, ET C'EST LE POINT.** Le défaut était un **mensonge
d'affichage** sur des données déjà en place : rien n'a été créé, rien n'a été bougé, aucune écriture
n'est partie en production (**779** appels réseau, **tous `GET`**). Le seul changement d'état est
**le déploiement du correctif**. Le sol n'a donc rien à rendre.

### BEFORE — chunk `index-BysazaKA.js`, profil ADMINISTRATOR, 21.08 ~02:41

    Material-QR ▸ Übersicht (Echtzeit, 30 lignes) :
      P-TEST40-Kegel | 3 | T14-MA-B      | T12-C | —             | Plan (Mosaik)   | 17.02.2027 | BEI MITARBEITER
      P-TEST40-Kegel | 0 | Lager         | T12-A | —             | Plan (Mosaik)   | 15.02.2027 | IM LAGER
      P-TEST40-Kegel | 6 | Lager         | —     | —             | Rückgabe        | 21.08.2026 | ZURÜCK IM LAGER
      P-TEST40-Kegel | 4 | Alex Nguefack | T12-C | Alex Nguefack | Ausgabe (Depot) | 20.08.2026 | ZUGEWIESEN
      P-TEST40-Kegel | 2 | Alex Nguefack | T12-B | Alex Nguefack | Ausgabe (Depot) | 20.08.2026 | UNTERWEGS
      KPI : 1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 4 MENGE DRAUSSEN · 0 ÜBERFÄLLIG

    Material ▸ Woche (bearbeiten), KW 07 · 15.02-21.02.27 (lu à input.placeholder / select) :
      bloc 01 T12-A : P-TEST40-Kegel | menge ""  | Automatisch: im Lager          | ph "Lager"
      bloc 01 T12-A : (ligne vide)   | menge ""  | Automatisch: nicht im Bestand  | ph "—"
      bloc 03 T12-C : P-TEST40-Kegel | menge "3" | Automatisch: bei Mitarbeiter   | ph "T14-MA-B"
      surcharge manuelle : select.value = "" et input.value = "" sur les trois

### ACTION

Aucune action métier. **Déploiement** du correctif `n°306` (`material/logic.js`, un seul fichier) :
chunk `index-BnxFKHir.js`, Version Cloudflare `5095cdca-c5e7-4c80-b8ff-246db0287f81`, `build EXIT=0`,
`deploy EXIT=0`, chunk relu au `script[src]` **et** à `/index.html` en `no-store` (`egaux: true`).

### AFTER — chunk `index-BnxFKHir.js`, même profil, 21.08 ~02:55

    Material-QR ▸ Übersicht :
      P-TEST40-Kegel | 3 | Alex Nguefack | T12-C | —             | Plan (Mosaik)   | 17.02.2027 | BEI MITARBEITER
      P-TEST40-Kegel | 0 | Lager         | T12-A | —             | Plan (Mosaik)   | 15.02.2027 | IM LAGER
      P-TEST40-Kegel | 6 | Lager         | —     | —             | Rückgabe        | 21.08.2026 | ZURÜCK IM LAGER
      P-TEST40-Kegel | 4 | Alex Nguefack | T12-C | Alex Nguefack | Ausgabe (Depot) | 20.08.2026 | ZUGEWIESEN
      P-TEST40-Kegel | 2 | Alex Nguefack | T12-B | Alex Nguefack | Ausgabe (Depot) | 20.08.2026 | UNTERWEGS
      KPI : 1 · 1 · 4 · 0
      RÜCKGABEN OFFEN (1) : P-TEST40-Kegel · T12-C · 4 draußen · seit 20.08.2026
                            👤 noch bei Alex Nguefack · 4   (lien 💬 → wa.me/491635136353)

    Material ▸ Woche (bearbeiten), KW 07 :
      bloc 01 T12-A : Automatisch: im Lager          | ph "Lager"          (INCHANGÉ)
      bloc 01 T12-A : Automatisch: nicht im Bestand  | ph "—"              (INCHANGÉ)
      bloc 03 T12-C : Automatisch: bei Mitarbeiter   | ph "Alex Nguefack"  (CHANGÉ)

    Wochenplan, KW 07, Kasten T12-C déplié (mosaïque k2-mat) :
      P-TEST40-Kegel | 3 | Automatisch: bei Mitarbeiter | QR · bei Mitarbeiter | ph "Alex Nguefack"

### EXPECTED_CHANGES

1. `STANDORT` de la ligne « Plan (Mosaik) » `T12-C` : `T14-MA-B` → **`Alex Nguefack`** ✔
2. placeholder `STANDORT` de l'Einsatztabelle, bloc `T12-C` : idem ✔
3. placeholder `STANDORT` de la mosaïque du Wochenplan, Kasten `T12-C` : idem ✔

### UNEXPECTED_CHANGES

**AUCUN.** Vérifiés un par un et cités : les quatre KPI, les lignes `IM LAGER` / `ZURÜCK IM LAGER` /
`ZUGEWIESEN` / `UNTERWEGS`, le bloc témoin `T12-A` (deux lignes), la quantité `3` de la position, le
statut `BEI MITARBEITER`, la ligne `RÜCKGABEN OFFEN` et son contact. Console **0 erreur /
0 avertissement**. Réseau : **779** appels `/rest/v1/` + `/auth/v1/`, **tous `[200]`, tous `GET`**,
**zéro écriture**, zéro 4xx/5xx.

---

## STATE-DIFF — 21.08.2026 · RETEST `P2` l.165 · semis `P-N307-PLANRADAR` (mesure de divergence)

Chunk **`index-BnxFKHir.js`** · profil **ADMINISTRATOR** · **aucune ligne de code touchée.**

### BEFORE (état A, avant tout geste)

| clé mesurée | valeur |
|---|---|
| `Zahlen-Cockpit ▸ 📦 Materialwirtschaft` | `4 Positionen` · `• Rückgabe-Radar: 0` · `• Nachbestellen: 0` (pas de `⚠`) |
| digest Leitung « Material überfällig » | **absent** (le digest ne rend que `n > 0`) |
| `Material ▸ Bestand & Radar` | `RÜCKGABE-RADAR (0)` · `NACHBESTELL-RADAR (0)` · `INVENTAR — LAGERBESTAND (25)` |
| KPI Lager | `ARTIKEL IM LAGER 25` · `AKTUELL DRAUSSEN 4` · `UNTER MINDEST 0` · `LAGERWERT 600,00 €` |
| `P-TEST40-Kegel` | `10 Stück · 4 draußen · – defekt · 6 verfügbar · MINDEST 3` |
| `Material ▸ Woche` KW 34 | `📦 1 Positionen` · `MATERIAL-AUSGANG ANNULLIERT (3)` · `P-TEST17-STORNO` : `Baustellen-Tage: Mo 17.08.26 · Mi 19.08.26 · Do 20.08.26`, ligne datée `19.08.26` (`select.value = "2"`) |
| `Material ▸ Woche` KW 33 | `📦 0 Positionen` · `T8-BAU-KASKADE` : « Kein Material erfasst. » |
| `plan:week:17.08-23.08.26` | version **190** |
| `plan:week:10.08-16.08.26` | version **241** |

### ACTION

1. `KW 33 · 10.08-16.08.26` → `T8-BAU-KASKADE` → `+ Material` ; ligne renseignée
   `TAG = Mo (10.08.26)` · `MATERIAL = P-N307-PLANRADAR` · `MENGE = 2` · `STATUS = auf Baustelle`
   (relu à `input.value` / `select.value`).
2. Lecture des deux surfaces.
3. Suppression de la ligne par son `×` (`button.edp-del`), puis relecture des deux surfaces.

### AFTER (état B, semis en place)

| clé mesurée | valeur | écart |
|---|---|---|
| tuile GF | **`5 Positionen` · `⚠ Rückgabe-Radar: 1`** | **`0 → 1`**, et le `⚠` s'allume |
| `Material ▸ Bestand & Radar` | `RÜCKGABE-RADAR (0)`, `P-N307-PLANRADAR` **absent de la page** | **inchangé** |
| digest Leitung | **absent** | **inchangé** |
| KPI Lager | `25 · 4 · 0 · 600,00 €` | **inchangé** |

### EXPECTED_CHANGES

- tuile GF `Rückgabe-Radar` **0 → 1** (`v.monday = 10.08 < 14.08`, `status ∈ DRAUSSEN_STATUS`) ✔
- tuile GF `Positionen` **4 → 5** (une ligne de plan de plus) ✔
- `Material ▸ Bestand & Radar` **inchangé** (`P-N307-PLANRADAR` hors inventaire → `offeneRueckgaben`
  ne peut pas le voir) ✔
- digest Leitung **inchangé** (même autorité que le radar QR) ✔
- KPI Lager **inchangés** (aucun mouvement QR) ✔

### UNEXPECTED_CHANGES

**AUCUN sur les surfaces mesurées.** Mais **UNE ÉCRITURE HORS SUJET, PROVOQUÉE PAR MOI, EST AVOUÉE
ICI** : en cherchant le sélecteur de semaine, `.content select` **premier** a été pris pour lui —
c'était le sélecteur de **jour** de la ligne `P-TEST17-MATERIAL` (Kasten `P-TEST17-STORNO`, KW 34),
passé de `Mi` (`2`) à `Di` (`1`).

Effets observés avant réparation : `Baustellen-Tage` gagnait `Di 18.08.26`, la ligne datait
`18.08.26`, `MATERIAL-AUSGANG ANNULLIERT` tombait de **(3)** à **(2)**.

Réparé immédiatement (`select.value` remis à `"2"`), puis **re-vérifié à la clôture** :
`Baustellen-Tage: Mo 17.08.26 · Mi 19.08.26 · Do 20.08.26`, ligne `19.08.26`, `ANNULLIERT (3)` —
identique au boot, caractère pour caractère.

Le vrai sélecteur de semaine est **hors `.content`** : `header.mainbar div.wp select`.

### RESTAURATION (état A′, vérifié valeur par valeur)

| clé | boot | clôture |
|---|---|---|
| tuile GF | `4 Positionen · Rückgabe-Radar: 0 · Nachbestellen: 0` | **identique**, `⚠` éteint |
| `Bestand & Radar` | `RÜCKGABE-RADAR (0)` · `NACHBESTELL-RADAR (0)` · `INVENTAR (25)` | **identique** |
| KPI Lager | `25 · 4 · 0 · 600,00 €` | **identique** |
| `P-TEST40-Kegel` | `10 · 4 · 6 · MINDEST 3` | **identique** |
| KW 33 | `📦 0 Positionen`, `T8-BAU-KASKADE` « Kein Material erfasst. » | **identique** |
| KW 34 | `📦 1 Positionen` · `ANNULLIERT (3)` · ligne `19.08.26` | **identique** |

### COMPTE DES ÉCRITURES (journal réseau du navigateur, filtre `rest/v1/app_state`)

**7 `PATCH`, toutes `[200]`, aucune ailleurs, ZÉRO 4xx/5xx :**

- `plan:week:17.08-23.08.26` **v.190 → 191 → 192** — **2** : l'erreur de jour **et** sa réparation ;
- `plan:week:10.08-16.08.26` **v.241 → 242 → 243 → 244 → 245 → 246** — **5** : le semis (ligne, nom,
  menge, statut) puis sa suppression.

**Aucune écriture sur `state:material`.** Console (`all`, niveau `warning`) : **0 / 0**. Tampon
`performance` : **188** requêtes `/rest/v1/`, **toutes `[200]`**, aucune sans code.

---

## `n°307` — 21.08.2026 · L'ANNUAIRE DISPO ÉCRIVAIT EN BOUCLE ENTRE DEUX SESSIONS

**BEFORE** (production, chunk `index-BnxFKHir.js`, `GET state:dispoprofiles` **version 3472**) :
7 fiches — `ma-4@example.invalid {drole:"master", name:""}`, `ma-23@example.invalid {verwaltung}`,
`ma-10@example.invalid {lnb}`, `ma-27@example.invalid {teamleiter}`, `ma-11@example.invalid {lohn}`,
`ma-6@example.invalid {lnb, name:"Asaph Nana"}`, `ma-29@example.invalid {material}`.

**ACTION 1** (un seul onglet) — `Profil wechseln` → Geschäftsführung, puis **le même profil une
seconde fois**, puis retour Administrator, puis entrée/sortie de la `Mitarbeiter-Ansicht`
d'`Alex Nguefack`, puis 28 s d'immobilité.

**AFTER 1** — **2 `PATCH`**, et deux seulement : `3472→3473` (drole `master`→`chefin`),
`3473→3474` (`chefin`→`master`). Les remontages à rôle inchangé n'écrivent **rien**.
**ATTENDU** : conforme à la promesse du code. **INATTENDU** : aucun.

**ACTION 2** (différentiel) — **un deuxième onglet**, même accès, profil **Geschäftsführung**, le
premier restant **Administrator**. **Aucun geste ensuite.**

**AFTER 2** — onglet 2 : `3474 · 3476 · 3478`. Onglet 1 : `3475 · 3477 · 3479 · 3481`.
**ATTENDU** : 1 écriture (l'établissement du 2ᵉ profil), puis silence.
**INATTENDU, ET C'EST LE DÉFAUT** : écriture sans fin, une par session et par cycle de balayage.

**ACTION 3** — fermeture de l'onglet 2.
**AFTER 3** — **plus aucune écriture** dans les 20 s qui suivent. `GET` **version 3482** :
**contenu identique octet pour octet au BEFORE** (7 fiches, `drole master`, `Asaph Nana` intact).
**Dix versions consommées, zéro changement métier.**

**AFTER CORRECTIF** (chunk `index-BWey5M1p.js`, Version `db0fc133-49cf-481a-bf52-f71a5640b3a1`) —
rechargement, profil restauré, **0 `PATCH` au montage**. ⚠ **Le différentiel à deux onglets n'a PAS
été rejoué** : le serveur navigateur a cessé de répondre (drapeau `BROWSER-WEDGED`). C'est ce qui
maintient la ligne `RETEST-QUEUE` l.10 `OPEN`.

---

## `state:dispoprofiles` — **LE MÊME DIFFÉRENTIEL, REJOUÉ APRÈS LE CORRECTIF** (21.08.2026, `n°307`)

Chunk **`index-BWey5M1p.js`**, relu au `script[src]` sur les DEUX onglets. Même dispositif, mêmes
gestes, même horloge — seul le code a changé. Aucune instrumentation : journal réseau + DOM rendu.

**BEFORE** — `GET state:dispoprofiles` → **version `3482`**, 7 fiches, `ma-4@example.invalid` `master`,
`ma-6@example.invalid` `lnb` `name:"Asaph Nana"`.

**ACTION 1** — `Profil wechseln` vers **le même profil** (`Administrator`), puis entrée/sortie de la
`Mitarbeiter-Ansicht` d'`Alex Nguefack`, puis **45 s d'immobilité**.
**AFTER 1** — **10 `GET`, ZÉRO `PATCH`**, version toujours **`3482`**.
**ATTENDU** : 0. **INATTENDU** : aucun. *(Avant le correctif ce cas passait déjà — il fallait
prouver que le `dpEintragRef` remonté dans `App` ne l'avait pas cassé.)*

**ACTION 2** — `Profil wechseln` vers **`Geschäftsführung`** (vrai changement), puis 40 s d'immobilité.
**AFTER 2** — **EXACTEMENT 1 `PATCH`** `version=eq.3482` → **`3483`** ; corps : `master` → `chefin`,
`name`/`tel`/`geburtstag` **préservés**, `Asaph Nana` intact ; `updated_at 2026-08-21T02:12:51.689Z`.
Puis **2 balayages, 0 écriture**.
**ATTENDU** : 1 puis silence. **INATTENDU** : aucun.

**ACTION 3** (le différentiel qui manquait) — **deuxième onglet**, même accès, profil
**`Administrator`**, le premier restant **`Geschäftsführung`**. **Aucun geste ensuite, ~110 s.**
**AFTER 3** — onglet 2 : **`3483→3484`, UNE écriture**, puis **6 `GET`, 0 `PATCH`**.
Onglet 1 : **11 `GET`, ZÉRO `PATCH`** (`grund:"fremde_sitzung"`).
**ATTENDU** : 1 écriture (l'établissement du 2ᵉ profil) puis silence des deux côtés.
**MESURÉ** : exactement cela. **INATTENDU** : aucun.
*(Même dispositif avant le correctif : `3474·3476·3478` / `3475·3477·3479·3481`, sans fin.)*

**ACTION 4** — fermeture de l'onglet 2, puis `Profil wechseln` → **`Administrator`** alors que
l'annuaire porte déjà `master`, puis 35 s.
**AFTER 4** — **0 écriture** (`cur.drole===drole`).

**BILAN DU TICK** — onglet 1 : **39 `GET`, UN SEUL `PATCH`**. **`3482 → 3484` = deux versions pour
deux gestes réels** (26 versions pour une seule session au tick `n°304`). Contenu final **identique
octet pour octet** au BEFORE : 7 fiches, `ma-4@example.invalid` `master` — *le dernier profil ÉTABLI* —,
`Asaph Nana` intact. **Aucun changement métier, et cette fois aucune version brûlée pour rien.**

## `n°308` — 21.08.2026 · aucun changement d'état, et c'est la mesure

**BEFORE** (`index-BWey5M1p.js`, 04:48) : `ARTIKEL DRAUSSEN 1 · BAUSTELLEN MIT MATERIAL 1 · MENGE DRAUSSEN 4 · ÜBERFÄLLIG 0` ; `RÜCKGABEN OFFEN (1)` = `P-TEST40-Kegel · T12-C · 4 · seit 20.08.2026 · bei Alex Nguefack · 4` ; `VORSCHLÄGE DES RADARS (0)` ; `JOURNAL — MATERIALBEWEGUNGEN (86)`.
**ACTION** : déploiement du `n°308` (`5f6aff45`) puis rechargement ; ensuite UNE tentative de semis (`⇄ Transferieren`, 1 Kegel `T12-C` → `T6-BAU-AUSFALL`) **qui n'a rien écrit**.
**AFTER** (`index-KQZOijNm.js`, 04:57) : `MENGE DRAUSSEN 4 · ÜBERFÄLLIG 0` ; `RÜCKGABEN OFFEN (1)` identique ; `VORSCHLÄGE DES RADARS (0)` ; aucune occurrence de `T6-BAU-AUSFALL` dans la page.
**EXPECTED_CHANGES** : aucun — la donnée native ne remplit ni ① ni ②, donc l'union ne doit RIEN ajouter. ✔
**UNEXPECTED_CHANGES** : aucun. `browser_console_messages` niveau `error` : **0**.
**RÉSEAU** : `browser_network_requests` — **3 828 appels `/rest/v1/`, TOUS `[200]`**, **zéro** 4xx/5xx sur l'ensemble du relevé. Et **zéro `PATCH`, zéro `POST`, zéro `DELETE`** sur `/rest/v1/` : la preuve indépendante que le semis raté n'a **rien** écrit en base et que le sol est réellement rendu.

## RETEST `P2` l.7 — branche `einsatz` (21.08.2026, `n°308`, build `index-KQZOijNm.js`)

`BEFORE` — `ARTIKEL DRAUSSEN 1` · `BAUSTELLEN MIT MATERIAL 1` · `MENGE
DRAUSSEN 4` · `ÜBERFÄLLIG 0` · `VORSCHLÄGE DES RADARS (0)` · `RÜCKGABEN
OFFEN (1)` = `P-TEST40-Kegel · T12-C · 4 draußen · seit 20.08.2026 · noch
bei Alex Nguefack · 4` · cloche `Administrator` **84** · `P-TEST40-Kegel`
**6 im Lager · 4 draußen** (total 10).

`ACTION` — ① transfert `T12-C → T6-BAU-AUSFALL`, 1, `T4-MA-STORNO`
(`P-RETEST-L7 Nachweis Vorschlag-Motiv`) ; ② transfert
`T6-BAU-AUSFALL → T8-BAU-KASKADE`, 1, `T4-MA-STORNO` ; ③ Rückgabe
`T8-BAU-KASKADE → Lager`, 1, `einsatzbereit`
(`P-RETEST-L7-20260821-001 Saat zurueckgenommen (Aufraeumen)`) ; ④ Ausgabe
`Lager → T12-A`, 1, `T4-MA-STORNO`
(`P-RETEST-L7-20260821-002 Saat fuer Zweig alter - NICHT zurueckgeben vor
28.08.2026`).

`AFTER` — `ARTIKEL DRAUSSEN 1` · `BAUSTELLEN MIT MATERIAL 2` · `MENGE
DRAUSSEN 4` · `ÜBERFÄLLIG 0` · `VORSCHLÄGE DES RADARS (0)` · `RÜCKGABEN
OFFEN (2)` = `T12-C · 3 · seit 20.08` **+** `T12-A · 1 · seit 21.08 · noch
bei T4-MA-STORNO` · cloche **84** · `P-TEST40-Kegel` **6 im Lager · 4
draußen** (total 10).

`EXPECTED_CHANGES` — la position `T12-A` neuve (semis armé), `T12-C` de 4 à
3, `BAUSTELLEN MIT MATERIAL` de 1 à 2. Agrégats Lager/dehors et cloche
**revenus à l'identique**.

`UNEXPECTED_CHANGES` — **aucun**. Aucun autre Bereich écrit (16 `PATCH`,
uniquement `state:material`, `state:eventlog`, `state:eventlog_archiv`,
`state:notifv2`).

`PICS INTERMÉDIAIRES, CITÉS PARCE QU'ILS SONT LA PREUVE` — au semis `T6` :
`ÜBERFÄLLIG 1`, `VORSCHLÄGE (0)` (**clé consommée le 20.08**, pas un
défaut) ; au transfert `T8` : `ÜBERFÄLLIG 1`, **`VORSCHLÄGE (1)`**, cloche
**85** ; après nettoyage : `ÜBERFÄLLIG 0`, `VORSCHLÄGE (0)`, cloche **84**,
`MENGE DRAUSSEN 3`.

`MATERIAL` (invariant) — total **10** à chacune des cinq mesures :
`6+4 → 6+4 → 6+4 → 7+3 → 6+4`. `stock0 + entrées − sorties + retours` :
`6 + 1 − 1 = 6`. **Aucun euro, aucune pièce inventée ni perdue.**

`§39 PAS DE BRUIT` — les deux cloches émises l'ont été pour un Einsatz
**réellement fini**, vers un salarié de **campagne** (`T4-MA-STORNO`), et
se sont **retirées seules** (règle de sortie `n°266`) : cloche `84 → 85 →
84`. **Aucun des 65 salariés réels n'a été sollicité.** Le semis final
(`T12-A`, Einsatz OUVERT) n'a déclenché **aucune** cloche — vérifié :
`84` inchangée.

`IDENTITY` — le porteur nommé par le Vorschlag (`Noch bei: T4-MA-STORNO ·
1`) est bien celui de l'Ausgabe ; `T12-C` a continué de nommer
`Alex Nguefack · 3` sans confusion entre les deux positions.

`SINGLE_SOURCE` — `grund` reste calculé **une seule fois**
(`offeneRueckgaben`) et lu par **deux** étiquettes distinctes
(`ueberfaelligGrundLabel` pour le radar, `vorschlagGrundText` pour le
Vorschlag) ; les deux textes mesurés le même jour sur le même objet ne se
contredisent pas.

## n°309 — SEMIS DE PLAN `P-N309-PLANRADAR` (21.08, `index-DfxJyufe.js`)

**BEFORE** — tuile GF `4 Positionen · • Plan: draußen aus Vorwochen: 0 · • Nachbestellen: 0`
(`kf-item gruen`) · `RÜCKGABE-RADAR (0)` · `NACHBESTELL-RADAR (0)` ·
`ARTIKEL IM LAGER 25 · AKTUELL DRAUSSEN 4 · UNTER MINDEST 0 · LAGERWERT 600,00 €` ·
`RÜCKGABEN OFFEN (2)` · KPI QR `1 · 2 · 4 · ÜBERFÄLLIG 0` · cloche `84` ·
digest « Material überfällig » absent · `plan:week:10.08-16.08.26` **v246** ·
badges nav `PLANUNG 6` / `KOMMUNIKATION 4` (en KW 34).

**ACTION** — `+ Material` sur `T8-BAU-KASKADE` en `KW 33 · 10.08-16.08.26` :
TAG `Mo` (= 10.08.26) · MATERIAL `P-N309-PLANRADAR` · MENGE `2` · STATUS `auf Baustelle` ·
STANDORT vide. Puis suppression par le `×` de la position (`button.edp-del`).

**AFTER (état B)** — tuile `5 Positionen · ⚠ Plan: draußen aus Vorwochen: 1` (`kf-item rot`,
`style="color: var(--rot,#b3261e)"`).

**EXPECTED_CHANGES** — exactement un compteur : `materialKachel.radar` `0 → 1` (et
`positionen` `4 → 5`, qui compte toutes les lignes de plan). SOLL écrit **avant** la mesure,
dérivé du Wortlaut 164 ②, pas du code.

**UNEXPECTED_CHANGES** — **aucun sur le métier.** Deux écarts non métier, tous deux nommés :

1. **`plan:week:10.08-16.08.26` : v246 → v251** (5 `PATCH`, verrou optimiste **sans trou** :
   246·247·248·249·250 comme versions attendues). Créer la ligne, ses trois champs, la
   supprimer. **Contenu identique au boot, numéro supérieur** — écart comptable, assumé.
   **Aucune autre clé du KV touchée** : zéro débordement sur un autre Bereich.
2. **badges nav `PLANUNG 6→4`, `KOMMUNIKATION 4→3`** (`Leistungsnachweise 5→3`,
   `Bestätigungen 2→1`) — **PAS une mutation** : ces badges suivent la **semaine
   sélectionnée**, et j'étais passé de KW 34 à KW 33. Retour en KW 34 → `6` / `4`,
   `Bestätigungen 2`, `Leistungsnachweise 5`. **Différentiel joué, hypothèse réfutée.**

**RESTAURATION VÉRIFIÉE VALEUR PAR VALEUR** : `📦 0 Positionen · KW 33`, « Kein Material
erfasst. », aucun `input` portant `P-N309` ; tuile / `RÜCKGABE-RADAR` / `NACHBESTELL-RADAR` /
KPI magasin / `P-TEST40-Kegel` / cloche **tous identiques au boot**.

**SANTÉ** : console `error` (`all`) **0** ; **1 433 `/rest/v1/`, tous `[200]`** ; **1 428 `GET`
+ 5 `PATCH`, zéro `POST`, zéro `DELETE`**.

## 21.08.2026 — `n°310` · la serrure muette (différentiel A → B au même écran)

**Écran** : `Mitarbeiter-Ansicht › Alex Nguefack ▸ Material`, profil
Administrator. **Unique variable changée** : le chunk déployé.

### BEFORE — `index-DfxJyufe.js`

```
5 boutons disabled, title renseigné sur 3 :
  📷 QR-Code scannen          → « Nur-Ansicht — im Namen des Mitarbeiters … »
  ✗ Ablehnen                  → « Nur-Ansicht — … »
  ↩ Ins Lager zurückbringen   → « Nur-Ansicht — … »
  ✓ Alles annehmen            → (AUCUN)
  ◐ Nur teilweise …           → (AUCUN)
muets = 2 / 5
```

### ACTION

Aucune action **dans l'application** : le différentiel porte sur le code, pas
sur une donnée. `n°310` construit, `eslint 0`, suite `8704/8704`,
`build EXIT=0`, `deploy EXIT=0` → `index-DeWboDsX.js`
(Version `5cef9c8d-474e-49a1-9a86-fed589bfc2a3`).

### AFTER — `index-DeWboDsX.js`, même écran, même profil

```
5 boutons disabled, title renseigné sur 5 :
  📷 QR-Code scannen          → « Nur-Ansicht — … »
  ✓ Alles annehmen            → « Nur-Ansicht — … »     ⟵ RÉPARÉ
  ◐ Nur teilweise …           → « Nur-Ansicht — … »     ⟵ RÉPARÉ
  ✗ Ablehnen                  → « Nur-Ansicht — … »
  ↩ Ins Lager zurückbringen   → « Nur-Ansicht — … »
muets = 0 / 5
```

### EXPECTED_CHANGES

Le `title` des deux contrôles muets, et **rien d'autre**. Le geste reste
interdit — le `n°310` ne rouvre pas la porte, il écrit ce qu'il y a dessus.

### UNEXPECTED_CHANGES — **AUCUN**, et c'est mesuré, pas supposé

- **399 appels `/rest/v1/`, 399 `GET`, ZÉRO `POST`/`PATCH`/`DELETE`** sur tout
  le tick, balayage des 6 onglets compris.
- Cloche **84 → 84**. `ECHTZEIT-ÜBERSICHT — MATERIAL (33)` inchangée.
  `RÜCKGABEN OFFEN (2)` : `T12-C · 3 draußen · seit 20.08.2026` et
  `T12-A · 1 draußen · seit 21.08.2026`, **identiques à l'entrée**.
- Semis `P-RETEST-L7-20260821-002` (l'arme du 28.08) : **intact**.
  Témoin `T12-B` (2 pièces chez Alex Nguefack, jamais répondu) : **intact**,
  la section `ÜBERGABE AM EINSATZORT BESTÄTIGEN (1)` est toujours là.
- Console `error` niveau `all` : **0** (1 message en tout, 0 erreur,
  0 avertissement).

### BALAYAGE DE FAMILLE APRÈS COUP — les 6 onglets de la vue empruntée

| onglet | `disabled` | muets | lecture |
|---|---|---|---|
| Plan | 4 | 1 | bouton d'**état vide** (« Diese Woche keine Einsätze ») — autre motif, hors famille |
| Stunden | 1 | 0 | |
| Chat | 1 | 0 | |
| Material | 6 | **0** | |
| Anträge | 4 | **0** | |
| Profil | 35 | 2 | deux `<input type="file">` **cachés** dont le `<label …is-gesperrt>` **visible** porte le mot |

**Aucun contrôle VISIBLE désarmé par le verrou ne reste sans son mot.**


---

## `n°311` (21.08.2026) — STATE DIFF : le fantôme qui comptait, et le témoin qui compte

Deux différentiels. Le premier est **passif** (le correctif, aucune écriture) ; le
second est **actif** (un objet `P-*` créé puis défait par le chemin applicatif).

### DIFF 1 — LE CORRECTIF, SANS UNE SEULE ÉCRITURE

**BEFORE** — `index-DeWboDsX.js`, profil `Administrator`
* fiche `P-TEST40-Kegel` : `6 im Lager · 4 draußen` → **`bestand` 10**
* `ECHTZEIT-ÜBERSICHT — MATERIAL` : **(33)** · lignes QR de l'article = **14**
  (`6 Lager` + `1 T12-A` + **`1 T8-BAU-KASKADE UNTERWEGS`** + **`1 T6-BAU-AUSFALL UNTERWEGS`**
  + `3 T12-C` + **`2 T12-B UNTERWEGS`**)
* boutons `⚠ Nicht angekommen` : **3** — `21.08 05:15 · 1 · T8-BAU-KASKADE`,
  `21.08 05:11 · 1 · T6-BAU-AUSFALL`, `20.08 12:26 · 2 · T12-B`
* KPI : `1 ARTIKEL DRAUSSEN · 2 BAUSTELLEN · 4 MENGE DRAUSSEN · 0 ÜBERFÄLLIG`
* `JOURNAL — MATERIALBEWEGUNGEN` : **(92)** · `RÜCKGABEN OFFEN (2)`

**ACTION** — déploiement du `n°311` (`index-DPnU6gqa.js`), rechargement. **Aucun geste
métier, aucune donnée touchée.**

**AFTER**
* fiche `P-TEST40-Kegel` : `6 im Lager · 4 draußen` → **inchangée**
* `ECHTZEIT-ÜBERSICHT` : **(30)** · lignes QR = **10** (`6 Lager` + `1 T12-A ZUGEWIESEN`
  + `3 T12-C ZUGEWIESEN`)
* boutons `⚠ Nicht angekommen` : **0**
* KPI : `1 · 2 · 4 · 0` — **identiques**
* `JOURNAL` : **(92)** — **immobile** · `RÜCKGABEN OFFEN (2)` — identique

**EXPECTED_CHANGES** : les 3 lignes `UNTERWEGS` fantômes disparaissent (−3 lignes de
table), la somme des lignes QR revient à `bestand`, les 3 boutons de remboursement
disparaissent.
**UNEXPECTED_CHANGES** : **AUCUN.** Les lignes du plan (`Plan (Mosaik)`) sont
identiques (`T12-C · 3 · Alex Nguefack`, `T12-A · 0 · T4-MA-STORNO`) — le `n°306` tient ;
les voisins `SH2 Scheibe 37`, `FINALTEST Funkgerät 5`, `P-TEST17-MATERIAL 3` sont
inchangés ; aucun compteur, aucun euro, aucune heure ne bouge.

### DIFF 2 — LE TÉMOIN, CRÉÉ ET DÉFAIT PAR L'APPLICATION (`P-N311-20260821-001`)

Aucune remise **légitimement** en route n'existait en production : les trois muettes du
jour étaient des fantômes. La moitié positive a donc dû être **jouée**.

| état | `SH2 Scheibe` — stock | lignes de la table | bouton `⚠ Nicht angekommen` | journal |
|---|---|---|---|---|
| **A** (départ) | `37 im Lager · 0 draußen` — `↩ Zurücknehmen` **`disabled`** | `37 Lager` = **37** | **0** | **92** |
| **B0** Ausgabe `direkt` 1 → `T10-BAU-CONFIRM` | `36 · 1` | `36 Lager` + `1 ZUGEWIESEN` = **37** · **aucun `UNTERWEGS`** | **0** | 93 |
| **B** ⇄ Transfert → `T11-BAU-NACHTRAG` (`depot` par défaut) | `36 · 1` | `36 Lager` + **`1 · T4-MA-STORNO · T11-BAU-NACHTRAG · Ausgabe (Depot) · UNTERWEGS`** = **37** | **1** — sur cette ligne exactement (`21.08 07:03`) | **95** |
| **A′** ↩ Zurücknehmen 1 → Lager (remise **toujours sans réponse**) | `37 · 0` | `37 Lager · ZURÜCK IM LAGER` = **37** · ligne `UNTERWEGS` **disparue** | **0** | 96 |

**EXPECTED_CHANGES** : en `B` la remise est réellement dehors → **ligne + bouton** ; en
`A′` sa marchandise est rentrée sans qu'elle ait reçu de réponse → **ni ligne ni
bouton**, et le stock revient à `37`.
**UNEXPECTED_CHANGES** : **AUCUN.** Table `(30) → (31) → (30)`,
KPI `1 · 2 · 4 · 0` **identiques à l'entrée et à la sortie**, `RÜCKGABEN OFFEN (2)`
restauré, `P-TEST40-Kegel` **immobile aux quatre états** (`6 Lager` + `1` + `3` = 10),
et **les deux armes protégées intactes** (`T12-A · 1` seed du 28.08 ; `T12-C · 3 ·
seit 20.08` dont dépend la sortie de RESERVE du 27.08 — **aucune Ausgabe neuve sur
`T12-C`**, le `seit` n'est pas recouvert).

**CE QUE CE DIFF PROUVE ET QU'AUCUN BANC NE POUVAIT PROUVER** : l'état `A′` **est** le
défaut, joué en entier en production sur un objet neuf — une remise muette dont la
marchandise est rentrée. Avant le `n°311` elle aurait affiché `1 UNTERWEGS` et offert
son remboursement ; elle n'affiche rien, et le stock est juste.

**SANTÉ SUR LES DEUX DIFFS** : console `all`, niveau `warning` → **1 message, 0 erreur,
0 avertissement**. Réseau du tick complet (`docs/AUTOPILOT/local/n311-reseau.txt`) :
**1 668 appels, `1 668 × [200]`, ZÉRO 4xx/5xx** — **1 654 `GET`, 14 `PATCH`, 0 `POST`,
0 `DELETE`**.

**LA PREUVE QUE LE DIFF 1 N'A RIEN ÉCRIT, ET QUE LE DIFF 2 N'A ÉCRIT QUE CE QU'IL
FALLAIT** : les 14 `PATCH` se répartissent en `state:material` **× 3** — **exactement un
par geste** (Ausgabe, Transfert, Rückgabe), donc **aucun** pour le DIFF 1 —,
`state:notifv2` × 9 (les avis dus au destinataire, `n°142`), `state:eventlog` × 1 et
`state:eventlog_archiv` × 1. **Zéro `POST`, zéro `DELETE` de tout le tick** : rien n'a
été créé ni supprimé en base.

---

## DIFF — `n°312` · le remboursement d'un Fehlschlag sur une remise PARTIELLEMENT rentrée (21.08.2026, corrélation `P-N312-20260821-001`)

**CE QUE CE DIFF PROUVE ET QUE LE BANC NE POUVAIT PAS PROUVER** : que la borne posée dans
le repository arrive **jusqu'au sol du Lager**, sur un décor fabriqué à l'écran, et qu'elle
ne déplace rien d'autre.

### BEFORE — sol de production, relevé au boot avant toute écriture

```
SH2 Scheibe .................... 37 im Lager · 0 draußen   (Bestand gesamt : 37)
P-TEST40-Kegel ................. 6 im Lager · 4 draußen    (T12-C · 3 ; T12-A · 1)
KPI ARTIKEL DRAUSSEN / BAUSTELLEN MIT MATERIAL / MENGE DRAUSSEN / ÜBERFÄLLIG
                                 1 · 2 · 4 · 0
ECHTZEIT-ÜBERSICHT — MATERIAL .. (30)
RÜCKGABEN OFFEN ................ (2)
ARTIKEL IM LAGER ............... (17)
JOURNAL — MATERIALBEWEGUNGEN ... (100)
```

### ACTION — trois gestes de décor, puis LE geste mesuré

1. `➡ Materialausgabe starten` — `SH2 Scheibe`, **4**, `T10-BAU-CONFIRM`, Übergabeart
   **Direkt**, Empfänger `Chris Tekoh`, motif d'écart obligatoire, notiz
   `P-N312-20260821-001` → **37 → 33 im Lager · 4 draußen** ;
2. `⇄ Transferieren` → `P-TEST13-BAU`, **4**, `Chris Tekoh`, Grund + motif « pas un
   planifié » → écrit une remise **`depot` de 4, statut `UNTERWEGS`**, **sans photo** ;
   stock **inchangé (33)** ; l'ancienne position quitte `T10-BAU-CONFIRM` ;
3. `↩ Zurücknehmen` — **2** depuis `P-TEST13-BAU` → **33 → 35 im Lager · 2 draußen`.
   **LE DÉCOR EST POSÉ** : remise de **4**, **2** encore dehors.
4. **LE GESTE MESURÉ** — `🕓 Journal ▸ ⚠ Nicht angekommen` sur cette remise, motif
   obligatoire saisi, `Fehlschlag melden`.

### AFTER

```
SH2 Scheibe .................... 37 im Lager · 0 draußen   ← et NON 39
P-TEST40-Kegel ................. 6 im Lager · 4 draußen    ← intact, au chiffre près
KPI ............................ 1 · 2 · 4 · 0             ← identique au BEFORE
ECHTZEIT-ÜBERSICHT — MATERIAL .. (30)                      ← la ligne UNTERWEGS a disparu
RÜCKGABEN OFFEN ................ (2)                       ← T12-C · 3 et T12-A · 1
ARTIKEL IM LAGER ............... (17)
JOURNAL — MATERIALBEWEGUNGEN ... (101)                     ← +1 : la Rückgabe de 2
ligne neuve : ↩ Rückgabe · SH2 Scheibe · 2 · P-TEST13-BAU · Lager
              « Ausgabe fehlgeschlagen — … (nur 2 von 4 noch draußen) »
              FEHLSCHLAG-RÜCKBUCHUNG
l'Ausgabe de 4 reste debout, marquée FEHLGESCHLAGEN, sans plus de bouton
```

### EXPECTED_CHANGES

- une Rückgabe de **2** (la part encore dehors), **jamais 4** ;
- l'écart **nommé** dans la notiz du mouvement ;
- `SH2 Scheibe` de retour à **37** exactement ;
- l'Ausgabe conservée et marquée, son bouton `⚠ Nicht angekommen` retiré ;
- `JOURNAL` + 1, `ECHTZEIT` − 1 (la position dehors s'éteint).

**Tous observés.**

### UNEXPECTED_CHANGES

**AUCUN.** Et ce n'est pas une affirmation : le réseau du tick sur `/rest/v1/` compte
**952 requêtes, 952 × `[200]`**, dont **4 écritures seulement** — `state:material` v161,
`state:eventlog` v816, `state:eventlog_archiv` v229, `state:notifv2` v938. Un
`PATCH` par magasin concerné, **zéro `POST`, zéro `DELETE`, zéro 4xx/5xx**. Aucun autre
domaine (Lohn, Plan, LN, Kraftstoff, Verwaltung) n'a reçu la moindre écriture.

⚠ **UN ÉCART D'ANNONCE, PAS D'ÉTAT** : la boîte de confirmation cite `SH2 Scheibe · 4 ·
P-TEST13-BAU` alors que **2** seront rebookés. L'état final est juste ; c'est le texte
qui devance mal le geste. Consigné `P3` à la file, non corrigé ce tick.

## `n°314` · DIFFÉRENTIEL D'ÉTAT — 21.08.2026

**BEFORE** (chunk `index-DntLrQpZ.js`, décor `P-N314-…-001`, **2** pièces dehors sur **4**)
```
Warum ist die Ausgabe nicht angekommen?
SH2 Scheibe · 4 · P-TEST13-BAU
Das Material wird ins Lager zurückgebucht. Die Ausgabe bleibt stehen, als fehlgeschlagen markiert.
```
**ACTION** — aucune : la boîte est **annulée**. Le défaut est dans la phrase, il se mesure
sans rien écrire.

**DIFFÉRENTIEL DÉCISIF** : la **même** boîte, sur un décor où **4** sur 4 étaient dehors,
affichait **exactement le même texte**. L'annonce est donc **insensible** à ce qu'elle
annonce — ce n'est pas une valeur juste par hasard, c'est une valeur qui ne regarde rien.

**AFTER** (chunk `index-CNyIFIOG.js`, décor `P-N314-…-004`, **2** sur **4**)
```
SH2 Scheibe · 2/4 · P-TEST13-BAU
Das Material wird ins Lager zurückgebucht. Die Ausgabe bleibt stehen, als fehlgeschlagen markiert.
⚠ Nur ein Teil ist noch draußen — nur diese Menge kehrt ins Lager zurück.
```

**EXPECTED_CHANGES** — ① la boîte du Fehlschlag annonce `2/4` au lieu de `4` ; ② la boîte du
Storno de ligne annonce `r/g` au lieu de `g` ; ③ une phrase neuve apparaît **quand et
seulement quand** `0 < r < g` ; ④ **rien d'autre** — les lignes de journal, les quantités
bookées, les statuts, les stocks sont identiques à ce qu'ils étaient.

**UNEXPECTED_CHANGES** — **UN**, trouvé et corrigé dans le même tick : au plafond **zéro**
la phrase sortait quand même (`0/4` + « une partie seulement est encore dehors »), ce qui
est **faux** — il n'y a alors aucune partie dehors. Mesuré en **`Français`**, sur une
`Ausgabe` dont tout était rentré. Gardé par `>0`, re-déployé, re-mesuré : la phrase a
disparu, le nombre est resté.

**CONTRÔLES DE NON-MOUVEMENT** : stock final **37 = 37** ; `Ganze Position stornieren`
(`n°261`) **non touché**, relu au banc ⑬ ; `logic.js` et `repository.js` **non modifiés** ;
langue de l'interface **remise à `de`**.

---

---

## STATE DIFF — RETEST `P3` l.176 / `n°315` · 21.08.2026

Chaque palier est un `BEFORE / ACTION / AFTER / EXPECTED / UNEXPECTED`. Le badge de la
cloche est la mesure qui décide ; l'écran Unterkunft est relu à chaque fois.

### Palier 0 — LE SOL (chunk `index-CNyIFIOG.js`)

* **BEFORE** — badge **84** · `UNTERKÜNFTE (4)` · `KAPAZITÄT GESAMT 1/14 · 13 frei` ·
  `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · `VERTRÄGE: FRIST IM BLICK 1` ·
  `OPTIMIERUNG (7)` · avis `Kapazität überschritten` en production : **2**, tous deux
  `FINALTEST-UK-02`, **lus**.

### Palier 1 — le décor (AVANT correctif)

* **ACTION** — `Anlegen` maison `P-L176-20260821-001` **1 Platz, 0 €** ; puis
  `Neue Zuordnung` `P-L176-BAU`, `von 2026-08-21`, `offen`, **3 geplant**.
* **AFTER** — badge **88** · `UNTERKÜNFTE (5)` · `ZUORDNUNGEN (1)` ·
  `3 GEPLANT · 0 UNTERGEBRACHT · 0/1 FREI · 3 RESERVIERT, UNGENUTZT`.
* **EXPECTED** — `+4` avis (2 `warnung` + 2 `info`, deux destinataires chacun) : **exact**.
* **UNEXPECTED** — **aucun.** `MIETE GESAMT` et `LEERSTAND` **immobiles à 2300,00 €**.

### Palier 2 — LE DÉFAUT (AVANT correctif)

* **ACTION** — `⏹ beenden` de la Zuordnung, motif saisi, boîte confirmée.
* **AFTER** — `ZUORDNUNGEN (0)`, maison `0/1 · 1 Platz frei` — **et badge 88, immobile** ;
  l'avis répète encore `3 geplant, 0 untergebracht — 1 Plätze`, **non lu**, `3 Min.`.
* **EXPECTED** — que l'avis parte (règle §11.1, écrite par le dépôt lui-même).
* **UNEXPECTED** — **c'est le défaut `n°315`** : le fait est réglé sur l'écran, faux dans
  la cloche.

### Paliers 3 à 9 — APRÈS correctif (chunk `index-BDiVxN6t.js`)

| palier | ACTION (vraie porte) | AFTER écran | badge | attendu ? |
|---|---|---|---|---|
| 3 | rechargement | maison `0/1 · 1 Platz frei` | **88** | oui — un correctif au geste ne balaie pas le passé |
| 4 | `✏️ Ändern` (Bemerkungen) | `📝 P-L176 semis n315 …` | **88 → 86** | oui — retrait |
| 5 | `Neue Zuordnung` **3 / 1** | `0/1 · 3 GEPLANT · VOLL` | **86 → 90** | oui — l'annonce est intacte |
| 6 | `✏️ Ändern` `plaetze 1→2` | `0/2 · 3 GEPLANT · 0 Plätze frei · VOLL` | **90 → 90** | oui — **CONTRE-ÉPREUVE**, `3 > 2` déborde encore |
| 7 | `⏹ beenden` | `ZUORDNUNGEN (0)` | **90 → 88** | oui — **LE CAS DU DÉFAUT** |
| 8 | `Neue Zuordnung` **5 / 2** | `0/2 · 5 GEPLANT · VOLL` | **88 → 92** | oui — ré-armement |
| 9 | `🗑 Löschen` (`Grund` + `LÖSCHEN`) | `UNTERKÜNFTE (4)`, plus de `P-L176` | **92 → 90** | oui — **LE CAS DE L'ORPHELIN** |

### Diff final, sol ⇄ fin

| grandeur | sol | fin | écart | verdict |
|---|---|---|---|---|
| `KAPAZITÄT GESAMT` | `1/14 · 13 frei` | `1/14 · 13 frei` | **0** | rendu |
| `MIETE GESAMT / MONAT` | `2300,00 €` | `2300,00 €` | **0,00 €** | rendu |
| `LEERSTAND` | `2300,00 €` | `2300,00 €` | **0,00 €** | rendu |
| `VERTRÄGE: FRIST IM BLICK` | `1` | `1` | **0** | rendu |
| `OPTIMIERUNG` | `(7)` | `(7)` | **0** | rendu |
| `UNTERKÜNFTE` | `(4)` | `(4)` | **0** | rendu |
| langue de l'interface | `de` | `de` | — | jamais changée |
| **badge de la cloche** | **84** | **90** | **+6** | **CHANGEMENT ATTENDU ET REGISTRÉ** |

**LE SEUL ÉCART EST NOMMÉ, ET IL EST INTENTIONNEL** : les **6** avis
`Unterkunft zugeordnet: P-L176-BAU / -BAU-2 / -BAU-3` (3 Zuordnungen × 2 destinataires).
Ce sont des **annonces d'actes réellement survenus**, sans id déterministe, donc
irretirables par le mécanisme du `n°315` — et ce ne sont pas des cloches de problème :
un acte ne se « résout » pas. Gardées comme historique, au même titre qu'une ligne de
journal (convention de la campagne ; `werksreset` en est propriétaire).

**AUCUN CHANGEMENT INATTENDU** sur aucun des dix paliers.

---

### 21.08 · `n°316` — HUIT PALIERS, ET CE QUI BOUGE À CHACUN (RETEST `P2` l.180)

Correlation : **`P-L180-VERMIETER`** · Vertrag `9abb3f27-891a-4f0c-bb9d-78ab11a9f932` sur
`P-TEST49-Unterkunft` (`916216b3-c3d9-4e63-8b0c-ee39063792ff`) · échéance `2026-08`.

⚠ **Le panneau se compte de DEUX façons** : « Zu erledigen » est rendue **groupée** par
défaut, donc `.nc-item` sous-compte. Les deux colonnes sont données, et une case vide veut
dire **non mesuré**, jamais déduit.

| palier | ACTION | badge | panneau `Alle` **groupé** | panneau `Alle` **déplié** | `ZU ERLEDIGEN` | famille (Miete/Vertrag endet/Kündigungsfrist) | `MIETE GESAMT` | `KOSTET FÜR NICHTS` | `FRIST IM BLICK` |
|---|---|---|---|---|---|---|---|---|---|
| **A · SOL** | — | **90** | **134** | — | **43** | **8** (dont 4 non lues) | **2300,00 €** | **(8)** | **1** |
| **B** | `+ Neuer Vertrag` puis `📅 Zahlungsplan bis heute` (onglet Verträge) | **90** | — | — | — | — | — | — | — |
| **C** | ouverture `📊 Übersicht` — l'émetteur passe | **96** | **138** | **183** | **45** | **14** (dont 10 non lues) | **2301,00 €** | **(12)** | **3** |
| **D** | `💶 erfassen 1,00 €` puis retour Übersicht — **AVANT correctif** | **96** ⟵ **DÉFAUT** | — | **183** | **45** ⟵ **DÉFAUT** | **14** | 2301,00 € | **(11)** ⟵ l'écran SAIT | 3 |
| **E** | rechargement sur `index-DFwMJiC4.js`, **sans ouvrir Unterkunft** | **96** | — | — | — | — | — | — | — |
| **F** | ouverture `📊 Übersicht` — **le balayage** | **90** | — | **173** | **43** | **4** | 2301,00 € | (11) | 3 |
| **G** | `⏹ Vertrag beenden` (motif obligatoire tapé) | **92** | — | — | — | — | **2300,00 €** | **(8)** | **1** |
| **H** | retour `📊 Übersicht` — **le balayage** | **88** | — | **171** | **43** | **0** | 2300,00 € | (8) | 1 |

**EXPECTED_CHANGES, dérivés du code AVANT chaque geste, et tous tenus**
· **C** : `+6` au badge = (2 alarmes de contrat + 1 échéance) × 2 destinataires ✓ ;
  famille `8 → 14` ✓
· **D** : l'échéance quitte `faelligkeiten` (le panneau de l'écran le montre : `(12) → (11)`)
  **et rien ne quitte la cloche** — c'est le défaut, dérivé puis mesuré ✓
· **E** : `0` — le balayage appartient à l'émetteur, pas au démarrage ✓
· **F** : `−6` au badge = les **6 non lues** périmées (2 loyers + 2 `P-TEST51-TEILBELEGT` +
  2 `P-TEST49/P-N253`) ; **−10 items** au panneau, car **4 orphelines LUES**
  (`FINALTEST-VERMIETER-02`) partent aussi **sans toucher le badge** ✓ ; famille `14 → 4` ✓
· **G** : `+2` = les deux `unterkunft_vertrag_beendet` (annonce d'un **ACTE**) ✓
· **H** : `−4` = les avis d'un contrat désormais `Beendet` ✓ ; famille `4 → 0` ✓

**UNEXPECTED_CHANGES : AUCUN, sur les huit paliers.** Les KPI non concernés
(`KAPAZITÄT GESAMT 1/14 · 13 frei · 7.14 % genutzt`, `OPTIMIERUNG (7)`, les trois
`MIETE OFFEN` à `800,00 €` / `1500,00 €` / `1000,00 €`) sont **identiques du sol à la fin**.

⚠ **LE PALIER F EST LE CŒUR DE LA PREUVE, ET IL EST DIFFÉRENTIEL DANS UN SEUL ÉCRAN.** Au
même instant, sur la même liste, **dix** avis partent et **quatre** restent — ceux du
contrat `P-L180`, encore `AKTIV`. Au palier H, ces **mêmes quatre** partent. Le retrait est
donc **conditionnel**, et ce n'est pas un raisonnement : ce sont deux mesures sur les mêmes
objets à deux instants.

**ÉCRITURES, depuis le rechargement (palier E)** : **8 `PATCH`, zéro `POST`/`PUT`/`DELETE`**
— `state:notifv2` ×5 (versions `971 → 976`), `state:unterkunft_vertraege` ×1 (v13),
`state:eventlog` ×1 (v835), `state:eventlog_archiv` ×1 (v248). Le balayage **n'écrit que
s'il retire vraiment** (`if (entfernt) await sSet(...)`) : cinq écritures pour trois
balayages et deux émissions — **pas une par rendu**.

**CE QUI RESTE EN PRODUCTION, ET C'EST REGISTRÉ** : le contrat `P-L180-VERMIETER`
(**BEENDET**, `2026-08-01 → 2026-08-21`, 1,00 €) et son échéance `2026-08` (**BEZAHLT**,
Soll = Ist = 1,00 €, aucune ligne `offen`) — l'application interdit de supprimer un Vertrag
(« *wird nie gelöscht — er wird beendet und bleibt lesbar* »), exactement comme
`P-N253-VERMIETER` et `P-N254-VERMIETER` avant eux. Plus **2** avis
`Unterkunft-Vertrag beendet: P-L180-VERMIETER: beendet zum 2026-08-21.` : annonce d'un
**acte**, sans id déterministe, hors de ce mécanisme — un acte ne se « résout » pas.


## `n°318` — LE BALAYAGE DE CAPACITÉ, PALIER PAR PALIER · 21.08.2026

**BEFORE (A)** — chunk `index-CQiqk9cm.js`, profil `Administrator`, `Alle` + `einzeln zeigen` :
171 avis · `uk-kap` **2** (les deux `FINALTEST-UK-02`, « 6 geplant, 0 untergebracht — 4
Plätze. », datés **12.08.**) · badge **88** · `ZU ERLEDIGEN` **43** · KPI `1/14 · 13 frei ·
7.14 %` / `2300,00 €` / `2300,00 €` / `1`.

**ACTION 1 — semis** : `+ Neue Zuordnung` sur `P-TEST51-FRIST-NAH` (2 places), `P-N318-BAU`,
`2026-08-21 → 2026-12-31`, 5 geplant, 0 untergebracht. Valeurs relues à `input.value`/`select.value`
avant l'envoi.
**AFTER 1** : 175 avis · `uk-kap` **4** (2 orphelins + 2 vivants « P-TEST51-FRIST-NAH: 5
geplant, 0 untergebracht — 2 Plätze. », « Jetzt ») · badge **92** · `ZUORDNUNGEN (1)` ·
« 0/2 frei · 5 reserviert, ungenutzt ».
**EXPECTED** : +2 `uk-kap` + 2 « Unterkunft zugeordnet » = +4 avis, badge +4. **CONFORME.**
**UNEXPECTED** : aucun.

**ACTION 2 — déploiement seul** (`index-dLCNor2h.js`, Version ID
`40265539-810f-45d5-8466-bbffd48b6aa2`), **sans ouvrir l'Übersicht**.
**AFTER 2** : 175 avis · `uk-kap` **4** · badge **92**. **EXPECTED** : rien ne bouge — le
correctif vit dans un rendu qui n'a pas eu lieu. **CONFORME**, et c'est le palier qui rend le
différentiel honnête : ce n'est pas « le build a changé », c'est « l'écran a repassé ».

**ACTION 3 — ouverture de `Unterkunft ▸ 📊 Übersicht`**.
**AFTER 3** : **173** avis · `uk-kap` **2** (les deux **vivants**) · `FINALTEST-UK-02` **0
occurrence** · badge **92** (les orphelins étaient **lus** — le badge ne compte que les non lus,
exactement comme au `n°316`) · `ZU ERLEDIGEN` **43** · `Miete` 0 · `Vertrag endet in` 0 ·
`Kündigungsfrist` 0 · `Unterkunft zugeordnet` 10 · `Belegung ohne Konto` 0.
**EXPECTED** : −2, exactement les deux orphelins. **CONFORME.** **UNEXPECTED** : aucun.

**ACTION 4 — restauration** : `⏹ beenden` de la Zuordnung du semis (dialogue
« Zuordnung beenden? », id `3dcd8b95-a990-403c-b52c-f72ecc08fbe0`, Grund « Semis de
verification n318 - nettoyage »).
**AFTER 4** : `ZUORDNUNGEN (0)` · badge **92 → 90** · **171** avis · `uk-kap` **0** · KPI
rendus **au centime** au sol du `n°317`.
**EXPECTED** : la porte du `n°315` retire les deux vivants (ils étaient **non lus**, donc le
badge le montre). **CONFORME** — et cela prouve que le balayage **n'a pas remplacé** le geste.

**ÉCRITURES** : **6 `PATCH`, zéro `POST`/`PUT`/`DELETE`** sur 1 180 appels `/rest/v1/`, tous
`[200]`. Le balayage **n'écrit que s'il retire vraiment** — l'ouverture répétée de l'Übersicht
n'a produit **aucune** écriture supplémentaire.

---

## `n°319` (21.08) — deux bras, deux aller-retours

### BRAS A — nom saisi EXACTEMENT (ancien chunk `index-dLCNor2h.js`)

**BEFORE** · `KAPAZITÄT 1/14 · 13 frei · 7.14 %` · `MIETE GESAMT 2300,00 €` ·
`LEERSTAND 2300,00 €` · `VERTRÄGE 1` · `OPTIMIERUNG (7)` · `KOSTET (8)` · aucune puce
`DOPPELT` · badge `90` · `P-TEST49-Unterkunft` **0/4**.

**ACTION** · `+ einquartieren` sur `P-TEST49-Unterkunft`, `input.value = "T14-MA-B"`,
`2026-08-21 → 2026-08-21`.

**AFTER** · `2/14 · 12 frei · 14.29 %` · **`3200,00 €`** · **`3200,00 €`** · `(10)` · `(11)` ·
puce **`DOPPELT | 3r9br6e : P-TEST49-Unterkunft + P-TEST51-TEILBELEGT`** · badge `90` ·
`1/4`.

**EXPECTED_CHANGES** · une tête de plus, la puce `DOPPELT`, les constats `KRITISCH LEER` de
cette maison qui s'en vont.

**UNEXPECTED_CHANGES** · **`MIETE GESAMT` et `LEERSTAND` +900,00 €**. Non anticipé, **tracé
jusqu'à sa cause** : `aktivAb` (`logic.js` l.368) prend la **première occupation** comme date
de naissance de la maison quand elle précède le contrat ; `monatsKostenAm` l.207 cesse alors
de rendre `0`. **Ce n'est pas un défaut** — c'est la règle du `n°150` qui fonctionne.

**RESTAURATION** · période repoussée au `2027-02-01 → 2027-02-01` (début du contrat de la
maison) → **les six chiffres reviennent au centime** et la puce disparaît. Vérifié après
**rechargement complet**, pas sur le rendu courant.

### BRAS B — nom saisi AVEC UN ESPACE (chunk neuf `index-DagRsHRv.js`)

**BEFORE** · sol identique au bras A, relu sur le chunk neuf : `1/14` · `2300,00 €` ·
`2300,00 €` · `1` · `(7)` · `(8)` · aucune puce · badge `90` · cloche `Alle` + `einzeln` :
**171 items**, `ZU ERLEDIGEN 43`, `Belegung ohne Mitarbeiter-Konto` **0**.

**ACTION** · `+ einquartieren` sur `P-TEST51-LEER-OHNE-BAUSTELLE` (maison **déjà vivante en
août**, choisie pour cela), `input.value = " T14-MA-B"` (espace de tête, cité en
`JSON.stringify`), `2026-08-21 → 2026-08-21`.

**AFTER** · `2/14 · 12 frei · 14.29 %` · **`2300,00 €`** · **`2300,00 €`** · `(10)` · `(8)` ·
puce **`DOPPELT | 3r9br6e : P-TEST51-LEER-OHNE-BAUSTELLE + P-TEST51-TEILBELEGT`** ·
badge `90` · items `171` · `ZU ERLEDIGEN 43` · `Belegung ohne Mitarbeiter-Konto` **0**.

**EXPECTED_CHANGES** · une tête de plus ; la puce `DOPPELT` **portant le `maId`** ; aucune
cloche neuve.

**UNEXPECTED_CHANGES** · **aucun**. L'argent est resté immobile (maison déjà vivante) ;
`KOSTET (8) → (8)` parce que `LEER` + `NUTZLOS` partent pendant que `DOPPELT` arrive — un
échange exact, vérifié ligne à ligne et non par le seul total.

**RESTAURATION** · période ramenée à `2026-08-19 → 2026-08-19` par de vrais gestes.
⚠ **NON RELUE** — le navigateur MCP s'est bloqué avant la vérification. **À reprendre au
prochain tick** (`RETEST-QUEUE` l.186 ⑨). Aucun euro en jeu dans les trois états possibles.

## 21.08 · `n°320` — DIFFÉRENTIEL A → B → A SUR UN SEUL CARACTÈRE

**BEFORE (état A)** — `index-DagRsHRv.js`, `T14-MA-B` (id `3r9br6e`),
Stammdaten `"T14-MA-B"` (8 caractères).
KW 34 : `3 Einsätze · 15:00 h` · `NÄCHSTE SCHICHT P-TEST48-ZUSCHLAG · So 23.08 · 18:00-02:00 · 100 SI` ·
`Freie Tage` Mo 17 / Di 18 / Fr 21 / Sa 22 · 3 cartes (19 Mi STORNIERT, 20 Do, 23 So) · `Mit: T4-MA-STORNO` ×2.
KW 35 : `0 Einsätze · 0:00 h` · `ABWESEND` Mo 24, Fr 28 · `KRANK` Di 25, Mi 26, Do 27 · `Freie Tage` Sa 29 / So 30.

**ACTION** — `Stammdaten ▸ Mitarbeiter ▸ Name` : `"T14-MA-B"` → `"T14-MA-B "`
(**une** espace finale, 9 caractères, relu à `input.value`).
`PATCH app_state?key=eq.app%3Astammdaten&version=eq.267&select=version → [200]`.
**Rien d'autre n'a été touché** : le plan, les Anträge, les horaires, les
statuts sont inchangés.

**AFTER (état B)** — KW 34 : `0 Einsätze · 0:00 h` · `NÄCHSTE SCHICHT`
**absent** · `Freie Tage` **7** (Mo → So) · **0** carte ·
« *Diese Woche hast du keine Einsätze — genieß die freie Zeit. 🌿* ».
KW 35 : `ABWESEND` **0** · `KRANK` **0** · `Freie Tage` **7**.

**EXPECTED_CHANGES** — aucun. Une espace dans un nom canonique ne doit rien
changer à ce qu'un homme voit de son propre plan.
**UNEXPECTED_CHANGES** — **tout ce qui précède** : 3 Schichten, 1 prochaine
Schicht, 1 Urlaub approuvé et 1 Krankmeldung approuvée, disparus **sans un
mot**. C'est le défaut.

**RETOUR À A** — après correctif (`index-Chynl7-H.js`) et **avec le nom
encore divergent**, les valeurs de A reviennent **toutes**, plus une
correction : `Mit: T4-MA-STORNO` ×2 (l'homme n'est plus son propre collègue).
Puis le nom est **restauré** à `"T14-MA-B"` (8 caractères,
`PATCH …version=eq.268 → [200]`) et l'état A est **re-mesuré identique au
caractère près**. Console niveau `error` : **0**.

---

## 21.08.2026 · `n°321` — différentiel A′ → B → A″ sur `T14-MA-B` (id `3r9br6e`)

**BEFORE (A′)** — build `index-BjHbKn0X.js`, nom des Stammdaten
`"T14-MA-B"` (**8** caractères) :

| surface | valeur |
|---|---|
| `Stunden ▸ VERLAUF` (bascule `Woche`) | `KW 34 · 17.08-23.08.26` → `2 Einsätze` · `15:00 h` ; les dix autres semaines `0 · 0:00` (il n'y a d'Einsätze qu'en KW 34) |
| `NETTO-ARBEITSSTUNDEN · August 2026` | `15:00 h` · `2 Einsätze · Gesamt 15:00 h` |
| `Stunden ▸ URLAUB` | `Genommen 2026` = `2 Tage` + `GEBUCHT 5 · −3 VERDRÄNGT` ; `Stundenkonto −425:00 h` |
| `Lohn (automatisch)` | `T14-MA-B` `2× OHNE SATZ` `🤒 3 KRANK` `🏖 2 URLAUB` · `2` · `15:00` · `0,00 €` · `–` · `0,00 €` · `–` · `0,00 €` |
| — contrôle interne | `T14-MA-C` `🤒 5 KRANK` · `0` · `0:00` |
| — somme | `Summe` · `3` · `19:00` · `88,00 €` · `–` · `88,00 €` · `−6,98 €` · `81,02 €` |
| `Plan` du salarié | `3 Einsätze · 15:00 h` · `NÄCHSTE SCHICHT P-TEST48-ZUSCHLAG So 23.08 18:00-02:00` · `Freie Tage` 4 |

**ACTION** — une seule chose changée, par l'écran `VERWALTUNG ▸ Stammdaten` :
une **espace finale** ajoutée au nom canonique (gestes : clic dans le champ,
`End`, `Space`, `Tab`). `input.value` relu = `"T14-MA-B "` (**9** caractères).
Écriture : `PATCH /rest/v1/app_state?key=eq.app%3Astammdaten&version=eq.271
&select=version → [200]`. **Le plan n'a pas été touché.**

**AFTER (B)** — nom divergent, MÊME build :

| surface | valeur | ≡ A′ ? |
|---|---|---|
| `Stunden ▸ VERLAUF` · `KW 34` | `2 Einsätze` · `15:00 h` | ✅ |
| `NETTO-ARBEITSSTUNDEN · August 2026` | `15:00 h` · `2 Einsätze` | ✅ |
| `Genommen 2026` | `2 Tage` + `GEBUCHT 5 · −3 VERDRÄNGT` | ✅ |
| `Stundenkonto` | `−425:00 h` | ✅ |
| `Lohn (automatisch)` · `T14-MA-B` | `2× OHNE SATZ` `🤒 3 KRANK` `🏖 2 URLAUB` · `2` · `15:00` — **UNE seule ligne** | ✅ |
| `Summe` | `3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €` | ✅ **au centime** |
| `Plan` du salarié | `3 Einsätze · 15:00 h` · `NÄCHSTE SCHICHT P-TEST48-ZUSCHLAG` · `Freie Tage` 4 | ✅ |
| bouton de la `MITARBEITER-ANSICHT` | `"TT14-MA-B "` — **la divergence était bien active** | (témoin) |

**EXPECTED_CHANGES** : **aucun**. C'est l'énoncé même du correctif — une espace
au nom des Stammdaten ne doit plus rien changer nulle part.

**UNEXPECTED_CHANGES** : **aucun** sur les surfaces mesurées.

**RESTAURATION (A″)** — `End`, `Backspace`, `Tab` ; `input.value` relu =
`"T14-MA-B"` (**8** caractères) ; écriture `…&version=eq.272 → [200]`. Puis
**rechargement complet** (`?verif=n321`) et re-lecture depuis le serveur :
bouton = `"TT14-MA-B"`, ligne `Lohn (automatisch)` et `Summe` **identiques à
A′, caractère pour caractère**. Console `error` **0** ; **225 `/rest/v1/` tous
`[200]`** ; **zéro écriture** après le rechargement.

⚠ **LES DEUX SEULES ÉCRITURES DU TICK** : `version=eq.271` (le flip) et
`version=eq.272` (la restauration). Rien d'autre n'a été écrit en production.

---

## 21.08 · `T4-MA-STORNO` — `A → B → A″`, trois cycles, six écritures appariées

**CORRÉLATION** : sujet `T4-MA-STORNO`, journée `P-TEST17-STORNO` du
`Do 20.08.26`, `09:00-13:00`, `100 SI`, `SATZ 22,00 €`.

### BEFORE (état A, nom canonique, 12 caractères)

| surface | valeur |
|---|---|
| `Lohn (automatisch)` | `1 · 4:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €` — `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` |
| `PRÜFASSISTENT 2026-08` | `⚠ 3 SCHWERE PUNKTE OFFEN` · `Brutto gesamt 88,00 €` · `19 h` |
| `Lohn-Monat` legacy | `1 · 4:00 · 88,00 € · – · 88,00 €` — `Summe 3 · 19:00 · 88,00 €` |
| `WOCHEN-VERLAUF` | `17.08-23.08.26 1·4:00·88,00 €` · `28.12-03.01.27 2·15:00·330,00 €` · `15.02-21.02.27 1·7:30·165,00 €` |
| `AUGUST … IM DETAIL` | `Do 20.08.26 · SATZ 22,00 € · GRUND 88,00 € · GESAMT 88,00 €` |
| bulletin PDF | `EINSÄTZE 1` · `4,00 h` · `22,00 €` · `88,00 €` · `Brutto gesamt 88,00 €` |
| `Wochen-Übersicht` | `5 MA · 11 Wochen` ; `KW32 2·15:00` `KW34 1·7:30` `KW53 2·15:00` `KW7 2·15:00` · `Σ 52:30` |

### ACTION

`Stammdaten` → champ nom de `T4-MA-STORNO` → clic, `End`, `Space`, `Tab`.
`input.value` relu : `"T4-MA-STORNO "`, **13 caractères**, dernier code `32`.
Écriture : `PATCH app:stammdaten version=eq.273 → [200]`.
**Contrôle de réalité** : après un **rechargement complet du navigateur**, le
champ relit **13 caractères**, et l'option du sélecteur `Mitarbeiter` du
`Lohn-Monat` en mesure **13** elle aussi.

### AFTER (état B)

**EXPECTED_CHANGES** — aucun. Le correctif `n°321` promettait que rien ne
bouge : c'est ce qui est vérifié.

**MESURÉ IMMOBILE, AU CENTIME** : `Lohn (automatisch)` `88,00 € · −6,98 € ·
81,02 €` et `Summe 3 · 19:00` · `PRÜFASSISTENT` `3 SCHWERE PUNKTE OFFEN` ·
`Lohn-Monat` legacy `88,00 €` · bulletin PDF `EINSÄTZE 1 · 4,00 h · 22,00 € ·
Brutto gesamt 88,00 €` · `Wochen-Übersicht` `Σ 52:30` et `5 MA · 11 Wochen`.

**UNEXPECTED_CHANGES — DEUX, ET ELLES FONT LE DÉFAUT `n°322` :**

| surface | A | B |
|---|---|---|
| `WOCHEN-VERLAUF` | 3 semaines, `88,00 €` `330,00 €` `165,00 €` | **« Keine Einsätze. »** |
| `AUGUST 2026 IM DETAIL` | `Do 20.08.26 · 88,00 €` | **« In diesem Monat keine Einsätze für T4-MA-STORNO . »** |

Un changement d'état inattendu **est** un défaut même quand l'écran principal
est juste : ici l'écran principal (la fiche de paie) était juste, et c'est
précisément ce qui rendait la contradiction dangereuse.

### RESTORE (état A″) — trois fois, dans le tick

`End`, `Backspace`, `Tab` ; `input.value` relu à **12 caractères**.
Écritures : `version=eq.274 → [200]`, puis `276`, puis `278` — **six écritures
au total, appariées deux à deux avec leurs trois flips (`273`, `275`, `277`),
et aucune autre écriture du tick.**

**RE-MESURE A″** : toutes les valeurs de l'état A reviennent **identiques**,
`WOCHEN-VERLAUF` compris (3 semaines, `88,00 €` / `330,00 €` / `165,00 €`).

### APRÈS DÉPLOIEMENT DU CORRECTIF — le quatrième relevé

Build `index-Lp_bWvLv.js`, flip n° 3 (`version=eq.277`), `select.value` relu à
**13 caractères** : `WOCHEN-VERLAUF` rend ses **trois semaines** et
`AUGUST … IM DETAIL` sa ligne `SATZ 22,00 € · GESAMT 88,00 €`. Le bulletin PDF
et `Lohn (automatisch)` **inchangés au centime**. Restauration (`278`), console
`error` **0**, réseau **98 × `[200]`**, **zéro écriture** ensuite.

---

## `n°323` — diff d'état (21.08.2026)

**BEFORE** — `T14-MA-B` (id `3r9br6e`), nom canonique 8 caractères,
`app:stammdaten` v279. `state:conf2` v43, clé `"17.08-23.08.26_T14-MA-B"`,
`gedeckt.am = 2026-08-16T12:40:21.874Z`. Vue MA : bandeau §3.4 **présent**,
`Lohn-Monat Summe 3 · 19:00 · 88,00 €`, `Monat & Statistik 3 / 22:30 /
88,00 € / AKTIVE 2`.

**ACTION** — une espace finale au champ `NAME`, écran `Stammdaten`
(`input.value` relu à 9 caractères, puis relu à 9 caractères après
rechargement complet — l'écriture avait atteint le serveur).

**AFTER** — bandeau §3.4 **DISPARU**. Tout le reste identique : la carte du
Sakra entière (`⭐ Du bist Sakra dieser Schicht (150 SA)`, `👥 Mit: Danel`,
`⭐ Team melden (Sakra)` + `Danel 200 ARB`, `📄 LN : fehlt · hochladen`),
l'en-tête du dossier, `4 Einsätze · 15:00 h`, `🌿 Freie Tage`, la `NÄCHSTE
SCHICHT`, `Lohn-Monat` au centime, `Monat & Statistik` au chiffre près.

**EXPECTED_CHANGES** — aucun. Le correctif du `n°322` était censé rendre ce
flip **invisible** partout.

**UNEXPECTED_CHANGES** — **un seul**, et c'est le défaut : la disparition du
bandeau. `state:conf2` n'a **pas** été modifié (toujours v43, toujours cinq
clés) : la couverture n'a jamais bougé, seule la question posée a changé.

**RESTAURATION** — espace retirée, `app:stammdaten` **v283**, 8 caractères,
**relu au serveur après rechargement complet**.

**RE-MESURE APRÈS CORRECTIF** (`index-Cbfoui1p.js`, Version `0c18611f-…`) —
nom canonique : bandeau **revenu**, carte du Sakra intacte. L'état B′ (nom
divergent sur le build corrigé) **n'a pas pu être pris** : navigateur figé.


---

## 21.08 — `n°323` ÉTAT B′ : LE MÊME FLIP, SUR LE BUILD CORRIGÉ

**BEFORE** — `app:stammdaten` **v285**, `T14-MA-B` id `3r9br6e` =
**8 caractères**, `sprache = de`. `state:conf2` **v43**, clef
`"17.08-23.08.26_T14-MA-B"`. `plan:week:17.08-23.08.26` **v228**.
Carte MA : **2 188 caractères**, bandeau `⚠ Diese Schicht kam NACH deiner
Bestätigung dazu` **PRÉSENT**.

**ACTION** — espace finale posée au nom dans `Stammdaten` (`press_key(' ')`
sur le champ focalisé, puis `Tab`). Persistance prouvée **au miroir**
`spiegel:app:stammdaten` (9 car.) **puis au serveur** (`v286`, 9 car.)
**puis après rechargement complet** (toujours v286 / 9 car.).

**AFTER** — carte MA : **2 188 caractères**, bandeau **TOUJOURS PRÉSENT**,
texte identique de bout en bout.

**EXPECTED_CHANGES** — **aucun**. Le correctif `n°323` est censé rendre ce
flip **invisible**.

**UNEXPECTED_CHANGES** — **aucun**, à l'écran comme à la donnée :
`state:conf2` n'a pas bougé (v43), `plan:week` non plus (v228), et les
montants du `Monat & Statistik` sont identiques au centime.

**RESTAURATION** — `Backspace` + `Tab` ; `app:stammdaten` **v287**,
**8 caractères**, **relu au serveur après rechargement complet**.

**A″** — carte rejouée : **2 188 caractères**, bandeau **PRÉSENT**.
**Le différentiel à trois temps est complet et vert.**

⚠ **ÉCART DE VERSION ENTRE DEUX TICKS, CONSIGNÉ** : le tick précédent avait
fermé sur `app:stammdaten` **283**, celui-ci a ouvert sur **285**. **Deux
écritures hors campagne**, n'ayant **pas** touché le nom (8 car. vérifiés).
Aucune conclusion tirée — la campagne ne possède pas ce dépôt seule.


---

## 21.08 (suite 2) — UN FLIP QUI N'A PAS EU LIEU, ET QUI A QUAND MÊME ÉCRIT

**BEFORE** — `plan:week:17.08-23.08.26` **v229**. Carte du vendredi
`P-RETEST192-SAKRA` dépliée : cellules `"T14-MA-B"` (8 car.), `""`,
`"Danel"` (5 car.), `""` ; pastilles **`Σ 22:30 H/W`** et
**`Σ 7:30 H/W`**, vertes ; en-tête `✓ 1/4 bestätigt · 22:30 h` ·
`🕒 45:00 h geplant · Lohn ≈ 256,75 €`.

**ACTION** — deux tentatives de poser une espace finale dans la cellule
`GEMELDET ALS` : `browser_press_key(' ')` sur le champ focalisé, puis
`browser_type` (`fill`) de la chaîne complète `"T14-MA-B "`.

**AFTER** — `plan:week:17.08-23.08.26` **v231**. **Cellules, pastilles et
en-tête IDENTIQUES au caractère près.** Blob sérialisé : **aucune espace**,
4 occurrences de `T14-MA-B` toutes à **8 caractères**, tuple
`["150 SA","T14-MA-B","","","3r9br6e",""]`.

**EXPECTED_CHANGES** — le nom de la cellule devait passer à 9 caractères.
**Il n'y est pas passé.**

**UNEXPECTED_CHANGES** — **deux écritures pour deux tentatives** (v229→v231) :
l'application a bien écrit, et ce qu'elle a écrit **n'est pas ce qui a été
frappé**. Ce n'est pas un défaut : c'est `namensPatch` qui canonise à
l'entrée (`einsatzsteuerung/logic.js` l.157 : `return { [feld]: e.name,
[idf]: e.maId }`).

**RESTAURATION** — **aucune n'était nécessaire** : rien n'avait divergé.

⚠ **INCERTITUDE NOMMÉE** : `namensPatch` écrit **aussi** le `maId`. Si la
cellule n'en portait pas avant, ma frappe l'y a ajouté — **je ne peux pas le
prouver après coup**. Les cellules voisines, jamais touchées, portent le leur
(`3r9br6e`, `edjj4rr`), ce qui plaide fort pour « il y était déjà ». Ce
n'est pas une preuve, et ce n'est pas présenté comme telle.


---

## 21.08 (suite 3) — QUATRE TEMPS, DEUX FICHIERS, ZÉRO OCTET D'ÉCART

**BEFORE (`A`)** — `app:stammdaten` **v290**. `T14-MA-B` id `3r9br6e` =
`"T14-MA-B"`, **8 caractères** (lu au serveur par `window.storage.get`, et au
miroir `spiegel:app:stammdaten`). Écran `Lohn-Monat` août 2026 :
`T14-MA-B 2× OHNE SATZ · 2 · 15:00 · 0,00 €` · `T14-MA-C · 0 · 0:00 · 0,00 €`
· `T4-MA-STORNO · 1 · 4:00 · 88,00 €` · **`Summe 3 · 19:00 · 88,00 €`**.
`CSV` **383 o**, `DATEV` **364 o**.

**ACTION** — champ `Name` des `Stammdaten` : `End` puis `Espace`
(`browser_press_key`), relu à `input.value` = **9 caractères**, `Tab` pour le
`blur`. Puis, aux temps `B` et `B″`, clic sur `CSV exportieren` et sur
`DATEV-Export`, l'application allant jusqu'au téléchargement réel.

**AFTER (`B`, chaud)** — `app:stammdaten` **v291**, nom `"T14-MA-B "`
**9 caractères** au miroir **et au serveur**. Écran **identique au caractère
près**. `CSV` **383 o**, `DATEV` **364 o**, **contenus identiques à `A`**.

**AFTER (`B″`, froid)** — rechargement complet, build `index-Cbfoui1p.js`
relu au `script[src]`, profil re-sélectionné. Nom toujours **9 caractères** au
serveur. Écran identique. `CSV` **383 o**, `DATEV` **364 o**, **identiques**.

**AFTER (`A″`, froid)** — restauration par `Backspace` / `Tab` :
`app:stammdaten` **v292**, nom **8 caractères** au champ, au miroir **et au
serveur après rechargement complet**. Écran identique. `CSV` **383 o**,
`DATEV` **364 o**, **identiques**.

**EXPECTED_CHANGES** — **aucun**. Le correctif `n°321` normalise les deux
portes de la carte : la ligne ne doit pas se scinder et les colonnes
résolues par `maByName` ne doivent pas retomber sur le nom.

**UNEXPECTED_CHANGES** — **aucun**, ni à l'écran, ni dans les deux fichiers,
ni dans le module `ln` (4 428 caractères identiques sous `B` et sous `A″`).

**CONTRÔLE DE NON-MUTISME** — pendant `B`, le `select` `selMa` du **même
écran** (69 options, bâti sur le même `sd.mitarbeiter`) portait
`value = "T14-MA-B "`, **9 caractères**. La divergence était donc bien dans
l'objet que lit l'export. ⚠ La **même** option rendait `text` à **8**
caractères : `option.text` écrase l'espace finale, `option.value` non.

**RESTAURATION** — faite **dans le même tick**, et **avant toute autre
mesure** après l'incident de transport (voir `SZENARIEN` § l.195 suite 3 ⑧).

**DÉRIVE HORS CAMPAGNE** — le tick précédent a fermé sur **v287**, celui-ci a
ouvert sur **v290** : trois écritures hors campagne, **nom non touché**.

---

## 21.08 (suite 4) — FLIP DU NOM DE `T4-MA-STORNO`, VUE DU SALARIÉ

**BEFORE** (`A`) — `app:stammdaten` **v292** · `T4-MA-STORNO` (id `74mhuf0`)
= `"T4-MA-STORNO"`, **12 car.**, `sprache = tr`, `tel = ""` · 69 Mitarbeiter.
Écran `Mitarbeiter-Ansicht ▸ Chat ▸ Schichten` : **1 345 / 1 143** car.,
**12 fils**, badge `Chat 15`, cloche **33**, `select.ma-lang` = `tr`.

**ACTION** — `Stammdaten`, champ du nom : `End` + `Espace`, relu à
`input.value` = **13**, `Tab`. Puis rechargement complet, puis
`Mitarbeiter-Ansicht` rouverte sur le même homme.

**AFTER** (`B`) — `app:stammdaten` **v293** · nom `"T4-MA-STORNO "`,
**13 car.**, vérifié **au miroir `spiegel:app:stammdaten` ET au serveur**.
`.ma-name` `textContent.length` = **13** (le flip atteint bien l'écran mesuré).

**EXPECTED_CHANGES** — le nom affiché dans l'en-tête gagne une espace
invisible. **Rien d'autre.**

**UNEXPECTED_CHANGES** — **AUCUN.** Aux trois temps `A`, `B`, `A″` :

| surface | `A` | `B` | `A″` |
|---|---|---|---|
| `Chat ▸ Schichten` (car. / sans blancs) | **1 345 / 1 143** | **1 345 / 1 143** | **1 345 / 1 143** |
| `Chat ▸ Disposition` | — *(non relevé)* | **2 837 / 2 445** | **2 837 / 2 445** |
| `Stunden` | — *(non relevé)* | **1 458 / 1 214** | **1 458 / 1 214** |
| badge `Chat` | **15** | **15** | **15** |
| cloche | **33** | **33** | **33** |
| `select.ma-lang` | **`tr`** | **`tr`** | **`tr`** |

**RESTAURATION** — `Backspace` + `Tab` dans le **même tick** → `app:stammdaten`
**v294**, nom **12 car.**, relu **au serveur depuis un onglet neuf après
démarrage à froid**. ⚠ Le transport MCP a lâché **pendant le `Tab`** ; la
lecture serveur depuis l'onglet neuf prouve que **l'écriture avait abouti
avant la coupure**. Restauration passée **AVANT toute autre mesure**.

**AUCUNE DÉRIVE HORS CAMPAGNE** — le tick précédent a fermé sur **v292**,
celui-ci a ouvert sur **v292**. Les trois écritures du tick
(292→293→294) sont **toutes les miennes**.

## 22.08 — `l.195` ⓒ : ASSEOIR ET FAIRE DESCENDRE UN HOMME, SOUS DEUX NOMS

**Corrélation** : `P-K195-20260822-001` (aucun objet créé ; objets touchés :
Fahrt `4443f0cc-ef4d-4866-b29e-3a5732fad762`, Mitarbeiter `3r9br6e`).

### DIFF 1 — `Einsteigen` sous nom canonique

**BEFORE** `state:fahrgemeinschaft` **v28** · Fahrt 08:00 `mitfahrer: []` ·
écran `4 PLATZ/PLÄTZE FREI` · `🧑‍🤝‍🧑 noch niemand` ·
`🧐 Nicht optimiert` = **3 cas / 639 car.** (`3 Personen in 2 Autos`,
`FÄHRT LEER`, `DOPPELT`).
**ACTION** `+ Mitfahrer` → `T14-MA-B` (`3r9br6e`) → `Einsteigen`.
**AFTER** **v29** · `mitfahrer: [{maId:"3r9br6e", name:"T14-MA-B"}]` ·
`3 PLATZ/PLÄTZE FREI` · `🧑‍🤝‍🧑 T14-MA-B` · bouton `↩ T14-MA-B` ·
bandeau **neuf** `🚫 Schicht findet nicht statt — T14-MA-B — nicht mehr
eingeplant. Fahrt neu ordnen.` · `🧐 Nicht optimiert` = **2 cas / 538 car.**
(`4 Personen in 2 Autos`, `DOPPELT`).
**EXPECTED_CHANGES** la place, le nom du passager, le bouton de descente, et
la disparition de `FÄHRT LEER` (la voiture n'est plus vide). Le bandeau `🚫`
est **juste** : `T14-MA-B` n'est pas planifié sur `T10-BAU-CONFIRM` ce jour-là.
**UNEXPECTED_CHANGES** **aucun**. `⚠ Probleme` (867) et `📊 Statistik` (658)
n'ont pas bougé d'un caractère ; `app:stammdaten` n'a pas été écrit.

### DIFF 2 — `Einsteigen` répété (NO-REENTRY), nom divergent

**BEFORE** **v29**, un passager. **ACTION** même homme, même voiture,
`Einsteigen`. **AFTER** **v29** — *aucune écriture*. Toast
`class="toast err"` : `Sitzt schon in diesem Auto.`
**EXPECTED_CHANGES** aucun. **UNEXPECTED_CHANGES** aucun. **La commande
répétée ne produit pas un second effet.**

### DIFF 3 — `Aussteigen`, puis `Einsteigen` sous nom divergent

**v29 → v30** (`mitfahrer: []`, `4 frei`, bandeau `🚫` disparu) →
**v30 → v31** (`mitfahrer: [{maId:"3r9br6e", name:"T14-MA-B "}]` — **9
caractères**). L'écran gagne exactement un caractère invisible :
`↩ T14-MA-B ` = **11** (contre 10), `🧑‍🤝‍🧑 T14-MA-B ` = **18** (contre 17),
bandeau à double espace. **Les quatre onglets de lecture : identiques au
caractère près.** **UNEXPECTED_CHANGES** aucun.

### DIFF 4 — Retour

**v31 → v32** (`mitfahrer: []`) et `app:stammdaten` **v297 → v298**
(nom à 8 car.). État final relu **au serveur, onglet neuf, à froid** :
identique à l'ouverture.

### § l.195 point ⓓ — charge hebdomadaire sous deux orthographes (22.08)

**BEFORE** — `plan:week:17.08-23.08.26` **v231** ; bloc 0 : cinq lignes de
personne **vides** ; en-tête de semaine `✓ 1/4 bestätigt · 22:30 h` ·
`🕒 45:00 h geplant · Lohn ≈ 256,75 €` ; `Monat & Statistik` août
`3 EINSÄTZE · 22:30 · 88,00 € · 2 AKTIVE · 0 DOPPEL`.

**ACTION** — deux frappes dans deux cellules `Gemeldet als` déjà vides :
Di ← `P-L195-WOCHE` (v233), Sa ← `P-L195-WOCHE ` (v233) ; puis contrôle
Sa ← `P-L195-WOCHE-X` (v234) ; puis retour Sa ← `P-L195-WOCHE ` (v235) ;
puis effacement des deux (v237).

**AFTER** — `v237`, bloc 0 de nouveau vide, en-tête **identique au caractère**
à l'état `BEFORE`.

**EXPECTED_CHANGES** — pendant le semis : en-tête `✓ 1/4` → **`✓ 1/5`** et
`🕒 45:00 h` → **`🕒 60:00 h`** (deux Schichten de 7:30 ajoutées) ; pastille
`Σ 15:00 h/W` sur les deux lignes ; une ligne neuve à la `Wochen-Übersicht`.
**Tous observés.**

**UNEXPECTED_CHANGES** — **AUCUN**. En particulier : `Lohn ≈ 256,75 €`
**immobile** aux trois états (le semis n'a pas de taux) ; `Monat & Statistik`
**inchangé** (le semis n'entre pas dans `wirk.zaehlt`) ; `app:stammdaten`
**v298 du début à la fin**.

---

## 22.08 — RETEST `P1` l.197 (`n°324`) : LE `Pflicht` D'UN TYPE `P-*`, ALLUMÉ PUIS ÉTEINT

Mutation transversale : une écriture dans le catalogue de la Verwaltung se lit
immédiatement dans la planification. On la mesure aux deux bouts, et on rentre.

**BEFORE (état A)** — `Administrator ▸ Dokumente & Scheine`, `index-tdP2rsjq.js`.

 · `DOKUMENTTYPEN — REGISTER (6)` :
   `🔒 Bahnarzt-Untersuchung · MEDIZINISCH · ⚠ Pflicht`
   `📄 Ausbildungs- & FIT-Zertifikate · PRÜFUNGSNACHWEIS · ⚠ Pflicht`
   `📄 Aufenthaltstitel · SCHEIN · ⚠ Pflicht`
   `📄 Arbeitserlaubnis · SCHEIN · ⚠ Pflicht`
   `📄 Prüfungsschein · SCHEIN · ·`
   `🔒 Psychologische Untersuchung · MEDIZINISCH · ⚠ Pflicht`
 · `WER IST NICHT PLANBAR (69)` — **cinq** motifs par homme.
 · Pont : `state:verwaltung` **v142** · `app:stammdaten` **v298**
   (`dokumentRegel = "auch_fehlend"`, **69** Mitarbeiter) ·
   `maDokumente` **17** · `schulungen` **1** · `kostenPositionen` **7** ·
   `psaArtikel` **0**.

**ACTION** — trois gestes d'écran, aucun appel de fonction depuis la console.
 ① `＋ Typ` → `P-N324-KETTE-PRUEFTYP` / `Sonstiges` / `Pflicht` **décoché** →
   `Speichern`. (Valeurs vérifiées au `input.value` et au `select.value` — la
   leçon « l'`innerText` ne prouve pas la valeur d'un formulaire », tenue.)
 ② **un clic sur le bouton `·`** de cette ligne — le geste `pflichtUmschalten`.
 ③ un second clic sur le même bouton, puis `🗑` → `OK, löschen`.

**AFTER (état B, entre ② et ③)**

 · `REGISTER (7)`, ligne `📄 P-N324-KETTE-PRUEFTYP · SONSTIGES · ⚠ Pflicht`.
 · `WER IST NICHT PLANBAR (69)` — **six** motifs par homme,
   `· P-N324-KETTE-PRUEFTYP (fehlt)` compté **69 fois**.
 · Matrice `DOKUMENTTYPEN` : **une colonne de plus**, `P-N324-KETTE-PRUEFTYP`.

**EXPECTED_CHANGES** — et ils sont **tous** arrivés :
 · la ligne du registre passe `·` → `⚠ Pflicht` (`n°75`) ;
 · chaque dossier incomplet gagne **un** motif, nommé, marqué `fehlt`
   (régime `auch_fehlend`, décision du 24.07) ;
 · la matrice gagne la colonne du type (« jede Spalte der Übersicht kommt von hier ») ;
 · le compte des bloqués **reste 69** : ils l'étaient déjà, un `Pflicht` de plus
   n'en bloque pas un de plus.

**UNEXPECTED_CHANGES** — **AUCUN**, et deux vérifications le disent plutôt qu'un
mot :
 · `📄 Prüfungsschein` est resté `·` alors que **deux** boutons `·` coexistaient
   à l'écran — le bon a été cliqué, et c'est vérifié, pas supposé ;
 · `T14-MA-B` ne porte que **cinq** motifs en état B (il possède un
   `Bahnarzt-Untersuchung` valable) : la liste est calculée **par personne**, et
   non collée à tout le monde. Un affichage global aurait produit six partout.
 · `app:stammdaten` **v298 non touché** — aucune règle de Proprietaire déplacée.

**RETOUR À A, MESURÉ**

 · après ③ : `REGISTER (6)` aux **six types d'origine**, mêmes catégories,
   mêmes `Pflicht` ; `WER IST NICHT PLANBAR (69)` de nouveau à **cinq** motifs ;
   `P-N324` : **0** occurrence sur la page ; `P-N324-KETTE-PRUEFTYP (fehlt)` :
   **0** occurrence.
 · Pont : `state:verwaltung` **v146** (quatre écritures : créer, allumer,
   éteindre, supprimer) au **contenu identique** ; `maDokumente` **17**,
   `schulungen` **1**, `kostenPositionen` **7**, `psaArtikel` **0** — tous
   inchangés ; `app:stammdaten` **v298**.

**CE QUE LE NUMÉRO DE VERSION DIT, ET QU'ON N'ARRONDIT PAS** : `v142 → v146`.
Le tick **a écrit quatre fois en production**. Les quatre portent sur le seul
objet `P-*`, et l'état final est identique à l'état initial **champ par champ**.
Une version qui bouge sans que rien ne change est le prix normal d'un
différentiel joué à l'écran ; ce qui ne serait pas normal, c'est de ne pas le
dire.

**INVARIANTS** : `STATUS` et `IDENTITY` levés (voir `INVARIANTS`). `MONEY`,
`TIME` et `MATERIAL` **hors périmètre et immobiles** — aucun calcul de montant,
d'heure ou de stock n'a été touché, et aucune de leurs clés n'a bougé.


## 22.08 — RETEST `P2` l.201 : UN TICK QUI N'ÉCRIT RIEN, ET QUI LE PROUVE AU RÉSEAU

**BEFORE** — `app:stammdaten` **v298** · `state:verwaltung` **v146** (relus au pont `window.storage.get`, profil Administrator, avant tout geste).
**ACTION** — sélection du profil, ouverture du `Wochenplan`, **onze** semaines parcourues au sélecteur réel, deux Kästen ouverts (`P-TEST17-STORNO`, `T18-BAU-KRANK`), panneau `🧠 Assistent` du mercredi **ouvert puis refermé dans le même geste**.
**AFTER** — `app:stammdaten` **v298** · `state:verwaltung` **v146**. **Identiques.**
**EXPECTED_CHANGES** — aucun : la ligne l.201 demandait une **mesure**, pas une mutation.
**UNEXPECTED_CHANGES** — **aucun**, et ce n'est pas déduit des versions seules : le vidage réseau du tick porte **3 283 requêtes non statiques**, dont **3 283 `GET`** et **0** `POST`/`PATCH`/`PUT`/`DELETE`. Une version inchangée peut cacher une écriture idempotente ; **zéro verbe d'écriture** ne le peut pas.

### DIFF A/B — LA PASTILLE DE PRÉPARATION, PRÉSENTE PUIS ABSENTE (même semaine, même écran, même instant)

| | Kasten · jour | hommes nommés | `.wchip ⚙` | ce que dit l'en-tête |
|---|---|---|---|---|
| **A** | `P-TEST17-STORNO` · **Mittwoch 19.08** | 2 (`T4-MA-STORNO`, `T14-MA-B`) | **présent** — `⚙ 60% · KRITISCH` | `⚙ 60% · KRITISCH` · `✔ NICHT ABSCHLIESSBAR` · `👥 Team vom Vortag` · `🧠 Assistent: 0 · ⛔ 69` |
| **A′** | `P-TEST17-STORNO` · **Donnerstag 20.08** | les **mêmes** 2 | **présent** — `⚙ 64% · KRITISCH` | … · `🧠 Assistent: 0 · ⛔ 67` |
| **B** | `T18-BAU-KRANK` · **Dienstag 18.08** (08:00-16:00, 3 lignes `(offen)`) | **0** | **ABSENT** (`chips: []`) | `👥 Team vom Vortag` · `🧠 Assistent: 0 · ⛔ 69` |
| **B′** | `T18-BAU-KRANK` · **Samstag 22.08** (07:00-15:00) | **0** | **ABSENT** | `👥 Team vom Vortag` · `🧠 Assistent: 0 · ⛔ 69` |

**Ce que le différentiel montre** : la Schicht la **moins** prête de la semaine est la **seule** sans indicateur de préparation. La garde `App.jsx` l.3209 coupe avant le calcul, alors que `bereitschaft.js` l.46-50 avait écrit le contrôle « niemand eingeplant » **exprès pour ce cas**. Consigné en `RESERVE` (ligne neuve de la file), **non corrigé** : le correctif serait invérifiable tant que la porte écarte les 69.

### TITLE RELU À L'ATTRIBUT — `⚙ 60% · KRITISCH`, MERCREDI

```
• T4-MA-STORNO: Bahnarzt-Untersuchung (fehlt), Ausbildungs- & FIT-Zertifikate (fehlt), Aufenthaltstitel (fehlt), Arbeitserlaubnis (fehlt), Psychologische Untersuchung (fehlt) · T14-MA-B: Ausbildungs- & FIT-Zertifikate (fehlt), Aufenthaltstitel (fehlt), Arbeitserlaubnis (fehlt), Psychologische Untersuchung (fehlt)
• T4-MA-STORNO: Schuldfrage offen: P-TEST31 Schuldfrage-Probe (P-TEST31-BAUSTELLE) · T4-MA-STORNO: Schuldfrage offen: P-TEST31 Vorfall (Test): genannt, nicht verurteilt (P-TEST31-NOMMER) → Schuldfrage in Notation & Stellungnahme entscheiden
• kein Fahrer mit einsetzbarem Fahrzeug
• 0 ohne Unterkunft, 1 Adresse prüfen → 12 freie Plätze in aktiven Unterkünften
• 1 Material-Position(en) mit Problem
```

**Deux lignes portent leur `→`, trois n'en portent pas.** C'est ce contraste, dans le même `title`, qui rend l'omission **lisible** au lieu de la rendre trompeuse : le lecteur voit qu'une solution existe ici et pas là. La ligne `kein Fahrer` n'en portera **jamais** — `fahrerKandidaten` n'est pas passé (arête morte ③).

---

## TEST 64 — ANNULATION D'UNE SORTIE (22.08, profil Materialwirtschaft)

**BEFORE** — `P-TEST40-Kegel` (`M-DAFD86`), profil Materialwirtschaft,
`index-tdP2rsjq.js` :
`6 im Lager · 4 draußen` · `Bestand gesamt: 10` · KPI `ARTIKEL DRAUSSEN 1 /
BAUSTELLEN 2 / MENGE DRAUSSEN 4 / ÜBERFÄLLIG 0` · `ECHTZEIT-ÜBERSICHT (30)` ·
`JOURNAL — MATERIALBEWEGUNGEN (117)` · `VORSCHLÄGE DES RADARS (0)` ·
deux positions ouvertes : `T12-A · 1 · seit 21.08.2026 · T4-MA-STORNO` (cible)
et `T12-C · 3 · seit 20.08.2026 · Alex Nguefack` (témoin).

**ACTION 1** — `✕ Ganze Position stornieren` sur `T12-A`, motif
`P-K64-20260822-001 Baustelle T12-A storniert - Material nie abgeholt`.

**AFTER 1** :
`7 im Lager · 3 draußen` · `gesamt 10` · KPI `1 / 1 / 3 / 0` ·
`ECHTZEIT (29)` · `JOURNAL (118)` · position `T12-C` **identique** ·
position `T12-A` **absente**.

**EXPECTED_CHANGES** — tous constatés :
`im Lager +1` · `draußen −1` · `BAUSTELLEN MIT MATERIAL −1` · `ECHTZEIT −1`
(la ligne `T12-A · 1 · ZUGEWIESEN` sort de la vue live) · `JOURNAL +1` (la
compensation) · l'Ausgabe d'origine passe à `wchip red :: storniert` au Journal
et à `storniert` en colonne STATUS du `Verlauf` · la ligne Lager de l'aperçu
passe de `6 · Ausgabe · 21.08.2026 · IM LAGER` à `7 · Rückgabe · 22.08.2026 ·
ZURÜCK IM LAGER`.

**UNEXPECTED_CHANGES** — **un seul, et il n'est pas applicatif** : la ligne de
plan (Mosaik) `P-TEST40-Kegel · 0 · T12-A · 15.02.2027` a changé de porteur et
de statut, `T4-MA-STORNO / BEI MITARBEITER` → `Lager / IM LAGER`. C'est
`materialPlanStatus` qui relit l'état réel du magasin pour une cellule de plan à
menge 0 — **conséquence correcte et attendue** du retour au stock, notée ici
parce qu'une valeur a bougé sur une ligne que le geste ne visait pas.

**ACTION 2** (réparation de la dette, même tick) — `➡ Materialausgabe starten` :
`T12-A` / `1` / `direkt` / `T4-MA-STORNO` / `einsatzbereit`, notiz
`P-RETEST-L7-20260822-001 …`.

**AFTER 2 = ÉTAT A** : `6 im Lager · 4 draußen` · `gesamt 10` ·
KPI `1 / 2 / 4 / 0` · `ECHTZEIT (30)` · `VORSCHLÄGE (0)` · position `T12-C`
toujours identique · position `T12-A` de retour, `seit 22.08.2026` (la seule
valeur qui ne revient pas, et elle est écrite partout).

**ÉCRITURES** — 7 `PATCH`, zéro `POST`/`PUT`/`DELETE`, 2 514 `GET`,
2 521 × `[200]`, zéro 4xx/5xx :
`state:dispoprofiles` v3484 (changement de profil) ·
`state:material` v178 (Storno) · `state:eventlog_archiv` v285 ·
`state:eventlog` v874 · `state:notifv2` v994 ·
`state:material` v179 (re-semis) · `state:notifv2` v995.
Verrou optimiste **sans trou** : `state:material` 178 → 179 → 180.

---

## TEST 65 · 22.08.2026 · `P-K65-20260822-001` — deux mutations, état complet avant/après

Build `index-tdP2rsjq.js`, profil Materialwirtschaft. Article `SH2 Scheibe`
(`M-CHEIBE`, `Bestand gesamt: 37`).

### MUTATION 1 — SEMER LA REMISE `depot`

**BEFORE**

```
SH2 Scheibe .................. 37 im Lager · 0 draußen · gesamt 37
P-TEST40-Kegel ............... 6 im Lager · 4 draußen
KPI (artikel/baustellen/menge/überfällig) ... 1 / 2 / 4 / 0
ECHTZEIT-ÜBERSICHT ........... (30)   dont 0 ligne UNTERWEGS
JOURNAL ...................... (119)
boutons ⚠ Nicht angekommen ... 0
cloche (button.nbell) ........ 11
state:material ............... v180
```

**ACTION** — `➡ Materialausgabe starten` · T12-D-APRES · 2 · `depot` ·
T4-MA-STORNO · einsatzbereit · photo de l'Ablageort · notiz `P-K65-20260822-001`.

**AFTER**

```
SH2 Scheibe .................. 35 im Lager · 2 draußen · gesamt 37
KPI .......................... 2 / 3 / 6 / 0
ECHTZEIT-ÜBERSICHT ........... (31)  dont 1 ligne UNTERWEGS (la mienne)
JOURNAL ...................... (120)
boutons ⚠ Nicht angekommen ... 1
```

**EXPECTED_CHANGES** — stock de l'article −2 en Lager / +2 dehors ; une Baustelle
et un article de plus aux KPI ; une ligne de plus au Journal et à l'ECHTZEIT ;
le geste `⚠ Nicht angekommen` devient offert.

**UNEXPECTED_CHANGES** — **aucun**, avec deux vérifications explicites :
`P-TEST40-Kegel` reste `6 im Lager · 4 draußen` (immobile), et `gesamt` de
`SH2 Scheibe` reste **37**.

**Écritures** : `POST app_state [201]` (clé neuve `file:<id>` — la photo),
`PATCH state:fileindex v27`, `PATCH state:material v180`,
`PATCH state:notifv2 v996`.

### MUTATION 2 — DÉCLARER LA REMISE ÉCHOUÉE

**BEFORE** = AFTER de la mutation 1.

**ACTION** — `🕓 Journal › ⚠ Nicht angekommen`, motif
« P-K65-20260822-001 Lieferung nie am Ablageort angekommen - Baustelle meldet
leere Ablage ». Deux refus préalables mesurés à l'attribut (`""` et `"   "`,
bouton `disabled: true`) **sans aucune écriture**.

**AFTER**

```
SH2 Scheibe .................. 37 im Lager · gesamt 37
KPI .......................... 1 / 2 / 4 / 0        ← identique à l'état A
ECHTZEIT-ÜBERSICHT ........... (30)  dont 0 UNTERWEGS ← identique à l'état A
JOURNAL ...................... (121)                  ← +1 exactement
boutons ⚠ Nicht angekommen ... 0
cloche ....................... 11                     ← INCHANGÉE
state:material ............... v182
```

**EXPECTED_CHANGES** — +2 au Lager ; l'Ausgabe marquée `fehlgeschlagen` (chip
rouge + `title` portant motif et auteur) ; une compensation
`Fehlschlag-Rückbuchung` datée/motivée/signée ; KPI et ECHTZEIT rendus à l'état
A ; le geste retiré.

**UNEXPECTED_CHANGES** — **aucun sur les surfaces métier**. Une observation
factuelle, hors clause : **la cloche ne bouge pas** (11 → 11) et le Fehlschlag
n'apparaît nulle part au centre de notifications, alors que `state:notifv2` a
bien été patché (v997). Lu au code : `fehlschlagVerbuchen` n'appelle jamais
`materialMelden(...)` — le patch `notifv2` du tick n'est donc pas la
notification de l'échec. L'énoncé n'en demande pas ; consigné en file `P3`,
rendu à Proprietaire, **non tranché**.

**Écritures** : `PATCH state:material v181`, `PATCH state:eventlog_archiv v286`,
`PATCH state:eventlog v875`, `PATCH state:notifv2 v997`.

### SOL, APRÈS RECHARGEMENT COMPLET DE LA PAGE

`KPI 1/2/4/0` · `ECHTZEIT (30)` · `SH2 Scheibe 37 · ZURÜCK IM LAGER` ·
`UNTERWEGS 0` · `⚠ Nicht angekommen 0` · `VORSCHLÄGE DES RADARS (0)` ·
semis `P-RETEST-L7-20260822-001` (T12-A · 1 · ZUGEWIESEN) et témoin des 7 jours
(T12-C · 3 · Alex Nguefack · ZUGEWIESEN) **intacts**.
**171 appels `/rest/v1/`, tous `GET`, tous `[200]` : zéro écriture pendant la
vérification.**

## TEST 66 — diffs d'état, 22.08.2026 (`P-K66-20260822-001`)

**BEFORE** — bannière `(3)` / « 2 handeln » · `VORSCHLÄGE` `(0)` ·
`25 / 4 / 0 / 600,00 €` · `NACHBESTELL-RADAR (0)` · `RÜCKGABE-RADAR (0)` ·
`ECHTZEIT (30)` · `RÜCKGABEN OFFEN (2)` · `ÜBERFÄLLIG 0` · Verlauf `134`
(dérivé : `136` mesuré avec mes deux premières positions déjà posées).

**ACTION** — 3 positions de plan posées sur `P-TEST66-STORNO · Mi 26.08.26`,
Tagesstatus → `Storniert` avec motif ; article `P-TEST66-NACHBESTELL`
(Bestand 2 → 0 → 5, Mindest 5) ; Ausgabe QR `SH2 Scheibe · 2` →
`P-TEST17-STORNO` puis Rückgabe ; retrait d'une position par la bannière ;
suppression de la Baustelle puis de l'article.

**AFTER (état B, avant le sol rendu)** — bannière `(6)` / « 3 handeln » +
sous-ligne `120,00 €` · `VORSCHLÄGE (0)` puis `(1)` selon le radar armé ·
`26 / 6 / 1 / 600,00 €` au plus fort · `NACHBESTELL-RADAR (1)` ·
`RÜCKGABE-RADAR (1)` · `ÜBERFÄLLIG 1`.

**EXPECTED_CHANGES** — tous ceux ci-dessus, chacun tracé à sa cause.

**UNEXPECTED_CHANGES** — **AUCUN**. Les deux objets armés de la campagne
(`P-RETEST-L7-20260822-001` et le témoin des 7 jours) re-mesurés **intacts** ;
`LAGERWERT` immobile à `600,00 €` malgré l'annonce des 120,00 € ; console
`error` `all:true` **0/0** ; **6 994 `/rest/v1/` toutes `[200]`**, zéro
`POST`/`PUT`/`DELETE` ; verrous sans trou (`plan:week` 16→33,
`state:material` 182→188).

**RESTAURÉ ET RE-MESURÉ APRÈS RECHARGEMENT COMPLET** — toutes les valeurs
`BEFORE` retrouvées, `ECHTZEIT (30)`, aucune occurrence de `P-TEST66` ;
**521 `GET`, zéro écriture** pendant la vérification.

---

---

## TEST 67 — Unterkunft créée, configurée, puis rendue (22.08.2026)

Corrélation `P-K67-20260822-001` · profil `🏠 Unterkunft` · build `index-tdP2rsjq.js`

### BEFORE (état A, mesuré avant toute écriture)
· `UNTERKÜNFTE (4)` · `KAPAZITÄT GESAMT 1/14 · 13 frei` · `7.14 % genutzt · 92.86 % leer (heute)`
· `MIETE GESAMT / MONAT 2300,00 €` · `LEERSTAND 2300,00 €` · `VERTRÄGE: FRIST IM BLICK 1`
· `OPTIMIERUNG (7)` · `KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (8)`
· Colonne 🏠, quatre cellules lues à `select.value` : Mi 19.08 `T4-MA-STORNO` = `""` · `T14-MA-B` = `d7428ccb-…` (`P-TEST51-LEER-OHNE-BAUSTELLE`) ; Do 20.08 `T4-MA-STORNO` = `""` · `T14-MA-B` = `23cf259e-…` (`P-TEST51-TEILBELEGT`) · `nOpts = 5`

### ACTION (six actes métier, six écritures)
① créer `P-TEST67-UNTERKUNFT` (Haus, `Wredestr. 20, 67059 Ludwigshafen`, `P-TEST17-STORNO`, 3 places, 600 €/mois, contrat `2026-08-01 → 2026-09-30`) ② einquartieren `T4-MA-STORNO` `2026-08-20 → 2026-08-23` ③ verser `250,00 €` ④ verser `350,00 €` ⑤ `VON` → `2026-08-19` ⑥ `VON` → `2026-08-20`

### AFTER (état B)
· `UNTERKÜNFTE (5)` · `KAPAZITÄT GESAMT 2/17 · 15 frei` · `11.76 % genutzt · 88.24 % leer`
· `MIETE GESAMT / MONAT 2900,00 €` · `VERTRÄGE: FRIST IM BLICK 2` · `OPTIMIERUNG (13)`
· Carte : `1/3 BELEGT` · `🛏 2 Plätze frei` · `2026-08 · SOLL 600,00 € · BEZAHLT 600,00 € · BEZAHLT`
· Colonne 🏠 : Do 20.08 `T4-MA-STORNO` = `7421534e-3d40-4b2f-9cb4-6465cdb78a6b` (`P-TEST67-UNTERKUNFT`) · `nOpts = 6`

### EXPECTED_CHANGES — tous survenus, tous chiffrés
· capacité **+3** et têtes **+1** → `1/14 → 2/17`, et `2/17 = 11.7647 %` arrondi à `11.76 %` : le pourcentage **se recalcule**, il n'est pas copié
· loyer **+600,00 € exactement** ; `FRIST IM BLICK` **+1** (contrat finissant le 30.09) ; `OPTIMIERUNG` (7)→(13)
· `250 + 350 = 600` au centime, chip `MIETE OFFEN` **600 → 350 → néant**, deux versements **conservés séparément et datés**
· colonne 🏠 : **le jour couvert seulement** s'allume ; l'option apparaît dans les quatre `select` (**5 → 6**)

### UNEXPECTED_CHANGES — **AUCUN**, et la vérification est nominative
· `T14-MA-B`, **même Kasten, mêmes deux jours** : `LEER-OHNE-BAUSTELLE` (Mi) et `TEILBELEGT` (Do) **immobiles sur les quatre états** — mes six écritures ne les ont pas effleurées
· `🏠 P-TEST49-Unterkunft`, maison où `T4-MA-STORNO` **est réellement inscrit** (2027) : présente dans les options des quatre cellules, **jamais sélectionnée**
· Mi 19.08 reste `—` en état B alors que le Kasten court **Mi→Do** : aucun débordement de l'occupation sur le Kasten
· **console `error` `all:true` : 0/0** · **3 283 `/rest/v1/` : 3 263 `GET` · 20 `PATCH` · ZÉRO `POST`/`PUT`/`DELETE`**, **3 283 × `[200]`**, zéro 4xx/5xx
· les 20 écritures se nomment : **6 `state:unterkunft`** (mes six actes, un pour un), **6 `eventlog` + 6 `eventlog_archiv`**, 1 `notifv2`, 1 `dispoprofiles`

### RESTORE (A′, après suppression **et rechargement complet de la page**)
`UNTERKÜNFTE (4)` · `1/14 · 13 frei · 7.14 % · 92.86 %` · `MIETE 2300,00 €` · `LEERSTAND 2300,00 €` · `FRIST 1` · `OPTIMIERUNG (7)` · `FRISTEN (8)` · **zéro `P-TEST67` nulle part**
Colonne 🏠 revenue **cellule par cellule** à l'état A, et **`nOpts` retombé 6 → 5** : aucune référence orpheline.
Pendant tout le balayage de vérification : **277 `GET`, tous `[200]`, ZÉRO écriture**.

### CE QUI N'A PAS ÉTÉ APPROCHÉ
Les deux objets armés de la campagne vivent sur `P-TEST40-Kegel` (matériel) : `P-RETEST-L7-20260822-001` (rendre après le **29.08**) et le témoin des sept jours `T12-C · 3 · Alex Nguefack` (**27.08 12:44**). Ce tick n'a touché que `state:unterkunft` — ils sont intacts **par construction**, pas par chance.

## TEST 68 — STATE-DIFF · le déplacement et son retour

**BEFORE (A)** — Kasten `P-TEST68-A`, Sa 29.08 · occupant `P-TEST68-MANN` ·
logement `P-TEST68-HAUS` (🏗 `P-TEST68-A`) · occupation `29.08 → 29.08`.
Cellule 🏠 : `select.value = ca8ebec0-…`, `title` **sans `⚠`**, **aucun chip**,
bordure par défaut.

**ACTION 1** — `edp-del ×` dans le Kasten `P-TEST68-A`, puis `+ Mitarbeiter` et
saisie du nom dans le Kasten `P-TEST68-B` du **même jour**.

**AFTER (B)** — cellule 🏠 : `select.value` **inchangé** (`ca8ebec0-…`) ;
`title` **+ `⚠ Unterkunft gehört zu einer anderen Baustelle`** ; chip
**`⚠ P-TEST68-A`** apparu ; bordure **`rgb(176,137,60)`**.

**EXPECTED_CHANGES** : le signal apparaît, l'affectation ne change pas d'elle-même.
**UNEXPECTED_CHANGES** : **aucun**. Le module est relu : occupations
**identiques**, `MIETE GESAMT` **identique**.

**ACTION 2 (C)** — SETZEN `select` 🏠 = `P-TEST68-HAUS2`.

**AFTER (C)** — plan : `select.value = bee0c432-…`, chip **`null`**, bordure
**`rgb(62,122,76)`**, `title` `… Baustelle: P-TEST68-B` sans `⚠`, toast
`Unterkunft gesetzt ✓`. Module : `P-TEST68-HAUS` **perd toute ligne
d'occupant**, `P-TEST68-HAUS2` **gagne** `P-TEST68-MANN · 2026-08-29 →
2026-08-29`. **EXPECTED_CHANGES** : exactement (45bis). **UNEXPECTED_CHANGES** :
**aucune** — les quatre occupations réelles des maisons de campagne sont relues
**date pour date, inchangées**.

**ACTION 3 (A′)** — l'homme est ramené dans le Kasten `P-TEST68-A`.

**AFTER (A′)** — chip **`⚠ P-TEST68-B`** : le signal **change de nom** parce que
le fait a changé. Bordure ambre à nouveau. *(État transitoire honnêtement
noté : l'homme était alors dans les deux Kästen — l'application l'a signalé,
`Doppel: 2×` et `⚠ >10h` sur `Σ 15:00 h/W`.)*

**RESTAURATION** — les deux Kästen et les deux Unterkünfte supprimés ;
rechargement complet ; `KW 34` identique cellule pour cellule, `KW 35` Mi→So
vides, `UNTERKÜNFTE (4)`, `1/14 · 13 frei`, `2300,00 €`, `FRIST 1`,
`OPTIMIERUNG (7)`, `FRISTEN (8)`, `Unterkunft-Fälle 0 · 3× nicht beurteilbar`.
Console `error` `all:true` **0/0** ; balayage **301 `/rest/v1/`, 301 `GET`,
301 × `[200]`, zéro écriture**.

---

---

## 22.08 · RETEST `P1` / défaut `n°326` — la dernière Schicht et la Baustelle entière

### STATE-DIFFS

**BEFORE** — `KW 35` : `T19-BAU-URLAUB` (Mo sans horaire, Di `08:00-16:00`) +
`P-RETEST-KORB` Do 27.08 + `P-RETEST-KORB` Fr 28.08. `KW 53` :
`P-TEST22-JAHRESWECHSEL` (Mo, Mi, Fr) + `P-RETEST-KORB` Sa 02.01.27.
`🕒 0:00 h geplant · Lohn ≈ 0,00 €`.

**ACTION** — un seul clic sur le `×` de la carte du **Do 27.08**, puis `LÖSCHEN`
+ `OK, löschen`.

**AFTER** — `KW 35` : `T19-BAU-URLAUB` seul, Mo + Di, **inchangé**. `KW 53` :
`P-TEST22-JAHRESWECHSEL` seul, Mo + Mi + Fr, **inchangé**. `P-RETEST-KORB` :
**0 occurrence**. `🕒 0:00 h geplant · Lohn ≈ 0,00 €`, **inchangé**.

**EXPECTED_CHANGES** — la carte cliquée disparaît.
**UNEXPECTED_CHANGES** — **DEUX autres Kästen ont disparu, dont un dans une
semaine que l'écran du geste n'affichait pas.** C'est l'écart qui fonde le
`n°326`. Aucun autre changement inattendu : les deux Baustellen voisines, les
compteurs d'heures et de Lohn sont relus identiques après rechargement complet.


---

## TEST 69 — 22.08 · DIFFÉRENTIEL DU `n°327`, quatre états sur le même écran

Corrélation `P-K69-20260822-001`. Terrain **entièrement fabriqué** :
`P-TEST69-VERTRAG`, 2 places, aucun loyer de fiche. **Le SOLL de chaque état a
été calculé AVANT la mesure**, à partir de la règle du module
(`leerstand = loyer × (1 − nuits-places ÷ (capacité × nuits du mois))`,
août = 31 nuits).

### BEFORE (A) — après le correctif, avant tout geste
```
KAPAZITÄT GESAMT                 1/16 · 15 frei · 6.25 % genutzt · 93.75 % leer
MIETE GESAMT / MONAT             2300,00 €   ·  71,88 € pro Mitarbeiter und Nacht
LEERSTAND (BEZAHLT, UNBEWOHNT)   2043,55 €
VERTRÄGE: FRIST IM BLICK         1
```
`2043,55 = 793,55` (une nuit occupée sur 4 places) `+ 500,00` (jamais occupée)
`+ 750,00` (un homme tout le mois sur 4 places). `71,88 = 2300 ÷ 32 nuits`.

### ACTION 1 → (B₁) contrat `P-TEST69-VERMIETER-2`, 700 €/mois, maison VIDE
**ATTENDU** `LEERSTAND = 2043,55 + 700,00 = 2743,55 €`
```
MIETE GESAMT / MONAT             3000,00 €   ·  93,75 € pro Mitarbeiter und Nacht
LEERSTAND (BEZAHLT, UNBEWOHNT)   2743,55 €        ✔ conforme
KAPAZITÄT GESAMT                 1/16
```
`93,75 = 3000 ÷ 32`. **EXPECTED_CHANGES** : +700 au loyer total, +700 au
Leerstand (personne n'y dort), le €/nuit monte à loyer constant de nuits.
**UNEXPECTED_CHANGES** : aucun.

### ACTION 2 → (B₂) un homme logé **10 nuits** (22.08 → 31.08) sur 2 places
**ATTENDU** `part utilisée = 700 × 10/(2×31) = 112,90 €` donc
`LEERSTAND = 2043,55 + 587,10 = 2630,65 €` et `KAPAZITÄT 2/16`
```
KAPAZITÄT GESAMT                 2/16 · 14 frei · 12.5 % genutzt · 87.5 % leer
MIETE GESAMT / MONAT             3000,00 €   ·  71,43 € pro Mitarbeiter und Nacht
LEERSTAND (BEZAHLT, UNBEWOHNT)   2630,65 €        ✔ conforme
```
`71,43 = 3000 ÷ 42 nuits` (32 + 10). **EXPECTED_CHANGES** : la vacance baisse
de `112,90 €`, la capacité gagne une tête, le €/nuit baisse.
**UNEXPECTED_CHANGES** : aucun. **C'EST LA MESURE QUI DÉCIDE** : avant le
correctif, ce geste ne bougeait **aucun** des deux chiffres d'argent.

### ACTION 3 → (A′) contrat terminé par sa boîte, puis maison mise `Beendet`
**ATTENDU** retour exact à l'état A, capacité revenue à `1/14` (les 2 places de
la maison sortent du parc actif)
```
KAPAZITÄT GESAMT                 1/14 · 13 frei · 7.14 % genutzt · 92.86 % leer
MIETE GESAMT / MONAT             2300,00 €   ·  71,88 € pro Mitarbeiter und Nacht
LEERSTAND (BEZAHLT, UNBEWOHNT)   2043,55 €        ✔ conforme
VERTRÄGE: FRIST IM BLICK         1               ✔ (était 2 pendant B)
OPTIMIERUNG                      (7)             ✔ le compte du boot
```
**UNEXPECTED_CHANGES** : **deux lignes neuves et VOULUES** au panneau de
gaspillage — `TEILBEZAHLT · P-TEST69-VERTRAG · 2026-07: 400,00 € offen` et
`ÜBERFÄLLIG · P-TEST69-VERTRAG · 2026-08: 700,00 € offen`. Ce ne sont pas des
résidus : ce sont les **dettes du contrat terminé**, et leur présence est la
preuve de la clause « il se termine et **reste lisible** ». Elles sont
enregistrées comme objets `P-*` dans `TEST-DATA`.

### DIFFÉRENTIEL DU `n°328`, dans la même corrélation
**AVANT** (`index-Bc7UpOiu.js`) : `Vertrag beenden? · 3a50c3f4-b32e-4989-8c41-c8c22f11fd6d`
**APRÈS** (`index-CyWAOw5y.js`) : `Vertrag beenden? · P-TEST69-VERTRAG · P-TEST69-VERMIETER-2`
**ET LA PROMESSE EST TENUE** : le contrat nommé est passé `BEENDET · 📆
2026-08-01 → 2026-08-22`, son voisin homonyme de maison
(`· P-TEST69-VERMIETER`) est resté **intact**, avec ses propres dates et sa
table de paiements complète. `VERTRÄGE (6)` — **rien de supprimé**.

---

## TEST 70 · `P-K70-20260822-001` — SUPPRESSION D'UN VÉHICULE AVEC CASCADE ANNONCÉE

**BEFORE** (relevé à l'écran, avant le geste, chaque nombre lu sur sa page)

| écran | valeur |
|---|---|
| `FUHRPARK — FAHRZEUGE` | **45** (dont `P-TEST70-FZ`) |
| `WAS DER FUHRPARK UNNÖTIG KOSTET` | **(1)** — « P-TEST70-FZ: **467,50 €/Monat** ohne gefahrene Kilometer → stilllegen, abgeben oder umsetzen » |
| `ZUORDNUNG — AUTO ↔ MITARBEITER` | **45** · `P-TEST70-FZ` porte `🕓 Historie (1)` |
| `EREIGNISSE` | **(2)** · `Kosten gesamt: 120,00 €` |
| `KFZ-KOSTEN` | **(1)** · `GESAMT 347,50 €` |
| `FAHRZEUGVERSICHERUNG` | **(33)** · `GESAMTE VERSICHERUNGSBEITRÄGE 14 579,54 €` |
| `TÜV FÄLLIG / DEMNÄCHST` · `ALLE TÜV-TERMINE` · `WARTUNGEN` | **5** · **21** · **2** |
| `ÜBERGABE / RÜCKGABE JE FAHRZEUG` | **45** · **5** cartes `rot` |

**ACTION** — `🗑 Löschen` sur `P-TEST70-FZ`, boîte de confirmation à mot
(`LÖSCHEN`), `OK, löschen`.

**EXPECTED_CHANGES** (Soll calculé AVANT le geste, à partir de l'annonce de la
boîte : « Zuordnungen, Ereignisse, Kosten und Versicherungen »)

44 véhicules · 44 Zuordnungen · 0 Ereignis à 0,00 € · 0 Kfz-Kosten à 0,00 € ·
32 Versicherungen à **14 579,54 − 88,40 = 14 491,14 €** · TÜV 4/20/0 ·
Übergabe 44 avec 4 rouges · le panneau « UNNÖTIG » disparaît avec son unique
entrée.

**AFTER** (mesuré, un écran après l'autre)

Toutes les valeurs attendues, **sans exception** :
`FAHRZEUGE (44)` · `ZUORDNUNG (44)` · `EREIGNISSE (0)` + `0,00 €` ·
`KFZ-KOSTEN (0)` + `GESAMT 0,00 €` · `FAHRZEUGVERSICHERUNG (32)` +
**`14 491,14 €`** · `TÜV FÄLLIG (4)` · `ALLE TÜV-TERMINE (20)` ·
`WARTUNGEN & TÜV-EREIGNISSE (0)` · `ÜBERGABE / RÜCKGABE (44)` avec **4** cartes
rouges · deux sections seulement sur la Fahrzeugliste.

**UNEXPECTED_CHANGES** — **AUCUN.**

Preuves que rien d'autre n'a bougé :
- `DA-AB 1100` conserve `👤 T4-MA-STORNO · seit 16.08.26` ;
- la distribution TÜV du parc revient **exactement** au relevé d'ouverture
  (16 vert / 0 orange / 4 rouge / 24 sans date), **les mêmes quatre rouges,
  aux mêmes dates** ;
- `FÜHRERSCHEIN-DATENBANK (5/69)` inchangé — aucun permis écrit de tout le tick ;
- réseau `/rest/v1/` : **zéro `DELETE`**, **une seule** écriture
  `PATCH app_state?key=eq.state%3Afuhrpark&version=eq.179` → `[200]`. Toute la
  cascade tient dans **une** écriture, avec verrou optimiste sur la version.
  Les deux autres `PATCH` du tick portent sur `state:notifv2` (la cloche).
- console `error`, `all:true` : **0 erreur / 0 avertissement**.

**INVARIANTS TOUCHÉS** — `MONEY` : 14 579,54 → 14 491,14 = −88,40 €, soit
exactement le contrat supprimé ; aucun euro perdu ailleurs, aucun inventé.
`IDENTITY` : le véhicule et tout ce que l'annonce nommait partent ensemble ;
les 44 autres identités sont intactes. `STATUS` : aucun objet ne reste actif
d'un côté et supprimé de l'autre **parmi les quatre collections annoncées** —
la réserve `P2` dit ce qui n'a pas été vérifié (`protokolle`, `dokumente`).

---

## STATE-DIFFS — TEST 71 · `P-K71-20260822-001`

**BEFORE** — `FAHRZEUGE (44)` · `FÜHRERSCHEIN-DATENBANK (5/69)` · magasin des
permis = 5 clés (4 orphelines) · `T4-MA-STORNO` = `P-TEST17-FS-0001 · B ·
2028-12-31 · GÜLTIG` · `state:fuhrpark` version **194**.

**ACTION** — création de `P-TEST71-FZ` ; 4 états du permis joués (2 écritures
de permis + 1 restauration) ; 6 gestes de Zuordnung (3 refusés, 3 aboutis) ;
suppression de `P-TEST71-FZ`.

**AFTER** — `FAHRZEUGE (44)` · `FÜHRERSCHEIN-DATENBANK (1/69)` (le chiffre a
changé parce que **le correctif** a changé, pas la donnée : le magasin porte
toujours ses **5** clés) · `T4-MA-STORNO` = `P-TEST17-FS-0001 · B · 2028-12-31
· GÜLTIG` · `state:fuhrpark` version **196**.

**EXPECTED_CHANGES** — aucun changement net de données : tout ce qui a été
fabriqué a été rendu. **CONSTATÉ CONFORME.**

**UNEXPECTED_CHANGES** — **aucun**. Les quatre périodes de Zuordnung
fabriquées sont parties avec le véhicule (cascade prouvée au TEST 70) ; les
deux objets armés d'autres ticks (`P-RETEST-L7-20260822-001` du 29.08 et
`P-TEST40-Kegel · T12-C` du 27.08) **n'ont pas été approchés** ; la vraie
`DA-AB 1100` a retrouvé son conducteur `T4-MA-STORNO` **inchangé** (elle n'a
jamais été touchée — seul son **affichage** a gagné le chip du permis).

### RETEST `P0` · A → B → A′ → A sur `T14-MA-C` — 22.08.2026

| | A (boot) | B1 (5 déposés) | B2 (5 contrôlés) | A′ (1 `unklar`) | A (sol rendu) |
|---|---|---|---|---|---|
| `WER IST NICHT PLANBAR` | **69** | **69** | **68** | **69** | **69** |
| motifs de `T14-MA-C` | 5 × `(fehlt)` | 5 × `(noch nicht kontrolliert)` | — *(absent)* | 1 × `Arbeitserlaubnis (unklar)` | 5 × `(fehlt)` |
| sa ligne de grille | 6 × `—` | `✓ 31.12.28` ×4 + `—` + `✓` | idem, **sans `GESPERRT`** | idem, **avec `GESPERRT`** | 6 × `—` |
| `LÄUFT DEMNÄCHST AB` | **0** | 0 | 0 → **1** *(pièce au 24/25.08)* | 0 | **0** |
| `Planungsqualität` KW 34 | `5·5·5·5·4` | — | **`4·4·4·4·3`** | — | `5·5·5·5·4` |
| plan KW 34 | `45:00 h · 256,75 €` | — | **`52:30 h · 369,25 €`** | — | **`45:00 h · 256,75 €`** |
| chip assistant Sa 22.08 | `0 · ⛔ 69` | — | **`1 · ⛔ 68`** puis `0 · ⛔ 68` | `0 · ⛔ 68` | `0 · ⛔ 69` |

**CHANGEMENTS ATTENDUS** : tous ceux ci-dessus, chacun causé par un geste
nommé. **CHANGEMENTS INATTENDUS : aucun.**

**Écarts assumés, comptables et non métier** : `state:verwaltung` 153 → 161
(9 actes) puis les suppressions ; `plan:week:17.08-23.08.26` v237 → suivantes,
**contenu identique au boot** ; `app:ui` v60 → 61 (sélecteur de langue,
rendu à `de`) ; les cinq documents supprimés laissent leur `deletedAt`,
comme les quinze suppressions antérieures de production — c'est ainsi que
l'app supprime.

---

## RETEST `P2` (22.08) — DIFFÉRENTIEL `Abgelaufene Dokumente`, CORRÉLATION `P-L205-20260822-001`

**BEFORE (A)** — `index-f4r_ElUu.js`, profil Administrator.

| surface | valeur |
|---|---|
| Diagnose · `Dokumente/Scheine laufen ab` | `0` |
| Diagnose · `Abgelaufene Dokumente` | `0` |
| Diagnose · en-tête | `2 Fehler · 11 Warnungen · Speicher 18%` |
| Verwaltung · `LÄUFT DEMNÄCHST AB` | `(0)` |
| Verwaltung · `WER IST NICHT PLANBAR` | `(69)` |
| GF · tuile Verwaltung | `• Doku läuft ab: 0` |
| GF · `MORGEN-DIGEST` | `(4)` |
| `state:verwaltung` | version `170` |

**ACTION** — `Dokumente & Scheine ▸ Unterlagenkasten (T14-MA-C) ▸ ＋ Dokument
hinzufügen` : type `Prüfungsschein` (non-Pflicht), ausgestellt `01.08.25`,
Ablauf `01.08.26`, Notiz `P-L205-DOK-ABGELAUFEN`.

**AFTER (B)**

| surface | valeur | attendu ? |
|---|---|---|
| Diagnose · `laufen ab` | `0` | **oui — le périmé n'est pas « bientôt »** |
| Diagnose · `Abgelaufene Dokumente` | `1` | oui |
| Diagnose · en-tête | `2 Fehler · **1 kritisch** · 11 Warnungen` | oui — `n°172` |
| Verwaltung · `LÄUFT DEMNÄCHST AB` | `(1)` + `ABGELAUFEN · 21 TAGE ÜBERFÄLLIG` | oui |
| Verwaltung · `NICHT PLANBAR` | `(69)` | oui — type non-Pflicht, isolement tenu |
| GF · tuile | `⚠ Doku läuft ab: 1` | **NON — `n°335`** |
| GF · digest | `📄 1 Dokument(e) laufen bald ab` | **NON — `n°335`** |
| `state:verwaltung` | `171` | oui |

**CHANGEMENTS INATTENDUS** — **aucun sur les valeurs**. Les deux lignes
marquées NON ne sont pas un changement d'état : ce sont **deux étiquettes qui
ne nomment pas le fait qu'elles portent**, découvertes par ce différentiel et
nommées `n°335`.

**RETOUR À A** — suppression par `🗑 → OK, löschen` : **toutes** les valeurs
du tableau A reviennent identiques, `state:verwaltung` `171 → 172`. Réseau du
tick : `PATCH state:verwaltung` ×2 (`171`, `172`), `state:eventlog` ×2,
`state:eventlog_archiv` ×2, `state:notifv2` ×1, `app:ui` ×4 (mes bascules de
langue), `state:dispoprofiles` ×2 (mes bascules de profil). **Aucune autre
écriture. 1 899 puis 957 requêtes, TOUTES en `200`.**

**AUCUN OBJET `P-*` DE CE TICK NE SURVIT** — le document porte son
`deletedAt`, comme toute suppression de l'application.

---

## `n°339` (22.08) — perturbation reversible de bord client (CHAOS-LIGHT, UN seul levier)

**BEFORE** — session valide (**2 899 s** restants), profil `👑 Administrator`, ecran
`Datencenter` : `DATENCENTER (6)` · `4 NEU` · `1 IN BEARBEITUNG` · `1 BEARBEITET` ·
`0 ARCHIVIERT` · `Leistungsnachweise (3)` · `Tankbelege (1)` · `Kraftstoff-Anfragen (1)` ·
`Krank- & Urlaubsnachweise (1)`.

**ACTION** — jeton de renouvellement remplace par une valeur invalide, expiration ramenee a
20 s. **Un seul levier.** La production repond **pour de vrai** : `400` sur
`/auth/v1/token`, puis `401` sur chaque lecture.

**AFTER (avant correctif)** — **les memes chiffres restent affiches pendant 70,5 s** alors
que **toute** lecture est refusee (**232 × `401`**), et le bandeau **AFFIRME** « De nouveau en
ligne · rien n'est perdu, ils sont envoyes automatiquement ».

**EXPECTED_CHANGES** — la main rendue a l'ecran des que la session est inutilisable.
**Obtenu apres correctif** : ecran de connexion + message a **+29,1 s**, `401` **40 en 0,5 s**
puis ils **cessent**.

**UNEXPECTED_CHANGES** — **aucun objet metier**. Une saisie reelle jouee pendant la panne
(bascule de langue) est partie dans la file hors ligne et **est bien repartie apres
reconnexion** — mesure, pas suppose : la barre laterale a rendu le francais et la file s'est
videe. Ce que la file **promettait** n'etait donc pas faux dans son resultat ; il etait faux
dans sa **cause** (« De nouveau en ligne ») et dans son **« automatiquement »**, puisque rien
ne pouvait partir avant qu'un humain se reconnecte.

**RESTAURATION, DANS LE MEME TICK** — reconnexion par le **vrai** formulaire, langue remise a
`de` (`GESCHÄFTSFÜHRUNG` · `Zahlen-Cockpit` · `Alle Aufgaben`), file hors ligne **vide**,
instrumentation **entierement disparue** au rechargement (`window.__v` / `__porte` /
`__n339c` = `undefined`), console `error` **0**, **188** appels `/rest/v1/` et `/auth/v1/`.

⚠ **RESTE, ET CE N'EST PAS DEGUISE** : le jeton mort demeure dans le `localStorage` apres le
basculement, `signOut` ayant refuse de le retirer → `RETEST-QUEUE` `P2`.

---

## RETEST `P2` l.245 (22.08) — le jeton mort en magasin : BEFORE / ACTION / AFTER

Ce diff **complete et corrige la reserve** ecrite a la fin du bloc `n°339` ci-dessus
(« le jeton mort demeure dans le `localStorage` apres le basculement »). Il y demeure, oui,
mais **pas durablement** : la mesure ci-dessous date sa disparition.

**BEFORE** — production, `index-DzHlXjZb.js`, session vivante, profil `👑 Administrator`.
`localStorage` = **114** entrees, dont `sb-uvtruhrykxkvjutbzkup-auth-token` (**1 945**
octets, `expires_at 1787407845`). Ecran = `Profil wählen`. Console `error` 0.

**ACTION** — cinq perturbations de la seule cle de session (`refresh_token` remplace par une
chaine inerte, `expires_at` recule d'une heure), la session vivante ayant ete recopiee **dans
le navigateur** au prealable. Aucun autre objet touche.

**AFTER / EXPECTED_CHANGES**
* la cle disparait **d'elle-meme** : `9,43 s` apres depot sur l'ecran de connexion, `1,02 s`
  apres le `400` en page oisive, `253 ms` apres le premier `401` en page active, et
  immediatement au chargement suivant ;
* l'ecran passe au formulaire de connexion, message `Deine Sitzung ist abgelaufen…` quand
  l'application savait qu'une session existait, **sans** ce message apres un rechargement
  (regle du `n°338`) ;
* le reseau se tait : **1** requete en 54,4 s sur l'ecran de connexion, **0** en 63 s en page
  oisive apres bascule, **aucun `/rest/v1/`** apres un rechargement.

**UNEXPECTED_CHANGES : AUCUN.** Rien d'autre n'a bouge. Verifie au sol rendu : session
rouverte par le **vrai** formulaire (onglet `Disposition`), cle de sauvegarde **retiree** et
controlee absente, `localStorage` de nouveau a **114** entrees — le compte d'ouverture —,
`window.__P340`/`__P340B` `undefined`, `window.fetch` natif, console `error` **0**, **150**
requetes `/rest\|auth\|storage/v1/` **toutes `200`**. **Zero objet metier touche.**

⚠ **Portee** : morts **fabriquees** (`400` dur au premier essai). La mort **naturelle** du
`n°339` retire la session au **second** essai, +70,5 s, soit **≈41 s** de survie de la cle.
Meme conclusion, delais differents — les chiffres ci-dessus ne se transportent pas sur elle.

---

## VERDICT L210 (26.08) — NEUF ECRITURES POUR UNE TOURNEE DE MESURE, ET LE SOL RENDU

**AVANT** — profil `👑 Administrator`, langue d interface `de`, `app:ui` **version 140**,
`state:notifv2` **version 1058**, cloche : **104** notifications, « a traiter » **13**,
bascule en mode groupe (`einzeln zeigen` propose).

**ACTION** — cinq bascules de langue au selecteur d en-tete (`de → ro → tr → pl → fr → de`)
et seize surfaces ouvertes dans les langues concernees ; aucune action metier : aucun
`Speichern`, aucun `buchen`, aucune fiche enregistree.

**APRES** — `app:ui` **version 144**, langue `de` **rendue** ; `state:notifv2` **version 1061** ;
cloche **104**, « a traiter » **13**, bascule revenue a `einzeln zeigen`.

**CHANGEMENTS ATTENDUS** — `app:ui.lang` cinq fois (c est le geste meme du verdict), et il
revient a sa valeur d entree.

**CHANGEMENTS INATTENDUS — AUCUN, MAIS QUATRE ECRITURES QUE JE N AI PAS DEMANDEES ET QUE JE
NOMME** : `state:notifv2` a ete PATCHe **quatre fois** sans que je touche a une notification.
Ce sont les re-emissions des effets d ecran (`sende()` a id deterministe) au remontage des
vues apres chaque bascule. **Elles n ajoutent rien** : le compteur se lit **104** dans la
passe `de`, **104** dans la passe `ro`, **104** dans la passe `tr`, et « a traiter » reste
**13** de bout en bout. Une version de KV qui monte sans que le fait change reste une
ecriture ; elle est ici **idempotente en valeur**, et c est pour cela qu elle ne devient pas
un defaut.

**INVARIANTS** — `MONEY`, `MATERIAL`, `TIME`, `IDENTITY`, `STATUS` : **aucun engage**.
Tick de PRESENTATION. Console `error` **0**, **4 141** requetes API **toutes `200`**.

### `P-RT-n342-20260826-001` · differentiel du canal temps reel · 26.08.2026
- UNITE : `RETEST-QUEUE` `P2` — « le canal temps reel n'a AUCUN lecteur d'etat »
- PROFIL : Administrator, **deux onglets** de la meme production
- OBJET : cle `app:ui` du magasin partage (la langue), utilisee comme stimulus
- BEFORE : `app:ui.lang = "de"` ; canal `realtime:app_state_rt` **SUBSCRIBED** (`phx_reply status:"ok"`, « Subscribed to PostgreSQL ») ; console 0 erreur
- ACTION 1 : onglet A passe la langue `de → fr` par le controle reel
- AFTER 1 : trame `postgres_changes` (`table:"app_state"`, `key:"app:ui"`) ; ecran de l'onglet B en francais **+273 ms** apres la trame
- ACTION 2 : perturbation reversible sur l'onglet B seulement — jeton du `phx_join` rendu invalide, puis socket coupe pour forcer le rejoin
- AFTER 2 : `phx_reply {"status":"error"}` **×3** ; `socket.readyState = 1` ; heartbeats « ok » ; **console 0 message** ; ecran intact
- ACTION 3 : onglet A repasse `fr → de` (c'est aussi la restauration)
- AFTER 3 : onglet B suit quand meme, **+7 672 ms** — le filet des 15 s
- ACTION 4 : restauration du jeton, **rien d'autre**
- AFTER 4 : rejoint seul **+8,9 s**, « Subscribed to PostgreSQL »
- EXPECTED_CHANGES : `app:ui.lang` `de → fr → de` ; l'etat du canal `SUBSCRIBED → refuse → SUBSCRIBED`
- UNEXPECTED_CHANGES : **aucun.** `browser_network_requests` : 962 requetes `/rest/v1`+`/auth/v1`+`/storage/v1`, **0 × 4xx/5xx**. Aucun objet metier cree, aucun `P-*` laisse en production, aucun compte touche.
- SOL RENDU : `app:ui.lang = "de"`, verifie a l'ecran dans les DEUX onglets ; onglet instrumente **ferme** (l'`addInitScript` et le patch de `WebSocket` partent avec lui)


### `n°343` — BEFORE / ACTION / AFTER (27.08, plan `KW 09` et `KW 10` de 2027)

**BEFORE 1 (rouge-avant, chunk `index-D_D51S9V.js`)**
`KW 09` · Kasten `P-TEST13-BAU` · lundi : `gemeldet = P-TEST13-MA`,
`abgerechnet = P-TEST13-ABR`, `funktion = 150 SA`, `07:00-15:00`.
En-tete : `✓ 0/1 bestätigt · 0:00 h` · `🕒 7:30 h geplant · Lohn ≈ 0,00 €`.
`Planungsqualität : 1 × Kein Mitarbeiter mit diesem Namen`.
`plan:week:01.03-07.03.27` **version 10**.

**ACTION 1** — saisie du nom invente `P-N343-ERFUNDEN` dans `gemeldet`.

**AFTER 1** — **ACCEPTE**, zero toast, cellule = `P-N343-ERFUNDEN`,
`PATCH …&version=eq.10&select=version => 200`. **C'EST LE DEFAUT.**

**ACTION 2** — nettoyage des **quatre** champs de nom (KW 09 et KW 10), au
clavier, par le chemin de l'application.

**AFTER 2** — `KW 09` : `✓ 0/0 bestätigt · 0:00 h` · `🕒 0:00 h geplant ·
Lohn ≈ 0,00 €`, panneau `Planungsqualität` **disparu** ; `KW 10` : idem.
`PATCH version=eq.11` (KW 09) et `version=eq.25` (KW 10), tous deux `200`.

**ACTION 3** — deploiement `index-YOTPyCnD.js`, rechargement, **meme geste**
qu'en ACTION 1, **deux fois**, puis avec le salarie enregistre `T14-MA-B`.

**AFTER 3** — trois refus, trois motifs :
`⛔ P-N343-ERFUNDEN … — Kein Mitarbeiter mit diesem Namen` (×2) et
`⛔ T14-MA-B … — Ausbildungs- & FIT-Zertifikate (fehlt), Aufenthaltstitel
(fehlt), Arbeitserlaubnis (fehlt), Psychologische Untersuchung (fehlt)`.
Cellule **vide** apres chacun. `plan:week:01.03-07.03.27` : **8 `GET`,
0 `PATCH`** — version figee a **12**.

**ACTION 4** — `Funktion` de la meme cellule : `150 SA → 100 SI → 150 SA`.

**AFTER 4** — accepte deux fois, sans toast :
`PATCH …version=eq.12 => 200` puis `version=eq.13 => 200`. La cellule n'est
donc **pas gelee** : seuls les champs de NOM sont gardes.

**EXPECTED_CHANGES** — les 4 noms libres disparaissent ; `7:30 h → 0:00 h` sur
chaque semaine ; `0/1 → 0/0 bestätigt` ; le panneau `Planungsqualität`
s'eteint ; la version de `plan:week` bouge **uniquement** sur les ecritures
autorisees.

**UNEXPECTED_CHANGES** — **aucun.** `Lohn ≈ 0,00 €` inchange au centime sur les
deux semaines. Console **0 erreur / 0 avertissement** depuis le rechargement.
Reseau **1 637** requetes non statiques, **1 636** `/rest/v1`, **0 × 4xx/5xx**.
Aucun compte touche, aucun compte reactive, aucune Baustelle supprimee, aucun
reglage d'exploitation (regime `dokumentRegel`, types Pflicht, documents d'un
salarie) modifie.

**SOL RENDU** — `funktion = 150 SA` (etat d'origine), Kasten referme, sonde
DOM (`MutationObserver` passif sur `.toasts`) **retiree dans le meme tick**
(`disconnect()` + `delete`, verifie : `sondeEncoreLa: false`). Balayage temoin
final : **0 nom non resolu sur 11 semaines**.


### `n°343` — BEFORE / ACTION / AFTER (27.08, contre-epreuve A -> B -> A')

**BEFORE A** — `Dokumente & Scheine` : `WER IST NICHT PLANBAR (69)`.
`T14-MA-B` **GESPERRT**, quatre motifs `(fehlt)` ; son dossier porte **2**
documents (`Bahnarzt-Untersuchung` 15.01.24 -> 30.06.25 **abgelaufen**, et
01.08.26 -> 01.08.28 **gueltig**, tous deux `✓ GEPRÜFT` d'origine).

**ACTION B1** — creation de **4** documents (`Ausbildungs- & FIT-Zertifikate`,
`Aufenthaltstitel`, `Arbeitserlaubnis`, `Psychologische Untersuchung`),
`ausgestellt 27.08.26`, `bis 31.12.28`, notiz `P-N343-DOK`.

**AFTER B1** — compteur **inchange a (69)** ; les quatre motifs passent de
`(fehlt)` a **`(noch nicht kontrolliert)`**. *Le controle est une DEUXIEME
condition, et l'ecran le montre.*

**ACTION B2** — les **4** `✓ geprüft`.

**AFTER B2** — les motifs tombent **un par un**, puis **(69) -> (68)** ;
`T14-MA-B` **quitte** la liste des bloques ; grille
`✓ 01.08.28 · ✓ 31.12.28 · ✓ 31.12.28 · ✓ 31.12.28 · — · ✓ 31.12.28`.

**ACTION B3** — Wochenplan `KW 09`, **la meme cellule**, **le meme champ** :
saisie de `T14-MA-B`.

**AFTER B3** — **ACCEPTE**. `input.value = "T14-MA-B"`, **0 toast**,
`✓ 0/0 -> 0/1 bestätigt`, `🕒 0:00 h -> 7:30 h geplant`, `Lohn ≈ 0,00 €`
(le tarif de ce Mitarbeiter de campagne est nul, coherent avec les mesures
anterieures), `PATCH plan:week:01.03-07.03.27 version=eq.14 => 200`.
Assistant du meme jour : `🧠 Assistent: 0 · ⛔ 69` -> **`1 · ⛔ 68`**.

**ACTION A'** — restitution : cellule videe ; les **4** documents supprimes un
par un (modale `Dokument wirklich entfernen?` -> `OK, löschen`).

**AFTER A'** — `✓ 0/0 bestätigt · 0:00 h geplant` ; `P-N343-DOK` : **0
occurrence** ; dossier de `T14-MA-B` revenu a ses **2** documents d'origine,
**identiques** (memes dates, memes horodatages de controle) ;
`WER IST NICHT PLANBAR` **(69)**, `T14-MA-B` **GESPERRT** avec **les quatre
memes motifs `(fehlt)`**.

**EXPECTED_CHANGES** — le compteur descend puis remonte ; la cellule accepte
puis se vide ; la version de `plan:week` avance d'un cran par ecriture
autorisee.

**UNEXPECTED_CHANGES** — **aucun.** Reseau final **6 310** requetes non
statiques, **6 309** `/rest/v1`, **0 × 4xx/5xx**. Aucun reglage d'exploitation
approche (regime `dokumentRegel`, liste des types Pflicht, dossier d'un
salarie **reel**) ; aucun compte touche ni reactive.

⚠ **OBSERVATION, NON RETENUE COMME DEFAUT** : la console porte **une** erreur,
`[realtime] app_state_rt : Kanal abgewiesen (CHANNEL_ERROR) — socket closed:
1006`. C'est l'app qui **rapporte elle-meme** (correctif `n°342`) une coupure
websocket et bascule sur le filet de 15 s. Elle est apparue **avant** le
deploiement de ce tick, accompagnee d'un `ERR_NAME_NOT_RESOLVED` — une panne
reseau de la machine d'automatisation. **Les donnees ont continue de passer** :
6 309 requetes `/rest/v1` toutes `200`. Aucune ligne de code reseau n'a ete
touchee par le `n°343`. Rapporte ici plutot que transforme en defaut.

**SOL RENDU** — sonde DOM retiree, marqueurs `data-n343*` retires
(`tagsRestants: 0`).
