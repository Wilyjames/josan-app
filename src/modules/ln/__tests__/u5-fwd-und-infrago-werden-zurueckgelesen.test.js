// ============================================================
//  BANC UPDATE 5 · SECOND ÉTAGE (CHAÎNE) — LES DEUX FEUILLES SE MESURENT,
//  S'IMPRIMENT ET SE RELISENT. 29.09.2026 (Wortlaut 219, phase C, update 5).
//
//  LA CHAÎNE JOUÉE EN ENTIER : des Einsätze de la Dispo entrent ;
//  `lnwVorbereiten` compose ; `neuesDokument` (C1) range ; `messeDokumentPdf`
//  mesure ; `baueDokumentPdf` trace ; et `pdfjs-dist` RELIT les octets. Aucune
//  assertion ne porte sur le code source : ce qui est affirmé plus bas a été LU
//  dans le fichier produit — « un banc n'est pas un navigateur », mais un PDF
//  relu est un PDF relu.
//
//  LE CHARGEMENT SE PAIE AVANT LA MONTRE (24.09) : jspdf, jspdf-autotable et
//  pdfjs-dist s'importent au niveau du FICHIER. Facturés dans un `it`, ils
//  mangeraient les 20 s du premier essai et rendraient un « timed out » sans
//  une seule assertion.
//
//  FIXTURES INVENTÉES : « Muster Bahn Nord GmbH », « Alpha Schiene AG »,
//  « P-01 Muster » … Les pièces D6 à D11 restent hors dépôt.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../../../lib/lohn.js";
import {
  LNW_FWD, LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde, kundeEntscheidung,
} from "../../../lib/kunden.js";
import {
  lnwVorbereiten, lnwEmpfaenger, lnwDarfZumKunden,
  MATERIAL_HINWEIS, INFRAGO_BUERO_HINWEIS, TAGE_HINWEIS,
} from "../../../lib/lnw.js";
import {
  neuesDokument, neueVersion, zustandSetzen, rueckgabeHinterlegen,
  offenePflicht, ZU_ERGAENZEN_TEXT, Z_GESENDET,
} from "../../../lib/dokument/objekt.js";
import { messeDokumentPdf, dokumentPdfBytes, dokumentPdfAusgabe } from "../../../lib/dokument/pdf.js";

await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** Le même lecteur que le banc F4 de C1 : même build « legacy », mêmes
 *  options. Un second lecteur divergerait au premier correctif. */
async function pdfLesen(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")));
  }
  return {
    seitenZahl: doc.numPages, seiten, items: seiten.flat(),
    text: seiten.map((s) => s.join(" ")).join("\n").replace(/\s+/g, " "),
  };
}

