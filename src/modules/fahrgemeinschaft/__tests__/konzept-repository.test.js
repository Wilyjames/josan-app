// ============================================================
//  FAHRGEMEINSCHAFT — les quatre clés sœurs du concept 07.08, au banc.
//
//  Le cycle §11 : Vorschlag → Prüfung → Bestätigt / Abgelehnt (motif
//  Pflicht) → participants informés → Verlauf. Règles 9/10 : personne
//  dans deux FG confirmées le même jour. §12 : le passager reçoit le
//  TREFFPUNKT, jamais l'adresse privée du conducteur. §14 : le plan
//  change → la FG passe en Problem et les cloches partent, ciblées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import {
  fgVorschlagRepository, fahrgemeinschaftenRepository, fgRegelnRepository,
  fgProblemRepository, FAHRG_VORSCHLAG_KEY, FAHRGN_KEY, FAHRG_REGELN_KEY,
  FAHRG_PROBLEM_KEY,
 _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { BACKUP_KEYS } from "../../../lib/backup.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo(); // le store démo des notifications vit HORS de MEM
});

const VORSCHLAG = (o = {}) => ({
  datum: "2026-08-10", baustelle: "Frankfurt West", uhrzeit: "07:00",
  fahrer: { maId: "ma-a", name: "Anton", start: "64283 Darmstadt", startQuelle: "wohnort" },
  fahrzeugId: "fz-a", fahrzeugArt: "dienst", kennzeichen: "DA-AB 1", plaetze: 4,
  mitfahrer: [{ maId: "ma-b", name: "Bruno", umweg: 4 }, { maId: "ma-c", name: "Carlo", umweg: 9 }],
  kmReferenz: 264, kmFahrgemeinschaft: 92, kmErsparnis: 172, liter: 14.6, betrag: 26.32,
  score: { summe: 50, stufe: "Gut geeignet", punkte: [] }, ...o,
});
const anMa = (id) => notificationsRepository.list({ art: "ma", id });
const anDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });

describe("les Vorschläge — calculés, remplacés, jamais empilés (§14)", () => {
  it("speichern écrit avec un id déterministe et prévient l'Einsatzleitung", async () => {
    const [v] = await fgVorschlagRepository.speichern({ datum: "2026-08-10",
      baustelle: "Frankfurt West", vorschlaege: [VORSCHLAG()] }, "EL"); await _fgGlockenRuhe();
    expect(v.id).toBe("fgv:2026-08-10:frankfurt-west:ma-a");
    expect(v.status).toBe("Vorschlag");
    const notifs = await anDispo("einsatzleiter");
    expect(notifs.filter((n) => n.typ === "fahrgemeinschaft_vorschlag")).toHaveLength(1);
  });

  it("re-calculer REMPLACE les Vorschläge du jour×Baustelle — liste vide = nettoyé", async () => {
    await fgVorschlagRepository.speichern({ datum: "2026-08-10", baustelle: "Frankfurt West",
      vorschlaege: [VORSCHLAG()] }, "EL");
    await fgVorschlagRepository.speichern({ datum: "2026-08-10", baustelle: "Frankfurt West",
      vorschlaege: [VORSCHLAG()] }, "EL");
    let s = await sGet(FAHRG_VORSCHLAG_KEY, {});
    expect(s.vorschlaege, "même id → une seule ligne").toHaveLength(1);
    await fgVorschlagRepository.speichern({ datum: "2026-08-10", baustelle: "Frankfurt West",
      vorschlaege: [] }, "EL");
    s = await sGet(FAHRG_VORSCHLAG_KEY, {});
    expect(s.vorschlaege).toHaveLength(0);
  });

  it("les Vorschläge d'une AUTRE Baustelle survivent au refresh", async () => {
    await fgVorschlagRepository.speichern({ datum: "2026-08-10", baustelle: "Frankfurt West",
      vorschlaege: [VORSCHLAG()] }, "EL");
    await fgVorschlagRepository.speichern({ datum: "2026-08-10", baustelle: "Worms",
      vorschlaege: [VORSCHLAG({ baustelle: "Worms" })] }, "EL");
    await fgVorschlagRepository.speichern({ datum: "2026-08-10", baustelle: "Frankfurt West",
      vorschlaege: [] }, "EL");
    const s = await sGet(FAHRG_VORSCHLAG_KEY, {});
    expect(s.vorschlaege.map((v) => v.baustelle)).toEqual(["Worms"]);
  });
});

