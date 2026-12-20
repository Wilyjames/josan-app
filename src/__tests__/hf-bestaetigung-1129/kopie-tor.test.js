// ============================================================
//  HOTFIX 29.11.2026 · BESTÄTIGUNG — LA PORTE DU PLAN JUGE CE QUE LE MITARBEITER VOIT.
//
//  Régime de la copie (07.11) : la Dispo change une Schicht APRÈS l'envoi et ne
//  renvoie pas encore. Le Mitarbeiter voit CE QU'IL A REÇU (weltFuerMa → « kopie »),
//  la case reste confirmable (zelleBestaetigbar) et le bouton « Bestätigen » est là.
//  Mais la porte (planTor, bestaetigung:plan_tor_1121 = an en prod) relit la semaine
//  BRUTE du magasin : l'empreinte du geste (l'horaire reçu) n'y est plus → refus
//  « Der Plan wurde geändert — bitte neu ansehen ». Il relit, voit la même copie,
//  retouche : même refus, sans fin, jusqu'au prochain « Plan senden ».
//  Remède : quand la semaine brute ne retrouve pas le geste d'un Mitarbeiter (« fehlt »),
//  la porte le cherche dans SA vue (weltFuerMa, state:wa) — à la même position seulement.
//  Cas inventés, aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, packWeek } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { weltFuerMa, zelleBestaetigbar, zellUrteil } from "../../modules/einsatzsteuerung/planSenden.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, alleSchichtenVon, wochenStatus, wKey } from "../../modules/bestaetigung/logic.js";
import { planTorSetzen } from "../../modules/bestaetigung/planTorSchalter.js";

const B = "MA-Test 2", A = "MA-Test 1";
const TAG = "11.01-17.01.27", MONTAG = new Date(2027, 0, 11).toISOString(), AM = "2027-01-05T10:00:00.000Z";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
function woche(uhrzeit) {
  const b = emptyBlock(); b.titles[2] = "BAU-TEST-NORD"; b.days[2] = { ...b.days[2], uhrzeit, kunde: "Kunde-Test" };
  b.pers.push(zeile(A, 2), zeile(B, 2));
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const planDerDispo = (w) => sSet("plan:week:" + w.tag, packWeek(w));
const geste = (w, name, status = "bestaetigt", grund = null) => {
  const e = weekEinsaetze(w).find((x) => x.name === name);
  return { tag: w.tag, name, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, name), status, grund, quelle: "app" };
};
const status = async (w, name) => {
  const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
  const e = weekEinsaetze(w).find((x) => x.name === name);
  return (wochenStatus(w, conf, conf2).get(e.id) || {}).st;
};

async function gesendetDannGeaendert() {
  const gesendet = kopieStempeln(woche("07:00-15:00"), [A, B], AM);          // « Plan senden » : la copie de chacun
  const wa = { [wKey(TAG, A)]: AM, [wKey(TAG, B)]: AM };
  await sSet("state:wa", wa);
  const nachher = { ...gesendet, blocks: gesendet.blocks.map((b) => ({ ...b, days: b.days.map((D, d) => (d === 2 ? { ...D, uhrzeit: "09:00-17:00", stand: { am: "2027-01-06T08:00:00.000Z" } } : D)) })) };
  await planDerDispo(nachher);                                               // la Dispo décale l'horaire, sans renvoyer
  const sicht = weltFuerMa({ weeks: [nachher] }, B, wa).weeks[0];          // ce que l'app montre au MA-Test 2
  return { nachher, wa, sicht };
}

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); planTorSetzen(true); });

