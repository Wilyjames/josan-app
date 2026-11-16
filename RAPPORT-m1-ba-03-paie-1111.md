# RAPPORT m1/ba-03-paie-1111 — audit métier temps et paie (M1.ba-03)

Base : origin/coord/train-ecrans-5 @ c15b37dde7.

## Fait (22:00–22:20Z)
- Aucune branche vivante devant le train ne touche zeitbefund, abwesenheit, antraege, bestaetigung, lohn ou ln (scan de toutes les branches a/, m1/, m2/).
- Bancs vitest des 6 modules sur la base : 677 fichiers, 6662 tests, tous verts.
- Parcours local (build bank, PGlite, réseau coupé hors 127.0.0.1) :
  - niveau menu : 8 profils (MA, TL, EL, Lohn, GF, Admin, Verwaltung, LNB) × 1440/820/390 ; 0 erreur console, 0 requête en échec, 0 défilement horizontal de page ;
  - sous-onglets : 452 + 120 + 240 vues ; 0 erreur console, 0 requête en échec ; les débordements relevés sont dans des conteneurs défilants (zentrale-glieder, table-scroll), donc pas des fautes.
- Wortlaut : les règles « Revier seul » 63, 71, 73, 96, 104, 110, 115 et 179 ont été vérifiées dans le code (absenzRegeln, « am 15. abgezogen », « Schichten ohne LN », etc.) : l'écran existe.

## À vérifier
- Le bouton « ⏰ Fehlende anmahnen » (LnManagementView.jsx:1249) s'affiche « Fehlendeanmahnen » à 390 px. Le texte source porte bien l'espace ; la cause est à chercher (inline-flex de .btn-dark, styles.js = A).

## Corrections (sur ordre de M1, 22:17Z puis 22:40Z)
| N° | Fichier | Correction | Interrupteur | Banc (rouge avant / vert après) | Commit |
|---|---|---|---|---|---|
| AV-06 | src/modules/verwaltung/repository.js (carte je) | urlaubVerbuchen/urlaubStornieren jugés sur `antraege`, le domaine du décideur (Wortlaut n°96) ; urlaubSpeichern/urlaubJahrUebernehmen restent sur `urlaubkonto` | aucun (ajout de droit) | abwesenheit/__tests__/ba03-av06-teamleiter-urlaub-verbuchen.test.js : 1 échec / 3 verts | dcdc44c19a ; réattribué à M1.ba-06 |
| L14 | src/modules/lohn/nachweis.js:274, :307 | Zuschläge du Nachweis au contrat du JOUR | `lohn:nachweis_zuschlag_vertrag_tag` AUS | lohn/__tests__/ba03-l14-l15-nachweis-schalter.test.js : 3 échecs / 8 verts | 3bf73aef33 |
| L15 | src/modules/lohn/nachweis.js:1225 | une Schicht `lohnZaehltNicht` n'est pas un jour travaillé : le férié payé reste | `lohn:nachweis_feiertag_unbezahlte_schicht` AUS | idem | 3bf73aef33 |

| L11 | src/modules/lohn/abzugVerfuegbar.js:34 | le disponible lit le Vorschuss ancien format comme la paie (plus de double retenue) | `lohn:abzug_verfuegbar_altformat` AUS (fiche lohn-ba03-l11.md) | ba03-l11-abzug-verfuegbar-altformat : 3 échecs / 6 verts | WAGON 2 |
| AF-15 | src/modules/lohn/components/LohnabzuegeTab.jsx:242/473 | une lecture tombée affiche « nicht lesbar » + Neu laden au lieu de « (0) Keine Vorschuss-Anträge » | aucun (affichage) | ba03-af15-vorschuss-panne : 2 échecs / 3 verts | WAGON 2 |
| ba04-8 | src/modules/abwesenheit/repository.js, ausDurchfuehrung.js | porte `ausDurchfuehrungErledigen` : la Krankmeldung krank-df se marque storniert quand le constat est corrigé | aucun (pas de paie, pas de droit retiré) | ba03-ba04-8-krank-df-zuruecknehmen : 4 échecs / 4 verts | 01d992d8d2 ; l'appel côté durchfuehrung reste à M1.ba-04 |

WAGON 2 à A : 20261111T231053Z-M1_ba-03-A-szuf (@01d992d8d2).

