// ============================================================
//  18.11.2026 · HF-GLOCKE-ZIEL (R9 M6, staging, 390) — côté MA, un clic sur la cloche d'un groupe Team ou d'« Alle »
//  ouvrait « Heute » : le ziel posé par le serveur (team_gruppe_glocke_nach / team_alle_glocke_nach) n'avait pas de
//  « tab », et le routeur de la cloche MA (maZiel.js, maZielTab) retombe sur « heute ». L'onglet Team du MA = « chat ».
//  Le banc :
//   ① PGlite : avec 20261118130000, la cloche tgn:/tan: porte ziel.tab = "chat" (et garde dispoTeam / team / nachricht) ;
//      le routeur MA, lu sur la ligne même, ouvre « chat », et la cible de départ ouvre LE groupe / le fil Alle.
//      Constat sans 130000 : pas de « tab » (le serveur seul).
//   ② reprise : seules les lignes tgn:/tan: au ziel sans « tab » le reçoivent ; rien d'autre ne bouge ; rejouable.
//   ③ client, pur : maZielTab rend « chat » pour une cloche de groupe même SANS tab (lignes d'avant la pose) ;
//      maTeamStart → { gruppe } / { alle } ; teamStartUnter({ alle }) → le fil Alle ; les autres cloches inchangées.
//   ④ câblage : la cloche MA (App.jsx onOpen) pose la cible de Team ; TeamMaB1 l'applique aussi quand Team est déjà ouvert.
//  Rouge sur fc695ab902 (HF-GLOCKE-AN), vert avec. Tout est INVENTÉ.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import * as MZ from "../../modules/notifications/maZiel.js";
import * as TZ from "../../modules/maTeamB1/teamZiel.js";

export const HOTFIX = "20261118130000_hotfix_team_glocke_ziel_tab.sql";
const id = (n) => KONTEN[n].sub;
const schalter = (db) => db.query(
  "insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  [JSON.stringify({ "glocke:team_gruppe": "an", "glocke:team_alle": "an" })]);
const zeilen = async (db, n) => (await db.query(
  "select quelle_id, ziel from public.notifications where empfaenger_id = $1 and typ = 'team_nachricht' order by quelle_id", [id(n)])).rows;
const maTab = (z) => (typeof MZ.maZielTab === "function" ? MZ.maZielTab(z) : null);
const maStart = (z) => (typeof MZ.maTeamStart === "function" ? MZ.maTeamStart(z) : undefined);

async function welt(ohne = []) {
  const db = await weltAufbauen({ ohne });
  await schalter(db);
  const rpc = (n, sql, p = []) => als(db, n, () => db.query(sql, p));
  const g = (await rpc("tom", "select public.team_gruppe_anlegen('Halle Nord', 'allgemein', $1) r", [[id("eva"), id("anna")]])).rows[0].r;
  await rpc("tom", "select public.team_gruppe_senden($1, 'grp-zl-0001', 'Hallo', false)", [g]);
  await rpc("ben", "select public.team_alle_senden('alle-zl-0001', 'Moin')");
  return { db, rpc, g };
}
const offen = [];
afterAll(async () => { for (const db of offen) await db.close(); });

describe("① la cloche de groupe / Alle mène le Mitarbeiter dans Team", () => {
  it("constat sans 130000 : le ziel n'a pas de « tab » (le serveur seul)", async () => {
    expect(migrationsListe()).toContain(HOTFIX);
    const { db } = await welt([HOTFIX]); offen.push(db);
    for (const z of await zeilen(db, "anna")) expect(z.ziel.tab, z.quelle_id).toBeUndefined();
  }, 600_000);

  it("avec 130000 : ziel.tab = chat ; le routeur MA ouvre Team ; la cible ouvre LE groupe / le fil Alle", async () => {
    const { db, g } = await welt(); offen.push(db);
    const z = Object.fromEntries((await zeilen(db, "anna")).map((x) => [x.quelle_id.split(":")[0], x.ziel]));
    expect(z.tgn).toEqual({ tab: "chat", dispoTeam: "g:" + g, team: { art: "gruppe", gruppeId: g }, nachricht: "grp-zl-0001" });
    expect(z.tan).toEqual({ tab: "chat", dispoTeam: "alle", team: { art: "alle" }, nachricht: "alle-zl-0001" });
    expect(maTab(z.tgn)).toBe("chat");
    expect(maTab(z.tan)).toBe("chat");
    expect(maStart(z.tgn)).toEqual({ gruppe: g });
    expect(maStart(z.tan)).toEqual({ alle: true });
  }, 600_000);
});

describe("② reprise des lignes déjà écrites", () => {
  it("seules les lignes tgn:/tan: au ziel sans « tab » le reçoivent ; rien d'autre ne bouge ; aucun DELETE ; rejouable", async () => {
    const { db } = await welt([HOTFIX]); offen.push(db);
    await db.query("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id, ziel) values ($1, 'anderes', 'info', 'X', 'tgn:fremd', '{\"view\":\"plan\"}')", [id("eva")]);
    const lies = async () => (await db.query("select id, quelle_id, an, ziel, gelesen_am, created_at, absender_id, titel, text from public.notifications order by id")).rows;
    const vor = await lies();
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + HOTFIX, "utf8")));
    const nach = await lies();
    expect(nach.map((r) => r.id)).toEqual(vor.map((r) => r.id));
    let reprises = 0;
    for (let i = 0; i < vor.length; i++) {
      const v = vor[i], n = nach[i];
      expect({ ...n, ziel: null }, v.quelle_id).toEqual({ ...v, ziel: null });
      const team = /^(tgn:[^:]+|tan:alle):konto:/.test(v.quelle_id || "") && v.ziel && !("tab" in v.ziel);
      if (team) reprises++;
      expect(n.ziel, v.quelle_id).toEqual(team ? { ...v.ziel, tab: "chat" } : v.ziel);
    }
    expect(reprises).toBeGreaterThanOrEqual(4);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + HOTFIX, "utf8")));
    expect(await lies()).toEqual(nach);
  }, 600_000);
});

