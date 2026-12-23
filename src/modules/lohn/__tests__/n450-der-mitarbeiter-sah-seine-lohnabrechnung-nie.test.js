// ============================================================
//  n°450 (24.09.2026) — LE SALARIÉ NE VOYAIT JAMAIS SA FICHE DE PAIE.
//
//  MESURE, campagne BE, ancre `mitarbeiter-lohnabrechnung`, lue dans le
//  staging par la porte SQL (aucun écran) :
//    · `state:lohn` = [{"id":"y17px97","maId":"m01","name":"M01 Jonas Weber",
//       "monat":"2026-10","fname":"BE-LOHN4-M01-Probe-2026-10.pdf", …}]
//    · `app:stammdaten` → la fiche du joueur porte l'id « m01 »
//    · l'écran du Mitarbeiter affiche pourtant « Noch keine Lohnabrechnungen
//      abgelegt — die Disposition stellt sie hier bereit. »
//  Le filtre de l'écran et le dépôt sont justes des deux côtés ; ce qui manque
//  est la LECTURE : `app_state_lesbar` exige `authorize('lohn.select')` dès que
//  `app_state_ist_lohn(key)` est vrai, et cette règle est
//  `grundschluessel like 'state:lohn%'`. Un compte `mitarbeiter` ne l'a pas :
//  il reçoit zéro ligne, et l'écran prend le vide pour une absence.
//
//  CONSÉQUENCE : depuis la fermeture de la paie (12.09), AUCUN salarié ne peut
//  voir sa fiche de paie, et l'app lui dit qu'il n'y en a pas.
//
//  CE BANC TIENT TROIS CHOSES :
//    ① la migration est ÉTROITE — aucun paramètre, départ de `auth.uid()`,
//       filtre sur la fiche du compte, cinq champs, exécution retirée à
//       `public` et `anon` puis donnée aux seuls comptes connectés ;
//    ② le REPLI — tant que la fonction n'est pas posée (ou en démonstration,
//       ou sans serveur), l'écran garde exactement le comportement d'hier ;
//    ③ l'écran lit par cette porte, et plus par le magasin de la maison.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const SQL = lire("supabase/migrations/20260924100000_jeder_sieht_seine_eigene_lohnabrechnung.sql");

// `vi.mock` est HISSÉ au-dessus des déclarations du fichier : l'état partagé
// doit donc naître par `vi.hoisted`, sinon le mock lit une variable qui
// n'existe pas encore (mesuré : « ReferenceError: ZUSTAND is not defined »).
const { LADEN, ZUSTAND } = vi.hoisted(() => ({
  LADEN: { data: null, error: null, appels: 0 },
  ZUSTAND: { demo: false, global: false, team: true },
}));
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    get DEMO() { return ZUSTAND.demo; },
    istGlobalDemo: () => ZUSTAND.global,
    istTeamModus: () => ZUSTAND.team };
});
vi.mock("../../../supabase.js", () => ({
  supabase: { rpc: async () => { LADEN.appels += 1; return { data: LADEN.data, error: LADEN.error }; } },
}));
const APP = lire("src/legacy/App.jsx");

