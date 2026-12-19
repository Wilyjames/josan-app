// ============================================================
//  25.10.2026 — LA GARDE DE LA SELBSTNENNUNG (ordre de Proprietaire : « toi tu
//  continues sur les migrations », après la pose du train 12).
//
//  LE DÉFAUT, MESURÉ TROIS FOIS LE 24.10 : une migration renumérotée garde,
//  dans sa prose, SON PROPRE NOM sous l'ANCIEN numéro. Le lot T11 l'a fait
//  (`20261024230000` dont l'en-tête disait 120000, vu par la pose après la
//  pose) ; et douze autres le portaient déjà, depuis septembre, sans que
//  personne ne l'ait vu. Ce n'est pas cosmétique : le jour où quelqu'un suit
//  la citation, il cherche un fichier qui n'existe pas.
//
//  POURQUOI CETTE RÈGLE ET PAS « l'en-tête doit se nommer juste » : la pose
//  a compté 16 en-têtes « discordants » et moi 9, et les deux comptes étaient
//  faux par leur filet — les siens comptaient des CITATIONS D'AUTRES
//  migrations (légitimes : n°366 cite la RLS, R7 cite p7), les miens ne
//  lisaient que les 10 premières lignes et rataient 4 cas nichés plus bas.
//  Le discriminateur qui ne se trompe pas, c'est le NOM : citer un AUTRE nom
//  est une référence ; citer SON nom sous un autre numéro est une trace de
//  renumérotage oubliée. 13 occurrences aujourd'hui, zéro faux positif.
//
//  ON NE RETOUCHE PAS CE QUI EST POSÉ (doctrine de la pose, mesurée : une
//  migration posée est le procès-verbal de ce qui a tourné ; en corriger une
//  la rendrait singulière parmi ses pareilles). Les 13 restent donc en
//  TRACES, nommées ci-dessous — et ce banc interdit la QUATORZIÈME. Le
//  sous-ensemble est la clause : une trace qui guérit un jour (fichier
//  supprimé, jamais retouché) ne rougit rien ; une recrue neuve rougit.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";

const DIR = join(process.cwd(), "supabase", "migrations");

/** Les auto-citations périmées d'un fichier : chaque numéro sous lequel le
 *  texte cite SON PROPRE nom, quand ce numéro n'est pas le sien. Fonction
 *  pure : le banc la mord sur fixture avant de croire son zéro. */
export function selbstnennungenPerimees(dateiname, text) {
  const eigen = /^(\d{14})_(.+)\.sql$/.exec(dateiname);
  if (!eigen) return [];
  const [, nummer, name] = eigen;
  const aus = new Set();
  const re = new RegExp("(\\d{14})_" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\.sql", "g");
  for (let m; (m = re.exec(text)); ) if (m[1] !== nummer) aus.add(m[1]);
  return [...aus].sort();
}

/** LES TRACES — les 13 occurrences (12 fichiers) qui existaient AVANT cette
 *  garde, toutes mesurées le 25.10.2026 sur f896dd406. Elles ne se corrigent
 *  pas (procès-verbaux posés) ; elles ne grandissent pas non plus. */
const TRACES = {
  "20260912150000_v10_material_durchfuehrung_tische.sql": ["20260912130000"],
  "20260912160000_ln_und_rechnungen_prozesstabellen.sql": ["20260912130000"],
  "20260912170000_lohn_buero_prozesstabellen.sql": ["20260912130000"],
  "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql": ["20260912130000"],
  "20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql": ["20260912120000"],
  "20260912200000_chat_notif_dateien_je_zeile.sql": ["20260912130000"],
  "20260912210000_verwaltung_personal_notation_prozesstabellen.sql": ["20260912120000"],
  "20260912220000_projekte_statistik_doku_tabellen.sql": ["20260912120000"],
  "20260912230000_j1_journale_und_audits.sql": ["20260912140000"],
  "20260912270000_k1_tabellenklassen_und_bestand.sql": ["20260913080000"],
  "20260912280000_k2_divergenzmarke.sql": ["20260913090000"],
  "20260912290000_k3_sicherung_der_tabellen.sql": ["20260913100000"],
  "20261024230000_t11_divergenz_gezielt_aufheben.sql": ["20261024120000"],
};

describe("migrations · une migration ne cite jamais son propre nom sous un autre numéro", () => {
  it("la sonde mord — fixture rouge, fixture saine, citation d'autrui ignorée", () => {
    // Rouge : le fichier renuméroté garde son ancien numéro dans sa prose.
    expect(selbstnennungenPerimees("20260101120000_beispiel_tor.sql",
      "-- 20260101000000_beispiel_tor.sql\ncreate table x();"))
      .toEqual(["20260101000000"]);
    // Sain : il se nomme juste.
    expect(selbstnennungenPerimees("20260101120000_beispiel_tor.sql",
      "-- 20260101120000_beispiel_tor.sql\ncreate table x();"))
      .toEqual([]);
    // Et citer UN AUTRE fichier n'est pas une faute, quel que soit le numéro :
    // c'est le discriminateur qui sépare la référence (légitime) de la trace
    // de renumérotage (n°366 cite la RLS, R7 cite p7 — aucun des deux ne rougit).
    expect(selbstnennungenPerimees("20260101120000_beispiel_tor.sql",
      "-- voir 20250601000000_andere_tabelle.sql §5"))
      .toEqual([]);
  });

  it("le dossier réel : aucune recrue au-delà des 13 traces nommées", () => {
    const befund = {};
    for (const f of readdirSync(DIR).filter((x) => x.endsWith(".sql")).sort()) {
      const p = selbstnennungenPerimees(f, readFileSync(join(DIR, f), "utf8"));
      if (p.length) befund[f] = p;
    }
    // Sous-ensemble, pas égalité : une trace peut disparaître (fichier
    // supprimé), jamais être retouchée ; une NEUVE est la faute que cette
    // garde existe pour arrêter — renuméroter un fichier, c'est AUSSI
    // renuméroter chaque endroit où il se nomme lui-même.
    for (const [f, nums] of Object.entries(befund)) {
      expect(TRACES[f], `${f} cite son propre nom sous ${nums.join(", ")} — ` +
        "fichier NEUF ou renuméroté sans ses auto-citations : corrige le fichier " +
        "AVANT sa pose (après la pose il serait un procès-verbal, trop tard)").toBeTruthy();
      if (TRACES[f]) expect(nums, `${f} : auto-citations périmées`).toEqual(TRACES[f]);
    }
  });
});
