// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ⑥ · n°467 (classe C) — LE CHEMIN DES TABLES
//  ACCEPTE CE QUE LE CHEMIN KV REFUSE : LA FONCTION SERVEUR N'A AUCUN VERROU
//  DE MOIS.
//
//  LE CONSTAT, tel que BEFUNDE.jsonl l'inscrit (12.10.2026, lot K7, vérifié
//  par la coordination). `supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql`,
//  `rechnung_zeitraum_zuordnen(rechnung, von, bis)` : elle rattache une Nr de
//  facture à toutes les Baustellen dont un jour tombe dans [von, bis] sans
//  jamais consulter la clôture du mois, alors que la porte du client la
//  consulte. Deux portes pour le même acte, deux réponses — une garde qui vit
//  à un seul endroit n'est pas une garde.
//
//  CE QUI EST PROUVABLE AU BANC, ET CE QUI NE L'EST PAS. Aucune base n'est
//  jointe ici : la face SERVEUR ne se joue pas au banc. Ce fichier établit
//  donc les trois choses qui se mesurent sans base, et nomme la quatrième
//  pour la phase D/F :
//    ① le TÉMOIN TEXTUEL — zéro occurrence de « monat », « abschluss »,
//       « geschlossen » et « sperr » dans les 590 lignes de la migration ;
//    ② la fonction serveur EXISTE et est OUVERTE au rôle `authenticated`
//       (`grant execute`), donc atteignable sans passer par l'app ;
//    ③ ses autres gardes, qui montrent que l'absence du verrou de mois n'est
//       pas une absence de garde en général : le droit (`authorize`), la
//       période valide, la facture connue, et même le STORNO sont jugés —
//       ce dernier étant précisément ce que le chemin KV, lui, ne juge pas
//       (constat ② de ce lot) ;
//    ④ et la porte CLIENT, jouée, qui refuse bel et bien le mois clos : c'est
//       l'écart lui-même, mesuré du côté qui se joue.
//  LA FACE SERVEUR SE JOUERA À L'ÉCRAN, en phase D/F du LAUF 4, contre le
//  staging : ce banc ne prétend pas la remplacer, et il le dit.
//
//  CE BANC JOUE LE CONSTAT, IL NE LE RÉPARE PAS. Décision de le propriétaire du
//  12.10.2026 : une migration appartient à le propriétaire, et toucher celle-ci
//  change ce que l'app refuse sur de l'argent. Traité après le LAUF 4.
//
//  CLAUSE 546 — LA LIGNE D'AUJOURD'HUI. Le constat cite la ligne 411 : c'est
//  la ligne du commentaire « 9) rechnung_zeitraum_zuordnen(rechnung, von,
//  bis) ». La DÉCLARATION de la fonction est à la ligne 416, son `grant
//  execute` à la ligne 489. Les deux sont épinglées ci-dessous.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { rechnungRepository } = await import("../../modules/ln/rechnungRepository.js");

const SQL = readFileSync(new URL(
  "../../../supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql", import.meta.url), "utf8");
const SQL_L = SQL.split("\n");
const KV = readFileSync(new URL("../../modules/ln/rechnungRepository.js", import.meta.url), "utf8");

const MONAT_ZU = "2026-11";
const KASTEN_NOV = "23.11-29.11.26|0";
const NR = "RK-2026-77";

/** Le corps de `rechnung_zeitraum_zuordnen`, de sa déclaration à son grant. */
const KORPER = (() => {
  const i = SQL.indexOf("create or replace function public.rechnung_zeitraum_zuordnen(");
  const j = SQL.indexOf("grant execute on function public.rechnung_zeitraum_zuordnen", i);
  expect(i).toBeGreaterThan(0);
  expect(j).toBeGreaterThan(i);
  return SQL.slice(i, j);
})();

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LE TÉMOIN TEXTUEL — ZÉRO OCCURRENCE, MESURÉE
// ------------------------------------------------------------
describe("① n°467 · la migration ne connaît aucun mot de la clôture", () => {
  it("590 lignes, zéro « monat », zéro « abschluss », zéro « geschlossen », zéro « sperr »", () => {
    // 590 lignes de texte, donc 591 éléments après `split` : le fichier finit
    // par un retour à la ligne, et un banc qui compte doit le dire.
    expect(SQL_L).toHaveLength(591);
    expect(SQL_L[590]).toBe("");
    for (const mot of ["monat", "abschluss", "geschlossen", "sperr"]) {
      const n = (SQL.match(new RegExp(mot, "gi")) || []).length;
      expect(n, mot).toBe(0);
    }
  });

  it("la ligne 411 citée est le commentaire ; la fonction est déclarée l.416, ouverte l.489", () => {
    expect(SQL_L[410]).toContain("9) rechnung_zeitraum_zuordnen(rechnung, von, bis)");
    expect(SQL_L[415]).toContain("create or replace function public.rechnung_zeitraum_zuordnen(");
    expect(SQL_L[488]).toContain(
      "grant execute on function public.rechnung_zeitraum_zuordnen(uuid, date, date, text) to authenticated, service_role;");
  });

  it("elle écrit bien l'argent qu'on dit : la période sur la facture et une Zuordnung par Baustelle", () => {
    expect(KORPER).toMatch(/update public\.rechnungen set von_datum = p_von, bis_datum = p_bis/);
    expect(KORPER).toMatch(/p_von|p_bis/);
    // Et son argument de période est une paire de dates, pas un mois : il n'y
    // a donc même pas de mois à juger dans sa signature.
    expect(SQL_L[417]).toContain("p_von         date");
    expect(SQL_L[418]).toContain("p_bis         date");
  });
});

