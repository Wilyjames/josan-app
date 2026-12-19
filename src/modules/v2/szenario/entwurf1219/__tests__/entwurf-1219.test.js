// V2 · K-VEROEFF-ENTWURF (compte 3, 19.12.2026) — banc : un brouillon garde ses hypothèses ; publication différée = libellé propre
// (concept §5.5 l.364 ; E1-196, E1-197). ① clé AUS : portes null, aucun fichier existant modifié, aucun importeur ; ② brouillon :
// figé, relu à l'identique, texte modifié refusé, recalcul = nouveau brouillon (original intact) ; ③ base changée / non lue ;
// ④ publication : faite / prévue / en retard / aucune / non lue + notifications retenues ≠ isolé ; ⑤ état de travail ; ⑥ règles.
// Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin, sous surveillant. AUCUN PGlite.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { entwurfAnlegen, entwurfSerialisieren, entwurfLesen, entwurfNeuBerechnen, grundlageVergleich, veroeffentlichungText, arbeitsStandText,
  entwurf, entwurfRelesen, veroeffentlichung, arbeitsStand, entwurfAn, V2_ENTWURF_1219, ENTWURF_TEXT } from "../entwurf.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { reinheit } from "../../../kern/__tests__/reinheit.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
/** La ligne exacte du lot dans la liste pilote (plan.js, SCHLUESSEL). */
const PLAN_LIGNE = "  { key: \"concept:v2_entwurf_1219\", phase: \"vorbereitung\", sieht: MOTOR, was: \"Entwurf mit Annahmen, geplante Veröffentlichung (Motor)\" },   // compte 3 (pilot-173-174 ①)";
/** Liste FERMÉE des fichiers de l'app qui ont le droit d'importer le moteur du lot : aucun. */
const IMPORTEURE_ERLAUBT = [];
const PAIE = /lohn|AbwesenheitenView|vertretungQuelle|maLohnSicht|(^|\/)woche\.js$/i;
const T = berlinMinuten("2026-12-14", "16:00");
const ANNAHMEN = { ausfall: { funktion: "SA", tage: ["2026-12-15", "2026-12-16"] }, verstaerkung: 2, quelle: "Szenario Ausfall" };
const BASIS_LESUNG = { planVersion: "v12", gelesenAm: T, quellen: { Wochenplan: "gelesen", Fuhrpark: "gelesen", Unterkunft: "nicht gelesen" } };
const neu = () => entwurfAnlegen({ titel: "Ausfall SA Mittwoch", annahmen: ANNAHMEN, ergebnis: { offen: 2 }, basis: BASIS_LESUNG, am: T });

describe("① clé AUS : rien", () => {
  it("portes null pour carte absente, {}, aus, ja, qui lève ; « an » → le calcul", () => {
    for (const k of [undefined, null, {}, { [V2_ENTWURF_1219]: "aus" }, { [V2_ENTWURF_1219]: "ja" }, { get [V2_ENTWURF_1219]() { throw new Error("x"); } }]) {
      expect(entwurfAn(k)).toBe(false);
      expect(entwurf(k, { titel: "x", annahmen: { a: 1 } })).toBe(null);
      expect(entwurfRelesen(k, "{}")).toBe(null);
      expect(veroeffentlichung(k, { jetzt: T })).toBe(null);
      expect(arbeitsStand(k, "real")).toBe(null);
    }
    const AN = { [V2_ENTWURF_1219]: "an" };
    expect(entwurf(AN, { titel: "Ausfall SA Mittwoch", annahmen: ANNAHMEN, ergebnis: { offen: 2 }, basis: BASIS_LESUNG, am: T })).toEqual(neu());
    expect(arbeitsStand(AN, "hypothese")).toBe("Hypothese auf Kopie — keine Änderung am Einsatzplan");
  });
  it("fichiers du lot seulement (sans sha figé) : dossier fermé, une ligne exacte dans plan.js ; aucun importeur du moteur", () => {
    // REFUS A9 (12:41Z) : plus AUCUN diff contre un sha figé (l'essai avance : un fichier neuf de l'essai faisait rougir ①).
    // On vérifie les SEULS fichiers du lot : le dossier du lot = liste fermée ; plan.js = exactement UNE ligne portant la clé, à l'identique.
    const PLAN_JS = "src/modules/v2/pilot/plan.js";
    expect(lies(PLAN_JS).split("\n").filter((l) => l.includes(`"${V2_ENTWURF_1219}"`))).toEqual([PLAN_LIGNE]);
    const dossier = (d) => fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? dossier(`${d}/${e.name}`) : [`${d}/${e.name}`]));
    expect(dossier("src/modules/v2/szenario/entwurf1219").sort()).toEqual(["src/modules/v2/szenario/entwurf1219/__tests__/entwurf-1219.test.js", "src/modules/v2/szenario/entwurf1219/entwurf.js"]);
    const alle = (d) => fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true }).flatMap((e) => {
      const r = `${d}/${e.name}`;
      if (PAIE.test(r) || r === "src/modules/v2/szenario/entwurf1219") return [];
      return e.isDirectory() ? alle(r) : (/\.(js|jsx|mjs)$/.test(e.name) ? [r] : []);
    });
    expect(alle("src").filter((f) => lies(f).includes("entwurf1219/"))).toEqual(IMPORTEURE_ERLAUBT);
  });
});

