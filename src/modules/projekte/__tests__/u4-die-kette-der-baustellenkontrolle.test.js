// ============================================================
//  BANC UPDATE 4 · SECOND ÉTAGE (CHAÎNE) — LA VIE ENTIÈRE D'UNE KONTROLLE
//  PRÉPARÉE, PAR LA VRAIE PORTE, ET LA FEUILLE RELUE.
//  29.09.2026, mission C3 (Wortlaut 219, update 4 ; version : clause 223 n°30).
//
//  CE QUI EST JOUÉ ICI, SANS FAUX ET SANS MOCK : `lib/kontrolle.js` compose un
//  brouillon, `dokumentAblage` (F4) le range dans le magasin en mémoire,
//  `messeDokumentPdf` mesure la feuille, `baueDokumentPdf` la trace, et
//  `pdfjs-dist` la RELIT — comme un navigateur relirait un écran. Aucune
//  assertion sur la source : tout ce qui est affirmé sur le papier a été LU
//  dans les octets produits.
//
//  POURQUOI PAS UN FAUX MAGASIN. Leçon du 24.09 (n°447) : « le faux du banc
//  était plus généreux que le vrai ». Un faux ignore la sérialisation par clé,
//  la garde de rôle et l'index des octets — les trois endroits où cette
//  livraison peut réellement se tromper.
//
//  LE CHARGEMENT SE PAIE AVANT LA MONTRE (24.09) : jsPDF et pdfjs-dist sont
//  facturés ici, au niveau du fichier. Dans un `it`, ils mangeraient les 20 s
//  du premier essai et le banc sortirait « timed out » SANS UNE SEULE
//  assertion — un rouge qui ne parle pas du code.
//
//  FIXTURES INVENTÉES, ET DITES TELLES : « P-Baustelle Musterfeld »,
//  « P-Anna Muster », « AKTE-2026-0042 », « P-rueckgabe-kw40.pdf ». Rien ne
//  vient du classeur de la Dispo ni des pièces D1 à D11, qui restent hors
//  dépôt. Le gabarit officiel n'est pas copié : ce sont ses LIBELLÉS, relevés
//  le 28.09, qui entrent — pas la pièce.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { getFile } from "../../../lib/files.js";
import { dokumentAblage } from "../../../lib/dokument/ablage.js";
import { messeDokumentPdf, dokumentDateiName, dokumentPdfAusgabe } from "../../../lib/dokument/pdf.js";
import {
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, ZU_ERGAENZEN_TEXT,
} from "../../../lib/dokument/objekt.js";
import {
  kontrolleVorbereiten, kontrolleGabarit, schonVorbereitet,
  KONTROLLE_ABSCHNITT_TITEL, KONTROLLE_VORLAGE_ID, UMFANG_BESUCH,
} from "../../../lib/kontrolle.js";
import { css } from "../../../styles.js";
import auto from "../../../i18n.auto.js";

await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

// ------------------------------------------------------------
//  LE LECTEUR DE PDF — le même build « legacy » et les mêmes options que la
//  sonde de la maison. Un second lecteur divergerait au premier correctif.
// ------------------------------------------------------------
async function pdfLesen(bytes) {
  const kopf = String.fromCharCode(...Array.from(bytes.slice(0, 5)));
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((it) => String(it.str || "")));
  }
  return {
    kopf, seitenZahl: doc.numPages, seiten, items: seiten.flat(),
    text: seiten.map((s) => s.join(" ")).join("\n").replace(/[ \t]+/g, " "),
  };
}

/** Une comparaison SANS espaces. jsPDF découpe un titre en fragments et
 *  pdfjs les rend un par un : « 1. IDENTIFIKATION DER … » peut revenir en
 *  quatre morceaux. Ce qui se vérifie, c'est la SUITE des caractères. */
const plat = (s) => String(s).replace(/\s+/g, "");

