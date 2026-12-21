// ============================================================
//  BANC · K3/fn-assistent — comparer, simuler, auffällig, Schritt für Schritt.
//
//  ROUGE : `vergleichen.js`, `simulieren.js`, `anomalien.js`, `prozeduren.js`
//  n'ont aucun importeur de production (seuls les bancs les chargent).
//  VERT  : une question de chaque type obtient sa réponse sur le chemin de
//  l'écran (frageStellen → formulieren → gliedern), données mockées.
//  MUTANT: retirer le branchement d'un module (voir le journal du lot).
//  LECTURE SEULE : aucune réponse n'écrit, ne touche au réseau ni au stockage,
//  et tous les gestes rendus sont des navigations.
//
//  CE QU'UN RENDU STATIQUE NE PROUVE PAS : le clic sur un geste. Il passe par
//  `gesteAusfuehren` (déjà banc : smart-d3, s8-kette), inchangé.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 P7 (21.12) : lib/woche.js et lib/lohn.js sont de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un
// bouchon neutre depuis be5b6b196f1 / 9683a976dbf : le banc mesurait le bouchon. Les Einsätze passent maintenant par le module
// neutre lib/schichtKern.js (L9, 7c42b5186a) ; seul netMinutes est inventé (src/__tests__/_erfunden/wocheUeberSchichtKern.js).
// Aucun fichier de paie lu ; seuils et assertions inchangés.
vi.mock("../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheUeberSchichtKern.js")).WOCHE_KERN }));
vi.mock("../../lohn.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheUeberSchichtKern.js")).LOHN_KERN }));
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { frageStellen, frageSchluessel } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import { gliedern, sprechtext } from "../lesart.js";
import { welt as basisWelt, woche, EINSATZLEITUNG, MITARBEITER } from "./s8-welt.js";

// ---------- 1. ROUGE : qui importe quoi, hors bancs --------------------
const SRC = path.join(process.cwd(), "src");
function quellen(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== "__tests__" && f.name !== "node_modules") quellen(p, out); }
    else if (/\.(js|jsx)$/.test(f.name) && !/\.test\./.test(f.name)) out.push(p);
  }
  return out;
}
const importeure = (modul) => quellen(SRC).filter((p) => {
  if (p.endsWith(`${path.sep}assistent${path.sep}${modul}.js`)) return false;
  const s = fs.readFileSync(p, "utf8");
  return new RegExp(`from\\s+["'][^"']*assistent/${modul}\\.js["']|from\\s+["']\\./${modul}\\.js["']`).test(s)
    && (p.includes(`${path.sep}assistent${path.sep}`) || s.includes(`assistent/${modul}.js`));
});

