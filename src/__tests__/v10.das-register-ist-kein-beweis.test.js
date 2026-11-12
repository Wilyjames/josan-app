// ============================================================
//  V10 · LE REGISTRE DE MIGRATIONS N'EST PAS UNE PREUVE.
//
//  12.09.2026, ordre de le propriétaire : « avant ça je voudrais d'abord faire toutes
//  les migrations des tables ».
//
//  CE QUE LA MESURE A TROUVÉ. La garde des migrations disait « 2 migrations du
//  depot JAMAIS appliquees en base », sur la PRODUCTION. L'une des deux,
//  20260911100000 (le Prüfungsschein par fonction), y était pourtant en place :
//  ses cinq fonctions répondent. La garde ne lisait que
//  `supabase_migrations.schema_migrations`, or l'outil de la maison
//  (`scripts/v10/tmp/_migration-anwenden.mjs`) exécute le SQL par la porte
//  d'API SANS rien inscrire dans ce registre. Toute migration posée par lui y
//  est invisible.
//
//  POURQUOI C'EST GRAVE. Un faux ROUGE coûte aussi cher qu'un faux vert : il
//  pousse à re-poser une migration déjà là, et il apprend à douter d'une garde
//  qui aura raison le lendemain. Une garde qui se trompe dans un sens finit par
//  n'être plus crue dans l'autre.
//
//  CE QUE CE BANC PROUVE : la garde lit désormais ce qu'un fichier POSE
//  (fonctions, tables, RLS) et le demande à la base, puis distingue trois états
//  au lieu d'un — posée hors registre, jamais posée, partielle. Seules les deux
//  dernières sont un manque.
//
//  CE QU'IL NE PROUVE PAS : l'état réel d'une base. C'est la garde en ligne qui
//  le mesure ; ici on ne juge que la règle de lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { wirkungenAusSql, wirkungStand, wacheVerdikt } from "../../scripts/v10/balayage/migrations-wache.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const migration = (f) => readFileSync(join(RACINE, "supabase", "migrations", f), "utf8");

describe("V10 · le registre n'est pas une preuve", () => {
  it("① ce qu'une migration pose se lit dans son texte : fonctions, tables, RLS", () => {
    const w = wirkungenAusSql(migration("20260911100000_pruefungsschein_pro_funktion.sql"));
    expect(w.funktionen, "les cinq fonctions du Prüfungsschein").toEqual(expect.arrayContaining([
      "dokument_typ_gedeckt", "funktions_code", "ma_gesperrte_funktionen",
      "ma_voraussetzung_offen", "mitarbeiter_planbar_setzen",
    ]));
    const r = wirkungenAusSql(migration("20260912070000_audit_rls_zwei_tische_und_authenticated.sql"));
    expect(r.rls, "les deux tables qui passent sous RLS")
      .toEqual(expect.arrayContaining(["ma_noten_vorschlaege", "stellungnahme_antworten"]));
  });

  it("② un commentaire qui parle d'une fonction n'en crée pas une", () => {
    // La migration de l'audit PARLE de policies et de grants dans son en-tête,
    // longuement. Les commentaires sont retirés avant lecture : sans cela, la
    // garde attendrait en base des objets que le fichier ne pose pas, et
    // rougirait pour une prose.
    const w = wirkungenAusSql(`-- create function public.jamais_posee(a int)
      -- create table public.imaginaire
      alter table public.vraie enable row level security;`);
    expect(w.funktionen).toEqual([]);
    expect(w.tabellen).toEqual([]);
    expect(w.rls).toEqual(["vraie"]);
  });

  it("③ tous les objets en base : POSÉE HORS REGISTRE, et ce n'est pas un manque", () => {
    const base = { funktionen: new Set(["a", "b"]), tabellen: new Set(), rlsAn: new Set() };
    const r = wirkungStand({ funktionen: ["a", "b"], tabellen: [], rls: [] }, base);
    expect(r.stand).toBe("AUSSERHALB_REGISTER");
    expect(r.grund).toMatch(/hors registre/);
  });

  it("④ aucun objet en base : JAMAIS POSÉE — le vrai manque", () => {
    const base = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set() };
    const r = wirkungStand({ funktionen: [], tabellen: [], rls: ["t1", "t2"] }, base);
    expect(r.stand).toBe("NIE_GESETZT");
  });

  it("⑤ une moitié en base : PARTIELLE — l'état le plus dangereux, il se nomme", () => {
    // Ni « posée » ni « absente » : une migration coupée en deux. La taire
    // reviendrait à choisir l'un des deux mensonges.
    const base = { funktionen: new Set(["a"]), tabellen: new Set(), rlsAn: new Set() };
    const r = wirkungStand({ funktionen: ["a", "b"], tabellen: [], rls: [] }, base);
    expect(r.stand).toBe("TEILWEISE");
    expect(r.grund).toMatch(/PARTIELLE/);
  });

  it("⑥ un fichier dont l'effet ne se lit pas le DIT, au lieu d'être compté vert", () => {
    const base = { funktionen: new Set(), tabellen: new Set(), rlsAn: new Set() };
    const r = wirkungStand({ funktionen: [], tabellen: [], rls: [] }, base);
    expect(r.stand).toBe("UNBEKANNT");
    expect(r.grund).toMatch(/ne se lit pas/);
  });

  it("⑦ le verdict sépare la dette de registre du manque réel", () => {
    // 01.10.2026 (mission B2) — CE CONTROLE A CHANGE DE SAC, PAS D'INTENTION.
    // Le 12.09 il prouvait que la dette se DISAIT d'un autre mot que le manque,
    // mais les deux vivaient encore dans `gruende` : les deux rougissaient donc,
    // et la garde criait au loup a chaque tour pour ce qu'elle appelait
    // elle-meme « pas un manque ». La dette vit maintenant dans `hinweise`, qui
    // ne colore rien. Le controle est RENFORCE : on exige en plus qu'elle ne
    // soit PLUS DU TOUT dans le sac qui rougit.
    const listen = { fehltInBasis: ["A", "B"], fremdInBasis: [] };
    const staende = { A: { stand: "AUSSERHALB_REGISTER" }, B: { stand: "NIE_GESETZT" } };
    const v = wacheVerdikt({ referenz: null, listen, abdruck: "x", depotListe: ["A", "B"], staende });
    const rouge = v.gruende.join(" | ");
    const dit = v.hinweise.join(" | ");
    expect(rouge, "le manque réel est nommé, et il rougit").toMatch(/JAMAIS posee\(s\) en base.*B/);
    expect(dit, "et la dette de registre est distinguée, et dite").toMatch(/DETTE DE REGISTRE.*A/);
    expect(rouge, "A n'est plus compté comme un manque").not.toMatch(/JAMAIS posee\(s\) en base[^|]*A/);
    expect(rouge, "la dette ne rougit plus du tout").not.toMatch(/DETTE DE REGISTRE/);
  });

  it("⑧ sans mesure d'effet, la garde garde l'ancien mot plutôt que d'inventer", () => {
    // Rétro-compatibilité : un appelant qui ne fournit pas les états obtient le
    // comportement d'avant. Une garde ne doit jamais devenir muette parce
    // qu'une information lui manque.
    const listen = { fehltInBasis: ["A"], fremdInBasis: [] };
    const v = wacheVerdikt({ referenz: null, listen, abdruck: "x", depotListe: ["A"] });
    expect(v.gruende.join(" ")).toMatch(/JAMAIS posee\(s\) en base.*A/);
  });
});
