// NUIT-1121 (M8.projektierung) — LES CLOCHES D'UN NACHTRAG MEURENT AVEC LEUR FAIT.
// Règle de la maison (§11.1, n°266, n°315) : « la notification disparaît quand le problème
// est RÉSOLU ; l'émetteur du fait est celui qui la retire, avec l'id qu'il avait posé ».
// `nachtragStatus` posait `nt-ein:<profil>:<id>` (« Nachtrag eingereicht », à trancher),
// `nt-abr:<profil>:<id>` (« genehmigt — abrechenbar », à facturer) et `nt-ent:<id>`
// (« Nachtrag … genehmigt ») et n'en retirait AUCUNE : la GF gardait « eingereicht » après
// avoir tranché, le LN-Management gardait « abrechenbar » après la facture — et après un
// Storno, il lisait encore qu'un Nachtrag annulé était à facturer. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NACHTRAG_STORNO_SCHALTER } from "../nachtrag.js";
import { projekteRepository, NACHTRAG_EINGEREICHT_EMPFAENGER, NACHTRAG_ABRECHENBAR_EMPFAENGER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });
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
    _readFromFuerBank({ [NACHTRAG_STORNO_SCHALTER]: "an" });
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
});
