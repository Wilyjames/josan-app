// ============================================================
//  R10 · BATTERIE V10 — A13 (la trace), A1 (les droits du lieu),
//  A6 (la répétition) et le TRANSVERSAL : concurrence, répétition.
//  Joué en machine le 03.09.2026, magasin en mémoire.
//
//  Wortlaut (136), VERBATIM, §5.2 : « on pouvait retourner un constat de
//  Durchführung dans un mois FERMÉ ET PAYÉ, sans profil, sans motif, sans
//  trace. La paie versée et ce que l'app montre divergeaient en silence — ce
//  que la clôture existe précisément pour empêcher. Désormais : profil
//  autorisé, motif obligatoire, entrée au Verlauf sous son nom (“späte
//  Korrektur” / “Nachtrag nötig”), et “Alle als durchgeführt” saute ces
//  Schichten EN LE DISANT — son compteur annonce ce qu'il fera vraiment, pas
//  ce qu'il aimerait faire. »
//
//  Wortlaut (109) : « l'Ist se corrige À LA MAIN ». A13 demande donc que
//  CHAQUE correction porte SA main — et le dossier ajoute l'étalon n°218 :
//  « l'id nu n'est pas un nom — le disparu porte son statut ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository, korrekturKontext } from "../repository.js";
import { kontrolleRepository, KONTROLLE_KEY, kontrollKey, kontrollStatus,
  KONTROLL_STATUS } from "../kontrolle.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { korrekturPruefen } from "../abschluss.js";
import { DURCH_KEY, dwKey, DURCH_STATUS, grundLabel, ausfallGrundFehler } from "../logic.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { aktionLabel } from "../../verlauf/aktionen.js";

const TAG = "03.08-09.08.26";
const SCHICHT = "b0:t1:p0";
const MA = "MA-R10-SPUR";
const basis = { tag: TAG, name: "Clara Nowak", maId: MA, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", baustelle: "R10-BAU-SPUR", datumLabel: "Di 04.08.26",
  schichtDatum: "2026-08-04" };

const spuren = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

/** Ferme le mois d'août 2026, par la porte réelle. */
const augustSchliessen = async () => {
  await abschlussRepository.schliessen({ monat: "2026-08", akteur: "le propriétaire",
    rolle: "master", schnappschuss: {}, notiz: "R10 · banc de la batterie" });
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A13 — LA TRACE : qui, pourquoi, sur quoi.
// ------------------------------------------------------------
describe("R10 · A13 — chaque constat porte sa main et son motif", () => {
  it("① la ligne nomme QUI, QUOI, D'OÙ VERS OÙ, et POURQUOI", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "einsatzleiter" });
    try {
      await durchfuehrungRepository.setzen({ ...basis,
        status: "nicht_durchgefuehrt", grundId: "krank", notiz: "SMS um 06:12" });
      const [e] = await spuren();
      expect(e.akteur, "une PERSONNE, pas un rôle (n°159)").toBe("le propriétaire");
      expect(e.rolle).toBe("einsatzleiter");
      expect(e.vorher).toBe("offen");
      expect(e.nachher).toBe("nicht_durchgefuehrt");
      expect(e.grund, "la note libre prime sur le motif catalogué").toBe("SMS um 06:12");
      expect(e.ref).toMatchObject({ tag: TAG, name: "Clara Nowak", schichtKey: SCHICHT,
        schichtDatum: "2026-08-04" });
      expect(e.details).toMatchObject({ baustelle: "R10-BAU-SPUR", datum: "Di 04.08.26" });
    } finally { setVerlaufAkteur(null); }
  });

  it("② étalon n°218 — la Schicht n'est jamais un id NU : elle porte son nom", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    const [e] = await spuren();
    // La référence est lisible par un humain : semaine, personne, chantier, jour.
    expect(e.ref.name).toBe("Clara Nowak");
    expect(e.details.baustelle).toBe("R10-BAU-SPUR");
    expect(String(e.ref.schichtKey)).toMatch(/^b\d+:t\d+:p\d+$/);
    // Et le magasin garde le Mitarbeiter DÉSIGNÉ, pas seulement la clé.
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)].schichten[SCHICHT].maId).toBe(MA);
  });

  it("③ étalon n°219 — l'acte ANNONCE SON NOM : « korrektur_nachtrag », pas un refus", async () => {
    await augustSchliessen();
    await durchfuehrungRepository.setzen({ ...basis, rolle: "einsatzleiter",
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "AU nachgereicht" });
    const [e] = await spuren();
    expect(e.aktion, "le mois est clos ET il s'agit d'argent").toBe("korrektur_nachtrag");
    expect(e.details.wort).toBe("Nachtrag nötig");
    expect(e.details.wirktAuf).toContain("Lohn");
    // Le code est LISIBLE en toutes langues (K-1676) — il n'est pas de la
    // machine brute : `aktionLabel` sait le nommer.
    expect(aktionLabel(e.aktion, (x) => x)).toBe("Korrektur: nachtrag");
  });

  it("④ TOUS les codes d'action du territoire sont en souligné ASCII", async () => {
    // La règle de la maison : un code d'action est une CLEF (ASCII, souligné),
    // jamais une phrase — le libellé lisible vit dans verlauf/aktionen.js.
    // On récolte les codes réellement émis par les deux repositories du lieu.
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    for (const st of ["bestaetigt", "abgeschlossen", "offen"])
      await kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 1, status: st,
        wer: "le propriétaire", bemerkung: "banc", schichtDatum: "2026-08-04" });
    const codes = [...new Set((await sGet(EVENTLOG_KEY, []))
      .filter((x) => x && x.domaene === "durchfuehrung").map((x) => x.aktion))];
    expect(codes.length, "au moins les six codes du territoire").toBeGreaterThanOrEqual(6);
    for (const c of codes) {
      expect(c, `« ${c} » : ASCII et souligné, ni espace ni tréma`)
        .toMatch(/^[a-z0-9_]+$/);
      expect(aktionLabel(c, (x) => x), `« ${c} » a un libellé`).toBeTruthy();
    }
    // Et les six états de contrôle NE SONT PAS des codes d'action : ce sont
    // des libellés d'écran (espaces et trémas), ils ne doivent jamais fuir ici.
    const phrasen = KONTROLL_STATUS.filter((s) => !/^[a-z0-9_]+$/.test(s));
    expect(phrasen.length, "cinq des six états sont des PHRASES").toBe(5);
    for (const s of phrasen) expect(codes).not.toContain("kontrolle_" + s);
  });
});

