// Tests du module ln (P4, côté Sakra) : mapping des statuts v2 depuis le
// rec v1, rétrocompatibilité de state:ln, éligibilité Sakra, énumération
// des Schichten du Sakra, tri « à faire d'abord » et bilan.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  lnKey, mapStatus, istSakra, istLnPflichtig, istLnZustaendig, sakraSchichten, maSchichten, lnEintraege, lnBilanz,
  LN_STATUS_META, LN_QUELLE, LN_QUELLE_META, quelleVon, lnRelevant,
} from "../logic.js";
import { seedeDemoLn, lnRepository } from "../repository.js";
import { setDemo } from "../../../lib/storage.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine de test : bloc Kaiserslautern (Sakra Ben « 150 SA » Mo/Di, + SiPO
 *  Anna) et bloc Homburg storniert (Sakra Ben, ne doit PAS produire de LN). */
function mkWeek(tag = "13.07-19.07.26", monday = new Date(2026, 6, 13)) {
  const b1 = emptyBlock();
  b1.titles[0] = "Kaiserslautern Hbf"; b1.titles[1] = "Kaiserslautern Hbf";
  b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo" };
  b1.days[1] = { ...b1.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo", ln: "X" };
  b1.pers = [mkPers(), mkPers()];
  b1.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "X" };
  b1.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b1.pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  const b2 = emptyBlock();
  b2.titles[2] = "Homburg";
  b2.days[2] = { ...b2.days[2], uhrzeit: "08:00-16:00", kunde: "Fwd", status: "Storniert" };
  b2.pers = [mkPers()];
  b2.pers[0].perDay[2] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b1, b2] };
}
const mkData = () => ({ weeks: [mkWeek()] });

describe("lnKey", () => {
  it("reproduit la clé legacy `tag|bi|d`", () => {
    expect(lnKey("13.07-19.07.26", 0, 1)).toBe("13.07-19.07.26|0|1");
  });
});

describe("mapStatus — rétrocompat rec v1 → cycle v2", () => {
  it("absent sans haken → angefordert ; absent AVEC haken → akzeptiert", () => {
    expect(mapStatus(null, false)).toBe("angefordert");
    expect(mapStatus(undefined, true)).toBe("akzeptiert");
    expect(mapStatus({ st: "" }, false)).toBe("angefordert");
    expect(mapStatus({ st: "" }, true)).toBe("akzeptiert");
  });
  it("hochgeladen / digital → eingereicht", () => {
    expect(mapStatus({ st: "hochgeladen" })).toBe("eingereicht");
    expect(mapStatus({ st: "digital" })).toBe("eingereicht");
  });
  it("geprueft / whatsapp / excel → akzeptiert", () => {
    expect(mapStatus({ st: "geprueft" })).toBe("akzeptiert");
    expect(mapStatus({ st: "whatsapp" })).toBe("akzeptiert");
    expect(mapStatus({ st: "excel" })).toBe("akzeptiert");
  });
  it("abgelehnt → abgelehnt (à corriger)", () => {
    expect(mapStatus({ st: "abgelehnt", motiv: "unleserlich" })).toBe("abgelehnt");
  });
  it("un rec accepté prime sur l'absence de haken plan", () => {
    expect(mapStatus({ st: "geprueft" }, false)).toBe("akzeptiert");
    // et un rejet prime sur un ancien haken resté à X
    expect(mapStatus({ st: "abgelehnt" }, true)).toBe("abgelehnt");
  });
});

describe("istSakra — éligibilité du Bereich", () => {
  it("vrai pour un porteur de fonction Sakra, faux sinon", () => {
    const data = mkData();
    expect(istSakra(data, "Ben")).toBe(true);   // 150 SA
    expect(istSakra(data, "Anna")).toBe(false); // 100 SI
    expect(istSakra(data, "Niemand")).toBe(false);
    expect(istSakra(null, "Ben")).toBe(false);
  });
});