describe("② un brouillon garde ses hypothèses", () => {
  it("créé : figé, id déterministe « entw-… », copie (l'entrée modifiée ensuite ne change rien)", () => {
    const eingabe = JSON.parse(JSON.stringify(ANNAHMEN));
    const r = entwurfAnlegen({ titel: "Ausfall SA Mittwoch", annahmen: eingabe, basis: BASIS_LESUNG, am: T });
    expect(r.ok).toBe(true);
    expect(r.entwurf.id).toMatch(/^entw-[0-9a-f]{16}$/);
    eingabe.verstaerkung = 99;
    expect(r.entwurf.annahmen.verstaerkung).toBe(2);
    expect(Object.isFrozen(r.entwurf.annahmen.ausfall)).toBe(true);
    expect(() => { r.entwurf.annahmen.verstaerkung = 5; }).toThrow();
    expect(entwurfAnlegen({ titel: "Ausfall SA Mittwoch", annahmen: { ...ANNAHMEN }, basis: BASIS_LESUNG, am: T }).entwurf.id).toBe(r.entwurf.id);
  });
  it("stocké puis relu : hypothèses IDENTIQUES ; texte modifié → refusé ; texte illisible → « nicht gelesen »", () => {
    const e = neu().entwurf;
    const text = entwurfSerialisieren(e);
    const l = entwurfLesen(text);
    expect(l.ok).toBe(true);
    expect(l.entwurf).toEqual(e);
    expect(l.entwurf.annahmen).toEqual(ANNAHMEN);
    expect(entwurfLesen(text.replace('"verstaerkung":2', '"verstaerkung":3'))).toEqual({ ok: false, grund: "Entwurf verändert — Kennung passt nicht" });
    for (const x of ["", "kein json", "{}", JSON.stringify({ format: "anders", id: e.id })]) expect(entwurfLesen(x)).toEqual({ ok: false, grund: "nicht gelesen" });
  });
  it("recalcul : un NOUVEAU brouillon (mêmes hypothèses, renvoie à l'origine) ; l'original reste tel quel", () => {
    const e = neu().entwurf;
    const vorher = entwurfSerialisieren(e);
    const r = entwurfNeuBerechnen(e, { rechne: (a) => ({ offen: a.verstaerkung - 2 }), basis: { ...BASIS_LESUNG, planVersion: "v13" }, am: T + 60 });
    expect(r.ok).toBe(true);
    expect(r.neu.id).not.toBe(e.id);
    expect(r.neu.stammtVon).toBe(e.id);
    expect(r.neu.annahmen).toEqual(e.annahmen);
    expect(r.neu.ergebnis).toEqual({ offen: 0 });
    expect(entwurfSerialisieren(r.original)).toBe(vorher);
  });
  it("refus : sans hypothèses, sans titre, avec une clé de paie ou de motif d'absence", () => {
    expect(entwurfAnlegen({ titel: "x", annahmen: {} })).toEqual({ ok: false, grund: "Ohne Annahmen kein Entwurf" });
    expect(entwurfAnlegen({ titel: "", annahmen: { a: 1 } }).ok).toBe(false);
    expect(entwurfAnlegen({ titel: "x", annahmen: { stundensatz: 20 } }).grund).toBe("Lohn- oder Abwesenheitsangaben sind im Entwurf nicht erlaubt");
    expect(entwurfAnlegen({ titel: "x", annahmen: { a: 1 }, basis: { abwesenheitsgrund: "x" } }).ok).toBe(false);
  });
});

