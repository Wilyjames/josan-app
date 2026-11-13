// ============================================================
//  mod-tutorial-1111 · F5 — LA VISITE SUIT L'ÉCRAN QUAND IL CHANGE SOUS ELLE.
//
//  MESURÉ le 11.11.2026 (vite + Playwright, Administrator) : visite ouverte
//  sur « Auto ↔ Mitarbeiter », étape « Fuhrpark » (la bande de la Zentrale,
//  qui reste utilisable) ; un toucher sur l'onglet « Führerscheine » changeait
//  d'écran, et la visite continuait sous le titre « Auto ↔ Mitarbeiter »,
//  montrait une zone de l'autre écran et comptait l'ancienne page comme vue.
//  Après correction : « Diese Seite erklären · Führerscheine », 1 / 3.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { gezeigteSicht, sichtGewechselt } from "../../modules/tutorial/hostGesten.js";
import { element, dokument } from "./taschen-dom.js";
import { verborgen, ausserSicht, tippZiel, geduldVorbei } from "../../modules/tutorial/hostGesten.js";
import { kompassKapitel, assistentKapitel } from "../../lib/tutorial/kapitel/gemeinsam.js";
import { kapitelPruefen } from "../../lib/tutorial/lauf.js";
import { KOMPASS_HEIMAT } from "../../lib/kompass.js";

const bureau = (view) => dokument([element({ "data-anker": "tutorial.anstoss", "data-sicht": view })]);
const mitarbeiter = (tab) => dokument(["heute", "plan", "stunden", "chat"].map((t) =>
  element({ "data-anker": "ma-tab-" + t, ...(t === tab ? { "aria-current": "page" } : {}) })).concat(element({ "data-anker": "ma-tab-chat-badge" }, { tag: "span" })));

describe("F5 · la vue montrée se lit sur l'écran", () => {
  it("au bureau : l'amorce la porte", () => { expect(gezeigteSicht(bureau("fzzuord"))).toBe("fzzuord"); });
  it("dans l'app du Mitarbeiter (amorce dans le menu fermé) : l'onglet courant de sa barre", () => {
    expect(gezeigteSicht(mitarbeiter("plan"))).toBe("plan");
    expect(gezeigteSicht(mitarbeiter("chat"))).toBe("chat");
  });
  it("aucun onglet courant (Profil, Anträge) et pas d'amorce : on ne sait pas, donc `null`", () => {
    expect(gezeigteSicht(mitarbeiter(null))).toBeNull();
    expect(gezeigteSicht(dokument([]))).toBeNull();
  });
  it("l'amorce prime sur la barre (le bureau qui regarde l'app d'un Mitarbeiter)", () => {
    const doc = mitarbeiter("plan"); doc.elemente.unshift(element({ "data-anker": "tutorial.anstoss", "data-sicht": "stamm" }));
    expect(gezeigteSicht(doc)).toBe("stamm");
  });
});

describe("F5 · l'écran a changé sous la visite", () => {
  it("« Auto ↔ Mitarbeiter » → « Führerscheine » : la nouvelle vue est rendue", () => {
    const doc = bureau("fzzuord");
    const anfang = gezeigteSicht(doc);
    expect(sichtGewechselt(doc, anfang)).toBeNull();
    doc.elemente[0].attrs["data-sicht"] = "fzfuehrerschein";
    expect(sichtGewechselt(doc, anfang)).toBe("fzfuehrerschein");
  });
  it("le Mitarbeiter touche un autre onglet de sa barre", () => {
    expect(sichtGewechselt(mitarbeiter("stunden"), "plan")).toBe("stunden");
    expect(sichtGewechselt(mitarbeiter("plan"), "plan")).toBeNull();
  });
  it("jamais de faux changement : vue de départ inconnue, ou vue courante illisible", () => {
    expect(sichtGewechselt(bureau("plan"), null)).toBeNull();
    expect(sichtGewechselt(bureau("plan"), "")).toBeNull();
    expect(sichtGewechselt(mitarbeiter(null), "plan")).toBeNull();
    expect(sichtGewechselt({ querySelector: () => { throw new Error("x"); } }, "plan")).toBeNull();
  });
});

