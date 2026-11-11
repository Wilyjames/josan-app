// ============================================================
//  l-revue-b (11.11.2026) · n°43 — UNE LIGNE SIGNÉE APRÈS LE GEL NE FIGE PAS
//  LE DOCUMENT UNE SECONDE FOIS.
//
//  CE QUI A ÉTÉ MESURÉ (sonde pure, `unterschreiben` seul). Un LNW « zurück
//  erhalten », une zone du total (le Vorgesetzter) et deux zones de LIGNE
//  (Wortlaut 510, la case « Unterschrift Mitarbeiter » du FWD/FSG) :
//   ① le chef signe → `vollstaendig: true`, zustand « unterschrieben », UNE
//     étape au Verlauf : « zurück erhalten → unterschrieben · Chef C » ;
//   ② Anna signe SA LIGNE le lendemain (ce que S057-5 a rouvert exprès : « un
//     document signé n'est fermé QUE pour les zones du total ») → une SECONDE
//     étape : « unterschrieben → unterschrieben · Anna Muster · In der App von
//     allen Zonen unterschrieben », datée du 12.
//
//  POURQUOI C'EST UN DÉFAUT, ET PAS UN DÉTAIL.
//  · `DOKUMENT_UEBERGAENGE[Z_UNTERSCHRIEBEN]` ne contient QUE Z_ARCHIVIERT :
//    `zustandPruefen` refuserait ce pas (`kein_uebergang`). La fonction pure
//    l'écrit sans passer par là.
//  · Le Verlauf est ce que la maison lit pour savoir QUI a figé la feuille et
//    QUAND. L'étape de trop le dit faux : elle nomme le salarié de la ligne,
//    au jour de SA signature, avec le motif « toutes les zones signées » — et
//    chaque ligne signée plus tard en ajoute une.
//  Le geste lui-même, lui, se range : la ligne EST signée (banc ②).
// ============================================================
import { describe, it, expect } from "vitest";
import { zonenVon, unterschreiben } from "../unterschrift.js";
import { normDokument, DOKUMENT_UEBERGAENGE, Z_ZURUECK, Z_UNTERSCHRIEBEN } from "../objekt.js";

const GAB = {
  id: "banc-gab",
  unterschriften: [{ id: "chef", label: "Vorgesetzter", art: "zone", recht: { art: "profil", drolen: ["einsatzleiter"] } }],
  abschnitte: [{ art: "tabelle", tabelle: "personal", spalten: [
    { feld: "name", label: "Name" },
    { feld: "sig", label: "Meine Angaben sind vollständig und richtig\nUnterschrift Mitarbeiter", papierpflicht: "mitarbeiter" },
  ] }],
};
const dok = (ueber = {}) => normDokument({
  id: "d1", vorlage: "lnw-x", version: 2, zustand: Z_ZURUECK,
  tabellen: { personal: [{ name: "Anna Muster" }, { name: "Bert Beispiel" }] },
  rueckgabe: { dateiId: "f1" }, ...ueber,
});
const CHEF = { name: "Chef C", drole: "einsatzleiter" };
const strich = (s) => `data:image/png;base64,${s}`;

/** Le chef signe : le document se fige, une étape au Verlauf. */
function gefroren() {
  const d = dok();
  const z = zonenVon(GAB, d);
  const r = unterschreiben(d, z, { zone: "chef", person: CHEF, bild: strich("AA"), zeit: "2026-11-11T10:00:00.000Z", ereignisId: "e1" });
  expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
  return { z, r };
}

describe("n°43 · une ligne signée après le gel ne fige pas une seconde fois", () => {
  it("① le Verlauf garde UNE seule étape « unterschrieben », celle de qui a vraiment fermé", () => {
    const { z, r } = gefroren();
    const r2 = unterschreiben(r.dokument, z, {
      zone: "zeile:personal:0", person: { name: "Anna Muster" },
      bild: strich("BB"), zeit: "2026-11-12T08:30:00.000Z", ereignisId: "e2",
    });
    expect(r2.refus, JSON.stringify(r2.refus)).toBeUndefined();
    const schritte = r2.dokument.verlauf.filter((s) => s.nach === Z_UNTERSCHRIEBEN);
    expect(schritte).toHaveLength(1);
    expect(schritte[0].von).toBe(Z_ZURUECK);
    expect(schritte[0].wer).toBe("Chef C");
    expect(schritte[0].am).toBe("2026-11-11T10:00:00.000Z");
    expect(r2.dokument.zustand).toBe(Z_UNTERSCHRIEBEN);
  });

  it("② la signature de la ligne est bien rangée (le refus de l'étape n'avale pas le geste)", () => {
    const { z, r } = gefroren();
    const r2 = unterschreiben(r.dokument, z, {
      zone: "zeile:personal:0", person: { name: "Anna Muster" },
      bild: strich("BB"), zeit: "2026-11-12T08:30:00.000Z", ereignisId: "e2",
    });
    expect(r2.dokument.unterschriften.map((u) => u.zone)).toEqual(["chef", "zeile:personal:0"]);
    const u = r2.dokument.unterschriften[1];
    expect(u.name).toBe("Anna Muster");
    expect(u.zeit).toBe("2026-11-12T08:30:00.000Z");
    expect(u.bild).toBe(strich("BB"));
    expect(r2.vollstaendig).toBe(true);   // le total digital l'est, et le reste
  });

  it("③ aucune porte n'accorderait ce pas : unterschrieben ne mène qu'à archiviert", () => {
    expect(DOKUMENT_UEBERGAENGE[Z_UNTERSCHRIEBEN]).not.toContain(Z_UNTERSCHRIEBEN);
  });

  it("④ la fermeture normale écrit toujours SON étape", () => {
    const { r } = gefroren();
    expect(r.vollstaendig).toBe(true);
    expect(r.dokument.zustand).toBe(Z_UNTERSCHRIEBEN);
    const schritte = r.dokument.verlauf.filter((s) => s.nach === Z_UNTERSCHRIEBEN);
    expect(schritte).toHaveLength(1);
    expect(schritte[0]).toMatchObject({ von: Z_ZURUECK, wer: "Chef C", am: "2026-11-11T10:00:00.000Z" });
  });

  it("⑤ un document figé par le PAPIER : la ligne se signe, et rien ne se dit complet", () => {
    // Route du papier (Wortlaut 260 : « le papier reste un chemin entier ») :
    // la feuille est revenue signée à la main, le document est « unterschrieben »
    // SANS une seule signature dans l'app. La ligne reste signable (S057-5),
    // mais le total digital n'est pas atteint — donc aucune étape, et surtout
    // pas « von allen Zonen unterschrieben ».
    const d = dok({ zustand: Z_UNTERSCHRIEBEN });
    const z = zonenVon(GAB, d);
    const r = unterschreiben(d, z, {
      zone: "zeile:personal:1", person: { name: "Bert Beispiel" },
      bild: strich("CC"), zeit: "2026-11-13T09:00:00.000Z", ereignisId: "e3",
    });
    expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
    expect(r.vollstaendig).toBe(false);
    expect(r.dokument.verlauf.filter((s) => s.nach === Z_UNTERSCHRIEBEN)).toHaveLength(0);
    expect(r.dokument.unterschriften.map((u) => u.zone)).toEqual(["zeile:personal:1"]);
  });
});
