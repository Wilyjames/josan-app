// ============================================================
//  I157d (besoin compte 2, besoins/I157d de 014d6f0493 ; ordre COORD 07:58Z, voie (a)) — PREUVE des patchs 01 (istMeineSchicht)
//  et 02 (alleSchichtenVon / eigeneSchichtenVon / magasin) sous ma:sicht_nur_ich_1219. Banc de compte 2 (preuve-i157d.test.js.txt)
//  repris tel quel, PLUS la paie simulée : lib/woche.js et les 36 autres modules de paie de la chaîne ne sont jamais chargés.
//  AUS : chaque sortie = aus-gold.json, relevé sur le code d'AVANT les patchs (même paie simulée), à l'octet.
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { NUR_ICH_SCHALTER } from "../../modules/maHeute/nurIch1219.js";
import { istMeineSchicht } from "../../modules/einsatzsteuerung/meineSchicht.js";
import * as L from "../../modules/bestaetigung/logic.js";
import { bestaetigungRepository, CONF_KEY } from "../../modules/bestaetigung/repository.js";

// ── PAIE SIMULÉE (voie (a), COORD 07:58Z) : chaque module de paie de la chaîne est remplacé par une fabrique ; aucun n'est
//    chargé, aucun n'est ouvert. Les noms viennent des lignes d'import des fichiers NON-paie (scratch mock-namen.mjs). Les seules
//    doublures avec un comportement sont celles de lib/woche.js que ce banc traverse : weekEinsaetze (une Schicht par case
//    nommée : block, tag, pi, name, maId, zählt), schnappschuss / fingerprint / gleicherFingerprint (déterministes), normZeit,
//    setBestaetigungsTor (rien). Tout le reste : une fonction qui ne rend rien.
//    C2-ROUGES-SUITE (21.12) : depuis 7c42b5186aa (L9), schnappschuss vit dans lib/schichtKern.js (non doublé) : la vraie
//    fonction tourne ; aus-gold.json a pris ses « snap » réels (d, u, b, t, f), tout le reste de l'or est inchangé.
const H = vi.hoisted(() => {
  const stub = (n) => { const f = () => undefined; f.toString = () => String(n); return f; };
  const modul = (namen) => { const o = { __paieSimuliert: true }; for (const n of namen) o[n] = n === "default" ? stub("default") : (/^[A-Z0-9_]+$/.test(n) ? n : stub(n)); return o; };
  const woche = () => {
    const o = modul(["MAT_STATUS", "NICHT_DURCHGEFUEHRT", "allEinsaetze", "bestaetigungsTorLesen", "blockDays"]);
    o.weekEinsaetze = (w) => { const out = []; ((w && w.blocks) || []).forEach((b, bi) => (b.pers || []).forEach((p, pi) => (p.perDay || []).forEach((z, tag) => {
      if (!z || !String(z.gemeldet || "").trim()) return;
      out.push({ id: `${bi}-${tag}-${pi}`, weekTag: w.tag, block: bi, tag, pi, name: z.gemeldet, maId: z.maId || "", baustelle: (b.titles || [])[tag] || "",
        uhrzeit: ((b.days || [])[tag] || {}).uhrzeit || "", funktion: z.funktion || "", wirk: { zaehlt: true }, unbestaetigt: false });
    }))); return out; };
    o.schnappschuss = (e, monday) => ({ datum: `${String(monday || "").slice(0, 10)}+${e.tag}`, uhrzeit: e.uhrzeit || "", baustelle: e.baustelle || "" });
    o.fingerprint = (s) => JSON.stringify(s || null);
    o.gleicherFingerprint = (a, b) => String(a) === String(b);
    o.normZeit = (x) => x;
    o.setBestaetigungsTor = () => {};
    return o;
  };
  return { modul, woche };
});
vi.mock("../../lib/lohn.js", () => H.modul(["LNW_BIS_2400", "LNW_ZUSCHLAEGE_WIE_PAIE", "LOHNART_GRUNDLOHN", "RENTABILITAET_WIE_PAIE", "ZUSCHLAG_DEF", "deutscheFeiertage", "feiertageFuerJahr", "geldLinie", "isSakraEinsatz", "isSakraFn", "istEinsatz", "istTagVersatz", "kategorienLohn", "konstatOffen", "lohnMonatSperrtKosten", "lohnSchalterAn", "lohnStamm", "lohnVoll", "maByName", "mitUezTagesVorlauf", "netMinutes", "normSd", "rateFor", "statusWirkung", "vmaRegelAm", "vmaTagesSatz", "zuschlaegeFuer", "zuschlagPflicht", "zuschlagRegelnAm"]));
vi.mock("../../lib/lohnEinstellungenWirkung.js", () => H.modul(["lohnEinstellungWert"]));
vi.mock("../../lib/lohnEntscheide1111.js", () => H.modul(["LOHN_ENTSCHEIDE_SCHALTER", "lohnEntscheidAn", "lohnEntscheideQuelle"]));
vi.mock("../../lib/lohnKontoProfile.js", () => H.modul(["istLohnRecht", "kontoProfile"]));
vi.mock("../../lib/lohnMineurs.js", () => H.modul(["LOHN_MINEURS", "lohnMineurAn"]));
vi.mock("../../lib/lohnSchalter1117b1e.js", () => H.modul(["bueroEinsaetzeFuer"]));
vi.mock("../../lib/lohnarten.js", () => H.modul(["ABZUG_LOHNARTEN", "VMA_LOHNART"]));
vi.mock("../../lib/lohnsaetze.js", () => H.modul(["STAMMDATEN_KEY"]));
vi.mock("../../lib/woche.js", () => H.woche());
vi.mock("../../modules/antraege/lohnAuditFix1208.js", () => H.modul(["loeschSperre", "vorschussSperrstandPruefen", "vorschussZielMonat"]));
vi.mock("../../modules/dateien/lohnexport.js", () => H.modul(["glockenDateien", "lohnExportRepository"]));
vi.mock("../../modules/dokumentation/buecher/lohn.js", () => H.modul(["LOHN_DOMAENEN", "lohnbuch"]));
vi.mock("../../modules/fuhrpark/lohnEntscheidung.js", () => H.modul(["lohnEntscheidungenLesen"]));
vi.mock("../../modules/lohn/auditFix1208.js", () => H.modul(["auditFix1208An"]));
vi.mock("../../modules/lohn/azk.js", () => H.modul(["AZK_KORREKTUR_KEY"]));
vi.mock("../../modules/lohn/azkAuszahlungMonat.js", () => H.modul(["azkAuszahlungStatistik"]));
vi.mock("../../modules/lohn/azkEinstellungenRegel.js", () => H.modul(["AZK_EINSTELLUNGEN_KEY"]));
vi.mock("../../modules/lohn/buero.js", () => H.modul(["bueroAbwesenheitDazu", "bueroKategorienJeMa", "bueroLohnMonat", "bueroRepository"]));
vi.mock("../../modules/lohn/fuhrparkAbzug.js", () => H.modul([]));
vi.mock("../../modules/lohn/istGilt.js", () => H.modul([]));
vi.mock("../../modules/lohn/klaerung.js", () => H.modul([]));
vi.mock("../../modules/lohn/logic.js", () => H.modul(["mindestAusGeld"]));
vi.mock("../../modules/lohn/lohnGruppeKategorien.js", () => H.modul(["kategorienQuellenJeFiche"]));
vi.mock("../../modules/lohn/lohnGruppeMaId.js", () => H.modul(["fichenMitNamen", "lohnGruppeMaIdAn", "lohnGruppeResolver"]));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => H.modul(["lohnGruppeQuelleSetzen"]));
vi.mock("../../modules/lohn/lohnMonatQuelle.js", () => H.modul([]));
vi.mock("../../modules/lohn/lohnMonatRezept.js", () => H.modul([]));
vi.mock("../../modules/lohn/mindestGrund.js", () => H.modul(["mindestGrundPruefen"]));
vi.mock("../../modules/lohn/nachweis.js", () => H.modul(["KATEGORIE_VORRANG", "arbeitsTageVon", "einTagEineKategorie", "istLeserFuer", "kategorienAusDaten"]));
vi.mock("../../modules/lohn/rechte.js", () => H.modul(["darfLohn", "lohnSchreibRollen", "rechtEntzogenText"]));
vi.mock("../../modules/lohn/repository.js", () => H.modul([]));
vi.mock("../../modules/lohn/sonderfall.js", () => H.modul([]));
vi.mock("../../modules/lohn/vertragsWochen.js", () => H.modul(["vertragsWochenstunden"]));
vi.mock("../../modules/statistik/lohnPforte.js", () => H.modul([]));
vi.mock("../../modules/statistik/lohnSichtbarkeit.js", () => H.modul(["istKleineGruppe"]));
vi.mock("../../modules/statistik/lohnkosten.js", () => H.modul(["lohnkostenFehlenAusSumme", "mitLohnkosten"]));
vi.mock("../../modules/zeitbefund/maLohnSicht.js", () => H.modul(["abrechnungGlocke", "korrekturGlocke", "korrekturGlockeWeg", "maLohnGlockeSenden", "maLohnGlockeZurueckziehen"]));

