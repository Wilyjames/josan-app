// C2-EINSTELLEN K2 (23.12.2026, glocke:weg_ehrlich_1223) — chaque cloche ouvre la chose dont elle parle, ou dit qui peut. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ansichtenVon, ALLE_PROFILE } from "../../../lib/roles.js";
import { sicheresZiel } from "../logic.js";
import { glockeWeg, glockeOeffnen, glockeWegAn, niemandText, checkinSchicht, zielNachWechsel, zielNachWechselMerken, GLOCKE_WEG_SCHALTER } from "../glockeWeg.js";

const NAMEN = { fuel: "Kraftstoff", dokumente: "Dokumente & Befähigungen", loehne: "Stundenlöhne" };
const wer = (drole, o = {}) => ({ drole, menu: ansichtenVon(drole), droles: [drole], hauptprofil: drole, name: (v) => NAMEN[v], ...o });
const CHECKIN = "auto-terrain:checkin-einsatzleitung:KW52-2026:3:2:m07";
beforeEach(() => schalterLeserSetzen(() => ({ [GLOCKE_WEG_SCHALTER]: "an" })));
afterEach(() => schalterLeserSetzen(null));

describe("K2 · le chemin d'une cloche", () => {
  it("clé : seulement « an »", () => {
    expect(glockeWegAn()).toBe(true);
    schalterLeserSetzen(() => ({ [GLOCKE_WEG_SCHALTER]: "ein" })); expect(glockeWegAn()).toBe(false);
    schalterLeserSetzen(() => ({})); expect(glockeWegAn()).toBe(false);
  });
  it("Tagesbericht : au menu réel il s'ouvre ; depuis un profil secondaire, le profil principal est proposé", () => {
    const n = { ziel: { view: "tagesbericht", datum: "2026-12-22" } };
    expect(glockeWeg(n, wer("einsatzleiter", { menu: [...ansichtenVon("einsatzleiter"), "tagesbericht"] }))).toEqual({ art: "oeffnen", ziel: n.ziel });
    expect(glockeWeg(n, wer("fuhrpark", { droles: ["material", "fuhrpark"], hauptprofil: "material" }))).toMatchObject({ art: "wechseln", profil: "material" });
    expect(glockeWeg(n, wer("fuhrpark"))).toMatchObject({ art: "niemand", view: "tagesbericht" });
  });
  it("« Check-in fehlt », ligne d'hier ({ view: \"dispo\" }) et ligne neuve : la Durchführung, la semaine, le Kasten et le jour", () => {
    for (const view of ["dispo", "durchfuehrung"])
      expect(glockeWeg({ id: CHECKIN, ziel: { view } }, wer("einsatzleiter")))
        .toEqual({ art: "oeffnen", ziel: { view: "durchfuehrung", weekTag: "KW52-2026", bi: 3, stelle: "pk:3|2" } });
    expect(checkinSchicht("auto-terrain:checkin-ma:KW52:3:2:m07")).toBe(null);
    expect(checkinSchicht("auto-terrain:checkin-sakra:KW52:2026:0:6:m07")).toEqual({ weekTag: "KW52:2026", bi: 0, stelle: "pk:0|6" });
  });
  it("la même forme de clé que la carte de la Präsenz-Kontrolle", () => {
    expect(fs.readFileSync("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx", "utf8")).toContain("data-such-key={`pk:${g.bi}|${g.tag}`}");
  });
  it("la Sammelmeldung laisse la liste ; « kraftstoff » est l'écran Kraftstoff", () => {
    expect(glockeWeg({ typ: "signal_sammlung", ziel: { view: "notifications" } }, wer("material"))).toEqual({ art: "liste" });
    expect(glockeWeg({ ziel: { view: "kraftstoff" } }, wer("kraftstoff"))).toEqual({ art: "oeffnen", ziel: { view: "fuel" } });
    expect(glockeWeg({ ziel: { view: "kraftstoff" } }, wer("material", { droles: ["material", "kraftstoff"] }))).toMatchObject({ art: "wechseln", profil: "kraftstoff", ziel: { view: "fuel" } });
  });
  it("jamais un écran sans rapport : pour tous les profils et toutes les vues, on ouvre la vue, sa voisine nommée, ou on dit qui peut", () => {
    const voisine = { dokumente: "plan", diagnose: "verlauf" };
    const alle = [...new Set(ALLE_PROFILE.flatMap((d) => ansichtenVon(d)))];
    for (const d of ALLE_PROFILE) for (const v of alle) {
      const w = glockeWeg({ ziel: { view: v } }, wer(d));
      if (ansichtenVon(d).includes(v)) expect(w.ziel.view).toBe(v);
      else if (w.art === "oeffnen") expect(w.ziel.view, `${d} ${v}`).toBe(voisine[v]);
      else { expect(w.art).toBe("niemand"); expect(w.profile.length, v).toBeGreaterThan(0); expect(w.profile).not.toContain(d); }
    }
  });
  it("la phrase : l'écran, le profil, qui peut (la Leitung en dernier)", () => {
    expect(niemandText({ name: "Stundenlöhne", drole: "material", profile: ["master", "chefin", "lohn"] }))
      .toBe("„Stundenlöhne“ ist für dein Profil nicht freigegeben (Materialwirtschaft). Das kann: Lohnbuchhaltung, Administrator, Geschäftsführung.");
    expect(niemandText({ drole: "material" })).toMatch(/^Dieser Bildschirm .* Frag bitte die Geschäftsführung\.$/);
  });
});

