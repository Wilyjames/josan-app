// ============================================================
//  PR-dispo-c-06 (11.11.2026, profil Einsatzleitung, axe C — collisions).
//  MA touche « Bestätigen » ; au même instant la Dispo saisit « ✕ telefonisch
//  abgesagt » (stellvertretend) sur la même Schicht. L'écriture de la Dispo
//  passe la première ; celle du MA reçoit 409 puis est REJOUÉE par la file :
//  elle refrappait l'heure et effaçait le refus et son motif, alors que
//  l'écran du MA ne permet pas de confirmer une Schicht refusée par la Dispo.
//  Attendu : le rejeu s'efface devant la décision plus récente de la Dispo,
//  et le dit (« … inzwischen eingetragen … ») ; le refus reste.
//  Cause : repository.js `kv.antwort` — `ts` frappé à chaque (re)jeu, entrée
//  posée sans regarder si `altEintrag` a changé depuis le geste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../../lib/woche.js";
import { bestaetigungRepository } from "../repository.js";
import { sKey, wKey, schnappschuss, alleSchichtenVon } from "../logic.js";

const NAME = "Erfunden, Eins";
function woche() {
  const b = emptyBlock();
  b.titles[5] = "ERFUNDEN-KASTEN";
  b.days[5] = { ...b.days[5], uhrzeit: "14:00-22:00", kunde: "Erfunden" };
  b.pers.push({ perDay: Array(7).fill(null).map((_, d) => d === 5
    ? { funktion: "300 SAS", gemeldet: NAME, abgerechnet: "", auto: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
  return { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); });

async function eintrag(w, e) {
  const { conf2 } = await bestaetigungRepository.list(w.tag);
  const z = conf2[wKey(w.tag, NAME)];
  return z && z.schichten ? z.schichten[sKey(e)] || null : null;
}

describe("PR-dispo-c-06 — le rejeu du MA n'efface pas le refus plus récent de la Dispo", () => {
  it("geste du MA ANTÉRIEUR au refus stellvertretend : refusé, le refus et son motif restent", async () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.name === NAME);
    const basis = { tag: w.tag, name: NAME, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, NAME) };
    const gesteTs = new Date(Date.now() - 2000).toISOString();   // le MA a touché AVANT que la Dispo écrive
    await bestaetigungRepository.antwort({ ...basis, status: "abgelehnt", grund: "telefonisch abgesagt",
      stellvertretend: true, erfasstVon: "Dispo Erfunden", quelle: "whatsapp" });
    await expect(bestaetigungRepository.antwort({ ...basis, status: "bestaetigt", quelle: "app", gesteTs }))
      .rejects.toThrow(/inzwischen/);
    expect(await eintrag(w, e)).toMatchObject({ st: "abgelehnt", grund: "telefonisch abgesagt", stellvertretend: true });
  });

  it("témoin : sans décision de la Dispo, la réponse du MA passe comme avant", async () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.name === NAME);
    const basis = { tag: w.tag, name: NAME, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, NAME) };
    await bestaetigungRepository.antwort({ ...basis, status: "bestaetigt", quelle: "app", gesteTs: new Date().toISOString() });
    expect(await eintrag(w, e)).toMatchObject({ st: "bestaetigt" });
  });

  it("témoin : la Dispo, elle, écrase toujours la réponse précédente (« la dernière décision vaut »)", async () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.name === NAME);
    const basis = { tag: w.tag, name: NAME, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, NAME) };
    await bestaetigungRepository.antwort({ ...basis, status: "bestaetigt", quelle: "app" });
    await bestaetigungRepository.antwort({ ...basis, status: "abgelehnt", grund: "telefonisch abgesagt",
      stellvertretend: true, erfasstVon: "Dispo Erfunden", quelle: "whatsapp" });
    expect(await eintrag(w, e)).toMatchObject({ st: "abgelehnt", stellvertretend: true });
  });
});
