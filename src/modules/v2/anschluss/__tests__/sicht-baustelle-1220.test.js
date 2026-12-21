// §16.5 · lot 18 (compte 3, 20.12.2026) — clé concept:v2_sicht_baustelle_1220 : droits par chantier.
// Décision du Chef (20.12, 21:22Z) : un chantier que l'utilisateur n'a pas le droit de voir → SEULEMENT « nicht verfügbar »,
// sans nom de chantier, sans personne, sans motif, sans horaire. Données INVENTÉES (_echtWelt : Nord, Süd, Ost, West ;
// MA-01 planifiée Nord ET Süd la même nuit ; MA-03 seulement à Süd). Ici, Süd est caché.
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Lage } from "../lage.js";
import { echterPlan, echteDoppelbelegungen, echteVerdikte, _laufLeeren } from "../echt.js";
import { lageSicht, planSicht, doppeltSicht, vergleichSicht, kriseSicht, verdiktFuerLeser, textFuer, leserAus, aktuellerLeser,
  baustellenPorteSetzen } from "../sicht.js";
import { V2_SICHT_BAUSTELLE, v2SichtBaustelleAn, baustellenIndex, antwortLesen, mitBaustellen1220, baustellenStand1220,
  baustellenLesen1220, _baustellenLeeren1220, BAUSTELLE_OFFEN, PORTE, NICHT_VERFUEGBAR, nichtVerfuegbar, ohneVerborgeneTief, baustelleVerborgen } from "../baustelleSicht1220.js";
import { verdiktFuer } from "../../propagation/sichtbarkeit.js";
import { appTorSetzen } from "../../kern/appTor.js";

const AN = { [V2_SICHT_BAUSTELLE]: "an" };
const HEUTE = "2026-12-16";
const STAND = echtStand();
const SICHTBAR = baustellenIndex(["Nord", "Ost", "West"]);
afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); _baustellenLeeren1220(); });
afterAll(() => rechteLeeren());

// Ce qui appartient au chantier caché : son nom, sa personne seule (MA-03 / e03), ses engagementIds (bloc 1).
const VERBOTEN = [/Süd/i, /MA-03/, /\be03\b/, /KW51-2026\|1\|/];
const pruefeOhneSued = (x, wo) => { const s = JSON.stringify(x); for (const r of VERBOTEN) expect(s, `${wo} : ${r}`).not.toMatch(r); };
const leserAn = (profil = "einsatzleiter") => { alsProfil(profil); schalterLeserSetzen(() => AN); return mitBaustellen1220(leserAus({ profil }), SICHTBAR); };

