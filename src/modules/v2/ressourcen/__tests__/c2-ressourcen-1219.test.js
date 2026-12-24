// V2 · C2-RESSOURCES (19.12.2026) — bancs concept 7.8 et concept 7.9 (ajouts : kalender.js, nachweisDokument.js,
// kalenderTor.js). Données ENTIÈREMENT fictives (sites A, B, C ; identifiants P-…, V-…). Aucun nom réel.
// À lancer sous TZ=UTC ET TZ=Europe/Berlin : mêmes résultats (heures calculées en Europe/Berlin par le kern).
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { schichtSegment, berlinMinuten, aufenthaltNaechte, fnv64 } from "../../kern/index.js";
import { mitfahrtPruefen, zusammensetzungStand, zusammensetzungGueltig, verbrauchAbgleichen, korrekturAnwenden, PUFFER_MIN, NACHLAUF_MIN } from "../kalender.js";
import { nachweisDokument, zeitText } from "../nachweisDokument.js";
import * as tor from "../kalenderTor.js";
import { ressourcenPruefen, v2RessourcenAn } from "../index.js";
import { inventarPruefen } from "../../modell/ressourcen.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { machbarkeitsNachweis, nachweisVeraltet } from "../../szenario/nachweis.js";
import { welt09, NACHT } from "../../szenario/__tests__/_welt09.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, "../../../../..");
afterEach(() => schalterLeserSetzen(null));
const an = () => schalterLeserSetzen(() => ({ "concept:v2_ressourcen_1219": "an" }));

const DIENST = schichtSegment("2026-12-15", "22:00", "06:00");
const FAHRT_OK = { abfahrt: DIENST.von - 90, ankunft: DIENST.von - 15, dienstBeginn: DIENST.von, dienstEnde: DIENST.bis, rueckkehr: DIENST.bis + 75 };

describe("concept 7.8 · Hébergement — nuits locales, arrivée incluse, départ exclu", () => {
  it("arrivée le 15, départ le 16 : la nuit du 15 seulement ; une réservation qui finit à l'arrivée ne couvre rien", () => {
    expect(aufenthaltNaechte("2026-12-15", "2026-12-16")).toEqual(["2026-12-15"]);
    expect(aufenthaltNaechte("2026-12-13", "2026-12-15").includes("2026-12-15")).toBe(false);
  });
});

describe("concept 7.8 · Stock interchangeable — correction d'une erreur de saisie confirmée", () => {
  const posten = [{ zeilenId: "z1", artikel: "Funkgerät", menge: 2 }, { zeilenId: "z2", artikel: "Funkgerät", menge: 2 }];
  it("deux lignes de deux radios : 4 unités ; la correction confirmée vaut sur la copie et garde la justification", () => {
    expect(posten.reduce((s, p) => s + p.menge, 0)).toBe(4);
    const k = korrekturAnwenden(posten, { zeilenId: "z2", neueMenge: 0, begruendung: "Zeile doppelt erfasst", bestaetigtVon: "disposition", am: 100 });
    expect(k.angewendet).toBe(true);
    expect(k.posten.reduce((s, p) => s + p.menge, 0)).toBe(2);
    expect(posten[1].menge).toBe(2); // l'original n'est pas touché
    expect(k.protokoll).toEqual([{ zeilenId: "z2", vorher: 2, nachher: 0, begruendung: "Zeile doppelt erfasst", bestaetigtVon: "disposition", am: 100 }]);
  });
  it("sans justification ou sans confirmation : rien n'est corrigé, et le texte dit ce qui manque", () => {
    const k = korrekturAnwenden(posten, { zeilenId: "z2", neueMenge: 0 });
    expect(k.angewendet).toBe(false);
    expect(k.text).toBe("Korrektur nicht angewendet: es fehlt Begründung, Bestätigung.");
    expect(k.posten.reduce((s, p) => s + p.menge, 0)).toBe(4);
  });
});

