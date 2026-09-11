// ============================================================
//  11.09.2026 — LA DATE D'UN TANKBELEG DANS LE DOSSIER DE CHANTIER.
//
//  CE QUE MESURE CE BANC. `postfachStueckeBauen` (BaustellenPostfach.jsx)
//  forme la liste des pièces que le bouton « ⬇ Postfach herunterladen »
//  emporte, et dont la porte (`dokumentation/repository.js#postfachArchiv`)
//  tire l'inventaire « 000_Inhaltsverzeichnis.pdf ». Une colonne de cet
//  inventaire s'appelle « Datum ». Le banc prouve qu'elle est renseignée pour
//  un Tankbeleg, quel que soit le champ d'horodatage que la pièce porte.
//
//  POURQUOI IL EXISTE — LE MÊME DÉFAUT, DEUX FOIS DE SUITE.
//   · Le matin du 11.09, l'écran lisait `b.ts` sur la ligne rendue par
//     `postfachKraftstoff` (dateien/logic.js), qui ne rend pas de `ts` :
//     `undefined` sur chaque Tankbeleg, donc « — » dans la colonne. Rien ne
//     le signalait, parce que les lignes « Leistungsnachweis » de la même
//     liste, elles, portaient une date : la colonne n'était jamais vide sur
//     TOUTE la liste et échappait à l'avertissement de `tabelleAus`.
//   · Le correctif du matin est allé chercher l'horodatage à sa source, le
//     magasin `state:fuelreq` — et il y a lu `x.ts`, c'est-à-dire LE MÊME
//     CHAMP ABSENT, un cran plus loin. Un Beleg porte `createdAt`
//     (kraftstoff/repository.js : `belegEinreichen`, `belegFreigeben`,
//     `tankbelegDirektAnlegen`), jamais `ts`. Mesuré au navigateur le même
//     soir (rz-dok-lnb-postfach, staging, 17 h 36) : l'inventaire du Postfach
//     « VT2609-B01 Frankfurt » écrivait encore « Tankbeleg — M03 Camille
//     Perrin 300,00 € », le « — » étant la cellule Datum.
//
//  Les deux fois, la relecture du code a suffi à croire le défaut fermé.
//  Ce banc est ce qui manquait : il appelle la fonction, avec des Belege de
//  la forme EXACTE que le dépôt écrit, et lit la date rendue.
//
//  CE QU'IL NE PROUVE PAS : que le PDF affiche cette date. C'est la recette
//  d'écran `rz-dok-lnb-postfach` qui la relit DANS la pièce téléchargée — un
//  banc n'est pas un navigateur.
// ============================================================
import { describe, it, expect } from "vitest";

import { postfachStueckeBauen } from "../components/BaustellenPostfach.jsx";
import { tabelleAus, datumVon } from "../../dokumentation/logic.js";

/** Les colonnes de l'inventaire, copiées de `postfachVerzeichnis`
 *  (dokumentation/logic.js) : c'est par elles que la cellule Datum se rend. */
const VERZEICHNIS_SPALTEN = [["Nr.", "nr"], ["Datei", "datei"], ["Art", "art"],
  ["Datum", "datum", "datum"], ["Hinterlegt von", "wer"], ["Bemerkung", "notiz"]];

/** Les cellules de la ligne d'inventaire d'un stück, telles que le PDF les
 *  imprimera. `tabelleAus` met « — » dans toute cellule vide. */
function verzeichnisZeilen(stuecke) {
  return tabelleAus({
    titel: "Inhalt des Postfachs",
    spalten: VERZEICHNIS_SPALTEN,
    objekte: stuecke.map((s, i) => ({ ...s, nr: String(i + 1) })),
  }).block.zeilen;
}

/** Un Beleg tel que `belegEinreichen` l'écrit : un `createdAt`, pas de `ts`. */
const belegAusAnfrage = (id, createdAt) => ({
  id, transaktionId: "tx-" + id, dateiId: "file-" + id, dateien: ["file-" + id],
  belegBetrag: 300, betragGesendet: 300, ocrBetrag: null, ocrStatus: null,
  status: "eingereicht", createdAt, verbuchtDifferenz: 0, baustellen: [], kmStand: null,
});

/** Un Beleg tel que `tankbelegDirektAnlegen` l'écrit depuis le Postfach :
 *  `createdAt` aussi, plus l'Einsatzzeitraum `von`/`bis`. */
const belegDirekt = (id, createdAt, von) => ({
  id, transaktionId: null, direkt: true, quelle: "postfach",
  dateiId: "file-" + id, belegBetrag: 62.4, status: "eingereicht",
  createdAt, note: "Shell R-1", von, bis: von, erfasstVon: "LN-Management",
});

/** Ce que `postfachKraftstoff` rend à l'écran : ni `ts`, ni `datum`, ni
 *  `createdAt` — c'est toute l'origine du défaut. */
const zeileAusDemSchirm = (belegId, dateien) => ({
  belegId, dateiId: dateien[0], dateien,
  belegBetrag: 300, maName: "M03 Camille Perrin", note: "", fahrt: "", herkunft: "",
});

describe("① la ligne que l'écran reçoit ne porte AUCUNE date — c'est le magasin qui l'a", () => {
  it("`postfachKraftstoff` ne rend ni ts, ni datum, ni createdAt (la forme qui a piégé deux correctifs)", () => {
    const z = zeileAusDemSchirm("b1", ["f1"]);
    expect(z.ts).toBeUndefined();
    expect(z.datum).toBeUndefined();
    expect(z.createdAt).toBeUndefined();
  });

  it("un Beleg du magasin porte `createdAt` et jamais `ts`", () => {
    const b = belegAusAnfrage("b1", "2026-09-24T08:12:00.000Z");
    expect(b.ts).toBeUndefined();
    expect(b.createdAt).toBe("2026-09-24T08:12:00.000Z");
    expect(datumVon(b)).toBe("2026-09-24");
  });
});

