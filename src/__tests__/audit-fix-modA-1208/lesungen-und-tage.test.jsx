// ============================================================
//  AUDIT modA (08.12.2026) — bancs PURS (aucun moteur de hooks). Rouges sur c7856fce90, verts après.
//   B1 Arbeitsunfall : la trace du Verlauf porte l'id de la déclaration (un rejeu n'en écrit pas une seconde).
//   B2 Anschläge : « gültig bis » et « Geändert am » suivent le jour de BERLIN, pas celui de l'appareil
//      (rouge sur la base sous TZ=UTC ; sous TZ=Europe/Berlin l'appareil EST à Berlin et la base passait).
//   B3 Projektierung : une liste illisible ne se lit pas « Noch keine Projektierung gespeichert ».
//   B4 Projektierung : des réglages de la maison non lus se disent (Abgleich, contrôle de la Schicht, écran).
//   B5 Pflichten (clé `pflichten:audit_fix_modA_1208`) : une ligne connue « Nachweis fehlt » passe avant une inconnue.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { unfallSpur } from "../../modules/arbeitsunfall/logic.js";
import { istGueltig, gueltigBisVorbei, tagLokal } from "../../modules/anschlaege/logic.js";
import DossierListe from "../../modules/projektierung/components/DossierListe.jsx";
import { abgleichLaden } from "../../modules/projektierung/besetzungAbgleichLaden.js";
import { BesetzungAbgleichAnsicht } from "../../modules/projektierung/components/BesetzungAbgleich.jsx";
import PflichtenDeckung from "../../modules/pflichten/components/PflichtenDeckung.jsx";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const quelle = (...teile) => fs.readFileSync(path.resolve(process.cwd(), "src", ...teile), "utf8");
afterEach(() => _readFromFuerBank(null));

describe("B1 · Arbeitsunfall : une déclaration, une ligne au Verlauf", () => {
  it("l'id de la trace est celui de la déclaration — le même au rejeu", () => {
    const r = { id: "00000000-0000-4000-8000-0000000000b1", ma_name: "Person Probe", ma_id: "ma-1", baustelle: "Bahnhof Probe" };
    const a = unfallSpur(r), b = unfallSpur({ ...r });
    expect(a.id, "sans id fixe, logEreignis en frappe un neuf à chaque rejeu").toBe("arbeitsunfall_gemeldet-" + r.id);
    expect(a.id, "porte serveur verlauf_anhaengen : ^[A-Za-z0-9_-]{4,64}$ (u1_eventlog_v2 l.113)").toMatch(/^[A-Za-z0-9_-]{4,64}$/);
    expect(b.id).toBe(a.id);
    expect(a).toMatchObject({ domaene: "arbeitsunfall", aktion: "arbeitsunfall_gemeldet" });
    expect(JSON.stringify(a), "rien de médical dans la trace").not.toMatch(/Hand|hergang|koerperteil/i);
  });
});

describe("B2 · Anschläge : le jour de Berlin", () => {
  // 08.12 23:30 UTC = 09.12 00:30 à Berlin ; 08.12 22:30 UTC = 08.12 23:30 à Berlin.
  it("un avis « gültig bis 08.12 » est échu à 00:30 heure de Berlin, quel que soit le fuseau de l'appareil", () => {
    expect(istGueltig({ gueltigBis: "2026-12-08" }, new Date("2026-12-08T23:30:00Z"))).toBe(false);
    expect(istGueltig({ gueltigBis: "2026-12-08" }, new Date("2026-12-08T22:30:00Z"))).toBe(true);
    expect(gueltigBisVorbei("2026-12-08", new Date("2026-12-08T23:30:00Z"))).toBe(true);
    // un avis sans date, ou illisible, ne disparaît pas (R16 A12)
    expect(istGueltig({ gueltigBis: "" }, new Date("2026-12-08T23:30:00Z"))).toBe(true);
    expect(istGueltig({ gueltigBis: "bald" }, new Date("2026-12-08T23:30:00Z"))).toBe(true);
  });
  it("« Geändert am » : une correction faite à 00:30 (Berlin) porte ce jour-là", () => {
    expect(tagLokal("2026-12-08T23:30:00.000Z")).toBe("2026-12-09");
    expect(tagLokal("2026-12-08")).toBe("2026-12-08");
  });
  it("la date de publication du Brett se lit à l'heure de Berlin", () => {
    expect(quelle("modules", "anschlaege", "components", "SchwarzesBrett.jsx"))
      .toMatch(/toLocaleDateString\(activeLocale\(\), \{ day: "2-digit", month: "2-digit", timeZone: BERLIN_TZ \}\)/);
  });
});