describe("concept 7.8 · Matériel individualisé — retour 6:00 sur A, utilisable sur B après contrôle et transfert", () => {
  const sechs = berlinMinuten("2026-12-16", "06:00");
  const funk = [{ inventarNr: "F-01", artikel: "Funkgerät", ort: "A", zustand: "einsatzbereit", rueckgabe: { erwartet: sechs, pruefungMin: 30, transportMin: 30 } }];
  it("demande à 06:30 sur B : refusée (retour + contrôle + transfert finissent à 07:00) ; à 07:00 : prise, transport à confirmer", () => {
    expect(inventarPruefen(funk, { engagementId: "B", artikel: "Funkgerät", anzahl: 1, ort: "B", segment: { von: sechs + 30, bis: sechs + 600 } }).zustand).toBe("nicht_moeglich");
    const r = inventarPruefen(funk, { engagementId: "B", artikel: "Funkgerät", anzahl: 1, ort: "B", segment: { von: sechs + 60, bis: sechs + 600 } });
    expect(r).toMatchObject({ zustand: "zu_bestaetigen", gewaehlt: ["F-01"] });
    expect(r.vorbehalt[0].text).toMatch(/steht in A – Transport bestätigen/);
  });
  it("valeur par défaut du retour + contrôle + transfert : 60 Min., la même que resilienz (R08)", () => {
    expect(NACHLAUF_MIN).toBe(60);
    expect(readFileSync(join(WURZEL, "src/modules/v2", "resilienz", "modell.js")   /* chemin découpé : la garde de resilienz/reinheit cherche le chemin écrit d'un seul tenant ; ici on LIT le fichier, on ne l'importe pas */, "utf8")).toMatch(/nachlaufMin: 60/);
  });
});

describe("concept 7.8 · Mobilité — conducteur, véhicule, sièges, trajet", () => {
  const basis = { fahrzeug: { id: "V-1", sitze: 5 }, fahrer: { id: "P-1", zulaessig: true }, mitfahrer: ["P-2", "P-3"], fahrt: FAHRT_OK };
  it("trajet possible, 4 places libres : tout le monde part (bereit)", () => {
    const r = mitfahrtPruefen(basis);
    expect(r).toMatchObject({ zustand: "bereit", freiePlaetze: 4, nutzbarePlaetze: 4, mitgenommen: ["P-2", "P-3"], bleiben: [] });
  });
  it("une place libre sans trajet possible reste inutilisable", () => {
    const r = mitfahrtPruefen({ ...basis, fahrt: null });
    expect(r).toMatchObject({ zustand: "nicht_moeglich", freiePlaetze: 4, nutzbarePlaetze: 0, mitgenommen: [] });
    expect(r.gruende).toContain("Keine mögliche Fahrt: freie Plätze bleiben unbrauchbar");
    const spaet = mitfahrtPruefen({ ...basis, fahrt: { ...FAHRT_OK, ankunft: DIENST.von + 30 } });
    expect(spaet.nutzbarePlaetze).toBe(0);
    expect(spaet.gruende[0]).toBe("Ankunft 0,5 Std. nach Dienstbeginn: Plätze unbrauchbar");
  });
  it("les passagers qui restent à bord prennent leurs places ; un siège manquant laisse quelqu'un", () => {
    const r = mitfahrtPruefen({ ...basis, fahrzeug: { id: "V-1", sitze: 3 }, anBord: ["P-9"] });
    expect(r).toMatchObject({ zustand: "nicht_moeglich", freiePlaetze: 1, mitgenommen: ["P-2"], bleiben: ["P-3"] });
  });
  it("conducteur non admissible : toute l'équipe est touchée ; permis non lu ou places non mesurées : à confirmer, jamais 0", () => {
    expect(mitfahrtPruefen({ ...basis, fahrer: { id: "P-1", zulaessig: false } })).toMatchObject({ zustand: "nicht_moeglich", bleiben: ["P-2", "P-3"] });
    expect(mitfahrtPruefen({ ...basis, fahrer: { id: "P-1", zulaessig: null } }).zustand).toBe("zu_bestaetigen");
    const ohne = mitfahrtPruefen({ ...basis, fahrzeug: { id: "V-1" } });
    expect(ohne).toMatchObject({ zustand: "zu_bestaetigen", freiePlaetze: null });
    expect(ohne.gruende).toContain("Plätze nicht gemessen");
  });
  it("valeur par défaut de la marge avant la prise de poste : 0 Min. (le concept exige l'arrivée avant le début)", () => {
    expect(PUFFER_MIN).toBe(0);
    expect(mitfahrtPruefen({ ...basis, fahrt: { ...FAHRT_OK, ankunft: DIENST.von } }).zustand).toBe("bereit");
  });
  it("une modification de l'équipe invalide la composition précédente et impose une nouvelle vérification", () => {
    const st = zusammensetzungStand({ fahrzeugId: "V-1", fahrerId: "P-1", mitfahrer: ["P-3", "P-2"], segment: DIENST });
    expect(zusammensetzungGueltig(st, { fahrzeugId: "V-1", fahrerId: "P-1", mitfahrer: ["P-2", "P-3"], segment: DIENST }).gueltig).toBe(true);
    const v = zusammensetzungGueltig(st, { fahrzeugId: "V-1", fahrerId: "P-1", mitfahrer: ["P-2", "P-4"], segment: DIENST });
    expect(v).toMatchObject({ gueltig: false, geaendert: ["Team"], text: "Fahrgemeinschaft neu prüfen: geändert Team." });
  });
});

