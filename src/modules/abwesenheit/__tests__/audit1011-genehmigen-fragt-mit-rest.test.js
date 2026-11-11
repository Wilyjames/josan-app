// AUDIT 10.11.2026 · URLAUB m6 — (a) l'historique de Freigabe montrait « Dorian Hellmann · 12.11.26 — freigegeben »
// pour une période 12.–13.11 ; (b) le bouton principal « Genehmigen » décidait sans la question « Rest x → y »
// qui n'existait que sur « → genehmigen ». ROUGE sur d0102ce0b3.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { genehmigungDetails, vorschauZeile } from "../urlaubGenehmigung.js";

const V = readFileSync(new URL("../components/AbwesenheitenView.jsx", import.meta.url), "utf8");
const A = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("Urlaub m6 · historique de Freigabe : la période entière", () => {
  it("① « von – bis » quand la période dépasse un jour", () => {
    expect(V).toContain('{tagLabel(f.von)}{f.bis && f.bis !== f.von ? ` – ${tagLabel(f.bis)}` : ""} —');
    expect(V).not.toMatch(/<b>\{f\.maName\}<\/b> · \{tagLabel\(f\.von\)\} —\n/);
  });
});

describe("Urlaub m6 · le Genehmigen principal pose la question avec le Rest", () => {
  const zeile = A.split("\n").find((l) => l.includes('{a.typ==="krank"?tt("Bestätigen"):tt("Genehmigen")}</button>')) || "";
  it("② hors « ins Minus » (qui a déjà sa propre question), frage() avant setStatus", () => {
    expect(zeile).toContain('if(!(v&&v.insMinus)&&!await frage({titel:tt("Antrag genehmigen?"),text:`${a.name||""} · ${tt(M.label)}`,details:tt(genehmigungDetails(a,v)),gefahr:false,okLabel:tt("Ja, genehmigen")}))return;');   // LOT C 11.11 (P095-F3) : `gefahr:false` — un accord n'a ni corbeille ni bouton rouge
    expect(zeile.indexOf('tt("Antrag genehmigen?")')).toBeLessThan(zeile.lastIndexOf('setStatus(a.id,"genehmigt")'));
  });
  it("③ le texte de la question porte le Rest vorher → nachher", () => {
    const v = { art: "konto", tage: 2, vorher: 20, nachher: 18, insMinus: false, folgejahr: 0 };
    expect(genehmigungDetails({ typ: "urlaub", art: "Urlaub" }, v)).toContain(vorschauZeile(v));
    expect(vorschauZeile(v)).toContain("Rest 20 → 18");
  });
});
