// ============================================================
//  Wortlaut 455 lot C et Wortlaut 456 ④ — L'ONGLET « HEUTE » ET LES ORDRES
//  APPELÉS DEPUIS L'ÉCRAN, AVEC LEUR RETOUR EN ARRIÈRE.
//
//  CE BANC TIENT :
//   ① le matin, le soir et les ordres permanents se lisent ensemble, et un
//     monde non lu reste « non lu » (jamais un zéro) ;
//   ② une question reconnue reste une question ; une phrase d'ordre devient
//     un ordre préparé, ou nomme ce qui lui manque ;
//   ③ BOUT À BOUT : « Plane … » écrit la cellule par la porte, puis « Mach das
//     rückgängig » la remet telle qu'elle était, laisse sa trace et envoie le
//     second message (réponse 10 de le propriétaire) ;
//   ④ un plan qui a bougé depuis n'est pas défait à l'aveugle.
// ============================================================
import { describe, it, expect } from "vitest";
import { heuteLage, abendTagAusKompass, rhythmusWorte } from "../heute.js";
import { auftragAusSatz, fehltWort, tuerNamen, FEHLT_WORT } from "../auftragAusSatz.js";
import { auftragAusfuehren, rueckgaengigPlan, rueckgaengigAusfuehren, SCHRITT_STAND } from "../auftragLauf.js";
import { planSchreibenTuer } from "../planTuer.js";
import { planZuruecknehmenTuer, PLAN_ZURUECK_REFUS } from "../planZurueck.js";
import { dauerauftragNeu } from "../dauerauftraege.js";

const JETZT = "2026-10-07T09:00:00.000Z";
const WELT = { jetzt: JETZT, problemSchichten: [{ sid: "s1", name: "Kandel", baustelle: "Kandel", tag: "2026-10-08" }] };

describe("① l'onglet Heute", () => {
  it("lit le matin, le soir et les ordres permanents", () => {
    const d = dauerauftragNeu({ satz: "Bereite die LN der Woche vor.", rhythmus: { wochentag: 2, uhrzeit: "08:00" }, person: "Ada", jetzt: "2026-10-06T09:00:00.000Z" });
    const h = heuteLage({ profil: "teamleiter", welt: WELT, auftraege: [], dauerauftraege: [d], jetzt: JETZT });
    expect(h.morgen.profil).toBe("teamleiter");
    expect(h.morgen.lesungen.length).toBeGreaterThan(0);
    expect(h.abend.bericht.auftraegeGelesen).toBe(true);
    expect(h.abend.bericht.tagGemessen).toBe(true);
    expect(h.dauer.faellig.length).toBe(1);
  });
  it("sans monde ni appareil : non lu partout, jamais zéro", () => {
    const h = heuteLage({ profil: "teamleiter", welt: null, auftraege: null, dauerauftraege: null, jetzt: JETZT });
    expect(h.morgen).toBeNull();
    expect(h.abend.bericht.auftraegeGelesen).toBe(false);
    expect(h.abend.bericht.tagGemessen).toBe(false);
    expect(h.abend.saetze.some((s) => s.id === "ungelesen")).toBe(true);
    expect(h.dauer).toBeNull();
    expect(abendTagAusKompass("teamleiter", null)).toBeNull();
  });
  it("le rythme se dit en mots", () => {
    expect(rhythmusWorte({ wochentag: 4, uhrzeit: "15:00" })).toEqual({ tag: "Freitag", uhrzeit: "15:00" });
    expect(rhythmusWorte({ taeglich: true, uhrzeit: "07:00" })).toEqual({ tag: "Täglich", uhrzeit: "07:00" });
    expect(rhythmusWorte(null)).toBeNull();
  });
});

const WOERTER = { baustellen: ["Kandel"], kunden: ["Infrago"], personen: ["Alain Nguemnang"], funktionen: ["SA"] };
const PHRASE = "Plane Alain Nguemnang am 6.10. in Kandel als SA.";

