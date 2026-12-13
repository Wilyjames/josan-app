// ============================================================
//  Z1 · Q6 lignes 136 et 143 (13.12.2026) — UN SEUL SIMULATEUR (concept l.288, l.299).
//  Ersatz-Simulation, Machbarkeit, « Einstellung testen » et l'Übung passent par leitstand/simulator.js : même entrée,
//  même forme (lignes heute / simuliert), même copie (l'original n'est jamais touché). Clé zwilling:q6_konzept_1213.
//   ① AUS : les nouvelles sortes rendent « aus » ; les sortes d'hier et les écrans d'hier ne changent pas.
//   ② Ersatz : le résultat d'origine (roh) est EXACTEMENT celui de ersatzSimulieren ; les lignes en découlent.
//   ③ Machbarkeit : idem pour machbarkeit ; les semaines d'origine ne sont pas modifiées (copie).
//   ④ Einstellung testen : la réponse du serveur mise en lignes ; un refus garde sa raison.
//   ⑤ Übung : modus training → jamais annehmbar, sur toutes les sortes (comme le serveur).
//   ⑥ Les écrans : ErsatzSimulation et Machbarkeit lisent le simulateur commun sous la clé ; Szenarien propose
//      « Einstellung testen » sous la clé, et dit la raison d'un refus.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { ersatzSimulieren } from "../../einsatzsteuerung/wochePruefen.js";
import { machbarkeit } from "../../../lib/zwilling/machbarkeit.js";
import { SIM_ARTEN, SIM_ARTEN_Q6, simulierenQ6, einstellungZeilen, simKopie, simulieren, UEBUNG_SATZ } from "../leitstand/simulator.js";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an" });
const AUS = () => _readFromFuerBank({});
afterEach(() => AUS());
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const kontext = (w, ersatz) => ({ datum: "2026-10-13", funktion: "100 SI", baustelle: w.auftrag && w.auftrag.baustelle ? w.auftrag.baustelle : "", uhrzeit: "22:00-06:00", ersatz });

describe("Q6 l.136/143 ① AUS : rien ne change", () => {
  it("les nouvelles sortes rendent « aus », les cinq sortes d'hier restent", () => {
    AUS();
    // HF3 (fusion F2B, 13.12) : F2B ajoute « machbarkeit » et « einstellung » à SIM_ARTEN (son Vergleich, clé du Leitstand) ;
    // les cinq sortes d'hier restent en tête, dans leur ordre, et aucune sorte de Q6 n'y entre.
    expect(SIM_ARTEN.slice(0, 5).map((a) => a.key)).toEqual(["ausfall_personal", "plan_baustelle", "vertretung", "ablauf_ausfall", "fahrgemeinschaft"]);
    expect(SIM_ARTEN.slice(5).map((a) => a.key)).toEqual(["machbarkeit"]);   // « einstellung » : celle de Q6 seule (HF3)
    expect(SIM_ARTEN.some((a) => a.key === "ersatz")).toBe(false);
    for (const a of SIM_ARTEN_Q6) expect(simulierenQ6(a.key, {}, {}).fehler).toBe("aus");
    expect(einstellungZeilen({ gemessen: true, heute: {}, simuliert: {} }).fehler).toBe("aus");
  });
});

