// ============================================================================
//  Hotfix 19.11, correctif 2 — ui:fzteam_leer_klartext_1119, adossé à la VRAIE RPC team_fahrzeuge_lesen
//  (migration 20261113432740) en pglite. Verdict CTRL : équipe vide ⇒ la RPC rend woche = null AUSSI pour un
//  Teamleiter planifié mais seul dans son bloc (min(z2.tag) sur « aufgeloest cross join z2 » vide). Le texte
//  « Sie sind diese Woche in keinem Einsatz … » était donc faux pour lui. Ici : les deux cas réels
//  (TL seul dans son bloc, TL hors plan), réponse de la RPC → teamFahrzeugeLesen → l'écran monté
//  (TeamFahrzeugeAnsicht, chemin serveur ET chemin VorOrt), sous AUS et sous AN.
//  AUS = l'écran de la prod (90f504f2bb) mot pour mot. Décor : celui du banc u-app3-fzteam-1112. DONNÉES INVENTÉES.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import TeamFahrzeugeAnsicht from "../components/TeamFahrzeugeAnsicht.jsx";
import { teamFahrzeugeLesen } from "../teamFahrzeugeLesen.js";
import { fzteamLeerKlartextSetzen, FZTEAM_LEER, FZTEAM_HILFE } from "../../../lib/fzteamLeerKlartext.js";

const TL = "00000000-0000-4000-8000-0000f27e1001";        // planifié avec Ali et Zoe : équipe non vide (témoin)
const TL_ALLEIN = "00000000-0000-4000-8000-0000f27e1002"; // planifié, mais seul dans son bloc
const TL_HORS = "00000000-0000-4000-8000-0000f27e1003";   // dans la fiche, absent du plan

const heute = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const montag = (() => { const d = new Date(heute + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); })();
const tag = (status = "") => ["07:00-16:00", "", "", "", "", "", status];
const zeile = (name, maId, tage = [0, 1, 2, 3, 4]) => Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? ["SA", name, "", "", maId] : null));
const block = (titel, zeilen, status = "") => ({ a: titel, rn: "", t: Array(7).fill(titel), d: Array.from({ length: 7 }, () => tag(status)), p: zeilen, m: [] });
const WOCHE = { tag: "KWFZ", monday: montag + "T00:00:00.000Z", blocks: [
  block("BST-A", [zeile("P-Bank-Tom", "t-1"), zeile("P-Bank-Ali", "a-1"), zeile("P-Bank-Zoe", "")]),
  block("BST-B", [zeile("P-Bank-Bea", "b-1")]),
  block("BST-D", [zeile("P-Bank-Uwe", "u-1")]),   // Uwe, Teamleiter, seul sur BST-D
] };
const STAMM = { mitarbeiter: [{ id: "t-1", name: "P-Bank-Tom" }, { id: "a-1", name: "P-Bank-Ali" }, { id: "a-2", name: "P-Bank-Zoe" },
  { id: "b-1", name: "P-Bank-Bea" }, { id: "u-1", name: "P-Bank-Uwe" }, { id: "n-1", name: "P-Bank-Nie" }] };
const FUHRPARK = { fahrzeuge: [{ id: "F1", kennzeichen: "B-FZ-1", mitarbeiterId: "a-1", tuevBis: "2027-01-01" }], protokolle: [], fuehrerscheine: {} };

// L'écran de la prod pour une équipe vide, mot pour mot : rendu du TeamFahrzeuge.jsx de 90f504f2bb (relevé le 19.11).
const PROD_LEER = '<section class="sec" data-anker="team-fahrzeuge"><div class="sec-h"><span class="sec-t">FAHRZEUGE MEINES TEAMS (0)</span></div><div class="sec-b"><div class="hint">Kein Mitarbeiter im Team.</div></div></section>';
const FALSCH = "Sie sind diese Woche in keinem Einsatz des Wochenplans eingeteilt.";

let B;
beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'tl@fz.test'), ($2, 'uwe@fz.test'), ($3, 'nie@fz.test')", [TL, TL_ALLEIN, TL_HORS]);
  for (const [id, mail, ma, name] of [[TL, "tl", "t-1", "P-Bank-Tom"], [TL_ALLEIN, "uwe", "u-1", "P-Bank-Uwe"], [TL_HORS, "nie", "n-1", "P-Bank-Nie"]])
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, 'dispo', 'teamleiter', $3, $4)", [id, mail + "@fz.test", ma, name]);
  for (const [k, v] of Object.entries({ "plan:week:KWFZ": WOCHE, "app:stammdaten": STAMM, "state:fuhrpark": FUHRPARK }))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  await q("insert into public.app_config (key, value) values ('read_from', '{\"fuhrpark:team_sicht\":\"ein\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  const lesen = async (sub) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return (await q("select public.team_fahrzeuge_lesen() as r"))[0].r; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  B = { db, lesen };
}, 600000);
afterAll(async () => { if (B) await B.db.close(); });
afterEach(() => { fzteamLeerKlartextSetzen(null); delete globalThis.window; });

