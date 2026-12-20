// ============================================================
//  N2 · PASSE ÉCRANS POSE 2 (13.12.2026, ordre Z1) — Projekte : bautagebuch_liste seulement si le compte a le droit.
//   Scène (64 clés) : chefin et master, Projekte → 403 bautagebuch_liste (n3:q2_reste_1213, candidats de Nachtrag).
//   Le serveur juge baustellen.write sur l'UNION des profils du compte (hat_recht_fuer / rollen_von) ; le client pareil.
//   ① le compte sans le droit (table lue) : aucun appel, [] (l'écran d'hier, comme le refus)
//   ② un AUTRE profil du compte porte le droit (union) : l'appel part
//   ③ on ne sait pas (table pas lue, compte inconnu) : l'appel d'hier — jamais un faux « non »
//   ④ la table du serveur vaut seule (droit retiré à tous : []) ; aucun droit élargi
//   ⑤ Bautagebuch éteint (read_from « doku:bautagebuch », carte lue) : le serveur refuse tout le monde → aucun appel
//   ⑥ carte des clés pas lue : on ne juge pas le module (jamais un faux « non »)
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { bautagebuchDarf, bautagebuchFuerKandidaten } from "../../modules/projekte/behinderungKandidaten.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
_readFromFuerBank({ "doku:bautagebuch": "an" });

const liste = vi.fn(async () => [{ id: "e1" }]);
vi.mock("../../modules/bautagebuch/repository.js", () => ({ bautagebuchRepository: { liste: (...a) => liste(...a) } }));
const JETZT = new Date("2026-12-13T12:00:00Z");
const AN = () => ({ "doku:bautagebuch": "an", "tagesbericht:modul": "an" });

describe("bautagebuchDarf : le test du serveur, côté client", () => {
  it("① sans le droit (table lue, compte connu) : false", () => {
    expect(bautagebuchDarf({ karte: AN, geladen: () => true, rollen: () => ["einsatzleiter", "verwaltung"], akteur: () => ({ drole: "chefin", droles: ["chefin"] }) })).toBe(false);
  });
  it("② l'union du compte : un autre profil porte le droit → true", () => {
    expect(bautagebuchDarf({ karte: AN, geladen: () => true, rollen: () => ["einsatzleiter"], akteur: () => ({ drole: "chefin", droles: ["chefin", "einsatzleiter"] }) })).toBe(true);
    expect(bautagebuchDarf({ karte: AN, geladen: () => true, rollen: () => ["chefin"], akteur: () => ({ drole: "chefin", droles: [] }) })).toBe(true);
  });
  it("③ on ne sait pas : null (table pas lue, droit inconnu du serveur, compte absent)", () => {
    expect(bautagebuchDarf({ karte: AN, geladen: () => false, rollen: () => [], akteur: () => ({ drole: "chefin" }) })).toBeNull();
    expect(bautagebuchDarf({ karte: AN, geladen: () => true, rollen: () => null, akteur: () => ({ drole: "chefin" }) })).toBeNull();
    expect(bautagebuchDarf({ karte: AN, geladen: () => true, rollen: () => ["chefin"], akteur: () => null })).toBeNull();
  });
  it("⑤ Bautagebuch éteint (carte lue) : false pour tous — le serveur refuse avant le droit (bautagebuch_an)", () => {
    const AUS = () => ({ "tagesbericht:modul": "an" });
    expect(bautagebuchDarf({ karte: AUS, geladen: () => true, rollen: () => ["chefin"], akteur: () => ({ drole: "chefin" }) })).toBe(false);
    expect(bautagebuchDarf({ karte: AUS, geladen: () => false, rollen: () => null, akteur: () => null })).toBe(false);
  });
  it("⑥ carte pas lue ({}) : on ne juge pas le module, le droit décide", () => {
    expect(bautagebuchDarf({ karte: () => ({}), geladen: () => false, rollen: () => null, akteur: () => null })).toBeNull();
    expect(bautagebuchDarf({ karte: () => ({}), geladen: () => true, rollen: () => ["chefin"], akteur: () => ({ drole: "chefin" }) })).toBe(true);
  });
  it("④ droit retiré à tous ([]) : false — la table du serveur vaut seule", () => {
    expect(bautagebuchDarf({ karte: AN, geladen: () => true, rollen: () => [], akteur: () => ({ drole: "einsatzleiter", droles: ["einsatzleiter"] }) })).toBe(false);
  });
});

describe("bautagebuchFuerKandidaten : la vraie table et le vrai acteur", () => {
  it("① compte chefin, table sans chefin : aucun appel, []", async () => {
    liste.mockClear();
    setRechteZeilen([{ rolle: "einsatzleiter", permission: "baustellen.write" }, { rolle: "geschaeftsfuehrung", permission: "baustellen.select" }]);
    setVerlaufAkteur({ name: "Testperson", drole: "chefin", droles: ["chefin"] });
    expect(await bautagebuchFuerKandidaten({ jetzt: JETZT })).toEqual([]);
    expect(liste).not.toHaveBeenCalled();
  });
  it("② le même compte avec aussi le profil einsatzleiter : l'appel part, les entrées reviennent", async () => {
    liste.mockClear();
    setVerlaufAkteur({ name: "Testperson", drole: "chefin", droles: ["chefin", "einsatzleiter"] });
    expect(await bautagebuchFuerKandidaten({ jetzt: JETZT })).toEqual([{ id: "e1" }]);
    expect(liste).toHaveBeenCalledWith("2025-11-08", "2026-12-13");
  });
  it("⑤ Bautagebuch éteint (carte lue) : aucun appel, []", async () => {
    liste.mockClear();
    _readFromFuerBank({ "doku:bautagebuch": "aus", "tagesbericht:modul": "an" });
    setVerlaufAkteur({ name: "Testperson", drole: "chefin", droles: ["chefin", "einsatzleiter"] });
    expect(await bautagebuchFuerKandidaten({ jetzt: JETZT })).toEqual([]);
    expect(liste).not.toHaveBeenCalled();
    _readFromFuerBank({ "doku:bautagebuch": "an" });
  });
  it("③ table pas lue : l'appel d'hier", async () => {
    liste.mockClear();
    setRechteZeilen(null);
    setVerlaufAkteur({ name: "Testperson", drole: "chefin", droles: ["chefin"] });
    expect(await bautagebuchFuerKandidaten({ jetzt: JETZT })).toEqual([{ id: "e1" }]);
    expect(liste).toHaveBeenCalledTimes(1);
  });
});
