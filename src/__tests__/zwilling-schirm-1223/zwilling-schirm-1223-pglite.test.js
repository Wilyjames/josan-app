// ============================================================
//  Z5-SERVER (23.12.2026, compte 4) · 20261223200000 à 204000 — UNE lecture par écran du Zwilling (PGlite, arbre entier, semaine inventée + grand volume).
//   ① clé AUS : 55000 ; le Mitarbeiter et un visiteur : 42501 ; clé AUS, « Mein Zwilling » d'aujourd'hui répond comme clé AN (15 profils) ;
//   ② ce que les écrans reçoivent = ce que les fonctions d'aujourd'hui rendent (regler, ziele, kette, heute, stufen, stopp, zahlen, messungen), profil par profil ;
//   ③ les refus d'aujourd'hui restent, dits par leur nom, jamais un 0 ; ④ les ordres : le vrai nombre, tous les ids, sans la paie ; l'effet d'un niveau ; ⑤ les pages des décisions ;
//   ⑥ les chaînes : en cours seulement, avec leurs tâches, sous la RLS d'aujourd'hui ; ⑦ rien n'est écrit ; ⑧ le retour rend tout au caractère, puis la pose se rejoue ;
//   ⑩ l'id, la paie et les métiers des 705 Abläufe du catalogue ;
//   ⑨ les deux corps possibles de la fonction d'hier : celui de la production (étapes 1 à 40) et celui du fichier (1 à 8). Le reste du banc tourne dans l'état de la production.
//  DONNÉES INVENTÉES. Lancer en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { grossMachen } from "../../../scripts/zwilling-neu-1223/gross.mjs";
import { katalog, serverId, sql as traegerSql, traeger } from "../../../scripts/zwilling-neu-1223/traeger-sql.mjs";

const NEU = "zwilling:nach_planspiel_1223", J = JSON.stringify;
const DATEIEN = ["20261223200000_zwilling_schirm_socle", "20261223201000_zwilling_schirm_mein", "20261223202000_zwilling_schirm_steuerung", "20261223203000_zwilling_schirm_entscheidungen", "20261223204000_zwilling_schirm_ablaeufe", "20261223207000_zwilling_schirm_fuer_dich", "20261223208000_zwilling_schirm_pult", "20261223209000_zwilling_schirm_echtzeit", "20261223210000_zwilling_schirm_ablaeufe_mehr", "20261223212000_zwilling_schirm_lage"];
const AN = ["zwilling:regler_1213", "zwilling:mein_zwilling_1205", "zwilling:katalog_verteilung_1213", "zwilling:q2_konzept_1213", "zwilling:ein_zustand_1213", "zwilling:nur_hauptprofil_1213", "zwilling:leitstand_voll_1213", "zwilling:autopilot_1214",
  "zwilling:bereich_stopp_1218", "zwilling:mein_profil_schritte_1208", "netz:profil_empfang_1206", "netz:profil_teile_1206", "netz:frist_mindest_1208", "tagesbericht:modul", "tagesbericht:ablauf", "perf:zwilling_regler_lesen_1222", "concept:jumeau_ablaeufe_1216", "netz:motor_1201", "netz:stufen_1201"];
const BUERO = KONTEN.filter((k) => !["mitarbeiter", "sakra"].includes(k.drole)).map((k) => k.drole);
let db, grund;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J({ ...grund, ...o })]);
async function ruf(drole, sql, bleibt = false) {
  const k = KONTEN.find((x) => x.drole === drole);
  await db.exec("begin");
  try {
    if (k) await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]);
    await db.exec(`set local role ${k ? "authenticated" : "anon"}`);
    const r = (await q(`select public.${sql} r`))[0].r; await db.exec(bleibt ? "commit" : "rollback"); return r;
  } catch (e) { await db.exec("rollback"); return { code: e.code, text: e.message }; }
}
const ohneZeit = (x) => { const y = structuredClone(x); if (y && y.schlange) delete y.schlange.gelesen_am; if (y) delete y.gelesen_am; return y; };
const weil = (r, t) => (r.nicht_gelesen.find((x) => x.teil === t) || {}).weil;

beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN }); await grossMachen(db, 0.5);
  // les clés de garde se lisent dans le corps des fonctions : tout ce que nos écrans appellent est allumé, sauf la clé neuve
  const keys = (await q(`select distinct m[1] k from pg_proc p, regexp_matches(p.prosrc, 'value ->> ''([a-z0-9_]+:[a-z0-9_]+)''', 'g') m where p.pronamespace = 'public'::regnamespace and p.proname ~ '(_an|_tx)$' and p.proname ~ '^(zwilling|vernetzung|v2_dossier|netz_messung|netz_schritt_ende|hotfix_automatik|netz_vorschlaege_folgen|netz_motor_an|netz_eskalation)'`)).map((r) => r.k);
  grund = { ...(await q("select value from public.app_config where key = 'read_from'"))[0].value, ...Object.fromEntries([...AN, ...keys].filter((k) => k !== NEU).map((k) => [k, "an"])) };
  // l'état de la production : jumeau_nr_filter_setzen(true) y a été appelée, les étapes 9 à 40 comptent
  grund["concept:jumeau_ablaeufe_1216"] = "an"; await karte({}); await q("select public.jumeau_nr_filter_setzen(true)");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("zwilling:nach_planspiel_1223 · les lectures d'écran", () => {
  it("① clé AUS : fermé ; Mitarbeiter et visiteur : refusés ; « Mein Zwilling » d'aujourd'hui ne change pas", async () => {
    const S = ["zwilling_schirm_lage_lesen()", "zwilling_schirm_mein_lesen()", "zwilling_schirm_steuerung_lesen()", "zwilling_schirm_entscheidungen_lesen()", "zwilling_schirm_ablaeufe_lesen()"];
    await karte({}); for (const s of S) expect((await ruf("chefin", s)).code, s).toBe("55000");
    const vorher = {}; for (const p of BUERO) vorher[p] = [await ruf(p, "tagesbericht_mein_zwilling_lesen()"), ohneZeit(await ruf(p, "zwilling_mein_zwilling_profil_lesen()"))];
    // le profil actif seul (mein_fokus) ou tous mes profils : un compte à quatre profils, clé AUS contre clé AN
    const mat = KONTEN.find((k) => k.drole === "material").id, droles = (await q("select droles from public.profiles where id = $1", [mat]))[0].droles, L = "tagesbericht_mein_zwilling_lesen()", je = {};
    await q("update public.profiles set droles = array['material','fuhrpark','verwaltung','einsatzleiter'] where id = $1", [mat]);
    for (const fokus of ["an", "aus"]) { await karte({ "zwilling:mein_fokus_1208": fokus }); const aus = await ruf("material", L); await karte({ "zwilling:mein_fokus_1208": fokus, [NEU]: "an" }); expect(await ruf("material", L), fokus).toEqual(aus); je[fokus] = aus.schritte.length; }
    expect(je.aus).toBeGreaterThan(je.an); await q("update public.profiles set droles = $2 where id = $1", [mat, droles]);
    await karte({ [NEU]: "an" });
    for (const s of S) { expect((await ruf("mitarbeiter", s)).code, s).toBe("42501"); expect((await ruf(null, s)).code, s).toBe("42501"); }
    for (const p of BUERO) expect([await ruf(p, "tagesbericht_mein_zwilling_lesen()"), ohneZeit(await ruf(p, "zwilling_mein_zwilling_profil_lesen()"))], p).toEqual(vorher[p]);
    expect(Object.values(vorher).filter((v) => (v[0].schritte || []).length > 3).length).toBeGreaterThan(3);   // la comparaison porte sur de vraies étapes
  }, 300000);

  it("②③ chaque partie = la fonction d'aujourd'hui, profil par profil ; un refus reste un refus et se dit", async () => {
    await karte({ [NEU]: "an" }); let gleich = 0, refus = 0;
    const alle = "array['selbst','stopp','regler','stufen','heute','zahlen','ziele','kette','netz_heute','schutz','eskalation']";
    const paar = async (p, r, teil, alt, f = (x) => x) => { const a = await ruf(p, alt); if (a && a.code) { expect(r.teile[teil], p + teil).toBeNull(); expect(weil(r, teil), p + teil).toBe(a.code === "42501" ? "kein_recht" : a.code === "55000" ? "aus" : "fehler"); refus++; } else { expect(ohneZeit(r.teile[teil]), p + " " + teil).toEqual(ohneZeit(f(a))); gleich++; } };
    for (const p of BUERO) {
      const m = await ruf(p, "zwilling_schirm_mein_lesen()"), s = await ruf(p, `zwilling_schirm_steuerung_lesen(${alle})`);
      await paar(p, m, "heute", "zwilling_mein_zwilling_profil_lesen()"); await paar(p, m, "ablaeufe", "zwilling_meine_ablaeufe()"); await paar(p, m, "netz", "netz_schritt_ende_meine()");
      await paar(p, s, "selbst", "zwilling_selbststaendigkeit_lesen()"); await paar(p, s, "stopp", "zwilling_bereich_stopp_lesen()"); await paar(p, s, "stufen", "zwilling_ablauf_stufen_lesen()");
      await paar(p, s, "regler", "zwilling_regler_lesen()", ({ ziele, szenarien, ...rest }) => rest); await paar(p, s, "ziele", "zwilling_regler_lesen()", (a) => a.ziele);   // eslint-disable-line no-unused-vars
      await paar(p, s, "kette", "zwilling_kette_woche_lesen()"); await paar(p, s, "heute", "zwilling_automatik_alle_heute()"); await paar(p, s, "zahlen", "planspiel_regler_zahlen()");
      await paar(p, s, "netz_heute", "netz_automatik_heute()"); await paar(p, s, "schutz", "zwilling_schutz_regler_lesen()"); if (["chefin", "einsatzleiter"].includes(p)) await paar(p, s, "eskalation", "netz_eskalation_lesen()");
    }
    expect(gleich).toBeGreaterThan(BUERO.length * 9); expect(refus).toBeGreaterThan(BUERO.length);
    const chef = await ruf("chefin", "zwilling_schirm_steuerung_lesen(array['ziele','kette'])");
    expect(chef.teile.ziele.filter((z) => z.ist.anzahl > 0 && z.ist.schritte.length).length).toBeGreaterThan(1); expect(chef.teile.kette.zeilen).toHaveLength(84); expect(Object.keys(chef.teile)).toHaveLength(2);
    expect((await ruf("chefin", "zwilling_schirm_steuerung_lesen(array['lohn'])")).code).toBe("22023");
  }, 600000);

  it("④ les ordres : le vrai nombre et tous les ids, sans la paie ; l'effet d'un niveau tient ses comptes", async () => {
    await db.exec("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ('z5-lohn', 'aufgabe.anlegen', 'd9_lohn_erfunden', 2, 'vorschlag'), ('z5-heute', 'aufgabe.anlegen', 'D1.app.wocheAnlegen', 4, 'ausgefuehrt'); update public.zwilling_auftraege set ausgefuehrt_am = now() where schluessel = 'z5-heute'");
    const A = (await ruf("chefin", "zwilling_schirm_mein_lesen()")).teile, offen = +(await q("select count(*) n from public.zwilling_auftraege where status in ('vorschlag','wartet_ja','einspruch_frist','faellig','fehler')"))[0].n;
    expect(A.auftraege.offen).toBe(offen - 1); expect(offen).toBeGreaterThan(300); expect(new Set(A.auftraege.gruppen.flatMap((g) => g.ids)).size).toBe(offen - 1);
    expect(A.auftraege.gruppen.length).toBeLessThan(10); for (const g of A.auftraege.gruppen) { expect(g.muster.length).toBe(Math.min(3, g.anzahl)); expect(g.ablaeufe.reduce((n, x) => n + x.anzahl, 0)).toBe(g.anzahl); }
    expect(J(A)).not.toMatch(/d9_lohn_erfunden/); expect(A.getan.anzahl).toBeGreaterThan(0); expect(A.getan.zeilen.some((z) => z.schluessel === "z5-heute" && z.profile.includes("einsatzleiter"))).toBe(true);
    const w = (await ruf("chefin", "zwilling_schirm_steuerung_lesen(array['woche'])")).teile.woche;
    expect(w.faelle).toBeGreaterThan(100); expect(w.bereiche.reduce((n, b) => n + b.faelle, 0)).toBe(w.faelle);
    for (const b of w.bereiche) for (const s of b.stufen) expect(s.allein + s.nach_ja + s.vorschlag, b.bereich + s.stufe).toBe(b.faelle);
    for (const b of w.bereiche.filter((x) => x.eigen && x.stufen.length)) expect(b.stufen.find((s) => s.stufe === b.jetzt).anders, b.bereich).toBe(0);   // le niveau d'aujourd'hui ne change rien
    // l'annonce tient parole : le réglage vraiment posé donne le nombre annoncé
    const b = w.bereiche.filter((x) => x.eigen).sort((x, y) => y.faelle - x.faelle)[0], ziel = b.jetzt === 4 ? 2 : 4, vorher = b.stufen.find((s) => s.stufe === ziel);
    await db.query("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) select $1, $2, max(version) + 1, 'Bank' from public.zwilling_selbststaendigkeit", [b.bereich, ziel]);
    const n = (await ruf("chefin", "zwilling_schirm_steuerung_lesen(array['woche'])")).teile.woche.bereiche.find((x) => x.bereich === b.bereich); expect([n.jetzt, n.allein_jetzt]).toEqual([ziel, vorher.allein]);
  }, 120000);

  it("⑤ les décisions : les ouvertes d'abord, page après page, chacune une fois ; la ligne d'aujourd'hui", async () => {
    let r = await ruf("einsatzleiter", "zwilling_schirm_entscheidungen_lesen(p_anzahl => 100)"); const alt = new Map((await ruf("einsatzleiter", "zwilling_entscheidungen_lesen(null)")).map((x) => [x.id, x])), ids = r.teile.dossiers.map((x) => x.id);
    expect(r.teile.zahlen.gesamt).toBe(alt.size); expect(r.teile.dossiers.slice(0, r.teile.zahlen.offen).every((x) => x.phase === "gespeichert")).toBe(true);
    for (const d of r.teile.dossiers) { const { rolle, zweiter, ...z } = d; expect(z).toEqual(alt.get(d.id)); void rolle; void zweiter; }
    const meine = new Map((await ruf("einsatzleiter", "zwilling_entscheidungen_meine()")).map((x) => [x.id, x.rolle])); for (const d of r.teile.dossiers) expect(d.rolle ?? undefined, d.id).toBe(meine.get(d.id));
    for (let i = 0; i < 9 && r.teile.dossiers.length; i++) { r = await ruf("einsatzleiter", `zwilling_schirm_entscheidungen_lesen(p_vor => '${r.teile.dossiers.at(-1).erstellt_am}', p_anzahl => 10)`); ids.push(...r.teile.dossiers.map((x) => x.id)); }
    expect(ids).toHaveLength(alt.size); expect(new Set(ids).size).toBe(alt.size);
    expect((await ruf("lohn", `zwilling_schirm_entscheidungen_lesen('${ids[0]}')`)).teile.dossiers.map((x) => x.id)).toEqual([ids[0]]);
  }, 120000);

  it("⑥ les chaînes en cours avec leurs tâches ; le détail d'une chaîne et d'un Ablauf", async () => {
    const r = await ruf("einsatzleiter", "zwilling_schirm_ablaeufe_lesen()"), l = r.teile.laufend, K = JSON.parse((await q("select value from public.app_state where key='state:ketten'"))[0].value), T = JSON.parse((await q("select value from public.app_state where key='state:koordination'"))[0].value).todos;
    const auf = K.filter((k) => !k.abgebrochen && (k.kette === "funktion_folge" ? k.kontext.folge.schritte.some((s) => !T.some((t) => t.id === `kette:${k.id}:folge_${s.nr}` && ["erledigt", "geprueft"].includes(t.status))) : (k.schritte || [{}]).some((s) => s.stand !== "erledigt")));
    expect(l.gesamt).toBe(K.length); expect(l.offen).toBe(auf.length); expect(l.ketten).toEqual(auf); expect(l.fertig_heute.ketten.every((k) => !auf.includes(k))).toBe(true); expect(l.todos).toEqual(T.filter((t) => auf.some((k) => String(t.id).startsWith(`kette:${k.id}:`))));
    expect(r.teile.netz).toBeNull(); expect(weil(r, "netz")).toBe("kein_recht"); expect(Array.isArray((await ruf("chefin", "zwilling_schirm_ablaeufe_lesen()")).teile.netz)).toBe(true);
    const e = await ruf("chefin", `zwilling_schirm_ablaeufe_lesen('${auf[0].id}')`); expect(e.teile.laufend.ketten).toEqual([auf[0]]);
    const a = await ruf("chefin", "zwilling_schirm_ablaeufe_lesen('d1_app_woche_anlegen')"); expect(a.teile.auftraege).toHaveLength(50); expect(a.teile.auftraege.every((x) => x.ablauf === "D1.app.wocheAnlegen")).toBe(true);   // l'écran nomme le modèle, l'ordre l'id du code
    const je = r.teile.auftraege || (await ruf("chefin", "zwilling_schirm_ablaeufe_lesen()")).teile.auftraege; expect(je.d1_app_woche_anlegen.offen).toBeGreaterThan(50); expect(Object.keys(je).every((k) => /^[a-z0-9_]{1,40}$/.test(k))).toBe(true);
  }, 120000);

  it("⑥b finies aujourd'hui, modèle vivant, qui manque aujourd'hui : = les fonctions et la règle d'aujourd'hui", async () => {
    const lies = async (k) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value), K = await lies("state:ketten"), S = await lies("state:koordination"), heute = new Intl.DateTimeFormat("sv", { timeZone: "Europe/Berlin" }).format(new Date()), F = K.filter((k) => k.kette === "funktion_folge" && !k.abgebrochen && k.kontext.folge.schritte.length).slice(0, 4), alt = J(S), vor = (await ruf("chefin", "zwilling_schirm_ablaeufe_lesen()")).teile.laufend;
    F.forEach((k, i) => { S.todos = S.todos.filter((t) => !String(t.id).startsWith(`kette:${k.id}:`)); k.kontext.folge.schritte.forEach((s, n, a) => S.todos.push({ id: `kette:${k.id}:folge_${s.nr}`, titel: "Probe", status: n % 2 ? "geprueft" : "erledigt", erledigtAm: i === 1 ? "2030-01-01T10:00:00.000Z" : i === 2 ? null : n === a.length - 1 ? new Date().toISOString() : "2026-01-05T10:00:00.000Z" })); });   // 0 et 3 : aujourd'hui ; 1 : un autre jour ; 2 : sans heure
    await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [J(S)]); const r = await ruf("chefin", "zwilling_schirm_ablaeufe_lesen()"), l = r.teile.laufend, soll = [F[0], F[3]].map((k) => k.id).sort();
    expect(l.fertig_heute.ketten.map((k) => k.id).filter((x) => F.some((k) => k.id === x)).sort()).toEqual(soll); expect(l.fertig_heute.todos.filter((t) => t.id.startsWith(`kette:${F[0].id}:`))).toHaveLength(F[0].kontext.folge.schritte.length); expect(l.ketten.some((k) => F.some((x) => x.id === k.id))).toBe(false); expect(l.gesamt).toBe(vor.gesamt); expect(l.offen).toBeLessThan(vor.offen);
    for (const k of l.fertig_heute.ketten) expect(l.fertig_heute.todos.filter((t) => t.id.startsWith(`kette:${k.id}:`)).map((t) => t.erledigtAm).filter(Boolean).map((x) => new Intl.DateTimeFormat("sv", { timeZone: "Europe/Berlin" }).format(new Date(x))).sort().pop()).toBe(heute);
    await karte({ [NEU]: "an", "netz:dossier_profil_aktuell_1208": "an", "netz:zwilling_verlauf_1201": "an" }); const c = await ruf("chefin", "zwilling_schirm_ablaeufe_lesen()"), v = await ruf("chefin", "netz_zwilling_verlauf(1)"), dm = await ruf("chefin", "netz_dossier_profil_lesen(null)"); expect(c.teile.dossier_modell).toEqual(dm); expect(dm.ketten).toBeTruthy();
    const nurHeute = v.funktionen.map((f) => ({ id: f.id, ohne_traeger: f.ohne_traeger.filter((d) => d === v.stichtag), ohne_vertretung: f.ohne_vertretung.filter((d) => d === v.stichtag) })); expect(c.teile.funktionen).toEqual(nurHeute); expect(nurHeute.length).toBeGreaterThan(3); expect(new Set(nurHeute.map((f) => f.ohne_vertretung.length)).size + new Set(nurHeute.map((f) => f.ohne_traeger.length)).size).toBeGreaterThan(2);
    const e = await ruf("einsatzleiter", "zwilling_schirm_ablaeufe_lesen()"); expect(e.teile.funktionen).toBeNull(); expect(weil(e, "funktionen")).toBe("kein_recht"); await karte({ [NEU]: "an", "netz:dossier_profil_aktuell_1208": "aus" }); expect(weil(await ruf("chefin", "zwilling_schirm_ablaeufe_lesen()"), "dossier_modell")).toBe("aus");
    await karte({ [NEU]: "an" }); await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [alt]);
  }, 120000);

  it("⑥c la Lage : la file = zwilling_fakten_lesen, profil par profil, sans rien marquer ; les listes du compte et le dernier calcul", async () => {
    await db.exec("drop function if exists public.josan_konto_lesen()");   // 360000 est maintenant dans l'arbre : ce banc juge les deux temps, avant elle (« aus ») puis avec elle (plus bas)
    await karte({ [NEU]: "an" }); const klingel = async () => (await q("select count(*)::int n from public.zwilling_fakt_klingel"))[0].n; await ruf("chefin", "zwilling_fakten_lesen()", true); let n = 0, neu = 0;   // les faits du Netz recopiés d'abord
    for (const p of BUERO) { const v = await klingel(), r = await ruf(p, "zwilling_schirm_lage_lesen()", true); expect(await klingel(), p).toBe(v); const { netz_gelesen, ...a } = await ruf(p, "zwilling_fakten_lesen()"), o = (x) => [...x].sort((u, w) => (u.id < w.id ? -1 : 1)); expect(netz_gelesen).toBe(true); expect(o(r.teile.fakten.fakten), p).toEqual(o(a.fakten)); expect([r.teile.fakten.ich, r.teile.fakten.vertreten]).toEqual([a.ich, a.vertreten]); n += a.fakten.length; neu += a.fakten.filter((f) => f.neu).length; expect(r.teile.direkt).toEqual({ inhalt: null, gelesen: null }); const k = await ruf(p, "josan_konto_lesen()"); if (k.code) { expect(r.teile.konto, p).toBeNull(); expect(weil(r, "konto"), p).toBeTruthy(); } else expect(r.teile.konto, p).toEqual(k); }
    expect(n).toBeGreaterThan(100); expect(neu).toBeGreaterThan(0); expect(neu).toBeLessThan(n);
    // josan_konto_lesen existe depuis 20261223360000 : la partie la rend telle quelle ; sans elle (pose dans un autre ordre), elle dit « aus »
    const echt = (await q("select pg_get_functiondef('public.josan_konto_lesen()'::regprocedure) d"))[0].d; await db.exec("drop function public.josan_konto_lesen()"); expect(weil(await ruf("qm", "zwilling_schirm_lage_lesen()"), "konto")).toBe("aus");
    await db.exec("create function public.josan_konto_lesen() returns jsonb language sql stable as $f$ select jsonb_build_object('auftraege', jsonb_build_object('wer', auth.uid())) $f$"); expect((await ruf("qm", "zwilling_schirm_lage_lesen()")).teile.konto.auftraege.wer).toBe(KONTEN.find((k) => k.drole === "qm").id); await db.exec("drop function public.josan_konto_lesen()"); await db.exec(echt); await db.exec("grant execute on function public.josan_konto_lesen() to authenticated, service_role");
  }, 300000);

  it("⑦ rien n'est écrit : les quatre lectures sont STABLE et la base est la même après", async () => {
    const stand = async () => (await q("select (select sum(hashtext(z::text)::bigint) from public.zwilling_fakten z)::text || (select sum(hashtext(a::text)::bigint) from public.zwilling_auftraege a)::text || (select count(*) from public.zwilling_fakt_klingel)::text s"))[0].s, vor = await stand();
    for (const s of ["lage", "mein", "steuerung", "entscheidungen", "ablaeufe"]) await ruf("chefin", `zwilling_schirm_${s}_lesen()`, true); expect(await stand()).toBe(vor);
    const f = await q("select proname, provolatile, prosecdef, proconfig::text c, has_function_privilege('anon', oid, 'execute') anon from pg_proc where proname ~ '^zwilling_schirm_|profil_schritte_1223$' and pronamespace = 'public'::regnamespace");
    expect(f.length).toBeGreaterThan(15); for (const x of f) expect([x.provolatile === "v", x.prosecdef, x.c, x.anon], x.proname).toEqual([x.proname === "zwilling_schirm_echtzeit", true, '{"search_path=\\"\\""}', false]);
  }, 120000);

  it("⑧ le retour rend l'état d'avant au caractère ; la pose se rejoue", async () => {
    const lies = (d, f) => fs.readFileSync(`supabase/${d}/${f}.sql`, "utf8"), md5 = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.tagesbericht_mein_zwilling_profil_schritte(uuid,text[])'::regprocedure"))[0].m;
    for (const f of [...DATEIEN].reverse()) await db.exec(lies("rollback", f + "_inverse"));
    expect((await q("select count(*)::int n from pg_proc where proname ~ '^zwilling_schirm_|_1223$' and proname ~ '^(zwilling_schirm|tagesbericht)'"))[0].n).toBe(0); expect((await q("select count(*)::int n from pg_indexes where indexname ~ '^zwilling_.*_1223_idx$'"))[0].n).toBe(0);
    // le corps en vigueur avant ce lot, tel que COORD2 l'a lu en production (20261208034200, filtre d'étape 1–40)
    expect(await md5()).toBe("e6110b87e2e6c72e91826650ec095def");
    for (const f of DATEIEN) await db.exec(lies("migrations", f)); for (const f of DATEIEN) await db.exec(lies("migrations", f)); expect((await ruf("chefin", "zwilling_schirm_mein_lesen()")).form).toBe(1);
  }, 120000);

  it("⑩ les 705 Abläufe du catalogue : l'id, la paie et les métiers dits par la même règle que le code ; chaque ordre d'aujourd'hui arrive chez les siens, aucun de paie", async () => {
    const K = katalog(), M = traeger(K); expect(K.length).toBeGreaterThan(700); expect(fs.readFileSync(`supabase/migrations/${DATEIEN[0]}.sql`, "utf8")).toContain(traegerSql());   // « traeger-sql.mjs » rejoué
    const l = await q("select a, public.zwilling_schirm_ablauf_id(a) id, public.zwilling_schirm_lohn(a) lohn, t.profile p from unnest($1::text[]) a left join public.zwilling_schirm_traeger($1::text[]) t on t.ablauf = a", [K.map((a) => a.id)]); expect(l).toHaveLength(K.length);
    const im = new Set((await q("select distinct ablauf_id a from public.jumeau_katalog_1216")).map((x) => x.a));
    for (const a of K) { const x = l.find((y) => y.a === a.id); expect(x.id, a.id).toBe(serverId(a.id)); expect(x.lohn, a.id).toBe(!!a.paie); if (a.paie) expect(x.p, a.id).toBeNull(); else if (M[a.id]) expect(x.p, a.id).toEqual(M[a.id]); }
    expect(K.filter((a) => im.has(serverId(a.id))).length).toBeGreaterThan(450);   // la conversion trouve bien le catalogue du serveur
    expect((await q("select profile p from public.zwilling_schirm_traeger(array['d4_phasec_ln_buero'])"))[0].p).toEqual(M["D4.phasec.lnBuero"]);   // la forme du serveur trouve les mêmes
    await db.exec("begin"); let fuer = 0;
    try {
      await db.exec("delete from public.zwilling_auftraege"); await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, ausgefuehrt_am) select 'z5k-' || a, 'aufgabe.anlegen', a, 4, 'ausgefuehrt', now() from unnest($1::text[]) a", [K.map((a) => a.id)]);
      for (const p of BUERO) { const k = KONTEN.find((x) => x.drole === p); await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]); const meine = (await q("select public.zwilling_konto_profile($1) p", [k.id]))[0].p;
        const g = (await q("select public.zwilling_schirm_getan_heute() r"))[0].r, soll = Object.values(M).filter((x) => x.some((y) => meine.includes(y))).length; expect(g.anzahl, p).toBe(K.filter((a) => !a.paie).length); expect(g.fuer_dich, p).toBe(soll); fuer += soll ? 1 : 0; }
    } finally { await db.exec("rollback"); }
    expect(fuer).toBeGreaterThan(8);
  }, 120000);

  it("⑨ une chaîne de douze étapes, les deux corps possibles (production 1–40, fichier 1–8) : clé AN = clé AUS, l'étape 10 comprise ; pose, bascule et retour au caractère", async () => {
    const lies = (d, f) => fs.readFileSync(`supabase/${d}/${f}.sql`, "utf8"), ZWEI = DATEIEN.filter((f) => /^2026122320[02]000/.test(f)), W40 = "([1-9]|[1-3][0-9]|40)";
    const kopf = async (n) => (await q("select prosrc s, md5(prosrc) m from pg_proc where pronamespace = 'public'::regnamespace and proname = $1", [n]))[0], M = "tagesbericht_mein_zwilling_profil_schritte";
    const setzer = async () => (await q("select md5(pg_get_functiondef('public.jumeau_nr_filter_setzen(boolean)'::regprocedure)) m"))[0].m, stellen = (an) => q("select public.jumeau_nr_filter_setzen($1) r", [an]).then((r) => r[0].r.ersetzt);
    const wert = async (k) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value), setz = (k, v) => q("update public.app_state set value = $2, version = version + 1 where key = $1", [k, J(v)]);
    const ketten = await wert("state:ketten"), koord = await wert("state:koordination"), id = "funktion_folge:bank_zwoelf:x1", heute = new Date().toISOString();
    await setz("state:ketten", [...ketten, { id, kette: "funktion_folge", kontext: { folge: { modell: { id: "bank_zwoelf", name: "Zwölf Schritte" }, schritte: Array.from({ length: 12 }, (_, i) => ({ nr: i + 1, titel: `Schritt ${i + 1}`, funktion_id: "f_bank", profil: "einsatzleiter" })) } }, schritte: [] }]);
    await setz("state:koordination", { ...koord, todos: [...koord.todos, ...[3, 10, 12].map((n) => ({ id: `kette:${id}:folge_${n}`, titel: `Schritt ${n}`, status: "offen", createdAt: heute }))] });
    const vergleich = async (soll) => {
      for (const p of BUERO) { await karte({}); const aus = await ruf(p, "tagesbericht_mein_zwilling_lesen()"), z0 = await ruf(p, "zwilling_regler_lesen()"); await karte({ [NEU]: "an" }); expect(await ruf(p, "tagesbericht_mein_zwilling_lesen()"), p).toEqual(aus);
        const z1 = await ruf(p, "zwilling_schirm_steuerung_lesen(array['ziele'])"); if (z0.ziele) expect(z1.teile.ziele, p).toEqual(z0.ziele); }
      expect((await ruf("einsatzleiter", "tagesbericht_mein_zwilling_lesen()")).schritte.filter((x) => x.kette_id === id).map((x) => x.nr).sort((a, b) => a - b)).toEqual(soll);
    };
    try {
      await vergleich([3, 10, 12]);                                                             // production
      const e = await stellen(false); expect([e[M], e[M + "_1223"], e.zwilling_schirm_ziele]).toEqual([1, 1, 2]);   // la bascule de REPRISE passe aussi par nos deux fonctions
      expect((await kopf(M)).m).toBe("d4bd435a9b899c99d3ed04c5a0523cdf"); await vergleich([3]);          // corps du fichier
      for (const f of [...DATEIEN].reverse()) await db.exec(lies("rollback", f + "_inverse")); expect((await kopf(M)).m).toBe("6ec1ff70f21a5d0a1c6b97bb345f7dba"); const ohne = await setzer();
      for (const f of DATEIEN) await db.exec(lies("migrations", f)); await vergleich([3]); expect(await setzer()).not.toBe(ohne);
      for (const f of [...DATEIEN].reverse()) await db.exec(lies("rollback", f + "_inverse")); expect(await setzer()).toBe(ohne);
      await stellen(true); expect((await kopf(M)).m).toBe("e6110b87e2e6c72e91826650ec095def");   // la production avant la pose : lue par COORD2
      for (const f of DATEIEN) await db.exec(lies("migrations", f)); expect((await kopf(M)).m).toBe("12ae14c38ec98b5e0584956c35da6d6a"); await vergleich([3, 10, 12]);
      for (const f of ZWEI) await db.exec(lies("migrations", f)); for (const n of [M, M + "_1223", "zwilling_schirm_ziele"]) { const k = (await kopf(n)).s; expect(k, n).toContain(W40); expect(k, n).not.toContain("[1-8]"); }
      await q(`do $x$ begin execute replace(pg_get_functiondef('public.${M}(uuid,text[])'::regprocedure), 'return v_out;', 'return v_out ;'); end $x$`); await expect(db.exec(lies("migrations", ZWEI[0]))).rejects.toThrow(/corps inconnu/); await db.exec("rollback").catch(() => {});
      await q(`do $x$ begin execute replace(pg_get_functiondef('public.${M}(uuid,text[])'::regprocedure), 'return v_out ;', 'return v_out;'); end $x$`); expect((await kopf(M)).m).toBe("12ae14c38ec98b5e0584956c35da6d6a");
    } finally { await setz("state:ketten", ketten); await setz("state:koordination", koord); await karte({}); }
  }, 600000);
});
