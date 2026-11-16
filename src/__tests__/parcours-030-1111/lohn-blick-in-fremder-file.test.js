// P030-3 · CORRIGÉ le 11.11.2026 dans src/lib/entscheidungen.js, DERRIÈRE UN INTERRUPTEUR (décision n° 20) :
// read_from["entscheidungen:nur_recht"] = "an" (app_config). Absent = AUS = la file d'avant, à l'identique.
// EIN : la règle `lohn_abrechnung_ungesehen` ne va qu'aux profils qui portent `sonder.korrektur_gesehen`
// (la matrice existante, lue seulement ; repli chefin, teamleiter, master — celui de `gesehenFehler`).
//
// Constat d'origine (PARCOURS 030, Einsatzleitung, 11.11.2026 — rouge voulu avant correction) : loupe « Lohn » →
// « ⚖ Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen · Entscheidung → » ; un tap ouvre son Dossier :
// « ABSCHLUSS · Geschäftsführung, Teamleiter und Administrator haben die Abweichung alle drei als gesehen
// markiert. » — l'Einsatzleitung n'est pas du nombre, et `gesehenFehler("einsatzleiter")` la refuse. Mesurée (une
// abrechnung non vue), l'entrée devenait orange dans SA file, avec le nom de la personne et le chantier, sur une
// affaire de paie (G40, roles.js:279) — et elle y restait. Cause : la règle vise `durchfuehrung` pour atteindre
// le Teamleiter, et tout profil qui atteint `durchfuehrung` la recevait (`entscheidungenFuer` : seul filtre =
// l'écran atteignable).
import { describe, it, expect, afterEach } from "vitest";
import { entscheidungenFuer, brauchtQuelle, NUR_RECHT_SCHALTER } from "../../lib/entscheidungen.js";
import { GESEHEN_ROLLEN, gesehenFehler } from "../../modules/zeitbefund/logic.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const QUELLE = ["lohnAbrechnungUngesehen"];
const welt = { lohnAbrechnungUngesehen: [{ title: "Testa Eins", baustelle: "Bf Testdorf", sid: "s1", id: "k1",
  tag: "2026-11-10", person: "Testa Eins", grund: "8:00 statt 7:30" }] };
const blick = (profil, ...rest) => entscheidungenFuer(profil, welt, ...rest).filter((e) => e.regel === "lohn_abrechnung_ungesehen");
const FREMDE = ["einsatzleiter", "lohn", "qm"];
const ein = () => _readFromFuerBank({ [NUR_RECHT_SCHALTER]: "an" });

afterEach(() => { try { setRechteZeilen(null); } catch { /* ohne Tabelle */ } _readFromFuerBank(null); });

describe("PARCOURS 030 · Schalter AUS (Standard) = la file d'avant", () => {
  it("sans app_config, l'interrupteur est éteint et rien ne change", () => {
    expect(NUR_RECHT_SCHALTER).toBe("entscheidungen:nur_recht");
    for (const p of [...FREMDE, ...GESEHEN_ROLLEN]) expect(blick(p).length, p).toBe(1);
    for (const p of FREMDE) expect(brauchtQuelle(p, QUELLE), p).toBe(true);
  });
  it("une autre valeur que « an » reste éteinte", () => {
    _readFromFuerBank({ [NUR_RECHT_SCHALTER]: "aus" });
    for (const p of FREMDE) expect(blick(p).length, p).toBe(1);
  });
});

describe("PARCOURS 030 · Schalter EIN · le regard sur le décompte du Lohn ne va qu'aux trois qui peuvent le fermer", () => {
  it("l'Einsatzleitung ne reçoit pas l'entrée (elle ne peut pas la marquer « gesehen »)", () => {
    ein();
    expect(gesehenFehler("einsatzleiter")).not.toBe("");
    expect(blick("einsatzleiter")).toEqual([]);
  });
  it("ni le Lohn-Manager (qui ne se vise pas lui-même), ni le QM — et leur démarrage ne tire plus la source", () => {
    ein();
    expect(blick("lohn")).toEqual([]);
    expect(blick("qm")).toEqual([]);
    for (const p of FREMDE) expect(brauchtQuelle(p, QUELLE), p).toBe(false);
  });
  it("témoin : les trois regards la reçoivent, et le reste de la file ne bouge pas", () => {
    ein();
    for (const p of GESEHEN_ROLLEN) {
      expect(blick(p).length, p).toBe(1);
      expect(brauchtQuelle(p, QUELLE), p).toBe(true);
    }
    const ohne = (l) => l.filter((e) => e.regel !== "lohn_abrechnung_ungesehen").map((e) => e.id);
    for (const p of FREMDE) expect(ohne(entscheidungenFuer(p, welt, true)), p).toEqual(ohne(entscheidungenFuer(p, welt, false)));
  });
  it("la matrice décide, lue seulement : le droit retiré au Teamleiter dans la table lui retire l'entrée", () => {
    ein();
    setRechteZeilen([{ rolle: DROLE_ZU_ROLLE.chefin, permission: "sonder.korrektur_gesehen" }]);
    expect(blick("chefin").length).toBe(1);
    expect(blick("teamleiter")).toEqual([]);
    expect(gesehenFehler("teamleiter")).not.toBe("");
  });
});
