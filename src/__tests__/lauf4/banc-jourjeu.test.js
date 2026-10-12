// ============================================================
//  LAUF 4 · PHASE C · LE JEU DES JOURS AU BANC (ordre de Wilfrid, 12.10.2026).
//
//  Un jour par processus, sur ordre de l'état du test : la clause 285 veut que
//  la RAM d'un jour reparte avec lui, et la leçon R17 de M7 veut une horloge
//  POSÉE, jamais espérée. Ce banc ne mesure donc rien de lui-même : il est le
//  bras du joueur, appelé un jour à la fois.
//
//  CE QU'IL JOUE, ET CE QU'IL NE JOUE PAS. Le thermomètre d'entrée est le juge
//  de K9 (`scripts/v10/lauf4/ecran/pruefen.mjs`), celui-là même que le tableau
//  des jouables de F2 fait tourner (`scripts/v10/lauf4/joubar.mjs`) : un geste
//  que le Drehbuch écarte (`ecran.spielbar === false`) n'est pas joué et dit
//  SON motif ; un geste que le juge déclare fautif n'est pas joué et dit la
//  CAUSE du juge, dans le mot stable que le tableau compte (`ursacheVon`). Le
//  banc ne juge pas de nouveau ce que K9 a jugé, et il ne rejoue pas un geste
//  que les lots de conversion doivent d'abord écrire.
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
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ordneTag } from "../../../scripts/v10/lauf4/ecran/tagesplan.mjs";
import { pruefeGesteAmSchirm, inventarLesen } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { katalogLesen } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { ursacheVon } from "../../../scripts/v10/lauf4/joubar.mjs";
import { tagSpielen, schnappschussDatei, schnappschussLesen, beweisDatei, veilleVon } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { vergleichLaufen, LAUF4_DIR } from "../../../scripts/v10/lauf4/vergleich.mjs";

const JOUR = process.env.K2_JOUR || null;
const AUS = process.env.K2_AUS || LAUF4_DIR;
const VEILLE = process.env.K2_VEILLE || null;
const TABELLEN = join(LAUF4_DIR, "RAPPORTS", "JOURS-BANC");
/** Un fichier d'écran vide : sans lui le comparateur chercherait BEWEIS-<jour>.jsonl. */
const OHNE_ECRAN = join(TABELLEN, "_sans-ecran.jsonl");

describe.skipIf(!JOUR)(`LAUF 4 · phase C · le jour ${JOUR} au banc`, () => {
  let R = null; let tri = null; let v = null;

  beforeAll(async () => {
    // L'horloge est posée au J0 de la fenêtre ; `tagSpielen` la pose ensuite à
    // l'heure de chaque geste (leçon R17 : jamais espérée).
    vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
    mkdirSync(TABELLEN, { recursive: true });
    if (!existsSync(OHNE_ECRAN)) writeFileSync(OHNE_ECRAN, "");

    // ① LE TRI, par le juge de K9 et par lui seul.
    const { gesten } = liesDrehbuch(DREHBUCH_DIR);
    const { plan, fehler: ordnung } = ordneTag(gesten, JOUR);
    const inventar = inventarLesen();
    const katalog = katalogLesen().rezepte;
    tri = { spielbar: [], ausgeschlossen: [], fehlerhaft: [], ordnung };
    for (const g of plan) {
      if (g.ecran && g.ecran.spielbar === false) {
        tri.ausgeschlossen.push({ id: g.id, tor: g.tor || null, motif: (g.ecran && g.ecran.motif) || null });
        continue;
      }
      const f = pruefeGesteAmSchirm(g, { inventar, katalog });
      if (!f.length) { tri.spielbar.push(g); continue; }
      tri.fehlerhaft.push({ id: g.id, tor: g.tor || null, quelle: g.quelle,
        ursachen: [...new Set(f.map(ursacheVon))], erste: f[0] });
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
  afterAll(() => vi.useRealTimers());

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
      joubar: { gesamt: tri.spielbar.length + tri.ausgeschlossen.length + tri.fehlerhaft.length,
        spielbar: tri.spielbar.length, ausgeschlossen: tri.ausgeschlossen.length,
        fehlerhaft: tri.fehlerhaft.length, ordnung: tri.ordnung.length },
      gespielt: R.zeilen.length, summe: R.summe, dauer: R.dauer,
      klassen: parKlasse,
      ecarts,
      // Les injouables, avec LEUR cause, groupée (le détail est dans le tableau de F2).
      injouables: {
        ausgeschlossen: tri.ausgeschlossen.length,
        fehlerhaft: tri.fehlerhaft.reduce((o, x) => {
          for (const u of x.ursachen) o[u] = (o[u] || 0) + 1;
          return o;
        }, {}),
        beispiele: tri.fehlerhaft.slice(0, 5).map((x) => ({ id: x.id, erste: x.erste })),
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
    l.push(`### ${JOUR} · joués ${R.zeilen.length} · verts ${R.summe.PASS || 0} · écarts ${ecarts.length} (${gruppen.size} causes) · injouables ${tri.ausgeschlossen.length + tri.fehlerhaft.length} · ${R.dauer.gesamt_ms} ms`);
    l.push(`    départ ${R.herkunft} · verdicts ${JSON.stringify(R.summe)} · classes ${JSON.stringify(parKlasse)}`);
    for (const [k, ids] of [...gruppen.entries()].sort((a, b) => b[1].length - a[1].length)) {
      const [klasse, tor, motif] = k.split("|");
      l.push(`    ${String(ids.length).padStart(3)} × [${klasse}] ${tor} · ${motif}`);
      l.push(`        ex: ${ids[0]}`);
    }
    l.push(`    injouables : écartés ${tri.ausgeschlossen.length}, fautifs ${tri.fehlerhaft.length} (${Object.entries(tabelle.injouables.fehlerhaft).map(([k, n]) => `${k} ${n}`).join(", ") || "aucun"})`);
    console.log(l.join("\n"));
  });
});
