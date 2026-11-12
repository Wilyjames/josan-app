// ============================================================
//  F1 · 30.09.2026 — ON SIGNE DANS L'APP, ET TOUJOURS AUSSI SUR LE PAPIER
//  (Wortlaut 260).
//
//  CE QUE LE PROPRIÉTAIRE A DIT : « Oui, tous (Recommandé) » — Checkliste, Kontrolle
//  et LNW ; Einsatzleitung, SA, Lagerist et Sakra signent chacun depuis leur
//  compte, le client sur l'appareil de la Sakra — puis « mais on doit aussi
//  pouvoir signer sur la version papier ».
//
//  LE FAIT, mesuré sur e4e61812. L'app ne signait rien : « unterschrieben »
//  n'était atteignable que par une pièce de retour, et les zones du PDF
//  sortaient vides, toujours.
//
//  DEUX ÉTAGES.
//    UNITÉ  — le droit suit la ZONE (`darfZoneUnterschreiben`) : la SA de ces
//             Schichten sous son nom « abgerechnet als », un profil pour
//             l'Einsatzleitung et le Lagerist, le client sur l'appareil de la
//             Sakra ; le geste, le compte, le gel du contenu, la version neuve
//             vierge, et le chemin papier intact.
//    CHAÎNE — la vraie porte contre un serveur versionné (le vrai
//             storage.js) : trois personnes signent leurs trois zones, le
//             document passe « unterschrieben » ; le vrai moteur PDF dessine
//             les traits, pdf.js relit les noms ; l'écran rendu propose le pad
//             à qui a le droit et dit aux autres pourquoi.
//
//  RIEN N'EST FABRIQUÉ, et le banc le vérifie : sans trait, sans personne,
//  sans heure, une signature ne s'enregistre pas.
//
//  DONNÉES INVENTÉES : « Musterstrecke Nord-Ost », « Berta Muster ».
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../woche.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// L'arbre des modules se paie AVANT la montre (jspdf, pdf.js, les écrans).
await import("../dokument/ablage.js");
await import("../dokument/pdf.js");
await import("../../modules/dateien/components/DokumentAnsicht.jsx");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
vi.resetModules();

const U = await import("../dokument/unterschrift.js");
const O = await import("../dokument/objekt.js");
const C = await import("../checkliste.js");

/** Un vrai PNG de 1 × 1 : jsPDF le lit comme un trait. */
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const ANR = "A-MUSTER-60";

// ------------------------------------------------------------
//  LE MONDE : un chantier de deux jours, Auftrag de JOSAN.
//  Lundi : Anna Muster « gemeldet » en SA, Berta Muster « abgerechnet » —
//  c'est BERTA la personne de la ligne (Wortlaut 245). Mardi : Berta en SA.
//  Cem Muster, ARB, les deux jours ; Dora Muster en 302 SAS/BE le mardi.
// ------------------------------------------------------------
function wochen() {
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke Nord-Ost";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: ANR, z: { eigentum: { massnahme: "josan" } } };
  }
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p(), p()];
  b.pers[0].perDay[0] = { gemeldet: "Anna Muster", abgerechnet: "Berta Muster", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Berta Muster", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  b.pers[1].perDay[1] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  b.pers[2].perDay[1] = { gemeldet: "Dora Muster", funktion: "302 SAS/BE" };
  b.mat = [{ tag: 0, name: "FA Normal", artikelId: "std-fa-normal", menge: "600", einheit: "m" }];
  return [{ tag: "19.10-25.10.26", monday: new Date(2026, 9, 19).toISOString(), blocks: [b] }];
}
const grappe = (weeks) => ({ ...C.checklisteGrappen({ weeks })[0], nurAnr: ANR });
const bund = (weeks = wochen()) => C.postfachDerGruppe(weeks, grappe(weeks), null);
const entwurf = (akte = "AKTE-2026-0600") => C.checklisteEntwurf(bund(), { akte });
const dokument = (akte) => {
  const e = entwurf(akte);
  return O.neuesDokument({ id: "dok-260", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, anr: e.anr,
    baustelle: e.baustelle, zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
    jetzt: "2026-09-30T08:00:00.000Z" });
};
const ZONEN = () => U.zonenVon(C.checklisteGabarit(2026));
const zone = (id) => ZONEN().find((z) => z.id === id);
const EINS = () => bund().einsaetze;
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const LEITUNG = { name: "Egon Muster", maId: "ma-egon", drole: "einsatzleiter" };
const LAGER = { name: "Lina Muster", maId: "ma-lina", drole: "material" };

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

