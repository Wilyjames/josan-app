// MA v22 · mtTFoto — la photo jointe à la réception d'une Übergabe : « photo jointe → état bereit ».
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../lib/files.js", () => ({
  prepFile: vi.fn(async (f) => {
    if (f.name === "gross.jpg") throw new Error("Datei zu groß (max. ~2,5 MB)");
    return { name: f.name, type: f.type, data: "data:" + f.type + ";base64,AAAA" };
  }),
}));
import { fotoAnhangZustand } from "../maFotoAnhang.js";
import MaterialFotoAnhang from "../components/MaterialFotoAnhang.jsx";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const BILD = { name: "Foto_Ablageort.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" };
const PDF = { name: "Lieferschein.pdf", type: "application/pdf", data: "data:application/pdf;base64,AAAA" };

function finde(el, test, acc = []) {
  if (!el || typeof el !== "object") return acc;
  if (Array.isArray(el)) { el.forEach((k) => finde(k, test, acc)); return acc; }
  if (test(el)) acc.push(el);
  if (el.props) finde(el.props.children, test, acc);
  return acc;
}

describe("fotoAnhangZustand (règle pure)", () => {
  it("rien → pas prêt ; image → prête avec aperçu ; PDF → prêt sans aperçu", () => {
    expect(fotoAnhangZustand(null)).toEqual({ bereit: false, name: "", istBild: false });
    expect(fotoAnhangZustand({ name: "x.jpg" }).bereit).toBe(false);
    expect(fotoAnhangZustand(BILD)).toEqual({ bereit: true, name: "Foto_Ablageort.jpg", istBild: true });
    expect(fotoAnhangZustand(PDF)).toEqual({ bereit: true, name: "Lieferschein.pdf", istBild: false });
  });
});

