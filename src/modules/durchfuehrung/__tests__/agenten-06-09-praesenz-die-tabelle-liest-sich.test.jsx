// ============================================================
//  06.09.2026 (03 h 15) · ORDRE DE LE PROPRIÉTAIRE — « L ONGLET PRAESENZ DOIT
//  EGALEMENT ETRE MIEUX FORMATE ».
//
//  CE QUI ETAIT MESURE, dans la feuille et dans la source : `.pkx-row`
//  declarait QUATRE pistes de grille — minmax(180px,1.4fr) auto auto auto —
//  pour SIX contenus, dont DEUX CONDITIONNELS : la difference n existe qu avec
//  quatre heures saisies, le motif qu avec une absence qualifiee. Une ligne
//  rendait donc 4, 5 ou 6 enfants dans 4 pistes ; d une personne a l autre le
//  meme fait ne tombait jamais sous la meme colonne, et le motif — la seule
//  phrase qui distingue « Krank (AU) » de « unentschuldigt » — finissait en
//  QUEUE de ligne, derriere les boutons.
//
//  LA FORME EST CELLE DU JOURNAL DU MATERIAL (.mv-journal) : un en-tete qui
//  NOMME les six colonnes, une cellule par fait — toujours presente, un tiret
//  quand le fait manque —, l absent marque d une bande et d un retrait, le
//  motif sous son jeton d etat et clos a deux lignes, et sous 640 px chaque
//  cellule qui reprend son etiquette par `data-l`.
//
//  Ce banc lit la SOURCE et la FEUILLE : il tient sans navigateur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import PraesenzKontrolle from "../components/PraesenzKontrolle.jsx";

const ici = dirname(fileURLToPath(import.meta.url));
const PKX = readFileSync(join(ici, "..", "components", "PraesenzKontrolle.jsx"), "utf8");
const CSS = readFileSync(join(ici, "..", "..", "..", "styles.js"), "utf8");
/** La feuille est un gabarit : `${C.x}` y porte des accolades. On les neutralise
 *  pour pouvoir lire une regle jusqu a son accolade fermante, sans fenetre. */
const NETT = CSS.replace(/\$\{[^}]*\}/g, "FARBE");
const regel = (sel) => {
  const i = NETT.indexOf(sel + "{");
  expect(i, `règle ${sel} absente de src/styles.js`).toBeGreaterThan(0);
  return NETT.slice(i, NETT.indexOf("}", i) + 1);
};
/** Le bloc @media qui porte l'empilement de la ligne de présence — repéré par
 *  la seule règle qui n'existe QUE là, pour ne pas tomber sur un homonyme. */
const BLOC640 = (() => {
  const j = NETT.indexOf(".pkx-row.pk-zeile>[data-l]:before{");
  expect(j, "aucune règle d'étiquette data-l pour la ligne de présence").toBeGreaterThan(0);
  const i = NETT.lastIndexOf("@media(max-width:640px){", j);
  expect(i, "l'empilement de la ligne ne vit pas dans un @media 640 px").toBeGreaterThan(0);
  return NETT.slice(i, NETT.indexOf("\n}", j));
})();

/** Deux hommes sur la même Schicht : l'un présent avec Ist, l'autre absent
 *  avec motif — les deux lignes que la colonne doit départager. */
const woche = () => {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[3] = { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", status: "" };
  const titles = Array(7).fill("");
  titles[3] = "BS-PRAESENZ-FORM";
  const namen = ["P-FORM-S06-DA", "P-FORM-S06-FEHLT"];
  return { tag: "KW37", monday: "07.09.2026", blocks: [{
    titles, days,
    pers: namen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 3
      ? { gemeldet: n, abgerechnet: "", funktion: "150 SA" }
      : { gemeldet: "", abgerechnet: "", funktion: "" })) })),
  }] };
};
const IST = { "KW37_0_3_0": { von: "07:00", bis: "15:40", st: "ok" } };
const ANWESEN = {
  "KW37_0_3_0": { st: "anwesend", grund: null },
  "KW37_0_3_1": { st: "abwesend", grund: "Krank (AU) — Attest liegt vor" },
};
const ecran = (drole = "einsatzleiter", opts = {}) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: queryClient },
  createElement(PraesenzKontrolle, {
    week: woche(), drole, ist: IST, anwesen: ANWESEN,
    setIst: () => {}, setAnwesen: () => {}, toast: () => {}, ...opts,
  })));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

