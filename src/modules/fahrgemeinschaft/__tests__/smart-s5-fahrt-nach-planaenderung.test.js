// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §5 (Wortlaut 268, 290, 340) — LA LIGNE DU
//  COMPAS DE LA FAHRGEMEINSCHAFT, À DEUX ÉTAGES.
//
//  « Place et point de rendez-vous à réexaminer après le remplacement. »
//  UNIT : `fahrtNachPlanaenderungListe` relit `fgAktualitaet` et ne juge rien
//  d autre. KETTE : la file en fait un fait, le compas du profil le met en
//  tête, le résumé du matin le lit. Noms et chantier inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrtNachPlanaenderungListe } from "../menue.js";
import { berlinTag, dayDate } from "../../../lib/dates.js";
import { entscheidungen } from "../../../lib/entscheidungen.js";
import { weltFuerKoordination } from "../../koordination/sichten.js";
import { kompassFuerProfil, KOMPASS_HEIMAT, KOMPASS_SCHWERPUNKT } from "../../../lib/kompass.js";
import { DROLE_START } from "../../../lib/roles.js";
import { morgenLage } from "../../../lib/assistent/morgen.js";

const JETZT = "2026-09-29T08:00:00.000Z";
const WEEK = { tag: "KW40", monday: "2026-09-28T00:00:00.000Z" };
// BUGS-947 (16.10.2026) — LE JOUR DE CE BANC EST CELUI DE L ENTREPRISE. Il
// venait d `isoDay`, qui lit l horloge du POSTE : sous
// TZ=America/Los_Angeles, `D2` nommait le mardi au lieu du mercredi, et sept
// clauses accusaient le module d avoir perdu un fait qu il rangeait
// correctement. Le module lit le jour de Berlin, nomme (etalon n°252) ; la
// fixture le nomme aussi. La promesse mesuree ne bouge pas d un mot — elle
// vaut maintenant sous n importe quel fuseau. (La racine,
// `lib/dates.js#isoDay`, est hors du perimetre de ce lot et routee.)
const D2 = berlinTag(dayDate(WEEK.monday, 2));
const ORT = "Musterstadt";
const ein = (name, tag = 2, extra = {}) => ({ name, maId: "", baustelle: ORT, tag, status: "", ...extra });
const fg = (extra = {}) => ({
  id: "fg-1", datum: D2, baustelle: ORT, status: "Bestätigt", treffpunkt: "Parkplatz Nord",
  fahrer: { maId: "", name: "Erika Muster" }, plaetze: 3,
  mitfahrer: [{ maId: "", name: "Max Beispiel" }], ...extra });
const lauf = (einsaetze, fgs) => fahrtNachPlanaenderungListe({ week: WEEK, einsaetze, fahrgemeinschaften: fgs });

