// ============================================================
//  LAUF 4 · GS-0 · D3 ⑦ — DEUX RÜCKWEG QUI REMETTENT L'ÉTAT ET QU'ON COMPTE
//  ROUGES POUR LA TRACE QU'ILS GARDENT EXPRÈS.
//
//  CE QUE LA PREUVE DIT. Deux cellules RÜCKWEG, et dans les deux l'inverse a
//  RÉUSSI (`mesure.ergebnis: "ok"`, aucun refus) :
//    · `dokumentregisterZeigerRepository.zeigerSetzenViele` (11-28:680)
//      « zeigerSchliessen ne remet pas l'état d'avant :
//        geschlossenAm : null → "<zeit>" ; geschlossenVon : null → "le propriétaire" ;
//        grund : null → "LAUF 4, essai R2 : semis annulé" »
//    · `koordinationRepository.entscheidungAblehnen` (11-28:713)
//      « entscheidungAufschubZuruecknehmen ne remet pas l'état d'avant :
//        state:koordination.entscheidungAufschuebe : [...] → [...] »
//  Les trois champs du premier sont EXACTEMENT ce que l'inverse écrit par
//  doctrine ; le second garde sa ligne et y pose sa marque de reprise.
//
//  LES DEUX DOCTRINES, À LEUR LIGNE, DANS LE PRODUIT :
//    · « RETIRER UN RATTACHEMENT (porte `zeigerSchliessen`) : le lien se CLÔT
//      avec son motif, il ne s'efface pas. Sans motif, la porte refuse : une
//      couverture qui tombe doit pouvoir dire pourquoi. »
//      (`datencenter/registerRepository.js:434-437`)
//    · `entscheidungAufschubZuruecknehmen` garde la ligne et y écrit
//      `zurueckgezogen`, `zurueckGrund`, `zurueckVon`, `zurueckAm`
//      (`koordination/repository.js:1850-1853`) : une reprise se voit, elle
//      n'efface pas le refus qu'elle reprend.
//  Un Rückweg qui EFFACERAIT ces lignes serait le défaut : la couverture
//  tombée ne dirait plus pourquoi, et la reprise ne se verrait plus.
//
//  POURQUOI LE CONTRÔLE LES COMPTE ROUGES, ET CE N'EST PAS UN CAPRICE. Le
//  contrôle juge l'état remis « comme l'écran le relit » quand le geste DÉCLARE
//  ses lecteurs, et il dit lui-même que la trace gardée exprès n'est pas un
//  écart (`banc/pruefer.mjs` : « La trace que le Rückweg garde exprès
//  (corbeille, n°430 ; la décision reprise, `gepruefetZurueck`) n'est pas un
//  écart. Sans lecteur, on retombe sur le footprint du magasin, plus stricte »).
//  Or les DEUX gestes déclarent `lesen: []` (relevé dans les deux preuves) :
//  faute de lecteur, le footprint du magasin s'applique, et il voit forcément
//  les champs de la clôture et de la reprise.
//  **Ce n'est donc ni la porte, ni le contrôle : c'est la FICHE qui ne nomme
//  pas le lecteur de son écran.** Propriétaire du remède : M4 (le registre des
//  gestes, `kontrollen.mjs` / le Drehbuch) — nommer le lecteur que l'écran
//  relit, et les deux cellules se jugeront « comme l'écran le relit ».
//  Aucune ligne de produit ne change ici, et surtout pas celles-ci : effacer la
//  trace pour verdir, c'est éteindre une clause pour verdir.
//
//  CE QUE CE BANC NE DIT PAS : que tout « ne remet pas l'état d'avant » soit de
//  cette famille. Il ne joue QUE ces deux paires ; un Rückweg qui laisse autre
//  chose que SA trace documentée reste un rouge à instruire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const RR = await import("../../modules/datencenter/registerRepository.js");
const { dokumentregisterRepository, dokumentregisterZeigerRepository } = RR;
const K = await import("../../modules/koordination/repository.js");
const { koordinationRepository, KOORD_KEY } = K;

const REGISTRE = "src/modules/datencenter/registerRepository.js";
const KOORD = "src/modules/koordination/repository.js";
const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";

/** Les champs qu'un enregistrement porte en plus ou en moins, après/avant. */
const ecart = (avant, apres) => {
  const out = [];
  for (const k of new Set([...Object.keys(avant || {}), ...Object.keys(apres || {})])) {
    const a = (avant || {})[k]; const b = (apres || {})[k];
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push(k);
  }
  return out.sort();
};

