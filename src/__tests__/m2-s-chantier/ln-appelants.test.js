// ============================================================
//  M2.s-chantier (11.11.2026) — domaine « ln » : les APPELANTS (src/modules/ln).
//  Banc STATIQUE (lecture des sources, aucun serveur) : N+1 côté JS, liste sans
//  borne, écriture qui ne peut pas aboutir. Chaque faute = constat + `it.fails`.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
/** Le corps d'une fonction : du motif d'ouverture jusqu'à la première ligne qui matche `ende`. */
function stueck(src, anfang, ende) {
  const i = src.indexOf(anfang);
  if (i < 0) throw new Error("introuvable : " + anfang);
  const rest = src.slice(i);
  const m = rest.slice(anfang.length).search(ende);
  return m < 0 ? rest : rest.slice(0, anfang.length + m);
}
/** Sans les commentaires de ligne (un mot dans un commentaire n'est pas un appel). */
const ohneKommentar = (s) => s.split("\n").filter((z) => !/^\s*(\/\/|\*|\/\*)/.test(z)).join("\n");

describe("ln-11 · N+1 : la propagation d'un LN aux Baustellenboxen sœurs (hooks.js gleicheBaustellenLnRec)", () => {
  const hooks = lies("src/modules/ln/hooks.js");
  const koerper = ohneKommentar(stueck(hooks, "const gleicheBaustellenLnRec = async", /\n {4}\};\n/));
  const repo = lies("src/modules/ln/managementRepository.js");
  const hochladen = ohneKommentar(stueck(repo, "  async lnHochladen(", /\n {2}\},\n/));
  const setRec = ohneKommentar(stueck(repo, "async function setRec(", /\n\}\n/));

  it("CONSTAT : une boucle `for (const b of treffer)` attend `lnManagementRepository.lnHochladen` box par box", () => {
    const schleife = koerper.slice(koerper.indexOf("for (const b of treffer)"));
    expect(schleife).toMatch(/await lnManagementRepository\.lnHochladen\(/);
  });
  it("CONSTAT : chaque lnHochladen = 2 lectures + 1 écriture de state:ln EN ENTIER + 1 trace (25 boxes sœurs → 50 lectures, 25 écritures, 25 traces)", () => {
    const lesen = (hochladen.match(/await sGet\(LN_KEY/g) || []).length + (setRec.match(/await sGet\(LN_KEY/g) || []).length;
    const schreiben = (setRec.match(/await sSet\(LN_KEY/g) || []).length;
    expect((hochladen.match(/await setRec\(/g) || []).length).toBe(1);
    expect([lesen, schreiben, (hochladen.match(/await logEreignis\(/g) || []).length]).toEqual([2, 1, 1]);
  });
  it.fails("S-CHANTIER ln-11 : la propagation écrit state:ln UNE fois pour toutes les boxes (aucun appel au magasin dans la boucle)", () => {
    const schleife = koerper.slice(koerper.indexOf("for (const b of treffer)"));
    expect(schleife).not.toMatch(/await lnManagementRepository\./);
  });
});

describe("ln-12 · liste sans borne : repository.js listeAusTabellen (backend « tables »)", () => {
  const repo = lies("src/modules/ln/repository.js");
  const koerper = ohneKommentar(stueck(repo, "export async function listeAusTabellen()", /\n\}\n/));
  // Train 32 (M2.chef-serveur) : CORRIGÉ par rev-ln S-INDEX-23 (9047ae811d, dans le train) — listeAusTabellen lit
  // par tranches de 1000, ordonnées par id (.order("id").range(von, von + SEITE - 1)). Le constat devient la preuve.
  it("CORRIGÉ (rev-ln S-INDEX-23) : même sélection, ordonnée par id, lue par tranches bornées .range — plus jamais toute la table d'un coup", () => {
    expect(koerper).toMatch(/from\("leistungsnachweise"\)\s*\.select\("status,eingereicht_am,v2kv,source_key,schichten!inner\(source_key\)"\)/);
    expect(koerper).toMatch(/\.order\("id",\s*\{\s*ascending:\s*true\s*\}\)\.range\(von,\s*von \+ SEITE - 1\)/);
  });
  it("S-CHANTIER ln-12 : la liste des LN se lit par tranches bornées (.range) ou par fenêtre de semaines", () => {
    expect(koerper).toMatch(/\.(range|limit|gte|in)\(/);
  });
});

describe("ln-05 (côté appelant) · le miroir v2kv part en UPDATE direct sur une table sans policy UPDATE", () => {
  const repo = lies("src/modules/ln/repository.js");
  const koerper = ohneKommentar(stueck(repo, "export function spiegleLnRec(", /\n\}\n/));
  it("CONSTAT : spiegleLnRec fait `from(\"leistungsnachweise\").update({ v2kv, status, eingereicht_am })` et ne regarde ni l'erreur ni le nombre de lignes", () => {
    expect(koerper).toMatch(/from\("leistungsnachweise"\)\s*\.update\(\{ v2kv: rec, status, eingereicht_am:/);
    expect(koerper).not.toMatch(/\.select\(|error|count/);
  });
  it("CONSTAT : lnIdFinden enchaîne jusqu'à 3 allers-retours (LN par source_key, Schicht par source_key, LN par schicht_id) avant chaque RPC et chaque miroir", () => {
    const finden = ohneKommentar(stueck(repo, "export async function lnIdFinden(", /\n\}\n/));
    expect((finden.match(/await supabase\.from\(/g) || []).length).toBe(3);
  });
});

describe("contexte : ce que l'app appelle vraiment côté tables", () => {
  it("les RPC ln_pruefen / ln_zuordnung_* ne partent pas : managementRepository.tablesAktiv() rend false en dur ; seules ln_einreichen (double écriture) et les lectures directes existent", () => {
    const repo = lies("src/modules/ln/managementRepository.js");
    expect(ohneKommentar(stueck(repo, "function tablesAktiv()", /\n\}\n/))).toMatch(/return false;/);
    const alle = fs.readdirSync(path.join(process.cwd(), "src/modules/ln")).filter((f) => f.endsWith(".js"))
      .map((f) => ohneKommentar(lies("src/modules/ln/" + f))).join("\n");
    const rpcs = [...alle.matchAll(/\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    expect([...new Set(rpcs)]).toEqual(["ln_einreichen", "ln_pruefen", "ln_zuordnung_bestaetigen", "ln_zuordnung_manuell"]);
    const tabellen = [...alle.matchAll(/\.from\("([a-z_]+)"\)/g)].map((m) => m[1]);
    expect([...new Set(tabellen)].sort()).toEqual(["leistungsnachweise", "schichten"]);
  });
});
