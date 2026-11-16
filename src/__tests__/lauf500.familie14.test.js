// ============================================================
//  500 SCÉNARIOS — FAMILLE 14, « Documents, Datencenter et contrôle
//  administratif » (S326 → S350).
//
//  Contrôles obligatoires, mot pour mot :
//   · les documents SENSIBLES doivent respecter les droits ;
//   · un DOUBLON ne doit pas créer deux effets métier ;
//   · un document EXPIRÉ doit produire les bons blocages ;
//   · une NOUVELLE VERSION ne doit pas effacer l'historique ;
//   · les RÉFÉRENCES ORPHELINES doivent être détectées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { tageBis, dokumentStatus, DOKUMENT_STATUS, DOKUMENT_KATEGORIEN,
  istMedizinisch, dokumentPruefung, PRUEF_STICHTAG, PRUEF_STATUS,
  istVoraussetzung, maPlanbar, nichtPlanbar, dokumentRegel, DOKUMENT_REGELN,
  WARNUNG_STANDARD, statusInfo } from "../modules/verwaltung/logic.js";
import { dubletten, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH, qualitaet,
  QUALITAET_MAENGEL, vollstaendigkeit, VOLLSTAENDIG_ZUSTAND } from "../modules/dateien/qualitaet.js";
import { KATEGORIEN, ALLES_ROLLEN, kategorienFuer,
  BEARB_STATUS } from "../modules/datencenter/logic.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const HEUTE = new Date("2026-08-07T12:00:00");
const TYP = { id: "t-sakra", name: "SAKRA-Schein", pflicht: true };
const DOK = (o = {}) => ({ id: "d1", mitarbeiterId: "m1", typId: "t-sakra",
  ablaufAm: "2027-01-01", createdAt: "2026-08-05T10:00:00Z",
  pruefung: { status: "geprueft", von: "Verwaltung", am: "2026-08-05" }, ...o });

// ============================================================
describe("S326 · document valide · S327 · expiré · S328 · expire demain", () => {
  it("les quatre états d'un document sont nommés, la liste est fermée", () => {
    expect(DOKUMENT_STATUS).toEqual(["unbefristet", "gueltig", "laeuft_ab", "abgelaufen"]);
  });
  it("valide, il est « gueltig » ; périmé, « abgelaufen »", () => {
    expect(dokumentStatus("2027-01-01", WARNUNG_STANDARD, HEUTE)).toBe("gueltig");
    expect(dokumentStatus("2026-08-06", WARNUNG_STANDARD, HEUTE)).toBe("abgelaufen");
  });
  it("expirant demain, il PRÉVIENT — il ne bloque pas encore", () => {
    expect(dokumentStatus("2026-08-08", WARNUNG_STANDARD, HEUTE)).toBe("laeuft_ab");
    expect(statusInfo("laeuft_ab").farbe).toBe("orange");
    expect(statusInfo("abgelaufen").farbe).toBe("rot");
  });
  it("sans date de fin, il est « unbefristet » — pas « expiré »", () => {
    expect(dokumentStatus(null, WARNUNG_STANDARD, HEUTE), "l'absence de date n'est pas une faute")
      .toBe("unbefristet");
    expect(dokumentStatus("kein Datum", WARNUNG_STANDARD, HEUTE)).toBe("unbefristet");
  });
  it("le seuil d'alerte est réglable — 30 et 7 jours par défaut", () => {
    expect(WARNUNG_STANDARD).toEqual([30, 7]);
    expect(dokumentStatus("2026-09-01", [7], HEUTE), "avec 7 jours, le 01.09 est encore vert")
      .toBe("gueltig");
    expect(dokumentStatus("2026-09-01", [30], HEUTE)).toBe("laeuft_ab");
  });
  it("le compte à rebours se fait en JOURS pleins, pas en heures", () => {
    expect(tageBis("2026-08-08", HEUTE)).toBe(1);
    expect(tageBis("2026-08-07", HEUTE)).toBe(0);
    expect(tageBis("2026-08-06", HEUTE)).toBe(-1);
    expect(tageBis(null, HEUTE)).toBeNull();
  });
});

