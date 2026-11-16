// ============================================================
//  LAUF 4 · GATE SWEEP · Q1 — LES RELANCES DU TANKBELEG ÉTAIENT « MONDE »
//  (05.11.2026).
//
//  Cinq gestes de `kraftstoffRepository.erinnern` tombaient en MONDE :
//  « aucun le dernier Tankbeleg « fehlt » de Camille Perrin (Anfrage nr 1)
//  au Leitstand » (03.12 recht-entzogen, 04.12 ohne-m2) et « aucun le dernier
//  Tankbeleg « fehlt » au Leitstand » (S09 du 04.12 : nr22-M07, nr7-M06).
//  L'app est juste ; trois défauts de banc et de fiche se suivaient :
//
//  ① LE MONDE. Les Freigaben de décembre (v3, « anfrage-freigeben » nr 19,
//     22, 23 le 03.12, nr 15, 16 le 04.12…) écrivent `nr: 22, maId: "m07"` ;
//     l'adaptateur de `annehmen` ne lisait que `anfrage: "nr 22"` et le
//     numéro dans `grund` : « le geste ne nomme pas la demande par son
//     numéro », aucune Freigabe, donc aucun Tankbeleg « fehlt » au 04.12.
//  ② L'ENTRÉE DE LA FICHE. Le Tankbeleg de l'Anfrage nr 1 (m03) est déposé
//     le 27.11 (« Beleg inférieur ») : le 03.12 et le 04.12, AUCUN Tankbeleg
//     de novembre n'est plus « fehlt ». La fiche nomme désormais, pour le
//     retrait du droit (`recht.entzugEingabe`) celui de nr 19 (m01, libéré le
//     03.12 à 09:36) et pour M2 (`ohne.CLOSED MONTH.eingabe`) celui de nr 16
//     (m12, libéré le 04.12 à 07:36).
//  ③ L'ADAPTATEUR DE LA RELANCE. Les gestes S09 nomment la demande par
//     `anfrage` et `mitarbeiter` : l'adaptateur ne lisait que la description
//     et `wer`, et ne retenait que les Belege « fehlt » — la relance REFUSÉE
//     (nr 7, Beleg déposé, « Beleg liegt bereits vor ») n'avait rien à juger.
//  ④ LE LECTEUR. `LESER.fuel` ne reconnaissait pas « M07 Kamil Nowak » et
//     rendait « 0 ligne » ; sa carte ne portait ni le numéro de la demande ni
//     le « 1× erinnert » du bouton ; et la carte ⛽ du Mitarbeiter (« Tankbeleg
//     fehlt », MeineAnfragen.jsx:470) se cherchait parmi les Urlaube et
//     Vorschüsse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
const { AUFRUFER } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
const { LESER } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");

const DREHBUCH = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch";
const akteur = { name: "Hakan Öz", drole: "kraftstoff" };
const ctx = (eingabe) => ({ akteur, tag: "2026-12-04", geste: { id: "banc-q1", eingabe }, tor: null });

/** Un Leitstand en miniature : la demande, sa transaction, son Beleg. */
const karte = (nr, maId, name, belegStatus, createdAt, grund = "") => ({
  a: { id: `a-${nr}`, nr, maId, name, maName: name, status: belegStatus ? "angenommen" : "eingereicht", grund, betragVorschlag: 250, createdAt },
  t: belegStatus ? { id: `t-${nr}`, anfrageId: `a-${nr}`, betrag: 250, createdAt } : null,
  b: belegStatus ? { id: `b-${nr}`, transaktionId: `t-${nr}`, status: belegStatus, betragGesendet: 250, createdAt } : null,
});
const weltSetzen = async (karten) => {
  await S.sSet(FUELREQ_KEY, {
    anfragen: karten.map((k) => k.a),
    transaktionen: karten.map((k) => k.t).filter(Boolean),
    belege: karten.map((k) => k.b).filter(Boolean),
    bewegungen: [], konten: [],
  });
};

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: akteur.name, drole: akteur.drole });
});

