// ============================================================
//  RENDU · S6 — LA CARTE « ERFAHRUNG » DANS LES ÉCRANS DE PRÉPARATION.
//  (Concept concret v1, §4 ; « entreprise vivante » v1, §11 ; Wortlaut 268,
//   274 ; ancres et recette : Wortlaut 232.)
//
//  Ce banc REND la carte hors ligne (`react-dom/server`) et lit ce qu'elle a
//  peint : ses ancres, sa statistique AVEC son périmètre, son refus de conclure
//  sous trois cas, ses leçons avec leur action et leur source, la leçon dont
//  la portée n'est pas vérifiable, la leçon close, les gestes gardés (S38), et
//  les six langues. Il croise les deux sens : toute ancre déclarée est peinte
//  (ou nommée derrière le geste qui la dévoile), toute ancre peinte est
//  déclarée. Et il PINCE la carte dans la SOURCE des trois hôtes.
//
//  CE QU'IL NE PROUVE PAS. Un banc n'est pas un navigateur : que le bouton
//  ouvre vraiment les contacts au clic, que la carte tienne à 375 px, cela se
//  voit à l'écran, et la recette du registre le dit.
//
//  LE MONDE EST INVENTÉ : « Musterbahn », « Musterstadt », « Gerda Muster ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErfahrungKarte } from "../components/ErfahrungAbschnitt.jsx";
import { ERFAHRUNG_ANKER, ERFAHRUNG_ANKER_EINTRAEGE, ERFAHRUNG_WIRT_ANKER } from "../anker.js";
import { setActiveLang } from "../../../i18n.js";
import { statistik, faelleAusKlassisch } from "../../../lib/erfahrung/statistik.js";
import { lehrenFuer, lehreId } from "../../../lib/erfahrung/lehren.js";

afterEach(() => { setActiveLang("de"); });

const dossier = (n, von, bis) => ({ id: `d:${n}`, weekTag: `KW${n}-26`, bi: 0, titel: "Musterstadt Nord",
  kunde: "Musterbahn", zeitraum: { von, bis }, tage: [{ key: `KW${n}-26|0|0` }] });
const rejet = (id, n, grundId) => ({ id, ts: "2026-08-01T20:00:00.000Z", aktion: "ln_abgelehnt",
  ref: `KW${n}-26|0|0`, details: { grundId, wer: "Theo Muster" } });
const DOSSIERS = [30, 31, 32, 33, 34, 35].map((n, i) => dossier(n, `2026-0${7 + (i > 1 ? 1 : 0)}-1${i}`, `2026-0${7 + (i > 1 ? 1 : 0)}-1${i}`));
const VERLAUF = [rejet("v1", 30, "unterschrift_fehlt"), rejet("v2", 31, "unterschrift_fehlt"),
  rejet("v3", 33, "unterschrift_fehlt"), rejet("v4", 34, "unterschrift_fehlt"), rejet("v5", 35, "falsches_datum")];
const modellFuer = () => "FWD";

const lehre = (text, geltung, extra = {}) => ({
  id: lehreId({ bereich: "ln", geltung, text }), text, bereich: "ln", geltung,
  aktion: "kontakt_unterschrift", quelle: { verlaufIds: ["v1", "v2"] },
  autor: "Gerda Muster", autorRolle: "teamleiter", am: "2026-09-01T10:00:00.000Z", ereignisse: [], ...extra,
});
const LEHREN = [
  lehre("Vor dem Start klären, wer unterschreibt.", { kunde: "Musterbahn" }),
  lehre("Bei 150 SA den Nachtkontakt vorher anrufen.", { kunde: "Musterbahn", funktion: "150 SA" }),
  lehre("Alte Lehre.", { kunde: "Musterbahn" }, { ereignisse: [{ art: "geschlossen", am: "2026-09-10T08:00:00.000Z", rang: 1, grund: "erledigt" }] }),
];

