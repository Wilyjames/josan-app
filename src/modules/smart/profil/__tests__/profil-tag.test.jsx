// S3-PROFILE (23.12.2026) — le matin et le soir de chaque profil : droits, trois états, un seul chiffre.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { profilTag, zeileRechnen, berlinStunde } from "../tag.js";
import { PROFIL_FICHE, FICHE_PROFILE } from "../fiche.js";
import { RECHNER, schichtenNach } from "../rechner.js";
import { ohneTote } from "../quellen.js";
import { ProfilTagAnsicht } from "../ProfilTag.jsx";
import { DROLE_LABEL, ansichtenVon } from "../../../../lib/roles.js";
import { regelVon } from "../../../../lib/entscheidungen.js";
import { SMART_KATALOG } from "../../../../lib/smart/katalog.js";
import { lageFuer } from "../../../../lib/smart/lage.js";
import { WELT } from "../../../../__tests__/smart-mass/_welt.js";
import { maAbend, maGeaendert } from "../maAbend.js";
import { MaAbendAnsicht, MaGeaendertAnsicht } from "../MaAbend.jsx";
import { weekEinsaetze } from "../plan.js";
import { schnappschuss, sKey } from "../../../../lib/schichtKern.js";
import { fingerprint } from "../../../../lib/woche.js";
import { wKey } from "../../../bestaetigung/logic.js";
import { roh, MORGEN, ABEND } from "./_welt.js";

const BUERO = Object.keys(DROLE_LABEL);
const f = { heute: "2026-12-23", tag: "2026-12-23", jetzt: MORGEN };
const morgen = { ...f, tag: "2026-12-24" };
const voll = (p, jetzt = MORGEN, extra = {}) => { const welt = { ...WELT, jetzt: jetzt.toISOString() };
  return profilTag(p, { ...roh, welt, kompass: lageFuer(p, welt, { jetzt: jetzt.toISOString(), erlaubt: ansichtenVon(p) }).kompass, auftraege: [], ...extra }, { jetzt, erlaubt: ansichtenVon(p) }); };
const html = (t) => renderToStaticMarkup(createElement(ProfilTagAnsicht, { t, onGehZu: () => {}, onAuftrag: () => {} }));

const knopf = (e) => { if (!e || typeof e !== "object") return null; if (Array.isArray(e)) { for (const x of e) { const k = knopf(x); if (k) return k; } return null; } return e.type === "button" ? e : knopf(e.props && e.props.children); };
const MaGeaendertAnsichtRoh = (p) => { let r = null; const Fang = () => { r = MaGeaendertAnsicht(p); return null; }; renderToStaticMarkup(createElement(Fang)); return r; };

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
  it("LN-Vorlage : le client au plan sans modèle choisi ; le nom ou la fiche suffit ; non lu = null", () => {
    expect(r("kundeOhneVorlage")).toMatchObject({ zahl: 2, punkte: ["Kunde A · 2 Tage im Plan · ab Mi 23.12.", "Kunde B · 2 Tage im Plan · ab Mi 23.12."] });
    expect(r("kundeOhneVorlage", { ...roh, sd: { ...roh.sd, kundenStammdaten: [{ name: "kunde a", lnwTyp: "FWD" }] } }).punkte).toEqual(["Kunde B · 2 Tage im Plan · ab Mi 23.12."]);
    const infra = { ...roh.weeks[0], blocks: [{ ...roh.weeks[0].blocks[0], days: roh.weeks[0].blocks[0].days.map((d) => (d.kunde ? { ...d, kunde: "DB InfraGO AG" } : d)) }] };
    expect(r("kundeOhneVorlage", { ...roh, weeks: [infra] })).toMatchObject({ zahl: 0, ton: "ok" });
    expect(r("kundeOhneVorlage", { ...roh, sd: null })).toBeNull(); expect(r("kundeOhneVorlage", { ...roh, weeks: null })).toBeNull();
  });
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
    const lp = (id, nr, noch) => ({ id, projektNr: nr, lv: [], positionen: [{ nr: "1", kurztext: "Std", mengeLV: noch, preis: 10 }] });
    const eng = r("losKnapp", { ...roh, projekte: { projekte: [{ id: "p", titel: "A", lose: [lp("l1", "7", 100)] }], reg: [], zuordnung: {}, nachtraege: [] } });
    expect(eng.punkte).toEqual(["Auftrag Muster · Los 7 · noch 12 % übrig"]);   // aucun Los en alarme dans le détail : le plus serré de la tuile
    expect(r("losKnapp", { ...roh, lvStand: { ...roh.lvStand, alarmLose: 0 } })).toMatchObject({ zahl: 0, punkte: [] });
    expect(r("kostenOffen").zahl).toBe(1);
  });
});

