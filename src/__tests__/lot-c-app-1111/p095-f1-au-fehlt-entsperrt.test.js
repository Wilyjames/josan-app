// P095-F1 — Krankmeldung dont l'AU est introuvable ou libérée du stockage : le toast sortait, puis
// « Bestätigen / Ablehnen » restaient grisés (« 📎 zuerst öffnen ») pour toujours. Attendu : la personne
// est prévenue, puis peut décider (la Krankmeldung vaut sans pièce). Un échec de lecture ne déverrouille pas.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const code = block("const openAU=async(a)=>{", "setAuVorschau({...f,name:f.name||(\"AU_\"+a.name)});setSeenAU(v=>new Set(v).add(a.id));glockenErledigt([\"au-eingegangen:\"+a.id]);};");   // 01c36446730 (23.12) : la pièce ouverte ferme aussi sa cloche
async function openAU(a, getFile) {
  let gesehen = new Set(); const toasts = []; const vorschau = []; const glocken = [];
  const fn = ausfuehren(`${code.slice(0, code.indexOf("};", code.indexOf("setAuVorschau(")) + 2)}\nreturn openAU;`, { tt: (x) => x, fehlerKlartext, toast: (t, k) => { toasts.push([t, k]); },
    getFile, setSeenAU: (f) => { gesehen = f(gesehen); }, setAuVorschau: (x) => vorschau.push(x), glockenErledigt: (x) => glocken.push(...x) });
  await fn(a);
  const locked = !!(a.fileId && !gesehen.has(a.id));   // le verrou de la liste (App.jsx : `const locked=a.fileId&&!seenAU.has(a.id)`)
  return { locked, toasts, vorschau, glocken };
}
describe("LOT C · P095-F1 — une AU qui manque ne verrouille plus la décision", () => {
  it("fichier introuvable : prévenu, puis déverrouillé", async () => {
    const r = await openAU({ id: "k1", fileId: "f1", name: "Test Person" }, async () => null);
    expect(r.toasts).toEqual([["Datei nicht gefunden — Entscheidung ohne AU möglich", "err"]]);
    expect(r.locked).toBe(false);
  });
  it("AU libérée du stockage : prévenu, puis déverrouillé", async () => {
    const r = await openAU({ id: "k1", fileId: "f1", freigegeben: true }, async () => { throw new Error("jamais lu"); });
    expect(r.toasts[0][1]).toBe("warn");
    expect(r.locked).toBe(false);
  });
  it("lecture ratée (hors ligne) : l'erreur se dit, la pièce reste à ouvrir", async () => {
    const r = await openAU({ id: "k1", fileId: "f1" }, async () => { throw new Error("Failed to fetch"); });
    expect(r.toasts).toEqual([[fehlerKlartext("Failed to fetch"), "err"]]);
    expect(r.locked).toBe(true);
    expect(r.glocken, "pas lue : la cloche reste").toEqual([]);
  });
  it("pièce présente : aperçu ouvert, déverrouillé (inchangé)", async () => {
    const r = await openAU({ id: "k1", fileId: "f1", name: "Test Person" }, async () => ({ name: "au.pdf" }));
    expect(r.vorschau).toEqual([{ name: "au.pdf" }]);
    expect(r.glocken, "la cloche de cette AU se ferme").toEqual(["au-eingegangen:k1"]);
    expect(r.locked).toBe(false);
  });
});