// ============================================================
describe("UNITÉ · Wortlaut 260 — chaque zone nomme sa personne", () => {
  it("la Checkliste porte trois zones signables : Einsatzleitung, SA, Lagerist", () => {
    expect(ZONEN().map((z) => [z.id, z.papier, z.recht && z.recht.art])).toEqual([
      ["einsatzleitung", false, "profil"], ["sa", false, "funktion"], ["lagerist", false, "profil"],
    ]);
    const papier = U.zonenVon({ unterschriften: [{ label: "Stempel" }] });
    expect(papier[0].papier, "une zone sans id se signe sur le papier").toBe(true);
  });

  it("les codes d'une ligne : sa fonction, sa Zweitfunktion, et les deux moitiés d'une combinaison", () => {
    expect([...U.codesDerZeile({ funktion: "150 SA" })]).toEqual(["150"]);
    expect([...U.codesDerZeile({ funktion: "200 ARB", zweitfunktion: "250 BE" })].sort()).toEqual(["200", "250"]);
    expect([...U.codesDerZeile({ funktion: "302 SAS/BE" })].sort(), "302 = 300 SAS + 250 BE").toEqual(["250", "300"]);
  });

  it("la zone SA : la SA de ces Schichten, sous le nom « abgerechnet als » — pas celle qu'on avait annoncée", () => {
    const d = dokument();
    expect(U.darfZoneUnterschreiben(zone("sa"), BERTA, d, EINS())).toBeNull();
    const anna = U.darfZoneUnterschreiben(zone("sa"), { name: "Anna Muster", drole: "mitarbeiter" }, d, EINS());
    expect(anna.code, "gemeldet, remplacée par l'abgerechnet : elle n'est pas la SA de la ligne").toBe("nicht_zustaendig");
    expect(anna.personen, "le refus dit QUI signe cette zone").toEqual(["Berta Muster"]);
    expect(U.darfZoneUnterschreiben(zone("sa"), { name: "Cem Muster", drole: "mitarbeiter" }, d, EINS()).code).toBe("nicht_zustaendig");
  });

  it("les zones de profil : l'Einsatzleitung et le Lagerist, chacun depuis son compte — jamais un autre profil", () => {
    const d = dokument();
    expect(U.darfZoneUnterschreiben(zone("einsatzleitung"), LEITUNG, d, EINS())).toBeNull();
    expect(U.darfZoneUnterschreiben(zone("lagerist"), LAGER, d, EINS())).toBeNull();
    expect(U.darfZoneUnterschreiben(zone("einsatzleitung"), { name: "Gisela Muster", drole: "chefin" }, d, EINS()).code)
      .toBe("nicht_zustaendig");
    expect(U.darfZoneUnterschreiben(zone("lagerist"), LEITUNG, d, EINS()).code).toBe("nicht_zustaendig");
  });

  it("la zone du client : sur l'appareil de la Sakra d'une Schicht, BÜP compris, et avec son nom", () => {
    const d = dokument();
    const kunde = { id: "kunde", label: "Kunde", recht: { art: U.RECHT_ART.KUNDE }, papier: false };
    expect(U.darfZoneUnterschreiben(kunde, BERTA, d, EINS(), { kundenName: "Herr Beispiel" })).toBeNull();
    expect(U.darfZoneUnterschreiben(kunde, BERTA, d, EINS()).code, "sans le nom du client").toBe("kunde_ohne_name");
    expect(U.darfZoneUnterschreiben(kunde, { name: "Cem Muster" }, d, EINS(), { kundenName: "X" }).code,
      "l'appareil d'un ARB n'est pas celui de la Sakra").toBe("nicht_zustaendig");
    const buep = [{ name: "Emil Muster", funktion: "325 BÜP", status: "" }];
    expect(U.darfZoneUnterschreiben(kunde, { name: "Emil Muster" }, d, buep, { kundenName: "X" }), "n°94 : le BÜP porte le Nachweis").toBeNull();
  });

  it("chaque refus nomme ce qui manque : personne, Pflicht, zone déjà signée, document clos, zone de papier", () => {
    const d = dokument();
    expect(U.darfZoneUnterschreiben(zone("sa"), null, d, EINS()).code).toBe("ohne_person");
    expect(U.darfZoneUnterschreiben(zone("sa"), BERTA, dokument(null), EINS()).code, "sans AKTE, la Pflicht est ouverte")
      .toBe("pflicht_vor_unterschrift");
    const signiert = U.unterschreiben(d, ZONEN(), { zone: "sa", person: BERTA, bild: STRICH, zeit: "2026-09-30T08:15:00.000Z", einsaetze: EINS() });
    expect(U.darfZoneUnterschreiben(zone("sa"), BERTA, signiert.dokument, EINS()).code).toBe("zone_schon_unterschrieben");
    expect(U.darfZoneUnterschreiben(zone("sa"), BERTA, { ...d, zustand: O.Z_ARCHIVIERT }, EINS()).code).toBe("nicht_mehr_unterschreibbar");
    expect(U.darfZoneUnterschreiben(U.zonenVon({ unterschriften: [{ label: "Stempel" }] })[0], BERTA, d, EINS()).code)
      .toBe("zone_nur_papier");
    for (const code of ["ohne_person", "pflicht_vor_unterschrift", "zone_schon_unterschrieben", "nicht_mehr_unterschreibbar", "zone_nur_papier"]) {
      expect(O.DOKUMENT_REFUS[code], code).toMatch(/\w{4,}/);
    }
  });
});

