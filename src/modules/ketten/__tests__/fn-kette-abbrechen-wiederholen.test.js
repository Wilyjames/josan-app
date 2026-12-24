// ============================================================
//  K3/fn-kette — « Kette abbrechen » et « Schritt wiederholen » ont un écran.
//
//  AVANT : `kettenRepository.abbrechen` et `.schrittWiederholen` n'étaient
//  appelés par AUCUN bouton. Une chaîne lancée ne pouvait pas être arrêtée,
//  et une étape en échec se rejouait par `schrittAusfuehren` (sans le garde
//  « wiederholbar » de §6).
//  Pas de DOM de banc dans la maison : le marquage se mesure par
//  `renderToStaticMarkup`, le geste (ce que le clic appelle) par la fonction
//  pure que le clic appelle, contre le VRAI dépôt en mode démo et son journal.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const SRC = join(process.cwd(), "src");
const nonTest = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__") nonTest(p, out); }
    else if (/\.(jsx?|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
};
const QUELLEN = nonTest(SRC).filter((p) => !p.endsWith(join("lib", "ketten", "repository.js")));
const treffer = (re) => QUELLEN.filter((p) => re.test(readFileSync(p, "utf8")));

describe("fn-kette · ① les deux fonctions sont atteintes par un écran", () => {
  it("kettenRepository.abbrechen est appelé par un composant du module ketten", () => {
    const t = treffer(/kettenRepository\.abbrechen\(/);
    expect(t.map((p) => p.replace(SRC, "src"))).toContain("src/modules/ketten/steuerung.js");
  });
  it("kettenRepository.schrittWiederholen est appelé par un composant du module ketten", () => {
    const t = treffer(/kettenRepository\.schrittWiederholen\(/);
    expect(t.map((p) => p.replace(SRC, "src"))).toContain("src/modules/ketten/steuerung.js");
  });
  it("l'hôte de la chaîne câble les deux gestes", () => {
    const host = readFileSync(join(SRC, "modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");
    expect(host).toMatch(/abbrechenGeste\(/);
    expect(host).toMatch(/wiederholenGeste\(/);
  });
});

// ------------------------------------------------------------
//  Le monde (inventé) : Karim Muster absent, Adel Muster remplaçant, dépôt réel
//  en mode démo. L'étape « bestaetigung_anfordern » ÉCHOUE faute d'identifiant
//  du remplaçant (ersatz_ohne_kennung) : c'est un vrai échec d'exécution.
// ------------------------------------------------------------
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { kettenRepository as K, KETTEN_KEY, ketteId } from "../../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../../lib/ketten/abwesenheit.js";
import {
  darfKetteSteuern, ketteAbbrechbar, schrittWiederholbarAnzeige, abbrechenGeste, wiederholenGeste,
} from "../steuerung.js";
import { KetteAbbrechen, SchrittWiederholen, FehlgeschlageneSchritte } from "../components/KetteSteuerung.jsx";
import { STEUER_WORT } from "../wortlaut.js";
import ErsatzVorbereitenListe from "../components/ErsatzVorbereiten.jsx";
import { KETTEN_STEUER_ANKER } from "../anker.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";

const TAG = "KW40-26";
const KONTEXT = { block: 0, tag: 4, pi: 0, weekTag: TAG, sid: "sid-musterstadt-1", baustelle: "Musterstadt",
  abwesender: "Karim Muster", ersatz: "Adel Muster", ersatzMaId: "ma-adel", funktion: "150 SA", datum: "2026-10-02" };
const ID = ketteId(KETTE_ABWESENHEIT, KONTEXT);
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };
const VON = "Gerda Muster";
const DROLE = "einsatzleiter";
const welt = () => ({ tag: TAG, monday: "2026-09-28",
  blocks: [{ titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: "sid-musterstadt-1" }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: "Karim Muster", maId: "ma-karim", funktion: "150 SA" }, {}, {}] }] }] });
