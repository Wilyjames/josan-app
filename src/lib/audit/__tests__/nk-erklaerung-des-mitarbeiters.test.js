// ============================================================
//  07.10.2026 — L'EXPLICATION DU MITARBEITER LORS D'UNE ANALYSE QUALITÉ.
//  Concept Qualitätsmanager, table des rôles : « Mitarbeiter : peut signaler
//  une erreur et apporter son explication lors d'une analyse qualité. …
//  aucune sanction automatique liée au constat QM ».
//
//  UNIT : `darfErklaerungAbgeben` (la personne interrogée, et elle seule ;
//  une seule réponse), `erklaerungenFuer` (il ne voit que SA question).
//  KETTE (vrai dépôt, MEM, vraie garde) :
//   ① le QM demande : la question entre au dossier, la cloche part chez
//     `ma:<id>`, le Verlauf la garde ; sans question ou sans personne : refus ;
//   ② la personne répond sous SON nom de session ; TÉMOIN : un autre homme
//     est refusé, même en se disant elle ; une réponse vide est refusée ;
//   ③ la réponse revient à ceux qui suivent le dossier, et ne change rien
//     d'autre (ni bewertung, ni mesure : aucune sanction automatique).
//  SOURCE : le geste et le panneau du registre, l'écran du Mitarbeiter monté
//  dans son onglet des demandes, les deux codes d'action libellés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as NK, NK_KEY, darfErklaerungAbgeben, erklaerungenFuer,
} from "../nichtkonformitaeten.js";
import { AKTION_LABEL } from "../../../modules/verlauf/aktionen.js";

const QM = { name: "Gerda Muster", drole: "qm" };
const ADEL = { name: "Adel Muster", drole: "mitarbeiter" };

const erfassen = () => NK.erfassen({ herkunft: "meldung", titel: "Treffpunkt falsch übermittelt",
  ziel: { art: "baustelle", id: "Kandel" }, beschreibung: "Süd statt Nord" });

describe("UNIT", () => {
  const n = { id: "NK-1", titel: "T", erklaerungen: [
    { id: "NK-1-E01", maId: "ma-adel", name: "Adel Muster", frage: "Was ist passiert?", antwortAm: null },
    { id: "NK-1-E02", maId: "ma-bert", name: "Bert Beispiel", frage: "Und du?", antwortAm: "2026-10-07", antwort: "So." },
  ] };
  it("seule la personne interrogée peut répondre, une fois", () => {
    expect(darfErklaerungAbgeben(n, "NK-1-E01", { name: "Adel Muster" }).ok).toBe(true);
    expect(darfErklaerungAbgeben(n, "NK-1-E01", { name: "Bert Beispiel" }).code).toBe("nicht_angefragt");
    expect(darfErklaerungAbgeben(n, "NK-1-E02", { name: "Bert Beispiel" }).code).toBe("schon_erklaert");
    expect(darfErklaerungAbgeben(n, "NK-1-E09", { name: "Adel Muster" }).code).toBe("erklaerung_unbekannt");
  });
  it("le Mitarbeiter ne voit que sa question, sans le dossier", () => {
    const l = erklaerungenFuer([n], { name: "Adel Muster", maId: "ma-adel" });
    expect(l).toHaveLength(1);
    expect(Object.keys(l[0]).sort()).toEqual(
      ["angefordertAm", "antwort", "antwortAm", "erklaerungId", "frage", "nkId", "titel"].sort());
    expect(erklaerungenFuer(null, { name: "Adel Muster" }), "non lu : null").toBeNull();
  });
});