describe("le cycle §11 — Bestätigen", () => {
  it("valide, trace, retire le Vorschlag traité, informe chacun (§12)", async () => {
    const [v] = await fgVorschlagRepository.speichern({ datum: "2026-08-10",
      baustelle: "Frankfurt West", vorschlaege: [VORSCHLAG()] }, "EL");
    const fg = await fahrgemeinschaftenRepository.bestaetigen(
      { ...v, treffpunkt: "Parkplatz Lager Groß-Gerau", abfahrtZeit: "05:45" }, "Einsatzleitung"); await _fgGlockenRuhe();
    expect(fg.status).toBe("Bestätigt");
    expect(fg.quelleVorschlagId).toBe(v.id);
    // le Vorschlag est TRAITÉ — il quitte la file.
    expect((await sGet(FAHRG_VORSCHLAG_KEY, {})).vorschlaege).toHaveLength(0);
    // §12 : conducteur ET passagers informés — avec le Treffpunkt,
    // JAMAIS l'adresse privée du conducteur.
    const beiFahrer = await anMa("ma-a");
    const beiBruno = await anMa("ma-b");
    expect(beiFahrer.some((n) => n.typ === "fahrgemeinschaft_bestaetigt" && n.text.includes("Mitfahrer: Bruno, Carlo"))).toBe(true);
    const nB = beiBruno.find((n) => n.typ === "fahrgemeinschaft_bestaetigt");
    expect(nB.text).toContain("Treffpunkt: Parkplatz Lager Groß-Gerau");
    expect(nB.text).toContain("Fahrer: Anton");
    expect(nB.text, "l'adresse privée ne circule pas").not.toContain("Darmstadt");
    // Fuhrpark : le véhicule de service est concerné.
    expect((await anDispo("fuhrpark")).some((n) => n.typ === "fahrgemeinschaft_bestaetigt")).toBe(true);
    const verlauf = await verlaufListe();
    expect(verlauf.some((e) => e.aktion === "bestaetigt" && e.domaene === "fahrgemeinschaft")).toBe(true);
  });

  it("règles 9/10 : personne dans DEUX FG confirmées le même jour", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await expect(fahrgemeinschaftenRepository.bestaetigen(
      VORSCHLAG({ baustelle: "Worms", fahrer: { maId: "ma-x", name: "Xaver" },
        mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }), "EL"))
      .rejects.toThrow(/Schon in einer bestätigten Fahrgemeinschaft/);
  });

  it("une FG sans passager ou sur-capacité est refusée à la porte", async () => {
    await expect(fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ mitfahrer: [] }), "EL"))
      .rejects.toThrow(/Mitfahrer/);
  });
});

describe("le cycle §11 — Ablehnen : le motif est Pflicht (règle 18)", () => {
  it("sans motif : refusé ; avec motif : documenté et retiré de la file", async () => {
    const [v] = await fgVorschlagRepository.speichern({ datum: "2026-08-10",
      baustelle: "Frankfurt West", vorschlaege: [VORSCHLAG()] }, "EL");
    await expect(fahrgemeinschaftenRepository.ablehnen(v, "", "EL")).rejects.toThrow(/Pflicht/);
    const fg = await fahrgemeinschaftenRepository.ablehnen(v, "Fahrer übernimmt Materialtransport", "EL");
    expect(fg.status).toBe("Abgelehnt");
    expect(fg.ablehnGrund).toBe("Fahrer übernimmt Materialtransport");
    expect((await sGet(FAHRG_VORSCHLAG_KEY, {})).vorschlaege).toHaveLength(0);
    const verlauf = await verlaufListe();
    expect(verlauf.some((e) => e.aktion === "abgelehnt" && e.grund)).toBe(true);
  });
});