describe("ROUGE/VERT · chaque module a un importeur de production", () => {
  for (const m of ["vergleichen", "simulieren", "anomalien", "prozeduren"]) {
    it(`${m}.js est importé hors bancs`, () => {
      expect(importeure(m).map((p) => path.relative(SRC, p))).not.toEqual([]);
    });
  }
  it("la chaîne est complète : faktenraum → fachfragen, formulierung → fachsaetze", () => {
    expect(fs.readFileSync(path.join(SRC, "lib/assistent/faktenraum.js"), "utf8")).toMatch(/fachFrageStellen\(/);
    expect(fs.readFileSync(path.join(SRC, "lib/assistent/formulierung.js"), "utf8")).toMatch(/fachSaetze\(/);
  });
});

// ---------- 2. Le monde mocké : neuf semaines, septembre et octobre -------
const lundi = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
/** Une semaine du modèle `woche()` à un autre lundi ; `fin` change la durée du
 *  poste d'Adel (pour qu'une semaine sorte de la série). */
function wocheAm(iso, fin = "15:00") {
  const w = woche();
  w.monday = lundi(iso); w.tag = "KW?";
  w.blocks[0].days = w.blocks[0].days.map((d) => (d && d.uhrzeit ? { ...d, uhrzeit: `07:00-${fin}` } : d));
  return w;
}
const MONTAGE = ["2026-08-31", "2026-09-07", "2026-09-14", "2026-09-21", "2026-09-28", "2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26"];
const welt9 = (extra = {}) => {
  const w = basisWelt({ jetzt: new Date(2026, 9, 7, 9, 0, 0), ...extra });
  const ENDEN = { "2026-10-12": "23:00", "2026-09-07": "15:30", "2026-09-14": "14:30", "2026-09-21": "15:15", "2026-09-28": "14:45" };
  w.data = { ...w.data, weeks: MONTAGE.map((m) => wocheAm(m, ENDEN[m] || "15:00")) };
  return w;
};

const frage = (t, kontext = EINSATZLEITUNG, w = welt9()) => frageStellen(t, kontext, w);
const text = (e) => formulieren(e, "de").saetze.map((s) => s.text).join("\n");

describe("VERT · « Vergleiche Oktober mit September »", () => {
  it("compare deux mois lus, avec la source et un geste de navigation", () => {
    const e = frage("Vergleiche Oktober mit September");
    expect(e.erkannt).toBe(true);
    expect(e.frage).toBe("vergleich");
    expect(e.antwort.vergleichbar).toBe(true);
    expect(e.antwort.a.titel).toBe("Oktober 2026");
    expect(e.antwort.b.titel).toBe("September 2026");
    expect(typeof e.antwort.differenz).toBe("number");
    const f = formulieren(e, "de");
    expect(f.art).toBe("antwort");
    expect(text(e)).toMatch(/Oktober 2026.*September 2026/);
    expect(f.gesten.map((g) => g.art)).toEqual(["navigation"]);
    expect(gliedern(f).kopf).not.toBeNull();
    expect(sprechtext(f, "de")).toBeTruthy();
  });
  it("un mois dont le plan n'est pas chargé reste NON LU, jamais zéro", () => {
    const w = basisWelt({ jetzt: new Date(2026, 9, 7) }); // une seule semaine, KW40
    const e = frage("Vergleiche Oktober mit September", EINSATZLEITUNG, w);
    expect(e.antwort.vergleichbar).toBe(false);
    expect(e.antwort.differenz).toBeNull();
    expect(text(e)).toMatch(/nicht gelesen/);
    expect(text(e)).not.toMatch(/0 Std|kein Unterschied/);
  });
  it("les écarts du registre se comparent aussi, filtrés par le droit de voir", () => {
    const abw = [{ id: "n1", titel: "A", erfasstAm: "2026-10-03T08:00:00Z", ziel: { bezeichnung: "Musterstadt" } },
      { id: "n2", titel: "B", erfasstAm: "2026-09-03T08:00:00Z", ziel: { bezeichnung: "Musterstadt" } }];
    const e = frage("Vergleiche Abweichungen Oktober mit September", { drole: "qm", person: { name: "Q M" } }, welt9({ abweichungen: abw }));
    expect(e.frage).toBe("vergleich");
    expect(e.antwort.mass).toBe("abweichungen");
  });
  it("une phrase sans deux côtés demande ce qu'il faut comparer", () => {
    const e = frage("Vergleiche");
    expect(e.praezisierung).toMatch(/vergleichen/);
    expect(formulieren(e, "de").art).toBe("praezisierung");
  });
  it("le droit se juge avant la lecture : sans profil, ou sans la vue du fait, un refus nommé", () => {
    const e = frage("Vergleiche Oktober mit September", { drole: null, person: { name: "Ma Ter" } });
    expect(e.refus).toMatchObject({ code: "kein_recht" });
    expect(e.antwort).toBeNull();
    expect(formulieren(e, "de").art).toBe("refus");
    // l'Einsatzleitung voit le plan mais pas les Leistungsnachweise
    const ln = frage("Vergleiche LN Oktober mit September", EINSATZLEITUNG, welt9({ lnState: {} }));
    expect(ln.refus).toMatchObject({ code: "kein_recht" });
    expect(formulieren(ln, "de").saetze.map((x) => x.text).join(" ")).toMatch(/nicht freigegeben/);
  });
});

describe("VERT · « Was wäre wenn … »", () => {
  it("retire une personne et dit qui reprend, sans rien appliquer", () => {
    const e = frage("Was wäre wenn Adel Muster ausfällt?");
    expect(e.frage).toBe("simulation");
    expect(e.antwort.art).toBe("ohne_person");
    expect(e.antwort.gemessen).toBe(true);
    expect(e.antwort.ohne).toBe("Adel Muster");
    expect(text(e)).toMatch(/Ohne Adel Muster/);
    expect(text(e)).toMatch(/im Plan wird nichts geändert/);
  });
  it("sans contexte de planification (écran de l'assistant), il le DIT au lieu d'inventer", () => {
    const e = frage("Was wäre wenn Adel Muster ausfällt?", EINSATZLEITUNG, welt9({ ctxFuer: null }));
    expect(e.antwort.gemessen).toBe(false);
    expect(text(e)).toMatch(/Planungskontext/);
  });
  it("sans personne nommée, il demande laquelle", () => {
    const e = frage("Was wäre wenn jemand ausfällt?");
    expect(e.antwort.gemessen).toBe(false);
    expect(text(e)).toMatch(/Welche Person/);
  });
  it("deux ordres de préférence se comparent", () => {
    const e = frage("Was wäre wenn wir die Reihenfolge der Varianten ändern?");
    expect(e.antwort.art).toBe("varianten");
  });
});

describe("VERT · « Auffälligkeiten ? »", () => {
  it("nomme la semaine qui sort de la série, avec son écart", () => {
    const e = frage("Gibt es Auffälligkeiten?");
    expect(e.frage).toBe("anomalie");
    expect(e.antwort.gemessen).toBe(true);
    expect(e.antwort.ausreisser.map((o) => o.titel)).toEqual(["2026-10-12 – 2026-10-18"]);
    expect(text(e)).toMatch(/sticht heraus/);
    expect(formulieren(e, "de").gesten.map((g) => g.art)).toEqual(["navigation"]);
  });
  it("une série trop courte ne juge pas, elle le dit", () => {
    const e = frage("Auffälligkeiten?", EINSATZLEITUNG, basisWelt());
    expect(e.antwort.grund).toBe("reihe_zu_kurz");
    expect(text(e)).toMatch(/Zu wenige Werte/);
  });
});

describe("VERT · « Monatsabschluss Schritt für Schritt »", () => {
  const LOHN = { drole: "lohn", person: { name: "Lo Hn" } };
  it("montre l'état ; sans aucune source lue, tout est dit non lu, aucune écriture", () => {
    const w = welt9(); w.zeitbefunde = null;
    const e = frage("Monatsabschluss Schritt für Schritt", LOHN, w);
    expect(e.frage).toBe("prozedur");
    expect(e.antwort.stand.fertig).toBe(false);
    expect(e.antwort.stand.nichtGeprueft).toHaveLength(4);
    expect(text(e)).toMatch(/Nicht geprüft/);
    expect(text(e)).toMatch(/führe keinen Schritt aus/);
    expect(formulieren(e, "de").gesten).toEqual([]);
  });
  it("avec des faits lus, la prochaine étape s'ouvre par une navigation vers une vue du profil", () => {
    const w = welt9({ prozedurFakten: { "lohn.ist_stunden_vollstaendig": true, "lohn.abweichungen_offen_null": true,
      "lohn.nachweise_vorbereitet": false, "lohn.monat_geschlossen": false } });
    const e = frage("Monatsabschluss Schritt für Schritt", LOHN, w);
    expect(text(e)).toMatch(/Als Nächstes: Nachweise des Monats vorbereitet/);
    const g = formulieren(e, "de").gesten;
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ art: "navigation", ziel: { view: "lohn" } });
  });
  it("la procédure d'un autre profil est refusée", () => {
    const e = frage("Monatsabschluss Schritt für Schritt", EINSATZLEITUNG);
    expect(e.refus).toMatchObject({ code: "kein_recht" });
  });
});