describe("sakraSchichten — Schichten dont le Sakra est ce MA", () => {
  it("liste les Schichten du Sakra, storniert exclu", () => {
    const sch = sakraSchichten(mkData(), "Ben");
    expect(sch.map((s) => s.key)).toEqual([
      "13.07-19.07.26|0|0",
      "13.07-19.07.26|0|1",
    ]); // Homburg storniert absent
    expect(sch[1].planX).toBe(true); // Di porte le haken plan
    expect(sch[0].planX).toBe(false);
  });
  it("ne renvoie rien pour un MA non-Sakra", () => {
    expect(sakraSchichten(mkData(), "Anna")).toEqual([]);
  });
});

describe("maSchichten — source (b) : LN d'un Mitarbeiter non-Sakra", () => {
  it("liste les Schichten où le MA participe sans être le Sakra désigné", () => {
    // Anna (100 SI) est dans l'équipe de Kaiserslautern Mo, Ben en est le Sakra.
    const anna = maSchichten(mkData(), "Anna");
    expect(anna.map((s) => s.key)).toEqual(["13.07-19.07.26|0|0"]);
    expect(anna[0].sakra).toBe("Ben"); // le Sakra désigné reste Ben
    expect(anna[0].funktion).toBe("100 SI");
  });
  it("n'inclut PAS les Schichten dont le MA est le Sakra (déjà dans sakraSchichten)", () => {
    // Ben est Sakra sur ses 2 Schichten Kaiserslautern → maSchichten vide.
    expect(maSchichten(mkData(), "Ben")).toEqual([]);
  });
  it("data/nom manquant → liste vide", () => {
    expect(maSchichten(null, "Anna")).toEqual([]);
    expect(maSchichten(mkData(), "")).toEqual([]);
  });
});

describe("LN_QUELLE — 3 sources marquées sur le rec", () => {
  it("catalogue des 3 sources avec métadonnées", () => {
    expect(LN_QUELLE).toEqual(["sakra", "mitarbeiter", "ln_manager"]);
    for (const q of LN_QUELLE) expect(LN_QUELLE_META[q]).toHaveProperty("label");
  });
  it("quelleVon : rec v1 sans quelle = 'sakra' (rétrocompat), sinon la valeur", () => {
    expect(quelleVon(null)).toBe("sakra");
    expect(quelleVon({ st: "hochgeladen" })).toBe("sakra");
    expect(quelleVon({ st: "hochgeladen", quelle: "mitarbeiter" })).toBe("mitarbeiter");
    expect(quelleVon({ quelle: "ln_manager" })).toBe("ln_manager");
  });
  it("lnRepository.einreichen marque la quelle (défaut 'sakra', sinon 'mitarbeiter')", async () => {
    setDemo(true);
    const rSa = await lnRepository.einreichen({ key: "T|0|0", fileId: "f", fname: "a.jpg", wer: "Ben" });
    expect(rSa.rec.quelle).toBe("sakra");
    const rMa = await lnRepository.einreichen({ key: "T|0|1", fileId: "f", fname: "b.jpg", wer: "Anna", quelle: "mitarbeiter" });
    expect(rMa.rec.quelle).toBe("mitarbeiter");
  });
});

describe("lnEintraege + tri + bilan", () => {
  it("combine Schichten + state:ln en statuts v2 et trie « à faire d'abord »", () => {
    const ln = {
      "13.07-19.07.26|0|0": { st: "abgelehnt", motiv: "unleserlich", note: "neu bitte" },
      // |0|1 : pas de rec mais haken plan → akzeptiert
    };
    const eintraege = lnEintraege(mkData(), "Ben", ln);
    expect(eintraege[0].status).toBe("abgelehnt");   // urgence en tête
    expect(eintraege[0].motiv).toBe("unleserlich");
    expect(eintraege[0].note).toBe("neu bitte");
    expect(eintraege[1].status).toBe("akzeptiert");  // haken plan
    const b = lnBilanz(eintraege);
    expect(b.abgelehnt).toBe(1);
    expect(b.akzeptiert).toBe(1);
    expect(b.offen).toBe(1); // angefordert + abgelehnt
    expect(b.gesamt).toBe(2);
  });
  it("Schicht sans rec ni haken → angefordert, comptée dans offen", () => {
    const eintraege = lnEintraege(mkData(), "Ben", {});
    const st = eintraege.map((e) => e.status).sort();
    expect(st).toEqual(["akzeptiert", "angefordert"]); // |0|0 angefordert, |0|1 haken
    expect(lnBilanz(eintraege).offen).toBe(1);
  });
});

