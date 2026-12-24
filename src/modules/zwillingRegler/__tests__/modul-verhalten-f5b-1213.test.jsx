// ============================================================
//  Z1 · F5b (13.12.2026) — BANC « LES COMPORTEMENTS DU CHAPITRE 6, SUITE » (clé zwilling:modul_verhalten_1213).
//  Un bloc par module, dans l'ordre de la chaîne. Pour chacun : la règle (pure), AUS = hier (rien rendu, rien lu),
//  le montage sur une ligne existante de l'écran hôte, le registre (« geplant » clé éteinte, fait clé allumée).
//  Données INVENTÉES, aucune personne réelle. Aucun montant hors de l'écran Kraftstoff, aucune donnée de santé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import { VERHALTEN, VERHALTEN_JE_VIEW, satzStand } from "../verhalten/register.js";
import ZwillingBefund from "../verhalten/ZwillingBefund.jsx";
import { erinnerungsPlan, VORLAUF_H } from "../verhalten/erinnerungZeitpunkt.js";   // M11 : version HF3 annexe 5 (identique à z1/hotfix-regler-1213), elle remplace erinnerungsZeitpunkt / erinnerungBefund
import WaErinnerung from "../verhalten/WaErinnerung.jsx";
import { zeitbefundAbgleich, checkinIndex, lnFuerZeile } from "../verhalten/planIstAbgleich.js";
import { ZeitbefundAbgleichPanel } from "../verhalten/PlanIstAbgleich.jsx";
import { lnBefund, vorVersandPruefen, ruecklaufGewohnheit } from "../verhalten/lnZwilling.js";
import { LnZwillingPanel, LnPostfachPanel } from "../verhalten/LnZwilling.jsx";
import { fuhrparkLage, fuhrparkBefund, offeneSchaeden, montageAb } from "../verhalten/fuhrparkZwilling.js";
import FuhrparkZwillingPanel from "../verhalten/FuhrparkZwilling.jsx";
import { unterkunftBefund } from "../verhalten/unterkunftZwilling.js";
import UnterkunftZwillingPanel from "../verhalten/UnterkunftZwilling.jsx";
import { fahrgemeinschaftBefund } from "../verhalten/fahrgemeinschaftZwilling.js";
import FahrgemeinschaftZwillingPanel from "../verhalten/FahrgemeinschaftZwilling.jsx";
import { materialBefund, planFaktor, tagesVerbrauch } from "../verhalten/materialZwilling.js";
import MaterialZwillingPanel from "../verhalten/MaterialZwilling.jsx";
import { projekteBefund, projektierungBefund, funktionAusserhalbLv } from "../verhalten/projekteZwilling.js";
import { ProjekteZwillingPanel, ProjektierungZwillingPanel } from "../verhalten/ProjekteZwilling.jsx";
import { kraftstoffBefund, eigeneAnfrageHinweis, anfrageGegenPlan } from "../verhalten/kraftstoffZwilling.js";
import { periodeBefund, periodeGrenzen } from "../verhalten/periodeZwilling.js";
import PeriodeZwillingPanel from "../verhalten/PeriodeZwilling.jsx";
import KraftstoffZwillingPanel, { KraftstoffPlanHinweis, kraftstoffPanelSichtbar } from "../verhalten/KraftstoffZwilling.jsx";

export const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MONDAY = "2026-12-14";
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord (erfunden)", ...x });
const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ...x });
const antw = (name, liste) => Object.fromEntries(liste.map(([tag, ts]) => [`${tag}_${name.toLowerCase()}`, { schichten: { a: { st: "bestaetigt", ts } } }]));
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}
/** Un ajout sur une ligne existante : le morceau est là une fois, sur une ligne qui porte aussi du code d'hier. */
export function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

describe("⓪ le panneau commun", () => {
  const b = () => ({ titel: "Zwei Dinge", zahlen: [{ n: 2, text: "offen" }], zeilen: [{ tag: "Mo", wer: "Person A (erfunden)", grund: "weil" }] });
  it("AUS : rien rendu, la règle n'est jamais appelée", () => {
    const rechne = vi.fn(b);
    expect(r(h(ZwillingBefund, { rechne, daten: {} }))).toBe("");
    expect(rechne).not.toHaveBeenCalled();
  });
  it("AN : titre, tuiles, lignes ; rien à dire → une ligne calme ; échec → une ligne sobre, aucun message technique", () => {
    const voll = r(h(ZwillingBefund, { an: true, rechne: b, daten: {}, ueber: "Zwilling · Test" }));
    expect(voll).toContain("Zwei Dinge"); expect(voll).toContain(`class="zvh-zahl"`); expect(voll).toContain("Person A (erfunden)");
    const ruhig = r(h(ZwillingBefund, { an: true, rechne: () => ({ titel: "Nichts", ruhig: true }), daten: {}, ueber: "Zwilling · Test" }));
    expect(ruhig).toContain("data-ruhig"); expect(ruhig).not.toContain(`class="zvh-zahl"`);
    const kaputt = r(h(ZwillingBefund, { an: true, rechne: () => { throw new TypeError("x is undefined"); }, daten: {}, ueber: "Zwilling · Test" }));
    expect(kaputt).toContain("Der Abgleich ist gerade nicht verfügbar."); expect(kaputt).not.toContain("undefined");
    for (const t of [voll, ruhig, kaputt]) { expect(t).not.toContain("<select"); expect(t).not.toContain('type="date"'); }
  });
});

