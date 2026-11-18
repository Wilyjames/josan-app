// NOMS-1 (b8cb11287f, train 44) — LA LIGNE DE COMMENTAIRE DE MaPlan.jsx OÙ UN NOM DE PERSONNE DEVIENT « Mitarbeiter NN ».
// Comme P18 / J1 / H1115 : E1 ramène cette ligne, et SEULEMENT elle, à sa forme d'avant, puis juge le reste
// octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée (hf/1129c, M5 b9j2).
// L'ancienne forme porte un nom : elle n'est PAS écrite ici. Le delta la décrit par son EMPREINTE (sha256 de la
// ligne entière) et la relit dans l'historique, au fichier d'avant NOMS-1 (b8cb11287f^) ; une seule ligne doit
// porter cette empreinte, sinon erreur (pas de repli silencieux).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

export const NOMS1_BASIS = "b8cb11287f^";
const DATEI = "src/modules/ma/MaPlan.jsx";
const LIGNES = [
  { neu: "      //  Mesuré sur l'écran de Mitarbeiter 115, dimanche 23:55, pour une",
    altSha256: "0228cb68305ba5a4fd654f080244308f41933ecec10315c0f0ad99d40eddda1c", anzahl: 1 },
];

function altLesen(sha) {
  const avant = execFileSync("git", ["show", `${NOMS1_BASIS}:${DATEI}`], { encoding: "utf8", maxBuffer: 1 << 24 }).split("\n");
  const treffer = avant.filter((l) => createHash("sha256").update(l).digest("hex") === sha);
  if (treffer.length !== 1) throw new Error(`NOMS-1 : ${treffer.length} ligne(s) d'empreinte ${sha.slice(0, 12)}… dans ${NOMS1_BASIS}:${DATEI}, 1 attendue`);
  return treffer[0];
}

export const NOMS1_MAPLAN_TEXT = LIGNES.map((l) => ({ neu: l.neu, alt: altLesen(l.altSha256), anzahl: l.anzahl }));