describe("S337 · Führerschein expiré · S338 · TÜV expiré — les bons BLOCAGES", () => {
  it("un Pflicht-Dokument périmé rend le Mitarbeiter non planifiable", () => {
    const r = maPlanbar([DOK({ ablaufAm: "2026-08-01" })], [TYP], [], HEUTE);
    expect(r.planbar).toBe(false);
    expect(r.gruende[0]).toMatchObject({ dokumentId: "d1", typName: "SAKRA-Schein" });
  });
  it("un exemplaire RENOUVELÉ débloque — l'historique ne punit pas", () => {
    const r = maPlanbar([
      DOK({ id: "alt", ablaufAm: "2026-08-01" }),
      DOK({ id: "neu", ablaufAm: "2027-06-30" }),
    ], [TYP], [], HEUTE);
    expect(r.planbar, "on garde l'exemplaire qui SATISFAIT, pas le plus vieux").toBe(true);
    expect(r.gruende).toEqual([]);
  });
  it("un Pflicht valide mais NON CONTRÔLÉ bloque aussi — et le motif le dit", () => {
    const r = maPlanbar([DOK({ pruefung: null, createdAt: "2026-08-06T10:00:00Z" })],
      [TYP], [], HEUTE);
    expect(r.planbar).toBe(false);
    expect(r.gruende[0].pruef, "valide mais pas encore contrôlé").toBe("ungeprueft");
  });
  it("« unklar » et « ungueltig » bloquent, « geprueft » libère", () => {
    for (const st of ["unklar", "ungueltig"])
      expect(maPlanbar([DOK({ pruefung: { status: st } })], [TYP], [], HEUTE).planbar, st)
        .toBe(false);
    expect(maPlanbar([DOK()], [TYP], [], HEUTE).planbar).toBe(true);
    expect(PRUEF_STATUS).toEqual(["geprueft", "unklar", "ungueltig"]);
  });
  it("Bestandsschutz : un document ANTÉRIEUR au Stichtag vaut contrôlé", () => {
    expect(PRUEF_STICHTAG).toBe("2026-08-04");
    expect(dokumentPruefung({ createdAt: "2026-07-01T00:00:00Z" }),
      "mettre la règle en service ne bloque pas l'entreprise d'un coup").toBe("geprueft");
    expect(dokumentPruefung({ createdAt: "2026-08-10T00:00:00Z" }),
      "mais un document NEUF doit être contrôlé").toBe("ungeprueft");
  });
  it("un document supprimé ne bloque plus, et ne débloque pas non plus", () => {
    expect(maPlanbar([DOK({ ablaufAm: "2026-08-01", deletedAt: "2026-08-02" })],
      [TYP], [], HEUTE).planbar).toBe(true);
  });
  it("un type NON obligatoire ne bloque jamais", () => {
    const r = maPlanbar([DOK({ ablaufAm: "2026-08-01" })],
      [{ id: "t-sakra", name: "Nice-to-have", pflicht: false }], [], HEUTE);
    expect(r.planbar).toBe(true);
    expect(istVoraussetzung({ pflicht: false })).toBe(false);
    // 11.09.2026, ordre du CEO : un type à fonctions n'est plus « Pflicht »,
    // il est la Voraussetzung des fonctions qu'il NOMME. Sans second argument,
    // la question posée reste « peut-il bloquer quelqu'un ? » — oui.
    expect(istVoraussetzung({ voraussetzungFuerFunktionen: ["SAKRA"] }),
      "il peut bloquer quelqu'un : celui qui exerce le Sakra").toBe(true);
    expect(istVoraussetzung({ voraussetzungFuerFunktionen: ["SAKRA"] }, ["100 SI"]),
      "…et personne d'autre").toBe(false);
    expect(istVoraussetzung({ voraussetzungFuerFunktionen: ["SAKRA"] }, ["150 SA"]),
      "« SAKRA » et « 150 SA » désignent la même fonction").toBe(true);
  });
  it("la règle de blocage est RÉGLABLE — deux régimes, tous deux défendables", () => {
    expect(DOKUMENT_REGELN).toEqual(["nur_abgelaufen", "auch_fehlend"]);
    expect(dokumentRegel(null), "par défaut, un dossier incomplet ne fige pas l'exploitation")
      .toBe("nur_abgelaufen");
    expect(dokumentRegel({ dokumentRegel: "auch_fehlend" })).toBe("auch_fehlend");
    expect(dokumentRegel({ dokumentRegel: "zauberei" }), "une règle inventée retombe au défaut")
      .toBe("nur_abgelaufen");
  });
  it("en régime strict, un Pflicht JAMAIS déposé bloque — et dit « fehlt »", () => {
    const doux = maPlanbar([], [TYP], [], HEUTE, { dokumentRegel: "nur_abgelaufen" });
    const strict = maPlanbar([], [TYP], [], HEUTE, { dokumentRegel: "auch_fehlend" });
    expect(doux.planbar).toBe(true);
    expect(strict.planbar).toBe(false);
    expect(strict.gruende[0]).toMatchObject({ dokumentId: null, typName: "SAKRA-Schein",
      fehlt: true });
  });
  it("la liste des bloqués nomme chacun et son motif", () => {
    const l = nichtPlanbar([{ id: "m1", name: "Anna" }, { id: "m2", name: "Bertil" }],
      [DOK({ mitarbeiterId: "m1", ablaufAm: "2026-08-01" })], [TYP], {}, HEUTE);
    expect(JSON.stringify(l)).toMatch(/Anna|m1/);
    expect(JSON.stringify(l)).toMatch(/SAKRA-Schein/);
  });
});