describe("① Bestätigung · wa : la relance au bon moment (version HF3 annexe 5 — « Wann erinnern? »)", () => {
  // M11 (13.12) : WaErinnerung.jsx et erinnerungZeitpunkt.js sont ceux de z1/hotfix-regler-1213 (identiques). L'ancienne règle
  // (antwortStunden / erinnerungsZeitpunkt / erinnerungBefund : l'heure habituelle de réponse) n'existe plus : la relance
  // suit l'habitude des 8 semaines (antwortGewohnheit, la même que le risque de la Bestätigung) — lent : maintenant,
  // sinon 48 Std. avant la première Schicht sans réponse. Les cas ci-dessous la mesurent ; données inventées.
  const JETZT = "2026-12-13T08:00:00Z";
  const WOCHE = { tag: "14.12-20.12.26", monday: MONDAY };
  const ein = (id, name, tag, von = "07:00") => ({ id, name, tag, von, uhrzeit: `${von}-15:00`, baustelle: "Baustelle Nord (erfunden)" });
  const CONF2 = {}, WA = {};
  for (const [tag, gesendet] of [["30.11-06.12.26", "2026-11-30T08:00:00Z"], ["23.11-29.11.26", "2026-11-23T08:00:00Z"]]) {
    const plus = (hStd) => new Date(new Date(gesendet).getTime() + hStd * 3600000).toISOString();
    CONF2[`${tag}_person a (erfunden)`] = { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: plus(30) } } }; WA[`${tag}_person a (erfunden)`] = gesendet;
    CONF2[`${tag}_person b (erfunden)`] = { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: plus(2) } } }; WA[`${tag}_person b (erfunden)`] = gesendet;
  }
  const EINS = [ein("a1", "Person A (erfunden)", 3), ein("b1", "Person B (erfunden)", 4), ein("c1", "Person C (erfunden)", 3, "06:00"), ein("d1", "Person D (erfunden)", 1)];
  const STATUS = (x) => ({ st: x.name === "Person D (erfunden)" ? "bestaetigt" : "offen" });
  it("lent : maintenant ; rapide : 48 Std. avant ; sans habitude : le Standard, aucune habitude inventée ; confirmé : absent", () => {
    const p = erinnerungsPlan({ eins: EINS, statusVon: STATUS, conf2: CONF2, waState: WA, monday: MONDAY, jetzt: new Date(JETZT) });
    expect(p.map((x) => [x.name, x.art, x.jetzt])).toEqual([["Person A (erfunden)", "langsam", true], ["Person C (erfunden)", "standard", false], ["Person B (erfunden)", "vorlauf", false]]);
    const c = p.find((x) => x.name === "Person C (erfunden)");
    expect(c.zeitpunktMs).toBe(c.ersteMs - VORLAUF_H * 3600000);
  });
  it("AUS : WaErinnerung ne rend rien et ne lit rien ; AN : la liste à l'écran, sans la personne confirmée", () => {
    expect(mitClient(h(WaErinnerung, { week: WOCHE, eins: EINS, statusVon: STATUS, waState: WA }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add("zwilling:modul_verhalten_1213");
    const x = mitClient(h(WaErinnerung, { week: WOCHE, eins: EINS, statusVon: STATUS, waState: WA, conf2: CONF2, jetzt: JETZT }));
    expect(x).toContain('data-anker="zwilling.wa-erinnern"'); expect(x).toContain("1 Person jetzt erinnern");
    expect(x).not.toContain("Person D (erfunden)"); expect(x).not.toMatch(/<select|type="date"|undefined|NaN/);
  });
  it("monté sur l'écran wa (App.jsx, couche F5B, ligne existante, par le relais hors verhalten/) ; « geplant » clé éteinte, fait clé allumée", () => {
    aufBestehenderZeile("src/legacy/App.jsx", "<ZwVh.ZwillingWaErinnerung week={week} eins={eins} statusVon={best.statusVon} waState={waState}/>");
    aufBestehenderZeile("src/legacy/App.jsx", 'import * as ZwVh from "../modules/zwillingRegler/f5bAppHosts.js";');
    expect(lies("src/modules/zwillingRegler/f5bAppHosts.js")).toContain('export { default as ZwillingWaErinnerung } from "./verhalten/WaErinnerung.jsx";');
    expect(lies("src/legacy/App.jsx")).not.toContain("zwillingRegler/verhalten");
    expect(satzStand("wa", { an: false })).toBe("geplant");
    expect(satzStand("wa", { an: true })).toBe("fait");
  });
});

describe("② Zeitbefund : check-in du téléphone et LN dans le rapprochement", () => {
  const ort = { weekTag: "14.12-20.12.26", bi: 0, d: 1 };
  const zl = (name, maId, x = {}) => ({ tag: "2026-12-15", ort, person: { name, maId }, baustelle: "Baustelle Nord (erfunden)", plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "offen" }, durchfuehrung: { status: "offen" }, ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, abwesenheit: null, ...x });
  const ci = (maId, am) => ({ zuweisungRef: `14.12-20.12.26:0:1:${maId}`, mitarbeiterId: maId, am });
  it("check-in = preuve ; check-in mais « abwesend » = contradiction ; Ist-Beginn bien avant le check-in = contradiction", () => {
    const a = zl("Person A (erfunden)", "m1");
    const b = zl("Person B (erfunden)", "m2", { praesenz: { status: "abwesend" } });
    const c = zl("Person C (erfunden)", "m3");
    const r = zeitbefundAbgleich({ zeilen: [a, b, c], checkins: [ci("m1", "2026-12-15T05:55:00Z"), ci("m2", "2026-12-15T06:00:00Z"), ci("m3", "2026-12-15T06:40:00Z")] });
    expect(r.freigeben).toEqual([a]);
    const g = Object.fromEntries(r.abweichungen.map((x) => [x.z.person.name, x.gruende.join(" | ")]));
    expect(g["Person B (erfunden)"]).toMatch(/Check-in per Telefon, aber abwesend gemeldet/);
    expect(g["Person C (erfunden)"]).toMatch(/Ist-Beginn 07:00 liegt vor dem Check-in \(07:40\)/);
  });
  it("LN déposé = preuve ; LN refusé = contradiction ; LN absent ≠ contradiction ; « digital » sans document ne couvre rien", () => {
    const ohne = zl("Person D (erfunden)", "m4", { ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, praesenz: { status: "offen" } });
    expect(lnFuerZeile(ohne, { "14.12-20.12.26|0|1": { st: "hochgeladen" } })).toBe("deckt");
    expect(lnFuerZeile(ohne, { "14.12-20.12.26|0|1": { st: "digital" } })).toBe(null);
    expect(zeitbefundAbgleich({ zeilen: [ohne], ln: {} }).freigeben).toEqual([ohne]);   // Ist-Zeit seule = preuve d'hier
    const ab = zeitbefundAbgleich({ zeilen: [ohne], ln: { "14.12-20.12.26|0|1": { st: "abgelehnt" } } });
    expect(ab.abweichungen[0].gruende).toContain("Leistungsnachweis dieses Tages abgelehnt");
    expect(checkinIndex([ci("m1", "x"), ci("m1", "y")]).size).toBe(1);
  });
  it("AUS : ni check-in ni LN lus ; AN avec données données : le sous-titre nomme check-in et LN", () => {
    expect(mitClient(h(ZeitbefundAbgleichPanel, { zeilen: [zl("Person A (erfunden)", "m1")], darf: true, onFreigeben: () => {} }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    const html = r(h(ZeitbefundAbgleichPanel, { an: true, zeilen: [zl("Person A (erfunden)", "m1")], darf: true, onFreigeben: () => {}, checkins: [ci("m1", "2026-12-15T05:55:00Z")], ln: {} }));
    expect(html).toContain("Check-in per Telefon, Leistungsnachweis");
  });
});

describe("③ LN : préparé, contrôlé avant envoi, Rücklauf prévu, Postfach", () => {
  const d = (iso) => new Date(`${iso}T00:00:00`);
  const kasten = (key, iso, x = {}) => ({ key, dd: d(iso), zaehlt: true, title: "Baustelle Nord (erfunden)", kunde: "Kunde A (erfunden)", anr: "4711-01", sakra: "Person S (erfunden)", teamFns: [{ name: "Person A (erfunden)", funktion: "SiPo" }], rec: null, ...x });
  const zurueck = (key, iso, ts, kunde = "Kunde A (erfunden)") => kasten(key, iso, { kunde, rec: { st: "hochgeladen", ts } });
  const ALT = [zurueck("a", "2026-11-02", "2026-11-05T10:00:00Z"), zurueck("b", "2026-11-09", "2026-11-12T10:00:00Z"), zurueck("c", "2026-11-16", "2026-11-20T10:00:00Z")];   // 3, 3, 4 jours → médiane 3
  it("contrôle avant envoi : ANr absente ou sans chiffre, fonction manquante, aucune Sicherungsaufsicht, client absent", () => {
    expect(vorVersandPruefen(kasten("x", "2026-12-07"))).toEqual([]);
    expect(vorVersandPruefen(kasten("x", "2026-12-07", { anr: "" }))).toEqual(["Auftragsnummer fehlt"]);
    expect(vorVersandPruefen(kasten("x", "2026-12-07", { anr: "ABC" }))[0]).toMatch(/enthält keine Ziffer/);
    expect(vorVersandPruefen(kasten("x", "2026-12-07", { teamFns: [{ name: "Person B (erfunden)", funktion: "" }], sakra: "", kunde: "" }))).toEqual(["Funktion fehlt bei Person B (erfunden)", "keine Sicherungsaufsicht zum Unterschreiben", "Auftraggeber fehlt"]);
  });
  it("Rücklauf : délai habituel du client (dès le premier LN revenu, ordre du 24.12, hier 3), sinon aucun délai inventé", () => {
    expect(ruecklaufGewohnheit(ALT).je(kasten("y", "2026-12-07"))).toEqual({ tage: 3, proben: 3, quelle: "kunde" });
    expect(ruecklaufGewohnheit(ALT.slice(0, 2)).je(kasten("y", "2026-12-07"))).toEqual({ tage: 3, proben: 2, quelle: "kunde" });
    expect(ruecklaufGewohnheit([]).je(kasten("y", "2026-12-07"))).toBe(null);
  });
  it("le Befund : à compléter et refusés d'abord, puis « jetzt nachfassen », puis « erwartet » ; futur et déposés ignorés", () => {
    const liste = [
      kasten("k1", "2026-12-07"),                                  // 7.12 + 3 = 10.12 < 13.12 → nachfassen
      kasten("k2", "2026-12-11"),                                  // 11.12 + 3 = 14.12 → erwartet
      kasten("k3", "2026-12-10", { anr: "" }),                     // à compléter
      kasten("k4", "2026-12-09", { rec: { st: "abgelehnt" }, motiv: "Unterschrift fehlt" }),
      kasten("k5", "2026-12-14"),                                  // futur
      zurueck("k6", "2026-12-08", "2026-12-09T08:00:00Z"),         // déjà là
    ];
    const anm = vi.fn();
    const b = lnBefund({ liste, alle: [...ALT, ...liste], heute: "2026-12-13", anmahnen: anm });
    expect(b.zeilen.map((z) => z.key)).toEqual(["k4", "k3", "k1", "k2"]);
    expect(b.zeilen[2].klein).toBe("jetzt nachfassen"); expect(b.zeilen[3].grund).toBe("Rücklauf erwartet bis 14.12.");
    expect(b.aktion.grund).toBe(""); b.aktion.los(); expect(anm).toHaveBeenCalled();
    const ohneUeber = lnBefund({ liste: [kasten("k2", "2026-12-11")], alle: ALT, heute: "2026-12-13", anmahnen: anm });
    expect(ohneUeber.aktion.grund).toMatch(/Noch kein LN überfällig/);
    const pf = lnBefund({ liste, alle: [...ALT, ...liste], heute: "2026-12-13", postfach: true });
    expect(pf.zeilen.map((z) => z.key)).toEqual(["k1", "k3", "k2"]);   // le Postfach : les LN attendus seulement (k3 aussi : le contrôle avant envoi reste au LN-Management)
  });
  it("AUS : rien ; montés sur une ligne existante du LN-Management et du Postfach (Postfach : pas en mode intégré)", () => {
    expect(r(h(LnZwillingPanel, { mgmt: { liste: [kasten("k1", "2026-12-07")] } }))).toBe("");
    expect(r(h(LnPostfachPanel, { data: { weeks: [] }, lnState: {} }))).toBe("");
    expect(r(h(LnZwillingPanel, { an: true, mgmt: { liste: [kasten("k1", "2026-12-07")], alleWochenListe: ALT }, heute: "2026-12-13" }))).toContain("jetzt nachfassen");
    // l'écran LN : LnPruefPanel (rendu dans les deux mises en page de LnManagementView, que des bancs figent à l'octet)
    const pp = "src/modules/ln/components/LnPruefPanel.jsx";
    expect(lies(pp).split("<LnZwillingPanel mgmt={{ liste, alleWochenListe: alleWochen }} />").length - 1).toBe(2);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    aufBestehenderZeile(pp, 'import { LnZwillingPanel } from "../../zwillingRegler/verhalten/LnZwilling.jsx";');
    expect(lies("src/modules/ln/components/LnManagementView.jsx")).not.toContain("zwillingRegler/verhalten");
    aufBestehenderZeile("src/modules/dateien/components/BaustellenPostfach.jsx", "{!embedded && <LnPostfachPanel data={data} lnState={lnState} oeffnen={baustelleOeffnen} />}");
    for (const v of ["ln", "postfach"]) { expect(satzStand(v, { an: false })).toBe("geplant"); expect(satzStand(v, { an: true })).toBe("fait"); }
  });
});

describe("④ Fuhrpark : véhicule proposé d'après le plan, TÜV/Führerschein/Versicherung, Schaden", () => {
  // une semaine de plan inventée : lundi 14.12, une Baustelle, deux personnes en « Auto »
  const woche = (monday, tag, wer) => ({ tag: "14.12-20.12.26", monday, blocks: [{ titles: [tag === 0 ? "Baustelle Nord (erfunden)" : "", tag === 1 ? "Baustelle Nord (erfunden)" : "", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, d) => ({ status: d === tag ? "Erfolgreich" : "", uhrzeit: d === tag ? "07:00-15:00" : "" })), pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? { funktion: "SiPo", gemeldet: n, abgerechnet: n, auto: "x", maId: id } : {})) })) }] });
  const MA = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }];
  const FZ = [{ id: "f1", kennzeichen: "XX-AA 1", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-30" }, { id: "f2", kennzeichen: "XX-BB 2", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-30" }, { id: "f3", kennzeichen: "XX-CC 3", typ: "bus", status: "verfuegbar", tuevBis: "2027-06-30" }];
  it("les huit lundis qui viennent ; un Schaden ouvert seulement (Panne/Unfall non « erledigt »)", () => {
    expect(montageAb("2026-12-13")).toHaveLength(8); expect(montageAb("2026-12-13")[0]).toBe("2026-12-07");
    const s = offeneSchaeden([{ fahrzeugId: "f1", typ: "panne", panneStatus: "gemeldet", datum: "2026-12-10" }, { fahrzeugId: "f2", typ: "unfall", panneStatus: "erledigt" }, { fahrzeugId: "f3", typ: "wartung" }]);
    expect([...s.keys()]).toEqual(["f1"]);
  });
  it("la règle réutilise le besoin véhicule du plan : sans véhicule → un véhicule libre proposé ; Schaden → Fahrten neu ordnen ; Führerschein échu", () => {
    const data = { weeks: [woche("2026-12-14", 1, [["Person A (erfunden)", "m1"], ["Person B (erfunden)", "m2"]])], stammdaten: {} };
    const fp = { fahrzeuge: FZ, zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Person A (erfunden)", von: "2026-12-01", bis: null }], ereignisse: [{ fahrzeugId: "f1", typ: "panne", panneStatus: "gemeldet", datum: "2026-12-12" }], fuehrerscheine: { m1: { nummer: "N1 (erfunden)", klasse: "B", gueltigBis: "2030-01-01" }, m2: { nummer: "N2 (erfunden)", klasse: "B", gueltigBis: "2026-12-01" } }, versicherungen: [] };
    const lage = fuhrparkLage({ data, mitarbeiter: MA, fp, heute: "2026-12-13" });
    const a = lage.find((b) => b.maId === "m1"), b = lage.find((x) => x.maId === "m2");
    expect(a.motive).toContain("schaden"); expect(a.vorschlaege[0].fahrzeugId).not.toBe("f1");
    expect(b.motive).toEqual(expect.arrayContaining(["kein_fahrzeug", "fuehrerschein"]));
    const uebernehmen = vi.fn();
    const bef = fuhrparkBefund({ lage, view: "fzliste", uebernehmen });
    expect(bef.zeilen.find((z) => z.wer === "Person A (erfunden)").grund).toMatch(/Panne an XX-AA 1 offen — 1 Fahrt neu ordnen → Vorschlag: /);
    bef.aktion.los(); expect(uebernehmen).toHaveBeenCalled();
    expect(fuhrparkBefund({ lage, view: "fzfuehrerschein" }).zeilen.map((z) => z.wer)).toEqual(["Person B (erfunden)"]);
    expect(fuhrparkBefund({ lage, view: "fzwartung" }).ruhig).toBe(true);
    expect(fuhrparkBefund({ lage, view: "fzliste", uebernehmen, darf: false }).aktion.grund).toMatch(/Nur-Lese/);
  });
  it("AUS : rien ; vue hors de la liste : rien ; monté sur une ligne existante du Fuhrpark (la tête « kopf »)", () => {
    expect(r(h(FuhrparkZwillingPanel, { view: "fzliste", fp: { fahrzeuge: FZ }, data: { weeks: [] } }))).toBe("");
    expect(r(h(FuhrparkZwillingPanel, { an: true, view: "fzkosten", fp: { fahrzeuge: FZ }, data: { weeks: [] } }))).toBe("");
    expect(r(h(FuhrparkZwillingPanel, { an: true, view: "fzliste", fp: { fahrzeuge: FZ }, data: { weeks: [] }, heute: "2026-12-13" }))).toContain("Alle geplanten Fahrten");
    aufBestehenderZeile("src/modules/fuhrpark/components/FuhrparkBereich.jsx", "<FuhrparkZwillingPanel view={view} fp={fp} data={data} mitarbeiter={ma} akteur={akteur} toast={toast} nurLesen={nurLesen} />");
    for (const v of ["fzliste", "fzzuord", "fzwartung", "fzfuehrerschein", "fzereignis"]) { expect(satzStand(v, { an: false })).toBe("geplant"); expect(satzStand(v, { an: true })).toBe("fait"); }
  });
});

