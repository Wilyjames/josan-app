// ============================================================
//  M10 · LOT T4+T5 (04.12.2026) — LE BANC CLIENT : « gardiens au serveur et faits sans signal ».
//  DONNÉES INVENTÉES (flotte, plaques XX-T…, articles, ids). Aucun nom de personne réelle.
//
//   ① AUS (toutes les clés du lot absentes) : ce que le navigateur sonne, retire et montre est celui d'hier,
//      À L'OCTET — md5 des lots envoyés et des balayages (FuhrparkWaechter, FuehrerscheinWaechter,
//      MaterialWaechter), du catalogue des liens, de la vue « Verbindungen », du passage netzLauf, du registre,
//      de ereignisseSammeln et de la liste des groupes D2. Les empreintes AVANT ont été prises sur la base
//      3ae450df14 (prod), AVANT toute ligne du lot (constantes ci-dessous).
//   ② AN (clé du lot + waechter_uhr.aktiv) : le navigateur ne sonne PLUS ce que le serveur sonne (palier 60 du
//      TÜV, palier 60 du permis, Mindestbestand) — et ne retire pas ce que le serveur pose ; ce qui reste au
//      navigateur (paliers 30/7/0, Rückgabe fällig…) sonne comme hier.
//   ③ AN mais horloge des gardiens arrêtée (aktiv = false) : le navigateur garde tout (jamais aucun porteur).
//   ④ les liens du lot (S100 ADAC → fahrzeug, S101 fin de location → mietmaterial, S102 Mindestbestand →
//      materialbestellung) : seulement sous leur clé ; valides au noyau (verdrahten : aucun constat d'erreur) ;
//      S101 plafonné au niveau 1 (geld) ; le groupe D2 « material » seulement sous une clé material.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";

const Z = vi.hoisted(() => ({ fp: null, mat: null, sendeAlle: [], raeumeAuf: [], weg: [], uhr: { aktiv: false, uebernommen: [] } }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => Z.fp }));
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => Z.mat }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsBackend: () => "tables",
  notificationsRepository: {
    sendeAlle: vi.fn(async (l) => { Z.sendeAlle.push(JSON.parse(JSON.stringify(l))); return l; }),
    raeumeAuf: vi.fn(async (o) => { Z.raeumeAuf.push(JSON.parse(JSON.stringify(o))); }),
    meldungenVomTyp: vi.fn(async () => []),
    zurueckziehenAlle: vi.fn(async (l) => { Z.weg.push(l); }),
  },
}));
vi.mock("../../modules/notifications/waechterUhr.js", async (orig) => ({ ...(await orig()), waechterUhrLesen: vi.fn(async () => Z.uhr) }));

