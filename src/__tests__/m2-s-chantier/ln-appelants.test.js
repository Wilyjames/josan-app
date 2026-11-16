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

  // zéro rouge ④ (12.11, M1.ba-13) : constat RÉÉCRIT, déclaré (verdict M2 15:05Z, …lh3g). Mesure d'AVANT (prod @ed7fbec01e) :
  // la boucle attendait `lnManagementRepository.lnHochladen` box par box. Le correctif : la boucle REMPLIT une liste,
  // et UNE porte groupée (managementRepository.js, fin : lnHochladenMehrere) l'écrit après. L'assertion reste
  // (ce qui suit la boucle attend le magasin), avec la valeur d'après : l'appel groupé, une fois.
  it("CONSTAT : la boucle `for (const b of treffer)` remplit une liste, puis UN appel attend `lnManagementRepository.lnHochladenMehrere` (avant S-CHANTIER ln-11 : lnHochladen box par box)", () => {
    const schleife = koerper.slice(koerper.indexOf("for (const b of treffer)"));
    expect(schleife).toMatch(/await lnManagementRepository\.lnHochladenMehrere\(liste\)/);
    expect((schleife.match(/await lnManagementRepository\./g) || []).length).toBe(1);
  });
  it("CONSTAT : chaque lnHochladen = 2 lectures + 1 écriture de state:ln EN ENTIER + 1 trace (25 boxes sœurs → 50 lectures, 25 écritures, 25 traces)", () => {
    const lesen = (hochladen.match(/await sGet\(LN_KEY/g) || []).length + (setRec.match(/await sGet\(LN_KEY/g) || []).length;
    const schreiben = (setRec.match(/await sSet\(LN_KEY/g) || []).length;
    expect((hochladen.match(/await setRec\(/g) || []).length).toBe(1);
    expect([lesen, schreiben, (hochladen.match(/await logEreignis\(/g) || []).length]).toEqual([2, 1, 1]);
  });
  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné — le correctif est là (même nom, même assertion). La découpe
  // s'arrête à la FIN de la boucle (son « } » à l'indentation de son `for`) : l'ancienne allait jusqu'au bout de la
  // fonction et voyait donc l'appel groupé posé APRÈS la boucle. Le coût mesuré : ln-11-propagation-une-ecriture.
  it("S-CHANTIER ln-11 : la propagation écrit state:ln UNE fois pour toutes les boxes (aucun appel au magasin dans la boucle)", () => {
    const ab = koerper.slice(koerper.indexOf("for (const b of treffer)"));
    const schleife = ab.slice(0, ab.search(/\n {6}\}/) + 1);
    expect(schleife).toMatch(/^for \(const b of treffer\) \{[\s\S]*liste\.push\(/);   // la découpe tient bien la boucle
    expect(schleife).not.toMatch(/await lnManagementRepository\./);
  });
});

describe("ln-12 · liste sans borne : repository.js listeAusTabellen (backend « tables »)", () => {
  const repo = lies("src/modules/ln/repository.js");
  const koerper = ohneKommentar(stueck(repo, "export async function listeAusTabellen()", /\n\}\n/));
  // train 32 (A.mig) : rev-ln 9047ae811d (S-INDEX-23, fondu au 32a) a borné la lecture — le constat est levé, le banc le tient.
  it("S-CHANTIER ln-12 : la liste des LN se lit par tranches bornées (.range sur un ordre stable, pages ≤ 1000) jusqu'à la page incomplète", () => {
    expect(koerper).toMatch(/from\("leistungsnachweise"\)\s*\.select\("status,eingereicht_am,v2kv,source_key,schichten!inner\(source_key\)"\)\s*\.order\("id", \{ ascending: true \}\)\.range\(von, von \+ SEITE - 1\)/);
    const seite = Number((koerper.match(/const SEITE = (\d+);/) || [])[1]);
    expect(seite).toBeGreaterThan(0);
    expect(seite).toBeLessThanOrEqual(1000);
    expect(koerper).toMatch(/if \(error\) throw/);
    expect(koerper).toMatch(/if \(!teil \|\| teil\.length < SEITE\) break;/);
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