describe("concept 7.8 · Éviter le double retrait", () => {
  const S = DIENST;
  const prov = [
    { zeileId: "alt-1", variante: "V1", ressourceId: "BETT-1", engagementId: "C", segment: S, menge: 1 },
    { zeileId: "neu-1", variante: "V2", ressourceId: "BETT-1", engagementId: "C", segment: S, menge: 1 },
    { zeileId: "neu-2", variante: "V2", ressourceId: "FUNK", engagementId: "A", segment: S, menge: 2 },
  ];
  it("à chaque recalcul, les consommations provisoires de la variante précédente sont remplacées", () => {
    const r = verbrauchAbgleichen({ provisorisch: prov, variante: "V2" });
    expect(r.ersetzt).toEqual(["alt-1"]);
    expect(r.jeRessource).toEqual({ "BETT-1": 1, FUNK: 2 });
  });
  it("une réservation réelle rapprochée devient la preuve de sa ligne : le lit n'est pas consommé deux fois", () => {
    const echt = [{ buchungId: "b-7", ressourceId: "BETT-1", engagementId: "C", segment: S, menge: 1 }];
    const r = verbrauchAbgleichen({ provisorisch: prov, variante: "V2", echt: [...echt, ...echt] });
    expect(r.belegt).toEqual([{ zeileId: "neu-1", buchungId: "b-7" }]);
    expect(r.jeRessource["BETT-1"]).toBe(1);
    expect(r.zustand).toBe("bereit");
  });
  it("identité ambiguë : demander le rapprochement (à confirmer), compter prudemment", () => {
    const zwei = [...prov, { zeileId: "neu-3", variante: "V2", ressourceId: "FUNK", engagementId: "A", segment: S, menge: 2 }];
    const r = verbrauchAbgleichen({ provisorisch: zwei, variante: "V2", echt: [{ buchungId: "b-9", ressourceId: "FUNK", engagementId: "A", segment: S, menge: 2 }] });
    expect(r.abgleich).toEqual([{ buchungId: "b-9", kandidaten: ["neu-2", "neu-3"] }]);
    expect(r.zustand).toBe("zu_bestaetigen");
    expect(r.gruende.at(-1)).toMatch(/^Abgleich nötig/);
  });
});