describe("② la pièce « Tankbeleg » sort de la liste avec sa date", () => {
  const fuelreq = { belege: [belegAusAnfrage("b1", "2026-09-24T08:12:00.000Z")] };
  const kraftstoff = { belege: [zeileAusDemSchirm("b1", ["f1"])] };

  it("le stück porte le jour du Beleg, pas null", () => {
    const [s] = postfachStueckeBauen({ kraftstoff, fuelreq });
    expect(s.art).toBe("Tankbeleg");
    expect(s.datum).toBe("2026-09-24");
  });

  it("la cellule Datum de l'inventaire n'est plus un « — »", () => {
    const [zeile] = verzeichnisZeilen(postfachStueckeBauen({ kraftstoff, fuelreq }));
    //  Nr. · Datei · Art · Datum · Hinterlegt von · Bemerkung
    expect(zeile[2]).toBe("Tankbeleg");
    expect(zeile[3]).toBe("24.09.2026");
    expect(zeile[3]).not.toBe("—");
  });

  it("un Beleg déposé au Postfach (direkt) rend lui aussi sa date", () => {
    const s = postfachStueckeBauen({
      kraftstoff: { belege: [{ ...zeileAusDemSchirm("b2", ["f2"]), belegBetrag: 62.4 }] },
      fuelreq: { belege: [belegDirekt("b2", "2026-10-01T06:00:00.000Z", "2026-09-30")] },
    });
    expect(s[0].datum).toBe("2026-10-01");
  });

  it("les DEUX pièces d'un même Beleg (un ticket photographié puis scanné) portent la même date", () => {
    const s = postfachStueckeBauen({
      kraftstoff: { belege: [zeileAusDemSchirm("b1", ["f1", "f2"])] },
      fuelreq,
    });
    expect(s).toHaveLength(2);
    expect(s.map((x) => x.datum)).toEqual(["2026-09-24", "2026-09-24"]);
    expect(s[1].notiz).toContain("Teil 2/2");
  });

  it("un Beleg que le magasin ne porte plus rend « — », et ne fait pas tomber la liste", () => {
    const s = postfachStueckeBauen({ kraftstoff, fuelreq: { belege: [] } });
    expect(s[0].datum).toBeNull();
    expect(verzeichnisZeilen(s)[0][3]).toBe("—");
  });
});

describe("③ les deux autres familles de pièces gardent la date qu'elles avaient", () => {
  it("un Leistungsnachweis porte le jour de sa journée", () => {
    const s = postfachStueckeBauen({
      ln: { tage: [{ lnDatei: "f-ln", lnName: "LN-2026-09-24.pdf", dd: new Date(2026, 8, 24),
        d: 3, anr: "A-VT2609-9001", uhrzeit: "06:00-18:00", lnHerkunft: "LN-Management" }] },
    });
    expect(s[0].art).toBe("Leistungsnachweis");
    expect(s[0].datum).toBe("2026-09-24");
    expect(verzeichnisZeilen(s)[0][3]).toBe("24.09.2026");
  });

  it("une photo de chantier porte son `ts` — le champ que `fotoHinzufuegen` écrit vraiment", () => {
    const s = postfachStueckeBauen({
      fotos: [{ fileId: "f-foto", name: "Gleisbereich.jpg", ts: "2026-09-25T11:00:00.000Z",
        wer: "Einsatzleitung", note: "vorher" }] });
    expect(s[0].art).toBe("Baustellen-Foto");
    expect(verzeichnisZeilen(s)[0][3]).toBe("25.09.2026");
  });

  it("la liste garde son ordre : LN, puis Tankbelege, puis photos", () => {
    const s = postfachStueckeBauen({
      ln: { tage: [{ lnDatei: "f-ln", lnName: "LN.pdf", dd: new Date(2026, 8, 24), d: 3 }] },
      kraftstoff: { belege: [zeileAusDemSchirm("b1", ["f1"])] },
      fuelreq: { belege: [belegAusAnfrage("b1", "2026-09-24T08:12:00.000Z")] },
      fotos: [{ fileId: "f-foto", name: "Foto.jpg", ts: "2026-09-25T11:00:00.000Z" }],
    });
    expect(s.map((x) => x.art)).toEqual(["Leistungsnachweis", "Tankbeleg", "Baustellen-Foto"]);
  });

  it("aucune source : la liste est vide, elle ne jette pas", () => {
    expect(postfachStueckeBauen()).toEqual([]);
    expect(postfachStueckeBauen({ ln: null, kraftstoff: null, fuelreq: null, fotos: null })).toEqual([]);
  });
});

describe("④ le garde-fou de `tabelleAus` ne pouvait pas voir ce défaut", () => {
  it("une colonne Datum à moitié remplie n'est PAS signalée comme vide", () => {
    //  C'est la raison pour laquelle le défaut a vécu sans bruit : la ligne LN
    //  portait une date, donc la colonne n'était jamais vide sur toute la
    //  liste, et `leereSpalten` restait muette sur le « — » du Tankbeleg.
    const halb = tabelleAus({
      titel: "Inhalt des Postfachs", spalten: VERZEICHNIS_SPALTEN,
      objekte: [
        { nr: "1", datei: "LN.pdf", art: "Leistungsnachweis", datum: "2026-09-24" },
        { nr: "2", datei: "tank.png", art: "Tankbeleg", datum: null },
      ],
    });
    expect(halb.leereSpalten).not.toContain("Datum");
    expect(halb.block.zeilen[1][3]).toBe("—");
  });
});
