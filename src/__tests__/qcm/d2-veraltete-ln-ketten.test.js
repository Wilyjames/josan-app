// ============================================================
//  QCM D2 (30.10.2026) — DIE VERALTETEN LN-KETTEN WERDEN AUFGELISTET,
//  NICHT NACHGEZOGEN.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID D2) : « Chaînes de LN périmées
//  en production ». Antwort, wörtlich : « a) Liste en lecture seule, puis
//  mise à jour chaîne par chaîne par le LN-Management ».
//
//  DIE ANTWORT IST EINE GRENZE, NICHT NUR EINE REIHENFOLGE — und ④ ist
//  darum die wichtigste Wache dieses Bancs. Eine Kette ist ein Dossier mit
//  einem ausdrücklichen Ja je Schritt (`lib/ketten/repository.js` : « AUCUN
//  EFFET SANS UN OUI, ET LE OUI EST TRACÉ »). Hunderte davon in einem
//  Sammellauf weiterzuschieben wäre genau das Ja, das niemand gegeben hat.
//  Darum darf in diesem Los NICHTS entstehen, das schreibt: kein
//  `--anwenden`, keine Tür, kein `sSet`. ④ prüft das an der Quelle, nicht
//  am Vorsatz.
//
//  Die Antwort nennt keine Frist. ENTSCHIEDEN: 30 Tage ohne eine einzige
//  Geste (im Kopf von `lib/ketten/veraltet.js` begründet). Dieses Banc
//  bringt seine eigene Uhr mit, damit sein Urteil nicht mit der Zeit kippt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ketteVeraltet, veralteteKetten, veralteteZaehlung, ketteBewegtAm,
  KETTE_VERFALL_TAGE, KETTE_VERFALL_MS, KETTE_OFFEN_STAENDE }
  from "../../lib/ketten/veraltet.js";
import { argumenteFehler, argumenteLesen, bericht, SCHALTER }
  from "../../../scripts/qcm/d2-veraltete-ln-ketten.mjs";

const MODUL = readFileSync(fileURLToPath(new URL("../../lib/ketten/veraltet.js", import.meta.url)), "utf8");
const SKRIPT = readFileSync(fileURLToPath(new URL("../../../scripts/qcm/d2-veraltete-ln-ketten.mjs", import.meta.url)), "utf8");

/** Nur der CODE, ohne Kommentare. Die Köpfe dieser zwei Dateien SPRECHEN über
 *  `sSet` und über das Repository, um zu sagen, dass sie es nicht anfassen —
 *  eine Wache, die den Kommentar liest, würde genau diese Erklärung
 *  bestrafen und wäre keine Wache, sondern ein Zufall. */
const nurCode = (q) => q.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ")
  .replace(/([^:])\/\/.*$/gm, "$1");
const MODUL_CODE = nurCode(MODUL);
const SKRIPT_CODE = nurCode(SKRIPT);

const JETZT = Date.parse("2026-10-30T18:00:00.000Z");
const TAG = 86400000;
const vor = (t) => new Date(JETZT - t * TAG).toISOString();

const schritt = (code, stand) => ({ code, stand, rang: 0 });
/** Eine Kette, wie `vorbereiten` sie schreibt. */
const kette = (id, { schritte = [schritt("plan_ersetzen", "offen")], tage = 40,
  abgebrochen = null, eroeffnet = null } = {}) => ({
  id, kette: "abwesenheit", kontext: {}, basis: {}, schritte, abgebrochen,
  eroeffnetAm: eroeffnet || vor(tage + 5), geaendertAm: vor(tage),
});

