// MA-TELEFON 23.12.2026 — « Alles annehmen » et la signature de PSA sans réseau : gardées sur l'appareil, parties une seule fois. Données inventées.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { uebergabeWarten, uebergabeAntworten } from "../../modules/material/uebergabeWarten.js";
import { uebergabeTuerSenden } from "../../modules/material/uebergabeTuer.js";
import { psaWarten, psaUnterschreibenOderWarten } from "../../modules/verwaltung/psaWarten.js";
import { materialRepository } from "../../modules/material/repository.js";
import * as psa from "../../modules/verwaltung/psaAusgabe.js";
import { LISTEN, wartelistenWecken } from "../../data/wartelistenWecken.js";
import UebergabeWartet from "../../modules/material/components/UebergabeWartet.jsx";

const lager = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), get length() { return m.size; }, key: (i) => [...m.keys()][i] }; };
const KEIN_NETZ = () => Object.assign(new Error("Keine Verbindung — die Antwort ist NICHT gesendet. Bitte erneut versuchen."), { netz: true });
let l; beforeEach(() => { l = lager(); uebergabeWarten._banc({ lager: l, uid: "u-1" }); psaWarten._banc({ lager: l, uid: "u-1" }); });
afterEach(() => { vi.restoreAllMocks(); uebergabeWarten._banc(null); psaWarten._banc(null); });

