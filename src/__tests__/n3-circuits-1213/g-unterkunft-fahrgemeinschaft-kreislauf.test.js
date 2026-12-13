// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (g) : Unterkunft et Fahrgemeinschaft sur la même semaine de plan.
//   Unterkunft : maison et lits → einquartieren (cloche au MA) → lit doublé (cloche Unterkunft, jamais un refus) →
//   capacité (belegt / frei / Voll) → 🏠 par Schicht (vorhanden / fehlt / nicht_notwendig / pruefung) → la file
//   unterkunft_fehlt (qui la reçoit, ce qu'elle compte) → les cloches « Unterkunft-Bedarf offen » → le lit trouvé : tout
//   se tait.
//   Fahrgemeinschaft : covoiturage confirmé → freie Plätze → plan changé (conducteur retiré, passager retiré) → la file
//   fahrt_nach_planaenderung (textes par état) → le contrôle d'actualité du dépôt (statut Problem, cloches Einsatzleitung,
//   Fahrgemeinschaft et passagers).
//  Portes réelles (unterkunftRepository, fahrgemeinschaftenRepository, notificationsRepository) sur le magasin en mémoire,
//  logique pure des modules pour le reste. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { unterkunftRepository } from "../../modules/unterkunft/repository.js";
import { fahrgemeinschaftenRepository, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { _ukGlockenRuhe } from "../../modules/unterkunft/glockenReihe.js";
import { FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import {
  belegungAm, bettenListe, kapazitaetsBilanz, belegungsAnzeige, unterkunftStatus, maHausStatus, bettKonflikte, bettWarnungText,
} from "../../modules/unterkunft/logic.js";
import { unterkunftFehltListe } from "../../modules/unterkunft/menue.js";
import { bedarfGlocken, planEintraegeAb, UK_BEDARF_LESER } from "../../modules/unterkunft/glocken.js";
import { freiePlaetze, ueberbelegt, fgAktualitaet, planEintraegeAm, fgNichtDabei } from "../../modules/fahrgemeinschaft/logic.js";
import { fahrtNachPlanaenderungListe } from "../../modules/fahrgemeinschaft/menue.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { istProfil, ALLE_PROFILE } from "../../lib/roles.js";
import { entscheidungenFuer, zaehlerFuerMenue } from "../../lib/entscheidungen.js";

afterEach(() => F._readFromFuerBank({}));

const TAG = "14.12-20.12.26";
const MONDAY = "2026-12-14";
const BS = "Test Baustelle Nord";
const BS_ADR = "Testallee 9, 20095 Hamburg";
const MA = [
  { id: "anna-a", name: "Test Anna", start: "Teststr. 1, 67346 Speyer" },    // loin : il lui faut un lit (elle en aura un)
  { id: "t-ben", name: "Test Ben", start: "Testweg 2, 67346 Speyer" },       // loin, sans lit
  { id: "t-cem", name: "Test Cem", start: "Testgasse 3, 20097 Hamburg" },    // même région : pas besoin (règle « fern »)
  { id: "t-dora", name: "Test Dora", start: "" },                            // adresse inconnue : « pruefung »
];
const startVon = (n) => (MA.find((m) => m.name === n) || {}).start || "";
/** La semaine : lundi et mardi sur Test Baustelle Nord ; `ohne` retire des personnes du LUNDI (Planänderung). */
function woche({ ohne = [] } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.addr = BS_ADR;
  for (const d of [0, 1]) { b.titles[d] = BS; b.days[d].uhrzeit = "07:00-15:00"; }
  b.pers = MA.map(() => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }));
  MA.forEach((m, i) => { for (const d of [0, 1]) if (!(d === 0 && ohne.includes(m.name))) b.pers[i].perDay[d].gemeldet = m.name; });
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}
/** Les cloches posées, une fois les files de fond des modules vidées (elles partent en tâche de fond). */
const glocken = async () => { await _fgGlockenRuhe(); await _ukGlockenRuhe(); return (await notificationsRepository.meldungenVomTyp()).filter(Boolean); };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Test Admin", rolle: "Administrator" });
});

