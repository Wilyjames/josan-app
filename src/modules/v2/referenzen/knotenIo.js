// V2 · lecteurs Node pour referenzen20.js (concept 20.1–20.6) — JAMAIS importé par l'app (node:fs, git).
// Utilisé par scripts/referenzen-20/referenzen.mjs et par le banc. Aucun chemin de paie n'est lu (garde dans referenzen20.js).
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

export function knotenIo(root) {
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
  let flach = false;
  try { flach = git("rev-parse", "--is-shallow-repository").trim() === "true"; } catch { flach = true; }
  let namen = null;
  const alleNamen = () => {
    if (namen) return namen;
    namen = new Map();
    const lauf = (d) => {
      for (const e of readdirSync(join(root, d), { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name.startsWith(".")) continue;
        const p = d ? `${d}/${e.name}` : e.name;
        if (e.isDirectory()) lauf(p);
        else namen.set(e.name, [...(namen.get(e.name) || []), p]);
      }
    };
    for (const d of ["src", "docs", "supabase", "scripts"]) if (existsSync(join(root, d))) lauf(d);
    return namen;
  };
  return {
    flach,
    datei: (p) => { const f = join(root, p); return existsSync(f) && statSync(f).isFile() ? readFileSync(f, "utf8") : null; },
    alt: (sha, p) => { if (flach) return null; try { return git("show", `${sha}:${p}`); } catch { return null; } },
    commit: (sha) => { if (flach) return null; try { git("cat-file", "-e", `${sha}^{commit}`); return true; } catch { return false; } },
    vorfahr: (sha) => { if (flach) return null; try { git("merge-base", "--is-ancestor", sha, "HEAD"); return true; } catch { return false; } },
    gleichnamig: (name) => (alleNamen().get(name) || []).slice().sort(),
  };
}
