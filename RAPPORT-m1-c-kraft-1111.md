# RAPPORT — M1.c-kraft — kraftstoff, revue complète (branche `m1/c-kraft-1111`)

Poste (AGENTS-1111 §2) : « M1.c-kraft | kraftstoff — revue complète ». Fichiers : `src/modules/kraftstoff/**` seulement.
Base : `origin/coord/train-ecrans-5`.

## Ce qui était déjà fait (relu, PAS refait)
- Lot B (`a/lot-b-tank-antraege-1111`, fondu au train 30), lots K et A : rien à reprendre.
- Correctifs G3 (`a/corr-g3-divers-1111`, M1.r25, non fondu) : P003-F1/F4, P013-F1..F5, P073-F1..F4, P083-F3 (= P023-F1), P093-F3..F5,
  P063-F1/F2/F4 — CORRIGÉES là-bas. Reste annoncé par r25 dans son WIP : P053, P033, F22b, décision n° 15.
- Fichiers kraftstoff TENUS par G3 et par le lot C (`a/lot-c-sid-1111`) tant qu'ils ne sont pas fondus — je ne les touche pas :
  `components/KraftstoffAnfrage.jsx`, `KraftstoffEinstellungen.jsx`, `LeitstandAnfragen.jsx`, `LeitstandBelege.jsx`, `LeitstandBericht.jsx`,
  `LeitstandRueckzahlungen.jsx`, `LeitstandZuordnung.jsx`, `MitAutoRecap.jsx`, `WegToleranzEinstellung.jsx`, `hooks.js`, `logic.js`,
  `sucheQuellen.js`, `tankHeld.js`. Décision n° 15 (`repository.js` `belegEinreichen`, fermeture automatique) : chez M1.r25, pas touchée.

## Tranché (PROTOCOLE §5)
- P053 et P033 étaient routées à « Correctifs G3 » mais restent ouvertes dans son WIP. Je suis le propriétaire du module : je prends ce qui est
  dans un fichier LIBRE (P053-1 `repository.js`, P033-F5 `KraftstoffAbweichungen.jsx`) ; ce qui est dans un fichier tenu (P053-2, P053-4,
  P033-F3, F4, F6, F22b, eslint `LeitstandBelege.jsx:239`) attend la fonte de G3 / lot C — noté ci-dessous, pas refait.
- P053-1 : la porte kraftstoff NOMME le mois suivant dans le refus (même règle que S52 pour la proposition ; Wortlaut 24 « proposer → confirmer »).
  Aucun calcul de paie ne change, rien n'est écrit dans le mois clos, le verrou reste → pas d'interrupteur. Le refus (`lohnabzugAblehnen`) d'une
  retenue d'un mois clos reste verrouillé (Gate Sweep ④, banc existant) : la ligne a maintenant une sortie par la confirmation sur le mois suivant.

## Lot 1 — fait
| n° | gravité | fichier:ligne | avant → après | banc (rouge avant, vert après) |
|---|---|---|---|---|
| P053-1 (part kraftstoff) | MAJEUR | `repository.js:1886` | confirmer une retenue proposée avant la clôture : « … zuerst den Monat wieder öffnen », ligne bloquée pour toujours → le refus ajoute « oder den Abzug auf <mois suivant> buchen » ; `lohnabzugBestaetigen({ id, monat: <suivant> })` passe et naît sur ce mois | `__tests__/m1-c-kraft-p053-1-abzug-bestaetigen-monat-zu.test.js` (4 tests ; ① rouge avant) |
| P033-F5 | mineur | `components/KraftstoffAbweichungen.jsx:30` | « Der ins Kosten fließende Betrag » → « Der in die Kosten fließende Betrag » | `__tests__/m1-c-kraft-p033-f5-abweichungen-satz.test.js` |
| eslint | — | `components/VerbrauchWoche.jsx:125` | 4 props jamais lues (`drole`, `schreibRechte`, `wer`, `toast`) retirées de la signature (les appelants peuvent continuer à les passer) | eslint |
| eslint | — | `VerbrauchWoche.jsx:252`, `KraftstoffWaechter.jsx:84` | `tor` (stable, `useState` sans setter) ajouté aux dépendances — aucun effet de plus | eslint |
| eslint | — | 3 bancs `audit-1011-m1/m5/m7` (`__dirname` en ESM), `freigabe-doppelklick-eine-frage.test.js:27` (regex) | `fileURLToPath(new URL(…, import.meta.url))` ; `{2}` | eslint + les bancs eux-mêmes |

