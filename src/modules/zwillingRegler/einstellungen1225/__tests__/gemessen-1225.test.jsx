// LE RÉGLEUR (Z3, 25.12.2026) — à côté de chaque réglage : sur combien de cas sa valeur est mesurée, ou « noch nicht gemessen » ; et qui l'a changé en dernier. DONNÉES INVENTÉES.
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { RECHTE_ALLE, probeQuellen } from "../../../planspiel1215/host/plan1222/regler/_probe.js";
import * as REGLER from "../../../planspiel1215/host/plan1222/regler/index.js";
import { gemessenText, messungKarte, mitMessung, spurKarte, spurText } from "../gemessen1225.js";
import { quelleBauen } from "../laden1225.js";
import { EinstellungenSicht } from "../EinstellungenThemen.jsx";
import { BETRIEBSWERTE } from "../../../../lib/betriebswerte1225.js";
const katalog = (profil = "chefin") => REGLER.reglerKatalog({ quellen: probeQuellen(), profil, rechte: RECHTE_ALLE }), nach = (id, k = katalog()) => REGLER.reglerNach(k, id);
const M = (mehr = {}) => ({ am: "2026-12-16T12:00:00Z", tage: 90, liste_seit: "2026-10-01", ziele: {}, ziele_spaet: {}, profilziele: [], vorlauf: null, frische: { n: 0, p95_std: null }, fristen: null,
  zeiten: [{ element: "objektiv:beleg_48h", quelle: "tankbelege_geprueft", einheit: "stunden", fertig: 40, offen: 2, unter: { 24: 36, 48: 39, 72: 40 }, offen_ab: { 24: 1, 48: 0 } }], ...mehr });
const SPUREN = [{ art: "frist", ziel: "objektiv:ln_3t@firma", vorher: { wert: 3, einheit: "werktage" }, nachher: { wert: 5, einheit: "werktage" }, am: "2026-12-25T08:20:00Z", von_profil: "chefin", wer: "Banc Eins" },
  { art: "frist", ziel: "relance:ln_nachweis@firma", vorher: null, nachher: { wert: 10, einheit: "tage" }, am: "2026-12-25T06:00:00Z", von_profil: null, wer: null }, { art: "frist", ziel: "x", am: "kaputt" }];

describe("gemessen", () => {
  it("mit Fällen : die Zahl und der Satz ; ohne : « Standard, noch nicht gemessen » mit dem Grund ; nicht gelesen : kein Wort", () => {
    const m = messungKarte(M()), beleg = nach("frist.objektiv.beleg_48h");
    expect(gemessenText(beleg, m)).toBe("Gemessen an 40 Fällen: 36 von 41 Tankbelegen waren in weniger als 24 Stunden geprüft. 48 Stunden sind länger als nötig.");
    expect(gemessenText(nach("frist.objektiv.entscheidung_2t"), m)).toBe("Standard, noch nicht gemessen: In den letzten 90 Tagen kein gemessener Fall.");
    expect(gemessenText(nach("frist.objektiv.ln_3t"), m)).toMatch(/^Noch nicht gemessen/);   // 5 ist eingestellt, nicht der Standard
    expect(messungKarte(null)).toBe(null); expect(messungKarte({ fehler: true })).toBe(null); expect(gemessenText(beleg, null)).toBe(""); expect(gemessenText(nach("selbst.global"), m)).toBe("");
  });
  it("der Rat kommt aus der Messung ; ohne Messung keiner, auch nicht « zurück zum Standard » ; außerhalb der Grenzen keiner", () => {
    const m = messungKarte(M()), r = nach("frist.objektiv.beleg_48h");
    expect(mitMessung(r, m).empfohlen).toMatchObject({ wert: 24, text: "24 Stunden" }); expect(mitMessung({ ...r, grenzen: { ...r.grenzen, min: 30 } }, m).empfohlen).toBe(null);
    expect(mitMessung({ ...r, heute: { ...r.heute, wert: 24 } }, m).empfohlen).toBe(null); expect(mitMessung(nach("frist.objektiv.ln_3t"), m).empfohlen).toBe(null); expect(mitMessung(r, null)).toBe(r);
  });
});
describe("zuletzt geändert", () => {
  it("wann, wer, vorher und nachher ; ohne Person sagt es die Messung ; eine kaputte Zeile wird übersprungen", () => {
    const k = katalog(), s = spurKarte(SPUREN, k, (id) => nach(id, k)); expect([...s.keys()]).toEqual(["frist.objektiv.ln_3t", "frist.relance.ln_nachweis"]);
    expect(spurText(s.get("frist.objektiv.ln_3t"))).toBe("Zuletzt geändert am 25.12.2026 um 09:20 von Banc Eins (Geschäftsführung): 3 Werktage → 5 Werktage");
    expect(spurText(s.get("frist.relance.ln_nachweis"))).toBe("Zuletzt geändert am 25.12.2026 um 07:00, nach der Messung der App: Standard der App → 10 Tage");
    expect(spurText(null)).toBe(""); expect(spurKarte(null, k, () => null)).toBe(null);
  });
});
describe("auf dem Schirm", () => {
  const bauen = async (gemessen) => { const q = await quelleBauen({ profil: "master", R: { ...REGLER, reglerLesen: async () => probeQuellen(), reglerUebernehmen: async (r) => ({ ok: true, beleg: { id: r.id, vorher: r.heute.wert } }) }, recht: async () => "", standard: null,
    betrieb: { lesen: async () => ({ gr: [], w: [] }) }, fristen: { lesen: async () => ({ werte: BETRIEBSWERTE.map((d) => ({ schluessel: d.key, wert: d.standard })), darf_regeln: true }), setzen: async () => {} }, gemessen, darf: () => true });
    await new Promise((r) => setTimeout(r, 5)); return q; };
  const html = (q) => renderToStaticMarkup(<EinstellungenSicht quelle={q} standard={null} start={{ thema: -1 }} />);
  it("beide Sätze stehen bei ihrer Einstellung ; nach dem Speichern werden nur die Spuren neu gelesen", async () => {
    const lesen = vi.fn(async () => ({ messung: M(), spuren: SPUREN })), q = await bauen({ lesen }), t = html(q);
    expect(t).toContain("Gemessen an 40 Fällen"); expect(t).toContain("Standard, noch nicht gemessen"); expect(t).toContain("von Banc Eins (Geschäftsführung)");
    q.lage.waehlen(q.lage.nach("frist.objektiv.entscheidung_2t"), 3); await q.lage.uebernehmen(); expect(lesen).toHaveBeenLastCalledWith({ nurSpuren: true }); q.ab();
  });
  it("die Lesung fällt aus oder gibt es noch nicht : der Schirm wie vorher, ohne diese Sätze", async () => {
    for (const lesen of [async () => { throw new Error("x"); }, async () => ({ messung: null, spuren: undefined })]) { const q = await bauen({ lesen }), t = html(q); expect(t).toContain("TÜV: letzte Warnung"); expect(t).not.toMatch(/emessen an|noch nicht gemessen|Zuletzt geändert/); q.ab(); }
  });
});