// ------------------------------------------------------------
//  A1 — LES DROITS DU LIEU : qui pose un statut, qui corrige, qui voit.
// ------------------------------------------------------------
describe("R10 · A1 — qui a le droit de constater, et quand la question se pose", () => {
  it("① mois OUVERT : la question ne se pose pas — « le terrain ne dépend pas d'un clic »", async () => {
    expect(await korrekturKontext({ schichtDatum: "2026-08-04", rolle: "" })).toBeNull();
    // et le constat passe, sans rôle du tout
    await durchfuehrungRepository.setzen({ ...basis, rolle: undefined,
      status: "durchgefuehrt" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)].schichten[SCHICHT].st).toBe("durchgefuehrt");
  });

  it("② mois CLOS : un profil non autorisé est REFUSÉ, et le refus se dit", async () => {
    await augustSchliessen();
    await expect(durchfuehrungRepository.setzen({ ...basis, rolle: "mitarbeiter",
      status: "durchgefuehrt", notiz: "ich war doch da" }))
      .rejects.toThrow(/Profil/);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)], "et rien n'a été écrit").toBeUndefined();
    expect(await spuren(), "un refus n'est pas une décision").toHaveLength(0);
  });

  it("③ mois CLOS : un profil autorisé SANS motif est refusé lui aussi", async () => {
    await augustSchliessen();
    await expect(durchfuehrungRepository.setzen({ ...basis, rolle: "einsatzleiter",
      status: "durchgefuehrt" }))
      .rejects.toThrow(/Grund ist Pflicht/);
  });

  it("④ les quatre rôles autorisés existent dans le vocabulaire de la maison (n°120)", () => {
    for (const r of ["einsatzleiter", "master", "chefin", "teamleiter"])
      expect(korrekturPruefen({ rolle: r, grund: "x", schichtDatum: "2026-08-04",
        monatsabschlussBis: "2026-08-31" }).erlaubt, `« ${r} » est reconnu`).toBe(true);
    expect(korrekturPruefen({ rolle: "gf", grund: "x" }).erlaubt,
      "« gf » n'existe pas — le fantôme reste dehors").toBe(false);
  });

  it("⑤ la garde du motif tient à la PORTE DU MAGASIN, pas seulement à l'écran (S-072)", async () => {
    expect(ausfallGrundFehler("nicht_durchgefuehrt", "")).toMatch(/Grund ist Pflicht/);
    expect(ausfallGrundFehler("nicht_durchgefuehrt", "erfunden")).toBe("Unbekannter Grund");
    expect(ausfallGrundFehler("durchgefuehrt", ""), "un constat positif n'accuse personne").toBe("");
    await expect(durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt" })).rejects.toThrow(/Grund ist Pflicht/);
    await expect(durchfuehrungRepository.setzen({ ...basis, status: "erfunden" }))
      .rejects.toThrow("Unbekannter Status");
    expect(DURCH_STATUS).toEqual(["offen", "durchgefuehrt", "nicht_durchgefuehrt"]);
  });
});

