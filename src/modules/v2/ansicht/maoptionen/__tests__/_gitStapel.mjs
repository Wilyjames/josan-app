// MA-OPTIONEN (24.12.2026) — les MÊMES questions à git, posées en lots : un processus par sorte de question au lieu de 9 600.
//  Chaque réponse est comptée : une réponse de moins que de questions lève (NON PROUVÉ), rien n'est supposé.
import { execFileSync, spawn } from "node:child_process";
import { availableParallelism } from "node:os";

const MAX = 1024 * 1024 * 1024;
export function gitStapel(cwd) {
  const git = (args, zeilen) => execFileSync("git", args, { cwd, input: zeilen.join("\n") + "\n", maxBuffer: MAX });
  const zahl = (was, a, b) => { if (a !== b) throw new Error(`NON PROUVÉ : git ${was} a répondu ${a} fois à ${b} questions`); };

  /** commit → ses parents (rev-list --parents). */
  function eltern(commits) {
    if (!commits.length) return new Map();
    const m = new Map(git(["rev-list", "--parents", "--no-walk=unsorted", "--stdin"], commits).toString("utf8").split("\n").filter(Boolean).map((z) => { const [c, ...p] = z.split(" "); return [c, p]; }));
    zahl("rev-list", commits.filter((c) => m.has(c)).length, commits.length);
    return m;
  }
  /** « rév:chemin » ou « rév^{tree} » → identité de l'objet, null s'il n'existe pas (cat-file --batch-check). */
  function objekte(fragen) {
    const f = [...new Set(fragen)]; if (!f.length) return new Map();
    const z = git(["cat-file", "--batch-check=%(objectname)"], f).toString("utf8").split("\n").slice(0, -1);
    zahl("cat-file --batch-check", z.length, f.length);
    return new Map(f.map((x, i) => [x, /^[0-9a-f]{40,64}$/.test(z[i]) ? z[i] : null]));
  }
  /** identité → texte (cat-file --batch). */
  function texte(ids) {
    const l = [...new Set(ids)]; if (!l.length) return new Map();
    const b = git(["cat-file", "--batch"], l), m = new Map(); let i = 0;
    while (i < b.length) {
      const e = b.indexOf(10, i), [id, art, n] = b.toString("latin1", i, e).split(" ");
      if (art !== "blob") throw new Error(`NON PROUVÉ : objet ${id} illisible (${art})`);
      m.set(id, b.toString("utf8", e + 1, e + 1 + Number(n))); i = e + 1 + Number(n) + 1;
    }
    zahl("cat-file --batch", m.size, l.length);
    return m;
  }
  /** paires [a, b] d'arbres ou de commits → « a b » → fichiers changés sous ces chemins (diff-tree). */
  function unterschiede(paare, pfade) {
    if (!paare.length) return () => { throw new Error("NON PROUVÉ : paire jamais demandée"); };
    const baum = objekte(paare.flat().map((x) => `${x}^{tree}`)), t = (x) => { const o = baum.get(`${x}^{tree}`); if (!o) throw new Error(`NON PROUVÉ : arbre de ${x} introuvable`); return o; };
    const fragen = [...new Set(paare.map(([a, b]) => `${t(a)} ${t(b)}`))], m = new Map(); let k = null;
    for (const z of git(["diff-tree", "--stdin", "-r", "--name-only", "--", ...pfade], fragen).toString("utf8").split("\n")) {
      if (/^[0-9a-f]{40,64} [0-9a-f]{40,64}$/.test(z)) { k = z; m.set(k, []); } else if (z) m.get(k).push(z);
    }
    zahl("diff-tree", m.size, fragen.length);
    return (a, b) => { const r = m.get(`${t(a)} ${t(b)}`); if (!r) throw new Error("NON PROUVÉ : paire jamais demandée"); return r; };
  }
  /** paires de parents → { baum, konflikt, dateien } de leur fusion automatique (merge-tree --stdin), en quelques processus. */
  async function fusionen(paare) {
    const n = Math.max(1, Math.min(4, availableParallelism())), teile = Array.from({ length: n }, (_, i) => paare.filter((_, k) => k % n === i));
    const lauf = (teil) => new Promise((ok, nein) => {
      if (!teil.length) { ok([]); return; }
      const p = spawn("git", ["merge-tree", "--stdin", "--name-only", "--no-messages"], { cwd, stdio: ["pipe", "pipe", "pipe"] }), aus = []; let err = "";
      p.stdout.on("data", (d) => aus.push(d)); p.stderr.on("data", (d) => { err += d; }); p.on("error", nein);
      p.on("close", (code) => {
        if (code !== 0) { nein(new Error(`NON PROUVÉ : merge-tree n'a pas répondu (${code}) ${err.slice(0, 200)}`)); return; }
        const f = Buffer.concat(aus).toString("utf8").split("\0"), r = []; let i = 0;
        while (i < f.length - 1) {   // par fusion : état (1 net, 0 conflit) · arbre · fichiers en conflit · vide
          const stand = f[i], baum = f[i + 1], dateien = []; i += 2;
          if (stand !== "1" && stand !== "0") { nein(new Error(`NON PROUVÉ : réponse de merge-tree illisible (${stand.slice(0, 40)})`)); return; }
          while (i < f.length && f[i] !== "") dateien.push(f[i++]);
          i += 1; r.push({ baum, konflikt: stand === "0", dateien });
        }
        if (r.length !== teil.length) { nein(new Error(`NON PROUVÉ : git merge-tree a répondu ${r.length} fois à ${teil.length} questions`)); return; }
        ok(r);
      });
      p.stdin.on("error", () => {}); p.stdin.end(teil.map(([a, b]) => `${a} ${b}`).join("\n") + "\n");
    });
    const r = await Promise.all(teile.map(lauf));
    return new Map(paare.map(([a, b], k) => [`${a} ${b}`, r[k % n][Math.floor(k / n)]]));
  }
  return { eltern, objekte, texte, unterschiede, fusionen };
}