describe("① la migration est une porte ÉTROITE, pas une ouverture", () => {
  it("la fonction ne prend AUCUN paramètre : on ne peut pas demander la paie d'un autre", () => {
    expect(SQL).toContain("create or replace function public.meine_lohnabrechnungen()");
    expect(SQL).not.toMatch(/meine_lohnabrechnungen\s*\(\s*p_/);
  });
  it("elle part de auth.uid() et se referme sur la fiche de CE compte", () => {
    expect(SQL).toContain("public.eigene_mitarbeiter_id()");
    expect(SQL).toContain("if v_ma is null then return; end if;");
    expect(SQL).toContain("select m.source_key into v_key");
    expect(SQL).toContain("where e->>'maId' = v_key");
  });
  it("elle est security definer AVEC son search_path — sinon c'est une porte ouverte", () => {
    expect(SQL).toContain("security definer");
    expect(SQL).toContain("set search_path to 'public', 'pg_temp'");
  });
  it("elle ne rend que les cinq champs du téléchargement — ni nom d'autrui, ni montant", () => {
    expect(SQL).toContain("returns table (id text, monat text, fname text, datei_id text, ts text)");
    expect(SQL).toContain("select e->>'id', e->>'monat', e->>'fname', e->>'fileId', e->>'ts'");
    expect(SQL).not.toMatch(/e->>'name'/);
  });
  it("l'exécution est RETIRÉE à public et anon, puis donnée aux seuls comptes connectés", () => {
    const iPublic = SQL.indexOf("revoke all on function public.meine_lohnabrechnungen() from public;");
    const iAnon = SQL.indexOf("revoke all on function public.meine_lohnabrechnungen() from anon;");
    const iGrant = SQL.indexOf("grant execute on function public.meine_lohnabrechnungen() to authenticated;");
    expect(iPublic).toBeGreaterThan(0);
    expect(iAnon).toBeGreaterThan(0);
    expect(iGrant).toBeGreaterThan(iPublic);
    expect(iGrant).toBeGreaterThan(iAnon);
  });
  it("elle lit le monde RÉEL, jamais celui d'une démonstration", () => {
    // Le COMMENTAIRE nomme `demo:state:lohn` pour dire qu'on ne le lit pas :
    // ce banc juge le CORPS, à partir de `as $$`.
    const koerper = SQL.slice(SQL.indexOf("as $$"));
    expect(koerper).toContain("where s.key = 'state:lohn'");
    expect(koerper).not.toContain("demo:");
  });
  it("un document illisible rend zéro ligne, il ne fait pas tomber l'écran du salarié", () => {
    expect(SQL).toContain("when others then return;");
  });
});

describe("② le repli : rien ne casse avant la migration", () => {
  beforeEach(() => { LADEN.data = null; LADEN.error = null; LADEN.appels = 0;
    ZUSTAND.demo = false; ZUSTAND.global = false; ZUSTAND.team = true; });
  afterEach(() => { vi.restoreAllMocks(); });

  const laden = async () => (await import("../meineAbrechnungen.js"));

  it("fonction absente (migration pas posée) : `null` — « je ne sais pas »", async () => {
    const { meineLohnabrechnungen } = await laden();
    LADEN.error = { code: "42883", message: "function public.meine_lohnabrechnungen() does not exist" };
    expect(await meineLohnabrechnungen()).toBeNull();
  });

  it("en démonstration, on n'interroge même pas le serveur : le monde réel n'y entre pas", async () => {
    const { meineLohnabrechnungen } = await laden();
    ZUSTAND.demo = true;
    expect(await meineLohnabrechnungen()).toBeNull();
    expect(LADEN.appels).toBe(0);
  });

  it("la fonction répond : ses lignes, remises dans la forme que l'écran lit déjà", async () => {
    const { meineLohnabrechnungen } = await laden();
    LADEN.data = [{ id: "y17px97", monat: "2026-10", fname: "BE-LOHN4-M01-Probe-2026-10.pdf",
      datei_id: "swzn31d", ts: "2026-10-07T08:00:14.013Z" }];
    expect(await meineLohnabrechnungen()).toEqual([{ id: "y17px97", monat: "2026-10",
      fname: "BE-LOHN4-M01-Probe-2026-10.pdf", fileId: "swzn31d", ts: "2026-10-07T08:00:14.013Z" }]);
  });

  it("`null` = le magasin fait foi · `[]` = il n'y en a vraiment aucun", async () => {
    const { abrechnungenAnzeigen } = await laden();
    const magazin = [{ id: "a", monat: "2026-09" }, { id: "b", monat: "2026-10" }];
    expect(abrechnungenAnzeigen(null, magazin).map((x) => x.id), "je ne sais pas : l'ancien chemin")
      .toEqual(["b", "a"]);
    expect(abrechnungenAnzeigen([], magazin), "je sais, et il n'y en a aucun").toEqual([]);
    expect(abrechnungenAnzeigen([{ id: "s", monat: "2026-10" }], magazin).map((x) => x.id))
      .toEqual(["s"]);
  });

  it("le tri reste celui de l'écran : le mois le plus récent d'abord", async () => {
    const { abrechnungenAnzeigen } = await laden();
    expect(abrechnungenAnzeigen([{ id: "x", monat: "2026-08" }, { id: "y", monat: "2026-12" },
      { id: "z", monat: "2026-10" }], []).map((x) => x.id)).toEqual(["y", "z", "x"]);
  });
});

describe("③ l'écran du Mitarbeiter lit par la porte étroite", () => {
  it("il demande ses bulletins au serveur et garde le magasin comme repli", () => {
    expect(APP).toContain('import { meineLohnabrechnungen, abrechnungenAnzeigen, abrechnungenUngelesen, ABRECHNUNGEN_UNGELESEN_TEXT } from "../modules/lohn/meineAbrechnungen.js";');
    expect(APP).toContain("const meine=abrechnungenAnzeigen(vomServer,lohn.filter(l=>l.maId===me.id));");
    expect(APP).toContain("meineLohnabrechnungen().then(r=>{if(lebt){setVomServer(r);setLohnGefragt(true);}})");
    // Le crochet vit AVANT le retour anticipé « Profil nicht gefunden » :
    // un crochet conditionnel casse l'ordre des rendus (react-hooks).
    //
    //  ANCRAGE RECALÉ (repose C10 `a0f15e83b0`) : C10 a mis ce retour dans un
    //  bloc — `if(!me){kontoOhneAkteMelden(…);return<Empty>…}` — et le texte
    //  d'un seul tenant n'existe plus. On s'ancre sur la part qui n'a PAS
    //  bougé, et on NE RELÂCHE PAS l'ordre : on le renforce, en vérifiant en
    //  plus que ce retour est bien ANTICIPÉ, c'est-à-dire le corps d'un
    //  `if(!me)` sur la même ligne. Sans cela, l'ordre ne voudrait rien dire.
    const iRetour = APP.indexOf('return<Empty>{tt("Profil nicht gefunden.")}</Empty>;');
    expect(iRetour, "le retour anticipé « Profil nicht gefunden » est toujours là").toBeGreaterThan(-1);
    const avant = APP.slice(0, iRetour);
    const iGarde = avant.lastIndexOf("if(!me)");
    expect(iGarde, "ce retour est gardé par `if(!me)`").toBeGreaterThan(-1);
    expect(avant.slice(iGarde), "la garde et le retour sont sur la même ligne — c'est un retour anticipé").not.toContain("\n");
    expect(APP.indexOf("const[vomServer,setVomServer]=useState(null);")).toBeLessThan(iRetour);
  });
  it("le message d'absence n'a pas changé — il ne devient vrai que par la migration", () => {
    expect(APP).toContain("Noch keine Lohnabrechnungen abgelegt");
  });
});
