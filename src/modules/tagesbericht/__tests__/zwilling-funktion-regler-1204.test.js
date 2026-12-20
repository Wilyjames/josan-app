// ============================================================
//  ZWILLING · « FUNKTION EINSTELLEN » (lot T7, M10-A8 04.12) — le calcul pur (funktionRegler.js).
//  LE JUMEAU LIT D1 : une fonction dont la Hauptperson manque passe à la Vertretung (rang, présence) au lieu d'être « sans
//  porteur » ; titulaire et remplaçant SIMULÉS ; la Höchstlast (kapazitaet de T9) ; « nicht gelesen » ; aucun identifiant de
//  personne ne sort ; rien n'est muté.
// ============================================================
import { describe, it, expect } from "vitest";
import { funktionSimulation, d1Welt, d1Pruefer, traegerTage, lastKarte, lastStand, lastEingabe, besetzungWahl, lageHeute, versionZeile,
  FREGLER_TEXT, FREGLER_MAX_LAST } from "../funktionRegler.js";
import { traegerAm } from "../traegerAm.js";
import { besetzungPruefer } from "../wasWaereKomplett.js";
import { werktagePlus } from "../ablauf.js";

const HEUTE = "2026-12-07";   // lundi
const P = { a: "PROFIL-GEHEIM-A", b: "PROFIL-GEHEIM-B", c: "PROFIL-GEHEIM-C", d: "PROFIL-GEHEIM-D" };
const F = [{ id: "einsatz", name: "Einsatzleitung" }, { id: "sicherung", name: "Sicherung" }, { id: "fuhrpark", name: "Fuhrpark" },
  { id: "verwaltung", name: "Verwaltung" }, { id: "alt", name: "Alt", archiviert: true }];
const z = (funktion_id, art, profil_id, mehr = {}) => ({ id: `${funktion_id}-${art}-${profil_id}`, profil_id, email: `${profil_id}@geheim.example`, funktion_id, art, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false, rang: null, ...mehr });
const ZU = [z("einsatz", "haupt", P.a), z("einsatz", "vertretung", P.b, { rang: 1 }), z("sicherung", "haupt", P.b), z("fuhrpark", "haupt", P.c), z("verwaltung", "haupt", P.a)];
const M = [{ id: "unfall", name: "Unfall melden", schritte: [{ nr: 1, titel: "Aufnehmen", funktion_id: "einsatz", frist_werktage: 1 }, { nr: 2, titel: "Fahrzeug prüfen", funktion_id: "fuhrpark", frist_werktage: 2 }] },
  { id: "abnahme", name: "Abnahme", schritte: [{ nr: 1, titel: "Termin", funktion_id: "sicherung", frist_werktage: 1 }] }];
const dossier = (i, mehr = {}) => ({ kette: { id: `k${i}`, kontext: { folge: { modell: { id: "unfall", name: "Unfall melden" } } } },
  lage: [{ nr: 1, funktion_id: "einsatz", titel: "Aufnehmen", frist_werktage: 1, stand: "offen" }, { nr: 2, funktion_id: "fuhrpark", titel: "Fahrzeug prüfen", frist_werktage: 2, stand: "wartet" }], ...mehr });
const LAUFEND = [dossier(1)];
const LAST = { max_wert: 50, last: [{ funktion: "fuhrpark", wert: 4, version: 3 }], liste: [] };
const basis = (mehr = {}) => ({ modelle: M, funktionen: F, laufend: LAUFEND, zuordnungen: ZU, heute: HEUTE, lastAntwort: LAST, draehte: [], funktionId: "einsatz", ...mehr });
const frieren = (x) => { if (x && typeof x === "object" && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(frieren); } return x; };
const alles = (r) => JSON.stringify(r);
const teil = (r, art) => (r.listen.find((l) => l.art === art) || { zeilen: [] }).zeilen.map((x) => x.text);