const log = async (aktion) => (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion);

/** Un dossier dont l'étape 2 a échoué (plan écrit, message non envoyé). */
async function ketteMitFehlschlag(extra = {}) {
  await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ersatzMaId: "", ...extra } });
  await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen", "bestaetigung_anfordern"] });
  const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: await planungRepository.readWeek(TAG), ...LAGE });
  const r2 = await K.schrittAusfuehren({ ketteId: ID, schritt: "bestaetigung_anfordern", woche: r1.woche, ...LAGE });
  expect(r2.art).toBe("fehlgeschlagen");
  return { k: r2.kette, woche: r1.woche };
}
const kennungKorrigieren = async () => {
  const liste = await sGet(KETTEN_KEY, []);
  await sSet(KETTEN_KEY, liste.map((k) => (k.id === ID ? { ...k, kontext: { ...k.kontext, ersatzMaId: "ma-adel" } } : k)));
};

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await planungRepository.writeWeek(TAG, welt());
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: "Karim Muster", von: "2026-10-02", bis: "2026-10-02", status: "genehmigt" }]);
  setVerlaufAkteur({ name: VON, drole: DROLE });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("fn-kette · ② qui voit les boutons, et sur quel état", () => {
  it("le domaine « kette » de la matrice : einsatzleiter, master, chefin, teamleiter — pas les autres", () => {
    for (const r of ["einsatzleiter", "master", "chefin", "teamleiter"]) expect(darfKetteSteuern(r), r).toBe(true);
    for (const r of ["lohn", "verwaltung", "kraftstoff", "mitarbeiter", "", null, undefined]) expect(darfKetteSteuern(r), String(r)).toBe(false);
  });
  it("« Kette abbrechen » : visible sur une chaîne en cours, jamais sur une terminée ou déjà interrompue", async () => {
    const { k } = await ketteMitFehlschlag();
    const peindre = (kette, drole = DROLE) => renderToStaticMarkup(createElement(KetteAbbrechen, { kette, drole, onAbbrechen: () => {} }));
    expect(peindre(k)).toContain('data-anker="kette.abbrechen"');
    expect(peindre(k)).toContain(STEUER_WORT.abbrechen);
    expect(peindre(k, "lohn"), "rôle non autorisé").not.toContain("kette.abbrechen");
    const fertig = { ...k, schritte: k.schritte.map((s) => ({ ...s, stand: "erledigt" })) };
    expect(ketteAbbrechbar(fertig)).toBe(false);
    expect(peindre(fertig)).not.toContain('data-anker="kette.abbrechen"');
    const vorbereitet = { ...k, schritte: k.schritte.map((s) => ({ ...s, stand: "zu_genehmigen", freigabe: null })) };
    expect(ketteAbbrechbar(vorbereitet), "dossier ouvert mais pas lancé").toBe(false);
    const ab = { ...k, abgebrochen: { am: "2026-10-01T08:00:00.000Z", von: "Gerda Muster", rolle: "Einsatzleiter", grund: "Absage" } };
    const html = peindre(ab);
    expect(html).not.toContain('data-anker="kette.abbrechen"');
    expect(html).toContain('data-anker="kette.abgebrochen"');
    expect(html).toContain("Absage");
  });
  it("« Schritt wiederholen » : seulement une étape en échec", async () => {
    const { k } = await ketteMitFehlschlag();
    expect(schrittWiederholbarAnzeige(k, "bestaetigung_anfordern")).toBe(true);
    expect(schrittWiederholbarAnzeige(k, "plan_ersetzen"), "étape terminée").toBe(false);
    expect(schrittWiederholbarAnzeige(k, "informationen"), "étape pas commencée").toBe(false);
    const peindre = (kette, drole = DROLE) => renderToStaticMarkup(createElement(FehlgeschlageneSchritte, { kette, drole, onWiederholen: () => {} }));
    const html = peindre(k);
    expect((html.match(/data-anker="kette\.wiederholen-/g) || []).length).toBe(1);
    expect(html).toContain('data-anker="kette.wiederholen-bestaetigung_anfordern"');
    expect(html).toContain(STEUER_WORT.wiederholen);
    expect(html, "le motif d'échec vient de la porte").toContain("kette.fehlgeschlagen");
    expect(peindre({ ...k, abgebrochen: { grund: "x" } })).toBe("");
    expect(peindre(k, "lohn"), "rôle non autorisé").toBe("");
    const alleErledigt = { ...k, schritte: k.schritte.map((s) => ({ ...s, stand: "erledigt" })) };
    expect(peindre(alleErledigt)).toBe("");
  });
  it("les ancres neuves sont déclarées, et rendues avec leur texte allemand", () => {
    const html = renderToStaticMarkup(createElement(SchrittWiederholen, { code: "x", onWiederholen: () => {} }));
    expect(html).toContain(STEUER_WORT.wiederholen);
    expect(new Set(KETTEN_STEUER_ANKER).size).toBe(KETTEN_STEUER_ANKER.length);
    expect(KETTEN_STEUER_ANKER.every((a) => /^kette\.[a-z-]+$/.test(a))).toBe(true);
  });
});

describe("fn-kette · ③ la confirmation est une condition, pas un décor", () => {
  it("sans « oui » la porte n'est pas appelée : rien n'est écrit, rien ne se journalise", async () => {
    const { k } = await ketteMitFehlschlag();
    const avant = JSON.stringify(await sGet(KETTEN_KEY, null));
    const nLog = (await sGet("state:eventlog", [])).length;
    const a = await abbrechenGeste({ kette: k, grund: "Absage", bestaetigt: false, von: VON, drole: DROLE });
    const w = await wiederholenGeste({ kette: k, schritt: "bestaetigung_anfordern", bestaetigt: undefined, von: VON, drole: DROLE });
    expect(a.refus.code).toBe("ohne_bestaetigung");
    expect(w.refus.code).toBe("ohne_bestaetigung");
    expect(JSON.stringify(await sGet(KETTEN_KEY, null))).toBe(avant);
    expect((await sGet("state:eventlog", [])).length).toBe(nLog);
  });
  it("aucune écriture au rendu : peindre les deux boutons n'appelle jamais la porte", () => {
    const appelle = [];
    const orig = { a: K.abbrechen, w: K.schrittWiederholen };
    K.abbrechen = (...x) => { appelle.push("abbrechen"); return orig.a(...x); };
    K.schrittWiederholen = (...x) => { appelle.push("wiederholen"); return orig.w(...x); };
    try {
      renderToStaticMarkup(createElement(KetteAbbrechen, { kette: { id: "x", schritte: [{ code: "a", stand: "fehlgeschlagen", freigabe: { von: "x" } }] }, drole: DROLE, onAbbrechen: () => {} }));
      renderToStaticMarkup(createElement(SchrittWiederholen, { code: "a", onWiederholen: () => {} }));
    } finally { K.abbrechen = orig.a; K.schrittWiederholen = orig.w; }
    expect(appelle).toEqual([]);
  });
  it("le champ du motif est obligatoire dans l'écran (bouton « Ja » désactivé tant que vide) et dans la porte", async () => {
    const src = readFileSync(join(SRC, "modules/ketten/components/KetteSteuerung.jsx"), "utf8");
    expect(src).toMatch(/disabled=\{laeuft \|\| !fertig\}/);
    const { k } = await ketteMitFehlschlag();
    const r = await abbrechenGeste({ kette: k, grund: "   ", bestaetigt: true, von: VON, drole: DROLE });
    expect(r.refus.code).toBe("ohne_grund");
    expect(r.refus.text).toBeTruthy();
    expect((await K.holen(ID)).abgebrochen, "refusé : rien d'écrit").toBeFalsy();
  });
});

describe("fn-kette · ④ le geste écrit, et le Verlauf le dit", () => {
  it("Kette abbrechen : la chaîne est interrompue, le fait reste fait, une ligne kette_abgebrochen avec le motif", async () => {
    const { k } = await ketteMitFehlschlag();
    const r = await abbrechenGeste({ kette: k, grund: "Auftrag storniert", bestaetigt: true, von: VON, drole: DROLE });
    expect(r.art).toBe("abgebrochen");
    expect(r.kette.stand).toBe("abgebrochen");
    expect(r.kette.schritte.find((s) => s.code === "plan_ersetzen").stand, "ce qui est fait reste fait").toBe("erledigt");
    const l = await log("kette_abgebrochen");
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ domaene: "kette", ref: ID, grund: "Auftrag storniert" });
    expect(l[0].akteur).toBe(VON);
    expect(AKTION_LABEL.kette_abgebrochen, "la ligne a un libellé au Verlauf").toBeTruthy();
    // et une chaîne interrompue ne se reprend plus
    const w = await wiederholenGeste({ kette: r.kette, schritt: "bestaetigung_anfordern", bestaetigt: true, von: VON, drole: DROLE });
    expect(w.refus.code).toBe("nichts_zu_wiederholen");
  });
  it("refus du serveur : une chaîne déjà interrompue se dit par son texte, sans exception", async () => {
    const { k } = await ketteMitFehlschlag();
    const r1 = await abbrechenGeste({ kette: k, grund: "Absage", bestaetigt: true, von: VON, drole: DROLE });
    const direkt = await K.abbrechen({ ketteId: ID, grund: "Noch einmal", von: VON, drole: DROLE });
    expect(direkt.refus.code).toBe("schon_abgebrochen");
    expect(direkt.refus.text).toMatch(/\S/);
    expect(r1.art).toBe("abgebrochen");
    expect(await log("kette_abgebrochen")).toHaveLength(1);
    // la même chaîne, vue d'un rôle sans droit : refusée avant la porte, nommée
    const { k: k2 } = { k: r1.kette };
    const x = await abbrechenGeste({ kette: { ...k2, abgebrochen: null }, grund: "Absage", bestaetigt: true, von: "Max", drole: "lohn" });
    expect(x.refus.code).toBe("falsche_rolle");
    expect(x.refus.text).toMatch(/\S/);
  });
  it("Schritt wiederholen : la porte de reprise rejoue l'étape, journalise, et ne refait pas le plan", async () => {
    const { k, woche } = await ketteMitFehlschlag();
    await kennungKorrigieren();
    const r = await wiederholenGeste({ kette: k, schritt: "bestaetigung_anfordern", bestaetigt: true, von: VON, drole: DROLE, woche, ...LAGE });
    expect(r.art).toBe("wiederholt");
    expect(r.kette.schritte.find((s) => s.code === "bestaetigung_anfordern").versuche).toBe(2);
    const fehl = await log("kette_schritt_fehlgeschlagen");
    const erl = await log("kette_schritt_erledigt");
    expect(fehl.filter((e) => e.details.schritt === "bestaetigung_anfordern")).toHaveLength(1);
    const neu = erl.filter((e) => e.details.schritt === "bestaetigung_anfordern");
    expect(neu, "la reprise laisse SA ligne").toHaveLength(1);
    expect(neu[0]).toMatchObject({ domaene: "kette", ref: ID, vorher: "fehlgeschlagen", nachher: "erledigt", akteur: VON });
    expect(erl.filter((e) => e.details.schritt === "plan_ersetzen"), "le remplacement n'est pas refait").toHaveLength(1);
  });
  it("Schritt wiederholen qui échoue encore : l'échec est nommé et journalisé, sans écran blanc", async () => {
    const { k, woche } = await ketteMitFehlschlag();
    const r = await wiederholenGeste({ kette: k, schritt: "bestaetigung_anfordern", bestaetigt: true, von: VON, drole: DROLE, woche, ...LAGE });
    expect(r.art).toBe("fehlgeschlagen");
    expect(r.fehler.code).toBe("ersatz_ohne_kennung");
    expect(r.kette.schritte.find((s) => s.code === "bestaetigung_anfordern").refus.code).toBe("ersatz_ohne_kennung");
    expect((await log("kette_schritt_fehlgeschlagen")).filter((e) => e.details.schritt === "bestaetigung_anfordern")).toHaveLength(2);
  });
  it("refus du serveur sur la reprise : un profil qui n'écrit pas le domaine de l'étape est refusé par la porte, nommé", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    // le plan n'a pas été lu par cette page : l'étape est bloquée (et le dit)
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: null, ...LAGE });
    expect(r1.refus.code).toBe("basis_veraendert");   // étape « blockiert », reprenable telle quelle
    const r = await K.schrittWiederholen({ ketteId: ID, schritt: "plan_ersetzen", von: "Max", drole: "lohn", woche: await planungRepository.readWeek(TAG), ...LAGE });
    expect(r.refus.code).toBe("falsche_rolle");
    expect(r.refus.text).toMatch(/\S/);
  });
});

