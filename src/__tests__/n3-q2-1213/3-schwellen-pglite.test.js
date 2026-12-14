// ============================================================
//  N3 · Q2 RESTE (13.12.2026), point 3 — « seuils automatiques » sur l'arbre ENTIER des migrations (PGlite, monde complet).
//  AUCUNE migration neuve : les propositions se calculent sur ce que zwilling_regler_ziel rend déjà ; le Ja passe par les
//  portes EXISTANTES (zwilling_frist_setzen, zwilling_regler_soll_setzen) via reglerPorten().
//   ① AUS (rien appelé) : les seuils restent ceux d'hier — Frist du modèle, Soll de la Leitung ; aucune ligne écrite
//   ② AN : la proposition sort des étapes RÉELLES (state:koordination) ; la lire n'écrit rien (zwilling_frist,
//      zwilling_regler_soll, zwilling_regler_verlauf inchangées) ; le Soll proposé = la valeur atteignable du serveur
//   ③ un profil qui n'est pas la Leitung (Lohn, Verwaltung) : refusé par la porte serveur (42501), rien d'écrit
//   ④ le Ja de la Geschäftsführung : la porte écrit la Frist (herkunft leitung) et la trace au journal du Regler avec la
//      raison ; la proposition disparaît ensuite (le seuil a appris)
//  DONNÉES INVENTÉES (comptes de banc _basis.js) ; aucune personne réelle, aucune donnée de paie ni de santé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { reglerPorten } from "../../modules/zwillingRegler/etape7/stand.js";
import { schwellenVorschlaege, vorschlagUebernehmen } from "../../modules/zwillingRegler/q2rest/schwellenVorschlag.js";

vi.mock("../../lib/verlauf.js", () => ({ logEreignis: async () => {}, verlaufAkteur: () => null }));   // le journal de l'app (navigateur) : hors banc

const J = (x) => JSON.stringify(x);
const MODELL = "q2s_banc";
let db;

/** Les lundis (Berlin) de la semaine passée et des précédentes : création lundi 08:00 UTC, fin k jours civils plus tard. */
function lundi(wochenZurueck) {
  const d = new Date();
  const dow = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow - 7 * wochenZurueck, 8, 0, 0));
}
const TAG = 86400000;
function todos() {
  const t = [];
  let k = 0;
  const pose = (nr, woche, werktage) => {
    const erstellt = lundi(woche);
    const kal = werktage <= 4 ? werktage : werktage + 2;   // lundi + 5 Werktage = lundi suivant
    k += 1;
    t.push({ id: `kette:funktion_folge:${MODELL}:k${k}:folge_${nr}`, status: "erledigt", createdAt: erstellt.toISOString(), erledigtAm: new Date(erstellt.getTime() + kal * TAG + 2 * 3600000).toISOString() });
  };
  // Schritt 1 (Frist du modèle : 5 Werktage) — 12 étapes dans les 3 dernières semaines : 10 en ≤ 4 Werktage, 1 en 5, 1 en 6
  [[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 5], [3, 1], [3, 2], [3, 6], [3, 3]].forEach(([w, d]) => pose(1, w, d));
  // semaines 5 à 9 (hors rejeu de 4 semaines, dans les 12) : 3 étapes par semaine (1, 2, 6 Werktage), pour le Soll
  for (let w = 5; w <= 9; w++) [1, 2, 6].forEach((d) => pose(1, w, d));
  return t;
}

const zaehlen = async () => (await db.query(`select (select count(*) from public.zwilling_frist)::int f, (select count(*) from public.zwilling_regler_soll)::int s,
  (select count(*) from public.zwilling_regler_verlauf)::int v`)).rows[0];
/** Le rpc du client, sur PGlite, dans la session de `wer`. */
const rpcAls = (wer) => async (name, args) => {
  const ks = Object.keys(args);
  return als(db, wer, async () => (await db.query(`select public.${name}(${ks.map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`, ks.map((k) => args[k]))).rows[0].r);
};

beforeAll(async () => {
  db = await basisAufbauen();
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "zwilling:regler_1213": "an" })]);
  await db.query("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  await db.query("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, 'Banc Schwellen', 1, $2) on conflict do nothing",
    [MODELL, J([{ nr: 1, funktion_id: "verwaltung", titel: "Unterlagen prüfen", frist_werktage: 5 }])]);
  await db.query("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J({ todos: todos() })]);
  // la Leitung a fixé un Soll ambitieux (geste d'hier, avant la mesure)
  await rpcAls("chefin")("zwilling_regler_soll_setzen", { p_objektiv: `ablauf_fristgerecht:${MODELL}`, p_wert: 99, p_grund: null });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS : les seuils d'hier", () => {
  it("Frist du modèle (5 Werktage, abgeleitet) et Soll de la Leitung (99 %), sans rien appeler", async () => {
    const z = await rpcAls("chefin")("zwilling_regler_ziel", { p_modell: MODELL });
    expect(z.parameter[0].frist).toMatchObject({ wert: 5, herkunft: "abgeleitet" });
    expect(z.soll).toMatchObject({ wert: 99, herkunft: "leitung" });
    expect((await db.query("select count(*)::int n from public.zwilling_frist where element = $1", [`${MODELL}#1`])).rows[0].n).toBe(0);
  });
});

