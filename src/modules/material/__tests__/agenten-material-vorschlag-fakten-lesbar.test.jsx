// ============================================================
//  06.09.2026 (03 h 05) · WILFRID — « même à Vorschlag, il faut retravailler
//  les textes, dans l'onglet Material › QR — très urgent ».
//
//  CE QUE LA CARTE FAISAIT : une phrase grise en italique (`.kf-item-g`) qui
//  disait tout — « 3 noch draußen — Baustelle seit 12.08 beendet. » — et,
//  dessous, une ligne « Noch bei : … » en petit. Les chiffres qui comptent
//  (combien, où, depuis quand, chez qui) étaient noyés dans la prose.
//
//  CE QUI TIENT DÉSORMAIS :
//   ① le radar rend des FAITS structurés (`fakten`) à côté de sa phrase —
//      la phrase reste (`titel`, `detail` : d'autres bancs la lisent) ;
//   ② la carte range les faits en grille : étiquette petite en capitales,
//      valeur forte, chiffres tabulaires ; les porteurs (n°294) dans la même
//      grille ; la phrase du radar dessous, en texte normal, plus en italique ;
//   ③ chaque étiquette passe par tt() et existe dans les cinq langues.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { materialVorschlaege } from "../logic.js";

const ici = dirname(fileURLToPath(import.meta.url));
const LOGIC = readFileSync(join(ici, "..", "logic.js"), "utf8");
const KARTE = readFileSync(join(ici, "..", "components", "MaterialVorschlaege.jsx"), "utf8");
const CSS = readFileSync(join(ici, "..", "..", "..", "styles.js"), "utf8");
const I18N = readFileSync(join(ici, "..", "..", "..", "i18n.auto.js"), "utf8");
/** La ligne entière d'une règle — la feuille est un gabarit, `${C.x}` y porte des accolades. */
const ligne = (sel) => {
  const i = CSS.indexOf(sel + "{");
  expect(i, `règle ${sel} absente de src/styles.js`).toBeGreaterThan(0);
  return CSS.slice(i, CSS.indexOf("\n", i));
};

describe("① le radar rend des faits, pas seulement une phrase", () => {
  it("les trois radars portent chacun leurs fakten à côté de titel/detail", () => {
    expect(LOGIC).toContain('fakten: [["Baustelle", o.baustelle || "—"], ["Menge", faellig], ["Draußen seit"');
    expect(LOGIC).toContain('fakten: [["Im Lager", st.imLager], ["Mindestbestand", mindest], ["Fehlmenge"');
    //  16.10.2026 (ordre de Wilfrid, les Einheiten) — RETOURNÉ : les fakten du
    //  radar planifié portent désormais L'UNITÉ à côté de chaque nombre, et la
    //  ligne « Artikel-Einheit » dit celle du Lager. Ce témoin exigeait la
    //  forme nue ; la forme neuve dit PLUS, il garde donc ses trois ancres.
    expect(LOGIC).toContain('fakten: [["Baustelle", g.baustelle], ["Im Plan", `${g.menge} ');
    expect(LOGIC).toContain('["Artikel-Einheit", artEinheit]');
    expect(LOGIC).toContain('["Noch auszugeben", `${fehlt} ${artEinheit}`]');
    // la phrase d'avant est toujours là, pour ceux qui la lisent
    expect(LOGIC).toContain("titel: `Nachbestellen: ${a.name}`");
    expect(typeof materialVorschlaege).toBe("function");
  });
});

describe("② la carte range les faits en grille", () => {
  it("une grille dl.mv-fakten, une entrée par fait, l'étiquette par tt()", () => {
    expect(KARTE).toContain('<dl className="mv-fakten">');
    expect(KARTE).toContain("(v.fakten || []).map(([f, w]) =>");
    expect(KARTE).toContain("<dt>{tt(f)}</dt><dd>{datumLesbar(w)}</dd>");
  });
  it("les porteurs (n°294) entrent dans la même grille, chacun avec SA part", () => {
    expect(KARTE).toContain('<dt>👤 {tt("Noch bei")}</dt><dd><b>{t.name}</b> · {t.menge}</dd>');
  });
  it("la phrase du radar reste, dessous, en texte normal — plus en italique grise", () => {
    expect(KARTE).toContain('{v.detail && <div className="mv-detail">{v.detail}</div>}');
    expect(KARTE).not.toContain('<div className="kf-item-g">{v.detail}</div>');
    expect(ligne(".mat-vorschlag-card .mv-detail")).toContain("font-style:normal");
  });
  it("étiquette petite en capitales, valeur forte, chiffres tabulaires", () => {
    expect(ligne(".mat-vorschlag-card .mv-fakten")).toContain("display:grid");
    expect(ligne(".mat-vorschlag-card .mv-fakt dt")).toContain("text-transform:uppercase");
    const dd = ligne(".mat-vorschlag-card .mv-fakt dd");
    expect(dd).toContain("font-weight:700");
    expect(dd).toContain("font-variant-numeric:tabular-nums");
    // pas de letter-spacing : Wilfrid les a fait retirer le 05.09
    expect(ligne(".mat-vorschlag-card .mv-fakt dt")).not.toContain("letter-spacing");
  });
  it("une date ISO du radar se lit JJ.MM.AAAA", () => {
    expect(KARTE).toContain("const datumLesbar = (w) =>");
    expect(KARTE).toContain("`${w.slice(8, 10)}.${w.slice(5, 7)}.${w.slice(0, 4)}`");
  });
});

describe("③ chaque étiquette existe dans les cinq langues", () => {
  it.each(["Draußen seit", "Zur Prüfung", "Im Lager", "Mindestbestand", "Fehlmenge", "Im Plan", "Per QR ausgegeben", "Noch auszugeben"])("« %s »", (k) => {
    const n = I18N.split(JSON.stringify(k) + ":").length - 1;
    expect(n, `« ${k} » manque dans une langue (${n}/5)`).toBeGreaterThanOrEqual(5);
  });
});
