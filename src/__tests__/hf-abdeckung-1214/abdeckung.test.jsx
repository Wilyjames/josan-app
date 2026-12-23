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
import { machbarkeit } from "../../lib/zwilling/machbarkeit.js";
import { AUSNAHME } from "../../lib/bedarfsprognose.js";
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
    antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [BAHNARZT], qualis: [], maFunktionen: { "m-a": ["150 SA"], "m-b": ["150 SA"] }, horizontKW: 2, jetzt: new Date(), ...extra };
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
    // R8 (23.12.2026) : tant que la réponse est en route, l'écran ne montre plus de nombre (« 4 Personen-Tage offen »), il dit qu'il charge
    expect(ablauf(welt())).toMatchObject({ titel: "Abdeckung der nächsten Wochen: wird geladen …", zahlen: [], zeilen: [] });
  });
  it("le serveur répond « planbar » → la même prévision compte les 4 Personentage einsetzbar", async () => {
    karte(true); medizinRpcSetzen(async (fr) => fr.map(() => ({ planbar: true, gruende: [] }))); medizinProfilSetzen("dispo");
    expect(zeile(bedarfsprognose(welt())).u).toBe(4);   // première passe : les questions partent
    await ruhe();
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 4, u: 0, nach: {} });
    expect(ablauf(welt()).titel).toBe("Die nächste Woche ist besetzbar");
  });
  it("le serveur répond « fehlt » → vraie exclusion : le déficit est SÛR et le motif dominant est nommé", async () => {
    karte(true); medizinRpcSetzen(async (fr) => fr.map(() => ({ planbar: false, gruende: [{ motiv: "fehlt", funktionen: [] }] }))); medizinProfilSetzen("dispo");
    bedarfsprognose(welt()); await ruhe();
    expect(zeile(bedarfsprognose(welt()))).toEqual({ bedarf: 2, k: 0, u: 0, nach: { nachweis: 4 } });
    const b = ablauf(welt());
    expect(b.titel).toMatch(/^KW \d\d: 2 Schichttage noch nicht besetzt$/);
    expect(b.zeilen[0]).toMatchObject({ ton: "rot", wer: "Gebraucht: 2 Schichttage", was: "Verfügbar: 0 Personen-Tage", grund: "" });
    expect(b.zeilen[0].knoepfe.vor).toBe("Es fehlen:");
    expect(b.zeilen[0].knoepfe.liste.map((k) => k.text)).toEqual(["2 × Sakra (SA)"]);
    expect(b.zeilen[0].warum).toContain("Nicht verfügbar (Personen-Tage): Nachweis fehlt oder abgelaufen 4.");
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
    // R24 (23.12.2026) : une source pas lue fait un nombre faux (« 32 von 35 ») ; l'écran n'en montre plus, il nomme la source
    expect(ablauf(welt({ maDokumente: null }))).toMatchObject({ titel: "Abdeckung der nächsten Wochen: nicht gemessen", ruhigSub: "Die Nachweise konnten nicht geprüft werden.", zahlen: [], zeilen: [] });
    expect(ablauf(welt({ qualis: null }))).toMatchObject({ ruhigSub: "Die Nachweise sind nicht geladen.", zahlen: [] });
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

describe("les mots de la propriétaire et les tuiles cliquables (14.12)", () => {
  const w = { kw: 51, isoJahr: 2026, bedarf: 192, kapazitaet: 0, defizit: 192, defizitSicher: 192, funktionen: [],
    funktionenSicher: [{ funktion: "SI", code: "100", defizit: 121 }, { funktion: "SA", code: "150", defizit: 55 }, { funktion: "MO LF", code: "275", defizit: 12 }, { funktion: "XY", code: "999", defizit: 4 }],
    unsicher: 0, nachGrund: { nachweis: 600 }, unsicherGrund: {} };
  const ab = { stand: "gemessen", fehlend: [], wochen: [w] };
  it("titre, sous-titre, tuiles, ligne : le texte demandé", () => {
    karte(true);
    const b = abdeckungBefund({ abdeckung: ab, oeffnen: () => {} });
    expect(b.titel).toBe("KW 51: 192 Schichttage noch nicht besetzt");
    expect(b.sub).toBe("Was der Plan braucht, verglichen mit den Personen, die in der Woche arbeiten können.");
    expect(b.zahlen.map((z) => [z.n, z.text])).toEqual([[192, "Schichttage ohne Person"], ["1 von 1", "Wochen mit Lücken"], [0, "Personen ohne Rückmeldung zur Verfügbarkeit"]]);
    expect(b.zeilen[0]).toMatchObject({ wer: "Gebraucht: 192 Schichttage", was: "Verfügbar: 0 Personen-Tage" });
    expect(b.zeilen[0].knoepfe.liste.map((k) => k.text)).toEqual(["121 × Sicherungsposten (SI)", "55 × Sakra (SA)", "12 × Monteur / Lokführer (MO LF)", "4 × XY"]);
  });
  it("chaque tuile et chaque fonction mène quelque part, et le dit", () => {
    karte(true);
    const geoeffnet = [];
    const b = abdeckungBefund({ abdeckung: ab, oeffnen: (x) => geoeffnet.push(x.kw) });
    b.zahlen[0].los(); b.zahlen[1].los(); b.zeilen[0].knoepfe.liste[1].los();
    expect(geoeffnet).toEqual([51, 51, 51]);
    expect(b.zahlen[0].title).toBe("Öffnet KW 51 im Plan");
    expect(b.zeilen[0].knoepfe.liste[0].title).toBe("Öffnet KW 51 im Plan");
    expect(b.zahlen[2]).toMatchObject({ liste: [], title: "Alle haben sich gemeldet" });
    const ohne = abdeckungBefund({ abdeckung: ab });
    expect(ohne.zahlen[0].los).toBeUndefined();
    expect(ohne.zahlen[0].title).toBe("Auf diesem Schirm nicht verfügbar.");
  });
  it("« Personen ohne Rückmeldung » : les personnes, une fois chacune, avec leurs jours", () => {
    karte(true);
    const w0 = welt();
    const tage = Object.keys(w0.verf["m-b"]);
    const p = bedarfsprognose({ ...w0, verf: { ...w0.verf, "m-b": { [tage[0]]: "", [tage[1]]: "" } } });
    const b = abdeckungBefund({ abdeckung: abdeckung4Wochen(p) });
    expect(b.zahlen[2]).toMatchObject({ n: 1, title: "Zeigt die Personen ohne Rückmeldung" });
    expect(b.zahlen[2].liste).toEqual([{ key: "m-b", text: "B. Beispiel", klein: "2 Tage ohne Rückmeldung" }]);
  });
  it("rendu : des <button> entiers, avec title ; la tuile à 0 refuse en le disant", () => {
    karte(true);
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(PlanZwilling, { an: true, weeks: [], waehlen: () => {}, abdeckung: ab })));
    expect(html).toContain("Gebraucht: 192 Schichttage");
    expect(html).toContain(" · Verfügbar: 0 Personen-Tage");
    expect(html).toContain("KW 51: 192 Schichttage noch nicht besetzt");
    expect(html).toMatch(/<button type="button" class="zvh-zahl-k" data-anker="zwilling\.plan-abdeckung-luecken" title="Öffnet KW 51 im Plan"><b>192<\/b><span>Schichttage ohne Person<\/span><\/button>/);
    expect(html).toMatch(/<button type="button" class="zvh-zahl-k" data-anker="zwilling\.plan-abdeckung-rueckmeldung" disabled="" title="Alle haben sich gemeldet"/);
    expect(html).toMatch(/<button type="button" class="zvh-fn-k"[^>]*title="Öffnet KW 51 im Plan">121 × Sicherungsposten \(SI\)<\/button>/);
  });
  it("AUS : le libellé d'aujourd'hui, à l'octet, et aucune tuile-bouton", () => {
    karte(false);
    const b = abdeckungBefund({ abdeckung: ab });
    expect(b.zeilen[0]).toMatchObject({ wer: "Bedarf 192", was: "einsetzbar 0" });
    expect(b.zahlen[0].text).toBe("Tage fehlen");
    expect(b.zahlen.some((z) => z.los || z.liste || z.title)).toBe(false);
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(PlanZwilling, { an: true, weeks: [], abdeckung: ab })));
    expect(html).not.toContain("zvh-zahl-k");
    expect(html).not.toContain("zvh-fn-k");
  });
});

