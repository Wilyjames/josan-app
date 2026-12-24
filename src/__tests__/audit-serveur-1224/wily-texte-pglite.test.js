// ============================================================
//  SRV2 (24.12.2026) · 20261224008500_assistent_heisst_wily_1224 après 20261224007200 (PGlite, arbre entier, monde de banc) : l'assistant s'appelle Wily dans les textes du serveur.
//   ① plus un seul « Josan » pour l'assistant, sauf la liste de l'entreprise ; ② les trois cloches ; ③ un Ablauf déjà rangé : nom, pas et classe de
//      protection suivent, un texte réécrit à la main reste ; ④ droits, niveaux inchangés ; rejeu ; inverse à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
// 007200 (S5) : cloches et catalogues ; 008500 (SRV2) : le reste. Ensemble, plus un seul texte du serveur ne dit « Josan » pour l'assistant.
const MIG = `${lies("supabase/migrations/20261224007200_wily_name_1224.sql")}\n${lies("supabase/migrations/20261224008500_assistent_heisst_wily_1224.sql")}`;
const INV = `${lies("supabase/rollback/20261224008500_assistent_heisst_wily_1224_inverse.sql")}\n${lies("supabase/rollback/20261224007200_wily_name_1224_inverse.sql")}`;
/** Ce « Josan »-là est l'entreprise, pas l'assistant : il reste. */
const FIRMA = [/^Eigentum der Maßnahme setzen \(Josan \/ Fremdfirma/, /^Josan-Formular Übergabe\/Rückgabe unterschreiben$/, /chantier est de Josan ou d'une entreprise tierce/];
const SPALTEN = [["rechte_katalog", "label"], ["rechte_katalog", "erklaerung"], ["zwilling_katalog", "bildschirm"], ["zwilling_katalog", "eintrag"], ["zwilling_katalog", "ausloeser"], ["zwilling_katalog", "erklaerung"], ["zwilling_katalog", "heute"],
  ["jumeau_katalog_1216", "ablauf_name"], ["jumeau_katalog_1216", "titel"], ["zwilling_schutz_regler", "was"], ["tagesbericht_ablaeufe", "name"], ["tagesbericht_ablaeufe", "schritte"]];
const GLOCKEN = ["josan_relais_stellen", "josan_wachen_pruefen", "smart_dauerauftraege_vorbereiten"];
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const texte = async (wort) => { const l = []; for (const [t, s] of SPALTEN) for (const r of await q(`select ${s}::text v from public.${t} where ${s}::text ~ $1`, [wort])) l.push(r.v); return l; };
const bild = async () => { const b = {}; for (const t of ["rechte_katalog", "zwilling_katalog", "jumeau_katalog_1216", "zwilling_schutz_regler", "tagesbericht_ablaeufe"]) b[t] = (await q(`select to_jsonb(x)::text v from public.${t} x order by 1`)).map((r) => r.v);
  b.klassen = (await q("select art, element, kategorie, fingerabdruck from public.netz_schutz_klassen order by 1, 2")); b.fn = await q("select proname, md5(replace(pg_get_functiondef(oid), E'\\r', '')) m, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and proname = any($1) order by 1", [GLOCKEN]); return b; };
/** Ce que la garde du Netz tient pour vrai : la classe rangée, si l'empreinte du nom est la bonne, sinon rien. */
const schutz = async () => { await db.exec("begin"); await q("select public.netz_schutz_cache(false)"); const k = (e) => `coalesce(current_setting('josan.nsk_' || md5('${e}'), true), '')`;
  const r = (await q(`select ${k("ablauf:t_wily")} a, ${k("schritt:t_wily#1")} s, ${k("schritt:t_wily#2")} z`))[0]; await db.exec("commit"); return r; };
let vorher, klasseVor;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec("set session_replication_role = replica");
  const s1 = [{ nr: 1, funktion_id: "f1", titel: "Josan-Assistent: Person auf Schicht einplanen" }, { nr: 2, funktion_id: "f2", titel: "Josan, von Hand geschrieben" }];
  await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('t_wily', 'Einplanung über den Josan-Assistenten', $1::jsonb)", [JSON.stringify(s1)]);
  for (const [art, e, fp] of [["ablauf", "t_wily", "md5('Einplanung über den Josan-Assistenten')"], ["schritt", "t_wily#1", "md5('f1|Josan-Assistent: Person auf Schicht einplanen')"], ["schritt", "t_wily#2", "md5('veraltet')"]])
    await q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ($1, $2, 'geld', 'Probe', ${fp})`, [art, e]);
  await q("update public.app_config set value = value || '{\"netz:schutz_erweitert_1202\": \"an\"}'::jsonb where key = 'read_from'");
  vorher = await bild(); klasseVor = await schutz(); await db.exec(MIG);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224008500 : Wily", () => {
  it("① « Josan » ne reste que pour l'entreprise", async () => {
    const rest = (await texte("Josan")).filter((v) => !FIRMA.some((f) => f.test(v)) && !v.includes("von Hand geschrieben")); expect(rest).toEqual([]);
    expect((await texte("Josan")).length).toBeGreaterThan(3); expect((await texte("Wily")).length).toBeGreaterThan(50); expect(await texte("Josan-Assistent")).toEqual([]);
    expect((await q("select label, erklaerung from public.rechte_katalog where recht = 'ansicht.assistent'"))[0]).toEqual({ label: "Menü: Wily", erklaerung: "Sieht den Menüpunkt „Wily“ und kann die Seite öffnen." });
  });
  it("② aucune fonction du serveur n'écrit encore « Josan » pour l'assistant", async () => {
    const l = (await q("select proname n, prosrc s from pg_proc where pronamespace = 'public'::regnamespace and prosrc ~ 'Josan'")).filter((x) => /Josan/.test(x.s.replace(/--.*$/gm, "").replace(/Josan (Cockpit|GmbH)/g, ""))).map((x) => x.n); expect(l).toEqual([]);
    for (const [f, t] of [["josan_relais_stellen", "Frage von Wily, für eine andere Stelle"], ["josan_wachen_pruefen", "Wily erinnert dich"], ["smart_dauerauftraege_vorbereiten", "Wily hat etwas vorbereitet"]])
      expect((await q("select prosrc s from pg_proc where proname = $1", [f]))[0].s).toContain(`'${t}'`);
    expect(lies("src/lib/assistent/staffelstab.js")).toMatch(/TITEL: "Frage von (Josan|Wily), für eine andere Stelle"/);
  });
  it("③ un Ablauf déjà rangé garde sa protection ; un texte écrit à la main reste", async () => {
    const a = (await q("select name, schritte from public.tagesbericht_ablaeufe where id = 't_wily'"))[0]; expect(a.name).toBe("Einplanung über Wily"); expect(a.schritte.map((s) => s.titel)).toEqual(["Wily: Person auf Schicht einplanen", "Josan, von Hand geschrieben"]);
    expect(klasseVor).toEqual({ a: "geld", s: "geld", z: "" }); expect(await schutz()).toEqual(klasseVor);
    expect((await q("select fingerabdruck f from public.netz_schutz_klassen where element = 't_wily#2'"))[0].f).toBe((await q("select md5('veraltet') m"))[0].m);   // une classe périmée le reste
  });
  it("④ rejeu sans effet ; les droits des fonctions restent ; l'inverse rend tout à l'octet", async () => {
    const neu = await bild(); await db.exec(MIG); expect(await bild()).toEqual(neu); expect(neu.fn.map((x) => x.a)).toEqual(vorher.fn.map((x) => x.a));
    expect(neu.klassen.map((k) => [k.art, k.element, k.kategorie])).toEqual(vorher.klassen.map((k) => [k.art, k.element, k.kategorie]));
    await db.exec(INV); expect(await bild()).toEqual(vorher); await db.exec(INV); expect(await bild()).toEqual(vorher); await db.exec(MIG); expect(await bild()).toEqual(neu);
  });
});
