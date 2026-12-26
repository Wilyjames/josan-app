// ============================================================
//  Z1 · HF1 · 13.12.2026 — TABLEAU C, LIGNE 13 : le Soll « fixé sur la page Regler, par boucle » — aussi pour les
//  objectifs de profil (ch. 11) et pour les huit conditions (bedingung:).
//   ① la migration 20261213736100 : additive (aucune table existante touchée, rien effacé) ; RLS ; inverse sans effacement
//   ② les portes : clé du Regler éteinte → 55000 ; hors Leitung → 42501 ; valeur fausse → 22023 ; Soll posé, relu,
//      journalisé ; « Zurück zum Startwert » = aktiv false (la ligne reste) ; inverse : portes fermées, lignes intactes
//   ③ la condition : bedingung:<clé> par la porte d'hier zwilling_leitstand_soll_setzen, relue par zwilling_soll_lesen
//   ④ l'écran (SSR) : clé AUS jamais monté ; ON : 15 profils, leurs objectifs « Startwert Kap. 11 », 8 conditions ;
//      la Leitung a une saisie (texte, ni <select> ni date) ; les autres lisent ; un Soll posé se lit « von der Leitung »
//   ⑤ le Soll AGIT : matrice (objectif dans son Soll → « erreicht ») ; poids des profils (une condition ne pèse que ce
//      qu'elle bloque au-delà du Soll admis) ; clé AUS : rien ne change
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import SollZiele from "../eineSeite/SollZiele.jsx";
import { faelleLesen, stundenLesen, bedingungEinheit, sollZielePorten } from "../eineSeite/sollZiele.js";
import { profilSollKarte, bedingungSollKarte, profilZielStand } from "../eineSeite/sollZieleRein.js";
import { reglerZielZeile } from "../conceptReste/reglerZiele.js";
import { profilSollAusGesamt } from "../leitstand/kette.js";
import { TORE } from "../eineSeite/eineSeite.js";
import { vi } from "vitest";
const rpcSpion = vi.hoisted(() => ({ fn: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpcSpion.fn(...a) } }));

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261213736100_zwilling_profilziel_soll.sql");
const INV = lies("supabase/rollback/20261213736100_zwilling_profilziel_soll_inverse.sql");
const SCHALTER = "zwilling:regler_eine_seite_1213";
const an = (o = {}) => { schalterLeserSetzen(() => o); _readFromFuerBank(o); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

describe("① la migration", () => {
  it("additive : une table neuve, aucune table existante touchée, rien effacé ; RLS ; inverse sans effacement", () => {
    const ohneKommentar = MIG.replace(/--.*$/gm, "");
    expect(ohneKommentar).not.toMatch(/\bdelete\s+from\b|\bdrop\s+(table|column)\b|\balter\s+table\s+(?!public\.zwilling_profilziel_soll\b)/i);
    expect(ohneKommentar).toMatch(/create table if not exists public\.zwilling_profilziel_soll/);
    expect(ohneKommentar).toMatch(/enable row level security/);
    expect(ohneKommentar).toMatch(/revoke all on table public\.zwilling_profilziel_soll from public, anon, authenticated/);
    const inv = INV.replace(/--.*$/gm, "");
    expect(inv).not.toMatch(/drop\s+table|delete\s+from|truncate/i);
    expect(inv).toMatch(/drop function if exists public\.zwilling_profilziel_soll_setzen/);
  });
});

describe("②③ les portes (PGlite, arbre entier)", () => {
  let W;
  const sub = (k) => KONTEN[k].sub;
  const q = async (sql, p) => (await W.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await W.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await W.exec("commit");
      return r;
    } catch (e) { await W.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  // 23.12.2026 (20261223150300) : la base porte des valeurs de départ (« Empfehlung der App »). L'essai part d'une table vide ; qu'elles ne sont que des
  // valeurs de départ (standard, sans personne) est vérifié d'abord.
  let START = [];
  beforeAll(async () => {
    W = await weltAufbauen(); START = (await q("select to_jsonb(s) z from public.zwilling_profilziel_soll s")).map((r) => r.z);
    await W.exec("set session_replication_role = replica; delete from public.zwilling_profilziel_soll; delete from public.zwilling_regler_verlauf where ziel like 'profilziel:%'; set session_replication_role = origin");
  }, 600000);
  afterAll(async () => { if (W) await W.close(); });

  it("les valeurs de départ de la base : 0 partout, posées par personne (LN : 21 Tage, gemessen, 20261224018300)", () => {
    expect(START.length).toBeGreaterThan(0);
    for (const z of START) expect([z.profil, z.ziel, Number(z.wert), z.aktiv, z.geaendert_von]).toEqual([z.profil, z.ziel, z.ziel === "ln_3t" ? 21 : 0, true, null]);
  });

  it("② clé du Regler éteinte : 55000 ; hors Leitung : 42501 ; valeur fausse : 22023", async () => {
    await ohne("zwilling:regler_1213");
    expect(await als("chefin", "select public.zwilling_profilziel_soll_lesen() r")).toBe("55000");
    await schalter({ "zwilling:regler_1213": "an" });
    expect(await als("lohn", "select public.zwilling_profilziel_soll_setzen('lohn', 'au_3t', 1) r")).toBe("42501");
    expect(await als("chefin", "select public.zwilling_profilziel_soll_setzen('lohn', 'au_3t', 1000) r")).toBe("22023");
    expect(await als("chefin", "select public.zwilling_profilziel_soll_setzen('Lohn!', 'au_3t', 1) r")).toBe("22023");
    expect(await als("chefin", "select public.zwilling_profilziel_soll_setzen('lohn', 'au_3t', -1) r")).toBe("22023");
    expect(await als("lohn", "select public.zwilling_profilziel_soll_lesen() r")).toMatchObject({ soll: [], darf_regeln: false });
  });

  it("② posé, relu, journalisé ; « Zurück zum Startwert » = aktiv false, la ligne reste ; inverse : portes fermées, lignes intactes", async () => {
    await schalter({ "zwilling:regler_1213": "an" });
    expect(await als("chefin", "select public.zwilling_profilziel_soll_setzen('lohn', 'au_3t', 2) r")).toMatchObject({ profil: "lohn", ziel: "au_3t", wert: 2 });
    expect(await als("master", "select public.zwilling_profilziel_soll_setzen('lnb', 'ln_3t', 0) r")).toMatchObject({ wert: 0 });
    const l = await als("lohn", "select public.zwilling_profilziel_soll_lesen() r");
    expect(l.soll.map((s) => `${s.profil}:${s.ziel}=${s.wert}`)).toEqual(["lnb:ln_3t=0", "lohn:au_3t=2"]);
    expect(l.darf_regeln).toBe(false);
    expect(await als("chefin", "select public.zwilling_profilziel_soll_lesen() r")).toMatchObject({ darf_regeln: true });
    expect(await als("chefin", "select public.zwilling_profilziel_soll_setzen('lohn', 'au_3t', null) r")).toMatchObject({ wert: null, vorher: 2 });
    expect((await als("lohn", "select public.zwilling_profilziel_soll_lesen() r")).soll.map((s) => s.ziel)).toEqual(["ln_3t"]);
    expect(await q("select profil, ziel, aktiv from public.zwilling_profilziel_soll order by profil")).toEqual([
      { profil: "lnb", ziel: "ln_3t", aktiv: true }, { profil: "lohn", ziel: "au_3t", aktiv: false }]);
    const j = await q("select ziel, nachher from public.zwilling_regler_verlauf where ziel like 'profilziel:%' order by id");
    expect(j.map((x) => x.ziel)).toEqual(["profilziel:lohn:au_3t", "profilziel:lnb:ln_3t", "profilziel:lohn:au_3t"]);
    expect(j[2].nachher).toBeNull();
    // aucun accès direct à la table
    expect(await als("chefin", "select count(*) r from public.zwilling_profilziel_soll")).toBe("42501");
    // inverse : portes fermées, lignes intactes ; puis la migration se rejoue
    await W.exec(INV);
    expect(await als("chefin", "select public.zwilling_profilziel_soll_lesen() r")).toBe("42883");
    expect((await q("select count(*)::int n from public.zwilling_profilziel_soll"))[0].n).toBe(2);
    await W.exec(MIG);
    expect((await als("chefin", "select public.zwilling_profilziel_soll_lesen() r")).soll).toHaveLength(1);
  });

  it("③ condition : bedingung:<clé> par la porte d'hier, relu par zwilling_soll_lesen", async () => {
    await schalter({ "zwilling:leitstand_voll_1213": "an", "zwilling:stundenkette_1213": "an" });
    expect(await als("chefin", "select public.zwilling_leitstand_soll_setzen('bedingung:material', 'ersetzen', 4, 'stunden', null) r")).toMatchObject({ ziel: "bedingung:material", wert: 4 });
    expect(await als("chefin", "select public.zwilling_leitstand_soll_setzen('bedingung:kraftstoff', 'ersetzen', 3, 'faelle', null) r")).toMatchObject({ wert: 3 });
    expect(await als("lohn", "select public.zwilling_leitstand_soll_setzen('bedingung:material', 'ersetzen', 4, 'stunden', null) r")).toBe("42501");
    const k = bedingungSollKarte(await als("lohn", "select public.zwilling_soll_lesen() r"));
    expect(k).toMatchObject({ material: { wert: 4, einheit: "stunden" }, kraftstoff: { wert: 3, einheit: "faelle" } });
    await als("chefin", "select public.zwilling_leitstand_soll_setzen('bedingung:material', 'zuruecksetzen', null, null, null) r");
    expect(bedingungSollKarte(await als("lohn", "select public.zwilling_soll_lesen() r")).material).toBeUndefined();
  });
});

describe("④ l'écran", () => {
  const leer = { profil: { soll: [], darf_regeln: true }, bedingung: { soll: [] } };
  it("saisies pures : entiers 0–999 pour les cas, heures à une décimale ; unité Kraftstoff = Fälle", () => {
    expect([faelleLesen("0"), faelleLesen("12"), faelleLesen("1000"), faelleLesen("1,5"), faelleLesen("")]).toEqual([0, 12, null, null, null]);
    expect([stundenLesen("7,5"), stundenLesen("40"), stundenLesen("7,55"), stundenLesen("x")]).toEqual([7.5, 40, null, null]);
    expect([bedingungEinheit("kraftstoff"), bedingungEinheit("material"), bedingungEinheit("system")]).toEqual(["faelle", "stunden", "faelle"]);
  });
  it("la Leitung : 15 profils, objectifs « Startwert Kap. 11 », 8 conditions, saisie texte ; ni <select> ni date", () => {
    const html = renderToStaticMarkup(<SollZiele daten={{ darf_regeln: true }} start={leer} />);
    expect(html).toContain("Soll je Regelkreis");
    expect((html.match(/data-sz-profil=/g) || []).length).toBe(15);
    expect((html.match(/data-sz-bedingung=/g) || []).length).toBe(8);
    expect(html).toContain("Startwert");   // ULTRA HOTFIX 14.12 : « Startwert » à l'écran, sans le jargon « Kap. 11 » (la valeur interne herkunft reste)
    expect(html).not.toMatch(/Kap\. ?11|Kapitel 11/);
    expect(html).toContain("kein offener Fall");
    expect(html).toContain("keine blockierte Stunde");
    expect((html.match(/data-geste="soll-ziel-speichern"/g) || []).length).toBeGreaterThanOrEqual(11);
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("les autres lisent : aucune saisie ; un Soll posé se lit « von der Leitung »", () => {
    const start = { profil: { soll: [{ profil: "chefin", ziel: "lv_takt", wert: 2 }], darf_regeln: false },
      bedingung: { soll: [{ ziel: "bedingung:material", wert: 4, einheit: "stunden" }] } };
    const html = renderToStaticMarkup(<SollZiele daten={{ darf_regeln: false }} start={start} />);
    expect(html).not.toContain("<input");
    expect(html).toContain("Einstellen kann nur die Leitung");
    expect(html).toMatch(/data-sz-ziel="lv_takt" data-herkunft="leitung"/);
    expect(html).toContain("höchstens 2 offene Fälle");
    expect(html).toMatch(/data-sz-bedingung="material" data-herkunft="leitung"/);
    expect(html).toContain("höchstens 4 h blockiert je Woche");
    expect(html).toContain("von der Leitung");
  });
  it("les portes : l'objectif va à zwilling_profilziel_soll_setzen, la condition à zwilling_leitstand_soll_setzen (unité juste)", async () => {
    const appels = [];
    const P = sollZielePorten(async (n, a) => { appels.push([n, a]); return { ok: true }; });
    await P.profilSetzen({ profil: "lohn", ziel: "au_3t", wert: 1 });
    await P.bedingungSetzen({ key: "kraftstoff", wert: 2 });
    await P.bedingungSetzen({ key: "material", wert: null });
    expect(appels[0]).toEqual(["zwilling_profilziel_soll_setzen", { p_profil: "lohn", p_ziel: "au_3t", p_wert: 1 }]);
    expect(appels[1]).toEqual(["zwilling_leitstand_soll_setzen", { p_ziel: "bedingung:kraftstoff", p_geste: "ersetzen", p_wert: 2, p_einheit: "faelle", p_abgeleitet: null }]);
    expect(appels[2][1]).toMatchObject({ p_ziel: "bedingung:material", p_geste: "zuruecksetzen" });
  });
});

describe("⑤ le Soll agit", () => {
  it("matrice : un objectif dans son Soll est « erreicht » ; au-delà « abweichung » ; sans Soll : d'hier", () => {
    expect([profilZielStand(2, { wert: 2 }), profilZielStand(3, { wert: 2 }), profilZielStand(0, null), profilZielStand(null, { wert: 1 })])
      .toEqual(["erreicht", "abweichung", "erreicht", null]);
    const kompass = { gelesen: true, aufgaben: [{ id: "a1", regel: "lv_alarm", anzahl: 2 }], stumm: [] };
    const hier = reglerZielZeile("chefin", { kompass });
    expect(hier.ziele.find((z) => z.id === "lv_takt")).toMatchObject({ stand: "abweichung", herkunft: "Startwert Kap. 11" });
    const soll = profilSollKarte({ soll: [{ profil: "chefin", ziel: "lv_takt", wert: 2 }] });
    const jetzt = reglerZielZeile("chefin", { kompass, soll });
    expect(jetzt.ziele.find((z) => z.id === "lv_takt")).toMatchObject({ stand: "erreicht", herkunft: "Leitung", soll: 2 });
    expect(jetzt.ziele.find((z) => z.id === "entscheidung_2t")).toMatchObject({ herkunft: "Startwert Kap. 11", soll: 0 });
  });
  it("poids des profils : une condition dans son Soll ne pèse plus ; au-delà, seulement l'excédent ; clé AUS : d'hier", () => {
    const kette = { luecke: 20, glieder: [{ nr: 1, gemessen: true, wirksam: 100 }, { nr: 3, profil: "einsatzleiter", gemessen: true, wirksam: 90, verlust: 10 }] };
    const bed = [{ key: "material", profil: "material", stunden: 10, gemessen: true }, { key: "unterkunft", profil: "unterkunft", stunden: 10, gemessen: true }];
    const leitung = [{ ziel: "bedingung:material", wert: 10, einheit: "stunden" }, { ziel: "bedingung:unterkunft", wert: 5, einheit: "stunden" }];
    an({});
    const aus = profilSollAusGesamt(kette, {}, bed, { leitung });
    expect([aus.einsatzleiter.gewicht, aus.material.gewicht, aus.unterkunft.gewicht]).toEqual([0.333, 0.333, 0.333]);
    an({ [SCHALTER]: "an" });
    const ein = profilSollAusGesamt(kette, {}, bed, { leitung });
    expect(ein.material).toMatchObject({ blockiert_h: 10, blockiert_soll_h: 10, blockiert_soll_quelle: "leitung", gewicht: 0 });
    expect(ein.unterkunft).toMatchObject({ blockiert_soll_h: 5, gewicht: 0.333 });
    expect(ein.einsatzleiter.gewicht).toBe(0.667);
    expect(profilSollAusGesamt(kette, {}, bed)).toEqual(aus);   // sans lecture du Soll : d'hier
  });
});

describe("⑥ console vide (demande Z1) : Verteilung éteinte → la lecture des Träger ne part pas", () => {
  it("clé zwilling:katalog_verteilung_1213 éteinte : 55000 sans appel ; allumée : la porte est appelée", async () => {
    const spion = vi.fn(async () => ({ data: { profile: [], konten: [] }, error: null }));
    rpcSpion.fn = spion;
    an({});
    expect(await TORE.tLesen()).toEqual({ fehler: true, code: "55000" });
    expect(spion).not.toHaveBeenCalled();
    an({ "zwilling:katalog_verteilung_1213": "an" });
    expect(await TORE.tLesen()).toEqual({ profile: [], konten: [] });
    expect(spion).toHaveBeenCalledWith("zwilling_traeger_lesen", {});
  });
});