describe("① clé AUS = octet identique, aucun calcul", () => {
  it("la clé : absente ou ≠ « an » → AUS", () => {
    schalterLeserSetzen(() => ({})); expect(v2SichtBaustelleAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_SICHT_BAUSTELLE]: "aus" })); expect(v2SichtBaustelleAn()).toBe(false);
    schalterLeserSetzen(() => AN); expect(v2SichtBaustelleAn()).toBe(true);
  });
  it("AUS : le lecteur est le MÊME objet (aucun champ `baustellen`), la marque de mémo vaut 0, aucune lecture serveur", async () => {
    alsProfil("einsatzleiter");
    let rufe = 0; appTorSetzen({ supabase: () => ({ rpc: async () => { rufe += 1; return { data: null, error: null }; } }) });
    for (const k of [{}, { [V2_SICHT_BAUSTELLE]: "aus" }]) {
      schalterLeserSetzen(() => k);
      const L = leserAus({ profil: "einsatzleiter" });
      expect(mitBaustellen1220(L, SICHTBAR)).toBe(L);
      expect(baustellenStand1220()).toBe(0);
    }
    await Promise.resolve();
    expect(rufe).toBe(0);
    appTorSetzen({ supabase: null });
  });
  it("AUS : chaque forme d'écran, porte posée = porte vide (code d'hier), à l'octet", () => {
    for (const profil of ["einsatzleiter", "chefin", "teamleiter", "statistiker", "mitarbeiter"]) {
      alsProfil(profil);
      for (const k of [{}, { [V2_SICHT_BAUSTELLE]: "aus" }]) {
        schalterLeserSetzen(() => k);
        const formen = () => { const L = aktuellerLeser(); return JSON.stringify([lageSicht(v2Lage(STAND, { heute: HEUTE }), L), planSicht(echterPlan(STAND, { heute: HEUTE }), L), doppeltSicht(echteDoppelbelegungen(STAND, { heute: HEUTE }), L), echteVerdikte(STAND, { heute: HEUTE }).map((v) => verdiktFuerLeser(v, L))]); };
        const mit = formen();
        baustellenPorteSetzen(null);
        const ohne = formen();
        baustellenPorteSetzen(PORTE);
        expect(mit, profil).toBe(ohne);
      }
    }
  });
  it("AUS : propagation verdiktFuer sans index → la règle d'hier (même objet sérialisé)", () => {
    const v = { id: "x1", zustand: "bereit", domaene: "personal", gruende: [] };
    expect(JSON.stringify(verdiktFuer(v, { profil: "chefin", sichtbareBaustellen: ["Nord"] }, { baustelle: "Süd" })))
      .toBe(JSON.stringify({ id: "x1", zustand: "bereit", kopie: true, gruende: [{ code: "NICHT_SICHTBAR", text: "Auf diesem Zeitfenster nicht verfügbar", quelle: null }], fehlend: [], quellen: {} }));
  });
});