describe("SMART §5 · UNIT — la source relit le jugement du module", () => {
  it("rien n est lu : undefined, jamais une liste vide", () => {
    expect(fahrtNachPlanaenderungListe({})).toBeUndefined();
    expect(lauf(null, [fg()])).toBeUndefined();
    expect(lauf([ein("Erika Muster")], null)).toBeUndefined();
  });

  it("tout le monde est encore au plan : un vrai zéro", () => {
    expect(lauf([ein("Erika Muster"), ein("Max Beispiel")], [fg()])).toEqual([]);
  });

  it("un passager remplacé libère sa place, et le remplaçant sans place est nommé", () => {
    const r = lauf([ein("Erika Muster"), ein("Lena Beispiel")], [fg()]);
    expect(r.length).toBe(1);
    expect(r[0].stand).toBe("platz_frei");
    expect(r[0].weg).toEqual(["Max Beispiel"]);
    expect(r[0].ohnePlatz).toEqual(["Lena Beispiel"]);
    expect(r[0].baustelle).toBe(ORT);
    expect(r[0].tag).toBe(D2);
    expect(r[0].treffpunkt).toBe("Parkplatz Nord");
  });

  it("le conducteur parti : la voiture n a plus de conducteur, autre état", () => {
    const r = lauf([ein("Max Beispiel")], [fg()]);
    expect(r.length).toBe(1);
    expect(r[0].stand).toBe("fahrer_weg");
    expect(r[0].weg).toEqual(["Erika Muster"]);
  });

  it("une Schicht annulée vaut un départ, comme partout dans la maison", () => {
    const r = lauf([ein("Erika Muster"), ein("Max Beispiel", 2, { status: "Storniert" })], [fg()]);
    expect(r.length).toBe(1);
    expect(r[0].weg).toEqual(["Max Beispiel"]);
  });

  it("un covoiturage fini, refusé ou hors de la semaine ne parle pas", () => {
    const leute = [ein("Lena Beispiel")];
    expect(lauf(leute, [fg({ status: "Beendet" }), fg({ id: "fg-2", status: "Abgelehnt" })])).toEqual([]);
    expect(lauf(leute, [fg({ datum: "2026-10-20" })])).toEqual([]);
  });

  it("un jour qui ne se dérive pas, sans aucun cas : on ne sait pas", () => {
    expect(lauf([ein("Erika Muster", "x")], [fg()])).toBeUndefined();
  });

  it("TÉMOIN POSITIF — le covoiturage remis au plan fait taire le fait", () => {
    const avant = lauf([ein("Erika Muster"), ein("Lena Beispiel")], [fg()]);
    expect(avant.length).toBe(1);
    const repare = fg({ mitfahrer: [{ maId: "", name: "Lena Beispiel" }] });
    expect(lauf([ein("Erika Muster"), ein("Lena Beispiel")], [repare])).toEqual([]);
  });
});

describe("SMART §5 · KETTE — de la source au compas du profil", () => {
  const quelle = lauf([ein("Erika Muster"), ein("Lena Beispiel")], [fg()]);

  it("la file en fait UN fait, chez son propriétaire, vers son écran", () => {
    const f = entscheidungen(weltFuerKoordination({ jetzt: JETZT, fahrtNachPlanaenderung: quelle }))
      .filter((e) => e.regel === "fahrt_nach_planaenderung");
    expect(f.length).toBe(1);
    expect(f[0].nichtGemessen).toBeFalsy();
    expect(f[0].text).toBe("Fahrgemeinschaft nach Planänderung prüfen");
  });

  it("le conducteur parti change la phrase, pas l identité du fait", () => {
    const q = lauf([ein("Max Beispiel")], [fg()]);
    const f = entscheidungen(weltFuerKoordination({ jetzt: JETZT, fahrtNachPlanaenderung: q }))
      .find((e) => e.regel === "fahrt_nach_planaenderung");
    expect(f.text).toBe("Fahrgemeinschaft ohne Fahrer nach Planänderung");
  });

  it("une source non lue dit « nicht gemessen », jamais rien", () => {
    const f = entscheidungen(weltFuerKoordination({ jetzt: JETZT }))
      .find((e) => e.regel === "fahrt_nach_planaenderung");
    expect(f && f.nichtGemessen).toBe(true);
  });

  it("le compas du profil Fahrgemeinschaft le porte en tête, sur l écran par lequel il entre", () => {
    expect(KOMPASS_HEIMAT.fahrgemeinschaft).toBe(DROLE_START.fahrgemeinschaft);
    expect(KOMPASS_SCHWERPUNKT.fahrgemeinschaft).toEqual(["fahrt_nach_planaenderung"]);
    const k = kompassFuerProfil("fahrgemeinschaft",
      weltFuerKoordination({ jetzt: JETZT, fahrtNachPlanaenderung: quelle }), { jetzt: JETZT });
    expect(k.aufgaben.length).toBeGreaterThan(0);
    expect(k.aufgaben[0].regel).toBe("fahrt_nach_planaenderung");
  });

  it("le résumé du matin du profil lit la règle, et un vrai zéro vaut zéro", () => {
    const l = morgenLage("fahrgemeinschaft", weltFuerKoordination({ jetzt: JETZT, fahrtNachPlanaenderung: [] }));
    const lu = l.lesungen.find((x) => x.wort === "Fahrgemeinschaften nach Planänderung");
    expect(lu.gemessen).toBe(true);
    expect(lu.zahl).toBe(0);
  });
});