// ------------------------------------------------------------
//  LE MONDE FABRIQUÉ — un Kasten, trois jours, deux personnes, du matériel.
// ------------------------------------------------------------
const MONTAG = new Date(2026, 8, 28).toISOString();
const tag = (extra) => ({
  uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "",
  kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", ...extra,
});
const person = (proTag) => ({ perDay: Array.from({ length: 7 }, (_, d) => proTag[d]
  || { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });

const WOCHE = {
  tag: "P-KW40", monday: MONTAG,
  blocks: [{
    addr: "", rechnr: "",
    titles: ["P-Baustelle Musterfeld", "P-Baustelle Musterfeld", "", "", "", "", ""],
    days: [
      tag({
        uhrzeit: "07:00-15:30", kunde: "P-Kunde Musterbahn", anr: "A-9001",
        tp: "P-Treffpunkt Nordtor", ap: "P-Herr Muster", sid: "s1-pkette-mo",
        z: {
          artDerArbeit: "P-Oberbauarbeiten", eigentum: { massnahme: "josan" },
          einweisung: { pflicht: true, status: "erfolgt" },
          hinweise: [{ text: "P-Enge Baustelle neben Gleis 2", kritisch: true }],
          kontakte: [{ art: "einweisung_sas", name: "P-Frau Beispiel", tel: "0170 0000000" }],
        },
      }),
      tag({ uhrzeit: "07:00-15:30", kunde: "P-Kunde Musterbahn", anr: "A-9001", sid: "s1-pkette-di",
        z: { artDerArbeit: "P-Oberbauarbeiten", eigentum: { massnahme: "josan" } } }),
      tag({}), tag({}), tag({}), tag({}), tag({}),
    ],
    pers: [
      person({
        0: { funktion: "150 SA", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" },
        1: { funktion: "150 SA", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" },
      }),
      person({ 0: { funktion: "100 SI", gemeldet: "P-Bert Beispiel", abgerechnet: "", auto: "" } }),
    ],
    mat: [
      { tag: 0, name: "P-ATWS Set", menge: "130", einheit: "m", status: "auf Baustelle", standort: "P-Baustelle" },
      { tag: 0, name: "P-Funkgerät", menge: "4", einheit: "St", status: "Ausgabe geplant", standort: "P-Lager" },
    ],
  }],
};
const SD = { mitarbeiter: [{ name: "P-Anna Muster", tel: "0171 1111111" }] };
const AKTE = "AKTE-2026-0042";
const BAUSTELLE = "P-KW40|0";
const FREIGABE = { version: "2.0", am: "2026-09-29T06:00:00.000Z", von: "P-QM Muster" };

const vorbereitung = (extra = {}) => kontrolleVorbereiten({
  week: WOCHE, bi: 0, tage: [0], sd: SD, akte: AKTE,
  vorbereitetVon: "P-Dispo Muster", ...extra,
});

const anlegen = async (extra = {}) => {
  const v = vorbereitung(extra);
  expect(v.refus, "la préparation a refusé").toBeUndefined();
  const r = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: "P-Dispo Muster" });
  expect(r.refus).toBeUndefined();
  return { dok: r.dokument, gabarit: v.gabarit, vorbereitung: v };
};

/** Une pièce de retour INVENTÉE, déposée comme un scan le serait. */
const SCAN = {
  name: "P-rueckgabe-kw40.pdf", type: "application/pdf",
  data: "data:application/pdf;base64,JVBERi0xLjQK",
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  // La Disposition (teamleiter) écrit dans le domaine « dateien » : c'est la
  // matrice existante, pas une seconde matrice ouverte pour ce magasin.
  setVerlaufAkteur({ name: "P-Dispo Muster", drole: "teamleiter" });
});

// ============================================================
describe("U4 chaîne ① · le brouillon naît, et il entre au Postfach du Kasten", () => {
  it("il porte sa vorlage, son AKTE, son Kasten, ses Schichten et sa version 1", async () => {
    const { dok } = await anlegen();
    expect(dok.vorlage).toBe(KONTROLLE_VORLAGE_ID);
    expect(dok.version).toBe(1);
    expect(dok.wurzel).toBe(dok.id);
    expect(dok.vorgaenger).toBeNull();
    expect(dok.akte).toBe(AKTE);
    expect(dok.baustelle).toBe(BAUSTELLE);
    expect(dok.sids).toEqual(["s1-pkette-mo"]);
  });

  it("le Postfach du Kasten et le dossier de l'AKTE le retrouvent tous deux", async () => {
    const { dok } = await anlegen();
    expect((await dokumentAblage.fuerBaustelle(BAUSTELLE)).map((d) => d.id)).toEqual([dok.id]);
    expect((await dokumentAblage.fuerAkte(AKTE)).map((d) => d.id)).toEqual([dok.id]);
  });

  it("il naît « zu ergänzen » : la confirmation QM manque, et elle est OBLIGATOIRE", async () => {
    const { dok } = await anlegen();
    expect(dok.zustand).toBe(Z_ZU_ERGAENZEN);
    expect(dok.zuErgaenzen.filter((m) => m.pflicht).map((m) => m.feld)).toEqual(["qm_freigabe"]);
    // …et avec la confirmation, il naît simple brouillon.
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    const avec = await anlegen({ freigabe: FREIGABE });
    expect(avec.dok.zustand).toBe(Z_ENTWURF);
  });

  it("aucun contrôle ne naît tout seul : le magasin est VIDE tant que personne n'appelle", async () => {
    expect(await dokumentAblage.fuerBaustelle(BAUSTELLE)).toEqual([]);
    // La préparation, elle, peut être jouée mille fois sans rien écrire.
    vorbereitung(); vorbereitung();
    expect(await dokumentAblage.liste()).toEqual([]);
  });
});

// ============================================================
describe("U4 chaîne ② · la feuille est MESURÉE avant d'être écrite, puis RELUE", () => {
  it("la mesure ne signale aucun débordement — rien ne partira tronqué", async () => {
    const { dok, gabarit } = await anlegen();
    const plan = await messeDokumentPdf(gabarit, dok);
    expect(plan.ueberlaeufe, `débordements : ${JSON.stringify(plan.ueberlaeufe)}`).toEqual([]);
    expect(plan.seiten).toBeGreaterThanOrEqual(1);
  });

  it("le PDF exporté est un vrai PDF, il est rangé dans le magasin d'octets, et sa fiche pointe dessus", async () => {
    const { dok, gabarit } = await anlegen();
    const r = await dokumentAblage.exportieren(dok.id, gabarit, { von: "P-Dispo Muster" });
    expect(r.refus).toBeUndefined();
    expect(r.datei.name).toBe(dokumentDateiName(gabarit, dok));
    expect(r.datei.name).toContain(AKTE);
    expect(r.dokument.ausgabe.dateiId).toBeTruthy();
    expect(r.dokument.ausgabe.ueberlaeufe).toBe(0);
    // La pièce est VRAIMENT dans le magasin d'octets, pas seulement rendue.
    const octets = await getFile(r.dokument.ausgabe.dateiId);
    expect(octets.type).toBe("application/pdf");
    expect(octets.data.startsWith("data:application/pdf")).toBe(true);
    expect(octets.data).toBe(r.datei.data);
  });

  it("relue par pdfjs, la feuille porte les NEUF titres, mot pour mot", async () => {
    const { dok, gabarit } = await anlegen();
    const r = await dokumentAblage.exportieren(dok.id, gabarit);
    const bytes = Uint8Array.from(atob(r.datei.data.split(",")[1]), (c) => c.charCodeAt(0));
    const lu = await pdfLesen(bytes);
    expect(lu.kopf).toBe("%PDF-");
    const platte = plat(lu.text);
    for (const titel of KONTROLLE_ABSCHNITT_TITEL) {
      expect(platte.includes(plat(titel)), `absent de la feuille : « ${titel} »`).toBe(true);
    }
    expect(platte).toContain(plat("INTERNE BAUSTELLENKONTROLLE"));
  });

  // ------------------------------------------------------------
  //  08.10.2026 · Wortlaut 451 (clause 450 étendue à la Kontrolle) : « pour
  //  ces 3 cathegories de document c est le template que je t ai donné qui
  //  fait foi..pas celui erzeugt par l app ». La pièce est l'ORIGINAL de
  //  Wilfrid rempli, et rien d'autre : le conflit de version, la portée, les
  //  annexes A à D et la liste « Noch zu ergänzen » ne se joignent plus au
  //  PDF. Ils vivent à l'écran (le document les porte, le gabarit les nomme),
  //  et le moteur les rend à l'appelant (`ausserhalb`). Ces cinq bancs disent
  //  désormais les deux moitiés : ce que la feuille porte, et ce qui n'y est
  //  plus mais reste nommé.
  // ------------------------------------------------------------
  const tirer = async (dok, gabarit) => {
    const r = await dokumentAblage.exportieren(dok.id, gabarit);
    const bytes = Uint8Array.from(atob(r.datei.data.split(",")[1]), (c) => c.charCodeAt(0));
    return { r, lu: await pdfLesen(bytes) };
  };

  it("le conflit de version n'est plus imprimé : la feuille dit la sienne, l'écran dit le conflit", async () => {
    const { dok, gabarit } = await anlegen();
    const { r, lu } = await tirer(dok, gabarit);
    const platte = plat(lu.text);
    // L'original imprime SA version, et la pièce n'a que ses pages.
    expect(platte).toContain(plat("Version 2.0"));
    expect(platte).toContain("01.06.2026");
    expect(lu.seitenZahl, "les deux pages de l'original, rien après").toBe(2);
    expect(r.dokument.ausgabe.beiblattSeiten).toBe(0);
    expect(platte).not.toContain(plat("Intern gilt 2.0"));
    // Le conflit reste nommé, au gabarit que l'écran affiche.
    const hinweis = gabarit.abschnitte.filter((a) => a.art === "hinweis").map((a) => a.text).join(" ");
    expect(plat(hinweis)).toContain(plat("Intern gilt 2.0"));
    expect(plat(hinweis)).toContain("V3.1");
  });

  it("les cases de constat sortent NON ÉVALUÉES : aucun OK, aucune signature, rien d'écrit par la maison", async () => {
    const { dok, gabarit } = await anlegen();
    const { lu } = await tirer(dok, gabarit);
    const platte = plat(lu.text);

    // 02.10.2026 · Wortlaut 336 — la feuille est l'ORIGINAL de Wilfrid. Il
    // imprime six « Bemerkung: » (sections 2, 3, 4, 5, 6 et 8) ; la section 7
    // porte à leur place ses deux phrases de Belehrung. La maison n'y écrit
    // rien : les lignes restent vides. Wortlaut 451 : le manque ne s'imprime
    // plus sur une feuille jointe ; il reste nommé dans le document.
    const bemerkungen = lu.items.filter((x) => plat(x) === plat("Bemerkung:")).length;
    expect(bemerkungen, "six Bemerkung imprimés par l'original").toBe(6);
    expect(platte).toContain(plat("Die Sicherungsaufsicht wurde über folgende Punkte belehrt:"));
    expect(platte).not.toContain(plat(ZU_ERGAENZEN_TEXT));
    expect(dok.zuErgaenzen.length, "le manque reste nommé dans le document").toBeGreaterThan(0);
    // Les quatre cases « in Ordnung / nicht in Ordnung » de l'original sont
    // là, vides, et rien ne les coche.
    expect(lu.items.join("").split("□").length - 1, "quatre cases vides, celles de l'original").toBe(4);
    for (const g of ["☑", "☒", "✓", "✔", "■"]) expect(lu.text.includes(g), g).toBe(false);

    // Les zones de signature portent leur libellé — et RIEN au-dessus.
    expect(platte).toContain(plat("Unterschrift Kontrolleur"));
    expect(platte).toContain(plat("Unterschrift Sicherungsaufsicht"));
    for (const mot of ["vorhanden", "geprüft", "mängelfrei", "i.O."]) {
      expect(platte.includes(plat(mot)), `la feuille affirme « ${mot} »`).toBe(false);
    }
    expect(lu.items.map((x) => x.trim()).includes("OK")).toBe(false);
  });

  it("ce que la maison SAIT entre dans les cases de l'original ; ses annexes restent à l'écran", async () => {
    const { dok, gabarit } = await anlegen();
    const { lu } = await tirer(dok, gabarit);
    const platte = plat(lu.text);
    // Section 1 de l'original : ce que le plan sait, à sa place.
    expect(platte).toContain(plat("P-Baustelle Musterfeld"));
    expect(platte).toContain(plat("28.09.2026"));
    expect(platte).toContain(plat("P-Anna Muster"));       // Sicherungsaufsicht proposée
    // Wortlaut 451 : rien de « nicht Teil der Vorlage » dans la pièce.
    expect(platte).not.toContain(plat("nicht Teil der Vorlage"));
    expect(platte).not.toContain(plat("Noch zu ergänzen"));
    expect(platte).not.toContain(plat("P-ATWS Set"));
    // …et rien n'est perdu : le document porte les annexes, l'écran les montre.
    expect(JSON.stringify(dok.tabellen)).toContain("P-ATWS Set");     // annexe B
    expect(JSON.stringify(dok.tabellen)).toContain("P-Herr Muster");  // annexe C, nommé et non promu
    expect(dok.zuErgaenzen.map((m) => m.feld)).toContain("qm_freigabe");
  });

  it("la PORTÉE se lit au document : une Schicht dit une Schicht, une visite dit combien", async () => {
    const a = await anlegen();
    const wert = (d, f) => { const x = d.felder && d.felder[f]; return x && typeof x === "object" ? String(x.wert || "") : String(x || ""); };
    expect(wert(a.dok, "umfang")).toContain("Eine Schicht");
    const ra = await tirer(a.dok, a.gabarit);
    expect(plat(ra.lu.text), "l'en-tête de la maison ne suit plus").not.toContain(plat("Umfang der Kontrolle:"));

    const v = kontrolleVorbereiten({ week: WOCHE, bi: 0, tage: [0, 1], umfang: UMFANG_BESUCH, sd: SD, akte: AKTE });
    const b = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: "P-Dispo Muster" });
    expect(wert(b.dokument, "umfang")).toContain("Besuch über mehrere Schichten (2)");
    expect(JSON.stringify(b.dokument)).toContain("28.09.2026 – 29.09.2026");
    // Le champ `Datum:` de l'original reste vide sur la feuille d'une visite :
    // le formulaire n'a qu'un datum, et personne n'a dit lequel il porte.
    const rb = await tirer(b.dokument, v.gabarit);
    expect(rb.r.dokument.ausgabe.beiblattSeiten).toBe(0);
    const aus = await dokumentPdfAusgabe(v.gabarit, b.dokument);
    expect(aus.protokoll.geschrieben.map((g) => g.ort), "Datum: reste vide").not.toContain("datum");
  });

  it("SiPla absent : rien n'est inventé, ni sur la feuille ni au document", async () => {
    const { dok, gabarit } = await anlegen();
    const { lu } = await tirer(dok, gabarit);
    expect(lu.text).not.toMatch(/SiPla\s*[-–]?\s*\d/);
    expect(JSON.stringify(dok)).toContain("Keine SiPla-Referenz an der Schicht hinterlegt");
  });
});

