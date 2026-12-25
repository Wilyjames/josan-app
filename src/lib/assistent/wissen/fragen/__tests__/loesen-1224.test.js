// WILY ET LE REGISTRE DES SOLUTIONS (zwilling:loest_alles_1224, 24.12.2026) : une réponse → la cause et exactement les lignes montrées, avec l'identifiant du moteur. Noms INVENTÉS.
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = {};
vi.mock("../../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { FRAGE_URSACHE, loesenFuer } from "../loesen1224.js";
import { loesungFuer } from "../loesung1224.js";
import { ding, tagDing } from "../werkzeug.js";
import { LESER } from "../leser/index.js";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";
import { mitMaterial } from "./welt-material.js";
import { unterwegs } from "../../../../../modules/assistent/unterwegs.js";
import { loesungenFuer, knoepfeFuer } from "../../../../zwilling/loesen/register.js";
import { LOEST_SCHALTER, URSACHEN } from "../../../../zwilling/loesen/vertrag.js";

/** Dieselbe Welt, mit Material im Plan und mit Adressen, die ein Bett nötig machen. */
const volle = () => { const w = mitMaterial(welt()), sd = w.data.stammdaten; sd.mitarbeiter = sd.mitarbeiter.map((m) => ({ ...m, start: "Übungsallee 1, 10115 Berlin" })); sd.baustellenAdr = { "Bahnhof Muster": "Musterweg 1, 80331 München", "Gleis Beispiel": "Beispielweg 2, 80331 München" }; return w; };
const z = (id, name, wer) => ({ text: `${name}: x`, ...ding(id, name, wer) }), EL = { drole: "einsatzleiter" };
beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein", [LOEST_SCHALTER]: "an" }); schalterLeserSetzen(() => KARTE); });

describe("Wily et le registre", () => {
  it("chaque question a une cause du registre et un lecteur", () => { for (const [q, u] of Object.entries(FRAGE_URSACHE)) expect([q, !!LESER[q], u in URSACHEN]).toEqual([q, true, true]); });
  it("exactement les lignes montrées qui ont un identifiant, une fois ; les mêmes mots que le registre", () => {
    const zeilen = [z("mitarbeiter:m1", "Alba Testmann", { id: "m1", name: "Alba Testmann" }), z("mitarbeiter:m2", "Joris Probe", { id: "m2", name: "Joris Probe" }), z("mitarbeiter:m1", "Alba Testmann", { id: "m1", name: "Alba Testmann" }), { text: "Gesa Muster: x (abgelehnt)" }];
    const r = loesenFuer("plan-f4", { gemessen: true, zeilen }, EL); expect(r.dinge.map((d) => d.id)).toEqual(["mitarbeiter:m1", "mitarbeiter:m2"]);
    const k = knoepfeFuer("zusage", r.dinge, EL).knoepfe[0]; expect(r.haupt).toEqual({ id: k.id, knopf: k.knopf, wirkung: k.wirkung }); expect(k.knopf).toBe("2 Personen jetzt erinnern");
  });
  it("clé éteinte, rien lu, aucune ligne, ou seulement « Aufgabe an … » : null, l'ancien bouton reste", () => {
    const a = { gemessen: true, zeilen: [z("mitarbeiter:m1", "Alba Testmann")] }; expect(loesenFuer("plan-f4", { ...a, gemessen: false }, EL)).toBe(null); expect(loesenFuer("plan-f4", { gemessen: true, zeilen: [{ text: "x" }] }, EL)).toBe(null); expect(loesenFuer("koo-f3", a, EL)).toBe(null); expect(loesenFuer("plan-f4", a, null)).toBe(null);
    for (const [q, u] of Object.entries(FRAGE_URSACHE)) { const l = loesungenFuer(u, [{ id: "unbekannt:1" }], EL); if (l.every((x) => x.loesung.aufgabe)) expect([q, loesenFuer(q, { gemessen: true, zeilen: [z("unbekannt:1", "x")] }, EL)]).toEqual([q, null]); }
    KARTE[LOEST_SCHALTER] = "aus"; expect(loesenFuer("plan-f4", a, EL)).toBe(null);
  });
  it("le secours reste : `text` et `satz` sont ceux d'avant, `loesen` s'ajoute", () => {
    KARTE["josan:loesung_knopf_1224"] = "an"; const a = { gemessen: true, kopf: "1 Zusage fehlt.", zeilen: [z("mitarbeiter:m1", "Alba Testmann", { id: "m1", name: "Alba Testmann" })] }, mit = loesungFuer("plan-f4", a, { kontext: EL });
    KARTE[LOEST_SCHALTER] = "aus"; const ohne = loesungFuer("plan-f4", a, { kontext: EL }); expect(ohne.text).toBe("Ja, Alba Testmann erinnern"); const { loesen, ...rest } = mit; expect(rest).toEqual(ohne); expect(loesen.ursache).toBe("zusage");
  });
  it("un jour du Wochenplan : le lundi, la case, le jour", () => { expect(tagDing("schicht", "2026-12-27", 3)).toBe("schicht:2026-12-21:3-6"); expect(tagDing("ln", "2026-12-21", 0)).toBe("ln:2026-12-21:0-0"); expect(tagDing("ln", "", 0)).toBe(""); expect(tagDing("ln", "2026-12-21", undefined)).toBe(""); });
  it("les vrais lecteurs posent l'identifiant du moteur sur leurs lignes, à la forme que le registre lit", () => {
    const FORM = { "plan-f4": /^mitarbeiter:.+/, "plan-f6": /^schicht:\d{4}-\d\d-\d\d:\d+-\d$/, "ln-f1": /^ln:\d{4}-\d\d-\d\d:\d+-\d$/, "fuel-f1": /^anfrage:.+/, "fuel-f2": /^anfrage:.+/, "wi-f4": /^kosten:.+/, "wi-f10": /^rechnung:.+/, "wi-f11": /^baustelle:.+/, "pers-f1": /^dokument:.+/, "pers-f6": /^(?:abwesenheit|antrag):.+/,
      "fz-f2": /^fahrzeug:.+/, "fz-f3": /^fahrzeug:.+/, "fz-f4": /^schein:.+/, "fz-f7": /^panne:.+/, "mat-f2": /^draussen:[^:]+:.+/, "mat-f3": /^bedarf:[^|]+\|.+/, "mat-f5": /^nichterhalten:.+/, "mat-f7": /^artikel:.+/, "lohn-f4": /^schicht:\d{4}-\d\d-\d\d:\d+-\d$/, "lohn-f12": /^klaerung:.+/, "unt-f1": /^bedarf:[^:|]+:.+/, "fg-f2": /^ohnefahrt:\d{4}-\d\d-\d\d:.+/ };
    const aus = {}; for (const id of Object.keys(FRAGE_URSACHE)) { const a = fragenStellen(`⇢${id}`, { drole: "chefin", person: { name: "Muster Chefin" } }, volle()), l = ((a && a.antwort && a.antwort.zeilen) || []); aus[id] = [l.length, l.filter((r) => r.ding && FORM[id].test(r.ding.id)).length, l.filter((r) => r.ding && !FORM[id].test(r.ding.id)).length]; }
    for (const [id, [n, gut, schlecht]] of Object.entries(aus)) expect([id, schlecht, n === 0 || gut > 0]).toEqual([id, 0, true]);
  });
  it("Fahrzeuge, Material, Tankgeld, Lohn, Bett, Fahrt : le bouton principal répond à ce que la ligne dit, « Ja » ne dit jamais à l'aveugle « Ist wieder fahrbereit »", () => {
    KARTE["josan:loesung_knopf_1224"] = "an"; const aus = {}; for (const id of ["fz-f2", "fz-f3", "fz-f4", "fz-f7", "mat-f2", "mat-f3", "mat-f5", "mat-f7", "fuel-f1", "lohn-f4", "lohn-f12", "unt-f1", "fg-f2"]) { const a = fragenStellen(`⇢${id}`, { drole: "chefin", person: { name: "Muster Chefin" } }, volle()).antwort, l = loesenFuer(id, a, { drole: "chefin" }); aus[id] = l && [knoepfeFuer(l.ursache, l.dinge, { drole: "chefin" }).knoepfe[0].id, !!l.haupt]; }
    expect(aus).toEqual({ "fuel-f1": ["pruefen-tankgeld-freigeben", true], "fz-f2": ["uebernahme-erinnern", true], "fz-f3": ["termin-tuev-aufgabe", true], "fz-f4": ["termin-schein-fragen", true], "fz-f7": ["fahrzeug-bereit", false], "mat-f2": ["rueckgabe-erinnern", true], "mat-f3": ["material-bestellen", true], "mat-f5": ["material-geben", true], "mat-f7": ["bestand-bestellen", true], "lohn-f4": ["stunden-anfordern", true], "lohn-f12": ["lohn-klaerung-fragen", true], "unt-f1": ["bett-buchen", false], "fg-f2": ["fahrt-planen", true] });
  });
  it("une liste coupée le dit : l'appui ne vaut que pour les lignes montrées", () => {
    const r = [z("mitarbeiter:m1", "Alba Testmann")]; expect(loesenFuer("plan-f4", { gemessen: true, zeilen: r }, EL).nurGezeigt).toBe(undefined); expect(loesenFuer("plan-f4", { gemessen: true, zeilen: [...r, { text: "… und 10 weitere" }] }, EL)).toMatchObject({ nurGezeigt: true, dinge: [{ id: "mitarbeiter:m1" }] });
  });
  it("« Ja » appuie sur le bouton principal du registre, « Nein » ne fait rien ; une valeur à donner : Wily le dit", () => {
    const f = { art: "antwort", nachfrage: true, vorschlaege: [{ text: "Ja, erinnern", frage: "Erinnere alle" }], loesen: { ursache: "zusage", dinge: [{ id: "mitarbeiter:m1" }], haupt: { id: "zusage-erinnern", knopf: "x", wirkung: "y" } } }, sag = (t, g = f) => unterwegs(t, { kontext: EL, welt: null, faden: [{ id: "a", f: g }] });
    for (const t of ["Ja", "Mach das"]) expect([t, sag(t).loesen.f.loesen.haupt.id]).toEqual([t, "zusage-erinnern"]); expect(sag("Nein").f.saetze[0].text).toBe("Gut, ich mache nichts."); expect(sag("Ja", { ...f, loesen: { ...f.loesen, haupt: null } }).f.saetze[0].text).toMatch(/noch eine Angabe/); expect(sag("Ja", { ...f, loesen: { ...f.loesen, haupt: null, tippen: true } }).f.saetze[0].text).toMatch(/bestätigst du bitte selbst/); KARTE[LOEST_SCHALTER] = "aus"; expect(sag("Ja").satz).toBe("Erinnere alle");
  });
});
