// S3-PROFILE (23.12.2026) — le matin et le soir de chaque profil : droits, trois états, un seul chiffre.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { profilTag, zeileRechnen, berlinStunde } from "../tag.js";
import { PROFIL_FICHE, FICHE_PROFILE } from "../fiche.js";
import { RECHNER } from "../rechner.js";
import { ohneTote } from "../quellen.js";
import { ProfilTagAnsicht } from "../ProfilTag.jsx";
import { DROLE_LABEL, ansichtenVon } from "../../../../lib/roles.js";
import { regelVon } from "../../../../lib/entscheidungen.js";
import { SMART_KATALOG } from "../../../../lib/smart/katalog.js";
import { lageFuer } from "../../../../lib/smart/lage.js";
import { WELT } from "../../../../__tests__/smart-mass/_welt.js";
import { maAbend } from "../maAbend.js";
import { MaAbendAnsicht } from "../MaAbend.jsx";
import { roh, MORGEN, ABEND } from "./_welt.js";

const BUERO = Object.keys(DROLE_LABEL);
const f = { heute: "2026-12-23", tag: "2026-12-23", jetzt: MORGEN };
const morgen = { ...f, tag: "2026-12-24" };
const voll = (p, jetzt = MORGEN, extra = {}) => { const welt = { ...WELT, jetzt: jetzt.toISOString() };
  return profilTag(p, { ...roh, welt, kompass: lageFuer(p, welt, { jetzt: jetzt.toISOString(), erlaubt: ansichtenVon(p) }).kompass, auftraege: [], ...extra }, { jetzt, erlaubt: ansichtenVon(p) }); };
const html = (t) => renderToStaticMarkup(createElement(ProfilTagAnsicht, { t, onGehZu: () => {}, onAuftrag: () => {} }));

