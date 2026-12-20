// Tests du repository Antraege (sonstige) : dépôt/traitement des Tausch/
// Vorschuss, check-in horodaté serveur (jamais antidaté) qui alimente la
// Pünktlichkeit de la note (module notation), et cohérence du seed démo.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sonstigeAntraegeRepository, sonstigeBackend, seedeDemoSonstigeAntraege } from "../repository.js";
import { notationRepository } from "../../notation/repository.js";
import { antraegeFuer, abzugStand } from "../logic.js";
import { objektiveNote } from "../../notation/logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("backend", () => {
  it("démo → kv", () => { expect(sonstigeBackend()).toBe("kv"); });
});

describe("Anträge — dépôt & traitement", () => {
  it("MA dépose un Vorschuss (beantragt)", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: "m1", typ: "vorschuss", betrag: 300 });
    expect(a.status).toBe("beantragt");
    expect(a.betrag).toBe(300);
  });
  it("refuse un Vorschuss sans Betrag", async () => {
    await expect(sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: "m1", typ: "vorschuss" })).rejects.toThrow(/Betrag/);
  });
  it("Dispo genehmigt avec Notiz", async () => {
    // 06.09.2026 · décision 37 — un Tausch se dépose avec sa case ET son
    // collègue ; ce test-ci ne juge que la Notiz de la décision qui suit.
    const a = await sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: "m1",
      typ: "tausch", grund: "Termin", zielMitarbeiterId: "m2",
      schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });
    await sonstigeAntraegeRepository.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    const u = await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "OK mit Bertil", bearbeitetVon: "einsatzleiter" });
    expect(u.status).toBe("genehmigt");
    expect(u.bearbeitungNotiz).toBe("OK mit Bertil");
    expect(u.bearbeitetVon).toBe("einsatzleiter");
  });
});