describe("K2 · le geste", () => {
  const g = (o = {}) => ({ oeffne: vi.fn(() => true), wechsle: vi.fn(), toast: vi.fn(), frage: vi.fn(async () => true), ...o });
  it("ouvrir", async () => {
    const x = g(); await glockeOeffnen({ ziel: { view: "plan" } }, wer("einsatzleiter"), x);
    expect(x.oeffne).toHaveBeenCalledWith({ view: "plan" }); expect(x.toast).not.toHaveBeenCalled();
  });
  it("pas le droit : rien ne s'ouvre, la phrase le dit", async () => {
    const x = g(); await glockeOeffnen({ ziel: { view: "loehne" } }, wer("material"), x);
    expect(x.oeffne).not.toHaveBeenCalled(); expect(x.toast.mock.calls[0][0]).toContain("„Stundenlöhne“ ist für dein Profil nicht freigegeben"); expect(x.toast.mock.calls[0][1]).toBe("warn");
  });
  it("autre profil du compte : un oui change le profil et garde la cible une fois ; un non ne fait rien", async () => {
    const w = wer("material", { droles: ["material", "kraftstoff"] }), n = { ziel: { view: "fuel", id: 7 } };
    const x = g(); await glockeOeffnen(n, w, x);
    expect(x.frage.mock.calls[0][0].text).toBe("„Kraftstoff“ gehört zu deinem Profil Kraftstoff.");
    expect(x.wechsle).toHaveBeenCalledWith("kraftstoff");
    expect(zielNachWechsel("material")).toBe(null);
    expect(zielNachWechsel("kraftstoff")).toEqual({ view: "fuel", id: 7 });
    expect(zielNachWechsel("kraftstoff")).toBe(null);
    const y = g({ frage: async () => false }); await glockeOeffnen(n, w, y);
    expect(y.wechsle).not.toHaveBeenCalled(); expect(zielNachWechsel("kraftstoff")).toBe(null);
  });
  it("une cible trop vieille ne s'ouvre plus", () => {
    zielNachWechselMerken("lohn", { view: "lohn" }, 1000); expect(zielNachWechsel("lohn", 20000)).toBe(null);
  });
  it("clé AUS : le chemin d'A5, le check-in d'hier va à la Durchführung", () => {
    expect(sicheresZiel({ ziel: { view: "dispo" } }, { art: "dispo", drole: "einsatzleiter", menu: ansichtenVon("einsatzleiter") }).view).toBe("durchfuehrung");
  });
});