// ------------------------------------------------------------
//  ② LES AUTRES GARDES DE LA FONCTION SERVEUR — L'ABSENCE EST CIBLÉE
// ------------------------------------------------------------
describe("② n°467 · le serveur garde quatre choses, et pas le mois", () => {
  it("le DROIT, la PÉRIODE, la FACTURE et le STORNO sont jugés", () => {
    expect(KORPER).toMatch(/if not public\.authorize\('ln\.bearbeiten'\) then/);
    expect(KORPER).toMatch(/if p_von is null or p_bis is null or p_von > p_bis then/);
    expect(KORPER).toMatch(/raise exception 'Rechnung % nicht gefunden'/);
    expect(KORPER).toMatch(/if r\.storno then/);
    expect(KORPER).toMatch(/raise exception 'Stornierte Rechnung kann nicht zugeordnet werden'/);
    // Les lignes, pour que le correctif d'après-LAUF sache où poser le verrou.
    expect(SQL_L[429]).toContain("if not public.authorize('ln.bearbeiten') then");
    expect(SQL_L[440]).toContain("if r.storno then");
  });

  it("L'ÉCART EN MIROIR : ce que chaque chemin garde, l'autre le laisse passer", () => {
    // Le serveur refuse une facture STORNÉE ; le client ne connaît pas le mot
    // (constat ② de ce lot, banc befunde-02).
    expect(/storn/i.test(KV)).toBe(false);
    expect(KORPER).toMatch(/if r\.storno then/);
    // Le client juge le mois CLOS ; le serveur ne connaît pas le mot.
    expect(KV).toMatch(/await abschlussRepository\.istGeschlossen\(m\)/);
    expect(/monat/i.test(KORPER)).toBe(false);
    // Deux portes pour le même acte, deux réponses — dans les deux sens.
  });
});

// ------------------------------------------------------------
//  ③ LA PORTE CLIENT, JOUÉE — L'AUTRE MOITIÉ DE L'ÉCART
// ------------------------------------------------------------
// 28.10.2026 · EXT-05b — CLAUSE ADAPTÉE, datée. Inhaber-Entscheid du
// 28.10.2026 (Koordinator PR #6) : « Eine Rechnung darf auch einem
// abgeschlossenen Lohnmonat zugeordnet werden, denn die Rechnung ändert keinen
// Lohn. Der Vorgang wird im Verlauf vermerkt. » Le chemin KV ne refuse donc
// plus le mois clos : il ACCEPTE, comme la fonction serveur, et il NOTE le
// mois. L'écart de classe C se ferme dans le sens de la décision — les deux
// portes répondent la même chose. (La fonction serveur n'est appelée par
// aucun module de l'app : le Vermerk vit sur le seul chemin joué.)
// Avant : `rejects.toThrow(/Monat 2026-11 ist geschlossen/)`, sidecar vide.
describe("③ n°467 · le chemin KV accepte le mois clos, comme le serveur — et il le note", () => {
  it("zeitraumZuordnen écrit une période qui commence dans le mois clos, avec le Vermerk", async () => {
    await S.sSet(ABSCHLUSS_KEY, { [MONAT_ZU]: { monat: MONAT_ZU, status: "geschlossen",
      von: "le propriétaire", ts: "2026-12-03T17:00:00.000Z" } });
    expect(await abschlussRepository.istGeschlossen(MONAT_ZU)).toBe(true);
    const { zuordnung } = await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 4800,
      von: "2026-11-05", bis: "2026-11-30", akteur: "LN-Management",
      baustellen: ["B01 Mainz"],
    });
    expect(zuordnung[KASTEN_NOV]).toMatchObject({ nr: NR, bestaetigt: true, nach_abschluss: [MONAT_ZU] });
  });

  it("TÉMOIN CONTRAIRE : mois ouvert, la même porte écrit — sans Vermerk", async () => {
    const { zuordnung } = await rechnungRepository.zeitraumZuordnen({
      keys: [KASTEN_NOV], nr: NR, betrag: 4800,
      von: "2026-11-05", bis: "2026-11-30", akteur: "LN-Management",
      baustellen: ["B01 Mainz"],
    });
    expect(zuordnung[KASTEN_NOV].nr).toBe(NR);
    expect(zuordnung[KASTEN_NOV].nach_abschluss).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ④ CE QUI RESTE À JOUER À L'ÉCRAN (phase D/F)
// ------------------------------------------------------------
describe("④ n°467 · ce que ce banc NE prouve pas, et qui le prouvera", () => {
  it("le client de ce dépôt n'appelle jamais la RPC : seul le staging peut dire ce que le serveur accepte", () => {
    // La seule mention du nom côté client est un COMMENTAIRE (« Miroir KV du
    // RPC rechnung_zeitraum_zuordnen ») : aucun `rpc(` ne la pousse. Le
    // chemin des tables ne se joue donc pas depuis ce banc, mais il est
    // ouvert au rôle `authenticated` — donc atteignable par PostgREST, sans
    // écran. La phase D/F du LAUF 4 doit pousser la fonction contre le
    // staging avec un mois clos et lire ce qu'elle répond.
    expect(KV).toMatch(/Miroir KV du RPC rechnung_zeitraum_zuordnen/);
    expect(KV).not.toMatch(/rpc\(\s*["']rechnung_zeitraum_zuordnen/);
    expect(SQL_L[488]).toContain("to authenticated, service_role;");
  });
});