describe("(g) Unterkunft ① maison, lits, einquartieren, lit doublé, capacité", () => {
  it("einquartieren : la Belegung s'écrit, le MA reçoit « Unterkunft zugewiesen » (wichtig, compte)", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Test Haus Nord", adresse: "Testring 4, 20095 Hamburg", baustelle: BS, plaetze: 3 }, "Test Admin");
    expect(bettenListe(u)).toEqual(["B1", "B2", "B3"]);
    const b = await unterkunftRepository.belegen(u.id, { maId: "anna-a", name: "Test Anna", von: "2026-12-14", bis: "2026-12-18", bett: "B1" }, "Test Admin");
    expect([b.bett, b.bettWarnung, b.platzWarnung]).toEqual(["B1", "", ""]);
    const [haus] = await unterkunftRepository.liste();
    expect(belegungAm(haus, "2026-12-15").map((x) => x.name)).toEqual(["Test Anna"]);
    const g = (await glocken()).filter((n) => n.typ === "unterkunft_zugewiesen");
    expect(g.map((n) => [n.an, n.prioritaet, n.titel, n.text])).toEqual([["ma:anna-a", "wichtig", "Unterkunft zugewiesen", "Test Haus Nord · Testring 4, 20095 Hamburg — 14.12.2026 → 18.12.2026."]]);
    expect(istOffen(g[0])).toBe(true);
  });

  it("le même lit les mêmes nuits : écrit quand même (règle 15), avertissement nommé, cloche dispo:unterkunft wichtig", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Test Haus Nord", adresse: "Testring 4, 20095 Hamburg", baustelle: BS, plaetze: 3 }, "Test Admin");
    await unterkunftRepository.belegen(u.id, { maId: "anna-a", name: "Test Anna", von: "2026-12-14", bis: "2026-12-18", bett: "B1" }, "Test Admin");
    const [h0] = await unterkunftRepository.liste();
    expect(bettWarnungText("b1", bettKonflikte(h0, { bett: "b1", von: "2026-12-16", bis: "2026-12-20" }))).toBe("b1 belegt 2026-12-16–2026-12-18 · Test Anna");   // « B1 » = « b1 »
    const b = await unterkunftRepository.belegen(u.id, { maId: "t-ben", name: "Test Ben", von: "2026-12-16", bis: "2026-12-20", bett: "B1" }, "Test Admin");
    expect(b.bettWarnung).toBe("B1 belegt 2026-12-16–2026-12-18 · Test Anna");
    const [haus] = await unterkunftRepository.liste();
    expect(haus.belegungen.length).toBe(2);   // jamais un refus
    const g = (await glocken()).filter((n) => n.typ === "unterkunft_bett_doppelt");
    expect(g.map((n) => [n.an, n.prioritaet, n.titel])).toEqual([["dispo:unterkunft", "wichtig", "Bett doppelt belegt: Test Haus Nord"]]);
    expect(istOffen(g[0])).toBe(true);
    expect(istProfil("unterkunft")).toBe(true);
  });

  it("capacité affichée : belegt / frei ; trois têtes = « Voll » ; une Zuordnung réservée se dit « geplant »", () => {
    const haus = { id: "u1", name: "Test Haus Nord", baustelle: BS, plaetze: 3, status: "Aktiv", belegungen: [
      { id: "b1", maId: "anna-a", name: "Test Anna", von: "2026-12-14", bis: "2026-12-18", bett: "B1" }] };
    expect(kapazitaetsBilanz(haus, [], "2026-12-15")).toMatchObject({ kapazitaet: 3, tatsaechlich: 1, frei: 2, ueberbelegt: false });
    expect(unterkunftStatus(haus, [], "2026-12-15")).toBe("Aktiv");
    expect(unterkunftStatus(haus, [], "2026-12-20")).toBe("Aktiv");   // Anna partie : de nouveau trois places
    const voll = { ...haus, belegungen: [...haus.belegungen,
      { id: "b2", name: "Test Ben", von: "2026-12-14", bis: "2026-12-18", bett: "B2" }, { id: "b3", name: "Test Cem", von: "2026-12-15", bis: "2026-12-16", bett: "B3" }] };
    expect(kapazitaetsBilanz(voll, [], "2026-12-15").frei).toBe(0);
    expect(unterkunftStatus(voll, [], "2026-12-15")).toBe("Voll");
    const z = [{ id: "z1", unterkunftId: "u1", baustelle: BS, von: "2026-12-14", bis: "2026-12-18", geplant: 3, tatsaechlich: 0 }];
    const a = belegungsAnzeige(haus, z, "2026-12-15");
    expect([a.belegt, a.geplant, a.frei, a.zeigeGeplant]).toEqual([1, 3, 0, true]);
  });
});