// ------------------------------------------------------------
describe("① SIX COLONNES NOMMÉES — l'en-tête dit ce que la ligne porte", () => {
  it("l'en-tête existe et nomme les six colonnes dans l'ordre de l'ordre du 06.09", () => {
    const h = ecran();
    const i = h.indexOf('class="pk-kopf"');
    expect(i, "aucun en-tête de colonnes").toBeGreaterThan(0);
    const kopf = h.slice(i, h.indexOf("</div>", i));
    const mots = ["Mitarbeiter", "Soll", "Ist", "Differenz", "Status", "Aktion"];
    let pos = -1;
    for (const m of mots) {
      const j = kopf.indexOf(">" + m + "<");
      expect(j, `colonne « ${m} » absente de l'en-tête`).toBeGreaterThan(pos);
      pos = j;
    }
  });
  it("chaque libellé de colonne passe par tt() — jamais un mot gravé", () => {
    for (const m of ["Mitarbeiter", "Soll", "Ist", "Differenz", "Status", "Aktion"])
      expect(PKX).toContain(`<span>{tt("${m}")}</span>`);
  });
  it("la colonne du geste n'existe que si le geste existe (lecture : cinq colonnes)", () => {
    expect(PKX).toContain("const gesteSpalte = darf && !zu && !!setAnwesen;");
    const lecture = ecran("lnb", { setAnwesen: null, setIst: null });
    expect(lecture).toContain('class="pk-kopf"');
    expect(lecture).not.toContain(">Aktion<");
  });
});

// ------------------------------------------------------------
describe("② UNE CELLULE PAR FAIT — elle existe même quand le fait manque", () => {
  it("chaque ligne porte ses six étiquettes data-l", () => {
    const h = ecran();
    const i = h.indexOf('class="pkx-row pk-zeile');
    const zeile = h.slice(i, h.indexOf('class="pkx-row', i + 10));
    for (const m of ["Mitarbeiter", "Soll", "Ist", "Differenz", "Status", "Aktion"])
      expect(zeile, `cellule « ${m} » sans étiquette`).toContain(`data-l="${m}"`);
  });
  it("sans Ist ni Differenz, la ligne garde ses colonnes et pose un tiret", () => {
    // L'homme absent n'a aucune heure réelle : deux cellules vides qui, avant,
    // n'étaient pas rendues du tout — et décalaient toute la ligne.
    const h = ecran("lnb", { setAnwesen: null, setIst: null });
    expect(h).toContain('class="fns pk-leer"');
    expect(PKX).toContain('<span className="fns pk-leer">—</span>');
  });
  it("les colonnes de chiffres s'alignent en tabulaire", () => {
    expect(regel(".pk-soll,.pk-real,.pk-diff,.pk-diff .wchip"))
      .toContain("font-variant-numeric:tabular-nums");
  });
  it("le jeton de différence ne porte plus que le chiffre — le mot est dans l'en-tête", () => {
    const h = ecran();
    expect(h).toContain("+0:40");
    expect(h).not.toContain(">Differenz +0:40<");
  });
});

// ------------------------------------------------------------
describe("③ LA LIGNE DE L'ABSENT PORTE SA MARQUE", () => {
  it("elle prend la classe `pk-fehlt` ; celle du présent, non", () => {
    const h = ecran();
    expect(h).toContain('class="pkx-row pk-zeile pk-fehlt"');
    expect(h).toContain('class="pkx-row pk-zeile"');
    expect(PKX).toContain('const fehlt = p.anwesend === "abwesend" || p.nichtDurchgefuehrt;');
  });
  it("la marque est une BANDE et un RETRAIT — le geste du journal du material", () => {
    const r = regel(".pkx-row.pk-fehlt");
    expect(r).toMatch(/box-shadow:inset 3px 0 0/);
    expect(r).toContain("padding-left:var(--sp-3)");
  });
  it("et elle a son pendant sombre", () => {
    expect(regel("[data-theme=dark] .pkx-row.pk-fehlt")).toMatch(/box-shadow:inset 3px 0 0/);
  });
});

