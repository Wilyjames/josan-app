// ROUGE VOULU : PR-gf-l-03 — le relevé « qu'est-ce qui a changé ? » filtre et trie app_state par updated_at, sans index.
// ============================================================
//  PROFILS-1111 · M2.p-gf-l · PR-gf-l-03 (serveur, index manquant — mineur).
//  Derrière CHAQUE écran : src/supabase.js:552-557 `aenderungenSeit(seit)`
//    from("app_state").select("key,version,updated_at").gt("updated_at", seit).order("updated_at").limit(1000)
//  appelé toutes les 2 min par onglet ouvert (src/legacy/App.jsx:1824, setInterval(toutTick, 120000)) et à chaque
//  retour au premier plan. Mesuré au banc (GF, écran Konto) : « GET app_state » 11 090 octets.
//  Dans supabase/migrations, app_state n'a que sa clé primaire et app_state_key_prefix_idx (key text_pattern_ops,
//  20261023030000) : le filtre et le tri par updated_at parcourent toute la table (1 085 lignes en prod le 23.10
//  selon cette migration ; la RLS de app_state est jugée ligne par ligne), pour chaque onglet, toutes les 2 min.
//  Banc sans borne de temps : on LIT les migrations. Rouge tant qu'aucune ne pose un index dont la première
//  colonne est updated_at sur public.app_state ; vert quand une migration NEUVE (plage M2 20261111420000–429999) le pose.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const ohneKommentar = (t) => t.replace(/--.*$/gm, "");

describe("PR-gf-l-03 · app_state : un index pour le relevé par updated_at", () => {
  it("le client filtre et trie bien app_state par updated_at (la requête existe toujours)", () => {
    const src = readFileSync(path.join(process.cwd(), "src", "supabase.js"), "utf8");
    expect(/from\("app_state"\)\.select\(sel\)\.gt\("updated_at", seit\)\s*\.order\("updated_at"/.test(src)).toBe(true);
  });
  it("une migration pose un index sur public.app_state dont la première colonne est updated_at", () => {
    const treffer = [];
    for (const f of readdirSync(MIG).filter((x) => x.endsWith(".sql"))) {
      const sql = ohneKommentar(readFileSync(path.join(MIG, f), "utf8"));
      const re = /create\s+(?:unique\s+)?index\s+(?:concurrently\s+)?(?:if\s+not\s+exists\s+)?\S+\s+on\s+(?:public\.)?app_state\s*(?:using\s+\w+\s*)?\(\s*"?updated_at"?/gi;
      if (re.test(sql)) treffer.push(f);
    }
    expect(treffer, "aucune migration ne pose d'index app_state(updated_at …)").not.toEqual([]);
  });
});