describe("le jumeau lit D1 : une fonction absente passe au remplaçant", () => {
  it("Hauptperson absente, Vertretung en place : la Vertretung porte TOUS les jours ouvrés — plus « sans porteur »", () => {
    const r = funktionSimulation(basis({ ausfallAn: true, abTag: 0, tage: 12 }));
    expect(r.gueltig).toBe(true);
    const t = r.zahlen.traeger_nachher;
    expect(t.werktage).toBe(10);
    expect(t).toMatchObject({ haupt: 0, vertretung: 10, ohne: 0, konflikt: 0, rang: 1 });
    expect(r.zahlen.traeger_vorher).toMatchObject({ haupt: 10, vertretung: 0, ohne: 0 });
    expect(r.satz).toContain("trägt die Vertretung die Funktion an allen 10 Werktagen");
    expect(r.zahlen).toMatchObject({ offen: 1, vertreten: 1, warten: 0, blockiert: 0 });
    expect(r.zahlen.ende_nachher).toBe(r.zahlen.ende_vorher);
    expect(teil(r, "laufend")[0]).toContain("die Vertretung übernimmt, Ende bleibt");
    expect(r.von).toBe("2026-12-07"); expect(r.bis).toBe("2026-12-18");
  });
  it("le même cas vu par le compte simplifié de T9 et par D1 : D1 sait QUI est absent (la Vertretung elle-même absente = sans porteur)", () => {
    // la Vertretung de l'Einsatzleitung est la Hauptperson de la Sicherung : si ELLE manque, D1 ne la compte pas
    const welt = d1Welt({ zuordnungen: ZU, funktionen: F, annahme: { funktion: "sicherung", ausfall: { von: "2026-12-07", bis: "2026-12-11" }, stichtag: "2026-12-07" } });
    const zwei = d1Welt({ zuordnungen: ZU, funktionen: F, annahme: { funktion: "einsatz", ausfall: { von: "2026-12-07", bis: "2026-12-11" }, stichtag: "2026-12-07" } });
    // les deux absences ensemble : fenêtres des deux personnes
    const beide = { ...zwei, welt: { ...zwei.welt, fenster: [...zwei.welt.fenster, ...welt.welt.fenster] }, abwesend: new Set([...zwei.abwesend, ...welt.abwesend]) };
    const j = d1Pruefer(beide);
    expect(j.am("einsatz", "2026-12-08")).toMatchObject({ frei: false, art: "ohne" });
    // T9 (compte) : une Vertretung est saisie → « gedeckt », quoi qu'il arrive à la personne
    const t9 = besetzungPruefer({ zuordnungen: ZU, funktionen: F, ausfall: { funktion: "einsatz", von: "2026-12-07", bis: "2026-12-11", gedeckt: true } });
    expect(t9.pruefer("einsatz", "2026-12-08", "2026-12-09")).toMatchObject({ ab: "2026-12-08", vertreten: true });
    expect(j.pruefer("einsatz", "2026-12-08", "2026-12-09")).toMatchObject({ ab: "2026-12-14", grund: "ausfall" });
  });
  it("aucune Vertretung : la fonction est sans porteur, l'étape attend le retour, la fin recule", () => {
    const ohne = ZU.filter((x) => !(x.funktion_id === "einsatz" && x.art === "vertretung"));
    const r = funktionSimulation(basis({ zuordnungen: ohne, ausfallAn: true, abTag: 0, tage: 5 }));
    expect(r.zahlen.traeger_nachher).toMatchObject({ werktage: 5, haupt: 0, vertretung: 0, ohne: 5 });
    expect(r.satz).toContain("ohne Träger: keine Vertretung ist anwesend");
    expect(r.zahlen).toMatchObject({ offen: 1, vertreten: 0, warten: 1, blockiert: 0 });
    expect(r.zahlen.ende_vorher).toBe("2026-12-10");   // 07.12 +1 → 08.12 ; +2 → 10.12
    expect(r.zahlen.ende_nachher).toBe("2026-12-17");  // début 14.12 +1 → 15.12 ; +2 → 17.12
    expect(teil(r, "blockiert").join(" ")).toContain("kann erst am 14.12. beginnen (Ausfall ohne Vertretung)");
    expect(teil(r, "laufend")[0]).toContain("Ende 10.12. → 17.12.");
  });
  it("le rang décide : rang 1 avant rang 2 ; une Vertretung sans rang vient après", () => {
    const zu = [...ZU.filter((x) => !(x.funktion_id === "einsatz" && x.art === "vertretung")), z("einsatz", "vertretung", P.c, { rang: 2 }), z("einsatz", "vertretung", P.d), z("einsatz", "vertretung", P.b, { rang: 1 })];
    const d1 = d1Welt({ zuordnungen: zu, funktionen: F, annahme: { funktion: "einsatz", ausfall: { von: "2026-12-07", bis: "2026-12-11" }, stichtag: "2026-12-07" } });
    const j = d1Pruefer(d1);
    expect(j.am("einsatz", "2026-12-08")).toMatchObject({ frei: true, art: "vertretung", rang: 1 });
    expect(traegerAm("einsatz", "2026-12-08", d1.welt).traeger).toBe(P.b);
    expect(traegerTage("einsatz", ["2026-12-08", "2026-12-09"], j)).toMatchObject({ werktage: 2, vertretung: 2, rang: 1 });
  });
  it("les autres fonctions de la MÊME personne sont touchées aussi (« Auch betroffen »), sans nommer personne", () => {
    const r = funktionSimulation(basis({ ausfallAn: true, abTag: 0, tage: 5 }));
    const auch = teil(r, "auch");
    expect(auch).toHaveLength(1);
    expect(auch[0]).toContain("Verwaltung");
    expect(auch[0]).toContain("ohne Träger 5");
    expect(auch[0]).toContain("dieselbe Person fehlt dort auch");
  });
  it("fonction partagée : remplacée seulement si TOUTES ses Hauptpersonen manquent ; sans la case, deux Hauptpersonen = conflit", () => {
    const zu = [...ZU, z("einsatz", "haupt", P.d)];
    const geteilt = F.map((f) => (f.id === "einsatz" ? { ...f, geteilt: true } : f));
    const r = funktionSimulation(basis({ zuordnungen: zu, funktionen: geteilt, ausfallAn: true, abTag: 0, tage: 5 }));
    expect(r.zahlen.traeger_vorher).toMatchObject({ haupt: 5, konflikt: 0 });
    expect(r.zahlen.traeger_nachher).toMatchObject({ haupt: 0, vertretung: 5, ohne: 0 });
    const k = funktionSimulation(basis({ zuordnungen: zu }));
    expect(k.zahlen.traeger_vorher).toMatchObject({ haupt: 0, konflikt: 10 });
    expect(teil(k, "traeger")[0]).toContain("zwei Hauptpersonen gleichzeitig");
    expect(k.zahlen.blockiert).toBe(1);   // personne ne porte : l'étape est bloquée, dit avec sa raison
    expect(teil(k, "blockiert")[0]).toContain("zwei Hauptpersonen gleichzeitig, Funktion nicht geteilt");
  });
  it("week-end et fériés RP : personne n'est appelé ; une absence sans jour ouvré ne change rien", () => {
    const r = funktionSimulation(basis({ ausfallAn: true, abTag: 5, tage: 2 }));   // samedi 12.12 et dimanche 13.12
    expect(r.zahlen.traeger_nachher.werktage).toBe(0);
    expect(r.satz).toContain("liegt kein Werktag");
    expect(r.zahlen.ende_nachher).toBe(r.zahlen.ende_vorher);
    const w = funktionSimulation(basis({ ausfallAn: true, abTag: 17, tage: 4 }));   // 24.–27.12 : 24.12 jeudi ouvré, 25./26. fériés, 27. dimanche
    expect(w.zahlen.traeger_nachher.werktage).toBe(1);
  });
  it("le juge par fonction répond comme traegerAm sur le monde entier (même règle, une fois)", () => {
    const d1 = d1Welt({ zuordnungen: ZU, funktionen: F, annahme: { funktion: "einsatz", vertretung: "keine", ausfall: { von: "2026-12-09", bis: "2026-12-15" }, stichtag: "2026-12-09" } });
    const j = d1Pruefer(d1);
    for (const f of F) {
      for (let i = 0, t = "2026-12-01"; i < 25; i += 1, t = werktagePlus(t, 1)) {
        const a = traegerAm(f.id, t, d1.welt); const b = j.am(f.id, t);
        if (!a || !a.inKraft) expect(b.art).toBe("fehlt");
        else if (a.art === "ungedeckt") expect(b.frei).toBe(false);
        else expect(b).toMatchObject({ frei: true, art: a.art });
      }
    }
  });
});

