// ============================================================
//  T44 · 42 PN-18 — LE BANDEAU DES NACHTRÄGE SUIT LA PÉRIODE CHOISIE.
//
//  `NachtragErloesStreifen` sommait TOUS les Nachträge genehmigt/abgerechnet,
//  sans période, et il était monté sans props (StatistikBereich.jsx:922 et
//  :1307). L'écran le disait en bas, donc il ne mentait pas ; mais à côté de
//  colonnes qui suivent la période, le chiffre se lit comme celui de la
//  période. DEUX PÉRIODES VOISINES DONNAIENT LE MÊME TOTAL : c'est le point,
//  et c'est ce que le cas ② mesure.
//
//   ① AUS par défaut : la garde est fermée.
//   ② AUS : tous les Zeiträume — deux périodes voisines donnent le MÊME total
//     (le défaut d'aujourd'hui, figé comme témoin).
//   ③ AN : deux périodes voisines donnent DEUX sommes.
//   ④ la date qui fait foi est celle de l'ACCORD, pas celle de la saisie.
//   ⑤ sans verlauf lisible, la saisie tient lieu de date : un Nachtrag ancien
//     n'est pas jeté hors de toute période.
//   ⑥ les statuts : seuls genehmigt et abgerechnet comptent, dans les deux cas.
//   ⑦ l'écran : le montage passe la période, et la phrase du bas dit la vérité
//     dans les deux cas.
//  MONDE INVENTÉ : aucun montant réel, aucun client réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inPeriode } from "../../modules/statistik/logic.js";
import { nachtraegeFuerStreifen, nachtragStichtag, nachtragPeriodeAn, nachtragPeriodeSetzen, NACHTRAG_PERIODE }
  from "../../modules/statistik/nachtragPeriode.js";

const ECRAN = readFileSync(fileURLToPath(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url)), "utf8");

const accorde = (ts) => [{ von: "erfasst", nach: "genehmigt", ts }];
//  Deux Nachträge VOISINS : l'un accordé en janvier, l'autre en février.
const N_JAN = { id: "n1", projektId: "p1", status: "genehmigt", betrag: 1000, ts: "2025-12-01T10:00:00.000Z", verlauf: accorde("2026-01-15T10:00:00.000Z") };
const N_FEB = { id: "n2", projektId: "p1", status: "genehmigt", betrag: 250, ts: "2025-12-01T10:00:00.000Z", verlauf: accorde("2026-02-15T10:00:00.000Z") };
const ALLE = [N_JAN, N_FEB];

const juge = (anker) => (d) => !!d && inPeriode(d, "monat", anker);
const JAN = "2026-01-20T12:00:00.000Z";
const FEB = "2026-02-20T12:00:00.000Z";
const somme = (l) => l.reduce((s, n) => s + (n.betrag || 0), 0);

beforeEach(() => nachtragPeriodeSetzen(null));
afterEach(() => nachtragPeriodeSetzen(null));

describe("T44 · 42 PN-18 · le bandeau des Nachträge, sous sa clé", () => {
  it("① AUS par défaut : sans clé posée, la garde est fermée", () => {
    expect(NACHTRAG_PERIODE).toBe("statistik:nachtrag_periode");
    expect(nachtragPeriodeAn()).toBe(false);
  });

  it("② AUS · TÉMOIN : deux périodes voisines donnent le MÊME total", () => {
    nachtragPeriodeSetzen(false);
    expect(somme(nachtraegeFuerStreifen(ALLE, juge(JAN)))).toBe(1250);
    expect(somme(nachtraegeFuerStreifen(ALLE, juge(FEB)))).toBe(1250);
  });

  it("③ AN : deux périodes voisines donnent DEUX sommes", () => {
    nachtragPeriodeSetzen(true);
    expect(somme(nachtraegeFuerStreifen(ALLE, juge(JAN))), "janvier").toBe(1000);
    expect(somme(nachtraegeFuerStreifen(ALLE, juge(FEB))), "février").toBe(250);
    expect(nachtraegeFuerStreifen(ALLE, juge(JAN)).map((n) => n.id)).toEqual(["n1"]);
  });

  it("④ la date qui fait foi est celle de l'ACCORD, pas de la saisie", () => {
    expect(nachtragStichtag(N_JAN)).toBe("2026-01-15T10:00:00.000Z");
    nachtragPeriodeSetzen(true);
    //  Saisi en décembre, accordé en janvier : il compte en JANVIER.
    expect(nachtraegeFuerStreifen([N_JAN], juge("2025-12-20T12:00:00.000Z"))).toHaveLength(0);
    expect(nachtraegeFuerStreifen([N_JAN], juge(JAN))).toHaveLength(1);
  });

  it("⑤ sans verlauf lisible : la saisie tient lieu de date — rien n'est jeté hors de toute période", () => {
    const vieux = { id: "n3", status: "genehmigt", betrag: 7, ts: "2026-01-10T08:00:00.000Z" };
    expect(nachtragStichtag(vieux)).toBe("2026-01-10T08:00:00.000Z");
    nachtragPeriodeSetzen(true);
    expect(nachtraegeFuerStreifen([vieux], juge(JAN))).toHaveLength(1);
    //  Et un Nachtrag sans aucune date reste hors période sous AN, mais il est
    //  bien là sous AUS : la clé ne doit pas faire disparaître ce qu'on voyait.
    const sansDatum = { id: "n4", status: "genehmigt", betrag: 3 };
    expect(nachtraegeFuerStreifen([sansDatum], juge(JAN))).toHaveLength(0);
    nachtragPeriodeSetzen(false);
    expect(nachtraegeFuerStreifen([sansDatum], juge(JAN))).toHaveLength(1);
  });

  it("⑥ seuls genehmigt et abgerechnet comptent, clé allumée ou non", () => {
    const liste = [...ALLE, { id: "n5", status: "erfasst", betrag: 99, verlauf: accorde("2026-01-16T10:00:00.000Z") },
      { id: "n6", status: "storniert", betrag: 99, verlauf: accorde("2026-01-16T10:00:00.000Z") },
      { id: "n7", status: "abgerechnet", betrag: 40, verlauf: [{ von: "genehmigt", nach: "abgerechnet", ts: "2026-01-17T10:00:00.000Z" }] }];
    for (const an of [false, true]) {
      nachtragPeriodeSetzen(an);
      const ids = nachtraegeFuerStreifen(liste, juge(JAN)).map((n) => n.id);
      expect(ids).not.toContain("n5");
      expect(ids).not.toContain("n6");
      expect(ids, `abgerechnet compte (clé ${an})`).toContain("n7");
    }
  });

  it("⑦ l'écran : le montage passe la période, et la phrase du bas dit la vérité", () => {
    expect(ECRAN).toContain("<NachtragErloesStreifen periode={periode} anker={anker} />");
    expect(ECRAN).toContain("function NachtragErloesStreifen({ periode = null, anker = null } = {})");
    expect(ECRAN).toContain("nachtraegeFuerStreifen((q.data && q.data.nachtraege) || []");
    //  Les deux phrases existent, et c'est la clé qui choisit.
    expect(ECRAN).toContain("nachtragPeriodeAn() && periode && anker ? \"nur die gewählte Periode\" : \"alle Zeiträume, nicht auf die gewählte Periode begrenzt\"");
    //  Le useMemo dépend de VALEURS, pas d'une lambda neuve à chaque rendu.
    expect(ECRAN).toContain("}, [q.data, periode, anker]);");
  });
});
