// PLANSPIEL-3 · 18.12.2026 — banc du lecteur d'intérieur MITARBEITER (lesen/innen/mitarbeiter.js).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { lesenInnenMitarbeiter, maSicht, antragArt, NICHT_GELESEN, INNEN_MITARBEITER_SCHALTER } from "../mitarbeiter.js";

const Q = {
  mitarbeiter: [{ id: "m2", name: "Bert Beispiel" }, { id: "m1", name: "Anna Muster" }],
  schichten: [
    { ma: "m1", datum: "2026-12-14", baustelle: "BS Nord", lohn: 99 },
    { ma: "m1", datum: "2026-12-15", abwesend: true, grund: "Krankheit", baustelle: "BS Nord" },
    { ma: "m2", datum: "2026-12-16", baustelle: "BS Süd" },
    { ma: "m2", datum: "2026-12-22", baustelle: "BS West" },
  ],
  antraege: [
    { ma: "m1", art: "Urlaub", status: "offen", von: "2026-12-17", bis: "2026-12-19", grund: "Familie" },
    { ma: "m1", art: "Vorschuss", status: "offen", datum: "2026-12-16", betrag: 500 },
    { ma: "m2", art: "Material", status: "genehmigt", datum: "2026-12-14" },
  ],
  tankanfragen: [{ ma: "m2", datum: "2026-12-15", status: "offen", liter: 40, betrag: 70 }],
  tagesberichte: [{ ma: "m1", datum: "2026-12-14", status: "eingereicht" }],
  ln: [{ ma: "m2", datum: "2026-12-16", status: "geprueft" }],
  unterkunft: [{ ma: "m2", von: "2026-12-10", bis: "2026-12-20", ort: "Pension A", preis: 45 }],
  fahrgemeinschaft: [{ ma: "m1", datum: "2026-12-14", rolle: "fahrer" }],
  nachrichten: [{ ma: "m1", profil: "einsatzleiter", datum: "2026-12-14", richtung: "an", text: "geheim" }, { ma: "m1", profil: "einsatzleiter", datum: "2026-12-15", richtung: "von" }],
  dossiers: { ketten: [{ kette: { id: "k9", kontext: { ma: "m1", folge: { modell: { id: "d3_aufnahme", name: "Aufnahme" } } } },
    lage: [{ nr: 1, titel: "Unterlagen", stand: "erledigt" }, { nr: 2, titel: "Nachweis prüfen", stand: "offen", aufgabe: { deadline: "2026-12-18" } }] }] },
};
const OPT = { kw: "2026-W51", heute: "2026-12-18" };

describe("droits et noms", () => {
  it("Leitung avec `namen` : noms ; sans : « Mitarbeiter n » ; Einsatzleitung jamais de nom", () => {
    expect(INNEN_MITARBEITER_SCHALTER).toBe("planspiel:innen_mitarbeiter_1218");
    const a = lesenInnenMitarbeiter(Q, { ...OPT, profil: "chefin", namen: true });
    expect(a.namenSichtbar).toBe(true);
    expect(a.objekte.map((m) => m.anzeige)).toEqual(["Anna Muster", "Bert Beispiel"]);
    const b = lesenInnenMitarbeiter(Q, { ...OPT, profil: "master" });
    expect(b.objekte.map((m) => m.anzeige)).toEqual(["Mitarbeiter 1", "Mitarbeiter 2"]);
    const c = lesenInnenMitarbeiter(Q, { ...OPT, profil: "einsatzleiter", namen: true });
    expect(c.namenSichtbar).toBe(false);
    const s = JSON.stringify(c);
    expect(s).not.toMatch(/Anna|Bert|Muster|Beispiel|"m1"|"m2"/);
  });
  it("le Mitarbeiter se voit seul ; un autre profil : verweigert", () => {
    const r = lesenInnenMitarbeiter(Q, { ...OPT, profil: "mitarbeiter", selbst: "m2" });
    expect(r.objekte).toHaveLength(1);
    expect(r.objekte[0].anzeige).toBe("Du");
    expect(r.objekte[0].baustellen).toEqual(["BS Süd"]);
    expect(lesenInnenMitarbeiter(Q, { ...OPT, profil: "mitarbeiter" })).toMatchObject({ verweigert: true });
    expect(lesenInnenMitarbeiter(Q, { ...OPT, profil: "kraftstoff" })).toMatchObject({ verweigert: true });
    expect(maSicht("qm")).toBeNull();
  });
});