describe("F5 · la visite et l'hôte sont branchés", () => {
  const lire = (f) => fs.readFileSync(path.resolve(process.cwd(), "src/modules", f), "utf8");
  it("la visite relève la vue à son ouverture et rend la main à l'hôte quand elle change", () => {
    const q = lire("tutorial-integriert/SeitenFuehrung.jsx");
    expect(q).toMatch(/const anfang = gezeigteSicht\(document\), t = setInterval\(\(\) => \{ const neu = sichtGewechselt\(document, anfang\); if \(neu\) onSichtWechsel\(neu\); \}, 300\);/);
    expect(q).toMatch(/return \(\) => clearInterval\(t\);\s*\}, \[onSichtWechsel\]\);/);
  });
  it("l'hôte rouvre la visite sur la nouvelle vue (même geste que le bouton d'aide)", () => {
    expect(lire("tutorial/TutorialHost.jsx")).toContain("onSichtWechsel={onOeffnen}");
  });
});

// ============================================================
//  F7 — UN ÉLÉMENT REPLIÉ N'EST PAS À L'ÉCRAN (lecteur d'un chapitre).
//  MESURÉ le 11.11.2026 : le Kompass de la Lage, replié dans un <details>
//  fermé, gardait une taille de 906 × 611 ; le lecteur le croyait visible.
// ============================================================

/** Un élément de poche dont `closest` répond d'après ses ancêtres déclarés. */
function knoten({ hidden = false, details = null, summary = null } = {}) {
  return { closest: (sel) => (sel === "[hidden],[inert]" ? (hidden ? {} : null) : sel === "details:not([open])" ? details : sel === "summary" ? summary : null) };
}

const quelle = (f) => fs.readFileSync(path.resolve(process.cwd(), "src/modules", f), "utf8");

describe("F9 · la patience repart à chaque étape", () => {
  it("un élément qui arrive juste après le toucher n'est pas dit absent", () => {
    expect(geduldVorbei(1000, 1200, 6000)).toBe(false);
    expect(geduldVorbei(1000, 7001, 6000)).toBe(true);
    expect(geduldVorbei(0, 99999, 6000), "horloge pas encore posée").toBe(false);
    expect(geduldVorbei(undefined, 99999, 6000)).toBe(false);
  });
  it("le lecteur repose l'horloge à l'entrée de chaque étape (plus de « une fois pour le chapitre »)", () => {
    const src = quelle("tutorial/TutorialSpieler.jsx");
    expect(src).toContain("seitRef.current = Date.now();");
    expect(src).not.toContain("if (!seitRef.current) seitRef.current");
    expect(src).toContain("geduldVorbei(seitRef.current, Date.now(), WARTEN_MS)");
  });
});

describe("F7 · replié = pas à l'écran", () => {
  const zu = { tag: "details" };
  it("le contenu d'un <details> fermé est caché, son <summary> non", () => {
    expect(verborgen(knoten({ details: zu }))).toBe(true);
    expect(verborgen(knoten({ details: zu, summary: { parentElement: zu } }))).toBe(false);
    expect(verborgen(knoten({ details: zu, summary: { parentElement: {} } })), "le summary d'un AUTRE details, lui-même replié").toBe(true);
  });
  it("un <details> fermé se voit LUI-MÊME (sa ligne de titre), sauf replié dans un autre", () => {
    // MESURÉ le 11.11 : « Kandidat von Hand eintragen » (un <details> fermé, ancré) était dit absent.
    const selbst = { parentElement: { closest: () => null } };
    selbst.closest = (sel) => (sel === "details:not([open])" ? selbst : null);
    expect(verborgen(selbst)).toBe(false);
    const innen = { parentElement: { closest: (sel) => (sel === "details:not([open])" ? zu : null) } };
    innen.closest = (sel) => (sel === "details:not([open])" ? innen : null);
    expect(verborgen(innen)).toBe(true);
  });
  it("montrer le geste sur un <details> touche son <summary> (details.click() ne déplie rien)", () => {
    const sum = { tagName: "SUMMARY" };
    const det = { tagName: "DETAILS", children: [{ tagName: "DIV" }, sum] };
    expect(tippZiel(det)).toBe(sum);
    const knopf = { tagName: "BUTTON", children: [sum] };
    expect(tippZiel(knopf)).toBe(knopf);
    expect(tippZiel({ tagName: "DETAILS", children: [] }).tagName).toBe("DETAILS");
    expect(tippZiel(null)).toBe(null);
    expect(quelle("tutorial/TutorialSpieler.jsx")).toContain("tippZiel(el).click()");
  });
  it("sous `hidden` ou `inert` : caché ; ailleurs : visible ; rien à lire : pas d'exception", () => {
    expect(verborgen(knoten({ hidden: true }))).toBe(true);
    expect(verborgen(knoten())).toBe(false);
    expect(verborgen(null)).toBe(false);
    expect(verborgen({ closest: () => { throw new Error("x"); } })).toBe(false);
  });
});

