// ============================================================
//  M40-P8 · 06.12.2026 — LIBELLÉS DES LIENS PLUS ANCIENS (lot « alt », demandé par M3 09:45Z, après la porte visuelle de
//  netz-libelles-1206). La SOURCE d'un lien, dans la vue « Verbindungen (Stufe) » et dans la Quelle d'une proposition, est
//  un libellé allemand déjà écrit ailleurs dans l'app, jamais l'id technique. La CIBLE ne change pas : le nom du modèle
//  (table des Abläufe) s'il est là, sinon l'id — règle existante (netz-verbindungen-sicht).
//  Aucune clé ne porte ces liens : le rendu change, mais SEULEMENT le texte (⓪). Un défaut par commit, rouge avant / vert après.
//   ⓪ structure inchangée : la vue Verbindungen (titres masqués) et les 170 propositions (Quelle masquée) = md5 de la base
//      d5f6d44218 ; ids, ordre, groupes, « neu », Stand, Anlass, wenn identiques ;
//   ① Meldung : la source « glocke:<typ> » dit le texte de GLOCKE_TEXT (celui que la proposition montre déjà) ;
//   ② Regel : la source « regel:<code> » dit le texte de la règle dans entscheidungen.js (regelVon(code).text, le titre que
//      l'app montre déjà pour cette décision) ;
//   ③ Kette : la source « kette:<code> » dit le titre que l'app montre déjà pour la chaîne (AUFGABEN_KETTE_TEXT, même règle
//      que ketteName du jumeau), sinon le code lisible avec majuscule (« Abwesenheit », « Baustellenende ») ;
//   ④ Ereignis : les trois faits du catalogue sans libellé — fuehrerschein:laeuft_ab (« Führerschein läuft ab », REGLER_NAME
//      de signalRegler.js), rechnung:eingang (« Rechnung eingegangen », TEXTE NEUF), antrag:auslagen (« Auslagen beantragt »,
//      TEXTE NEUF) ; plus aucun lien du catalogue dont la source montre « <groupe>:<fait> » ;
//  DONNÉES INVENTÉES. Aucun nom de personne, aucune donnée de paie.
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as DV from "../../lib/zwilling/drahtVorschlaege.js";
import { verbindungenSicht, verbindungTitel } from "../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText, drahtQuelleText, GLOCKE_TEXT } from "../../modules/tagesbericht/netzVorschlaege.js";
import { regelVon } from "../../lib/entscheidungen.js";
import { AUFGABEN_KETTE_TEXT } from "../../modules/ketten/aufgabenKetteText.js";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const maske = (x, k) => JSON.parse(JSON.stringify(x), (key, v) => (k.includes(key) ? "·" : v));
const katalog = () => DV.drahtKatalog(true, Object.fromEntries(Object.values(DV.DRAHT_T45_SCHALTER).map((k) => [k, true])));
const zeile = (d) => ({ tun: "starten", ablauf_id: String(d.nach).split("#")[0], nr: null, anlass: "x:o-1", quelle: d.von, draht_id: d.id, stufe: 1, objekt: "o-1" });
const sorte = (d) => d.von.split(":")[0];
const typ = (d) => d.von.slice(d.von.indexOf(":") + 1);
afterEach(() => { _readFromFuerBank(null); });

describe("⓪ structure inchangée : seul le texte change (md5 de la base d5f6d44218, titres / Quelle masqués)", () => {
  it("vue Verbindungen et 170 propositions", () => {
    _readFromFuerBank({});
    const kat = katalog();
    expect(kat).toHaveLength(170);
    expect(md5(maske(verbindungenSicht([]), ["titel"]))).toBe("8093a8c43ae97cdaa8f38491654609ec");
    expect(md5(maske(kat.map((d) => vorschlagText(zeile(d))), ["quelle"]))).toBe("8295bcc33f33e9bb7da66ee5454e12fd");
    // M40-P8 (06.12) netz-libelles-alt 0fix (RC, validé M3 11:20Z) : ET le rendu COMPLET du nouvel état, à l'octet — sans cela, la Quelle
    // des autres sortes (kalender, schritt, ende, autres ereignis) n'était plus fixée nulle part. md5(JSON.stringify), valeurs de RC = les miennes.
    expect(md5(verbindungenSicht([]))).toBe("fb4d414b4789f6b3cf2f6303d3ac3f56");
    expect(md5(kat.map((d) => vorschlagText(zeile(d))))).toBe("1b7d8c663416e851a882c2531191cb40");
    expect(md5(kat.map((d) => drahtQuelleText(d.von)))).toBe("47bd8ca06c46d36dd29f0337ef8157cc");
  });
});

