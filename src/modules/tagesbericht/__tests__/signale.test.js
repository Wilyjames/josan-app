// ============================================================
//  TAGESBERICHT · C1-d « SIGNALE » et D1 « UNGEDECKT » — LA LOGIQUE PURE (signale.js, vertretungQuelle.ungedecktJeFunktion).
//   ① les propositions : la table validée de T2 §4.3 (VORRAT_STANDARD, 27) puis les 11 correspondances des fiches C2 ;
//     aucune règle de paie, aucun doublon
//   ② la table de l'écran : pré-remplie par la proposition (fonction existante, tâche par titre EXACT), la ligne de la GF
//     l'emporte (même éteinte), avertissements ; une ligne de paie qui traînerait n'est jamais montrée
//   ③ l'op « signal » : forme de l'op existante de tagesbericht_stamm_schreiben ; jamais un code de paie ; « Alle
//     Vorschläge » = les seules propositions non posées dont la fonction existe
//   ④ la tuile : signaux ACTIFS par fonction (0 compris), jamais par personne
//   ⑤ ungedeckt par fonction : aujourd'hui et la KW à partir d'aujourd'hui, konflikt exclu, aucune personne
//  Données inventées (aucun nom réel).
// ============================================================
import { describe, it, expect } from "vitest";
import { SIGNALE_C2, SIGNAL_VORSCHLAEGE, signaleTabelle, signalOp, signalGeaendert, vorschlaegeOps, signaleJeFunktion, signalAufgaben } from "../signale.js";
import { VORRAT_STANDARD, istLohnRegel } from "../vorrat.js";
import { ungedecktJeFunktion } from "../vertretungQuelle.js";