describe("lot 2 : ce qui manquait au §5", () => {
  const r = (n, k = roh, ff = f) => RECHNER[n](k, ff);
  it("Befunde, candidats, leçons : ce qui est ouvert, rien d'autre", () => {
    expect(r("befundeOffen")).toMatchObject({ punkte: ["Fahrkosten zu hoch · Probedorf · bis So 20.12."], ton: "rot" });
    expect(r("bettenKandidaten").punkte).toEqual(["Ada Beispiel · Musterstadt Nord · ab Do 24.12."]);   // décision reprise = de nouveau ouvert ; passé = parti
    expect(r("lektionen").punkte).toEqual(["Musterstadt Nord · Kunde A will die Uhrzeit auf dem LN", "Probedorf · Zweites Funkgerät"]);
    expect(r("lektionen", { ...roh, profil: "lnb" }).zahl).toBe(1);
  });
  it("matériel de la semaine suivante", () => {
    expect(r("materialNaechsteWoche").zahl).toBe(0);
    const w = structuredClone(roh.weeks[0]); w.monday = "2026-12-28T00:00:00.000Z"; w.blocks[0].mat = [{ name: "Funkgerät", menge: "2", einheit: "Stück", tag: 2 }];
    expect(r("materialNaechsteWoche", { ...roh, weeks: [...roh.weeks, w] }).punkte).toEqual(["Musterstadt Nord · 2 Stück Funkgerät"]);
  });
  it("Kraftstoff : deux Tankgelder pour une Schicht, deux Belege pareils, aucun montant dit", () => {
    const bel = (id, x = {}) => ({ id, dateien: ["d1"], belegBetrag: 77.31, ...x }), a = (id, status, x = {}) => ({ id, status, name: "Bo Muster", maId: "m2", baustelle: "Probedorf", schichtId: "s1", ...x });
    const k = (l) => ({ ...roh, kraftstoff: { anfragen: l, konten: {}, bewegungen: [] } });
    expect(r("tankDoppelt", k([a("1", "ausgezahlt"), a("2", "eingereicht")])).punkte).toEqual(["Bo Muster · Probedorf"]);
    expect(r("tankDoppelt", k([a("1", "ausgezahlt"), a("2", "eingereicht", { schichtId: "s2" })])).zahl).toBe(0);
    const d = r("belegDoppelt", k([a("1", "abgeschlossen", { beleg: bel("b1") }), a("2", "beleg_erhalten", { schichtId: "s2", beleg: bel("b2") })]));
    expect(d.zahl).toBe(1); expect(JSON.stringify(d)).not.toContain("77");
    expect(r("belegDoppelt", k([a("1", "abgeschlossen", { beleg: bel("b1") }), a("2", "beleg_erhalten", { beleg: bel("b2", { dateien: ["d2"] }) })])).zahl).toBe(0);
  });
  it("Kraftstoff : un verbrauch hors du normal est nommé, son montant jamais", () => {
    const a = (id, x) => ({ id, status: "eingereicht", name: "Bo Muster", maId: "m2", baustelle: "Probedorf", betragVorschlag: 20, kmBerechnet: 100, createdAt: "2026-12-22T08:00:00.000Z", ...x }), k = (l) => ({ ...roh, kraftstoff: { anfragen: l, konten: {}, bewegungen: [] } });
    const e = r("tankAuffaellig", k([a("1", { betragVorschlag: 191.37, kmBerechnet: 12 }), a("2", { name: "Cy Probe" }), a("3", { status: "abgelehnt", betragVorschlag: 500, kmBerechnet: 5 })]));
    expect(e.punkte).toEqual(["Bo Muster · Probedorf"]); expect(JSON.stringify(e)).not.toContain("191"); expect(r("tankAuffaellig", k([])).zahl).toBe(0);
  });
  it("Soll/Ist : une part, jamais un montant ; sans LV rien", () => {
    expect(r("sollIst").zahl).toBe(0);
    const p = { id: "p9", titel: "Auftrag LV", lose: [{ id: "l1", projektNr: "7", lv: [], positionen: [{ nr: "1", kurztext: "Std", mengeLV: 100, preis: 10 }] }] };
    const e = r("sollIst", { ...roh, projekte: { projekte: [p], nachtraege: [], reg: [], zuordnung: {} } }); expect(e.punkte).toEqual(["Auftrag LV · Los 7 · noch 100 % übrig"]);
  });
  it("le soir, ce que le métier a fait dans son écran : des comptes, ni nom ni montant", () => {
    const h = "2026-12-23T09:00:00.000Z", g = "2026-12-22T09:00:00.000Z";
    const k = { ...roh, profil: "material", material: { inventar: [], bewegungen: [{ typ: "ausgabe", ts: h, empfaenger: "Bo Muster" }, { typ: "ausgabe", ts: h }, { typ: "rueckgabe", ts: h }, { typ: "ausgabe", ts: g }] } };
    expect(r("tagesWerk", k).punkte).toEqual(["2 Ausgaben eingetragen", "1 Rückgabe eingetragen"]);
    expect(r("tagesWerk", { ...roh, profil: "kraftstoff", kraftstoff: { anfragen: [], bewegungen: [{ typ: "auszahlung", createdAt: h, betrag: 41 }] } }).punkte).toEqual(["1 Tankgeld-Auszahlung eingetragen"]);
    expect(r("tagesWerk", { profil: "fuhrpark" })).toBeNull(); expect(r("tagesWerk", { ...roh, profil: "qm" })).toBeUndefined();
    expect(profilTag("material", { ...k, welt: WELT, kompass: { gelesen: false }, auftraege: [] }, { jetzt: ABEND, erlaubt: ansichtenVon("material") }).erledigt.aufgaben).toContain("2 Ausgaben eingetragen");
  });
  it("Verwaltung : une pièce qui expire avant une Schicht planifiée le dit", () => {
    expect(schichtenNach(roh.weeks, "Ada Beispiel", "2026-12-22")).toBe(3); expect(schichtenNach(roh.weeks, "Ada Beispiel", "2026-12-24")).toBe(0); expect(schichtenNach(undefined, "Ada Beispiel", "2026-12-22")).toBeNull();
    const z = zeileRechnen(PROFIL_FICHE.verwaltung.morgen[1], { ...roh, profil: "verwaltung", heute: f.heute, kompass: { gelesen: true, stumm: [], aufgaben: [{ regel: "nachweis_laeuft_ab", schwere: "orange", frist: "2026-12-23", person: "Ada Beispiel" }] } }, f, ["dokumente"]);
    expect(z.punkte[1]).toContain("1 Schicht danach geplant");
  });
  it("Unterkunft : ce que personne n'a pu juger, avec ce qui manque ; Administrator : depuis hier, par domaine", () => {
    expect(r("bettenUnklar")).toMatchObject({ zahl: 2, punkte: ["Wohnort unbekannt · 2 · Bo Muster, Cem Vorlage"] });
    expect(r("bettenUnklar", { ukLauf: { gelesen: false, bericht: [] } })).toBeNull();
    expect(r("seitGestern").zahl).toBe(3); expect(r("seitGestern").punkte[0]).toMatch(/^Fuhrpark.* · 2$/);
    expect(r("seitGestern", { verlauf: Object.assign([{ domaene: "ln", ts: "2026-12-23T08:00:00.000Z" }], { unvollstaendig: true }) }).mindestens).toBe(true);
  });
  it("pas lu : null pour chacun", () => {
    for (const n of ["bettenUnklar", "seitGestern", "befundeOffen", "bettenKandidaten", "lektionen", "materialNaechsteWoche", "tankDoppelt", "belegDoppelt", "tankAuffaellig", "sollIst"]) expect(r(n, { profil: "x" }), n).toBeNull();
  });
  it("Mitarbeiter : la Schicht changée est nommée ; porte non chargée : rien d'affirmé", () => {
    const person = { name: "Ada Beispiel" }, w = roh.weeks[0], e = weekEinsaetze(w).find((x) => x.name === "Ada Beispiel" && x.tag === 3);
    expect(maGeaendert({ data: roh, person, jetzt: MORGEN, tor: null })).toBeNull();
    const tor = (u, b) => { const snap = { ...schnappschuss(e, w.monday), u, ...(b ? { b } : {}) }; return { conf: {}, conf2: { [wKey(w.tag, e.name)]: { ts: "2026-12-20T08:00:00.000Z", schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-12-20T08:00:00.000Z", v: fingerprint(snap), snap } } } } }; };
    expect(maGeaendert({ data: roh, person, jetzt: MORGEN, tor: tor("06:00-14:00") })).toEqual([]);
    const l = maGeaendert({ data: roh, person, jetzt: MORGEN, tor: tor("08:00-16:00") });
    expect(l).toHaveLength(1); expect(l[0].was[0]).toMatchObject({ alt: "08:00-16:00", neu: "06:00-14:00" });
    expect(maGeaendert({ data: roh, person, jetzt: MORGEN, tor: tor("06:00-14:00", "Altdorf") })[0].was).toEqual([{ feld: expect.any(String), alt: "Altdorf", neu: "Musterstadt Nord" }]);
    const h = renderToStaticMarkup(createElement(MaGeaendertAnsicht, { l })); expect(h).toContain("Do 24.12. · 06:00-14:00 · Musterstadt Nord"); expect(h).toContain("<s>08:00-16:00</s> → <b>06:00-14:00</b>");
    // MA-1 24.12 : la ligne ouvre CETTE Schicht (sa semaine, son bloc, son jour), plus seulement la semaine.
    expect(roh.weeks.map((w) => w.tag)).toContain(l[0].ziel.weekTag); expect([typeof l[0].ziel.block, l[0].ziel.tag]).toEqual(["number", 3]);
    const auf = []; const el = MaGeaendertAnsichtRoh({ l, onPlan: () => auf.push("plan"), onSchicht: (z) => auf.push(z) }); knopf(el).props.onClick(); expect(auf).toEqual([l[0].ziel]);
    knopf(MaGeaendertAnsichtRoh({ l, onPlan: () => auf.push("plan") })).props.onClick(); expect(auf[1]).toBe("plan");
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
  it("la liste commune et la fiche parlent du même sujet : une seule ligne, en tête, avec sa conséquence", () => {
    const e = { id: "ln1", regel: "ln_fehlt", was: "LN fehlt", folge: "Ohne Nachweis keine Rechnung.", ziel: { view: "ln", anker: "x" } };
    const p = "chefin", welt = { ...WELT }, t = profilTag(p, { ...roh, welt, kompass: lageFuer(p, welt, { jetzt: MORGEN.toISOString(), erlaubt: ansichtenVon(p) }).kompass }, { jetzt: MORGEN, erlaubt: ansichtenVon(p), liste: { eintraege: [e] } });
    expect(t.zuerst).toBeNull(); expect(t.zeilen[0]).toMatchObject({ id: "ln", folge: e.folge, ziel: e.ziel }); expect(t.zeilen.filter((z) => z.id === "ln")).toHaveLength(1); expect(t.ersteZeile).toBe("ln");
  });
  it("ce qu'un autre métier tient ne prend pas la première place", () => {
    const e = { id: "r1", regel: "rechnung_fehlt", was: "Die Rechnung fehlt", ziel: { view: "plan" } }, opt = (p) => ({ jetzt: MORGEN, erlaubt: ansichtenVon(p), liste: { eintraege: [e] } });
    const t = (p) => profilTag(p, { ...roh, welt: WELT, kompass: { gelesen: false } }, opt(p));
    expect(t("fuhrpark").zuerst).toBeNull(); expect(t("kraftstoff").zuerst).toBeNull(); expect(t("lnb").zuerst.id).toBe("r1");
    // un préavis (frist_droht) porte maintenant un lieu : c'est `meins` de Z0 qui dit à qui il est
    const vor = (meins) => profilTag("fuhrpark", { ...roh, welt: WELT, kompass: { gelesen: false } }, { ...opt("fuhrpark"), liste: { eintraege: [{ id: "v1", regel: "frist_droht", was: "Die Rechnung fehlt", wo: "Musterstadt", meins, ziel: { view: "plan" } }] } }).zuerst;
    expect(vor(false)).toBeNull(); expect(vor(true).id).toBe("v1");
  });
  it("Verwaltung : les échéances en marches", () => {
    const a = (frist) => ({ regel: "nachweis_laeuft_ab", schwere: "orange", frist, person: "X" });
    const z = zeileRechnen(PROFIL_FICHE.verwaltung.morgen[1], { profil: "verwaltung", heute: f.heute, kompass: { gelesen: true, stumm: [], aufgaben: [a("2026-12-20"), a("2026-12-28"), a("2027-01-10"), a(null)] } }, f, ["dokumente"]);
    expect(z.punkte[0]).toBe("1 heute oder schon abgelaufen · 1 in 7 Tagen · 1 danach · 1 ohne Datum"); expect(z.zahl).toBe(4);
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
