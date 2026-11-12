// ============================================================
//  LAUF 4 · PHASE C · LE JEU DES JOURS AU BANC (ordre de le propriétaire, 12.10.2026).
//
//  Un jour par processus, sur ordre de l'état du test : la clause 285 veut que
//  la RAM d'un jour reparte avec lui, et la leçon R17 de M7 veut une horloge
//  POSÉE, jamais espérée. Ce banc ne mesure donc rien de lui-même : il est le
//  bras du joueur, appelé un jour à la fois.
//
//  CE QU'IL JOUE, ET CE QU'IL NE JOUE PAS (corrigé le 12.10.2026 au soir).
//  LE BANC A SA PROPRE DÉCLARATION, et c'est `banc.spielbar`. Jusqu'ici ce
//  joueur filtrait avec le juge de l'ÉCRAN (`pruefeGesteAmSchirm`, celui du
//  tableau des jouables de F2) : il ne jouait donc que 2 256 gestes sur 7 236,
//  et 5 175 n'avaient AUCUNE ligne au banc, ce que K3 a vu en relisant les 28
//  VERGLEICH. C'était une faute de raisonnement de ma part : les causes du
//  juge d'écran (« aucune recette », « essai interdit sans ancre », « schirm
//  illisible ») parlent de l'ÉCRAN, de sa recette et de son ancre ; le banc,
//  lui, n'a besoin ni de recette ni d'ancre, il a besoin d'une porte et d'un
//  monde. Le filtre est donc `banc.spielbar !== false` : 6 752 gestes, les 484
//  autres étant ceux que le Drehbuch déclare lui-même injouables ici, avec
//  LEUR motif. Le verdict du juge d'écran reste rendu dans le tableau du jour,
//  comme information pour la phase F, jamais comme filtre du banc.
//
//  CE QU'IL REND. Les preuves du jour (BEWEIS-BANC-<jour>.jsonl,
//  SCHNAPPSCHUSS-BANC-<jour>.json) sous `docs/AUTOPILOT/VT2609/LAUF-4/`, le
//  comparateur du jour (VERGLEICH-<jour>.json) sans témoin d'écran — un écart
//  y vaut donc A (la logique) ou M (le monde), jamais B ni C, qui demandent
//  l'écran — et un tableau de jour en JSON pour le rapport
//  (`RAPPORTS/JOURS-BANC/<jour>.json`).
//
//  Usage (jamais au passage ordinaire des bancs : il ne tourne que nommé) :
//    K2_JOUR=2026-11-26 npx vitest run src/__tests__/lauf4/banc-jourjeu.test.js
//  Options d'environnement :
//    K2_AUS      dossier des preuves (défaut : docs/AUTOPILOT/VT2609/LAUF-4)
//    K2_VEILLE   jour dont l'instantané sert de départ, quand la veille du
//                calendrier n'a pas de Drehbuch (les sept jours d'hiver)
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ordneTag } from "../../../scripts/v10/lauf4/ecran/tagesplan.mjs";
import { pruefeGesteAmSchirm, inventarLesen } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { katalogLesen } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { ursacheVon } from "../../../scripts/v10/lauf4/joubar.mjs";
import { tagSpielen, schnappschussDatei, schnappschussLesen, beweisDatei, veilleVon } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { vergleichLaufen, LAUF4_DIR } from "../../../scripts/v10/lauf4/vergleich.mjs";
import { sha256VonDatenUrl } from "../../lib/dokument/empreinte.js";