describe("fn-kette · ⑤ l'hôte câble le tout", () => {
  const host = readFileSync(join(SRC, "modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");
  it("les gestes passent par la confirmation et par le verrou anti double clic", () => {
    expect(host).toMatch(/<KetteAbbrechen[\s\S]{0,200}mitVerrou\(async \(grund\) => nachGeste\(await abbrechenGeste\(/);
    expect(host).toMatch(/<FehlgeschlageneSchritte[\s\S]{0,200}mitVerrou\(\(code\) => einSchritt\(code, \{ wiederholen: code !== KUNDE/); expect(host).toMatch(/if \(wiederholen\) return nachGeste\(await wiederholenGeste\(/);
  });
  it("aucune écriture automatique : les deux gestes ne sont pas dans un useEffect", () => {
    const effekt = host.slice(host.indexOf("useEffect(() => {"), host.indexOf("// S139-3"));
    expect(effekt).not.toMatch(/abbrechen|wiederholen/i);
  });
  it("les nouveaux boutons n'introduisent aucune couleur hex", () => {
    for (const f of ["components/KetteSteuerung.jsx", "steuerung.js"])
      expect(readFileSync(join(SRC, "modules/ketten", f), "utf8")).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});

describe("fn-kette · ⑥ la liste des étapes se peint enfin, et un seul « Wiederholen »", () => {
  const host = readFileSync(join(SRC, "modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");
  it("l'hôte déballe { vorschau, sammelJaErlaubt } : la liste des étapes est peinte avec ce que la porte rend", async () => {
    expect(host).toMatch(/setVorschau\(v && !v\.refus \? \(v\.vorschau \|\| v\) : null\)/);
    const v = await K.vorschau({ kette: KETTE_ABWESENHEIT, drole: DROLE });
    const entpackt = v.vorschau || v;
    const html = renderToStaticMarkup(createElement(ErsatzVorbereitenListe, { vorschau: entpackt, onJa: () => {} }));
    expect(html).toContain('data-anker="kette.schritte"');
    expect(html).toContain('data-anker="kette.schritt-plan_ersetzen"');
    expect((html.match(/data-anker="kette\.schritt-/g) || []).length, "les 6 ancres d'étape").toBe(6);
    // et nourrie avec l'objet NON déballé (l'ancien défaut), elle reste vide
    expect(renderToStaticMarkup(createElement(ErsatzVorbereitenListe, { vorschau: v, onJa: () => {} }))).not.toContain('data-anker="kette.schritte"');
  });
  it("une étape en échec n'a plus le vieux bouton de la liste (celui qui appelait schrittAusfuehren)", async () => {
    const { k } = await ketteMitFehlschlag();
    const v = (await K.vorschau({ kette: KETTE_ABWESENHEIT, drole: DROLE })).vorschau;
    const html = renderToStaticMarkup(createElement(ErsatzVorbereitenListe, { vorschau: v, kette: k, onSchrittAusfuehren: () => {}, onJa: () => {} }));
    expect(html).not.toContain("Wiederholen");
    const seul = renderToStaticMarkup(createElement(FehlgeschlageneSchritte, { kette: k, drole: DROLE, onWiederholen: () => {} }));
    expect((seul.match(/Schritt wiederholen/g) || []).length).toBe(1);
  });
});

describe("fn-kette · ⑦ le droit est dans la porte abbrechen", () => {
  it("un profil sans le domaine « kette » reçoit falsche_rolle, rien n'est écrit ni journalisé", async () => {
    await ketteMitFehlschlag();
    const avant = JSON.stringify(await sGet(KETTEN_KEY, null));
    const nLog = (await sGet("state:eventlog", [])).length;
    const r = await K.abbrechen({ ketteId: ID, grund: "Absage", von: "Max", drole: "lohn" });
    expect(r.refus.code).toBe("falsche_rolle");
    expect(r.refus.text).toMatch(/\S/);
    expect(JSON.stringify(await sGet(KETTEN_KEY, null))).toBe(avant);
    expect((await sGet("state:eventlog", [])).length).toBe(nLog);
    const ok = await K.abbrechen({ ketteId: ID, grund: "Absage", von: VON, drole: "chefin" });
    expect(ok.art).toBe("abgebrochen");
  });
  it("le refus de la porte parle d'interrompre la CHAÎNE, pas de valider une étape", async () => {
    await ketteMitFehlschlag();
    const r = await K.abbrechen({ ketteId: ID, grund: "Absage", von: "Max", drole: "lohn" });
    expect(r.refus.text).toBe("Dieses Profil darf diese Kette nicht abbrechen.");
    expect(r.refus.text).not.toMatch(/Schritt/);
  });
  it("abbrechen SANS drole est refusé, même quand la session porte un profil qui pilote les chaînes", async () => {
    await ketteMitFehlschlag();
    setVerlaufAkteur({ name: "Mia Master", drole: "master" });
    const avant = JSON.stringify(await sGet(KETTEN_KEY, null));
    const nLog = (await sGet("state:eventlog", [])).length;
    for (const drole of [null, undefined, ""]) {
      const r = await K.abbrechen({ ketteId: ID, grund: "Absage", von: "Mia Master", drole });
      expect(r.refus && r.refus.code, `drole ${drole}`).toBe("falsche_rolle");
    }
    const ohne = await K.abbrechen({ ketteId: ID, grund: "Absage" });
    expect(ohne.refus && ohne.refus.code, "aucun drole passé").toBe("falsche_rolle");
    expect(JSON.stringify(await sGet(KETTEN_KEY, null))).toBe(avant);
    expect((await sGet("state:eventlog", [])).length).toBe(nLog);
    const ok = await K.abbrechen({ ketteId: ID, grund: "Absage", von: "Mia Master", drole: "master" });
    expect(ok.art).toBe("abgebrochen");
  });

});

describe("fn-kette · ⑧ le droit « kette » (écran ET porte) et l'exception de la porte", () => {
  it("un teamleiter est accepté, à l'écran comme à la porte", async () => {
    const { k } = await ketteMitFehlschlag();
    expect(renderToStaticMarkup(createElement(KetteAbbrechen, { kette: k, drole: "teamleiter", onAbbrechen: () => {} }))).toContain('data-anker="kette.abbrechen"');
    const r = await K.abbrechen({ ketteId: ID, grund: "Absage", von: "Tim", drole: "teamleiter" });
    expect(r.art).toBe("abgebrochen");
  });
  it("avec Stammdaten kette=[master,chefin], l'Einsatzleiter ne voit pas le bouton ET la porte le refuse", async () => {
    const { k } = await ketteMitFehlschlag();
    setSchreibRechteAktuell({ kette: ["master", "chefin"] });
    expect(darfKetteSteuern("einsatzleiter")).toBe(false);
    expect(renderToStaticMarkup(createElement(KetteAbbrechen, { kette: k, drole: "einsatzleiter", onAbbrechen: () => {} }))).toBe("");
    const avant = JSON.stringify(await sGet(KETTEN_KEY, null));
    // La session (le Wächter du magasin) est un master ; le profil AGISSANT passé à la porte est l'Einsatzleiter.
    setVerlaufAkteur({ name: "Mia Master", drole: "master" });
    const r = await K.abbrechen({ ketteId: ID, grund: "Absage", von: "Mia Master", drole: "einsatzleiter" });
    expect(r.refus.code).toBe("falsche_rolle");
    expect(r.refus.bereich).toBe("kette");
    // et le magasin lui-même refuse l'écriture à une session Einsatzleiter (garde existante)
    setVerlaufAkteur({ name: VON, drole: DROLE });
    await expect(K.abbrechen({ ketteId: ID, grund: "Absage", von: VON, drole: "einsatzleiter" })).rejects.toThrow(/Keine Berechtigung/);
    expect(JSON.stringify(await sGet(KETTEN_KEY, null))).toBe(avant);
    expect(darfKetteSteuern("chefin")).toBe(true);
  });
  it("drole null est refusé à la porte, rien n'est écrit", async () => {
    await ketteMitFehlschlag();
    setVerlaufAkteur(null);
    const avant = JSON.stringify(await sGet(KETTEN_KEY, null));
    const nLog = (await sGet("state:eventlog", [])).length;
    const r = await K.abbrechen({ ketteId: ID, grund: "Absage", von: null, drole: null });
    expect(r.refus.code).toBe("falsche_rolle");
    expect(JSON.stringify(await sGet(KETTEN_KEY, null))).toBe(avant);
    expect((await sGet("state:eventlog", [])).length).toBe(nLog);
  });
  it("la porte lève une exception : les gestes rendent un refus nommé, jamais une exception", async () => {
    const { k } = await ketteMitFehlschlag();
    const orig = { a: K.abbrechen, w: K.schrittWiederholen };
    K.abbrechen = async () => { throw new Error("Speicher nicht erreichbar"); };
    K.schrittWiederholen = async () => { throw new Error("Speicher nicht erreichbar"); };
    try {
      const a = await abbrechenGeste({ kette: k, grund: "Absage", bestaetigt: true, von: VON, drole: DROLE });
      const w = await wiederholenGeste({ kette: k, schritt: "bestaetigung_anfordern", bestaetigt: true, von: VON, drole: DROLE });
      for (const r of [a, w]) { expect(r.refus.code).toBe("tor_fehler"); expect(r.refus.text).toContain("Speicher nicht erreichbar"); }
    } finally { K.abbrechen = orig.a; K.schrittWiederholen = orig.w; }
  });
  // « la boîte reste ouverte » : prouvé par le rendu dans fn-kette-boite-ouverte-rendu.test.jsx ;
  // l'HÔTE, lui, doit rendre false sur un refus et dire l'exception de la porte (M-1, relecture k3/mineurs).
  it("l'hôte rend false sur un refus, et dit l'exception de la porte par un catch", () => {
    const host = readFileSync(join(SRC, "modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");
    expect(host, "un refus rend false").toMatch(/if \(!sag\(r\)\) \{[^}]*return false; \}/);
    expect(host, "l'exception de la porte est dite par un catch").toMatch(/catch \(e\) \{ return sag\(\{ refus: \{ code: "tor_fehler"/);
  });
});
