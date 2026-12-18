// PLANSPIEL-3 · 18.12.2026 — banc du lecteur d'intérieur BAUSTELLE (lesen/innen/baustelle.js).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { lesenInnenBaustelle, NICHT_GELESEN, INNEN_BAUSTELLE_SCHALTER } from "../baustelle.js";
import { BUERO } from "../../signale.js";

const Q = {
  baustellen: [{ id: "b1", name: "BS Nord", adresse: "Bahnhofstraße 1" }, { id: "b2", name: "BS Leer" }],
  mitarbeiter: [{ id: "m2", name: "Bert Beispiel" }, { id: "m1", name: "Anna Muster" }],
  schichten: [
    { baustelle: "b1", datum: "2026-12-15", von: "6:00", bis: "14:30", kasten: 3, ma: "m1", lohn: 12 },
    { baustelle: "b1", datum: "2026-12-15", kasten: 3, ma: "m2", abwesend: true, grund: "Krankheit" },
    { baustelle: "b1", datum: "2026-12-14", von: "07:00", bis: "15:00", kasten: 3, ma: "m2" },
    { baustelle: "b1", datum: "2026-12-22", kasten: 3, ma: "m1" },
  ],
  material: [
    { baustelle: "b1", datum: "2026-12-15", kasten: 3, artikel: "a7", text: "Schotter roh", menge: 2, einheit: "t", preis: 99 },
    { baustelle: "b1", datum: "2026-12-15", kasten: 3, text: "Kabelbinder", menge: "50" },
  ],
  lager: [{ id: "a7", name: "Schotter 0/32" }],
  fahrzeuge: [{ baustelle: "b1", datum: "2026-12-15", kasten: 3, fahrzeug: "F-XY 12" }],
  unterkunft: [{ ma: "m1", baustelle: "b1", von: "2026-12-13", bis: "2026-12-19", ort: "Pension A in Kassel" }],
  tagesberichte: [{ baustelle: "b1", datum: "2026-12-15", status: "eingereicht" }],
  ln: [{ baustelle: "b1", datum: "2026-12-16", status: "geprueft" }, { baustelle: "b1", datum: "2026-12-01", status: "geprueft" }],
  signale: [{ baustelle: "b1", id: "ln_fehlt", name: "LN fehlt", datum: "2026-12-16" }, { baustelle: "b2", id: "x", name: "anderes" }],
  dossiers: { ketten: [{ kette: { id: "k1", kontext: { baustelle: "b1", folge: { modell: { id: "d2_baustellenende", name: "Baustellenende" } } } },
    lage: [{ nr: 1, titel: "Material zurück", stand: "offen", aufgabe: { deadline: "2026-12-17" } }] }] },
};
const OPT = { heute: "2026-12-18", ziel: "b1" };

describe("contrat et KW de heute", () => {
  it("forme du contrat ; Schichten de la KW 51 avec heures, Kasten, MA, matériel, véhicules", () => {
    expect(INNEN_BAUSTELLE_SCHALTER).toBe("planspiel:innen_baustelle_1218");
    const r = lesenInnenBaustelle(Q, { ...OPT, profil: "chefin", namen: true });
    for (const k of ["domaene", "titel", "stand", "objekte", "links", "ablaeufe", "signale", "gesten", "nichtGelesen"]) expect(r).toHaveProperty(k);
    expect(r.domaene).toBe("baustelle");
    expect(r.titel).toBe("BS Nord");
    expect(r.kw).toBe("2026-W51");
    expect(r.objekte.adresse).toBe("Bahnhofstraße 1");
    const [s14, s15] = r.objekte.schichten;
    expect(s14).toMatchObject({ datum: "2026-12-14", kasten: 3, von: "07:00", bis: "15:00", mitarbeiter: [{ anzeige: "Bert Beispiel" }] });
    expect(s15.von).toBe("06:00");
    expect(s15.mitarbeiter).toEqual([{ anzeige: "Anna Muster" }, { anzeige: "Bert Beispiel", abwesend: true, text: "abwesend" }]);
    expect(s15.material).toEqual([{ name: "Schotter 0/32", ausLager: true, menge: 2, einheit: "t" }, { name: "Kabelbinder", ausLager: false, menge: 50, einheit: null }]);
    expect(s15.fahrzeuge).toEqual(["F-XY 12"]);
    expect(s15.link).toBe("/?ort=" + encodeURIComponent("/plan/kw51-2026/kasten-3"));
    expect(r.links[0].link).toBe("/?ort=" + encodeURIComponent("/plan/kw51-2026"));
    expect(r.objekte.tagesberichte).toHaveLength(1);
    expect(r.objekte.ln).toEqual([{ datum: "2026-12-16", status: "geprueft" }]);
    expect(r.objekte.unterkunft).toEqual([{ anzeige: "Anna Muster", von: "2026-12-13", bis: "2026-12-19", belegt: true }]);
    expect(r.signale).toEqual([{ id: "ln_fehlt", name: "LN fehlt", datum: "2026-12-16" }]);
    expect(r.ablaeufe).toEqual([{ ketteId: "k1", name: "Baustellenende", schritt: "Material zurück", frist: "2026-12-17", fertig: 0, gesamt: 1 }]);
    expect(r.gesten).toEqual([]);
  });
  it("heute en KW 52 → autre lecture", () => {
    const r = lesenInnenBaustelle(Q, { heute: "2026-12-22", ziel: "b1", profil: "einsatzleiter" });
    expect(r.objekte.schichten).toHaveLength(1);
    expect(r.objekte.schichten[0].mitarbeiter).toEqual([{ anzeige: "Anna Muster" }]);
  });
  it("Baustelle sans Schicht dans la KW : intérieur vide mais réel", () => {
    const r = lesenInnenBaustelle(Q, { ...OPT, ziel: "b2", profil: "einsatzleiter" });
    expect(r.verweigert).toBeUndefined();
    expect(r.objekte.schichten).toEqual([]);
    expect(r.stand.leer).toBe(true);
    expect(r.stand.satz).toBe("Keine Schicht in KW 51.");
    expect(r.signale).toEqual([{ id: "x", name: "anderes", datum: null }]);
  });
  it("sources absentes : « nicht gelesen », jamais 0", () => {
    const r = lesenInnenBaustelle({}, { ...OPT, profil: "chefin" });
    expect(r.titel).toBe("Baustelle");
    for (const k of ["schichten", "unterkunft", "tagesberichte", "ln", "adresse"]) expect(r.objekte[k], k).toBe(NICHT_GELESEN);
    expect(r.signale).toBe(NICHT_GELESEN);
    expect(r.ablaeufe).toBe(NICHT_GELESEN);
    expect(r.stand.zahlen.mitarbeiter).toBe(NICHT_GELESEN);
    expect(r.stand.leer).toBe(false);
    const o = lesenInnenBaustelle(Q, { ziel: "b1", profil: "chefin" });
    expect(o.kw).toBe(NICHT_GELESEN);
  });
});

