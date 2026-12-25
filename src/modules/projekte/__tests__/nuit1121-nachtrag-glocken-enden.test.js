// NUIT-1121 (M8.projektierung) — LES CLOCHES D'UN NACHTRAG MEURENT AVEC LEUR FAIT.
// Règle de la maison (§11.1, n°266, n°315) : « la notification disparaît quand le problème
// est RÉSOLU ; l'émetteur du fait est celui qui la retire, avec l'id qu'il avait posé ».
// `nachtragStatus` posait `nt-ein:<profil>:<id>` (« Nachtrag eingereicht », à trancher),
// `nt-abr:<profil>:<id>` (« genehmigt — abrechenbar », à facturer) et `nt-ent:<id>`
// (« Nachtrag … genehmigt ») et n'en retirait AUCUNE : la GF gardait « eingereicht » après
// avoir tranché, le LN-Management gardait « abrechenbar » après la facture — et après un
// Storno, il lisait encore qu'un Nachtrag annulé était à facturer. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NACHTRAG_STORNO_SCHALTER } from "../nachtrag.js";
import { projekteRepository, NACHTRAG_EINGEREICHT_EMPFAENGER, NACHTRAG_ABRECHENBAR_EMPFAENGER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const SCHALTER = "projekte:nachtrag_glocken_1121";   // le retrait vit derrière cette clé, AUS par défaut (CTRL, 21.11)
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); _readFromFuerBank({ [SCHALTER]: "an" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank({}); setDemo(false); });
const ruhe = () => new Promise((r) => setTimeout(r, 20));
const glocken = async (drole) => { await ruhe(); return (await notificationsRepository.list({ art: "dispo", drole })).map((n) => String(n.id)).filter((id) => id.startsWith("nt-")); };
const eingereicht = async () => {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden Banc", betrag: 500 }, "Planerin Banc");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "Planerin Banc", "");
  await projekteRepository.nachtragStatus(n.id, "eingereicht", "Planerin Banc", "");
  return n.id;
};