describe("MaterialFotoAnhang", () => {
  it("sans photo : bouton « Foto oder Dokument », sous-ligne, input réel dans le DOM, aucun retrait", () => {
    const h = renderToStaticMarkup(<MaterialFotoAnhang />);
    expect(h).toContain("Foto oder Dokument");
    expect(h).toContain("zeigt, was wirklich da ist");
    expect(h).toContain('data-bereit="0"');
    expect(h).toMatch(/<input[^>]*type="file"[^>]*accept="image\/\*,application\/pdf"/);
    expect(h).not.toContain("material-ma-foto-entfernen");
    expect(h).not.toContain("<img");
  });
  it("photo jointe : « ✓ <nom> · bereit », aperçu, retrait", () => {
    const h = renderToStaticMarkup(<MaterialFotoAnhang foto={BILD} />);
    expect(h).toContain('data-bereit="1"');
    expect(h).toContain("✓");
    expect(h).toContain("Foto_Ablageort.jpg");
    expect(h).toContain("bereit");
    expect(h).toContain('class="ma-mat-foto-vorschau"');
    expect(h).toContain("material-ma-foto-entfernen");
  });
  it("PDF joint : prêt, mais pas d'aperçu", () => {
    const h = renderToStaticMarkup(<MaterialFotoAnhang foto={PDF} />);
    expect(h).toContain("Lieferschein.pdf"); expect(h).not.toContain("<img");
  });
  it("choisir un fichier appelle onFoto avec l'objet préparé ; une erreur appelle onFehler ; le retrait rend null", async () => {
    const onFoto = vi.fn(); const onFehler = vi.fn();
    const baum = MaterialFotoAnhang({ foto: BILD, onFoto, onFehler });
    const input = finde(baum, (e) => e.type === "input")[0];
    await input.props.onChange({ target: { files: [{ name: "neu.jpg", type: "image/jpeg" }], value: "x" } });
    expect(onFoto).toHaveBeenCalledWith({ name: "neu.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" });
    await input.props.onChange({ target: { files: [{ name: "gross.jpg", type: "image/jpeg" }], value: "x" } });
    expect(onFehler).toHaveBeenCalledWith("Datei zu groß (max. ~2,5 MB)");
    const weg = finde(baum, (e) => e.type === "button")[0];
    weg.props.onClick(); expect(onFoto).toHaveBeenLastCalledWith(null);
  });
  it("lecture seule : l'input est désarmé ; la photo reste FACULTATIVE (aucune règle de décision ne la lit)", () => {
    expect(renderToStaticMarkup(<MaterialFotoAnhang nurLesen />)).toMatch(/<input[^>]*disabled/);
    const src = lies("../components/MaterialMaBereich.jsx");
    expect(src).toContain("<MaterialFotoAnhang foto={uebergabeDetails[b.id]?.foto||null}");
    expect(src).not.toMatch(/disabled=\{[^}]*\.foto\b/);   // aucun bouton de décision ne dépend de la photo
    expect((src.match(/fotoId,fotoName:d\.foto\?d\.foto\.name:null/g) || []).length).toBe(3);   // voll / teilweise / abgelehnt l'envoient toujours
  });
  it("pas d'attribut capture (il fermerait galerie et PDF) ; cible 44 px ; aucune couleur en dur", () => {
    expect(lies("../components/MaterialFotoAnhang.jsx")).not.toMatch(/capture=\{?["']/);
    const css = lies("../../../styles/maPremium.js");
    const bloc = css.slice(css.indexOf(".ma-mat-foto{"), css.indexOf(".ma-mat-foto-weg{") + 80);
    expect(bloc).toContain("min-height:44px");
    expect(bloc).toContain(".ma-mat-foto-weg{min-width:44px;min-height:44px");
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b|!important/);
  });
});

describe("MJ-F1 (C.rel-dt) · un nom de fichier LONG ne fait pas déborder la carte", () => {
  const NAMEN = ["Scan_Lieferschein_Karlsruhe_Gbf_LKW7.pdf", "Scan_Lieferschein_Karlsruhe_Gbf_LKW7_Baustelle_Zweibruecken_Hbf_Nachtschicht.pdf"];
  const css = () => lies("../../../styles/maPremium.js");
  const regel = (sel) => { const i = css().indexOf(sel + "{"); return i < 0 ? "" : css().slice(i, css().indexOf("}", i)); };
  it("40 et 72 caractères sans espace : le nom entier est rendu (jamais coupé « …LKW7.pd »)", () => {
    for (const name of NAMEN) {
      expect(name.length).toBeGreaterThanOrEqual(40);
      const h = renderToStaticMarkup(<MaterialFotoAnhang foto={{ name, type: "application/pdf", data: "data:application/pdf;base64,AAAA" }} />);
      expect(h).toContain("<b>" + name + "</b>");
    }
    expect(NAMEN[1].length).toBeGreaterThanOrEqual(72);
  });
  it("le bouton peut rétrécir (min-width:0, max-width:100%) et le texte aussi ; le nom se replie (break-word)", () => {
    expect(regel(".ma-mat-foto-btn")).toMatch(/min-width:0;max-width:100%/);
    expect(regel(".ma-mat-foto-tx")).toMatch(/min-width:0/);
    expect(regel(".ma-mat-foto-tx b")).toContain("overflow-wrap:break-word");
  });
  it("MJ-F1 (q3f3) : DANS la grille réelle, la piste et la carte peuvent rétrécir (.ma-mat-grid>*{min-width:0})", () => {
    // la grille est en 1fr = minmax(auto,1fr) (styles.js) : sans ceci, le nom long élargit la piste (695 px à 320, mesuré).
    expect(css()).toContain(".ma-mat-grid>*{min-width:0}");
  });
  it("m-F2 : l'état « bereit » a aussi le fond vert doux de la maquette (jeton, pas de hex)", () => {
    expect(regel(".ma-mat-foto-btn.ok")).toContain("background:var(--st-ok-fl)");
  });
});