// ============================================================
//  05.09.2026 — DÉCISION n°20 DE PROPRIETAIRE (S65), ≠ recommandation :
//  « Ponctualité : PROPOSITION puis décision humaine. Le retard mesuré au
//  check-in devient une proposition d'événement, la note ne bouge qu'après
//  un OK humain, comme la Schuldfrage. »
//
//  Ces deux clauses épinglaient la cascade directe check-in → note. Elles ne
//  se désarment pas : elles mesurent maintenant que le check-in PROPOSE le
//  même delta, que la note reste intacte tant que personne n'a tranché, et
//  que l'OK humain pose exactement le point qui était proposé.
// ============================================================
describe("Check-in → Pünktlichkeit (proposition, puis décision)", () => {
  it("horodate côté serveur (ignore un antidatage) et PROPOSE un événement de note", async () => {
    const start = new Date(Date.now() - 30 * 60000).toISOString(); // Schicht a commencé il y a 30 min
    const c = await sonstigeAntraegeRepository.checkinBuchen({ zuweisungRef: "z1", mitarbeiterId: "m1", startIso: start, baustelle: "BÜP" });
    expect(c.stufe).toBe("spaet");
    expect(new Date(c.am).getTime()).toBeGreaterThan(Date.now() - 60000); // am = maintenant
    const u = await notationRepository.uebersicht();
    // Rien dans la note : décision 20.
    expect(u.bewertungEreignisse.filter((e) => e.mitarbeiterId === "m1")).toHaveLength(0);
    const vor = u.notenVorschlaege.filter((v) => v.mitarbeiterId === "m1"
      && v.quelle === "puenktlichkeit");
    expect(vor).toHaveLength(1);
    expect(vor[0].status).toBe("vorgeschlagen");
    expect(vor[0].delta).toBe(-5);
    // …et l'OK humain pose le point, au chiffre proposé.
    await notationRepository.ereignisEntscheiden({ id: vor[0].id,
      entscheidung: "angenommen", begruendung: "30 Min. ohne Meldung", wer: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const evt = bewertungEreignisse.filter((e) => e.mitarbeiterId === "m1" && e.quelle === "puenktlichkeit");
    expect(evt).toHaveLength(1);
    expect(evt[0].delta).toBe(-5);
    // La ponctualité a quitté AUTO_QUELLEN : elle ne pèse plus sur l'OBJECTIF.
    expect(objektiveNote(bewertungEreignisse.filter((e) => e.mitarbeiterId === "m1"))).toBe(100);
  });
  it("check-in pünktlich → +1 proposé, +1 une fois décidé", async () => {
    const start = new Date(Date.now() + 5 * 60000).toISOString(); // je pointe 5 min avant
    await sonstigeAntraegeRepository.checkinBuchen({ zuweisungRef: "z2", mitarbeiterId: "m2", startIso: start });
    const u = await notationRepository.uebersicht();
    const v = u.notenVorschlaege.find((x) => x.mitarbeiterId === "m2");
    expect(v.delta).toBe(1);
    expect(u.bewertungEreignisse.find((e) => e.mitarbeiterId === "m2")).toBeUndefined();
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "pünktlich", wer: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.find((e) => e.mitarbeiterId === "m2").delta).toBe(1);
  });
});

describe("seed démo", () => {
  const MA = [
    { id: "enno-sandmark", name: "Dorian" }, { id: "linus-tannreich", name: "Timon" },
    { id: "arvid-brachfeld", name: "Fabian" }, { id: "sverre-morgental", name: "Milan" }, { id: "joris-fernbach", name: "Bertil" },
  ];
  beforeEach(() => seedeDemoSonstigeAntraege(MA));
  it("contient 1 Tausch + 1 Vorschuss, tous beantragt — visibles des Abteilungen (n°96)", async () => {
    const { antraege } = await sonstigeAntraegeRepository.uebersicht();
    expect(antraege).toHaveLength(2);
    // n°96 : Verwaltung/EL/Lohn VOIENT tout ; la décision (GF/TL) est à part.
    expect(antraegeFuer(antraege, "einsatzleiter").filter((a) => a.status === "beantragt")).toHaveLength(2);
    expect(antraegeFuer(antraege, "lohn").filter((a) => a.status === "beantragt")).toHaveLength(2);
  });
  it("contient des check-ins (pünktlich + verspätet)", async () => {
    const { checkins } = await sonstigeAntraegeRepository.uebersicht();
    expect(checkins.length).toBeGreaterThanOrEqual(2);
    expect(checkins.some((c) => c.stufe === "spaet")).toBe(true);
  });
});

// ============================================================
//  Bloc 2 (mission 48) : création / validation / refus / suppression
//  d'un Antrag — tracés dans le Verlauf central.
// ============================================================
describe("Bloc 2 — les Anträge écrivent le Verlauf central", () => {
  it("création → décision → suppression : trois traces, ancien→nouveau exacts", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Arvid Brachfeld", typ: "vorschuss", betrag: 200,
      grund: "Vorschuss nächster Lohn" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", notiz: "OK", bearbeitetVon: "Verwaltung Anna" });
    await sonstigeAntraegeRepository.antragLoeschen(a.id, "Antrag hat sich erledigt");
    const v = await verlaufListe("antraege");
    const stellen = v.find((x) => x.aktion === "antrag_gestellt");
    const decide = v.find((x) => x.aktion === "antrag_genehmigt");
    const weg = v.find((x) => x.aktion === "antrag_geloescht");
    expect(stellen, "① création tracée").toBeTruthy();
    expect(stellen.akteur).toBe("Arvid Brachfeld");
    expect(stellen.rolle).toBe("mitarbeiter");
    expect(decide, "② décision tracée").toBeTruthy();
    expect(decide.akteur).toBe("Verwaltung Anna");
    expect([decide.vorher, decide.nachher]).toEqual(["beantragt", "genehmigt"]);
    expect(decide.grund, "avec la Begründung").toBe("OK");
    expect(weg, "③ suppression tracée — l'historique survit à l'Antrag").toBeTruthy();
    expect([weg.vorher, weg.nachher]).toEqual(["genehmigt", "geloescht"]);
  });
});

