// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ITEM ECARTE, mot pour mot : « antraege — 1 ecriture muette
//  (tauschUmsetzen) / Reparation due a l'agent du module (cluster antraege,
//  1 item). `checkinBuchen` a ete repare pendant ma passe. »
//  Le verdict venait d'un DETECTEUR DE TEXTE — celui-la meme dont l'en-tete
//  du banc SPUR reconnait qu'il coupait mal les corps de methodes et a
//  accuse `tauschUmsetzen` a tort. le propriétaire : « tout ce qui a ete mis en faux
//  positif doit etre REJOUE ». On ne relit donc pas la source : on JOUE le
//  circuit complet du Schichttausch sur le magasin de la maison.
//
//  CIRCUIT REEL rejoue, porte par porte (celui des ecrans MaSonstigeAntraege
//  → cloche du collegue → decision Einsatzleitung → « im Plan eintragen ») :
//    antragStellen → tauschKollegeAntwort(ja) → antragBearbeiten(genehmigt)
//    → tauschUmsetzen
//  L'etat denonce est : « le dernier maillon ecrit le magasin (status
//  umgesetzt) sans une ligne au journal universel ».
//
//  VERDICT MESURE : SAIN — les QUATRE maillons tracent, y compris le
//  dernier, et le journal raconte la meme histoire que le magasin
//  (genehmigt → umgesetzt). Le banc reste comme garde-fou et joue le geste,
//  pas le texte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { sonstigeAntraegeRepository } from "../repository.js";

const SCHICHT = { weekTag: "2026-09-07", block: 0, tag: 1, label: "Mo · Gleis Nord" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** Le circuit tel que les ecrans le jouent, jusqu'a « genehmigt ». */
async function tauschBisGenehmigt() {
  const a = await sonstigeAntraegeRepository.antragStellen({
    typ: "tausch", mitarbeiterId: "ma-1", name: "Anna Weber",
    zielMitarbeiterId: "ma-2", grund: "Arzttermin", schichtRef: SCHICHT });
  expect(a.status, "un Tausch qui nomme un collegue commence chez LUI").toBe("kollege");
  await sonstigeAntraegeRepository.tauschKollegeAntwort({
    id: a.id, mitarbeiterId: "ma-2", antwort: "ja" });
  await sonstigeAntraegeRepository.antragBearbeiten({
    id: a.id, status: "genehmigt", bearbeitetVon: "Bernd Kraus" });
  return a.id;
}

describe("REJEU · antraege — le dernier maillon du Schichttausch", () => {
  it("① tauschUmsetzen ecrit le magasin ET sa ligne de Verlauf (defaut non reproduit)", async () => {
    const id = await tauschBisGenehmigt();
    const avant = (await verlaufListe("antraege")).length;

    const neu = await sonstigeAntraegeRepository.tauschUmsetzen({
      id, umgesetztVon: "Bernd Kraus" });

    // le magasin a REELLEMENT bouge — sinon la trace parlerait d'un fait nul
    expect(neu.status).toBe("umgesetzt");
    const gespeichert = (await sonstigeAntraegeRepository.uebersicht()).antraege
      .find((x) => x.id === id);
    expect(gespeichert.status).toBe("umgesetzt");
    expect(gespeichert.umgesetztVon).toBe("Bernd Kraus");

    const log = await verlaufListe("antraege");
    expect(log.length, "l'acte est ecrit : le journal doit avoir une ligne de plus")
      .toBe(avant + 1);
    const um = log.find((e) => e.aktion === "tausch_umgesetzt");
    expect(um, "porter un echange dans le plan est un acte : il se journalise").toBeTruthy();
    expect(um.akteur).toBe("Bernd Kraus");
    expect(um.vorher).toBe("genehmigt");
    expect(um.nachher).toBe("umgesetzt");
    expect(um.ref.antragId).toBe(id);
    expect(um.ref.typ).toBe("tausch");
    expect(um.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("② les QUATRE maillons du circuit parlent — aucun trou entre le depot et le plan", async () => {
    const id = await tauschBisGenehmigt();
    await sonstigeAntraegeRepository.tauschUmsetzen({ id, umgesetztVon: "Bernd Kraus" });
    const aktionen = (await verlaufListe("antraege")).map((e) => e.aktion);
    for (const a of ["antrag_gestellt", "tausch_kollege_ja", "antrag_genehmigt", "tausch_umgesetzt"])
      expect(aktionen, `maillon muet : ${a}`).toContain(a);
  });

  it("③ un REFUS de la porte n'ecrit rien : ni le magasin, ni le journal", async () => {
    // un Tausch sans Schicht nommee n'est pas applicable (tauschUmsetzbarFehler)
    //
    // 06.09.2026 · decision 37 — le DEPOT exige desormais la case lui aussi :
    // on ne peut plus faire naitre ici une demande sans elle. La ligne sans
    // case est donc celle d'AVANT la decision, posee directement au magasin —
    // exactement ce qu'une base plus ancienne porte encore, et le seul etat
    // sur lequel le refus du dernier maillon se mesure toujours.
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", mitarbeiterId: "ma-1", name: "Anna Weber",
      zielMitarbeiterId: "ma-2", grund: "Arzttermin", schichtRef: SCHICHT });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "ma-2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Bernd Kraus" });
    const S = MEM["state:sonstige_antraege"];
    S.antraege = S.antraege.map((x) => (x.id === a.id ? { ...x, schichtRef: null } : x));
    const avant = (await verlaufListe("antraege")).length;

    await expect(sonstigeAntraegeRepository.tauschUmsetzen({ id: a.id, umgesetztVon: "Bernd Kraus" }))
      .rejects.toThrow(/Schicht/);
    expect((await verlaufListe("antraege")).length,
      "rien n'a bouge : rien ne doit etre dit").toBe(avant);
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege
      .find((x) => x.id === a.id).status).toBe("genehmigt");
  });
});
