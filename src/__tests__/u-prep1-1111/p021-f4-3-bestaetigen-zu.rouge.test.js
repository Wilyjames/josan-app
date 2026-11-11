// P021-F4 ③ — NON POSÉE par A.u-app2 (consigne du chef) : fermer « bestätigen ✓ » sur une Ist-Zeit orpheline retire un geste
// qui marche aujourd'hui (le clic écrit st=ok). À trancher ; ce cas reste rouge jusque-là. Tiré de p021-f4 (A.u-prep1).
// P021-F4 (PATCHS-APPJSX/P021-F4.md) — Cockpit › « Ist-Zeiten bestätigen » : une Ist-Zeit dont la Schicht n'est plus au plan
// ne montre plus sa clé brute, et « bestätigen ✓ » est fermé (le verrou du mois ne peut pas être jugé sans la Schicht).
import { describe, it, expect } from "vitest";
import { APP, zeileNr, klammerAb, jsxAusfuehren, elemente, texte } from "./_app.js";

const i = zeileNr("{istOffen.map(([id,r])=>{const e=allEinsaetze(data).find(x=>x.id===id);");
const text = APP.slice(i, i + 40).join("\n");
const stueck = klammerAb(text, text.indexOf("{")).slice(1, -1);
const ID = "09.11-15.11.26_1_1_0";
async function zeilen(einsaetze, r = { st: "offen", von: "06:00", bis: "14:00", wer: "Mitarbeiter" }) {
  const fragen = []; const gesetzt = [];
  const el = await jsxAusfuehren(stueck, { istOffen: [[ID, r]], data: {}, allEinsaetze: () => einsaetze, tt: (s) => s, DAYS_S: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    dateLabel: () => "10.11.", dayDate: () => new Date(2026, 10, 10), fmtH: (m) => `${m} min`, netMinutes: () => 450, berlinZeit: () => "", monthKey: () => "2026-11",
    abschlussRepository: { istGeschlossen: async () => false }, frage: async (f) => { fragen.push(f); return { ok: true, text: "x" }; }, setIst: (f) => gesetzt.push(f) });
  const zeile = el[0];
  return { zeile, spans: elemente(zeile, (x) => x.typ === "span"), knoepfe: elemente(zeile, (x) => x.typ === "button"), fragen, gesetzt };
}

describe("A.u-prep1 · P021-F4 ③ — on ne confirme pas ce qui n'a plus de Schicht", () => {
  it("« bestätigen ✓ » est fermé, avec son motif ; un clic forcé n'écrit rien", async () => {
    const r = await zeilen([]);
    const b = r.knoepfe[0];
    expect(texte(b)).toBe("bestätigen ✓");
    expect(b.props.disabled).toBe(true);
    expect(b.props.title).toBe("Schicht nicht mehr im Plan — es gibt nichts zu bestätigen.");
    await b.props.onClick();
    expect(r.fragen).toEqual([]);
    expect(r.gesetzt).toEqual([]);
  });
});
