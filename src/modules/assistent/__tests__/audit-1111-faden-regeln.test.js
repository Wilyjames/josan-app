// ============================================================
//  BANC · AUDIT DU MODULE `assistent` — 11.11.2026.
//
//  Chaque `describe` tient UNE faute trouvée à la lecture, par son
//  COMPORTEMENT : la vraie dictée, la vraie lecture, le vrai appel de l'IA,
//  la vraie carte rendue, sur de faux navigateurs. Aucun regex sur la source.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { diktieren, dikatErlauben, vorlesen, vorlesenStoppen } from "../stimme.js";
import { kiUmschreiben, kiZuruecksetzen } from "../ki.js";
import { kiNachdenken } from "../kiFluss.js";
import { lesartSatz, stelleOhneCase, korrigierteFrage, zeigtRueckmeldung, relaisErgebnis } from "../fadenRegeln.js";
import AuftragKarte from "../components/AuftragKarte.jsx";
import { auftragAusfuehren } from "../../../lib/assistent/auftragLauf.js";

// ---------- faux navigateurs ----------
function speicherNeu() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
/** Un navigateur dont la reconnaissance se pilote à la main. */
function diktatGeraet() {
  const alle = [];
  class Rek {
    constructor() { alle.push(this); this.gestoppt = false; }
    start() {}
    stop() { this.gestoppt = true; }
    abort() { this.gestoppt = true; }
  }
  return { w: { SpeechRecognition: Rek, navigator: { onLine: true, userAgent: "x" }, setTimeout: () => 1, clearTimeout: () => {} }, alle };
}
const ergebnis = (text, final) => ({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: final })] });

/** Un navigateur dont les voix n'arrivent pas tout de suite. */
function leseGeraet() {
  const uhren = [];
  const gesprochen = [];
  const w = {
    SpeechSynthesisUtterance: function U(t) { this.text = t; },
    speechSynthesis: {
      getVoices: () => [], cancel: () => {}, addEventListener: () => {},
      speak: (u) => gesprochen.push(u.text),
    },
    setTimeout: (f) => { uhren.push(f); return uhren.length; },
  };
  return { w, uhren, gesprochen };
}

describe("① la dictée arrêtée SANS poser : ni double envoi, ni question après le départ", () => {
  const lauf = () => {
    const g = diktatGeraet();
    const sp = speicherNeu();
    dikatErlauben(sp, true);
    const texte = [], enden = [];
    const h = diktieren({ sprache: "de", speicher: sp, w: g.w, onText: (t, f) => texte.push([t, f]), onEnde: (x) => enden.push(x) });
    return { g, h, texte, enden };
  };

  it("témoin : « Aufnahme beenden » pose bien ce qui a été entendu", () => {
    const { g, h, texte, enden } = lauf();
    g.alle[0].onresult(ergebnis("Wer arbeitet morgen", false));
    h.stop();
    g.alle[0].onend();
    expect(texte).toEqual([["Wer arbeitet morgen", false], ["Wer arbeitet morgen", true]]);
    expect(enden).toEqual(["ende"]);
  });

  it("la question déjà envoyée à la main ne repart pas : après `verwerfen`, plus aucun texte", () => {
    const { g, h, texte, enden } = lauf();
    g.alle[0].onresult(ergebnis("Wer arbeitet morgen", false));
    h.verwerfen();
    expect(g.alle[0].gestoppt, "le micro se ferme").toBe(true);
    //  Le navigateur livre encore son résultat final, puis sa fin.
    g.alle[0].onresult(ergebnis("Wer arbeitet morgen", true));
    g.alle[0].onend();
    expect(texte, "rien de final n'est sorti").toEqual([["Wer arbeitet morgen", false]]);
    expect(enden, "l'écran apprend quand même la fin : « Ich höre zu » s'éteint").toEqual(["ende"]);
  });

  it("sans reconnaissance en cours, `verwerfen` finit proprement et une seule fois", () => {
    const { g, h, enden } = lauf();
    g.alle[0].onerror({ error: "no-speech" });
    h.verwerfen(); h.verwerfen();
    expect(enden).toEqual(["fehler:no-speech"]);
  });

  it("une dictée qui n'a pas pu partir rend aussi un `verwerfen` qui ne casse rien", () => {
    const h = diktieren({ w: {}, onEnde: () => {} });
    expect(() => h.verwerfen()).not.toThrow();
  });
});