describe("⑤ Unterkunft : lit payé vide, capacité, réservations qui suivent le plan", () => {
  const haus = (x = {}) => ({ id: "u1", name: "Haus Nord (erfunden)", plaetze: 2, kostenMonat: 900, status: "Aktiv", belegungen: [], ...x });
  const s = (maId, name, datum) => ({ maId, name, datum });
  it("une nuit compte si une Schicht tombe le jour même ou le lendemain ; sinon lit payé vide, regroupé par réservation", () => {
    const u = haus({ belegungen: [{ id: "b1", maId: "m1", name: "Person A (erfunden)", von: "2026-12-13", bis: "2026-12-17" }] });
    const b = unterkunftBefund({ unterkuenfte: [u], schichten: [s("m1", "Person A (erfunden)", "2026-12-14"), s("m1", "Person A (erfunden)", "2026-12-15")], heute: "2026-12-13" });
    // nuits 13 (Schicht le 14), 14, 15 utiles ; 16 et 17 vides
    expect(b.zahlen[0].n).toBe(2); expect(b.zeilen[0].grund).toBe("Bett bezahlt und leer: 2 Nächte ab 16.12.");
  });
  it("réservation ouverte sans aucune Schicht → « beenden? » ; maison gratuite : pas de nuit payée ; surcapacité → rouge en tête", () => {
    const u = haus({ plaetze: 1, belegungen: [{ id: "b1", maId: "m1", name: "Person A (erfunden)", von: "2026-12-01", bis: "" }, { id: "b2", maId: "m2", name: "Person B (erfunden)", von: "2026-12-10", bis: "2026-12-20" }] });
    const b = unterkunftBefund({ unterkuenfte: [u], schichten: [s("m2", "Person B (erfunden)", "2026-12-14")], heute: "2026-12-13", oeffnen: vi.fn() });
    expect(b.zeilen[0].ton).toBe("rot"); expect(b.zeilen[0].grund).toMatch(/2 Personen gebucht, 1 Platz — überbelegt/);
    expect(b.zeilen[1].grund).toMatch(/Buchung beenden\?/);
    expect(b.aktion.text).toBe("Haus Nord (erfunden) öffnen");
    const frei = unterkunftBefund({ unterkuenfte: [haus({ kostenMonat: 0, belegungen: [{ id: "b", maId: "m2", name: "Person B (erfunden)", von: "2026-12-13", bis: "2026-12-14" }] })], schichten: [], heute: "2026-12-13" });
    expect(frei.zahlen[0].n).toBe(0);
    for (const z of [...b.zeilen, ...frei.zeilen]) expect(`${z.grund} ${(z.warum || []).join(" ")}`).not.toMatch(/€|EUR/);
  });
  it("AUS : rien ; monté sur une ligne existante de l'Unterkunft", () => {
    expect(r(h(UnterkunftZwillingPanel, { unterkuenfte: [haus()], weeks: [] }))).toBe("");
    expect(r(h(UnterkunftZwillingPanel, { an: true, unterkuenfte: [haus()], weeks: [], heute: "2026-12-13" }))).toContain("Jedes gebuchte Bett");
    aufBestehenderZeile("src/modules/unterkunft/components/UnterkunftBereich.jsx", "<UnterkunftZwillingPanel unterkuenfte={unterkuenfte} weeks={weeks} oeffnen={oeffneHaus} />");
    expect(satzStand("unterkunft", { an: false })).toBe("geplant"); expect(satzStand("unterkunft", { an: true })).toBe("fait");
  });
});