describe("B3 · Projektierung : la liste illisible n'est pas une liste vide", () => {
  it("nichtGelesen : l'écran le dit, et ne dit plus « Noch keine Projektierung gespeichert. »", () => {
    const html = renderToStaticMarkup(createElement(DossierListe, { zeilen: [], nichtGelesen: true, onOeffnen: () => {} }));
    expect(html).toContain('data-anker="projektierung-liste-nicht-gelesen"');
    expect(html).not.toContain("Noch keine Projektierung gespeichert.");
  });
  it("témoin : lue et vide, la phrase d'avant reste", () => {
    const html = renderToStaticMarkup(createElement(DossierListe, { zeilen: [], onOeffnen: () => {} }));
    expect(html).toContain("Noch keine Projektierung gespeichert.");
    expect(html).not.toContain("projektierung-liste-nicht-gelesen");
  });
  it("l'écran porte l'état de la lecture jusqu'à la liste (frisch faux, refus ou exception)", () => {
    const src = quelle("modules", "projektierung", "components", "ProjektierungBereich.jsx");
    expect(src).toContain("nichtGelesen={listeNichtGelesen}");
    expect(src).toContain("setListeNichtGelesen(!!l.fehler || l.frisch === false)");
    expect(src).toContain("setListeNichtGelesen(!!r.fehler || r.frisch === false)");
  });
});

describe("B4 · Projektierung : les réglages de la maison non lus se disent", () => {
  const repo = (regel) => ({ laden: async (id) => ({ dossier: { id } }), regelwerkLesen: regel });
  it("abgleichLaden rend hausFehlt quand la lecture tombe, refuse ou n'est pas fraîche", async () => {
    const k = [{ id: "d1" }];
    expect((await abgleichLaden(k, repo(async () => { throw new Error("offline"); }))).hausFehlt).toBe(true);
    expect((await abgleichLaden(k, repo(async () => ({ fehler: "regelwerk_unlesbar" })))).hausFehlt).toBe(true);
    expect((await abgleichLaden(k, repo(async () => ({ werte: {}, version: 0, frisch: false })))).hausFehlt).toBe(true);
    const gut = await abgleichLaden(k, repo(async () => ({ werte: { a: 1 }, version: 3, frisch: true })));
    expect(gut.hausFehlt).toBe(false);
    expect(gut.haus).toEqual({ a: 1 });
  });
  it("l'Abgleich l'affiche ; sans défaut, rien de neuf", () => {
    const mit = renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: null, hausFehlt: true }));
    expect(mit).toContain('data-anker="projektierung-abgleich-haus-fehlt"');
    expect(renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: null }))).not.toContain("haus-fehlt");
  });
  it("le contrôle de la Schicht et l'écran du dossier le disent aussi", () => {
    const s = quelle("modules", "projektierung", "components", "SchichtProjektierung.jsx");
    expect(s).toContain('data-anker="projektierung.kontrolle.haus-fehlt"');
    expect(s).toMatch(/hausFehlt: !r \|\| !!r\.fehler \|\| r\.frisch === false/);
    const b = quelle("modules", "projektierung", "components", "ProjektierungBereich.jsx");
    expect(b).toContain('data-anker="projektierung-haus-nicht-gelesen"');
  });
});