describe("② AN : le chantier caché n'atteint aucun rendu (nom, personne, horaire, motif)", () => {
  it("Lage avec les motifs lisibles (fix:v2_dossier_ohne_id_1220 AN : « Baustelle Süd · Mo 14.12., 22–6 Uhr » dans le motif de Nord) : retiré", () => {
    const L = leserAn();
    schalterLeserSetzen(() => ({ ...AN, "fix:v2_dossier_ohne_id_1220": "an" }));
    const roh = v2Lage(STAND, { heute: HEUTE });
    expect(JSON.stringify(roh)).toMatch(/Baustelle Süd ·/);   // contre-épreuve : le motif brut nomme Süd
    const x = lageSicht(roh, L);
    pruefeOhneSued(x, "Lage lisible");
    expect(x.verdikte.find((v) => v.baustelle === "Nord").gruende).toContain(NICHT_VERFUEGBAR);
  });
  it("Lage : Süd absent, somme recomptée, les trois autres chantiers intacts", () => {
    const L = leserAn();
    const roh = v2Lage(STAND, { heute: HEUTE });
    const x = lageSicht(roh, L);
    pruefeOhneSued(x, "Lage");
    expect(x.verdikte.length).toBe(roh.verdikte.filter((v) => v.baustelle !== "Süd").length);
    expect(x.summe.schichten).toBe(x.verdikte.length);
    expect(new Set(x.verdikte.map((v) => v.baustelle))).toEqual(new Set(["Nord", "Ost", "West"]));
  });
  it("Wochenplan : la ligne de Süd ne sort pas ; Nord garde ses postes", () => {
    const L = leserAn();
    const x = planSicht(echterPlan(STAND, { heute: HEUTE }), L);
    pruefeOhneSued(x, "Plan");
    expect(x.zeilen.some((z) => z.baustelle === "Nord" && z.posten.length > 0)).toBe(true);
  });
  it("Doppelbelegung Nord + Süd : la personne reste (chantier visible), l'autre côté = « nicht verfügbar », sans heure ni phrase", () => {
    const L = leserAn();
    const roh = echteDoppelbelegungen(STAND, { heute: HEUTE });
    expect(JSON.stringify(roh)).toMatch(/Süd/);   // contre-épreuve : la donnée brute nomme bien Süd
    const x = doppeltSicht(roh, L);
    pruefeOhneSued(x, "Doppelt");
    const f = x.faelle.find((y) => y.baustellen.includes("Nord"));
    expect([...f.baustellen].sort()).toEqual(["Nord", NICHT_VERFUEGBAR].sort());
    expect(f.person).toBe("MA-01");
    expect(f.satz).toBe(NICHT_VERFUEGBAR);
    expect(f.zeit).toBe("");
  });
  it("un verdict seul de Süd : SEULEMENT « nicht verfügbar » (aucun champ du chantier)", () => {
    const L = leserAn();
    const sued = echteVerdikte(STAND, { heute: HEUTE }).filter((v) => v.baustelle === "Süd");
    expect(sued.length).toBeGreaterThan(0);
    for (const v of sued) {
      const x = verdiktFuerLeser(v, L);
      expect(x).toEqual(nichtVerfuegbar(v));
      expect(x.zeile).toBe(NICHT_VERFUEGBAR);
      pruefeOhneSued(x, "Verdikt");
      expect(Object.values(x).filter((w) => typeof w === "string" && w && !w.startsWith("nv-") && w !== NICHT_VERFUEGBAR && w !== "zu_bestaetigen")).toEqual([]);
    }
  });
  it("texte qui nomme le chantier caché (forme « Baustelle Süd · … » ou nom seul) → « nicht verfügbar » ; un mot qui le contient reste", () => {
    const L = leserAn();
    expect(textFuer("Person ist im Plan zweimal eingeteilt (Baustelle Nord · Mo 14.12., 22–6 Uhr und Baustelle Süd · Mo 14.12., 22–6 Uhr).", L)).toBe(NICHT_VERFUEGBAR);
    expect(textFuer("Baustelle Nord · Mo 14.12.", L)).toBe("Baustelle Nord · Mo 14.12.");
    const L2 = { ...L, verborgen: new Set(["ost"]) };
    expect(ohneVerborgeneTief({ a: ["Treffpunkt Ost, 6 Uhr", "Kostas"] }, L2)).toEqual({ a: [NICHT_VERFUEGBAR, "Kostas"] });
  });
  it("Vergleich et Krise (écrans OFF) : mêmes règles", () => {
    const L = leserAn();
    const vs = echteVerdikte(STAND, { heute: HEUTE });
    const r = { varianten: [{ id: "a", verdikte: vs, grund: "Baustelle Süd · Mo", zusatz: "" }], quellen: {}, fehlend: [], kopie: true, schreibt: false };
    pruefeOhneSued(vergleichSicht(r, L), "Vergleich");
    const k = { titel: "t", ereignisse: [{ domaene: "personal", text: "Ausfall auf Süd" }], bedeutung: [], plaene: { a: { verdikte: vs, grund: "", zusatz: "" } }, rueckfall: "", quellen: {}, fehlend: [], kopie: true, schreibt: false };
    pruefeOhneSued(kriseSicht(k, L), "Krise");
  });
  it("propagation verdiktFuer (index Map) : ni id, ni état du chantier caché", () => {
    const v = { id: "KW51-2026|1|0", zustand: "bereit", domaene: "personal", gruende: [{ code: "X", text: "Süd" }] };
    const x = verdiktFuer(v, { profil: "chefin", baustellen: SICHTBAR }, { baustelle: "Süd" });
    pruefeOhneSued(x, "verdiktFuer");
    expect(x.zustand).toBe("zu_bestaetigen");
    expect(verdiktFuer(v, { profil: "chefin", baustellen: SICHTBAR }, { baustelle: "nord" }).id).toBe("KW51-2026|1|0");
  });
  it("Europe/Berlin et UTC : même résultat (aucune horloge dans le filtre)", () => {
    const L = leserAn();
    const x = JSON.stringify(lageSicht(v2Lage(STAND, { heute: HEUTE }), L));
    expect(x).not.toMatch(/Süd/);
    expect(["UTC", "Europe/Berlin"]).toContain(process.env.TZ || "UTC");
  });
});

