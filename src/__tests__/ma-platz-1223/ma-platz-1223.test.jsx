// MA-TELEFON · 23.12.2026 — ma:platz_1223 : l'information descend, ce qui demande un geste reste en haut, rien ne se perd. Données inventées.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

// Le portail rend ici son contenu derrière une marque : « en bas » se lit dans la même sortie.
vi.mock("react-dom", async (orig) => ({ ...(await orig()), createPortal: (el) => <main>{el}</main> }));
vi.mock("../../modules/zwillingMa/schalter.js", async (orig) => ({ ...(await orig()), maZwillingSichtbarAn: () => true, maErweitertAn: () => false }));
const { DeinStandKetteKarte } = await import("../../modules/maHeute/components/DeinStand.jsx");
const { TerrainMaKarte } = await import("../../modules/v2/ansicht/terrain/V2TerrainMa.jsx");
const { maKette } = await import("../../modules/maHeute/maKette.js");
const { tagErledigt, MA_PLATZ_SCHALTER } = await import("../../lib/maPlatz1223.js");

const GUT = { schicht: { datum: "2026-12-14", von: "07:00", ort: "Musterstadt Gbf", duFaehrst: true }, fahrt: null, fahrzeug: { kennzeichen: "XX-UE 100" }, fuehrerschein: { status: "gueltig" },
  unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-13" };
const text = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
function zeig(el) { const h = renderToStaticMarkup(el), i = h.indexOf("<main>"); return { oben: i < 0 ? h : h.slice(0, i), unten: i < 0 ? "" : h.slice(i) }; }
const stand = (kette, jetzt, dazu = {}) => zeig(<DeinStandKetteKarte kette={kette} jetzt={jetzt} platz unten={{}} {...dazu} />);
const tuer = { verb: "Präsenz deines Teams melden", sub: "", tuer: () => {} };

describe("Heute · « Dein Stand »", () => {
  it("tout est bon : rien en haut, la carte entière en bas", () => {
    const { oben, unten } = stand(maKette(GUT), null);
    expect(text(oben)).toBe(""); expect(text(unten)).toContain("Alles bereit für Mo 14.12.");
    for (const w of ["Schicht", "Fahrt", "Material", "Dokumente"]) expect(text(unten)).toContain(w);
  });
  it("une tâche : « Als Nächstes » et son bouton en haut, une seule fois ; en bas, jamais « Alles bereit »", () => {
    const { oben, unten } = stand(maKette(GUT), tuer);
    expect(text(oben)).toContain("Präsenz deines Teams melden"); expect(oben.split("<button").length - 1).toBe(1);
    expect(text(oben)).not.toContain("bereit"); expect(text(unten)).not.toContain("Präsenz"); expect(text(unten)).not.toContain("Alles bereit");
  });
  it("une alerte reste en haut : Führerschein abgelaufen", () => {
    const { oben, unten } = stand(maKette({ ...GUT, fuehrerschein: { status: "abgelaufen" } }), null, { tueren: { chat: () => {} } });
    expect(text(oben)).toContain("Führerschein abgelaufen"); expect(text(oben)).toContain("Neuen Führerschein vorzeigen"); expect(text(unten)).toContain("Führerschein abgelaufen");
  });
  it("sans la clé : la carte d'avant, à sa place", () => {
    const { oben, unten } = stand(maKette(GUT), tuer, { platz: false });
    expect(text(unten)).toBe(""); expect(oben).toContain('data-anker="dein-stand.karte"'); expect(text(oben)).toContain("Präsenz deines Teams melden");
  });
});

describe("Heute · « Was sich für dich geändert hat »", () => {
  const leer = { zustand: "bereit", online: true, standMs: null, meldungen: [], weitere: 0, leer: true };
  const zu = (sicht, platz = true) => zeig(<TerrainMaKarte sicht={sicht} platz={platz} />).oben;
  it("rien de changé : une ligne fermée, la carte dedans", () => { const h = zu(leer); expect(h).toMatch(/^<details(?![^>]* open)/); expect(text(h.slice(h.indexOf("<summary"), h.indexOf("</summary>")))).toBe("Keine Änderung für dich."); expect(h).toContain('data-anker="v2.terrain.ma"'); });
  it("sans réseau, pas lu, changé, ou clé éteinte : la carte ouverte comme avant", () => {
    expect(zu({ ...leer, online: false })).not.toContain("<details"); expect(zu({ ...leer, zustand: "nicht_gelesen", leer: false })).not.toContain("<details"); expect(zu({ ...leer, leer: false, weitere: 2 })).not.toContain("<details"); expect(zu(leer, false)).not.toContain("<details");
  });
});

describe("Plan · un jour passé", () => {
  const f = { vorbei: true, heute: false, zaehlt: true, st: "bestaetigt", ist: { st: "ok" }, lnZeile: true, ln: { st: "geprueft" } };
  it("court seulement si plus rien n'attend", () => {
    expect(tagErledigt(f)).toBe(true); expect(tagErledigt({ ...f, lnZeile: false, ln: null })).toBe(true);
    for (const x of [{ vorbei: false }, { heute: true }, { zaehlt: false }, { st: "offen" }, { st: "entzogen" }, { ist: null }, { ist: { st: "abgelehnt" } }, { ist: { st: "pruef" } }, { ln: null }, { ln: { st: "abgelehnt" } }, { ln: { st: "hochgeladen" } }]) expect(tagErledigt({ ...f, ...x }), JSON.stringify(x)).toBe(false);
  });
});

describe("Stunden", () => {
  it("les jours planifiés et toutes les heures faites se lisent sans toucher ; l'explication est en bas, ouverte (ordre du Chef, 24.12.)", () => {
    const q = fs.readFileSync("src/modules/maDesign2/stunden/Stunden.jsx", "utf8");
    expect(q).not.toMatch(/PlatzZu|alleZeigen|STUNDEN_ZUERST/); expect(q).toContain("planned.slice(0, 5).map"); expect(q).toContain("done.slice().reverse().map");
    expect(q.match(/<p className="mx-lead">\{tt\("So rechnet die Lohnabrechnung/g)).toHaveLength(2);
  });
});

it("Tank et Material (ordre du Chef, 24.12.) : le titre reste en haut, l'explication est en bas et se lit sans toucher", async () => {
  const { default: PlatzZu } = await import("../../modules/ma-design/PlatzZu.jsx"); const zu = (o) => renderToStaticMarkup(<PlatzZu titel="So geht es" text="Scanne" {...o} />);
  expect(zu({ offen: true })).toMatch(/^<details[^>]* open/); expect(zu({})).not.toMatch(/^<details[^>]* open/);
  const lies = (n) => fs.readFileSync(`src/modules/maB3/${n}.jsx`, "utf8");
  for (const n of ["TankMa", "MaterialMa"]) expect(lies(n)).toMatch(/<PlatzZu titel="So geht es[^"]*" offen /);
  expect(lies("TankMa")).not.toMatch(/platz \? null : <><h2>/); expect(lies("MaterialMa")).not.toMatch(/platz \? null : <>\{"Alles im Blick/);
});

it("la fiche existe ; l'étiquette longue passe à la ligne sur tout téléphone", () => {
  expect(fs.readFileSync("docs/schalter/ma-platz-1223.md", "utf8")).toContain(MA_PLATZ_SCHALTER);
  const css = fs.readFileSync("src/modules/ma-design/ma-shell.css", "utf8"), vor = css.slice(0, css.indexOf(".mx-sc .mx-pc { white-space: normal; }"));
  expect(vor.slice(vor.lastIndexOf("@media"))).toMatch(/^@media \(max-width: 40rem\)/);
});