describe("① Meldung : la source dit le texte de GLOCKE_TEXT", () => {
  it("les liens « glocke:* » du catalogue (vue et proposition disent la même chose)", () => {
    _readFromFuerBank({});
    const g = katalog().filter((d) => sorte(d) === "glocke");
    expect(g.length).toBeGreaterThan(60);
    for (const d of g) {
      const soll = `Meldung · ${GLOCKE_TEXT[typ(d)].ereignis}`;
      expect(drahtQuelleText(d.von), d.id).toBe(soll);
      expect(vorschlagText(zeile(d)).quelle, d.id).toBe(soll);
      expect(verbindungTitel(d).startsWith(`${soll} → `), d.id).toBe(true);
    }
    expect(drahtQuelleText("glocke:ln_akzeptiert")).toBe("Meldung · Leistungsnachweis akzeptiert");
    expect(drahtQuelleText("glocke:unterkunft_problem")).toBe("Meldung · Unterkunft: Problem gemeldet");
  });
  it("une Meldung inconnue garde son repli d'hier (le type, « _ » en espace)", () => {
    expect(drahtQuelleText("glocke:gibt_es_nicht")).toBe("Meldung · gibt es nicht");
  });
});

describe("② Regel : la source dit le texte de la règle (entscheidungen.js)", () => {
  it("les liens « regel:* » du catalogue (vue et proposition)", () => {
    _readFromFuerBank({});
    const r = katalog().filter((d) => sorte(d) === "regel");
    expect(r.length).toBeGreaterThan(15);
    for (const d of r) {
      const text = regelVon(typ(d)) && regelVon(typ(d)).text;
      expect(typeof text === "string" && text.length > 3, d.id).toBe(true);
      expect(drahtQuelleText(d.von), d.id).toBe(`Regel · ${text}`);
      expect(vorschlagText(zeile(d)).quelle, d.id).toBe(`Regel · ${text}`);
    }
    expect(drahtQuelleText("regel:tausch_offen")).toBe("Regel · Schichttausch wartet auf Entscheidung");
  });
  it("une règle inconnue garde son repli d'hier", () => {
    expect(drahtQuelleText("regel:gibt_es_nicht")).toBe("Regel · gibt es nicht");
    expect(vorschlagText({ ...zeile({ id: "X1", nach: "x", von: "regel:gibt_es_nicht" }) }).quelle).toBe("Regel · Gibt es nicht");
  });
});

const KETTE = { abwesenheit: "Abwesenheit", audit_probe: "Audit-Probe als Kette", aufnahme: "Aufnahme einer Person", baustellenende: "Baustellenende",
  erneuerung_fuehrerschein: "Führerschein-Erneuerung", erneuerung_material: "Material zurück oder Ersatz", erneuerung_nachweis: "Erneuerung eines Nachweises",
  erneuerung_tuev: "TÜV-Erneuerung", neuer_auftrag: "Neue Baustelle aus dem Auftrag" };
describe("③ Kette : la source dit le titre de la chaîne", () => {
  it("les liens « kette:* » du catalogue (vue et proposition)", () => {
    _readFromFuerBank({});
    const k = katalog().filter((d) => sorte(d) === "kette");
    expect(k.length).toBeGreaterThan(5);
    for (const d of k) {
      expect(KETTE[typ(d)], d.id).toBeTruthy();
      expect(drahtQuelleText(d.von), d.id).toBe(`Kette · ${KETTE[typ(d)]}`);
      expect(vorschlagText(zeile(d)).quelle, d.id).toBe(`Kette · ${KETTE[typ(d)]}`);
      const t = AUFGABEN_KETTE_TEXT[typ(d)];
      if (t && t.titel) expect(KETTE[typ(d)], d.id).toBe(t.titel);   // le titre de l'app, jamais un texte écrit ici
    }
  });
});

describe("④ Ereignis : plus d'id « groupe:fait » dans la source d'un lien", () => {
  it("les trois faits sans libellé", () => {
    _readFromFuerBank({});
    expect(drahtQuelleText("ereignis:fuehrerschein:laeuft_ab")).toBe("Ereignis · Führerschein läuft ab");
    expect(drahtQuelleText("ereignis:rechnung:eingang")).toBe("Ereignis · Rechnung eingegangen");
    expect(drahtQuelleText("ereignis:antrag:auslagen")).toBe("Ereignis · Auslagen beantragt");
    const s11 = katalog().find((d) => d.id === "S11");
    expect(vorschlagText(zeile(s11)).quelle).toBe("Ereignis · Auslagen beantragt");
  });
  it("aucune source du catalogue complet (AUS) ne montre un id technique", () => {
    _readFromFuerBank({});
    for (const d of katalog()) {
      const q = drahtQuelleText(d.von);
      if (["ende", "schritt"].includes(sorte(d))) continue;   // la vue y met le nom de l'Ablauf (règle existante)
      expect(q, d.id).not.toMatch(/[a-z]+:[a-z_]+|_/);
      expect(q.split(" · ")[1].charAt(0), d.id).toMatch(/[A-ZÄÖÜ0-9„]/);   // „…“ : un libellé de GLOCKE_TEXT cité (B04)
    }
  });
});
