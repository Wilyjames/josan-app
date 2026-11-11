// ============================================================
//  F47 (audit ketten H-4) · 11.11.2026 — UN DOSSIER OUVERT SANS `sid` NI
//  IDENTIFIANT DU REMPLAÇANT RESTAIT GELÉ, ET SA CHAÎNE « TEILWEISE ».
//
//  Avant le 11.11 le Wochenplan ouvrait « Ersatz vorbereiten » en nommant la
//  cellule par sa place : ni `sid`, ni `ersatzMaId` dans le contexte. Ces
//  dossiers sont au magasin. Mesuré ici, contre les vraies portes :
//   ① la demande de confirmation échouait à chaque essai (`ersatz_ohne_kennung`)
//      alors que les Stammdaten nomment UNE personne de ce nom ;
//   ② le plan recevait le nom du remplaçant sans son identité ;
//   ③ rejouer « Ersatz vorbereiten » avec le contexte complet ne complétait
//      plus rien dès qu'une étape était partie (contexte gelé) ;
//   ④ rejouer avec le `sid` ouvrait un SECOND dossier pour le même trou, et
//      l'ancien restait bloqué pour toujours.
//  Témoins : deux homonymes → toujours refusé ; le remplaçant d'un dossier
//  commencé ne change toujours pas.
//  Monde inventé (aucun vrai nom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { setSchreibRechteAktuell } from "../../roles.js";
import { kettenRepository as K, KETTEN_KEY, ketteId } from "../repository.js";
import { KETTE_ABWESENHEIT } from "../abwesenheit.js";
import { zelleVon } from "../planErsatz.js";

const ABWESEND = "Karim Muster", ERSATZ = "Adel Muster";
const TAG = "KW40-26", DATUM = "2026-10-02", SID = "sid-musterstadt-1";
const POS = { block: 0, tag: 4, pi: 0 };
/** Le contexte d'AVANT : la place, sans `sid`, sans identifiant. */
const ALT = { ...POS, weekTag: TAG, baustelle: "Musterstadt", abwesender: ABWESEND, ersatz: ERSATZ,
  funktion: "150 SA", datum: DATUM };
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };

const welt = (sid) => ({
  tag: TAG, monday: "2026-09-28",
  blocks: [{
    titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", ...(sid ? { sid } : null) }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] }],
  }],
});
const stamm = (liste) => sSet("app:stammdaten", { mitarbeiter: liste });
const woche = () => planungRepository.readWeek(TAG);
const cloches = async (id = "ma-adel") => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n && n.typ === "schicht_bestaetigung");
const schritt = (k, code) => k.schritte.find((s) => s.code === code);

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: ABWESEND, von: DATUM, bis: DATUM, status: "genehmigt" }]);
  setVerlaufAkteur({ name: "Gerda Muster", drole: "master" });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

/** Le contexte qui connaît sa Schicht mais pas l'identité du remplaçant. */
const OHNE_KENNUNG = { ...ALT, sid: SID };

/** Ouvre le dossier, donne les ouis des deux premières étapes, exécute l'étape 1. */
async function altBisPlan(kontext = OHNE_KENNUNG) {
  const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext });
  const id = a.kette.id;
  await K.freigeben({ ketteId: id, schritte: ["plan_ersetzen", "bestaetigung_anfordern"] });
  const s1 = await K.schrittAusfuehren({ ketteId: id, schritt: "plan_ersetzen", woche: await woche(), ...LAGE });
  return { id, s1 };
}

describe("F47 · la confirmation trouve le remplaçant par son nom quand l'identifiant manque", () => {
  it("① un seul « Adel Muster » aux Stammdaten : la demande part chez lui, le plan porte son identité", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([{ id: "ma-adel", name: "Adel Muster" }, { id: "ma-karim", name: ABWESEND }]);
    const { id, s1 } = await altBisPlan();
    expect(s1.art, JSON.stringify(s1.refus || s1.fehler || null)).toBe("erledigt");
    expect(zelleVon(await woche(), POS).abMaId, "② le plan porte l'identité").toBe("ma-adel");
    const s2 = await K.schrittAusfuehren({ ketteId: id, schritt: "bestaetigung_anfordern", woche: await woche(), ...LAGE });
    expect(s2.art, JSON.stringify(s2.refus || s2.fehler || null)).toBe("erledigt");
    expect(s2.ergebnis.an).toBe("ma:ma-adel");
    expect((await cloches()).length).toBe(1);
  });

  it("témoin : deux homonymes → refusé comme avant, aucune cloche", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([{ id: "ma-adel", name: "Adel Muster" }, { id: "ma-adel-2", name: "adel muster" }]);
    const { id } = await altBisPlan();
    expect(zelleVon(await woche(), POS).abMaId || "").toBe("");
    const s2 = await K.schrittAusfuehren({ ketteId: id, schritt: "bestaetigung_anfordern", woche: await woche(), ...LAGE });
    expect(s2.art).toBe("fehlgeschlagen");
    expect(s2.fehler.code).toBe("ersatz_ohne_kennung");
    expect((await cloches()).length + (await cloches("ma-adel-2")).length).toBe(0);
  });

  it("témoin : personne de ce nom → refusé comme avant", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([{ id: "ma-karim", name: ABWESEND }]);
    const { id } = await altBisPlan();
    const s2 = await K.schrittAusfuehren({ ketteId: id, schritt: "bestaetigung_anfordern", woche: await woche(), ...LAGE });
    expect(s2.fehler && s2.fehler.code).toBe("ersatz_ohne_kennung");
  });
});