// ------------------------------------------------------------
//  §7 — UNE COUPE PARTIELLE NE SOLDE PAS L'ENGAGEMENT.
//  Le statut passait à « abgezogen » dès la première tranche : le reste
//  disparaissait de l'écran, et la règle « jamais deux fois » interdisait
//  ensuite de le reprendre. L'argent restait chez le Mitarbeiter et plus
//  personne ne le voyait.
// ------------------------------------------------------------
describe("§7 · Vorschuss coupé en plusieurs fois", () => {
  const genehmigt = async (betrag = 300) => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "vorschuss", betrag });
    return sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "GF" });
  };

  it("la première tranche laisse l'Antrag OUVERT avec son reste", async () => {
    const a = await genehmigt(300);
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: a.abzugFaellig.slice(0, 7),
      betrag: 100, aenderungsGrund: "Teilzahlung vereinbart" });
    expect(nach.status, "pas soldé — il reste 200 €").toBe("genehmigt");
    expect(nach.abzuege).toHaveLength(1);
    expect(nach.abzuege[0].betrag).toBe(100);
  });

  it("le solde se prend le mois SUIVANT, et là seulement l'Antrag se ferme", async () => {
    const a = await genehmigt(300);
    const m1 = a.abzugFaellig.slice(0, 7);
    const m2 = (([j, m]) => (m === 12 ? `${j + 1}-01` : `${j}-${String(m + 1).padStart(2, "0")}`))(m1.split("-").map(Number));   // M3 08.12 : en décembre, « 2026-13 » n'est pas le mois suivant (le banc ne passait que parce que la porte acceptait ce mois inexistant)
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: m1, betrag: 100, aenderungsGrund: "Teilzahlung" });
    const fertig = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: m2 }); // sans montant = tout le reste
    expect(fertig.status).toBe("abgezogen");
    expect(fertig.abzugBetrag, "le reste, pas le montant accordé").toBe(200);
    expect(fertig.abzuege.map((z) => z.betrag)).toEqual([100, 200]);
  });

  it("reprendre LE MÊME MOIS reste interdit", async () => {
    const a = await genehmigt(300);
    const m1 = a.abzugFaellig.slice(0, 7);
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: m1, betrag: 100, aenderungsGrund: "Teilzahlung" });
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id,
      abgezogenVon: "Lohn", monat: m1, betrag: 50, aenderungsGrund: "nochmal" }))
      .rejects.toThrow(/bereits im Lohn/);
  });

  // Une fois soldé, c'est le PREMIER interdit qui parle (« pas approuvé —
  // Umgesetzt ») : le dossier est clos, il n'y a plus de Vorschuss ouvert.
  it("une fois tout pris, il n'y a plus rien à prendre", async () => {
    const a = await genehmigt(300);
    const m1 = a.abzugFaellig.slice(0, 7);
    const m2 = (([j, m]) => (m === 12 ? `${j + 1}-01` : `${j}-${String(m + 1).padStart(2, "0")}`))(m1.split("-").map(Number));   // M3 08.12 : en décembre, « 2026-13 » n'est pas le mois suivant (le banc ne passait que parce que la porte acceptait ce mois inexistant)
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn", monat: m1 });
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id,
      abgezogenVon: "Lohn", monat: m2 })).rejects.toThrow(/bereits im Lohn .* abgezogen/);   // décision M1 13:10Z, PR-lohn-c-01 : un Vorschuss déjà retenu se dit « bereits … abgezogen », pas « ohne Genehmigung »
  });

  it("l'écran voit le reste : abzugStand porte soll / bereits / rest", async () => {
    const a = await genehmigt(300);
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: a.abzugFaellig.slice(0, 7),
      betrag: 100, aenderungsGrund: "Teilzahlung" });
    const st = abzugStand(nach, new Date(a.abzugFaellig + "T12:00:00"));
    expect(st).toMatchObject({ soll: 300, bereits: 100, rest: 200, teilweise: true });
  });

  it("un ancien Vorschuss soldé AVANT la liste ne repasse pas pour dû", async () => {
    const a = await genehmigt(300);
    // état hérité : status abgezogen, un seul champ, aucune liste
    const S = MEM["state:sonstige_antraege"];
    S.antraege = S.antraege.map((x) => x.id === a.id
      ? { ...x, status: "abgezogen", abzugMonat: "2026-08", abzugBetrag: 300 } : x);
    const b = await genehmigt(200); // un second, pour avoir quelque chose à couper
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: b.id, abgezogenVon: "Lohn", monat: b.abzugFaellig.slice(0, 7) });
    expect(nach.status).toBe("abgezogen");
    expect(abzugStand(nach).rest).toBe(0);
  });
});