import { _readFromFuerBank } from "../../data/backendFlag.js";
import FuhrparkWaechter from "../../modules/fuhrpark/components/FuhrparkWaechter.jsx";
import FuehrerscheinWaechter from "../../modules/fuhrpark/components/FuehrerscheinWaechter.jsx";
import MaterialWaechter from "../../modules/material/components/MaterialWaechter.jsx";
import * as DV from "../../lib/zwilling/drahtVorschlaege.js";
import * as NL from "../../lib/zwilling/netzLauf.js";
import * as SR from "../../lib/zwilling/signalRegister.js";
import { verbindungenSicht } from "../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText } from "../../modules/tagesbericht/netzVorschlaege.js";
import { verdrahten as kernVerdrahten, stufeVon } from "../../lib/zwilling/verdrahtungKern.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const J = "2026-12-04T05:00:00.000Z";   // 06:00 à Berlin
const FLOTTE = {
  geladen: true, lesefehler: false,
  fahrzeuge: [
    { id: "fz45", kennzeichen: "XX-T 45", name: "Kombi", status: "verfuegbar", tuevBis: "2027-01-18" },   // J+45 : palier 60
    { id: "fz60", kennzeichen: "XX-T 60", status: "verfuegbar", tuevBis: "2027-02-02" },                  // J+60 : palier 60
    { id: "fz61", kennzeichen: "XX-T 61", status: "verfuegbar", tuevBis: "2027-02-03" },                  // J+61 : rien
    { id: "fz20", kennzeichen: "XX-T 20", status: "verfuegbar", tuevBis: "2026-12-24" },                  // palier 30
    { id: "fz5", kennzeichen: "XX-T 5", name: "Bus", status: "verfuegbar", tuevBis: "2026-12-09" },       // palier 7
    { id: "fzab", kennzeichen: "XX-T AB", status: "verfuegbar", tuevBis: "2026-12-01", mitarbeiterId: "m-9" },
    { id: "fzst", kennzeichen: "XX-T ST", status: "stillgelegt", tuevBis: "2027-01-10" },
  ],
  protokolle: [{ id: "p1", fahrzeugId: "fz45", art: "uebernahme", maId: "m-1", maName: "Test Fahrer Eins" }],
  zuordnungen: [{ mitarbeiterId: "m-2", mitarbeiterName: "Test Fahrer Zwei" }],
  fahrzeugAnfragen: [],
  fuehrerscheine: {
    "m-1": { gueltigBis: "2027-01-20" },   // J+47 : palier 60
    "m-2": { gueltigBis: "2026-12-20" },   // palier 30
    "m-3": { gueltigBis: "2026-12-06" },   // palier 7
    "m-4": { gueltigBis: "2026-11-30" },   // abgelaufen
    "m-5": { gueltigBis: "2027-03-01" },   // rien
  },
};
const MAT = {
  laedt: false,
  inventar: [
    { id: "a-leer", name: "Testbake", bestand: 2, mindest: 3 },
    { id: "a-knapp", name: "Testkegel", bestand: 10, mindest: "8" },
    { id: "a-gut", name: "Testlampe", bestand: 10, mindest: 2 },
    { id: "a-ohne", name: "Testzaun", bestand: 1 },
  ],
  bewegungen: [
    { id: "b1", artikelId: "a-leer", typ: "ausgabe", menge: 2, baustelle: "Test-Baustelle", empfaenger: "Test Fahrer Eins", empfaengerId: "m-1", ts: "2026-11-10T07:00:00.000Z" },
    { id: "b2", artikelId: "a-knapp", typ: "ausgabe", menge: 3, baustelle: "Test-Baustelle", empfaenger: "Test Fahrer Eins", empfaengerId: "m-1", ts: "2026-11-10T07:00:00.000Z" },
  ],
  rueckgaben: [], vorschlagEntscheidungen: {},
};
const MA = [{ id: "m-1", name: "Test Fahrer Eins" }];

const SCHLUESSEL = {
  tuev60: "fuhrpark:tuev_60_server_1204",
  fs60: "fuhrpark:fuehrerschein_60_server_1204",
  adac: "fuhrpark:adac_frist_1204",
  miete: "material:miete_ende_server_1204",
  bestand: "material:bestand_niedrig_server_1204",
};
const karte = (extra = {}) => _readFromFuerBank({ "fuhrpark:fz02_fristen_glocken": "an", ...extra });
const ruhig = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 0)); };
async function lauf(fn) {
  Z.sendeAlle = []; Z.raeumeAuf = []; Z.weg = [];
  vi.useFakeTimers({ now: new Date(J), toFake: ["Date"] });
  try { fn(); } finally { vi.useRealTimers(); }
  await ruhig();
  return { senden: Z.sendeAlle, raeumen: Z.raeumeAuf, weg: Z.weg };
}
const fuhrpark = () => lauf(() => { Z.fp = JSON.parse(JSON.stringify(FLOTTE)); FuhrparkWaechter({ data: null, mitarbeiter: [] }); });
const fuehrerschein = () => lauf(() => { FuehrerscheinWaechter({ fp: JSON.parse(JSON.stringify(FLOTTE)) }); });
const material = () => lauf(() => { Z.mat = JSON.parse(JSON.stringify(MAT)); MaterialWaechter({ weeks: [], mitarbeiter: MA }); });

