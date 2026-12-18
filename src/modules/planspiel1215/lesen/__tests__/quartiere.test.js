// PLANSPIEL-2 · 18.12.2026 — E5 : banc des quartiers V2 réels (lecteur pur lesen/quartiere.js).
// Jeu FICTIF de V2-RACCORD (v2/anschluss/__tests__/_welt.js : sites A et B, personnes m1 et m2), passé par les VRAIS
// moteurs (anschlussLesen, gesamtRechnen, bueroVerdikte) : verdicts réels, aucune donnée inventée ici.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { anschlussLesen } from "../../../v2/anschluss/lesen.js";
import { gesamtRechnen, bueroVerdikte } from "../../../v2/anschluss/gesamtEcht.js";
import { app, OPT, richter, werkzeuge } from "../../../v2/anschluss/__tests__/_welt.js";
import { lesenQuartiere, QUARTIERE, QUARTIERE_ECHT_SCHALTER } from "../quartiere.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../__tests__/planspiel-1215-garde/_regeln.js";

const HEUTE = "2026-12-14";
const ALLE = ["plan", "fzliste", "unterkunft", "material", "dokumente"];
const MA = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }];
const VP = { von: "2026-12-14", bis: "2026-12-20", funktionen: [{ funktion_id: "f1", name: "Disposition" }], tage: [] };
function lauf(extra = {}, opt = OPT) {
  const s = app({ vertretungsplan: VP, ...extra });
  const a = anschlussLesen(s, opt);
  const { g, pruef } = gesamtRechnen(a, s, { werkzeuge });
  return { a, g, pruef, buero: bueroVerdikte(s, "2026-12-14", "2026-12-14"), von: "2026-12-14", bis: "2026-12-14" };
}
const lies = (L, o = {}) => lesenQuartiere({ lauf: L, mitarbeiter: MA, baustellen: [{ id: "bs-a", name: "A" }] }, { profil: "chefin", heute: HEUTE, rechte: ALLE, ...o });
const quartier = (r, id) => r.quartiere.find((q) => q.id === id);

