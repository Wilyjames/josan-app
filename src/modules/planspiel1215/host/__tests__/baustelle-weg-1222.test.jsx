// ============================================================
//  PLANSPIEL · « EINE BAUSTELLE FÄLLT WEG » (C2-KONZEPT, 22.12.2026, T7, clé planspiel:baustelle_weg_1222, livrée AUS).
//   ① la clé : lue « an » (true) seulement ; erreur : AUS ;
//   ② AUS : le bloc « Probe » garde ses deux questions d'hier (aucune troisième, aucun calcul) ;
//   ③ AN, monde de banc (_echtWelt.js, inventé) : la Baustelle « Nord » — ce qui disparaît (Schichten, postes, Personenstunden),
//     qui devient libre et quand, « Anderswo ist … keine Schicht offen » ; dates TT.MM.JJJJ ; aucun id technique ;
//   ④ une Schicht ouverte ailleurs devient couvrable (moteur témoin : la même interface que besteZuteilung) : « wird deckbar »,
//     avec qui ; le moteur reçoit les autres affectations FIXES et seulement les Schichten ouvertes ;
//   ⑤ moteur réel : la double affectation déjà dans le plan (MA-01, lundi) est DITE, rien n'est inventé ;
//   ⑥ les étiquettes de la ville : en mots, sans chiffre ; la Baustelle qui tombe en rouge ;
//   ⑦ aucune écriture : la lecture ressort identique ; ⑧ la source : aucun <select>, aucun px sauf 1px, aucun supabase.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { echtStand } from "../../../v2/anschluss/__tests__/_echtWelt.js";
import * as M from "../../../v2/ansicht/szenarienEcht/modell.js";
import { BAUSTELLE_WEG_SCHALTER, baustelleWegAn, baustellenDerWoche, baustelleWeg } from "../baustelleWeg1222.js";
import { stadtMarken } from "../wennSimulation1221.js";
import { WennSimulation } from "../WennSimulation1221.jsx";

const H = "2026-12-15";
const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const TECHNISCH = /KW51-2026\||\be0[1-9]\b|engagementId|ressourceId/;
const lesen = () => M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
// la semaine lue + une Schicht OUVERTE ailleurs (« Neu », mardi soir, mêmes postes que Nord) — monde inventé
function mitOffen() {
  const w0 = lesen(), e = w0.l.a.eingabe;
  const neu = { ...e.bedarfe.find((b) => b.engagementId === "KW51-2026|0|1"), engagementId: "KW51-2026|9|1", baustelle: "Neu" };
  return { ...w0, l: { ...w0.l, a: { ...w0.l.a, eingabe: { ...e, bedarfe: [...e.bedarfe, neu] } }, r: { ...w0.l.r, verdikte: [...w0.l.r.verdikte, { engagementId: neu.engagementId, zustand: "nicht_moeglich" }] } } };
}
const render = (props) => renderToStaticMarkup(createElement(WennSimulation, { stand: echtStand(), heute: H, profil: "chefin", ...props }));

describe("① ② la clé", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(BAUSTELLE_WEG_SCHALTER).toBe("planspiel:baustelle_weg_1222");
    for (const v of [false, undefined, "an", "aus", 1]) expect(baustelleWegAn((k) => (k === BAUSTELLE_WEG_SCHALTER ? v : false))).toBe(false);
    expect(baustelleWegAn(() => { throw new Error("x"); })).toBe(false);
    expect(baustelleWegAn((k) => k === BAUSTELLE_WEG_SCHALTER)).toBe(true);
  });
  it("② AUS : deux questions, aucune troisième ; le défaut du bloc est la clé (absente au banc → AUS)", () => {
    const aus = render({ baustelleAn: () => false });
    expect((aus.match(/data-wenn-frage=/g) || []).length).toBe(2);
    expect(aus).not.toContain("Eine Baustelle fällt weg");
    expect(render({})).toBe(aus);
  });
});

describe("③ AN : la Baustelle « Nord » tombe", () => {
  it("les Baustellen de la semaine, triées", () => {
    expect(baustellenDerWoche(lesen()).map((b) => b.name)).toEqual(["Nord", "Ost", "Süd", "West"]);
    expect(baustellenDerWoche({ gelesen: false })).toEqual([]);
  });
  it("ce qui disparaît, qui devient libre — en mots, TT.MM.JJJJ, aucun id", () => {
    const r = baustelleWeg(lesen(), "Nord");
    expect(r.weg).toEqual({ schichten: 2, stunden: "32 Std.", zeilen: [
      { wann: "Mo 14.12.2026, 22–6 Uhr", posten: "1 × 100 SI, 1 × 150 SA" }, { wann: "Di 15.12.2026, 22–6 Uhr", posten: "1 × 100 SI, 1 × 150 SA" }] });
    expect(r.frei).toEqual([{ name: "Person MA-01", tage: "Mo 14.12.2026, Di 15.12.2026" }, { name: "Person MA-02", tage: "Mo 14.12.2026, Di 15.12.2026" }]);
    expect(r.offenVorher).toBe(0);
    expect(r.zeilen).toEqual([]);
    expect(JSON.stringify(r)).not.toMatch(TECHNISCH);
    expect(baustelleWeg(lesen(), "Gibt es nicht")).toBeNull();
    expect(baustelleWeg({ gelesen: false }, "Nord")).toBeNull();
  });
  it("le bloc AN : troisième question, la liste des Baustellen, le résultat", () => {
    const html = render({ baustelleAn: () => true, merk: { art: "baustelle", wahl: "Nord" } });
    expect((html.match(/data-wenn-frage=/g) || []).length).toBe(3);
    expect(html).toContain("Welche Baustelle fällt weg?");
    expect(html).toContain("Nord: fällt weg · 2 Schichten · 32 Std.");
    expect(html).toContain("Person MA-01 (Mo 14.12.2026, Di 15.12.2026)");
    expect(html).toContain("Anderswo ist in dieser Woche keine Schicht offen.");
    expect(html).not.toMatch(/<select|KW51-2026\|/);
  });
});

