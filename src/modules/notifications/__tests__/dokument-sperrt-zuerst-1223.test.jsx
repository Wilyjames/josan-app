// MA-TELEFON · 23.12.2026 — deux avis « Dein Dokument ist abgelaufen » le même jour : celui qui empêche de travailler est montré, avec ce qu'il faut faire. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import NotificationCenter from "../components/NotificationCenter.jsx";
import { BUENDEL_SCHALTER, tagesBuendeln } from "../tagesBuendel1213.js";
import { SPERRT_WORT, SPERRT_TUN } from "../dokumentSperrt1223.js";
import { NICHT_PLANBAR, ERNEUERN_MA } from "../../verwaltung/ablaufSperrt1223.js";

const JETZT = new Date("2026-12-23T12:00:00Z");
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); F._readFromFuerBank({ [BUENDEL_SCHALTER]: "an" }); schalterLeserSetzen(F.readFromKarte); });
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); vi.useRealTimers(); });
const n = (id, text, min, o = {}) => ({ id, typ: "dokument_ablauf", prioritaet: "hoch", titel: "Dein Dokument ist abgelaufen", text, an: "ma:ma-1", gelesen_am: null, created_at: new Date(JETZT.getTime() - min * 60000).toISOString(), ...o });
const HARMLOS = n("a", `Bahncard — abgelaufen seit 21.12.2026 · ${ERNEUERN_MA}`, 1), SPERRT = n("b", `Übungsnachweis — abgelaufen seit 20.12.2026 · ${NICHT_PLANBAR}`, 9);
const kopf = (l) => { const h = renderToStaticMarkup(<NotificationCenter list={l} onOeffnen={() => {}} onAktion={() => {}} onAlleGelesen={() => {}} />), i = h.indexOf('data-anker="glocke.buendel"'); return h.slice(i).replace(/<[^>]+>/g, " "); };

describe("le document qui bloque d'abord", () => {
  it("les textes sont ceux de la Verwaltung", () => { expect([SPERRT_WORT, SPERRT_TUN]).toEqual([NICHT_PLANBAR, ERNEUERN_MA]); });
  it("plus ancien, il est quand même montré, avec son nom et le geste ; le bénin attend dessous", () => {
    for (const l of [[HARMLOS, SPERRT], [SPERRT, HARMLOS]]) { const t = kopf(l); expect(t).toContain("Übungsnachweis"); expect(t).toContain(NICHT_PLANBAR); expect(t).toContain(ERNEUERN_MA); expect(t).not.toContain("Bahncard"); expect(t).toMatch(/und 1 weitere/); }
    const [b] = tagesBuendeln([HARMLOS, SPERRT]); expect(b.mitglieder.map((x) => x.id)).toEqual(["b", "a"]); expect(b.anzahl).toBe(2); expect(b.created_at).toBe(HARMLOS.created_at);
  });
  it("deux qui bloquent : les deux noms, le geste une fois", () => { const t = kopf([HARMLOS, SPERRT, n("c", `Zweitnachweis — abgelaufen seit 19.12.2026 · ${NICHT_PLANBAR}`, 20)]); expect(t).toContain("Übungsnachweis"); expect(t).toContain("Zweitnachweis"); expect(t.split(ERNEUERN_MA).length).toBe(2); });
  it("aussi avec la clé glocke:info_standard_1223", () => { F._readFromFuerBank({ [BUENDEL_SCHALTER]: "an", "glocke:info_standard_1223": "an" }); schalterLeserSetzen(F.readFromKarte); const t = kopf([HARMLOS, SPERRT]); expect(t).toContain(NICHT_PLANBAR); expect(t).toContain(ERNEUERN_MA); });
  it("rien ne bloque : la ligne d'avant, le plus récent ; au bureau, pas de geste du Mitarbeiter", () => {
    const [b] = tagesBuendeln([HARMLOS, n("d", "Zweitkarte — abgelaufen seit 19.12.2026", 9)]); expect(b.text).toBe(HARMLOS.text); expect(b.sperrend).toEqual([]);
    const t = kopf([HARMLOS, SPERRT].map((x) => ({ ...x, an: "dispo:verwaltung", titel: "Dokument ABGELAUFEN" }))); expect(t).toContain("Übungsnachweis"); expect(t).not.toContain(ERNEUERN_MA);
  });
  it("seul : son avis dit aussi le geste", () => { const h = renderToStaticMarkup(<NotificationCenter list={[SPERRT]} onOeffnen={() => {}} onAktion={() => {}} onAlleGelesen={() => {}} />); expect(h).toContain(ERNEUERN_MA); });
});