// ============================================================
describe("UNITÉ · Wortlaut 260 — le geste, le compte, le gel, et le papier", () => {
  const signe = (d, id, person, zeit, opt = {}) =>
    U.unterschreiben(d, ZONEN(), { zone: id, person, bild: STRICH, zeit, einsaetze: EINS(), ...opt });

  it("une zone signée porte le nom du compte, l'heure du geste et SON trait — et rien d'inventé", () => {
    const r = signe(dokument(), "sa", BERTA, "2026-09-30T08:15:00.000Z");
    expect(r.vollstaendig).toBe(false);
    // 01.10.2026 · concept LN digital §6.2 — L'ENTRÉE PORTE QUATRE CHAMPS DE
    // PLUS, et ce banc les exige à `null` ICI exprès : appelée SANS preuve
    // serveur (comme la route du palier 1 le fait), la fonction n'en FABRIQUE
    // aucune. Pas d'identifiant d'événement inventé — il changerait à chaque
    // essai et ruinerait l'idempotence qu'il est censé porter ; pas d'heure de
    // réception lue d'une horloge cachée (« bancs figés par la date ») ; pas
    // d'empreinte recalculée ; et `angaben` reste `null`, parce que seul le
    // client déclare des données. Le `toEqual` est GARDÉ, et pas relâché en
    // `toMatchObject` : c'est lui qui interdit un cinquième champ posé en
    // silence.
    expect(r.dokument.unterschriften).toEqual([{ zone: "sa", name: "Berta Muster", maId: "ma-berta",
      zeit: "2026-09-30T08:15:00.000Z", bild: STRICH, geraet: null, von: null,
      ereignisId: null, empfangAm: null, inhaltEmpreinte: null, angaben: null,
      // 01.10.2026 · L5 (§3.5) a nommé `modus` sur chaque signature
      // (`UNTERSCHRIFT_MODUS_KUNDE` dans le mode client) ; hors de ce mode il
      // vaut `null`. Le champ est NOMMÉ ici, pas toléré : rouge relevé par B1b.
      modus: null }]);
    expect(r.dokument.zustand, "une zone sur trois : l'état ne bouge pas").toBe(dokument().zustand);
    expect(U.unterschriftenStand(r.dokument, ZONEN())).toMatchObject({ gesamt: 3, unterschrieben: 1, offen: ["einsatzleitung", "lagerist"], vollstaendig: false });
  });

  it("sans trait ou sans heure, rien ne s'enregistre", () => {
    expect(U.unterschreiben(dokument(), ZONEN(), { zone: "sa", person: BERTA, bild: "", zeit: "2026-09-30T08:15:00.000Z", einsaetze: EINS() }).refus.code)
      .toBe("ohne_strich");
    expect(U.unterschreiben(dokument(), ZONEN(), { zone: "sa", person: BERTA, bild: STRICH, zeit: "", einsaetze: EINS() }).refus.code)
      .toBe("ohne_strich");
    expect(O.normDokument({ id: "x", vorlage: "v", unterschriften: [{ zone: "sa", name: "X", zeit: "t", bild: "kein-bild" }] }).unterschriften,
      "une entrée sans trait n'est pas une signature : elle ne se garde pas").toEqual([]);
  });

  it("la dernière zone signée : « unterschrieben », figé, et le Verlauf dit par quelle route", () => {
    let d = signe(dokument(), "sa", BERTA, "2026-09-30T08:15:00.000Z").dokument;
    d = signe(d, "einsatzleitung", LEITUNG, "2026-09-30T09:00:00.000Z").dokument;
    const r = signe(d, "lagerist", LAGER, "2026-09-30T09:30:00.000Z");
    expect(r.vollstaendig).toBe(true);
    expect(r.dokument.zustand).toBe(O.Z_UNTERSCHRIEBEN);
    expect(O.istEingefroren(r.dokument)).toBe(true);
    const schritt = r.dokument.verlauf[r.dokument.verlauf.length - 1];
    expect([schritt.nach, schritt.grund, schritt.wer]).toEqual([O.Z_UNTERSCHRIEBEN, "In der App von allen Zonen unterschrieben", "Lina Muster"]);
  });

  it("le client signe sous SON nom, et la fiche dit sur quel appareil et quel compte le tenait", () => {
    const zonen = [...ZONEN(), { id: "kunde", label: "Kunde", recht: { art: U.RECHT_ART.KUNDE }, papier: false }];
    const r = U.unterschreiben(dokument(), zonen, { zone: "kunde", person: BERTA, bild: STRICH, zeit: "2026-09-30T10:00:00.000Z",
      einsaetze: EINS(), kundenName: "Herr Beispiel" });
    expect(r.dokument.unterschriften[0]).toMatchObject({ zone: "kunde", name: "Herr Beispiel", maId: null,
      geraet: `${U.GERAET_DES_SAKRA} Berta Muster`, von: "Berta Muster" });
  });

  it("une signature atteste CE contenu : il ne se réécrit plus, et une version neuve repart vierge", () => {
    const d = signe(dokument(), "sa", BERTA, "2026-09-30T08:15:00.000Z").dokument;
    expect(O.inhaltGesperrt(d)).toBe(true);
    expect(O.feldSetzen(d, "akte", "AKTE-2026-0699", "beleg").refus.code).toBe("inhalt_unterschrieben");
    const v2 = O.neueVersion(d, { id: "dok-260-2", jetzt: "2026-09-30T11:00:00.000Z" }).dokument;
    expect(v2.unterschriften, "l'autre contenu n'a été signé par personne").toEqual([]);
    expect(d.unterschriften.length, "la version signée reste telle quelle").toBe(1);
  });

  it("LE PAPIER RESTE ENTIER : une fiche à moitié signée se complète par la pièce de retour", () => {
    let d = signe(dokument(), "sa", BERTA, "2026-09-30T08:15:00.000Z").dokument;
    d = O.zustandSetzen(d, O.Z_GESENDET, { jetzt: "2026-09-30T08:20:00.000Z" }).dokument;
    d = O.zustandSetzen(d, O.Z_ZURUECK, { jetzt: "2026-09-30T12:00:00.000Z" }).dokument;
    expect(O.uebergangPruefen(d.zustand, O.Z_UNTERSCHRIEBEN, d).code, "sans pièce, le geste manuel refuse encore")
      .toBe("keine_unterschrift_ohne_rueckgabe");
    d = O.rueckgabeHinterlegen(d, { dateiId: "file-scan-1", version: d.version, woche: "KW 43" }, { jetzt: "2026-09-30T12:05:00.000Z" }).dokument;
    const fertig = O.zustandSetzen(d, O.Z_UNTERSCHRIEBEN, { jetzt: "2026-09-30T12:06:00.000Z" }).dokument;
    expect(fertig.zustand).toBe(O.Z_UNTERSCHRIEBEN);
    expect(fertig.unterschriften.length, "la signature donnée dans l'app reste").toBe(1);
  });
});