describe("titulaire et remplaçant SIMULÉS", () => {
  const ohne = ZU.filter((x) => !(x.funktion_id === "einsatz" && x.art === "vertretung"));
  it("« die Hauptperson von ‹Fuhrpark› » comme Vertretung supposée : l'absence est couverte — rien n'est écrit, personne n'est nommé", () => {
    const r = funktionSimulation(basis({ zuordnungen: ohne, vertretung: "von:fuhrpark", ausfallAn: true, abTag: 0, tage: 5 }));
    expect(r.zahlen.traeger_nachher).toMatchObject({ vertretung: 5, ohne: 0, rang: 1 });
    expect(r.zahlen.traeger_vorher).toMatchObject({ haupt: 5, vertretung: 0 });
    expect(teil(r, "annahmen")[0]).toBe("Hauptperson von Einsatzleitung: wie eingetragen · Vertretung: die Hauptperson von Fuhrpark");
    expect(r.zahlen.ende_nachher).toBe(r.zahlen.ende_vorher);
  });
  it("Vertretung « keine » : la Vertretung saisie est écartée du monde simulé", () => {
    const r = funktionSimulation(basis({ vertretung: "keine", ausfallAn: true, abTag: 0, tage: 5 }));
    expect(r.zahlen.traeger_nachher).toMatchObject({ vertretung: 0, ohne: 5 });
  });
  it("Hauptperson « keine » : la Vertretung porte ; Hauptperson « von » : la fonction a un titulaire supposé", () => {
    const k = funktionSimulation(basis({ haupt: "keine" }));
    expect(k.zahlen.traeger_nachher).toMatchObject({ haupt: 0, vertretung: 10, ohne: 0 });
    expect(k.satz).toContain("Mit der angenommenen Besetzung");
    const leer = ZU.filter((x) => x.funktion_id !== "einsatz");
    const v = funktionSimulation(basis({ zuordnungen: leer }));
    expect(v.zahlen.traeger_vorher).toMatchObject({ haupt: 0, ohne: 10 });
    expect(v.zahlen.blockiert).toBe(1);
    const n = funktionSimulation(basis({ zuordnungen: leer, haupt: "von:fuhrpark" }));
    expect(n.zahlen.traeger_nachher).toMatchObject({ haupt: 10, ohne: 0 });
    expect(n.zahlen.blockiert).toBe(0);
    expect(n.zahlen.ende_nachher).toBe("2026-12-10");
    expect(n.zahlen.ohne_ende_vorher).toBe(1);
  });
  it("la fonction prêteuse n'a pas de Hauptperson : l'hypothèse reste vide et l'écran le dit", () => {
    const r = funktionSimulation(basis({ zuordnungen: ohne.filter((x) => x.funktion_id !== "fuhrpark"), vertretung: "von:fuhrpark", ausfallAn: true, tage: 5 }));
    expect(r.zahlen.traeger_nachher).toMatchObject({ vertretung: 0, ohne: 5 });
    expect(teil(r, "annahmen").join(" ")).toContain("Fuhrpark hat am 07.12. keine Hauptperson — die angenommene Vertretung bleibt leer.");
  });
  it("AUCUN identifiant de personne, aucun e-mail ne sort du calcul ; les entrées ne sont pas mutées", () => {
    const ein = frieren(basis({ zuordnungen: ZU.map((x) => ({ ...x })), vertretung: "von:fuhrpark", haupt: "von:sicherung", ausfallAn: true, tage: 12, ablaufId: "unfall", anzahl: 3, last: "2",
      motor: { vorgaenge: [{ stand: "offen", herkunft: "motor", ablauf_id: "abnahme", anlass: "x", nr: 1, funktion_id: "sicherung", frist: "2026-12-09" }] } }));
    const r = funktionSimulation(ein);
    expect(r.gueltig).toBe(true);
    const t = alles(r);
    expect(t).not.toMatch(/PROFIL-GEHEIM|geheim\.example|sim:|\?:/);
    expect(t).not.toMatch(/Lohn|Gehalt|€/);
  });
  it("une ligne sans profil_id vaut une personne inconnue à elle (le compte de T9 reste vrai)", () => {
    const zu = [{ funktion_id: "einsatz", art: "haupt", gueltig_ab: "2026-01-01" }, { funktion_id: "einsatz", art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false }];
    const r = funktionSimulation(basis({ zuordnungen: zu, ausfallAn: true, tage: 5 }));
    expect(r.zahlen.traeger_nachher).toMatchObject({ vertretung: 5, ohne: 0 });
  });
});