describe("(g) Unterkunft ② 🏠 par Schicht, la file unterkunft_fehlt, les cloches du besoin", () => {
  const HAUS = { id: "u1", name: "Test Haus Nord", baustelle: BS, plaetze: 3, status: "Aktiv", adresse: "Testring 4, 20095 Hamburg",
    belegungen: [{ id: "b1", maId: "anna-a", name: "Test Anna", von: "2026-12-14", bis: "2026-12-18", bett: "B1" }] };
  const BEN_BETT = { id: "b2", maId: "t-ben", name: "Test Ben", von: "2026-12-14", bis: "2026-12-18", bett: "B2" };
  const liste = (unterkuenfte, w = woche()) => unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w), unterkuenfte, startVon });
  const welt = (unterkuenfte) => ({ jetzt: "2026-12-13T09:00:00.000Z", unterkunftFehlt: liste(unterkuenfte) });

  it("🏠 des quatre : Anna vorhanden, Ben fehlt, Cem nicht_notwendig, Dora pruefung ; un lit d'un autre chantier = andere_baustelle", () => {
    const st = (m, uk = [HAUS]) => maHausStatus({ maStart: m.start, baustellenAdr: BS_ADR, unterkuenfte: uk, maIdOderName: m.id, datum: "2026-12-14", baustelle: BS }).stufe;
    expect(MA.map((m) => st(m))).toEqual(["vorhanden", "fehlt", "nicht_notwendig", "pruefung"]);
    expect(st(MA[1], [HAUS, { id: "u2", name: "Test Haus Süd", baustelle: "Test Baustelle Süd", belegungen: [BEN_BETT] }])).toBe("andere_baustelle");
  });

  it("la source : un fait pour Ben (deux jours = un fait), motif « Kein Bett » ; un lit ailleurs se nomme", () => {
    const l = liste([HAUS]);
    expect(l.map((x) => [x.person, x.baustelle, x.tag, x.grund])).toEqual([["Test Ben", BS, "2026-12-14", "Kein Bett für diese Baustelle"]]);
    const ailleurs = liste([HAUS, { id: "u2", name: "Test Haus Süd", baustelle: "Test Baustelle Süd", belegungen: [BEN_BETT] }]);
    expect(ailleurs.map((x) => x.grund)).toEqual(["Bett auf einer anderen Baustelle (Test Baustelle Süd)"]);
    // une Schicht de Ben annulée ne réclame pas de lit
    const w = woche(); w.blocks[0].days[0].status = "Storniert"; w.blocks[0].days[1].status = "Storniert";
    expect(liste([HAUS], w)).toEqual([]);   // le chantier annulé ces deux jours : personne n'a besoin d'un lit (Dora non plus)
    // mais tant qu'une personne au plan reste « pruefung » et qu'aucun cas n'existe, la source se tait (undefined), jamais « [] »
    expect(liste([{ ...HAUS, belegungen: [...HAUS.belegungen, { id: "b9", maId: "t-ben", name: "Test Ben", von: "2026-12-14", bis: "2026-12-18", bett: "B2" }] }])).toBeUndefined();
  });

  it("la file : unterkunft_fehlt chez le profil unterkunft (écran unterkunft), compté au menu ; lit trouvé → vide", () => {
    const f = entscheidungenFuer("unterkunft", welt([HAUS])).filter((e) => e.regel === "unterkunft_fehlt");
    expect(f.map((e) => [e.ziel, e.besitzer, e.text])).toEqual([["unterkunft", "unterkunft", "Unterkunft nicht gebucht"]]);
    expect(zaehlerFuerMenue("unterkunft", welt([HAUS])).unterkunft).toBe(1);
    const empf = ALLE_PROFILE.filter((p) => entscheidungenFuer(p, welt([HAUS])).some((e) => e.regel === "unterkunft_fehlt"));
    expect(empf).toContain("unterkunft");
    expect(empf).not.toContain("kraftstoff");
    const mitBen = [{ ...HAUS, belegungen: [...HAUS.belegungen, BEN_BETT] }];
    expect(liste(mitBen)).toBeUndefined();   // Dora reste à vérifier : « nicht gemessen », jamais « 0 »
    expect(entscheidungenFuer("unterkunft", welt(mitBen)).filter((e) => e.regel === "unterkunft_fehlt").every((e) => e.nichtGemessen)).toBe(true);
    expect(zaehlerFuerMenue("unterkunft", welt(mitBen)).unterkunft).toBeNull();
  });

  it("les cloches « Unterkunft-Bedarf offen » : Unterkunft + Einsatzleitung ; le lit réservé (Zuordnung) les éteint", () => {
    const plan = planEintraegeAb([woche()], MA, "2026-12-13");
    const zuordnung = (geplant) => [{ id: "z1", unterkunftId: "u1", baustelle: BS, von: "2026-12-14", bis: "2026-12-18", geplant, tatsaechlich: 0 }];
    // la maison réserve une place pour Anna (Zuordnung) : il manque Ben
    const g1 = bedarfGlocken({ planEintraege: plan, baustellenAdr: () => BS_ADR, zuordnungen: zuordnung(1), unterkuenfte: [HAUS], heute: "2026-12-13" });
    expect(g1.befunde.map((b) => [b.baustelle, b.mitBedarf.map((p) => p.name), b.gedeckt, b.fehlt])).toEqual([[BS, ["Test Anna", "Test Ben"], 1, 1]]);
    expect(g1.lot.map((n) => [n.an, n.typ, n.prioritaet, n.titel])).toEqual(UK_BEDARF_LESER.map((d) => [`dispo:${d}`, "unterkunft_bedarf_offen", "warnung", "Unterkunft-Bedarf offen"]));
    expect(g1.lot[0].text).toBe(`${BS}: 2 Personen mit Bedarf, 1 Plätze vorgesehen — 1 ohne Unterkunft`);
    expect(UK_BEDARF_LESER.every(istProfil)).toBe(true);
    expect(g1.lot.some(istOffen)).toBe(false);   // « warnung » : hors badge (constat, voir rapport)
    // deux places réservées : plus rien à sonner, la liste « soll » est vide (la sentinelle retire)
    const g2 = bedarfGlocken({ planEintraege: plan, baustellenAdr: () => BS_ADR, zuordnungen: zuordnung(2), unterkuenfte: [HAUS], heute: "2026-12-13" });
    expect([g2.lot, g2.sollIds]).toEqual([[], []]);
  });
});

