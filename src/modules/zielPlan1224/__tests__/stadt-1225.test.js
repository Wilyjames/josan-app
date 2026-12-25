// zwilling:drei_plaene_stadt_1225 — la ville demande, l'app ouvre la page des trois plans : seulement la ville, seulement avec le droit, seulement la clé allumée.
import { describe, it, expect } from "vitest";
import { dreiPlaeneAnschliessen } from "../stadt/empfang.js";
import { ART, KANAL, MARKE, RUF, dreiStadtAn } from "../stadt/schalter.js";
import { zielSatzAntwort } from "../stadt/satz.js";

function fensterNeu() {
  const speicher = new Map(), hoerer = new Set(), seite = { location: { pathname: "/planspiel-fassung/stadt.html" } }, fremd = { location: { pathname: "/anders" } };
  return { seite, fremd, speicher, hoerer, location: { origin: "https://app.test" }, document: { querySelectorAll: () => [{ contentWindow: seite }, { contentWindow: fremd }] },
    sessionStorage: { setItem: (k, v) => speicher.set(k, v), removeItem: (k) => speicher.delete(k) },
    addEventListener: (_, f) => hoerer.add(f), removeEventListener: (_, f) => hoerer.delete(f), sag(d, source = seite, origin = "https://app.test") { for (const f of hoerer) f({ data: d, source, origin }); } };
}
const BITTE = { kanal: KANAL, v: 1, art: ART }, ja = () => true;

describe("la ville ouvre les trois plans", () => {
  it("la demande de la ville ouvre ; une autre page, une autre origine ou un autre message, non", () => {
    const w = fensterNeu(); let n = 0; const stop = dreiPlaeneAnschliessen(() => { n++; }, { fenster: w, darf: ja, an: ja });
    expect(w.speicher.get(MARKE)).toBe("1"); w.sag(BITTE); expect(n).toBe(1);
    w.sag(BITTE, w.fremd); w.sag(BITTE, w.seite, "https://boese.test"); w.sag({ ...BITTE, art: "anders" }); w.sag({ ...BITTE, kanal: "x" }); w.sag(null); expect(n).toBe(1);
    stop(); expect(w.hoerer.size).toBe(0); expect(w.speicher.has(MARKE)).toBe(false);
  });
  it("sans le droit : pas de marque, rien ne s'ouvre ; retiré pendant que l'écran est là : non plus", () => {
    const w = fensterNeu(); let n = 0, recht = false; dreiPlaeneAnschliessen(() => { n++; }, { fenster: w, darf: () => recht, an: ja }); expect(w.speicher.has(MARKE)).toBe(false); w.sag(BITTE); expect(n).toBe(0);
    recht = true; w.sag(BITTE); expect(n).toBe(1); recht = false; w.sag(BITTE); expect(n).toBe(1);
  });
  it("« Neue Baustelle » n'ouvre pas le dossier en main ; seulement si la ville le demande", () => {
    const w = fensterNeu(), l = []; dreiPlaeneAnschliessen((d) => l.push(d), { fenster: w, darf: ja, an: ja }); w.sag(BITTE); w.sag({ ...BITTE, dossier: true }); w.sag({ ...BITTE, dossier: "ja" }); expect(l).toEqual([false, true, false]);
  });
  it("deux clés : la ville sans la page des trois plans ne montre rien", () => {
    const an = (...k) => (d) => k.includes(d); expect(dreiStadtAn(an("zwilling:drei_plaene_stadt_1225"))).toBe(false); expect(dreiStadtAn(an("zwilling:ziel_drei_plaene_1224"))).toBe(false);
    expect(dreiStadtAn(an("zwilling:drei_plaene_stadt_1225", "zwilling:ziel_drei_plaene_1224"))).toBe(true); expect(dreiStadtAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("le but dit dans la ville ouvre la page avec ce but ; incomplet : ce qui manque ; une autre phrase, la clé éteinte ou sans le droit : la ville répond comme avant", async () => {
    const w = new EventTarget(), l = []; let recht = true, stand = "auf"; Object.assign(w, { sessionStorage: null, location: { origin: "https://app.test" }, document: { querySelectorAll: () => [] } });
    const stop = dreiPlaeneAnschliessen((d, z) => { l.push([d, z]); return stand; }, { fenster: w, darf: () => recht, an: ja }), o = { fenster: w, an: ja, jetzt: new Date("2026-12-25T09:00:00Z"), orte: async () => ["Hanau Hbf"] };
    const a = await zielSatzAntwort("Mach mir einen Plan für 3 Mann in Hanau Hbf nächste Woche von 6 bis 14 Uhr", o); expect(l).toEqual([[false, { baustelle: "Hanau Hbf", anzahl: 3, montag: "2026-12-28", von: "06:00", bis: "14:00" }]]); expect(a.titel).toBe("Drei Pläne für Hanau Hbf sind offen."); expect(a.saetze[0]).toContain("noch nichts eingetragen");
    expect((await zielSatzAntwort("Mach mir einen Plan für 3 Mann", o)).titel).toBe("Es fehlt noch: Baustelle."); expect(await zielSatzAntwort("Was brennt heute?", o)).toBeNull(); expect(await zielSatzAntwort("Baustelle X, 3 Leute, KW 2", { ...o, an: () => false })).toBeNull(); expect(l.length).toBe(1);
    stand = "wartet"; expect((await zielSatzAntwort("Baustelle X, 3 Leute, KW 2", o)).titel).toContain("letzter Plan"); recht = false; expect(await zielSatzAntwort("Baustelle X, 3 Leute, KW 2", o)).toBeNull(); recht = true; stop(); expect(await zielSatzAntwort("Baustelle X, 3 Leute, KW 2", o)).toBeNull(); expect(RUF).toBeTruthy();
  });
});
