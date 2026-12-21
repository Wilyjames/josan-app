// ============================================================
//  ROLLEN · LA TRADUCTION drole → rolle AVAIT PERDU TROIS PROFILS EN ROUTE.
//  RÉPARÉ LE 03.09.2026 — la fin de l'en-tête dit comment.
//
//  CE QUI L'A FAIT NAÎTRE. Le 09.08.2026 deux migrations, écrites l'une
//  après l'autre, ont fait entrer trois profils dans la base :
//  20260809000000_rolle_unterkunft_fg_pm.sql ajoute les trois valeurs à
//  l'enum `public.rolle`, et 20260809000100_rolle_zuordnung_drei_neue.sql
//  apprend au serveur à les reconnaître — « une égalité qu'on laisse
//  implicite est une égalité qu'on oublie de maintenir », dit son texte.
//  Ce second fichier est un `update` : un RATTRAPAGE, joué une fois, sur
//  les comptes existants du 09.08. Il ne laisse derrière lui aucune
//  fonction.
//
//  Le 28.08, le défaut n°389 constate que le rattrapage ne suffit pas — un
//  compte créé APRÈS lui repart sans `rolle`, donc sans claim `user_role`,
//  donc `public.authorize()` répond faux et le compte n'a AUCUN droit RLS.
//  Sa correction nomme la correspondance UNE fois, dans
//  `public.rolle_aus_drole(p_role, p_drole)`, et branche dessus le
//  déclencheur `profiles_rolle_folgt_drole` (before insert or update) et le
//  rattrapage final. Son propre commentaire SQL le dit : « elle est ici
//  nommée une fois pour que le déclencheur et le rattrapage disent
//  exactement la même chose. »
//
//  CE QUI ÉTAIT MESURÉ ICI, et rien d'autre : le texte de cette fonction, à
//  la source, contre `DROLE_ORDER` de src/lib/roles.js. Telle que le n°389
//  l'avait écrite, elle portait onze branches `when p_drole = …` (master,
//  teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung,
//  lohn, material, lnb, chefin). Les trois profils du 09.08 — `unterkunft`,
//  `fahrgemeinschaft`, `projektmanager` — n'y étaient pas. Le fichier du
//  09.08 ne les rattrapait plus : il avait déjà joué, et il ne touchait que
//  les lignes d'alors.
//
//  LE SCÉNARIO, tel qu'il se jouait encore le 02.09. Proprietaire crée un accès
//  pour la personne qui tient les logements : profiles.role='disposition',
//  drole='unterkunft'. Le déclencheur appelle
//  `rolle_aus_drole('disposition','unterkunft')` → aucune branche ne répond →
//  `null`. `profiles.rolle` reste NULL, le hook du jeton ne pose pas
//  `user_role`, `jwt_rolle()` rend null, `authorize()` rend faux partout. Le
//  profil ouvre son écran Unterkunft et la base ne le connaît pas —
//  exactement le n°389, pour trois profils sur quatorze.
//
//  ------------------------------------------------------------
//  LA RÉPARATION — 03.09.2026,
//  supabase/migrations/20260903031700_rolle_aus_drole_drei_profile.sql
//  ------------------------------------------------------------
//  D'OÙ VENAIT LE TROU, et personne n'a menti en chemin : le n°389 dit
//  « la correspondance est recopiée VERBATIM de la migration du 24.07 », et
//  c'est vrai — mais le 24.07 est ANTÉRIEUR au 09.08. En recopiant
//  fidèlement la source d'avant, le n°389 a rendu continue une règle amputée
//  de trois profils.
//
//  La migration du 03.09 fait un `create or replace` de la MÊME fonction :
//  les onze branches du n°389 sortent caractère pour caractère telles
//  qu'elles étaient, et les trois manquantes sont recopiées VERBATIM du
//  rattrapage du 09.08 (le même mot des deux côtés — `unterkunft →
//  unterkunft`, pas de renommage comme `lnb → ln_manager`). Aucune règle de
//  fond n'est tranchée ici : la correspondance était déjà écrite le 09.08,
//  seule sa CONTINUITÉ manquait. Le déclencheur n'est pas retouché — il
//  appelle la fonction par son nom, donc il dit la version complète dès
//  l'instant où elle existe. Le rattrapage est rejoué, avec la même garde
//  qu'au n°389 : `where rolle is null`, on n'écrase jamais un rôle posé à la
//  main.
//
//  POURQUOI LE BANC NE LIT PLUS LE FICHIER DU 28.08. Le n°389 a déjà été
//  appliqué : retoucher son texte n'aurait réparé que la lecture, pas la
//  base vivante. L'autorité est donc désormais la DERNIÈRE migration qui
//  redéfinit `rolle_aus_drole` — c'est celle-là que Postgres garde, et c'est
//  celle-là que ce banc mesure (voir `QUELLE` plus bas). Le n°389 reste lu
//  pour son déclencheur, qui, lui, n'a pas bougé.
//
//  CE QUE CE BANC NE TRANCHE TOUJOURS PAS : QUELS droits serveur méritent
//  ces trois rôles. `public.role_permissions` leur compte ZÉRO ligne au
//  03.09 (contre 22 pour `verwaltung`, 23 pour `einsatzleiter`, 12 pour
//  `statistiker` — seed 20260718990000). Un rôle nommé sans permission est
//  un compte qui EXISTE et ne peut encore rien : c'est strictement mieux
//  qu'un compte que la base ne nomme pas, et ce n'est pas encore le but. La
//  question est posée à Proprietaire, elle n'est pas tranchée ici. Ce banc mesure
//  seulement qu'un profil que l'app propose doit exister pour la base —
//  l'invariant que le commentaire de l'enum pose lui-même : « Doit rester
//  aligné sur DROLE_ORDER / DISPO_ALLOW (src/lib/roles.js). »
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { DROLE_ORDER, DISPO_ALLOW } from "../lib/roles.js";

