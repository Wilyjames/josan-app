// ============================================================
//  n°221 — LE VORSCHUSS TOMBAIT SANS UN MOT.
//
//  MESURÉ EN PRODUCTION le 17.08.2026 (TEST 40, Vorschuss `72b8e7b8`,
//  T14-MA-B, 200 €) : clic « ✕ Ablehnen » — AUCUN dialogue, aucun motif
//  demandé. L'Antrag : `status: abgelehnt, notiz: null`. Le demandeur
//  recevait « Vorschuss-Antrag abgelehnt · " (master)" » — un motif VIDE
//  suivi du rôle. Le commentaire du repository, cinq lignes au-dessus du
//  trou, disait déjà : « un refus sans motif reçu ne lui apprend rien ».
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : la règle maison
//  (décision du 09.08 : un refus exige son motif) était portée par n214
//  (Anträge legacy), n220 (Tausch-Absage) et par la RÜCKFRAGE une ligne
//  au-dessus du bouton — la porte `abgelehnt` de `antragBearbeiten` ne la
//  lisait pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const VORSCHUSS = { mitarbeiterId: "ma-b", name: "T14-MA-B", typ: "vorschuss",
  betrag: 200, grund: "P-TEST40 Vorschuss — August" };

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le magasin refuse le refus muet, et le dit.
// ---------------------------------------------------------------
describe("n221 · UNIT — un refus sans Grund n'entre pas au magasin", () => {

  it("le cas de production : abgelehnt sans notiz est refusé avec sa phrase", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(VORSCHUSS);
    await expect(sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "abgelehnt", bearbeitetVon: "master" }))
      .rejects.toThrow(/Eine Ablehnung braucht einen Grund/);
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege.find((x) => x.id === a.id).status,
      "rien n a bouge — le demandeur n apprend pas un refus vide").toBe("beantragt");
  });

  it("avec un Grund, le refus passe et le garde", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(VORSCHUSS);
    const r = await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "abgelehnt", notiz: "Budget des Monats erschoepft",
      bearbeitetVon: "master" });
    expect(r.status).toBe("abgelehnt");
    expect(r.bearbeitungNotiz).toBe("Budget des Monats erschoepft");
  });

  it("genehmigt reste libre — seul le REFUS exige son motif", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(VORSCHUSS);
    const r = await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "master" });
    expect(r.status).toBe("genehmigt");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : l'écran porte le même verrou que sa voisine
//  Rückfrage, et la Begründung traverse jusqu'au demandeur.
// ---------------------------------------------------------------
const ohneZeilenKommentare = (p) => readFileSync(p, "utf8")
  .replace(/^\s*\/\/.*$/gm, "");

describe("n221 · KETTE — le bouton verrouille, la Begründung traverse", () => {

  it("le bouton Ablehnen est verrouillé sans notiz — comme la Rückfrage d'à côté", () => {
    const src = ohneZeilenKommentare("src/modules/antraege/components/SonstigeAntraegeBereich.jsx");
    const i = src.indexOf('wrap("abgelehnt")');
    expect(i, "le bouton existe").toBeGreaterThan(0);
    const bloc = src.slice(Math.max(0, i - 400), i + 50);
    // A1 25.12 (COORD) : pour un Vorschuss le motif est facultatif ; le demandeur lit alors « Kein Grund angegeben. », jamais un motif vide. Le Tausch garde le verrou.
    expect(bloc, "verrouille sur la notiz, pas seulement le document")
      .toMatch(/disabled=\{!dateiGeprueft \|\| !\(clean\(notiz\) \|\| ohneGrundOk\(a\.typ\)\)\}/);
    expect(src).toMatch(/ohneGrundOk\(a\.typ\) && !clean\(notiz\) \? KEIN_GRUND : notiz/);
    expect(bloc, "et le title explique — pas un bouton mort muet")
      .toMatch(/Eine Ablehnung braucht einen Grund/);
  });

  it("la notification du demandeur porte enfin la Begründung", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen(VORSCHUSS);
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "abgelehnt", notiz: "Budget des Monats erschoepft",
      bearbeitetVon: "master" });
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const an = await notificationsRepository.list({ art: "ma", id: "ma-b" });
    const n = an.find((x) => x.id === "antrag-entscheid:" + a.id);
    expect(n, "le demandeur est prevenu").toBeTruthy();
    expect(n.titel).toBe("Vorschuss-Antrag abgelehnt");
    expect(n.text, "le motif n est plus vide").toContain("Begründung: Budget des Monats erschoepft");
  });

  });