it("① Übergabe sans réseau : la réponse attend avec son heure, puis part une fois par la même porte", async () => {
  const tor = vi.spyOn(materialRepository, "uebergabeBestaetigen").mockRejectedValueOnce(KEIN_NETZ());
  expect(await uebergabeAntworten("b-1", "Probe", { annahme: "voll", zustand: "einsatzbereit" })).toEqual({ wartet: true });
  const [e] = await uebergabeWarten.wartende(); expect(e.details.annahme).toBe("voll"); expect(e.details.am).toMatch(/^\d{4}-\d\d-\d\dT/);
  tor.mockResolvedValue({ id: "b-1" }); expect(await uebergabeWarten.nachholen()).toBe(1);
  expect(tor).toHaveBeenCalledTimes(2); expect(tor.mock.calls[1]).toEqual(["b-1", "Probe", e.details]); expect(await uebergabeWarten.wartende()).toEqual([]);
});
it("② répondre autrement avant le retour du réseau remplace la réponse ; un autre compte ne voit rien", async () => {
  vi.spyOn(materialRepository, "uebergabeBestaetigen").mockRejectedValue(KEIN_NETZ());
  await uebergabeAntworten("b-1", "Probe", { annahme: "voll" }); await uebergabeAntworten("b-1", "Probe", { annahme: "abgelehnt", notiz: "nass" });
  const w = await uebergabeWarten.wartende(); expect(w).toHaveLength(1); expect(w[0].details.annahme).toBe("abgelehnt");
  uebergabeWarten._banc({ lager: l, uid: "u-2" }); expect(await uebergabeWarten.wartende()).toEqual([]);
});
it("③ réponse déjà arrivée : la même = arrivée ; une autre reste visible avec le refus, rien n'est écrasé", async () => {
  const client = (detail) => ({ rpc: async () => ({ data: null, status: 400, error: { code: "22023", message: "Übergabe bereits beantwortet", details: detail } }) });
  const porte = (detail) => uebergabeTuerSenden({ id: "b-1", neu: { annahme: "voll" }, client: client(detail) });
  const tor = vi.spyOn(materialRepository, "uebergabeBestaetigen");
  tor.mockRejectedValueOnce(KEIN_NETZ()).mockImplementationOnce(() => porte("annahme voll"));
  await uebergabeAntworten("b-1", "Probe", { annahme: "voll" }); expect(await uebergabeWarten.nachholen()).toBe(1); expect(await uebergabeWarten.wartende()).toEqual([]);
  tor.mockRejectedValueOnce(KEIN_NETZ()).mockImplementationOnce(() => porte("annahme abgelehnt"));
  await uebergabeAntworten("b-1", "Probe", { annahme: "voll" }); expect(await uebergabeWarten.nachholen()).toBe(0);
  expect((await uebergabeWarten.wartende())[0].fehler).toMatch(/inzwischen beantwortet/);
});
it("④ avec réseau rien ne change ; un refus du serveur n'attend pas", async () => {
  const tor = vi.spyOn(materialRepository, "uebergabeBestaetigen").mockResolvedValueOnce({ id: "b-1", annahme: "voll" });
  expect(await uebergabeAntworten("b-1", "Probe", { annahme: "voll" })).toEqual({ id: "b-1", annahme: "voll" });
  tor.mockRejectedValueOnce(Object.assign(new Error("Keine Berechtigung"), { code: "42501" }));
  await expect(uebergabeAntworten("b-1", "Probe", { annahme: "voll" })).rejects.toThrow("Keine Berechtigung"); expect(await uebergabeWarten.wartende()).toEqual([]);
});
it("⑤ PSA : la signature attend, part une fois ; « schon unterschrieben » au rejeu = arrivée", async () => {
  let antwort = () => { throw new TypeError("Failed to fetch"); }; const rufe = [];
  vi.doMock("../../supabase.js", () => ({ supabase: { rpc: async (...a) => { rufe.push(a); return antwort(); } } }));
  expect(await psaUnterschreibenOderWarten("p-1", { titel: "1 × Helm", ausgegebenText: "01.12.2026" })).toEqual({ wartet: true });
  expect(await psaWarten.wartende()).toEqual([{ id: "p-1", titel: "1 × Helm", ausgegebenText: "01.12.2026" }]);
  antwort = () => ({ data: null, error: { message: "PSA-Ausgabe: schon unterschrieben" } });
  expect(await psaWarten.nachholen()).toBe(1); expect(await psaWarten.wartende()).toEqual([]);
  expect(rufe.map((x) => x[0])).toEqual(["psa_ausgabe_unterschreiben", "psa_ausgabe_unterschreiben"]); vi.doUnmock("../../supabase.js");
});
it("⑥ l'écran dit ce qui attend, et un refus se lit", () => {
  const e = { id: "b-1", details: { annahme: "teilweise" } };
  expect(r(h(UebergabeWartet, { e }))).toMatch(/Teilweise angenommen.*wartet auf Netz.*Antwort ändern/);
  expect(r(h(UebergabeWartet, { e: { ...e, fehler: "Diese Übergabe wurde inzwischen beantwortet" } }))).toMatch(/Nicht angenommen.*inzwischen beantwortet.*Entfernen/);
  expect(psa.ausgabeFehlerText("PSA-Ausgabe: nicht deine Ausgabe")).toBe("Diese Ausgabe gehört nicht zu dir.");
});
it("⑦ au départ, seule la liste qui garde une ligne est chargée ; chaque liste d'attente du code est connue ici", async () => {
  const rufe = []; const listen = LISTEN.map(([vor]) => [vor, async () => { rufe.push(vor); }]);
  expect(await wartelistenWecken({ lager: l, listen })).toEqual([]); l.setItem("josan:psa:unterschrift:warten:u-1", "[{}]");
  expect(await wartelistenWecken({ lager: l, listen })).toEqual(["josan:psa:unterschrift:warten:"]); expect(rufe).toHaveLength(1);
  const quellen = import.meta.glob("../../modules/**/*Warten.js", { query: "?raw", import: "default", eager: true });
  const vor = Object.values(quellen).flatMap((t) => [...t.matchAll(/vor: "([^"]+)"/g)].map((m) => m[1])); expect(vor.length).toBeGreaterThanOrEqual(4);
  for (const v of vor) expect(LISTEN.map(([x]) => x)).toContain(v);
  for (const [, laden] of LISTEN) expect(await laden()).toBeTruthy();
});