function welt({ dossiers = DOSSIERS, lehren = LEHREN } = {}) {
  const s = statistik({ faelle: faelleAusKlassisch({ dossiers, verlauf: VERLAUF, modellFuer }),
    kontext: { kunde: "Musterbahn", modell: "LNW-FWD" }, quellen: { klassisch: true, digital: true, verlauf: true } });
  return { bereich: "ln", kontext: { kunde: "Musterbahn" }, gelesen: true,
    lehren: lehrenFuer({ lehren, bereich: "ln", kontext: { kunde: "Musterbahn" } }),
    statistik: s, quellenKandidaten: s.quellen, verlauf: VERLAUF };
}
const GESTEN = { darfSchreiben: true, onSchreiben: async () => ({}), onSchliessen: () => {}, onWiederoeffnen: () => {} };
const peindre = (props) => renderToStaticMarkup(createElement(ErfahrungKarte, props));
const ancres = (html) => [...html.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);
const QUELLE = fs.readFileSync(path.join(process.cwd(), "src/modules/erfahrung/components/ErfahrungAbschnitt.jsx"), "utf8");

// ============================================================
describe("S6-R ① les ancres, dans les deux sens", () => {
  const SCENEN = [
    peindre({ erfahrung: null }),
    peindre({ erfahrung: welt(), kontakte: [], ...GESTEN }),
    peindre({ erfahrung: welt({ dossiers: DOSSIERS.slice(0, 2), lehren: [] }) }),
  ];
  const peintes = new Set(SCENEN.flatMap(ancres));
  it("toute ancre déclarée est peinte — ou dévoilée par un geste PEINT, et écrite dans la source", () => {
    for (const e of ERFAHRUNG_ANKER_EINTRAEGE) {
      if (e.durch) {
        expect(peintes.has(e.durch), `${e.anker} ← ${e.durch}`).toBe(true);
        expect(QUELLE.includes(`data-anker="${e.anker}"`), e.anker).toBe(true);
      } else {
        expect(peintes.has(e.anker), e.anker).toBe(true);
      }
    }
  });
  it("aucune ancre peinte n'échappe à la déclaration", () => {
    for (const a of peintes) expect(ERFAHRUNG_ANKER, a).toContain(a);
  });
  it("une ancre unique n'est peinte qu'une fois par scène", () => {
    const einmalig = ERFAHRUNG_ANKER_EINTRAEGE.filter((e) => e.einmalig).map((e) => e.anker);
    for (const html of SCENEN) {
      for (const a of einmalig) {
        const n = ancres(html).filter((x) => x === a).length;
        expect(n, a).toBeLessThanOrEqual(1);
      }
    }
  });
  it("l'ancre de la porte n'est pas une ancre de la carte", () => {
    expect(ERFAHRUNG_ANKER).not.toContain(ERFAHRUNG_WIRT_ANKER);
  });
});

// ============================================================
describe("S6-R ② ce que la carte montre", () => {
  it("non lue : « nicht gelesen », jamais « aucune leçon »", () => {
    const html = peindre({ erfahrung: null });
    expect(html).toContain("Nicht gelesen");
    expect(html).not.toContain("Für diese Vorbereitung gibt es keine Lehre.");
  });
  it("la statistique dit 6 et 4, avec le motif, la période, les Baustellen et la définition", () => {
    const html = peindre({ erfahrung: welt() });
    expect(html).toContain("Vergleichbare Dossiers");
    expect(html).toMatch(/class="sm-chip">6</);
    expect(html).toMatch(/class="sm-chip">4</);
    expect(html).toContain("Unterschrift fehlt");
    expect(html).toContain("Musterstadt Nord");
    expect(html).toContain("dieselbe Leistungsart");
    expect(html).toContain("nicht angewandt");
  });
  it("sous trois cas : la phrase qui refuse de conclure, et le compte", () => {
    const html = peindre({ erfahrung: welt({ dossiers: DOSSIERS.slice(0, 2), lehren: [] }) });
    expect(html).toContain("Weniger als drei vergleichbare Dossiers");
    expect(html).not.toContain("davon mit Rückgabe wegen");
    expect(html).toContain("Für diese Vorbereitung gibt es keine Lehre.");
  });
  it("une leçon valable porte son texte, son auteur, sa portée et son action ; la portée inconnue est dite ; la close est rangée à part", () => {
    const html = peindre({ erfahrung: welt(), kontakte: [] });
    expect(html).toContain("Vor dem Start klären, wer unterschreibt.");
    expect(html).toContain("Gerda Muster");
    expect(html).toContain("Kontakt für die Unterschrift bestätigen");
    expect(html).toContain("Geltung hier nicht prüfbar");
    expect(html).toContain("Bei 150 SA den Nachtkontakt vorher anrufen.");
    expect(html).toContain("Geschlossene Lehren");
    expect(html).toContain("erledigt");
    // la leçon close n'est PAS dans la liste des leçons valables
    const liste = html.split('data-anker="erfahrung.lehren"')[1].split('data-anker="erfahrung.unklar"')[0];
    expect(liste).not.toContain("Alte Lehre.");
  });
});