describe("④ une Schicht ouverte ailleurs devient couvrable", () => {
  it("moteur témoin : les autres affectations FIXES, seulement les Schichten ouvertes ; « wird deckbar » avec qui", () => {
    const rufe = [];
    const zeuge = (welt, o) => { rufe.push({ eng: o.engagements, fest: o.fest.map((z) => z.engagementId).sort(), nord: welt.bedarfe.some((b) => b.baustelle === "Nord") });
      return { gedeckt: o.engagements, offen: [], zuteilungen: [{ engagementId: "KW51-2026|9|1", ressourceId: "e01", rolle: "100" }, { engagementId: "KW51-2026|9|1", ressourceId: "e02", rolle: "150" }] }; };
    const r = baustelleWeg(mitOffen(), "Nord", { rechnen: zeuge });
    expect(rufe).toHaveLength(1);
    expect(rufe[0].eng).toEqual(["KW51-2026|9|1"]);
    expect(rufe[0].nord).toBe(false);
    expect(rufe[0].fest).not.toContain("KW51-2026|0|0");
    expect(rufe[0].fest).not.toContain("KW51-2026|9|1");
    expect(r.zeilen).toEqual([{ wo: "Neu", wann: "Di 15.12.2026, 22–6 Uhr", tag: "Di 15.12.2026", zustand: "bereit", zustandText: "wird deckbar", wer: "Person MA-01, Person MA-02", posten: "1 × 100 SI, 1 × 150 SA" }]);
    expect(r.nochOffen).toEqual([]);
  });
  it("moteur réel, monde de banc : sans qualification lue, rien n'est proposé — la Schicht reste ouverte, c'est dit", () => {
    const r = baustelleWeg(mitOffen(), "Nord");
    expect(r.offenVorher).toBe(1);
    expect(r.zeilen).toEqual([]);
    expect(r.nochOffen).toEqual([{ wo: "Neu", wann: "Di 15.12.2026, 22–6 Uhr" }]);
  });
});

describe("⑤ moteur réel : la double affectation déjà là", () => {
  it("« Ost » tombe : le moteur refuse (MA-01 deux fois lundi) → dit, avec la personne ; aucune ligne", () => {
    const r = baustelleWeg(mitOffen(), "Ost");
    expect(r.fehler).toBe("Im Plan ist jemand doppelt eingeteilt (Person MA-01 (Mo 14.12.2026)). Erst wenn das geklärt ist, kann die Simulation hier rechnen.");
    expect(r.zeilen).toEqual([]);
  });
});

describe("⑥ ⑦ la ville et l'écriture", () => {
  it("étiquettes sans chiffre ; la Baustelle qui tombe en rouge, l'effet ailleurs en mots", () => {
    const r = baustelleWeg(lesen(), "Nord");
    const m = stadtMarken(r, "baustelle", [{ name: "Nord" }, { name: "Süd" }]);
    expect(m.karte).toEqual({ "prof.einsatzleiter": ["Probe: Leute werden frei", "gold"], "bs.A": ["Probe: Baustelle fällt weg", "rot"] });
    for (const [t] of Object.values(m.karte)) expect(t).not.toMatch(/\d/);
    const zeuge = (welt, o) => ({ gedeckt: o.engagements, offen: [], zuteilungen: [] });
    const m2 = stadtMarken(baustelleWeg(mitOffen(), "Nord", { rechnen: zeuge }), "baustelle", [{ name: "Nord" }, { name: "Neu" }]);
    expect(m2.karte).toEqual({ "prof.einsatzleiter": ["Probe: Lücken werden deckbar", "ok"], "bs.A": ["Probe: Baustelle fällt weg", "rot"], "bs.B": ["Probe: wird deckbar", "ok"] });
    expect(stadtMarken(baustelleWeg(mitOffen(), "Nord"), "baustelle", []).karte["prof.einsatzleiter"]).toEqual(["Probe: Lücken bleiben offen", "rot"]);
  });
  it("⑦ aucune écriture : la lecture ressort identique", () => {
    const w = mitOffen(); const avant = JSON.stringify(w.l.a.eingabe);
    baustelleWeg(w, "Nord"); baustelleWeg(w, "Ost");
    expect(JSON.stringify(w.l.a.eingabe)).toBe(avant);
  });
});

describe("⑧ la source", () => {
  it("aucun <select>, aucun px sauf 1px, aucun supabase ; le calcul est celui du moteur des Szenarien", () => {
    const s = lies("src/modules/planspiel1215/host/baustelleWeg1222.js"), j = lies("src/modules/planspiel1215/host/WennSimulation1221.jsx");
    for (const t of [s, j]) { expect(t).not.toMatch(/<select|supabase/i); expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/); }
    expect(s).toContain('import { besteZuteilung } from "../../v2/resilienz/ersatz.js";');
  });
});