describe("⑥ Fahrgemeinschaft : absage ou changement de plan → groupe recomposé, les autres nommés, km", () => {
  const woche = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [{ titles: ["", "Baustelle Nord (erfunden)", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, d) => ({ status: d === 1 ? "Erfolgreich" : "", uhrzeit: d === 1 ? "07:00-15:00" : "" })),
    pers: [["Person A (erfunden)", "m1"], ["Person C (erfunden)", "m3"]].map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 1 ? { funktion: "SiPo", gemeldet: n, abgerechnet: n, maId: id } : {})) })) }] };
  const fg = { id: "g1", datum: "2026-12-15", baustelle: "Baustelle Nord (erfunden)", status: "Bestätigt", fahrer: { maId: "m1", name: "Person A (erfunden)" }, mitfahrer: [{ maId: "m2", name: "Person B (erfunden)" }, { maId: "m3", name: "Person C (erfunden)" }] };
  it("B n'est plus au plan → groupe à recomposer, A et C à prévenir ; « kann nicht mitfahren » compte aussi", () => {
    const b = fahrgemeinschaftBefund({ weeks: [woche], fahrgemeinschaften: [fg], vorschlaege: [], heute: "2026-12-13" });
    expect(b.zeilen[0].grund).toBe("Person B (erfunden) nicht mehr eingeplant → Platz frei, Fahrer Person A (erfunden) bleibt");
    expect(b.zeilen[0].warum[0]).toBe("Zu informieren: Person A (erfunden), Person C (erfunden)");
    const ab = fahrgemeinschaftBefund({ weeks: [woche], fahrgemeinschaften: [{ ...fg, mitfahrer: [fg.mitfahrer[1]], absagen: { m3: { name: "Person C (erfunden)", grund: "x" } } }], heute: "2026-12-13" });
    expect(ab.zeilen[0].grund).toMatch(/Person C \(erfunden\) kann nicht mitfahren/); expect(ab.zeilen[0].grund).not.toMatch(/x\b/);
  });
  it("la proposition du même jour reprend le groupe ; propositions ouvertes : meilleur compromis de km en tête ; hors des 14 jours : ignoré", () => {
    const v = { datum: "2026-12-15", baustelle: "Baustelle Nord (erfunden)", fahrer: { maId: "m3", name: "Person C (erfunden)" }, mitfahrer: [{ name: "Person A (erfunden)" }], kmReferenz: 120, kmFahrgemeinschaft: 70, kmErsparnis: 50 };
    const ohneFahrer = { ...fg, fahrer: { maId: "m2", name: "Person B (erfunden)" }, mitfahrer: [{ maId: "m1", name: "Person A (erfunden)" }, { maId: "m3", name: "Person C (erfunden)" }] };
    const b = fahrgemeinschaftBefund({ weeks: [woche], fahrgemeinschaften: [ohneFahrer], vorschlaege: [v, { ...v, datum: "2027-02-01", kmErsparnis: 999 }], heute: "2026-12-13", zuVorschlaegen: vi.fn() });
    expect(b.zeilen[0].klein).toBe("Fahrer fällt aus"); expect(b.zeilen[0].ton).toBe("rot");
    expect(b.zeilen[0].grund).toMatch(/neu: Fahrer Person C \(erfunden\), spart 50 km/);
    expect(b.zahlen[2].n).toBe(50); expect(b.aktion.text).toBe("Zu den Vorschlägen");
    expect(JSON.stringify(b)).not.toMatch(/€/);
  });
  it("AUS : rien ; monté sur une ligne existante de la Fahrgemeinschaft", () => {
    expect(r(h(FahrgemeinschaftZwillingPanel, { weeks: [woche], fahrgemeinschaften: [fg] }))).toBe("");
    aufBestehenderZeile("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "<FahrgemeinschaftZwillingPanel weeks={weeks} fahrgemeinschaften={fahrgemeinschaften} vorschlaege={vorschlaege} setSeg={setSeg} />");
    expect(satzStand("fahrgemeinschaft", { an: false })).toBe("geplant"); expect(satzStand("fahrgemeinschaft", { an: true })).toBe("fait");
  });
});