describe("③ le client, pur", () => {
  it("maZielTab : une cloche de groupe SANS tab (d'avant la pose) ouvre Team ; les autres cloches ne changent pas", () => {
    expect(maTab({ dispoTeam: "g:x", team: { art: "gruppe", gruppeId: "x" }, nachricht: "n" })).toBe("chat");
    expect(maTab({ dispoTeam: "alle", team: { art: "alle" }, nachricht: "n" })).toBe("chat");
    expect(maTab({ tab: "plan" })).toBe("plan");
    expect(maTab({ weekTag: "2026-W46" })).toBe("plan");
    expect(maTab({ modal: "urlaub" })).toBe("antr");
    expect(maTab({ view: "msgs" })).toBe("heute");
  });
  it("maTeamStart / teamStartUnter : le groupe, le fil Alle, et rien pour une autre cloche", () => {
    expect(maStart({ team: { art: "gruppe", gruppeId: 42 } })).toEqual({ gruppe: "42" });
    expect(maStart({ team: { art: "alle" } })).toEqual({ alle: true });
    expect(maStart({ tab: "chat" })).toBeNull();
    expect(TZ.teamStartUnter({ gruppe: "g1" })).toEqual({ art: "gruppe", id: "g1" });
    expect(TZ.teamStartUnter({ alle: true })).toEqual({ art: "alle", id: null });
    expect(TZ.teamStartUnter({ brett: true })).toEqual({ art: "brett", id: null });
  });
});

describe("④ câblage", () => {
  const lies = (p) => fs.readFileSync(p, "utf8");
  it("App.jsx : la cloche MA pose la cible de Team ; TeamMaB1 l'applique aussi Team déjà ouvert (et ouvre Alle)", () => {
    const A = lies("src/legacy/App.jsx");
    expect(A).toContain('import { maZielTab, maTeamStart } from "../modules/notifications/maZiel.js";');
    expect(A).toContain("onOpen={(n)=>{const z=n&&n.ziel;if(!z)return;setTab(maZielTab(z));{const ts=maTeamStart(z);if(ts)setTeamZiel(ts);}");
    const T = lies("src/modules/maTeamB1/TeamMaB1.jsx");
    expect(T).toContain("useEffect(() => { if (startUnter) startUnterRef.current = startUnter; }, [startAbteilung]);");
    expect(T).toContain('if (u.art === "alle") { startUnterRef.current = null; standardOffen.current = true; setAnsicht("alle"); return; } startUnterRef.current = null; standardOffen.current = true; setUnter(u); setAnsicht("unter"); }, [startAbteilung]);');
  });
});