describe("E5 — quartiers V2 réels", () => {
  const r = lies(lauf());
  it("clé AUS ; six quartiers au format du contrat des intérieurs", () => {
    expect(QUARTIERE_ECHT_SCHALTER).toBe("planspiel:quartiere_echt_1218");
    expect(r.quartiere.map((q) => q.titel)).toEqual(["Woche", "Garage", "Gästehäuser", "Lager", "Rathaus", "Katalog"]);
    for (const q of r.quartiere) for (const k of ["domaene", "titel", "stand", "objekte", "links", "ablaeufe", "signale", "gesten", "nichtGelesen"]) expect(q.innen, `${q.id} ${k}`).toHaveProperty(k);
    expect(r.stand.kw).toBe("2026-W51");
  });
  it("Woche : une fenêtre par Schicht, verdict réel du moteur, état de chaque domaine, équipe et Baustelle", () => {
    const w = quartier(r, "quartier:woche").innen;
    expect(w.objekte.map((o) => o.titel)).toEqual(["Mo 14.12., 22:00–06:00 · A", "Mo 14.12., 22:00–06:00 · B"]);
    const a = w.objekte[0];
    expect(["bereit", "zu bestätigen", "nicht möglich"]).toContain(a.zustand);
    expect(a.werte).toMatchObject({ tag: "2026-12-14", uhrzeit: "22:00–06:00", soll: 1, besetzt: 1, personal: "bereit" });
    expect(a.werte.fahrzeug).toMatch(/^nicht geprüft \(/);
    expect(w.links).toContainEqual({ von: a.id, nach: "baustelle:bs-a", art: "auf_baustelle" });
    expect(w.links).toContainEqual({ von: a.id, nach: "mitarbeiter:m1", art: "eingeteilt" });
    expect(quartier(r, "quartier:woche").zaehler).toEqual({ bereit: expect.any(Number), zu_bestaetigen: expect.any(Number), nicht_moeglich: expect.any(Number), nicht_gelesen: 0 });
  });
  it("Garage, Gästehäuser, Lager, Rathaus, Katalog : objets réels", () => {
    expect(quartier(r, "quartier:garage").innen.objekte).toEqual([expect.objectContaining({ id: "fahrzeug:V1", titel: "V-1", zustand: "frei", werte: { sitze: 5 } })]);
    const h = quartier(r, "quartier:gaestehaeuser").innen.objekte[0];
    expect(h).toMatchObject({ id: "haus:H1", titel: "Haus 1", zustand: "aktiv", werte: { plaetze: 2, belegungen: 0 } });
    expect(quartier(r, "quartier:lager").innen.objekte[0]).toMatchObject({ titel: "Kegel", zustand: "verfügbar", werte: { imLager: 10, defekt: 0, reserviert: 0 } });
    const f = quartier(r, "quartier:rathaus").innen.objekte[0];
    expect(f).toMatchObject({ id: "funktion:f1", titel: "Disposition", werte: { tage: 1 } });
    expect(quartier(r, "quartier:katalog").innen.objekte[0]).toMatchObject({ id: "katalog:k1", zustand: "Stufe 2" });
  });
  it("absence : « nicht verfügbar » (lien), jamais le motif", () => {
    const L = lauf({ verf: { m1: { "2026-12-14": "nein" }, m2: { "2026-12-14": "ja" } }, antraege: [{ id: "x", maId: "m1", typ: "krank", grund: "Grippe GEHEIM" }] });
    const w = quartier(lies(L), "quartier:woche").innen;
    const a = w.objekte.find((o) => o.titel.endsWith("· A"));
    expect(a.zustand).not.toBe("bereit");
    expect(a.werte.nichtVerfuegbar).toBe(1);
    expect(w.links).toContainEqual({ von: a.id, nach: "mitarbeiter:m1", art: "nicht_verfuegbar" });
    expect(JSON.stringify(lies(L))).not.toMatch(/Grippe|GEHEIM|krank|„nein“ erklärt/);
  });
  it("sans juges : Qualifikationen / Abwesenheiten « nicht gelesen », aucun « bereit », « Daten fehlen » écrit", () => {
    const L = lauf({}, { ...OPT, richter: { ...richter, qualifikationFuer: undefined, abwesenheitAm: undefined } });
    const q = quartier(lies(L), "quartier:woche");
    expect(q.innen.objekte.every((o) => o.zustand !== "bereit")).toBe(true);
    expect(q.fehlt).toBe("Daten fehlen: Qualifikationen, Abwesenheiten");
    expect(q.innen.nichtGelesen[0].text).toBe("Woche: Daten fehlen: Qualifikationen, Abwesenheiten.");
  });
  it("source absente : « nicht gelesen », jamais 0 ; sans calcul : rien d'inventé", () => {
    const L = lauf({ fuhrpark: null, unterkuenfte: null, material: null, vertretungsplan: null, katalog: null });
    const r2 = lies(L);
    for (const id of ["quartier:garage", "quartier:gaestehaeuser", "quartier:lager", "quartier:rathaus", "quartier:katalog"]) {
      const q = quartier(r2, id);
      expect(q.innen.objekte, id).toEqual([]);
      expect(q.zaehler, id).toBe(null);
      expect(q.innen.nichtGelesen.length, id).toBe(1);
    }
    const ohne = lesenQuartiere({}, { profil: "chefin", heute: HEUTE, rechte: ALLE });
    expect(ohne.stand.gelesen).toBe(false);
    for (const q of ohne.quartiere) { expect(q.zaehler).toBe(null); expect(q.innen.objekte).toEqual([]); }
  });
  it("droits : chaque quartier selon les écrans du profil ; Katalog = Leitung ; sans droit, aucun contenu", () => {
    const fp = lies(lauf(), { profil: "fuhrpark", rechte: ["fzliste"] });
    expect(fp.quartiere.filter((q) => q.darf).map((q) => q.id)).toEqual(["quartier:garage"]);
    for (const q of fp.quartiere.filter((x) => !x.darf)) expect(q.innen).toEqual({ domaene: q.id, verweigert: true });
    expect(JSON.stringify(fp)).not.toMatch(/Anna|Bert|Disposition|Kegel|Haus 1/);
    expect(lies(lauf(), { rechte: [] }).quartiere.filter((q) => q.darf).map((q) => q.id)).toEqual(["quartier:katalog"]);
    expect(lies(lauf(), { profil: "einsatzleiter", rechte: ["plan"] }).quartiere.find((q) => q.id === "quartier:katalog").darf).toBe(false);
  });
  it("noms : bureau = vrais noms ; Mitarbeiter = « Du » ; jamais dans les objets", () => {
    expect(r.namen).toMatchObject({ "mitarbeiter:m1": "Anna Muster", "mitarbeiter:m2": "Bert Beispiel" });
    const ma = lies(lauf(), { profil: "mitarbeiter", selbst: "m1", rechte: ["plan"] });
    expect(ma.namen).toEqual({ "mitarbeiter:m1": "Du" });
    expect(JSON.stringify(ma)).not.toMatch(/Anna|Bert/);
    const { namen, ...rest } = r;
    expect(JSON.stringify(rest.quartiere.map((q) => q.innen.objekte))).not.toMatch(/Anna|Bert/);
    void namen;
  });
  it("pureté H4 et paie ; déterministe", () => {
    const d = "src/modules/planspiel1215/lesen/quartiere.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelLeserTransitiv(d)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(JSON.stringify(lies(lauf()))).toBe(JSON.stringify(r));
    expect(JSON.stringify(r)).not.toMatch(/lohn|gehalt|vorschuss|stundenlohn/i);
  });
});
