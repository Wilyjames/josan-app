// V2 · C2-EQUIPE (lot 3, compte 2) — concept 7.6 : prouver qu'une équipe existe vraiment (sortie du contrôle,
// preuve lisible du manque, borne et raison de l'arrêt, conflit autorisé seulement), clé concept:v2_equipe_1219.
import { describe, it, expect, afterEach } from "vitest";
import { personalPruefen } from "../motor.js";
import { teamNachweis } from "../teamNachweis.js";
import { teamPruefen, V2_EQUIPE_SCHALTER } from "../equipe.js";
import * as personalTor from "../index.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { NACHT, GELESEN, seg, person, bedarf } from "./_welt.js";

const eingabe = (x) => ({ quellen: GELESEN, ...x });
afterEach(() => schalterLeserSetzen(null));

describe("concept 7.6 · clé AUS et même sortie qu'avant (v2/personal aktiviert)", () => {
  it("clé absente ou ≠ « an » : la porte rend null, rien n'est calculé", () => {
    expect(V2_EQUIPE_SCHALTER).toBe("concept:v2_equipe_1219");
    const e = eingabe({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"])] });
    expect(teamPruefen(e)).toBeNull();
    schalterLeserSetzen(() => ({ [V2_EQUIPE_SCHALTER]: "aus" }));
    expect(teamPruefen(e)).toBeNull();
    schalterLeserSetzen(() => ({ [V2_EQUIPE_SCHALTER]: "an" }));
    expect(teamPruefen(e).kontrolle.bedarfGesamt).toBe(1);
  });
  it("le moteur aktiviert rend exactement la même sortie, appelé seul ou après la preuve ; l'entrée n'est pas modifiée", () => {
    const e = eingabe({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SI", "SA"])] });
    const gel = JSON.stringify(e);
    const vorher = JSON.stringify(personalPruefen(JSON.parse(gel)));
    teamNachweis(e);
    expect(JSON.stringify(e)).toBe(gel);
    expect(JSON.stringify(personalPruefen(JSON.parse(gel)))).toBe(vorher);
    // la porte aktivierte de personal garde ses quatre entrées, aucune nouvelle
    expect(Object.keys(personalTor).sort()).toEqual(["FRAGE_TEILEN", "V2_PERSONAL_SCHALTER", "neueBaustelleTesten", "personalLage", "teilenPruefen", "verstaerkungTesten"]);
  });
});

describe("concept 7.6 · le tableau : A · SI (X et Y), B · SA (X seul)", () => {
  it("avec X et Y : solution commune Y→A, X→B ; aucun manque, aucun témoin", () => {
    const r = teamNachweis(eingabe({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SA", "SI"]), person("Y", ["SI"])] }));
    expect(r.kontrolle.postenOhneLoesung).toBe(0);
    expect(r.mangelNachweise).toEqual([]);
    expect(r.zuteilungen.map((z) => `${z.engagementId}:${z.ressourceId}`).sort()).toEqual(["A:Y", "B:X"]);
  });
  it("si Y disparaît : deux postes pour une seule personne distincte, preuve lisible, 1 poste manque", () => {
    const r = teamNachweis(eingabe({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SA", "SI"])] }));
    expect(r.kontrolle.postenOhneLoesung).toBe(1);
    expect(r.mangelNachweise).toHaveLength(1);
    const m = r.mangelNachweise[0];
    expect(m.defizit).toBe(1);
    expect(m.personen).toEqual(["X"]);
    expect(m.posten.map((p) => `${p.engagementId}·${p.funktion}`).sort()).toEqual(["A·SI", "B·SA"]);
    expect(m.text).toBe("2 Posten zur selben Zeit (A · SI, B · SA), zulässig ist nur 1 verschiedene Person (X): mindestens 1 Posten bleibt offen.");
    expect(r.schranke).toMatchObject({ vollstaendig: true, untereSchranke: 1, offenInBesterLoesung: 1 });
  });
});

describe("concept 7.6 · sortie de chaque contrôle", () => {
  it("postes tenus, ouverts, communs, confirmations, sans solution, blocs, équipes, heures prêtes", () => {
    // A : R tenu au plan par RA + SI ; B : 3 SI. X (SI sûr) complète A (16 Std. prêtes) ; Z (titre « offen ») va sur B, à confirmer.
    const z = person("Z", [], { funktionen: { SI: { gueltig: [], offen: [{ von: -1e9, bis: 1e9 }] } } });
    const r = teamNachweis(eingabe({
      bedarfe: [bedarf("A", [["R"], ["SI"]]), bedarf("B", [["SI", 3]])],
      ressourcen: [person("RA", ["R"]), z, person("X", ["SI"])],
      zuteilungen: [{ ressourceId: "RA", engagementId: "A", segment: NACHT, rolle: "R" }],
    }));
    const k = r.kontrolle;
    expect(k).toMatchObject({ bedarfGesamt: 5, postenGehalten: 1, postenOffen: 4, postenGemeinsamBesetzbar: 2, postenOhneLoesung: 2,
      bestaetigungenFehlen: 1, bloeckeBetroffen: 1, teamsGesamt: 2, teamsVollstaendig: 1, minutenGefordert: 5 * 8 * 60, minutenBereit: 2 * 8 * 60 });
    expect(k.text).toBe("5 Posten verlangt: 1 im Plan gehalten, 4 offen (2 gemeinsam besetzbar, 2 ohne Lösung) · 1 Bestätigung fehlt · 1 von 2 Teams vollständig · 16 Std. von 40 Std. bereit · 1 Block betroffen.");
    // une affectation proposée reste ouverte au plan réel
    expect(r.vorschlaege.every((v) => v.status === "vorgeschlagen" && !v.fest)).toBe(true);
    expect(r.vorschlaege).toHaveLength(2);
    expect(r.schreibt).toBe(false);
  });
  it("un poste manquant empêche toute l'équipe : 0 Std. prête sur 16 Std.", () => {
    const r = teamNachweis(eingabe({ bedarfe: [bedarf("A", [["R"], ["SI"]])], ressourcen: [person("RA", ["R"])] }));
    expect(r.kontrolle).toMatchObject({ teamsVollstaendig: 0, minutenGefordert: 16 * 60, minutenBereit: 0, postenGemeinsamBesetzbar: 1, postenOhneLoesung: 1 });
  });
  it("source obligatoire non lue : rien n'est prêt", () => {
    const r = teamNachweis({ quellen: { ...GELESEN, Abwesenheiten: "nicht gelesen" }, bedarfe: [bedarf("A", [["SI"]])], ressourcen: [person("X", ["SI"])] });
    expect(r.kontrolle.minutenBereit).toBe(0);
    expect(r.kontrolle.teamsVollstaendig).toBe(1);
  });
});

describe("concept 7.6 · borne sur le manque et raison de l'arrêt", () => {
  it("recherche interrompue : la meilleure solution, la borne prouvée, la raison ; jamais une preuve d'impossibilité sans témoin", () => {
    const e = eingabe({ bedarfe: [bedarf("A", [["SI", 3]])], ressourcen: [person("X", ["SI"])], grenzeKnoten: 1 });
    const r = teamNachweis(e);
    expect(r.schranke.vollstaendig).toBe(false);
    expect(r.schranke.untereSchranke).toBe(2);
    expect(r.schranke.beweis).toBe("Mangelnachweis");
    expect(r.schranke.grund).toMatch(/abgebrochen/);
    const ohne = teamNachweis(eingabe({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SI"]])], ressourcen: [person("X", ["SI"]), person("Y", ["SI"])], grenzeKnoten: 1 }));
    if (!ohne.schranke.vollstaendig) {
      expect(ohne.schranke.untereSchranke).toBeNull();
      expect(ohne.schranke.text).toMatch(/beweist keine Unmöglichkeit/);
    }
  });
  it("deux postes qui ne se chevauchent pas ne forment pas un témoin (lundi et mercredi, un seul SI)", () => {
    const r = teamNachweis(eingabe({ bedarfe: [bedarf("A", [["SI"]], seg("2026-12-14", "06:00", "14:00")), bedarf("B", [["SI"]], seg("2026-12-16", "06:00", "14:00"))], ressourcen: [person("X", ["SI"])] }));
    expect(r.kontrolle.postenOhneLoesung).toBe(0);
    expect(r.mangelNachweise).toEqual([]);
  });
});

describe("concept 7.6 · droits restreints : seulement le conflit autorisé", () => {
  it("le lecteur de A ne voit ni B, ni son identifiant, ni ses postes ; le témoin qui touche B est retiré", () => {
    const e = eingabe({ bedarfe: [bedarf("A", [["SI"]]), bedarf("B", [["SA"]])], ressourcen: [person("X", ["SA", "SI"])] });
    const voll = teamNachweis(e);
    const nurA = teamNachweis(e, { erlaubteBaustellen: ["A"] });
    expect(nurA.eingeschraenkt).toBe(true);
    expect(nurA.verdikte.map((v) => v.engagementId)).toEqual(voll.verdikte.filter((v) => v.baustelle === "A").map((v) => v.engagementId));
    expect(nurA.kontrolle.bedarfGesamt).toBe(1);
    expect(nurA.mangelNachweise).toEqual([]);
    const sichtbar = JSON.stringify({ v: nurA.verdikte, z: nurA.zuteilungen, m: nurA.mangelNachweise, k: nurA.kontrolle, vs: nurA.vorschlaege });
    expect(sichtbar).not.toMatch(/"B"|bei B\b/);
  });
});

describe("concept 7.6 · absence : seulement « abwesend », jamais un motif", () => {
  it("une Sperre exclut la personne, aucun texte ne dit pourquoi", () => {
    const x = person("X", ["SI"], { sperren: [NACHT] });
    const r = teamNachweis(eingabe({ bedarfe: [bedarf("A", [["SI"]])], ressourcen: [x] }));
    expect(r.kontrolle.postenOhneLoesung).toBe(1);
    expect(JSON.stringify(r)).not.toMatch(/Urlaub|Krank|Schulung|Grund der Abwesenheit/i);
  });
});
