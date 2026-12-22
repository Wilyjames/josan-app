// OPTIMUM — les épreuves de l'audit du Chef (AU-6.1, AU-6.4, AU-7.4) dans la semaine de la ville, à la forme de l'app (_woche.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vorschlagen, umkehrenFuer, zieleVon, fahrerVon, zusagenLesen, wocheHolen, grenzeText } from "../zwillingModell.js";
import { stand, voll, kasten, KARTE, materialWerkzeuge, FUHRPARK, TAG, MO, MI, DI, NORD_MO, NORD_DI, SUED, WEST } from "../../simkern/__tests__/_woche.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../../../fahrgemeinschaft/logic.js";
import { namensSchluessel } from "../../../../../../lib/format.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const SIPO = { funktion: "SIPO", anzahl: 1 }, SAKRA = { funktion: "SAKRA", anzahl: 1 }, FRUEH = [[2, "06:00-14:00"]];
const eingang = (s) => ({ stand: s, heute: MO, jetzt: berlinMinuten(MO, "05:00"), wege: null, gruppen: null });
const leer = { conf: {}, conf2: {} };                                     // lu, personne n'a encore répondu
const ja = (...l) => ({ conf: {}, conf2: Object.fromEntries(l.map(([pid, b, t]) => [`${TAG}_${namensSchluessel(`Person ${pid}`)}`, { schichten: { [`b${b}:t${t}`]: { st: "bestaetigt", ts: "2026-12-20T10:00:00.000Z" } } }])) });
const wahl = (o, id) => (o.wahl.find((x) => x.engagementId === id) || { besetzung: [] }).besetzung.filter((x) => x.neu).map((x) => x.personId);

describe("AU-6.4 · le premier choix local prive un second chantier", () => {
  // Alpha cherche un SIPO, Beta un SAKRA, à la même heure. p7 sait les deux et p6 (SAKRA) ne peut pas ce jour-là.
  const w = (nein = []) => stand({ blocks: [kasten("Alpha", FRUEH, [["SIPO", ""]], [SIPO]), kasten("Beta", FRUEH, [["SAKRA", ""]], [SAKRA])], verf: Object.fromEntries(["p1", "p2", "p3", "p4", "p6", ...nein].map((p) => [p, { [MI]: "nein" }])) });
  it("p7 seul sur Alpha laisserait Beta vide ; la combinaison prend p5 et garde p7", () => {
    const lokal = vorschlagen(eingang(w(["p5"])), { zusagen: leer }), beste = vorschlagen(eingang(w()), { zusagen: leer });
    expect(lokal.optionen[0].minutenOffen).toBe(450);                       // sans p5, un des deux chantiers reste vide
    expect(beste.optionen[0].minutenOffen).toBe(0); expect(beste.suche.vollstaendig).toBe(true); expect(beste.grenze).toBe("");
  });
  it("recherche coupée : « beste geprüfte Möglichkeit », avec la limite ; jamais « la meilleure »", () => {
    const r = vorschlagen(eingang(w()), { zusagen: leer, grenzeKnoten: 1 });
    expect(r.suche.vollstaendig).toBe(false); expect(r.grenze).toMatch(/beste geprüfte Möglichkeit\. Nach [\d.]+ geprüften Schritten/); expect(r.ueberblick).not.toMatch(/beste/i);
    expect(grenzeText({ vollstaendig: false, knoten: 50212 })).toContain("50.212");
  });
});

describe("AU-6.4 · l'échange, et ce qui est confirmé ne bouge pas", () => {
  // Alpha cherche un SAKRA. Le seul libre qui le sait est p7, assis comme SIPO chez Beta ; p5 (SIPO) est libre.
  const w = () => stand({ blocks: [kasten("Alpha", FRUEH, [["SAKRA", ""]], [SAKRA]), kasten("Beta", FRUEH, [["SIPO", "p7"]], [SIPO])], verf: Object.fromEntries(["p1", "p2", "p3", "p4", "p6"].map((p) => [p, { [MI]: "nein" }])) });
  const A = `${TAG}|0|2`, B = `${TAG}|1|2`;
  it("Beta pas encore confirmée : p7 passe chez Alpha, p5 le remplace, les deux chantiers tiennent ; l'échange est dit à un humain", () => {
    const r = vorschlagen(eingang(w()), { zusagen: leer }), o = r.optionen[0];
    expect(o.minutenOffen).toBe(0); expect(JSON.stringify([...o.schritte, ...o.handarbeit])).toMatch(/Im Wochenplan tauschen/);
    const u = umkehrenFuer(eingang(w()), { id: "x", engagementIds: [A] }, { zusagen: leer });
    expect(u.erreichbar).toBe("mit_uns"); expect(wahl(u.option, A)).toEqual(["p7"]); expect(wahl(u.option, B)).toEqual(["p5"]);
  });
  it("Beta confirmée : rien ne bouge, et l'assouplissement est nommé ; non lue : rien ne bouge non plus, et c'est dit", () => {
    const bestaetigt = ja(["p7", 1, 2]), e = eingang(w());
    expect(zusagenLesen(e, wocheHolen(e), bestaetigt)).toEqual({ gelesen: true, beweglich: [], bestaetigt: [B] });
    const u = umkehrenFuer(e, { id: "x", engagementIds: [A] }, { zusagen: bestaetigt });
    expect(u.erreichbar).toBe("mit_zusatz"); expect(u.lockerung).toEqual([expect.objectContaining({ code: "UMPLANEN", engagementId: B, minuten: 450 })]);
    expect(vorschlagen(e, { zusagen: bestaetigt }).optionen).toEqual([]);
    const n = vorschlagen(e); expect(n.optionen).toEqual([]); expect(n.nichtGelesen).toContain("Bestätigungen");
  });
});