const MIGRATIONEN = new URL("../../supabase/migrations/", import.meta.url);
const lies = (datei) => readFileSync(new URL(datei, MIGRATIONEN), "utf8");
const DATEIEN = readdirSync(MIGRATIONEN).filter((f) => f.endsWith(".sql")).sort();

const N389 = lies("20260828100000_n389_rolle_folgt_drole.sql");
const ENUM_0908 = lies("20260809000000_rolle_unterkunft_fg_pm.sql");

/**
 * 03.09.2026 — L'AUTORITÉ, C'EST LA DERNIÈRE PAROLE, PAS LA PREMIÈRE.
 * `create or replace` : quand plusieurs migrations définissent
 * `rolle_aus_drole`, Postgres ne garde que la définition la plus tardive.
 * On lit donc les fichiers dans l'ordre d'application (leur horodatage) et
 * on retient la DERNIÈRE — sinon le banc mesurerait un corps que la base
 * a déjà remplacé.
 */
const QUELLE = (() => {
  const marke = "create or replace function public.rolle_aus_drole";
  for (let k = DATEIEN.length - 1; k >= 0; k--) {
    const text = lies(DATEIEN[k]);
    const i = text.indexOf(marke);
    if (i < 0) continue;
    const j = text.indexOf("comment on function public.rolle_aus_drole", i);
    return { datei: DATEIEN[k], korpus: text.slice(i, j > i ? j : text.length) };
  }
  return { datei: null, korpus: "" };
})();

/** Le corps de `rolle_aus_drole` que la base porte réellement. */
const KORPUS = QUELLE.korpus;

/** Le profil est-il traduit par la fonction canonique ? */
const uebersetzt = (drole) =>
  new RegExp("when\\s+p_drole\\s*=\\s*'" + drole + "'").test(KORPUS);