describe("S335 · médical lu par Verwaltung · S336 · par un profil NON autorisé", () => {
  it("le médical est une catégorie à part — Art. 9", () => {
    expect(DOKUMENT_KATEGORIEN).toContain("medizinisch");
    expect(istMedizinisch("medizinisch")).toBe(true);
    expect(istMedizinisch("schein")).toBe(false);
  });
  it("les arrêts maladie appartiennent à la Verwaltung, à personne d'autre", () => {
    expect(kategorienFuer("verwaltung")).toContain("au");
    for (const d of ["material", "statistiker", "kraftstoff", "fuhrpark", "einsatzleiter"])
      expect(kategorienFuer(d), d).not.toContain("au");
  });
  it("les fiches de paie non plus — sauf pour le Lohn", () => {
    expect(kategorienFuer("lohn")).toContain("lohn");
    for (const d of ["material", "statistiker", "einsatzleiter"])
      expect(kategorienFuer(d), d).not.toContain("lohn");
  });
  it("un profil SANS domaine propre voit tout SAUF la santé et la paie", () => {
    const m = kategorienFuer("material");
    expect(m.length, "un écran vide est gênant — un arrêt maladie lu est une faute")
      .toBeGreaterThan(0);
    expect(m).not.toContain("au");
    expect(m).not.toContain("ma_dokument");
    expect(m).not.toContain("lohn");
  });
  it("seuls les trois profils de direction voient TOUT", () => {
    expect(ALLES_ROLLEN).toEqual(["master", "chefin", "teamleiter"]);
    // 27.10.2026 · Inhaber-QCM ersetzt Q16 : « Lohnabrechnungen » (Verdienst €
    // je Person) seulement master / chefin / lohn — le Teamleiter voit tout
    // SAUF cette catégorie.
    for (const d of ["master", "chefin"])
      expect(kategorienFuer(d), d).toHaveLength(KATEGORIEN.length);
    expect(kategorienFuer("teamleiter")).toHaveLength(KATEGORIEN.length - 1);
    expect(kategorienFuer("teamleiter")).not.toContain("lohn");
  });
  it("chaque catégorie porte ses profils — la liste n'est pas devinée", () => {
    for (const k of KATEGORIEN) expect(Array.isArray(k.rollen), k.id).toBe(true);
    expect(KATEGORIEN.find((k) => k.id === "ma_dokument").rollen).toEqual(["verwaltung"]);
  });
});