describe("Q6 l.136/143 ② Ersatz-Simulation dans le simulateur commun", () => {
  it("roh = ersatzSimulieren, pour chaque personne de l'effectif ; les lignes en découlent", () => {
    AN();
    const w = welt();
    const namen = w.sd.mitarbeiter.map((m) => m.name).filter(Boolean).slice(0, 6);
    expect(namen.length).toBeGreaterThan(2);
    for (const n of namen) {
      const q = { weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: w.antraege, dokumente: w.dokumente };
      const alt = ersatzSimulieren({ ...q, kontext: kontext(w, n) });
      const neu = simulierenQ6("ersatz", kontext(w, n), simKopie(q));
      expect(neu.roh).toEqual(alt);
      if (alt.gelesen) {
        expect(neu.zeilen.find((z) => z.key === "konflikte").simuliert).toBe(alt.anzahl);
        expect(neu.zeilen.find((z) => z.key === "zu_bestaetigen").simuliert).toBe(alt.unsicher.length);
        expect(JSON.stringify(neu.zeilen)).not.toContain(n);   // aucun nom dans les lignes
      } else expect(neu.fehler).toBe("nicht_gelesen");
    }
  });
  it("sans plan : non jugeable, jamais « 0 Konflikte »", () => {
    AN();
    const w = welt();
    const r = simulierenQ6("ersatz", kontext(w, w.sd.mitarbeiter[0].name), simKopie({ sd: w.sd }));
    expect([r.fehler, r.zeilen.length]).toEqual(["nicht_gelesen", 0]);
  });
});

describe("Q6 l.136/143 ③ Machbarkeit dans le simulateur commun, sur une copie", () => {
  it("roh = machbarkeit ; les semaines d'origine ne bougent pas", () => {
    AN();
    const w = welt();
    const avant = JSON.stringify(w.weeks);
    const alt = machbarkeit({ ...w });
    const neu = simulierenQ6("machbarkeit", { auftrag: w.auftrag }, simKopie({ ...w }));
    expect(neu.roh).toEqual(alt);
    expect(JSON.stringify(w.weeks)).toBe(avant);
    const fn = alt.zeilen.filter((z) => z.art === "funktion");
    expect(neu.zeilen.find((z) => z.key === "luecken").simuliert).toBe(fn.reduce((s, z) => s + z.luecken.length, 0));
    expect(neu.zeilen.find((z) => z.key === "gedeckt").simuliert).toBe(alt.zeilen.filter((z) => z.status === "gedeckt").length);
  });
  it("sans plan : non jugeable (roh garde le « pourquoi » de la Machbarkeit)", () => {
    AN();
    const w = welt();
    const r = simulierenQ6("machbarkeit", { auftrag: w.auftrag }, simKopie({ ...w, weeks: null }));
    expect(r.fehler).toBe("nicht_gelesen");
    expect(r.roh.stand.fehlendeQuellen).toContain("weeks");
  });
});

describe("Q6 l.136/143 ④ « Einstellung testen » : la réponse du serveur en lignes", () => {
  it("quote et retards, heute → simuliert ; un refus garde sa raison", () => {
    AN();
    const r = einstellungZeilen({ gemessen: true, quelle: "faelle", heute: { anzahl: 10, spaet: 4, quote: 60 }, simuliert: { anzahl: 10, spaet: 1, quote: 90 } });
    expect(r.zeilen.map((z) => [z.key, z.heute, z.simuliert])).toEqual([["rechtzeitig", 60, 90], ["spaet", 4, 1]]);
    expect(einstellungZeilen({ gemessen: false, grund: "messung_aus" }).fehler).toBe("messung_aus");
    expect(einstellungZeilen({ fehler: "42501" }).fehler).toBe("nicht_gelesen");
    expect(einstellungZeilen(null).fehler).toBe("nicht_gelesen");
  });
});

describe("Q6 l.136/143 ⑤ l'Übung : jamais annehmbar", () => {
  it("modus training marque chaque sorte ; sans modus, le résultat d'hier tel quel", () => {
    AN();
    const w = welt();
    const T = { modus: "training" };
    const e = simulierenQ6("ersatz", kontext(w, w.sd.mitarbeiter[0].name), simKopie({ ...w, ...T }));
    const m = simulierenQ6("machbarkeit", { auftrag: w.auftrag }, simKopie({ ...w, ...T }));
    const p = simulierenQ6("plan_baustelle", { baustelle: "x" }, simKopie({ week: w.weeks[0], ...T }));
    const s = einstellungZeilen({ gemessen: true, heute: { quote: 50 }, simuliert: { quote: 70 } }, T);
    for (const r of [e, m, p, s]) expect([r.modus, r.annehmbar]).toEqual(["training", false]);
    expect(s.satz).toBe(UEBUNG_SATZ);
    expect(simulierenQ6("plan_baustelle", { baustelle: "x" }, { week: w.weeks[0] })).toEqual(simulieren("plan_baustelle", { baustelle: "x" }, { week: w.weeks[0] }));
  });
});