const setzen = (an) => schalterLeserSetzen(() => (an ? { [NUR_ICH_SCHALTER]: "an" } : {}));
afterAll(() => { schalterLeserSetzen(null); setDemo(false); });
const N = "Anna Selbst", ID = "ma-selbst-11", ANDERE = "ma-andere-22";
const zelle = (o = {}) => ({ funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const kasten = (titel, uhr, z) => ({
  titles: Array.from({ length: 7 }, (_, d) => (d < 5 ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => (d < 5 ? { uhrzeit: uhr, kunde: "Kunde Test", status: "" } : { uhrzeit: "", kunde: "", status: "" })),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? zelle(z) : zelle())) }], mat: [],
});
let nr = 0;
const woche = () => { nr += 1; return { tag: `2026-KW5${nr}-i157d`, monday: "2026-12-14", blocks: [
  kasten("Baustelle Nord", "06:00-14:00", { gemeldet: N, abgerechnet: N, maId: ID, abMaId: ID }),
  kasten("Gleis Zweitanna", "15:00-21:00", { gemeldet: N, abgerechnet: N }),                          // l'homonyme SANS maId
  kasten("Bahnhof Drittanna", "22:00-05:00", { gemeldet: N, abgerechnet: N, maId: ANDERE, abMaId: ANDERE }),
] }; };
const kastenVon = (k) => Number(/^b(\d+):/.exec(k)[1]);
const fremde = (keys) => keys.filter((k) => kastenVon(k) !== 0);
const meinE = (w, d = 0) => ({ id: `0-${d}-0`, block: 0, tag: d, pi: 0, name: N, maId: ID, baustelle: "Baustelle Nord", uhrzeit: "06:00-14:00", funktion: "150 SA" });
const LEGACY = "2026-12-10T08:00:00.000Z|app";

