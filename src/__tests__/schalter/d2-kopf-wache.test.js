// Bank K3-SCHALTER-D2 (#20 6500331232) : sous tables les vues de liste tiennent
// des TÊTES ; `speichern` (la quittance de LnwTab) ne doit jamais ranger une
// tête à la place de la fiche — le contenu (tabellen, felder) serait perdu.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../lib/dokument/ablage.js";
import { dokumentKopf } from "../../lib/dokument/koepfe.js";
import { normDokument } from "../../lib/dokument/objekt.js";
import { quittungSpeichern } from "../../lib/dokument/quittung.js";
import { kopfStattDokument } from "../../lib/dokument/kopfWache.js";

const BAUSTELLE = "28.09-04.10.26|0";
const anlegen = () => dokumentAblage.entwurfAnlegen({
  vorlage: "P-VORLAGE-D2", vorlageVersion: "V0.1 (erfunden)", akte: "AKTE-D2-1", baustelle: BAUSTELLE, sids: ["s-d2"],
  zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
  felder: { anr: { wert: "A-1" }, leistung_soll: { wert: "130 m ATWS", schicht: "plan" } },
  tabellen: { zeilen: [{ tag: "2026-09-28", menge: 130 }] },
  zuErgaenzen: [{ feld: "lnNr", label: "LN-Nummer", pflicht: true }],
  von: "Anna Muster",
});

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
});

describe("D2 · kopfWache (pur)", () => {
  const voll = normDokument({ id: "d1", felder: { anr: "A", leistung: "x" }, tabellen: { t: [1] } });
  it("une tête est reconnue, une fiche complète non", () => {
    expect(kopfStattDokument(normDokument(dokumentKopf(voll)), voll)).toBe(true);
    expect(kopfStattDokument(voll, voll)).toBe(false);
    expect(kopfStattDokument(normDokument({ id: "d1", felder: { anr: "A" }, tabellen: { t: [1] } }), voll)).toBe(true);
    expect(kopfStattDokument(voll, null)).toBe(false);
    const ohneInhalt = normDokument({ id: "d2", felder: { anr: "A" } });
    expect(kopfStattDokument(ohneInhalt, ohneInhalt)).toBe(false);
  });
});

describe("D2 · speichern refuse une tête", () => {
  it("la tête d'une fiche rangée est refusée, le magasin ne bouge pas", async () => {
    const r = await anlegen();
    expect(r.refus).toBeFalsy();
    const avant = (await sGet(DOKUMENTE_KEY, []))[0];
    const kopf = normDokument(dokumentKopf(avant));
    const nein = await dokumentAblage.speichern({ ...kopf, zuErgaenzen: [] }, { von: "Anna Muster" });
    expect(nein && nein.refus && nein.refus.code).toBe("nur_kopf");
    expect((await sGet(DOKUMENTE_KEY, []))[0]).toEqual(avant);
  });
  it("la quittance depuis une tête est refusée ; depuis la fiche complète elle passe et garde le contenu", async () => {
    await anlegen();
    const avant = (await sGet(DOKUMENTE_KEY, []))[0];
    const auftrag = { feld: "lnNr", label: "LN-Nummer", motiv: "liegt auf Papier vor", von: "Anna Muster" };
    const nein = await quittungSpeichern(dokumentAblage, normDokument(dokumentKopf(avant)), auftrag);
    expect(nein && nein.refus && nein.refus.code).toBe("nur_kopf");
    const ja = await quittungSpeichern(dokumentAblage, normDokument(avant), auftrag);
    expect(ja && ja.refus).toBeFalsy();
    const nach = (await sGet(DOKUMENTE_KEY, []))[0];
    expect(nach.tabellen).toEqual(avant.tabellen);
    expect(nach.felder.leistung_soll).toEqual(avant.felder.leistung_soll);
  });
});