describe("Q6 l.136/143 ⑥ les écrans", () => {
  it("ErsatzSimulation et Machbarkeit lisent le simulateur commun sous la clé (sinon le calcul d'hier)", () => {
    const e = src("../../ketten/components/ErsatzSimulation.jsx");
    expect(e).toMatch(/q6An\(\) \? \(q\) => simulierenQ6\("ersatz"[^?]{0,90}: ersatzSimulieren\)/);
    const m = src("../../projekte/components/MachbarkeitPanel.jsx");
    expect(m).toMatch(/q6An\(\) \? \(q\) => simulierenQ6\("machbarkeit"[^?]{0,90}: machbarkeit\)/);
  });
  it("Szenarien : « Einstellung testen » sous la clé seulement ; une raison pour chaque refus", async () => {
    const { default: V } = await import("../reglerPremium/VergleichPremium.jsx");
    const lesen = async () => ({ weeks: [] });
    const P = { vorschau: async () => null };
    AUS();
    expect(renderToStaticMarkup(h(V, { daten: { szenarien: [] }, P, lesen }))).not.toContain("Einstellung testen");
    const v = src("../reglerPremium/VergleichPremium.jsx");
    expect(v).toContain('q6An() ? [...SIM_ARTEN_Q6.filter((a) => a.key === "einstellung"), GEMISCHT, EREIGNIS] : []');
    for (const g of ["nur_traeger", "messung_aus", "keine_regel_in_der_file", "nicht_gelesen"]) expect(v).toMatch(new RegExp(`${g}: "`));
    expect(v).not.toMatch(/nicht gemessen/i);
  });
});