// ============================================================
describe("U4 chaîne ③ · la sortie officielle attend la confirmation QM", () => {
  it("sans confirmation, « versenden » est REFUSÉ, et le refus nomme ce qui manque", async () => {
    const { dok } = await anlegen();
    const r = await dokumentAblage.zustand(dok.id, Z_GESENDET, { von: "P-Dispo Muster" });
    expect(r.dokument).toBeUndefined();
    expect(r.refus.code).toBe("pflichtfelder_offen");
    expect(r.refus.felder).toContain("QM-Freigabe der Vorlage");
    // Le document n'a pas bougé dans le magasin.
    expect((await dokumentAblage.liste())[0].zustand).toBe(Z_ZU_ERGAENZEN);
  });

  it("mais le brouillon se prépare, se tire et s'imprime quand même", async () => {
    const { dok, gabarit } = await anlegen();
    const r = await dokumentAblage.exportieren(dok.id, gabarit);
    expect(r.refus).toBeUndefined();
    expect(r.dokument.ausgabe.dateiId).toBeTruthy();
    // …et la version ne s'est pas déguisée pour autant.
    expect(r.dokument.vorlageVersion).toContain("QM-Freigabe offen");
    expect(r.dokument.vorlageVersion).not.toContain("3.1");
  });

  it("avec la confirmation de la 2.0, la feuille sort — et sa version cesse de porter sa réserve", async () => {
    const { dok } = await anlegen({ freigabe: FREIGABE });
    expect(dok.vorlageVersion).toBe("2.0");
    const r = await dokumentAblage.zustand(dok.id, Z_GESENDET, { von: "P-Dispo Muster" });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.zustand).toBe(Z_GESENDET);
  });
});

