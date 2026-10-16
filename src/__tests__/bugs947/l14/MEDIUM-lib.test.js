// ============================================================
//  BUGS-947 / L14 — LES MEDIUM DE LA BIBLIOTHEQUE.
//
//  S040-5 — `verlaufFuerProbe` rapprochait les refs par sous-chaine, dans les
//    DEUX sens : avec refs ['A-9001'], les entrees de ref 'A-900' et de ref '1'
//    passaient toutes deux. La ligne « Verlauf » de l Audit-Probe se lisait
//    `gedeckt: true` alors qu aucune entree pertinente n existait. Les entrees
//    SANS date traversaient en plus la periode sans etre jugees.
//  S049-5 — `namenZuordnen` classait son rapport par le nom BRUT, la suite par
//    le nom NORMALISE : deux ecritures du meme nom inconnu faisaient deux
//    lignes, donc deux fiches creees, dont une orpheline.
//  S061-5 — les trois portes d ecriture des lecons prenaient `[]` pour un
//    magasin vide alors que la lecture etait TOMBEE : `lehreSchreiben`
//    remplacait toutes les lecons du depot par la seule qu on ecrivait.
//  S064-2 — `bereinigen` rapprochait les noms par sous-chaine : effacer « Ali »
//    emportait les notifications de « Alina Becker ».
//  S076-1 — `pflichtenQuellen` prenait « aujourd hui » en UTC : entre 00:00 et
//    02:00 a Berlin, une periode commencee HIER restait dans la file
//    d avant-depart.
//  S076-4 — la famille UNTERWEISUNG jugeait a l instant present tout en
//    annoncant le jour de la periode : une habilitation qui expire avant une
//    periode FUTURE se declarait valable pour elle.
//
//  DONNEES INVENTEES : « Max Muster », « Ali », « Alina Becker », « A-9001 ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { verlaufFuerProbe } from "../../../lib/audit/quellen.js";
import { namenZuordnen, alleNamenAufloesen } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { fichesEntfernen } from "../../../lib/fitElba/bereinigen.js";
import { pflichtenQuellen, DECKUNG } from "../../../lib/pflichten/deckung.js";
import { pflichtenFuer, PFLICHT_ART } from "../../../lib/pflichten/registre.js";

// ------------------------------------------------------------
describe("S040-5 — une ref n'en couvre plus une autre par sous-chaine", () => {
  const E = (ref, ts) => ({ id: "E-" + ref, ref, aktion: "x", ts });

  it("ni le prefixe ni le fragment ne passent", () => {
    const out = verlaufFuerProbe({
      eintraege: [E("A-9001", "2026-10-05"), E("A-900", "2026-10-05"), E("1", "2026-10-05")],
      refs: ["A-9001"],
    });
    expect(out.map((x) => x.ref), "seule la ref EXACTE compte").toEqual(["A-9001"]);
  });

  it("la ref composee « <cle>:<quoi> » de la maison compte encore", () => {
    const out = verlaufFuerProbe({
      eintraege: [E("SID-7:einweisung", "2026-10-05"), E("SID-77:einweisung", "2026-10-05")],
      refs: ["SID-7"],
    });
    expect(out.map((x) => x.ref)).toEqual(["SID-7:einweisung"]);
  });

  it("une entree SANS date ne traverse plus une periode demandee", () => {
    const sans = [{ id: "E-0", ref: "A-9001", aktion: "x" }];
    expect(verlaufFuerProbe({ eintraege: sans, refs: ["A-9001"],
      zeitraum: { von: "2026-10-01", bis: "2026-10-31" } }), "periode demandee").toEqual([]);
    expect(verlaufFuerProbe({ eintraege: sans, refs: ["A-9001"] }).length,
      "sans periode, tout compte — l en-tete le dit").toBe(1);
  });

  it("un registre non lu rend null, jamais une liste vide", () => {
    expect(verlaufFuerProbe({ eintraege: null, refs: ["A-9001"] })).toBeNull();
  });
});

// ------------------------------------------------------------
describe("S049-5 — deux ecritures du meme nom inconnu font UNE ligne", () => {
  const woche = () => ({
    monday: "2026-10-05",
    blocks: [{ pers: [{ perDay: [
      { gemeldet: "Max Muster" }, { gemeldet: "max  muster" },
    ] }] }],
  });

  it("le rapport ne compte qu'une ligne, et elle compte les deux cellules", () => {
    const b = namenZuordnen(woche(), []);
    const inconnus = b.filter((x) => x.art === "unbekannt");
    expect(inconnus.length, "une seule ligne a trancher").toBe(1);
    expect(inconnus[0].zellen, "et elle porte les deux cellules").toBe(2);
  });

  it("une seule fiche est creee, et aucune n'est orpheline", () => {
    const w = woche();
    let n = 0;
    const r = alleNamenAufloesen(w, [], () => `MA-NEU-${++n}`);
    expect(r.neueFiches.length, "une fiche pour un homme").toBe(1);
    const ids = new Set();
    for (const b of w.blocks) for (const p of b.pers) for (const x of p.perDay) if (x && x.maId) ids.add(x.maId);
    expect([...ids], "les deux cellules portent la MEME fiche").toEqual([r.neueFiches[0].id]);
    for (const f of r.neueFiches) {
      expect(ids.has(f.id), `la fiche ${f.id} est nommee par une cellule`).toBe(true);
    }
  });

  it("deux cellules DEJA tranchees sur deux fiches differentes restent deux lignes", () => {
    const w = { monday: "2026-10-05", blocks: [{ pers: [{ perDay: [
      { gemeldet: "Max Muster", maId: "MA-1" }, { gemeldet: "max  muster", maId: "MA-2" },
    ] }] }] };
    const b = namenZuordnen(w, []).filter((x) => x.art === "schon-entschieden");
    expect(b.map((x) => x.maId).sort(), "aucun identifiant n est perdu").toEqual(["MA-1", "MA-2"]);
  });
});