describe("AU-7.4 · exclusions, aucun autre chantier dégradé, limite dite", () => {
  const krank = (p, tag) => ({ antraege: [{ id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: p, maId: p, von: tag, bis: tag }] });
  it("un titre bloqué et un « nein » ne sont jamais proposés ; les autres chantiers gardent leur équipe", () => {
    const e = eingang(voll({ ...krank("p3", MI), fuhrpark: { ...FUHRPARK, zuordnungen: [] }, verf: { p5: { [MI]: "nein" } } })), r = vorschlagen(e, { zusagen: leer });
    expect(r.optionen[0].minutenGerettet).toBe(900); expect(JSON.stringify(r.optionen[0].aktionen)).toContain('"p7"');
    for (const o of r.optionen) { const neu = o.aktionen.flatMap((a) => JSON.stringify(a)).join(); expect(neu).not.toMatch(/"p5"|"p6"|"p4"/); expect(o.minutenOffen).toBeLessThanOrEqual(r.lage.danach.minutenOffen); }
    for (const id of [NORD_MO, NORD_DI, WEST]) { const u = umkehrenFuer(e, { id: "x", engagementIds: [SUED] }, { zusagen: leer }); expect(u.option ? u.option.wahl.filter((x) => x.engagementId === id && !x.umgeplant) : []).toEqual([]); }
  });
});

describe("AU-6.1 · les nuits, sans déplacer un poste confirmé, avec un plafond, puis sans le conducteur", () => {
  it("les nuits de la semaine sont un but ; les autres chantiers restent hors du but", () => {
    const z = zieleVon(eingang(voll())).ziele.find((x) => x.id === "naechte");
    expect(z).toMatchObject({ titel: "die nächsten zwei Nächte halten", engagementIds: [NORD_MO, NORD_DI], minutenOffen: 0 });
  });
  it("trois nuits, plafond « keine Person von außen », puis le conducteur en moins : la condition impossible, le plus petit pas, la date limite", () => {
    const nacht = kasten("Nord", [[0, "22:00-06:00"], [1, "22:00-06:00"], [2, "22:00-06:00"]], [["SIPO", "p3"], ["SAKRA", "p2"]]);
    const s = voll({ blocks: [nacht, kasten("West", [[3, "06:00-14:00"]], [["SIPO", "p1"], ["SAKRA", "p4"]])], unterkuenfte: [], verf: { p5: { [MO]: "nein", [DI]: "nein", [MI]: "nein" } } });
    s.fuhrpark = { ...s.fuhrpark, zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "p3", von: MO, bis: "2026-12-24" }] };
    const e = eingang(s), z = zieleVon(e).ziele.find((x) => x.id === "naechte"), alle = ja(["p3", 0, 0], ["p2", 0, 0], ["p1", 1, 3]);
    expect(z.titel).toBe("die nächsten drei Nächte halten"); expect(fahrerVon(e, z)).toEqual(["p3"]);
    expect(umkehrenFuer(e, z, { zusagen: alle, personenMax: 0 }).erreichbar).toBe("schon");
    const u = umkehrenFuer(e, z, { zusagen: alle, personenMax: 0, ohne: "p3" });
    expect(u.probe).toBe(true); expect(u.uebernehmen).toBe(null);          // une absence supposée ne s'exécute pas
    expect(u.erreichbar).toBe("nicht"); expect(u.nicht.map((x) => x.engagementId)).toContain(NORD_MO);
    // une seule personne, reposée entre deux nuits, suffit pour les trois : le plus petit pas, et rejoué il tient
    expect(u.grenzen).toEqual([{ code: "PERSONEN", erlaubt: 0, noetig: 1 }]); expect(u.lockerung).toEqual([{ code: "PERSONEN", minuten: 2700, text: "1 statt 0 Person von außen erlauben" }]);
    const mit = umkehrenFuer(e, z, { zusagen: alle, personenMax: 1, ohne: "p3" });
    expect(mit.erreichbar).toBe("mit_zusatz"); expect(mit.fehlt).toEqual([expect.objectContaining({ code: "PERSON", funktion: expect.any(String), anzahl: 1, engagementIds: [NORD_MO, NORD_DI, `${TAG}|0|2`], text: expect.stringMatching(/mit gültigem Führerschein$/) })]);
  });
});
