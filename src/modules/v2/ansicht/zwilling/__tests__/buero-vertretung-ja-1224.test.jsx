// JUMEAU-3 (24.12.2026) — zwilling:buero_vertretung_ja_1224 : proposer, « Ja », « Rückgängig ». Monde inventé.
import { it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../../../../lib/verlauf.js";
import { bueroBild } from "../echt.js";
import { buendeln, titelZaehlen } from "../bueroBuendel1224.js";
import { BueroVorschlag1224, vertretungJa, vertretungZurueck, bueroVorschlaege, darfVertretung, BUERO_JA_SCHALTER } from "../bueroVorschlag1224.jsx";

const welt = (v = null) => ({ profile: [{ profil: "kraftstoff", vertretung: v, konten: [{ id: "k1", name: "Konto Eins" }] }, { profil: "fuhrpark", vertretung: null, konten: [{ id: "k2", name: "Konto Zwei" }] }, { profil: "qm", vertretung: null, konten: [] }],
  offen: [{ id: "f1", titel: "Tankbeleg prüfen", frist: "2026-12-29", profile: ["kraftstoff"], inhaber: [] }, { id: "f2", titel: "Tankkarte sperren", frist: "2026-12-28", profile: ["kraftstoff"], inhaber: [] }] });
const bild = (w, weg) => ({ ...bueroBild(w, weg), weg });
afterEach(() => { schalterLeserSetzen(null); setVerlaufAkteur(null); });
const zeig = (drole = "chefin", an = "an") => { schalterLeserSetzen(() => ({ [BUERO_JA_SCHALTER]: an })); setVerlaufAkteur({ name: "Banc", drole }); return r(h(BueroVorschlag1224, { antwort: welt(), bild: bild(welt(), ["k1"]), profilName: (p) => p, fristText: (x) => x, neu: () => {} })); };

it("un profil touché, sans Vertretung, dont le voisin est là ; sinon rien", () => {
  expect(bueroVorschlaege(welt(), bild(welt(), ["k1"]))).toEqual([{ profil: "kraftstoff", vorschlag: "fuhrpark", durch: ["Konto Zwei"], punkte: 2, frist: "2026-12-28" }]);
  expect(bueroVorschlaege(welt(), bild(welt(), []))).toEqual([]); expect(bueroVorschlaege(welt(), bild(welt(), ["k1", "k2"]))).toEqual([]); expect(bueroVorschlaege(welt("qm"), bild(welt("qm"), ["k1"]))).toEqual([]);
  expect([{ drole: "chefin" }, { droles: ["qm", "master"] }, { drole: "fuhrpark" }, null].map((a) => darfVertretung(a))).toEqual([true, true, false, false]);
});
it("clé éteinte : rien ; la Leitung a le bouton, un autre profil la phrase", () => {
  expect(zeig("chefin", "aus")).toBe(""); expect(zeig()).toContain("Ja, so einstellen");
  const t = zeig("fuhrpark"); expect(t.replace(/<[^>]+>/g, "")).toContain("Warum: 2 offene Punkte haben sonst keinen Empfänger, der erste fällig 2026-12-28.Was sich ändert: Fehlen dort alle, gehen die Aufgaben an Konto Zwei. Ist wieder jemand da, endet es von selbst."); expect(t).not.toContain("<button"); expect(t).toContain("Geschäftsführung");
});
it("Ja règle, Rückgängig remet ; changé entre-temps : reste ; refus : dit", async () => {
  const setzen = vi.fn(async () => ({ profil: "kraftstoff", vorher: null })), porten = { setzen, refus: async () => "Nur die Leitung." }, V = { profil: "kraftstoff", vorschlag: "fuhrpark" };
  const { getan } = await vertretungJa(V, porten); expect(setzen).toHaveBeenLastCalledWith({ profil: "kraftstoff", vertretung: "fuhrpark" }); expect(getan).toEqual({ ...V, vorher: null });
  expect(await vertretungZurueck(getan, { lesen: async () => welt("fuhrpark"), porten })).toEqual({ weg: true }); expect(setzen).toHaveBeenLastCalledWith({ profil: "kraftstoff", vertretung: null });
  const n = setzen.mock.calls.length; expect(await vertretungZurueck(getan, { lesen: async () => welt("qm"), porten })).toEqual({ weg: true, nein: "kraftstoff: Die Vertretung wurde inzwischen geändert, sie bleibt so." });
  expect((await vertretungZurueck(getan, { lesen: async () => ({ fehler: true }), porten })).nein).toContain("nichts geändert"); expect(setzen.mock.calls.length).toBe(n);
  const zu = { ...porten, setzen: async () => ({ fehler: true, code: "42501" }) }; expect(await vertretungJa(V, zu)).toEqual({ nein: "Nur die Leitung." }); expect(await vertretungZurueck(getan, { lesen: async () => welt("fuhrpark"), porten: zu })).toEqual({ nein: "Nur die Leitung." });
});
it("cent points pareils : une ligne, comptée, sans code interne", () => {
  const z = (id, titel, frist) => ({ id, titel, frist, profile: ["qm"], grund: "x" });
  expect(buendeln([z(1, "Nachweis läuft ab (nachweis_laeuft_ab)", "2026-12-30"), z(2, "Panne", null), z(3, "Nachweis läuft ab (nachweis_laeuft_ab)", "2026-12-28")])).toMatchObject([{ ...z(1, "Nachweis läuft ab", "2026-12-28"), anzahl: 2 }, { ...z(2, "Panne", null), anzahl: 1 }]);
  expect(titelZaehlen(["Panne", "LN fehlt (ln_fehlt)", "LN fehlt (ln_fehlt)", "Bestellung (Lager)"])).toMatchObject(["2 × LN fehlt", "Panne", "Bestellung (Lager)"]);
});