// ------------------------------------------------------------
describe("④ LE STATUT ET SON MOTIF — une colonne, deux lignes au plus", () => {
  it("le motif vit SOUS le jeton d'état, plus en queue de ligne", () => {
    const h = ecran();
    // la ligne de l'ABSENT — c'est elle qui porte un motif
    const z = h.indexOf('class="pkx-row pk-zeile pk-fehlt"');
    const i = h.indexOf('data-l="Status"', z);
    const zelle = h.slice(i, i + 500);
    expect(zelle).toContain("pk-status-in");
    expect(zelle).toContain("Krank (AU)");
    // la vieille forme — « · motif » collé après les boutons — a disparu
    expect(PKX).not.toContain('<span className="fns" title={tt("Grund der Abwesenheit")}>· {anwGrund}</span>');
  });
  it("le motif est clos à deux lignes, la suite en infobulle", () => {
    const r = regel(".pk-grund");
    expect(r).toContain("-webkit-line-clamp:2");
    expect(r).toContain("overflow:hidden");
    expect(PKX).toContain('title={tt("Grund der Abwesenheit")}>{anwGrund}');
  });
  it("« pas encore regardé » n'est PAS « abwesend » (n°193) — le jeton reste gris", () => {
    const h = ecran("einsatzleiter", { anwesen: {} });
    expect(h).toContain("noch nicht geprüft");
    expect(h).toContain('class="wchip slate"');
    expect(PKX).toContain('const anwLabel = p.anwesend || "noch nicht geprüft";');
  });
});

// ------------------------------------------------------------
describe("⑤ SOUS 640 PX LA LIGNE SE STACKE PAR data-l", () => {
  it("l'en-tête disparaît et chaque cellule reprend son étiquette", () => {
    expect(BLOC640).toContain(".pk-kopf{display:none}");
    expect(BLOC640).toContain("content:attr(data-l)");
  });
  it("la ligne repasse à UNE colonne à la même largeur", () => {
    expect(BLOC640).toContain(".pkx-row.pk-zeile{grid-template-columns:1fr");
  });
  it("et le doigt garde ses 44 px sur les deux boutons de présence", () => {
    expect(BLOC640).toContain(".pk-geste .anw{flex:1 1 auto;min-height:var(--tap)}");
    // la règle de la maison (K-1844) reste, elle couvre 390 px
    expect(CSS).toMatch(/@media\(max-width:(9\d\d|8[2-9]\d)px\)\{[\s\S]{0,80}\.anw\{[^}]*min-height:44px/);
  });
});

// ------------------------------------------------------------
describe("⑥ LA FEUILLE DE LA MAISON — jetons, sombre, et pas un interlettrage", () => {
  it("les six pistes sont déclarées une seule fois, pour l'en-tête et la ligne", () => {
    const r = regel(".pk-kopf,.pkx-row.pk-zeile");
    expect((r.match(/minmax\(/g) || []).length, "six pistes attendues").toBe(5);
    expect(r).toContain("auto;");
    // …et la classe doublée bat le repli 820 px posé plus haut dans la feuille
    expect(CSS, "le repli 820 px de .pkx-row a disparu — la classe doublée n'a plus rien à battre")
      .toMatch(/@media\(max-width:820px\)\{\s*\.pkx-row\{grid-template-columns:1fr/);
  });
  it("chaque classe neuve a son pendant [data-theme=dark]", () => {
    for (const sel of ["[data-theme=dark] .pk-kopf", "[data-theme=dark] .pk-kopf>span",
      "[data-theme=dark] .pk-grund", "[data-theme=dark] .pk-leer",
      "[data-theme=dark] .pkx-row.pk-fehlt"])
      expect(NETT.indexOf(sel + "{"), `${sel} manque en sombre`).toBeGreaterThan(0);
  });
  it("aucune règle neuve ne pose de letter-spacing (retirés le 05.09)", () => {
    for (const sel of [".pk-kopf,.pkx-row.pk-zeile", ".pk-kopf", ".pk-kopf>span",
      ".pkx-row.pk-zeile", ".pk-z", ".pk-grund", ".pk-status-in", ".pk-geste",
      ".pkx-row.pk-fehlt", ".pkx-row.pk-zeile>[data-l]:before"])
      expect(regel(sel), `${sel} pose un interlettrage`).not.toContain("letter-spacing");
    // et celui qui avait survécu dans ce bloc est parti
    expect(regel(".pkx-h>b")).not.toContain("letter-spacing");
  });
  it("les couleurs viennent du socle — jetons de la maison, aucune teinte en ligne", () => {
    const h = ecran();
    expect(h).toContain('class="wchip red"');    // l'absent
    expect(h).toContain('class="wchip green"');  // le présent
    const i = h.indexOf('class="pkx-row pk-zeile');
    expect(h.slice(i, h.indexOf("</div>", i)), "une couleur posée en ligne")
      .not.toContain("style=");
  });
});
