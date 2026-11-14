// ============================================================
//  M4 · TRAIN 40 · F6 — UNE SEMAINE ARCHIVÉE NE REVIENT PLUS.
//
//  LE FAIT. `plan_woche_archivieren` (migration 20261112402100, posée) met
//  `deleted_at` sur la ligne `plan_wochen` et retire le tag de `plan:index`
//  côté serveur ; la réécriture d'une semaine archivée est refusée par le
//  serveur avec le code `woche_archiviert` (20261112431170, posée). Mais
//  l'écran, lui, la faisait revenir : `plan:index` est réécrit par le client
//  (`writeIndex`, l'ordre de navigation et les semaines vides n'existent que
//  là), et la COPIE KV `plan:week:<tag>` restait lisible. Une semaine
//  archivée reparaissait donc dans le Wochenplan au prochain `persistAll`.
//
//  CE BANC. Les quatre portes du client, sous l'interrupteur CANONIQUE
//  `planung:woche_archivieren` = "an" (read_from, AUS par défaut) — celui de la
//  fiche docs/schalter/planung-woche-archivieren.md, d'ETAT-CIBLE et de la
//  migration posée 20261112402100, lu par `wocheArchivSchalterAn`
//  (lib/planWocheArchiv.js) ; le 14.11, cette part déclarait encore SA propre
//  clef `plan.woche_archivieren` allumée par "ein" (doublon relevé par
//  M3.plan-a, 12:27Z) — un essai de ce banc tient maintenant l'unicité :
//    · listWeeks    — l'archivée ne revient pas dans la liste ;
//    · writeIndex   — l'archivée n'est pas remise dans `plan:index` ;
//    · readWeek     — la copie KV d'une archivée rend `null` ;
//    · wochenLesen  — idem pour la lecture groupée.
//  Et le silence : AUS, ou hors équipe, rien ne change et AUCUNE requête
//  `plan_wochen` n'est faite.
//
//  Aucune migration ici : F6 est la part CLIENT, sur les fonctions déjà
//  posées. La garde des droits (torwache) est neutralisée — elle a ses
//  propres bancs ; ce banc-ci ne juge que l'archivage. Le backend du banc
//  est `kv` (read_from.planung) : c'est la copie KV que F6 vise ; en
//  'tables', `archivKvSperre` garde les deux mêmes portes (l.902 et 1316),
//  pour une semaine que les tables ne connaissent pas encore.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const H = vi.hoisted(() => ({ team: true, speicher: new Map(), reihen: [], anfragen: 0 }));

// Le client de banc : seule la requête d'archive (`select("tag,deleted_at")`)
// rend des lignes et est COMPTÉE ; toute autre lecture de `plan_wochen`
// (la liste des semaines des tables, l.638) répond « pas de tables » et
// n'entre pas dans le compte.
vi.mock("../../supabase.js", () => {
  const kette = (spalten) => {
    const o = {
      not: () => o, is: () => o, eq: () => o, in: () => o, order: () => o, limit: () => o,
      maybeSingle: async () => ({ data: null, error: null }),
      then: (gut, schlecht) => {
        const antwort = spalten === "tag,deleted_at"
          ? (H.anfragen += 1, { data: H.reihen, error: null })
          : { data: null, error: { message: "banc : pas de tables" } };
        return Promise.resolve(antwort).then(gut, schlecht);
      },
    };
    return o;
  };
  return {
    supabase: { auth: {}, from: () => ({ select: kette }), rpc: async () => ({ data: null, error: { message: "banc : pas de RPC" } }) },
    IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
  };
});
vi.mock("../../data/sitzungsPoll.js", async (orig) => ({ ...(await orig()), sitzungDa: async () => true }));
vi.mock("../../data/backendFlag.js", async (orig) => ({
  ...(await orig()), appConfigZeilen: async () => [{ key: "read_from", value: { planung: "kv" } }],   // le BACKEND du plan (planung.js:127) ; l'interrupteur d'archivage, lui, se pose par _readFromFuerBank : il est lu par `schalterAn` (lib/planWocheArchiv.js)
}));
vi.mock("../../lib/torwache.js", async (orig) => ({ ...(await orig()), mitWache: (o) => o, torWache: () => ({}) }));
vi.mock("../../lib/storage.js", async (orig) => ({
  ...(await orig()),
  DEMO: false,
  istTeamModus: () => H.team,
  sGet: async (k, fb) => (H.speicher.has(k) ? H.speicher.get(k) : fb),
  sGetStand: async (k, fb) => ({ wert: H.speicher.has(k) ? H.speicher.get(k) : fb, gefallen: null }),
  sSet: async (k, v) => { H.speicher.set(k, v); },
  sGetViele: async (keys, fb) => Object.fromEntries((keys || []).map((k) => [k, H.speicher.has(k) ? H.speicher.get(k) : fb])),
}));

const { planungRepository, wochenLesen, _wocheArchivFuerBank, wocheArchivAn, WOCHE_ARCHIV_SCHALTER } =
  await import("../../data/repositories/planung.js");
const flag = await import("../../data/backendFlag.js");
const kanon = await import("../../lib/planWocheArchiv.js");

const ALT = "05.01-11.01.99";   // la semaine archivée
const NEU = "12.01-18.01.99";   // la semaine vivante
const woche = (tag) => ({ tag, monday: null, blocks: [emptyBlock()] });

