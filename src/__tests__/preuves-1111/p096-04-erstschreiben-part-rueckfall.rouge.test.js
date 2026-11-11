// ============================================================
//  PREUVES 1111 · M2.v18 — P096-04 (parcours 096, BLOQUANT sur un monde neuf).
//
//  CE QUE LE PARCOURS A VU (docs/PARCOURS-1111/096.md, a/parcours-096-1111
//  @5906b3ceb6, sonde p096-schirm.rouge.schirm.mjs ④) : au PREMIER démarrage,
//  Personal › Dokument hinzufügen › Speichern laisse le formulaire ouvert et
//  l'Administrator reçoit « app_state_eigen : « maDokumente » ne reçoit pas
//  d'entrée ici » (texte du serveur, en français) puis « 1 Eingabe vom Server
//  abgelehnt — Verwaltung — keine Berechtigung ». Un rechargement de page fait
//  disparaître la faute : c'est une COURSE, pas un droit manquant.
//
//  LA COURSE, en deux temps (src/supabase.js) :
//   ① `getViele` : la lecture groupée (`.in("key", liste)`) ne rend pas encore
//      `state:verwaltung` — la ligne est créée juste après par le client. La
//      lecture « en part » la trouve, et la clé est alors marquée `eigen` POUR
//      TOUTE LA SESSION (`eigenGelesen.merken`), sans que la ligne soit
//      relue : une clé lisible par sa ligne passe pour une part.
//   ② `set` : toute écriture part dès lors par `app_state_eigen_schreiben`,
//      qui refuse une entrée NEUVE à un compte Dispo (42501) — et ce refus est
//      le dernier mot, alors que la ligne, elle, est écrivable.
//
//  CE BANC AFFIRME LE COMPORTEMENT JUSTE (il est donc ROUGE tant que la faute
//  est ouverte) :
//   ① une clé que la lecture groupée n'a pas rendue est RELUE PAR SA LIGNE
//      avant d'être marquée `eigen` ;
//   ② un refus de droit (42501 / 403) de la porte des parts n'est pas le
//      dernier mot quand la ligne est écrivable : la part est oubliée et
//      l'écriture repasse par la ligne.
//   ③ TÉMOIN VERT — le chemin SYMÉTRIQUE existe déjà et il est câblé :
//      `kvEigen.js#teilRueckfall` + son enveloppe de `set` (K08.3b, bancs
//      src/__tests__/cockpit-k08/k08-3b-zusatz-erstschreiben-*.test.js) font
//      le repli LIGNE → PART après un 42501. P096-04 est le même geste dans
//      l'autre sens, et il manque. C'est le témoin qui rend l'asymétrie
//      lisible : si ③ rougissait, ce banc lirait le mauvais fichier.
//
//  POURQUOI UN BANC QUI LIT LE FICHIER, et non un banc de comportement : la
//  faute vit dans l'ORCHESTRATION de `getViele`/`set` (variables de module
//  `leseModus`, `aktuellesKonto`, `eigenGelesen`), qu'aucune fonction exportée
//  ne couvre. Le dépôt juge déjà de cette façon, aux deux bancs voisins du
//  même sujet : k08-3b-zusatz-erstschreiben-client.test.js (« supabase.js
//  verdrahtet die Regel um `set` ») et w4/r355-eigen-viele-client.test.js ⑤
//  (« supabase.js#getViele bündelt »). PAR ANALOGIE AVEC CES DEUX BANCS, et
//  avec K08.3b pour la règle elle-même (PROTOCOLE §5 : on tranche au plus
//  près, on écrit pourquoi). La preuve à l'écran reste la sonde ④ du parcours
//  (banc navigateur, local seulement).
//
//  Aucun fichier de l'app n'est touché par ce banc : il ne fait que lire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as kv from "../../lib/kvEigen.js";

const SB = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");

/** Le corps de `getViele`, de sa signature à la fin de la méthode suivante. */
function getVieleKorpus() {
  const i = SB.indexOf("async getViele(keys, opts)");
  expect(i, "getViele introuvable dans src/supabase.js").toBeGreaterThan(0);
  const j = SB.indexOf("\n  async ", i + 10);
  return SB.slice(i, j > i ? j : i + 4000);
}

/** Le chemin « la clé est une part » de `set`, plus toute enveloppe de fin de fichier. */
function partSchreibWeg() {
  const i = SB.indexOf("if (eigenGelesen.hat(aktuellesKonto, key)) return eigenSchreiben(");
  expect(i, "le chemin des parts de set() introuvable dans src/supabase.js").toBeGreaterThan(0);
  const huelle = SB.lastIndexOf("SUPABASE_SPEICHER.set = async function set(");
  return SB.slice(i, i + 600) + "\n/* ---- enveloppe ---- */\n" + (huelle > 0 ? SB.slice(huelle, huelle + 1400) : "");
}

describe("P096-04 · premier démarrage : la part prise par erreur et son refus sans recours", () => {
  it("① getViele relit la ligne avant de marquer une clé « eigen » pour la session", () => {
    const korpus = getVieleKorpus();
    // La lecture « en part » existe bien, et elle mémorise.
    expect(korpus).toContain("eigenVieleLesen(supabase, offen,");
    expect(korpus).toContain("eigenGelesen.merken(aktuellesKonto, k, t)");
    // ATTENDU : une clé absente de la lecture groupée est relue PAR SA LIGNE
    // (`.eq("key", …)`) avant d'être tenue pour une part. Sinon, la ligne créée
    // entre les deux lectures fait d'une clé normale une part, pour la session.
    expect(korpus, "getViele : aucune relecture par la ligne avant eigenGelesen.merken (course du premier démarrage)").toMatch(/\.eq\(\s*"key"/);
  });

  it("② un refus 42501 / 403 de la porte des parts n'est pas le dernier mot quand la ligne est écrivable", () => {
    const weg = partSchreibWeg();
    expect(weg).toContain("eigenSchreiben(");
    // ATTENDU : le refus de droit de la porte des parts est rattrapé — la part
    // est oubliée et l'écriture repasse par la ligne (app_state_schreibbar).
    expect(weg, "set() : le refus 42501/403 de app_state_eigen_schreiben part tel quel vers l'écran (message du serveur, en français)").toMatch(/42501|403/);
  });

  it("③ témoin vert : le repli SYMÉTRIQUE (ligne → part) existe et il est câblé (K08.3b)", () => {
    expect(typeof kv.teilRueckfall).toBe("function");
    const refus = Object.assign(new Error("new row violates row-level security policy"), { code: "42501", status: 403 });
    expect(kv.teilRueckfall("state:verwaltung", refus, { da: false, v: null })).toBe(true);
    const i = SB.lastIndexOf("SUPABASE_SPEICHER.set = async function set(");
    expect(i).toBeGreaterThan(0);
    expect(SB.slice(i, i + 900)).toContain("teilRueckfall(key, e, erwartung)");
  });
});
