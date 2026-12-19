// ============================================================
//  LAUF 4 · GS-0 · LES DEUX CELLULES ORPHELINES DE `abwesenheitTor.erfassen`,
//  RÉPARÉES DANS L'INSTRUMENT — AUDIT et IDEMPOTENCE.
//
//  31.10.2026 · K4-ABWESENHEIT-BAU. La plus vieille lacune sans main (sixième
//  poste) : sur le registre commis, la porte `abwesenheitTor.erfassen`
//  (`src/modules/abwesenheit/repository.js:119`, écrivante) porte DEUX cellules
//  FAIL dans la colonne BANC, nées du MÊME geste
//  `2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3`
//  (`BEWEIS-BANC-2026-12-14.jsonl`, ligne 93) :
//
//    AUDIT        « aucune entrée au journal »          (clause au code : l. 83)
//    IDEMPOTENCE  « l'essai a levé : async (liste) => { await sSet(…) … »
//                                                       (clause au code : l. 135)
//
//  CE QUI EST MESURÉ, ET QUI N'EST PAS DEVINÉ. Les deux rouges sont dans
//  l'INSTRUMENT, aux lignes près, et AUCUNE LIGNE DE PRODUIT NE CHANGE :
//
//   · IDEMPOTENCE — `banc/pruefer.mjs:671` recopie les arguments de l'appel
//     avec `tiefeKopie` (`banc/sandkasten.mjs:85`), qui rend DÉLIBÉRÉMENT une
//     fonction à `structuredClone` pour que la copie d'un MONDE portant une
//     fonction lève. La garde est juste pour un monde. Appliquée à des
//     ARGUMENTS D'APPEL elle retire `schreibe` — exactement ce que la porte
//     EXIGE (`repository.js:68-69`, « Diese Tuer schreibt nie allein — der
//     Schreiber fehlt ») — puis le banc en accuse la porte. Le diagnostic est
//     déjà commis : `gs0-la-copie-du-rejeu-avale-l-ecrivain-de-la-porte.test.js`,
//     clauses ①–⑤, qui MESURE que la porte, elle, est idempotente.
//
//   · AUDIT — la colonne CODE est verte parce que la porte PORTE un
//     `logEreignis`, mais dans `direktSchreiber` (`repository.js:81-88`), le
//     SEUL chemin où elle tient la plume elle-même (Krankmeldung née d'un
//     constat de Durchführung, sans écran). Sur le chemin de l'ÉCRAN
//     (`schreibe` = `setAntraege`) la trace est posée par L'APPELANT, juste
//     après la porte : `App.jsx:13321` « antrag_telefonisch » (saisie bureau)
//     et `App.jsx:19731` « antrag_eingereicht » (dépôt du Mitarbeiter).
//     L'adaptateur du banc (`aufrufer.mjs:1983-1995`) appelait la porte NUE :
//     la boîte restait vide, et c'est l'instrument qui ne jouait pas la VRAIE
//     geste. Le Drehbuch le dit lui-même sur la ligne 93, dans ses `werte` :
//     « Verlauf → antrag_eingereicht ». Aucune attente n'est pliée ici : la
//     garde AUDIT continue d'exiger une entrée au nom de l'acteur.
//
//  LE REMÈDE, EN TROIS ENDROITS, ET AUCUN DANS LE PRODUIT.
//   1. `sandkasten.mjs` : `kopieDerArgumente` — les fonctions sont PARTAGÉES,
//      tout le reste est copié. `tiefeKopie` n'est pas touchée : la garde du
//      MONDE reste armée (clause ②), et c'est elle qui empêche la fausse
//      réparation (laisser tomber la fonction ferait dire « der Schreiber
//      fehlt » à la porte — un rouge FABRIQUÉ).
//   2. `pruefer.mjs` : le rejeu d'IDEMPOTENCE copie les ARGUMENTS avec cette
//      copie-là. DOUBLE CLICK continue de rejouer `k.built` tel quel.
//   3. `aufrufer.mjs` : l'écrivain que l'ÉCRAN donne laisse la trace de
//      l'appelant, comme `direktSchreiber` le fait déjà pour son chemin. Elle
//      est DANS l'écrivain, pas après la porte, et c'est ce qui la rend juste :
//      l'écrivain ne part que quand la porte écrit vraiment — jamais sur
//      `doppelt`, jamais sur un conflit, jamais sur une date fautive. C'est mot
//      pour mot la garde de l'appelant (`App.jsx:13320` et `:19727`,
//      « if(!tor.ok||tor.doppelt)return; »). Un `nachlauf` l'aurait posée APRÈS
//      la porte, donc AUSSI au rejeu `doppelt` : le monde aurait changé et
//      IDEMPOTENCE serait redevenue rouge, par l'autre bout (clause ⑤).
// ============================================================
import "../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";
import { tiefeKopie, kopieDerArgumente, zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { argumenteBauen } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { akteurAus, alsSitzung } from "../../../scripts/v10/lauf4/banc/akteure.mjs";
import { weltJ0, gesteSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { pruefeGeste } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const PORTE = "src/modules/abwesenheit/repository.js";
const APP = "src/legacy/App.jsx";
const lire = (p) => readFileSync(p, "utf8");

// LE GESTE DE LA PREUVE, tel que la ligne 93 l'a joué (`gespielt.eingabeRoh`,
// `akteur`, `uhr`) — pas une forme inventée pour ce banc.
const TAG = "2026-12-14";
const GESTE_ID = `${TAG}|mitarbeiter|urlaub-antrag|M06#woche3`;
const AKTEUR = { profil: "mitarbeiter", konto: "p-vt2609-m06" };
const EINGABE = { typ: "urlaub", art: "Urlaub", von: "2026-12-21", bis: "2026-12-31",
  bemerkung: "Jahresende laut Aushang" };
const geste = (kontrollen) => ({
  id: GESTE_ID, tag: TAG, uhr: `${TAG}T15:20`, akteur: AKTEUR, quelle: "woche3",
  herkunft: "BEWEIS-BANC-2026-12-14.jsonl l.93 (geste du Drehbuch du LAUF 4)",
  tor: "abwesenheitTor.erfassen", torDatei: PORTE,
  eingabe: EINGABE, erwartet: { ergebnis: "ok" }, kontrollen,
  deckt: kontrollen.map((x) => `kontrolle:${x}`),
  banc: { spielbar: true },
  ecran: { spielbar: false, motif: "rejoué hors écran par ce banc" },
  text: `Dépôt d'un Urlaub par M06 : ${kontrollen.join(", ")}`,
});

let J0 = null;
setDemo(true);
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  if (!J0) J0 = await weltJ0();
  await zustandSetzen(J0);
  setVerlaufAkteur(null);
});
afterAll(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

/** L'appel EXACTEMENT comme le joueur le construit : même acteur, même ctx,
 *  même adaptateur (`spieler.mjs:246` et `:353`). Rien n'est recopié ici. */
async function bauen(kontrollen) {
  const g = geste(kontrollen);
  const akteur = akteurAus(g.akteur);
  const ctx = { tag: TAG, akteur, geste: g };
  const built = await alsSitzung(akteur, () => argumenteBauen(g.tor, g.eingabe, ctx));
  expect(built.monde || built.unspielbar || "", "le monde ne porte pas l'objet du geste").toBe("");
  return built;
}
const journal = async () => {
  await new Promise((res) => setTimeout(res, 0));
  return ((await verlaufListe("antraege")) || []).filter(Boolean);
};

describe("LAUF 4 · GS-0 · abwesenheitTor.erfassen : AUDIT et IDEMPOTENCE, réparés dans l'instrument", () => {
  it("① la copie des ARGUMENTS partage l'écrivain au lieu de le faire lever", () => {
    expect(typeof kopieDerArgumente, "`kopieDerArgumente` n'est pas exporté par sandkasten.mjs").toBe("function");
    const ecrivain = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
    const args = [{ neu: { id: `banc-${GESTE_ID}`, typ: "urlaub", von: EINGABE.von, bis: EINGABE.bis },
      schreibe: ecrivain }];
    // aujourd'hui, la copie du MONDE lève sur cet appel — c'est le rouge
    expect(() => tiefeKopie(args)).toThrow(/could not be cloned/);
    // la copie des ARGUMENTS, elle, ne lève pas…
    const copie = kopieDerArgumente(args);
    // …l'écrivain survit, PARTAGÉ (le pouce renvoie le même formulaire)…
    expect(copie[0].schreibe).toBe(ecrivain);
    // …et la demande est bien RECOPIÉE : une porte qui annote son entrée ne
    // transmet rien au rejeu.
    expect(copie[0].neu).not.toBe(args[0].neu);
    expect(copie[0].neu).toEqual(args[0].neu);
    // les cycles restent gardés, comme `tiefeKopie` les garde
    const cyc = { a: 1 }; cyc.soi = cyc;
    const c2 = kopieDerArgumente([cyc]);
    expect(c2[0].soi).toBe(c2[0]);
  });

  it("② LA GARDE DU MONDE RESTE ARMÉE — la fausse réparation est fermée", () => {
    // un MONDE qui porte une fonction doit continuer de lever : c'est la garde
    // que `tiefeKopie` tient, et le remède ne la désarme pas
    expect(() => tiefeKopie({ "state:antraege": () => {} })).toThrow(/could not be cloned/);
    expect(() => tiefeKopie(Symbol("x"))).toThrow();
    expect(lire("scripts/v10/lauf4/banc/sandkasten.mjs"))
      .toContain('if (t === "function" || t === "symbol") return structuredClone(x);');
  });

  it("③ le rejeu d'IDEMPOTENCE copie les ARGUMENTS ; DOUBLE CLICK rejoue tel quel", () => {
    const p = lire(PRUEFER);
    const i = p.indexOf("async IDEMPOTENCE(k)");
    const finI = p.indexOf("\n  async ", i + 10);
    expect(finI).toBeGreaterThan(i);
    const corps = p.slice(i, finI);
    expect(corps).toContain("args: kopieDerArgumente(k.built.args)");
    expect(corps, "le rejeu ne doit plus appliquer la garde du MONDE aux arguments")
      .not.toContain("tiefeKopie(k.built.args)");
    const d = p.indexOf('async "DOUBLE CLICK"(k)');
    const finD = p.indexOf("\n  async ", d + 10);
    expect(p.slice(d, finD)).toContain("rufenRoh(k.tor, k.built, { ohneVorlauf: true })");
  });

  it("④ AUDIT : l'écrivain que l'ÉCRAN donne laisse la trace de l'appelant", async () => {
    const built = await bauen(["AUDIT"]);
    expect(typeof built.args[0].schreibe).toBe("function");
    const r = await abwesenheitTor.erfassen(built.args[0]);
    expect(r.ok).toBe(true);
    expect(r.doppelt).toBe(false);
    const j = await journal();
    expect(j.length, "la boîte du journal reste vide : l'adaptateur joue la porte nue").toBe(1);
    expect(j[0].aktion).toBe("antrag_eingereicht");
    expect(j[0].akteur).toBe("Andrei Popescu");
    expect(j[0].ref.antragId).toBe(built.args[0].neu.id);
    // et la trace est celle de l'appelant, pas une seconde vérité : les deux
    // mots sont ceux d'App.jsx, relus ici
    const app = lire(APP);
    expect(app).toContain('logEreignis({domaene:"antraege",aktion:"antrag_eingereicht"');
    expect(app).toContain('logEreignis({domaene:"antraege",aktion:"antrag_telefonisch"');
  });

  it("⑤ la trace suit la garde de la porte : un rejeu `doppelt` n'en pose pas de seconde", async () => {
    const built = await bauen(["IDEMPOTENCE"]);
    const avant = ((await sGet(ABWESENHEIT_KEY, [])) || []).length;
    const premier = await abwesenheitTor.erfassen(built.args[0]);
    expect(premier.ok).toBe(true);
    expect((await journal()).length).toBe(1);
    // LE MÊME APPEL, LES MÊMES ARGUMENTS, par la copie du rejeu
    const second = await abwesenheitTor.erfassen(kopieDerArgumente(built.args)[0]);
    expect(second.doppelt).toBe(true);
    // une seule absence de plus, et UNE SEULE trace : le monde n'a pas changé
    expect(((await sGet(ABWESENHEIT_KEY, [])) || []).length).toBe(avant + 1);
    expect((await journal()).length).toBe(1);
    // la raison, écrite dans l'adaptateur : la trace est DANS l'écrivain
    const a = lire(AUFRUFER);
    const i = a.indexOf('"abwesenheitTor.erfassen": async (eingabe, ctx) => {');
    const fin = a.indexOf("\n  \"", i + 10);
    expect(a.slice(i, fin)).toContain("logEreignis(");
    expect(a.slice(i, fin), "une suite POSÉE APRÈS la porte repartirait au rejeu `doppelt`")
      .not.toMatch(/nachlauf\s*:/);
  });

  it("⑥ le geste de la preuve, joué par le VRAI joueur : AUDIT et IDEMPOTENCE PASS", async () => {
    const g = geste(["GOOD ACTOR", "AUDIT", "IDEMPOTENCE"]);
    expect(pruefeGeste(g), g.id).toEqual([]);
    const z = await gesteSpielen(g, { tag: TAG });
    const par = Object.fromEntries((z.kontrollen || []).map((k) => [k.kontrolle, k]));
    expect(par.AUDIT, "AUDIT n'a pas été joué").toBeTruthy();
    expect(`AUDIT ${par.AUDIT.verdict} : ${par.AUDIT.motif}`).toContain("AUDIT PASS");
    expect(`IDEM ${par.IDEMPOTENCE.verdict} : ${par.IDEMPOTENCE.motif}`).toContain("IDEM PASS");
    expect(z.verdict, z.motif || "").toBe("PASS");
  }, 60000);

  it("⑦ AUCUNE LIGNE DE PRODUIT NE CHANGE — la porte garde sa plume et son contrat", () => {
    const p = lire(PORTE);
    // la porte refuse toujours de partir sans son écrivain
    expect(p).toContain('throw new Error("Diese Tuer schreibt nie allein — der Schreiber fehlt")');
    // et sa SEULE trace reste celle du chemin `direkt` : rien n'a été ajouté
    expect(p).toContain("const direktSchreiber = (neu, akteur) => async (liste) => {");
    expect(p.match(/logEreignis\(\{/g).length, "la porte ne doit porter que ses deux traces d'origine").toBe(2);
    expect(p).toContain('aktion: "antrag_aus_durchfuehrung"');
    expect(p).toContain('aktion: "antrag_zurueckgezogen"');
    // le commutateur de `zurueckziehen` garde sa surcharge (A1 de FEHLER 71)
    expect(p).toContain('if (typeof schalter === "boolean") return schalter;');
    // aucun nom de rôle neuf, aucun droit figé : l'adaptateur prend le rôle de
    // l'acteur de la session, il ne l'écrit pas
    const a = lire(AUFRUFER);
    const i = a.indexOf('"abwesenheitTor.erfassen": async (eingabe, ctx) => {');
    const fin = a.indexOf("\n  \"", i + 10);
    expect(a.slice(i, fin)).not.toMatch(/rolle:\s*"/);
  });
});