| L17 | src/modules/lohn/urlaubsentgelt.js:58 | la moyenne 13 semaines ne compte que les Schichten payées | `lohn:urlaubsentgelt_nur_bezahlt` AUS | ba03-l17-urlaubsentgelt-nur-bezahlt : 2 échecs / 4 verts | a471b656bd (WAGON 3) |
| L18 | src/modules/lohn/vertragsWochen.js:46 | le Soll hebdomadaire se lit au contrat du lundi | `lohn:wochenstunden_vertrag_am` AUS | ba03-l18-wochenstunden-vertrag-am : 2 échecs / 4 verts | a471b656bd (WAGON 3) |

| L19 | src/modules/lohn/nachweis.js:312 | Pause imprimée = durée vécue − net (nuit du changement d'heure : 0,5 h au lieu de −0,5 h) | `lohn:nachweis_pause_gelebt` AUS (fiche lohn-ba03-l14-l15.md, ligne 3) | ba03-l19-pause-zeitumstellung : 2 échecs / 4 verts ; lohn+ln Berlin 4603 verts | après WAGON 3 |

| L23 + L24 | src/modules/lohn/components/NachweisTab.jsx:137, :196 | « AZK Vormonat (h) » refuse un mois clos ; l'échec d'écriture se dit | `lohn:azk_vormonat_monat_zu` AUS (L23) ; L24 sans interrupteur | ba03-l23-l24-azk-vormonat-monat-zu : 3 échecs / 4 verts ; banc .rouge M2 l23 vert ; lohn Berlin 3129 verts | après WAGON 3 |

| L04 | src/modules/lohn/buero.js:648, :947 | Kondition Büro datée (abMonat + frueher), le mois lit la sienne | `lohn:buero_kondition_datiert` AUS (fiche lohn-ba03-l04.md) | ba03-l04-buero-kondition-datiert : 4 échecs / 5 verts ; lohn+statistik 4092 verts | WAGON 5 |

| L16 | src/modules/lohn/nachweisVorlage.js:188 | le PDF porte les lignes AZK « Folgemonat » de l'écran, les lignes refont le Gesamt | `lohn:nachweis_pdf_azk_folgemonat` AUS (fiche lohn-ba03-l17.md) | ba03-l16-pdf-azk-folgemonat : 2 échecs / 3 verts ; lohn+ln Berlin 4615 verts | WAGON 6 |

| AB-122 | src/modules/ln/managementRepository.js:1063 (+ hooks.js, LnManagementView.jsx) | porte de retour `tankbelegDateiWiederherstellen` + bouton « ↩ Wiederherstellen » pour la pièce retirée d'un Tankbeleg | aucun (retour d'un geste, pas de montant) | ba03-ab122-tankbeleg-datei-zurueck : 3 échecs / 3 verts ; ln+kraftstoff+maDesign2 3176 verts | WAGON 7 |

Fiche L17/L18 : docs/schalter/lohn-ba03-l17.md. Suite lohn + maDesign2 + ma (Berlin) : 764 fichiers, 6007 verts.

Fiche : docs/schalter/lohn-ba03-l14-l15.md. WAGON à A : 20261111T224627Z-M1_ba-03-A-78c5 (@887e85f85a).

