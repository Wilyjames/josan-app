// ============================================================
//  TAGESBERICHT · C1-b — BANC DE LA RÉSERVE DE LA KW (vorrat.js, logique pure). Données INVENTÉES.
//   ① jumelles : VORRAT_LOHN_REGELN / VORRAT_LOHN_WORTTEILE = les littéraux SQL de 20261125210000, au caractère près
//   ② garde paie : un cas nommé par code exclu, un par fragment ; aucune des autres règles réelles n'est exclue
//   ③ KW en cours seulement (autre KW, semaine ouverte du plan différente, données absentes)
//   ④ découpage par fonction et par tâche ; tâche absente, archivée ou close → « Ohne feste Aufgabe »
//   ⑤ dédoublonnage : par id du fait, puis par tâche, puis contre les Aufgaben (refId) ; JAMAIS par le texte
//   ⑥ paie exclue même si la GF l'avait mappée ; fonction non portée : rien ; vertretung ; nicht gemessen
//   ⑦ geplantZeile / uebernahmeTage / geplantMitZeile : une ligne de texte brut, Erledigt jamais touché
//   ⑧ la file réelle (entscheidungen.js) traverse la réserve sans calcul de plus ; vorrat.js est pur
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  VORRAT_LOHN_REGELN, VORRAT_LOHN_WORTTEILE, VORRAT_STANDARD, istLohnRegel, wochenvorrat, vorratKw, geplantZeile, uebernahmeTage, geplantMitZeile,
} from "../vorrat.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, entscheidungen } from "../../../lib/entscheidungen.js";
import { SIGNALE_C2_TYPEN } from "../signale.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261125210000_tagesbericht_vorrat.sql");
const MIG_STD = path.join(process.cwd(), "supabase", "migrations", "20261126250000_tagesbericht_vorrat_standard_reell.sql");
const sqlListe = (name) => {
  const t = fs.readFileSync(MIG, "utf8").replace(/--[^\n]*/g, "");
  const m = new RegExp(`function public\\.${name}\\(\\)[\\s\\S]*?select array\\[([\\s\\S]*?)\\]::text\\[\\]`).exec(t);
  if (!m) return null;
  return [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
};

const HEUTE = "2026-11-25";            // mercredi, KW 48 (23.11 – 29.11)
const T = { ln: "t-ln", lnPost: "t-ln-post", tank: "t-tank", alt: "t-alt", zu: "t-zu" };
const BERICHT = {
  profil_id: "p-ich",
  funktionen: [{ id: "ln", name: "Leistungsnachweise", position: 1 }, { id: "tank", name: "Tank", position: 2 },
    { id: "verwaltung", name: "Verwaltung", position: 3 }],
  themen: [
    { id: T.ln, funktion_id: "ln", titel: "LN der Woche einsammeln", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T.lnPost, funktion_id: "ln", titel: "LN-Postfach abarbeiten", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T.tank, funktion_id: "tank", titel: "Tankbelege nachfassen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T.zu, funktion_id: "tank", titel: "Alte Aufgabe", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: "2026-10-31" },
  ],
};
const traeger = (fk, art, tage = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"]) =>
  tage.map((datum) => ({ funktion_id: fk, datum, art }));
const VORRAT = {
  von: "2026-11-23", bis: "2026-11-29", heute: HEUTE,
  traeger: [...traeger("ln", "haupt"), ...traeger("tank", "vertretung", ["2026-11-25", "2026-11-26"])],
  signale: [
    { typ: "ln_fehlt", funktion_id: "ln", thema_id: T.ln },
    { typ: "ln_unterschrift_fehlt", funktion_id: "ln", thema_id: T.lnPost },
    { typ: "ln_ruecklauf_zu_pruefen", funktion_id: "ln", thema_id: T.lnPost },
    { typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank },
    { typ: "kraftstoff_offen", funktion_id: "tank", thema_id: T.zu },          // tâche close : ohne feste Aufgabe
    { typ: "nachweis_laeuft_ab", funktion_id: "verwaltung", thema_id: null },  // fonction NON portée
  ],
};
const fall = (regel, schluessel, extra = {}) => ({ id: `${regel}:${schluessel}`, regel, text: extra.text || regel, schwere: "orange",
  anzahl: 1, objekte: [], frist: null, nichtGemessen: false, ...extra });
const FILE = [
  fall("ln_fehlt", "gesamt", { text: "LN fehlt", anzahl: 3 }),
  fall("ln_unterschrift_fehlt", "s1", { text: "Unterschrift fehlt", objekte: ["Baustelle Nord"] }),
  fall("ln_ruecklauf_zu_pruefen", "s2", { text: "Rücklauf prüfen" }),
  fall("beleg_fehlt", "gesamt", { text: "Tankbeleg fehlt", anzahl: 2 }),
  fall("kraftstoff_offen", "gesamt", { text: "Kraftstoff-Anfrage offen" }),
  fall("nachweis_laeuft_ab", "x1", { text: "Nachweis läuft ab" }),
];
const vorrat = (p = {}) => wochenvorrat({ vorrat: VORRAT, bericht: BERICHT, file: FILE, todos: [], heute: HEUTE, ...p });
const alleFaelle = (r) => r.funktionen.flatMap((f) => f.themen.flatMap((t) => t.faelle));

describe("① jumelles SQL ↔ client (liste fermée relue par M8.ersatz-m3)", () => {
  it("VORRAT_LOHN_REGELN = tagesbericht_vorrat_lohn_regeln() du fichier de migration, au caractère près", () => {
    expect(sqlListe("tagesbericht_vorrat_lohn_regeln")).toEqual([...VORRAT_LOHN_REGELN]);
  });
  it("VORRAT_LOHN_WORTTEILE = tagesbericht_vorrat_lohn_wortteile() du fichier de migration, au caractère près", () => {
    expect(sqlListe("tagesbericht_vorrat_lohn_wortteile")).toEqual([...VORRAT_LOHN_WORTTEILE]);
  });
  // Lot Signale (bus n1ik) : la DERNIÈRE migration qui définit tagesbericht_vorrat_standard() est 20261126250000 (38 lignes).
  it("VORRAT_STANDARD (table réelle, bus n1ik) = tagesbericht_vorrat_standard() de la dernière migration (250000), au caractère près", () => {
    const t = fs.readFileSync(MIG_STD, "utf8").replace(/--[^\n]*/g, "");
    const m = /function public\.tagesbericht_vorrat_standard\(\)[\s\S]*?select '(\[[\s\S]*?\])'::jsonb/.exec(t);
    expect(m).not.toBeNull();
    expect(JSON.parse(m[1])).toEqual(VORRAT_STANDARD.map((x) => ({ ...x })));
  });
  it("VORRAT_STANDARD : 38 lignes fermées (27 règles réelles + 11 typs C2), un typ = une fonction, AUCUNE règle de paie, aucun uuid", () => {
    const echt = new Set([...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel));
    expect(VORRAT_STANDARD).toHaveLength(38);
    expect(new Set(VORRAT_STANDARD.map((x) => x.typ)).size).toBe(38);
    expect(VORRAT_STANDARD.filter((x) => echt.has(x.typ))).toHaveLength(27);
    expect(VORRAT_STANDARD.filter((x) => SIGNALE_C2_TYPEN.includes(x.typ))).toHaveLength(11);
    for (const x of VORRAT_STANDARD) {
      expect(echt.has(x.typ) !== SIGNALE_C2_TYPEN.includes(x.typ), x.typ).toBe(true);
      expect(istLohnRegel(x.typ), x.typ).toBe(false);
      expect(x.funktion_id).toMatch(/^[a-z0-9_]{2,40}$/);
      expect(x.aufgabe === null || (typeof x.aufgabe === "string" && x.aufgabe.length > 3), x.typ).toBe(true);
    }
    expect(VORRAT_STANDARD.filter((x) => x.aufgabe === null)).toHaveLength(5);
    expect(JSON.stringify(VORRAT_STANDARD)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    expect(Object.isFrozen(VORRAT_STANDARD) && Object.isFrozen(VORRAT_STANDARD[0])).toBe(true);
  });
  it("les codes exacts sont des règles RÉELLES de entscheidungen.js (aucun code inventé)", () => {
    const echt = new Set([...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel));
    for (const c of VORRAT_LOHN_REGELN) expect(echt.has(c), c).toBe(true);
  });
});

describe("② garde paie : un cas par code exclu, un par fragment", () => {
  it.each(VORRAT_LOHN_REGELN.map((c) => [c]))("code réel exclu : %s", (c) => { expect(istLohnRegel(c)).toBe(true); });
  it.each([
    ["lohn", "lohn_vorlaeufig_offen"], ["urlaub", "urlaub_uebertrag_verfaellt"], ["abwesenheit", "abwesenheit_neu"],
    ["krank", "krankmeldung_fehlt"], ["arbeitsunfaehig", "arbeitsunfaehigkeit_offen"], ["_au_", "au_fehlt"],
    ["vorschuss", "vorschuss_offen"], ["zeitbefund", "zeitbefund_offen"], ["zeitmeldung", "zeitmeldung_fehlt"],
    ["stundenzettel", "stundenzettel_fehlt"],
    ["zeit_", "zeit_erfassung_offen"], ["zeiterfassung", "neue_zeiterfassung"], ["abzug", "fuhrpark_abzug_offen"],
  ])("fragment %s : un code à venir (%s) est exclu", (w, code) => {
    expect(VORRAT_LOHN_WORTTEILE).toContain(w);
    expect(istLohnRegel(code)).toBe(true);
  });
  it("aucune des autres règles réelles n'est exclue (« au » seulement en mot entier : aufgabe_* passe)", () => {
    const andere = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel).filter((c) => !VORRAT_LOHN_REGELN.includes(c));
    expect(andere.length).toBe(31);
    for (const c of andere) expect(istLohnRegel(c), c).toBe(false);
    expect(istLohnRegel("aufgabe_ueberfaellig")).toBe(false);
    expect(istLohnRegel("fahrer_au_fehlt")).toBe(true);
  });
  // r3 (R2, bus sf2r / l4wo) : les 31 règles réelles HORS paie, écrites EN TOUTES LETTRES (relecture P3) ; aucune n'est
  // exclue à tort, en particulier par « abzug » ou « zeit_ » (ni par aucun autre fragment).
  const HORS_PAIE_31 = Object.freeze([
  "schicht_problem",
  "ln_fehlt",
  "ln_abgelehnt",
  "schicht_unbestaetigt",
  "kraftstoff_offen",
  "beleg_fehlt",
  "ma_nicht_planbar",
  "aufgabe_ueberfaellig",
  "einweisung_fehlt",
  "kontrolle_offen",
  "material_nicht_bereit",
  "unterkunft_fehlt",
  "fahrt_nach_planaenderung",
  "bericht_kritisch",
  "aufgabe_blockiert",
  "ln_scan_ohne_zuordnung",
  "ln_freigabe_ohne_empfaenger",
  "ln_unterschrift_fehlt",
  "ln_ruecklauf_zu_pruefen",
  "ln_zuordnung_abweichung",
  "pflicht_vor_einsatz",
  "ln_korrektur_angefordert",
  "nachweis_laeuft_ab",
  "fahrzeug_tuev_laeuft_ab",
  "fuehrerschein_laeuft_ab",
  "material_rueckgabe_ueberfaellig",
  "nk_wirksamkeit_offen",
  "nk_frist_ueberschritten",
  "dokument_auffaelligkeit",
  "kette_schritt_wartet",
  "nk_bewertung_offen",
]);
  it("la liste écrite des 31 règles hors paie = les règles réelles de entscheidungen.js moins les 4 codes de paie", () => {
    const echt = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel).filter((c) => !VORRAT_LOHN_REGELN.includes(c));
    expect([...HORS_PAIE_31].sort()).toEqual([...echt].sort());
    expect(HORS_PAIE_31).toHaveLength(31);
  });
  it.each(HORS_PAIE_31.map((c) => [c]))("règle hors paie %s : ni « abzug » ni « zeit_ », aucun fragment, jamais exclue", (c) => {
    expect(("_" + c + "_").includes("abzug"), "abzug").toBe(false);
    expect(("_" + c + "_").includes("zeit_"), "zeit_").toBe(false);
    expect(VORRAT_LOHN_WORTTEILE.filter((w) => ("_" + c + "_").includes(w))).toEqual([]);
    expect(istLohnRegel(c)).toBe(false);
  });
  it("null / vide : refusé (rien d'inconnu n'entre)", () => {
    expect(istLohnRegel(null)).toBe(true);
    expect(istLohnRegel(undefined)).toBe(true);
  });
});

describe("③ KW en cours seulement", () => {
  it("la KW d'aujourd'hui : ok", () => {
    const r = vorrat();
    expect(r.zustand).toBe("ok");
    expect(r.kw).toMatchObject({ kw: 48, von: "2026-11-23", bis: "2026-11-29" });
  });
  it("une autre KW affichée (passée ou future) : rien, état andereKw", () => {
    for (const d of ["2026-11-16", "2026-11-30", "2025-11-25"]) {
      const r = vorrat({ datum: d });
      expect(r.zustand, d).toBe("andereKw");
      expect(r.funktionen).toEqual([]);
    }
  });
  it("la semaine ouverte du Wochenplan n'est pas la KW en cours : rien, état planWoche", () => {
    const r = vorrat({ planMontag: "2026-11-30" });
    expect(r.zustand).toBe("planWoche");
    expect(r.planKw).toMatchObject({ kw: 49 });
    expect(vorrat({ planMontag: "2026-11-23" }).zustand).toBe("ok");
    expect(vorrat({ planMontag: null }).zustand, "inconnu : pas de contrôle").toBe("ok");
  });
  it("sans réponse du serveur ou sans file : ohneDaten (jamais un faux vide)", () => {
    expect(vorrat({ vorrat: null }).zustand).toBe("ohneDaten");
    expect(vorrat({ file: null }).zustand).toBe("ohneDaten");
    expect(vorrat({ heute: "kaputt" }).zustand).toBe("ohneDaten");
  });
  it("vorratKw : lundi–dimanche", () => {
    expect(vorratKw("2026-11-29")).toMatchObject({ von: "2026-11-23", bis: "2026-11-29" });
    expect(vorratKw("x")).toBeNull();
  });
});

describe("④ par fonction et par tâche", () => {
  it("fonctions portées seulement, titulaire d'abord ; tâches dans l'ordre ; tâche close → Ohne feste Aufgabe", () => {
    const r = vorrat();
    expect(r.funktionen.map((f) => [f.funktion_id, f.name, f.art])).toEqual([["ln", "Leistungsnachweise", "haupt"], ["tank", "Tank", "vertretung"]]);
    const ln = r.funktionen[0];
    expect(ln.themen.map((t) => [t.thema_id, t.titel, t.faelle.map((x) => x.regel)])).toEqual([
      [T.ln, "LN der Woche einsammeln", ["ln_fehlt"]],
      [T.lnPost, "LN-Postfach abarbeiten", ["ln_unterschrift_fehlt", "ln_ruecklauf_zu_pruefen"]],
    ]);
    const tank = r.funktionen[1];
    expect(tank.tage).toEqual(["2026-11-25", "2026-11-26"]);
    expect(tank.themen.map((t) => [t.thema_id, t.titel])).toEqual([[T.tank, "Tankbelege nachfassen"], [null, null]]);
    expect(r.anzahl).toBe(3 + 1 + 1 + 2 + 1);
  });
  it("une tâche archivée (absente du Bericht) ou d'une autre fonction → Ohne feste Aufgabe, jamais devinée", () => {
    const v = { ...VORRAT, signale: [{ typ: "ln_fehlt", funktion_id: "ln", thema_id: "t-inconnue" }, { typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.ln }] };
    const r = vorrat({ vorrat: v });
    for (const f of r.funktionen) expect(f.themen.map((t) => t.thema_id)).toEqual([null]);
  });
});

describe("⑤ dédoublonnage : id, tâche, Aufgaben — jamais le texte", () => {
  it("le même fait (même id) deux fois dans la file : une seule ligne", () => {
    const r = vorrat({ file: [...FILE, fall("ln_fehlt", "gesamt", { text: "LN fehlt (doublon)", anzahl: 3 })] });
    expect(alleFaelle(r).filter((x) => x.id === "ln_fehlt:gesamt")).toHaveLength(1);
    expect(alleFaelle(r).find((x) => x.id === "ln_fehlt:gesamt").text).toBe("LN fehlt");
  });
  it("deux faits au texte IDENTIQUE et aux id différents restent DEUX", () => {
    const zwei = [fall("ln_unterschrift_fehlt", "s7", { text: "Gleicher Text" }), fall("ln_unterschrift_fehlt", "s8", { text: "Gleicher Text" })];
    const r = vorrat({ file: zwei });
    const f = alleFaelle(r);
    expect(f.map((x) => x.id)).toEqual(["ln_unterschrift_fehlt:s7", "ln_unterschrift_fehlt:s8"]);
    expect(f.map((x) => x.text)).toEqual(["Gleicher Text", "Gleicher Text"]);
  });
  it("plusieurs règles sur la même tâche : UNE proposition qui liste ses faits", () => {
    const post = vorrat().funktionen[0].themen.find((t) => t.thema_id === T.lnPost);
    expect(post.faelle).toHaveLength(2);
  });
  it("contre les Aufgaben : une tâche liée par refId → aufgabe (statut, rôle), sans son texte", () => {
    const todos = [{ id: "a1", refTabelle: "entscheidungen", refId: "beleg_fehlt:gesamt", status: "in_arbeit", besitzerRolle: "kraftstoff", titel: "GEHEIM" },
      { id: "a2", refTabelle: "andere", refId: "ln_fehlt:gesamt", status: "offen" }];
    const f = alleFaelle(vorrat({ todos }));
    expect(f.find((x) => x.id === "beleg_fehlt:gesamt").aufgabe).toEqual({ id: "a1", status: "in_arbeit", besitzerRolle: "kraftstoff" });
    expect(f.find((x) => x.id === "ln_fehlt:gesamt").aufgabe, "autre refTabelle : pas liée").toBeNull();
    expect(JSON.stringify(f)).not.toContain("GEHEIM");
    expect(alleFaelle(vorrat({ todos: null })).every((x) => x.aufgabe === null), "todos non lus : aucune liaison inventée").toBe(true);
  });
});

describe("⑥ paie, fonctions non portées, vertretung, inconnus", () => {
  it("un code de paie mappé (par un état d'avant la garde) et présent dans la file : jamais dans la réserve", () => {
    const v = { ...VORRAT, signale: [...VORRAT.signale, ...VORRAT_LOHN_REGELN.map((typ) => ({ typ, funktion_id: "ln", thema_id: T.ln }))] };
    const file = [...FILE, ...VORRAT_LOHN_REGELN.map((r) => fall(r, "gesamt"))];
    const r = vorrat({ vorrat: v, file });
    for (const c of VORRAT_LOHN_REGELN) expect(alleFaelle(r).some((x) => x.regel === c), c).toBe(false);
  });
  it("une fonction mappée mais non portée cette KW : rien (nachweis_laeuft_ab → verwaltung)", () => {
    expect(alleFaelle(vorrat()).some((x) => x.regel === "nachweis_laeuft_ab")).toBe(false);
    expect(vorrat().funktionen.some((f) => f.funktion_id === "verwaltung")).toBe(false);
  });
  it("un jour hors de la KW dans traeger est ignoré ; titulaire un jour = haupt", () => {
    const v = { ...VORRAT, traeger: [...VORRAT.traeger, { funktion_id: "verwaltung", datum: "2026-11-30", art: "haupt" },
      { funktion_id: "tank", datum: "2026-11-27", art: "haupt" }] };
    const r = vorrat({ vorrat: v });
    expect(r.funktionen.some((f) => f.funktion_id === "verwaltung")).toBe(false);
    expect(r.funktionen.find((f) => f.funktion_id === "tank").art).toBe("haupt");
  });
  it("nicht gemessen : un inconnu, jamais un zéro ni un compte ; tout muet → stumm", () => {
    const file = [fall("ln_fehlt", "gesamt", { text: "LN fehlt — nicht gemessen", anzahl: null, nichtGemessen: true, schwere: "info" })];
    const r = vorrat({ file });
    expect(r.stumm).toBe(true);
    expect(r.anzahl).toBe(0);
    expect(alleFaelle(r)[0]).toMatchObject({ nichtGemessen: true, anzahl: null });
  });
  it("aucun fait : leer ; un fait sans id ou sans règle : ignoré", () => {
    expect(vorrat({ file: [] }).zustand).toBe("leer");
    expect(vorrat({ file: [{ regel: "ln_fehlt" }, { id: "x:1" }, null] }).zustand).toBe("leer");
  });
});

describe("⑦ la ligne pour « Geplant » — texte brut, rien n'est écrit", () => {
  const kw = vorratKw(HEUTE);
  it("geplantZeile : texte · nombre · objets · KW", () => {
    expect(geplantZeile({ text: "LN fehlt", anzahl: 3, objekte: [] }, kw)).toBe("LN fehlt · 3 · KW 48");
    expect(geplantZeile({ text: "Unterschrift fehlt", anzahl: 1, objekte: ["Baustelle Nord", "B", "C", "D"] }, kw)).toBe("Unterschrift fehlt · Baustelle Nord, B, C · KW 48");
    expect(geplantZeile({ text: "a\nb", anzahl: 1 }, kw)).toBe("a b · KW 48");
    expect(geplantZeile({ text: "x", nichtGemessen: true }, kw), "pas de ligne pour un inconnu").toBe("");
  });
  it("uebernahmeTage : les jours portés jusqu'à aujourd'hui (un jour futur n'accepte aucun texte)", () => {
    expect(uebernahmeTage({ tage: ["2026-11-23", "2026-11-25", "2026-11-26"] }, HEUTE)).toEqual(["2026-11-23", "2026-11-25"]);
  });
  it("geplantMitZeile : la ligne s'ajoute à la fin, rien n'est enlevé", () => {
    expect(geplantMitZeile("", "LN fehlt · KW 48")).toBe("LN fehlt · KW 48");
    expect(geplantMitZeile("Alt\n\n", "Neu")).toBe("Alt\nNeu");
    expect(geplantMitZeile(null, "Neu")).toBe("Neu");
    expect(geplantMitZeile("Alt", "  ")).toBe("Alt");
  });
});

describe("⑧ la file réelle, et la pureté", () => {
  it("entscheidungen() de la maison → réserve : ln_fehlt (compte) et beleg_fehlt, sans calcul de plus", () => {
    const file = entscheidungen({ lnFehlt: 3, belegeFehlen: 2, abwesenheitOffen: 4 });
    const r = vorrat({ file });
    const f = alleFaelle(r);
    expect(f.filter((x) => !x.nichtGemessen).map((x) => x.id).sort()).toEqual(["beleg_fehlt:gesamt", "ln_fehlt:gesamt"]);
    // les sources absentes du monde restent des inconnus nommés, jamais des zéros
    expect(f.filter((x) => x.nichtGemessen).map((x) => x.regel).sort()).toEqual(["kraftstoff_offen", "ln_ruecklauf_zu_pruefen", "ln_unterschrift_fehlt"]);
    expect(r.anzahl).toBe(5);
    expect(f.find((x) => x.id === "ln_fehlt:gesamt").anzahl).toBe(3);
    expect(f.some((x) => x.regel === "abwesenheit_offen")).toBe(false);
  });
  it("vorrat.js : aucun import React, aucune I/O (ni supabase, ni fetch, ni stockage)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src", "modules", "tagesbericht", "vorrat.js"), "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/from\s+["']react/);
    expect(src).not.toMatch(/supabase|fetch\(|localStorage|sessionStorage|indexedDB|XMLHttpRequest/);
    const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
    expect(imports).toEqual(["./logic.js", "../../lib/entscheidungen.js"]);
  });
});