describe("la KW pilote la lecture", () => {
  it("KW 51 : Schichten, Baustellen, Anträge, Tank, Berichte, LN, Unterkunft, Fahrgemeinschaft, Abläufe", () => {
    const r = lesenInnenMitarbeiter(Q, { ...OPT, profil: "chefin", namen: true });
    const [m1, m2] = r.objekte;
    expect(m1.schichten).toEqual([{ datum: "2026-12-14", baustelle: "BS Nord" }, { datum: "2026-12-15", abwesend: true, text: "abwesend" }]);
    expect(m2.baustellen).toEqual(["BS Süd"]);
    expect(m1.tagesberichte).toHaveLength(1);
    expect(m2.ln).toHaveLength(1);
    expect(m2.kraftstoff).toEqual([{ datum: "2026-12-15", status: "offen" }]);
    expect(m2.unterkunft).toEqual([{ von: "2026-12-10", bis: "2026-12-20", belegt: true }]);
    expect(m1.fahrgemeinschaft).toEqual([{ datum: "2026-12-14", rolle: "fahrer" }]);
    expect(m1.ablaeufe).toEqual([{ ketteId: "k9", name: "Aufnahme", schritt: "Nachweis prüfen", frist: "2026-12-18", fertig: 1, gesamt: 2 }]);
    expect(m1.austausch).toEqual([{ profil: "einsatzleiter", an: 1, von: 1, ueber: [] }, { profil: "fahrgemeinschaft", an: 0, von: 0, ueber: [{ was: "Fahrgemeinschaft", anzahl: 1 }] }]);
    expect(m1.link).toMatch(/^\/\?ort=%2Fbestaetigungen%2Fperson-/);
    expect(m1.planLink).toBe("/?ort=" + encodeURIComponent("/plan/kw51-2026"));
    expect(r.stand.abwesendTage).toBe(1);
    expect(r.domaene).toBe("mitarbeiter");
    expect(r.ablaeufe).toEqual([{ ...m1.ablaeufe[0], bei: "Anna Muster" }]);
    expect(r.links[0].link).toBe(m1.planLink);
    expect(r.gesten).toEqual([]);
  });
  it("la KW se déduit de « heute » (le curseur KW fixe heute)", () => {
    const r = lesenInnenMitarbeiter(Q, { heute: "2026-12-23", profil: "master" });
    expect(r.kw).toBe("2026-W52");
    expect(r.objekte[1].baustellen).toEqual(["BS West"]);
  });
  it("rechte de l'hôte ne fait que restreindre", () => {
    expect(lesenInnenMitarbeiter(Q, { ...OPT, profil: "chefin", rechte: { innen: false } })).toMatchObject({ verweigert: true });
    expect(lesenInnenMitarbeiter(Q, { ...OPT, profil: "qm", rechte: { innen: true } })).toMatchObject({ verweigert: true });
  });
  it("KW 52 : autre semaine, autre lecture", () => {
    const r = lesenInnenMitarbeiter(Q, { kw: "2026-W52", heute: "2026-12-18", profil: "master" });
    expect(r.objekte[1].baustellen).toEqual(["BS West"]);
    expect(r.objekte[0].schichten).toEqual([]);
    expect(r.objekte[0].ablaeufe).toEqual([]);
  });
  it("sources absentes : « nicht gelesen », jamais 0", () => {
    const r = lesenInnenMitarbeiter({ mitarbeiter: Q.mitarbeiter }, { ...OPT, profil: "chefin" });
    const m = r.objekte[0];
    for (const k of ["schichten", "baustellen", "antraege", "kraftstoff", "tagesberichte", "ln", "unterkunft", "fahrgemeinschaft", "austausch", "ablaeufe"]) expect(m[k], k).toBe(NICHT_GELESEN);
    expect(r.stand.zahlen.schichten).toBe(NICHT_GELESEN);
    expect(r.stand.abwesendTage).toBe(NICHT_GELESEN);
    const o = lesenInnenMitarbeiter(Q, { profil: "chefin" });
    expect(o.kw).toBe(NICHT_GELESEN);
    expect(o.nichtGelesen.map((x) => x.id)).toContain("kw");
  });
});

describe("jamais de motif, jamais de paie, liste blanche", () => {
  it("antragArt : absence → Abwesenheit ; paie → ne sort pas", () => {
    expect(antragArt("Urlaub")).toBe("Abwesenheit");
    expect(antragArt("Krankmeldung")).toBe("Abwesenheit");
    expect(antragArt("Vorschuss")).toBeNull();
    expect(antragArt("Lohnfrage")).toBeNull();
    expect(antragArt("Material")).toBe("Material");
    expect(antragArt("Sonstiges")).toBe("Antrag");
  });
  it("aucun motif, montant, texte de message ni champ inconnu ne traverse", () => {
    for (const b of ["chefin", "master", "einsatzleiter", "teamleiter", "verwaltung"]) {
      const s = JSON.stringify(lesenInnenMitarbeiter(Q, { ...OPT, profil: b, namen: true }));
      expect(s, b).not.toMatch(/Krankheit|Urlaub|Familie|Vorschuss|betrag|liter|preis|"lohn"|geheim|grund|Pension/i);
    }
    const r = lesenInnenMitarbeiter(Q, { ...OPT, profil: "chefin", namen: true });
    expect(r.objekte[0].antraege).toEqual([{ art: "Abwesenheit", status: "offen", datum: "2026-12-17" }]);
  });
  it("aucun classement : l'ordre est celui des ids, pas d'un score", () => {
    const r = lesenInnenMitarbeiter(Q, { ...OPT, profil: "chefin", namen: true });
    expect(JSON.stringify(r)).not.toMatch(/rang|score|note|bewertung|platz/i);
  });
  it("source pure : ni react, ni supabase, ni backendFlag, ni paie importée ; pas d'horloge", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../mitarbeiter.js"), "utf8");
    for (const i of [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])) expect(i).not.toMatch(/react|supabase|backendFlag|(^|\/)lohn|AbwesenheitenView|vertretungQuelle|woche\.js/i);
    expect(src).not.toMatch(/\bfetch\(|localStorage|new Date\(\)|Date\.now\(/);
  });
});
