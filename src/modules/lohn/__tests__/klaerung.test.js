// ============================================================
//  LOHN-KLÄRUNG — Bloc 13 (mission 48)
//
//  « Le Lohnmanager doit disposer d'une liste des cas à clarifier.
//    Il doit pouvoir communiquer avec l'Einsatzleiter directement depuis
//    le cas concerné. Statuts suggérés : Klärung erforderlich ; Frage
//    gesendet ; Antwort erhalten ; geklärt ; für Lohn freigegeben. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  lohnKlaerungRepository, LOHN_KLAERUNG_STATUS, offeneFaelle, klaerungsKandidaten,
} from "../klaerung.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { statusWirkung } from "../../../lib/lohn.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  resetNotifications();
});

describe("le circuit à cinq statuts — mot à mot, dans l'ordre", () => {
  it("les cinq statuts de la mission existent, tels quels", () => {
    expect(LOHN_KLAERUNG_STATUS).toEqual([
      "Klärung erforderlich", "Frage gesendet", "Antwort erhalten",
      "geklärt", "für Lohn freigegeben",
    ]);
  });

  it("anlegen → fragen → antworten → geklärt → freigeben : chaque pas tracé", async () => {
    const f = await lohnKlaerungRepository.anlegen({
      name: "Lili Muster", monat: "2026-08", schicht: "Speyer Bf · 2026-08-10",
      grund: "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen",
    }, "Lohnbüro");
    expect(f.status, "① le cas naît « Klärung erforderlich »").toBe("Klärung erforderlich");

    const gefragt = await lohnKlaerungRepository.fragen(f.id,
      "War Lili am 10.08. vor Ort oder fiel die Schicht aus? Bezahlt oder nicht?", "Lohnbüro");
    expect(gefragt.status, "② la question part → « Frage gesendet »").toBe("Frage gesendet");

    const beantwortet = await lohnKlaerungRepository.antworten(gefragt.id,
      "Schicht fiel kurzfristig durch die DB aus — Ausfall BEZAHLT laut Einsatzleitung.", "Einsatzleitung");
    expect(beantwortet.status, "③ la réponse revient → « Antwort erhalten »").toBe("Antwort erhalten");
    expect(beantwortet.antwortVon).toBe("Einsatzleitung");

    const geklaert = await lohnKlaerungRepository.geklaert(beantwortet.id,
      "Status auf Ausfallschicht bezahlt gesetzt — Lohn läuft normal.", "Lohnbüro");
    expect(geklaert.status, "④ la décision documentée → « geklärt »").toBe("geklärt");

    const frei = await lohnKlaerungRepository.freigeben(geklaert.id, "Lohnbüro");
    expect(frei.status, "⑤ dernier pas → « für Lohn freigegeben »").toBe("für Lohn freigegeben");

    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelle(liste), "freigegeben quitte la liste des cas ouverts").toHaveLength(0);

    // La trace universelle raconte les cinq actes, ancien → nouveau.
    // 05.09.2026 (S12) — le domaine « lohn » porte depuis une ligne de PLUS :
    // libérer le dernier cas d'un mois y écrit `abschluss_klaerungen_erledigt`
    // (klaerung.js, `monatFreigeraeumt`). Le circuit se lit donc sur SES cinq
    // actes, filtrés par leur préfixe, et la sixième ligne est vérifiée à part
    // — l'assertion d'origine n'est pas relâchée, elle est nommée.
    const v = await verlaufListe("lohn");
    const circuit = v.filter((x) => String(x.aktion || "").startsWith("lohnklaerung_"));
    expect(circuit.slice(0, 5).map((x) => x.aktion)).toEqual([
      "lohnklaerung_freigegeben", "lohnklaerung_geklaert", "lohnklaerung_beantwortet",
      "lohnklaerung_gefragt", "lohnklaerung_angelegt",
    ]);
    expect(circuit[2].vorher).toBe("Frage gesendet");
    expect(circuit[2].nachher).toBe("Antwort erhalten");
    expect(v[0].aktion, "le mois de ce cas n'a plus de Klärung ouverte")
      .toBe("abschluss_klaerungen_erledigt");
  });

  it("les garde-fous : sans grund/frage/antwort/entscheidung — refusé ; l'ordre du circuit tient", async () => {
    await expect(lohnKlaerungRepository.anlegen({ name: "", grund: "x" }, "L")).rejects.toThrow(/Mitarbeiter/);
    await expect(lohnKlaerungRepository.anlegen({ name: "Lili", grund: "" }, "L")).rejects.toThrow(/Grund/);
    const f = await lohnKlaerungRepository.anlegen({ name: "Lili", monat: "2026-08", grund: "unklar" }, "L");
    await expect(lohnKlaerungRepository.fragen(f.id, "", "L")).rejects.toThrow(/Frage/);
    await expect(lohnKlaerungRepository.antworten(f.id, "Antwort", "E"),
      "pas de réponse sans question envoyée").rejects.toThrow(/Keine offene Frage/);
    await expect(lohnKlaerungRepository.freigeben(f.id, "L"),
      "pas de libération sans geklärt").rejects.toThrow(/Erst klären/);
    await expect(lohnKlaerungRepository.geklaert(f.id, "", "L")).rejects.toThrow(/Entscheidung/);

    // geklärt SANS question (le cas s'est éclairci seul) : permis.
    const g = await lohnKlaerungRepository.geklaert(f.id, "Mit MA telefonisch geklärt.", "L");
    expect(g.status).toBe("geklärt");
    const frei = await lohnKlaerungRepository.freigeben(f.id, "L");
    expect(frei.status).toBe("für Lohn freigegeben");
    await expect(lohnKlaerungRepository.fragen(f.id, "Noch was?", "L"),
      "un cas libéré ne se rouvre pas en douce").rejects.toThrow(/freigegeben/);
  });
});

describe("la liste se nourrit d'elle-même — les candidats du plan", () => {
  const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
  const einsatz = (over = {}) => ({
    name: "Lili Muster", monday: MONTAG, tag: 0, funktion: "100 SI",
    baustelle: "Speyer Bf", wirk: statusWirkung(""), ...over,
  });

  it("Ausfall « Entscheidung offen » et nicht bestätigt remontent — le reste non", () => {
    const kand = klaerungsKandidaten([
      einsatz({ wirk: statusWirkung("Ausfallschicht") }),                  // pending → candidat
      einsatz({ tag: 1, unbestaetigt: true,
        wirk: { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false } }), // non confirmé → candidat
      einsatz({ tag: 2 }),                                                 // normal : rien à clarifier
      einsatz({ tag: 3, wirk: statusWirkung("Storniert") }),               // storniert : exclu, pas à clarifier
      einsatz({ tag: 4, wirk: statusWirkung("Ausfallschicht"),
        monday: new Date("2026-07-06T00:00:00.000Z").toISOString() }),     // autre mois
    ], "2026-08");
    expect(kand).toHaveLength(2);
    expect(kand[0].grund).toContain("Entscheidung");
    expect(kand[1].grund).toContain("nicht bestätigt");
    expect(kand.every((k) => k.name === "Lili Muster" && k.datum.startsWith("2026-08"))).toBe(true);
  });
});