// ------------------------------------------------------------------------------------------------
//  LA CAUSE RÉELLE (comptes prod de DOK, 14.12, lecture seule) : state:qualis = 7 titres, aucun SI / SA / MO LF ;
//  les preuves sont des pièces Prüfung de la Verwaltung (65 SI, 34 SA valables et contrôlées), 32 types, aucun pflicht,
//  régime nur_abgelaufen. La prévision exigeait EN PLUS un titre au registre → 100 % « Schein fehlt ».
//  Données inventées, même forme.
// ------------------------------------------------------------------------------------------------
const PRUEF = [["p-si", ["100"]], ["p-sa", ["150", "175"]], ["p-mo", ["275"]], ["p-hib", ["375"]]].map(([id, f]) => ({ id, name: `Prüfungsschein ${f[0]}`, kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: f, warnungTage: [30, 7] }));
const MED = [{ id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: [30] }];
const QUALIS7 = ["Erste Hilfe", "Gabelstapler", "HIB-Schein", "ATWS-Bediener", "Erste Hilfe", "Höhenarbeit", "Gabelstapler"].map((name, i) => ({ id: `q${i}`, maId: i % 2 ? "m-a" : "m-b", name, ablauf: "2028-06-30" }));
const MA3 = [{ id: "m-a", name: "A. Muster" }, { id: "m-b", name: "B. Beispiel" }, { id: "m-c", name: "C. Probe" }];
const dok = (maId, typId, extra = {}) => ({ id: `${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm: "2028-01-31", createdAt: "2026-10-01", pruefung: { status: "geprueft" }, ...extra });
function prodWelt() {
  const w = welt();
  const [b] = w.weeks[0].blocks;
  const p2 = { perDay: b.pers[0].perDay.map((c, d) => (d < 2 ? { ...c, funktion: "100 SI" } : c)) };
  const tage = Object.keys(w.verf["m-a"]);
  return { ...w, weeks: [{ ...w.weeks[0], blocks: [{ ...b, pers: [...b.pers, p2] }] }], sd: { mitarbeiter: MA3, dokumentRegel: "nur_abgelaufen" },
    verf: Object.fromEntries(MA3.map((m) => [m.id, Object.fromEntries(tage.map((t) => [t, "ja"]))])),
    dokumentTypen: [...PRUEF, ...MED], qualis: QUALIS7, maFunktionen: null,
    maDokumente: [dok("m-a", "p-si"), dok("m-a", "p-sa"),
      dok("m-b", "p-si", { createdAt: "2026-05-01", pruefung: undefined })] };   // m-b : SI d'avant le 04.08 (Bestandsschutz) ; m-c : rien
}
const je = (p) => Object.fromEntries(p.zeilen.map((z) => [z.funktion, { bedarf: z.bedarf, k: z.kapazitaet, u: z.unsicher, nach: z.detail.nachGrund }]));

describe("la cause réelle — registre qualis sans SI/SA/MO, preuves au dossier Verwaltung", () => {
  it("AUS (prod d'aujourd'hui) : 100 % « Schein fehlt », einsetzbar 0, unsicher 0", () => {
    karte(false);
    expect(je(bedarfsprognose(prodWelt()))).toEqual({
      "100": { bedarf: 2, k: 0, u: 0, nach: { schein_fehlt: 6 } },
      "150": { bedarf: 2, k: 0, u: 0, nach: { schein_fehlt: 6 } } });
  });
  it("AN : la Prüfung valable et contrôlée au dossier VAUT le Schein ; sans rien, « unsicher », jamais exclu", () => {
    karte(true);
    const p = bedarfsprognose(prodWelt());
    expect(je(p)).toEqual({
      "100": { bedarf: 2, k: 4, u: 2, nach: {} },    // m-a (geprüft) et m-b (Bestandsschutz) ; m-c : rien → offen
      "150": { bedarf: 2, k: 2, u: 4, nach: {} } });  // m-a seule ; m-b et m-c → offen
    expect(new Set(p.zeilen.flatMap((z) => z.detail.unsicher.map((x) => x.grund)))).toEqual(new Set([UNSICHER.SCHEIN_OFFEN]));
    const b = abdeckungBefund({ abdeckung: abdeckung4Wochen(p) });
    expect(b.zeilen[0].grund).toBe("besetzbar, 6 Personen-Tage noch offen (kein Schein eingetragen 6)");
  });
  it("AN : une Prüfung NON contrôlée (après le 04.08) ou expirée ne vaut pas le Schein", () => {
    karte(true);
    const w = prodWelt();
    const p = bedarfsprognose({ ...w, maDokumente: [dok("m-a", "p-si", { pruefung: undefined }), dok("m-b", "p-si", { ablaufAm: "2026-01-31" })] });
    expect(je(p)["100"]).toMatchObject({ k: 0 });
    expect(je(p)["100"].nach).toEqual({ nachweis: 4 });   // la porte des pièces les exclut (ungeprüft / abgelaufen), comme avant
  });
  it("AN : un titre EXPIRÉ au registre n'exclut que si une Sperre est activée (ordre du Chef, 23.12.2026)", () => {
    karte(true);
    const w = prodWelt();
    const p = bedarfsprognose({ ...w, maDokumente: [], qualis: [{ id: "x", maId: "m-c", name: "Sicherungsposten", ablauf: "2026-01-31" }] });
    expect(p.zeilen.find((z) => z.funktion === "100").detail.nachGrund).toEqual({});
    const zu = bedarfsprognose({ ...w, dokumentTypen: [{ id: "t-si", name: "SiPo", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }],
      maDokumente: [{ id: "d", mitarbeiterId: "m-c", typId: "t-si", ablaufAm: "2026-01-31", pruefung: { status: "geprueft" } }], qualis: [] });
    expect(zu.zeilen.find((z) => z.funktion === "100").detail.nachGrund).toEqual({ nachweis: 2 });
  });
  it("machbarkeit (Projekt-Machbarkeit) : même défaut AUS, même correctif AN", () => {
    const w = prodWelt();
    const nacht = Object.keys(w.verf["m-a"])[0];
    const arg = { auftrag: { baustelle: "Musterstadt", kunde: "Muster AG", anr: "A-1", naechte: [nacht], uhrzeit: "22:00-06:00", funktionen: [{ code: "100", anzahl: 3 }] },
      weeks: [], sd: w.sd, verf: w.verf, antraege: [], dokumente: { maDokumente: w.maDokumente, dokumentTypen: w.dokumentTypen, qualis: w.qualis, schulungen: [] }, jetzt: w.jetzt };
    const n = (r) => r.zeilen.find((z) => z.code === "100").naechte[0];
    karte(false);
    expect(n(machbarkeit(arg)).ausgeschlossen.map((x) => x.grund)).toEqual([AUSNAHME.SCHEIN_FEHLT, AUSNAHME.SCHEIN_FEHLT, AUSNAHME.SCHEIN_FEHLT]);
    karte(true);
    const an = n(machbarkeit(arg));
    expect([...an.sicher].sort()).toEqual(["A. Muster", "B. Beispiel"]);
    expect(an.zuBestaetigen).toEqual([{ name: "C. Probe", grund: UNSICHER.SCHEIN_OFFEN }]);
    expect(an.ausgeschlossen).toEqual([]);
  });
  it("machbarkeit : verdict médical en attente → zu bestätigen (Nachweis noch nicht geprüft), plus exclu", () => {
    const w = prodWelt();
    const nacht = Object.keys(w.verf["m-a"])[0];
    const arg = { auftrag: { baustelle: "Musterstadt", kunde: "Muster AG", anr: "A-1", naechte: [nacht], uhrzeit: "22:00-06:00", funktionen: [{ code: "100", anzahl: 1 }] },
      weeks: [], sd: { mitarbeiter: [MA3[0]] }, verf: w.verf, antraege: [], dokumente: { maDokumente: [], dokumentTypen: [BAHNARZT], qualis: null, schulungen: [] }, jetzt: w.jetzt };
    const n = (r) => r.zeilen.find((z) => z.code === "100").naechte[0];
    dispoWartet();
    karte(false); expect(n(machbarkeit(arg)).ausgeschlossen.map((x) => x.grund)).toEqual([AUSNAHME.NACHWEIS]);
    karte(true); expect(n(machbarkeit(arg)).zuBestaetigen).toEqual([{ name: "A. Muster", grund: UNSICHER.NACHWEIS_OFFEN }]);
  });
});