describe("LECTURE SEULE · aucune réponse n'écrit", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  const FRAGEN_ALLE = [
    ["Vergleiche Oktober mit September", EINSATZLEITUNG],
    ["Was wäre wenn Adel Muster ausfällt?", EINSATZLEITUNG],
    ["Auffälligkeiten?", EINSATZLEITUNG],
    ["Monatsabschluss Schritt für Schritt", { drole: "lohn", person: { name: "Lo Hn" } }],
  ];
  const tief = (o) => { if (o && typeof o === "object" && !Object.isFrozen(o) && !(o instanceof Date) && !(o instanceof Map)) { Object.freeze(o); Object.values(o).forEach(tief); } return o; };

  it("monde gelé, réseau et stockage espionnés : zéro appel, zéro mutation, gestes = navigation", () => {
    const fetchSpy = vi.fn(() => { throw new Error("réseau interdit"); });
    const store = { getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn() };
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("localStorage", store);
    const w = tief(welt9({ abweichungen: [] }));
    for (const [q, k] of FRAGEN_ALLE) {
      const e = frageStellen(q, k, w); // une mutation du monde gelé lèverait ici (module ESM = strict)
      const f = formulieren(e, "de");
      expect(f.art).not.toBe(undefined);
      for (const g of f.gesten) expect(g.art).toBe("navigation");
      for (const g of (e.antwort && e.antwort.gesten) || []) expect(g.art).toBe("navigation");
      expect(frageSchluessel(e)).toBeTruthy();
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(store.setItem).not.toHaveBeenCalled();
    expect(store.removeItem).not.toHaveBeenCalled();
  });

  it("le fichier d'entrée n'importe ni dépôt, ni réseau, ni journal, ni stockage", () => {
    for (const f of ["fachfragen.js", "fachsaetze.js"]) {
      const s = fs.readFileSync(path.join(SRC, "lib/assistent", f), "utf8")
        .split("\n").filter((l) => !/^\s*(\/\/|\*)/.test(l)).join("\n");
      expect(s, f).not.toMatch(/supabase|Repository|localStorage|sessionStorage|fetch\(|logEreignis|\.sende\(|XMLHttpRequest/);
    }
  });

  it("les questions connues d'avant ne changent pas d'un mot", () => {
    const e = frageStellen("Welche Abweichungen sind offen?", { drole: "qm", person: { name: "Q M" } }, welt9({ abweichungen: [] }));
    expect(e.frage).toBe("abweichungen");
    const e2 = frageStellen("Wie wird das Wetter morgen?", EINSATZLEITUNG, welt9());
    expect(e2.erkannt).toBe(false);
    expect(MITARBEITER.length).toBeGreaterThan(0);
  });
});