describe("F7 · le chapitre du Kompass se joue là où le Kompass est", () => {
  it("la Geschäftsführung et l'Administrator le gardent en tête de leur cockpit ; les autres l'ouvrent dans la Lage", () => {
    for (const profil of Object.keys(KOMPASS_HEIMAT)) {
      const k = kompassKapitel(profil);
      expect(kapitelPruefen(k), profil).toBeNull();
      if (KOMPASS_HEIMAT[profil] === "gfcockpit") {
        expect(k.sicht, profil).toBe("gfcockpit");
        expect(k.schritte[0].anker).toBe("kompass");
      } else {
        expect(k.sicht, profil).toBe("lage");
        expect(k.schritte[0]).toMatchObject({ anker: "start.alle.oeffnen", geste: "tippen", beweis: { art: "anker_da", anker: "kompass-anzahl" } });
        expect(k.wozu).toContain("Alle Aufgaben");
      }
      expect(k.schritte.length).toBeLessThanOrEqual(7);
    }
    expect(kompassKapitel("es-gibt-mich-nicht")).toBeNull();
  });
  it("l'Assistent montre la phrase calculée de la réponse, toujours rendue", () => {
    const k = assistentKapitel("lnb");
    expect(kapitelPruefen(k)).toBeNull();
    expect(k.schritte.map((s) => s.anker)).not.toContain("assistent.ergebnis");
    expect(k.schritte[2].anker).toBe("assistent.satz");
  });
});

// ============================================================
//  F8 — L'ÉLÉMENT MONTRÉ EST RAMENÉ À L'ÉCRAN QUAND LA PAGE L'EN A SORTI.
//  MESURÉ le 11.11.2026 à 360 px : première étape de « Mein Material vor der
//  Schicht », une fois sur deux sans halo et sans un mot (l'écran Heute
//  finissait de se construire après le premier défilement).
// ============================================================
describe("F8 · hors de l'écran ou non", () => {
  const r = (left, top, b, h) => ({ left, top, right: left + b, bottom: top + h });
  it("entièrement sous l'écran, au-dessus, à gauche, à droite : sorti", () => {
    expect(ausserSicht(r(10, 800, 300, 200), 360, 740)).toBe(true);
    expect(ausserSicht(r(10, -250, 300, 200), 360, 740)).toBe(true);
    expect(ausserSicht(r(-400, 100, 300, 200), 360, 740)).toBe(true);
    expect(ausserSicht(r(360, 100, 300, 200), 360, 740)).toBe(true);
  });
  it("visible, même d'un pixel ou plus grand que l'écran : pas sorti (on ne tire pas la page sans raison)", () => {
    expect(ausserSicht(r(10, 100, 300, 200), 360, 740)).toBe(false);
    expect(ausserSicht(r(10, 739, 300, 200), 360, 740)).toBe(false);
    expect(ausserSicht(r(0, -500, 360, 2000), 360, 740)).toBe(false);
    expect(ausserSicht(null, 360, 740)).toBe(false);
  });
});