describe("LN_STATUS_META", () => {
  it("couvre les 4 statuts avec une couleur", () => {
    for (const s of ["angefordert", "eingereicht", "abgelehnt", "akzeptiert"])
      expect(LN_STATUS_META[s]).toHaveProperty("farbe");
  });
});

describe("seedeDemoLn — recette Sakra (angefordert / eingereicht / abgelehnt)", () => {
  it("pose 1 eingereicht + 1 abgelehnt sur le Sakra le plus chargé, sans écraser l'existant", () => {
    // 3 Schichten Sakra propres (aucun haken) pour Ben.
    const w = mkWeek();
    w.blocks[0].days[1].ln = "";           // retire le haken → Di devient propre
    w.blocks[0].titles[3] = "Speyer";
    w.blocks[0].days[3] = { ...w.blocks[0].days[3], uhrzeit: "09:00-17:00", kunde: "Fwd" };
    w.blocks[0].pers[1].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    const basis = { "AUTRE|9|9": { st: "geprueft", wer: "X" } };
    const merged = seedeDemoLn([w], basis);
    // l'existant est préservé
    expect(merged["AUTRE|9|9"]).toBeDefined();
    // au moins un eingereicht (hochgeladen) et un abgelehnt (unleserlich) posés
    const vals = Object.values(merged);
    expect(vals.some((r) => r.st === "hochgeladen")).toBe(true);
    const abl = vals.find((r) => r.st === "abgelehnt");
    expect(abl).toBeDefined();
    expect(abl.motiv).toBe("unleserlich");
    // les LN du Sakra portent quelle:'sakra'
    expect(vals.find((r) => r.st === "hochgeladen").quelle).toBe("sakra");
    expect(abl.quelle).toBe("sakra");
    // le tout reste lisible comme des Einträge Sakra de Ben
    const eintraege = lnEintraege({ weeks: [w] }, "Ben", merged);
    const bilanz = lnBilanz(eintraege);
    expect(bilanz.eingereicht).toBeGreaterThanOrEqual(1);
    expect(bilanz.abgelehnt).toBeGreaterThanOrEqual(1);
    expect(bilanz.angefordert).toBeGreaterThanOrEqual(1);
  });
});

// ============================================================
//  Wortlaut 24.07 — QUI répond du Leistungsnachweis :
//  « c'est le Sakra qui est responsable ; s'il n'y a pas de Sakra dans une
//    équipe c'est TOUTE L'ÉQUIPE ; et il peut y avoir 2 Sakras, alors les 2
//    sont responsables. »
//  Défaut corrigé : une équipe SANS Sakra n'avait PERSONNE pour déposer le LN
//  (le Bereich MA était verrouillé sur istSakra, et sakraSchichten ignorait la
//  Schicht) ; avec 2 Sakras, seul le PREMIER était retenu.
// ============================================================
/** Équipe SANS Sakra : Anna (SiPO) + Carl (ARB) sur un jour zählend. */
function mkWeekOhneSakra(tag = "20.07-26.07.26", monday = new Date(2026, 6, 20)) {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-17:00", kunde: "InfraGo" };
  b.pers = [mkPers(), mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "200 ARB", gemeldet: "Carl", abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b] };
}
/** Équipe avec DEUX Sakras : Ben et Dora. */
function mkWeekZweiSakras(tag = "27.07-02.08.26", monday = new Date(2026, 6, 27)) {
  const b = emptyBlock();
  b.titles[0] = "Mannheim Rbf";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-16:00", kunde: "InfraGo" };
  b.pers = [mkPers(), mkPers(), mkPers()];
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "175 SA W", gemeldet: "Dora", abgerechnet: "", auto: "" };
  b.pers[2].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