// ------------------------------------------------------------
describe("S064-2 — un nom contenu dans un autre ne l'emporte plus", () => {
  const base = () => ({
    stammdaten: { mitarbeiter: [{ id: "MA-1", name: "Ali" }, { id: "MA-2", name: "Alina Becker" }],
      austritte: { "MA-1": "2026-09-30" } },
    verwaltung: { maDokumente: [], maFunktionen: {} },
    notifv2: [
      { id: "N-1", text: "Ali hat den Beleg nachgereicht" },
      { id: "N-2", text: "Alina Becker hat Urlaub beantragt" },
      { id: "N-3", text: "Alinas Schicht wurde getauscht" },
    ],
  });

  const weg = (b) => fichesEntfernen(
    { verwaltung: b.verwaltung, stammdaten: b.stammdaten, notifv2: b.notifv2 },
    [{ id: "MA-1", name: "Ali" }]);

  it("les notifications de l'autre personne RESTENT", () => {
    const b = base();
    const r = weg(b);
    const restants = r.notifv2.map((x) => x.id);
    expect(restants, "« Alina Becker » et « Alinas » ne sont pas « Ali »")
      .toEqual(["N-2", "N-3"]);
  });

  it("la notification de la personne retiree part bien", () => {
    const b = base();
    const r = weg(b);
    expect(r.notifv2.find((x) => x.id === "N-1"), "le menage atteint toujours sa cible")
      .toBeUndefined();
    expect(r.zaehler.notifikationen).toBe(1);
  });
});

// ------------------------------------------------------------
describe("S076-1 — « avant l'affectation » se juge au jour de BERLIN", () => {
  const deckung = (von) => ([{
    pflicht: { id: "P-1", art: "dokument", objekt: { art: "person", name: "Max Muster", id: "MA-1" },
      umfang: { von, bis: von }, nachweisVerlangt: { typName: "Unterweisung" } },
    deckung: { ergebnis: DECKUNG.FEHLT },
  }]);

  it("une periode commencee HIER n'est plus dans la file a 00:30 a Berlin", () => {
    // 2026-10-07T22:30Z = 08.10.2026 00:30 a Berlin : le 07 est hier.
    const jetzt = new Date("2026-10-07T22:30:00.000Z");
    const r = pflichtenQuellen(deckung("2026-10-07"), { jetzt });
    expect(r.pflichtVorEinsatz, "hier n est plus « avant »").toEqual([]);
  });

  it("une periode d'aujourd'hui y reste", () => {
    const jetzt = new Date("2026-10-07T22:30:00.000Z");
    const r = pflichtenQuellen(deckung("2026-10-08"), { jetzt });
    expect(r.pflichtVorEinsatz.map((x) => x.tag)).toEqual(["2026-10-08"]);
  });

  it("une liste non lue rend null, jamais une liste vide", () => {
    expect(pflichtenQuellen(null).pflichtVorEinsatz).toBeNull();
  });
});

// ------------------------------------------------------------
describe("S076-4 — l'Unterweisung se juge au jour que la ligne ANNONCE", () => {
  const register = (zeitraum) => pflichtenFuer({
    objekt: { art: "person", id: "MA-1", name: "Max Muster" },
    zeitraum,
    arten: [PFLICHT_ART.UNTERWEISUNG],
    quellen: { unterweisungen: [{ id: "U-1", titel: "Sicherheitsunterweisung", ablaufAm: "2026-10-15" }] },
    jetzt: new Date("2026-10-01T09:00:00.000Z"),
  }).pflichten || [];

  const unterweisung = (liste) => liste.find((p) => p && p.art === PFLICHT_ART.UNTERWEISUNG) || null;

  it("une habilitation qui expire AVANT une periode future n'est plus valable pour elle", () => {
    const p = unterweisung(register({ von: "2026-11-01", bis: "2026-11-07" }));
    expect(p, "la ligne existe").toBeTruthy();
    expect(p.umfang.stichtag, "la ligne annonce le jour de la periode").toBe("2026-11-01");
    // Avant : jugee au 01.10, l habilitation du 15.10 se lisait « laeuft_ab »
    // (elle court encore, 14 jours) — valable pour une periode de NOVEMBRE.
    expect(p.nachweisVerlangt.stand, "et c est par CE jour qu elle se juge").toBe("abgelaufen");
    expect(p.nachweisVerlangt.tage, "17 jours APRES le 01.11").toBe(-17);
  });

  it("elle reste valable pour une periode ou elle court encore", () => {
    const p = unterweisung(register({ von: "2026-10-05", bis: "2026-10-11" }));
    expect(p.umfang.stichtag).toBe("2026-10-05");
    expect(p.nachweisVerlangt.stand, "le 15.10 est encore devant le 05.10").toBe("laeuft_ab");
  });

  it("sans periode demandee, le jour annonce est celui du releve", () => {
    const p = unterweisung(register(null));
    expect(p.umfang.stichtag).toBe("2026-10-01");
    expect(p.nachweisVerlangt.stand).toBe("laeuft_ab");
  });
});