async function welt() {
  const w = woche();
  await sSet(CONF_KEY, { [L.wKey(w.tag, N)]: LEGACY });
  return w;
}
const eintrag = (r, tag) => Object.entries(r.conf2).filter(([k]) => k.startsWith(tag)).map(([, v]) => v)[0] || { schichten: {} };
const bestaetigt = (r, tag) => Object.entries(eintrag(r, tag).schichten).filter(([, v]) => v && v.st === "bestaetigt").map(([k]) => k).sort();

/** Les quatre gestes, sur un monde neuf chacun. */
async function gesten() {
  const out = {};
  { // la cloche (App.jsx l. 19884) — et befehle.js l. 223 (même appel au magasin : alleSchichtenVon(week, name), maId: einsatz.maId)
    const w = await welt(); const e = meinE(w);
    await bestaetigungRepository.antwort({ tag: w.tag, name: N, maId: ID, monday: w.monday, schichtKey: L.sKey(e), status: "bestaetigt",
      grund: null, snap: L.schnappschuss(e, w.monday), alleSchichten: L.alleSchichtenVon(w, N), baustelle: e.baustelle, ziel: { weekTag: w.tag, bi: 0, tag: 0 } });
    out.glocke = bestaetigt(await bestaetigungRepository.list(w.tag), w.tag);
  }
  { // Ganze Woche (befehle.js l. 272) : alleSchichtenVon(week, name, maId de session)
    const w = await welt(); const e = meinE(w);
    await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: N, maId: ID,
      faellige: [{ schichtKey: L.sKey(e), snap: L.schnappschuss(e, w.monday), maId: ID }], alleSchichten: L.alleSchichtenVon(w, N, ID) });
    out.woche = bestaetigt(await bestaetigungRepository.list(w.tag), w.tag);
  }
  { // le cache optimiste (logic.js l. 570, hooks.js l. 105)
    const w = woche();
    const d = L.optimistischeAntwort({ conf: { [L.wKey(w.tag, N)]: LEGACY }, conf2: {} }, w, meinE(w), "bestaetigt", null, new Date("2026-12-15T09:00:00Z"));
    out.optimistisch = Object.entries(Object.values(d.conf2)[0].schichten).filter(([, v]) => v.st === "bestaetigt").map(([k]) => k).sort();
  }
  { // contre-épreuve bureau : procuration (stellvertretend) — inchangée sous les deux réglages
    const w = await welt(); const e = meinE(w);
    await bestaetigungRepository.antwort({ tag: w.tag, name: N, maId: ID, monday: w.monday, schichtKey: L.sKey(e), status: "bestaetigt",
      grund: "Telefonisch bestätigt", quelle: "telefon", stellvertretend: true, erfasstVon: "Einsatzleitung Test",
      snap: L.schnappschuss(e, w.monday), alleSchichten: L.alleSchichtenVon(w, N), baustelle: e.baustelle, ziel: { weekTag: w.tag, bi: 0, tag: 0 } });
    out.stellvertretend = bestaetigt(await bestaetigungRepository.list(w.tag), w.tag);
  }
  return out;
}
const rein = () => {
  const w = woche(); const key = (l) => l.map((s) => s.schichtKey).sort();
  return {
    alle: L.alleSchichtenVon(w, N), mitId: L.alleSchichtenVon(w, N, ID), keys: key(L.alleSchichtenVon(w, N)),
    ist: [istMeineSchicht({ name: N }, { id: ID }, N), istMeineSchicht({ name: N, maId: ID }, { id: ID }, N),
      istMeineSchicht({ name: N, maId: ANDERE }, { id: ID }, N), istMeineSchicht({ name: N, maId: ID }, {}, N), istMeineSchicht({ name: N }, null, N)],
  };
};