describe("responsabilité LN (Wortlaut 24.07)", () => {
  it("équipe SANS Sakra → TOUTE l'équipe répond du LN", () => {
    const data = { weeks: [mkWeekOhneSakra()] };
    // Le Bereich doit s'ouvrir pour les deux (avant : fermé pour tous).
    expect(istLnPflichtig(data, "Anna")).toBe(true);
    expect(istLnPflichtig(data, "Carl")).toBe(true);
    // Et la Schicht apparaît chez chacun.
    expect(sakraSchichten(data, "Anna")).toHaveLength(1);
    expect(sakraSchichten(data, "Carl")).toHaveLength(1);
    // Quelqu'un qui n'est PAS dans l'équipe ne répond de rien.
    expect(istLnPflichtig(data, "Ben")).toBe(false);
  });

  it("DEUX Sakras → les DEUX sont responsables, les autres non", () => {
    const data = { weeks: [mkWeekZweiSakras()] };
    expect(sakraSchichten(data, "Ben")).toHaveLength(1);
    expect(sakraSchichten(data, "Dora")).toHaveLength(1);   // avant : 0 (2ᵉ Sakra ignoré)
    // Anna est dans l'équipe mais il Y A des Sakras → elle n'en répond pas.
    expect(sakraSchichten(data, "Anna")).toEqual([]);
    expect(istLnPflichtig(data, "Anna")).toBe(false);
  });

  it("aucun DOUBLON : une Schicht dont on répond n'est pas aussi listée par maSchichten", () => {
    const ohne = { weeks: [mkWeekOhneSakra()] };
    expect(maSchichten(ohne, "Anna")).toEqual([]);          // déjà dans sakraSchichten
    const zwei = { weeks: [mkWeekZweiSakras()] };
    expect(maSchichten(zwei, "Dora")).toEqual([]);          // 2ᵉ Sakra : pas de doublon
    // Anna n'est pas responsable ici → elle reste dans la source (b).
    expect(maSchichten(zwei, "Anna")).toHaveLength(1);
  });

  it("istLnZustaendig applique la règle sur une équipe isolée", () => {
    const team = [{ name: "Ben", funktion: "150 SA" }, { name: "Anna", funktion: "100 SI" }];
    expect(istLnZustaendig(team, "Ben")).toBe(true);
    expect(istLnZustaendig(team, "Anna")).toBe(false);
    const ohne = [{ name: "Anna", funktion: "100 SI" }, { name: "Carl", funktion: "200 ARB" }];
    expect(istLnZustaendig(ohne, "Anna")).toBe(true);
    expect(istLnZustaendig(ohne, "Carl")).toBe(true);
    // « 300 SAS » (Sicherungsaufsicht) n'est PAS un Sakra — piège classique.
    const sas = [{ name: "Emil", funktion: "300 SAS" }, { name: "Anna", funktion: "100 SI" }];
    expect(istLnZustaendig(sas, "Emil")).toBe(true);   // aucun Sakra → toute l'équipe
    expect(istLnZustaendig(sas, "Anna")).toBe(true);
  });
});