describe("NUIT-1121 · les cloches d'un Nachtrag s'éteignent avec leur fait", () => {
  it("① eingereicht : la cloche est là pour chaque destinataire (témoin)", async () => {
    const id = await eingereicht();
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).toContain(`nt-ein:${d}:${id}`);
  });
  it("② genehmigt : « eingereicht » s'éteint ; « abrechenbar » et la décision sonnent", async () => {
    const id = await eingereicht();
    await projekteRepository.nachtragStatus(id, "genehmigt", "GF Banc", "Kunde einverstanden", { istGf: true });
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).not.toContain(`nt-ein:${d}:${id}`);
    for (const d of NACHTRAG_ABRECHENBAR_EMPFAENGER) expect(await glocken(d)).toContain(`nt-abr:${d}:${id}`);
    expect(await glocken("projektmanager")).toContain(`nt-ent:${id}`);
  });
  it("③ abgelehnt : « eingereicht » s'éteint, la décision reste chez le Projektmanager", async () => {
    const id = await eingereicht();
    await projekteRepository.nachtragStatus(id, "abgelehnt", "GF Banc", "Kunde lehnt ab", { istGf: true });
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).not.toContain(`nt-ein:${d}:${id}`);
    expect(await glocken("projektmanager")).toContain(`nt-ent:${id}`);
  });
  it("④ repris en Prüfung : il n'y a plus rien à trancher, « eingereicht » s'éteint", async () => {
    const id = await eingereicht();
    await projekteRepository.nachtragStatus(id, "pruefung", "Planerin Banc", "Betrag falsch");
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).not.toContain(`nt-ein:${d}:${id}`);
  });
  it("⑤ abgerechnet : « abrechenbar » s'éteint chez le LN-Management et le Projektmanager", async () => {
    const id = await eingereicht();
    await projekteRepository.nachtragStatus(id, "genehmigt", "GF Banc", "ok", { istGf: true });
    await projekteRepository.nachtragStatus(id, "abgerechnet", "LN Banc", "", { rechnungNr: "RE-BANC-1" });
    for (const d of NACHTRAG_ABRECHENBAR_EMPFAENGER) expect(await glocken(d)).not.toContain(`nt-abr:${d}:${id}`);
  });
  it("⑥ Storno d'un Nachtrag genehmigt : plus personne ne lit « abrechenbar » ni « genehmigt »", async () => {
    _readFromFuerBank({ [SCHALTER]: "an", [NACHTRAG_STORNO_SCHALTER]: "an" });
    const id = await eingereicht();
    await projekteRepository.nachtragStatus(id, "genehmigt", "GF Banc", "ok", { istGf: true });
    await projekteRepository.nachtragStatus(id, "storniert", "GF Banc", "Kunde zieht zurück", { istGf: true });
    for (const d of NACHTRAG_ABRECHENBAR_EMPFAENGER) expect(await glocken(d)).not.toContain(`nt-abr:${d}:${id}`);
    expect(await glocken("projektmanager")).not.toContain(`nt-ent:${id}`);
  });
  it("⑦ un autre Nachtrag garde ses cloches", async () => {
    const a = await eingereicht();
    const b = await eingereicht();
    await projekteRepository.nachtragStatus(a, "genehmigt", "GF Banc", "ok", { istGf: true });
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).toContain(`nt-ein:${d}:${b}`);
  });
  it("⑧ HORS LIGNE : le pas rend la main sans attendre ni le retrait ni la pose des cloches", async () => {
    const id = await eingereicht(); await ruhe();
    let frei = null; const haengt = () => new Promise((r) => { frei = r; });   // le réseau ne répond pas (libéré en fin de cas : la file est commune au module)
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(haengt);
    const los = vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async () => null);
    const fertig = await Promise.race([
      projekteRepository.nachtragStatus(id, "genehmigt", "GF Banc", "ok", { istGf: true }).then((n) => n.status),
      new Promise((r) => setTimeout(() => r("ATTEND"), 300)),
    ]);
    expect(fertig).toBe("genehmigt");
    expect(weg).toHaveBeenCalledTimes(1);
    expect(los).toHaveBeenCalledTimes(1);   // la pose part aussitôt, comme avant : aucun retrait n'était en vol
    frei(); await ruhe();
  });
  it("⑨ ORDRE : un « eingereicht » rejoué pendant un retrait LENT n'est pas emporté", async () => {
    const id = await eingereicht(); await ruhe();
    const echt = notificationsRepository.zurueckziehenAlle.bind(notificationsRepository);
    vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(async (ids) => { await new Promise((r) => setTimeout(r, 60)); return echt(ids); });
    await projekteRepository.nachtragStatus(id, "pruefung", "Planerin Banc", "Betrag falsch");      // retrait lent, en fond
    await projekteRepository.nachtragStatus(id, "eingereicht", "Planerin Banc", "");                // rejoué aussitôt
    await new Promise((r) => setTimeout(r, 150));
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).toContain(`nt-ein:${d}:${id}`);
  });
  it("⑩ TÉMOIN AUS : clé éteinte = l'app d'avant le lot — la pose part, aucun retrait n'est tenté, tout reste", async () => {
    _readFromFuerBank({});
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
    const los = vi.spyOn(notificationsRepository, "sendeAlle");
    const id = await eingereicht();
    await projekteRepository.nachtragStatus(id, "genehmigt", "GF Banc", "ok", { istGf: true });
    await projekteRepository.nachtragStatus(id, "abgerechnet", "LN Banc", "", { rechnungNr: "RE-BANC-1" });
    expect(weg).not.toHaveBeenCalled();
    expect(los.mock.calls.map((c) => c[0].map((g) => g.id.split(":")[0]).join(","))).toEqual(["nt-ein,nt-ein", "nt-ent,nt-auftrag,nt-auftrag,nt-auftrag,nt-abr,nt-abr"]);
    for (const d of NACHTRAG_EINGEREICHT_EMPFAENGER) expect(await glocken(d)).toContain(`nt-ein:${d}:${id}`);
    for (const d of NACHTRAG_ABRECHENBAR_EMPFAENGER) expect(await glocken(d)).toContain(`nt-abr:${d}:${id}`);
    expect(await glocken("projektmanager")).toContain(`nt-ent:${id}`);
  });
  it("⑪ TÉMOIN AUS à la source : la branche éteinte est la ligne d'avant le lot, mot pour mot", () => {
    const zeile = readFileSync(new URL("../repository.js", import.meta.url), "utf8").split("\n").find((z) => z.includes(SCHALTER));
    expect(zeile.trimStart().startsWith(`if (!schalterAn("${SCHALTER}")) { if (glocken.length) notificationsRepository.sendeAlle(glocken).catch(() => {}); } else {`)).toBe(true);
  });
});
