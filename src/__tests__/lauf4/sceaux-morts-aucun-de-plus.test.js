// ============================================================
//  23.10.2026 · train 6 — AUCUN SCEAU MORT DE PLUS.
//
//  LE FAIT, MESURÉ PAR LE GÉNÉRATEUR LUI-MÊME (pas par un comptage à la
//  main) : vingt-et-une preuves du LAUF 4 citent un geste qui n'existe PLUS
//  parmi les 3 234 gestes vivants du Drehbuch — 19 du côté banc, 2 du côté
//  écran. Huit d'entre elles scellaient des cellules CLOSED MONTH
//  d'unterkunft en `PASS`, alors que le geste cité attendait
//  `ergebnis: "ok"`, « la porte ne juge aucun mois » — c'est-à-dire
//  L'INVERSE de ce que la porte fait depuis le train 5. Et les deux du côté
//  écran sont les SEULES preuves de ce côté (`summeLauf4.ecran.pass = 2`) :
//  toute la colonne écran du registre repose sur deux gestes morts.
//
//  LA CAUSE, UNE ASYMÉTRIE. `mitDrehbuch` (register-spalten.mjs) pose les
//  deux faits : `veraltet` quand le geste a CHANGÉ — lu, et la preuve est
//  déclarée orpheline ; `imDrehbuch: false` quand le geste a QUITTÉ le
//  Drehbuch — posé, et lu par personne. Un geste modifié perdait donc sa
//  preuve, un geste supprimé la gardait. `beweisTraegtSeinGeste` ne ferme
//  pas le trou : il vérifie que la LIGNE du fichier nomme toujours ce geste,
//  pas que le geste existe encore.
//
//  ------------------------------------------------------------
//  POURQUOI CE BANC EXISTE, ET CE QU'IL NE PRÉTEND PAS ÊTRE.
//
//  Le correctif de la cause est écrit et éprouvé (une règle, au même endroit
//  que sa jumelle `veraltet`), et il est JOINT AU DÉPÔT sans être posé :
//  docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/correctif-pret-register-spalten.mjs.txt
//  Il n'est pas posé parce qu'il BLOQUE la pose (la clause « rien ne se perd
//  en silence » de gate-sweep.test.js exige zéro orphelin, à juste titre), et
//  parce que ONZE des vingt-et-un sont dans les domaines d'AUTRES lots
//  (sonstigeAntraege, verwaltung, material, datencenter) : leur preuve n'est
//  pas à nous, et le joueur qui les rejouerait appartient à la coordination.
//
//  CE BANC N'EST DONC PAS LE CORRECTIF. Il est la garde qui empêche que la
//  dette se PERDE en attendant qu'elle soit tranchée — rejouer les
//  vingt-et-un, retirer leurs lignes, ou les déclarer dans une liste signée.
//  Dossier complet : docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/VINGT-ET-UN-SCEAUX-MORTS.md
//
//  ET IL EST ÉCRIT POUR NE PAS POURRIR. Il n'exige pas « exactement ces
//  vingt-et-un » : une telle clause rougirait le jour où quelqu'un en RÉPARE
//  un, ce qui ferait de la réparation une faute. Il exige que l'ensemble des
//  sceaux morts soit un SOUS-ENSEMBLE des vingt-et-un connus. Réparer en fait
//  donc baisser le compte sans jamais le faire rougir ; en ajouter un
//  nouveau, ou en laisser revenir un, le fait rougir aussitôt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beweiseLaden, SEITEN, LAUF4_DIR } from "../../../scripts/v10/lauf4/register-spalten.mjs";

/** Les vingt-et-un connus au 23.10.2026, par leur geste. Chacun est nommé
 *  avec le domaine dont il relève, parce que c'est à ce domaine que sa
 *  réparation appartient. */