beforeEach(() => { setDemo(true); setVerlaufAkteur(null); });

describe("I157d · AUS : l'app d'avant (sorties figées, homonyme compris)", () => {
  it("AUS · sorties pures et gestes ; l'homonyme sans maId est déplié sous la clé du MA (la fuite d'avant, figée)", async () => {
    setzen(false);
    const r = rein(); const g = await gesten();
    if (process.env.I157D_DUMP) writeFileSync(process.env.I157D_DUMP, JSON.stringify({ r: { ...r, alle: r.alle.map((s) => s.schichtKey) , mitId: r.mitId.map((s) => s.schichtKey) }, r_voll: r, g }, null, 1));
    const gold = JSON.parse(readFileSync(new URL("./aus-gold.json", import.meta.url), "utf8"));   // relevé sur le code d'avant les patchs
    expect(JSON.parse(JSON.stringify({ r: { ...r, alle: r.alle.map((s) => s.schichtKey), mitId: r.mitId.map((s) => s.schichtKey) }, r_voll: r, g }))).toEqual(gold);
    expect(r.alle).toHaveLength(15);
    expect(r.mitId).toHaveLength(10);                                    // M3 : l'autre maId sort ; la case sans maId reste
    expect(r.alle.every((s) => !("maId" in s))).toBe(true);              // AUS : la forme d'hier, sans champ ajouté
    expect(r.ist).toEqual([true, true, false, true, true]);
    expect(fremde(g.glocke).map(kastenVon)).toContain(1);                // la fuite d'avant : la case de l'homonyme confirmée sous la clé du MA
    expect(fremde(g.optimistisch).map(kastenVon)).toContain(1);
    expect(fremde(g.woche).map(kastenVon)).toContain(1);
    expect(g.stellvertretend).toEqual(g.glocke);
    if (L.eigeneSchichtenVon) { const a = [{ schichtKey: "b1:t0:p0" }]; expect(L.eigeneSchichtenVon(a, ID)).toBe(a); }
  });
});

describe("I157d · AN : le MA ne voit plus rien de l'homonyme (0 fuite)", () => {
  it("01 · istMeineSchicht : une case sans maId (ou une fiche sans id) n'est jamais « ma » Schicht ; la case à mon maId : toujours", () => {
    setzen(true);
    expect(rein().ist).toEqual([false, true, false, false, false]);
  });
  it("02 · alleSchichtenVon : avec maId, seules mes cases (5), chacune porte son maId ; sans maId d'appelant : les 15, chacune marquée", () => {
    setzen(true);
    const r = rein();
    expect(r.mitId.map((s) => s.schichtKey).every((k) => kastenVon(k) === 0)).toBe(true);
    expect(r.mitId).toHaveLength(5);
    expect(r.mitId.every((s) => s.maId === ID)).toBe(true);
    expect(r.alle).toHaveLength(15);
    expect(r.alle.filter((s) => s.maId === null).every((s) => kastenVon(s.schichtKey) === 1)).toBe(true);
  });
  it("02 · cloche, befehle l. 223, Ganze Woche, cache optimiste : 0 Schicht de l'homonyme dépliée ; mes 5 Schichten, oui", async () => {
    setzen(true);
    const g = await gesten();
    for (const k of ["glocke", "woche", "optimistisch"]) {
      expect(fremde(g[k])).toEqual([]);
      expect(g[k]).toHaveLength(5);
    }
  });
  it("02 · contre-épreuve : la procuration du bureau (stellvertretend) reste celle d'AUS", async () => {
    setzen(false); const aus = (await gesten()).stellvertretend;
    setzen(true); const an = (await gesten()).stellvertretend;
    expect(an.map(kastenVon)).toEqual(aus.map(kastenVon));
  });
  it("02 · eigeneSchichtenVon : compte sans id → rien ; Schicht sans champ maId (file d'avant l'allumage) → passe ; rien retiré → même référence", () => {
    setzen(true);
    expect(L.eigeneSchichtenVon([{ schichtKey: "b0:t0:p0", maId: ID }], null)).toEqual([]);
    const alt = [{ schichtKey: "b1:t0:p0" }]; expect(L.eigeneSchichtenVon(alt, ID)).toBe(alt);
    const mein = [{ schichtKey: "b0:t0:p0", maId: ID }]; expect(L.eigeneSchichtenVon(mein, ID)).toBe(mein);
  });
});
