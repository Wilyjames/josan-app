// ============================================================
//  PREUVES 1111 · M2.v18 — P096-04, BANC DE COMPORTEMENT.
//
//  CE FICHIER EST LE BANC DE A.l-supakv, PRIS TEL QUEL (CONSIGNE §4.1) :
//  origin/a/l-supakv-1111:src/__tests__/l-supakv-1111/046-1-teil-wettlauf-verwaltung-pglite.test.js
//  @8310ecf95. Rien n'y est changé — pas même un chemin d'import : ce dossier
//  a la même profondeur que le sien. Je ne le toucherai jamais pour le verdir.
//
//  POURQUOI JE L'AI PRIS. Mon premier banc de P096-04
//  (p096-04-erstschreiben-part-rueckfall.rouge.test.js, même dossier) affirme
//  le comportement juste en LISANT src/supabase.js. Le propriétaire a corrigé
//  la faute en DÉPLAÇANT la règle dans src/lib/kvEigen.js (`ganzStattTeil`,
//  `ganzNachRefus`) : mes deux assertions ① et ② y cherchent des textes qui
//  n'y sont plus, et restent rouges alors que la faute est réparée. Un banc de
//  preuve doit juger le COMPORTEMENT du rapport, pas le texte du code. Celui-ci
//  le fait, et il couvre LES DEUX voies du rapport en une fois :
//   · la course de `getViele` (la ligne naît entre la lecture des lignes et
//     celle des parts → la clé ne doit PAS rester marquée « lue en part ») ;
//   · la conséquence sur `set` (aucun 42501, aucune écriture par la part, la
//     pièce arrive au serveur, rien ne reste en attente ni refusé).
//  PGlite avec toutes les migrations, vraie RLS, vrai supabase.js, vrai
//  storage.js — la preuve de comportement que ma consigne demande.
//
//  Je garde mon banc de texte à côté, inchangé : il dit où la règle se
//  trouvait, et il tombera vert ou restera rouge selon l'endroit où le
//  propriétaire pose la garde. Ce banc-ci est celui qui juge.
//  Codes nus et verdict : docs/PREUVES-1111/096.md.
// ============================================================
// ROUGE VOULU : la Verwaltung, qui lit la ligne state:verwaltung ENTIÈRE, est marquée « lue en part » par une course au démarrage, et toute pièce qu'elle dépose est ensuite refusée (42501) — à verdir par la correction dans src/supabase.js (getViele l.288, eigenTeil l.210-215)
// ============================================================
//  PARCOURS 046 (11.11.2026) — Verwaltung · Dokumente : « Dokument gespeichert »
//  n'arrive jamais, le toast dit en français brut
//  « app_state_eigen : « maDokumente » ne reçoit pas d'entrée ici », et au
//  rechargement : « 1 Eingabe vom Server abgelehnt — Verwaltung — keine
//  Berechtigung ». Joué au navigateur sur le monde de banc local
//  (scripts/r33/boot-bank), deux sessions neuves sur deux : reproduit.
//
//  LA CHAÎNE (mesurée, requête par requête) :
//   1. démarrage : `getViele` lit `app_state?key=in.(state:verwaltung,…)` —
//      la ligne n'existe pas encore (base neuve, nouvelle clé) ;
//   2. en même temps, `standardTypenSicherstellen` (App.jsx l.4492 et
//      DokumenteTab) CRÉE la ligne par REST (201) ;
//   3. `getViele` demande ensuite la PART des clés absentes
//      (`app_state_eigen_viele_lesen`) : la ligne existe maintenant, la part
//      revient PLEINE → `eigenGelesen.merken` (supabase.js l.288) ;
//   4. pour toute la session, `set` écrit cette clé par
//      `app_state_eigen_schreiben` (l.353) — la projection d'un profil Dispo
//      n'y accepte pas `maDokumente` : 42501, la pièce part au « Papierkorb
//      dieses Geräts », et le Verlauf a pourtant noté « dokument_erfasst ».
//  Le profil Verwaltung LIT pourtant la ligne entière (verwaltung.daten_lesen)
//  et l'écrit par REST sans difficulté : aucun droit n'est en cause, seulement
//  un marquage posé sur une réponse périmée.
//
//  CE BANC rejoue l'étape 2 DE FAÇON DÉTERMINISTE : la ligne naît entre la
//  lecture des lignes et la lecture des parts (comme au navigateur). Vrai
//  supabase.js, vrai storage.js, PGlite avec TOUTES les migrations.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__p046Rest || (globalThis.__p046Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__p046Rest || (globalThis.__p046Rest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async meldungenVomTyp() { return []; } },
}));

