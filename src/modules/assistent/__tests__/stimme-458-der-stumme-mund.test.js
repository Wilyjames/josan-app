// ============================================================
//  CLAUSE 458 — « La fonction vocale de josan assisgant ne fonctionne pas ».
//
//  Ce banc tient les deux défauts fermés sans appareil, et il est écrit pour
//  qu'aucun des deux ne puisse revenir en silence.
//
//  ① UN SILENCE SANS MOTIF. `vorlesen` rendait `false` et rien n'était dit.
//  Le banc exige qu'une raison NOMMÉE remonte à chaque refus, et il vérifie
//  que l'écran a une phrase pour chacune : une raison sans phrase serait le
//  même silence, déplacé d'un cran.
//
//  ② LES VOIX D'ANDROID ARRIVENT APRÈS L'ORDRE. `getVoices()` rend une liste
//  vide au premier appel, et un `speak()` lancé là ne produit aucun son, sans
//  erreur. Le banc joue ce monde-là : liste vide, puis l'événement
//  « voiceschanged », et il exige que la phrase soit dite APRÈS, pas perdue.
//  Il joue aussi le moteur qui ne publie jamais de liste : la borne de temps
//  doit parler quand même.
//
//  TÉMOIN POSITIF obligatoire : un monde où tout marche doit parler. Sans
//  lui, un `vorlesen` cassé qui ne parle jamais passerait tous les cas de
//  refus.
// ============================================================
import { describe, expect, it, vi } from "vitest";
import { vorlesen, vorlesenStoppen, vorlesenVerfuegbar, stimmeFuer, STIMME_GRUND, bcp47 } from "../stimme.js";

/** Un faux navigateur. `stimmen` = les voix publiées tout de suite ;
 *  `spaet` = celles qui n'arrivent qu'à l'événement. */
function fenster({ stimmen = [], spaet = null, kaputt = false, ohneSynthese = false } = {}) {
  const gesprochen = [];
  const hoerer = {};
  const w = {
    SpeechSynthesisUtterance: function Utt(t) { this.text = t; this.lang = ""; this.voice = null; this.onerror = null; },
    setTimeout: (fn) => { w.borne = fn; return 1; },
    gesprochen, hoerer, borne: null,
  };
  if (!ohneSynthese) {
    w.speechSynthesis = {
      cancel: () => {},
      getVoices: () => stimmen,
      speak: (u) => { if (kaputt) throw new Error("bloque"); gesprochen.push(u); },
      addEventListener: (nom, fn) => { hoerer[nom] = fn; },
    };
  }
  w.voixArrivent = () => { if (spaet) stimmen = spaet; if (hoerer.voiceschanged) hoerer.voiceschanged(); };
  return w;
}
const DE = { lang: "de-DE", name: "Anna" };
const EN = { lang: "en-GB", name: "Kate" };

describe("UNIT · témoin positif : quand tout va, la voix parle", () => {
  it("elle parle, dans la langue demandée, avec la voix de cette langue", () => {
    const w = fenster({ stimmen: [EN, DE] });
    const motifs = [];
    expect(vorlesen("Guten Tag", { sprache: "de", w, onFehler: (g) => motifs.push(g) })).toBe(true);
    expect(w.gesprochen).toHaveLength(1);
    expect(w.gesprochen[0].text).toBe("Guten Tag");
    expect(w.gesprochen[0].lang).toBe("de-DE");
    expect(w.gesprochen[0].voice, "la voix de la langue, pas celle par défaut").toBe(DE);
    expect(motifs, "rien à expliquer quand ça marche").toEqual([]);
  });

  it("sans voix de la langue, elle parle quand même, et ne ment pas sur la voix", () => {
    const w = fenster({ stimmen: [EN] });
    expect(vorlesen("Guten Tag", { sprache: "de", w })).toBe(true);
    expect(w.gesprochen[0].voice).toBeNull();
    expect(stimmeFuer("de", w)).toBeNull();
    expect(stimmeFuer("en", w)).toBe(EN);
  });
});

