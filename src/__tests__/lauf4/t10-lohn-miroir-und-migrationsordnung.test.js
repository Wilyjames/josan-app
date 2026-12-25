// ============================================================
//  T10 · LOHN-MIROIR + ORDRE-MIGRATION — LE BANC DU LOT.
//
//  DEUX DÉFAUTS MESURÉS, TROIS CLAUSES. Ils n'ont rien en commun sauf
//  d'avoir été trouvés par le même balayage, et de partager la même forme :
//  quelque chose que le dépôt AFFIRME préparer, et que rien ne consomme.
//
//  ① LE MIROIR ÉCRIT QUE PERSONNE NE LIT. `lohn/repository.js` poussait la
//     config de la paie dans `app_config` sous la clef `lohn_konfig`, derrière
//     `dualSchreiben()`, « en attendant que la bascule tables soit câblée ».
//     Elle ne l'a jamais été, et le lecteur n'a jamais été écrit : l'écriture
//     partait vers une ligne que personne n'a jamais relue. Cette clause ARME
//     le double-écrit — le cas où le miroir partait vraiment — et exige que
//     `konfigSetzen` ne touche PLUS `app_config`. Elle était ROUGE avant le
//     retrait (l'upsert partait), elle est verte après.
//
//  ② LA PREUVE, EXÉCUTABLE PLUTÔT QUE RACONTÉE. ① ne dit que « ça n'écrit
//     plus » ; ce qui a AUTORISÉ le retrait, c'est « personne ne lit ». Un
//     grep dans un rapport se périme le lendemain. Cette clause relève donc,
//     à chaque passage, TOUTES les lectures de `app_config` du dépôt — les
//     trois du JS, les quinze du SQL, celle de la fonction de bord — extrait
//     la clef que chacune filtre, et exige que `lohn_konfig` n'y soit pas.
//     Elle exige AUSSI qu'aucune lecture ne soit non filtrée : un
//     `select` sur `app_config` sans `where key = …` relirait la ligne du
//     miroir sans la nommer, et la preuve d'① tomberait sans que personne ne
//     le voie. Verte avant comme après : ce n'est pas un essai de régression,
//     c'est la MESURE qui a permis de couper, remise en jeu à chaque fois.
//
//  ③ L'ORDRE DES NOMS DE FICHIERS EST L'ORDRE D'APPLICATION, et le dépôt
//     l'oubliait. `20260912160000_ln_und_rechnungen_prozesstabellen.sql`
//     touche `public.tankbeleg_zuordnungen` de la ligne 644 à la ligne 1048
//     (une colonne dégarnie, six colonnes ajoutées, trois index, deux
//     déclencheurs, la RLS, deux policies, quatre listes de droits) — mais la
//     table est créée par `20260912180000`, qui porte un nom PLUS GRAND et
//     passe donc APRÈS. Sur base vierge, `supabase db reset` meurt à la 644.
//
//     POURQUOI PERSONNE NE LE VOYAIT : les bancs ne jouent pas l'ordre vrai.
//     `src/__tests__/bugs947/l15/_pglite-dekor.js:49` porte une table
//     `VORHER` qui, sans un mot d'explication, joue 180000 AVANT 160000 ; la
//     même ligne est recopiée dans plusieurs bancs. Le contournement rendait
//     la chaîne verte au banc et laissait le défaut entier sur une vraie base.
//     Cette clause joue donc l'ordre VRAI — `readdirSync().sort()`, rien
//     d'autre — et s'arrête juste après 160000. Elle était ROUGE avant le
//     correctif, avec le nom du fichier qui tombe et la ligne de Postgres.
//
//     ET ELLE NE S'ARRÊTE PAS À « ça passe » : elle relève ensuite ce que
//     160000 était censé poser (la colonne dégarnie, les six colonnes, la
//     RLS, les deux policies). Une chaîne qu'on rend muette en sautant le
//     bloc fautif « passerait » aussi, en laissant la table à moitié faite et
//     la RLS éteinte — c'est-à-dire pire que l'arrêt franc. Le correctif doit
//     rendre l'ÉTAT, pas seulement le silence.
// ============================================================
import { BETRIEBSWERT_KEYS } from "../../lib/betriebswerte1225.js";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
/** Ce fichier-ci : la clause ④ cite la forme qu'elle interdit, et ne peut
 *  donc pas se dénoncer elle-même. */