const LAGE = {
  heute: "2026-12-04", feiertage: [],
  funktionen: [{ id: "lager_fuhrpark", name: "lager_fuhrpark", position: 1 }, { id: "material_logistik", name: "material_logistik", position: 2 }],
  aufgaben: [], ablaeufe: MODELLE.modelle ? MODELLE.modelle : MODELLE,
  entscheidungen: [{ draht_id: "S96", entscheidung: "ja", stufe: 1 }, { draht_id: "S100", entscheidung: "ja", stufe: 1 },
    { draht_id: "S101", entscheidung: "ja", stufe: 1 }, { draht_id: "S102", entscheidung: "ja", stufe: 1 }],
  glocken: [{ typ: "fz_tuev", objekt: "fz-tuev:fz5:2026-12-09:7:dispo:fuhrpark" }],
  dossiers: [],
  ereignisse: [{ typ: "fuhrpark:tuev_faellig", objekt: "fz5.20261209" }, { typ: "fuhrpark:adac_faellig", objekt: "fz5.20261210" },
    { typ: "material:miete_ende", objekt: "mi-1.20261205" }, { typ: "material:bestand_niedrig", objekt: "a-leer" }],
};
const ANTWORTEN = [
  { gruppe: "fuhrpark", data: [{ typ: "fuhrpark:tuev_faellig", objekt: "fz5.20261209" }, { typ: "fuhrpark:adac_faellig", objekt: "fz5.20261210" }] },
  { gruppe: "material", data: [{ typ: "material:miete_ende", objekt: "mi-1.20261205" }] },
  { gruppe: "rechnung", data: { aus: true } },
];
const netzAus = () => {
  const katalog = DV.drahtKatalog(false);
  return {
    katalog: md5(katalog), lauf: md5(NL.netzLauf({ lage: LAGE, register: KERN.register, vorschlaege: katalog })),
    register: md5(SR.signalRegister()), regeln: md5(SR.netzSignalRegeln()), kanal: md5(SR.KANAL_VORSCHLAEGE),
    sammeln: md5(NL.ereignisseSammeln(ANTWORTEN)), gruppen: md5(NL.NETZ_EREIGNIS_GRUPPEN),
    sicht: md5(verbindungenSicht([{ draht_id: "S96", entscheidung: "ja", stufe: 1, version: 1 }], { modelle: [] })),
    fehlend: md5(DV.FEHLENDE_SIGNALE),
  };
};

// Les empreintes d'HIER (base 3ae450df14, avant toute ligne du lot ; prises par ce banc sur le code d'origine)
const HIER = {
  fuhrpark: "8a2f2449c842a8f98cdb37083a68f76c", fuehrerschein: "b109a9019039549f33417749ae83dc6b", material: "2f2b7545d1c12b51eaf0ffa1a60c2a87",
  netz: "4ec202e6b46fc806efe83082dccb83c0",   // M3-LN (08.12, 954f8f57ca) : LAUF_VERSION « 2026-12-08.1 » (témoin du redéploiement R39 + S109) — seul écart, prouvé : avec l'ancienne version « 2026-12-06.1 », ce banc est vert en entier (15/15) sur 038c56ac34 (avant : 2978fcef…) ; M40-P8 (06.12) netz-libelles-alt ④ : + les titres des trois Ereignisse sans libellé (avant ④ : 1daa6305…) ; netz-libelles-alt ③ : + les titres des Ketten (avant ③ : 0df3b071…) ; netz-libelles-alt ② : + les titres des Regeln (texte de entscheidungen.js) (avant ② : f0692913…) ; netz-libelles-alt ① : les titres des Meldungen de la vue Verbindungen disent le texte de GLOCKE_TEXT (hier 8fb452a5…) — seul écart : les titres, la structure est prouvée inchangée par netz-libelles-alt ⓪ ; M40-P8 (06.12) lot T15-bis : LAUF_VERSION « 2026-12-06.1 » (témoin du redéploiement demandé par M3) — seul écart, prouvé : avec les accroches S104–S108 et l'ancienne version, ce banc est vert en entier (15/15) sous c5206b053003ffe9a48ea1a019c26c4a (hier) ; M10-A1 intégration 4 : la base contient T2, dont le passage porte LAUF_VERSION « 2026-12-04.1 » (témoin du redéploiement) — seul écart du passage, prouvé par diff du JSON ; catalogue, registre, règles, canaux, groupes, vue et faits manquants : md5 inchangés (hier sur 3ae450df14 : 16471feaa59e37a69b0d1d59d2641874)
};

beforeEach(() => { Z.uhr = { aktiv: false, uebernommen: [] }; karte(); });
afterEach(() => { _readFromFuerBank(null); });