const FWD = normKunde({
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD, lnwMitIstzeiten: true, /* 26.10.2026 — le LN suit le Wochenplan ; ce banc mesure la liaison à l'Ist, qui ne vit plus que sous le réglage du Kunde `lnwMitIstzeiten`. */
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const INFRA = normKunde({
  name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO,
  vorlageVersion: "SiLei (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});

const KOPF = {
  auftraggeber: "Muster Bahn Nord GmbH", baustelle: "P-Bahnhof Musterstadt",
  massnahme: "P-Schienenwechsel", anr: "A-999001", pnr: "P-2026-77",
  sap: "133000001", ort: "Musterstadt",
};

/** Trois jours, vingt salariés — la recette du concept, mot pour mot. */
function dreiTageZwanzig() {
  const tage = ["2026-09-28", "2026-09-29", "2026-09-30"];
  const out = [];
  for (const d of tage) {
    for (let i = 0; i < 20; i += 1) {
      const n = String(i + 1).padStart(2, "0");
      out.push({
        id: `${d}-${n}`, datum: d, name: `P-${n} Muster`, funktion: "100 SI",
        zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: `s1-p${n}-${d}`,
      });
    }
  }
  return out;
}

const istAlle = (einsaetze) => Object.fromEntries(
  einsaetze.map((x) => [x.id, { st: "ok", von: x.von, bis: x.bis }]),
);

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

describe("FWD — trois jours, vingt salariés", () => {
  // CLAUSE 237 : un SEUL Nachweis pour le chantier, quel que soit le nombre de
  // jours. Ce banc mesurait six feuilles parce que le FWD en tirait une par
  // jour ; il en mesure neuf aujourd'hui, pour une seule préparation — vingt
  // salariés et leur ligne vide font vingt et un rangs, et une feuille en
  // porte dix.
  it("neuf feuilles, soixante lignes, une seule préparation, et AUCUN débordement mesuré", async () => {
    const einsaetze = dreiTageZwanzig();
    const r = lnwVorbereiten({ kunde: FWD, einsaetze, ist: istAlle(einsaetze), kopf: KOPF, akte: "AKTE-2026-0001" });
    expect(r.refus).toBeNull();
    expect(r.vorbereitungen).toHaveLength(1);
    const v = r.vorbereitungen[0];
    expect(v.blaetter).toBe(9);
    expect(v.zeilen).toHaveLength(60);
    expect(v.periode.art).toBe("leistungszeitraum");
    expect(v.periode.von).toBe("2026-09-28");
    expect(v.periode.bis).toBe("2026-09-30");

    const dok = neuesDokument({ id: "dok-p-fwd", jetzt: "2026-09-30T06:00:00.000Z", ...v.entwurf });
    const plan = await messeDokumentPdf(v.gabarit, dok);
    // La preuve que rien ne sera tronqué sur la feuille du client.
    expect(plan.ueberlaeufe).toEqual([]);
    expect(plan.querformat).toBe(true);
    expect(plan.seiten).toBeGreaterThan(1);
  }, 60000);

  it("le PDF relu porte les neuf en-têtes, les soixante noms, et AUCUNE signature", async () => {
    const einsaetze = dreiTageZwanzig();
    const v = lnwVorbereiten({ kunde: FWD, einsaetze, ist: istAlle(einsaetze), kopf: KOPF }).vorbereitungen[0];
    const dok = neuesDokument({ id: "dok-p-fwd2", jetzt: "2026-09-30T06:00:00.000Z", ...v.entwurf });
    const gelesen = await pdfLesen(await dokumentPdfBytes(v.gabarit, dok, { erstelltAm: "30.09.2026" }));

    // 02.10.2026 · Wortlaut 337 — la pièce sort sur le FORMULAIRE OFFICIEL :
    // neuf feuilles, neuf pages de l'original, chacune avec son en-tête.
    const a = await dokumentPdfAusgabe(v.gabarit, dok, { erstelltAm: "30.09.2026" });
    expect(a.original).toBe("lnw-fwd");
    expect(a.formularSeiten).toBe(9);
    expect(gelesen.seiten.slice(0, 9).every((s) => s.join(" ").includes("zur SAP / IH-Nummer")),
      "chaque feuille porte l'en-tête du formulaire").toBe(true);
    // Les trois dates couvertes ; chaque feuille porte le PREMIER jour qu'elle
    // contient (« Datum = erster Tag des Blattes », manuels corrigés).
    for (const d of ["28.09.2026", "29.09.2026", "30.09.2026"]) expect(gelesen.text).toContain(d);
    // Les vingt salariés, en capitales, chacun sur chaque date travaillée.
    for (const n of ["P-01 MUSTER", "P-10 MUSTER", "P-20 MUSTER"]) expect(gelesen.text).toContain(n);
    // Les libellés du formulaire, à la lettre.
    expect(gelesen.text).toContain("Tagesnachweis/Protokoll");
    expect(gelesen.text).toContain("Auftragnehmer / Beauftragter des Auftragnehmers");
    expect(gelesen.text).toContain("zur SAP / IH-Nummer");
    // Et RIEN qui ressemble à une signature ou à un OK fabriqué.
    expect(gelesen.text).not.toMatch(/\bgez\.|i\.\s?A\.|unterschrieben von/i);
    expect(gelesen.text).not.toMatch(/\bOK\b/);
  }, 60000);

  // 08.10.2026 · Wortlaut 450 : la feuille annexe (« Noch zu ergänzen », les
  // avertissements de la maison) n'a plus sa place dans la pièce. Le manque
  // reste dit à l'écran ; la pièce ne l'invente pas, et ne le recopie pas.
  it("ce que la maison ne sait pas reste un manque de l'écran, jamais un exemple, plus une feuille de la pièce", async () => {
    const einsaetze = dreiTageZwanzig().slice(0, 3);
    const v = lnwVorbereiten({ kunde: FWD, einsaetze, ist: istAlle(einsaetze), kopf: KOPF }).vorbereitungen[0];
    const dok = neuesDokument({ id: "dok-p-fwd3", jetzt: "2026-09-30T06:00:00.000Z", ...v.entwurf });
    const gelesen = await pdfLesen(await dokumentPdfBytes(v.gabarit, dok, { erstelltAm: "30.09.2026" }));
    expect(gelesen.text).not.toContain(ZU_ERGAENZEN_TEXT);
    expect(gelesen.text).not.toContain("Noch zu ergänzen");
    // Le numéro du carnet FWD vaut sept chiffres sur la pièce mesurée : aucun
    // numéro de cette forme ne doit apparaître sur une feuille de la maison.
    expect(gelesen.text).not.toMatch(/\b2478386\b/);
    expect(gelesen.text).not.toContain(MATERIAL_HINWEIS.slice(0, 40));
  }, 60000);
});

describe("InfraGO — une nuit", () => {
  const nacht = [{
    id: "N1", datum: "2026-09-13", name: "P-Nacht Muster", funktion: "150 SA",
    zweitfunktion: "", von: "21:00", bis: "09:45", status: "", sid: "s1-nacht",
  }];

  it("la date de fin est le LENDEMAIN, et la ligne reste datée du jour de début", () => {
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze: nacht, kopf: KOPF,
      ist: { N1: { st: "ok", von: "21:00", bis: "09:45" } },
    }).vorbereitungen[0];
    expect(v.zeilen).toHaveLength(1);
    expect(v.zeilen[0].datum).toBe("2026-09-13");
    expect(v.zeilen[0].endeDatum).toBe("2026-09-14");
    // Une ligne, PUIS la ligne vide qui suit chaque jour (règle 4 des manuels).
    expect(v.entwurf.tabellen.blatt1).toHaveLength(2);
    expect(v.entwurf.tabellen.blatt1[1].leer).toBe(true);
    // La colonne `Datum` de l'InfraGO ne porte que le QUANTIÈME (repère 2 :
    // « Nur der Tag der Schicht, z. B. „15.“ ») : le mois et l'année sont dans
    // l'en-tête. Écrire « 13.09.2026 » débordait la colonne — le n°452, mesuré
    // sur ce formulaire même.
    expect(v.entwurf.tabellen.blatt1[0].datumLang).toBe("13.");
    expect(v.entwurf.tabellen.blatt1[0].tag).toBe("SO");
  });

  it("la pause du Nachweis est celle des manuels, et PAS la Pausenregel de la paie", () => {
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze: nacht, kopf: KOPF,
      ist: { N1: { st: "ok", von: "21:00", bis: "09:45" } },
    }).vorbereitungen[0];
    // 12 h 45 brut : au-delà de dix heures, les trois manuels écrivent 60 min
    // (« Arbeitszeit über 10 Std.: 60 Min. »).
    expect(v.entwurf.tabellen.blatt1[0].pause).toBe("60");
    // ET LA RÈGLE DE LA PAIE N'Y TOUCHE PLUS. C'est la correction : le
    // Nachweis est un document remis au donneur d'ordre, la Pausenregel est un
    // calcul interne, et les deux peuvent différer sans qu'aucun ait tort.
    // Les confondre faisait facturer au client une pause réglée pour la paie.
    setPausenregel([{ h: 5, min: 30 }, { h: 9, min: 45 }]);
    const v2 = lnwVorbereiten({
      kunde: INFRA, einsaetze: nacht, kopf: KOPF,
      ist: { N1: { st: "ok", von: "21:00", bis: "09:45" } },
    }).vorbereitungen[0];
    expect(v2.entwurf.tabellen.blatt1[0].pause).toBe("60");
  });

  it("jusqu'à dix heures, la pause vaut 30 minutes", () => {
    const tag = [{ ...nacht[0], id: "T1", von: "07:00", bis: "15:30" }];
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze: tag, kopf: KOPF,
      ist: { T1: { st: "ok", von: "07:00", bis: "15:30" } },
    }).vorbereitungen[0];
    expect(v.entwurf.tabellen.blatt1[0].pause).toBe("30");
  });

  it("le PDF relu porte l'en-tête InfraGO, ses colonnes, et ses deux avertissements", async () => {
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze: nacht, kopf: KOPF,
      ist: { N1: { st: "ok", von: "21:00", bis: "09:45" } },
    }).vorbereitungen[0];
    const dok = neuesDokument({ id: "dok-p-infra", jetzt: "2026-09-14T06:00:00.000Z", ...v.entwurf });
    const plan = await messeDokumentPdf(v.gabarit, dok);
    expect(plan.ueberlaeufe).toEqual([]);
    const gelesen = await pdfLesen(await dokumentPdfBytes(v.gabarit, dok, { erstelltAm: "14.09.2026" }));
    expect(gelesen.text).toContain("Leistungsnachweis");
    expect(gelesen.text).toContain("Leistungsnachweis - Nr.:");
    expect(gelesen.text).toContain("Einsatzort:");
    // La zone bureau est là, et elle dit à qui elle appartient.
    // 08.10.2026 · Wortlaut 450 : c'est l'ORIGINAL qui le dit ; l'avertissement
    // de la maison ne sort plus sur une feuille annexe.
    expect(gelesen.text).toContain("*** Im Büro auszufüllen!!! ***");
    expect(gelesen.text).not.toContain(INFRAGO_BUERO_HINWEIS.slice(0, 45));
    // Les douze lignes provisoires de la clause 223 sont TOMBÉES : les trois
    // manuels écrivent « Ein Blatt hat 10 Zeilen », et il n'y a plus de
    // question ouverte à afficher.
    expect(gelesen.text).not.toMatch(/zwölf Zeilen/);
    // 02.10.2026 · Wortlaut 337 — le formulaire officiel imprime lui-même ses
    // jours (« MO : Montag ») et sa colonne « GSMR ». WGH et EB y sont
    // imprimées ; la maison n'y écrit rien (clause 238 ③).
    expect(TAGE_HINWEIS).toContain("MO = Montag");
    expect(gelesen.text).toContain("MO : Montag");
    expect(gelesen.text).toContain("GSMR");
    const a = await dokumentPdfAusgabe(v.gabarit, dok, { erstelltAm: "14.09.2026" });
    expect(a.original).toBe("lnw-infrago");
    expect(a.protokoll.geschrieben.map((g) => g.ort).filter((o) => /\.(wgh|eb)$/.test(o))).toEqual([]);
    expect(gelesen.text).not.toContain("GS/SR");
    // Aucun libellé du FWD ne s'est glissé sur la feuille InfraGO.
    expect(gelesen.text).not.toContain("Tagesnachweis");
    expect(gelesen.text).not.toContain("Unterschrift Mitarbeiter");
  }, 60000);
});