const p0 = "t10-lohn-miroir-und-migrationsordnung.test.js";

// ============================================================
//  ① — le miroir ne part plus, double-écrit ARMÉ.
// ============================================================
const MEM = new Map();
/** Tout ce que la façade Supabase a vu passer. Un seul mot compte ici : la
 *  table visée. Le miroir visait `app_config` et rien d'autre. */
const TISCHE = [];
vi.mock("../../lib/storage.js", async (importOriginal) => ({
  ...(await importOriginal()),
  DEMO: false,
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  sSeriell: async (_k, fn) => fn(),
  seriellesRepository: (_key, roh) => roh,
  // ARMÉ, à l'inverse des bancs voisins qui le coupent : on veut mesurer le
  // chemin où le miroir partait VRAIMENT. Avec `() => false`, la clause
  // serait verte même si l'upsert était toujours là — elle ne mesurerait rien.
  dualSchreiben: () => true,
}));
vi.mock("../../supabase.js", () => ({
  supabase: {
    from(tisch) {
      TISCHE.push(tisch);
      const rien = () => ({ error: null, data: null });
      return { upsert: rien, insert: rien, update: rien, delete: rien,
        select: () => ({ eq: () => ({ maybeSingle: rien }) }) };
    },
  },
}));

const { lohnRepository } = await import("../../modules/lohn/repository.js");

describe("T10 ① le miroir app_config de la config Lohn n'existe plus", () => {
  it("konfigSetzen, double-écrit ARMÉ, ne touche aucune table Supabase", async () => {
    MEM.clear(); TISCHE.length = 0;
    const neu = await lohnRepository.konfigSetzen({ zielStundenWoche: 42 });
    expect(neu.zielStundenWoche, "le réglage est bien passé au magasin KV").toBe(42);
    expect(TISCHE, "aucune table Supabase touchée — le miroir app_config est retiré")
      .toEqual([]);
  });

  it("le dépôt de la paie ne nomme plus app_config du tout", () => {
    const src = fs.readFileSync(
      path.join(ROOT, "src", "modules", "lohn", "repository.js"), "utf8");
    const lignes = src.split("\n")
      .map((l, i) => [i + 1, l])
      .filter(([, l]) => /\bapp_config\b/.test(l) && !/^\s*\/\//.test(l));
    expect(lignes, "plus une seule ligne de CODE ne nomme app_config").toEqual([]);
    expect(/\bdualSchreiben\b/.test(src),
      "et l'import de dualSchreiben est parti avec son seul appelant").toBe(false);
  });
});

// ============================================================
//  ② — la preuve : relevé de TOUTES les lectures de app_config.
// ============================================================
/** Les fichiers de SOURCE du dépôt — jamais les bancs (un banc a le droit de
 *  simuler une lecture), jamais les artefacts fabriqués (`*.json`). */
function sourcesDuDepot() {
  const out = [];
  const marche = (dir, garde) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name === "__tests__" || e.name === "node_modules") continue;
        marche(p, garde);
      } else if (garde(e.name)) out.push(p);
    }
  };
  marche(path.join(ROOT, "src"), (n) => /\.(js|jsx|ts)$/.test(n) && !/\.test\.js$/.test(n));
  marche(path.join(ROOT, "supabase"), (n) => /\.(sql|ts)$/.test(n));
  return out;
}

