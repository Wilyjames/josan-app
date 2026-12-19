// ============================================================
//  BUGS-947 · S086-3 — LE REFUS D'UNE PORTE GARDE-T-IL LA FORME DE LA PORTE ?
//
//  `mitWache` (lib/torwache.js) decide « async » par
//  `wert.constructor.name === "AsyncFunction"`. Le constat de l'audit est
//  juste : ce test dit comment la porte est ECRITE, pas ce qu'elle REND. Une
//  fonction ordinaire qui rend une promesse recevrait un refus leve
//  synchronement, et un `.catch()` pose sur son retour ne le verrait pas.
//
//  LA CORRECTION PROPOSEE PAR L'AUDIT EST REFUSEE : appeler la porte pour
//  deviner sa forme execute l'ecriture que le refus interdit. Ce banc tient
//  donc l'INVARIANT qui rend `constructor.name` suffisant — toute porte
//  gardee par `mitWache` est `async`, ou franchement synchrone — et il
//  mesure les deux formes de refus pour qu'elles ne derivent pas.
//
//  ① l'invariant, sur les quatre repositories vivants construits par
//     `mitWache` : aucune porte gardee n'est une fonction ordinaire qui rend
//     une promesse ;
//  ② une porte `async` refusee rend une promesse REJETEE (un `.catch()` la
//     voit, `expect().rejects` aussi) ;
//  ③ une porte synchrone refusee LEVE ;
//  ④ une porte declaree `nurLesen` n'est pas gardee du tout — une lecture ne
//     se refuse pas ;
//  ⑤ LA GARDE N'EXECUTE PAS LE GESTE QU'ELLE REFUSE. C'est la clause qui
//     aurait rougi si l'on avait suivi l'audit a la lettre.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { mitWache, torWache } from "../../../lib/torwache.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { ohneKommentar } from "./_matrix-aus-dem-code.js";

const ROOT = process.cwd();

/** Le corps de l'objet litteral `const <nom> = { … }`, accolades appariees. */
function objektKorpus(text, nom) {
  const i = text.indexOf("const " + nom + " =");
  if (i === -1) return null;
  const ab = text.indexOf("{", i);
  if (ab === -1) return null;
  let d = 0, j = ab;
  while (j < text.length) {
    const c = text[j];
    if (c === "{") d++;
    else if (c === "}") { d--; if (d === 0) break; }
    j++;
  }
  return text.slice(ab, j);
}

