// MA-DESIGN-2b · Plan der Palette : nur Klassen der Konvertierung oder der
// Palette (mx-, keine md-), keine Farbe in dem JSX, der Status der Karte wie
// der Bestätigungsstand, MaPlan bleibt als Rückfall, die geliehene Ansicht
// liest kein Konto.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { kartenStatus, kuerzel, avFarbe, zeit, spanne, mitFunktionsName, MQ2_MANQUE_PLAN } from "../plan/Plan.jsx";
import { MQ2 } from "../index.js";
import { quelle, appAllein } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const mx = (src) => new Set([...src.matchAll(/\bmx-[a-z0-9-]+/g)].map((m) => m[0]));
const PALETTE = new URL("../../../styles/ma-app.js", import.meta.url);
const funktionLeer = () => "";
const e = (x = {}) => ({ id: "s1", tag: 0, block: 0, baustelle: "BS-014", wirk: { zaehlt: true, label: "" }, ...x });

describe("MA-DESIGN-2b · Plan", () => {
  it("keine md-Klasse und keine Farbe von Hand in Plan, Gesten, Blatt", () => {
    for (const f of ["../plan/Plan.jsx", "../plan/planGesten.js", "../stil.js"]) {
      const s = lies(f);
      expect(s).not.toMatch(/\bmd-[a-z]/);
      expect(s).not.toMatch(/#[0-9a-fA-F]{3,6}\b(?![^"]*\.ics)|rgba?\(/);
    }
  });
  it.skipIf(!existsSync(PALETTE))("jede mx-Klasse des Plans steht in der Palette (ma-app.js) oder in der eigenen Feuille (stil.js)", () => {
    const erlaubt = new Set([...mx(lies("../stil.js")), ...mx(readFileSync(PALETTE, "utf8"))]);
    const fremd = [...mx(lies("../plan/Plan.jsx"))].filter((k) => !erlaubt.has(k));
    expect(fremd).toEqual([]);
  });
  it("Kartenstatus : storniert > vorbei > Antwort (bestätigt / neu / offen / unsicher / abgelehnt)", () => {
    expect(kartenStatus(e({ wirk: { zaehlt: false, label: "Storniert" } }), { st: "offen" })).toEqual(["x", "r", "Storniert"]);
    expect(kartenStatus(e(), { st: "bestaetigt" }, { vorbei: true })).toEqual(["p", "p", "vorbei"]);
    expect(kartenStatus(e(), { st: "bestaetigt" }, { heute: true })).toEqual(["g", "g", "heute · bestätigt"]);
    expect(kartenStatus(e(), { st: "geaendert" })[0]).toBe("b");
    expect(kartenStatus(e(), { st: "offen" })[0]).toBe("o");
    expect(kartenStatus(e(), { st: "pendeln" })[2]).toBe("unsicher");
    expect(kartenStatus(e(), { st: "abgelehnt" })[1]).toBe("r");
  });
  it("Avatar-Kürzel : Nummer am Ende, sonst Initialen", () => {
    expect(kuerzel("MA-14")).toBe("14");
    expect(kuerzel("Marek Nowak")).toBe("MN");
  });
  it("Avatarfarbe je Person, aus Jetons : 14 blau, 15 grün, 16 violett, 17 grün, 18 braun ; stabil", () => {
    expect(["MA-14", "MA-15", "MA-16", "MA-17", "MA-18"].map(avFarbe))
      .toEqual(["var(--st-info)", "var(--st-ok)", "var(--lila)", "var(--st-ok)", "var(--st-warn)"]);
    expect(avFarbe("Marek Nowak")).toBe(avFarbe("Marek Nowak"));
    expect(avFarbe("Marek Nowak")).toMatch(/^var\(--[a-z-]+\)$/);
  });
  it("Funktion mit Namen wie dk-plan.png : « 200 HELFER · Helfer », « 100 SI · Sicherungsposten »", () => {
    expect(mitFunktionsName("200 HELFER")).toBe("200 HELFER · Helfer");
    expect(mitFunktionsName("100 SI")).toBe("100 SI · Sicherungsposten");
    expect(mitFunktionsName("")).toBe(funktionLeer());
  });
  it("Bureau : le cadre suit la sélection (sel = la Schicht ouverte à droite) ; Chat du Sakra seulement si l'hôte le donne", () => {
    const s = lies("../plan/Plan.jsx");
    expect(s).toContain("sel={!!(rechts && rechts.id === e.id)}");
    expect(s).toMatch(/!binSakra && k\.onChat && !nurLesen \?/);   // n°70 (M8 21.11) : absent aussi sous nurLesen
    const app = quelle();
    expect(app).toContain("lnZeile=null,josanZeile=null,onChat=null}){");
    // MaPlan (ancien panneau, L20005) reçoit onChat, après la ligne LN (onProfil s'intercale depuis r3637 ②, jeton A)
    // KOMM-12 (09.11) : onChat(e, z) — un nom planifié porte z.direkt (planChatZiel.js) → Team ouvre son chat privé
    const maPlan = (a) => { const z = a.split("\n")[20004]; const i = z.indexOf('<MaPlan '); const l = z.indexOf('onBeleg={()=>{setTab("tank");}}/>}', i); const c = z.indexOf(' onChat={(e,z)=>{setTeamZiel(z&&z.direkt?z:null);setTab("chat");}', i);
      return i >= 0 && l > i && c > l; };
    expect(maPlan(app)).toBe(true);
    expect(maPlan(app.replace(' onChat={(e,z)=>{setTeamZiel(z&&z.direkt?z:null);setTab("chat");}', ""))).toBe(false);   // mutant : onChat retiré → rouge
    expect(app).toContain("MQ2.plan?<Plan k={{onChat,onProfil,data,name,me,");
  });
  it("Schreibweise der Palette : « 07:00 – 16:00 », « 09. – 15. Nov. 2026 »", () => {
    expect(zeit("07:00-16:00")).toBe("07:00 – 16:00");
    expect(spanne(new Date(2026, 10, 9), new Date(2026, 10, 15))).toBe("09. – 15. Nov. 2026");
    expect(spanne(new Date(2026, 10, 30), new Date(2026, 11, 6))).toBe("30. Nov. – 06. Dez. 2026");
  });
  it("Schalter an, Lücken benannt, MaPlan als Rückfall in App.jsx (nur das Rendu kippt)", () => {
    expect(MQ2.plan).toBe(true);
    expect(MQ2_MANQUE_PLAN.length).toBeGreaterThan(0);
    const app = quelle();
    // 2c (ma-weg-direkt) : sans barrel, chaque module importé directement
    expect(app).toContain('import { MQ2 } from "../modules/maDesign2/mq.js"; import { Stunden } from "../modules/maDesign2/stunden/Stunden.jsx"; import { Plan } from "../modules/maDesign2/plan/Plan.jsx";');
    expect(app).not.toContain("maDesign2/index.js");
    expect(app).toMatch(/\n {2}return\(MQ2\.plan\?<Plan k=\{\{[^\n]*antworte,wocheOk,[^\n]*saveIst,[^\n]*\}\}\/>:\(<>/);
    expect(app).toContain("\n  </>));\n}");
    expect(appAllein().split("\n").length).toBe(22521);   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
  });
  it("kein Konto, kein auth.uid() (geliehene Ansicht)", () => {
    for (const f of ["../plan/Plan.jsx", "../plan/planGesten.js"]) expect(lies(f)).not.toMatch(/auth\.uid|supabase\.auth|getSession\(|getUser\(|useAuth\(|useAccount\(/);
  });
});