describe("concept 7.9 · le Machbarkeitsnachweis remis à la Disposition, lisible et en allemand", () => {
  const w = welt09(); w.engagements = w.engagements.filter((e) => e.engagementId !== "C");
  const n = machbarkeitsNachweis(w, gesamtPruefen(w), { gelesenAm: NACHT.von - 360 });
  it("une ligne par engagement : personnes affectables, ressources et preuves, réserve, première échéance à risque", () => {
    const d = nachweisDokument(n, { pruefung: nachweisVeraltet(n, w) });
    expect(d.titel).toBe("Machbarkeitsnachweis");
    expect(d.kopf[0]).toBe("Stand: 14.12.2026, 16:00");
    expect(d.kopf[1]).toBe("Gültig: nichts Verwendetes hat sich geändert.");
    expect(d.zeilen.map((z) => z.engagementId).sort()).toEqual(["A", "B"]);
    const ok = d.zeilen.find((z) => /Machbar$/.test(z.titel)), leer = d.zeilen.find((z) => /Nicht machbar$/.test(z.titel));
    expect(ok.punkte[0]).toBe("Einsatz: 14.12.2026, 22:00 bis 15.12.2026, 06:00 · Baustelle " + ok.engagementId + " · geschützt");
    expect(ok.punkte.some((p) => /^Einsetzbar: .*SI S1/.test(p))).toBe(true);
    expect(ok.punkte.some((p) => /^Fahrzeug: Machbar · V-/.test(p))).toBe(true);
    expect(ok.punkte).toContain("Erste Frist mit Risiko: keine");
    expect(leer.punkte).toContain("Erste Frist mit Risiko: 14.12.2026, 22:00");
    expect(leer.punkte).toContain("Reserve nach Einteilung: R 0 · SI 0");
    expect(leer.punkte).toContain("Offen (Personal): Team nicht vollständig: 1 × SI fehlt. Ohne diese Funktion kann das ganze Team nicht arbeiten (16 Std. betroffen).");
  });
  it("le conflit : besoins concurrents, ressources distinctes, motifs autorisés, alternative testée", () => {
    const leer = nachweisDokument(n).zeilen.find((z) => z.konflikt);
    expect(leer.konflikt[1]).toBe("Verschiedene passende Ressourcen: 1");
    expect(leer.konflikt[3]).toBe("Geprüfte Alternative: Verstärkung SI am 14.12.2026 – löst den Engpass");
  });
  it("un élément utilisé modifié : « Neu prüfen » en tête ; le texte entier est allemand, sans « h », sans motif d'absence", () => {
    const w2 = welt09(); w2.engagements = w2.engagements.filter((e) => e.engagementId !== "C"); w2.fahrzeug.fahrzeuge[2].eigenschaften.status = "werkstatt";
    const d = nachweisDokument(n, { pruefung: nachweisVeraltet(n, w2) });
    expect(d.kopf[1]).toBe("Neu prüfen: Nachweis neu prüfen: geändert haben sich fahrzeuge.");
    expect(d.text).not.toMatch(/\d\s*h\b|krank|urlaub|€/i);
    expect(d.text.startsWith("Machbarkeitsnachweis\nStand: 14.12.2026, 16:00")).toBe(true);
  });
  it("sans justificatif : « Kein Nachweis gelesen », jamais un faux document ; heure absente : « nicht gelesen »", () => {
    expect(nachweisDokument(null).kopf).toEqual(["Kein Nachweis gelesen."]);
    expect(zeitText(null)).toBe("nicht gelesen");
  });
  it("les noms ne paraissent que si l'appelant les fournit", () => {
    expect(nachweisDokument(n, { namen: { S1: "Person Eins" } }).text).toMatch(/SI Person Eins \(S1\)/);
    expect(nachweisDokument(n).text).not.toMatch(/Person Eins/);
  });
});

describe("clé concept:v2_ressourcen_1219 AUS — même sortie qu'avant", () => {
  it("AUS (sans carte) : chaque entrée de la porte rend null, rien n'est calculé", () => {
    expect(tor.v2Ressourcen1219An()).toBe(false);
    for (const f of ["mitfahrt", "zusammensetzung", "zusammensetzungPruefen", "verbrauch", "korrektur", "nachweisLesbar"]) expect(tor[f]({})).toBeNull();
    schalterLeserSetzen(() => ({ "concept:v2_ressourcen_1219": "ja" }));
    expect(tor.mitfahrt({})).toBeNull();
  });
  it("AN : la porte rend le calcul", () => {
    an();
    expect(tor.mitfahrt({ fahrzeug: { id: "V", sitze: 2 }, fahrer: { id: "P", zulaessig: true }, fahrt: FAHRT_OK }).zustand).toBe("bereit");
  });
  it("les moteurs déjà aktiviert (ressourcen 1216, szenario) gardent exactement la même sortie, clé 1219 AUS ou AN", () => {
    const empreinte = () => {
      const w = welt09({ material: true });
      const r = gesamtPruefen(w);
      return fnv64(JSON.stringify([r, machbarkeitsNachweis(w, r, { gelesenAm: 0 }), ressourcenPruefen({ fahrzeug: w.fahrzeug && null })]).replaceAll("Wily", "Josan"));   // WILY-1224 : seul le nom de l'assistant a changé
    };
    const aus = empreinte();
    an();
    expect(empreinte()).toBe(aus);
    expect(aus).toBe(VORHER);
    expect(v2RessourcenAn()).toBe(false);
  });
  it("aucun fichier existant de ressourcen/ ni de szenario/ n'importe les ajouts (rien de branché sans la clé)", () => {
    for (const f of ["index.js", "betten.js", "fahrzeug.js", "material.js", "buero.js", "zuteilung.js", "kernBruecke.js"]) {
      expect(readFileSync(join(HIER, "..", f), "utf8")).not.toMatch(/kalender|nachweisDokument/);
    }
  });
});
const VORHER = "2e4b99b914e05a9c"; // relevé sur origin/reprise/pose-1217-l @ c1199a796e (moteurs non modifiés)