const VW = "00000000-0000-4000-8000-0000000a0461";
const KEY = "state:verwaltung";
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const TYPEN = [{ id: "t-test", name: "Testschein", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] }];
const ls = new Map();

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'vera@p046.test')", [VW]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'vera@p046.test', 'disposition', 'verwaltung')", [VW]);
  await admin("delete from public.app_state where key = $1", [KEY]);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

async function geraet() {
  vi.resetModules();
  G.sub = VW;
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  const SB = await import("../../supabase.js");
  await ruhe();
  G.anmelden(VW);
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  return { S, SB };
}

describe("Parcours 046 · die Verwaltung bleibt nach dem Startwettlauf eine Leserin der GANZEN Zeile", () => {
  it("Vorbedingung : die Verwaltung liest und schreibt state:verwaltung ganz (REST), ohne Wettlauf", async () => {
    await admin("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [KEY, JSON.stringify({ dokumentTypen: TYPEN, maDokumente: [] })]);
    await G.reihe(async () => {});
    const z = await G.reihe(async () => {
      await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: VW, role: "authenticated" })]);
      await G.db.exec("set role authenticated");
      try { return (await G.db.query("select key from public.app_state where key = $1", [KEY])).rows; } finally { await G.db.exec("reset role"); }
    });
    expect(z, "verwaltung.daten_lesen : la ligne entière est lisible").toHaveLength(1);
    await admin("delete from public.app_state where key = $1", [KEY]);
  });

  it("die Zeile entsteht zwischen Zeilen- und Part-Lesung : danach landet ein Dokument trotzdem (kein 42501, keine Part-Schreibung)", async () => {
    const D = await geraet();
    // le semis (standardTypenSicherstellen) atterrit pendant la lecture groupée — juste avant la lecture des parts
    const echt = D.SB.supabase.rpc;
    let gesaet = false;
    D.SB.supabase.rpc = function (name, args) {
      if (name === "app_state_eigen_viele_lesen" && !gesaet && args && Array.isArray(args.p_keys) && args.p_keys.includes(KEY)) {
        gesaet = true;
        return { abortSignal() { return this; },
          then: (a, b) => admin("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify({ dokumentTypen: TYPEN, maDokumente: [] })])
            .then(() => echt.call(D.SB.supabase, name, args)).then(a, b) };
      }
      return echt.call(D.SB.supabase, name, args);
    };
    const gelesen = await D.S.sGetViele([KEY, "state:hinweise"], {});
    D.SB.supabase.rpc = echt;
    expect(gesaet, "la course a bien été rejouée").toBe(true);
    expect(gelesen[KEY] && gelesen[KEY].dokumentTypen, "la valeur lue porte le catalogue").toBeTruthy();

    const protokollAb = G.protokoll.length;
    const neu = { ...gelesen[KEY], maDokumente: [{ id: "d-p046", mitarbeiterId: "m-test", typId: "t-test", ausgestelltAm: "2025-01-01", ablaufAm: "2027-01-01", deletedAt: null }] };
    let fehler = null;
    try { await D.S.sSet(KEY, neu); } catch (e) { fehler = e; }
    await ruhe();
    const spaeter = G.protokoll.slice(protokollAb);
    const teilSchreib = spaeter.filter((x) => x.rpc === "app_state_eigen_schreiben");
    const abgelehnt = spaeter.filter((x) => x.status >= 400);
    const [z] = await admin("select value from public.app_state where key = $1", [KEY]);
    const amServer = JSON.parse(z.value).maDokumente || [];
    expect(abgelehnt.map((x) => `${x.rpc || x.tabelle} ${x.status} ${x.fehler || ""}`), "aucune réponse refusée").toEqual([]);
    expect(teilSchreib.length, "un profil qui lit la ligne entière n'écrit pas par la part").toBe(0);
    expect(fehler).toBeNull();
    expect(amServer.map((d) => d.id), "la pièce est au serveur").toContain("d-p046");
    expect(D.S.ausstehendeSchreibungen().filter((x) => String(x.key).endsWith(KEY)), "rien n'attend ni n'est rejeté").toEqual([]);
  }, 120000);
});
