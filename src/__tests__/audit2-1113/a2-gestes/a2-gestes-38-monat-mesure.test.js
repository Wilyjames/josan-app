// a2-gestes 38 (M2.s-noms37, demande M1.ba-24 …jfrs) — MESURE des gestes « mois clos » de rueck, sous A2-gestes-03.
// Fait ① : les 2 cases « rueck ohne-m2 » du 04.12 (ids réels wr-vt2609-k4-erfassen-3 / -1), jouées sur le monde de fin du 03.12
//   (novembre clos), avec la semaine telle que le banc la passe ({tag, monday}, sans plan) : ok / ok, rien d'appliqué.
// Fait ② : aucun retour du monde SCHNAPPSCHUSS-BANC-2026-12-02 ne couvre une Schicht de novembre (2 retours, semaine du 30.11,
//   « woche », angewendet []) : aucun id réel de ce monde ne peut rendre le refus « Monat abgeschlossen ».
// Fait ③ (témoin) : avec la semaine CHARGÉE (comme l'app la passe) et un retour posé par erfassen sur une vraie Schicht du 23.11
//   (Jonas Weber, b0:t3:p0), validieren et zuruecknehmen refusent « Monat abgeschlossen » et conf2 ne bouge pas.
import { it, expect, vi } from "vitest";
import { writeFileSync, readFileSync } from "node:fs";
import { imSandkasten } from "../../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { akteurAus, alsSitzung } from "../../../../scripts/v10/lauf4/banc/akteure.mjs";
import { rueckRepository } from "../../../modules/bestaetigung/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { sKey } from "../../../modules/bestaetigung/logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { MEM } from "../../../lib/storage.js";
import { planungRepository } from "../../../data/repositories/planung.js";
const L4 = "docs/AUTOPILOT/VT2609/LAUF-4";
const lies = (t) => JSON.parse(readFileSync(`${L4}/SCHNAPPSCHUSS-BANC-${t}.json`, "utf8")).zustand;
const W30 = { tag: "30.11-06.12.26", monday: "2026-11-30" };
const W23 = { tag: "23.11-29.11.26", monday: "2026-11-23" };
const EL = () => akteurAus({ profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" });
const essai = async (fn) => { try { const r = await fn(); return { ok: true, st: r === null ? null : (r && r.st) }; } catch (e) { return { ok: false, motif: e.message }; } };
const um = (iso) => vi.setSystemTime(new Date(iso));
it("a2-gestes 38 · gestes mois clos de rueck : faits mesurés", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const res = {};
  const z3 = lies("2026-12-03"); const z2 = lies("2026-12-02");
  // M : les 2 cases ohne-m2 du 04.12, sur le monde de fin du 03.12, sous le code A2-gestes-03
  res.M = await imSandkasten(z3, () => alsSitzung(EL(), async () => {
    const o = {};
    um("2026-12-04T18:59"); o.nov_geschlossen = await abschlussRepository.istGeschlossen("2026-11");
    o.erfassen3 = await essai(() => rueckRepository.erfassen({ id: "wr-vt2609-k4-erfassen-3", tag: W30.tag, name: "Emre Kaya", umfang: "woche", schichtKey: null, antwort: "bestaetigt", grund: null, quelle: "whatsapp", empfangen_am: "2026-12-04T09:10:00.000Z", erfasst_von: "Marek Wolf", erfasst_am: "2026-12-04T09:15:00.000Z", st: "offen" }, { week: W30, istEinsatzleiter: true }));
    um("2026-12-04T19:01"); o.validieren3 = await essai(() => rueckRepository.validieren({ id: "wr-vt2609-k4-erfassen-3", week: W30, entschiedenVon: "Marek Wolf" }));
    const r3 = (MEM["state:warueck"] || []).find((r) => r.id === "wr-vt2609-k4-erfassen-3"); o.angewendet3 = r3 && r3.angewendet;
    um("2026-12-04T20:56"); o.zurueck1 = await essai(() => rueckRepository.zuruecknehmen({ id: "wr-vt2609-k4-erfassen-1", week: W30, entschiedenVon: "Marek Wolf", grund: "LAUF 4, essai" }));
    return o;
  }));
  // Les Schichten réelles de la semaine du 23.11 (monde du 02.12)
  res.W23 = await imSandkasten(z2, async () => weekEinsaetze({ ...(await planungRepository.readWeek(W23.tag)), tag: W23.tag, monday: W23.monday }).filter((e) => e.wirk && e.wirk.zaehlt).slice(0, 6).map((e) => ({ name: e.name, tag: e.tag, sk: sKey(e) })));
  // Issue B : un retour posé par erfassen sur une vraie Schicht du 23.11 AVANT la clôture, puis la clôture, puis les 2 gestes
  const ziel = res.W23[0];
  res.B = ziel && await imSandkasten(z2, () => alsSitzung(EL(), async () => {
    const o = { ziel };
    const WV = { ...(await planungRepository.readWeek(W23.tag)), tag: W23.tag, monday: W23.monday };
    const r = (id, antwort) => ({ id, tag: W23.tag, name: ziel.name, umfang: "schicht", schichtKey: ziel.sk, antwort, grund: "Antwort telefonisch nachgetragen", quelle: "telefon", empfangen_am: "2026-12-03T08:00:00.000Z", erfasst_von: "Marek Wolf", erfasst_am: "2026-12-03T08:05:00.000Z", st: "offen" });
    um("2026-12-03T08:05"); o.e1 = await essai(() => rueckRepository.erfassen(r("wr-vt2609-k4-monat-1", "bestaetigt"), { week: WV, istEinsatzleiter: true }));
    um("2026-12-03T08:10"); o.v1 = await essai(() => rueckRepository.validieren({ id: "wr-vt2609-k4-monat-1", week: WV, entschiedenVon: "Marek Wolf" }));
    const x1 = (MEM["state:warueck"] || []).find((q) => q.id === "wr-vt2609-k4-monat-1"); o.v1_angewendet = x1 && x1.angewendet;
    um("2026-12-03T08:15"); o.e2 = await essai(() => rueckRepository.erfassen(r("wr-vt2609-k4-monat-2", "abgelehnt"), { week: WV, istEinsatzleiter: true }));
    MEM["state:monatsabschluss"] = { "2026-11": { ...z3.mem["state:monatsabschluss"]["2026-11"] } };
    um("2026-12-03T19:21"); o.nov = await abschlussRepository.istGeschlossen("2026-11");
    const avant = JSON.stringify(MEM["state:conf2"]);
    o.v2_monat = await essai(() => rueckRepository.validieren({ id: "wr-vt2609-k4-monat-2", week: WV, entschiedenVon: "Marek Wolf" }));
    um("2026-12-03T21:13"); o.z1_monat = await essai(() => rueckRepository.zuruecknehmen({ id: "wr-vt2609-k4-monat-1", week: WV, entschiedenVon: "Marek Wolf", grund: "LAUF 4, essai" }));
    o.conf2_inchange = JSON.stringify(MEM["state:conf2"]) === avant;
    return o;
  }));
  if (process.env.MESURE_OUT) writeFileSync(process.env.MESURE_OUT, JSON.stringify(res, null, 1));
  expect(res.M.nov_geschlossen).toBe(true);
  expect([res.M.erfassen3.ok, res.M.validieren3.ok, res.M.zurueck1.ok]).toEqual([true, true, true]);
  expect(res.M.angewendet3).toEqual([]);
  const w2 = z2.mem["state:warueck"];
  expect(w2.map((r) => [r.id, r.tag, r.umfang])).toEqual([["wr-vt2609-k4-erfassen-1", W30.tag, "woche"], ["wr-vt2609-k4-erfassen-2", W30.tag, "woche"]]);
  expect(res.B.ziel).toEqual({ name: "Jonas Weber", tag: 3, sk: "b0:t3:p0" });
  expect(res.B.v1_angewendet).toEqual(["b0:t3:p0"]);
  expect(res.B.nov).toBe(true);
  expect(res.B.v2_monat).toEqual({ ok: false, motif: "Monat abgeschlossen: keine Änderung mehr möglich." });
  expect(res.B.z1_monat).toEqual({ ok: false, motif: "Monat abgeschlossen: keine Änderung mehr möglich." });
  expect(res.B.conf2_inchange).toBe(true);
}, 600000);