// HF3 (demande Z1, 13.12) : un seul simulateur. UNE Machbarkeit (simulieren : un Auftrag → son besoin sur le plan ; sinon la
// semaine, F2B) ; les sortes de Q6 du Vergleich F2B passent par simulierenQ6, jamais par l'ancien format du serveur F2B.
describe("HF3 un seul simulateur", () => {
  it("une seule Machbarkeit : simulierenQ6 = simulieren (même calcul), une seule entrée dans les listes", async () => {
    AN();
    const w = welt();
    expect(simulierenQ6("machbarkeit", { auftrag: w.auftrag }, simKopie({ ...w }))).toEqual(simulieren("machbarkeit", { auftrag: w.auftrag }, simKopie({ ...w })));
    expect([...SIM_ARTEN, ...SIM_ARTEN_Q6].filter((a) => a.key === "machbarkeit")).toHaveLength(1);
    expect(SIM_ARTEN_Q6.map((a) => a.key)).toEqual(["ersatz", "einstellung"]);
    const s = src("../leitstand/simulator.js");
    expect(s.match(/machbarkeit\(\{ auftrag:/g)).toHaveLength(1);
    expect(s.match(/wochePruefen\(\{ week:/g)).toHaveLength(1);
  });
  it("Vergleich F2B : les sortes de Q6 → simulierenQ6, aucun appel au serveur F2B", async () => {
    AN();
    const { simulierenGemeinsam, Q6_ARTEN, SERVER_ART } = await import("../leitstand/simulator.js");
    expect(Q6_ARTEN).toEqual(["ausfall_personal", "ablauf_ausfall", "fahrgemeinschaft"]);
    expect(Object.keys(SERVER_ART)).toEqual(["plan_baustelle"]);
    const w = welt();
    let n = 0;
    const r = await simulierenGemeinsam("ausfall_personal", { funktion: "100 SI", anzahl: 1 }, { week: w.weeks[0], modus: "training" }, async () => { n += 1; return {}; });
    expect(n).toBe(0);
    expect(r).toEqual(simulierenQ6("ausfall_personal", { funktion: "100 SI", anzahl: 1 }, { week: w.weeks[0], modus: "training" }));
    expect(r.annehmbar).toBe(false);   // passé par simulierenQ6 (Übung marquée)
  });
});

// HF3 (arbitrage Z1, 13.12) : « Einstellung testen » = UN moteur, le serveur (zwilling_hebel_rejeu). Le Vergleich F2B y délègue ;
// les deux Vergleiche ne proposent que les Stellschrauben que le serveur rejoue ; ablauf_ausfall n'est plus au Vergleich F2B.
describe("HF3 un seul moteur pour « einstellung »", () => {
  it("simulierenGemeinsam('einstellung') = einstellungZeilen(zwilling_hebel_rejeu) ; aucun autre moteur dans simulator.js", async () => {
    AN();
    const { simulierenGemeinsam, EINSTELLUNG_ELEMENTE } = await import("../leitstand/simulator.js");
    const rufe = [];
    const antwort = { gemessen: true, heute: { quote: 0.8, spaet: 2 }, simuliert: { quote: 0.9, spaet: 1 } };
    const r = await simulierenGemeinsam("einstellung", { element: "ln_3t", wert: 2 }, { hebelRejeu: async (...a) => { rufe.push(a); return antwort; } }, async () => { throw new Error("serveur F2B"); });
    expect(rufe).toEqual([["ln_3t", 2, 28]]);
    expect(r).toEqual(einstellungZeilen(antwort));
    expect(await simulierenGemeinsam("einstellung", { element: "abfahrt", wert: 2 }, { hebelRejeu: async () => antwort })).toMatchObject({ fehler: "nicht_gelesen" });
    expect(EINSTELLUNG_ELEMENTE).toEqual(["plan_bestaetigt", "ln_3t", "abwesenheit_tag", "ruecklauf_2t", "blockiert_2t", "beleg_48h", "nk_5t", "vorschuss_2t"]);
    const s = src("../leitstand/simulator.js");
    expect(s).not.toMatch(/rejeuVergleich|aenderungAus/);
    expect([...SIM_ARTEN, ...SIM_ARTEN_Q6].filter((a) => a.key === "einstellung")).toHaveLength(1);
    const sql = readFileSync(new URL("../../../../supabase/migrations/20261213640600_q6_hebel_vorschuss.sql", import.meta.url), "utf8");
    for (const e of EINSTELLUNG_ELEMENTE) expect(sql).toContain(`('${e}',`);
  });
  it("les deux Vergleiche : les Stellschrauben du serveur seules ; F2B sans ablauf_ausfall, avec la phrase « Als Übung speichern »", () => {
    const v = src("../reglerPremium/VergleichPremium.jsx");
    expect(v).toContain('const SCHRAUBEN = FRISTEN_KATALOG.filter((f) => f.art === "objektiv" && EINSTELLUNG_ELEMENTE.includes(f.element));');
    const f = src("../leitstand/ReglerF2b.jsx");
    expect(f).toContain('const SCHRAUBEN = FRISTEN_KATALOG.filter((f) => f.art === "objektiv" && EINSTELLUNG_ELEMENTE.includes(f.element));');
    expect(f).toContain('const VERGLEICH_ARTEN = ["ausfall_personal", "plan_baustelle", "vertretung", "machbarkeit", "einstellung"];');
    expect(f).toContain("„Als Übung speichern“ gibt es hier nur für „Baustelle fällt aus“.");
    expect(f).toContain('simulierenGemeinsam("einstellung", { element: w.element, wert: w.wert }');
  });
});