describe("D2 ① was « périmée » heisst: offen und lange unbewegt", () => {
  it("die Frist ist 30 Tage, als benannte Konstante", () => {
    expect(KETTE_VERFALL_TAGE).toBe(30);
    expect(KETTE_VERFALL_MS).toBe(30 * TAG);
  });

  it("eine offene Kette ohne Bewegung seit mehr als der Frist ist veraltet", () => {
    expect(ketteVeraltet(kette("k1", { tage: 31 }), JETZT)).toBe(true);
    expect(ketteVeraltet(kette("k1", { tage: 400 }), JETZT)).toBe(true);
  });

  it("eine Kette, die noch bewegt wird, ist NICHT veraltet", () => {
    expect(ketteVeraltet(kette("k1", { tage: 0 }), JETZT)).toBe(false);
    expect(ketteVeraltet(kette("k1", { tage: 29 }), JETZT)).toBe(false);
    expect(ketteVeraltet(kette("k1", { tage: 30 }), JETZT)).toBe(false);   // die Grenze selbst noch nicht
  });

  it("eine ERLEDIGTE Kette ist fertig, nicht veraltet", () => {
    const k = kette("k2", { tage: 400, schritte: [schritt("a", "erledigt"), schritt("b", "erledigt")] });
    expect(ketteVeraltet(k, JETZT)).toBe(false);
  });

  it("eine ABGEBROCHENE Kette ist entschieden, nicht veraltet", () => {
    const k = kette("k3", { tage: 400, abgebrochen: { grund: "Anlass entfallen" } });
    expect(ketteVeraltet(k, JETZT)).toBe(false);
  });

  it("eine TEILWEISE erledigte Kette ist offen — und kann veralten", () => {
    const k = kette("k4", { tage: 90, schritte: [schritt("a", "erledigt"), schritt("b", "offen")] });
    expect(KETTE_OFFEN_STAENDE).toContain("teilweise");
    expect(ketteVeraltet(k, JETZT)).toBe(true);
  });

  it("OHNE lesbares Datum kein Urteil — sonst stünde sie für immer auf der Liste", () => {
    expect(ketteBewegtAm({ id: "x" })).toBe(null);
    expect(ketteVeraltet({ id: "x", schritte: [schritt("a", "offen")] }, JETZT)).toBe(false);
    expect(ketteVeraltet({ id: "x", schritte: [schritt("a", "offen")], geaendertAm: "irgendwann" }, JETZT)).toBe(false);
    expect(ketteVeraltet(null, JETZT)).toBe(false);
    expect(ketteVeraltet("k", JETZT)).toBe(false);
  });

  it("`geaendertAm` zählt, sonst `eroeffnetAm`", () => {
    expect(ketteBewegtAm({ geaendertAm: vor(2), eroeffnetAm: vor(99) })).toBe(JETZT - 2 * TAG);
    expect(ketteBewegtAm({ eroeffnetAm: vor(99) })).toBe(JETZT - 99 * TAG);
  });
});

describe("D2 ② die Liste sagt dem LN-Management, was es einzeln anfassen soll", () => {
  const alle = [
    kette("alt-1", { tage: 100 }),
    kette("alt-2", { tage: 45, schritte: [schritt("a", "erledigt"), schritt("b", "zu_genehmigen")] }),
    kette("frisch", { tage: 1 }),
    kette("fertig", { tage: 200, schritte: [schritt("a", "erledigt")] }),
  ];

  it("nur die veralteten stehen drin, die längste Stille zuerst", () => {
    const l = veralteteKetten(alle, JETZT);
    expect(l.map((z) => z.id)).toEqual(["alt-1", "alt-2"]);
    expect(l[0].tageOhneBewegung).toBe(100);
    expect(l[1].tageOhneBewegung).toBe(45);
  });

  it("jede Zeile nennt Kette, Stand und die noch offenen Schritte", () => {
    const l = veralteteKetten(alle, JETZT);
    expect(l[0]).toMatchObject({ kette: "abwesenheit", stand: "vorbereitet" });
    expect(l[0].offeneCodes).toContain("plan_ersetzen");
    expect(l[1].stand).toBe("teilweise");
    expect(l[1].offeneCodes).toContain("b");
  });

  it("die Zählung sagt gesamt, offen und veraltet — je Kettenart", () => {
    const z = veralteteZaehlung(alle, JETZT);
    expect(z).toMatchObject({ ketten: 4, offen: 3, veraltet: 2 });
    expect(z.jeKette).toEqual({ abwesenheit: 2 });
  });

  it("nichts und Unsinn ergeben eine leere Liste, keinen Absturz", () => {
    expect(veralteteKetten(null, JETZT)).toEqual([]);
    expect(veralteteKetten([null, "x", 7], JETZT)).toEqual([]);
    expect(veralteteZaehlung(null, JETZT)).toMatchObject({ ketten: 0, veraltet: 0 });
  });
});

