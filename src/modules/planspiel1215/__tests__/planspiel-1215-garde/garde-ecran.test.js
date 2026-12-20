// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ⑤ : l'écran du Planspiel (crème et or).
//  Pas de <select>, pas de champ date/heure natif, pas de px sauf 1px (React écrit `style={{ padding: 8 }}` en px),
//  pas de #000, « Std. » jamais « h », et pas de 0 là où la donnée n'est pas mesurée : `?? 0` / `|| 0` sont signalés
//  (« nicht gemessen ») ; un calcul qui n'est pas un affichage se marque `// garde:null-ok <raison>` sur sa ligne.
//  Les textes sont lus dans l'AST (littéraux, gabarits, texte JSX) : les commentaires ne comptent pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht } from "./_garde.js";
import { regelUi } from "./_regeln.js";

const F = "src/modules/planspiel1215/host/Planspiel.jsx";
const regeln = (q, f = F) => regelUi(f, q).map((b) => b.regel);
describe("H4 ⑤ écran — la règle mord", () => {
  it("chaque faute est vue, avec sa règle et le fichier nommé", () => {
    const FAUTEN = [
      ["<select value={a}><option>1</option></select>", "select"],
      ['h("select", null)', "select"],
      ['const html = "<select name=x>";', "select"],
      ['<input type="date" />', "date-time"],
      ["<input type={\"time\"} />", "date-time"],
      ['const p = { type: "datetime-local" };', "date-time"],
      ['<div style={{ padding: "8px" }} />', "px"],
      ["<div style={{ padding: 8 }} />", "px"],
      ["<div style={{ marginTop: -4 }} />", "px"],
      ["const w = `${n}px`;", "px"],
      ['const css = ".a{gap:12px}";', "px"],
      ['<div style={{ color: "#000" }} />', "noir"],
      ['const c = "#000000";', "noir"],
      ['const css = ".a{color:black}";', "noir"],
      ["<span>{n} h</span>", "std"],
      ["const t = `${n} h`;", "std"],
      ['const t = "8 h pro Woche";', "std"],
      ['const t = "8h";', "std"],
      ['const t = "8 Std pro Woche";', "std"],
      ['const t = tt("Beleg in 48h");', "std"],
      ['<span title="Frist 48h" />', "std"],
      ['<button aria-label="in 24 h fällig" />', "std"],
      ["<p>Spätestens nach 48h</p>", "std"],
      ["<b>{wert ?? 0}</b>", "zero-invente"],
      ["const x = q.anzahl || 0;", "zero-invente"],
      ["s.summe ??= 0;", "zero-invente"],
    ];
    for (const [q, r] of FAUTEN) {
      expect(regeln(q), q).toContain(r);
      expect(bericht(regelUi(F, q))).toContain(`${F}:1 [${r}]`);
    }
  });
  it("ce qui est permis reste permis", () => {
    for (const q of [
      '<div style={{ border: "1px solid var(--gold)" }} />',
      "<div style={{ borderWidth: 1, padding: 0, flex: 1, opacity: 0.6, zIndex: 3 }} />",
      '<div style={{ padding: "0.5rem 1rem", fontSize: "0.9rem" }} />',
      "<span>{n} Std.</span>",
      "const t = `${n} Std.`;",
      '<div className="w-4 h-4 ps-h" />',
      '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 6h12" /></svg>',
      'const c = "#000a12";',
      "const i = liste.length || 1;",
      "const s = a.reduce((x, y) => x + y, 0); // compte",
      "const n = werte.length ?? 0; // garde:null-ok longueur d'une liste, toujours connue",
      "// 8 h, #000, 12px, <select> : dans un commentaire, sans effet",
      '<p>{wert == null ? "nicht gemessen" : `${wert} Std.`}</p>',
      // REPRISE 15.12 : des clés réelles de l'app, pas du texte affiché
      'const k = "frist.objektiv.beleg_48h";',
      'const k = { id: "netz.eskalation.aufgabe_24h", ziel: "beleg_48h" };',
    ]) expect(regeln(q), q).toEqual([]);
  });
  it("une feuille CSS du Planspiel est lue aussi", () => {
    expect(regeln(".a { padding: 8px; border: 1px solid #000; }", "src/modules/planspiel1215/host/planspiel.css")).toEqual(["px", "noir"]);
    expect(regeln(".a { padding: 0.5rem; border: 1px solid var(--gold); } /* 8px */", "src/modules/planspiel1215/host/planspiel.css")).toEqual([]);
  });
  it("les bancs des lots ne sont pas des écrans", () => {
    expect(regelUi("src/modules/planspiel1215/lesen/__tests__/ablaeufe.test.js", 'expect(x).not.toContain("8 h"); const n = a ?? 0;')).toEqual([]);
  });
});

describe("H4 ⑤ écran — tout src/modules/planspiel1215/**", () => {
  it("ni <select>, ni date/heure, ni px (sauf 1px), ni #000, « Std. », aucun 0 inventé", () => { expect(bericht(pruefeAlle(regelUi))).toBe(""); });
});