describe("la Höchstlast pro Tag (le paramètre kapazitaet de T9)", () => {
  const sechs = Array.from({ length: 6 }, (_, i) => dossier(i + 1));
  const OHNE_LAST = { max_wert: 50, last: [], liste: [] };   // aucune limite enregistrée : seule la limite essayée joue
  it("dossiers en cours : au plus n débuts par jour ouvré — les autres attendent, la fin recule ; brouillon et résumé fermés", () => {
    const r = funktionSimulation(basis({ laufend: sechs, last: "2", lastAntwort: OHNE_LAST }));
    expect(r.zahlen).toMatchObject({ wert: 2, alt: 0, offen: 6, spaeter: 4, warten: 0, blockiert: 0 });
    expect(r.zahlen.ende_vorher).toBe("2026-12-10");
    expect(r.zahlen.ende_nachher).toBe("2026-12-14");   // derniers débuts le 09.12 : +1 → 10.12 ; +2 → 14.12
    expect(r.satz).toContain("4 beginnen wegen der Höchstlast später");
    expect(r.satz).toContain("Spätestes Ende der laufenden Abläufe: 10.12. → 14.12.");
    expect(r.entwurf).toEqual({ art: "funktion_last", funktion: "einsatz", wert: 2 });
    expect(r.stand).toBe(0);
    expect(r.ergebnis).toMatchObject({ art: "funktion_last", funktion: "einsatz", wert: 2, alt: 0, von: HEUTE, stichtag: HEUTE, offen: 6, spaeter: 4, haupt: "wie", vertretung: "wie", ausfall_tage: 0, mehr: 0 });
    expect(Object.keys(r.ergebnis).sort()).toEqual(["ablaeufe", "alt", "art", "ausfall_tage", "blockiert", "ende_nachher", "ende_vorher", "funktion", "haupt", "mehr", "offen", "spaeter", "stichtag", "vertretung", "von", "warten", "wert"]);
    expect(JSON.stringify(r.ergebnis).length).toBeLessThan(4000);
  });
  it("la limite enregistrée d'une AUTRE fonction joue des deux côtés (Fuhrpark 4 par jour : 6 débuts → le 2e jour)", () => {
    const r = funktionSimulation(basis({ laufend: sechs, last: "2" }));   // LAST : fuhrpark 4
    expect(r.zahlen.ende_vorher).toBe("2026-12-11");   // fuhrpark : 4 débuts le 08.12, 2 le 09.12 → +2 → 11.12
    expect(r.zahlen.ende_nachher).toBe("2026-12-14");
    expect(r.satz).toContain("Spätestes Ende der laufenden Abläufe: 11.12. → 14.12.");
  });
  it("la limite ENREGISTRÉE vaut déjà « vorher » ; l'enlever (0) rend la file ; inchangée : rien à reprendre", () => {
    const gesp = { ...LAST, last: [{ funktion: "einsatz", wert: 2, version: 7 }] };
    const gleich = funktionSimulation(basis({ laufend: sechs, lastAntwort: gesp }));
    expect(gleich.zahlen).toMatchObject({ wert: 2, alt: 2, spaeter: 4 });
    expect(gleich.zahlen.ende_vorher).toBe("2026-12-14");
    expect(gleich.entwurf).toBeNull(); expect(gleich.ergebnis).toBeNull(); expect(gleich.stand).toBe(7);
    const frei = funktionSimulation(basis({ laufend: sechs, lastAntwort: gesp, last: "0" }));
    expect(frei.zahlen).toMatchObject({ wert: 0, alt: 2, spaeter: 0 });
    expect(frei.zahlen.ende_nachher).toBe("2026-12-10");
    expect(frei.entwurf).toEqual({ art: "funktion_last", funktion: "einsatz", wert: 0 });
    expect(frei.stand).toBe(7);
  });
  it("Höchstlast enregistrée illisible : « nicht gelesen », la simulation tourne, AUCUN brouillon", () => {
    for (const a of [null, { fehler: "x", code: "55000" }, { last: "x" }]) {
      const r = funktionSimulation(basis({ laufend: sechs, lastAntwort: a, last: "2" }));
      expect(r.gueltig).toBe(true);
      expect(r.nichtGelesen).toContain("gespeicherte Höchstlast");
      expect(r.zahlen.alt).toBeNull();
      expect(r.entwurf).toBeNull(); expect(r.stand).toBeNull();
      expect(teil(r, "annahmen").join(" ")).toContain("(gespeichert: nicht gelesen)");
    }
  });
  it("Abläufe en plus : la file de simuliereSignal (kapazitaet) recule la fin ; les jours pleins sont comptés", () => {
    const ohne = funktionSimulation(basis({ laufend: [], ablaufId: "unfall", anzahl: 6, lastAntwort: OHNE_LAST }));
    expect(ohne.zahlen.mehr).toMatchObject({ anzahl: 6, schritte: 12, eigen: 6, ende_vorher: "2026-12-10", ende_nachher: "2026-12-10" });
    expect(teil(ohne, "mehr").join(" ")).toContain("ohne Höchstlast: bis zu 6 Schritte beginnen am selben Tag");
    const mit = funktionSimulation(basis({ laufend: [], ablaufId: "unfall", anzahl: 6, last: "2", lastAntwort: OHNE_LAST }));
    expect(mit.zahlen.mehr).toMatchObject({ ende_vorher: "2026-12-10", ende_nachher: "2026-12-14" });
    expect(mit.satz).toContain("Mit 6 weiteren «Unfall melden» ab 07.12.: Ende 10.12. → 14.12.");
    expect(teil(mit, "mehr").join(" ")).toContain("Einsatzleitung beginnt höchstens 2 Schritte pro Werktag — an 3 Tagen ausgeschöpft.");
    expect(teil(mit, "annahmen")).toContain(FREGLER_TEXT.annahme_getrennt);
    expect(mit.ergebnis).toMatchObject({ mehr: 6, mehr_ende_vorher: "2026-12-10", mehr_ende_nachher: "2026-12-14" });
  });
  it("Abläufe en plus pendant une absence sans Vertretung : les étapes attendent le retour", () => {
    const ohneV = ZU.filter((x) => !(x.funktion_id === "einsatz" && x.art === "vertretung"));
    const r = funktionSimulation(basis({ zuordnungen: ohneV, laufend: [], ablaufId: "unfall", anzahl: 2, ausfallAn: true, tage: 5 }));
    expect(r.zahlen.mehr.ende_nachher).toBe("2026-12-17");
    expect(teil(r, "mehr").join(" ")).toContain("2 Schritte warten auf einen Träger");
  });
});

