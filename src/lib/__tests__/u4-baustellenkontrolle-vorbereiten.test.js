// ============================================================
//  Wortlaut 234 : « Art der Arbeit » du Schicht-Detail sert à la Baustellenkontrolle, et ce banc le lit dans la préparation.
//  BANC UPDATE 4 · PREMIER ÉTAGE (UNITÉ) — CE QU'UNE KONTROLLE PRÉPARÉE
//  CONTIENT, ET SURTOUT CE QU'ELLE NE CONTIENT PAS.
//  29.09.2026, mission C3 (Wortlaut 219, update 4 ; version : clause 223 n°30).
//
//  CE BANC NE JOUE QUE DES FONCTIONS PURES : `lib/kontrolle.js` n'a ni magasin,
//  ni horloge, ni React. Le second étage (chaîne) vit dans
//  `modules/projekte/__tests__/u4-die-kette-der-baustellenkontrolle.test.js` :
//  il passe par la VRAIE porte `dokumentAblage`, tire le PDF et le relit par
//  `pdfjs-dist`.
//
//  ============================================================
//  FIXTURES INVENTÉES, ET DITES TELLES.
//
//  « P-Baustelle Musterfeld », « P-Kunde Musterbahn », « P-Anna Muster »,
//  « P-SiPla 2026-77 », « A-9001 » : rien ne vient du classeur de la Dispo ni
//  des onze pièces D1 à D11, qui restent HORS DÉPÔT et portent des
//  coordonnées réelles. Le préfixe `P-` est celui des semis de vérification de
//  la maison, pour qu'aucune de ces valeurs ne puisse être prise pour une
//  donnée d'exploitation.
//
//  Ce qui est mesuré contre le RELEVÉ, lui, est réel : les neuf titres de
//  section, les dix-neuf champs et le conflit de version viennent de
//  `docs/UPDATES-13/D5-baustellenkontrolle-releve.md`, lu le 28.09 par
//  `pdfjs-dist` avec la position de chaque fragment.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import {
  KONTROLLE_VORLAGE_ID, KONTROLLE_VERSIONSKONFLIKT, KONTROLLE_INTERNE_VERSION,
  KONTROLLE_VERSION_OHNE_FREIGABE, KONTROLLE_ABSCHNITT_TITEL, KONTROLLE_NUR_BEMERKUNG,
  KONTROLLEUR_FELDER, KONTROLLE_UMFANG, UMFANG_SCHICHT, UMFANG_BESUCH,
  KONTROLLE_GRUENDE, kontrolleGabarit, kontrolleVorbereiten, kontrollierbareTage,
  versionsKonflikt, offiziellerExportPruefen, materialEbene, personEbene,
  schonVorbereitet, bemerkungFeld,
} from "../kontrolle.js";
import { dokumentFeld, feldText, offenePflicht, ZU_ERGAENZEN_TEXT } from "../dokument/objekt.js";

const ICI = path.dirname(fileURLToPath(import.meta.url));

// ------------------------------------------------------------
//  LE MONDE FABRIQUÉ. Trois jours sur un Kasten, deux personnes, deux lignes
//  de matériel, un Zusatz par jour.
// ------------------------------------------------------------
const MONTAG = new Date(2026, 8, 28).toISOString();       // lundi 28.09.2026

const tag = (extra) => ({
  uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "",
  kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", ...extra,
});