describe("HF 29.11 — régime de la copie : la porte juge ce que le Mitarbeiter voit", () => {
  it("prémisse : MA-Test 2 voit l'horaire REÇU et la case est confirmable (le bouton est là)", async () => {
    const { nachher, wa, sicht } = await gesendetDannGeaendert();
    const e = weekEinsaetze(sicht).find((x) => x.name === B);
    expect(e.uhrzeit).toBe("07:00-15:00");
    const arg = { week: nachher, block: nachher.blocks[0], d: 2, zellName: B, waState: wa };
    expect(zellUrteil(arg)).toBe("kopie");
    expect(zelleBestaetigbar(arg)).toBe(true);
  });

  it("« Bestätigen » sur la copie : la réponse s'écrit (avant : « Der Plan wurde geändert — bitte neu ansehen », sans fin)", async () => {
    const { nachher, sicht } = await gesendetDannGeaendert();
    await expect(bestaetigungRepository.antwort(geste(sicht, B))).resolves.toBeTruthy();
    expect(await status(sicht, B), "chez lui : confirmée").toBe("bestaetigt");
    // chez la Dispo : l'heure ne re-signe pas (R34 · B5, ordre du 22.10) — « bestätigt », marqué « Uhrzeit geändert »
    const { conf, conf2 } = await bestaetigungRepository.list(TAG);
    const s0 = wochenStatus(nachher, conf, conf2).get(weekEinsaetze(nachher).find((x) => x.name === B).id);
    expect({ st: s0.st, alt: s0.uhrzeitAlt }).toEqual({ st: "bestaetigt", alt: "07:00-15:00" });
  });

  it("lieu changé après l'envoi : il confirme ce qu'il a reçu, la Dispo voit « geändert » (à renvoyer)", async () => {
    const gesendet = kopieStempeln(woche("07:00-15:00"), [A, B], AM);
    const wa = { [wKey(TAG, A)]: AM, [wKey(TAG, B)]: AM }; await sSet("state:wa", wa);
    const nachher = { ...gesendet, blocks: gesendet.blocks.map((b) => ({ ...b, titles: b.titles.map((t, d) => (d === 2 ? "BAU-TEST-SUED" : t)) })) };
    await planDerDispo(nachher);
    const sicht = weltFuerMa({ weeks: [nachher] }, B, wa).weeks[0];
    expect(weekEinsaetze(sicht).find((x) => x.name === B).baustelle).toBe("BAU-TEST-NORD");
    await expect(bestaetigungRepository.antwort(geste(sicht, B))).resolves.toBeTruthy();
    expect(await status(sicht, B)).toBe("bestaetigt");
    expect(await status(nachher, B)).toBe("geaendert");
  });

  it("« Ganze Woche » sur la copie : même porte, même remède", async () => {
    const { sicht } = await gesendetDannGeaendert();
    const e = weekEinsaetze(sicht).find((x) => x.name === B);
    const n = await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: B, faellige: [{ schichtKey: sKey(e), snap: schnappschuss(e, MONTAG) }], alleSchichten: alleSchichtenVon(sicht, B) });
    expect(n).toBe(1);
    expect(await status(sicht, B)).toBe("bestaetigt");
  });

  it("témoin : l'écran périmé (ni copie, ni envoi) reste refusé — rien d'écrit", async () => {
    await planDerDispo(woche("07:00-15:00"));
    const g = geste(woche("07:00-15:00"), B);
    await planDerDispo(woche("19:00-03:00"));
    const davor = JSON.stringify(await sGet("state:conf2", {}));
    await expect(bestaetigungRepository.antwort(g)).rejects.toThrow("Der Plan wurde geändert — bitte neu ansehen");
    expect(JSON.stringify(await sGet("state:conf2", {}))).toBe(davor);
  });

  it("témoin : la Disposition (stellvertretend) juge le plan brut, comme hier", async () => {
    const { sicht } = await gesendetDannGeaendert();
    await expect(bestaetigungRepository.antwort({ ...geste(sicht, A), stellvertretend: true, erfasstVon: "EL-Test 1", grund: "telefonisch", status: "bestaetigt" }))
      .resolves.toBeTruthy();   // « fehlt » sous procuration passe comme hier (refusGilt)
  });
});