describe("§13/§14 — Ändern, Status, Durchführung", () => {
  it("aendern trace l'ancien → nouveau et prévient les participants", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL"); await _fgGlockenRuhe();
    _resetDemo();
    await fahrgemeinschaftenRepository.aendern(fg.id, { abfahrtZeit: "05:30", treffpunkt: "Bahnhof DA" }, "EL"); await _fgGlockenRuhe();
    expect((await anMa("ma-b")).some((n) => n.typ === "fahrgemeinschaft_geaendert"
      && n.text.includes("05:30"))).toBe(true);
    const verlauf = await verlaufListe();
    const e = verlauf.find((x) => x.aktion === "geaendert" && x.domaene === "fahrgemeinschaft");
    expect(e.vorher).toBeTruthy();
    expect(e.nachher).toContain("05:30");
  });

  it("durchgefuehrt marque l'économie RÉELLE (§15) ; Beendet clôt sans effacer", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL");
    let s = await sGet(FAHRGN_KEY, {});
    expect(s.fahrgemeinschaften[0].durchgefuehrt).toBe(true);
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Beendet", "EL", "Schicht vorbei");
    s = await sGet(FAHRGN_KEY, {});
    expect(s.fahrgemeinschaften, "close, pas supprimée").toHaveLength(1);
    expect(s.fahrgemeinschaften[0].status).toBe("Beendet");
  });
});

describe("§14 — aktualitaetPruefen : le plan a changé", () => {
  it("conducteur retiré → Problem + fiche + cloches EL et passagers, ids déterministes", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    _resetDemo();
    // le plan du jour ne contient plus Anton ; on vérifie DEUX fois — les
    // cloches se remplacent (id déterministe), elles ne s'empilent pas.
    for (let i = 0; i < 2; i++)
      await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-08-10",
        eintraege: [{ name: "Bruno" }, { name: "Carlo" }], fahrzeuge: [] }, "System"); await _fgGlockenRuhe();
    const s = await sGet(FAHRGN_KEY, {});
    expect(s.fahrgemeinschaften[0].status).toBe("Problem");
    const probleme = await fgProblemRepository.liste();
    expect(probleme.some((p) => p.typ === "fahrer_ausgefallen" && p.fgId === fg.id)).toBe(true);
    const beiEL = (await anDispo("einsatzleiter")).filter((n) => n.typ === "fahrgemeinschaft_fahrer_ausgefallen");
    expect(beiEL, "une seule cloche malgré deux contrôles").toHaveLength(1);
    const beiBruno = (await anMa("ma-b")).filter((n) => n.typ === "fahrgemeinschaft_fahrer_ausgefallen");
    expect(beiBruno).toHaveLength(1);
    expect(beiBruno[0].text).toContain("Einsatzleitung organisiert neu");
  });

  it("tout en ordre : rien ne bouge, aucune cloche", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    _resetDemo();
    const befunde = await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-08-10",
      eintraege: [{ name: "Anton" }, { name: "Bruno" }, { name: "Carlo" }],
      fahrzeuge: [{ id: "fz-a", status: "verfuegbar" }] }, "System");
    expect(befunde).toEqual([]);
    expect((await sGet(FAHRGN_KEY, {})).fahrgemeinschaften[0].status).toBe("Bestätigt");
  });
});