describe("ROLLEN · garde-fou du banc — on mesure bien la bonne source", () => {
  it("la fonction canonique est là, et elle traduit déjà des profils", () => {
    expect(KORPUS).toContain("returns public.rolle");
    expect(uebersetzt("master")).toBe(true);
    expect(uebersetzt("chefin")).toBe(true);
    expect(uebersetzt("lohn")).toBe(true);
  });

  // 03.09 : le corps mesuré est la DERNIÈRE parole — celle que Postgres garde
  // après `create or replace` — et cette dernière parole est postérieure au
  // n°389, sans quoi la réparation du 03.09 n'aurait pas été appliquée.
  it("le corps mesuré est la dernière définition appliquée, et elle suit le n°389", () => {
    const definieren = DATEIEN.filter((f) =>
      lies(f).includes("create or replace function public.rolle_aus_drole"));
    expect(definieren.length, "aucune migration ne définit rolle_aus_drole").toBeGreaterThan(0);
    expect(QUELLE.datei).toBe(definieren[definieren.length - 1]);
    expect(QUELLE.datei > "20260828100000_n389_rolle_folgt_drole.sql", QUELLE.datei).toBe(true);
  });

  it("le déclencheur du 28.08 s'appuie bien sur elle à chaque insert et update", () => {
    expect(N389).toMatch(/new\.rolle\s*:=\s*public\.rolle_aus_drole\(new\.role,\s*new\.drole\)/);
    expect(N389).toMatch(/before insert or update on public\.profiles/);
  });

  it("SAIN — l'enum serveur connaît bien les trois profils du 09.08", () => {
    for (const d of ["unterkunft", "fahrgemeinschaft", "projektmanager"]) {
      expect(ENUM_0908).toContain("add value if not exists '" + d + "'");
    }
  });
});

describe("ROLLEN · KETTE — un profil que l'app propose, la base doit le nommer", () => {
  // 03.09.2026 — les trois preuves ci-dessous ont tenu du 28.08 au 02.09.
  // La migration 20260903031700 les retourne : elle rend à la fonction les
  // trois branches que le n°389 avait recopiées d'une source trop ancienne.
  it("RÉPARÉ — ① les quatorze profils de DISPO_ALLOW sont traduits en rôle serveur", () => {
    const orphelins = Object.keys(DISPO_ALLOW).filter((d) => !uebersetzt(d));
    expect(orphelins).toEqual([]);
  });

  it("RÉPARÉ — ② DROLE_ORDER, l'ordre officiel des profils, n'a aucun trou côté base", () => {
    const orphelins = DROLE_ORDER.filter((d) => !uebersetzt(d));
    expect(orphelins).toEqual([]);
  });

  it("RÉPARÉ — ③ nommément : les trois profils du 09.08 survivent au n°389", () => {
    expect(uebersetzt("unterkunft")).toBe(true);
    expect(uebersetzt("fahrgemeinschaft")).toBe(true);
    expect(uebersetzt("projektmanager")).toBe(true);
  });

  // 03.09 — une correspondance neuve ne suffit pas : les comptes déjà nés
  // avec l'un des trois portent `rolle = null` depuis le 09.08. Le
  // déclencheur ne les reverra qu'à leur prochain update. La migration
  // rejoue donc le rattrapage, avec la garde du n°389 (`rolle is null`) :
  // on remplit le vide, on n'écrase pas une décision prise à la main.
  it("RÉPARÉ — ④ le rattrapage est rejoué pour les comptes restés sans rôle", () => {
    const REP = lies(QUELLE.datei);
    expect(REP).toMatch(/update public\.profiles p\s+set rolle = public\.rolle_aus_drole\(p\.role, p\.drole\)/);
    expect(REP).toMatch(/where p\.rolle is null/);
  });

  // Le corps du n°389 sort intact : la réparation AJOUTE trois branches, elle
  // ne rejuge aucune des onze. Si l'une d'elles changeait ici sans passer par
  // une décision, ce test le dirait.
  it("RÉPARÉ — ⑤ les onze correspondances du n°389 sortent inchangées", () => {
    const paare = [
      ["master", "administrator"], ["chefin", "geschaeftsfuehrung"],
      ["teamleiter", "teamleiter"], ["einsatzleiter", "einsatzleiter"],
      ["statistiker", "statistiker"], ["kraftstoff", "kraftstoff"],
      ["fuhrpark", "fuhrpark"], ["verwaltung", "verwaltung"],
      ["lohn", "lohn"], ["material", "materialwirtschaft"], ["lnb", "ln_manager"],
    ];
    for (const [drole, rolle] of paare) {
      expect(KORPUS, drole).toMatch(
        new RegExp("when\\s+p_drole\\s*=\\s*'" + drole + "'\\s+then\\s+'" + rolle + "'::public\\.rolle")
      );
    }
    expect(KORPUS).toMatch(/when\s+p_role\s*=\s*'mitarbeiter'\s+then\s+'mitarbeiter'::public\.rolle/);
  });
});