// ============================================================
describe("U4 chaîne ④ · la preuve déposée fige la version, et un nouveau contrôle est un nouvel acte", () => {
  it("le retour déposé se rapproche du triplet, et l'application ne signe pas pour autant", async () => {
    const { dok } = await anlegen({ freigabe: FREIGABE });
    await dokumentAblage.zustand(dok.id, Z_GESENDET, { von: "P-Dispo Muster" });
    const r = await dokumentAblage.rueckgabe(dok.id, {
      datei: SCAN, woche: "P-KW40", version: 1, von: "P-Dispo Muster",
    });
    expect(r.refus).toBeUndefined();
    // La pièce est là, l'état dit « zurück erhalten » — PAS « unterschrieben ».
    expect(r.dokument.zustand).toBe(Z_ZURUECK);
    expect(r.dokument.rueckgabe.version).toBe(1);
    expect(r.dokument.rueckgabe.woche).toBe("P-KW40");
  });

  it("une pièce déposée sur une AUTRE version ne signe pas celle qui circule", async () => {
    const { dok } = await anlegen({ freigabe: FREIGABE });
    await dokumentAblage.zustand(dok.id, Z_GESENDET, { von: "P-Dispo Muster" });
    const r = await dokumentAblage.rueckgabe(dok.id, { datei: SCAN, woche: "P-KW40", version: 2 });
    expect(r.dokument).toBeUndefined();
    expect(r.refus.code).toBe("kein_uebergang");
  });

  it("une fois reconnu signé, le document est FIGÉ : on ne le réécrit plus", async () => {
    const { dok } = await anlegen({ freigabe: FREIGABE });
    await dokumentAblage.zustand(dok.id, Z_GESENDET, { von: "P-Dispo Muster" });
    await dokumentAblage.rueckgabe(dok.id, { datei: SCAN, woche: "P-KW40", version: 1 });
    const u = await dokumentAblage.zustand(dok.id, Z_UNTERSCHRIEBEN, { von: "P-Dispo Muster" });
    expect(u.dokument.zustand).toBe(Z_UNTERSCHRIEBEN);

    const nein = await dokumentAblage.speichern({
      ...u.dokument,
      felder: { ...u.dokument.felder, bemerkung_3: { wert: "P-nachträglich", schicht: "befund" } },
    });
    expect(nein.dokument).toBeUndefined();
    expect(nein.refus.code).toBe("eingefroren");
    // …et la correction passe par une version NEUVE, reliée, sans la preuve
    // ni le tirage de la précédente.
    const v2 = await dokumentAblage.versionAnlegen(dok.id, { grund: "P-Korrektur", von: "P-Dispo Muster" });
    expect(v2.dokument.version).toBe(2);
    expect(v2.dokument.wurzel).toBe(dok.wurzel);
    expect(v2.dokument.vorgaenger).toBe(dok.id);
    expect(v2.dokument.rueckgabe).toBeNull();
    expect(v2.dokument.ausgabe).toBeNull();
    // La version signée, elle, n'a pas changé d'un mot.
    const alt = (await dokumentAblage.kette(dok.wurzel)).find((d) => d.version === 1);
    expect(alt.zustand).toBe(Z_UNTERSCHRIEBEN);
    expect(alt.felder.bemerkung_3).toBeUndefined();
  });

  it("un NOUVEAU contrôle sur la même portée est un autre acte, pas une version", async () => {
    const a = await anlegen();
    const b = await anlegen();
    expect(b.dok.id).not.toBe(a.dok.id);
    // Deux racines distinctes : ce n'est pas une chaîne de versions.
    expect(b.dok.wurzel).not.toBe(a.dok.wurzel);
    expect(b.dok.version).toBe(1);
    expect(b.dok.vorgaenger).toBeNull();
    // Le premier n'a pas bougé, et les deux vivent dans le Postfach.
    const postfach = await dokumentAblage.fuerBaustelle(BAUSTELLE);
    expect(postfach.length).toBe(2);
    // Et l'écran peut le DIRE avant le clic, sans rien empêcher.
    const schon = schonVorbereitet(postfach, { baustelle: BAUSTELLE, tage: [0] });
    expect(schon.map((d) => d.id).sort()).toEqual([a.dok.id, b.dok.id].sort());
  });

  it("une visite sur plusieurs Schichten se range aussi, avec ses deux identifiants", async () => {
    const v = kontrolleVorbereiten({
      week: WOCHE, bi: 0, tage: [0, 1], umfang: UMFANG_BESUCH, sd: SD, akte: AKTE,
    });
    const r = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: "P-Dispo Muster" });
    expect(r.dokument.sids).toEqual(["s1-pkette-mo", "s1-pkette-di"]);
    expect(r.dokument.zeitraum.umfang).toBe("besuch");
    // …et une visite n'apparaît pas comme le contrôle d'un seul jour.
    expect(schonVorbereitet([r.dokument], { baustelle: BAUSTELLE, tage: [0] })).toEqual([]);
  });
});

