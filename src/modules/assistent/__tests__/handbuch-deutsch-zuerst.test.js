// ============================================================
//  SMART-JA02 · 12.11.2026 — DEUTSCH ZUERST (docs/PLAN-SMART-1112.md §5 JA2).
//  Interrupteur `josan.deutsch_zuerst` (AUS = prod), fiche
//  docs/schalter/josan-deutsch_zuerst.md. Code : modules/assistent/kiFluss.js.
//
//  FIN DU PLAN : sur 30 questions allemandes de banc, 0 citation d'un manuel
//  français quand une section allemande existe ; l'Unterweisung du profil
//  d'abord, puis `mitarbeiter-de` ; le français seulement en dernier, et dit
//  (« Nur auf Französisch verfügbar »).
//
//  ROUGE AVANT : la porte ignore l'interrupteur et cite le français (Fuhrpark,
//  Lohn, Material, Unterkunft, Geschäftsführung …). Le banc n'importe que ce
//  qui existe déjà (`handbuchAntwort`) : il rougit par assertion, pas par
//  import manquant.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { handbuchAntwort, handbuchNebenBefehl } from "../kiFluss.js";
import { handbuchSuche } from "../../../lib/assistent/handbuch.js";
import { HANDBUECHER } from "../../../lib/assistent/handbuchIndex.js";
import { gliedern } from "../../../lib/assistent/lesart.js";

const SCHALTER = "josan.deutsch_zuerst";
const ein = () => _readFromFuerBank({ [SCHALTER]: "ein" });
const aus = () => _readFromFuerBank(null);
afterEach(aus);