describe("les seize fiches", () => {
  it("seize profils, et chaque nom qu'elles citent existe", () => {
    expect([...FICHE_PROFILE].sort()).toEqual([...BUERO, "mitarbeiter"].sort());
    const kat = new Set(SMART_KATALOG.map((e) => e.id));
    for (const p of FICHE_PROFILE) {
      expect(PROFIL_FICHE[p].auftraege, p).toHaveLength(3);
      for (const a of PROFIL_FICHE[p].auftraege) expect(kat.has(a), `${p} ${a}`).toBe(true);
      for (const z of [...PROFIL_FICHE[p].morgen, ...PROFIL_FICHE[p].abend]) {
        if (z.regeln) for (const r of z.regeln) expect(regelVon(r), `${p} ${r}`).toBeTruthy(); else expect(RECHNER[z.rechner], `${p} ${z.id}`).toBeTypeOf("function");
        if (z.sicht && p !== "mitarbeiter") expect(ansichtenVon(p), `${p} n'ouvre pas ${z.sicht} (${z.id})`).toContain(z.sicht);
      }
    }
  });
  it.each(BUERO)("%s : matin et soir se montrent, trois ordres à toucher", (p) => {
    for (const j of [MORGEN, ABEND]) { const t = voll(p, j); const h = html(t);
      expect(t.zeilen.length, p).toBeGreaterThan(0); expect(h).toContain('data-anker="profil.tag"');
      expect(h).not.toMatch(/undefined|NaN|\[object|null/); expect(t.auftraege.length, `${p} ordres`).toBe(3); }
    expect(voll(p, ABEND).phase).toBe("abend"); expect(html(voll(p, ABEND))).toContain("Heute erledigt");
  });
  it.each(BUERO)("%s : rien de lu = « nicht gelesen », aucun zéro, jamais « rien à faire »", (p) => {
    const t = profilTag(p, { kompass: { gelesen: false }, welt: null }, { jetzt: MORGEN, erlaubt: ansichtenVon(p) });
    expect(t.zeilen.every((z) => z.art === "nicht" && z.zahl === null), JSON.stringify(t.zeilen.filter((z) => z.art !== "nicht"))).toBe(true);
    const h = html(t); expect(h).toContain("profil.tag.nicht-gelesen"); expect(h).not.toContain("profil.tag.nichts"); expect(h).not.toMatch(/pt-n/);
  });
});

describe("les calculs du jour", () => {
  const r = (n, k = roh, ff = f) => RECHNER[n](k, ff);
  it("plan", () => {
    expect(r("postenOffen").punkte).toEqual(["200 SiPo · Musterstadt Nord · Do 24.12. · 06:00-14:00"]);
    expect(r("ruheZuKurz").zahl).toBe(2);
    expect(r("ohneUhrzeit").punkte).toEqual(["Probedorf · Do 24.12. · 1 Person"]);
    expect(r("einsatzAm").zahl).toBe(2);
  });
  it("Fuhrpark, Unterkunft, Fahrten", () => {
    expect(r("fahrzeugeFrei").punkte).toEqual(["XX-B 2"]);
    expect(r("fahrzeugDoppelt").punkte).toEqual(["XX-A 1 · Ada Beispiel und Bo Muster"]);
    expect(r("bettenFrei").zahl).toBe(3);
    expect(r("bettenWechsel", roh, morgen).punkte).toEqual(["Ada Beispiel zieht aus · Haus Probe"]);
    expect(r("abfahrten", roh, morgen).punkte[0]).toBe("04:45 · Musterstadt Nord · Fahrer Ada Beispiel · 1 Person");
    expect(r("ohnePlatz", roh, morgen).punkte).toEqual(["Probedorf · Cem Vorlage"]);
    expect(r("ohnePlatz").punkte).toEqual(["Musterstadt Nord · Ada Beispiel, Bo Muster", "Probedorf · Ada Beispiel"]);
  });
  it("Kraftstoff, Personen, Aufgaben, Projekte", () => {
    expect(r("tankEilig").punkte).toEqual(["Bo Muster · Do 24.12."]);
    expect(r("antraegeOffen").punkte).toEqual(["Cem Vorlage · ab Di 29.12."]);
    expect(r("neueLeute").punkte).toEqual(["Bo Muster · Eintritt Mo 28.12."]);
    expect(r("doppelteNamen").zahl).toBe(1);
    expect(r("aufgabenOhneZustaendige").punkte).toEqual(["Schlüssel holen"]);
    expect(r("heuteErledigt", { ...roh, profil: "teamleiter" }).punkte).toEqual(["Bericht lesen"]);
    expect(r("nachtraegeOffen").punkte).toEqual(["Auftrag Muster · Mehr Stunden"]);
    expect(r("losKnapp").punkte).toEqual(["Auftrag Muster · Los 7 · noch 12 % übrig"]);
    expect(r("kostenOffen").zahl).toBe(1);
  });
});

describe("droits et honnêteté", () => {
  it("un écran que le profil n'ouvre pas n'a pas de ligne", () => {
    expect(zeileRechnen(PROFIL_FICHE.einsatzleiter.morgen[0], roh, f, ["ln"])).toBeNull();
  });
  it("un magasin tombé n'est pas un magasin vide", () => {
    const k = ohneTote(roh, (keys) => keys.includes("state:fahrgemeinschaften") || keys.includes("state:projekte"));
    expect(RECHNER.abfahrten(k, morgen)).toBeNull(); expect(RECHNER.losKnapp(k, f)).toBeNull(); expect(RECHNER.bettenFrei(k, f).zahl).toBe(3);
  });
  it("des montants cachés ne font pas « aucun compte en négatif »", () => {
    const k = (betrag) => ({ ...roh, kraftstoff: { anfragen: [], konten: {}, bewegungen: [{ id: "b", maId: "m2", createdAt: "2026-12-01", typ: "auszahlung", betrag }] } });
    expect(RECHNER.saldenOffen(k(null), f)).toBeNull();
    expect(JSON.stringify(RECHNER.saldenOffen(k(50), f))).not.toContain("50");   // le nom, jamais le montant
  });
  it("la liste commune passe devant, avec son endroit exact", () => {
    const t = profilTag("material", { ...roh, welt: WELT, kompass: { gelesen: false } }, { jetzt: MORGEN, erlaubt: ansichtenVon("material"),
      liste: { eintraege: [{ id: "x1", was: "Funkgerät fehlt", wo: "Musterstadt", wann: "heute 14:00", folge: "Schicht startet nicht", dringend: true, ziel: { view: "material" } }], nichtGelesen: ["Lager"] } });
    expect(t.zuerst.id).toBe("x1"); expect(html(t)).toContain("Schicht startet nicht"); expect(t.nichtGelesen).toContain("Lager");
  });
  it("le soir commence à 16 h de Berlin, où que soit l'appareil", () => {
    expect(berlinStunde(new Date("2026-12-23T14:59:00Z"))).toBe(15); expect(berlinStunde(new Date("2026-07-01T14:00:00Z"))).toBe(16);
  });
});

describe("le soir du Mitarbeiter", () => {
  const person = { name: "Ada Beispiel", maId: "" };
  const htmlMa = (a) => renderToStaticMarkup(createElement(MaAbendAnsicht, { a }));
  it("avant 16 h rien ; après : demain, l'heure, le Treffpunkt ou son absence dite", () => {
    expect(maAbend({ data: roh, person, jetzt: MORGEN })).toBeNull();
    const a = maAbend({ data: roh, person, jetzt: ABEND });
    expect(a.schichten.map((s) => s.uhrzeit + s.baustelle)).toEqual(["06:00-14:00Musterstadt Nord"]);
    expect(htmlMa(a)).toContain("noch nicht eingetragen"); expect(htmlMa(a)).not.toContain("alles bereit");
    const w = structuredClone(roh.weeks); w[0].blocks[0].days[3].tp = "Bahnhof Muster, Gleis 1";
    expect(maAbend({ data: { weeks: w }, person, jetzt: ABEND }).schichten[0].treffpunkt).toBe("Bahnhof Muster, Gleis 1");
  });
  it("plan non lu : dit, jamais « keine Schicht »", () => {
    const h = htmlMa(maAbend({ data: null, person, jetzt: ABEND })); expect(h).toContain("nicht gelesen"); expect(h).not.toContain("keine Schicht");
  });
});