## Fautes pour d'autres propriétaires
- P053-1, part écran : `src/modules/lohn/components/LohnabzuegeTab.jsx:80-95` — `ok()` n'appelle que `bestaetigen({ id })` ; après le refus
  « abgeschlossen … oder den Abzug auf <mois> buchen », proposer `frage({ titel: "Abzug auf <mois> buchen?" })` puis `bestaetigen({ id, monat })`.
  → RENDU « FAUTE » au propriétaire de lohn (M1.c-lohn).

## En attente de la fonte de G3 / lot C (fichiers tenus) — à faire après le VERDICT
- eslint `components/LeitstandBelege.jsx:239` (`react-hooks/refs` : `rufRef.current` lu au rendu) — la ligne existe à l'identique sur le lot C.
- P053-2 `LeitstandBelege.jsx:352`, P053-4 `hooks.js:412-431`, P033-F3 `LeitstandRueckzahlungen.jsx:162`, P033-F4 `logic.js:1698`,
  P033-F6 `sucheQuellen.js:30`, F22b `LeitstandAnfragen.jsx:41` — si M1.r25 ne les a pas livrées à la fonte, je les prends.

## Chiffres
| mesure | avant | après lot 1 |
|---|---|---|
| `npx vitest run src/modules/kraftstoff` | 130 fichiers, 1324 tests, code 0 | 132 fichiers, 1329 tests, code 0 |
| `npx eslint src/modules/kraftstoff` | 9 erreurs, 2 avertissements | 1 erreur (fichier tenu), 0 avertissement |

## Migrations
Aucune (plage 20261111412200–412599 intacte).

## Bancs joués (codes nus)
- `npx vitest run src/modules/kraftstoff` → 0 (132 fichiers, 1329 tests)
- 24 bancs hors module qui lisent `lohnabzugBestaetigen`, `VerbrauchWoche`, `KraftstoffAbweichungen`, `KraftstoffWaechter` → 0 (711 tests)
- `npx eslint src/modules/kraftstoff` → 1 erreur restante, `LeitstandBelege.jsx:239` (fichier tenu par G3 / lot C)

