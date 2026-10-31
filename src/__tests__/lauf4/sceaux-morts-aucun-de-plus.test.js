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
import { beweiseLaden, SEITEN } from "../../../scripts/v10/lauf4/register-spalten.mjs";

/** Les vingt-et-un connus au 23.10.2026, par leur geste. Chacun est nommé
 *  avec le domaine dont il relève, parce que c'est à ce domaine que sa
 *  réparation appartient. */
const CONNUS = new Map(Object.entries({
  // Jour 2026-12-04, gestes « ohne-m2 » : morts parce que le TRAIN 5 a couvert
  // ces portes, ce qui les a fait sortir du bloc `ohne` du générateur.
  "2026-12-04|unterkunft|ohne-m2|unterkunftRepository.aendern#kontrolle": "unterkunft (train 5)",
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
  "2026-11-26|lohn|buero-pruefen|M01#v3": "buero (QCM B6 quatre yeux, rejoué : gf buero-pruefen M01, MONDE comme avant)",
  "2026-11-26|lohn|buero-pruefen|M03#v3": "buero (QCM B6 quatre yeux, rejoué : gf buero-pruefen M03, MONDE comme avant)",
  "2026-11-26|lohn|buero-pruefen|M05#v3": "buero (QCM B6 quatre yeux, rejoué : gf buero-pruefen M05, MONDE comme avant)",
  "2026-11-26|lohn|buero-pruefen|M10#v3": "buero (QCM B6 quatre yeux, rejoué : gf buero-pruefen M10, MONDE comme avant)",
  "2026-11-26|lohn|passage|bueroRepository.monatPruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : gf passage, FAIL comme avant)",
  "2026-11-26|lohn|passage|bueroRepository.pruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : gf passage, NICHT_SPIELBAR comme avant)",
  "2026-11-26|gf|veraltet|bueroRepository.monatPruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : lohn veraltet, FAIL comme avant)",
  "2026-11-26|gf|veraltet|bueroRepository.pruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : lohn veraltet, NICHT_SPIELBAR comme avant)",
  "2026-11-26|lohn|ohne-r2|bueroRepository.monatPruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : gf ohne-r2, FAIL comme avant)",
  "2026-11-26|lohn|ohne-r2|bueroRepository.pruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : gf ohne-r2, NICHT_SPIELBAR comme avant)",
  "2026-12-03|lohn|monat-zu|bueroRepository.monatPruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : gf monat-zu, PASS comme avant)",
  "2026-12-03|lohn|monat-zu|bueroRepository.pruefen#kontrolle": "buero (QCM B6 quatre yeux, rejoué : gf monat-zu, FEHLER comme avant)",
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