// ============================================================
//  Wortlaut 55 (04.08) : « a ausfallschicht bezahl ou unbezalht le ln ne
//  doit pas etre exclu..l exclusion est juste pour les schicht storniert..
//  dans les ausfallschicht l entreprise recoit les sous »
// ============================================================
describe("Wortlaut 55 — seul Storniert sort du circuit LN", () => {
  it("lnRelevant : Ausfall bezahlt/unbezahlt/offen dedans, Storniert dehors", () => {
    // 07.11 ln-nur-bestaetigt (recalage nommé, décision le propriétaire B w1zj) : l'Ausfall n'est pas travaillée → plus de LN.
    const w = (st, zaehlt) => ({ status: st, wirk: { zaehlt } });
    expect(lnRelevant(w("", true)), "Schicht normale").toBe(true);
    expect(lnRelevant(w("Erfolgreich", true))).toBe(true);
    expect(lnRelevant(w("Ausfallschicht bezahlt", true)), "Ausfall : nicht gearbeitet").toBe(false);
    expect(lnRelevant(w("Ausfallschicht unbezahlt", false)), "Ausfall : nicht gearbeitet").toBe(false);
    expect(lnRelevant(w("Ausfallschicht", false)), "Ausfall offen : nicht gearbeitet").toBe(false);
    expect(lnRelevant(w("Storniert", false)), "storniert — seul exclu").toBe(false);
    expect(lnRelevant(null)).toBe(false);
  });

  it("sakraSchichten liste la journée Ausfall unbezahlt du Sakra (LN à fournir)", () => {
    const data = mkData();
    // Homburg (b2) reçoit un 2ᵉ jour : Ausfall unbezahlt, Sakra Ben.
    const b2 = data.weeks[0].blocks[1];
    b2.titles[3] = "Homburg";
    b2.days[3] = { ...b2.days[3], uhrzeit: "08:00-16:00", kunde: "Fwd", status: "Ausfallschicht unbezahlt" };
    b2.pers[0].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    // 07.11 ln-nur-bestaetigt (recalage nommé, décision le propriétaire B w1zj) : l'Ausfall n'est plus demandée ; elle se lit « nicht möglich » avec sa raison.
    const liste = sakraSchichten(data, "Ben");
    expect(liste.some((s) => s.status === "Ausfallschicht unbezahlt"),
      "l'Ausfall unbezahlt n'est plus demandée au Sakra").toBe(false);
    expect(sakraSchichten(data, "Ben", { mitGrund: true }).find((s) => s.status === "Ausfallschicht unbezahlt").grund).toBe("ausfall");
    expect(liste.some((s) => s.status === "Storniert"),
      "le Storniert reste dehors").toBe(false);
  });
});

// ============================================================
//  Wortlaut 57 (04.08) : « le sakra doit pouvoir upload plusieus pdf pour
//  un leistungsnachweise » — le rec porte TOUS les fichiers, fileId reste
//  le premier (rétrocompat v1).
// ============================================================
describe("Wortlaut 57 — un LN, plusieurs PDF", () => {
  it("einreichen avec 3 fichiers : rec.dateien = 3, fileId = le premier", async () => {
    setDemo(true);
    const { rec } = await lnRepository.einreichen({
      key: "13.07-19.07.26|0|1", wer: "Ben", dateien: [
        { fileId: "f-a", fname: "LN_Seite1.pdf" },
        { fileId: "f-b", fname: "LN_Seite2.pdf" },
        { fileId: "f-c", fname: "Anlage.pdf" }] });
    expect(rec.dateien).toHaveLength(3);
    expect(rec.fileId, "rétrocompat v1 : le premier").toBe("f-a");
    expect(rec.fname).toBe("LN_Seite1.pdf");
    expect(rec.st).toBe("hochgeladen");
  });
  it("einreichen v1 (un seul fichier) : inchangé — pas de champ dateien", async () => {
    setDemo(true);
    const { rec } = await lnRepository.einreichen({
      key: "13.07-19.07.26|0|2", fileId: "f-solo", fname: "LN.jpg", wer: "Ben" });
    expect(rec.fileId).toBe("f-solo");
    expect(rec.dateien, "un seul fichier → pas de liste (format v1 strict)").toBeUndefined();
  });
});

describe("n°61 — le Zeitraum du Sakra est stocké sur le rec", () => {
  it("einreichen({zeitraum}) → rec.zeitraum {von,bis} ; sans zeitraum → absent (v1 strict)", async () => {
    setDemo(true);
    const { rec } = await lnRepository.einreichen({
      key: "03.08-09.08.26|0|1", fileId: "f-z", fname: "LN.pdf", wer: "Ben",
      zeitraum: { von: "2026-08-03", bis: "2026-08-06" } });
    expect(rec.zeitraum).toEqual({ von: "2026-08-03", bis: "2026-08-06" });
    const { rec: ohne } = await lnRepository.einreichen({
      key: "03.08-09.08.26|0|3", fileId: "f-o", fname: "LN2.pdf", wer: "Ben" });
    expect(ohne.zeitraum).toBeUndefined();
  });
});