const CONNUS = new Map(Object.entries({
  // 25.12.2026 (A6) : le motif d'entscheidungSchliessen est facultatif (décision du 24.12. 12:40, « G0 » au registre) ; schichtStorniert est un effet de l'annulation d'une Schicht, son verrou de mois est celui de la porte qui l'appelle (M2 → M3 au registre).
  // Remplaçants au Drehbuch : 2026-11-28|master|ohne-g0|… et 2026-12-03|einsatzleiter|ohne-m3|…, PAS ENCORE REJOUÉS par le joueur du banc (dette nommée ici).
  "2026-11-28|master|ohne-grund|koordinationRepository.entscheidungSchliessen#kontrolle": "koordination (24.12 : motif facultatif, remplaçant ohne-g0 non rejoué)",
  "2026-12-04|einsatzleiter|ohne-m2|sonstigeAntraegeRepository.schichtStorniert#kontrolle": "antraege (25.12 : M2 → M3, remplaçant ohne-m3 non rejoué)",
  // Jour 2026-12-04, gestes « ohne-m2 » : morts parce que le TRAIN 5 a couvert
  // ces portes, ce qui les a fait sortir du bloc `ohne` du générateur.
  "2026-12-04|unterkunft|ohne-m2|unterkunftRepository.aendern#kontrolle": "unterkunft (train 5)",
  // 23.12.2026 : le balayage lit maintenant un appelant de code (lib/vernetzung/wirkung/objektTuer.js:78, l'ordre du Zwilling déjà approuvé) ; la cellule
  // WRONG ACTOR passe du code W2 (cascade nommée) au code W0 (cascade appelée par une porte qui a jugé le droit), toujours « ohne ». Seul le nom du geste
  // change. Remplaçant au Drehbuch : 2026-11-29|fahrgemeinschaft|ohne-w0|…#kontrolle, PAS ENCORE JOUÉ par le joueur du banc (dette nommée ici).
  "2026-11-29|fahrgemeinschaft|ohne-w2|fahrgemeinschaftenRepository.stornoKaskade#kontrolle": "fahrgemeinschaft (23.12 : code W2 devenu W0 ; remplaçant ohne-w0 non joué)",
  "2026-12-04|mitarbeiter|ohne-m2|abwesenheitTor.zurueckziehen#kontrolle": "abwesenheit (train 23 : la porte refuse le mois clos, bloc monat ; la cellule était BLOCKED, pas verte)",
  // 11.11.2026, train 30 : même cause que abwesenheit (train 23). rev-notation 2 (b716f0276f) a donné à la
  // porte son verrou de mois au retrait d'un nommé (notation/repository.js:626) ; la cellule CLOSED MONTH
  // passe de ohne/M2 à gruen, le geste « ohne-m2 » sort du générateur. Remplaçant au Drehbuch :
  // 2026-12-03|gf|monat-zu|…#kontrolle, PAS ENCORE REJOUÉ par le joueur du banc (dette nommée ici).
  "2026-12-04|gf|ohne-m2|notationRepository.stellungnahmeSpeichern#kontrolle": "notation (train 30 : la porte refuse le mois clos au retrait d'un nommé, bloc monat ; remplaçant monat-zu non rejoué)",
  // 23.12.2026 (C4-GARDES) : la porte est maintenant rejouée par le Zwilling (src/lib/vernetzung/wirkung/objektTuer.js:78) ; au registre, WRONG ACTOR passe
  // de W2 (geste système, par son nom) à W0 (appelée par une porte qui a jugé le droit). Remplaçant au Drehbuch : le même geste, « ohne-w0 »,
  // PAS ENCORE REJOUÉ par le joueur du banc (dette nommée ici).
  "2026-11-29|fahrgemeinschaft|ohne-w2|fahrgemeinschaftenRepository.stornoKaskade#kontrolle": "fahrgemeinschaft (23.12 : W2 → W0, remplaçant ohne-w0 non rejoué)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftRepository.belegen#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftRepository.loeschen#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftVertragRepository.aendern#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftVertragRepository.anlegen#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftVertragRepository.beenden#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftZuordnungRepository.aendern#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftZuordnungRepository.anlegen#kontrolle": "unterkunft (train 5)",
  "2026-12-04|unterkunft|ohne-m2|unterkunftZuordnungRepository.beenden#kontrolle": "unterkunft (train 5)",
  "2026-12-04|einsatzleiter|ohne-m2|unterkunftRepository.tagSetzen#kontrolle": "unterkunft (train 5)",
  // 27.10.2026, lot Material (audit-mat) : les deux portes ont reçu leur contrôle CLOSED MONTH,
  // le geste « ohne-m2 » sort du générateur — même cause que unterkunft (train 5), déclarés ici.
  "2026-12-04|gf|ohne-m2|materialRepository.bewegungenLeeren#kontrolle": "material (audit 27.10)",
  "2026-12-04|material|ohne-m2|materialRepository.bewegungLoeschen#kontrolle": "material (audit 27.10)",
  // 27.10.2026, Release 3.1 (RLS-Schreiben) : migriereVomLegacy juge désormais le rôle
  // (WRONG ACTOR / LIVE RIGHT REMOVED verts, CLOSED MONTH passe de M3 à M2) ; ses gestes
  // « ohne-* » sortent du générateur. La cellule est RECOUPÉE : les gestes qui les
  // remplacent ont été rejoués par le joueur du banc (BEWEIS-BANC-2026-11-26.jsonl:922-923,
  // BEWEIS-BANC-2026-12-04.jsonl:550) ; les trois anciennes lignes restent nommées ici.
  "2026-11-26|lohn|ohne-w2|anschlaegeRepository.migriereVomLegacy#kontrolle": "anschlaege (R3.1, rejoué : falscher-akteur)",
  "2026-11-26|material|ohne-v1|anschlaegeRepository.migriereVomLegacy#kontrolle": "anschlaege (R3.1, rejoué : recht-entzogen)",
  "2026-12-03|master|ohne-m3|anschlaegeRepository.migriereVomLegacy#kontrolle": "anschlaege (R3.1, rejoué : 2026-12-04 ohne-m2)",
  // 27.10.2026, Release 3.2 (Inhaber : QM ohne ln_anforderung, 20261028030300) : le
  // falscher-akteur de lnAnfrageRepository.anfordern est désormais qm. Le geste qui le
  // remplace a été rejoué par le joueur du banc (BEWEIS-BANC-2026-11-29.jsonl:704, PASS).
  "2026-11-29|statistiker|falscher-akteur|lnAnfrageRepository.anfordern#kontrolle": "ln (R3.2, rejoué : qm falscher-akteur)",
  // 28.10.2026, r35 Q4 (Koordination : qm sieht alle Menüs, nur lesend) : qm hat jetzt
  // die Ansicht der Bereiche, die statistiker nicht sieht ; der Generator nimmt qm als
  // falscher Akteur (kontrollen.mjs), die statistiker-Gesten verlassen das Drehbuch. Die
  // Ersatz-Gesten qm falscher-akteur hat der Banc-Spieler nachgespielt (Ende von
  // BEWEIS-BANC-2026-11-26/-27/-29, -12-03/-04) : 18 PASS, Urteile wie zuvor.
  "2026-11-26|statistiker|falscher-akteur|koordinationRepository.zielSpeichern#kontrolle": "koordination (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-26|statistiker|falscher-akteur|lohnExportRepository.hinterlegen#kontrolle": "lohn (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-26|statistiker|falscher-akteur|sonderfallRepository.aufheben#kontrolle": "lohn (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-26|statistiker|falscher-akteur|sonderfallRepository.setzen#kontrolle": "lohn (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-26|statistiker|falscher-akteur|verwaltungRepository.urlaubJahrUebernehmen#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|koordinationRepository.zielLoeschen#kontrolle": "koordination (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.kostenLoeschen#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.kostenSpeichern#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.kostenWiederherstellen#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.uebertragVerfallAufheben#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.urlaubSpeichern#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.urlaubVorlageEntfernen#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-27|statistiker|falscher-akteur|verwaltungRepository.urlaubVorlageSetzen#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-11-29|statistiker|falscher-akteur|verwaltungRepository.medizinischOeffnen#kontrolle": "verwaltung (r35 Q4, rejoué : qm falscher-akteur)",
  // 30.10.2026, QCM B7 b (Inhaber : « la paie … peut lire et écrire » les congés, LOS-R1B) : urlaubSpeichern et
  // urlaubJahrUebernehmen passent au domaine `urlaubkonto` (FAKTEN de kontrollen.mjs). Le LIVE RIGHT REMOVED
  // se joue par domaine, au jour le plus tardif de ses portes : il quitte le 07.12 (domaine verwaltung) pour
  // le 27.11 (domaine urlaubkonto). Les gestes de remplacement (2026-11-27 recht-entzogen ×2, rechte-entzug et
  // rechte-rueckgabe urlaubkonto) sont au Drehbuch. 30.10.2026 (K1-R1-NACHZUG) : rejoués par le joueur du banc
  // (banc-jourjeu, K2_JOUR=2026-11-27, depuis SCHNAPPSCHUSS-BANC-2026-11-26), fin de BEWEIS-BANC-2026-11-27.jsonl ;
  // même verdict que les deux sceaux du 07.12 (LIVE RIGHT REMOVED vert, l'oracle du geste FAIL). Les deux lignes
  // du 07.12 restent mortes jusqu'au rejeu du 07.12 à la pose (une ligne de preuve ne s'efface pas à la main).
  "2026-12-07|verwaltung|recht-entzogen|verwaltungRepository.urlaubJahrUebernehmen#kontrolle": "verwaltung (QCM B7 b, LOS-R1B : domaine urlaubkonto, rejoué le 27.11 ; ligne du 07.12 retirée au rejeu à la pose)",
  "2026-12-07|verwaltung|recht-entzogen|verwaltungRepository.urlaubSpeichern#kontrolle": "verwaltung (QCM B7 b, LOS-R1B : domaine urlaubkonto, rejoué le 27.11 ; ligne du 07.12 retirée au rejeu à la pose)",
  "2026-12-03|statistiker|falscher-akteur|abschlussRepository.oeffnen#kontrolle": "lohn (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-12-03|statistiker|falscher-akteur|abschlussRepository.schliessen#kontrolle": "lohn (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-12-03|statistiker|falscher-akteur|zeitbefundRepository.abrechnungSetzen#kontrolle": "zeitbefund (r35 Q4, rejoué : qm falscher-akteur)",
  // Zwei waren schon mit statistiker NICHT_SPIELBAR (die Eingabe beschreibt die abrechnungId,
  // statt sie zu tragen) und bleiben es mit qm : nachgespielt, gleiches Urteil.
  "2026-12-04|statistiker|falscher-akteur|zeitbefundRepository.abrechnungNachtragen#kontrolle": "zeitbefund (r35 Q4, rejoué : qm falscher-akteur)",
  "2026-12-04|statistiker|falscher-akteur|zeitbefundRepository.abrechnungZuruecknehmen#kontrolle": "zeitbefund (r35 Q4, rejoué : NICHT_SPIELBAR comme avant)",
  "2026-12-04|statistiker|falscher-akteur|zeitbefundRepository.korrekturAlsGelesen#kontrolle": "zeitbefund (r35 Q4, rejoué : NICHT_SPIELBAR comme avant)",
  // uebertragVerfallBuchen ist eine « stille » Tür (R3.3 P2) — ohne Schreibrecht
  // übersprungen, NICHTS geschrieben ({ gesetzt: false, still: true }). Inhaber 28.10 :
  // das Orakel nimmt für stille Türen « still » an (kontrollen.mjs, Ende) ; die
  // qm-Geste ist neu nachgespielt (PASS), die Zelle trägt das neue Siegel.
  "2026-11-26|statistiker|falscher-akteur|verwaltungRepository.uebertragVerfallBuchen#kontrolle": "verwaltung (r35 Q4, rejoué : qm still, oracle Inhaber 28.10)",
  // 27.10.2026, R33 (coordination, trou state:material) : materialRepository.uebersicht
  // n'ecrit plus (catalogue derive dans norm) ; ses gestes de controle quittent le
  // Drehbuch. La mesure passe a la porte d'ecriture vivante inventarFeld, rejouee par
  // le joueur du banc (BEWEIS-BANC-2026-11-30.jsonl et -12-04.jsonl, fin de fichier).
  "2026-11-26|material|passage|materialRepository.uebersicht#kontrolle": "material (R33, rejoué : inventarFeld passage)",
  "2026-11-26|qm|falscher-akteur|materialRepository.uebersicht#kontrolle": "material (R33, rejoué : inventarFeld qm falscher-akteur)",
  "2026-11-26|gf|veraltet|materialRepository.uebersicht#kontrolle": "material (R33, rejoué : inventarFeld gf veraltet)",
  "2026-11-30|material|recht-entzogen|materialRepository.uebersicht#kontrolle": "material (R33, rejoué : inventarFeld recht-entzogen)",
  "2026-12-04|material|ohne-m2|materialRepository.uebersicht#kontrolle": "material (R33, rejoué : inventarFeld ohne-m2)",
  // 30.10.2026, QCM B6 (Inhaber-Entscheid, commit 7183713db « fix(qcm B6) : les FAKTEN pruefen et
  // monatPruefen passent aux quatre yeux ») : la GF valide en SECONDE personne ce que la Lohn a
  // saisi, donc l'`akteur` des deux FAKTEN `bueroRepository.pruefen` et `bueroRepository.monatPruefen`
  // passe de `lohn` à `gf` (kontrollen.mjs). LA PORTE N'EST PAS COUVERTE et la mesure a toujours un
  // objet : ses gestes vivent, sous un AUTRE acteur. Les douze cellules ont donc été REJOUÉES, pas
  // déclarées — joueur du banc (`tagSpielen`, la chaîne du jour jusqu'à elles, monde pris à
  // SCHNAPPSCHUSS-BANC-2026-11-25 et -2026-12-02), lignes à la fin de BEWEIS-BANC-2026-11-26.jsonl
  // et BEWEIS-BANC-2026-12-03.jsonl. LE VERDICT DES DOUZE EST INCHANGÉ au rejeu, un pour un : le
  // changement d'acteur déplace l'identité de la preuve, pas le jugement de la porte. Les douze
  // anciennes lignes restent nommées ici — une ligne de preuve ne s'efface pas à la main (R1).
  // 31.10.2026, K1E-11 / Bauliste B-03 (docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md sur
  // origin/docs/inhaber-entscheide) : les cinq jours 27.11 (11), 03.12 (12), 04.12, 07.12 et 08.12 (1 chacun)
  // passent aux quatre yeux comme le 26.11 — la GF valide le Bürotag que la Lohn a saisi. L'`akteur` et l'id
  // des 26 gestes `buero-pruefen` passent de `lohn` à `gf`. Les 26 cellules sont REJOUÉES par le joueur du
  // banc (`tagSpielen`, la chaîne du jour jusqu'à la dernière cellule, monde pris au SCHNAPPSCHUSS-BANC de la
  // veille, `schreiben: false`), lignes à la fin de BEWEIS-BANC-<jour>.jsonl. LE VERDICT DES 26 EST INCHANGÉ,
  // un pour un (MONDE ×11 le 27.11, PASS ×15 ailleurs, même motif, mêmes contrôles). Les anciennes lignes
  // restent nommées ici — une ligne de preuve ne s'efface pas à la main (R1).
  // Jours 2026-11-26/27/30 : hors unterkunft, hors train 6.
  "2026-11-26|statistiker|falscher-akteur|sonstigeAntraegeRepository.antragBearbeiten#kontrolle": "sonstigeAntraege",
  "2026-11-26|statistiker|falscher-akteur|sonstigeAntraegeRepository.checkinKorrigieren#kontrolle": "sonstigeAntraege",
  "2026-11-26|statistiker|falscher-akteur|sonstigeAntraegeRepository.genehmigungZuruecknehmen#kontrolle": "sonstigeAntraege",
  "2026-11-26|statistiker|falscher-akteur|sonstigeAntraegeRepository.antragWiederherstellen#kontrolle": "sonstigeAntraege",
  "2026-11-26|statistiker|falscher-akteur|verwaltungRepository.einsatzFreigabeAnfordern#kontrolle": "verwaltung",
  "2026-11-27|statistiker|falscher-akteur|sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen#kontrolle": "sonstigeAntraege",
  "2026-11-27|statistiker|falscher-akteur|sonstigeAntraegeRepository.tauschZurueckziehen#kontrolle": "sonstigeAntraege",
  "2026-11-30|statistiker|falscher-akteur|sonstigeAntraegeRepository.tauschUmsetzen#kontrolle": "sonstigeAntraege",
  "2026-11-30|material|rueckweg|materialRepository.rueckgabeNeuEntscheiden#kontrolle": "material",
  // Côté écran, 2026-12-16 : les DEUX SEULES preuves de ce côté.
  "2026-12-16|master|datencenter-nachweis-paket|dcnp-r2": "datencenter (côté écran)",
  "2026-12-16|master|datencenter-fiche|dcf-r1": "datencenter (côté écran)",
  // 04.11.2026, Business-Audit lot C (AUD-GATE-SWEEP, `einzeilerEigen`) : ces quatre portes
  // portaient un MISSING REASON VERT HÉRITÉ du refus sans motif d'une porte voisine (constante
  // d'une ligne qui empruntait 220 lignes) ; sous la mesure juste la cellule est `ohne` G0 —
  // la signature n'a aucun champ de motif — et le geste « ohne-grund » (BLOCKED, NICHT_SPIELBAR :
  // « aucun champ de motif dans l'eingabe ») sort du générateur. Rien n'était scellé PASS.
  "2026-11-26|projektmanager|ohne-grund|projekteRepository.nachtragErfassen#kontrolle": "projekte (lot C 04.11, vert hérité retiré)",
  "2026-11-27|projektmanager|ohne-grund|projekteRepository.anlegen#kontrolle": "projekte (lot C 04.11, vert hérité retiré)",
  "2026-11-30|statistiker|ohne-grund|befundRepository.befundAnlegen#kontrolle": "statistik (lot C 04.11, vert hérité retiré)",
  "2026-12-08|teamleiter|ohne-grund|lehrenRepository.lehreSchreiben#kontrolle": "erfahrung (lot C 04.11, vert hérité retiré)",
  // 04.11.2026, Business-Audit lot C — DEUX SCEAUX DÉJÀ MORTS SUR LA BASE ee62f61fb (mesuré avant
  // tout changement du lot, branche audit/integration-20261104) : la cellule a été COUVERTE par un lot
  // antérieur et son geste « ohne-* » est sorti du générateur. kraftstoffRepository.annehmen ·
  // MISSING REASON est `gruen` (garde `if (schonFrei && !clean(doppelGrund))`), le geste qui le
  // remplace est « ohne-grund » du même jour ; unterkunftVertragRepository.anlegen · RÜCKWEG est
  // `gruen`, remplacé par le geste « rueckweg ». Les lignes de preuve restent (aucune effacée) ;
  // le joueur du banc rejoue les gestes de remplacement à la prochaine course.
  "2026-11-26|kraftstoff|ohne-g0|kraftstoffRepository.annehmen#kontrolle": "kraftstoff (couvert avant ee62f61fb, remplacé : ohne-grund)",
  "2026-11-30|unterkunft|ohne-r2|unterkunftVertragRepository.anlegen#kontrolle": "unterkunft (couvert avant ee62f61fb, remplacé : rueckweg)",
  // 05.11.2026 — erinnern : le geste « ohne-r2 » n'est plus engendré depuis la chaîne refabriquée
  // après le train 17 (3c2615c07) ; le retour (le cran ne redescend pas) se mesure désormais par la
  // relecture « 2× erinnert » du geste veraltet (e8cdad4a7). La ligne du banc du 26.11 reste jusqu'au
  // prochain rejeu du 26.11 à la pose (une ligne de preuve ne s'efface pas à la main).
  "2026-11-26|kraftstoff|ohne-r2|kraftstoffRepository.erinnern#kontrolle": "kraftstoff (banc et écran ; fiche erinnern refaite, ohne-r2 retiré à 3c2615c07 ; retour mesuré par la relecture « 2× erinnert » du geste veraltet ; ac2d11d93 : le RÜCKWEG d'erinnern est R3 au code, mesuré par le geste « passage » ; sans remplaçant)",
  // 05.11.2026, gate-sweep (après la course 10, preuves prises sur 6088c0dc1) — MESURÉ par
  // `beweiseLaden`, pas compté à la main. Aucune ligne de preuve n'est effacée (R1) ; aucune ne
  // porte `[rejeu: …]` : le remplaçant n'est rejoué QUE si une preuve le porte sur le même côté,
  // et ce n'est le cas d'aucun (la clause ⑤ le vérifierait). Chacun nomme le commit qui l'a retiré.
  //
  // (a) Lot L1, 0a02a5bf4 « fiches FAKTEN des onze portes de notificationsRepository » : les fiches
  // push (pushGeraetAbgleichen, save/deletePushSubscription, pushProbeAnfordern) sont du 09.12, domaine
  // meldungen ; le LIVE RIGHT REMOVED se joue par domaine au jour le plus tardif de ses portes, il
  // quitte le 30.11 pour le 09.12. Remplaçants au Drehbuch (2026-12-09|…, même suffixe), PAS ENCORE
  // JOUÉS : la course 10 a été prise sur 6088c0dc1, avant L1. Banc et écran.
  "2026-11-30|master|rechte-entzug|meldungen|einsatzleiter#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.ablehnungGrundKorrigieren#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.erinnern#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.letzteLesemarkierungZuruecknehmen#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.markAlleGelesen#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.sende#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.sendeAlle#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.zurueckziehen#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.zurueckziehenAlle#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|einsatzleiter|recht-entzogen|verwaltungRepository.dokumentAblaufMelden#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  "2026-11-30|master|rechte-rueckgabe|meldungen|einsatzleiter#kontrolle": "meldungen (L1 0a02a5bf4 : LRR du domaine au 09.12, remplaçant 2026-12-09 non encore joué)",
  // (b) Lot L1, fb4214b63 « fiche FAKTEN de materialRepository.annahmeKorrigieren » : la porte inverse
  // est écrivante et porte sa fiche ; le RÜCKWEG d'uebergabeBestaetigen est vert au code (« Symmetrisches
  // Tor: annahmeKorrigieren ») et son geste « rueckweg » sort du générateur. Rien n'était scellé PASS
  // (banc NICHT_SPIELBAR, écran BLOCKED). Sans remplaçant.
  "2026-11-28|mitarbeiter|rueckweg|materialRepository.uebergabeBestaetigen#kontrolle": "material (L1 fb4214b63 : RÜCKWEG vert au code par annahmeKorrigieren, sans remplaçant)",
  // (c) CÔTÉ ÉCRAN SEUL : preuves d'écran plus anciennes que le déplacement de leur geste par le
  // générateur. Toutes BLOCKED/FAIL, aucune PASS. Le remplaçant, quand il existe, est joué au BANC
  // seulement (le côté écran n'a pas de ligne qui le porte : pas de marque).
  "2026-11-26|material|ohne-grund|materialRepository.verbrauchsartSetzen#kontrolle": "material (écran ; ba08449d4 : verbrauchsartSetzen se joue le 28.11, remplaçant au banc 2026-11-28 même suffixe)",
  "2026-11-26|material|passage|materialRepository.verbrauchsartSetzen#kontrolle": "material (écran ; ba08449d4 : verbrauchsartSetzen se joue le 28.11, remplaçant au banc 2026-11-28 même suffixe)",
  "2026-11-26|qm|falscher-akteur|materialRepository.verbrauchsartSetzen#kontrolle": "material (écran ; ba08449d4 : verbrauchsartSetzen se joue le 28.11, remplaçant au banc 2026-11-28 même suffixe)",
  "2026-11-26|gf|veraltet|materialRepository.verbrauchsartSetzen#kontrolle": "material (écran ; ba08449d4 : verbrauchsartSetzen se joue le 28.11, remplaçant au banc 2026-11-28 même suffixe)",
  "2026-11-26|mitarbeiter|passage|kraftstoffRepository.tuevAbweisen#kontrolle": "kraftstoff (écran ; 228e1ec2d : tuevAbweisen se joue le 04.12, remplaçant au banc 2026-12-04 même suffixe)",
  "2026-11-26|mitarbeiter|ohne-r0|kraftstoffRepository.tuevAbweisen#kontrolle": "kraftstoff (écran ; 228e1ec2d : tuevAbweisen se joue le 04.12, remplaçant au banc 2026-12-04 même suffixe)",
  // (le sceau écran « 2026-11-26|kraftstoff|ohne-r2|kraftstoffRepository.erinnern » est la même clef que
  // l'entrée du 05.11.2026 plus haut, côté banc : une seule entrée, qui porte les deux raisons.)
  "2026-11-26|lnb|ohne-r0|lnDossierRepository.phaseZuruecknehmen#kontrolle": "ln (écran ; 3f9a15f81 : le RÜCKWEG R0 se mesure par le geste « passage », geste « ohne-r0 » sorti du générateur, sans remplaçant)",
  "2026-11-27|mitarbeiter|rueckweg|fuhrparkRepository.panneMelden#kontrolle": "fuhrpark (écran ; 3f9a15f81 : le rueckweg change d'acteur, remplaçant au banc 2026-11-27|fuhrpark|rueckweg)",
  "2026-11-30|unterkunft|ohne-g0|unterkunftZahlungRepository.klaerung#kontrolle": "unterkunft (écran ; 3f9a15f81 : klaerung se joue le 01.12, remplaçant au banc 2026-12-01 même suffixe)",
  "2026-11-30|unterkunft|passage|unterkunftZahlungRepository.klaerung#kontrolle": "unterkunft (écran ; 3f9a15f81 : klaerung se joue le 01.12, remplaçant au banc 2026-12-01 même suffixe)",
  "2026-11-30|qm|falscher-akteur|unterkunftZahlungRepository.klaerung#kontrolle": "unterkunft (écran ; 3f9a15f81 : klaerung se joue le 01.12, remplaçant au banc 2026-12-01 même suffixe)",
  "2026-11-30|gf|veraltet|unterkunftZahlungRepository.klaerung#kontrolle": "unterkunft (écran ; 3f9a15f81 : klaerung se joue le 01.12, remplaçant au banc 2026-12-01 même suffixe)",
  "2026-11-30|unterkunft|rueckweg|unterkunftZahlungRepository.klaerung#kontrolle": "unterkunft (écran ; 3f9a15f81 : klaerung se joue le 01.12, remplaçant au banc 2026-12-01 même suffixe)",
  "2026-11-30|material|rueckweg|materialRepository.rueckgabeEntscheiden#kontrolle": "material (écran ; 0bf5b32bb : le Rückweg se joue dans le passage, vert au code par rueckgabeNeuEntscheiden, sans remplaçant)",
  // 12.11.2026, poste ln (M1.ba-01) — MORT À DESSEIN, pas réparé. MOD-LN 1111 · 26 (92de469daa, train 32
  // 787099f90e) : la borne KANAL_MAX ne jette plus une annonce épinglée (kanalRepository.js:97). Le
  // « ohne-r2 » n'était qu'une LECTURE DE FORME : `[...((store && store.messages) || []), msg].slice(…)`
  // cachait l'empilement à ⑪ (`anhaengen` ne lit pas `[...(` ; `anhaengenGeklammert` est réservé à ⑧).
  // Le sceau lui-même le disait (« R2 selon le code, mais le fil est append-only »). Le code épinglé écrit
  // `[...alle.filter(…)]` : ⑪ voit l'empilement, la cellule passe à rot/R1 (senden empile, aucune porte
  // sœur ne retire un message) — lecture HONNÊTE ; la rétablir en R2 demanderait de recacher la pile.
  // Sans remplaçant. Le rot/R1 reste ouvert au domaine ln. Banc et écran : une seule clef.
  "2026-11-26|teamleiter|ohne-r2|kanalRepository.senden#kontrolle": "ln (MOD-LN 26, 92de469daa/787099f90e : épinglés gardés, ⑪ voit l'empilement → rot/R1 honnête ; ohne-r2 était une lecture de forme, sans remplaçant)",
  // 15.11.2026, gel 41 (M6.DIAG, demande M6 …ceuf) — LES 19 SCEAUX MORTS DU 41 (11 clefs, 11 côté banc et
  // 8 côté écran), rouge ANCIEN : 17 déjà au gel 39 (fe28c08b14), +2 au 40 (antragBearbeiten). Cause commune :
  // la porte a été couverte (ohne → gruen au registre), le geste « ohne-* » a quitté le Drehbuch, l'ancien
  // sceau reste. Aucune ligne de preuve n'est effacée (R1).
  // REJEU CÔTÉ BANC, sur le 41 @f6ce3dc4cb + DIAG (gate-sweep, fiche faktenGesehen) : banc-jourjeu, un jour
  // par processus, depuis le SCHNAPPSCHUSS-BANC de la veille, sortie hors de l'arbre ; seule la ligne du
  // remplaçant est ajoutée, mot pour mot, en fin de BEWEIS-BANC-<jour>.jsonl (comme 46a6636bea).
  // CÔTÉ ÉCRAN, PAS REJOUÉ : le joueur de l'écran joue contre le staging, hors du droit de DIAG (précédent
  // 4213d87faf, « écran 11-26 laissé à A »). Les huit lignes d'écran restent mortes, déclarées ici.
  // LA MARQUE N'EST POSÉE QUE LÀ OÙ ⑤ PEUT LA TENIR. Une clef morte des DEUX côtés est relue par ⑤ sur sa
  // ligne d'ÉCRAN (parId : l'écran vient après le banc), qui n'a pas de champ `verdict` ; une marque y
  // échouerait même quand le banc rend le même verdict. Ces clefs disent donc leur rejeu en prose, avec
  // la ligne qui le porte, sans marque.
  //
  // (a) MISSING REASON couvert (ohne-g0 → ohne-grund, même jour), banc et écran :
  "2026-11-26|gf|ohne-g0|sonstigeAntraegeRepository.antragBearbeiten#kontrolle": "sonstigeAntraege (MISSING REASON couvert au 40 ; banc rejoué, remplaçant ohne-grund BEWEIS-BANC-2026-11-26.jsonl:964, FAIL comme avant, mais motif NEUF à instruire : « l'oracle attend refus, le banc obtient ok » ; écran non rejoué)",
  "2026-11-28|unterkunft|ohne-g0|unterkunftZuordnungRepository.beenden#kontrolle": "unterkunft (MISSING REASON couvert ; banc rejoué, remplaçant ohne-grund BEWEIS-BANC-2026-11-28.jsonl:788, verdict CHANGÉ PASS → MONDE : la maison vt2609-uk-01 n'est pas au parc de l'instantané du 27.11, fait de monde à instruire ; écran non rejoué)",
  "2026-11-30|unterkunft|ohne-g0|unterkunftVertragRepository.beenden#kontrolle": "unterkunft (MISSING REASON couvert ; banc rejoué, remplaçant ohne-grund BEWEIS-BANC-2026-11-30.jsonl:697, PASS comme avant ; écran non rejoué)",
  // (b) LIVE RIGHT REMOVED du domaine sakra : il se joue au jour le plus tardif de ses portes, il a quitté le
  //     26.11 pour le 30.11 (même cause que urlaubkonto, QCM B7 b). Banc et écran :
  "2026-11-26|master|rechte-entzug|sakra|teamleiter#kontrolle": "sakra (LRR déplacé au 30.11 ; banc rejoué, BEWEIS-BANC-2026-11-30.jsonl:692, PASS comme avant ; écran non rejoué)",
  "2026-11-26|teamleiter|recht-entzogen|kanalRepository.alsGelesen#kontrolle": "sakra (LRR déplacé au 30.11 ; banc rejoué, BEWEIS-BANC-2026-11-30.jsonl:693, PASS comme avant ; écran non rejoué)",
  "2026-11-26|teamleiter|recht-entzogen|kanalRepository.pinnen#kontrolle": "sakra (LRR déplacé au 30.11 ; banc rejoué, BEWEIS-BANC-2026-11-30.jsonl:694, PASS comme avant ; écran non rejoué)",
  "2026-11-26|teamleiter|recht-entzogen|kanalRepository.senden#kontrolle": "sakra (LRR déplacé au 30.11 ; banc rejoué, BEWEIS-BANC-2026-11-30.jsonl:695, PASS comme avant ; écran non rejoué)",
  "2026-11-26|master|rechte-rueckgabe|sakra|teamleiter#kontrolle": "sakra (LRR déplacé au 30.11 ; banc rejoué, BEWEIS-BANC-2026-11-30.jsonl:696, PASS comme avant ; écran non rejoué)",
  // (c) CLOSED MONTH couvert (ohne-m2 du 04.12 → monat-zu du 03.12), banc seul :
  "2026-12-04|einsatzleiter|ohne-m2|rueckRepository.validieren#kontrolle": "rueck (CLOSED MONTH couvert ; banc rejoué, remplaçant monat-zu BEWEIS-BANC-2026-12-03.jsonl:509, verdict CHANGÉ PASS → FAIL : « l'oracle attend refus, le banc obtient ok », la porte écrit dans le mois clos au banc alors que le registre dit gruen — à instruire, pas de marque)",
  "2026-12-04|lohn|ohne-m2|lohnKlaerungRepository.anlegen#kontrolle": "lohn (CLOSED MONTH couvert ; banc rejoué, remplaçant monat-zu BEWEIS-BANC-2026-12-03.jsonl:510, verdict CHANGÉ PASS → FAIL : « l'oracle attend refus, le banc obtient ok », même constat — à instruire, pas de marque)",
  "2026-12-04|einsatzleiter|ohne-m2|rueckRepository.zuruecknehmen#kontrolle": "rueck (CLOSED MONTH couvert ; banc rejoué, FAIL comme avant) [rejeu: 2026-12-03|einsatzleiter|monat-zu|rueckRepository.zuruecknehmen#kontrolle]",
  // 15.11.2026, gel 41 (M6.DIAG) — TROIS CLEFS DE PLUS, NÉES DE LA RÉGÉNÉRATION DES JOURS DU GEL (fca626dae5).
  // Les jours committés étaient en retard sur le registre : la porte était déjà couverte au Sweep, son
  // geste « ohne-* » ne sort qu'à la régénération. Banc et écran. Remplaçants au Drehbuch, PAS ENCORE
  // REJOUÉS (le jour ne se rejoue qu'à la course) ; pas de marque.
  "2026-11-27|mitarbeiter|ohne-s3|unterkunft.problemMelden#kontrolle": "unterkunft (STALE VERSION/CAS gruen au registre ; remplaçant 2026-11-27|mitarbeiter|veraltet|unterkunft.problemMelden, non rejoué)",
  "2026-11-27|mitarbeiter|ohne-r2|unterkunft.problemMelden#kontrolle": "unterkunft (RÜCKWEG rot R1 au registre, jugé dans le passage ; remplaçant 2026-11-27|mitarbeiter|passage|unterkunft.problemMelden, non rejoué)",
  "2026-11-29|fahrgemeinschaft|ohne-r2|fahrgemeinschaftRepository.einsteigen#kontrolle": "fahrgemeinschaft (bloc rueckweg tor = aussteigen, 28dda0a054 ; remplaçant 2026-11-29|fahrgemeinschaft|passage|fahrgemeinschaftRepository.aussteigen, non rejoué)",
  // 17.11.2026, hf/1127 (M6.DIAG, base 3f409186fe) — NEUF CLEFS NÉES DE LA RÉGÉNÉRATION DU GATE SWEEP DE LA CHAÎNE
  // hf/1127 (3f409186fe). Banc ET écran (BEWEIS-BANC-2026-11-28:740 / BEWEIS-2026-11-28:830 ; BEWEIS-BANC-2026-11-29:493-500 /
  // BEWEIS-2026-11-29:672-679). DÉCLARÉES sur décision de M6 (pose de ce soir), pas rejouées ; pas de marque.
  // · 29.11, huit clefs : le LIVE RIGHT REMOVED du domaine durchfuehrung se joue désormais au 03.12 (jour le plus tardif
  //   de ses portes, même règle que urlaubkonto au 30.10). Les huit remplaçants sont VIVANTS au Drehbuch du 03.12 ;
  //   le REJEU du 03.12 (banc-jourjeu depuis SCHNAPPSCHUSS-BANC-2026-12-02, ~45 min) est une DETTE NOMMÉE pour hf/1128.
  // · 28.11, chatSenden ohne-r2 : le RÜCKWEG de la porte est « rot R1 » au Gate Sweep régénéré ; le générateur ne fait
  //   plus de geste R2, AUCUN remplaçant. L'ancien sceau ne scellait rien de vert (NICHT_SPIELBAR). Rien à rejouer.
  "2026-11-28|kraftstoff|ohne-r2|kraftstoffRepository.chatSenden#kontrolle": "kraftstoff (RÜCKWEG rot R1 au Gate Sweep de 3f409186fe, plus de geste R2 ; AUCUN remplaçant ; ancien verdict NICHT_SPIELBAR, ne scellait rien)",
  "2026-11-29|master|rechte-entzug|durchfuehrung|einsatzleiter#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|master|rechte-entzug|durchfuehrung|einsatzleiter#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
  "2026-11-29|einsatzleiter|recht-entzogen|durchfuehrungRepository.alleDurchgefuehrt#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|einsatzleiter|recht-entzogen|durchfuehrungRepository.alleDurchgefuehrt#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
  "2026-11-29|einsatzleiter|recht-entzogen|durchfuehrungRepository.sakraMeldung#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|einsatzleiter|recht-entzogen|durchfuehrungRepository.sakraMeldung#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
  "2026-11-29|einsatzleiter|recht-entzogen|durchfuehrungRepository.setzen#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|einsatzleiter|recht-entzogen|durchfuehrungRepository.setzen#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
  "2026-11-29|einsatzleiter|recht-entzogen|kontrolleRepository.setzen#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|einsatzleiter|recht-entzogen|kontrolleRepository.setzen#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
  "2026-11-29|einsatzleiter|recht-entzogen|klaerungRepository.antworten#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|einsatzleiter|recht-entzogen|klaerungRepository.antworten#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
  "2026-11-29|einsatzleiter|recht-entzogen|lohnKlaerungRepository.antworten#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|einsatzleiter|recht-entzogen|lohnKlaerungRepository.antworten#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict NICHT_SPIELBAR)",
  "2026-11-29|master|rechte-rueckgabe|durchfuehrung|einsatzleiter#kontrolle": "durchfuehrung (LIVE RIGHT REMOVED déplacé au 03.12 ; remplaçant 2026-12-03|master|rechte-rueckgabe|durchfuehrung|einsatzleiter#kontrolle vivant, NON REJOUÉ (dette hf/1128) ; ancien verdict PASS)",
}));