describe("« nicht gelesen », étapes du moteur, entrées fausses", () => {
  it("affectations non lues : personne n'est déclaré bloqué, « Besetzung » est dite non lue", () => {
    const r = funktionSimulation(basis({ zuordnungen: null, ausfallAn: true, tage: 5 }));
    expect(r.nichtGelesen).toContain("Besetzung");
    expect(r.zahlen.traeger_nachher).toBeNull();
    expect(r.zahlen.blockiert).toBe(0);
    expect(r.satz).toContain("die Besetzung ist nicht gelesen");
    expect(teil(r, "traeger").join(" ")).toContain("nicht gelesen");
  });
  it("dossiers non lus, verlauf illisible : dits ; verlauf lu : les étapes du moteur comptent (hors dossiers)", () => {
    const r = funktionSimulation(basis({ laufend: null, motor: null }));
    expect(r.nichtGelesen).toEqual(expect.arrayContaining(["laufende Abläufe", "vom Netz verfolgte Schritte"]));
    expect(r.satz).toContain("Laufende Abläufe: nicht gelesen.");
    const m = funktionSimulation(basis({ laufend: [], funktionId: "sicherung", motor: { vorgaenge: [
      { stand: "offen", herkunft: "motor", ablauf_id: "abnahme", anlass: "a1", nr: 1, funktion_id: "sicherung", frist: "2026-12-09" },
      { stand: "offen", herkunft: "dossier", ablauf_id: "abnahme", anlass: "a2", nr: 1, funktion_id: "sicherung", frist: "2026-12-09" },
      { stand: "erledigt", herkunft: "motor", ablauf_id: "abnahme", anlass: "a3", nr: 1, funktion_id: "sicherung" }] } }));
    expect(m.zahlen.offen).toBe(1);
    expect(teil(m, "annahmen").join(" ")).toContain("Vom Netz verfolgte Schritte: 1 offen");
    expect(funktionSimulation(basis({ motor: undefined })).nichtGelesen).not.toContain("vom Netz verfolgte Schritte");
  });
  it("les absences réelles ne sont PAS lues : c'est écrit dans les hypothèses, à chaque résultat", () => {
    expect(teil(funktionSimulation(basis()), "annahmen")).toContain(FREGLER_TEXT.annahme_echt);
    expect(FREGLER_TEXT.annahme_echt).toContain("nicht gelesen");
  });
  it("entrées fausses : refusées (jamais devinées)", () => {
    const falsch = [{ funktionId: "" }, { funktionId: "gibt_es_nicht" }, { funktionId: "alt" }, { heute: "07.12.2026" }, { last: "51" }, { last: "-1" }, { last: "2.5" }, { last: "viel" },
      { haupt: "irgendwer" }, { vertretung: "von:" }, { vertretung: "von:einsatz" }, { vertretung: "von:alt" }, { ausfallAn: true, tage: 0 }, { ausfallAn: true, tage: 61 }, { ausfallAn: true, abTag: -1 },
      { ablaufId: "unfall", anzahl: 51 }, { ablaufId: "gibt_es_nicht", anzahl: 2 }];
    for (const f of falsch) expect(funktionSimulation(basis(f)), JSON.stringify(f)).toEqual({ gueltig: false, grund: "eingabe" });
    expect(funktionSimulation()).toEqual({ gueltig: false, grund: "eingabe" });
  });
  it("sans rien changer : l'état tel qu'il est, aucune hypothèse cachée, rien à reprendre", () => {
    const r = funktionSimulation(basis());
    expect(r.zahlen.traeger_nachher).toEqual(r.zahlen.traeger_vorher);
    expect(r.zahlen.ende_nachher).toBe(r.zahlen.ende_vorher);
    expect(r.entwurf).toBeNull();
    expect(r.satz).toContain("(wie vorher)");
  });
});

