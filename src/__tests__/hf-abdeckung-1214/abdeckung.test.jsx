// ============================================================
//  HOTFIX 14.12 — clé hotfix:abdeckung_1214 (lib/hotfixAbdeckung1214.js ; fiche docs/schalter/hotfix-abdeckung-1214.md).
//  « Abdeckung der nächsten Wochen » disait « 1 Woche nicht gedeckt — 192 Personentage fehlen », KW 51 « Bedarf 192 ·
//  einsetzbar 0 », unsicher 0. Cause reproduite ici : sous un profil Dispo qui ne lit pas les pièces médicales, chaque
//  (personne, jour à venir) attend le verdict du serveur (planbar_medizinisch) ; « wird geprüft » = planbar: false, et
//  la prévision le comptait comme une exclusion « Nachweis » — TOUT l'effectif. Le banc joue la vraie porte
//  (bedarfsprognose → maPlanbar → medizinUrteil → abdeckung4Wochen → abdeckungBefund), le serveur remplacé par
//  medizinRpcSetzen. AUS : l'app d'aujourd'hui (le défaut est épinglé tel quel) ; AN : jamais « 0 einsetzbar » pour
//  une source non lue ou incomplète.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { HF_ABDECKUNG_SCHALTER, hfAbdeckungAn, nurNichtGeprueft } from "../../lib/hotfixAbdeckung1214.js";
import { bedarfsprognose, UNSICHER } from "../../lib/bedarfsprognose.js";
import { abdeckung4Wochen } from "../../modules/zwillingRegler/etape6/vorausblick.js";
import { abdeckungBefund } from "../../modules/zwillingRegler/verhalten/appZwilling.js";
import { PlanZwilling } from "../../modules/zwillingRegler/verhalten/AppZwilling.jsx";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../../modules/verwaltung/medizinUrteil.js";

const karte = (an) => schalterLeserSetzen(() => (an ? { [HF_ABDECKUNG_SCHALTER]: "an", "zwilling:modul_verhalten_1213": "an" } : {}));
afterEach(() => { schalterLeserSetzen(null); medizinZuruecksetzen(); medizinRpcSetzen(null); });
const ruhe = async () => { for (let i = 0; i < 5; i += 1) await new Promise((r) => setTimeout(r, 0)); };

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const BAHNARZT = { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true };
/** La semaine PROCHAINE (dans la fenêtre du serveur) : une case « 150 SA » non pourvue, lundi et mardi ;
 *  deux personnes libres, disponibles (« ja ») les deux jours. Bedarf 2, capacité possible 4. */
function welt(extra = {}) {
  const h0 = new Date();
  const mo = new Date(Date.UTC(h0.getFullYear(), h0.getMonth(), h0.getDate() + 7 - ((h0.getDay() + 6) % 7)));
  const iso = (n) => new Date(mo.getTime() + n * 864e5).toISOString().slice(0, 10);
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days: Array(7).fill(null).map(leerTag), pers: [], mat: [] };
  for (const d of [0, 1]) b.days[d] = { ...b.days[d], uhrzeit: "06:00 - 14:00", kunde: "Musterkunde" };
  const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (const d of [0, 1]) p.perDay[d] = { funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "" };
  b.pers.push(p);
  return { weeks: [{ tag: "x", monday: mo.toISOString(), blocks: [b] }],
    sd: { mitarbeiter: [{ id: "m-a", name: "A. Muster" }, { id: "m-b", name: "B. Beispiel" }] },
    verf: { "m-a": { [iso(0)]: "ja", [iso(1)]: "ja" }, "m-b": { [iso(0)]: "ja", [iso(1)]: "ja" } },
    antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [BAHNARZT], qualis: null, horizontKW: 2, jetzt: new Date(), ...extra };
}
const zeile = (p) => { const z = p.zeilen[0]; return { bedarf: z.bedarf, k: z.kapazitaet, u: z.unsicher, nach: z.detail.nachGrund }; };
const ablauf = (w) => abdeckungBefund({ abdeckung: abdeckung4Wochen(bedarfsprognose(w)) });
const dispoWartet = () => { medizinRpcSetzen(() => new Promise(() => {})); medizinProfilSetzen("dispo"); };