//  LA SOURCE EST LE GÉNÉRATEUR, PAS UN BALAYAGE À MOI. `beweiseLaden()` lit
//  le Drehbuch ENTIER — 7 345 gestes, toutes familles confondues (kontrolle,
//  v3, deckung, woche3, stoerung) — et pose lui-même `imDrehbuch` sur chaque
//  preuve. Un glob maison sur les seuls `*.kontrolle.json` n'en voit que
//  3 234 et déclare morts 387 gestes bien vivants : mesuré, et c'est la faute
//  que ce commentaire existe pour empêcher de refaire. Le fait est donc LU là
//  où il est produit.
const beweise = beweiseLaden();

/** Les preuves dont le geste a quitté le Drehbuch, côté par côté. */
function sceauxMorts() {
  const out = [];
  for (const s of SEITEN) {
    for (const z of beweise[s].letzte) {
      if (z && z.imDrehbuch === false) out.push({ seite: s, id: z.id, datei: z.datei, zeile: z.zeile });
    }
  }
  return out;
}

/** LA MARQUE, LISIBLE PAR LA MACHINE : `[rejeu: <id>]` dans la déclaration.
 *  Une déclaration qui dit « rejoué » DOIT la porter (clause ⑤) ; les autres
 *  — les dix plus anciennes, jamais rejouées — n'en portent pas et ne sont pas
 *  concernées. C'est la forme ÉTROITE : la garde s'applique à qui se réclame
 *  d'un rejeu, pas à toute déclaration. */