describe("⑦ Material : Mindestbestand prévu (débit × plan), retours à la Baustellenende", () => {
  const aus = (artikelId, menge, ts, typ = "ausgabe") => ({ artikelId, typ, menge, ts });
  const BEW = [aus("a1", 28, "2026-11-20T08:00:00Z"), aus("a1", 28, "2026-12-01T08:00:00Z"), aus("a1", 0, "2026-12-02T08:00:00Z"), aus("a1", 10, "2026-12-05T08:00:00Z", "rueckgabe"), aus("a1", 99, "2026-12-20T08:00:00Z")];
  it("débit : sorties nettes des 56 derniers jours ; facteur du plan : charge à venir / charge passée (sans passé : 1)", () => {
    expect(tagesVerbrauch("a1", BEW, "2026-12-13")).toBeCloseTo(46 / 56);
    expect(planFaktor([], "2026-12-13").faktor).toBe(1);
    const vor = Array.from({ length: 28 }, (_, i) => ({ datum: `2026-11-${String(i + 1).padStart(2, "0")}` }));
    const nach = Array.from({ length: 14 }, (_, i) => ({ datum: `2026-12-${String(i + 13).padStart(2, "0")}` }));
    expect(planFaktor([...vor, ...nach], "2026-12-13").faktor).toBeCloseTo(2);
  });
  it("sous le minimum → rouge ; atteint dans ≤ 21 jours → orange daté ; retours dus ; aucun prix lu", () => {
    const inv = [{ id: "a1", name: "Bake (erfunden)", einheit: "Stück", verfuegbar: 30, mindest: 20, preis: 99 }, { id: "a2", name: "Leuchte (erfunden)", verfuegbar: 3, mindest: 5, preis: 7 }, { id: "a3", name: "Kegel (erfunden)", verfuegbar: 500, mindest: 10 }];
    const rg = [{ artikelId: "a3", name: "Kegel (erfunden)", baustelle: "Baustelle Nord (erfunden)", menge: 12, ueberfaellig: true, einsatzVorbei: true, ende: "2026-12-04T00:00:00.000Z", grund: "Baustelle beendet" }];
    const b = materialBefund({ inventar: inv, bewegungen: BEW, schichten: [], rueckgaben: rg, heute: "2026-12-13", zuSeg: vi.fn() });
    expect(b.aktion.text).toBe("Zu Bestand & Radar");
    expect(b.zeilen.map((z) => z.key)).toEqual(["a2", "a1", "r|a3|Baustelle Nord (erfunden)"]);
    expect(b.zeilen[1].grund).toBe("erreicht den Mindestbestand voraussichtlich am 25.12.");   // 10 / (46/56) = 12,2 jours
    expect(JSON.stringify(b)).not.toMatch(/99|€/);
    expect(materialBefund({ inventar: inv, bewegungen: BEW, rueckgaben: rg, heute: "2026-12-13", nurRueckgaben: true }).zeilen).toHaveLength(1);
  });
  it("AUS : rien ; montés sur une ligne existante (Material : la tête du module ; Material-QR : seulement l'écran autonome)", () => {
    expect(r(h(MaterialZwillingPanel, { mat: { inventar: [] }, weeks: [] }))).toBe("");
    expect(r(h(MaterialZwillingPanel, { an: true, mat: { inventar: [], bewegungen: [] }, weeks: [], heute: "2026-12-13" }))).toContain("Kein Artikel erreicht");
    aufBestehenderZeile("src/modules/material/components/MaterialModulKopf.jsx", '<MaterialZwillingPanel mat={mat} weeks={weeks} zuSeg={setSeg} seg={seg} />');
    aufBestehenderZeile("src/modules/material/components/MaterialVerfolgung.jsx", "{!eingebettet && <MaterialZwillingPanel mat={mat} weeks={weeks} nurRueckgaben />}");
    for (const v of ["material", "matverfolgung"]) { expect(satzStand(v, { an: false })).toBe("geplant"); expect(satzStand(v, { an: true })).toBe("fait"); }
  });
});

