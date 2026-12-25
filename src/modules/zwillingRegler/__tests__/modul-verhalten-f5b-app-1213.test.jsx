// ============================================================
//  Z1 · F5b M11 (13.12.2026) — BANC DU GROUPE « APP » (clé zwilling:modul_verhalten_1213) : les écrans du chapitre 6
//  rendus dans src/legacy/App.jsx — plan (Abdeckung), antr (Tausch / Vorschuss), finanzen (Wirtschaftlichkeit),
//  bilanz (verhindert, en heures), cockpit (Kette der Stunde). Règle pure (rouge / orange / calme), AUS = rien rendu ni
//  lu, montage sur des lignes existantes d'App.jsx (couche F5B), App.jsx garde ses 22520 lignes.
//  Données INVENTÉES, aucune personne réelle, aucun montant de Vorschuss ni de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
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

import { ausfallZellen, ausfallBefund, abdeckungBefund, antrBefund, verhindertBefund, sidAusFall, vorDerSchicht, tauschSchicht, fruehereSchichten } from "../verhalten/appZwilling.js";
import { ErsatzImPlan, PlanZwilling, AntrZwilling, FinanzenZwilling, BilanzZwilling, CockpitKette } from "../verhalten/AppZwilling.jsx";
import * as ZwVh from "../f5bAppHosts.js";
import { patchStand, GENANNT } from "../../tagesbericht/__tests__/_patchStand.js";

const SCHALTER = "zwilling:modul_verhalten_1213";
const APP = "src/legacy/App.jsx";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const zeilenBasis = (f) => execSync(`git show 54a96c400a:${f} | wc -l`, { encoding: "utf8" }).trim();
const zeilenJetzt = (f) => String(lies(f).split("\n").length - 1);
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}
beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

// ------------------------------------------------------------------------------------------------
describe("① plan — Abdeckung der nächsten Wochen", () => {
  const w = (kw, x = {}) => ({ kw, isoJahr: 2026, bedarf: 20, kapazitaet: 20, defizit: 0, funktionen: [], unsicher: 0, ...x });
  it("rouge : déficit, avec les fonctions ; orange : disponibilité incertaine ; l'action ouvre la première semaine rouge", () => {
    const geoeffnet = [];
    const b = abdeckungBefund({ abdeckung: { stand: "teilweise", fehlend: ["verf"], wochen: [w(51), w(52, { kapazitaet: 14, defizit: 6, funktionen: [{ funktion: "SiPo", defizit: 4 }, { funktion: "HIB", defizit: 2 }] }), w(53, { unsicher: 3 })] }, oeffnen: (x) => geoeffnet.push(x.kw) });
    expect(b.titel).toBe("1 Woche nicht gedeckt — 6 Personentage fehlen");
    expect(b.zeilen.map((z) => z.ton)).toEqual(["rot", "orange", "ok"]);
    expect(b.zeilen[0].grund).toBe("6 Personentage fehlen: SiPo 4, HIB 2");
    expect(b.sub).toMatch(/Nicht gelesen: Verfügbarkeit/);
    expect(b.zahlen.map((z) => z.n)).toEqual([6, "1/3", 3]);
    expect(b.aktion.text).toBe("KW 52 im Plan öffnen");
    b.aktion.los(); expect(geoeffnet).toEqual([52]);
  });
  it("calme : tout couvert ; non lu : « nicht gemessen », jamais zéro", () => {
    const b = abdeckungBefund({ abdeckung: { stand: "gemessen", fehlend: [], wochen: [w(51), w(52)] } });
    expect(b.ruhig).toBe(true); expect(b.ruhigText).toBe("Die nächsten 2 Wochen sind gedeckt"); expect(b.aktion).toBe(null);
    const n = abdeckungBefund({ abdeckung: { stand: "nicht_gemessen", wochen: [] } });
    expect(n.ruhig).toBe(true); expect(n.ruhigText).toMatch(/nicht gemessen/);
  });
  it("AUS : rien rendu, rien lu ; AN : le panneau dit la semaine non couverte", () => {
    expect(mitClient(h(PlanZwilling, { weeks: [], abdeckung: { stand: "gemessen", fehlend: [], wochen: [w(52, { defizit: 2 })] } }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add(SCHALTER);
    const html = mitClient(h(PlanZwilling, { weeks: [], abdeckung: { stand: "gemessen", fehlend: [], wochen: [w(52, { defizit: 2 })] } }));
    expect(html).toContain("Zwilling · Abdeckung der nächsten Wochen"); expect(html).toContain("2 Personentage fehlen");
  });
});

// ------------------------------------------------------------------------------------------------
const TAG = "14.12-20.12.26";
const woche = (tag, monday, schichten) => ({ tag, monday, blocks: schichten.map(([d, bst, wer, z]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-15:00" : "", ...(i === d && z ? { z } : {}) })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id } : {})) })),
})) });
const WEEKS = [
  woche("07.12-13.12.26", "2026-12-07", [[2, "Baustelle Nord (erfunden)", [["Carl Muster", "m3"]]]]),
  woche(TAG, "2026-12-14", [[1, "Baustelle Nord (erfunden)", [["Anna Beispiel", "m1"]]], [3, "Baustelle Süd (erfunden)", [["Bero Probe", "m2"]], { einweisung: { pflicht: true, status: "zu_tun" } }]]),
];
const MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }, { id: "m3", name: "Carl Muster", funktionen: ["100 SiPo"] }, { id: "m4", name: "Dora Test", funktionen: ["200 HIB"] }, { id: "m5", name: "Emil Versuch", funktionen: ["100 SiPo"] }];
const ref = (block, tag, datum, baustelle) => ({ weekTag: TAG, block, tag, pi: 0, datum, baustelle, uhrzeit: "07:00-15:00" });
const tausch = (id, ziel, r, x = {}) => ({ id, typ: "tausch", status: "kollege", mitarbeiterId: "m1", name: "Anna Beispiel", zielMitarbeiterId: ziel, schichtRef: r, ...x });
const fn = (m) => m.funktionen || [];

