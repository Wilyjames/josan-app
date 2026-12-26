// A6 · 26.12.2026 — Kompass : zuständig, Frist, Ende, Reihenfolge ; für jedes Profil dieselbe Regel. Erfundene Welt.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";
import { fertigVon, kompassAngaben, zusammen } from "../../modules/zwillingNeu/kern/kompassZeile.js";
import { kurzTitel } from "../../modules/zwillingNeu/kern/zeile.js";
import { DROLE_LABEL } from "../../lib/profilWort.js";
import { ENTSCHEIDUNG_REGELN } from "../../lib/entscheidungen.js";
import LageNeu from "../../modules/smart/components/LageNeu.jsx";

const AM26 = Date.parse("2026-12-26T09:00:00Z");
const liste = (profil, faelle) => ({ ...wasLiegtBei({ profil, jetzt: AM26, teile: { FILES: { [profil]: { faelle, ungelesen: [], abgeglichen: true } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [], nichtGelesen: [] }, SPAETER: [] } }), profil, gelesen: true });
const F = {
  tausch: { id: "tausch_offen:7", regel: "tausch_offen", schwere: "orange", text: "x", tag: "2026-12-25", frist: "2026-12-25" },
  tuevAlt: { id: "fahrzeug_tuev_laeuft_ab:1", regel: "fahrzeug_tuev_laeuft_ab", schwere: "orange", text: "x", frist: "2026-12-20", tag: "2026-12-20", objekte: ["XX-UE 1"] },
  tuevNeu: { id: "fahrzeug_tuev_laeuft_ab:2", regel: "fahrzeug_tuev_laeuft_ab", schwere: "orange", text: "x", frist: "2027-01-02", tag: "2027-01-02", objekte: ["XX-UE 2"] },
  bedarf: { id: "fahrzeug_bedarf:3", regel: "fahrzeug_bedarf", schwere: "orange", text: "x", tag: "2026-12-28", baustelle: "Musterstadt Gbf" },
  zahlung: { id: "rechnung_ueberfaellig:4", regel: "rechnung_ueberfaellig", schwere: "orange", text: "x", frist: "2026-12-22", baustelle: "Musterstadt Gbf" },
  bestand: { id: "bestand_niedrig:5", regel: "bestand_niedrig", schwere: "orange", text: "x", objekte: ["Lampe"] },
};

describe("Reihenfolge", () => {
  it("bald und überfällig vor allem, was noch Zeit hat ; ein Tausch für gestern eilt nicht mehr und bleibt doch stehen", () => {
    const l = liste("chefin", [F.bestand, F.tuevNeu, F.tausch, F.zahlung, F.tuevAlt, F.bedarf]).eintraege;
    expect(l.map((e) => e.ids[0].split(":")[1])).toEqual(["3", "1", "4", "2", "7", "5"]);
    const t = l.find((e) => e.regel === "tausch_offen"); expect(t.dringend).toBe(false); expect(kompassAngaben(t, "chefin").frist).toBe("überfällig seit 25.12.2026");
    expect(liste("einsatzleiter", [{ ...F.tausch, tag: "2026-12-27", frist: "2026-12-27" }]).eintraege[0].dringend).toBe(true);
  });
  it("kritisch bleibt ganz oben", () => { expect(liste("chefin", [F.bedarf, { ...F.bestand, schwere: "rot" }]).eintraege[0].regel).toBe("bestand_niedrig"); });
});

describe("Zuständig, Frist, Ende", () => {
  it("nur wer entscheidet, liest « deine Entscheidung »", () => {
    for (const p of ["chefin", "teamleiter", "qm", "lohn"]) { const e = liste(p, [F.tausch]).eintraege[0]; expect(e.was, p).toBe("Ein Schichttausch ist noch nicht entschieden"); expect(kurzTitel(e)).toBe("Schichttausch offen"); expect(kompassAngaben(e, p).wer).toBe("Zuständig: Einsatzleitung"); }
    const e = liste("einsatzleiter", [F.tausch]).eintraege[0]; expect(e.was).toContain("deine Entscheidung"); expect(kompassAngaben(e, "einsatzleiter").wer).toBe("Zuständig: du (Einsatzleitung)");
  });
  it("die Frist einer Gruppe ist die älteste ihrer Zeilen", () => {
    const f = (i, tag, schwere) => ({ id: `rechnung_fehlt:21.09-27.09.26|${i}`, regel: "rechnung_fehlt", schwere, text: "x", tag, frist: tag, baustelle: "Musterstadt Gbf" });
    const k = liste("chefin", [f(1, "2026-12-18", "rot"), f(2, "2026-09-23", "orange")]).karten; expect(k).toHaveLength(1);
    expect(kompassAngaben(k[0], "chefin").frist).toBe("überfällig seit 23.09.2026");
  });
  it("eine Zeile aus mehreren Tatsachen : die früheste Frist, alle Zuständigen", () => {
    const e = (bis, dran, vorbei = false) => ({ regel: "ln_fehlt", bis, dran, vorbei });
    expect(kompassAngaben(zusammen([e("02.01.2027", "lnb"), e("morgen", "lnb"), e(null, "lnb")]), "chefin")).toMatchObject({ frist: "bis morgen", wer: "Zuständig: LN-Management" });
    expect(kompassAngaben(zusammen([e("heute, 14:00 Uhr", "lnb"), e("20.12.2026", "qm", true), e("23.09.2026", "qm", true)]), "qm")).toMatchObject({ frist: "überfällig seit 23.09.2026", wer: "Zuständig: LN-Management, du (Qualitätsmanagement)" });
  });
  it("ohne Frist wird keine erfunden", () => { expect(kompassAngaben(liste("chefin", [F.bestand]).eintraege[0], "chefin").frist).toBe("Keine Frist bekannt"); });
  it("jede Regel der App und jedes Wort der Liste hat ihr Ende", () => {
    const worte = [...readFileSync("src/modules/zwillingNeu/kern/worte.js", "utf8").matchAll(/^ {2}(\w+): (?:w\(|ANFORDERUNG)/gm)].map((m) => m[1]).filter((r) => r !== "frist_droht"), regeln = ENTSCHEIDUNG_REGELN.map((r) => r.regel);
    expect(worte.length).toBeGreaterThan(50); for (const r of [...worte, ...regeln, "aufgabe", "ablauf"]) expect(fertigVon({ regel: r }), r).toBeTruthy();
    expect(fertigVon({ regel: "frist_droht", vor: "kraftstoff_offen:9" })).toBe(fertigVon({ regel: "kraftstoff_offen" }));
  });
  it("auf dem Schirm, bei jedem Profil, nur im Kompass", () => {
    for (const p of Object.keys(DROLE_LABEL)) {
      const h = renderToStaticMarkup(<LageNeu liste={liste(p, [F.tuevAlt])} jetzt={AM26} auftraege={[]} lektionen={[]} oeffnen={() => {}} offen />), i = h.indexOf('data-dimension="kompass"'), k = h.slice(i, h.indexOf("</details>", i));
      expect(k, p).toContain("Zuständig: "); expect(k, p).toContain("überfällig seit 20.12.2026"); expect(k, p).toContain("Fertig, wenn:");
      expect(h.split('data-ang="fertig"').length - 1, p).toBe(1);
    }
  });
});