// Les bancs comptent les requêtes `plan_wochen` : on laisse d'abord retomber
// le travail encore en vol du banc précédent, PUIS on remet le compteur à zéro.
async function welt({ ein }) {
  // La clef CANONIQUE, allumée par "an" : `planung:woche_archivieren`, celle de
  // la fiche, d'ETAT-CIBLE et de la migration posée — lue par `schalterAn`.
  flag._readFromFuerBank(ein ? { [WOCHE_ARCHIV_SCHALTER]: "an" } : null);
  H.team = true;
  H.anfragen = 0;
  H.reihen = [{ tag: ALT, deleted_at: "2026-11-12T10:00:00Z" }];
  H.speicher = new Map([
    ["plan:index", [ALT, NEU]],
    ["plan:week:" + ALT, packWeek(woche(ALT))],
    ["plan:week:" + NEU, packWeek(woche(NEU))],
  ]);
  await new Promise((r) => setTimeout(r, 5));
  _wocheArchivFuerBank();   // le cache est vidé APRÈS la retombée : sinon le banc hérite de la liste du banc précédent
  H.anfragen = 0;
}

describe("F6 · une semaine archivée ne revient ni par plan:index ni par la copie KV", () => {
  beforeEach(async () => { await welt({ ein: true }); });

  it("EIN : l'interrupteur est lu sur read_from", () => {
    expect(wocheArchivAn()).toBe(true);
  });

  // 14.11.2026 — LE DOUBLON DE CLEF, FERMÉ (relevé par M3.plan-a à 12:27Z). Cette
  // part de F6 déclarait SA propre clef `plan.woche_archivieren`, allumée par
  // "ein" : qui allumait l'archivage avec la clef DOCUMENTÉE n'allumait pas cette
  // part, et l'archivage était à moitié allumé sans que rien ne le dise.
  it("UNE SEULE CLEF, celle qui est documentée : la canonique allume, l'ancienne n'allume plus", () => {
    expect(WOCHE_ARCHIV_SCHALTER, "la clef de la fiche, d'ETAT-CIBLE et de la migration").toBe("planung:woche_archivieren");
    expect(WOCHE_ARCHIV_SCHALTER, "une seule déclaration : planung.js ré-exporte celle de lib/planWocheArchiv.js").toBe(kanon.WOCHE_ARCHIV_SCHALTER);

    flag._readFromFuerBank({ "planung:woche_archivieren": "an" });
    expect(wocheArchivAn(), "la clef canonique allume").toBe(true);

    flag._readFromFuerBank({ "plan.woche_archivieren": "ein" });
    expect(wocheArchivAn(), "l'ancienne clef du candidat 40 n'allume plus rien").toBe(false);

    flag._readFromFuerBank({ "planung:woche_archivieren": "ein" });
    expect(wocheArchivAn(), "la bonne clef avec l'ancienne valeur : AUS").toBe(false);
  });

  it("EIN : listWeeks ne rend plus la semaine archivée", async () => {
    expect(await planungRepository.listWeeks()).toEqual([NEU]);
  });

  it("EIN : writeIndex ne remet pas la semaine archivée dans plan:index", async () => {
    await planungRepository.writeIndex([ALT, NEU]);
    expect(H.speicher.get("plan:index")).toEqual([NEU]);
  });

  it("EIN : readWeek de la semaine archivée rend null, la vivante revient", async () => {
    expect(await planungRepository.readWeek(ALT, { basis: false })).toBe(null);
    expect((await planungRepository.readWeek(NEU, { basis: false }))?.tag).toBe(NEU);
  });

  it("EIN : wochenLesen rend null pour l'archivée et la semaine pour la vivante", async () => {
    const raus = await wochenLesen([ALT, NEU], { basis: false });
    expect(raus.length).toBe(2);
    const par = new Map(raus.map((w, i) => [[ALT, NEU][i], w]));
    expect(par.get(ALT)).toBe(null);
    expect(par.get(NEU)?.tag).toBe(NEU);
  });

  it("AUS (clé absente) : rien ne change, et aucune requête plan_wochen", async () => {
    await welt({ ein: false });
    expect(wocheArchivAn()).toBe(false);
    expect(await planungRepository.listWeeks()).toEqual([ALT, NEU]);
    expect((await planungRepository.readWeek(ALT, { basis: false }))?.tag).toBe(ALT);
    await planungRepository.writeIndex([ALT, NEU]);
    expect(H.speicher.get("plan:index")).toEqual([ALT, NEU]);
    expect(H.anfragen).toBe(0);
  });

  it("AUS (autre valeur) : rien ne change", async () => {
    await welt({ ein: false });
    flag._readFromFuerBank({ [WOCHE_ARCHIV_SCHALTER]: "aus" });
    expect(wocheArchivAn()).toBe(false);
    expect(await planungRepository.listWeeks()).toEqual([ALT, NEU]);
    expect(H.anfragen).toBe(0);
  });

  it("hors équipe : rien ne change, et aucune requête plan_wochen", async () => {
    H.team = false;
    _wocheArchivFuerBank();
    H.anfragen = 0;
    expect(wocheArchivAn()).toBe(false);
    expect(await planungRepository.listWeeks()).toEqual([ALT, NEU]);
    expect(H.anfragen).toBe(0);
  });

  // Deux semaines lues = UNE seule requête d'archive (cache de 30 s) : sous EIN,
  // le Wochenplan ne paie pas une lecture `plan_wochen` par semaine.
  it("EIN : deux lectures de semaine ne font qu'une requête d'archive", async () => {
    await planungRepository.readWeek(ALT, { basis: false });
    await planungRepository.readWeek(NEU, { basis: false });
    expect(H.anfragen).toBe(1);
  });
});
