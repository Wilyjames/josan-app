// ============================================================
//  C2-ROUGES-URGENT (21.12.2026) — LES COPIES D'AVANT DES BANCS, HORS DE src/.
//
//  Plusieurs bancs écrivaient la version d'avant d'un fichier (git show <sha>:<fichier>) À CÔTÉ de l'original, dans src/
//  (« .basis-erfunden-1219.tmp.jsx », « _basis_hf_material_tmp.js »…), puis l'effaçaient. Quand la suite tourne en parallèle,
//  un autre banc qui PARCOURT src/ (fn-assistent-die-vier-module-am-schirm, n301 ④…) voyait le fichier au readdir et ne le
//  trouvait plus au readFileSync : ENOENT, rouge sans faute du code.
//
//  Ici : la copie va dans <racine>/tmp/banc-basis/<pid>-<hasard>/ (tmp/ est dans .gitignore ; hors de src/, aucun parcours
//  de src/ ne la voit ; sous la racine, les imports nus — react, vitest — se résolvent dans node_modules comme avant).
//  Les imports relatifs de la copie sont réécrits en chemins ABSOLUS vers les originaux, résolus depuis la place « virtuelle »
//  de la copie (là où le banc l'écrivait avant) : un import relatif qui vise une AUTRE copie du même dossier vise cette copie.
//  Les vi.mock du banc s'appliquent toujours (même fichier résolu, même id de module).
//
//    const B = basisOrdner();
//    const p = B.datei("src/modules/x/.alt.tmp.jsx", quelle);   // rend le chemin réel de la copie, à importer
//    afterAll(() => B.weg());
// ============================================================
import fs from "node:fs";
import path from "node:path";

const WURZEL = process.cwd();
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"];
const SPEZ = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']+)\2/g;

export function basisOrdner(wurzel = WURZEL) {
  const ordner = path.join(wurzel, "tmp", "banc-basis", `${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  const karte = new Map();   // place virtuelle absolue → chemin réel de la copie
  let n = 0;
  return {
    ordner,
    /** `virtuell` : où le banc écrivait la copie (relatif à la racine). Rend le chemin réel, à importer. */
    datei(virtuell, inhalt) {
      const v = path.resolve(wurzel, virtuell);
      const dir = path.dirname(v);
      const text = String(inhalt).replace(SPEZ, (m, vor, q, spez) => {
        const [roh, frage = ""] = spez.split(/(?=\?)/);
        const abs = path.resolve(dir, roh);
        const kopie = ENDUNGEN.map((e) => karte.get(abs + e)).find(Boolean);
        return `${vor}${q}${(kopie || abs).split(path.sep).join("/")}${frage}${q}`;
      });
      fs.mkdirSync(ordner, { recursive: true });
      n += 1;
      const real = path.join(ordner, `${n}-${path.basename(v).replace(/^\.+/, "")}`);
      fs.writeFileSync(real, text);
      karte.set(v, real);
      return real;
    },
    weg() { fs.rmSync(ordner, { recursive: true, force: true }); karte.clear(); },
  };
}