describe("② antr — Tausch : Qualifikation, Einweisung, Wirkung ; Vorschuss : le chemin", () => {
  const nord = ref(0, 1, "2026-12-15", "Baustelle Nord (erfunden)");
  const sued = ref(1, 3, "2026-12-17", "Baustelle Süd (erfunden)");
  it("la Schicht du Tausch se retrouve dans le plan ; la personne a-t-elle déjà travaillé sur ce chantier", () => {
    const s = tauschSchicht(nord, WEEKS);
    expect(s.zelle.funktion).toBe("100 SiPo"); expect(s.baustelle).toBe("Baustelle Nord (erfunden)");
    expect(fruehereSchichten(WEEKS, { maId: "m3", name: "Carl Muster", baustelle: "Baustelle Nord (erfunden)", datum: "2026-12-15" })).toBe(1);
    expect(fruehereSchichten(WEEKS, { maId: "m5", name: "Emil Versuch", baustelle: "Baustelle Nord (erfunden)", datum: "2026-12-15" })).toBe(0);
  });
  it("rouge : fonction absente, Nachweis gesperrt, Einweisung due ; orange : première fois ; ok : tout passe", () => {
    const pruefe = (maId) => (maId === "m5" ? { planbar: false, gruende: [{ typName: "Prüfungsschein SiPo", ablaufAm: "2026-12-01" }] } : { planbar: true, gruende: [] });
    const b = antrBefund({ antraege: [
      tausch("ok", "m3", nord), tausch("fn", "m4", nord), tausch("nw", "m5", nord), tausch("ew", "m3", sued), tausch("erst", "m3", ref(1, 3, "2026-12-17", "Baustelle Süd (erfunden)"), { status: "genehmigt" }),
    ], weeks: WEEKS, mitarbeiter: MA, funktionenVon: fn, pruefe, drole: "einsatzleiter" });
    const z = Object.fromEntries(b.zeilen.map((x) => [x.key, x]));
    expect(z.ok.ton).toBe("ok"); expect(z.ok.grund).toBe("Qualifikation, Einweisung und Nachweise passen");
    expect(z.ok.warum.join(" ")).toMatch(/1 Schicht auf dieser Baustelle/); expect(z.ok.warum.join(" ")).toMatch(/Wirkung: 8 Std\. wechseln den Träger/);
    expect(z.fn.ton).toBe("rot"); expect(z.fn.grund).toBe("Dora Test hat die Funktion 100 SiPo nicht");
    expect(z.nw.ton).toBe("rot"); expect(z.nw.grund).toBe("Nachweis am 15.12.: Prüfungsschein SiPo abgelaufen 01.12.2026");
    expect(z.ew.ton).toBe("rot"); expect(z.ew.grund).toBe("Einweisung vor Ort noch offen");
    expect(z.erst).toBe(undefined);   // genehmigt : n'attend plus la décision
    expect(b.zeilen[0].ton).toBe("rot");
    expect(b.titel).toBe("4 Tauschanträge warten auf die Entscheidung — 3 mit Hindernis");
    const erst = antrBefund({ antraege: [tausch("e", "m5", nord)], weeks: WEEKS, mitarbeiter: MA, funktionenVon: fn, pruefe: () => ({ planbar: true, gruende: [] }) });
    expect(erst.zeilen[0].ton).toBe("orange"); expect(erst.zeilen[0].grund).toMatch(/noch nie auf dieser Baustelle — Einweisung prüfen/);
  });
  it("Vorschuss : seulement le profil qui décide — jamais un montant", () => {
    const b = antrBefund({ antraege: [{ id: "v1", typ: "vorschuss", status: "beantragt", mitarbeiterId: "m1", name: "Anna Beispiel", betrag: 345 }], weeks: WEEKS, mitarbeiter: MA, drole: "einsatzleiter" });
    expect(b.zeilen).toHaveLength(1);
    expect(b.zeilen[0].grund).toMatch(/^Liegt bei: |^Entscheidung liegt bei deinem Profil$/);
    expect(JSON.stringify(b)).not.toMatch(/345|€|Betrag \d/);
    expect(b.titel).toBe("1 Vorschuss wartet auf das richtige Profil");
  });
  it("calme : rien n'attend ; AUS : rien rendu, rien lu", () => {
    expect(antrBefund({ antraege: [] }).ruhig).toBe(true);
    expect(mitClient(h(AntrZwilling, { drole: "einsatzleiter", data: { weeks: WEEKS, stammdaten: { mitarbeiter: MA } }, antraege: [] }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add(SCHALTER);
    const html = mitClient(h(AntrZwilling, { drole: "einsatzleiter", data: { weeks: WEEKS, stammdaten: { mitarbeiter: MA } }, antraege: [tausch("fn", "m4", ref(0, 1, "2026-12-15", "Baustelle Nord (erfunden)"))] }));
    expect(html).toContain("Zwilling · Vor der Entscheidung"); expect(html).toContain("Anna Beispiel → Dora Test");
  });
});

// ------------------------------------------------------------------------------------------------
describe("③ bilanz — Was diese Woche verhindert wurde, in Stunden", () => {
  const S = (sid, iso, stunden, von = "07:00") => ({ sid, iso, stunden, baustelle: "Baustelle Nord (erfunden)", e: { von } });
  const bilanz = (liste, x = {}) => ({ stand: "offen", zeitraum: { von: "2026-12-07", bis: "2026-12-13" }, angenommen: { gelesen: true, liste }, verschwunden: { gelesen: true, liste: [{ id: "x:1" }] }, ...x });
  const fall = (regel, sid, zeit, x = {}) => ({ id: `${regel}:${sid}`, regel, text: `Fall ${regel}`, aktion: "geloest", wer: "Einsatzleitung", zeit, ...x });
  it("l'identité d'un fait porte sa Schicht ; le geste est-il avant le début (jour et heure de Berlin)", () => {
    expect(sidAusFall({ id: "bestaetigungOffen:s-12", regel: "bestaetigungOffen" })).toBe("s-12");
    expect(sidAusFall({ id: "lnFehlt:gesamt", regel: "lnFehlt" })).toBe(null);
    expect(vorDerSchicht("2026-12-09T10:00:00Z", "2026-12-10")).toBe(true);
    expect(vorDerSchicht("2026-12-10T05:30:00Z", "2026-12-10", "07:00")).toBe(true);   // 06:30 à Berlin
    expect(vorDerSchicht("2026-12-10T06:30:00Z", "2026-12-10", "07:00")).toBe(false);  // 07:30 à Berlin
    expect(vorDerSchicht("2026-12-11T08:00:00Z", "2026-12-10")).toBe(false);
  });
  it("vert : gelöst avant la Schicht (heures du plan, une Schicht une fois) ; orange : après ; info : sans Schicht", () => {
    const b = verhindertBefund({ bilanz: bilanz([
      fall("bestaetigungOffen", "s1", "2026-12-08T09:00:00Z"), fall("ersatzFehlt", "s1", "2026-12-08T10:00:00Z"),
      fall("bestaetigungOffen", "s2", "2026-12-09T08:00:00Z"), fall("tauschOffen", "s3", "2026-12-12T09:00:00Z"), fall("lnFehlt", "gesamt", "2026-12-10T09:00:00Z"),
    ]), einsaetze: [S("s1", "2026-12-10", 8), S("s2", "2026-12-11", 10.5), S("s3", "2026-12-11", 6)] });
    expect(b.titel).toBe("18,5 Stunden verhindert — 3 Fälle vor der Schicht gelöst");
    expect(b.zahlen.map((z) => z.n)).toEqual(["18,5 Std.", 3, 2]);
    expect(b.zeilen.map((z) => z.ton)).toEqual(["ok", "ok", "ok", "orange", "info"]);
    expect(b.zeilen[0].grund).toBe("10,5 Std. gehalten — vor der Schicht gelöst");
    expect(b.zeilen.find((z) => z.key === "tauschOffen:s3").grund).toBe("erst nach Schichtbeginn gelöst — nicht verhindert");
    expect(b.sub).toMatch(/1 Fall ist ohne Geste verschwunden — Ursache nicht gemessen/);
  });
  it("calme et honnête : pas de photo, Verlauf non lu, profil sans droit → « nicht gemessen », jamais zéro", () => {
    expect(verhindertBefund({ bilanz: null }).ruhigText).toBe("Verhindert: nicht gemessen");
    expect(verhindertBefund({ bilanz: bilanz([], { angenommen: { gelesen: false, liste: [] } }) }).ruhigSub).toMatch(/Verlauf wurde nicht gelesen/);
    expect(verhindertBefund({ recht: false }).ruhig).toBe(true);
    const leer = verhindertBefund({ bilanz: bilanz([]), einsaetze: [] });
    expect(leer.ruhig).toBe(true); expect(leer.ruhigText).toBe("Diese Woche wurde noch nichts vor seiner Schicht gelöst");
  });
  it("AUS : rien rendu, rien lu ; AN, profil sans droit à la Bilanz : une ligne calme, aucune photo lue", () => {
    expect(mitClient(h(BilanzZwilling, { drole: "chefin", weeks: WEEKS, welt: null, akten: null }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add(SCHALTER);
    const html = mitClient(h(BilanzZwilling, { drole: "lohn", weeks: WEEKS, welt: null, akten: null }));
    expect(html).toContain("Verhindert: nur für die Profile der Bilanz");
    expect(GELESEN.keys).toEqual([]);
  });
});

// ------------------------------------------------------------------------------------------------
describe("④ finanzen et ⑤ cockpit — réutilisent wirtschaftBefund et kettenBefund", () => {
  it("la règle n'est pas recopiée : FinanzenWirtschaft passe par GeldZwilling (wirtschaftBefund), CockpitKette par KettenZwillingPanel", () => {
    const fw = lies("src/modules/zwillingRegler/verhalten/FinanzenWirtschaft.jsx");
    expect(fw).toContain('import GeldZwillingPanel from "./GeldZwilling.jsx";'); expect(fw).toContain('view="rentab"'); expect(fw).toContain("ablegen: false");
    const az = lies("src/modules/zwillingRegler/verhalten/AppZwilling.jsx");
    expect(az).toContain('import { KettenZwillingPanel } from "./LeitungZwilling.jsx";');
    expect(az).not.toMatch(/function wirtschaft|function ketten/i);
    expect(az).not.toContain("StatistikBereich");   // la Statistik reste paresseuse (faul)
  });
  it("AUS : rien ; AN sans droit Statistik : une ligne calme, rien lu ; cockpit sans plan : « nicht gemessen »", () => {
    expect(mitClient(h(FinanzenZwilling, { recht: true, data: { weeks: [] } }))).toBe("");
    expect(mitClient(h(CockpitKette, { weeks: [] }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add(SCHALTER);
    const f = mitClient(h(FinanzenZwilling, { recht: false }));
    expect(f).toContain("data-ruhig"); expect(f).toContain("Wirtschaftlichkeit je Baustelle steht in der Statistik");
    const c = mitClient(h(CockpitKette, { weeks: [] }));
    expect(c).toContain("Kette der Stunde: nicht gemessen");
    expect(GELESEN.keys).toEqual([]);
  });
});

// ------------------------------------------------------------------------------------------------
describe("⑤bis plan et cockpit — Ersatz nach Wirkung gereiht (le panneau du serveur, HF3, identique)", () => {
  const abwesend = (ma, iso) => (ma.name === "Bero Probe" && iso === "2026-12-17" ? { typ: "erfunden" } : null);
  it("les Ausfälle : une absence accordée sur une Schicht à venir — sans nom, sans motif ; rien de passé", () => {
    const z = ausfallZellen(WEEKS[1], abwesend, { ab: "2026-12-14" });
    expect(z).toEqual([{ zelle: { tag: TAG, block: 1, tagnr: 3, pi: 0 }, datum: "2026-12-17", baustelle: "Baustelle Süd (erfunden)", funktion: "100 SiPo" }]);
    expect(ausfallZellen(WEEKS[1], abwesend, { ab: "2026-12-18" })).toEqual([]);
    const b = ausfallBefund({ zellen: z });
    expect(b.titel).toBe("1 Ausfall im Plan — Ersatz nach Wirkung gereiht");
    expect(JSON.stringify(b)).not.toMatch(/Bero|erfunden"\}|Urlaub|Krank/);
    expect(ausfallBefund({ zellen: [] }).ruhig).toBe(true);
  });
  it("AUS : rien rendu, rien demandé ; AN : la liste puis les propositions du serveur, dans l'ordre", () => {
    const antraege = [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "Bero Probe", maId: "m2", von: "2026-12-17", bis: "2026-12-17" }];
    const start = () => ({ optionen: [{ rang: 1, name: "Carl Muster", text: "Übernimmt die Schicht" }], grund: null, weitere: 0, ausgeschlossen: {} });
    expect(mitClient(h(ErsatzImPlan, { week: WEEKS[1], antraege, heute: "2026-12-14", start }))).toBe("");
    KARTE.an.add(SCHALTER);
    const html = mitClient(h(ErsatzImPlan, { week: WEEKS[1], antraege, heute: "2026-12-14", start }));
    expect(html).toContain("Zwilling · Ausfälle"); expect(html).toContain('data-anker="zwilling.ersatz-nach-wirkung"'); expect(html).toContain("Carl Muster");
    expect(html.indexOf("Zwilling · Ausfälle")).toBeLessThan(html.indexOf("zwilling.ersatz-nach-wirkung"));
    expect(mitClient(h(ErsatzImPlan, { week: WEEKS[1], antraege: [], heute: "2026-12-14", start }))).toBe("");
  });
  it("le panneau et l'API sont ceux de HF3 : PlanZwilling et CockpitKette les montent, aucun classement recalculé", () => {
    const az = lies("src/modules/zwillingRegler/verhalten/AppZwilling.jsx");
    expect(az).toContain('import ErsatzNachWirkung from "./ErsatzNachWirkung.jsx";');
    expect(az).toMatch(/PlanInnen \{\.\.\.p\} \/><AusfallErsatz/); expect(az).toMatch(/KettenZwillingPanel an week=\{week\} \{\.\.\.p\} \/><AusfallErsatz/);
    expect(lies("src/modules/zwillingRegler/verhalten/appZwilling.js")).not.toMatch(/nachWirkung\(|optionen\.sort|rang:/);
  });
});

// ------------------------------------------------------------------------------------------------
describe("⑥ montage — couche F5B d'App.jsx, des lignes existantes seulement", () => {
  it("les cinq panneaux s'exportent par l'espace ZwVh et se posent sur des lignes existantes", () => {
    expect(lies(APP)).not.toContain("zwillingRegler/verhalten");   // garde ① de modul-verhalten-1213 : le relais vit hors de verhalten/
    expect(fs.existsSync("src/modules/zwillingRegler/verhalten/appHosts.js")).toBe(false);
    for (const k of ["ZwillingWaErinnerung", "PeriodeZwilling", "PlanZwilling", "AntrZwilling", "FinanzenZwilling", "BilanzZwilling", "CockpitKette"]) expect(typeof ZwVh[k]).toBe("function");
    aufBestehenderZeile(APP, '<ZwVh.CockpitKette weeks={data.weeks} lnState={props.lnState} welt={menueWelt} akteur={drole} oeffne={go} istErreichbar={(v)=>allow.includes(v)} antraege={props.antraege}/>');
    aufBestehenderZeile(APP, "<ZwVh.PlanZwilling weeks={data.weeks} sd={data.stammdaten} verf={props.verf} antraege={props.antraege} qualis={props.qualis} vw={vwSchale} waehlen={setWi} week={week}/>");
    aufBestehenderZeile(APP, "<ZwVh.BilanzZwilling drole={drole} weeks={data.weeks} welt={menueWelt} akten={bilanzAkten}/>");
    aufBestehenderZeile(APP, "<ZwVh.AntrZwilling drole={drole} data={data} vw={vwSchale} welt={menueWelt}/>");
    aufBestehenderZeile(APP, "<ZwVh.FinanzenZwilling zeit={(finPerioden[0]||{}).anker?finPerioden[0]:null} recht={kannStatistik} data={data} fin={fin} fuelwk={fuelwk} rechnreg={rechnreg} ist={ist} befund={befund} drole={drole} goto={goto}/>");   // Z2 24.12 : statistik:zahl_oeffnet_1224
  });
  it("les épingles d'hier restent : <PlanEdit {...props}, <Bilanz week={week} … anfragen=, co-finanzen l.17267, la ligne finanzen de la coque", () => {
    const L = lies(APP).split("\n");
    expect(L.join("\n")).toMatch(/<PlanEdit \{\.\.\.props\}/);
    expect(L.join("\n")).toMatch(/<Bilanz week=\{week\}[^>]*anfragen=\{bilanzLt\.anfragen\}/);
    expect(L[17266]).toContain('<div className="co-finanzen" data-anker="finanzen">');
    expect(L.find((l) => l.includes('{view==="finanzen"&&<FinanzenView ')).trim().startsWith('{view==="finanzen"&&<FinanzenView ')).toBe(true);
  });
  it("App.jsx garde le nombre de lignes de la base ; le registre des couches nomme les lignes et reconstruit la base", () => {
    expect(zeilenJetzt(APP)).toBe(zeilenBasis(APP));
    expect(GENANNT.F5B.app).toEqual([79, 5719, 5723, 5724, 5731, 5732, 5733, 5825, 13065, 17268]);
    expect(patchStand().fehler).toEqual([]);
    const doc = lies("docs/tagesbericht/F5B-APP-PATCH.md");
    for (const n of [5719, 5724, 5733, 5825, 17268]) expect(doc).toContain(`## Ligne ${n}\n`);
  }, 120000);   // 23.12 : patchStand rejoue toutes les couches d'App.jsx, 24 s seul ; le délai, pas la mesure
});