describe("S331 · doublon EXACT · S332 · doublon probable par OCR", () => {
  it("la même empreinte : doublon CERTAIN", () => {
    const d = dubletten([{ id: "a", name: "LN.pdf", hash: "abc" },
      { id: "b", name: "LN.pdf", hash: "abc" }]);
    expect(d).toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
    expect(d[0].anzahl).toBe(2);
    expect(d[0].grund).toMatch(/Prüfsumme/);
  });
  it("même fournisseur + même numéro de pièce : PROBABLE, pas certain", () => {
    const d = dubletten([
      { id: "a", name: "RE.pdf", lieferant: "Shell", referenz: "R-1", betragCt: 6240 },
      { id: "b", name: "RE-kopie.pdf", lieferant: "SHELL", referenz: "r-1", betragCt: 6240 },
    ]);
    expect(d[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(d[0].grund).toMatch(/gleicher Lieferant und gleiche Belegnummer/);
  });
  it("sans référence : fournisseur + montant + jour", () => {
    const d = dubletten([
      { id: "a", name: "x.pdf", lieferant: "Shell", betragCt: 6240, datum: "2026-08-10" },
      { id: "b", name: "y.pdf", lieferant: "Shell", betragCt: 6240, datum: "2026-08-10" },
    ]);
    expect(d[0].grund).toMatch(/gleicher Betrag, gleicher Tag/);
  });
  it("le module RAPPROCHE — il ne supprime jamais", () => {
    const d = dubletten([{ id: "a", hash: "x", name: "n" }, { id: "b", hash: "x", name: "n" }]);
    expect(d[0].dateien.map((f) => f.id), "les deux restent, l'humain tranche")
      .toEqual(["a", "b"]);
  });
  it("le CERTAIN passe devant le probable", () => {
    const d = dubletten([
      { id: "a", lieferant: "Shell", referenz: "R-1" },
      { id: "b", lieferant: "Shell", referenz: "R-1" },
      { id: "c", hash: "h1", name: "n" },
      { id: "d", hash: "h1", name: "n" },
    ]);
    expect(d[0].art).toBe(DUBLETTE_SICHER);
  });
  it("deux documents VRAIMENT différents ne sont pas rapprochés", () => {
    expect(dubletten([{ id: "a", hash: "x", name: "n" }, { id: "b", hash: "y", name: "n" }]))
      .toEqual([]);
  });
  it("un document seul n'est jamais son propre doublon", () => {
    expect(dubletten([{ id: "a", hash: "x", name: "n" }])).toEqual([]);
  });
});

describe("S329 · illisible · S330 · mauvaise orientation · S339 · LN incomplet", () => {
  it("les six défauts possibles sont nommés, la liste est fermée", () => {
    expect(QUALITAET_MAENGEL).toEqual(["unlesbar", "seite_fehlt", "unterschrift_fehlt",
      "ocr_unsicher", "gedreht", "unvollstaendig"]);
  });
  it("illisible : inutilisable, et dit comme tel", () => {
    const q = qualitaet({ lesbar: false });
    expect(q.stufe).toBe("schlecht");
    expect(q.brauchbar).toBe(false);
  });
  it("une page qui manque est GRAVE — on ne facture pas sur un demi-LN", () => {
    const q = qualitaet({ seiten: 1, seitenErwartet: 3 });
    expect(q.stufe).toBe("schlecht");
    expect(q.maengel[0].text).toBe("1 von 3 Seiten");
  });
  it("tourné de 90° : gênant mais UTILISABLE", () => {
    const q = qualitaet({ drehung: 90, seiten: 2 });
    expect(q.stufe).toBe("brauchbar");
    expect(q.brauchbar, "on le lit quand même").toBe(true);
  });
  it("une OCR peu sûre ne se croit pas — mais ne jette pas le document", () => {
    const q = qualitaet({ ocrSicherheit: 0.4, seiten: 1 });
    expect(q.maengel[0].art).toBe("ocr_unsicher");
    expect(q.maengel[0].text).toMatch(/40 % sicher — Werte von Hand prüfen/);
    expect(q.brauchbar).toBe(true);
  });
  it("la signature manquante se réclame — quand elle est exigée", () => {
    expect(qualitaet({ unterschriftNoetig: true, unterschriftGefunden: false })
      .maengel.map((m) => m.art)).toContain("unterschrift_fehlt");
    expect(qualitaet({ unterschriftNoetig: false, unterschriftGefunden: false })
      .maengel).toEqual([]);
  });
  it("ce qui n'est PAS mesuré n'est pas reproché", () => {
    const q = qualitaet({});
    expect(q.stufe, "sans indice, le document est simplement non contrôlé").toBe("ungeprueft");
    expect(q.geprueft).toBe(false);
    expect(q.text).toBe("nicht geprüft");
  });
  it("mesuré et sans défaut : « gut »", () => {
    expect(qualitaet({ lesbar: true, seiten: 3, seitenErwartet: 3, ocrSicherheit: 0.95 }))
      .toMatchObject({ stufe: "gut", text: "in Ordnung" });
  });
});

describe("S333 · document sans propriétaire · S334 · lié à la mauvaise Baustelle", () => {
  it("la complétude par Baustelle dit ce qui MANQUE d'abord", () => {
    const v = vollstaendigkeit({ baustelle: "KL",
      erwartet: [{ typ: "LN" }, { typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "LN", status: "vorhanden" }] });
    expect(v.offen.map((z) => z.typ), "seul ce qui manque est à traiter")
      .toEqual(["Sicherheitsplan"]);
    expect(v.vollstaendig).toBe(false);
    expect(v.quote).toBe(50);
    expect(v.text).toMatch(/Sicherheitsplan \(Fehlt\)/);
    expect(VOLLSTAENDIG_ZUSTAND).toEqual(["vorhanden", "fehlt", "abgelaufen", "abgelehnt",
      "pruefung"]);
  });
  it("un document présent ne réclame rien", () => {
    const v = vollstaendigkeit({ baustelle: "KL", erwartet: [{ typ: "LN" }],
      vorhanden: [{ typ: "LN", status: "vorhanden" }] });
    expect(v.offen).toEqual([]);
    expect(v.vollstaendig).toBe(true);
    expect(v.quote).toBe(100);
  });
  it("un document REFUSÉ puis remplacé n'est pas un document refusé", () => {
    const v = vollstaendigkeit({ baustelle: "KL", erwartet: [{ typ: "LN" }],
      vorhanden: [{ typ: "LN", status: "abgelehnt" }, { typ: "LN", status: "vorhanden" }] });
    expect(v.zeilen[0].zustand, "l'état le plus favorable gagne").toBe("vorhanden");
  });
  it("un document PÉRIMÉ n'est pas « présent »", () => {
    const v = vollstaendigkeit({ baustelle: "KL", erwartet: [{ typ: "LN" }],
      vorhanden: [{ typ: "LN", gueltigBis: "2026-01-01" }], heute: HEUTE });
    expect(v.zeilen[0].zustand).toBe("abgelaufen");
    expect(v.vollstaendig).toBe(false);
  });
  it("rien d'attendu : rien ne manque, et la complétude vaut 100 %", () => {
    const v = vollstaendigkeit({ baustelle: "KL", erwartet: [], vorhanden: [] });
    expect(v.offen, "l'absence d'exigence n'est pas un manque").toEqual([]);
    expect(v.vollstaendig).toBe(true);
    expect(v.quote, "0 sur 0 ne vaut pas 0 %").toBe(100);
  });
});

describe("S348 · ancienne version remplacée par une nouvelle", () => {
  it("les deux exemplaires COEXISTENT — le nouveau décide, l'ancien reste", () => {
    const docs = [DOK({ id: "alt", ablaufAm: "2026-08-01" }),
      DOK({ id: "neu", ablaufAm: "2027-06-30" })];
    expect(maPlanbar(docs, [TYP], [], HEUTE).planbar).toBe(true);
    expect(docs, "remplacer n'efface pas : la liste porte toujours les deux")
      .toHaveLength(2);
    expect(docs.find((d) => d.id === "alt"), "l'ancien est toujours là").toBeTruthy();
  });
  it("entre deux exemplaires qui SATISFONT, le plus lointain gagne", () => {
    const r = maPlanbar([DOK({ id: "a", ablaufAm: "2026-12-31" }),
      DOK({ id: "b", ablaufAm: "2027-12-31" })], [TYP], [], HEUTE);
    expect(r.planbar).toBe(true);
  });
  it("le cycle de vie d'une pièce reçue a ses quatre états", () => {
    expect(BEARB_STATUS).toEqual(["neu", "in_bearbeitung", "bearbeitet", "archiviert"]);
  });
});

describe("S349 · suppression d'un document encore RÉFÉRENCÉ · S350 · référence orpheline", () => {
  it("un document supprimé qui satisfaisait un Pflicht rouvre le blocage", () => {
    const vivant = maPlanbar([DOK()], [TYP], [], HEUTE);
    const supprime = maPlanbar([DOK({ deletedAt: "2026-08-06" })], [TYP], [], HEUTE,
      { dokumentRegel: "auch_fehlend" });
    expect(vivant.planbar).toBe(true);
    expect(supprime.planbar, "supprimer la preuve rouvre la question").toBe(false);
    expect(supprime.gruende[0].fehlt).toBe(true);
  });
  it("un document dont le TYPE n'existe plus n'est ni compté ni perdu", () => {
    const r = maPlanbar([DOK({ typId: "typ-verschwunden", ablaufAm: "2026-08-01" })],
      [TYP], [], HEUTE);
    expect(r.planbar, "on ne bloque pas sur une exigence qui n'existe plus").toBe(true);
  });
  it("aucun document, aucun type : rien à reprocher", () => {
    // 11.09.2026 : le verdict porte DEUX champs de plus — les fonctions que
    // les motifs ferment, et « tout est fermé ». Sur un dossier vide ils sont
    // vides, et c'est ce que ce banc garde : rien à reprocher, rien à fermer.
    expect(maPlanbar([], [], [], HEUTE))
      .toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    expect(maPlanbar(null, null, null, HEUTE).planbar).toBe(true);
  });
});