describe("② la phrase devient un ordre, ou dit ce qui manque", () => {
  it("une question reconnue n'est pas un ordre", () => {
    expect(auftragAusSatz(PHRASE, { erkannt: true, tueren: {}, woerter: WOERTER, jetzt: JETZT })).toBeNull();
  });
  it("sans la porte du plan, l'ordre nomme la porte qui manque", () => {
    const r = auftragAusSatz(PHRASE, { tueren: { sende: async () => {} }, woerter: WOERTER, jetzt: JETZT });
    expect(r.auftrag).toBeNull();
    expect(r.fehlt).toContain("tuer:planSchreiben");
    expect(fehltWort("tuer:planSchreiben")).toBe(FEHLT_WORT.tuer);
  });
  it("avec la porte, l'ordre est préparé et son aperçu se lit avant le oui", () => {
    const r = auftragAusSatz(PHRASE, { tueren: { planSchreiben: async () => {}, logEreignis: async () => {} }, woerter: WOERTER, jetzt: JETZT });
    expect(r.auftrag.id).toBe("plan-schreiben");
    expect(r.auftrag.vorschau.length).toBeGreaterThan(1);
  });
  it("une phrase sans verbe n'est rien", () => {
    expect(auftragAusSatz("Kandel", { tueren: {}, woerter: WOERTER })).toBeNull();
    expect(tuerNamen({ planSchreiben: () => {}, inconnu: () => {}, sende: "x" })).toEqual(["planSchreiben"]);
  });
});

const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = () => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{ addr: "", rechnr: "", titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [{ perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA" })) }], mat: [] }],
});
const STAMM = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }] };

function hoste({ bestaetigt = true } = {}) {
  const w = woche();
  const z = { log: [], sende: [] };
  const h = { bestaetigt: async () => bestaetigt, weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM, darf: () => ({ erlaubt: true, gruende: [] }),
    jetzt: () => new Date(JETZT), updateWeek: (i, mut) => mut(w),
    logEreignis: async (e) => { z.log.push(e); }, sende: async (n) => { z.sende.push(n); } };
  const tueren = { planSchreiben: planSchreibenTuer(h), planZuruecknehmen: planZuruecknehmenTuer(h), logEreignis: h.logEreignis };
  return { w, z, tueren };
}
const AKTEUR = { name: "le propriétaire", rolle: "master" };

describe("③ bout à bout : l'ordre, puis son retour en arrière", () => {
  it("écrit, puis remet la cellule, trace le retour et prévient la personne", async () => {
    const { w, z, tueren } = hoste();
    const r = auftragAusSatz(PHRASE, { tueren, woerter: WOERTER, jetzt: JETZT });
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: null, frage: PHRASE, jetzt: JETZT });
    expect(lauf.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Alain Nguemnang");
    const plan = rueckgaengigPlan(lauf);
    expect(plan[0]).toMatchObject({ art: "widerruf", porte: "planZuruecknehmen" });
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren, akteur: AKTEUR });
    expect(zurueck.ok).toBe(true);
    expect(zurueck.bericht[0].stand).toBe(SCHRITT_STAND.DURCH);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
    expect(w.blocks[0].pers[0].perDay[1].maId).toBe("");
    const spur = z.log.find((e) => e.aktion === "schicht_entfernt");
    expect(spur.details).toMatchObject({ rueckgaengig: true, freigegebenVon: "le propriétaire", ueber: "assistent" });
    //  AUDIT-2 S1 : l'aller se tait (planification silencieuse) ; S4 : le retour
    //  ne parle qu'à qui avait confirmé, avec un id stable.
    expect(z.sende.map((n) => n.typ)).toEqual(["schicht_entfernt"]);
    expect(z.sende[0].an).toBe("ma:m1");
    expect(z.sende[0].id).toBe("schicht-entfernt:2026-KW41:0:1:0:m1");
  });

  it("AUDIT-2 S4 : retour arrière chez qui n'a jamais confirmé → aucun « Aus Schicht entfernt »", async () => {
    const { w, z, tueren } = hoste({ bestaetigt: false });
    const r = auftragAusSatz(PHRASE, { tueren, woerter: WOERTER, jetzt: JETZT });
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: null, frage: PHRASE, jetzt: JETZT });
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren, akteur: AKTEUR });
    expect(zurueck.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
    expect(z.log.some((e) => e.aktion === "schicht_entfernt")).toBe(true);
    expect(z.sende.filter((n) => n.typ === "schicht_entfernt")).toEqual([]);
  });

  it("④ une ligne changée depuis à la main n'est pas défaite : refus nommé", async () => {
    const { w, tueren } = hoste();
    const r = auftragAusSatz(PHRASE, { tueren, woerter: WOERTER, jetzt: JETZT });
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: null, jetzt: JETZT });
    w.blocks[0].pers[0].perDay[1].gemeldet = "Jemand anderes";
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren, akteur: AKTEUR });
    expect(zurueck.ok).toBe(false);
    expect(zurueck.bericht[0].refus.text).toBe(PLAN_ZURUECK_REFUS.geaendert.text);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Jemand anderes");
  });

  it("sans le nom de celui qui dit oui, rien n'est repris", async () => {
    const { tueren } = hoste();
    await expect(tueren.planZuruecknehmen({ ergebnis: {} })).rejects.toThrow(PLAN_ZURUECK_REFUS.ohne_freigabe.text);
  });
});