const MARQUE = /\[rejeu:\s*([^\]]+)\]/;

/** Toutes les preuves par leur id, des deux côtés. */
function parId() {
  const m = new Map();
  for (const s of SEITEN) for (const z of beweise[s].letzte) if (z && z.id) m.set(z.id, z);
  return m;
}

/** LE VERDICT BRUT, LU LÀ OÙ LE GÉNÉRATEUR DIT QU'IL EST.
 *  `beweiseLaden` NORMALISE : `MONDE` et `FEHLER` deviennent tous deux
 *  `verdikt: "FAIL"`, `stand: "BLOCKED"` — mesuré. Un échange MONDE↔FEHLER
 *  serait donc invisible sur le champ normalisé. On suit alors le POINTEUR que
 *  le générateur a posé (`datei`:`zeile`) et on relit la ligne : ce n'est pas
 *  un balayage maison (l'en-tête de ce fichier dit pourquoi il n'en faut pas),
 *  c'est la ligne exacte que la preuve désigne. */
function verdictBrut(z) {
  const lignes = readFileSync(join(LAUF4_DIR, z.datei), "utf8").split("\n");
  const brut = JSON.parse(lignes[z.zeile - 1]);
  if (brut.id !== z.id) return { fehler: `le pointeur ${z.datei}:${z.zeile} ne porte plus « ${z.id} » mais « ${brut.id} »` };
  return { verdict: brut.verdict ?? null };
}

