// ============================================================
//  ROLLEN · LA TRADUCTION drole → rolle A PERDU TROIS PROFILS EN ROUTE.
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
//  CE QUI EST MESURÉ ICI, et rien d'autre : le texte de cette fonction, à
//  la source, contre `DROLE_ORDER` de src/lib/roles.js. La fonction porte
//  onze branches `when p_drole = …` (master, teamleiter, einsatzleiter,
//  statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb,
//  chefin). Les trois profils du 09.08 — `unterkunft`,
//  `fahrgemeinschaft`, `projektmanager` — n'y sont pas. Le fichier du
//  09.08 ne les rattrape plus : il a déjà joué, et il ne touchait que les
//  lignes d'alors.
//
//  LE SCÉNARIO. Wilfrid crée aujourd'hui un accès pour la personne qui
//  tient les logements : profiles.role='disposition', drole='unterkunft'.
//  Le déclencheur appelle `rolle_aus_drole('disposition','unterkunft')` →
//  aucune branche ne répond → `null`. `profiles.rolle` reste NULL, le hook
//  de jeton ne pose pas `user_role`, `jwt_rolle()` rend null, `authorize()`
//  rend faux partout. Le profil ouvre son écran Unterkunft et la base ne
//  le connaît pas — exactement le n°389, pour trois profils sur quatorze.
//
//  CE QUE CE BANC NE TRANCHE PAS : QUELS droits serveur méritent ces trois
//  rôles. Il mesure seulement qu'un profil que l'app propose doit exister
//  pour la base — l'invariant que le commentaire de l'enum pose lui-même :
//  « Doit rester aligné sur DROLE_ORDER / DISPO_ALLOW (src/lib/roles.js). »
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DROLE_ORDER, DISPO_ALLOW } from "../lib/roles.js";

const N389 = readFileSync(
  new URL("../../supabase/migrations/20260828100000_n389_rolle_folgt_drole.sql", import.meta.url),
  "utf8"
);
const ENUM_0908 = readFileSync(
  new URL("../../supabase/migrations/20260809000000_rolle_unterkunft_fg_pm.sql", import.meta.url),
  "utf8"
);

/** Le corps de `rolle_aus_drole` — la seule autorité depuis le n°389. */
const KORPUS = (() => {
  const i = N389.indexOf("create or replace function public.rolle_aus_drole");
  const j = N389.indexOf("comment on function public.rolle_aus_drole", i);
  return i < 0 ? "" : N389.slice(i, j > i ? j : N389.length);
})();

/** Le profil est-il traduit par la fonction canonique ? */
const uebersetzt = (drole) =>
  new RegExp("when\\s+p_drole\\s*=\\s*'" + drole + "'").test(KORPUS);

describe("ROLLEN · garde-fou du banc — on mesure bien la bonne source", () => {
  it("la fonction canonique du n°389 est là, et elle traduit déjà des profils", () => {
    expect(KORPUS).toContain("returns public.rolle");
    expect(uebersetzt("master")).toBe(true);
    expect(uebersetzt("chefin")).toBe(true);
    expect(uebersetzt("lohn")).toBe(true);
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
  it.fails("① les quatorze profils de DISPO_ALLOW sont traduits en rôle serveur", () => {
    const orphelins = Object.keys(DISPO_ALLOW).filter((d) => !uebersetzt(d));
    expect(orphelins).toEqual([]);
  });

  it.fails("② DROLE_ORDER, l'ordre officiel des profils, n'a aucun trou côté base", () => {
    const orphelins = DROLE_ORDER.filter((d) => !uebersetzt(d));
    expect(orphelins).toEqual([]);
  });

  it.fails("③ nommément : les trois profils du 09.08 survivent au n°389", () => {
    expect(uebersetzt("unterkunft")).toBe(true);
    expect(uebersetzt("fahrgemeinschaft")).toBe(true);
    expect(uebersetzt("projektmanager")).toBe(true);
  });
});