// ------------------------------------------------------------
//  A6 + TRANSVERSAL · RÉPÉTITION — le double geste.
// ------------------------------------------------------------
describe("R10 · A6 — le double constat : UN motif, UNE trace", () => {
  it("① deux fois le même constat : une entrée, une cloche, UNE ligne", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const S = await sGet(DURCH_KEY, {});
    expect(Object.keys(S[dwKey(TAG, basis.name)].schichten)).toEqual([SCHICHT]);
    expect(await spuren(), "on ne journalise pas un no-op (Q20)").toHaveLength(1);
  });

  it("② mais un motif qui CHANGE est une décision — elle se journalise", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    const e = await spuren();
    expect(e, "« krank » et « nicht erschienen » sont opposés").toHaveLength(2);
    expect(e[1].grund).toBe(grundLabel("nicht_erschienen"));
  });

  it("③ et une NOTE libre qui change en est une aussi", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "SMS 06:12" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "AU nachgereicht" });
    expect(await spuren()).toHaveLength(2);
  });

  it("④ « offen » deux fois de suite ne décide rien — et n'écrit rien", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    expect(await spuren()).toHaveLength(0);
  });

  it("⑤ le double geste de MASSE : la seconde fois, plus rien ne change", async () => {
    const lot = [{ name: "Clara Nowak", schichtKey: SCHICHT, maId: MA,
      datum: "2026-08-04" }];
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: lot,
      akteur: "Einsatzleitung" });
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: lot,
      akteur: "Einsatzleitung" });
    expect(await spuren(), "F5 puis re-clic : UNE seule décision").toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · CONCURRENCE — deux sessions sur la même Schicht.
//  « UN gagne, l'autre reçoit son motif, rien ne se perd. »
// ------------------------------------------------------------
describe("R10 · transversal — deux mains au même instant", () => {
  it("① cinq constats lancés ENSEMBLE : les cinq survivent (écritures sérialisées)", async () => {
    const namen = ["A", "B", "C", "D", "E"];
    await Promise.all(namen.map((n, i) => durchfuehrungRepository.setzen({
      ...basis, name: "MA-" + n, maId: null, schichtKey: `b0:t1:p${i}`,
      status: "durchgefuehrt" })));
    const S = await sGet(DURCH_KEY, {});
    for (const [i, n] of namen.entries())
      expect(S[dwKey(TAG, "MA-" + n)].schichten[`b0:t1:p${i}`].st,
        "sans la file, quatre des cinq seraient perdus").toBe("durchgefuehrt");
    expect(await spuren(), "cinq décisions, cinq lignes").toHaveLength(5);
  });

  it("② deux verdicts OPPOSÉS sur la MÊME Schicht : le dernier gagne, et les deux se lisent", async () => {
    await Promise.all([
      durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" }),
      durchfuehrungRepository.setzen({ ...basis,
        status: "nicht_durchgefuehrt", grundId: "krank" }),
    ]);
    const S = await sGet(DURCH_KEY, {});
    const rec = S[dwKey(TAG, basis.name)].schichten[SCHICHT];
    expect(["durchgefuehrt", "nicht_durchgefuehrt"]).toContain(rec.st);
    const e = await spuren();
    expect(e, "rien ne se perd : les DEUX gestes ont laissé leur ligne").toHaveLength(2);
    expect(e[1].nachher, "et la dernière ligne dit l'état final").toBe(rec.st);
    expect(e[1].vorher, "elle dit aussi ce qu'elle a remplacé").toBe(e[0].nachher);
  });

  it("③ un storno de contrôle PENDANT une correction : les deux magasins tiennent", async () => {
    await Promise.all([
      durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" }),
      kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 1, status: "abgeschlossen",
        wer: "le propriétaire", bemerkung: "kontrolliert", schichtDatum: "2026-08-04" }),
    ]);
    const D = await sGet(DURCH_KEY, {});
    const K = await sGet(KONTROLLE_KEY, {});
    expect(D[dwKey(TAG, basis.name)].schichten[SCHICHT].st).toBe("durchgefuehrt");
    expect(K[kontrollKey(TAG, 0, 1)].status).toBe("abgeschlossen");
    expect(kontrollStatus({ personen: [] }, { elk: K[kontrollKey(TAG, 0, 1)] }))
      .toBe("abgeschlossen");
    expect(await spuren(), "deux décisions, deux lignes, aucune écrasée").toHaveLength(2);
  });
});