// ============================================================
//  L'ÉCRAN — charte 4B et cinq langues.
//
//  UN BANC N'EST PAS UN NAVIGATEUR, ET CE BANC LE DIT. Le dépôt n'a ni jsdom
//  ni @testing-library : aucun composant ne se rend ici. Ce banc PINCE la
//  règle CSS dans `styles.js` et la CROISE avec la structure JSX réelle —
//  même classe, même parenté, même point de rupture. C'est un fait mécanique
//  vérifiable sans navigateur. Ce qu'il ne prouve PAS, et qui reste dû à une
//  sonde d'écran : le rendu en pixels à 375 px, le contraste réellement peint,
//  et qu'aucune règle d'un autre fichier ne vienne écraser celles-ci.
// ============================================================
const SRC = path.resolve(process.cwd(), "src");
const JSX = fs.readFileSync(path.join(SRC, "modules/projekte/components/KontrolleVorbereiten.jsx"), "utf8");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le bloc SOURCE de la livraison — on lit la source et non `css` : après
 *  interpolation, `${C.prim}` est devenu un hex, et on ne saurait plus
 *  distinguer une couleur du thème d'une couleur écrite en dur. */
const BLOC = (() => {
  const marque = STYLES_SRC.indexOf("UPDATE 4 · 29.09.2026 — KONTROLLE VORBEREITEN");
  expect(marque, "le bloc .kvb-* est introuvable dans styles.js").toBeGreaterThan(-1);
  const debut = STYLES_SRC.lastIndexOf("/*", marque);
  // 29.09 (après P0) : le bloc s'arrête où commence le premier bloc ANCRÉ qui
  // le suit (`== ANKER-… ==`) — sinon la tranche courait jusqu'au bout du
  // fichier et jugeait les jetons de P0 comme des couleurs en dur de cet écran.
  const ende = STYLES_SRC.indexOf("== ANKER-", debut);
  return STYLES_SRC.slice(debut, ende > -1 ? ende : undefined);
})();

