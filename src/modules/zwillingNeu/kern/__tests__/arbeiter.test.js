// Le côté de l'écran : la session part sans son jeton de renouvellement, le résultat revient sous la forme du moteur, un Worker qui ne démarre pas rend la main.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { arbeiterNeu } from "../arbeiter.js";

const sitzung = { access_token: "a", refresh_token: "GEHEIM", user: { id: "u" } }, ruhe = () => new Promise((ok) => setTimeout(ok, 0));
function welt({ wirft = false, karten = [{ a: "an" }] } = {}) {
  const W = { post: [], zu: 0, postMessage(x) { this.post.push(x); }, terminate() { this.zu += 1; } }; let i = 0;
  const A = arbeiterNeu({ profil: "qm", sitzung: async () => sitzung, karte: () => karten[Math.min(i++, karten.length - 1)], neu: () => { if (wirft) throw new Error("alt"); return W; } });
  return { W, A, sag: (data) => W.onmessage({ data }) };
}
describe("der Worker der Liste", () => {
  it("leiht die Sitzung ohne Erneuerung, meldet seine Tabellen und bringt das Ergebnis", async () => {
    const { W, A, sag } = welt({ karten: [{ a: "an" }, { a: "an" }, { a: "aus" }] }); await ruhe(); await ruhe();
    expect(W.post[0]).toMatchObject({ art: "start", nur: "liste", profil: "qm", sitzung: { access_token: "a" }, karte: { a: "an" } }); expect(JSON.stringify(W.post)).not.toContain("GEHEIM");
    sag({ art: "tabellen", t: ["schichten"] }); sag({ art: "bereit" }); expect(await A.bereit).toEqual(["schichten"]);
    const da = [], D = A.lauf({ fertig: (r) => da.push(["fertig", r.K.jetzt, r.K.werte.get("FAELLE"), r.K.werte.get("DRAN"), r.nichtGelesen]), stueck: (x) => da.push(["stueck", x.werte.AS.appStand(), x.gelesen]) });
    await D.start(true); expect(W.post.at(-1)).toEqual({ art: "los", schon: true }); D.geaendert(new Set(["schichten"])); expect(W.post.slice(-2)).toEqual([{ art: "karte", karte: { a: "aus" } }, { art: "geaendert", tabellen: ["schichten"] }]);
    sag({ art: "stueck", stand: { weeks: [] }, gelesen: 4 }); sag({ art: "fertig", FAELLE: { faelle: [] }, DRAN: null, jetzt: 5, nichtGelesen: [1] }); expect(da).toEqual([["stueck", { weeks: [] }, 4], ["fertig", 5, { faelle: [] }, null, [1]]]);
    sag({ art: "frage", was: "sitzung", id: 7 }); await ruhe(); expect(W.post.at(-1)).toMatchObject({ art: "antwort", id: 7, wert: { access_token: "a" } }); expect(JSON.stringify(W.post)).not.toContain("GEHEIM");
    D.halt(); expect(W.zu).toBe(1); A.weg(); expect(W.zu).toBe(1);
  });
  it("geht er nicht, kommt null, und die Seite rechnet selbst", async () => {
    expect(await welt({ wirft: true }).A.bereit).toBe(null); const { W, A, sag } = welt(); await ruhe(); sag({ art: "geht_nicht", grund: "x" }); expect(await A.bereit).toBe(null); expect(W.zu).toBe(1);
  });
});

/** Ce que le serveur a retiré du dossier (pièces médicales) ne passe jamais pour « en ordre » : chaque Worker pose le profil de la session avant de calculer, comme la racine de l'app. */
describe("wer das Dossier nicht ganz sieht, bekommt kein « in Ordnung »", () => {
  it.each(["../rechner.js", "../../../planspielFassung/direkt/arbeiter/motor.js"])("%s setzt das Profil der Sitzung", async (datei) => {
    const text = fs.readFileSync(new URL(datei, import.meta.url), "utf8"), start = text.slice(text.indexOf("motorStarten({"));
    expect(start.indexOf("medizinProfilSetzen(profil)")).toBeGreaterThan(0); expect(start.indexOf("medizinProfilSetzen(profil)")).toBeLessThan(start.search(/dauerlaufNeu\(|antriebNeu\(/));
  });
  it("ohne Profil gilt das Dossier als ganz sichtbar, mit dem Profil Einsatzleitung nicht", async () => {
    const M = await import("../../../verwaltung/medizinUrteil.js"); M.medizinZuruecksetzen(); expect(M.medizinVerdeckt()).toBe(false);
    M.medizinProfilSetzen("einsatzleiter"); expect(M.medizinVerdeckt()).toBe(true); M.medizinProfilSetzen("verwaltung"); expect(M.medizinVerdeckt()).toBe(false); M.medizinZuruecksetzen();
  });
});