const JOUR = process.env.K2_JOUR || null;
const AUS = process.env.K2_AUS || LAUF4_DIR;
const VEILLE = process.env.K2_VEILLE || null;
const TABELLEN = join(LAUF4_DIR, "RAPPORTS", "JOURS-BANC");
// ------------------------------------------------------------
//  UN INSTRUMENT NON NEUTRE INTERDIT LA CONCURRENCE (13.10.2026)
// ------------------------------------------------------------
//  Loi tirée d'un dégât payé par Quittance cette nuit, et qui me visait
//  ensuite : elle a cru sa course perdue (log vide, HEAD qui semblait
//  ailleurs) et l'a relancée. LA PREMIÈRE TOURNAIT ENCORE. Deux suites sur le
//  même arbre ont réécrit les mêmes instantanés versionnés en même temps, et
//  son verdict est à jeter, pas à nuancer : elle ne peut plus distinguer ce qui
//  vient du socle de ce qui vient de sa propre concurrence. La durée l'a
//  trahie, 1 754 s au lieu de 790.
//
//  CE BANC EST EXACTEMENT LE CAS DE LA LOI : il écrit BEWEIS-BANC,
//  SCHNAPPSCHUSS et VERGLEICH dans l'arbre qu'il mesure. Vérifier « l'arbre est
//  propre au départ » ne protège de RIEN si une seconde course démarre après.
//  Il manquait le contrôle de la CONCURRENCE, pas celui de la propreté.
//
//  LE VERROU dit aussi la deuxième moitié de la leçon : un log vide ne prouve
//  pas une course morte. Un verrou dont le processus VIT refuse le départ et
//  NOMME le coureur en place ; un verrou dont le processus est mort est repris
//  avec son âge, pour qu'on sache ce qu'on écrase. C'est la différence entre
//  « je crois que c'est fini » et « je l'ai prouvé ».
const VERROU = join(LAUF4_DIR, "RAPPORTS", "JOURS-BANC", "_coureur.json");

function vivant(pid) {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e && e.code === "EPERM"; }
}

function verrouNehmen(jour) {
  if (existsSync(VERROU)) {
    let alt;
    try { alt = JSON.parse(readFileSync(VERROU, "utf8")); } catch { alt = null; }
    if (alt && vivant(alt.pid)) {
      throw new Error(`UN COUREUR TOURNE DÉJÀ dans cet arbre : pid ${alt.pid}, jour ${alt.jour}, parti à ${alt.seit}.`
        + ` Ce banc écrit dans l'arbre qu'il mesure, donc deux courses se corrompent l'une l'autre.`
        + ` Attends-la, ou prouve qu'elle est morte (un log vide ne le prouve pas) avant de reprendre ce verrou.`);
    }
    if (alt) console.warn(`[banc] verrou repris : le coureur pid ${alt.pid} (jour ${alt.jour}, parti à ${alt.seit}) ne vit plus.`);
  }
  writeFileSync(VERROU, JSON.stringify({ pid: process.pid, jour, seit: new Date().toISOString() }, null, 2) + "\n");
}

function verrouLassen() {
  try {
    const a = JSON.parse(readFileSync(VERROU, "utf8"));
    if (a && a.pid === process.pid) rmSync(VERROU, { force: true });
  } catch { /* pas de verrou à nous : rien à rendre */ }
}

