// Outils du banc STATIQUE des migrations V2 (19.12.2026) : on lit le TEXTE du SQL, on ne l'exécute jamais (ni moteur SQL, ni base).
// Garde locale : un chemin de paie (/lohn/i sur le chemin ENTIER) est refusé AVANT toute lecture.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

export const refus = (chemin) => /lohn/i.test(path.resolve(process.cwd(), String(chemin)).split("\\").join("/"));

export function lies(rel) {
  if (refus(rel)) throw Object.assign(new Error(`REFUS : chemin interdit, aucune lecture (${rel})`), { code: "REFUS" });
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

// texte SQL sans commentaires « -- » (aucune de ces migrations n'a « -- » dans une chaîne) et sans blancs répétés, en minuscules
export const nettoyer = (sql) => sql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ").toLowerCase();

// instructions simples (alter / grant / revoke / create policy / drop) : fin à « ; » (aucune n'en contient en son milieu)
export const instructions = (sql, debut) => nettoyer(sql).split(";").map((t) => t.trim()).filter((t) => t.startsWith(debut));

// bloc d'une fonction « create or replace function <nom>( … $$ … $$; »
export const fonction = (sql, nom) => {
  const m = nettoyer(sql).match(new RegExp(`create or replace function ${nom.replace(/\./g, "\\.")}\\(\\).*?\\$\\$;`));
  return m ? m[0] : "";
};

export const policies = (sql) => instructions(sql, "create policy").map((t) => {
  const m = t.match(/^create policy (\S+) on (\S+) for (\w+) to (.+?)(?: using \((.*)\))?(?: with check \((.*)\))?$/);
  return { text: t, nom: m?.[1], table: m?.[2], cmd: m?.[3], rolle: m?.[4], using: /using \(/.test(t) ? t.split(/ using \(/)[1].split(/\) with check \(/)[0] : "", check: / with check \(/.test(t) ? t.split(/ with check \(/)[1] : "" };
});

// rôle visé par un grant : « to anon », « to public », « to authenticated, anon »…
export const grantsA = (sql, rolle) => instructions(sql, "grant").filter((g) => new RegExp(`\\bto\\b[^;]*\\b${rolle}\\b`).test(g));
