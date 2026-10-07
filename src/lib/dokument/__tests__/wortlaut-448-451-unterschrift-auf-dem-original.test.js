// ============================================================
//  08.10.2026 · Wortlaut 448 à 452 — ON SIGNE DANS L'APP SUR LE
//  LEISTUNGSNACHWEIS, ET LE LEISTUNGSNACHWEIS N'EXISTE QUE SUR LE TEMPLATE DE
//  WILFRID.
//
//  448 : « peut on deja unterschreiben de l app directement sur les
//  eistungsnachweis? » puis « ca doit etre fait... ».
//  449 : « la version  du leistungsnachweis est uniquement celui du template
//  que j ai donné...les template du leistungnacweis fait par le systeme lui
//  meme dit etre ignorer. »
//  450 : « Ceci n a pas sa place » (la feuille annexe « Beiblatt zur
//  Vorbereitung »).
//  451 : « Ca ne doit pas etre parmis les document des leistungsnachweis ».
//  452 : « c est le dernier etat de modification qui est reel ».
//
//  CE QUE CE BANC PROUVE, PORTE PAR PORTE : la pièce est PRODUITE par le vrai
//  moteur et RELUE par pdf.js ; la porte de signature est la vraie
//  (`unterschreiben` d'unterschrift.js) ; le Postfach et le Datencenter sont
//  lus par leurs vraies fonctions. Les fixtures sont inventées (préfixe P-).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_FWD, LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { neuesDokument, neueVersion, entscheidungEintrag, D_FREIGABE } from "../objekt.js";
import { dokumentPdfAusgabe, BEIBLATT_UNTERTITEL, LNW_OHNE_ORIGINAL } from "../pdf.js";
import { ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO, ORIGINAL_CHECKLISTE, ORIGINAL_KONTROLLE } from "../original/index.js";
import { unterschriftFeld } from "../original/unterschriftFelder.js";
import { zonenVon, unterschreiben, darfZoneUnterschreiben } from "../unterschrift.js";
import {
  LNW_ORIGINAL_SCHLUESSEL, lnwStueckGilt, gueltigeAusgabe, ausgabeAusserKategorie, stueckAufOriginal,
} from "../lnwOriginal.js";
import { sammleDokumente } from "../../../modules/datencenter/logic.js";
import { emptyBlock } from "../../woche.js";
import { fassungUeberholt, planStaendeDesDokuments } from "../fassungStand.js";
import { postfachLesen } from "../../../modules/ln/postfach.js";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