// ------------------------------------------------------------
//  L'ENVELOPPE DOIT SAVOIR PESER UN OCTET (15.10.2026, venu de D1)
// ------------------------------------------------------------
//  La maison a écrit la dégradation elle-même : « sans WebCrypto, l'empreinte
//  est `null`, et `null` ne se compare à rien : la porte dépose comme avant »
//  (src/lib/dokument/ablage.js:1310). Dix portes du Drehbuch nomment cette
//  empreinte dans leur doute, deux la nomment WebCrypto en toutes lettres
//  (dokumentAblage.papierLnAnlegen et .rueckgabe). SANS `crypto.subtle` leur
//  garde d'idempotence ne refuse JAMAIS, et un banc qui la croit tenue mesure
//  un dépôt fait FAUTE d'empreinte : une garde désarmée passe aussi bien
//  qu'une garde qui tient, et rien dans le relevé ne les distingue.
//
//  CE TÉMOIN NE MESURE RIEN ET NE CHANGE AUCUN VERDICT quand l'enveloppe est
//  saine (mesuré le 15.10 : node 22, environnement vitest `node`, aucun
//  `stubGlobal` dans le banc, SHA-256 rendu en 64 hexadécimaux). Il REFUSE la
//  course quand elle ne l'est pas : 28 jours joués sur une classe de gardes
//  désarmées seraient 28 jours à refaire, et on ne le verrait qu'après.
async function enveloppePruefen() {
  const c = globalThis.crypto;
  if (!c || !c.subtle || typeof c.subtle.digest !== "function") {
    throw new Error("ENVELOPPE AVEUGLE : `crypto.subtle` manque. Les gardes d'empreinte des portes"
      + " (dokumentAblage.papierLnAnlegen, .rueckgabe et les huit autres portes dont le doute nomme"
      + " l'empreinte) ne refusent alors JAMAIS : ce banc mesurerait la dégradation, pas la porte.");
  }
  const emp = await sha256VonDatenUrl("data:application/pdf;base64,JVBERi0xLjQK");
  if (typeof emp !== "string" || !/^[0-9a-f]{64}$/.test(emp)) {
    throw new Error(`ENVELOPPE AVEUGLE : \`crypto.subtle\` est là mais `
      + `sha256VonDatenUrl rend ${JSON.stringify(emp)} au lieu d'un SHA-256. Même conséquence :`
      + ` l'empreinte vaut null et ne se compare à rien.`);
  }
}

/** Un fichier d'écran vide : sans lui le comparateur chercherait BEWEIS-<jour>.jsonl. */
const OHNE_ECRAN = join(TABELLEN, "_sans-ecran.jsonl");

