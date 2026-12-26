// ============================================================
//  REPRISE (15.12.2026) — hotfix:lager_zuordnen_1215 : « on doit pouvoir a chaque fois qu il ya un probleme d orthographe
//  dans le plan on doit pouvoir dire a quel nom l orthographe correspont dans le laga » (propriétaire).
//   ① la clé : seul « an » allume ;
//   ② AUS (absente, « aus », « AN », vide) : À L'OCTET comme la prod 68cdb3a561 (copies temporaires des fichiers de la
//      base à côté des fichiers, effacées ensuite) — le rattachement nom → article (`artikelZuName`), les noms à
//      vereinheitlichen, le calcul du Lager (lagerPositionen → lagerVerteilen → lagerUebersicht) et le rendu de
//      l'onglet Lager-Abgleich, même quand des articles portent déjà des `zugeordneteNamen` ;
//   ③ AN : le nom du plan compte pour l'article choisi (Lagerbestand et Abgleich), « passt zu mehreren » se tranche
//      pareil, « Plan-Name → Artikel » se lit, « Zuordnung lösen » rend l'état d'avant ;
//   ④ la liste : les candidats puis les plus proches en tête, la recherche filtre ;
//   ⑤ la porte : clé, droit, personne, trace (audit + Verlauf), un nom = un article, chemin de retour ;
//   ⑥ règles : lignes complétées seulement, fichiers épinglés, interface, fiche et générés à jour.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { skriptLauf } from "../_c3-paie/bancGarde.js";