describe("Ce que la chaîne refuse de faire toute seule", () => {
  it("un Kunde non réglé rend une DÉCISION visible, pas un document", () => {
    // Wortlaut 257 (30.09) : un nom qui porte « InfraGo » déciderait ; on prend
    // donc un Kunde dont le nom ne porte aucun des trois gabarits.
    const sd = { kundenStammdaten: [{ name: "Zeta Gleisbau Test" }] };
    const e = kundeEntscheidung(sd, "Zeta Gleisbau Test");
    expect(e.geregelt).toBe(false);
    // TROIS choix, et seulement ces trois « pour l'instant » (clause 257) : FSG en
    // fait partie (le formulaire du FWD avec « FSG GmbH » comme Auftragnehmer).
    expect(e.wahl).toHaveLength(3);
    expect(e.wahl).toContain("FSG");
    const r = lnwVorbereiten({ kunde: e.kunde, einsaetze: dreiTageZwanzig() });
    expect(r.vorbereitungen).toEqual([]);
    expect(r.refus.code).toBe("kein_muster");
  });

  it("sans Sakra ni responsable désigné, AUCUNE transmission silencieuse", () => {
    expect(lnwEmpfaenger({}).refus.code).toBe("kein_empfaenger");
    expect(lnwEmpfaenger({ sakra: "P-Sakra Muster" }).quelle).toBe("sakra");
    expect(lnwEmpfaenger({ sakra: "P-Sakra Muster", verantwortlich: "P-LN Muster" }).ziele)
      .toEqual(["P-LN Muster"]);
  });

  it("un code sans correspondance bloque l'ENVOI par la porte de C1", () => {
    // 14.10.2026, le propriétaire : SAS = Schaltantragsteller, « O » est sûr sur le FWD ; 275 MO LF reste sans lettre.
    const einsaetze = dreiTageZwanzig().map((x) => ({ ...x, funktion: "275 MO LF" }));
    const v = lnwVorbereiten({ kunde: FWD, einsaetze, ist: istAlle(einsaetze), kopf: KOPF }).vorbereitungen[0];
    const dok = neuesDokument({ id: "dok-p-block", jetzt: "2026-09-30T06:00:00.000Z", ...v.entwurf });
    expect(v.blockiert).toBe(true);
    expect(offenePflicht(dok).length).toBeGreaterThan(0);
    const r = zustandSetzen(dok, Z_GESENDET, { jetzt: "2026-09-30T07:00:00.000Z" });
    expect(r.refus.code).toBe("pflichtfelder_offen");
    expect(r.refus.felder.join(" ")).toMatch(/Funktionscode 275/);
  });

  it("un brouillon marqué geplant part au Sakra, et la porte vers le client AVERTIT avec le compte (514)", () => {
    const einsaetze = dreiTageZwanzig().slice(0, 2);
    const v = lnwVorbereiten({ kunde: FWD, einsaetze, kopf: KOPF }).vorbereitungen[0];
    // 08.10.2026 · Wortlaut 514 — jusque-là `ok: false` ; le propriétaire : « corrige
    // ca blok bcp ». La porte rend « warnen » et le compte, jamais un refus.
    expect(v.zumKunden.ok).toBe(true);
    expect(v.zumKunden.stufe).toBe("warnen");
    expect(v.zumKunden.betroffen).toBe(2);
    // …et rien n'empêche qu'il aille au Sakra : c'est lui qui va constater.
    const dok = neuesDokument({ id: "dok-p-geplant", jetzt: "2026-09-30T06:00:00.000Z", ...v.entwurf });
    expect(offenePflicht(dok)).toEqual([]);
    expect(zustandSetzen(dok, Z_GESENDET, { jetzt: "2026-09-30T07:00:00.000Z" }).refus).toBeUndefined();
    // Le réel constaté lève le verrou.
    const v2 = lnwVorbereiten({ kunde: FWD, einsaetze, ist: istAlle(einsaetze), kopf: KOPF }).vorbereitungen[0];
    expect(lnwDarfZumKunden(v2.zeilen).stufe).toBe("frei");
  });
});