describe("⑧ Projekte et Projektierung : enveloppe LV prévue, Nachtrag à temps, fonction hors LV au plan", () => {
  // une Baustelle rattachée par la ANr ; deux semaines de plan : une passée (mesurée), une à venir (planifiée)
  const tag = (monday, wtag, fn, d) => ({ tag: wtag, monday, blocks: [{ titles: Array.from({ length: 7 }, (_, i) => (i === d ? "Baustelle Nord (erfunden)" : "")), days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-17:00" : "", anr: i === d ? "4711" : "" })), pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: fn, gemeldet: "Person A (erfunden)", abgerechnet: "Person A (erfunden)" } : {})) }] }] });
  const weeks = [tag("2026-12-07", "07.12-13.12.26", "100", 0), tag("2026-12-14", "14.12-20.12.26", "425", 2)];
  const p = { id: "p1", titel: "Projekt Nord (erfunden)", kunde: "Kunde A (erfunden)", anrs: ["4711"], zeitraum: { von: "2026-12-01", bis: "2026-12-31" }, sollStunden: { 100: 12 } };
  it("une fonction planifiée absente du LV est signalée au moment du plan", () => {
    const f = funktionAusserhalbLv({ weeks, projekt: p, heute: "2026-12-13" });
    expect(f.map((x) => x.code)).toEqual(["425"]); expect(f[0].erste).toBe("2026-12-16");
    expect(funktionAusserhalbLv({ weeks, projekt: { ...p, sollStunden: {} }, heute: "2026-12-13" })).toEqual([]);   // pas de LV par fonction : rien d'inventé
  });
  it("le Befund : dépassement prévu ou constaté → « Nachtrag jetzt vorbereiten » sans Nachtrag ouvert ; heures seulement", () => {
    const b = projekteBefund({ projekte: [{ ...p, sollStunden: { 100: 2 } }], weeks, heute: "2026-12-13", oeffnen: vi.fn() });
    const h = b.zeilen.find((z) => z.key === "p1|h");
    expect(h).toBeTruthy(); expect(h.grund).toMatch(/Nachtrag jetzt vorbereiten/);
    const mitNt = projekteBefund({ projekte: [{ ...p, sollStunden: { 100: 2 } }], nachtraege: [{ projektId: "p1", status: "eingereicht", betrag: 5000 }], weeks, heute: "2026-12-13" });
    expect(mitNt.zeilen.find((z) => z.key === "p1|h").grund).not.toMatch(/Nachtrag jetzt/);
    expect(JSON.stringify(mitNt)).not.toMatch(/5000|€/);
    expect(b.aktion.text).toBe("Projekt Nord (erfunden) öffnen");
    expect(projekteBefund({ projekte: [{ ...p, archiviert: true }], weeks, heute: "2026-12-13" }).ruhig).toBe(true);
  });
  it("Projektierung : le besoin du Sicherungsplan contre les Schichten déjà posées ; sans dossier : calme", () => {
    const bedarf = { personal: { rollen: [{ rolle: "sicherungsaufsicht", anzahl: 1, codes: ["150"] }, { rolle: "sicherungsposten", anzahl: 3, codes: ["100"] }] }, material: { summe: { positionen: 7 } } };
    const b = projektierungBefund({ bedarf, schichten: [], titel: "Baustelle Nord (erfunden)" });
    expect(b.titel).toBe("4 Personen je Schicht aus dem Sicherungsplan · Baustelle Nord (erfunden)");
    expect(b.zeilen[1].grund).toBe("je Schicht 3 Personen — noch keine Schicht im Plan");
    expect(projektierungBefund({ bedarf: null }).ruhig).toBe(true);
  });
  it("AUS : rien ; montés sur une ligne existante (liste des Projekte ; dossier de la Projektierung)", () => {
    expect(r(h(ProjekteZwillingPanel, { projekte: [p], weeks }))).toBe("");
    expect(r(h(ProjektierungZwillingPanel, { bedarf: null }))).toBe("");
    aufBestehenderZeile("src/modules/projekte/components/ProjekteBereich.jsx", "<ProjekteZwillingPanel projekte={projekte} nachtraege={nachtraege} weeks={weeks} kataloge={kataloge} oeffnen={setOffenId} />");
    aufBestehenderZeile("src/modules/projektierung/components/ProjektierungBereich.jsx", "{dossier && (aktiv === \"uebersicht\" || aktiv === \"personal\") && <ProjektierungZwillingPanel bedarf={bedarf} schichten={schichten}");
    expect(satzStand("projekte", { an: false })).toBe("geplant"); expect(satzStand("projekte", { an: true })).toBe("fait");   // projektierung : pas de fiche de bande (module derrière projektierung:modul)
  });
});

describe("⑨ Kraftstoff : montant du trajet planifié — seulement au Leitstand Kraftstoff et dans SA propre demande", () => {
  const fahrt = (schichtId, eur, km = 40) => ({ schichtId, eur, km, datumIso: "2026-12-14", baustelle: "Baustelle Nord (erfunden)" });
  const wochen = [{ weekTag: "2026-KW51", zeilen: [{ maId: "m1", fahrten: [fahrt("s1", 20), fahrt("s2", 20), fahrt("s3", 20)] }] }];
  const anfragen = [
    { id: "a1", status: "eingereicht", schichtId: "s1", name: "Mitarbeiter A (erfunden)", betragVorschlag: 21 },
    { id: "a2", status: "eingereicht", schichtId: "s2", name: "Mitarbeiter B (erfunden)", betragVorschlag: 30 },
    { id: "a3", status: "eingereicht", schichtId: "s3", name: "Mitarbeiter C (erfunden)", betragVorschlag: 26, besonderheitGrund: "Material abgeholt" },
  ];
  it("±10 % concorde, au-delà à justifier ; la justification portée par la demande est lue", () => {
    expect(anfrageGegenPlan(anfragen[0], wochen[0].zeilen[0].fahrten).stand).toBe("passt");
    expect(anfrageGegenPlan(anfragen[1], wochen[0].zeilen[0].fahrten).pz).toBe(50);
    const b = kraftstoffBefund({ anfragen, wochen });
    expect(b.zeilen.map((x) => [x.key, x.ton])).toEqual([["a2", "rot"], ["a3", "orange"]]);
    expect(b.zeilen[1].grund).toContain("begründet: Material abgeholt");
    expect(b.titel).toBe("1 Anfrage weicht ohne Begründung vom geplanten Weg ab");
  });
  it("le véhicule : ≥ 20 % au-dessus de sa fiche → ligne orange ; le Beleg au-dessus du versé ; lot Lexoffice", () => {
    const los = vi.fn();
    const b = kraftstoffBefund({ anfragen: [{ id: "x", status: "freigegeben", betragFreigegeben: 40, beleg: { belegBetrag: 50, status: "geprueft" } }], wochen, zuLexoffice: los,
      fahrzeugVerbrauch: [{ fahrzeugId: "f1", kennzeichen: "XX-AB 1", istVerbrauch: 12, sollVerbrauch: 9, messungen: 3 }, { fahrzeugId: "f2", kennzeichen: "XX-AB 2", istVerbrauch: 9.5, sollVerbrauch: 9, messungen: 2 }] });
    expect(b.zeilen.map((x) => x.key)).toEqual(["x|b", "fz|f1"]);
    expect(b.zahlen[2]).toMatchObject({ n: 1, text: "Fahrzeug auffällig" });
    expect(b.aktion.text).toBe("1 geprüfte Belege an Lexoffice");
  });
  it("la propre demande : le montant du trajet planifié ; « begründen » seulement au-delà du seuil", () => {
    expect(eigeneAnfrageHinweis({ plan: { eur: 20, km: 40 }, vorschlag: 21 })).toMatchObject({ begruenden: false, text: "20,00 €" });
    expect(eigeneAnfrageHinweis({ plan: { eur: 20, km: 40 }, vorschlag: 25, schwelleProzent: 15 })).toMatchObject({ begruenden: true, schwelle: 15 });
    expect(eigeneAnfrageHinweis({ plan: null, vorschlag: 25 })).toBeNull();
  });
  it("AUS : rien ; AN : Leitstand seulement pour le profil principal « kraftstoff » — aucun autre profil ne voit un montant", () => {
    for (const drole of ["kraftstoff", "chefin", "dispo", "gf", "buero", "qm", "teamleiter", "ma"]) expect(mitClient(h(KraftstoffZwillingPanel, { drole, anfragen, weeks: [] }))).toBe("");
    KARTE.an.add("zwilling:modul_verhalten_1213");
    for (const drole of ["chefin", "dispo", "gf", "buero", "qm", "teamleiter", "ma", ""]) expect(mitClient(h(KraftstoffZwillingPanel, { drole, anfragen, weeks: [] })), drole).toBe("");
    expect(kraftstoffPanelSichtbar("kraftstoff")).toBe(true);
    for (const drole of ["chefin", "dispo", "gf", "buero", "ma"]) expect(kraftstoffPanelSichtbar(drole)).toBe(false);
    const html = r(h(ZwillingBefund, { an: true, rechne: kraftstoffBefund, daten: { anfragen, wochen } }));
    expect(html).toContain("30,00 € beantragt, 20,00 € aus dem geplanten Weg");
    expect(r(h(KraftstoffPlanHinweis, { schichtId: "s1", vorschlag: 20, an: false }))).toBe("");
    expect(r(h(KraftstoffPlanHinweis, { schichtId: "", vorschlag: 20, an: true }))).toBe("");
  });
  it("jamais dans la bande, la file, Josan : le module ne parle à aucune file ; aucun lien avec la paie", () => {
    for (const f of ["src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js", "src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx"]) {
      const t = lies(f).replace(/\/\/[^\n]*/g, "").replace(/\/\*[^]*?\*\//g, "");
      expect(t, f).not.toMatch(/useAssistentMelden|useEreignisseMelden|useModulBandMelden|melde\(|notifications|lohn|josan/i);
    }
    const band = ["etape5/ZwillingModulBand.jsx", "etape5/gesten.js", "etape5/modulKarte.js"].map((f) => lies("src/modules/zwillingRegler/" + f)).join("\n");
    expect(band).not.toMatch(/kraftstoffZwilling|KraftstoffZwilling|betragVorschlag/);
  });
  it("montés sur des lignes existantes ; « Dein Stand » intouché", () => {
    aufBestehenderZeile("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", "<KraftstoffZwillingPanel drole={drole}");
    aufBestehenderZeile("src/modules/kraftstoff/components/KraftstoffAnfrage.jsx", "<KraftstoffPlanHinweis me={me}");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(satzStand("fuel", { an: false })).toBe("geplant"); expect(satzStand("fuel", { an: true })).toBe("fait");
  });
});

describe("⑩ Monat / Quartal : gemessen (statut) et vorhergesagt (plan), en heures, sans montant", () => {
  const tagW = (monday, tag, eintraege) => ({ tag, monday, blocks: [{ titles: Array.from({ length: 7 }, (_, i) => (eintraege[i] ? "Baustelle Nord (erfunden)" : "")),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: eintraege[i] ? "07:00-15:00" : "", status: eintraege[i] || "" })),
    pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (eintraege[i] ? { gemeldet: "Anna Beispiel" } : {})) }] }] });
  const WEEKS = [
    tagW("2026-11-23", "KW48", { 0: "Erfolgreich", 1: "Erfolgreich" }),
    tagW("2026-12-07", "KW50", { 0: "Erfolgreich", 1: "Storniert", 2: "neu" }),
    tagW("2026-12-14", "KW51", { 0: "neu", 1: "neu" }),
  ].map((w) => { w.blocks[0].days.forEach((d) => { if (d.status === "neu") d.status = ""; }); return w; });
  it("bornes : mois et trimestre, et la période précédente", () => {
    expect(periodeGrenzen("2026-12-13", "monat")).toMatchObject({ von: "2026-12-01", bis: "2026-12-31", vorVon: "2026-11-01", vorBis: "2026-11-30", name: "Dezember 2026" });
    expect(periodeGrenzen("2026-02-10", "quartal")).toMatchObject({ von: "2026-01-01", bis: "2026-03-31", vorVon: "2025-10-01", vorBis: "2025-12-31", name: "Q1 2026" });
  });
  it("gemessen = statut posé ; storniert hors compte ; passé sans statut = « nicht gemessen » ; futur = vorhergesagt", () => {
    const b = periodeBefund({ weeks: WEEKS, heute: "2026-12-13", art: "monat", oeffnen: () => {} });
    expect(b.zahlen.map((z) => z.n)).toEqual(["7,5 Std.", "15 Std.", 1]);   // 8 Std. de plan moins la pause légale (netMinutes)
    expect(b.titel).toBe("Dezember 2026: 22,5 Std. vorhergesagt (+50\u00a0% zum Vormonat)");
    expect(b.zeilen[0]).toMatchObject({ key: "ohne", tag: "nicht gemessen" });
    expect(b.aktion.text).toBe("Status im Plan nachtragen →");
    expect(JSON.stringify(b)).not.toMatch(/€|EUR|Lohn/);
    expect(periodeBefund({ weeks: [], heute: "2026-12-13" }).ruhig).toBe(true);
  });
  it("AUS : rien ; montée sur les lignes 5723/5731/5732 d'App.jsx (couche F5B), App.jsx garde ses lignes", () => {
    expect(r(h(PeriodeZwillingPanel, { weeks: WEEKS }))).toBe("");
    expect(r(h(PeriodeZwillingPanel, { weeks: WEEKS, an: true, heute: "2026-12-13" }))).toContain("Dezember 2026");
    const app = lies("src/legacy/App.jsx").split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app[5722]).toContain('<ZwVh.PeriodeZwilling weeks={data.weeks} art="monat"');
    expect(app[5730]).toContain('<ZwVh.PeriodeZwilling weeks={data.weeks} art="quartal"');
    for (const v of ["monat", "quartal"]) { expect(satzStand(v, { an: false })).toBe("geplant"); expect(satzStand(v, { an: true })).toBe("fait"); }
  });
});