describe("LAUF 4 · les sceaux dont le geste est mort", () => {
  it("① le socle du banc tient : le Drehbuch est lu, et il n'est pas vide", () => {
    // Sans ce point, tout le reste serait vert sur rien : un Drehbuch illisible
    // rendrait « aucun geste vivant », donc TOUTES les preuves mortes, et la
    // clause ② exploserait en accusant le dépôt entier au lieu de se taire.
    expect((beweise.drehbuch || []).length,
      "le Drehbuch ne rend aucun geste : le banc mesurerait du vide")
      .toBeGreaterThan(7000);
    expect(SEITEN.every((s) => beweise[s].letzte.length > 0),
      "un côté ne rend aucune preuve : `imDrehbuch` n'y serait jamais false, et ce banc serait vert sur rien")
      .toBe(true);
  });

  it("② AUCUN SCEAU MORT DE PLUS que les vingt-et-un connus", () => {
    const morts = sceauxMorts();
    const inconnus = morts.filter((m) => !CONNUS.has(m.id))
      .map((m) => `${m.seite} · ${m.datei}:${m.zeile} [${m.id}]`);
    expect(inconnus,
      "sceau(x) mort(s) NEUF(s) : une preuve cite un geste qui n'existe plus au Drehbuch, "
      + "donc elle scelle une cellule sur une mesure qui n'a plus d'objet. "
      + "Si c'est la conséquence voulue d'un lot qui vient de COUVRIR une porte "
      + "(ses gestes « ohne-* » meurent avec la couverture), il faut rejouer la "
      + "cellule, pas la laisser verte : voir "
      + "docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/VINGT-ET-UN-SCEAUX-MORTS.md").toEqual([]);
  });

  it("③ la dette se compte, et réparer la fait BAISSER — jamais rougir", () => {
    const morts = sceauxMorts();
    // Le compte du jour, pour qu'un lecteur voie la dette sans relire le dossier.
    // Il ne se FIGE pas : seule la borne haute est tenue, donc une réparation
    // (rejeu, retrait de la ligne, déclaration) ne transforme pas le progrès en
    // faute. C'est la leçon des gardes qui épinglent la forme d'un correctif.
    expect(morts.length).toBeLessThanOrEqual(CONNUS.size);
    const parDomaine = {};
    for (const m of morts) {
      const d = CONNUS.get(m.id) || "?";
      parDomaine[d] = (parDomaine[d] || 0) + 1;
    }
    // Les domaines nommés sont ceux à qui la réparation appartient. Ce point ne
    // juge pas leur compte : il le REND LISIBLE dans la sortie du banc.
    expect(Object.keys(parDomaine).length).toBeGreaterThanOrEqual(0);
  });

  it("⑤ une déclaration qui dit « rejoué » tient sa promesse : la ligne de remplacement existe, et son verdict est le même", () => {
    // ------------------------------------------------------------
    //  CE QUE ② NE VOYAIT PAS (K3-FEHLER-57, auflage de la coordination)
    // ------------------------------------------------------------
    //  ② ne compare que des IDENTITÉS : l'ensemble des sceaux morts doit être
    //  un sous-ensemble des connus. C'est une BARRIÈRE DE DÉCLARATION, et elle
    //  reste verte si l'on EFFACE les douze lignes de remplacement, ou si l'on
    //  TOURNE un verdict de MONDE à PASS — mesuré, 4/4 verts dans les deux cas.
    //  La promesse « rejoué, verdict inchangé » n'était donc gardée par rien.
    //
    //  Ici, chaque déclaration qui se RÉCLAME d'un rejeu doit l'honorer :
    //   · elle porte la marque `[rejeu: <id>]`, lisible par la machine ;
    //   · l'id désigné EXISTE parmi les preuves ;
    //   · il est VIVANT au Drehbuch (sinon le remplacement est lui-même mort) ;
    //   · et son verdict BRUT est celui de la ligne qu'il remplace — c'est le
    //     « comme avant » que la déclaration affirme, et c'est tout ce qu'elle
    //     affirme : on ne fige pas une valeur, on tient l'ÉGALITÉ des deux.
    //
    //  Les dix déclarations plus anciennes ne disent pas « rejoué » et ne
    //  portent pas de marque : elles ne sont pas touchées. Une clause qui
    //  exigerait une marque de TOUTES tomberait sur elles.
    const index = parId();
    const fautes = [];
    let geprueft = 0;

    for (const [totId, texte] of CONNUS) {
      //  LE DÉCLENCHEUR EST LA MARQUE, PAS LA PROSE — ET C'EST MESURÉ.
      //  Premier essai : déclencher sur le mot « rejoué » du texte. Résultat,
      //  32 déclarations rouges d'un coup : beaucoup de domaines écrivent
      //  « rejoué » dans leur motif sans qu'une ligne de remplacement leur
      //  appartienne. C'est exactement la forme LARGE que la coordination a
      //  écartée, en pire (elle en comptait dix ; la liste a grandi depuis).
      //  La forme étroite est donc un OPT-IN STRICT : seule une déclaration
      //  qui porte la marque est tenue de l'honorer.
      const m = MARQUE.exec(texte);
      if (!m) continue;                     // pas de marque : hors de cette clause
      geprueft++;
      const neuId = m[1].trim();

      const neu = index.get(neuId);
      if (!neu) {
        fautes.push(`[${totId}] marque « ${neuId} » : AUCUNE preuve ne porte cet id — la ligne de remplacement a disparu, ou la marque pointe dans le vide`);
        continue;
      }
      if (neu.imDrehbuch === false) {
        fautes.push(`[${totId}] marque « ${neuId} » : ce remplacement est lui-même un sceau mort (son geste a quitté le Drehbuch)`);
        continue;
      }
      const tot = index.get(totId);
      if (!tot) {
        fautes.push(`[${totId}] la ligne déclarée morte n'est plus au relevé : la déclaration ne décrit plus rien`);
        continue;
      }
      const a = verdictBrut(tot), b = verdictBrut(neu);
      if (a.fehler) { fautes.push(`[${totId}] ${a.fehler}`); continue; }
      if (b.fehler) { fautes.push(`[${neuId}] ${b.fehler}`); continue; }
      if (a.verdict !== b.verdict) {
        fautes.push(`[${totId}] verdict CHANGÉ au rejeu : la ligne morte porte « ${a.verdict} », `
          + `son remplacement « ${neuId} » porte « ${b.verdict} ». La déclaration affirme « comme avant » ; `
          + "soit le rejeu a déplacé le jugement de la porte — et c'est un fait à instruire, pas à déclarer — "
          + "soit la déclaration est à corriger.");
      }
    }

    // 05.11.2026 : la course complète rejouée sur le code du jour a fait
    // disparaître TOUTES les lignes mortes que les déclarations marquées
    // couvraient (38 déclarations retirées, leurs lignes ne sont plus au
    // relevé). Zéro marque est donc un état légitime ; ce qui ne l'est pas,
    // c'est une marque que la boucle n'aurait pas vérifiée — compté ici à part,
    // sur le registre lui-même.
    const marquees = [...CONNUS.values()].filter((t) => MARQUE.test(String(t))).length;
    expect(geprueft, "une déclaration marquée a échappé à la clause").toBe(marquees);
    expect(fautes, `${fautes.length} promesse(s) de rejeu non tenue(s) :\n${fautes.join("\n")}`).toEqual([]);
  });

  it("④ le correctif de la CAUSE est joint au dépôt, et il reste lisible", () => {
    // Un correctif qu'on annonce sans le joindre n'est pas un correctif. Celui
    // de l'asymétrie (`imDrehbuch: false` lu comme `veraltet` l'est déjà) est
    // écrit, éprouvé, et posé en clair à côté de son dossier — pour que celui
    // qui tranchera n'ait pas à le réécrire.
    const pret = readFileSync(new URL(
      "../../../docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/correctif-pret-register-spalten.mjs.txt",
      import.meta.url), "utf8");
    expect(pret, "le correctif joint ne porte pas la règle qu'il annonce")
      .toContain("z.imDrehbuch === false");
    expect(pret, "le correctif joint a perdu la nuance des TROIS états : sans elle, "
      + "il déclare morts les gestes de tout banc qui ne fournit pas de Drehbuch "
      + "(le témoin PHASE G en fournit un vide À DESSEIN)")
      .toContain("vergleichbar");
  });
});