describe("T4+T5 · ① AUS : le navigateur et le Netz d'hier, à l'octet", () => {
  it("les trois sentinelles envoient et retirent comme hier (md5)", async () => {
    const f = await fuhrpark(); const fs = await fuehrerschein(); const m = await material();
    if (process.env.T45_ZEIGEN) console.log("HIER", JSON.stringify({ fuhrpark: md5(f), fuehrerschein: md5(fs), material: md5(m), netz: md5(netzAus()) }));
    expect(f.senden.flat().some((n) => n.id.includes(":60:")), "le palier 60 du TÜV sonne au navigateur sous AUS").toBe(true);
    expect(fs.senden.flat().some((n) => n.id.includes(":60:")), "le palier 60 du permis sonne au navigateur sous AUS").toBe(true);
    expect(m.senden.flat().some((n) => n.typ === "material_bestand_niedrig")).toBe(true);
    expect({ fuhrpark: md5(f), fuehrerschein: md5(fs), material: md5(m) }).toEqual({ fuhrpark: HIER.fuhrpark, fuehrerschein: HIER.fuehrerschein, material: HIER.material });
  });

  it("le Netz (catalogue, passage, registre, groupes, vue Verbindungen) : md5 d'hier", () => {
    expect(md5(netzAus())).toBe(HIER.netz);
  });

  it("une clé du lot posée à « aus » (ou toute autre valeur) vaut AUS", async () => {
    karte(Object.fromEntries(Object.values(SCHLUESSEL).map((k) => [k, "aus"])));
    Z.uhr = { aktiv: true, uebernommen: [] };
    expect({ fuhrpark: md5(await fuhrpark()), fuehrerschein: md5(await fuehrerschein()), material: md5(await material()) })
      .toEqual({ fuhrpark: HIER.fuhrpark, fuehrerschein: HIER.fuehrerschein, material: HIER.material });
    expect(md5(netzAus())).toBe(HIER.netz);
  });
});

describe("T4+T5 · ① AUS : les nouvelles entrées rendent les objets d'hier", () => {
  it("drahtKatalog, netzEreignisGruppen, ereignisseSammeln, signalRegister : clés AUS = hier (même objet / md5)", () => {
    const aus = Object.fromEntries(Object.values(DV.DRAHT_T45_SCHALTER).map((k) => [k, false]));
    expect(DV.drahtKatalog(false, aus)).toBe(DV.DRAHT_VORSCHLAEGE);
    expect(DV.drahtKatalog(false, null)).toBe(DV.DRAHT_VORSCHLAEGE);
    expect(NL.netzEreignisGruppen(false)).toBe(NL.NETZ_EREIGNIS_GRUPPEN);
    expect(md5(NL.ereignisseSammeln(ANTWORTEN, NL.netzEreignisGruppen(false)))).toBe(md5(NL.ereignisseSammeln(ANTWORTEN)));
    expect(md5(SR.signalRegister({ server: { [SCHLUESSEL.adac]: false, [SCHLUESSEL.miete]: false } }))).toBe(md5(SR.signalRegister()));
  });
});

