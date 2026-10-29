// 28.10.2026 (EXT-34, 3.5.5) — LES ARTEFACTS GÉNÉRÉS NE SALISSENT PLUS L'ARBRE.
//  Un banc qui « s'écrit » réécrivait un fichier SUIVI à chaque course normale
//  (git status sale, commits d'artefacts par erreur). Désormais : on n'écrit
//  le fichier suivi qu'avec ERZEUGEN=1 (comme la chaîne) ; sinon l'écriture
//  va sous os.tmpdir() et c'est DE LÀ que le banc relit et compare.
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import process from "node:process";

export const erzeugen = () => process.env.ERZEUGEN === "1";

/** Le chemin où écrire et relire : le fichier suivi lui-même (ERZEUGEN=1) ou son double sous tmpdir. */
export function artefaktZiel(ziel) {
  if (erzeugen()) return ziel;
  const rel = relative(resolve(process.cwd()), resolve(ziel)).replace(/[\\/]+/g, "__");
  return join(tmpdir(), "josan-artefakte", rel);
}