/** Les repositories construits par `mitWache`, avec leurs portes gardees. */
function mitWacheRepositories() {
  const aus = [];
  const gehe = (p) => {
    for (const e of fs.readdirSync(p)) {
      if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
      const q = path.join(p, e);
      if (fs.statSync(q).isDirectory()) { gehe(q); continue; }
      if (!e.endsWith(".js")) continue;
      const rel = path.relative(ROOT, q).split(path.sep).join("/");
      if (rel === "src/lib/torwache.js") continue;          // la definition elle-meme
      const text = ohneKommentar(fs.readFileSync(q, "utf8"));
      for (const m of text.matchAll(/mitWache\(\s*([A-Za-z_$][\w$]*)([\s\S]*?)\)\s*;/g)) {
        const korpus = objektKorpus(text, m[1]);
        if (!korpus) continue;
        const nurLesen = new Set(
          [...((m[2].match(/nurLesen\s*:\s*\[([^\]]*)\]/) || ["", ""])[1]).matchAll(/"([^"]+)"/g)].map((x) => x[1]));
        const porten = [...korpus.matchAll(/^ {2}(async\s+)?([A-Za-z_$][\w$]*)\s*\(/gm)]
          .map((x) => ({ name: x[2], asyn: Boolean(x[1]) }))
          .filter((x) => !nurLesen.has(x.name));
        aus.push({ datei: rel, objekt: m[1], porten, korpus });
      }
    }
  };
  for (const w of ["src/modules", "src/lib"]) {
    const p = path.join(ROOT, w);
    if (fs.existsSync(p)) gehe(p);
  }
  return aus;
}

/** Le corps d'une porte nommee, dans le corps de l'objet. */
function portenKorpus(korpus, name) {
  const re = new RegExp("^ {2}(?:async\\s+)?" + name + "\\s*\\(", "m");
  const m = korpus.match(re);
  if (!m) return "";
  const ab = korpus.indexOf("{", m.index + m[0].length - 1);
  if (ab === -1) return "";
  let d = 0, j = ab;
  while (j < korpus.length) {
    const c = korpus[j];
    if (c === "{") d++;
    else if (c === "}") { d--; if (d === 0) break; }
    j++;
  }
  return korpus.slice(ab, j);
}

const OHNE_RECHT = { email: "k@test", drole: "kraftstoff" };

beforeEach(() => setVerlaufAkteur(OHNE_RECHT));
afterEach(() => setVerlaufAkteur(null));

describe("S086-3 — la forme du refus d'une porte gardee", () => {
  it("① aucune porte gardee par mitWache n'est une fonction ordinaire qui rend une promesse", () => {
    const repos = mitWacheRepositories();
    expect(repos.length, "des repositories mitWache sont bien trouves").toBeGreaterThan(0);

    // Une porte non-`async` ne doit pas rendre de promesse. On le lit dans son
    // corps : un `await`, un `.then(`, ou un `return` d'un appel connu pour
    // rendre une promesse (sGet/sSet/sSeriell) trahirait la forme.
    const verdaechtig = [];
    for (const r of repos) {
      for (const p of r.porten) {
        if (p.asyn) continue;
        const korpus = portenKorpus(r.korpus, p.name);
        if (/\bawait\b|\.then\s*\(|\breturn\s+(?:await\s+)?(?:sGet|sSet|sSeriell)\s*\(/.test(korpus))
          verdaechtig.push(`${r.datei} ${r.objekt}.${p.name}`);
      }
    }
    // Si cette clause rougit : ecrire la porte `async` (c'est l'option simple
    // que l'audit nomme lui-meme), et SURTOUT ne pas faire appeler la porte
    // par la garde pour deviner sa forme — ce serait executer l'ecriture
    // refusee.
    expect(verdaechtig).toEqual([]);
  });

  it("② une porte async refusee rend une promesse rejetee, pas une levee", async () => {
    let gelaufen = false;
    const repo = mitWache({ async buchen() { gelaufen = true; return "ecrit"; } },
      torWache("material"));
    // La forme compte : c'est ce qu'un `.catch()` et `expect().rejects` voient.
    await expect(repo.buchen()).rejects.toThrow(/Keine Berechtigung/);
    expect(gelaufen, "le corps de la porte n'a pas tourne").toBe(false);
  });

  it("③ une porte synchrone refusee leve", () => {
    let gelaufen = false;
    const repo = mitWache({ buchen() { gelaufen = true; return "ecrit"; } }, torWache("material"));
    expect(() => repo.buchen()).toThrow(/Keine Berechtigung/);
    expect(gelaufen, "le corps de la porte n'a pas tourne").toBe(false);
  });

  it("④ une porte declaree nurLesen n'est pas gardee : une lecture ne se refuse pas", async () => {
    const repo = mitWache({ async liste() { return [1, 2]; } },
      torWache("material"), { nurLesen: ["liste"] });
    await expect(repo.liste()).resolves.toEqual([1, 2]);
  });

  it("⑤ la garde n'EXECUTE pas le geste qu'elle refuse — meme pour une porte non-async", () => {
    // La clause qui aurait rougi si l'on avait suivi l'audit a la lettre :
    // « appeler la methode d'origine dans un try » pour deviner sa forme
    // aurait pose l'ecriture avant de refuser.
    const geschrieben = [];
    const repo = mitWache({ buchen(wert) { geschrieben.push(wert); return Promise.resolve("ecrit"); } },
      torWache("material"));
    let gefangen = null;
    try { repo.buchen("nein"); } catch (e) { gefangen = e; }
    expect(gefangen, "le refus est bien rendu").toBeTruthy();
    expect(geschrieben, "RIEN n'a ete ecrit par la garde").toEqual([]);
  });

  it("le porteur du droit passe, lui — la garde ne retire rien a personne", async () => {
    setVerlaufAkteur({ email: "m@test", drole: "material" });
    const repo = mitWache({ async buchen() { return "ecrit"; } }, torWache("material"));
    await expect(repo.buchen()).resolves.toBe("ecrit");
  });
});