describe("T4+T5 · ② AN (clé + horloge des gardiens) : le serveur sonne, le navigateur se tait — une sonnerie par fait", () => {
  it("TÜV : plus de palier 60 dans le lot ; il reste au soll (aucun retrait à tort) ; le reste = hier", async () => {
    const hier = await fuhrpark();
    karte({ [SCHLUESSEL.tuev60]: "an" }); Z.uhr = { aktiv: true, uebernommen: [] };
    const an = await fuhrpark();
    const ist60 = (n) => /^fz-tuev:[^:]+:[^:]+:60:/.test(n.id);
    expect(hier.senden.flat().filter(ist60).length).toBe(5);   // fz45 (Büro ×2 + Fahrer) et fz60 (Büro ×2)
    expect(an.senden.flat().some(ist60)).toBe(false);
    expect(md5(an.senden.flat())).toBe(md5(hier.senden.flat().filter((n) => !ist60(n))));
    expect(an.raeumen).toEqual(hier.raeumen);                  // même soll : les cloches du serveur restent
  });
  it("permis : plus de palier 60 dans le lot ; même balayage", async () => {
    const hier = await fuehrerschein();
    karte({ [SCHLUESSEL.fs60]: "an" }); Z.uhr = { aktiv: true, uebernommen: [] };
    const an = await fuehrerschein();
    const ist60 = (n) => n.id.startsWith("fz-fs:m-1:2027-01-20:60:");
    expect(hier.senden.flat().filter(ist60).length).toBe(2);
    expect(an.senden.flat().some(ist60)).toBe(false);
    expect(md5(an.senden.flat())).toBe(md5(hier.senden.flat().filter((n) => !ist60(n))));
    expect(an.raeumen).toEqual(hier.raeumen);
  });
  it("Mindestbestand : ni émis ni retiré par le navigateur ; les autres familles = hier", async () => {
    const hier = await material();
    karte({ [SCHLUESSEL.bestand]: "an" }); Z.uhr = { aktiv: true, uebernommen: [] };
    const an = await material();
    const best = (n) => n.typ === "material_bestand_niedrig";
    expect(hier.senden.flat().filter(best).map((n) => n.id)).toEqual(["material-bestand:a-leer", "material-bestand:a-knapp"]);
    expect(an.senden.flat().some(best)).toBe(false);
    expect(md5(an.senden.flat())).toBe(md5(hier.senden.flat().filter((n) => !best(n))));
    expect(an.raeumen.some((r) => r.praefix === "material-bestand:")).toBe(false);
    expect(an.raeumen).toEqual(hier.raeumen.filter((r) => r.praefix !== "material-bestand:"));
  });
  it("ADAC et Miete : le navigateur n'avait aucune cloche — clé AN, il n'en invente pas", async () => {
    karte({ [SCHLUESSEL.adac]: "an", [SCHLUESSEL.miete]: "an" }); Z.uhr = { aktiv: true, uebernommen: [] };
    const f = await fuhrpark(); const m = await material();
    expect(md5(f)).toBe(HIER.fuhrpark); expect(md5(m)).toBe(HIER.material);
  });
});

describe("T4+T5 · ③ AN mais horloge arrêtée : le navigateur garde tout (jamais aucun porteur)", () => {
  it("les trois clés serveur AN, aktiv = false → md5 d'hier", async () => {
    karte({ [SCHLUESSEL.tuev60]: "an", [SCHLUESSEL.fs60]: "an", [SCHLUESSEL.bestand]: "an" }); Z.uhr = { aktiv: false, uebernommen: [] };
    expect({ fuhrpark: md5(await fuhrpark()), fuehrerschein: md5(await fuehrerschein()), material: md5(await material()) })
      .toEqual({ fuhrpark: HIER.fuhrpark, fuehrerschein: HIER.fuehrerschein, material: HIER.material });
  });
});

