// ============================================================
//  SIM5 ligne CORRECTION PERF — validation de la lecture bornée du journal
//  (O4, OPT-01, commit cfd7b76dc, src/lib/verlauf.js + src/supabase.js).
//
//  CONSIGNE DU COORDINATEUR : « relis au banc la lecture bornée du journal
//  qu'O4 va écrire, et prépare la mesure des octets lus avant et après,
//  pour la valider dès qu'il rend. » O4 a rendu (cfd7b76dc) et a DÉJÀ son
//  propre banc : `src/lib/__tests__/sim5-opt-01-das-journal-liest-nur-die-
//  gezeigte-spanne.test.js` — mais celui-là mesure sur un MOCK JS de
//  `window.storage` (une `Map` triée à la main), pas sur un moteur SQL
//  réel. CE FICHIER-CI rejoue les DEUX requêtes EXACTES de
//  `src/supabase.js` (lues à la source, citées ligne par ligne ci-dessous)
//  contre un VRAI Postgres (PGlite), sur `public.app_state`, pour une
//  validation INDÉPENDANTE — pas une répétition du banc d'O4.
//
//  LES DEUX REQUÊTES, telles qu'écrites (supabase.js) :
//    getPraefix(praefix)      : .like("key", praefix + "%")
//                                .order("key").limit(PRAEFIX_MAX)
//    getBereich(praefix,v,b)  : .gte("key", praefix+v).lte("key", praefix+b)
//                                .order("key").limit(PRAEFIX_MAX)
//  → en SQL : respectivement
//    select key,value from app_state where key like $1 order by key limit $2
//    select key,value from app_state where key >= $1 and key <= $2
//      order by key limit $3
//
//  LA SEMENCE REPREND CELLE D'O4 (400 jours de tranches `state:eventlog_
//  tag_<jour>`, entrées « taille de production », période = mai 2026) pour
//  que le rapport soit comparable à son chiffre déjà écrit
//  (« sans borne : 800 tranches, 320 959 octets · avec borne : 66 tranches,
//  26 860 octets → 11,9× ») — mais ce fichier ne LIT PAS ce chiffre, il le
//  recalcule depuis sa propre semence et sa propre requête SQL.
//
//  ⚠ HONNÊTETÉ (même doctrine que les bancs précédents de cette ligne) :
//  ce banc mesure des OCTETS (longueur des colonnes `key`+`value` rendues
//  par PGlite) et le NOMBRE de lignes — pas des millisecondes. PGlite est
//  en mémoire ; le gain en temps réel dépend du réseau/disque du staging,
//  jamais mesuré ici. Connexion en rôle superutilisateur (RLS non
//  pertinente à cette mesure : les deux requêtes sont IDENTIQUES sous RLS
//  ou sans, seule la borne WHERE change).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { chargerBase } from "./_explain.js";

const LIVE_TAG = "state:eventlog_tag_";
const TAGE = 400; // comme O4 : l'app tourne depuis plus d'un an
const SPANNE = { von: "2026-05-01", bis: "2026-05-31" };
const PRAEFIX_MAX = 20000;

// Base = 2025-12-01 (comme O4 : jourPlus(0) = Date.UTC(2025,11,1)).
const jourPlus = (n) => new Date(Date.UTC(2025, 11, 1) + n * 86400000).toISOString().slice(0, 10);

/** Une entrée de la taille de celles de production (~361 o sérialisés),
 *  copiée mot pour mot du générateur d'O4 pour que le volume soit comparable. */
const eintrag = (i, ts) => ({
  id: "e-" + String(i).padStart(7, "0"), ts,
  domaene: "planung", aktion: "schicht_bestaetigt",
  akteur: "Mitarbeiter " + (i % 15), rolle: "Einsatzplanung",
  vorher: "offen", nachher: "bestaetigt", grund: null, dateien: null,
  ref: { weekTag: "2026-W41", bi: i % 7, tag: i % 7, baustelle: "B0" + (i % 7) },
  details: { schichten: ["b" + (i % 7) + ":t" + (i % 7) + ":p0"], anzahl: 1,
    notiz: "Bestätigung aus der Wochenplanung, Zeile " + i },
  demo: false,
});

/** `spanneWeit` d'O4 (verlauf.js, fin de fichier), recopiée pour ne pas
 *  dépendre du commit d'O4 n'étant pas fusionné sur cette branche : élargit
 *  d'un jour de chaque côté (la clef est en UTC, le filtre appelant en
 *  local — voir l'en-tête du commit cfd7b76dc). */
function spanneWeit(spanne) {
  const jour = /^\d{4}-\d{2}-\d{2}$/;
  const { von, bis } = spanne;
  if (!jour.test(von) || !jour.test(bis) || von > bis) return null;
  const plus = (tag, n) => new Date(Date.parse(tag + "T00:00:00.000Z") + n * 86400000).toISOString().slice(0, 10);
  return { von: plus(von, -1), bis: plus(bis, 1) };
}