describe("② AN : la proposition du réel, sans écriture", () => {
  it("Frist 5 → 4 (10 de 12) et Soll 99 → 88 et Soll 99 → la valeur atteignable du serveur ; rien d'écrit", async () => {
    const vorher = await zaehlen();
    const z = await rpcAls("chefin")("zwilling_regler_ziel", { p_modell: MODELL });
    const { vorschlaege } = schwellenVorschlaege([z]);
    const f = vorschlaege.find((v) => v.art === "frist");
    const s = vorschlaege.find((v) => v.art === "soll");
    expect(f).toMatchObject({ element: `${MODELL}#1`, aktuell: 5, vorschlag: 4, stichprobe: 12, sicher: true });
    expect(f.begruendung).toBe("83 % der letzten 12 Schritte waren in 4 Werktagen erledigt (10 von 12).");
    expect(z.erreichbar).not.toBeNull();
    expect(Number(z.erreichbar)).toBe(87.5);   // semaines : 100, 100, 75, puis 66,7 ×5 → médiane des 4 meilleures
    expect(s).toMatchObject({ aktuell: 99, vorschlag: 88, richtung: "weiter" });
    expect(s.vorschlag).toBe(Math.round(Number(z.erreichbar)));
    expect(await zaehlen()).toEqual(vorher);
  });
});

describe("③ pas la Leitung : refusé par le serveur", () => {
  it("Lohn et Verwaltung : 42501 sur les deux portes, rien d'écrit", async () => {
    const vorher = await zaehlen();
    for (const wer of ["lohn", "verwaltung"]) {
      expect(await code(rpcAls(wer)("zwilling_frist_setzen", { p_art: "schritt", p_element: `${MODELL}#1`, p_portee: "firma", p_portee_ref: "", p_wert: 4, p_einheit: "werktage", p_grund: "x" })), wer).toBe("42501");
      expect(await code(rpcAls(wer)("zwilling_regler_soll_setzen", { p_objektiv: `ablauf_fristgerecht:${MODELL}`, p_wert: 80, p_grund: "x" })), wer).toBe("42501");
      // par les portes du client : le même refus, en code
      const z = await rpcAls("chefin")("zwilling_regler_ziel", { p_modell: MODELL });
      const v = schwellenVorschlaege([z]).vorschlaege.find((x) => x.art === "frist");
      expect(await vorschlagUebernehmen(reglerPorten(rpcAls(wer)), v)).toEqual({ fehler: true, code: "42501" });
    }
    expect(await zaehlen()).toEqual(vorher);
  });
});

describe("④ le Ja de la Geschäftsführung", () => {
  it("la porte écrit la Frist et la trace ; la proposition disparaît", async () => {
    const vorher = await zaehlen();
    const P = reglerPorten(rpcAls("chefin"));
    const z = await P.ziel(MODELL);
    const v = schwellenVorschlaege([z]).vorschlaege.find((x) => x.art === "frist");
    const r = await vorschlagUebernehmen(P, v);
    expect(r).toMatchObject({ wert: 4, einheit: "werktage", herkunft: "leitung", portee: "firma" });
    const nachher = await zaehlen();
    expect(nachher).toEqual({ ...vorher, f: vorher.f + 1, v: vorher.v + 1 });
    const h = (await db.query("select art, ziel, vorher, nachher, grund, von_profil from public.zwilling_regler_verlauf order by id desc limit 1")).rows[0];
    expect(h).toMatchObject({ art: "frist", ziel: `schritt:${MODELL}#1@firma`, vorher: null, nachher: { wert: 4, einheit: "werktage" }, von_profil: "chefin" });
    expect(h.grund).toBe(`Vorgeschlagene Schwelle: ${v.begruendung}`);
    const z2 = await P.ziel(MODELL);
    expect(z2.parameter[0].frist).toMatchObject({ wert: 4, herkunft: "leitung" });
    expect(schwellenVorschlaege([z2]).vorschlaege.find((x) => x.art === "frist")).toBeUndefined();
  });
});