describe("B5 · Pflichten : la pastille du haut ne cache pas un « Nachweis fehlt » derrière une inconnue (clé)", () => {
  const PERSON = { art: "person", id: "ma-probe", name: "Person Probe" };
  const A = { id: "typ-a", name: "Typ A Probe", kategorie: "qualifikation", pflicht: true };
  const B = { id: "typ-b", name: "Typ B Probe", kategorie: "qualifikation", pflicht: true };
  const peindre = () => renderToStaticMarkup(createElement(PflichtenDeckung, {
    objekt: PERSON, jetzt: new Date("2026-12-08T08:00:00Z"),
    quellen: { dokumentTypen: [A, B], maDokumente: [], funktionen: [] },
    nachweiseFuer: (p) => ((p.nachweisVerlangt && (p.nachweisVerlangt.typId || p.nachweisVerlangt.typName)) === "typ-b"
      || (p.nachweisVerlangt && p.nachweisVerlangt.typName === "Typ B Probe") ? null : []),
  }));
  const kopfChip = (html) => {
    const kopf = html.slice(html.indexOf('data-anker="pflichten.kopf"'));
    return /<span class="kf-chip ([a-z]+)">([^<]*)<\/span>/.exec(kopf).slice(1);
  };
  it("le monde a bien une ligne « fehlt » et une « nicht bewertet »", () => {
    const html = peindre();
    expect(html).toContain("kf-item rot");
    expect(html).toContain("kf-item blau");
  });
  it("AUS (défaut) : la pastille d'hier, « nicht bewertet » en bleu", () => {
    expect(kopfChip(peindre())).toEqual(["blau", "nicht bewertet"]);
  });
  it("AN : « Nachweis fehlt » en rouge ; le compte « nicht bewertet » reste dit dessous", () => {
    _readFromFuerBank({ "pflichten:audit_fix_modA_1208": "an" });
    const html = peindre();
    expect(kopfChip(html)).toEqual(["rot", "Nachweis fehlt"]);
    const kopf = html.slice(html.indexOf('data-anker="pflichten.kopf"'), html.indexOf('data-anker="pflichten.liste"'));
    expect(kopf.replace(/<!-- -->/g, "")).toMatch(/nicht bewertet: 1/);
  });
});

describe("B6 · Phase C : « Akte wählen » ne part qu'une fois par geste", () => {
  it("la garde est un ref synchrone, levée à la fin quoi qu'il arrive (comme `akteAnlegen`)", () => {
    const src = quelle("modules", "phasec", "PhaseCSchirme.jsx");
    const geste = src.slice(src.indexOf("const akteWaehlen = (g, nr) => {"), src.indexOf("const akteAnlegen = (g) => {"));
    expect(geste, "deux taps du même tour écrivent deux fois le registre").toMatch(/if \(waehlenLaeuft\.current\) return;\s*waehlenLaeuft\.current = true;/);
    expect(geste).toMatch(/\.finally\(\(\) => \{ waehlenLaeuft\.current = false; \}\)/);
  });
});

describe("B7 · Bautagebuch : deux collègues du même nom restent deux personnes au Personal", () => {
  it("l'id avant le nom", async () => {
    const { personalAusSchicht } = await import("../../modules/bautagebuch/logic.js");
    const schicht = { funktion: "SAKRA", team: [{ id: "e1", name: "Max Probe", funktion: "BUE" }, { id: "e2", name: "Max Probe", funktion: "SIPO" }] };
    expect(personalAusSchicht(schicht, { name: "Anna Probe" })).toEqual([
      { name: "Anna Probe", funktion: "SAKRA" }, { name: "Max Probe", funktion: "BUE" }, { name: "Max Probe", funktion: "SIPO" }]);
    // la même ligne deux fois (même id) ne double pas ; sans id, la règle d'avant (par nom)
    expect(personalAusSchicht({ team: [{ id: "e1", name: "Max Probe" }, { id: "e1", name: "Max Probe" }] }, null)).toHaveLength(1);
    expect(personalAusSchicht({ team: [{ name: "Max Probe" }, { name: "Max Probe" }] }, null)).toHaveLength(1);
  });
});