describe("hotfix:abdeckung_1214 — la clé", () => {
  it("éteinte sans carte, allumée par « an » seulement", () => {
    karte(false); expect(hfAbdeckungAn()).toBe(false);
    schalterLeserSetzen(() => ({ [HF_ABDECKUNG_SCHALTER]: "ein" })); expect(hfAbdeckungAn()).toBe(false);
    karte(true); expect(hfAbdeckungAn()).toBe(true);
  });
  it("nurNichtGeprueft : seulement un refus dont TOUS les motifs sont « nicht möglich »", () => {
    expect(nurNichtGeprueft({ planbar: false, gruende: [{ nichtMoeglich: true }] })).toBe(true);
    expect(nurNichtGeprueft({ planbar: false, gruende: [{ lesefehler: true, nichtMoeglich: true }] })).toBe(true);
    expect(nurNichtGeprueft({ planbar: false, gruende: [{ nichtMoeglich: true }, { fehlt: true }] })).toBe(false);
    expect(nurNichtGeprueft({ planbar: false, gruende: [] })).toBe(false);
    expect(nurNichtGeprueft({ planbar: true, gruende: [] })).toBe(false);
    expect(nurNichtGeprueft(null)).toBe(false);
  });
});

describe("la cause : le verdict médical EN ATTENTE comptait comme exclusion « Nachweis »", () => {
  it("AUS (l'app d'aujourd'hui) : profil Dispo, serveur pas encore répondu → einsetzbar 0, unsicher 0, Nachweis domine", () => {
    karte(false); dispoWartet();
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 0, u: 0, nach: { nachweis: 4 } });
    const b = ablauf(welt());
    expect(b.titel).toBe("1 Woche nicht gedeckt — 2 Personentage fehlen");
    expect(b.zeilen[0]).toMatchObject({ wer: "Bedarf 2", was: "einsetzbar 0" });
  });
  it("hors session Dispo (profil sans masque médical), la même semaine est couverte : la cause est bien l'attente", () => {
    karte(false);
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 4, u: 0, nach: {} });
  });
});