// ============================================================
describe("S6-R ③ un geste sans porte n'est pas rendu (S38)", () => {
  it("sans droit ni porte : ni « Schließen », ni « Wieder öffnen », ni « Lehre festhalten »", () => {
    const html = peindre({ erfahrung: welt() });
    expect(ancres(html)).not.toContain("erfahrung.lehre-schliessen");
    expect(ancres(html)).not.toContain("erfahrung.lehre-wiederoeffnen");
    expect(ancres(html)).not.toContain("erfahrung.festhalten");
  });
  it("sans contacts lus et sans porte d'action de l'hôte : l'action n'a pas de bouton, seulement son libellé", () => {
    const html = peindre({ erfahrung: welt() });
    expect(ancres(html)).not.toContain("erfahrung.lehre-aktion");
    expect(html).toContain("Kontakt für die Unterschrift bestätigen");
  });
  it("le droit SANS la porte ne suffit pas, la porte SANS le droit non plus", () => {
    expect(ancres(peindre({ erfahrung: welt(), darfSchreiben: true }))).not.toContain("erfahrung.festhalten");
    expect(ancres(peindre({ erfahrung: welt(), onSchreiben: async () => ({}) }))).not.toContain("erfahrung.festhalten");
  });
  it("« Quelle öffnen » est toujours là : chaque suggestion ouvre son expérience source", () => {
    const html = peindre({ erfahrung: welt() });
    expect(ancres(html).filter((a) => a === "erfahrung.lehre-quelle")).toHaveLength(1);
  });
});

// ============================================================
describe("S6-R ④ six langues", () => {
  it("le français remplace l'allemand, le texte d'une leçon reste celui de son auteur", () => {
    setActiveLang("fr");
    const html = peindre({ erfahrung: welt() });
    expect(html).toContain("Dossiers comparables");
    expect(html).toContain("Confirmer le contact pour la signature");
    expect(html).toContain("Vor dem Start klären, wer unterschreibt.");
  });
  it("le roumain porte ses diacritiques", () => {
    setActiveLang("ro");
    expect(peindre({ erfahrung: welt({ dossiers: DOSSIERS.slice(0, 2), lehren: [] }) })).toContain("Mai puțin de trei dosare comparabile");
  });
});

// ============================================================
describe("S6-R ⑤ la carte est montée dans les trois écrans de préparation", () => {
  const HOTES = [
    ["src/modules/ln/components/LnwTab.jsx", 'bereich="ln"'],
    ["src/modules/unterkunft/components/UnterkunftEntscheidung.jsx", 'bereich="unterkunft"'],
    ["src/modules/material/components/MaterialVorschlaege.jsx", 'bereich="material"'],
  ];
  for (const [datei, bereich] of HOTES) {
    it(`${datei} importe et rend ErfahrungAbschnitt (${bereich}) sous l'ancre de la porte`, () => {
      const q = fs.readFileSync(path.join(process.cwd(), datei), "utf8");
      expect(q).toContain('import ErfahrungAbschnitt from "../../erfahrung/components/ErfahrungAbschnitt.jsx"');
      expect(q).toContain("<ErfahrungAbschnitt");
      expect(q).toContain(bereich);
      expect(q).toContain(`data-anker="${ERFAHRUNG_WIRT_ANKER}"`);
    });
  }
  it("aucune classe neuve : chaque classe peinte existe déjà dans styles.js", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/styles.js"), "utf8");
    const html = peindre({ erfahrung: welt(), kontakte: [], ...GESTEN });
    const klassen = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
    for (const k of klassen) expect(css.includes("." + k), k).toBe(true);
  });
});
