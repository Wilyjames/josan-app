// ============================================================
//  mod-tutorial-1111 · F3 — LA VISITE GÉNÉRÉE NOMME LA ZONE PAR SON NOM.
//
//  MESURÉ le 11.11.2026 dans l'app du Mitarbeiter à 360 px : la visite
//  s'intitulait « Team6 » / « Tank1 » / « Material1 », des zones s'appelaient
//  « ⏰ », « 🔕 », « 1 », une carte « 07:00 – 19:00vorbei », la barre
//  d'onglets « Heute ». Les éléments ci-dessous reprennent le texte visible
//  relevé ce jour-là (innerText), dans un écran de poche.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { zonenLabel, ersteZeile, zeileNennt } from "../../modules/tutorial-integriert/zonenWort.js";

/** Un élément de poche : son texte visible, ses attributs, ses enfants cherchables. */
function el({ tag = "div", text = "", attrs = {}, kopf = null, knoepfe = [] } = {}) {
  return {
    tagName: tag.toUpperCase(), innerText: text, textContent: text.replace(/\n/g, ""),
    getAttribute: (n) => (n in attrs ? attrs[n] : null),
    querySelector: (sel) => (sel.startsWith("h1") ? kopf : null),
    querySelectorAll: (sel) => (sel.startsWith("button") ? knoepfe : []),
  };
}

describe("F3 · la première ligne qui NOMME", () => {
  it("un pictogramme ou un compteur ne nomme rien ; une heure, un mot, si", () => {
    for (const z of ["⏰", "🔕", "1", "11", "›", "", "  "]) expect(zeileNennt(z), z).toBe(false);
    for (const z of ["Wecker laden (.ics)", "07:00 – 19:00", "KW 46", "LN", "A-9001"]) expect(zeileNennt(z), z).toBe(true);
  });
  it("« ⏰ / Wecker laden (.ics) » s'appelle « Wecker laden (.ics) », pas « ⏰ »", () => {
    expect(zonenLabel(el({ tag: "button", text: "⏰\nWecker laden (.ics)" }))).toBe("Wecker laden (.ics)");
    expect(zonenLabel(el({ tag: "button", text: "🔕\nPush aufs Handy" }))).toBe("Push aufs Handy");
  });
  it("« 1 / Antrag wartet auf Antwort / › » s'appelle par sa phrase, pas « 1 »", () => {
    expect(zonenLabel(el({ tag: "button", text: "1\nAntrag wartet auf Antwort\n›" }))).toBe("Antrag wartet auf Antwort");
  });
  it("le titre de la visite : l'onglet « Team » sans sa pastille « 6 »", () => {
    expect(ersteZeile(el({ tag: "button", text: "Team\n6" }))).toBe("Team");
    expect(ersteZeile(el({ tag: "button", text: "Tank\n1" }))).toBe("Tank");
    expect(ersteZeile(el({ tag: "button", text: "Heute" }))).toBe("Heute");
    expect(ersteZeile(null)).toBe("");
  });
  it("un titre à deux étiquettes voisines ne se colle plus : « 07:00 – 19:00 », pas « 07:00 – 19:00vorbei »", () => {
    const kopf = el({ text: "07:00 – 19:00\nvorbei" });
    expect(zonenLabel(el({ tag: "button", text: "07:00 – 19:00\nvorbei\nKaiserslautern Hbf", kopf }))).toBe("07:00 – 19:00");
  });
  it("rien ne nomme la zone : libellé vide (le relevé l'écarte), jamais un signe seul", () => {
    expect(zonenLabel(el({ text: "›\n3" }))).toBe("");
    expect(zonenLabel(null)).toBe("");
  });
});

describe("F3 · ce que l'écran dit déjà passe d'abord", () => {
  it("aria-label, puis title, avant tout texte", () => {
    expect(zonenLabel(el({ tag: "header", text: "Mi., 11.11.2026\nPlan", attrs: { "aria-label": "Kopfzeile · Muster" } }))).toBe("Kopfzeile · Muster");
    expect(zonenLabel(el({ text: "x y", attrs: { title: "  Der  Titel " } }))).toBe("Der Titel");
  });
  it("une barre d'onglets sans nom se nomme par SES onglets, pas par le premier", () => {
    const tabs = ["Heute", "Plan", "Stunden", "Team\n6", "Tank\n1", "Material\n1"].map((t) => el({ tag: "button", text: t }));
    const nav = el({ tag: "nav", text: "Heute\nPlan\nStunden\nTeam\n6\nTank\n1\nMaterial\n1", knoepfe: tabs });
    expect(zonenLabel(nav)).toBe("Heute · Plan · Stunden · Team · Tank · Material");
  });
  it("une barre nommée garde son nom ; une barre d'un seul onglet retombe sur son texte", () => {
    const tabs = [el({ tag: "button", text: "Heute" })];
    expect(zonenLabel(el({ tag: "nav", text: "Heute", knoepfe: tabs, attrs: { "aria-label": "Fuhrpark" } }))).toBe("Fuhrpark");
    expect(zonenLabel(el({ tag: "nav", text: "Heute", knoepfe: tabs }))).toBe("Heute");
  });
});

describe("F3 · la visite passe bien par ce lecteur", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tutorial-integriert/SeitenFuehrung.jsx"), "utf8");
  it("le libellé d'une zone et le titre de l'onglet ne lisent plus `textContent`", () => {
    expect(q).toContain("const labelVon = zonenLabel;");
    expect(q).toContain("return tab ? ersteZeile(tab) : \"\";");
    expect(q).not.toMatch(/sauber\(tab\.textContent\)|kopf\.textContent/);
  });
});