describe("AN — une source non lue ou incomplète ne compte JAMAIS « 0 einsetzbar »", () => {
  it("verdict en attente → unsicher (Nachweis noch nicht geprüft), ni exclu ni einsetzbar", () => {
    karte(true); dispoWartet();
    const p = bedarfsprognose(welt());
    expect(zeile(p)).toEqual({ bedarf: 2, k: 0, u: 4, nach: {} });
    expect(p.zeilen[0].detail.unsicher.map((x) => x.grund)).toEqual([UNSICHER.NACHWEIS_OFFEN, UNSICHER.NACHWEIS_OFFEN]);
    const b = ablauf(welt());
    expect(b.titel).toBe("Abdeckung nicht sicher — 4 Personentage unsicher");
    expect(b.zeilen[0]).toMatchObject({ ton: "orange", wer: "Bedarf 2 Personentage", was: "einsetzbar 0 Personentage · 4 unsicher" });
    expect(b.zeilen[0].grund).toBe("nicht sicher gedeckt: 4 Personentage unsicher (Nachweis noch nicht geprüft 4)");
    expect(b.zahlen.map((z) => [z.n, z.text])).toEqual([[0, "Pers.-Tage fehlen"], ["0/1", "Wochen offen"], [4, "Pers.-Tage unsicher"]]);
  });
  it("le serveur répond « planbar » → la même prévision compte les 4 Personentage einsetzbar", async () => {
    karte(true); medizinRpcSetzen(async (fr) => fr.map(() => ({ planbar: true, gruende: [] }))); medizinProfilSetzen("dispo");
    expect(zeile(bedarfsprognose(welt())).u).toBe(4);   // première passe : les questions partent
    await ruhe();
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 4, u: 0, nach: {} });
    expect(ablauf(welt()).titel).toBe("Die nächste Woche ist gedeckt");
  });
  it("le serveur répond « fehlt » → vraie exclusion : le déficit est SÛR et le motif dominant est nommé", async () => {
    karte(true); medizinRpcSetzen(async (fr) => fr.map(() => ({ planbar: false, gruende: [{ motiv: "fehlt", funktionen: [] }] }))); medizinProfilSetzen("dispo");
    bedarfsprognose(welt()); await ruhe();
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 0, u: 0, nach: { nachweis: 4 } });
    const b = ablauf(welt());
    expect(b.titel).toBe("1 Woche nicht gedeckt — 2 Personentage fehlen");
    expect(b.zeilen[0]).toMatchObject({ ton: "rot", wer: "Bedarf 2 Personentage", was: "einsetzbar 0 Personentage", grund: "2 Personentage fehlen: SA 2" });
    expect(b.zeilen[0].warum).toContain("Nicht einsetzbar (Personentage): Nachweis fehlt oder abgelaufen 4.");
  });
  it("le serveur tombe (Prüfung nicht möglich) → unsicher, jamais exclu", async () => {
    karte(true); medizinRpcSetzen(async () => { throw new Error("hors ligne"); }); medizinProfilSetzen("dispo");
    const warn = console.warn; console.warn = () => {};
    try { bedarfsprognose(welt()); await ruhe(); } finally { console.warn = warn; }
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 0, u: 4, nach: {} });
  });
  it("dossier non lu (maDokumente null) → unsicher sous AN ; AUS le comptait einsetzbar", () => {
    karte(false); expect(zeile(bedarfsprognose(welt({ maDokumente: null })))).toMatchObject({ k: 4, u: 0 });
    karte(true); expect(zeile(bedarfsprognose(welt({ maDokumente: null })))).toMatchObject({ k: 0, u: 4 });
    expect(ablauf(welt({ maDokumente: null })).sub).toContain("Nicht gelesen: Nachweise");
  });
  it("effectif vide alors que le plan demande du monde → « nicht gemessen », pas « einsetzbar 0 »", () => {
    karte(false); expect(ablauf(welt({ sd: { mitarbeiter: [] } })).titel).toBe("1 Woche nicht gedeckt — 2 Personentage fehlen");
    karte(true);
    const b = ablauf(welt({ sd: { mitarbeiter: [] } }));
    expect(b.titel).toBe("Abdeckung der nächsten Wochen: nicht gemessen");
    expect(b.ruhigSub).toMatch(/Stammdaten .* nicht gelesen/);
    expect(b.zeilen).toEqual([]);
  });
  it("une vraie pièce manquante reste une exclusion même sous AN (régime strict, type non médical)", () => {
    karte(true);
    const T = { id: "t-auf", name: "Aufenthaltstitel", kategorie: "aufenthalt_arbeit", pflicht: true };
    expect(zeile(bedarfsprognose(welt({ dokumentTypen: [T], sd: { mitarbeiter: welt().sd.mitarbeiter, dokumentRegel: "auch_fehlend" } })))).toEqual({ bedarf: 2, k: 0, u: 0, nach: { nachweis: 4 } });
  });
});

describe("le libellé — « Bedarf 192 Personentage · einsetzbar 0 Personentage »", () => {
  const w = { kw: 51, isoJahr: 2026, bedarf: 192, kapazitaet: 0, defizit: 192, defizitSicher: 192, funktionen: [], funktionenSicher: [], unsicher: 0, nachGrund: {}, unsicherGrund: {} };
  it("AN : la carte rendue porte les unités", () => {
    karte(true);
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(PlanZwilling, { an: true, weeks: [], abdeckung: { stand: "gemessen", fehlend: [], wochen: [w] } })));
    expect(html).toContain("Bedarf 192 Personentage");
    expect(html).toContain(" · einsetzbar 0 Personentage");
    expect(html).toContain("1 Woche nicht gedeckt — 192 Personentage fehlen");
  });
  it("AUS : le libellé d'aujourd'hui, à l'octet", () => {
    karte(false);
    const b = abdeckungBefund({ abdeckung: { stand: "gemessen", fehlend: [], wochen: [w] } });
    expect(b.zeilen[0]).toMatchObject({ wer: "Bedarf 192", was: "einsetzbar 0", grund: "192 Personentage fehlen" });
    expect(b.zahlen[0].text).toBe("Tage fehlen");
  });
});