describe("droits, noms, vie privée", () => {
  it("bureau oui ; Mitarbeiter seulement avec une Schicht dans la KW ; rechte restreint", () => {
    expect(lesenInnenBaustelle(Q, { ...OPT, profil: "material" }).verweigert).toBeUndefined();
    const m = lesenInnenBaustelle(Q, { ...OPT, profil: "mitarbeiter", selbst: "m1" });
    expect(m.verweigert).toBeUndefined();
    expect(m.objekte.schichten[1].mitarbeiter[0].anzeige).toBe("Du");
    expect(lesenInnenBaustelle(Q, { ...OPT, ziel: "b2", profil: "mitarbeiter", selbst: "m1" })).toMatchObject({ verweigert: true });
    expect(lesenInnenBaustelle(Q, { ...OPT, profil: "mitarbeiter" })).toMatchObject({ verweigert: true });
    expect(lesenInnenBaustelle(Q, { ...OPT, profil: "gast" })).toMatchObject({ verweigert: true });
    expect(lesenInnenBaustelle(Q, { ...OPT, profil: "chefin", rechte: { innen: false } })).toMatchObject({ verweigert: true });
    expect(lesenInnenBaustelle(Q, { heute: "2026-12-18", profil: "chefin" })).toMatchObject({ verweigert: true });
  });
  it("noms (règle de la Chefin 18.12 19:23) : tout le bureau les voit ; namen:false les retire ; un MA jamais", () => {
    for (const p of BUERO) {
      const r = lesenInnenBaustelle(Q, { ...OPT, profil: p });
      expect(r.objekte.schichten[1].mitarbeiter.map((m) => m.anzeige), p).toEqual(["Anna Muster", "Bert Beispiel"]);
    }
    const s = JSON.stringify(lesenInnenBaustelle(Q, { ...OPT, profil: "einsatzleiter", namen: false }));
    expect(s).not.toMatch(/Anna|Bert|Muster|Beispiel|"m1"|"m2"/);
    const m = lesenInnenBaustelle(Q, { ...OPT, profil: "mitarbeiter", selbst: "m1", namen: true });
    expect(m.objekte.schichten[1].mitarbeiter.map((x) => x.anzeige)).toEqual(["Du", "Mitarbeiter 2"]);
    expect(JSON.stringify(m)).not.toMatch(/Anna|Bert|Muster|Beispiel/);
  });
  it("aucun motif, prix, montant, ville de MA, champ inconnu", () => {
    for (const p of ["chefin", "einsatzleiter", "material"]) {
      const s = JSON.stringify(lesenInnenBaustelle(Q, { ...OPT, profil: p, namen: true }));
      expect(s, p).not.toMatch(/Krankheit|grund|preis|"lohn"|Pension|Kassel|rang|score/i);
    }
  });
  it("source pure", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../baustelle.js"), "utf8");
    for (const i of [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])) expect(i).not.toMatch(/react|supabase|backendFlag|(^|\/)lohn|AbwesenheitenView|vertretungQuelle|woche\.js/i);
    expect(src).not.toMatch(/\bfetch\(|localStorage|new Date\(\)|Date\.now\(/);
  });
});