/** Les clefs que le dépôt LIT dans app_config, et les lectures non filtrées. */
function lecturesDeAppConfig() {
  const clefs = new Set();
  const nues = [];
  for (const f of sourcesDuDepot()) {
    const txt = fs.readFileSync(f, "utf8");
    // Côté client/bord : .from("app_config") … .eq("key", "<clef>")
    const js = /\.from\(\s*["']app_config["']\s*\)([\s\S]{0,400}?)(?=;|\n\n)/g;
    for (let m; (m = js.exec(txt)); ) {
      const queue = m[1];
      if (!/\.select\(/.test(queue)) continue;              // upsert/insert : une ÉCRITURE
      const eq = /\.eq\(\s*["']key["']\s*,\s*["']([^"']+)["']\s*\)/.exec(queue);
      // 14.11 (P1 P25, train 41) : un filtre .in("key", [...]) est aussi un filtre (src/data/backendFlag.js au gel 39).
      const dans = /\.in\(\s*["']key["']\s*,\s*\[([^\]]*)\]\s*\)/.exec(queue);
      if (eq) clefs.add(eq[1]);
      else if (/\.in\(\s*["']key["']\s*,\s*BETRIEBSWERT_KEYS\s*\)/.test(queue)) for (const c of BETRIEBSWERT_KEYS) clefs.add(c);   // 25.12 : la liste fermée des Betriebswerte, nommée par sa constante
      else if (dans) for (const c of dans[1].matchAll(/["']([^"']+)["']/g)) clefs.add(c[1]);
      else nues.push(`${path.relative(ROOT, f)} (JS)`);
    }
    // Côté SQL : from [public.]app_config where key = '<clef>'
    const sql = /\bfrom\s+(?:public\.)?app_config\b([\s\S]{0,200}?);/gi;
    for (let m; (m = sql.exec(txt)); ) {
      const eq = /\bkey\s*=\s*'([^']*)'/.exec(m[1]);
      // 25.12 (20261224017400, nur_neues_lesen_1225) : la porte relaie une lecture du client ; elle n'a de lignes que celles des clefs qu'il NOMME
      // (`key = any (array(… p_a -> 'keys'))`). Ces clefs sont celles de l'appel JS, relevées plus haut : filtrée, jamais nue.
      const genannt = /^\s*(?:\w+\s+)?where\s+(?:\w+\.)?key\s*=\s*any\s*\(\s*array\(select jsonb_array_elements_text\(p_a -> 'keys'\)\)\)\s*$/i.test(m[1]);
      // 25.12 (20261224019400, betriebswerte) : `key in ('…', '…')` nomme ses clefs ; et `c.key = p_schluessel` ne rend une valeur que pour la liste FERMÉE du même
      // fichier (betriebswerte_liste : standard et bornes ; hors liste, null). Les deux entrent donc dans le relevé avec leurs noms.
      const inListe = /^\s*(?:\w+\s+)?where\s+(?:\w+\.)?key\s+in\s*\(((?:\s*'[^']*'\s*,?)+)\)\s*$/i.exec(m[1]);
      const geschlossen = /^\s*c where c\.key = p_schluessel\s*$/.test(m[1]) && /return case when v between v_von and v_bis then v else v_std end;/.test(txt)
        ? /function public\.betriebswerte_liste\(\)[\s\S]*?as \$\$([\s\S]*?)\$\$/.exec(txt) : null;
      const nommees = [...((inListe && inListe[1]) || "").matchAll(/'([^']+)'/g), ...((geschlossen && geschlossen[1]) || "").matchAll(/\('([^']+)'/g)].map((x) => x[1]);
      if (eq) clefs.add(eq[1]);
      else if (nommees.length) for (const c of nommees) clefs.add(c);
      else if (genannt) continue;
      else if (/\bkey\s*=\s*'/.test(m[1]) === false && !/\|\|/.test(m[1]))
        nues.push(`${path.relative(ROOT, f)} (SQL)`);
    }
  }
  return { clefs: [...clefs].sort(), nues };
}

describe("T10 ② personne ne lit le miroir — la mesure qui a permis de couper", () => {
  it("aucune lecture de app_config ne porte la clef lohn_konfig", () => {
    const { clefs } = lecturesDeAppConfig();
    expect(clefs.length, "le relevé a bien trouvé des lectures (sinon il ne mesure rien)")
      .toBeGreaterThan(5);
    expect(clefs, "la clef du miroir Lohn n'est lue nulle part")
      .not.toContain("lohn_konfig");
  });

  it("aucune lecture de app_config n'est non filtrée", () => {
    // Une lecture sans `where key = …` relirait la ligne du miroir sans la
    // nommer : la clause précédente serait verte et fausse.
    expect(lecturesDeAppConfig().nues).toEqual([]);
  });
});

// ============================================================
//  ③ ④ (ordre des migrations, volet C de T10) : NON REPRIS au train 41 (P1 P25 = le miroir seul).
//  Le gel 39 joue l'ordre par scripts/lib/migrations-bootstrap.mjs (VORHER), hors du couloir LM.
// ============================================================