describe("(g) Fahrgemeinschaft ① freie Plätze, Planänderung, la file fahrt_nach_planaenderung", () => {
  const FG = { id: "fg1", datum: "2026-12-14", baustelle: BS, status: "Bestätigt", plaetze: 3, treffpunkt: "Test Parkplatz",
    fahrer: { maId: "anna-a", name: "Test Anna" }, mitfahrer: [{ maId: "t-ben", name: "Test Ben" }] };
  const quelle = (w, fgs = [FG]) => fahrtNachPlanaenderungListe({ week: w, einsaetze: weekEinsaetze(w), fahrgemeinschaften: fgs });

  it("places : 3 − 1 passager = 2 libres ; quatre passagers pour trois places = überbelegt", () => {
    expect([freiePlaetze(FG), ueberbelegt(FG)]).toEqual([2, false]);
    const voll = { ...FG, mitfahrer: [1, 2, 3, 4].map((i) => ({ maId: `t-${i}`, name: `Test P${i}` })) };
    expect([freiePlaetze(voll), ueberbelegt(voll)]).toEqual([0, true]);
  });

  it("plan intact : aucun cas (Cem et Dora sont au plan sans place, mais rien n'a changé pour ce covoiturage)", () => {
    expect(quelle(woche())).toEqual([]);
    expect(fgNichtDabei(FG, { eintraege: planEintraegeAm([woche()], "2026-12-14"), fahrgemeinschaften: [FG] })).toEqual(["Test Cem", "Test Dora"]);
  });

  it("le conducteur retiré du lundi : cas « fahrer_weg » ; la file le dit « ohne Fahrer », chez le profil fahrgemeinschaft, compté", () => {
    const l = quelle(woche({ ohne: ["Test Anna"] }));
    expect(l.map((x) => [x.id, x.stand, x.weg, x.ohnePlatz, x.treffpunkt])).toEqual([["fahrt_nach_planaenderung_fg1", "fahrer_weg", ["Test Anna"], ["Test Cem", "Test Dora"], "Test Parkplatz"]]);
    const welt = { jetzt: "2026-12-13T09:00:00.000Z", fahrtNachPlanaenderung: l };
    const f = entscheidungenFuer("fahrgemeinschaft", welt).filter((e) => e.regel === "fahrt_nach_planaenderung");
    expect(f.map((e) => [e.ziel, e.text])).toEqual([["fahrgemeinschaft", "Fahrgemeinschaft ohne Fahrer nach Planänderung"]]);
    expect(zaehlerFuerMenue("fahrgemeinschaft", welt).fahrgemeinschaft).toBe(1);
    expect(istProfil("fahrgemeinschaft")).toBe(true);
    expect(ALLE_PROFILE.filter((p) => entscheidungenFuer(p, welt).some((e) => e.regel === "fahrt_nach_planaenderung"))).not.toContain("material");
  });

  it("le passager retiré : cas « platz_frei » ; la file dit « prüfen » ; le plan rétabli : le cas se ferme seul", () => {
    const l = quelle(woche({ ohne: ["Test Ben"] }));
    expect(l.map((x) => [x.stand, x.weg])).toEqual([["platz_frei", ["Test Ben"]]]);
    const f = entscheidungenFuer("fahrgemeinschaft", { fahrtNachPlanaenderung: l }).filter((e) => e.regel === "fahrt_nach_planaenderung");
    expect(f.map((e) => e.text)).toEqual(["Fahrgemeinschaft nach Planänderung prüfen"]);
    expect(quelle(woche())).toEqual([]);
    // une Schicht annulée pour tout le monde ce jour-là : le covoiturage n'a plus de passager au plan
    const w = woche(); w.blocks[0].days[0].status = "Storniert";
    expect(fgAktualitaet(FG, { eintraege: planEintraegeAm([w], "2026-12-14") }).map((p) => p.typ)).toEqual(["fahrer_ausgefallen", "passagier_offen"]);
  });
});