describe("KETTE · la demande, la réponse, et rien d'autre", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  it("① demander : la question entre au dossier, la cloche part chez la personne", async () => {
    setVerlaufAkteur(QM);
    const { nichtkonformitaet: n } = await erfassen();
    expect((await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "Adel Muster", frage: "" })).refus.code)
      .toBe("ohne_frage");
    expect((await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "", frage: "Was?" })).refus.code)
      .toBe("ohne_person");
    const r = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "Adel Muster",
      frage: "Welchen Treffpunkt hast du bekommen?" });
    expect(r.refus).toBeUndefined();
    expect(r.erklaerung.frage).toBe("Welchen Treffpunkt hast du bekommen?");
    const glocken = await notificationsRepository.list({ art: "ma", id: "ma-adel" });
    expect(glocken.some((g) => g.id === `nk-erklaerung:${r.erklaerung.id}` && g.ziel && g.ziel.tab === "antr")).toBe(true);
  });

  it("② répondre sous son nom ; TÉMOIN : un autre est refusé, même en se disant elle", async () => {
    setVerlaufAkteur(QM);
    const { nichtkonformitaet: n } = await erfassen();
    const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "Adel Muster", frage: "Was?" });

    setVerlaufAkteur({ name: "Bert Beispiel", drole: "mitarbeiter" });
    const fremd = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Nicht ich.", von: "Adel Muster" });
    expect(fremd.refus.code, "le nom passé ne remplace pas la session").toBe("nicht_angefragt");

    setVerlaufAkteur(ADEL);
    expect((await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: " " })).refus.code).toBe("ohne_erklaerung");
    const ok = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Mir wurde Süd geschickt." });
    expect(ok.refus).toBeUndefined();
    const zweit = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Nochmal." });
    expect(zweit.refus.code).toBe("schon_erklaert");
  });

  it("③ la réponse revient au registre, et ne décide rien d'autre", async () => {
    setVerlaufAkteur(QM);
    const { nichtkonformitaet: n } = await erfassen();
    const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "Adel Muster", frage: "Was?" });
    setVerlaufAkteur(ADEL);
    await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Mir wurde Süd geschickt." });
    const gespeichert = (await sGet(NK_KEY, [])).find((x) => x.id === n.id);
    expect(gespeichert.erklaerungen[0]).toMatchObject({ antwort: "Mir wurde Süd geschickt." });
    expect(gespeichert.bewertung || null, "aucune sanction automatique").toBeNull();
    expect(gespeichert.massnahmen || [], "aucune mesure posée").toEqual([]);
    const qm = await notificationsRepository.list({ art: "dispo", drole: "qm" });
    expect(qm.some((g) => String(g.id).startsWith(`nk-erklaerung-antwort:${e.id}`))).toBe(true);
  });
});

describe("KETTE · ④ le chemin de retour d'une demande", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  it("retirer exige un motif, garde la question au dossier, la sort de la vue et ferme la réponse", async () => {
    setVerlaufAkteur(QM);
    const { nichtkonformitaet: n } = await erfassen();
    const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "Adel Muster", frage: "Was?" });
    expect((await NK.erklaerungZurueckziehen({ id: n.id, erklaerungId: e.id, grund: "" })).refus.code)
      .toBe("ohne_rueckzugsgrund");
    const r = await NK.erklaerungZurueckziehen({ id: n.id, erklaerungId: e.id, grund: "Falsche Person gefragt" });
    expect(r.refus).toBeUndefined();
    const gespeichert = (await sGet(NK_KEY, [])).find((x) => x.id === n.id);
    expect(gespeichert.erklaerungen[0]).toMatchObject({ frage: "Was?", zurueckgezogenGrund: "Falsche Person gefragt" });
    expect(erklaerungenFuer(await sGet(NK_KEY, []), { name: "Adel Muster" })).toEqual([]);
    setVerlaufAkteur(ADEL);
    expect((await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Trotzdem." })).refus.code)
      .toBe("erklaerung_zurueckgezogen");
  });

  it("TÉMOIN : une question déjà répondue ne se retire pas", async () => {
    setVerlaufAkteur(QM);
    const { nichtkonformitaet: n } = await erfassen();
    const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel", name: "Adel Muster", frage: "Was?" });
    setVerlaufAkteur(ADEL);
    await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "So war es." });
    setVerlaufAkteur(QM);
    expect((await NK.erklaerungZurueckziehen({ id: n.id, erklaerungId: e.id, grund: "Doch nicht." })).refus.code)
      .toBe("schon_erklaert");
  });
});

describe("SOURCE · le registre, l'écran du Mitarbeiter, le Verlauf", () => {
  const REG = readFileSync(new URL("../../../modules/audit/components/NkRegister.jsx", import.meta.url), "utf8");
  const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  it("le geste, le panneau, l'écran monté, les libellés", () => {
    expect(REG).toContain('anker="nk.geste.erklaerung"');
    expect(REG).toContain('onPorte("erklaerungAnfordern"');
    expect(APP).toContain('{tab==="antr"&&<MaNkErklaerungen me={me} toast={toast} nurLesen={nurLesen}/>}');
    expect(AKTION_LABEL.nichtkonformitaet_erklaerung_angefordert).toBe("Erklärung angefordert");
    expect(AKTION_LABEL.nichtkonformitaet_erklaerung_abgegeben).toBe("Erklärung abgegeben");
  });
});