const person = (proTag) => ({ perDay: Array.from({ length: 7 }, (_, d) => proTag[d]
  || { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });

function welt({ eigentum = { massnahme: "josan" }, mitSipla = true, mitSakra = true } = {}) {
  return {
    tag: "P-KW40", monday: MONTAG,
    blocks: [{
      addr: "", rechnr: "",
      titles: ["P-Baustelle Musterfeld", "P-Baustelle Musterfeld", "P-Baustelle Musterfeld", "", "", "", ""],
      days: [
        tag({
          uhrzeit: "07:00-15:30", kunde: "P-Kunde Musterbahn", anr: "A-9001",
          tp: "P-Treffpunkt Nordtor", ap: "P-Herr Muster", sid: "s1-pkv-mo",
          z: {
            artDerArbeit: "P-Oberbauarbeiten",
            ...(mitSipla ? { sipla: "P-SiPla 2026-77" } : {}),
            eigentum,
            einweisung: { pflicht: true, status: "erfolgt" },
            hinweise: [{ text: "P-Enge Baustelle neben Gleis 2", kritisch: true }],
            kontakte: [{ art: "einweisung_sas", name: "P-Frau Beispiel", tel: "0170 0000000" }],
          },
        }),
        tag({
          uhrzeit: "07:00-15:30", kunde: "P-Kunde Musterbahn", anr: "A-9001", sid: "s1-pkv-di",
          z: { artDerArbeit: "P-Oberbauarbeiten", ...(mitSipla ? { sipla: "P-SiPla 2026-77" } : {}), eigentum },
        }),
        tag({
          uhrzeit: "21:00-05:00", kunde: "P-Kunde Musterbahn", anr: "A-9001", sid: "s1-pkv-mi",
          z: { artDerArbeit: "P-Nachtsperrung", ...(mitSipla ? { sipla: "P-SiPla 2026-77" } : {}), eigentum },
        }),
        tag({}), tag({}), tag({}), tag({}),
      ],
      pers: [
        person(mitSakra
          ? { 0: { funktion: "150 SA", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" },
            1: { funktion: "150 SA", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" },
            2: { funktion: "150 SA", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" } }
          : { 0: { funktion: "100 SI", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" } }),
        person({
          0: { funktion: "100 SI", gemeldet: "P-Bert Beispiel", abgerechnet: "", auto: "", zweitfunktion: "250 BAE" },
          1: { funktion: "100 SI", gemeldet: "P-Bert Beispiel", abgerechnet: "", auto: "" },
        }),
      ],
      mat: [
        { tag: 0, name: "P-ATWS Set", menge: "130", einheit: "m", status: "auf Baustelle", standort: "P-Baustelle" },
        { tag: 0, name: "P-Funkgerät", menge: "4", einheit: "St", status: "Ausgabe geplant", standort: "P-Lager" },
        { tag: 1, name: "P-Warnflaggen", menge: "6", einheit: "St", status: "teilweise erhalten", standort: "" },
        { tag: 5, name: "P-Nicht in der Portée", menge: "1", einheit: "St", status: "auf Baustelle", standort: "" },
      ],
    }],
  };
}

const SD = { mitarbeiter: [{ name: "P-Anna Muster", tel: "0171 1111111" }] };

const bereite = (extra = {}) => kontrolleVorbereiten({
  week: welt(), bi: 0, tage: [0], umfang: UMFANG_SCHICHT, sd: SD,
  akte: "AKTE-2026-0042", vorbereitetVon: "P-Dispo Muster", ...extra,
});

// ============================================================
describe("U4 ① · le gabarit porte les neuf sections aux titres EXACTS du relevé", () => {
  const G = kontrolleGabarit();

  it("les neuf titres, dans l'ordre, mot pour mot — faute du gabarit comprise", () => {
    const titres = G.abschnitte.filter((a) => a.titel && /^\d\./.test(a.titel)).map((a) => a.titel);
    expect(titres).toEqual([
      "1. IDENTIFIKATION DER BAUSTELLE UND DER KONTROLLE",
      "2. KONTROLLIERTE ANLAGE",
      "3. UMSETZUNG DER SICHERUNGSPLANUNG VOR ORT",
      "4. KONTROLLIERTE SICHERUNGSKRÄFTE UND QUALIFIKATIONEN",
      // `PERSOENLICHE` sans tréma et `AUSRÜTUNG` amputé : ce sont les fautes
      // DU GABARIT. Les corriger en silence ferait un autre formulaire.
      "5. PERSOENLICHE SCHUTZAUSRÜSTUNG (PSA) UND ERFORDERLICHE AUSRÜTUNG",
      "6. SICHERUNGSMAßNAHMEN DURCHGEFÜHRT",
      "7. BELEHRUNG / UNTERWEISUNG IM RAHMEN DER KONTROLLE",
      "8. ALLGEMEIN BEMERKUNGEN",
      "9. ABSCHLUSS UND UNTERSCHRIFTEN",
    ]);
    expect(titres).toEqual([...KONTROLLE_ABSCHNITT_TITEL]);
  });

  it("les sections 3 à 8 n'ont QU'UN champ `Bemerkung:` chacune, et il est distinct", () => {
    const felder = [];
    for (const nr of KONTROLLE_NUR_BEMERKUNG) {
      const a = G.abschnitte.find((x) => x.titel === KONTROLLE_ABSCHNITT_TITEL[nr - 1]);
      expect(a, `section ${nr} absente`).toBeTruthy();
      expect(a.felder.map((f) => f.label)).toEqual(["Bemerkung:"]);
      felder.push(a.felder[0].feld);
    }
    // Sept sections portent le MÊME libellé imprimé ; sept champs distincts,
    // sinon une remarque de la section 3 réapparaîtrait en section 8.
    expect(new Set(felder).size).toBe(felder.length);
    expect(felder).toEqual([3, 4, 5, 6, 7, 8].map(bemerkungFeld));
  });

  it("la section 1 porte ses huit champs et la section 2 ses trois, libellés du gabarit", () => {
    const s1 = G.abschnitte.find((a) => a.titel === KONTROLLE_ABSCHNITT_TITEL[0]);
    expect(s1.felder.map((f) => f.label)).toEqual([
      "Baustelle:", "Datum:", "Strecke von:", "nach:", "Ausführende Firma:",
      "Bauüberwacher:", "Sicherungsaufsicht (SA):", "Kontrolleur:",
    ]);
    const s2 = G.abschnitte.find((a) => a.titel === KONTROLLE_ABSCHNITT_TITEL[1]);
    expect(s2.felder.map((f) => f.label)).toEqual([
      "Art der Arbeiten:", "Besonderheiten der Baustelle:", "Bemerkung:",
    ]);
  });

  it("les deux zones de signature existent — et le gabarit ne porte AUCUNE case à cocher", () => {
    expect(G.unterschriften.map((u) => u.label))
      .toEqual(["Unterschrift Kontrolleur", "Unterschrift Sicherungsaufsicht"]);
    // Le relevé est formel : « Le document fait deux pages et ne porte aucune
    // case à cocher : ce sont des lignes soulignées. » Une section `kaesten`
    // inventerait des cases que la pièce n'a pas.
    expect(G.abschnitte.some((a) => a.art === "kaesten")).toBe(false);
  });

  it("les annexes de la maison se disent « nicht Teil der Vorlage » sur la feuille", () => {
    const anlagen = G.abschnitte.filter((a) => a.titel && a.titel.startsWith("Anlage"));
    expect(anlagen.length).toBe(4);
    for (const a of anlagen) expect(a.titel).toContain("(nicht Teil der Vorlage)");
  });
});

// ============================================================
describe("U4 ② · le conflit de version est MESURÉ, affiché, et il interdit la sortie officielle", () => {
  it("les quatre faits du relevé, tels qu'ils ont été lus", () => {
    expect(KONTROLLE_VERSIONSKONFLIKT.dateinameVersion).toBe("V3.1");
    expect(KONTROLLE_VERSIONSKONFLIKT.kopfVersion).toBe("2.0");
    expect(KONTROLLE_VERSIONSKONFLIKT.fussVersion).toBe("2.0");
    expect(KONTROLLE_VERSIONSKONFLIKT.kopfStand).toBe("01.06.2026");
    expect(KONTROLLE_VERSIONSKONFLIKT.fussStand).toBe("01.06.2026");
    expect(KONTROLLE_VERSIONSKONFLIKT.seiten).toBe(2);
    expect(KONTROLLE_VERSIONSKONFLIKT.aufBeidenSeitenGleich).toBe(true);
    expect(KONTROLLE_VERSIONSKONFLIKT.quelle).toBe("docs/UPDATES-13/D5-baustellenkontrolle-releve.md");
  });

  it("sans confirmation QM : la version affichée le DIT, elle ne se déguise pas en 3.1", () => {
    const k = versionsKonflikt(null);
    expect(k.freigabe).toBeNull();
    expect(k.freigegeben).toBe(false);
    expect(k.interneVersion).toBe(KONTROLLE_INTERNE_VERSION);
    expect(k.anzeige).toBe(KONTROLLE_VERSION_OHNE_FREIGABE);
    expect(k.anzeige).toContain("2.0");
    expect(k.anzeige).not.toContain("3.1");
    expect(kontrolleGabarit(null).version).toBe(KONTROLLE_VERSION_OHNE_FREIGABE);
  });

  it("l'export OFFICIEL est refusé — et le refus dit son motif, pas seulement « non »", () => {
    const nein = offiziellerExportPruefen(null);
    expect(nein.code).toBe("keine_qm_freigabe");
    expect(nein.text).toContain("QM-Freigabe");
    expect(nein.vorlage).toBe(KONTROLLE_VORLAGE_ID);
  });

  it("une confirmation qui porte une AUTRE version ne vaut pas confirmation", () => {
    const nein = offiziellerExportPruefen({ version: "3.1", am: "2026-09-29", von: "P-QM Muster" });
    expect(nein.code).toBe("falsche_freigabe");
    expect(nein.erwartet).toBe("2.0");
    expect(nein.erhalten).toBe("3.1");
    expect(versionsKonflikt({ version: "3.1" }).freigegeben).toBe(false);
  });

  it("avec la confirmation de la 2.0, la porte s'ouvre et la version cesse de porter sa réserve", () => {
    const f = { version: "2.0", am: "2026-09-29T08:00:00.000Z", von: "P-QM Muster" };
    expect(offiziellerExportPruefen(f)).toBeNull();
    expect(versionsKonflikt(f).anzeige).toBe("2.0");
    expect(kontrolleGabarit(f).version).toBe("2.0");
  });

  it("le conflit s'imprime SUR la feuille, il ne reste pas dans un écran", () => {
    const hinweis = kontrolleGabarit(null).abschnitte.find((a) => a.art === "hinweis");
    expect(hinweis.text).toContain("V3.1");
    expect(hinweis.text).toContain("2.0");
    expect(hinweis.text).toContain("01.06.2026");
  });
});

// ============================================================
describe("U4 ③ · les refus de la préparation, chacun avec son code", () => {
  it("une portée inconnue", () => {
    const r = kontrolleVorbereiten({ week: welt(), bi: 0, tage: [0], umfang: "P-nirgends" });
    expect(r.refus.code).toBe("unbekannter_umfang");
    expect(r.entwurf).toBeUndefined();
  });

  it("un Kasten qui n'existe pas", () => {
    expect(kontrolleVorbereiten({ week: welt(), bi: 7, tage: [0] }).refus.code).toBe("kein_kasten");
    expect(kontrolleVorbereiten({ week: null, bi: 0, tage: [0] }).refus.code).toBe("kein_kasten");
  });

  it("aucun jour choisi", () => {
    expect(kontrolleVorbereiten({ week: welt(), bi: 0, tage: [] }).refus.code).toBe("kein_tag");
    expect(kontrolleVorbereiten({ week: welt(), bi: 0, tage: [9, -1] }).refus.code).toBe("kein_tag");
  });

  it("« une Schicht » avec trois jours : c'est un BESUCH, et le refus le dit", () => {
    const r = kontrolleVorbereiten({ week: welt(), bi: 0, tage: [0, 1, 2], umfang: UMFANG_SCHICHT });
    expect(r.refus.code).toBe("schicht_ist_ein_tag");
    expect(r.refus.tage).toBe(3);
    // La même portée en BESUCH passe : le refus visait la contradiction, pas
    // les trois jours.
    expect(kontrolleVorbereiten({ week: welt(), bi: 0, tage: [0, 1, 2], umfang: UMFANG_BESUCH }).entwurf)
      .toBeTruthy();
  });

  it("les deux portées, et seulement elles", () => {
    expect([...KONTROLLE_UMFANG]).toEqual(["schicht", "besuch"]);
  });
});

// ============================================================
describe("U4 ④ · ce qui est PRÉREMPLI — identité, lieu, période, responsable connu", () => {
  const r = bereite();

  it("la préparation aboutit, et elle rattache au Kasten par la clé du Postfach", () => {
    expect(r.refus).toBeUndefined();
    expect(r.entwurf.vorlage).toBe(KONTROLLE_VORLAGE_ID);
    expect(r.entwurf.baustelle).toBe("P-KW40|0");
    expect(r.entwurf.akte).toBe("AKTE-2026-0042");
    // L'identité de la Schicht est PERSISTANTE (F1), jamais positionnelle.
    expect(r.entwurf.sids).toEqual(["s1-pkv-mo"]);
  });

  it("Baustelle, Datum et la période viennent du plan, avec leur couche", () => {
    const d = { felder: r.entwurf.felder };
    expect(dokumentFeld(d, "baustelle")).toMatchObject({
      bekannt: true, wert: "P-Baustelle Musterfeld", schicht: "plan",
    });
    expect(dokumentFeld(d, "datum")).toMatchObject({ bekannt: true, wert: "28.09.2026", schicht: "plan" });
    expect(dokumentFeld(d, "kontrollzeitraum").wert).toBe("28.09.2026");
    expect(dokumentFeld(d, "kalenderwoche").wert).toBe("P-KW40");
  });

  it("la Sicherungsaufsicht est PROPOSÉE depuis l'affectation, et sa source est nommée", () => {
    const f = dokumentFeld({ felder: r.entwurf.felder }, "sicherungsaufsicht");
    expect(f).toMatchObject({ bekannt: true, wert: "P-Anna Muster", schicht: "plan" });
    expect(f.herkunft).toBe("Einteilung im Wochenplan");
  });

  it("Art der Arbeiten, Besonderheiten, SiPla et l'état d'Einweisung viennent du Zusatz", () => {
    const d = { felder: r.entwurf.felder };
    expect(dokumentFeld(d, "art_der_arbeiten").wert).toBe("P-Oberbauarbeiten");
    expect(dokumentFeld(d, "besonderheiten").wert).toBe("P-Enge Baustelle neben Gleis 2");
    expect(dokumentFeld(d, "sipla").wert).toBe("P-SiPla 2026-77");
    expect(dokumentFeld(d, "einweisung_stand").wert).toBe("erfolgt");
  });

  it("« Vorbereitet von » dit qui a PRÉPARÉ — ce n'est pas le Kontrolleur", () => {
    const d = { felder: r.entwurf.felder };
    expect(dokumentFeld(d, "vorbereitet_von").wert).toBe("P-Dispo Muster");
    expect(dokumentFeld(d, "kontrolleur").bekannt).toBe(false);
  });
});

// ============================================================
describe("U4 ⑤ · ce qui reste À L'INSPECTEUR — et rien ne s'y glisse", () => {
  const r = bereite();

  it("aucun champ réservé n'a de valeur, et chacun s'imprime « zu ergänzen »", () => {
    const d = { felder: r.entwurf.felder, zuErgaenzen: r.entwurf.zuErgaenzen };
    for (const f of KONTROLLEUR_FELDER) {
      expect(dokumentFeld(d, f).bekannt, `« ${f} » a reçu une valeur`).toBe(false);
      expect(feldText(d, f)).toBe(ZU_ERGAENZEN_TEXT);
    }
  });

  it("les sept `Bemerkung:` sont vides : jamais « vorhanden », jamais « in Ordnung »", () => {
    const serialise = JSON.stringify(r.entwurf.felder);
    expect(serialise).not.toContain("vorhanden");
    expect(serialise).not.toContain("in Ordnung");
    expect(serialise).not.toContain("OK");
    for (const nr of [2, ...KONTROLLE_NUR_BEMERKUNG]) {
      expect(r.entwurf.felder[bemerkungFeld(nr)]).toBeUndefined();
    }
  });

  it("le Bauüberwacher reste VIDE : la question n'est pas tranchée, et le motif le dit", () => {
    const m = r.entwurf.zuErgaenzen.find((x) => x.feld === "bauueberwacher");
    expect(m).toBeTruthy();
    expect(m.grund).toBe(KONTROLLE_GRUENDE.bauueberwacher);
    // …et l'Ansprechpartner connu est NOMMÉ ailleurs, sans être promu.
    const ap = r.entwurf.tabellen.kontakte.find((k) => k.art === "Ansprechpartner");
    expect(ap.name).toBe("P-Herr Muster");
    expect(r.entwurf.felder.bauueberwacher).toBeUndefined();
  });

  it("Strecke von / nach n'ont pas de source : blanc, avec le motif, jamais un tiret", () => {
    for (const f of ["strecke_von", "strecke_nach"]) {
      const m = r.entwurf.zuErgaenzen.find((x) => x.feld === f);
      expect(m.grund).toBe(KONTROLLE_GRUENDE.strecke);
      expect(r.entwurf.felder[f]).toBeUndefined();
    }
  });

  it("chaque manque porte SON motif — un manque sans motif ne se corrige pas", () => {
    for (const m of r.entwurf.zuErgaenzen) {
      expect(m.grund, `« ${m.feld} » manque sans motif`).not.toBe("");
      expect(m.label, `« ${m.feld} » manque sans libellé`).not.toBe("");
    }
  });

  it("le seul manque OBLIGATOIRE ici est la confirmation QM — elle bloque la sortie", () => {
    expect(offenePflicht(r.entwurf).map((m) => m.feld)).toEqual(["qm_freigabe"]);
    // Avec la confirmation, il disparaît : la feuille peut sortir.
    const avec = bereite({ freigabe: { version: "2.0", am: "2026-09-29", von: "P-QM Muster" } });
    expect(offenePflicht(avec.entwurf)).toEqual([]);
    expect(avec.offiziell).toBeNull();
  });
});

// ============================================================
describe("U4 ⑥ · « Ausführende Firma » ne vaut JAMAIS Josan par défaut", () => {
  it("mesure de JOSAN : la firme est remplie, et la propriété est dite", () => {
    const r = bereite();
    expect(r.entwurf.felder.ausfuehrende_firma.wert).toBe("Josan GmbH");
    expect(r.entwurf.felder.massnahme_eigentum.wert).toBe("JOSAN");
  });

  it("mesure d'une autre entreprise SANS nom : blanc, avec le motif — pas « Josan »", () => {
    const r = kontrolleVorbereiten({
      week: welt({ eigentum: { massnahme: "fremd" } }), bi: 0, tage: [0], sd: SD,
    });
    expect(r.entwurf.felder.ausfuehrende_firma).toBeUndefined();
    expect(r.entwurf.felder.massnahme_eigentum.wert).toBe("Fremdfirma");
    expect(r.entwurf.zuErgaenzen.find((m) => m.feld === "ausfuehrende_firma").grund)
      .toBe(KONTROLLE_GRUENDE.firma_fremd);
    expect(JSON.stringify(r.entwurf.felder)).not.toContain("Josan");
  });

  it("propriété inconnue : blanc aussi — l'inconnu ne se montre pas comme un fait", () => {
    const r = kontrolleVorbereiten({
      week: welt({ eigentum: null }), bi: 0, tage: [0], sd: SD,
    });
    expect(r.entwurf.felder.ausfuehrende_firma).toBeUndefined();
    expect(r.entwurf.felder.massnahme_eigentum).toBeUndefined();
    expect(r.entwurf.zuErgaenzen.find((m) => m.feld === "ausfuehrende_firma").grund)
      .toBe(KONTROLLE_GRUENDE.firma_unbekannt);
  });

  it("une entreprise étrangère NOMMÉE entre telle quelle", () => {
    const r = kontrolleVorbereiten({
      week: welt({ eigentum: { massnahme: "fremd", firma: "P-Fremdbau GmbH" } }),
      bi: 0, tage: [0], sd: SD,
    });
    expect(r.entwurf.felder.ausfuehrende_firma.wert).toBe("P-Fremdbau GmbH");
  });
});

// ============================================================
describe("U4 ⑦ · les annexes distinguent le PLANIFIÉ du CONFIRMÉ, et n'inventent rien", () => {
  const r = kontrolleVorbereiten({ week: welt(), bi: 0, tage: [0, 1], umfang: UMFANG_BESUCH, sd: SD });

  it("le personnel planifié est listé avec sa couche, dans l'ordre des jours", () => {
    const p = r.entwurf.tabellen.personal;
    expect(p.length).toBe(4);            // 2 personnes × 2 jours
    expect(p[0]).toMatchObject({ name: "P-Anna Muster", funktion: "150 SA", datum: "28.09.2026" });
    expect(p[1]).toMatchObject({ name: "P-Bert Beispiel", zweitfunktion: "250 BAE" });
    for (const z of p) expect(["geplant", "bestätigt", "durchgeführt"]).toContain(z.ebene);
  });

  it("les qualifications restent INCONNUES tant que personne n'a lu le registre", () => {
    // `null` n'est pas `[]` : sans registre, chaque ligne sort « zu ergänzen »,
    // et surtout pas « keine » — ce serait affirmer une absence jamais mesurée.
    for (const z of r.entwurf.tabellen.personal) expect(z.qualifikationen).toBeNull();
    const avec = kontrolleVorbereiten({
      week: welt(), bi: 0, tage: [0], sd: SD,
      qualifikationen: { "P-Anna Muster": ["P-Sakra-Schein gültig"], "P-Bert Beispiel": [] },
    });
    const par = Object.fromEntries(avec.entwurf.tabellen.personal.map((z) => [z.name, z.qualifikationen]));
    expect(par["P-Anna Muster"]).toBe("P-Sakra-Schein gültig");
    // Une liste VIDE est un fait mesuré (« on a regardé, il n'y a rien ») et ne
    // se lit pas comme une absence de mesure.
    expect(par["P-Bert Beispiel"]).toBe("—");
  });

  it("le matériel porte sa couche quand elle est claire, et RIEN quand elle ne l'est pas", () => {
    const m = r.entwurf.tabellen.massnahmen;
    const parNom = Object.fromEntries(m.map((x) => [x.gegenstand, x]));
    expect(parNom["P-ATWS Set"].ebene).toBe("bestätigt");
    expect(parNom["P-Funkgerät"].ebene).toBe("geplant");
    // « teilweise erhalten » n'est ni l'un ni l'autre : la maison ne décide
    // pas à la place de l'inspecteur — mais le statut brut reste lisible.
    expect(parNom["P-Warnflaggen"].ebene).toBeNull();
    expect(parNom["P-Warnflaggen"].status).toBe("teilweise erhalten");
    // Une ligne hors portée n'entre pas.
    expect(parNom["P-Nicht in der Portée"]).toBeUndefined();
  });

  it("materialEbene et personEbene ne classent que ce qui est nommé", () => {
    expect(materialEbene("auf Baustelle")).toBe("bestätigt");
    expect(materialEbene("Ausgabe geplant")).toBe("geplant");
    expect(materialEbene("")).toBeNull();
    expect(materialEbene("nicht geliefert")).toBeNull();
    expect(personEbene({ durchgefuehrt: true })).toBe("durchgeführt");
    expect(personEbene({ zusagePflicht: true, unbestaetigt: true })).toBe("geplant");
    expect(personEbene({ zusagePflicht: true })).toBe("bestätigt");
    expect(personEbene(null)).toBeNull();
  });

  it("les trois annexes sont des LISTES, jamais `null` : on a toujours regardé", () => {
    for (const cle of ["personal", "massnahmen", "kontakte"]) {
      expect(Array.isArray(r.entwurf.tabellen[cle]), cle).toBe(true);
    }
    // …et une portée sans matériel rend `[]`, ce qui s'imprime « — » et non
    // « zu ergänzen » : la différence est le cœur de F2.
    const vide = kontrolleVorbereiten({ week: welt(), bi: 0, tage: [2], sd: SD });
    expect(vide.entwurf.tabellen.massnahmen).toEqual([]);
    expect(vide.entwurf.tabellen.massnahmen).not.toBeNull();
  });

  it("les contacts connus sont nommés : Einweisung, Ansprechpartner, Treffpunkt, téléphone du SA", () => {
    const arten = r.entwurf.tabellen.kontakte.map((k) => k.art);
    expect(arten).toContain("einweisung_sas");
    expect(arten).toContain("Ansprechpartner");
    expect(arten).toContain("Treffpunkt");
    const sa = r.entwurf.tabellen.kontakte.find((k) => k.art === "Sicherungsaufsicht");
    expect(sa).toMatchObject({ name: "P-Anna Muster", tel: "0171 1111111" });
  });
});

// ============================================================
describe("U4 ⑧ · la portée est CHOISIE et IMPRIMÉE", () => {
  it("une Schicht : un jour, une date connue", () => {
    const r = bereite();
    expect(r.umfang).toMatchObject({ art: "schicht", tage: [0], von: "28.09.2026", bis: "28.09.2026" });
    expect(r.entwurf.felder.umfang.wert).toBe("Eine Schicht");
    expect(r.entwurf.zeitraum).toMatchObject({ von: "2026-09-28", bis: "2026-09-28", umfang: "schicht" });
  });

  it("une visite : la période est imprimée, et le champ `Datum:` reste à l'inspecteur", () => {
    const r = kontrolleVorbereiten({ week: welt(), bi: 0, tage: [0, 2], umfang: UMFANG_BESUCH, sd: SD });
    expect(r.entwurf.felder.umfang.wert).toBe("Besuch über mehrere Schichten (2)");
    expect(r.entwurf.felder.kontrollzeitraum.wert).toBe("28.09.2026 – 30.09.2026");
    expect(r.entwurf.felder.datum).toBeUndefined();
    expect(r.entwurf.zuErgaenzen.find((m) => m.feld === "datum").grund)
      .toBe(KONTROLLE_GRUENDE.datum_besuch);
    // Les deux Schichten sont couvertes, par leurs identifiants persistants.
    expect(r.entwurf.sids).toEqual(["s1-pkv-mo", "s1-pkv-mi"]);
  });

  it("une visite sur deux jours aux travaux différents ÉNUMÈRE, elle ne fusionne pas", () => {
    const r = kontrolleVorbereiten({ week: welt(), bi: 0, tage: [0, 2], umfang: UMFANG_BESUCH, sd: SD });
    expect(r.entwurf.felder.art_der_arbeiten.wert).toBe("P-Oberbauarbeiten · P-Nachtsperrung");
  });
});

// ============================================================
describe("U4 ⑨ · SiPla absent, Sakra absent : « zu ergänzen », jamais un exemple", () => {
  it("sans SiPla à la Schicht, le champ sort « zu ergänzen » avec son motif", () => {
    const r = kontrolleVorbereiten({ week: welt({ mitSipla: false }), bi: 0, tage: [0], sd: SD });
    expect(r.entwurf.felder.sipla).toBeUndefined();
    expect(feldText({ felder: r.entwurf.felder }, "sipla")).toBe(ZU_ERGAENZEN_TEXT);
    expect(r.entwurf.zuErgaenzen.find((m) => m.feld === "sipla").grund).toBe(KONTROLLE_GRUENDE.sipla);
  });

  it("sans Sicherungsaufsicht affectée, le champ reste vide et le motif le dit", () => {
    const r = kontrolleVorbereiten({ week: welt({ mitSakra: false }), bi: 0, tage: [0], sd: SD });
    expect(r.entwurf.felder.sicherungsaufsicht).toBeUndefined();
    expect(r.entwurf.zuErgaenzen.find((m) => m.feld === "sicherungsaufsicht").grund)
      .toBe(KONTROLLE_GRUENDE.sakra_keine);
  });

  it("aucun champ ne porte une valeur d'exemple, un zéro ni une date déduite", () => {
    const r = kontrolleVorbereiten({ week: welt({ mitSipla: false, mitSakra: false }), bi: 0, tage: [0], sd: SD });
    for (const [nom, v] of Object.entries(r.entwurf.felder)) {
      expect(v.wert, `« ${nom} » vaut une chaîne vide`).not.toBe("");
      expect(v.wert, `« ${nom} » vaut zéro`).not.toBe(0);
      expect(["plan", "befund", "beleg"], `« ${nom} » sans couche`).toContain(v.schicht);
    }
  });
});

// ============================================================
describe("U4 ⑩ · les jours proposables, et « nouveau contrôle = nouvel acte »", () => {
  it("seuls les jours qui portent une Schicht sont proposés", () => {
    const t = kontrollierbareTage(welt(), 0);
    expect(t.map((x) => x.tag)).toEqual([0, 1, 2]);
    expect(t[0]).toMatchObject({ datum: "28.09.2026", uhrzeit: "07:00-15:30", sid: "s1-pkv-mo" });
    expect(t[0].name).toBe("P-Baustelle Musterfeld");
    expect(kontrollierbareTage(null, 0)).toEqual([]);
    expect(kontrollierbareTage(welt(), 9)).toEqual([]);
  });

  it("un contrôle déjà préparé sur la MÊME portée se retrouve — et n'empêche rien", () => {
    const alt = {
      id: "dok-p1", vorlage: KONTROLLE_VORLAGE_ID, baustelle: "P-KW40|0",
      version: 1, zustand: "Entwurf", zeitraum: { tage: [0] },
    };
    expect(schonVorbereitet([alt], { baustelle: "P-KW40|0", tage: [0] }).map((d) => d.id)).toEqual(["dok-p1"]);
    // Une autre portée, un autre Kasten, un autre gabarit : trois fois rien.
    expect(schonVorbereitet([alt], { baustelle: "P-KW40|0", tage: [1] })).toEqual([]);
    expect(schonVorbereitet([alt], { baustelle: "P-KW40|1", tage: [0] })).toEqual([]);
    expect(schonVorbereitet([{ ...alt, vorlage: "P-autre" }], { baustelle: "P-KW40|0", tage: [0] })).toEqual([]);
    expect(schonVorbereitet(null, { baustelle: "P-KW40|0", tage: [0] })).toEqual([]);
  });

  it("préparer deux fois ne réécrit rien : la fonction est pure et rend deux objets", () => {
    const a = bereite(), b = bereite();
    expect(a.entwurf).not.toBe(b.entwurf);
    expect(a.entwurf).toEqual(b.entwurf);
  });

  it("AUCUN contrôle ne naît d'une Schicht terminée — mesuré dans la SOURCE", () => {
    //  Update 4, mot pour mot : « Aucun contrôle effectué n'est créé
    //  automatiquement parce qu'une Schicht est terminée. »
    //  Une assertion sur le RÉSULTAT ne prouverait rien ici : un objet qui ne
    //  dit pas « durchgeführt » ne dit pas non plus qu'aucun déclencheur
    //  n'existe. Ce qui se mesure, c'est que le module ne connaît AUCUNE des
    //  portes par lesquelles une fin de Schicht se lit, et qu'il n'a ni
    //  horloge ni minuteur — donc rien qui puisse partir tout seul.
    const source = fs.readFileSync(path.join(ICI, "..", "kontrolle.js"), "utf8");
    const sansCommentaires = source
      .replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
    for (const porte of [
      "durchfuehrungStatus", "istLetzteSchicht", "abschlussPruefung", "bestaetigungsStand",
      "setInterval", "setTimeout", "new Date(", "Date.now",
    ]) {
      expect(sansCommentaires.includes(porte),
        `kontrolle.js touche « ${porte} » — un contrôle pourrait naître sans geste`).toBe(false);
    }
    // Et la seule façon d'obtenir un brouillon reste un APPEL : la fonction
    // n'écrit nulle part, elle REND. Aucune porte d'écriture n'est importée.
    expect(sansCommentaires).not.toMatch(/from\s+"\.\/(storage|verlauf|files)\.js"/);
    expect(sansCommentaires).not.toContain("dokumentAblage");
  });
});