vi.setConfig({ testTimeout: 180000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../..", "..");
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const LZ = "hotfix:lager_zuordnen_1215";
const BASIS_SHA = "68cdb3a561";
const AUS_WERTE = [undefined, "aus", "AN", ""];
const karte = (v) => (v === undefined ? {} : { [LZ]: v });
const MAT = "src/modules/material";

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const KOPIEN = [];
/** La version de la base, écrite à côté du fichier (même dossier : mêmes imports relatifs). `ersetzen` : [[von, nach]]. */
function basisKopie(rel, ersetzen = []) {
  let alt = execFileSync("git", ["show", `${BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  for (const [von, nach] of ersetzen) { expect(alt.includes(von)).toBe(true); alt = alt.split(von).join(nach); }
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-lz-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, alt);
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });

// ---- le monde (inventé) ----------------------------------------------------------------------------------------
const NORD = "Baustelle Nord (erfunden)", OST = "Baustelle Ost (erfunden)", WEST = "Baustelle West (erfunden)";
const KATALOG = [
  { id: "a-funk", name: "Funkgerät GSM-R (erfunden)", einheit: "Stück", bestand: 5 },
  { id: "a-fa-n", name: "FA Normal", einheit: "Meter", bestand: 200 },
  { id: "a-fa-m", name: "FA Magnet", einheit: "Meter", bestand: 40 },
  { id: "a-bake", name: "Leitbake", einheit: "Stück", bestand: 30 },
  { id: "a-sh2", name: "SH2 Scheibe", einheit: "Stück", bestand: 12 },
  { id: "a-kabel", name: "Kabeltrommel (erfunden)", einheit: "Stück", bestand: 2 },
];
const mitZuordnung = (inv, z) => inv.map((a) => (z[a.id] ? { ...a, zugeordneteNamen: z[a.id] } : a));
const MONTAG = "2026-12-21";
/** Une semaine, un Kasten par Baustelle : [Baustelle, [{ tag, name, menge, artikelId? }]]. */
const woche = (kaesten) => ({
  tag: "21.12-27.12.26", monday: MONTAG,
  blocks: kaesten.map(([bst, mat]) => ({
    titles: Array.from({ length: 7 }, () => bst),
    days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-15:00" })),
    pers: [], mat: mat.map((m) => ({ einheit: "", ...m })),
  })),
});
const WEEKS = [woche([
  [NORD, [{ tag: 0, name: "GMS-R", menge: "4" }, { tag: 1, name: "FA", menge: "30" }, { tag: 1, name: "Leitbake", menge: "6" }]],
  [OST, [{ tag: 2, name: "GMS-R", menge: "2" }, { tag: 2, name: "Sh2 Scheiben", menge: "3" }]],
  [WEST, [{ tag: 3, name: "Kabeltromel", menge: "1" }, { tag: 3, name: "GMS R", menge: "1" }]],
])];
const JETZT = new Date("2026-12-15T13:30:00Z");
const NAMEN = ["GMS-R", "GMS R", "gms-r", "FA", "Leitbake", "Sh2 Scheiben", "Kabeltromel", "Funkgerät GSM-R (erfunden)", "", "unbekannt (erfunden)"];
const INVENTARE = {
  ohne: KATALOG,
  mit: mitZuordnung(KATALOG, { "a-funk": ["GMS-R"], "a-fa-m": ["FA"], "a-kabel": ["Kabeltromel"] }),
  doppelt: mitZuordnung(KATALOG, { "a-funk": ["GMS-R"], "a-bake": ["gms-r"] }),
};

async function rechnen(mod) {
  const { materialVerlauf, keinMaterialAusgang, mengeZahl, artikelStand } = await import("../../modules/material/logic.js");
  return (inv) => {
    const pos = mod.lagerPositionen(materialVerlauf(WEEKS), inv, { weeks: WEEKS, now: JETZT, ohneAusgang: keinMaterialAusgang, mengeZahl });
    const v = mod.lagerVerteilen(pos, { stand: (a) => artikelStand(a, []) });
    return JSON.stringify({ v: mod.engpassZeilen(v), u: mod.lagerUebersicht(v, { stand: (a) => artikelStand(a, []) }) });
  };
}

const abgleichHtml = (LA, inv, kannSchreiben) => r(h(LA, { mat: { inventar: inv, bewegungen: [] }, weeks: WEEKS, updateWeek: () => {}, kannSchreiben, now: JETZT, toast: () => {} }));

/** 24.12 (A5) — CE QUE LE LAGER-ABGLEICH A CHANGÉ DEPUIS, EXPRÈS ET SANS CETTE CLÉ (c65e2906858, c85b4d3d7e1 : « reicht · danach noch »,
 *  « Artikel noch nicht verbunden » ; abTag : le prochain jour à servir). Liste fermée [base, aujourd'hui] ; tout le reste : à l'octet. */
const heuteDrin = (f, liste) => liste.filter(([, neu]) => fs.readFileSync(f, "utf8").includes(neu));   // une tête qui n'a pas (encore) reçu un de ces changements : il n'est pas appliqué à la base non plus
const SEIT_BEDARF = [
  ["    if (v.dateIso && (!g.dateIso || v.dateIso < g.dateIso)) g.dateIso = v.dateIso;", "    if (v.dateIso && (!g.dateIso || v.dateIso < g.dateIso)) g.dateIso = v.dateIso; if (v.dateIso && berlinTag(v.dateIso) >= berlinTag(now) && (!g.abTag || berlinTag(v.dateIso) < g.abTag)) g.abTag = berlinTag(v.dateIso);"],
  ["      dateIso: g.dateIso, zeilen: g.zeilen,", "      dateIso: g.dateIso, zeilen: g.zeilen, ...(g.abTag ? { abTag: g.abTag } : {}),"],
  ["      planNamen: p.planNamen, kandidaten: p.kandidaten, regel: p.regel,", "      planNamen: p.planNamen, kandidaten: p.kandidaten, regel: p.regel, ...(p.abTag ? { abTag: p.abTag } : {}),"],
  ['import { clean } from "../../lib/format.js";', 'import { clean } from "../../lib/format.js"; import { berlinTag } from "../../lib/dates.js";'],
  ['import { clean } from "../../lib/format.js";', 'import { clean } from "../../lib/format.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { berlinDatum, berlinTag } from "../../lib/dates.js";'],   // 24.12 : la même ligne, depuis que l'Abgleich nomme aussi la Baustelle et le jour
  ['import { clean } from "../../lib/format.js";', 'import { clean } from "../../lib/format.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { berlinDatum, berlinTag, dayDate } from "../../lib/dates.js";'],   // 25.12 : la même ligne, avec dayDate (le jour du Kasten)
];
const SEIT_ABGLEICH = [
  ["`${tt(\"verfügbar\")} ${mengeMitEinheit(z.verfuegbar, z.einheit)}`", "`${tt(\"reicht\")} · ${tt(\"danach noch\")} ${mengeMitEinheit(z.verfuegbar, z.einheit)}`"],
  ['<b className="kf-item-t">{g.von} → {g.ziel}</b>', '<b className="kf-item-t">{g.von === g.ziel ? `${g.von}: ${tt("Artikel noch nicht verbunden")}` : `${g.von} → ${g.ziel}`}</b>'],
  ['>{tt("Vereinheitlichen")}</button>}', '>{g.von === g.ziel ? tt("Verbinden") : tt("Vereinheitlichen")}</button>}'],
];

// ---- ① ---------------------------------------------------------------------------------------------------------
describe("① la clé : seul « an » allume", () => {
  it.each([[undefined, false], ["aus", false], ["AN", false], ["", false], ["ein", false], ["an", true]])("%s → %s", async (v, soll) => {
    await lade(karte(v));
    const { lagerZuordnenAn } = await import("../../lib/hotfixLagerZuordnen1215.js");
    expect(lagerZuordnenAn()).toBe(soll);
  });
});

// ---- ② ---------------------------------------------------------------------------------------------------------
describe("② AUS : à l'octet comme la prod 68cdb3a561", () => {
  it.each(AUS_WERTE)("rattachement, vereinheitlichen, calcul du Lager — %s", async (v) => {
    await lade(karte(v));
    const nameBasis = await import(/* @vite-ignore */ basisKopie(`${MAT}/materialName.js`));
    const bedarfBasis = await import(/* @vite-ignore */ basisKopie(`${MAT}/lagerBedarf.js`, [...heuteDrin(`${MAT}/lagerBedarf.js`, SEIT_BEDARF), ['from "./materialName.js"', `from "./${path.basename(KOPIEN[KOPIEN.length - 1])}"`]]));
    const nameNeu = await import("../../modules/material/materialName.js");
    const bedarfNeu = await import("../../modules/material/lagerBedarf.js");
    const alt = await rechnen(bedarfBasis), neu = await rechnen(bedarfNeu);
    for (const [, inv] of Object.entries(INVENTARE)) {
      for (const n of NAMEN) for (const id of ["", "a-bake", "weg"]) {
        expect(JSON.stringify(nameNeu.artikelZuName(n, inv, id))).toBe(JSON.stringify(nameBasis.artikelZuName(n, inv, id)));
      }
      expect(JSON.stringify(nameNeu.namenVereinheitlichen(WEEKS, inv))).toBe(JSON.stringify(nameBasis.namenVereinheitlichen(WEEKS, inv)));
      expect(neu(inv)).toBe(alt(inv));
    }
  });
  it.each(AUS_WERTE)("l'onglet Lager-Abgleich rendu à l'octet — %s", async (v) => {
    await lade(karte(v));
    const { default: Basis } = await import(/* @vite-ignore */ basisKopie(`${MAT}/components/LagerAbgleich.jsx`, heuteDrin(`${MAT}/components/LagerAbgleich.jsx`, SEIT_ABGLEICH)));
    const { default: Neu } = await import("../../modules/material/components/LagerAbgleich.jsx");
    for (const [, inv] of Object.entries(INVENTARE)) for (const k of [true, false]) {
      const a = abgleichHtml(Basis, inv, k), b = abgleichHtml(Neu, inv, k);
      expect(b).toBe(a);
      expect(b).toContain("NICHT IM LAGERBESTAND");
      expect(b).not.toContain("Zuordnen");
    }
  });
  it("AUS : la porte refuse, rien ne s'écrit", async () => {
    await lade({});
    const { namenZuordnungTorBauen, ZUORDNUNG_AUS } = await import("../../modules/material/namenZuordnungTor.js");
    const schreiben = vi.fn();
    const tor = namenZuordnungTorBauen({ lesen: async () => ({ inventar: KATALOG, audit: [] }), schreiben, uid: () => "u", logEreignis: vi.fn(), darf: () => true, akteur: () => "Person (erfunden)", fassungWeiter: () => ({}), neuLesen: () => {} });
    await expect(tor.namenZuordnen({ planNamen: ["GMS-R"], artikelId: "a-funk" })).rejects.toThrow(ZUORDNUNG_AUS);
    await expect(tor.zuordnungLoesen({ planName: "GMS-R", artikelId: "a-funk" })).rejects.toThrow(ZUORDNUNG_AUS);
    expect(schreiben).not.toHaveBeenCalled();
  });
});

// ---- ③ ---------------------------------------------------------------------------------------------------------
describe("③ AN : le nom du plan compte pour l'article choisi", () => {
  const sicht = async (inv) => {
    const { materialEngpass, artikelStand } = await import("../../modules/material/logic.js");
    const { lagerUebersicht } = await import("../../modules/material/lagerBedarf.js");
    const v = materialEngpass(inv, [], WEEKS, { now: JETZT, alle: true });
    return { v, s: lagerUebersicht(v, { stand: (a) => artikelStand(a, []) }), kurz: materialEngpass(inv, [], WEEKS, { now: JETZT }) };
  };
  it("avant : « GMS-R » et « FA » ne comptent pas ; après : ils comptent, dans le Lagerbestand et dans l'alerte", async () => {
    await lade({ [LZ]: "an" });
    const vor = await sicht(KATALOG);
    expect(vor.s.ohneArtikel.map((p) => p.planNamen.join("/")).sort()).toEqual(["FA", "GMS R", "GMS-R", "GMS-R", "Kabeltromel"]);
    expect(vor.s.zeilen.find((z) => z.artikelId === "a-funk")).toBeUndefined();
    const fa = vor.s.ohneArtikel.find((p) => p.planNamen.includes("FA"));
    expect(fa.kandidaten.sort()).toEqual(["FA Magnet", "FA Normal"]);

    const nach = await sicht(INVENTARE.mit);
    expect(nach.s.ohneArtikel).toEqual([]);
    const funk = nach.s.zeilen.find((z) => z.artikelId === "a-funk");
    // « GMS R » (sans tiret) suit la même Zuordnung par la clé de comparaison
    expect(funk.baustellen.map((b) => [b.baustelle, b.benoetigt])).toEqual([[NORD, 4], [OST, 2], [WEST, 1]]);
    expect([funk.nochAuszugeben, funk.imLager, funk.fehlt]).toEqual([7, 5, 2]);
    const magnet = nach.s.zeilen.find((z) => z.artikelId === "a-fa-m");
    expect([magnet.benoetigt, magnet.einheit, magnet.fehlt]).toEqual([30, "Meter", 0]);
    expect(nach.kurz.filter((e) => e.artikelId === "a-funk").map((e) => [e.baustelle, e.fehlt])).toEqual([[OST, 1], [WEST, 1]]);
    expect(nach.kurz.some((e) => !e.imBestand)).toBe(false);
  });
  it("le rattachement : identifiant d'abord, nom exact ensuite, Zuordnung après ; deux articles = rien", async () => {
    await lade({ [LZ]: "an" });
    const { artikelZuName } = await import("../../modules/material/materialName.js");
    expect(artikelZuName("GMS-R", INVENTARE.mit).weg).toBe("zuordnung");
    expect(artikelZuName("GMS-R", INVENTARE.mit, "a-bake").artikel.id).toBe("a-bake");
    expect(artikelZuName("Leitbake", mitZuordnung(KATALOG, { "a-funk": ["Leitbake"] })).artikel.id).toBe("a-bake");
    expect(artikelZuName("GMS-R", INVENTARE.doppelt).artikel).toBeNull();
  });
  it("l'onglet : « Zuordnen » sur chaque ligne (Leitung seulement), « Plan-Name → Artikel », « Zuordnung lösen »", async () => {
    await lade({ [LZ]: "an" });
    const { default: LA } = await import("../../modules/material/components/LagerAbgleich.jsx");
    const vor = abgleichHtml(LA, KATALOG, true);
    expect(vor.match(/data-anker="mat\.abgleich\.zuordnen-knopf"/g)).toHaveLength(5);
    expect(vor).toContain("Mit „Zuordnen“ sagst du");
    expect(abgleichHtml(LA, KATALOG, false)).not.toContain("zuordnen-knopf");
    const nach = abgleichHtml(LA, INVENTARE.mit, true);
    expect(nach).toContain("NICHT IM LAGERBESTAND");
    expect(nach).toContain("GMS-R → Funkgerät GSM-R (erfunden)");
    expect(nach).toContain("FA → FA Magnet");
    expect(nach).toContain(`🚧 ${NORD} 4 Stück · ${OST} 2 Stück · ${WEST} 1 Stück`);
    expect(nach.match(/data-anker="mat\.abgleich\.zuordnung-loesen"/g)).toHaveLength(3);
    expect(abgleichHtml(LA, INVENTARE.mit, false)).not.toContain("zuordnung-loesen");
  });
});

// ---- ④ ---------------------------------------------------------------------------------------------------------
describe("④ la liste : candidats, puis les plus proches ; la recherche filtre", () => {
  it("« GMS-R » propose d'abord l'article GSM-R ; « FA » d'abord ses deux candidats", async () => {
    await lade({ [LZ]: "an" });
    const { zuordnungVorschlaege, aehnlichkeit } = await import("../../modules/material/namenZuordnung.js");
    expect(zuordnungVorschlaege(["GMS-R"], KATALOG)[0].id).toBe("a-funk");
    expect(zuordnungVorschlaege(["GMS-R"], KATALOG)[0].wert).toBeGreaterThanOrEqual(0.4);
    expect(zuordnungVorschlaege(["Kabeltromel"], KATALOG)[0].id).toBe("a-kabel");
    const fa = zuordnungVorschlaege(["FA"], KATALOG, { kandidaten: ["FA Normal", "FA Magnet"] });
    expect(fa.slice(0, 2).map((z) => z.id).sort()).toEqual(["a-fa-m", "a-fa-n"]);
    expect(fa.slice(0, 2).every((z) => z.kandidat)).toBe(true);
    expect(zuordnungVorschlaege(["GMS-R"], KATALOG, { suche: "bake" }).map((z) => z.id)).toEqual(["a-bake"]);
    expect(zuordnungVorschlaege(["GMS-R"], KATALOG, { max: 2 })).toHaveLength(2);
    expect(aehnlichkeit("Sh2 Scheiben", "SH2 Scheibe")).toBe(1);
    expect(zuordnungVorschlaege(null, null)).toEqual([]);
  });
});

// ---- ⑤ ---------------------------------------------------------------------------------------------------------
describe("⑤ la porte", () => {
  const bauen = async (S0, { darf = true, akteur = "Person Leitung (erfunden)" } = {}) => {
    const { namenZuordnungTorBauen } = await import("../../modules/material/namenZuordnungTor.js");
    const box = { S: S0, log: [] };
    const tor = namenZuordnungTorBauen({ lesen: async () => box.S, schreiben: async (S) => { box.S = S; }, uid: () => `u${box.log.length}`,
      logEreignis: async (e) => { box.log.push(e); }, darf: () => darf, akteur: () => akteur, fassungWeiter: () => ({}), neuLesen: () => {} });
    return { tor, box };
  };
  it("droit et personne exigés", async () => {
    await lade({ [LZ]: "an" });
    const m = await import("../../modules/material/namenZuordnungTor.js");
    const a = await bauen({ inventar: KATALOG, audit: [] }, { darf: false });
    await expect(a.tor.namenZuordnen({ planNamen: ["GMS-R"], artikelId: "a-funk" })).rejects.toThrow(m.ZUORDNUNG_OHNE_RECHT);
    const b = await bauen({ inventar: KATALOG, audit: [] }, { akteur: null });
    await expect(b.tor.namenZuordnen({ planNamen: ["GMS-R"], artikelId: "a-funk" })).rejects.toThrow(m.ZUORDNUNG_OHNE_NAME);
    const c = await bauen({ inventar: KATALOG, audit: [] });
    await expect(c.tor.namenZuordnen({ planNamen: ["GMS-R"], artikelId: "weg" })).rejects.toThrow(m.ZUORDNUNG_OHNE_ARTIKEL);
    await expect(c.tor.namenZuordnen({ planNamen: [" "], artikelId: "a-funk" })).rejects.toThrow(m.ZUORDNUNG_OHNE_PLANNAME);
    expect(a.box.log.length + b.box.log.length + c.box.log.length).toBe(0);
  });
  it("zuordnen, déplacer (un nom, un article), lösen : trace à chaque pas, rien d'autre ne bouge", async () => {
    await lade({ [LZ]: "an" });
    const S0 = { inventar: KATALOG, bewegungen: [{ id: "b1", artikelId: "a-funk", typ: "ausgabe", menge: 1 }], audit: [] };
    const { tor, box } = await bauen(S0);
    await tor.namenZuordnen({ planNamen: ["GMS-R", "GMS R"], artikelId: "a-bake" });
    expect(box.S.inventar.find((a) => a.id === "a-bake").zugeordneteNamen).toEqual(["GMS-R", "GMS R"]);
    await tor.namenZuordnen({ planNamen: ["GMS-R"], artikelId: "a-funk" });
    expect(box.S.inventar.find((a) => a.id === "a-funk").zugeordneteNamen).toEqual(["GMS-R"]);
    expect(box.S.inventar.find((a) => a.id === "a-bake").zugeordneteNamen).toEqual(["GMS R"]);
    expect(box.log.map((e) => [e.aktion, e.vorher, e.nachher])).toEqual([
      ["material_name_zugeordnet", "GMS-R / GMS R → —", "GMS-R / GMS R → Leitbake"],
      ["material_name_zugeordnet", "GMS-R → Leitbake", "GMS-R → Funkgerät GSM-R (erfunden)"],
    ]);
    expect(box.log.every((e) => e.domaene === "material" && e.akteur === "Person Leitung (erfunden)")).toBe(true);
    await tor.zuordnungLoesen({ planName: "GMS R", artikelId: "a-bake" });
    await tor.zuordnungLoesen({ planName: "GMS-R", artikelId: "a-funk" });
    expect(box.S.inventar).toEqual(KATALOG);
    expect(box.S.bewegungen).toBe(S0.bewegungen);
    expect(box.S.audit.map((x) => x.aktion)).toEqual(["material_name_zugeordnet", "material_name_zugeordnet", "material_zuordnung_geloest", "material_zuordnung_geloest"]);
    expect(box.log[3]).toMatchObject({ aktion: "material_zuordnung_geloest", vorher: "GMS-R → Funkgerät GSM-R (erfunden)", nachher: "GMS-R → —" });
    // rien à retirer : aucune écriture, aucune trace
    const n = box.log.length;
    await tor.zuordnungLoesen({ planName: "GMS-R", artikelId: "a-funk" });
    expect(box.log.length).toBe(n);
  });
  it("la vraie porte (magasin de démo) : droit, écriture sur l'article, Verlauf, retour ; clé AUS : refus", async () => {
    await lade({ [LZ]: "an" });
    const { MEM, setDemo } = await import("../../lib/storage.js");
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    const { materialRepository: R, materialZuordnungTor: T } = await import("../../modules/material/repository.js");
    const { ZUORDNUNG_OHNE_RECHT, ZUORDNUNG_AUS } = await import("../../modules/material/namenZuordnungTor.js");
    const a = await R.inventarSpeichern({ rolle: "material", name: "Funkgerät GSM-R (erfunden)", kategorie: "sonstiges", bestand: 5, mindest: 0, preis: 1 });
    await expect(T.namenZuordnen({ planNamen: ["GMS-R"], artikelId: a.id, wer: "Person (erfunden)", rolle: "mitarbeiter" })).rejects.toThrow(ZUORDNUNG_OHNE_RECHT);
    await T.namenZuordnen({ planNamen: ["GMS-R"], artikelId: a.id, wer: "Person Leitung (erfunden)", rolle: "material" });
    let u = await R.uebersicht();
    expect(u.inventar.find((x) => x.id === a.id).zugeordneteNamen).toEqual(["GMS-R"]);
    expect(u.audit.filter((x) => x.aktion === "material_name_zugeordnet")).toHaveLength(1);
    const { artikelZuName } = await import("../../modules/material/materialName.js");
    expect(artikelZuName("GMS-R", u.inventar).artikel.id).toBe(a.id);
    await T.zuordnungLoesen({ planName: "GMS-R", artikelId: a.id, wer: "Person Leitung (erfunden)", rolle: "material" });
    u = await R.uebersicht();
    expect("zugeordneteNamen" in u.inventar.find((x) => x.id === a.id)).toBe(false);
    expect(artikelZuName("GMS-R", u.inventar).artikel).toBeNull();
    (await import("../../data/backendFlag.js"))._readFromFuerBank({});
    (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => ({}));
    await expect(T.namenZuordnen({ planNamen: ["GMS-R"], artikelId: a.id, wer: "Person Leitung (erfunden)", rolle: "material" })).rejects.toThrow(ZUORDNUNG_AUS);
    setDemo(false);
  });
  it("le repository branche la porte dans la même file et la même garde ; le Verlauf a ses deux mots", () => {
    const repo = lies(`${MAT}/repository.js`);
    expect(repo).toMatch(/export const materialZuordnungTor = seriellesRepository\(MATERIAL_KEY, namenZuordnungTorBauen\(/);
    expect(repo).toMatch(/\}\), \{ wache: torWache\("material"\) \}\);\n/);
    expect(repo).not.toMatch(/materialRepository\.(namenZuordnen|zuordnungLoesen)/);
    expect(lies(`${MAT}/components/LagerZuordnen.jsx`)).toContain('(await import("../repository.js")).materialZuordnungTor.namenZuordnen(');
    const akt = lies("src/modules/verlauf/aktionen.js");
    expect(akt).toContain('material_name_zugeordnet: "Name aus der Planung einem Artikel zugeordnet"');
    expect(akt).toContain('material_zuordnung_geloest: "Zuordnung eines Namens aus der Planung gelöst"');
  });
});

// ---- ⑥ ---------------------------------------------------------------------------------------------------------
describe("⑥ règles", () => {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef, docs/plan-1217/compte2/GARDES-INVENTAIRE-1221.md, C et E) : nombre de lignes et égalité à un vieux commit retirés pour les hôtes qui ont évolué ; ce que la clé AUS rend est jugé en ②.
  it("interface : pas de <select>, pas de date/time, pas de px sauf 1px, pas de #000 ; « du »", () => {
    for (const f of [`${MAT}/components/LagerZuordnen.jsx`, `${MAT}/components/LagerAbgleich.jsx`]) {
      const s = lies(f);
      expect(s).not.toMatch(/<select/);
      expect(s).not.toMatch(/type=["'](date|time|datetime-local)["']/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d px|\dpx/);
      expect(s).not.toMatch(/#000\b/);
      expect(s).not.toMatch(/\b(Sie|Ihnen|Ihr)\b/);
    }
  });
  it("fiche et fichiers générés à jour", () => {
    const fiche = lies("docs/schalter/hotfix-lager-zuordnen-1215.md");
    expect(fiche.split("\n").slice(0, 8).join("\n")).toContain(`read_from["${LZ}"]`);
    expect(fiche).toMatch(/Rückweg/);
    for (const [s, a] of [["scripts/zwilling-fichen-index.mjs", "--pruefen"], ["scripts/messung-schalter-manifest.mjs", "--pruefen"], ["scripts/echtzeit-karte.mjs", "--check"]]) {
      skriptLauf(s, [a], WURZEL, { stdio: "pipe" });
    }
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[LZ]).toBe(true);
  });
});