describe("③ la base du brouillon", () => {
  const e = neu().entwurf;
  it("inchangée ; version changée ; source non lue maintenant ; base absente → « nicht gelesen »", () => {
    const ganz = { ...BASIS_LESUNG, quellen: { Wochenplan: "gelesen", Fuhrpark: "gelesen" } };
    const eg = { ...e, basis: ganz };
    expect(grundlageVergleich(eg, ganz)).toEqual({ gleich: true, saetze: ["Grundlage unverändert"] });
    expect(grundlageVergleich(eg, { ...ganz, planVersion: "v13" })).toEqual({ gleich: false, saetze: ["Grundlage geändert — neu berechnen; der Entwurf bleibt erhalten", "Planversion v12 → v13"] });
    // une source non lue au brouillon ET maintenant : jamais « unverändert »
    expect(grundlageVergleich(e, BASIS_LESUNG)).toEqual({ gleich: null, saetze: ["Grundlage: nicht gelesen", "Unterkunft: nicht gelesen"] });
    // « Unterkunft » n'était pas lue dans le brouillon et ne l'est toujours pas : dite « nicht gelesen », jamais « unverändert »
    const z = grundlageVergleich({ ...e, basis: { ...BASIS_LESUNG, quellen: { Wochenplan: "gelesen" } } }, { ...BASIS_LESUNG, quellen: { Wochenplan: "gelesen", Fuhrpark: "nicht gelesen" } });
    expect(z).toEqual({ gleich: null, saetze: ["Grundlage: nicht gelesen", "Fuhrpark: nicht gelesen"] });
    expect(grundlageVergleich(e, null)).toEqual({ gleich: null, saetze: ["Grundlage: nicht gelesen"] });
  });
});

describe("④ publication différée : un libellé propre", () => {
  const J = berlinMinuten("2026-12-14", "18:00");
  it("faite, prévue, en retard, aucune, heure non lue", () => {
    expect(veroeffentlichungText({ veroeffentlichtAm: T, jetzt: J }).saetze).toEqual(["Veröffentlicht am 14.12.2026, 16:00"]);
    expect(veroeffentlichungText({ geplantAm: berlinMinuten("2026-12-15", "06:00"), jetzt: J })).toEqual({ art: "geplant", saetze: ["Veröffentlichung geplant für 15.12.2026, 06:00 — für Mitarbeiter noch nicht sichtbar"] });
    expect(veroeffentlichungText({ geplantAm: T, jetzt: J })).toEqual({ art: "ueberfaellig", saetze: ["Veröffentlichung war für 14.12.2026, 16:00 geplant — nicht bestätigt"] });
    expect(veroeffentlichungText({ jetzt: J })).toEqual({ art: "keine", saetze: ["Nicht veröffentlicht"] });
    expect(veroeffentlichungText({ geplantAm: T })).toEqual({ art: "nicht_gelesen", saetze: ["Veröffentlichung: nicht gelesen"] });
  });
  it("notifications retenues seulement : dit que le plan reste visible (aucune isolation supposée)", () => {
    expect(veroeffentlichungText({ veroeffentlichtAm: T, jetzt: J, nurBenachrichtigungZurueck: true }).saetze).toContain(ENTWURF_TEXT.NUR_BENACHRICHTIGUNG);
  });
});

describe("⑤ état de travail et ⑥ règles", () => {
  it("trois états ; inconnu → « nicht gelesen », jamais « Realer Stand » par défaut", () => {
    expect(["real", "hypothese", "entscheidung"].map(arbeitsStandText)).toEqual(["Realer Stand", "Hypothese auf Kopie — keine Änderung am Einsatzplan", "Entscheidung zur Anwendung — wird vor dem Anwenden neu geprüft"]);
    expect(arbeitsStandText("x")).toBe("Arbeitsstand: nicht gelesen");
    expect(arbeitsStandText(undefined)).toBe("Arbeitsstand: nicht gelesen");
  });
  it("pureté (tous imports suivis) : ni woche.js, ni paie, ni supabase, ni réseau ; aucune horloge ; aucun lookbehind", () => {
    const f = path.join(WURZEL, "src/modules/v2/szenario/entwurf1219/entwurf.js");
    const r = reinheit(f);
    expect(r.verboten).toEqual([]);
    expect(r.dateien.map((x) => path.relative(WURZEL, x)).filter((x) => /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|(^|\/)supabase\.js$/i.test(x))).toEqual([]);
    const s = lies("src/modules/v2/szenario/entwurf1219/entwurf.js");
    expect(s).not.toMatch(/Date\.now|new Date\(\)|localStorage|\.rpc\(|\.from\(/);
    expect(s).not.toMatch(/\(\?<[!=]/);
  });
  it("fiche : titre de la clé, Profil, Empfehlung: an, Rückweg, Standardwerte, Lohn/Projekte", () => {
    const f = lies("docs/schalter/concept-v2-entwurf-1219.md");
    expect(f.startsWith(`# ${V2_ENTWURF_1219} `)).toBe(true);
    for (const x of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(x);
  });
});