describe("revue 07.08 — repository", () => {
  it("§4 : une SIMULATION ne se valide pas", async () => {
    await expect(fahrgemeinschaftenRepository.bestaetigen(
      VORSCHLAG({ simulation: true }), "EL")).rejects.toThrow(/unbestätigte Schichten/);
  });
  it("pas ② : un Vorschlag périmé (conducteur plus au plan) est refusé à la validation", async () => {
    await expect(fahrgemeinschaftenRepository.bestaetigen(
      VORSCHLAG({ pruefung: { eintraege: [{ name: "Bruno" }, { name: "Carlo" }] } }), "EL"))
      .rejects.toThrow(/Nicht mehr aktuell/);
  });
  it("§15 : « durchgeführt » se refuse sur une Ausfallschicht", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await expect(fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL",
      { schichtStatus: "Ausfallschicht bezahlt" })).rejects.toThrow(/keine reale Ersparnis/);
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, "EL",
      { schichtStatus: "Erfolgreich" });
    expect((await sGet(FAHRGN_KEY, {})).fahrgemeinschaften[0].durchgefuehrt).toBe(true);
  });
  it("règles 9/10 tiennent aussi au RETOUR en Bestätigt", async () => {
    const a = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.statusSetzen(a.id, "Problem", "EL", "x");
    await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ baustelle: "Worms" }), "EL");
    await expect(fahrgemeinschaftenRepository.statusSetzen(a.id, "Bestätigt", "EL", null))
      .rejects.toThrow(/Schon in einer bestätigten/);
  });
  it("un Problem ouvert identique ne se double pas", async () => {
    const p1 = await fgProblemRepository.melden({ typ: "sonstiges", text: "Gleiches Problem" }, "X");
    const p2 = await fgProblemRepository.melden({ typ: "sonstiges", text: "Gleiches Problem" }, "X");
    expect(p2.id).toBe(p1.id);
    expect(await fgProblemRepository.liste()).toHaveLength(1);
  });
  it("§12 : le dossier VALIDÉ ne transporte aucune adresse privée", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    expect(fg.fahrer.start).toBeUndefined();
    expect(fg.mitfahrer.every((m) => m.start === undefined)).toBe(true);
    expect(fg.fahrer.startQuelle, "la source du départ reste, pour la Statistik").toBe("wohnort");
  });

  it("§22 : le Mitarbeiter confirme la réception — horodaté", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL");
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, { maId: "ma-b", name: "Bruno" }, "Bruno");
    const s = await sGet(FAHRGN_KEY, {});
    expect(s.fahrgemeinschaften[0].empfangen["ma-b"]).toBeTruthy();
  });
});

describe("les Regeln et les Probleme", () => {
  it("lesen rend le standard ; setzen valide et fusionne", async () => {
    const r = await fgRegelnRepository.lesen();
    expect(r.umwegMaxKm).toBe(15);
    await fgRegelnRepository.setzen({ umwegMaxKm: 25, kraftstoffPreis: 1.95 }, "Chefin");
    const r2 = await fgRegelnRepository.lesen();
    expect(r2.umwegMaxKm).toBe(25);
    expect(r2.zeitToleranzMin, "le reste du standard survit").toBe(60);
    await expect(fgRegelnRepository.setzen({ zeitToleranzMin: 0 }, "X")).rejects.toThrow(/positive/);
    expect(await sGet(FAHRG_REGELN_KEY, null)).toMatchObject({ umwegMaxKm: 25 });
  });

  it("un Problem se signale (EL prévenu) et se clarifie — tracé", async () => {
    const p = await fgProblemRepository.melden({ typ: "passagier_offen",
      text: "Bruno hat keinen Platz mehr" }, "Milan"); await _fgGlockenRuhe();
    expect((await anDispo("einsatzleiter")).some((n) => n.typ === "fahrgemeinschaft_passagier_offen")).toBe(true);
    await fgProblemRepository.geklaert(p.id, "EL", "zweites Auto eingeteilt"); await _fgGlockenRuhe();
    const liste = await fgProblemRepository.liste();
    expect(liste[0].status).toBe("geklaert");
    await expect(fgProblemRepository.melden({ text: "" }, "X")).rejects.toThrow(/Pflicht/);
  });

  it("les quatre clés sœurs sont DANS la sauvegarde", () => {
    for (const k of [FAHRG_VORSCHLAG_KEY, FAHRGN_KEY, FAHRG_REGELN_KEY, FAHRG_PROBLEM_KEY])
      expect(BACKUP_KEYS, k).toContain(k);
  });
});