// Le chemin serveur monté tel quel : la réponse de la RPC passe par teamFahrzeugeLesen, puis AusDemServer la lit dans le cache.
async function ecranServer(sub) {
  const rpc = await B.lesen(sub);
  const d = await teamFahrzeugeLesen(async () => ({ rpc: async () => ({ data: rpc, error: null }) }));
  const qc = new QueryClient();
  qc.setQueryData(["fuhrpark", "team"], d);
  globalThis.window = { storage: {} };   // istTeamModus() : le chemin AusDemServer
  try { return { rpc, html: renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(TeamFahrzeugeAnsicht, { data: {}, account: null }))) }; }
  finally { delete globalThis.window; }
}
// Le chemin VorOrt (hors serveur) : la semaine du client (teamDerWoche), woche jamais passé.
const WOCHE_CLIENT = { tag: "KWFZ", monday: montag, blocks: [
  { titles: Array(7).fill("BST-A"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-16:00" })), pers: [["P-Bank-Tom", "t-1"], ["P-Bank-Ali", "a-1"]].map(([g, m]) => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "SA", gemeldet: g, maId: m })) })) },
  { titles: Array(7).fill("BST-D"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-16:00" })), pers: [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "SA", gemeldet: "P-Bank-Uwe", maId: "u-1" })) }] },
] };
const ecranVorOrt = (maId) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(TeamFahrzeugeAnsicht, { data: { weeks: [WOCHE_CLIENT], stammdaten: STAMM }, account: { mitarbeiter_id: maId } })));

describe("ui:fzteam_leer_klartext_1119 · correctif 2, sur la vraie RPC", () => {
  it("la RPC : TL seul dans son bloc et TL hors plan rendent la MÊME réponse (woche null, grund null, team [])", async () => {
    const allein = await B.lesen(TL_ALLEIN), hors = await B.lesen(TL_HORS), temoin = await B.lesen(TL);
    expect(temoin.woche).toBe("KWFZ");
    expect(temoin.team.map((x) => x.id)).toEqual(["a-1", "a-2"]);
    for (const r of [allein, hors]) {
      expect(r.woche).toBeNull();
      expect(r.grund ?? null).toBeNull();
      expect(r.team).toEqual([]);
    }
    expect(allein).toEqual(hors);   // le client ne peut pas les distinguer : un seul texte, vrai pour les deux
  });

  it("AUS : l'écran de la prod mot pour mot, pour les deux cas", async () => {
    fzteamLeerKlartextSetzen(false);
    for (const sub of [TL_ALLEIN, TL_HORS]) expect((await ecranServer(sub)).html).toBe(PROD_LEER);
  });

  it("AN : les deux cas lisent « kein weiterer Mitarbeiter mit Ihnen », jamais « in keinem Einsatz »", async () => {
    fzteamLeerKlartextSetzen(true);
    for (const sub of [TL_ALLEIN, TL_HORS]) {
      const { html } = await ecranServer(sub);
      expect(html).toContain('data-motiv="kein_kollege"');
      expect(html).toContain(FZTEAM_LEER.kein_kollege);
      expect(html).toContain(FZTEAM_HILFE);
      expect(html).not.toContain(FALSCH);
      expect(html).not.toContain("Kein Mitarbeiter im Team.");
    }
  });

  it("AN, témoin : le Teamleiter avec équipe garde son tableau, sans motif", async () => {
    fzteamLeerKlartextSetzen(true);
    const { html } = await ecranServer(TL);
    expect(html).toContain("P-Bank-Ali");
    expect(html).not.toContain("team-fahrzeuge-leer");
  });

  it("VorOrt (hors serveur) : TL seul → AUS = la prod, AN = le même texte vrai ; sans akte → keine_akte", () => {
    fzteamLeerKlartextSetzen(false);
    expect(ecranVorOrt("u-1")).toBe(PROD_LEER);
    fzteamLeerKlartextSetzen(true);
    const h = ecranVorOrt("u-1");
    expect(h).toContain('data-motiv="kein_kollege"');
    expect(h).not.toContain(FALSCH);
    expect(ecranVorOrt("x-9")).toContain('data-motiv="keine_akte"');
    expect(ecranVorOrt("t-1")).toContain("P-Bank-Ali");
  });
});
