// C2-KONZEPT-RESTE P8 · 22.12.2026 — banc de planspiel:reste_orte_1222. DONNÉES INVENTÉES, rien n'est lu au serveur.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import * as SK from "../../../../lib/schalterKarte.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import { innenMotorBauen } from "../innenMotor.jsx";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/resteOrt.js";
import { KANAL_ORT_SCHALTER } from "../kanalOrt1221.js";
import { ANTWORTEN, lvBild, materialBild, nachtBild, ORTE, resteOrteAn, resteTeil, RESTE_SCHALTER, teilErlaubt, zuordnungBild } from "../resteOrt1222.js";
import { Erinnerung, Gedaechtnis, Material, Projekte, ResteOrt, Zuordnung } from "../ResteOrt1222.jsx";
import { nichtZugeordnet } from "../../../v2/stammqualitaet/nichtZugeordnet1222.js";
import { nachtAbfahrtEcht } from "../../../v2/gedaechtnis/nachtAbfahrtEcht1222.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";

const RACINE = resolve(__dirname, "../../../../.."), HOST = resolve(__dirname, "..");
afterEach(() => { SK.schalterLeserSetzen(null); });
const html = (x) => renderToStaticMarkup(x), text = (x) => html(x).replace(/<style>.*?<\/style>/s, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const ALLE = ["plan", "material", "matverfolgung", "projekte"], nichts = () => {};

describe("la clé et les lieux", () => {
  it("AN seulement si la carte dit vrai ; une fiche avec son retour", () => {
    expect(resteOrteAn((k) => k === RESTE_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(resteOrteAn(an)).toBe(false);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-reste-orte-1222.md"), "utf8");
    expect(f).toContain(`read_from["${RESTE_SCHALTER}"] = "an"`); expect(f).toMatch(/\*\*Rückweg\*\*[^\n]*identique/);
  });
  it("chaque lieu existe dans la ville et ouvre un intérieur ; un autre lieu ne reçoit rien", () => {
    for (const id of Object.keys(ORTE)) expect(ZUORDNUNG.elemente[id] && ZUORDNUNG.elemente[id].domaene, id).toBeTruthy();
    for (const id of ["g4", "prof.lohn", "bau.x", "toString", "", null]) expect(resteTeil(id)).toBeNull();
    expect(PIEDS).toContain(PIED);
    expect(piedFuer("prof.material", { an: () => false })).toBeNull();
    expect(piedFuer("prof.material", { an: (k) => k === RESTE_SCHALTER })).toEqual({ pied: PIED, props: { teil: "material" } });
  });
  it("« Kommunikation » garde sa section d'avant ; la nôtre vient dessous", async () => {
    const f = piedFuer("ort.kanal", { an: (k) => k === RESTE_SCHALTER || k === KANAL_ORT_SCHALTER });
    const Pieds = await f.pied.laden();
    const h = html(<Pieds {...f.pied.dazu({ _profil: "chefin" })} />);
    expect(h.indexOf('data-v2kanal="an"')).toBeGreaterThan(-1);
    expect(h.indexOf('data-reste-ort="erinnerung"')).toBeGreaterThan(h.indexOf('data-v2kanal="an"'));
  });
  it("AUS : le lieu s'ouvre sans pied ; AN : la section arrive avec le profil et les semaines déjà lues", async () => {
    const weeks = [];
    const oeffne = async (karte) => {
      const wurzeln = [], app = { baustellen: null, _innenQ: {}, _profil: "chefin", _q: { leitstand: { weeks } } };
      SK.schalterLeserSetzen(() => ({ "planspiel:innen_ansicht_1218": "an", "planspiel:innen_material_1218": "an", ...karte }));
      const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-22", ansichtLaden: async () => null, wurzelBauen: () => { const w = { render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; } });
      expect(I.oeffnen({}, "mod.material", {})).toBe(true);
      await vi.waitFor(() => { if (karte[RESTE_SCHALTER] && !wurzeln[0].render.mock.calls.at(-1)[0].props.fuss) throw new Error("noch nicht"); });
      return wurzeln[0].render.mock.calls.map((c) => c[0].props);
    };
    expect((await oeffne({})).every((p) => !("fuss" in p))).toBe(true);
    const f = (await oeffne({ [RESTE_SCHALTER]: "an" })).at(-1).fuss;
    expect(f.type).toBe(ResteOrt); expect(f.props).toMatchObject({ teil: "material", profil: "chefin" }); expect(f.props.weeks).toBe(weeks);
  });
  it("sans le droit : la phrase, et aucune lecture", () => {
    expect(teilErlaubt("projekte", ["plan"])).toBe(false); expect(teilErlaubt("material", ["matverfolgung"])).toBe(true); expect(teilErlaubt("erinnerung", null)).toBe(true); expect(teilErlaubt("x", ALLE)).toBe(false);
    const leser = { zuordnung: vi.fn() };
    expect(html(<ResteOrt teil="zuordnung" profil="unbekannt" leser={leser} />)).toContain("data-reste-recht");
    expect(leser.zuordnung).not.toHaveBeenCalled();
  });
});

describe("Einsatzleitung : heures sans projet sûr (5.4)", () => {
  const S = (id, art, stunden, baustelle, kandidaten = []) => ({ id, art, stunden, personen: 1, ohneZeit: 0, datum: "2026-12-22", baustelle, kandidaten });
  const d = { von: "2026-11-24", ...zuordnungBild(nichtZugeordnet({ zeilen: { projekteGelesen: true, personen: [], schichten: [S("1", "los", 16, "Muster A"), S("2", "mehrdeutig", 8, "Muster B", ["Projekt X · Los 1", "Projekt Y"]), S("3", "kein_projekt", 4, "Muster C")] } })) };
  it("les trois parts font le total ; la barre et les raisons se lisent", () => {
    expect(d.teile.map((t) => t.stunden)).toEqual([16, 8, 4]); expect(d.gesamt).toBe(28);
    const t = text(<Zuordnung d={d} rechte={ALLE} oeffnen={nichts} />);
    expect(t).toContain("12 Stunden haben noch kein sicheres Projekt"); expect(t).toContain("Im Wochenplan klären");
  });
  it("les candidats seulement avec le droit « Projekte »", () => {
    expect(text(<Zuordnung d={d} rechte={ALLE} oeffnen={nichts} start="mehrdeutig" />)).toContain("Möglich: Projekt X · Los 1 oder Projekt Y");
    const ohne = text(<Zuordnung d={d} rechte={["plan"]} oeffnen={nichts} start="mehrdeutig" />);
    expect(ohne).toContain("2 Projekte möglich"); expect(ohne).not.toContain("Projekt X");
  });
  it("non lu → null, jamais 0", () => { expect(zuordnungBild(null)).toBeNull(); expect(zuordnungBild({ projekte: null })).toBeNull(); });
});

describe("Material : ce qui est vraiment libre (7.8)", () => {
  const artikel = [{ id: "f", name: "Funkgerät", imLager: 2, jeBaustelle: { "Muster A": 2 } }, { id: "l", name: "Leuchte", imLager: 1, jeBaustelle: {} }, { id: "u", name: "Horn", imLager: null, jeBaustelle: {} }];
  const R = (artikelId, menge, baustelle, tag) => ({ artikelId, menge, baustelle, tag });
  const d = materialBild({ artikel, reservierungen: [R("f", 2, "muster a", "2026-12-23"), R("l", 3, "Muster B", "2026-12-24"), R("l", 1, "Muster B", "2026-12-23"), R("u", 1, "Muster B", "2026-12-24")] });
  it("2 pièces déjà sur A pour A : les 2 du Lager restent libres ; le jour le plus tendu décide", () => {
    expect(d.find((a) => a.id === "f")).toMatchObject({ geplant: 2, schonDort: 2, ausLager: 0, frei: 2, fehlt: 0 });
    expect(d[0]).toMatchObject({ id: "l", tag: "2026-12-24", ausLager: 3, frei: 0, fehlt: 2 });
    expect(d.find((a) => a.id === "u")).toMatchObject({ lager: null, frei: null, fehlt: null });
  });
  it("se lit : ce qui manque, ce qui est libre, « nicht gelesen »", () => {
    const t = text(<Material d={d} rechte={ALLE} oeffnen={nichts} start="f" />);
    expect(t).toContain("1 Artikel reicht nicht."); expect(t).toContain("2 zu wenig"); expect(t).toContain("2 frei"); expect(t).toContain("Bestand nicht gelesen");
    expect(t).toContain("Engster Tag: 23.12.2026. Gebraucht 2, davon 2 schon auf der Baustelle, 0 noch aus dem Lager.");
  });
  it("non lu → null ; aucun besoin → dit", () => { expect(materialBild(null)).toBeNull(); expect(text(<Material d={[]} rechte={ALLE} oeffnen={nichts} />)).toContain("braucht ab heute kein Material"); });
});

describe("Projekte : une cause, sa portée (4.2)", () => {
  const u = [{ id: "lv-ursache:p1:l1", name: "Projekt X · Los 1", grund: "Eine Ursache · 3 Alarme zusammengeführt (Abrechnung, Verbrauch)", betroffen: ["Projekt X · Los 1"] }, { id: "lv-ursache:p2:l9", name: "Projekt Y · Los 9", grund: "Eine Ursache · 1 Alarm (…)", betroffen: [] }];
  const karte = new Map([["p2:l9", { schichten: 5, minuten: 2400, ohneZeit: 0, unklar: 1, von: "2026-12-23", bis: "2026-12-30" }]]);
  it("la portée la plus lourde d'abord ; plan non lu → dit, pas 0", () => {
    const d = lvBild(u, karte);
    expect(d.map((x) => [x.name, x.alarme, x.schichten, x.stunden])).toEqual([["Projekt Y · Los 9", 1, 5, 40], ["Projekt X · Los 1", 3, 0, 0]]);
    const t = text(<Projekte d={d} rechte={ALLE} oeffnen={nichts} start="lv-ursache:p2:l9" />);
    expect(t).toContain("4 Alarme, 2 Ursachen."); expect(t).toContain("5 Schichten, 40 Std."); expect(t).toContain("vom 23.12.2026 bis 30.12.2026");
    expect(text(<Projekte d={lvBild(u, null)} rechte={ALLE} oeffnen={nichts} />)).toContain("Schichten nicht gelesen");
    expect(lvBild(null, karte)).toBeNull();
  });
});

describe("Kommunikation et Gedächtnis (4.1, 15.2, 1.3)", () => {
  it("la règle dit si elle est allumée ; les cinq réponses", () => {
    expect(text(<Erinnerung an />)).toContain("Regel des Servers eingeschaltet"); expect(text(<Erinnerung an={false} />)).toContain("Regel des Servers ausgeschaltet");
    expect(html(<Erinnerung an />).match(/data-reste-antwort=/g)).toHaveLength(ANTWORTEN.length);
  });
  it("tôt contre tard, sur le vrai moteur", () => {
    const jetzt = berlinMinuten("2026-12-22", "12:00"), F = (id, datum) => ({ id, datum, abfahrtZeit: "21:00", status: "Bestätigt", fahrzeugArt: "dienst", startQuelle: "unterkunft", ts: "" });
    const e = (ref, aktion, ts) => ({ ref, aktion, ts, nachher: "" });
    const n = nachtBild(nachtAbfahrtEcht({ fahrten: [F("a", "2026-12-10"), F("b", "2026-12-11")], ereignisse: [e("a", "bestaetigt", "2026-12-08T10:00:00Z"), e("b", "bestaetigt", "2026-12-11T10:00:00Z"), e("b", "geaendert", "2026-12-11T15:00:00Z")] }, jetzt));
    expect([n.frueh, n.spaet]).toEqual([{ ohne: 1, alle: 1 }, { ohne: 0, alle: 1 }]);
    const t = text(<Gedaechtnis d={{ nacht: n, monat: { urteil: "nur_verlagert", zeilen: ["Problem-Schichten: 3 vorher, 3 nachher"], zeitraum: "z" } }} />);
    expect(t).toContain("1 von 1 ohne späte Änderung"); expect(t).toContain("Nur verlagert");
    expect(t).not.toContain("fehlen noch");
    expect(text(<Gedaechtnis d={{ nacht: { ...n, spaet: { ohne: 0, alle: 0 } }, monat: { urteil: "nicht_gemessen", zeilen: [], zeitraum: "z" } }} />)).toContain("fehlen noch abgeschlossene Nachtfahrten");
    expect(nachtBild(null)).toBeNull();
    expect(text(<Gedaechtnis d={{ nacht: null, monat: { urteil: "nicht_gemessen", zeilen: [], zeitraum: "z" } }} />)).toContain("Fahrten: nicht gelesen.");
  });
});

describe("règles d'écran", () => {
  it("pas de liste déroulante, pas de px sauf 1px, aucun nom de clé à l'écran, aucune écriture", () => {
    const vue = readFileSync(resolve(HOST, "ResteOrt1222.jsx"), "utf8"), lu = readFileSync(resolve(HOST, "resteLesen1222.js"), "utf8");
    expect(vue).not.toMatch(/<select/); expect((vue.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(lu).not.toMatch(/\bsSet\b|\.insert\(|\.update\(|\.upsert\(|\.delete\(/);
    for (const x of [<Erinnerung key="e" an />, <ResteOrt key="r" teil="erinnerung" profil="chefin" />]) expect(text(x)).not.toMatch(/concept:|planspiel:|state:|§/);
  });
});
