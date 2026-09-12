// ============================================================
//  V10 · LA GARDE CRIAIT AU LOUP SUR ONZE MIGRATIONS SAINES.
//
//  12.09.2026, à l'heure du déploiement de production.
//
//  CE QUE LA MESURE A TROUVÉ. Après avoir posé les trente et une migrations,
//  la garde rendait encore « 11 migration(s) PARTIELLEMENT posee(s) » — l'état
//  que sa propre documentation appelle « le plus dangereux, il se nomme ». Mais
//  ce qu'elle disait manquer n'existait nulle part :
//
//     20260912120000 — manque : colonne nachrichten.constraint
//     20260912170000 — manque : trigger .trg_90_updated_at
//     20260912300000 — manque : index baustellen_name_unique
//
//  Une colonne qui s'appelle « constraint ». Un trigger sans table. Un index
//  qui n'est qu'une des deux branches d'une alternative. Trois erreurs de
//  LECTURE, pas trois manques :
//
//  ① `alter table x add constraint y ...` : la regex des colonnes prenait le
//     mot-clé « constraint » pour le nom de la colonne ajoutée.
//  ② `execute 'create trigger trg_90_updated_at ... on public.%I ...'` : l'objet
//     naît d'une chaîne remplie à l'exécution. Son nom de table est un `%I`.
//     Rien de tout cela ne se lit dans le texte.
//  ③ `if ... then create index A else create index B end if` : la migration ne
//     pose JAMAIS les deux. En exiger les deux, c'est exiger l'impossible.
//
//  POURQUOI C'EST GRAVE. Un faux rouge coûte aussi cher qu'un faux vert : il
//  apprend à ne plus croire une garde qui aura raison le lendemain. Et celle-ci
//  garde le SCHÉMA de la production — celle qu'on consulte avant de déployer.
//
//  CE QUE CE BANC TIENT. Les trois formes exactes qui ont menti, plus les
//  formes voisines qui doivent CONTINUER d'être vues : une vraie colonne, un
//  vrai trigger écrit en clair, un vrai index. Une garde qui se tait partout
//  ne vaut pas mieux qu'une garde qui crie partout.
// ============================================================
import { describe, it, expect } from "vitest";
import { wirkungenAusSql, wirkungStand } from "../../scripts/v10/balayage/migrations-wache.mjs";

const base = (o = {}) => ({
  funktionen: new Set(o.funktionen || []), tabellen: new Set(o.tabellen || []),
  rlsAn: new Set(o.rls || []), policies: new Set(o.policies || []),
  indexe: new Set(o.indexe || []), spalten: new Set(o.spalten || []),
  trigger: new Set(o.trigger || []), typen: new Set(o.typen || []),
});

describe("une contrainte n'est pas une colonne", () => {
  it("ne relève AUCUNE colonne pour la ligne exacte qui a menti", () => {
    const w = wirkungenAusSql("alter table public.nachrichten add constraint nachrichten_inhalt_ck check (length(inhalt) > 0);");
    expect(w.spalten).toEqual([]);
  });
  it("écarte aussi les autres genres d'objet qu'on ajoute à une table", () => {
    for (const genre of ["primary key (id)", "foreign key (a) references b(id)", "unique (nom)", "check (x > 0)"]) {
      expect(wirkungenAusSql(`alter table public.t add ${genre};`).spalten).toEqual([]);
    }
  });
  it("VOIT TOUJOURS une vraie colonne — la garde ne devient pas aveugle", () => {
    expect(wirkungenAusSql("alter table public.t add column if not exists echt text;").spalten).toEqual(["t.echt"]);
    expect(wirkungenAusSql("alter table public.t add ohne_schluesselwort text;").spalten).toEqual(["t.ohne_schluesselwort"]);
  });
});

describe("ce qu'une chaîne exécutée fabrique ne se lit pas dans le texte", () => {
  const trigDyn = "do $$ begin execute 'create trigger trg_90_updated_at before update on public.%I "
    + "for each row execute function public.setze_updated_at()'; end $$;";
  it("ne relève pas le trigger sans table qui a menti", () => {
    expect(wirkungenAusSql(trigDyn).trigger).toEqual([]);
  });
  it("ne relève pas non plus les deux branches d'une alternative d'index", () => {
    const alternative = "do $$ begin if (select true) then "
      + "execute 'create unique index if not exists baustellen_name_lebend_unique on public.baustellen (name) where deleted_at is null'; "
      + "else execute 'create unique index if not exists baustellen_name_unique on public.baustellen (name)'; end if; end $$;";
    expect(wirkungenAusSql(alternative).indexe).toEqual([]);
  });
  it("VOIT TOUJOURS un trigger et un index écrits en clair", () => {
    expect(wirkungenAusSql("create trigger trg_echt after insert on public.reel for each row execute function g();").trigger).toEqual(["reel.trg_echt"]);
    expect(wirkungenAusSql("create unique index if not exists idx_echt on public.reel (nom);").indexe).toEqual(["idx_echt"]);
  });
});

describe("le verdict qui en découle", () => {
  it("rend AUSSERHALB_REGISTER là où il rendait TEILWEISE", () => {
    const sql = "create table if not exists public.nachrichten (id uuid);\n"
      + "alter table public.nachrichten add constraint nachrichten_inhalt_ck check (length(inhalt) > 0);";
    const w = wirkungenAusSql(sql);
    expect(wirkungStand(w, base({ tabellen: ["nachrichten"] })).stand).toBe("AUSSERHALB_REGISTER");
  });
  it("continue de rendre TEILWEISE quand un objet manque VRAIMENT", () => {
    const sql = "create table if not exists public.a (id uuid);\ncreate table if not exists public.b (id uuid);";
    expect(wirkungStand(wirkungenAusSql(sql), base({ tabellen: ["a"] })).stand).toBe("TEILWEISE");
  });
});