describe("LAUF 4 · Q1 · la relance du Tankbeleg vise la carte que le geste nomme", () => {
  it("① la Freigabe de décembre (`nr: 22, maId: \"m07\"`) trouve sa demande par son numéro", async () => {
    await weltSetzen([
      karte(19, "m01", "Jonas Weber", null, "2026-12-03T06:30:00.000Z"),
      karte(22, "m07", "Kamil Nowak", null, "2026-12-03T06:40:00.000Z"),
      karte(23, "m07", "Kamil Nowak", null, "2026-12-03T06:43:00.000Z"),
    ]);
    const eingabe = { nr: 22, maId: "m07", betrag: 250, notiz: "geprüft, Schicht bestätigt", betragFreigegeben: 250 };
    const r = await AUFRUFER["kraftstoffRepository.annehmen"](eingabe, ctx(eingabe));
    expect(r.unspielbar).toBeUndefined();
    expect(r.monde).toBeUndefined();
    expect(r.args[0].anfrageId).toBe("a-22");
    // et la forme de novembre tient toujours (numéro dans la désignation)
    await weltSetzen([karte("ohne-nr", "m03", "Camille Perrin", null, "2026-11-26T05:30:00.000Z", "Kraftstoff B01 · Anfrage 1 · Beleg inférieur")]);
    const nov = { anfrage: "nr 1", mitarbeiter: "M03", betragFreigegeben: 300 };
    const r1 = await AUFRUFER["kraftstoffRepository.annehmen"](nov, ctx(nov));
    expect(r1.args[0].anfrageId).toBe("a-ohne-nr");
  });

  it("③ S09 : `anfrage: \"nr 22\", mitarbeiter: \"M07 …\"` vise le Beleg de nr 22, pas le dernier « fehlt » venu", async () => {
    await weltSetzen([
      karte(22, "m07", "Kamil Nowak", "fehlt", "2026-12-03T08:42:00.000Z"),
      karte(16, "m12", "Ioana Dumitru", "fehlt", "2026-12-04T06:36:00.000Z"),
    ]);
    const eingabe = { anfrage: "nr 22", mitarbeiter: "M07 Kamil Nowak", betrag: "250,00 €", baustelle: "VT2609-B06 Nürnberg" };
    const r = await AUFRUFER["kraftstoffRepository.erinnern"](eingabe, ctx(eingabe));
    expect(r.monde).toBeUndefined();
    expect(r.args[0].belegId).toBe("b-22");
    const ok = await kraftstoffRepository.erinnern({ belegId: r.args[0].belegId });
    expect(ok.stufe).toBe(2);
  });

  it("③ S09 : la relance d'un Beleg DÉPOSÉ (nr 7, M06) se joue, et la porte la refuse « Beleg liegt bereits vor »", async () => {
    await weltSetzen([
      karte(7, "m06", "Andrei Popescu", "geprueft", "2026-12-01T05:30:00.000Z"),
      karte(22, "m07", "Kamil Nowak", "fehlt", "2026-12-03T08:42:00.000Z"),
    ]);
    const eingabe = { anfrage: "nr 7", mitarbeiter: "M06 Andrei Popescu", betrag: "350,00 €" };
    const r = await AUFRUFER["kraftstoffRepository.erinnern"](eingabe, ctx(eingabe));
    expect(r.monde).toBeUndefined();
    expect(r.args[0].belegId).toBe("b-7");
    await expect(kraftstoffRepository.erinnern({ belegId: r.args[0].belegId })).rejects.toThrow("Beleg liegt bereits vor");
  });

  it("② une description qui dit « fehlt » reste crue : le Beleg déposé de nr 1 n'est pas relancé", async () => {
    await weltSetzen([karte(1, "m03", "Camille Perrin", "eingereicht", "2026-11-27T05:30:00.000Z")]);
    const eingabe = { belegId: "{Tankbeleg fehlt de l'Anfrage nr 1 de Camille Perrin (m03), VT2609-B01 Frankfurt, 300 € libérés le 26.11}" };
    const r = await AUFRUFER["kraftstoffRepository.erinnern"](eingabe, ctx(eingabe));
    expect(r.monde).toMatch(/fehlt/);
  });

  it("② les essais du 03.12 et du 04.12 nomment un Tankbeleg encore « fehlt » ce jour-là", () => {
    const geste = (tag, id) => JSON.parse(readFileSync(`${DREHBUCH}/${tag}.kontrolle.json`, "utf8")).gesten.find((g) => g.id === id);
    const entzug = geste("2026-12-03", "2026-12-03|kraftstoff|recht-entzogen|kraftstoffRepository.erinnern#kontrolle");
    // B12 : les gestes engendrés désignent la personne par son RÔLE
    // (« Mitarbeiter <n> », n = le numéro de son compte). Le compte reste dans
    // la phrase, et c'est lui qui noue le Beleg à son Anfrage : l'essai juge
    // toujours la même chose, sur le même couple numéro d'Anfrage / compte.
    expect(entzug.eingabe.belegId).toMatch(/Anfrage nr 19 de Mitarbeiter 1 \(m01\)/);
    const m2 = geste("2026-12-04", "2026-12-04|kraftstoff|ohne-m2|kraftstoffRepository.erinnern#kontrolle");
    expect(m2.eingabe.belegId).toMatch(/Anfrage nr 16 de Mitarbeiter 12 \(m12\)/);
    // le passage du 26.11 garde celui de m03, libéré ce jour-là
    const pass = geste("2026-11-26", "2026-11-26|kraftstoff|passage|kraftstoffRepository.erinnern#kontrolle");
    expect(pass.eingabe.belegId).toMatch(/Anfrage nr 1 de Mitarbeiter 3 \(m03\)/);
  });

  it("④ le Leitstand relit l'homme nommé « M07 Kamil Nowak », et sa carte porte « 1× erinnert » après la relance", async () => {
    await weltSetzen([
      karte(22, "m07", "Kamil Nowak", "fehlt", "2026-12-03T08:42:00.000Z"),
      // une demande du semis de novembre : sans champ `nr`, le numéro est dans sa désignation
      { ...karte("semis-7", "m06", "Andrei Popescu", "geprueft", "2026-12-01T05:30:00.000Z", "Kraftstoff B02 · Anfrage 7 · OCR erroné") },
    ].map((k) => (k.a.nr === "semis-7" ? { ...k, a: { ...k.a, nr: undefined } } : k)));
    await kraftstoffRepository.erinnern({ belegId: "b-22" });
    const s22 = ctx({ anfrage: "nr 22", mitarbeiter: "M07 Kamil Nowak" });
    const r = await LESER.fuel({ profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff.beleg-erinnern", wert: "1× erinnert" }, s22);
    expect(r.gefunden).toBe(true);
    expect(r.felder.nr).toBe("nr 22");
    // « M07 Kamil Nowak » nomme l'homme, comme l'écran le montre
    const s09 = ctx({ anfrage: "nr 7", mitarbeiter: "M06 Andrei Popescu" });
    const r7 = await LESER.fuel({ profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff.beleg", wert: "nr 7 · geprüft" }, s09);
    expect(r7.gefunden).toBe(true);
    expect(r7.felder.nr).toBe("nr 7");
  });

  it("④ la carte ⛽ du Mitarbeiter montre « Tankbeleg fehlt » sur son compte", async () => {
    await weltSetzen([karte(22, "m07", "Kamil Nowak", "fehlt", "2026-12-03T08:42:00.000Z")]);
    const c = ctx({ anfrage: "nr 22", mitarbeiter: "M07 Kamil Nowak" });
    const r = await LESER["ma:antr"]({ profil: "mitarbeiter", schirm: "ma:antr", anker: "mitarbeiter-kraftstoff-beleg", wert: "Tankbeleg fehlt", konto: "p-vt2609-m07" }, c);
    expect(r.gefunden).toBe(true);
    expect(r.felder.beleg).toBe("Tankbeleg fehlt");
  });
});