// ============================================================
//  CHAÎNE — la vraie porte, le vrai moteur PDF, l'écran rendu.
// ============================================================
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return {
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    version: (key) => { const r = tisch.get(key); return r ? r.version : 0; },
  };
}

async function abgelegt() {
  const { dokumentAblage } = await import("../dokument/ablage.js");
  const CC = await import("../checkliste.js");
  const weeks = wochen();
  const e = CC.checklisteEntwurf(CC.postfachDerGruppe(weeks, { ...CC.checklisteGrappen({ weeks })[0], nurAnr: ANR }), { akte: "AKTE-2026-0600" });
  const r = await dokumentAblage.nachfuehren({ ...e, baustellen: ["19.10-25.10.26|0"], von: "Beispiel" });
  return { dokumentAblage, dok: r.dokument, gabarit: CC.checklisteGabarit(e.jahr), einsaetze: CC.postfachDerGruppe(weeks, { ...CC.checklisteGrappen({ weeks })[0], nurAnr: ANR }).einsaetze };
}

describe("CHAÎNE · Wortlaut 260 — trois personnes, trois zones, par la vraie porte", () => {
  it("chacun signe SA zone ; la dernière fait « unterschrieben » ; le plan qui bouge fait une version vierge", async () => {
    const W = welt();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-30T08:15:00.000Z"));
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const a = await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "sa", bild: STRICH, person: BERTA, einsaetze });
    expect([a.vollstaendig, a.dokument.unterschriften[0].zeit]).toEqual([false, "2026-09-30T08:15:00.000Z"]);
    vi.setSystemTime(new Date("2026-09-30T09:00:00.000Z"));
    await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "einsatzleitung", bild: STRICH, person: LEITUNG, einsaetze });
    const c = await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "lagerist", bild: STRICH, person: LAGER, einsaetze });
    expect(c.vollstaendig).toBe(true);
    const gespeichert = W.lies("state:dokumente").find((x) => x.id === dok.id);
    expect(gespeichert.zustand).toBe("unterschrieben");
    expect(gespeichert.unterschriften.map((u) => [u.zone, u.name])).toEqual([
      ["sa", "Berta Muster"], ["einsatzleitung", "Egon Muster"], ["lagerist", "Lina Muster"],
    ]);
    // Le plan bouge : une version NEUVE, vierge ; la signée ne change pas d'un octet.
    const weeks = wochen();
    weeks[0].blocks[0].mat.push({ tag: 1, name: "LA Abbau", menge: "2", einheit: "Stk" });
    const CC = await import("../checkliste.js");
    const e2 = CC.checklisteEntwurf(CC.postfachDerGruppe(weeks, { ...CC.checklisteGrappen({ weeks })[0], nurAnr: ANR }), { akte: "AKTE-2026-0600" });
    const v = await dokumentAblage.nachfuehren({ ...e2, baustellen: ["19.10-25.10.26|0"], von: "Beispiel" });
    expect(v.art).toBe("neue_version");
    expect(v.dokument.unterschriften).toEqual([]);
    expect(W.lies("state:dokumente").find((x) => x.id === dok.id)).toEqual(gespeichert);
  });

  it("la porte refuse la zone d'un autre, nomme qui la signe, et n'écrit rien", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const vorher = W.version("state:dokumente");
    const r = await dokumentAblage.unterschreiben(dok.id, gabarit,
      { zone: "sa", bild: STRICH, person: { name: "Gisela Muster", drole: "chefin" }, einsaetze });
    expect(r.refus.code).toBe("nicht_zustaendig");
    expect(r.refus.personen).toEqual(["Berta Muster"]);
    expect(W.version("state:dokumente"), "rien n'est écrit").toBe(vorher);
    const ohne = await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "sa", bild: "", person: BERTA, einsaetze });
    expect(ohne.refus.code, "sans trait, rien").toBe("ohne_strich");
  });

  it("le vrai moteur PDF dessine le trait signé et son nom ; pdf.js les relit ; une zone ouverte reste vide", async () => {
    welt();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-30T08:15:00.000Z"));
    vi.resetModules();
    const { dokumentAblage, dok, gabarit, einsaetze } = await abgelegt();
    const r = await dokumentAblage.unterschreiben(dok.id, gabarit, { zone: "sa", bild: STRICH, person: BERTA, einsaetze });
    const { messeDokumentPdf, dokumentPdfBytes } = await import("../dokument/pdf.js");
    const plan = await messeDokumentPdf(gabarit, r.dokument);
    expect(plan.ueberlaeufe).toEqual([]);
    const zonen = plan.unterschriften.map((u) => [u.label.split(" — ")[0], u.unterschrift && u.unterschrift.zeile]);
    expect(zonen).toEqual([
      ["Einsatzleitung", null],
      ["Sicherungsaufsicht (SA)", "Berta Muster · 30.09.2026, 10:15"],   // l'heure de Berlin
      ["Lagerist", null],
    ]);
    const bytes = await dokumentPdfBytes(gabarit, r.dokument);
    const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
    let text = "";
    for (let i = 1; i <= doc.numPages; i++) text += (await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n";
    // 02.10.2026 · Wortlaut 336 — la pièce sort sur l'ORIGINAL de la Checkliste.
    // La zone « SICHERUNGSAUFSICHT (SA) » y a trois lignes : le nom s'écrit sur
    // « Name », l'heure du geste sur « Datum / Ort », le trait sur
    // « Unterschrift ». Les deux textes sont donc deux écritures, à leur place.
    const { dokumentPdfAusgabe } = await import("../dokument/pdf.js");
    const a = await dokumentPdfAusgabe(gabarit, r.dokument);
    const geschrieben = Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort, g.text]));
    expect(geschrieben["unterschrift.sa.name"]).toBe("Berta Muster");
    expect(geschrieben["unterschrift.sa.datum"]).toBe("30.09.2026, 10:15");
    expect(geschrieben["unterschrift.sa.bild"], "le trait de la personne est posé").toBe("(Unterschrift)");
    expect(Object.keys(geschrieben).filter((k) => /^unterschrift\.(einsatzleitung|lagerist)\./.test(k)),
      "les deux autres zones restent vides").toEqual([]);
    expect(text).toContain("Berta Muster");
    expect(text).toContain("30.09.2026, 10:15");
    expect(/Egon Muster|Lina Muster/.test(text), "personne n'a signé les deux autres zones : rien n'y est écrit").toBe(false);
  });
});