describe("D2 ③ das Werkzeug liest, und sein Bericht ist vollständig", () => {
  it("die Welt muss genannt sein", () => {
    expect(argumenteFehler({ welt: "" })).toMatch(/staging oder production/);
    expect(argumenteFehler({ welt: "prod" })).toMatch(/staging oder production/);
    expect(argumenteFehler({ welt: "staging" })).toBe(null);
    expect(argumenteFehler({ welt: "production" })).toBe(null);
  });

  it("eine unbekannte Angabe wird genannt, nicht verschluckt", () => {
    expect(argumenteFehler({ welt: "staging", unbekannt: ["--loeschen"] })).toMatch(/--loeschen/);
  });

  it("`--tage` braucht eine Zahl", () => {
    expect(argumenteFehler({ welt: "staging", tage: 0 })).toMatch(/grösser 0/);
    expect(argumenteFehler({ welt: "staging", tage: NaN })).toMatch(/grösser 0/);
    expect(argumenteFehler({ welt: "staging", tage: 45 })).toBe(null);
  });

  it("die Kommandozeile wird gelesen, wie sie geschrieben steht", () => {
    expect(argumenteLesen(["production", "--tage", "45", "--json", "b.json"]))
      .toMatchObject({ welt: "production", tage: 45, json: "b.json", anwenden: false });
    expect(SCHALTER).toEqual(["--tage", "--json"]);
  });

  it("der Bericht trägt Frist, Zählung, Liste und den nächsten Schritt", () => {
    const b = bericht([kette("alt", { tage: 99 })], { jetzt: JETZT, tage: 30 });
    expect(b.frist_tage).toBe(30);
    expect(b.zaehlung.veraltet).toBe(1);
    expect(b.ketten).toHaveLength(1);
    expect(b.naechster_schritt).toContain("Kette für Kette");
    expect(b.naechster_schritt).toContain("schreibt nichts");
  });
});

describe("D2 ④ DIE GRENZE: es entsteht nichts, das schreibt", () => {
  it("`--anwenden` wird mit Grund VERWEIGERT, nicht stillschweigend ignoriert", () => {
    const r = argumenteFehler({ welt: "production", anwenden: true });
    expect(r).toBeTruthy();
    expect(r).toContain("schreibt nichts");
    expect(r).toContain("LN-Management");
    expect(r).toContain("nicht im Sammellauf");
  });

  it("auch `--produktion-bestaetigt` öffnet keinen Schreiblauf", () => {
    expect(argumenteLesen(["production", "--produktion-bestaetigt"]).anwenden).toBe(true);
    expect(argumenteFehler(argumenteLesen(["production", "--produktion-bestaetigt"]))).toContain("schreibt nichts");
  });

  it("das reine Modul hat keine Schreibfunktion und keine Tür", () => {
    expect(MODUL_CODE).not.toMatch(/\bsSet\b|\bsetItem\b|repository\.|nachziehen|aktualisieren|schrittAusfuehren/);
    const importe = [...MODUL_CODE.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    expect(importe, "nur die reine Stand-Rechnung").toEqual(["./kette.js"]);
  });

  it("das Werkzeug ruft keine Tür und schreibt keine Daten", () => {
    expect(SKRIPT_CODE).not.toMatch(/\bsSet\b|kettenRepository|schrittAusfuehren|freigeben\(/);
    // writeFileSync gibt es, aber nur fuer `--json` NEBEN den Daten.
    const schreib = [...SKRIPT_CODE.matchAll(/writeFileSync\(([^)]*)\)/g)].map((m) => m[1]);
    expect(schreib).toHaveLength(1);
    expect(schreib[0]).toContain("a.json");
  });

  it("und es gibt kein `--anwenden` in seiner Schalterliste", () => {
    expect(SCHALTER).not.toContain("--anwenden");
    expect(SCHALTER).not.toContain("--produktion-bestaetigt");
  });
});