describe("les petites fonctions", () => {
  it("lastKarte / lastStand : seules les limites ≥ 1 comptent ; forme inconnue = non lu", () => {
    expect(lastKarte(LAST)).toEqual({ fuhrpark: 4 });
    expect(lastKarte({ last: [{ funktion: "a_b", wert: 0, version: 2 }, { funktion: "cc", wert: 99, version: 1 }, null, { funktion: "", wert: 3 }] })).toEqual({});
    expect(lastKarte(null)).toBeNull(); expect(lastKarte({ fehler: "x" })).toBeNull(); expect(lastKarte({})).toBeNull();
    expect(lastStand(LAST, "fuhrpark")).toEqual({ wert: 4, version: 3 });
    expect(lastStand(LAST, "einsatz")).toEqual({ wert: 0, version: 0 });
    expect(lastStand(null, "einsatz")).toBeNull();
  });
  it("lastEingabe / besetzungWahl", () => {
    expect(lastEingabe("")).toBeNull(); expect(lastEingabe(null)).toBeNull();
    expect(lastEingabe("0")).toBe(0); expect(lastEingabe(" 7 ")).toBe(7); expect(lastEingabe(String(FREGLER_MAX_LAST))).toBe(50);
    for (const x of ["51", "-1", "1.5", "abc", "1e9"]) expect(lastEingabe(x), x).toBeUndefined();
    expect(besetzungWahl("")).toBe("wie"); expect(besetzungWahl("keine")).toBe("keine"); expect(besetzungWahl("von:fuhrpark")).toBe("von:fuhrpark");
    expect(besetzungWahl("von:")).toBeNull(); expect(besetzungWahl("x")).toBeNull();
  });
  it("lageHeute : les étapes ouvertes face à la limite ; non lu = dit", () => {
    expect(lageHeute({ laufend: Array.from({ length: 5 }, (_, i) => dossier(i)), funktionId: "fuhrpark", lastAntwort: LAST }))
      .toEqual({ offen: 5, wert: 4, version: 3, text: "Offene Schritte heute: 5 · Höchstlast: 4 pro Werktag — reicht für 2 Werktage" });
    expect(lageHeute({ laufend: [], funktionId: "einsatz", lastAntwort: LAST }).text).toBe("Offene Schritte heute: 0 · Höchstlast: keine Grenze");
    expect(lageHeute({ laufend: null, funktionId: "einsatz", lastAntwort: null }).text).toBe("Offene Schritte heute: nicht gelesen · Höchstlast: nicht gelesen");
  });
  it("versionZeile : la fonction, avant → après, le motif ; jamais une personne (« von mir » seulement)", () => {
    expect(versionZeile({ version: 2, art: "anwenden", funktion: "einsatz", alt: 0, neu: 3, grund: "Probe", geaendert_am: "2026-12-04T23:30:00Z", von_ich: true, geaendert_von: "PROFIL-GEHEIM-A" }, F))
      .toBe("05.12. Einsatzleitung: keine Grenze → 3 pro Tag — Probe · von mir");
    expect(versionZeile({ version: 3, art: "zurueck", funktion: "einsatz", alt: 3, neu: 0, grund: "Zurückgesetzt (Version 2)", von_ich: false }, F))
      .toBe("Einsatzleitung: 3 pro Tag → keine Grenze (zurückgesetzt) — Zurückgesetzt (Version 2)");
    expect(versionZeile(null, F)).toBe("");
  });
  it("tempo : 48 dossiers, 6 étapes, absence, limite et 50 Abläufe en plus — bien sous 250 ms", () => {
    const viele = Array.from({ length: 48 }, (_, i) => ({ kette: { id: `k${i}`, kontext: { folge: { modell: { id: "unfall", name: "Unfall melden" } } } },
      lage: Array.from({ length: 6 }, (__, n) => ({ nr: n + 1, funktion_id: ["einsatz", "fuhrpark", "sicherung"][n % 3], titel: `S${n + 1}`, frist_werktage: 2, stand: n ? "wartet" : "offen" })) }));
    const ein = basis({ laufend: viele, ausfallAn: true, tage: 10, last: "3", ablaufId: "unfall", anzahl: 50 });
    funktionSimulation(ein);
    const zeiten = [];
    for (let i = 0; i < 7; i += 1) { const t0 = performance.now(); funktionSimulation(ein); zeiten.push(performance.now() - t0); }
    zeiten.sort((a, b) => a - b);
    console.log(`[fregler tempo] median ${zeiten[3].toFixed(2)} ms, max ${zeiten[6].toFixed(2)} ms`);
    expect(zeiten[3]).toBeLessThan(250);
  });
});