describe("F47 · un dossier commencé se COMPLÈTE (identifiant, sid), il ne change pas de remplaçant", () => {
  it("③ l'identifiant manquant s'ajoute au contexte gelé, et l'étape échouée se reprend", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([]);                                   // personne à trouver par le nom
    const { id } = await altBisPlan();
    const s2 = await K.schrittAusfuehren({ ketteId: id, schritt: "bestaetigung_anfordern", woche: await woche(), ...LAGE });
    expect(s2.art).toBe("fehlgeschlagen");
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...OHNE_KENNUNG, ersatzMaId: "ma-adel" } });
    expect(r.geaendert, "le contexte gelé reçoit ce qui lui manquait").toBe(true);
    expect(r.kette.kontext.ersatzMaId).toBe("ma-adel");
    const w = await K.schrittWiederholen({ ketteId: id, schritt: "bestaetigung_anfordern", woche: await woche(), ...LAGE });
    expect(w.art, JSON.stringify(w.refus || w.fehler || null)).toBe("wiederholt");
    expect((await cloches()).length).toBe(1);
  });

  it("témoin : sur un dossier commencé, un AUTRE remplaçant ne s'inscrit toujours pas, ni son identifiant", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([]);
    const { id } = await altBisPlan();
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...OHNE_KENNUNG, ersatz: "Nora Beispiel", ersatzMaId: "ma-nora" } });
    expect(r.unveraendert).toBe(true);
    const k = await K.holen(id);
    expect(k.kontext.ersatz).toBe(ERSATZ);
    expect(k.kontext.ersatzMaId || "").toBe("");
  });

  it("témoin : un identifiant déjà inscrit n'est jamais remplacé", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([]);
    const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...OHNE_KENNUNG, ersatzMaId: "ma-adel" } });
    await K.freigeben({ ketteId: a.kette.id, schritte: ["plan_ersetzen"] });
    await K.schrittAusfuehren({ ketteId: a.kette.id, schritt: "plan_ersetzen", woche: await woche(), ...LAGE });
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...OHNE_KENNUNG, ersatzMaId: "ma-autre" } });
    expect(r.unveraendert).toBe(true);
    expect((await K.holen(a.kette.id)).kontext.ersatzMaId).toBe("ma-adel");
  });
});

describe("F47 · le dossier ouvert par la place n'a pas de jumeau quand le plan apprend son sid", () => {
  it("④ bloqué sur la base (rien n'est parti) : le même dossier est repris sous la clé du sid, ses ouis gardés, et l'étape 1 passe", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));          // le plan porte le sid, le contexte d'avant non
    await stamm([{ id: "ma-adel", name: "Adel Muster" }]);
    const { id: altId, s1 } = await altBisPlan(ALT);
    expect(s1.refus && s1.refus.code, "le défaut d'avant : la base ne peut pas égaler le plan").toBe("basis_veraendert");
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...ALT, sid: SID, ersatzMaId: "ma-adel" } });
    const neuId = ketteId(KETTE_ABWESENHEIT, { ...ALT, sid: SID });
    expect(r.neu, "pas un second dossier").toBe(false);
    expect(r.kette.id).toBe(neuId);
    const alle = await sGet(KETTEN_KEY, null);
    expect(alle.length, "un seul dossier pour ce trou").toBe(1);
    expect(alle[0].vorherId).toBe(altId);
    expect(schritt(r.kette, "plan_ersetzen").freigabe, "le oui donné reste inscrit").toBeTruthy();
    const w = await K.schrittWiederholen({ ketteId: neuId, schritt: "plan_ersetzen", woche: await woche(), ...LAGE });
    expect(w.art, JSON.stringify(w.refus || w.fehler || null)).toBe("wiederholt");
    expect(zelleVon(await woche(), POS).abgerechnet).toBe(ERSATZ);
  });

  it("④bis une étape déjà partie sous la clé de la place : le dossier garde sa clé (ses effets y sont attachés) et reçoit le sid — toujours un seul dossier", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([]);
    const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: ALT });
    const altId = a.kette.id;
    // Un dossier d'avant dont une étape est partie (magasin posé tel quel).
    await sSet(KETTEN_KEY, (await sGet(KETTEN_KEY, null)).map((k) => ({ ...k,
      schritte: k.schritte.map((s) => (s.code === "informationen" ? { ...s, stand: "erledigt", ergebnis: { anzahl: 3 } } : s)) })));
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...ALT, sid: SID } });
    expect(r.neu).toBe(false);
    expect(r.kette.id).toBe(altId);
    expect(r.kette.kontext.sid).toBe(SID);
    expect((await sGet(KETTEN_KEY, null)).length).toBe(1);
  });

  it("témoin : un dossier d'avant INTERROMPU n'est pas repris — un dossier neuf s'ouvre sous le sid", async () => {
    await planungRepository.writeWeek(TAG, welt(SID));
    await stamm([]);
    const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: ALT });
    await K.abbrechen({ ketteId: a.kette.id, grund: "Bank", drole: "master" });
    const r = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...ALT, sid: SID } });
    expect(r.neu).toBe(true);
    expect((await sGet(KETTEN_KEY, null)).length).toBe(2);
  });
});