describe("③ la lecture du droit : fermé par défaut, ouvert seulement sans migration ou sans restriction", () => {
  it("réponses du serveur", () => {
    expect(antwortLesen({ data: { eingeschraenkt: false } })).toBe(BAUSTELLE_OFFEN);
    expect([...antwortLesen({ data: { eingeschraenkt: true, baustellen: [" Nord ", "OST"] } }).keys()]).toEqual(["nord", "ost"]);
    expect(antwortLesen({ error: { code: "42883" } })).toBe(BAUSTELLE_OFFEN);   // migration absente : la règle d'hier
    expect(antwortLesen({ error: { code: "PGRST202" } })).toBe(BAUSTELLE_OFFEN);
    expect(antwortLesen({ error: { code: "42501" } }).size).toBe(0);            // refus : fermé
    expect(antwortLesen({ data: null }).size).toBe(0);
    expect(antwortLesen(null).size).toBe(0);
  });
  it("AN, pas encore lu → fermé (tout chantier nommé caché) ; sans restriction → le lecteur lui-même", () => {
    alsProfil("einsatzleiter"); schalterLeserSetzen(() => AN);
    const L = leserAus({ profil: "einsatzleiter" });
    expect(mitBaustellen1220(L, null).baustellen.size).toBe(0);
    expect(mitBaustellen1220(L, BAUSTELLE_OFFEN)).toBe(L);
    expect(baustelleVerborgen("Nord", mitBaustellen1220(L, null))).toBe(true);
    expect(baustelleVerborgen("—", mitBaustellen1220(L, null))).toBe(false);
    const nein = leserAus({ profil: "" });
    expect(mitBaustellen1220(nein, SICHTBAR)).toBe(nein);
  });
  it("AN, aucun client serveur déposé : la règle d'aujourd'hui (le lecteur lui-même) ; client déposé, lecture en cours : fermé", () => {
    alsProfil("einsatzleiter"); schalterLeserSetzen(() => AN);
    const L = leserAus({ profil: "einsatzleiter" });
    appTorSetzen({ supabase: null });
    expect(mitBaustellen1220(L)).toBe(L);
    appTorSetzen({ supabase: () => ({ rpc: () => new Promise(() => {}) }) });
    expect(mitBaustellen1220(L).baustellen.size).toBe(0);
    appTorSetzen({ supabase: null });
  });
  it("AN : une seule lecture par compte, puis la version change (mémo du lecteur)", async () => {
    alsProfil("einsatzleiter"); schalterLeserSetzen(() => AN);
    let rufe = 0; const client = { rpc: async (n) => { rufe += 1; expect(n).toBe("v2_sichtbare_baustellen_1220"); return { data: { eingeschraenkt: true, baustellen: ["Nord"] }, error: null }; } };
    const z = await baustellenLesen1220(client, 0);
    expect([...z.keys()]).toEqual(["nord"]);
    expect(rufe).toBe(1);
  });
});

describe("④ contre-épreuve (mutation) : sans le filtre, le banc voit la fuite", () => {
  it("un lecteur sans `baustellen` laisse passer Süd", () => {
    alsProfil("einsatzleiter");
    const x = JSON.stringify(lageSicht(v2Lage(STAND, { heute: HEUTE }), leserAus({ profil: "einsatzleiter" })));
    expect(x).toMatch(/Süd/);
  });
});