const classesDuJsx = () => {
  const out = new Set();
  const ajoute = (brut) => {
    for (const mot of String(brut || "").split(/[\s+]+/)) {
      const c = mot.replace(/[{}"'`()?:]/g, "").trim();
      if (c && !c.includes("$") && !c.includes(".")) out.add(c);
    }
  };
  for (const m of JSX.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
    if (m[1] != null) { ajoute(m[1]); continue; }
    for (const lit of String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)) ajoute(lit[1]);
  }
  return out;
};

describe("U4 écran ① · toute classe posée est DÉCLARÉE, et aucune règle n'est écrite pour rien", () => {
  it("le balayage voit bien l'écran — sinon il rendrait vert sur rien", () => {
    expect(JSX.length).toBeGreaterThan(4000);
    expect(classesDuJsx().size).toBeGreaterThan(15);
  });

  it("chaque classe `.kvb-*` du JSX existe dans la feuille de style", () => {
    const manquantes = [...classesDuJsx()]
      .filter((c) => c.startsWith("kvb")).filter((c) => !css.includes("." + c));
    expect(manquantes, `classes posées sans règle : ${manquantes.join(", ")}`).toEqual([]);
  });

  it("et réciproquement, aucune règle `.kvb-*` n'est morte", () => {
    const declarees = new Set();
    for (const m of css.matchAll(/\.(kvb[a-z0-9-]*[a-z0-9])\b/g)) declarees.add(m[1]);
    const posees = classesDuJsx();
    const mortes = [...declarees].filter((c) => !posees.has(c));
    expect(mortes, `règles sans écran : ${mortes.join(", ")}`).toEqual([]);
  });
});

describe("U4 écran ② · charte 4B — thème, téléphone, cibles, sombre", () => {
  it("aucune couleur écrite en dur dans le bloc de la livraison (point 1)", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur : ${hex.join(", ")}`).toEqual([]);
    expect(BLOC).toMatch(/\$\{C\.line\}/);
    expect(BLOC).toMatch(/\$\{C\.amber\}/);
  });

  it("aucun `!important` neuf (point 7)", () => {
    const sansCommentaires = BLOC.replace(/\/\*[\s\S]*?\*\//g, " ");
    expect(sansCommentaires.includes("!important"), "un !important neuf est entré").toBe(false);
  });

  it("aucune mise en forme posée dans le JSX — la forme vit dans la feuille", () => {
    const enDur = JSX.match(/style=\{\{[^}]*(width|height|fontSize|color)\s*:/g) || [];
    expect(enDur, `mise en forme dans le JSX : ${enDur.join(" | ")}`).toEqual([]);
  });

  it("UNE COLONNE sous 430 px, et les cibles font 44 px (points 3 et 6)", () => {
    expect(css).toMatch(/\.kvb-gitter\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    const m = css.match(/@media\(max-width:(\d+)px\)\{[^@]*?\.kvb-gitter\{grid-template-columns:1fr\}/);
    expect(m, "aucune media query ne replie la grille en une colonne").not.toBeNull();
    expect(Number(m[1])).toBe(430);
    expect(css).toMatch(/\.kvb-akt>button\{min-height:44px\}/);
    expect(css).toMatch(/\.kvb-tag\{[^}]*min-height:44px/);
    expect(css).toMatch(/\.kvb-wahl \.chip-pick\{min-height:44px\}/);
    // Une valeur longue se replie sans couper un mot en deux (13.09).
    expect(css).toMatch(/\.kvb-wert\{[^}]*overflow-wrap:break-word/);
    expect(css).not.toMatch(/\.kvb-wert\{[^}]*overflow-wrap:anywhere/);
  });

  it("le sombre est complet, pas partiel (point 10)", () => {
    for (const regle of [".kvb{", ".kvb-x,", ".kvb-hinweis{", ".kvb-liste li{"]) {
      expect(css.includes("[data-theme=dark] " + regle.split(/[{,]/)[0]),
        `« ${regle} » n'a pas d'état sombre`).toBe(true);
    }
    // L'encre claire vient de la liste COMMUNE, sans un hex de plus.
    expect(css).toMatch(/\[data-theme=dark\] \.kvb,\[data-theme=dark\] \.kvb-titel/);
  });

  it("le statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton (point 6)", () => {
    expect(JSX).toMatch(/"wchip " \+ \(konflikt\.freigegeben \? "green" : "amber"\)/);
    expect(JSX).not.toMatch(/className="btn-prim green"/);
  });
});

describe("U4 écran ③ · cinq langues, et aucun geste mort", () => {
  it("chaque `tt(\"…\")` de l'écran existe dans les cinq langues", () => {
    const manquantes = [];
    for (const m of JSX.matchAll(/\btt\(\s*"((?:[^"\\]|\\.)*)"/g)) {
      const cle = JSON.parse('"' + m[1] + '"');
      if (!/[A-Za-zÀ-ž]/.test(cle)) continue;
      for (const lg of LANGUES) if (auto[lg][cle] == null) manquantes.push(lg + " · " + cle);
    }
    expect(manquantes, `sans traduction : ${manquantes.join(" | ")}`).toEqual([]);
  });

  it("les libellés du gabarit et les motifs des manques aussi", () => {
    const G = kontrolleGabarit();
    const textes = new Set();
    for (const k of G.kopf) textes.add(k.label);
    for (const a of G.abschnitte) {
      if (a.titel && !/^\d\./.test(a.titel)) textes.add(a.titel);
      if (a.text) textes.add(a.text);
      for (const f of (a.felder || [])) textes.add(f.label);
      for (const c of (a.spalten || [])) textes.add(c.label);
    }
    for (const u of G.unterschriften) textes.add(u.label);
    for (const m of vorbereitung().entwurf.zuErgaenzen) { textes.add(m.label); textes.add(m.grund); }
    const manquantes = [];
    for (const t of textes) {
      for (const lg of LANGUES) if (auto[lg][t] == null) manquantes.push(lg + " · " + t);
    }
    expect(manquantes, `sans traduction : ${manquantes.join(" | ")}`).toEqual([]);
  });

  it("les neuf titres de section RESTENT allemands : un formulaire ne se traduit pas", () => {
    // Ils commencent par leur numéro, et `tt()` ne les rencontre jamais comme
    // littéral : c'est voulu. Les traduire ferait un AUTRE document que celui
    // que le QM approuvera.
    for (const t of KONTROLLE_ABSCHNITT_TITEL) {
      for (const lg of LANGUES) expect(auto[lg][t], `« ${t} » a été traduit`).toBeUndefined();
    }
  });

  it("aucun bouton sans geste, aucun lien mort", () => {
    for (const balise of JSX.match(/<button\b[^>]*>/g) || []) {
      expect(balise.includes("onClick"), `bouton sans geste : ${balise}`).toBe(true);
    }
    expect(JSX).not.toMatch(/href="#"/);
    expect(JSX).not.toMatch(/href=""/);
  });

  it("LE BOUTON existe, et il mène au brouillon — pas à une boîte qui dira non", () => {
    // Le geste de l'update 4 : « Depuis le chantier et depuis sa Schicht ;
    // génère un brouillon à la demande. » Il est ici, et il est branché.
    expect(JSX).toMatch(/data-testid="kvb-vorbereiten"[\s\S]{0,120}onClick=\{vorbereiten\}/);
    expect(JSX).toMatch(/await onVorbereiten\(entwurf, \{ gabarit, umfang: vorbereitung\.umfang \}\)/);
    // Et le refus est JUGÉ avant le clic : un bouton qui ouvre une question
    // dont la réponse est « non » fait perdre un geste (mesure du 24.09).
    expect(JSX).toMatch(/if \(vorbereitung\.refus\) \{ setRefusText/);
    // 30.09.2026 · Wortlaut 270 ④ : le bouton attend aussi la LECTURE de la
    // QM-Freigabe (une feuille tirée avant porterait un manque peut-être faux).
    expect(JSX).toMatch(/disabled=\{laeuft \|\| !!vorbereitung\.refus \|\| !freigabeGelesen\}/);
    // Les deux portées sont offertes, et le téléchargement n'apparaît que
    // lorsqu'il y a un document : un geste impossible n'est pas grisé, il
    // n'est pas là.
    expect(JSX).toMatch(/data-testid=\{"kvb-umfang-" \+ art\}/);
    expect(JSX).toMatch(/aktuellesDokument && onHerunterladen &&/);
  });

  it("aucun garde-fou `|| {}` ni `|| []` : un champ absent se lit, il ne se comble pas", () => {
    const sansCommentaires = JSX.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
    expect(sansCommentaires).not.toMatch(/\|\|\s*\{\}/);
    expect(sansCommentaires).not.toMatch(/\|\|\s*\[\]/);
    expect(sansCommentaires).not.toMatch(/\?\?\s*\[\]/);
  });
});