Rouges déjà présents sur la base, sans lien avec ces corrections :
- r33-lohn-betraege ⑥ sous TZ=UTC (banc du changement d'heure de Berlin) ;
- verwaltung sim5-t6u ⑨, qui fige le nombre de lignes d'unterkunft/repository.js (2507 contre 2480) ; signalé à ba-06.

## Essai : signer un LN au téléphone (390 px, banc local, build avec m1/ba-06-postfach-ln-1111 fusionné en local)
Verdict : **BLOQUÉ, non prouvé de bout en bout.**
- Teamleiter : Leistungsnachweise › LNW-Vorbereitung, Baustelle « Karlsruhe Gbf · InfraGo », puis Akte anlegen (ok), Öffnen, Zur Unterschrift freigeben, Jetzt freigeben. Le document passe « Bereit zur Unterschrift » : MARCHE.
- FAUTE vue (hors de mes modules : projekte/repository.js:96-108 + RLS serveur) : pendant « Akte anlegen » du Teamleiter, `POST app_state[state:dokumentationen]` est refusé en 403 (42501, RLS). Le compteur des Akten ne s'écrit pas, le registre `state:akten` si. À router vers le propriétaire de projekte et M2.s-paie/serveur.
- Le Teamleiter n'a pas de zone à signer : « Diese Zone unterschreibt nur die Person, die sie betrifft (Arvid Brachfeld) », c'est-à-dire le Sakra. Le compte MA du banc est une autre personne (Dorian H.).
- « 📨 In der App senden (3) » : mon pilote n'a pas trouvé de bouton de confirmation. Côté MA, Heute n'affiche aucune « Zur Unterschrift ». Signature du MA et du client, puis PDF signé au Büro : NON JOUÉ.
- Pour finir l'essai : un compte MA = le Sakra de la Schicht dans le monde du banc (welt.mjs relie le compte MA à mitarbeiter[0]), puis le dialogue d'envoi en lecture manuelle.

## Note sur le banc d'essai
Le serveur statique de mon pilote servait les `.mjs` en octet-stream (corrigé dans le pilote). Ce n'est pas une faute de l'app.

## Reprise M1.ba-03b (12.11, depuis 23:41Z)
| id | fichier | correction | interrupteur | banc | état |
|---|---|---|---|---|---|
| F8 (ba-07) | — | réponse à A.chef-lib : la paie (226,81 €, lohnEinsatz) est juste ; ÜZ par Einsatz (lib/lohn.js:722), pas par mois ; la Statistik doit lire lohnEinsatz (porteur A.chef-lib, geld.js:547) | — | — | routé |
| L12 | src/modules/lohn/logic.js:1919 | `mindestAusGeld` passe l'Einsatz à `mindestJeTag` : Büro 999 / Ausfall bezahlt = 0 € de plancher dans les Firmenkosten | aucun (la paie ne bouge pas) | ba03-l12-mindest-aus-geld : 2 rouges → 3 verts | fait |
| L21 (écran) | lohn/components/AzkModusJeMa.jsx:25, lohn/stammdatenRueckleser.js (neuf) | relecture d'app:stammdaten après l'écriture ; « NICHT gespeichert » en rouge si le serveur n'a rien écrit. Part serveur : chef-serveur-2 | aucun (texte d'écran) | ba03-l21-azk-modus-rueckgelesen : 2 rouges → 3 verts | fait (écran) |
| L05 | lohn/buero.js:237, :427, lohn/bueroDatiert.js | jour du calendrier exigé (2026-02-31, 2026-13-05 refusés) | aucun | ba03-l05-l07-l08 | fait |
| L07 | lohn/klaerung.js (fragen, antworten) | refus sur une Klärung verworfen | aucun | idem | fait |
| L08 | lohn/klaerung.js (anlegen) | refus dans un mois clos | aucun | idem (5 rouges → verts) | fait |
| L04 (réparation) | lohn/buero.js | les gardes L04 de M1.ba-03 décalaient buero.js de 23 lignes : lauf4/banc-doublon et sim5-verlauf-spanne-appelants (cités par numéro) rouges sur la branche. Gardes déplacées dans bueroDatiert.js ; buero.js = 1421 lignes comme la prod | (L04 reste AUS) | 2 rouges → verts | fait |
| L09 | lohn/bueroNachweisExcel.js:44 | journée Büro de plus de 9 h : 45 min de pause | aucun (document) | ba03-l09-l10-l13 | fait |
| L10 | ln/speicherFreigabe.js:34 | les PDF 2..n du LN libéré sont aussi libérés (sauf réclamés ailleurs) | aucun | idem | fait |
| L13 | lohn/stundenlohnTabelle.js:99 | sans mois clos : texte « datierte Kondition », pas « geschlossener Monat » | aucun | idem | fait |
| L29 | lohn/components/BueroTab.jsx:897 | frage() avant de rouvrir le mois Büro | aucun | ba03-l29-l30 | fait |
| L30 | lohn/components/LohnabzuegeTab.jsx:501 | abgelehnt = gris, überfällig = rouge | aucun | idem | fait |
| L25 | zeitbefund/adapter.js, leser.js:154 | le relevé Ist suit la personne (maId/name), pas la case | **AUS** `zeitbefund:ist_folgt_person`, fiche docs/schalter/zeitbefund-ba03-l25.md | ba03-l25-ist-folgt-person (AUS + AN) | fait |
| P032-1/3/4/5 | ln | déjà en prod (REV-LN 1111 : panelZeigen, lnZielReiter, lnTagGedeckt dokumente, anfordernWache) | — | bancs rev-ln-1111 | rien à refaire |