const FR = new Set(HANDBUECHER.filter((h) => /^Notice\b/i.test(String(h.titel || ""))).map((h) => h.h));
const k = (drole) => ({ drole, person: { name: "Profil", maId: "ma-x" }, sprache: "de" });
const hefte = (a) => (a ? a.saetze : []).map((s) => /^Handbuch ([^#\s]+)/.exec(String(s.quelleText || ""))).filter(Boolean).map((m) => m[1]);
const LEER = new Set(["morgen", "heute", "gestern", "uebermorgen", "bitte", "einmal", "wieder", "zeigen", "machen", "welche", "welcher", "welches"]);
const traegt = (x) => (x.woerter || []).some((w) => String(w).length >= 6 && !LEER.has(w));
const passend = (q) => handbuchSuche(q, { max: 100000 }).filter(traegt);

/** Trente questions allemandes, chacune posée par un profil (null = Mitarbeiter). */
const FRAGEN30 = [
  ["master", "Wie lade ich einen Benutzer ein und setze seine Rechte?"],
  ["chefin", "Wie lese ich die Zahlen der Geschäftsführung?"],
  ["teamleiter", "Wie verteile ich Aufgaben im Team?"],
  ["einsatzleiter", "Wie plane ich eine Schicht im Wochenplan?"],
  ["statistiker", "Wie lese ich die Statistik?"],
  ["kraftstoff", "Wie prüfe ich einen Tankbeleg?"],
  ["fuhrpark", "Wie weise ich ein Fahrzeug zu?"],
  ["verwaltung", "Wie lege ich einen Mitarbeiter an?"],
  ["lohn", "Wie prüfe ich den Lohn des Monats?"],
  ["material", "Wie gebe ich Material aus?"],
  ["lnb", "Wie bereite ich einen Leistungsnachweis vor?"],
  ["projektmanager", "Wie lege ich einen Nachtrag an?"],
  ["unterkunft", "Wie buche ich eine Unterkunft?"],
  ["fahrgemeinschaft", "Wie stelle ich eine Fahrgemeinschaft zusammen?"],
  ["qm", "Wie erfasse ich eine Abweichung?"],
  [null, "Wie unterschreibe ich meinen Leistungsnachweis?"],
  ["fuhrpark", "Wann läuft der TÜV eines Fahrzeugs ab?"],
  ["lohn", "Wie exportiere ich die Lohnabrechnung?"],
  ["material", "Wie buche ich die Rückgabe von Material?"],
  ["unterkunft", "Wie beende ich eine Unterkunft?"],
  ["chefin", "Wie entscheide ich über einen Bericht?"],
  ["einsatzleiter", "Wie bestätige ich eine Schicht?"],
  ["verwaltung", "Wie fordere ich einen Nachweis an?"],
  ["kraftstoff", "Wie bearbeite ich eine Kraftstoff-Anfrage?"],
  ["teamleiter", "Wie eskaliere ich ein Problem?"],
  ["qm", "Wie prüfe ich die Wirksamkeit einer Maßnahme?"],
  ["master", "Wie sichere ich die Daten des Systems?"],
  [null, "Wie lade ich einen Tankbeleg hoch?"],
  [null, "Wo sehe ich meinen Treffpunkt?"],
  ["statistiker", "Was ist der Rechnungsausgang?"],
];

describe("SMART-JA02 · Deutsch zuerst — EIN", () => {
  it("trente questions allemandes, chacune par un profil", () => {
    expect(FRAGEN30).toHaveLength(30);
  });

  it("0 citation française quand une section allemande répond (fin du plan)", () => {
    ein();
    const fehler = [];
    for (const [drole, q] of FRAGEN30) {
      if (!passend(q).some((x) => !FR.has(x.handbuch))) continue;
      const fr = hefte(handbuchAntwort(q, { erkannt: false }, "de", k(drole))).filter((h) => FR.has(h));
      if (fr.length) fehler.push(`${drole || "mitarbeiter"} « ${q} » → ${fr.join(", ")}`);
    }
    expect(fehler, fehler.join("\n")).toEqual([]);
  });

  it("une section allemande qui répond est citée (jamais le silence à sa place)", () => {
    ein();
    const stumm = [];
    for (const [drole, q] of FRAGEN30) {
      if (!passend(q).some((x) => !FR.has(x.handbuch))) continue;
      if (!hefte(handbuchAntwort(q, { erkannt: false }, "de", k(drole))).length) stumm.push(q);
    }
    expect(stumm, stumm.join(" | ")).toEqual([]);
  });

  it("l'Unterweisung du profil d'abord, quand elle répond", () => {
    ein();
    const fehler = [];
    for (const [drole, q] of FRAGEN30) {
      const eigen = "unterweisung-" + (drole || "mitarbeiter");
      if (!passend(q).some((x) => x.handbuch === eigen)) continue;
      const h = hefte(handbuchAntwort(q, { erkannt: false }, "de", k(drole)));
      if (h[0] !== eigen) fehler.push(`${drole || "mitarbeiter"} « ${q} » → ${h[0]} au lieu de ${eigen}`);
    }
    expect(fehler, fehler.join("\n")).toEqual([]);
  });

  it("puis `mitarbeiter-de` avant les autres manuels allemands", () => {
    ein();
    // Rang : Unterweisung propre (0), `mitarbeiter-de` (1), le reste allemand (2) — jamais en descendant.
    const rang = (drole) => (h) => (h === "unterweisung-" + (drole || "mitarbeiter") ? 0 : h === "mitarbeiter-de" ? 1 : 2);
    for (const [drole, q] of FRAGEN30) {
      const r = hefte(handbuchAntwort(q, { erkannt: false }, "de", k(drole))).map(rang(drole));
      for (let i = 1; i < r.length; i += 1) expect(r[i], `${drole} « ${q} » : ${r.join(",")}`).toBeGreaterThanOrEqual(r[i - 1]);
    }
    // QM n'a pas d'Unterweisung propre : « Wie lade ich einen Tankbeleg hoch? » touche l'Unterweisung
    // Mitarbeiter (en tête de la recherche), `mitarbeiter-de` et l'Unterweisung Kraftstoff ; `mitarbeiter-de` passe en tête.
    const q2 = "Wie lade ich einen Tankbeleg hoch?";
    expect(passend(q2).some((x) => x.handbuch === "mitarbeiter-de")).toBe(true);
    expect(passend(q2)[0].handbuch, "le cas ne prouve rien si la recherche le met déjà en tête").not.toBe("mitarbeiter-de");
    expect(hefte(handbuchAntwort(q2, { erkannt: false }, "de", k("qm")))[0]).toBe("mitarbeiter-de");
  });

  it("seul le français répond : il est cité ET c'est dit, en allemand (« Nur auf Französisch verfügbar »)", () => {
    ein();
    const q = "Was ist der Rechnungsausgang?";
    const p = passend(q);
    expect(p.length, "la question doit toucher un manuel").toBeGreaterThan(0);
    expect(p.every((x) => FR.has(x.handbuch)), "la question ne doit toucher que du français").toBe(true);
    const a = handbuchAntwort(q, { erkannt: false }, "de", k("statistiker"));
    expect(hefte(a).length).toBeGreaterThan(0);
    const hinweis = a.saetze.find((s) => /Nur auf Französisch verfügbar/.test(s.text));
    expect(hinweis, "le français servi sans prévenir").toBeTruthy();
    expect(hinweis.grenze).toBe(true);
    // L'écran la range dans les réserves (« Hinweise »), pas parmi les faits.
    const g = gliedern(a);
    expect(JSON.stringify(g)).toContain("Nur auf Französisch verfügbar");
  });

  it("à côté de l'ordre « Öffnen und zeigen », la même règle (le profil passe aussi)", () => {
    ein();
    const befehl = { auftrag: { id: "oeffnen" } };
    const q = "Wie weise ich ein Fahrzeug zu?";
    const a = handbuchNebenBefehl(befehl, q, { erkannt: false }, "de", k("fuhrpark"));
    expect(hefte(a).length).toBeGreaterThan(0);
    expect(hefte(a).filter((h) => FR.has(h))).toEqual([]);
    expect(hefte(a)[0]).toBe("unterweisung-fuhrpark");
  });

  it("une question reconnue par le Faktenraum ne cite toujours aucun manuel", () => {
    ein();
    expect(handbuchAntwort("Wie weise ich ein Fahrzeug zu?", { erkannt: true }, "de", k("fuhrpark"))).toBeNull();
  });

  it("une question française d'un profil réglé en français : rien ne change", () => {
    const q = "Comment attribuer un véhicule ?";
    aus();
    const vorher = handbuchAntwort(q, { erkannt: false }, "fr", k("fuhrpark"));
    ein();
    expect(handbuchAntwort(q, { erkannt: false }, "fr", k("fuhrpark"))).toEqual(vorher);
  });
});

describe("SMART-JA02 · Deutsch zuerst — AUS = prod", () => {
  it("AUS : la réponse est celle d'hier, octet pour octet (avec ou sans profil)", () => {
    aus();
    for (const [drole, q] of FRAGEN30) {
      expect(handbuchAntwort(q, { erkannt: false }, "de", k(drole)), q).toEqual(handbuchAntwort(q, { erkannt: false }, "de"));
    }
    // Le cas qui a motivé l'étape reste tel quel en AUS : la notice française du Fuhrpark.
    expect(hefte(handbuchAntwort("Wie weise ich ein Fahrzeug zu?", { erkannt: false }, "de", k("fuhrpark")))).toContain("fuhrpark");
  });

  it("une autre valeur que « ein » vaut AUS", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const a = handbuchAntwort("Wie weise ich ein Fahrzeug zu?", { erkannt: false }, "de", k("fuhrpark"));
    expect(hefte(a)).toContain("fuhrpark");
  });
});

describe("SMART-JA02 · la fiche de l'interrupteur", () => {
  const FICHE = new URL("../../../../docs/schalter/josan-deutsch_zuerst.md", import.meta.url);
  it("docs/schalter/josan-deutsch_zuerst.md existe, nomme l'interrupteur et son défaut AUS", () => {
    expect(existsSync(FICHE)).toBe(true);
    const t = readFileSync(FICHE, "utf8");
    expect(t).toContain(SCHALTER);
    expect(t).toMatch(/AUS/);
    expect(t).toContain("kiFluss.js");
  });
});