describe("② « Vorlesen stoppen » pendant l'attente des voix : la voix ne part plus", () => {
  it("témoin : sans arrêt, la lecture part quand la borne tombe", () => {
    const g = leseGeraet();
    expect(vorlesen("Hallo", { sprache: "de", w: g.w })).toBe(true);
    g.uhren.forEach((f) => f());
    expect(g.gesprochen).toEqual(["Hallo"]);
  });

  it("arrêtée pendant l'attente, elle ne parle pas après coup", () => {
    const g = leseGeraet();
    vorlesen("Hallo", { sprache: "de", w: g.w });
    vorlesenStoppen(g.w);
    g.uhren.forEach((f) => f());
    expect(g.gesprochen, "une voix partie seule, bouton éteint").toEqual([]);
  });

  it("une seconde lecture remplace la première qui attendait encore", () => {
    const g = leseGeraet();
    vorlesen("Antwort A", { sprache: "de", w: g.w });
    vorlesen("Antwort B", { sprache: "de", w: g.w });
    g.uhren.forEach((f) => f());
    expect(g.gesprochen).toEqual(["Antwort B"]);
  });
});

describe("③ l'appel de l'IA rend sa minuterie", () => {
  beforeEach(() => { vi.useFakeTimers(); kiZuruecksetzen(); });
  afterEach(() => { vi.useRealTimers(); });

  it("après une réponse, aucune minuterie ne reste armée", async () => {
    const r = await kiUmschreiben("Gib mir die Leute", { aufruf: async () => ({ data: { art: "umschreibung", satz: "Wer arbeitet heute?" } }) });
    expect(r.satz).toBe("Wer arbeitet heute?");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("et la borne tient toujours : un serveur muet rend `null`", async () => {
    const p = kiUmschreiben("Gib mir die Leute", { aufruf: () => new Promise(() => {}), zeitlimit: 50 });
    await vi.advanceTimersByTimeAsync(60);
    expect(await p).toBeNull();
  });

  it("un appel qui échoue ne laisse pas de rejet orphelin ni de minuterie", async () => {
    expect(await kiUmschreiben("Gib mir die Leute", { aufruf: async () => { throw new Error("offline"); } })).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("④ corriger ou préciser une question que l'IA a reformulée", () => {
  const eintrag = { text: "Gib mir mal die Leute von Kandl", kiSatz: "Wer arbeitet morgen in Kandel?" };

  it("la correction se pose sur la phrase LUE, pas sur les mots que le moteur n'a pas compris", () => {
    expect(lesartSatz(eintrag)).toBe("Wer arbeitet morgen in Kandel?");
    expect(korrigierteFrage(lesartSatz(eintrag), "Kandel", "Hanau")).toBe("Wer arbeitet morgen in Hanau?");
    //  Avant : « Gib mir mal die Leute von Kandl Hanau » — reposée à l'IA.
  });

  it("sans reformulation, rien ne change : les mots de la personne", () => {
    expect(lesartSatz({ text: "Wer arbeitet am 2.10.?" })).toBe("Wer arbeitet am 2.10.?");
    expect(korrigierteFrage("Wer arbeitet in kandel?", "Kandel", "Hanau")).toBe("Wer arbeitet in Hanau?");
    expect(korrigierteFrage("Wer arbeitet?", "Kandel", "Hanau")).toBe("Wer arbeitet? Hanau");
    expect(lesartSatz(null)).toBe("");
  });

  it("« İ » (turc) ne décale plus la correction d'un cran", () => {
    const frage = "İstasyon Kandel yarın kim çalışıyor?";
    expect("İ".toLowerCase().length, "le piège : deux caractères en minuscules").toBe(2);
    expect(stelleOhneCase(frage, "kandel")).toBe(9);
    expect(korrigierteFrage(frage, "Kandel", "Hanau")).toBe("İstasyon Hanau yarın kim çalışıyor?");
  });
});

describe("⑤ « War das hilfreich? » ne se pose pas sous « Josan denkt nach … »", () => {
  const antwort = { sprache: "de", art: "antwort", saetze: [] };
  it("une réponse la reçoit, l'attente de l'IA non, un refus non", () => {
    expect(zeigtRueckmeldung({ f: antwort })).toBe(true);
    expect(zeigtRueckmeldung({ f: antwort, denkt: false })).toBe(true);
    expect(zeigtRueckmeldung({ f: antwort, denkt: true })).toBe(false);
    expect(zeigtRueckmeldung({ f: { art: "refus" } })).toBe(false);
    expect(zeigtRueckmeldung({ befehl: {} })).toBe(false);
  });

  it("l'attente que le fil pose vraiment porte bien ce drapeau", async () => {
    let faden = [];
    const setFaden = (fn) => { faden = fn(faden); };
    const p = kiNachdenken({ ki: () => new Promise(() => {}), q: "Gib mir die Leute", w0: { data: {} }, sprache: "de", jetzt: new Date(2026, 10, 11, 9),
      gross: true, zaehler: { current: 0 }, setFaden, setText: () => {}, setErgebnis: () => {}, setReiter: () => {}, stellen: () => {}, handbuchStatt: () => null });
    void p;
    await Promise.resolve();
    expect(faden).toHaveLength(1);
    expect(faden[0].f.art).toBe("antwort");
    expect(zeigtRueckmeldung(faden[0])).toBe(false);
  });
});

describe("⑥ le relais dit ce qui s'est passé", () => {
  const relais = { id: "relais", titel: "Frage weitergeben", stufe: "vorbereiten",
    schritte: [{ porte: "sende", text: "Die Frage an die Disposition senden", args: { an: "dispo:einsatzleiter", titel: "Frage", text: "Wer arbeitet?" } }] };
  const akteur = { name: "Testperson Eins", rolle: "material" };

  it("parti : la ligne de résultat a de quoi parler (avant : un paragraphe vide)", async () => {
    const r = await auftragAusfuehren(relais, { akteur, tueren: { sende: async () => ({ id: "n1" }), logEreignis: async () => {} }, speicher: speicherNeu() });
    const e = relaisErgebnis(r);
    expect(e).toMatchObject({ ok: true, art: "meldung", spur: true });
  });

  it("parti sans trace : l'écran peut le dire", async () => {
    const r = await auftragAusfuehren(relais, { akteur, tueren: { sende: async () => ({ id: "n1" }) }, speicher: speicherNeu() });
    expect(relaisErgebnis(r)).toMatchObject({ ok: true, art: "meldung", spur: false });
  });

  it("refusé par la porte : le motif de la porte, mot pour mot (avant : rien)", async () => {
    const r = await auftragAusfuehren(relais, { akteur, tueren: { sende: async () => { throw new Error("Keine Verbindung zum Server."); } }, speicher: speicherNeu() });
    expect(r.ok).toBe(false);
    expect(r.refus, "le livre ne met pas le motif d'une étape dans `refus`").toBeNull();
    expect(relaisErgebnis(r)).toMatchObject({ ok: false, refus: { code: "antwort_fehlt", text: expect.stringMatching(/nicht geantwortet/) } });   // 24.12 : sans réponse du serveur, ce n'est pas un refus
    const n = await auftragAusfuehren(relais, { akteur, tueren: { sende: async () => { throw new Error("Keine Berechtigung für diese Abteilung."); } }, speicher: speicherNeu() });
    expect(relaisErgebnis(n)).toMatchObject({ ok: false, refus: { text: "Keine Berechtigung für diese Abteilung." } });
  });

  it("refusé avant de partir (personne sans nom) : le motif du livre", async () => {
    const r = await auftragAusfuehren(relais, { akteur: { name: "", rolle: "material" }, tueren: {}, speicher: speicherNeu() });
    expect(relaisErgebnis(r).refus.code).toBe("ohne_akteur");
  });

  it("une réponse illisible ne laisse jamais l'écran muet", () => {
    expect(relaisErgebnis(null).refus.text).toBeTruthy();
    expect(relaisErgebnis({ ok: false, bericht: [] }).refus.text).toBeTruthy();
  });
});

describe("⑦ un ordre refusé avant sa première étape dit pourquoi", () => {
  const befehl = { titel: "Erinnern", auftrag: { id: "erinnern", titel: "Erinnern", stufe: "ausfuehren", schritte: [{ porte: "sende", text: "Erinnerung senden", args: {} }], vorschau: ["Erinnerung senden"] } };

  it("« Wer handelt, braucht einen Namen » paraît sur la carte (avant : un compte rendu vide)", async () => {
    const lauf = await auftragAusfuehren(befehl.auftrag, { akteur: { name: "", rolle: "einsatzleiter" }, tueren: {}, speicher: speicherNeu() });
    expect(lauf.bericht).toEqual([]);
    const h = renderToStaticMarkup(createElement(AuftragKarte, { befehl, lauf, stand: "lauf" }));
    expect(h).toContain("Wer handelt, braucht einen Namen");
  });

  it("un ordre passé ne montre aucun motif de refus", async () => {
    const lauf = await auftragAusfuehren(befehl.auftrag, { akteur: { name: "Testperson Eins" }, tueren: { sende: async () => ({ id: "n" }), empfaengerFuer: async () => "ma:1", logEreignis: async () => {} }, speicher: speicherNeu() });
    const h = renderToStaticMarkup(createElement(AuftragKarte, { befehl, lauf, stand: "lauf" }));
    expect(h).not.toContain("Wer handelt");
    expect(h).not.toContain("Die Spur im Verlauf konnte nicht geschrieben werden.");
  });
});

describe("⑧ le Dauerauftrag suit sa phrase à travers l'IA", () => {
  const lauf = async (ki, dauerId) => {
    const aufrufe = [];
    await kiNachdenken({ ki, q: "Schick die Erinnerungen raus", w0: { data: {} }, sprache: "de", jetzt: new Date(2026, 10, 11, 9), gross: true,
      zaehler: { current: 0 }, setFaden: () => {}, setText: () => {}, setErgebnis: () => {}, setReiter: () => {},
      stellen: (frage, opt) => aufrufe.push({ frage, opt }), handbuchStatt: () => null, ...(dauerId ? { dauerId } : {}) });
    return aufrufe;
  };

  it("la phrase reformulée repart AVEC son Dauerauftrag : son tour ne se solde qu'au oui", async () => {
    const a = await lauf(async () => ({ satz: "Erinnere alle, die noch nicht bestätigt haben." }), "dau-1");
    expect(a[0].opt).toMatchObject({ ersetzt: "a1", dauerId: "dau-1" });
  });

  it("sans IA utile aussi", async () => {
    const a = await lauf(async () => null, "dau-1");
    expect(a[0].opt).toEqual({ ohneKi: true, ersetzt: "a1", dauerId: "dau-1" });
  });

  it("une question ordinaire ne porte aucun Dauerauftrag (forme d'avant, inchangée)", async () => {
    const a = await lauf(async () => null, null);
    expect(a[0].opt).toEqual({ ohneKi: true, ersetzt: "a1" });
  });
});