async function pdfLesen(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const p = await doc.getPage(i);
    const tc = await p.getTextContent();
    const ops = await p.getOperatorList();
    // Les images peintes sur la page (paintImageXObject = 85 dans pdf.js).
    const bilder = ops.fnArray.filter((f) => f === pdfjs.OPS.paintImageXObject).length;
    seiten.push({ text: tc.items.map((x) => String(x.str || "")).join(" ").replace(/\s+/g, " "), bilder });
  }
  return { seitenZahl: doc.numPages, seiten, text: seiten.map((s) => s.text).join("\n") };
}
const orte = (a) => Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort, g.text]));

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", sapIh: "5201260922", interneNr: "4711", auftraggeber: "P-Muster Bahn GmbH" };
function dreiTage() {
  const out = [];
  for (const d of ["2026-06-15", "2026-06-16", "2026-06-17"]) {
    out.push({ id: `S-${d}`, sid: `s1-s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `A-${d}`, sid: `s1-a-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  return out;
}
const istAlle = (es) => Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
function lnw(typ) {
  const kunde = normKunde({ name: "P-Kunde", lnwTyp: typ, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = dreiTage();
  const v = lnwVorbereiten({ kunde, einsaetze: es, ist: istAlle(es), kopf: KOPF, material: [], akte: "AKTE-2026-0448" }).vorbereitungen[0];
  const dok = neuesDokument({ id: `dok-448-${typ}`, jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
  // La libération du LN-Manager (décision de Wilfrid du 02.10) : elle ouvre la
  // signature même si une obligation reste ouverte. Une vraie entrée, posée par
  // la vraie fonction.
  const f = entscheidungEintrag({ art: D_FREIGABE, am: "2026-06-18T06:30:00.000Z", von: "P-Manager", version: dok.version, grund: "" });
  return { gabarit: v.gabarit, dok: { ...dok, entscheidungen: [...(dok.entscheidungen || []), f] }, einsaetze: es };
}

// ============================================================
describe("450 · le Leistungsnachweis sort sur l'original SEUL, sans feuille annexe", () => {
  for (const typ of [LNW_INFRAGO, LNW_FWD]) {
    it(`${typ} : aucune page « Beiblatt zur Vorbereitung », aucun « Noch zu ergänzen », aucun pied de la maison`, async () => {
      const { gabarit, dok } = lnw(typ);
      const a = await dokumentPdfAusgabe(gabarit, dok, { erstelltAm: "18.06.2026" });
      expect(a.beiblattSeiten).toBe(0);
      expect(a.seiten, "toutes les pages sont des pages de l'original").toBe(a.formularSeiten);
      const lu = await pdfLesen(a.bytes);
      expect(lu.seitenZahl).toBe(a.formularSeiten);
      expect(lu.text).not.toContain(BEIBLATT_UNTERTITEL);
      expect(lu.text).not.toContain("Beiblatt zur Vorbereitung");
      expect(lu.text).not.toContain("Noch zu ergänzen");
      expect(lu.text).not.toContain("automatisch erzeugt aus dem Josan-Cockpit");
    }, 90000);
  }
});

// ============================================================
describe("449 · aucun Leistungsnachweis sur un gabarit de la maison", () => {
  it("un modèle LNW-… sans original est REFUSÉ, avec son motif, et rien n'est tiré", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    for (const id of ["LNW-PAPIER", "LNW-ERFUNDEN"]) {
      await expect(dokumentPdfAusgabe({ ...gabarit, id }, { ...dok, vorlage: id })).rejects.toThrow(LNW_OHNE_ORIGINAL);
    }
  }, 60000);

  it("les originaux du LN nommés ici sont ceux de la table des originaux", () => {
    expect([...LNW_ORIGINAL_SCHLUESSEL].sort()).toEqual([ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO].sort());
    expect(LNW_ORIGINAL_SCHLUESSEL).not.toContain(ORIGINAL_CHECKLISTE);
    expect(LNW_ORIGINAL_SCHLUESSEL).not.toContain(ORIGINAL_KONTROLLE);
  });
});

// ============================================================
describe("451 · une pièce tirée hors de l'original n'est pas un document de la catégorie", () => {
  const alt = { dateiId: "dokp-alt", name: "Josan_LNW-INFRAGO_alt.pdf", am: "2026-09-30T08:00:00.000Z" };
  const neu = { dateiId: "dokp-neu", name: "Josan_LNW-INFRAGO_neu.pdf", am: "2026-10-08T08:00:00.000Z", original: "lnw-infrago", beiblattSeiten: 0 };
  const mitBeiblatt = { ...neu, dateiId: "dokp-bb", beiblattSeiten: 1 };

  it("la pièce sans marque, ou avec une feuille de la maison, est écartée ; l'original seul compte", () => {
    const d = (ausgabe) => ({ id: "dok-x", vorlage: "LNW-INFRAGO", ausgabe });
    expect(stueckAufOriginal(neu)).toBe(true);
    expect(lnwStueckGilt(d(alt), alt)).toBe(false);
    expect(lnwStueckGilt(d(mitBeiblatt), mitBeiblatt)).toBe(false);
    expect(lnwStueckGilt(d(neu), neu)).toBe(true);
    expect(gueltigeAusgabe(d(alt))).toBe(null);
    expect(ausgabeAusserKategorie(d(alt))).toBe(true);
    expect(ausgabeAusserKategorie(d(neu))).toBe(false);
    // Ce lot ne juge pas la Checkliste ni la Kontrolle : elles « gelten ».
    expect(lnwStueckGilt({ vorlage: "Baustellen-Checkliste" }, alt)).toBe(true);
  });

  it("le Datencenter ne liste pas la pièce du système, il liste l'original rempli", () => {
    const docs = sammleDokumente({ ausgangsdokumente: [
      { id: "dok-a", vorlage: "LNW-INFRAGO", version: 1, zustand: "gesendet", ausgabe: alt },
      { id: "dok-b", vorlage: "LNW-INFRAGO", version: 1, zustand: "gesendet", ausgabe: neu },
      { id: "dok-c", vorlage: "Baustellen-Checkliste", version: 1, zustand: "gesendet", ausgabe: alt },
    ] });
    const ids = docs.map((x) => x.id);
    expect(ids).not.toContain("ausgangsdokument:dok-a");
    expect(ids).toContain("ausgangsdokument:dok-b");
    expect(ids, "la Checkliste n'est pas de ce lot").toContain("ausgangsdokument:dok-c");
  });

  it("le Postfach garde le dossier, sans la pièce du système, et le dit", async () => {
    const { dok } = lnw(LNW_INFRAGO);
    const l = postfachLesen({ dokumente: [{ ...dok, ausgabe: alt }], klassisch: [], kaesten: [] });
    const d = l.dossiers.find((x) => x.dokumentId === dok.id) || l.dossiers[0];
    expect(d.ausgabe).toBe(null);
    expect(d.dateien).toEqual([]);
    expect(d.ausgabeAusserKategorie).toBe(true);
  });

  it("une pièce tirée aujourd'hui porte sa marque : l'original, sans feuille de la maison", async () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    const a = await dokumentPdfAusgabe(gabarit, dok);
    expect(stueckAufOriginal({ original: a.original, beiblattSeiten: a.beiblattSeiten })).toBe(true);
  }, 60000);
});

// ============================================================
describe("448 · signer dans l'app, zone par zone, sur l'original", () => {
  it("InfraGO : la Sakra planifiée signe SA zone, le client la sienne sur l'appareil de la Sakra, et chaque trait tombe dans sa case", async () => {
    const { gabarit, dok, einsaetze } = lnw(LNW_INFRAGO);
    const zonen = zonenVon(gabarit);
    expect(zonen.filter((z) => !z.papier).map((z) => z.id)).toEqual(["sakra", "auftraggeber"]);
    // Les deux zones signables ont une case relevée sur l'original.
    for (const z of ["sakra", "auftraggeber"]) expect(unterschriftFeld("LNW-INFRAGO", z)).not.toBe(null);

    // Personne ne signe pour un autre : un Mitarbeiter qui n'est pas Sakra est refusé.
    const fremd = darfZoneUnterschreiben(zonen.find((z) => z.id === "sakra"), { name: "P-01 Muster" }, dok, einsaetze);
    expect(fremd && fremd.code).toBe("nicht_zustaendig");

    const r1 = unterschreiben(dok, zonen, { zone: "sakra", person: { name: "P-Sakra Muster", maId: "p-s" },
      bild: STRICH, zeit: "2026-06-18T05:10:00.000Z", einsaetze, ereignisId: "e1" });
    expect(r1.refus).toBeUndefined();
    expect(r1.vollstaendig).toBe(false);
    const r2 = unterschreiben(r1.dokument, zonen, { zone: "auftraggeber", person: { name: "P-Sakra Muster" },
      kundenName: "P-Bauer Max", bild: STRICH, zeit: "2026-06-18T05:20:00.000Z", einsaetze, ereignisId: "e2",
      angaben: { organisation: "P-Auftraggeber AG" } });
    expect(r2.refus).toBeUndefined();
    expect(r2.vollstaendig).toBe(true);
    expect(r2.dokument.zustand).toBe("unterschrieben");
    const ag = r2.dokument.unterschriften.find((u) => u.zone === "auftraggeber");
    expect(ag.geraet).toBe("auf dem Gerät des Sakra P-Sakra Muster");

    const a = await dokumentPdfAusgabe(gabarit, r2.dokument);
    const o = orte(a);
    expect(o["unterschrift.sakra.bild"]).toBe("(Unterschrift)");
    expect(o["unterschrift.auftraggeber.bild"]).toBe("(Unterschrift)");
    expect(a.beiblattSeiten).toBe(0);
    const lu = await pdfLesen(a.bytes);
    expect(lu.seiten[0].bilder, "les deux traits sont peints sur la page de l'original").toBeGreaterThanOrEqual(2);

    // Le Postfach dit qui a signé quelle zone, et quand.
    const l = postfachLesen({ dokumente: [r2.dokument], klassisch: [], kaesten: [] });
    const d = l.dossiers[0];
    expect(d.nachweise.unterschriften.map((u) => [u.zone, u.name, u.label])).toEqual([
      ["sakra", "P-Sakra Muster", "Sachlich richtig durch SAKRA — Datum, Unterschrift"],
      ["auftraggeber", "P-Bauer Max", "Nr. 12 · Sachlich richtig durch Auftraggeber — Datum, Unterschrift"],
    ]);
  }, 90000);

  it("FWD : le Bauüberwacher et le supérieur ; la ligne de chaque Mitarbeiter reste au papier, rien n'est inventé", async () => {
    const { gabarit, dok, einsaetze } = lnw(LNW_FWD);
    const zonen = zonenVon(gabarit);
    expect(zonen.filter((z) => !z.papier).map((z) => z.id).sort()).toEqual(["auftraggeber", "vorgesetzter"]);
    // Le FWD n'a pas de zone « sakra » relevée : la case n'existe pas, et l'app n'en pose pas.
    expect(unterschriftFeld("LNW-FWD", "sakra")).toBe(null);
    const r = unterschreiben(dok, zonen, { zone: "vorgesetzter", person: { name: "P-Chef", drole: "einsatzleiter" },
      bild: STRICH, zeit: "2026-06-18T07:00:00.000Z", einsaetze, ereignisId: "e3" });
    expect(r.refus).toBeUndefined();
    const nein = unterschreiben(dok, zonen, { zone: "vorgesetzter", person: { name: "P-01 Muster", drole: "mitarbeiter" },
      bild: STRICH, zeit: "2026-06-18T07:00:00.000Z", einsaetze, ereignisId: "e4" });
    expect(nein.refus && nein.refus.code).toBe("nicht_zustaendig");
    const o = orte(await dokumentPdfAusgabe(gabarit, r.dokument));
    expect(o["unterschrift.vorgesetzter.bild"]).toBe("(Unterschrift)");
    expect(Object.keys(o).filter((k) => k.startsWith("unterschrift.auftraggeber"))).toEqual([]);
  }, 90000);
});

// ============================================================
describe("452 · la version signée reste telle qu'elle est ; un changement fait une version neuve, vierge", () => {
  it("neueVersion après signature : v2 sans signature, v1 intacte avec la sienne", () => {
    const { gabarit, dok, einsaetze } = lnw(LNW_INFRAGO);
    const r = unterschreiben(dok, zonenVon(gabarit), { zone: "sakra", person: { name: "P-Sakra Muster" },
      bild: STRICH, zeit: "2026-06-18T05:10:00.000Z", einsaetze, ereignisId: "e5" });
    const v1 = r.dokument;
    const n = neueVersion(v1, { id: "dok-448-v2", jetzt: "2026-06-19T08:00:00.000Z", von: "P-Planer", grund: "Wochenplan geändert" });
    expect(n.refus).toBeUndefined();
    expect(n.dokument.version).toBe(v1.version + 1);
    expect(n.dokument.unterschriften).toEqual([]);
    expect(v1.unterschriften.map((u) => u.zone)).toEqual(["sakra"]);
  });
});

// ============================================================
describe("452 · la porte de signature lit le dernier état du plan (lnwStand.js, lot 410)", () => {
  function welt(stand) {
    const b = emptyBlock();
    b.titles = Array(7).fill("P-Baustelle Muster");
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-9001", sid: "s-448-0",
      ...(stand ? { stand } : {}) };
    b.pers = [{ perDay: Array(7).fill(null).map((_, i) => (i === 0 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) }];
    return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];
  }
  const dok = { id: "dok-452", vorlage: "LNW-INFRAGO", version: 1, zustand: "gesendet",
    baustelle: "15.06-21.06.26|0", zeitraum: { von: "2026-06-15", bis: "2026-06-21" },
    erstelltAm: "2026-06-18T06:00:00.000Z", erstelltVon: "P-Manager", unterschriften: [] };

  it("le plan changé APRÈS la version : la signature se refuse, et le refus dit quand et par qui", () => {
    const weeks = welt({ am: "2026-06-19T08:00:00.000Z", von: "P-Planer" });
    expect(planStaendeDesDokuments(weeks, dok).map((p) => p.sid)).toContain("s-448-0");
    const r = fassungUeberholt(dok, weeks);
    expect(r && r.code).toBe("fassung_vom_plan_ueberholt");
    expect(r.planAm).toBe("2026-06-19T08:00:00.000Z");
    expect(r.planVon).toBe("P-Planer");
    expect(r.text).toMatch(/neue Fassung/);
  });

  it("le plan changé AVANT la version, ou sans date : rien n'est bloqué sur une inconnue", () => {
    expect(fassungUeberholt(dok, welt({ am: "2026-06-17T08:00:00.000Z", von: "P-Planer" }))).toBe(null);
    expect(fassungUeberholt(dok, welt(null))).toBe(null);
    expect(fassungUeberholt(dok, null), "le plan non lu ne refuse rien").toBe(null);
  });

  it("hors Leistungsnachweis, ce lot ne juge pas", () => {
    expect(fassungUeberholt({ ...dok, vorlage: "Baustellen-Checkliste" }, welt({ am: "2026-06-19T08:00:00.000Z" }))).toBe(null);
  });
});