describe("CHAÎNE · Wortlaut 260 — l'écran propose le pad à qui a le droit, et dit aux autres pourquoi", () => {
  const rendre = (el) => renderToStaticMarkup(el).replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

  it("la SA voit « In der App unterschreiben » sur SA zone, et le motif sur les deux autres", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const d = dokument();
    const html = rendre(createElement(DokumentAnsicht, {
      dokument: d, gabarit: C.checklisteGabarit(2026),
      onUnterschreiben: async () => null,
      unterschriftPruefen: (z, o) => U.darfZoneUnterschreiben(z, BERTA, d, EINS(), o),
    }));
    expect(html).toContain('data-anker="dokument.unterschriften"');
    expect((html.match(/data-anker="dokument.unterschrift-oeffnen"/g) || []).length, "UN pad : la zone SA").toBe(1);
    expect(html).toContain("Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft.");
    expect(html).toContain("Auch auf dem Papier: das PDF drucken, von Hand unterschreiben und unten als unterschriebene Rückgabe hinterlegen.");
  });

  it("une fiche à moitié signée le dit dans sa pastille, montre le trait et qui l'a posé", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const d = U.unterschreiben(dokument(), ZONEN(), { zone: "sa", person: BERTA, bild: STRICH, zeit: "2026-09-30T08:15:00.000Z", einsaetze: EINS() }).dokument;
    const html = rendre(createElement(DokumentAnsicht, { dokument: d, gabarit: C.checklisteGabarit(2026) }));
    expect(html).toMatch(/data-testid="dka-teilweise">1 \/ 3 unterschrieben</);
    expect(html).toContain(`src="${STRICH}"`);
    expect(html).toContain("Berta Muster · 30.09.2026, 10:15");
    expect(html, "sans hôte qui écrit, aucun pad : aucun bouton mort").not.toContain("dokument.unterschrift-oeffnen");
  });
});