beforeEach(async () => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("LAUF 4 · GS-0 · D3 ⑦ la trace que le Rückweg garde exprès", () => {
  it("① zeigerSetzenViele → zeigerSchliessen : l'inverse réussit, et le seul résidu est la clôture documentée", async () => {
    await dokumentregisterRepository.ablegen(
      { wurzel: "gs0-wurzel-7", titel: "Mesure GS-0", art: "dokument" }, { von: "GS-0" });
    const semis = await dokumentregisterZeigerRepository.zeigerSetzenViele(
      [{ wurzel: "gs0-wurzel-7", ziel: { art: "dokument", id: "gs0-ziel-7" }, rolle: "betrifft", herkunft: "hand" }],
      { von: "le propriétaire" });
    const zeiger = await dokumentregisterZeigerRepository.zeiger();
    expect(zeiger.length).toBe(1);
    const avant = zeiger[0];
    expect(avant.geschlossenAm == null).toBe(true);

    const r = await dokumentregisterZeigerRepository.zeigerSchliessen(avant.id,
      { von: "le propriétaire", grund: "LAUF 4, essai R2 : semis annulé" });
    expect(r.refus).toBe(undefined);                 // l'inverse RÉUSSIT

    const apres = (await dokumentregisterZeigerRepository.zeiger()).find((x) => x.id === avant.id);
    // le lien n'est pas effacé — il est CLOS, et il dit pourquoi
    expect(apres).toBeTruthy();
    expect(apres.geschlossenAm).toBeTruthy();
    expect(apres.geschlossenVon).toBe("le propriétaire");
    expect(apres.grund).toBe("LAUF 4, essai R2 : semis annulé");
    // et le résidu est EXACTEMENT les trois champs que la preuve relève
    expect(ecart(avant, apres)).toEqual(["geschlossenAm", "geschlossenVon", "grund"]);
    // (le semis lui-même n'a pas disparu du registre : c'est tout le point)
    expect((await dokumentregisterZeigerRepository.zeiger()).length).toBe(1);
    expect(semis.refus).toBe(undefined);
  });

  it("② entscheidungAblehnen → entscheidungAufschubZuruecknehmen : l'inverse réussit, et la ligne garde sa marque de reprise", async () => {
    const a = await koordinationRepository.entscheidungAblehnen({
      id: "ln_fehlt|1|orange", grund: "LAUF 4, essai : refus de mesure", wer: "GS-0 Material",
      baustelle: "VT2609-B02", text: "Mesure GS-0" });
    const liste1 = ((await S.sGet(KOORD_KEY, {})).entscheidungAufschuebe) || [];
    expect(liste1.length).toBe(1);
    const avant = liste1[0];
    expect(avant.zurueckgezogen).not.toBe(true);

    const r = await koordinationRepository.entscheidungAufschubZuruecknehmen({
      lfd: avant.lfd, grund: "LAUF 4, essai : reprise de mesure", wer: "GS-0 Material" });
    expect(r && r.zurueckgezogen).toBe(true);        // l'inverse RÉUSSIT

    const liste2 = ((await S.sGet(KOORD_KEY, {})).entscheidungAufschuebe) || [];
    // la ligne RESTE — elle n'est pas retirée de la liste
    expect(liste2.length).toBe(1);
    const apres = liste2[0];
    expect(ecart(avant, apres)).toEqual(["zurueckAm", "zurueckGrund", "zurueckVon", "zurueckgezogen"]);
    expect(apres.art).toBe(avant.art);               // le refus repris reste lisible
  });

  it("③ les deux doctrines sont écrites dans le produit, à leurs lignes", () => {
    expect(readFileSync(REGISTRE, "utf8")).toMatch(/le lien se CLÔT avec\s*\*?\s*\n?\s*\*?\s*son motif, il ne s'efface pas/);
    const k = readFileSync(KOORD, "utf8");
    expect(k).toContain("zurueckgezogen: true, zurueckGrund: clean(grund)");
    expect(k).toContain("if (alt.zurueckgezogen === true) return alt;");   // reprendre deux fois ne change rien
  });

  it("④ le contrôle tolère cette trace QUAND le geste déclare son lecteur — et les deux fiches n'en déclarent aucun", () => {
    const p = readFileSync(PRUEFER, "utf8");
    // la règle, écrite par le contrôle lui-même
    expect(p).toMatch(/La trace que le Rückweg garde exprès/);
    // (la phrase du fichier court sur deux lignes de commentaire)
    expect(p).toMatch(/n'est pas un écart\. Sans lecteur,/);
    expect(p).toMatch(/on retombe sur le footprint du magasin, plus strict/);
    // et la branche qui l'applique : le footprint n'est consulté qu'à défaut de lecteur
    const i = p.indexOf('async "RÜCKWEG"');
    const corps = p.slice(i, i + 9000);
    expect(corps).toMatch(/lesen\.length/);
  });
});