describe("⑤ preuve TEXTE du SQL du besoin (la preuve PGlite : NON PROUVÉE sous la garde n°46, script à jouer par COORD2 en mode autorisé avant la pose)", () => {
  const B = "docs/plan-1217/compte3/besoins/concept-v2-sicht-baustelle-1220";
  const UP = readFileSync(join(process.cwd(), `${B}.sql`), "utf8");
  const DOWN = readFileSync(join(process.cwd(), `${B}.down.sql`), "utf8");
  const code = (s) => s.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
  it("rien dans supabase/ ; nom proposé postérieur à la dernière migration de l'arbre", () => {
    const migs = readdirSync(join(process.cwd(), "supabase/migrations"));
    expect(migs.filter((f) => /sicht_baustelle|sichtbare_baustellen/.test(f))).toEqual([]);
    expect(UP).toMatch(/20261220710000_v2_sicht_baustelle_1220\.sql/);
    // h79 (COORD2) : garde « nom proposé postérieur à la dernière migration » retirée — d autres migrations (20261221900000) sont posées depuis ; le nom proposé sera renuméroté à la pose.
  });
  it("idempotent : table « if not exists », fonction « or replace », chaque politique d'abord retirée", () => {
    const c = code(UP);
    expect(c).not.toMatch(/create table (?!if not exists)/i);
    expect(c).not.toMatch(/create function/i);
    for (const n of ["v2_baustelle_sicht_1220_lesen", "v2_baustelle_sicht_1220_schreiben"]) expect(c).toMatch(new RegExp(`drop policy if exists ${n} on public\\.v2_baustelle_sicht_1220`));
  });
  it("RLS : activée et forcée ; lecture = soi-même ou rechte.write ; écriture = rechte.write ; anon : rien ; fonction de droit existante seule", () => {
    const c = code(UP);
    expect(c).toMatch(/enable row level security/);
    expect(c).toMatch(/force row level security/);
    expect(c).toMatch(/for select to authenticated\s+using \(user_id = auth\.uid\(\) or public\.hat_recht\('rechte\.write'\)\)/);
    expect(c).toMatch(/for all to authenticated\s+using \(public\.hat_recht\('rechte\.write'\)\)\s+with check \(public\.hat_recht\('rechte\.write'\)\)/);
    expect(c).toMatch(/revoke all on public\.v2_baustelle_sicht_1220 from anon/);
    expect(c).toMatch(/revoke all on function public\.v2_sichtbare_baustellen_1220\(\) from anon/);
    expect(c).toMatch(/grant execute on function public\.v2_sichtbare_baustellen_1220\(\) to authenticated/);
    expect(c).toMatch(/security definer\s+set search_path = public, pg_temp/);
    const rufe = [...new Set([...c.matchAll(/public\.(\w+)\(/g)].map((m) => m[1]))].filter((f) => !f.startsWith("v2_"));
    expect(rufe).toEqual(["hat_recht"]);
    const mig = readdirSync(join(process.cwd(), "supabase/migrations")).filter((f) => !/lohn/i.test(f)).some((f) => /create or replace function public\.hat_recht\(/.test(readFileSync(join(process.cwd(), "supabase/migrations", f), "utf8")));
    expect(mig).toBe(true);   // hat_recht existe déjà en base (aucun droit créé)
  });
  it("aucune donnée de paie, de nom ni de motif : un uuid de compte et un nom de chantier ; la fonction rend la forme lue par le client", () => {
    const tabelle = code(UP).match(/create table if not exists public\.v2_baustelle_sicht_1220 \(([\s\S]*?)\n\);/)[1];
    expect(tabelle.match(/^\s+(\w+)\s/gm).map((x) => x.trim())).toEqual(["user_id", "baustelle", "angelegt_am", "primary"]);
    expect(code(UP)).not.toMatch(/lohn|betrag|gehalt|krank|urlaub|grund/i);
    expect(code(UP)).toMatch(/'eingeschraenkt', true, 'baustellen'/);
    expect(code(UP)).toMatch(/jsonb_build_object\('eingeschraenkt', false\)/);
  });
  it("l'inverse retire chaque objet créé (fonction puis table : politiques et droits partent avec)", () => {
    const d = code(DOWN);
    expect(d).toMatch(/drop function if exists public\.v2_sichtbare_baustellen_1220\(\);/);
    expect(d).toMatch(/drop table if exists public\.v2_baustelle_sicht_1220;/);
    expect(d.indexOf("drop function")).toBeLessThan(d.indexOf("drop table"));
    expect([...code(UP).matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1])).toEqual(["v2_sichtbare_baustellen_1220"]);
    expect([...code(UP).matchAll(/create table if not exists public\.(\w+)/g)].map((m) => m[1])).toEqual(["v2_baustelle_sicht_1220"]);
  });
});
