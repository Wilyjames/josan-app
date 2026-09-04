// MESUREUR (sonnet), 03.09.2026 — K-1804 (porte|schirmbefund-annonce-...).
//
// FAIT A MESURER : `schirmBefund` (porte.mjs) affirmait une cause qu'elle
// n'avait pas mesuree (« l'ecran n'a pas fini de se poser ») une ligne
// apres avoir imprime la VRAIE (`instrument_motif`), pour tout rapport
// SCHIRM au verdict OHNE MESSUNG.
//
// La Supervision du soir (K-1809, bericht) rapportait la phrase deja
// retiree DE LA SOURCE, sans clore la clef : la preuve attendue est
// « une ligne imprimee par un lauf de la Porte », jamais une lecture.
// Ce banc EXECUTE le code reel (extraction litterale par comptage
// d'accolades, aucune ligne recopiee a la main) sur le VRAI rapport
// laisse par le dernier lauf de Porte a 19h
// (docs/AUTOPILOT/V10/SCHIRM-PORTE-P5.json, verdict OHNE MESSUNG,
// cite par docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json) et lit ce qui est
// REELLEMENT imprime aujourd'hui.
//
// Pourquoi extraire plutot qu'importer : `schirmBefund` n'est pas
// exportee par porte.mjs (script, pas bibliotheque) et lancer tout
// porte.mjs (P1 eslint integral + P2 vitest sans cible) est interdit
// pendant cette ronde (reserve au verificateur de fin de ronde). La
// fonction ne depend que de `readFileSync`/`join`/`repo`/`console.log` :
// l'executer dans un sandbox `vm` avec ces seules dependances, sur les
// vrais fichiers du disque, est une PORTE REELLE — le code de production,
// execute — et non une lecture.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, existsSync, writeFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const porteSource = readFileSync(join(repo, "scripts", "v10", "porte", "porte.mjs"), "utf8");

function extraireSchirmBefund(source) {
  const tag = "function schirmBefund(marche, fichier, modeErwartet) {";
  const debut = source.indexOf(tag);
  if (debut === -1) throw new Error("schirmBefund introuvable — la source a change de forme.");
  let i = source.indexOf("{", debut);
  let profondeur = 0;
  for (; i < source.length; i++) {
    if (source[i] === "{") profondeur++;
    else if (source[i] === "}") { profondeur--; if (profondeur === 0) return source.slice(debut, i + 1); }
  }
  throw new Error("accolade fermante introuvable.");
}

function rejouerSchirmBefund(marche, fichier, modeAttendu) {
  const fonctionSource = extraireSchirmBefund(porteSource);
  const logs = [];
  const sandbox = { readFileSync, join, repo, rapport: {}, console: { log: (...a) => logs.push(a.join(" ")) } };
  vm.createContext(sandbox);
  vm.runInContext(`${fonctionSource}\nthis.__f = schirmBefund;`, sandbox);
  sandbox.__f(marche, fichier, modeAttendu);
  return { logs, rapport: sandbox.rapport };
}