describe("T4+T5 · ④ les liens du lot : sous leur clé seulement, valides, plafonnés", () => {
  const alle = () => Object.fromEntries(Object.values(DV.DRAHT_T45_SCHALTER).map((k) => [k, true]));
  it("chaque lien sous SA clé, à la fin du catalogue", () => {
    expect(DV.drahtKatalog(false, { [SCHLUESSEL.adac]: true }).slice(-1).map((d) => d.id)).toEqual(["S100"]);
    expect(DV.drahtKatalog(false, { [SCHLUESSEL.miete]: true }).slice(-1).map((d) => d.id)).toEqual(["S101"]);
    expect(DV.drahtKatalog(true, alle()).slice(-3).map((d) => [d.id, d.von, d.nach])).toEqual([
      ["S100", "ereignis:fuhrpark:adac_faellig", "fahrzeug"], ["S101", "ereignis:material:miete_ende", "mietmaterial"],
      ["S102", "ereignis:material:bestand_niedrig", "materialbestellung"]]);
    expect(DV.drahtKatalog(false, alle()).length).toBe(DV.DRAHT_VORSCHLAEGE.length + 3);
  });
  it("valides au noyau (Ablauf connu, source jugeable) ; niveau 1 au plus (geld), même demandé plus haut", () => {
    const v = kernVerdrahten({ register: KERN.register, ablaeufe: MODELLE.modelle, draehte: DV.drahtKatalog(false, alle()), stichtag: "2026-12-04" });
    const t45 = ["S100", "S101", "S102"];
    expect(v.befunde.filter((b) => t45.includes(b.draht))).toEqual([]);
    expect(v.startet.filter((d) => t45.includes(d.id)).map((d) => d.id)).toEqual(t45);
    for (const d of DV.DRAHT_T45_1204) expect(stufeVon(d, { [d.id]: 3 }).stufe).toBe(1);
  });
  it("le passage du Netz : AUS rien de neuf ; AN (et « Ja » de la Leitung) une proposition par fait, niveau 1", () => {
    const aus = NL.netzLauf({ lage: LAGE, register: KERN.register, vorschlaege: DV.drahtKatalog(false) });
    expect(aus.zeilen.map((z) => z.draht_id)).toEqual(["S96"]);
    const an = NL.netzLauf({ lage: LAGE, register: KERN.register, vorschlaege: DV.drahtKatalog(false, alle()) });
    expect(an.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.anlass, z.stufe])).toEqual([
      ["S96", "starten", "fahrzeug", "fuhrpark:tuev_faellig:fz5.20261209", 1],
      ["S100", "starten", "fahrzeug", "fuhrpark:adac_faellig:fz5.20261210", 1],
      ["S101", "starten", "mietmaterial", "material:miete_ende:mi-1.20261205", 1],
      ["S102", "starten", "materialbestellung", "material:bestand_niedrig:a-leer", 1]]);
    // sans décision de la Leitung : rien (le lien reste « offen »)
    const ohneJa = NL.netzLauf({ lage: { ...LAGE, entscheidungen: LAGE.entscheidungen.filter((e) => e.draht_id === "S96") }, register: KERN.register, vorschlaege: DV.drahtKatalog(false, alle()) });
    expect(ohneJa.zeilen.map((z) => z.draht_id)).toEqual(["S96"]);
    // les mots de l'écran : le jour, l'id d'app, jamais une plaque ni un montant
    const t = vorschlagText(an.zeilen[1], { modelle: MODELLE.modelle });
    expect([t.anlass, t.quelle]).toEqual(["Fahrzeug", "Ereignis · ADAC-Schutz endet am 10.12.2026"]);
    expect(vorschlagText(an.zeilen[2], { modelle: MODELLE.modelle }).quelle).toBe("Ereignis · Rückgabe an den Vermieter geplant am 05.12.2026");
  });
  it("le groupe D2 material : seulement sous une clé material", () => {
    expect(NL.ereignisseSammeln(ANTWORTEN).ereignisse.some((e) => e.typ.startsWith("material:"))).toBe(false);
    expect(NL.ereignisseSammeln(ANTWORTEN, NL.netzEreignisGruppen(true)).ereignisse.map((e) => e.typ))
      .toEqual(["fuhrpark:tuev_faellig", "fuhrpark:adac_faellig", "material:miete_ende"]);
  });
  it("le registre : les signaux serveur (ADAC, Miete) seulement clé AN, routés vers la fonction qui porte la tâche", () => {
    const r = SR.signalRegister({ server: { [SCHLUESSEL.adac]: true, [SCHLUESSEL.miete]: true } });
    expect(r.slice(-2).map((x) => [x.typ, x.familie, x.funktion_id, x.stand])).toEqual([
      ["adac_laeuft_ab", "server", "lager_fuhrpark", "zugeordnet"], ["miete_ende", "server", "material_logistik", "zugeordnet"]]);
    expect(SR.signalRegister().some((x) => x.typ === "bestand_niedrig" && x.funktion_id === "material_logistik")).toBe(true);
  });
  it("l'écran « Verbindungen » : S100–S102 sous leurs clés, « offen » et « neu », plafond 1", () => {
    karte({ [SCHLUESSEL.adac]: "an", [SCHLUESSEL.miete]: "an", [SCHLUESSEL.bestand]: "an" });
    const e = verbindungenSicht([], { modelle: MODELLE.modelle }).eintraege.filter((x) => ["S100", "S101", "S102"].includes(x.id));
    expect(e.map((x) => [x.id, x.stand, x.neu, x.maxStufe])).toEqual([["S100", "offen", true, 1], ["S101", "offen", true, 1], ["S102", "offen", true, 1]]);
    karte({ [SCHLUESSEL.adac]: "an" });
    expect(verbindungenSicht([], { modelle: [] }).eintraege.filter((x) => /^S10[0-2]$/.test(x.id)).map((x) => x.id)).toEqual(["S100"]);
  });
});