let db;
beforeAll(async () => {
  db = await chargerBase();
  const lignes = [];
  for (let j = 0; j < TAGE; j++) {
    const tag = jourPlus(j);
    lignes.push([LIVE_TAG + tag, JSON.stringify([eintrag(100000 + j, tag + "T09:15:00.000Z")])]);
  }
  for (const [k, v] of lignes) {
    await db.query(`insert into public.app_state (key, value) values ($1, $2)`, [k, v]);
  }
}, 300000);   // train 5 : décor PGlite (toutes les migrations), > 20 s sous la suite

/** Les deux requêtes EXACTES de supabase.js (voir en-tête), sur PGlite. */
async function getPraefixSQL(praefix) {
  const r = await db.query(
    `select key, value from public.app_state where key like $1 order by key limit $2`,
    [praefix + "%", PRAEFIX_MAX]
  );
  return r.rows;
}
async function getBereichSQL(praefix, von, bis) {
  const r = await db.query(
    `select key, value from public.app_state where key >= $1 and key <= $2 order by key limit $3`,
    [praefix + von, praefix + bis, PRAEFIX_MAX]
  );
  return r.rows;
}
const octets = (lignes, champ) => lignes.reduce((s, l) => s + (l[champ] == null ? 0 : String(l[champ]).length), 0);

describe("validation indépendante (PGlite, pas le mock JS d'O4) de la lecture bornée du journal", () => {
  it("① sans borne (getPraefix) : les 400 tranches, octets = somme réelle de value", async () => {
    const lignes = await getPraefixSQL(LIVE_TAG);
    expect(lignes.length, "les 400 jours semés, aucun plafond atteint").toBe(TAGE);
    console.log(`[OPT-01, validation PGlite] sans borne : ${lignes.length} tranches, ${octets(lignes, "value")} octets (value), ${octets(lignes, "key") + octets(lignes, "value")} octets (key+value)`);
  });

  it("② avec borne (getBereich, élargie d'un jour comme verlauf.js#spanneWeit) : seules les tranches de mai (+2) reviennent", async () => {
    const weit = spanneWeit(SPANNE);
    const lignes = await getBereichSQL(LIVE_TAG, weit.von, weit.bis);
    // mai 2026 = 31 jours, elargi d'un jour de chaque cote = 33 tranches
    // (les deux jours elargis EXISTENT dans la semence : 30.04 et 01.06
    // sont bien dans [0, 400[ jours depuis le 01.12.2025).
    expect(lignes.length, "31 jours de mai + 1 avant + 1 après").toBe(33);
    expect(lignes.every((l) => l.key >= LIVE_TAG + weit.von && l.key <= LIVE_TAG + weit.bis)).toBe(true);
    console.log(`[OPT-01, validation PGlite] avec borne : ${lignes.length} tranches, ${octets(lignes, "value")} octets (value), ${octets(lignes, "key") + octets(lignes, "value")} octets (key+value)`);
  });

  it("③ LE RAPPORT, calculé depuis CETTE semence et CETTE requête SQL — pas cité du banc d'O4", async () => {
    const avant = await getPraefixSQL(LIVE_TAG);
    const weit = spanneWeit(SPANNE);
    const apres = await getBereichSQL(LIVE_TAG, weit.von, weit.bis);
    const oAvant = octets(avant, "value"), oApres = octets(apres, "value");
    const rapport = oAvant / oApres;
    console.log(`[OPT-01, validation PGlite] rapport : ${avant.length}→${apres.length} tranches, ${oAvant}→${oApres} octets (value), ${rapport.toFixed(1)}×`);
    expect(apres.length, "nettement moins de tranches lues").toBeLessThan(avant.length);
    expect(oApres, "nettement moins d'octets lus").toBeLessThan(oAvant);
    // Le rapport attendu est de l'ordre de 400/33 ≈ 12× (nombre de tranches
    // total / nombre de tranches dans la fenêtre élargie) : une marge large
    // (8×) suffit à confirmer l'ordre de grandeur sans figer un chiffre
    // sensible aux octets exacts de JSON.stringify.
    expect(rapport, "du même ordre de grandeur que le 11,9x d'O4 (mesuré ici, pas cité)").toBeGreaterThan(8);
  });

  it("④ aucune ligne hors fenêtre n'est ramenée (pas de sentinelle, et c'est mesuré, pas supposé)", async () => {
    const weit = spanneWeit(SPANNE);
    const lignes = await getBereichSQL(LIVE_TAG, weit.von, weit.bis);
    const joursAttendus = new Set();
    for (let n = -1; n <= 31; n++) {
      joursAttendus.add(new Date(Date.parse(SPANNE.von + "T00:00:00.000Z") + n * 86400000).toISOString().slice(0, 10));
    }
    const joursRendus = new Set(lignes.map((l) => l.key.slice(LIVE_TAG.length)));
    expect(joursRendus, "exactement les jours attendus, ni plus ni moins").toEqual(joursAttendus);
  });

  it("⑤ la forme des clefs justifie l'absence de sentinelle : exactement praefix + 10 caractères (jour)", async () => {
    const lignes = await getPraefixSQL(LIVE_TAG);
    for (const l of lignes) {
      const suffixe = l.key.slice(LIVE_TAG.length);
      expect(suffixe, `${l.key} doit être praefix + jour ISO, rien de plus`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