describe.skipIf(!JOUR)(`LAUF 4 · phase C · le jour ${JOUR} au banc`, () => {
  let R = null; let tri = null; let v = null;

  beforeAll(async () => {
    // L'horloge est posée au J0 de la fenêtre ; `tagSpielen` la pose ensuite à
    // l'heure de chaque geste (leçon R17 : jamais espérée).
    vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
    mkdirSync(TABELLEN, { recursive: true });
    // AVANT TOUT : que l'enveloppe sache peser un octet. Une enveloppe aveugle
    // ne prend même pas le verrou — il n'y a rien à mesurer avec elle.
    await enveloppePruefen();
    // PUIS : qu'aucun autre coureur ne tourne dans cet arbre.
    verrouNehmen(JOUR);
    if (!existsSync(OHNE_ECRAN)) writeFileSync(OHNE_ECRAN, "");

    // ① LE TRI, par le juge de K9 et par lui seul.
    const { gesten } = liesDrehbuch(DREHBUCH_DIR);
    const { plan, fehler: ordnung } = ordneTag(gesten, JOUR);
    const inventar = inventarLesen();
    const katalog = katalogLesen().rezepte;
    tri = { spielbar: [], ausgeschlossen: [], ordnung, schirm: { spielbar: 0, ausgeschlossen: 0, fehlerhaft: 0, ursachen: {} } };
    for (const g of plan) {
      // ① LE FILTRE DU BANC : sa propre déclaration, et rien d'autre.
      if (g.banc && g.banc.spielbar === false) {
        tri.ausgeschlossen.push({ id: g.id, tor: g.tor || null, motif: (g.banc && g.banc.motif) || null });
      } else tri.spielbar.push(g);
      // ② LE VERDICT DU JUGE D'ÉCRAN, rendu comme information de la phase F.
      if (g.ecran && g.ecran.spielbar === false) { tri.schirm.ausgeschlossen++; continue; }
      const f = pruefeGesteAmSchirm(g, { inventar, katalog });
      if (!f.length) { tri.schirm.spielbar++; continue; }
      tri.schirm.fehlerhaft++;
      for (const u of new Set(f.map(ursacheVon))) tri.schirm.ursachen[u] = (tri.schirm.ursachen[u] || 0) + 1;
    }

    // ② LE JEU, sur les jouables seulement, depuis l'instantané de la veille.
    //    Les sept jours d'hiver n'ont pas de veille écrite (le 23.12 n'a pas
    //    de Drehbuch) : `K2_VEILLE` nomme alors l'instantané d'où l'on part,
    //    et le tableau du jour l'écrit dans `herkunft` pour que le saut se
    //    relise.
    //    `K2_J0=1` JETTE l'instantané de la veille et le refait : les preuves
    //    du 11.10 sont périmées de la pose et des renommages de la maison (le
    //    J0 écrit alors ne portait AUCUNE clef `plan:week:`, et tout geste de
    //    confirmation rendait « la semaine n'existe pas au plan »). Un
    //    instantané qu'on ne sait pas daté du jour ne se croit pas.
    if (process.env.K2_J0 === "1") {
      const d = schnappschussDatei(AUS, veilleVon(JOUR));
      if (existsSync(d)) rmSync(d);
    }
    const start = VEILLE ? schnappschussLesen(schnappschussDatei(AUS, VEILLE)).zustand : null;
    R = await tagSpielen({ tag: JOUR, gesten: tri.spielbar, aus: AUS, start });
    if (VEILLE) R.herkunft = `SCHNAPPSCHUSS-BANC-${VEILLE}.json (veille nommée : le calendrier n'en a pas)`;

    // ③ LE COMPARATEUR, sans témoin d'écran.
    v = vergleichLaufen({ tag: JOUR, drehbuch: DREHBUCH_DIR, aus: AUS,
      banc: beweisDatei(AUS, JOUR), ecran: OHNE_ECRAN }).v;
  }, 1800000);
  afterAll(() => { vi.useRealTimers(); verrouLassen(); });

  it("le jour est joué, ses preuves écrites, et son tableau rendu", () => {
    expect(R.zeilen).toHaveLength(tri.spielbar.length);
    expect(existsSync(beweisDatei(AUS, JOUR))).toBe(true);
    expect(existsSync(schnappschussDatei(AUS, JOUR))).toBe(true);

    // Les écarts, avec LA classe du comparateur et sa citation.
    const parId = new Map((v.zeilen || []).map((z) => [z.id, z]));
    const ecarts = R.zeilen.filter((z) => z.verdict !== "PASS").map((z) => {
      const c = parId.get(z.id);
      return { id: z.id, tor: z.tor || null, verdict: z.verdict,
        klasse: (c && c.klasse) || null, zitat: (c && c.grund) || z.motif || null };
    });
    const parKlasse = {};
    for (const e of ecarts) parKlasse[e.klasse || e.verdict] = (parKlasse[e.klasse || e.verdict] || 0) + 1;

    const tabelle = {
      tag: JOUR, kopf: process.env.K2_KOPF || null, gemessenAm: new Date().toISOString(),
      herkunft: R.herkunft,
      // Le compte du BANC (ce qui a été joué) et, à côté, celui du juge
      // d'ÉCRAN (ce que la phase F pourra jouer) : deux mesures, jamais
      // confondues.
      banc: { gesamt: tri.spielbar.length + tri.ausgeschlossen.length,
        spielbar: tri.spielbar.length, ausgeschlossen: tri.ausgeschlossen.length,
        ordnung: tri.ordnung.length },
      schirm: tri.schirm,
      gespielt: R.zeilen.length, summe: R.summe, dauer: R.dauer,
      klassen: parKlasse,
      ecarts,
      // Les gestes que le Drehbuch déclare injouables AU BANC, avec leur motif.
      injouables: {
        ausgeschlossen: tri.ausgeschlossen.length,
        beispiele: tri.ausgeschlossen.slice(0, 5),
      },
      vergleich: v.summe || null,
    };
    writeFileSync(join(TABELLEN, `${JOUR}.json`), JSON.stringify(tabelle, null, 2) + "\n");

    // LE TABLEAU LU PAR UN HOMME : les écarts GROUPÉS par classe, porte et
    // motif (un chiffre ou un nom qui change ne fait pas deux causes), le
    // détail geste par geste restant dans le JSON du jour.
    const gruppen = new Map();
    for (const e of ecarts) {
      const motif = String(e.zitat || "?").replace(/«[^»]*»/g, "«…»").replace(/\d+/g, "N").slice(0, 120);
      const k = `${e.klasse || e.verdict}|${e.tor || "sans porte"}|${motif}`;
      if (!gruppen.has(k)) gruppen.set(k, []);
      gruppen.get(k).push(e.id);
    }
    const l = [];
    l.push(`### ${JOUR} · joués ${R.zeilen.length} · verts ${R.summe.PASS || 0} · écarts ${ecarts.length} (${gruppen.size} causes) · injouables au banc ${tri.ausgeschlossen.length} · ${R.dauer.gesamt_ms} ms`);
    l.push(`    départ ${R.herkunft} · verdicts ${JSON.stringify(R.summe)} · classes ${JSON.stringify(parKlasse)}`);
    for (const [k, ids] of [...gruppen.entries()].sort((a, b) => b[1].length - a[1].length)) {
      const [klasse, tor, motif] = k.split("|");
      l.push(`    ${String(ids.length).padStart(3)} × [${klasse}] ${tor} · ${motif}`);
      l.push(`        ex: ${ids[0]}`);
    }
    l.push(`    juge d'écran (information) : jouables ${tri.schirm.spielbar}, écartés ${tri.schirm.ausgeschlossen}, fautifs ${tri.schirm.fehlerhaft}`);
    console.log(l.join("\n"));
  });
});