// 04.09.2026 (09 h), session — K-1970 / K-1971 : ce banc figeait sa premisse sur SCHIRM-PORTE-P5.json,
// un rapport que la Porte REECRIT a chaque lauf (le lauf de la ronde 9 l a rendu ROUGE avec 60 sondes
// jouees, et les deux premiers it() ont perdu leur sujet). La premisse est desormais une FIXTURE jetable,
// ecrite et effacee ici — le patron du troisieme it(), qui n avait jamais rougi.
const FIXTURE = "___messung-k1804-ohne-messung.json";
const FIXTURE_RAPPORT = {
  mode: "LOKAL", verdict: "OHNE MESSUNG", joue_le: "2026-09-03T17:01:22.546Z",
  sondes: [{ nom: "lohn-ecran-oeil", verdict: "UEBERSPRUNGEN", motif: "braucht sitzung" }, { nom: "anmeldung", verdict: "VERT" }],
  ohne_messung: { warum: "l ecran est reste indecis (jeton vivant, patience 150 s epuisee) — K-1713" },
};
describe("K-1804 — schirmBefund n'imprime plus une cause qu'elle n'a pas mesuree", () => {
  beforeAll(() => writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", FIXTURE), JSON.stringify(FIXTURE_RAPPORT)));
  afterAll(() => { try { unlinkSync(join(repo, "docs", "AUTOPILOT", "V10", FIXTURE)); } catch { /* deja efface */ } });
  it("precondition : la premisse FIGEE (fixture jetable, forme du rapport du 03.09 19 h) existe et porte OHNE MESSUNG pour P5", () => {
    expect(existsSync(join(repo, "docs", "AUTOPILOT", "V10", FIXTURE))).toBe(true);
    const r = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", FIXTURE), "utf8"));
    expect(r.verdict).toBe("OHNE MESSUNG");
    expect(r.mode).toBe("LOKAL");
  });

  it("rejoue schirmBefund (code REEL, extrait litteralement) sur ce vrai rapport : la phrase menteuse n'est PLUS imprimee", () => {
    const { logs, rapport } = rejouerSchirmBefund("P5", FIXTURE, "LOKAL");
    const texte = logs.join("\n");
    expect(texte).toMatch(/SANS MESURE/);
    // La ligne fautive de K-1804, telle qu'elle sortait avant reparation.
    expect(texte).not.toMatch(/l'ecran n'a pas fini de se poser/i);
    expect(texte).not.toMatch(/RIEN n'a pu etre mesure/i);
    // La ligne qui la remplace ne fait qu'orienter vers le motif deja
    // imprime — elle n'ajoute aucune cause neuve.
    expect(texte).toMatch(/c'est l'INSTRUMENT qui n'a rien regarde/i);
    // Le motif imprime en premiere ligne EST la valeur mesuree
    // (`ohne_messung.warum`), jamais une phrase fixe : les deux doivent
    // etre identiques mot pour mot.
    const motifMesure = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", FIXTURE), "utf8")).ohne_messung.warum;
    expect(rapport.schirm_befund[0].instrument_motif).toBe(motifMesure);
    expect(texte).toContain(motifMesure);
  });

  it("un rapport SCHIRM fabrique avec un AUTRE motif OHNE MESSUNG fait imprimer CE motif-la, jamais une phrase fixe : preuve que la ligne suit la mesure, quelle qu'elle soit", () => {
    // Sonde de robustesse : si la ligne etait redevenue fixe pour une
    // seule premisse (K-1713), un motif diffèrent la trahirait.
    const fauxRapport = {
      mode: "LOKAL", verdict: "OHNE MESSUNG",
      sondes: [{ nom: "sonde-fictive", verdict: "UEBERSPRUNGEN", motif: "motif fictif de banc" }],
      ohne_messung: { warum: "MOTIF DE BANC JAMAIS VU AILLEURS — 8f2c1e" },
    };
    const cheminFictif = join(repo, "docs", "AUTOPILOT", "V10", "___messung-k1804-fictif.json");
    // Ecrit puis efface dans le meme test : fichier jetable, propriete du
    // mesureur, jamais laisse sur le disque.
    writeFileSync(cheminFictif, JSON.stringify(fauxRapport));
    try {
      const { logs, rapport } = rejouerSchirmBefund("P5-FICTIF", "___messung-k1804-fictif.json", "LOKAL");
      const texte = logs.join("\n");
      expect(texte).toContain("MOTIF DE BANC JAMAIS VU AILLEURS — 8f2c1e");
      expect(rapport.schirm_befund[0].instrument_motif).toBe("MOTIF DE BANC JAMAIS VU AILLEURS — 8f2c1e");
      expect(texte).not.toMatch(/l'ecran n'a pas fini de se poser/i);
    } finally { unlinkSync(cheminFictif); }
  });
});