describe("(g) Fahrgemeinschaft ② le contrôle d'actualité du dépôt : statut Problem et cloches", () => {
  beforeEach(async () => {
    await sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "t-bus", kennzeichen: "T-BUS 1", name: "Test Bus", typ: "bus", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2030-01-01" }],
      zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [], fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], protokolle: [] });
    await fahrgemeinschaftenRepository.bestaetigen({ datum: "2026-12-14", baustelle: BS, uhrzeit: "06:30", plaetze: 3, fahrzeugId: "t-bus",
      fahrer: { maId: "anna-a", name: "Test Anna" }, mitfahrer: [{ maId: "t-ben", name: "Test Ben" }] }, "Test Einsatzleitung");
  });

  it("confirmé : une FG « Bestätigt », 2 places libres ; plan intact : le contrôle ne trouve rien", async () => {
    const [fg] = await fahrgemeinschaftenRepository.liste();
    expect([fg.status, freiePlaetze(fg)]).toEqual(["Bestätigt", 2]);
    const r = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-12-14", eintraege: planEintraegeAm([woche()], "2026-12-14") }, "Test Einsatzleitung");
    expect(r).toEqual([]);
    expect((await glocken()).filter((n) => String(n.typ).startsWith("fahrgemeinschaft_fahrer"))).toEqual([]);
  });

  it("conducteur retiré : statut Problem ; « prüfen » à Fahrgemeinschaft + Einsatzleitung (wichtig) ; le passager est prévenu (ma:)", async () => {
    const [fg] = await fahrgemeinschaftenRepository.liste();
    const r = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-12-14", eintraege: planEintraegeAm([woche({ ohne: ["Test Anna"] })], "2026-12-14") }, "Test Einsatzleitung");
    expect(r.map((b) => b.probleme.map((p) => p.typ))).toEqual([["fahrer_ausgefallen"]]);
    expect((await fahrgemeinschaftenRepository.liste())[0].status).toBe("Problem");
    const g = (await glocken()).filter((n) => n.typ === "fahrgemeinschaft_fahrer_ausgefallen");
    const dispo = g.filter((n) => String(n.an).startsWith("dispo:"));
    expect(dispo.map((n) => n.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:fahrgemeinschaft"]);
    expect(dispo.every((n) => n.prioritaet === "wichtig" && istOffen(n) && n.titel === `Fahrgemeinschaft prüfen: ${BS} am 14.12.2026`)).toBe(true);
    const ma = g.filter((n) => n.an === "ma:t-ben");
    expect(ma.map((n) => [n.id, n.prioritaet, n.titel])).toEqual([[`fg-ausfall:${fg.id}:t-ben`, "wichtig", "Deine Fahrgemeinschaft hat ein Problem"]]);
    expect(istOffen(ma[0])).toBe(true);
    expect(["einsatzleiter", "fahrgemeinschaft"].every(istProfil)).toBe(true);
    // rejouer le contrôle : une FG déjà « Problem » n'est plus rejugée, aucune cloche de plus
    const n = (await glocken()).length;
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-12-14", eintraege: planEintraegeAm([woche({ ohne: ["Test Anna"] })], "2026-12-14") }, "Test Einsatzleitung");
    expect((await glocken()).length).toBe(n);
  });
});