// ============================================================
//  16.10.2026 · BUGS-947 · R1-3 — UN BANC GARDE PAR UNE VARIABLE D'ENVIRONNEMENT
//  DOIT DIRE QU'IL A ETE SAUTE, ET DIRE COMMENT ON LE JOUE.
//
//  `describe.skipIf(...)` saute proprement, et vitest compte les clauses
//  sautees — mais un lecteur du resume d'une suite de 680 fichiers lit
//  « vert » et ne voit nulle part que CE banc-la n'a rien mesure. La clause
//  ci-dessous tourne TOUJOURS : elle nomme la variable, elle nomme la
//  commande, et elle verifie que l'etat du depot est coherent avec le mode
//  dans lequel on se trouve. Un saut cesse d'etre un silence.
//
//  POURQUOI CES BANCS SONT GARDES, et c'est legitime : ils ECRIVENT dans
//  l'arbre qu'ils mesurent. Ils ne doivent donc jamais partir avec la suite.
// ============================================================
describe("LAUF 4 · phase C · ce que ce banc n'a PAS joué, et comment on le lui demande", () => {
  it("le jour au banc est gardé par K2_JOUR, et le banc dit s'il a joué", () => {
    if (!JOUR) {
      // Rien n'a ete joue : ce banc ECRIT BEWEIS-BANC, SCHNAPPSCHUSS et
      // VERGLEICH dans l'arbre qu'il mesure, et il ne part donc jamais avec
      // la suite. Pour le jouer :
      //   K2_JOUR=2026-11-26 npx vitest run src/__tests__/lauf4/banc-jourjeu.test.js
      // (K2_VEILLE, K2_AUS et K2_J0 completent la course ; voir l'en-tete.)
      expect(VEILLE, "K2_VEILLE sans K2_JOUR : une veille sans jour ne joue rien").toBe(null);
      expect(existsSync(DREHBUCH_DIR), "le drehbuch que ce banc jouerait n'existe pas").toBe(true);
      return;
    }
    expect(JOUR, "K2_JOUR n'est pas une date").toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