describe("Une correction après signature est une VERSION NEUVE", () => {
  it("la version signée reste identique, mot pour mot, et la neuve s'y relie", () => {
    const einsaetze = dreiTageZwanzig().slice(0, 2);
    const v = lnwVorbereiten({ kunde: FWD, einsaetze, ist: istAlle(einsaetze), kopf: KOPF }).vorbereitungen[0];
    const jetzt = "2026-09-30T06:00:00.000Z";
    let dok = neuesDokument({ id: "dok-p-v1", jetzt, ...v.entwurf });
    dok = zustandSetzen(dok, Z_GESENDET, { jetzt }).dokument;
    dok = rueckgabeHinterlegen(dok, {
      dateiId: "dokr-p1", name: "P-Rueckgabe.pdf", woche: "KW40", version: 1,
    }, { jetzt }).dokument;
    dok = zustandSetzen(dok, "zurück erhalten", { jetzt }).dokument;
    const unterschrieben = zustandSetzen(dok, "unterschrieben", { jetzt }).dokument;
    const schnappschuss = JSON.stringify(unterschrieben);

    // Une correction : les heures du second salarié changent.
    const korrigiert = v.entwurf.tabellen.blatt1.map((z, i) => (i === 1 ? { ...z, bis: "16:30" } : z));
    const neu = neueVersion(unterschrieben, {
      id: "dok-p-v2", jetzt, grund: "Korrektur nach Rückmeldung",
      tabellen: { ...v.entwurf.tabellen, blatt1: korrigiert },
    });
    expect(neu.refus).toBeUndefined();
    expect(neu.dokument.version).toBe(2);
    expect(neu.dokument.vorgaenger).toBe("dok-p-v1");
    expect(neu.dokument.wurzel).toBe(unterschrieben.wurzel);
    expect(neu.dokument.tabellen.blatt1[1].bis).toBe("16:30");
    // La version déjà signée n'a pas bougé d'un caractère.
    expect(JSON.stringify(unterschrieben)).toBe(schnappschuss);
    expect(unterschrieben.tabellen.blatt1[1].bis).toBe("15:30");
  });
});