describe("UNIT · chaque silence porte son motif", () => {
  it("un appareil sans synthèse le DIT, au lieu de se taire", () => {
    const w = fenster({ ohneSynthese: true });
    const motifs = [];
    expect(vorlesen("Hallo", { w, onFehler: (g) => motifs.push(g) })).toBe(false);
    expect(motifs).toEqual([STIMME_GRUND.NICHT_UNTERSTUETZT]);
    expect(vorlesenVerfuegbar(w)).toBe(false);
  });

  it("un texte vide est un refus nommé, pas une lecture fantôme", () => {
    const w = fenster({ stimmen: [DE] });
    const motifs = [];
    for (const rien of ["", "   ", null, undefined]) {
      motifs.length = 0;
      expect(vorlesen(rien, { w, onFehler: (g) => motifs.push(g) })).toBe(false);
      expect(motifs).toEqual([STIMME_GRUND.LEER]);
    }
    expect(w.gesprochen, "rien n'a été dit").toHaveLength(0);
  });

  it("un moteur qui refuse de parler le DIT", () => {
    const w = fenster({ stimmen: [DE], kaputt: true });
    const motifs = [];
    expect(vorlesen("Hallo", { sprache: "de", w, onFehler: (g) => motifs.push(g) })).toBe(false);
    expect(motifs).toEqual([STIMME_GRUND.FEHLER]);
  });

  it("un appelant dont le rapporteur jette ne casse pas la voix", () => {
    const w = fenster({ stimmen: [DE], kaputt: true });
    expect(() => vorlesen("Hallo", { w, onFehler: () => { throw new Error("l'appelant est cassé"); } })).not.toThrow();
  });
});

describe("KETTE · Android : les voix arrivent après l'ordre", () => {
  it("liste vide au départ : rien n'est dit TOUT DE SUITE, et tout est dit APRÈS", () => {
    const w = fenster({ stimmen: [], spaet: [DE] });
    const motifs = [];
    // La lecture est acceptée : elle part dès que le système publie ses voix.
    expect(vorlesen("Guten Tag", { sprache: "de", w, onFehler: (g) => motifs.push(g) })).toBe(true);
    expect(w.gesprochen, "c'est exactement le silence d'Android").toHaveLength(0);
    w.voixArrivent();
    expect(w.gesprochen, "la phrase n'est pas perdue").toHaveLength(1);
    expect(w.gesprochen[0].text).toBe("Guten Tag");
    expect(motifs).toEqual([]);
  });

  it("un moteur qui ne publie JAMAIS de liste : la borne parle quand même", () => {
    const w = fenster({ stimmen: [] });
    expect(vorlesen("Hallo", { sprache: "de", w })).toBe(true);
    expect(w.gesprochen).toHaveLength(0);
    expect(typeof w.borne, "une borne de temps est posée").toBe("function");
    w.borne();
    expect(w.gesprochen, "passé la borne, on tente").toHaveLength(1);
  });

  it("la voix ne part qu'une fois, même si l'événement ET la borne tombent", () => {
    const w = fenster({ stimmen: [], spaet: [DE] });
    vorlesen("Hallo", { sprache: "de", w });
    w.voixArrivent();
    w.borne();
    expect(w.gesprochen, "jamais deux fois la même phrase").toHaveLength(1);
  });
});

describe("UNIT · la langue et l'arrêt", () => {
  it("les six langues ont leur code, et l'inconnue retombe sur l'allemand", () => {
    expect(bcp47("de")).toBe("de-DE");
    for (const l of ["fr", "en", "tr", "pl", "ro"]) expect(bcp47(l)).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    expect(bcp47("xx")).toBe("de-DE");
    expect(bcp47(null)).toBe("de-DE");
  });

  it("arrêter sans synthèse ne jette pas et le dit", () => {
    expect(vorlesenStoppen(fenster({ ohneSynthese: true }))).toBe(false);
    expect(vorlesenStoppen(fenster({ stimmen: [DE] }))).toBe(true);
  });
});

describe("KETTE · chaque raison a sa phrase à l'écran", () => {
  it("l'écran sait dire chacune des raisons que la porte peut rendre", async () => {
    const src = await import("node:fs").then((fs) =>
      fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"));
    // Une raison que la porte rend et que l'écran ne nomme pas serait le même
    // silence, déplacé d'un cran : c'est le défaut que la clause 458 ferme.
    for (const cle of ["NICHT_UNTERSTUETZT", "KEINE_STIMME", "FEHLER"]) {
      expect(src, cle + " n'a pas de phrase").toContain("STIMME_GRUND." + cle);
    }
    expect(src, "le motif est montré, pas seulement calculé").toMatch(/data-anker="assistent\.stimme-fehlt"/);
    expect(src, "la lecture passe son rapporteur à la porte").toMatch(/onFehler:/);
  });
});

describe("UNIT · le banc a des dents", () => {
  it("un faux navigateur muet ferait rougir le témoin positif", () => {
    const w = fenster({ stimmen: [DE] });
    w.speechSynthesis.speak = vi.fn();
    vorlesen("Hallo", { sprache: "de", w });
    expect(w.gesprochen, "le témoin positif repose bien sur ce tableau").toHaveLength(0);
  });
});