describe("Ⓩ le registre", () => {
  it("chaque comportement codé a son fichier et est monté là où le registre le dit", () => {
    for (const [id, v] of Object.entries(VERHALTEN)) {
      if (!v.codiert || v.ohneSchalter) continue;
      expect(fs.existsSync(path.join(process.cwd(), v.datei)), id).toBe(true);
      for (const f of v.montiert) expect(lies(f), `${id} → ${f}`).toMatch(/zwillingRegler\/verhalten\/|\.\.\/\.\.\/zwillingRegler\/verhalten|ZwVh\./);
    }
    for (const ids of Object.values(VERHALTEN_JE_VIEW)) for (const id of ids) expect(VERHALTEN[id], id).toBeTruthy();
  });
  it("la liste engendrée est à jour (node scripts/zwilling/module-liste.mjs)", () => {
    const t = lies("docs/zwilling/MODULE-ETAPE5-1213.md");
    for (const [v, ids] of Object.entries(VERHALTEN_JE_VIEW)) {
      if (ids.includes("band")) continue;
      const l = t.split("\n").find((x) => x.startsWith(`| ${v} |`));
      // un écran dont une partie de la phrase n'est pas codée reste « geplant » (registre : codiert false) — jamais « fait »
      expect(l, v).toContain(ids.every((i) => VERHALTEN[i].codiert) ? "fait sous zwilling:modul_verhalten_1213" : "| geplant |");
    }
  });
});