const STAMM = {
  funktionen: [
    { id: "disposition", name: "Disposition", position: 10, archiviert: false },
    { id: "ln", name: "Leistungsnachweise", position: 20, archiviert: false },
    { id: "tank", name: "Tank", position: 30, archiviert: true },
  ],
  themen: [
    { id: "t-schicht", funktion_id: "disposition", titel: "Schichten mit Problem klären", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "t-alt", funktion_id: "disposition", titel: "Bestätigungen nachfassen", gueltig_ab: "2026-01-01", gueltig_bis: "2026-02-01", archiviert: false },
    { id: "t-arch", funktion_id: "ln", titel: "LN der Woche einsammeln", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: true },
    { id: "t-post", funktion_id: "ln", titel: "LN-Postfach abarbeiten", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  ],
  signale: [
    { typ: "ln_abgelehnt", funktion_id: "disposition", thema_id: null, aktiv: false },
    { typ: "eigene_regel", funktion_id: "ln", thema_id: "t-post", aktiv: true },
    { typ: "ln_scan_ohne_zuordnung", funktion_id: "ln", thema_id: "t-arch", aktiv: true },
    { typ: "lohn_ist_abweichung", funktion_id: "ln", thema_id: null, aktiv: true },
  ],
};
const HEUTE = "2026-11-25";
const zeile = (z, typ) => z.find((x) => x.typ === typ);

describe("① les propositions", () => {
  it("T2 §4.3 (27 lignes, dans l'ordre) puis les 11 correspondances des fiches C2 ; aucune paie ; aucun doublon", () => {
    expect(SIGNAL_VORSCHLAEGE.map((x) => x.typ)).toEqual([...VORRAT_STANDARD.map((x) => x.typ), ...SIGNALE_C2.map((x) => x.typ)]);
    expect(SIGNAL_VORSCHLAEGE).toHaveLength(38);
    expect(new Set(SIGNAL_VORSCHLAEGE.map((x) => x.typ)).size).toBe(38);
    expect(SIGNAL_VORSCHLAEGE.filter((x) => istLohnRegel(x.typ))).toEqual([]);
    expect(SIGNALE_C2.find((x) => x.typ === "lv_alarm")).toMatchObject({ funktion_id: "projekte", aufgabe: "Nachträge / LV-Budget nachfassen" });
    expect(SIGNALE_C2.find((x) => x.typ === "anforderung_ueberfaellig_kraftstoff")).toMatchObject({ funktion_id: "tank" });
    expect(SIGNALE_C2.filter((x) => x.typ.startsWith("anforderung_ueberfaellig_")).map((x) => x.typ.slice(25)).sort())
      .toEqual(["anschlaege", "bestaetigung", "checkliste", "kraftstoff", "ln", "verfuegbarkeit"]);
  });
});

describe("② la table de l'écran (rien n'est écrit par ce calcul)", () => {
  const z = signaleTabelle(STAMM, HEUTE);
  it("une proposition non posée : fonction existante, tâche par titre EXACT ; sinon « Ohne feste Aufgabe »", () => {
    expect(zeile(z, "schicht_problem")).toMatchObject({ gesetzt: null, quelle: "standard", warnung: null, funktionDa: true,
      wahl: { funktion_id: "disposition", thema_id: "t-schicht", aktiv: true } });
    // la tâche « Bestätigungen nachfassen » n'est plus en vigueur : pas proposée
    expect(zeile(z, "schicht_unbestaetigt")).toMatchObject({ warnung: "aufgabe_fehlt", wahl: { funktion_id: "disposition", thema_id: null } });
    // fonction archivée (tank) ou absente (material) : rien de choisi, l'avertissement le dit
    expect(zeile(z, "kraftstoff_offen")).toMatchObject({ warnung: "funktion_fehlt", funktionDa: false, wahl: { funktion_id: "" } });
    expect(zeile(z, "bestand_niedrig")).toMatchObject({ quelle: "c2", warnung: "funktion_fehlt" });
  });
  it("la ligne de la GF l'emporte, même éteinte ; une tâche archivée est signalée et non reprise", () => {
    expect(zeile(z, "ln_abgelehnt")).toMatchObject({ gesetzt: { funktion_id: "disposition", aktiv: false }, wahl: { funktion_id: "disposition", aktiv: false } });
    expect(zeile(z, "ln_scan_ohne_zuordnung")).toMatchObject({ warnung: "aufgabe_archiviert", wahl: { thema_id: null } });
  });
  it("une ligne de la GF hors propositions vient à la fin ; une ligne de paie n'est JAMAIS montrée", () => {
    expect(z[z.length - 1]).toMatchObject({ typ: "eigene_regel", quelle: "gf", vorschlag: null });
    expect(z.some((x) => istLohnRegel(x.typ))).toBe(false);
    expect(z).toHaveLength(39);
  });
  it("signalAufgaben : non archivées, en vigueur, une par titre", () => {
    expect(signalAufgaben(STAMM, "disposition", HEUTE).map((t) => t.id)).toEqual(["t-schicht"]);
    expect(signalAufgaben(STAMM, "ln", HEUTE).map((t) => t.id)).toEqual(["t-post"]);
  });
  it("sans Stamm : seulement les propositions, aucune fonction", () => {
    const leer = signaleTabelle({}, HEUTE);
    expect(leer).toHaveLength(38);
    expect(leer.every((x) => x.warnung === "funktion_fehlt" && !x.gesetzt)).toBe(true);
  });
});

describe("③ l'op « signal »", () => {
  it("la forme de l'op existante ; aucun champ de plus", () => {
    expect(signalOp({ typ: "schicht_problem", funktion_id: "disposition", thema_id: "t-schicht", aktiv: true }))
      .toEqual({ art: "signal", typ: "schicht_problem", funktion_id: "disposition", thema_id: "t-schicht", aktiv: true });
    expect(signalOp({ typ: "x_y", funktion_id: "ln", thema_id: "", aktiv: false })).toEqual({ art: "signal", typ: "x_y", funktion_id: "ln", thema_id: null, aktiv: false });
  });
  it("jamais un code de paie, jamais sans fonction, jamais un code hors format", () => {
    for (const typ of ["lohn_ist_abweichung", "abwesenheit_offen", "urlaub_neu", "zeit_x", "vorschuss_offen"]) expect(signalOp({ typ, funktion_id: "ln" })).toBeNull();
    expect(signalOp({ typ: "schicht_problem", funktion_id: "" })).toBeNull();
    expect(signalOp({ typ: "Schicht Problem", funktion_id: "ln" })).toBeNull();
  });
  it("« Alle Vorschläge übernehmen » : les propositions NON posées dont la fonction existe, rien d'autre", () => {
    const ops = vorschlaegeOps(signaleTabelle(STAMM, HEUTE));
    expect(ops.every((o) => o.art === "signal" && ["disposition", "ln"].includes(o.funktion_id))).toBe(true);
    expect(ops.map((o) => o.typ)).not.toContain("ln_abgelehnt");          // posée par la GF
    expect(ops.map((o) => o.typ)).not.toContain("kraftstoff_offen");      // fonction archivée
    expect(ops.map((o) => o.typ)).not.toContain("eigene_regel");
    expect(ops.find((o) => o.typ === "schicht_problem")).toEqual({ art: "signal", typ: "schicht_problem", funktion_id: "disposition", thema_id: "t-schicht", aktiv: true });
  });
  it("signalGeaendert : une ligne posée et identique ne se renvoie pas", () => {
    const z = zeile(signaleTabelle(STAMM, HEUTE), "ln_abgelehnt");
    expect(signalGeaendert(z, z.wahl)).toBe(false);
    expect(signalGeaendert(z, { ...z.wahl, aktiv: true })).toBe(true);
  });
});

describe("④ la tuile : par fonction, jamais par personne", () => {
  it("les signaux ACTIFS de la GF par fonction vivante, 0 compris ; aucune paie ; aucune donnée de personne", () => {
    const j = signaleJeFunktion(STAMM);
    expect(j).toEqual({ funktionen: [{ funktion_id: "disposition", name: "Disposition", anzahl: 0 }, { funktion_id: "ln", name: "Leistungsnachweise", anzahl: 2 }], gesamt: 2 });
    expect(JSON.stringify(j)).not.toMatch(/profil|email|name":"[A-Z][a-z]+ [A-Z]/);
  });
});

describe("⑤ ungedeckt par fonction (D1)", () => {
  const zelle = (art, konflikt = false) => ({ art, konflikt, traeger: [] });
  const DATEN = {
    tage: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-30"],
    funktionen: [
      { funktion_id: "disposition", name: "Disposition", zellen: { "2026-11-23": zelle("ungedeckt"), "2026-11-25": zelle("ungedeckt"), "2026-11-26": zelle("gehalten") } },
      { funktion_id: "ln", name: "LN", zellen: { "2026-11-27": zelle("ungedeckt"), "2026-11-30": zelle("ungedeckt") } },
      { funktion_id: "verwaltung", name: "Verwaltung", zellen: { "2026-11-25": zelle("ungedeckt", true), "2026-11-24": zelle("ungedeckt") } },
    ],
    last: [{ profil_id: "p-1", je_tag: {} }],
  };
  it("aujourd'hui et la KW à partir d'aujourd'hui ; konflikt, jours passés et semaine suivante exclus", () => {
    expect(ungedecktJeFunktion(DATEN, "2026-11-25")).toEqual({ heute: 1, woche: 2, funktionen: [
      { funktion_id: "disposition", name: "Disposition", heute: true, tage: ["2026-11-25"] },
      { funktion_id: "ln", name: "LN", heute: false, tage: ["2026-11-27"] },
    ] });
  });
  it("R4 k97p : un remplaçant PRÉSENT (cellule « vertreten ») ⇒ la fonction n'est PAS ungedeckt, ni aujourd'hui ni dans la semaine", () => {
    const traeger = [{ profil_id: "p-2", rang: 1 }];
    const MIT = { ...DATEN, funktionen: [...DATEN.funktionen,
      { funktion_id: "abrechnung", name: "Abrechnung", zellen: { "2026-11-25": { art: "vertreten", konflikt: false, traeger }, "2026-11-26": { art: "vertreten", konflikt: false, traeger } } }] };
    const r = ungedecktJeFunktion(MIT, "2026-11-25");
    expect(r.funktionen.map((f) => f.funktion_id)).toEqual(["disposition", "ln"]);
    expect(r).toMatchObject({ heute: 1, woche: 2 });
  });
  it("jamais une personne ; sans plan : null", () => {
    expect(JSON.stringify(ungedecktJeFunktion(DATEN, "2026-11-25"))).not.toMatch(/p-1|profil|traeger/);
    expect(ungedecktJeFunktion(null, "2026-11-25")).toBeNull();
    expect(ungedecktJeFunktion(DATEN, "kaputt")).toBeNull();
  });
});