## Reprise M1.ba-03b — suite (12.11, 00:10–01:30Z)
| id | fichier | correction | interrupteur | banc | état |
|---|---|---|---|---|---|
| LN Karlsruhe (ba-04) | src/lib/lnw.js:455 | une Schicht FUTURE réclame ses Pflichtangaben → LN non envoyable/non signable. Faute dans src/lib : patch + banc routés à A.chef-lib (bus …re2e, URGENT …hp19), porté par M1 en BLOQUANT n°1. Ausfall passées : restent (Wortlaut 237, l.5506 : un LN par Baustelle pour tout son Leistungszeitraum) | — | — | routé |
| L21 (5 sites, M2 …m3pz) | lohn : LohnBereich.jsx (urlaubsentgelt, upRegelAb), azkAuszahlungRegel.js, VmaAussendienstFeld.jsx, nachweis/AussendienstKnopf.jsx | `geprueftSchreiben` : journal et succès après relecture ; sinon toast rouge. AzkAuszahlungFelder sans toast (chaîne de LohnBereich épinglée par B-13) : pas de faux journal, pas de toast | aucun | ba03-l21-fuenf-sites : 1 rouge → 4 verts | fait |
| BA06-B5 (ba-06 …4hl2) | abwesenheit/wirkung.js, urlaubGenehmigung.js | « Konto ohne Anspruch wird angelegt » / « Urlaubskonto neu angelegt » quand kontoNeu | aucun (affichage) | ba03-ba06b5 : 2 rouges → 3 verts | fait |
| BA06-B2 ① | — | Krank invisible au Lohn-Monat : NON reproduit. Serveur (PGlite) rend la Krank au profil lohn ; calcul (arguments de l'écran) rend katJe.krank 16 h non payée ; l'écran a les pastilles (LohnBereich.jsx:1329/1336). Hypothèse : lecture périmée côté navigateur (src/lib/storage). Walk k2b de ba-06 perdu avec sa session : rejeu non fait (ordre M1 : ne pas s'y enliser) | — | sondes jetables | OUVERT |
| BA06-B2 ② | src/lib/vertrag.js:226 | Urlaub payé sans Vertragsart (Wortlaut 153) : routé A.chef-lib derrière AUS `lohn:urlaub_ohne_vertrag_unbezahlt`, pris (l-refus 9b) | AUS (chez A) | — | routé |
| Réparations | ln/managementRepository.js (AB-122), abwesenheit/repository.js + ausDurchfuehrung.js (ba04-8), stundenlohnTabelle.js, azkAuszahlungRegel.js | rouges de la branche contre la prod : JOSAN-V2-001 ⑥, gs0 ⑦, K-1676 ②, 17-H1, B-13 | — | verts | fait |

Rouges restants, aussi rouges sur la prod 32q (pas de moi) : audit-knopf-ohne-grund, lauf4/gs0-d1, heritage, kontrollen, leser-anker-poser, sceaux-morts, lot-c/eigen-lesen-schnell, lot-f dokumente-seit + eigen-viele, mod-dispoteam p027, verwaltung sim5-t6u.
À REGÉNÉRER au train (src/lib, A) : `src/lib/echtzeitKarte.js` (node scripts/echtzeit-karte.mjs) — les clés d'interrupteur `lohn:*` et `zeitbefund:ist_folgt_person` y entrent ; banc w2-datenschicht P04 rouge tant que la carte n'est pas refaite.

## Étape 3 — gestes réels du Büro Lohn (banc local PGlite, 12.11, 01:00–02:10Z)
Scripts : scratchpad walk/ (drv.mjs, g1f, g2e, g3, g3b, g4*, g5b, gk). Comptes p-rolle-lohn / chefin / mitarbeiter (= Enno Sandmark).

| geste | verdict | mesure | suite |
|---|---|---|---|
| 1 corriger une heure (Stunden abrechnen 600 min, 09.11 Dorian) | PARTIEL → MARCHE (AN) | avant : Lohn-Monat reste 10:57 · 226,81 € même rechargé ; après AB-ZB1 (AN) : 10:00 · 204,00 € ; Verlauf `zeitbefund_abgerechnet` 657→600, par p-rolle-lohn, horodaté ; double tap = 1 écriture (AB-ZB2) | AB-ZB1 derrière AUS `zeitbefund:abrechnung_ohne_sid` : à allumer après comparaison staging |
| 2 clore le mois (octobre, passé) | MARCHE (après correction mineure) | module Lohn-Monat › « 🔒 Trotzdem schließen » (1 point grave ouvert) : motif obligatoire + mot SCHLIESSEN ; double tap = UN enregistrement `state:monatsabschluss[2026-10]` (erzwungen, motif, Schnappschuss 750,00 €, verlauf 1) ; après : « Stunden abrechnen » grisé (« Der Monat ist abgeschlossen … ») ; « Alle anwesend / Planzeiten übernehmen / Kasten durchgeführt » restaient cliquables et la porte refusait APRÈS le clic en réclamant un motif impossible (rien écrit) → corrigé : grisés AVANT le clic avec le refus nommé (zeitbefund, `spaetGesperrt`, banc ba03-g2-kasten-zu-vor-dem-klick rouge→vert) ; réouverture réservée (« Monat wieder öffnen », Admin/GF/Lohn). Novembre (en cours) reste non clôturable : voulu | — |
| 3 imprimer / exporter | MARCHE | CSV Lohn-Grundlage = écran ; DATEV sans Personalnummer = refus qui nomme ; DATEV avec = 1000 213,53 · 8106 13,28 · 1005 8,00 ; PDF Nachweis = écran (226,81 / VMA 8,00 / 234,81) | — |
| 4 le MA voit son Nachweis au téléphone (390) | BLOQUÉ (Nachweis) / PARTIEL (heures) | aucun Nachweis ni € côté MA (pas d'envoi « In der App » du Lohn-Nachweis ; clause 248 vise LN/Checkliste/Kontrolle, pas la paie — non construit sans décision) ; Stunden du MA : 18:57 h en novembre, le Lohn 10:57 h — la Nachtschicht du 10.11 attend son Konstat de Durchführung (D2, Lohn « ⏳ 1 Schicht wartet auf Konstat »), l'écran MA l'additionne depuis le plan sous la phrase « So rechnet die Lohnabrechnung » | BLOQUANT TERRAIN maDesign2/stunden/Stunden.jsx (hors module) |
| 5 Vorschuss retenu au bon mois, visible des deux côtés | PARTIEL | MA 300 € (double tap = 1 ligne) → Chefin genehmigt (fällig 15.11, accordé le 12 ≤ 15 : n°115) → Lohn « ✂ am 15. abgezogen » (double tap = 1 coupe) : 226,81 € (plafond Brutto), 73,19 € reportés au 15.12 avec motif ; Lohn-Monat module : Abzüge −226,81, Auszahlung 8,00 ; CSV Josan_Lohn_2026-11 : Abzuege 226,81 ; DATEV 2000 −226,81 ; cloche MA « 226,81 € … Offen bleiben 73,19 € » ; MAIS « Meine Vorschüsse » du MA dit seulement « 300,00 € genehmigt » | BLOQUANT TERRAIN antraege/MaSonstigeAntraege.jsx (hors module) |

BA06-B2 ① (rendu par ba-01, M1 01:23Z) — REPRODUIT : Krank genehmigt 12.–13.11 de Dorian (sans Vertrag) ; Lohn (automatisch) › Lohn-Monat (module) : « 🤒 2 Krank ⚠ Krank unbezahlt (kein Vertrag) » ; Lohn & Gehalt › Lohn-Monat (legacy, App.jsx LohnMonatView l.16734) : rien — la ligne n'a qu'une puce `katBetrag > 0`, et une Krank non payée vaut 0 €. La carte porte pourtant `katTage`/`katJe` (banc ba03-ba06b2-legacy-karte-traegt-krank, vert). Faute dans App.jsx (compte A) : patch routé.
Notes : le DATEV « Lohn-Grundlage » (legacy) n'a pas de ligne 2000 — voulu (brut, n°241, datevGrundlage.js) ; le DATEV du module l'a. Une écriture MA `POST app_state` refusée 403 (RLS) à chaque session MA du banc : clé non identifiée, sans effet visible.

## « Actif puis refusé » (ordre M1 02:20Z) — relecture zeitbefund / lohn / ln / abwesenheit
Le refus de la porte se dit AVANT le clic, avec sa phrase ; la porte reste le seul juge. Lignes des fichiers cités inchangées.
| écran | bouton(s) | état oublié | correction | banc |
|---|---|---|---|---|
| Zeiterfassung (Kasten) | Alle anwesend, Planzeiten übernehmen, Kasten durchgeführt | mois clos + profil §5.2 écarté | `spaetGesperrt` | ba03-g2-kasten-zu-vor-dem-klick |
| Zeiterfassung (lignes) | Präsenz, Ist von/bis/speichern, Freigeben, Durchführung, Korrektur | idem | prop `spaetSperre` | idem (vérifié au banc local, octobre clos) |
| Lohn-Monat (ligne) | Lohn freigeben | mois clos, Klärung ouverte de l'homme, Schicht ohne Satz | freigabeVorab.js (mêmes phrases, même ordre que `freigeben`) | ba03-freigabe-zeile-vorab |
| Lohn-Monat (ligne) | Freigabe zurücknehmen | mois clos | idem | idem |
| Konditionen (VMA) | VMA-Regel speichern | droit lohn.saetze_pflegen (l'écran lisait zuschlaege_bearbeiten) | `darfLohnsaetzePflegen` + vmaRechtText | idem |
| Klärung (Lohn) | Fall anlegen (×2), verwerfen, Verwerfen zurücknehmen, Entscheidung zurücknehmen | mois clos | `zuText` (phrase de monatVerriegelt) | idem |
| Konditionen Gültig ab | Speichern, Version zurücknehmen | mois clos du gueltigAb | `zuText` | idem |
| LN-Management | € RE setzen ✓ | mois clos | `reZuText` | ba03-re-setzen-monat-zu-vorab |
| LN-Dossier | Phase setzen / zurücknehmen | mois clos des jours touchés (le montage ne passait jamais `monatGeschlossen`) | lu dans LnDossier | idem |
Laissés, avec raison : MaAntragZurueckziehen (derrière un interrupteur éteint, refus de porte voulu par son en-tête, le MA ne lit pas forcément le registre des clôtures) ; NachweisTab « AZK Vormonat » (champ, seulement avec son interrupteur). Hors ligne : aucun refus trouvé (la Freigabe met en file et le dit).

## POINT D'ARRÊT (final, 12.11 05:20Z)
M1.ba-03b s'arrête. Branche m1/ba-03-paie-1111 : tête du wagon @c754e9fe9b (merge prod TRAIN 33 @8ccb1e3112 ; 869 fichiers / 9812 verts) ; ce commit n'ajoute que ce RAPPORT. Le 33a est fermé : le wagon paie passe au TRAIN 34, relu par A.chef-lib. Rejeu paie après le 34 : confié par M1 à un autre agent (banc local, scripts walk/ décrits plus haut).
Audit M2 lohn.md, lignes de M1 : toutes livrées (L04 L05 L07–L19 L21 L23–L25 L29 L30), interrupteurs AUS et fiches docs/schalter. Interrupteurs à allumer après comparaison staging : ceux des fiches lohn-ba03-*, zeitbefund-ba03-l25, zeitbefund-ba03-abzb1.
Revue 22-ln P032-1/3/4/5 : déjà couverte par REV-LN 1111 (bcc4173b58, dans la prod 33) ; ses 15 bancs p032-* verts sur cette tête — rien à faire ici.
Hors de moi, avec propriétaire :
· A.chef-lib — L01, L02, L03, L20 (src/lib) ; Urlaub payé sans Vertrag (BA06-B2 ②, `lohn:urlaub_ohne_vertrag_unbezahlt`) ; LN Karlsruhe (fait, a/l-refus-ln-zukunft-1111).
· A — L22, L28 (migrations) ; L26, L27 (App.jsx) ; BA06-B2 ① (App.jsx LohnMonatView : Krank non payée invisible, patch d'une ligne au bus …tc8s) ; regénérer src/lib/echtzeitKarte.js.
· M1.ba-01 — Stunden.jsx MA (Schicht en attente du Konstat comptée) et MaSonstigeAntraege (Vorschuss sans la coupe), bus …35t1.
· M1.c-lohn2 — L06 (non fondue).
Bancs .rouge de M2 : branche m2/audit-lohn-1111, src/modules/lohn/__tests__/audit-1111/, variable LOHN_AUDIT_ROUGE=1.