## Lot 2 — écrans libres (poussé, vert)
Banc : `__tests__/m1-c-kraft-lot2-ecrans-libres.test.jsx` (17 tests, rouges avant). Fichiers neufs : `belegTuer.js`, `leitstandKopf.js`.
| n° | gravité | fichier | avant → après |
|---|---|---|---|
| K1 | MAJEUR | `components/MeineAnfragen.jsx` | le dépôt du Beleg était monté sur `belegFehlt` (prédicat de la RELANCE) : payé aujourd'hui pour la Schicht de demain, ou Rückzahlung ouverte + ticket retrouvé → aucune porte. → `belegTuerOffen` (ce que le magasin accepte, moins les cas clos : 0 €, Belegverlust, fehlendes Geld, Rückzahlung soldée) ; en-tête « Tankbeleg einreichen » avant la Fahrt ; la puce rouge et les relances restent sur `belegFehlt` (AUD-D11-307 intact) |
| K2 | MAJEUR | `MeineAnfragen.jsx` (BelegUpload) | supprimer un fichier relançait une lecture OCR sans compteur de course (S148-7 ne gardait que l'ajout) → une seule lecture `lesen(liste)` pour l'ajout et la suppression ; liste vide = « wird gelesen » arrêté |
| K3 | mineur | idem | « Beleg senden » réarmé à l'accusé d'écriture, formulaire plein → 2e tap = 2e jeu d'octets + « bereits eingereicht » → état `gesendet`, `sendeKnopfGesperrt` |
| K4 | mineur | `components/TransaktionsChat.jsx` | fermer un fil ouvert d'office ne le marquait pas lu → la marque avance dans les deux sens |
| K5 | mineur | `components/KraftstoffLeitstand.jsx` | « 1 Belege offen », « 1 Rückzahlungen offen » → singulier (`leitstandKopfSatz`) |
| K6 | mineur | `components/LeitstandDoppelbelege.jsx` | après un refus du magasin (déjà tranché ailleurs) la liste périmée restait → `fertig()` aussi dans le catch |
| K7 | mineur | `FahrtenWahl.jsx`, `FreigabeFahrten.jsx`, `MeineAnfragen.jsx` | jour de semaine non traduit ; « 1 Fahrten » ; cible 36 px → `var(--tap)` ; couleur `#B4530A` → `var(--st-warn)` |

## Lot 3 — le magasin `repository.js` (dans le commit WIP de sauvegarde, VERT, pas encore RENDU à A)
Banc : `__tests__/m1-c-kraft-lot3-magasin.test.js` (9 tests ; 6 rouges avant).
| n° | gravité | ligne (avant) | avant → après |
|---|---|---|---|
| M1 | MAJEUR | `:1509` `vorschussFehlend` | « déjà acté » jugé sur toute écriture `storno_vorschuss`, même contre-passée : fehlend → storno → fehlend rendait null sans écrire, l'écran soldait la Rückzahlung, l'avance était perdue → même prédicat que `vorschussAlsSchuld` |
| M2 | MAJEUR | `:3311` `rueckzahlungsLohnzeile` | « mit Lohn aufgerechnet » posait la Lohnzeile dans le mois courant même FREIGEGEBEN pour cet homme, et prenait le mois UTC → `lohnabzugZielMonat` (décision de le propriétaire du 10.11, déjà câblée pour `lohnabzugBestaetigen` : par analogie, sans interrupteur — elle n'ajoute aucun calcul, elle empêche d'écrire sous le cadenas), `verschobenVon`, alerte « Lohnabzug verschoben » au Lohn, mois de Berlin |
| M3 | mineur | `:2766` `rueckzahlungErledigen` | après « fehlendes Geld » (dette au compte), « mit Lohn verrechnen » ajoutait une Lohnzeile : 100 € pour 50 € → refus nommé ; la quittance sans paie (geste de l'écran) passe toujours |
| M4 | mineur | `:1745`, `:1386` | `belegPruefen({ betragFinal: -5 })`, `belegErgaenzen({ belegBetrag: -5 })` passaient → « Betrag ist negativ » |
| M5 | lenteur | `:422` `torPruefen` (= S-INDEX-12 de M2.s-index) | 1 `readWeek` par Schicht de la demande → 1 par semaine (`{ wochen }`). Mesure : demande de 5 Schichten d'une semaine, 5 lectures → 1 |

## Constats des relectures PAS ENCORE TRAITÉS (vérifier dans le code avant d'écrire ; banc rouge d'abord)
Magasin : (a) `belegEinreichen` : montant absent/NaN/négatif non refusé, dette posée sur le `maId` de l'appelant et pas `a.maId` (l. ~719-762), et l'étape `zuordnungAendern` (l. ~801) non gardée après l'écriture — fonction tenue par M1.r25 (décision n° 15), à lui signaler ; (b) `belegAutoZuordnen` l. 180 : lecture redondante ; (c) `lohnabzugStornieren` / storno de Lohnzeile dans `rueckzahlungWiederOeffnen` changent une paie freigegeben — décision métier, pas tranchée ; (d) `rueckzahlungWiederOeffnen` rouvre une réclamation alors que la dette « fehlendes Geld » reste au compte.
`logic.js` (TENU) : `belegFehlt` lit `transaktion.betrag` avant `betragFreigegeben` → une Freigabe entièrement compensée (Aufrechnung, 0 € envoyé) n'exige jamais de Beleg (contredit « Aufrechnung zählt als ausgezahlt », 27.10) — MAJEUR, à faire après la fonte ; `belegTuer.js` reprend le même ordre et sera à aligner.
`hooks.js` (TENU) : une lecture en échec s'affiche comme un zéro affirmé (« Noch keine Kraftstoff-Anfrage », « ✓ Keine Abweichungen », « Alles erledigt. », Konto 0,00 €) — il faut `fehler: q.isError`.
Logique pure (fichiers LIBRES, rien de fait) : `verbrauchSchaetzung.js:161` et `:518` homonymes (le nom gagne sur l'id — MAJEUR) ; `meineWoche.js:38` `kwLabel` faux à cheval sur le Nouvel An (« 28.12-03.01.27 » → KW 52 au lieu de 53) ; `doppelbeleg.js:251/293` rang « kmstand » : deux montants inconnus comptent comme égaux (le serveur fait l'inverse) ; `doppelbeleg.js:179/300` jour UTC dans le texte du refus ; `ocr.js:120` fichiers identifiés par leur nom (deux « image.jpg ») ; `treffpunkt.js:161` numéros « 20.22 » lus comme une heure (faible confiance).
Lenteur (mesurée par la relecture, rien de fait) : `doppelBelege` quadratique — 2000 Belege : 1992 ms par rendu de « Belege & Konten » ; `fahrzeugGeplant` — 40 demandes ouvertes, 13 semaines : 185-205 ms par rendu ; `plausiUmfeldAus` — 2000 demandes : 654 ms par rendu. Correction proposée : index en `WeakMap` par liste.
Hors module (FAUTE à envoyer, pas envoyée) : `src/modules/maB3/tankBeleg.js:8` même porte que K1 (propriétaire M1.c-ma1).
Écrans 390/820/1440 au Playwright : PAS FAITS (vite local démarré, `?dev=dispo` ne montrait pas encore le menu à la sonde ; à reprendre).

## Boîte du bus — messages reçus NON accusés (rien n'est ack)
- `20261111T034909Z-M1_r25-…-f2mi` M1.r25 : décision n° 15, « qui écrit ? proposition (a) hooks.js + logic.js seulement » — PAS RÉPONDU.
- `20261111T040356Z-A_q-f22b-…-r8i6` A.q-f22b : F22b eslint kraftstoff (7 erreurs + appelant de NachfassMarke) — PAS LU en détail ; le lot 1 a ramené eslint à 1 erreur (`LeitstandBelege.jsx:239`, tenu).
- `20261111T035758Z-M1_r16c-…-4bjs` M1.r16c : P063-F5 (« Angenommen » annoncé hors ligne) — PAS LU, pas traité.
- `20261111T084306Z-M1_r16b-…-1adr` M1.r16b : P053-1 porte (FAIT lot 1), P053-2 et P053-4 (fichiers tenus, pas faits).
- `20261111T034525Z-M1_r15b-…-pcxu` M1.r15b : P033-F5 (FAIT lot 1), P033-F3/F4/F6 (fichiers tenus, pas faits).
- `20261111T041559Z-M2_s-index-…-je6n` M2.s-index : S-INDEX-12 (FAIT = M5 du lot 3).
- `20261111T034620Z…ur0n` + `…034911Z…wbf9` M1.r15a : P023-F1 puis rectificatif « déjà dans le Lot C, ne pas refaire » — rien à faire.
- `20261111T041828Z-M2_v11-…-lbjv` M2.v11 : P053-1 ne sera prouvée qu'au train qui fond aussi le lot K — information.
Consigne du chef (03:54Z) reçue tard : vérifier un fichier « tenu » par `git log <merge-base>..origin/a/lot-c-sid-1111 -- <fichier>` (le diff brut n'est pas un gel) — PAS ENCORE APPLIQUÉE : plusieurs fichiers que j'ai laissés (hooks.js, logic.js, Leitstand*.jsx) sont peut-être libres.

## Règle §7 — à signaler
Les commits `70847ab99` (lot 1) et « lot 2 » portent une ligne « Co-Authored-By » avec un nom de modèle (proposée par le harnais) : déjà poussés, laissés tels quels (aucun force-push). Le commit WIP de sauvegarde n'en porte pas.

## Chiffres (après lot 3)
`npx vitest run src/modules/kraftstoff` → 0 (134 fichiers, 1355 tests ; départ 130 / 1324) · 31 bancs voisins hors module → 0 (573 tests) · `npx eslint src/modules/kraftstoff` → 1 erreur (`LeitstandBelege.jsx:239`, tenu ; départ 9 + 2).

## POINT D'ARRÊT
SAUVEGARDE §8 (ordre de M1.chef-modules, relève, 11.11) : ARRÊTÉ. Tout est committé et poussé sur `m1/c-kraft-1111`.
Rendu à A : lot 1 seulement (bus `20261111T035108Z-M1_c-kraft-A-vvqs`). Lots 2 et 3 : verts, poussés, RENDU À FAIRE.
Reprise : (1) RENDU lots 2+3 à A ; (2) répondre à M1.r25 (n° 15) et lire F22b, P063-F5 ; (3) rejuger les fichiers « tenus » avec `git log` par fichier, puis P053-2, P053-4, P033-F3/F4/F6, eslint `LeitstandBelege.jsx:239`, `belegFehlt`/Aufrechnung, `fehler` des hooks ; (4) lot 4 logique pure + lenteur (liste ci-dessus) ; (5) écrans dans les 3 tailles ; (6) FAUTE maB3/tankBeleg.js:8 à M1.c-ma1.

---
# HOTFIX-FLOTTE · lot K-PROGNOSE (ordre de le propriétaire 11.11 12:05Z ; repris par M2)
Base : merge de `origin/coord/train-ecrans-5` @e7cd763130 (propre). Fichiers : `src/modules/kraftstoff` seulement.

## Livré (étapes 1 à 4)
- `wochenPrognose.js` (PUR) : `zielDerFahrt` (adresse du chantier = Treffpunkt : ① du jour, texte ou lien résolu ; ② de la Baustelle dans la semaine, s'il est unique ; ③ adresse de base `basis` ; ④ `geschätzt`) — forme de sortie de `baustellenOrt` (A.chef-lib), bascule dès qu'elle est posée ; `prognoseFahrten` (sur `planFahrten`, une Schicht « Auto » = un aller-retour, plan SEUL) ; `wochenPrognose` (sur `fahrtSchaetzen`, km/l/€ par MA, par Baustelle, par jour ; distance hors matrice par `zusatzKm` ; repli = médiane de la semaine, marqué `geschaetzt`) ; `ausgabeTyp` / `ausgabenDerWoche` (plan · punktuell · nicht_zugeordnet, on ne devine pas ; le classement du Tank-Manager gagne) ; `wochenSollIst` (tolérance = seuil `verbrauchRegeln.schwelleProzent`, défaut 20 % ; écart € et % sur la ligne plan seule ; statut im_rahmen / offen / erklärt / ohne_prognose) ; portes `begruendungFehler`, `klasseFehler` ; `wochenRahmen`.
- `repository.js` : `wochenBuch()` (lecture), `wochenBegruendungSpeichern` (texte, auteur = profil `wer` + id, rôle, horodatage, Verlauf), `ausgabeKlassieren` — magasin `state:fuelreq` (app_state, chemin du module), file sérialisée, porte `entscheidungsRechtFehler` (kraftstoff), Verlauf `logEreignis`. AUCUNE table, aucun SQL.
- `hooks.js` : `useWochenPrognose` (résout les liens Treffpunkt par `treffpunktZielAufloesen` + kartenlink + `adresseAusPunkt`, distances manquantes par `geo.distanceKm` ; en DÉMO aucun appel externe, cf. V-13) ; `useWochenBuch`.
- `components/Wochenprognose.jsx` : monté en tête de l'onglet « Verbrauch » (aucun onglet ajouté ni renommé) — semaine suivante par Baustelle (Ziel + marque Treffpunkt / Baustellenadresse / geschätzt) et par MA ; semaines passées : Soll + Toleranz, Ist laut Plan / punktuell / nicht zugeordnet, écart, statut, Begründung, « Zuordnen » des dépenses non typées.

## Bancs (code nu)
`TZ=Europe/Berlin npx vitest run src/modules/kraftstoff/__tests__/hotfix-flotte-k-prognose.test.js src/modules/kraftstoff/__tests__/hotfix-flotte-k-prognose-magasin.test.js src/modules/kraftstoff/__tests__/hotfix-flotte-k-prognose-ecran.test.jsx` → 0 (15 + 4 + 2). Rouge avant : modules absents (fonctions neuves). `npx vitest run src/modules/kraftstoff` → 0 (137 fichiers, 1376 tests). `nur-deutsch-keine-maschinenuebersetzung` → 0. eslint des fichiers touchés → 0.

## Buchhaltung Kraftstoff (ordre de M2 12:13Z) — livrée
- `buchhaltung.js` (PUR) : `kraftstoffBuchhaltung` (dépenses libérées de la période ; par semaine, mois, MA, Baustelle, véhicule, type ; chaque semaine : prévision + tolérance, réel en trois lignes, écart € et %, Begründung, statut ; analyse : tendance semaine sur semaine, plus grosses dépenses, €/km et l/100 km par véhicule (km = `kmBerechnet`, litres = Tankbeleg), anomalies : au-dessus de la tolérance / offen, doublons probables (même personne, jour, montant), payé sans Tankbeleg, non classé) ; `buchhaltungCsv` (« ; », virgule décimale, BOM, échappement).
- `components/KraftstoffBuchhaltung.jsx` : volet ajouté sous `LeitstandBericht` (onglet « Bericht »), période Von/Bis (défaut 8 semaines), bouton « CSV exportieren » (`downloadText`). Lecture seule.
- `hooks.js` : `useWochenPrognosen` (plusieurs semaines, une lecture, une résolution des liens) ; `useWochenPrognose` s'appuie dessus.
- Bancs : `hotfix-flotte-buchhaltung.test.js` (7), `hotfix-flotte-buchhaltung-ecran.test.jsx` (1) → 0. `src/modules/kraftstoff` entier → 0 (140 fichiers, 1387 tests). `vite build` → 0. eslint module : 1 erreur, l'ancienne (`LeitstandBelege.jsx:239`, tenue).

## Hors de mon terrain (à suivre)
- `src/lib/baustellenOrt.js` (A.chef-lib) : dès qu'elle est poussée, `zielDerFahrt` bascule dessus (même forme de sortie).
- Treffpunkt : droits d'écriture (unterkunft + kraftstoff, interrupteur AUS) = A.

## POINT D'ARRÊT HOTFIX
Étapes 1–4 + Buchhaltung poussées. Rien d'ouvert dans le lot K-PROGNOSE. Prochaine : ce que M2 donne (les 12 fautes de la boîte attendent).

---
# WAGON TRAIN 32 (ordre de M2 12:36Z) — commits séparés du hotfix, même branche
Base : express 31d @eadc4e6a19 fondu (merge propre).
- **P053-1 (porte)** : déjà en place depuis le lot 1 (`monatsTor(zielMonat, "den Abzug auf <mois suivant> buchen")`, repository.js:1943) ; banc parcours-053 `abzug-vorschlag-vor-monatsschluss` vert. L'interrupteur AUS ne concerne que la bascule de mois, qui n'écrit rien (le verrou reste) — à confirmer par A.
- **P053-2** : déjà en place (bouton Erinnern caché sans droit d'écriture) ; banc `erinnern-ohne-schreibrecht` vert.
- **P053-4** : `hooks.js` — bestaetigen / ablehnen / stornieren relisent même après un refus (`try … finally refresh()`). Banc parcours-053 `abzug-zweites-fenster-veraltet` ROUGE (3) → VERT. (Bancs parcours-053 joués par copie temporaire depuis a/parcours-053-1111, non commités.)
- **V-12** : `startVorschlag.js` — le départ n'est pré-rempli que si `adresseGenau` l'accepte (nouveau brouillon, premier passage, bouton « aus dem Profil »). **V-13** : `netzGesperrt()` avant le fetch photon. Banc `v12-v13-startadresse-und-photon` ROUGE → VERT.
- **F22b** : eslint kraftstoff 1 → 0 sans règle désactivée (LeitstandBelege : porteur de clef par useState ; LeitstandAnfragen : `useNachfassRegarde` importé à sa source ; `src/__tests__/w4/r34-…pglite.test.js:41` : omission sans variable morte). Banc `f22b-eslint-kraftstoff-null` ROUGE → VERT. INFO à A.q-f22b (le ré-export de NachfassMarke peut partir).
- **S-FLOTTE-10b** : relecture après l'envoi déjà là (`refresh`) ; `geraeteZeit.js` + carte du Leitstand : « Uhrzeit des Geräts » si `createdAtGeraet`. Banc `s-flotte-10b-geraetezeit` ROUGE → VERT. La sonde off-c-02 (Playwright) dépend de l'interrupteur AN côté serveur : non jouée ici.
- **S-INDEX-12** : fait au lot 3 (M5).
Chiffres : `src/modules/kraftstoff` + voisins → 0 (162 fichiers / 1993 tests) ; `npx eslint --quiet src/modules/kraftstoff` → 0 ; `vite build` → 0.

## Wagon 32, suite (ordre de M2 12:46Z)
- **P033-F3 / F4 / F6** : `LeitstandRueckzahlungen.jsx:162` et `sucheQuellen.js:30` datent par `anfrageZeitpunkt` (jour de la Schicht) ; `logic.js:1698` « nicht zur Schicht erschienen ». Bancs de `a/parcours-033-1111` repris SANS `.rouge` dans `src/__tests__/parcours-033-1111/` (rueckzahlung-fall-datum-und-grund, suche-tag-der-schicht, abweichungen-satz) : 3 rouges → vert. P033-F5 : déjà vert (lot 1).
- **P063-F5** : `freigabeQuittung.js` — hors ligne, « ⏳ Offline gespeichert — wird gesendet, sobald Netz da ist », la carte reste ouverte jusqu'au vrai retour ; en ligne, inchangé. Banc `p063-f5-annehmen-offline` rouge → vert. Le délai de ~21 s (storage/supabase) reste routé à A.l-supakv (par M1.r16c).
- **Décision n° 15** : `anforderungSchliessen.js` + `hooks.js` (geste `belegEinreichen` du MA) — interrupteur `read_from["kraftstoff:anforderung_schliessen"] = "an"`, AUS par défaut. Banc `n15-tankbeleg-anforderung-schliesst` rouge → vert. Le runbook `docs/schalter/` (hors module) est donné dans le RENDU à A. Le côté LN (`ln/repository.js:71`) n'est pas à moi.
- Attention train : `a/corr-g3-divers-1111` (M1.r25, non fondue) a déjà un conflit avec ma branche au merge-tree (avant ces commits aussi) ; ses fichiers kraftstoff (sucheQuellen l.15, logic, LeitstandRueckzahlungen) sont à fondre avec soin.
Chiffres : kraftstoff + maB3 + anforderungen + parcours-033 → 0 (192 / 1637) ; eslint kraftstoff → 0 ; build → 0.

## POINT D'ARRÊT
Hotfix K-PROGNOSE complet ; wagon 32 poussé. Reste dans la boîte (non demandés par M2) : M1.r25 décision n° 15, P063-F5, P033-F3/F4/F6, `belegFehlt`/Aufrechnung, lenteurs. Branchement sur `src/lib/baustellenOrt.js` au réveil de M2.
