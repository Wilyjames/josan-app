// ============================================================
//  08.11.2026 · B.k5 · Team DISPO, part serveur — point 4 (P2-6) : le Status 24 h
//  (migration 20261108240200_team_dispo_status.sql), sous un vrai Postgres (PGlite).
//  ① les tables ne se lisent ni ne s'écrivent en direct (Dispo, MA, anon)
//  ② anon, Mitarbeiter, compte désactivé, Testkonto : refusés partout
//  ③ texte vide / trop long / à caractère de contrôle / avec un emoji de santé, couleur hors palette,
//     id mal formé : refusés ; la couleur se compare en minuscules —
//     MUTANT STATUS24_MUTANT=2 (garde santé ôtée) : ③ tombe
//  ④ publier ; l'id rejoué ne double rien ; l'id d'un AUTRE est refusé
//  ⑤ les collègues le lisent (prénom, jamais l'e-mail) ; « vu » par moi ;
//     la liste des « vu » n'est rendue qu'à l'auteur — MUTANT STATUS24_MUTANT=1
//     (gesehen_von rendu à tous) : ⑤ tombe
//  ⑥ marquer vu le sien : sans effet ; un Status absent : refusé
//  ⑦ échu (> 24 h) ou retiré : ne se lit plus ; retirer celui d'un autre : refusé ;
//     la ligne reste (pas de DELETE)
//  ⑧ 10 Status vivants au plus ; 30 publications par 24 h (retirées comprises) ;
//     les tables disent leur classe et leur ordre ; anon n'exécute rien
//  Tout INVENTÉ (monde team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FARBE = "#4e5d94";
const setzen = (n, id, t, f = FARBE) => als(db, n, () => code(db.query("select public.dispo_chat_status_setzen($1, $2, $3)", [id, t, f])));
const lesen = (n) => als(db, n, async () => { try { return (await db.query("select public.dispo_chat_status_lesen() r")).rows[0].r; } catch (e) { return e.code; } });
const gesehen = (n, id) => als(db, n, () => code(db.query("select public.dispo_chat_status_gesehen($1)", [id])));
const zurueck = (n, id) => als(db, n, () => code(db.query("select public.dispo_chat_status_zurueckziehen($1)", [id])));
const von = (liste, wer) => (Array.isArray(liste) ? liste.find((x) => x.profil === KONTEN[wer].sub) : null);

beforeAll(async () => {
  db = await weltAufbauen();
  if (process.env.STATUS24_MUTANT === "1") {   // ROUGE prouvé : la liste des « vu » rendue à tous, ⑤ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public.dispo_chat_status_lesen()'::regprocedure) as d")).d;
    await db.exec(src.replace("'gesehen_von', case when s.profil = ich then", "'gesehen_von', case when true then"));
  }
  if (process.env.STATUS24_MUTANT === "2") {   // ROUGE prouvé : sans la garde santé, ③ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public.dispo_chat_status_setzen(text,text,text)'::regprocedure) as d")).d;
    await db.exec(src.replace("if t ~ '(🤒|", "if false and t ~ '(🤒|"));
  }
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("dispo_chat_status · le Status 24 h de la Disposition", () => {
  it("① les tables ne se lisent ni ne s'écrivent en direct", async () => {
    for (const n of ["tom", "anna", null]) for (const t of ["dispo_chat_status", "dispo_chat_status_gesehen"]) {
      const r = await als(db, n, async () => { try { return (await db.query(`select * from public.${t}`)).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), `${n} ${t}`).toBe(true);
    }
    expect(await als(db, "tom", () => code(db.query("insert into public.dispo_chat_status (id, profil, text, farbe) values ('direkt01', $1, 'x', $2)", [KONTEN.tom.sub, FARBE])))).toBe("42501");
  });

  it("② anon, Mitarbeiter, désactivé, Testkonto : refusés", async () => {
    for (const n of [null, "anna", "alt", "probe"]) {
      expect(await setzen(n, "st-verboten-" + n, "Hallo"), String(n)).toBe("42501");
      expect(await lesen(n), String(n)).toBe("42501");
    }
  });

  it("③ saisies invalides refusées", async () => {
    expect(await setzen("tom", "st-leer01", "   ")).toBe("22023");
    expect(await setzen("tom", "st-lang01", "x".repeat(201))).toBe("22023");
    expect(await setzen("tom", "st-ctrl01", "a\u0007b")).toBe("22023");
    expect(await setzen("tom", "st-farb01", "Hallo", "#000000")).toBe("22023");
    expect(await setzen("tom", "kurz", "Hallo")).toBe("22023");
    for (const e of ["🤒", "😷", "💊", "🏥", "🩺"]) expect(await setzen("tom", "st-krank-" + e.codePointAt(0), "Heute " + e + " zuhause"), e).toBe("22023");
  });

  it("④ publier ; l'id rejoué ne double rien ; l'id d'un autre est refusé", async () => {
    expect(await setzen("tom", "st-tom-01", "Sicherung steht auf BS-014", " #4e5d94 ")).toBe("ok");   // la casse et les blancs ne comptent pas
    expect(await setzen("tom", "st-tom-01", "Sicherung steht auf BS-014")).toBe("ok");
    expect(Number((await eins(db, "select count(*)::int n from public.dispo_chat_status where id = 'st-tom-01'")).n)).toBe(1);
    expect(await setzen("eva", "st-tom-01", "Fremd")).toBe("42501");
  });

  it("⑤ les collègues le lisent, marquent vu ; seul l'auteur voit qui l'a vu", async () => {
    const e1 = await lesen("eva");
    const t = von(e1, "tom");
    expect(t.vorname).toBe("Tom");
    expect(JSON.stringify(e1)).not.toContain("@");
    expect(t.items[0]).toMatchObject({ id: "st-tom-01", text: "Sicherung steht auf BS-014", farbe: FARBE, gesehen: false });
    expect(t.items[0].gesehen_von, "un collègue ne voit pas la liste des « vu »").toBeNull();
    expect(await gesehen("eva", "st-tom-01")).toBe("ok");
    expect(von(await lesen("eva"), "tom").gesehen).toBe(true);
    const meine = von(await lesen("tom"), "tom");
    expect(meine.ich).toBe(true);
    expect(meine.items[0].gesehen_von).toEqual(["Eva"]);
  });

  it("⑥ marquer vu le sien : sans effet ; un Status absent : refusé", async () => {
    expect(await gesehen("tom", "st-tom-01")).toBe("ok");
    expect(Number((await eins(db, "select count(*)::int n from public.dispo_chat_status_gesehen where profil = $1", [KONTEN.tom.sub])).n)).toBe(0);
    expect(await gesehen("eva", "st-gibts-nicht")).toBe("22023");
  });

  it("⑦ échu ou retiré : ne se lit plus ; retirer celui d'un autre : refusé ; la ligne reste", async () => {
    expect(await setzen("eva", "st-eva-01", "Werkstatt-Termin T3: Mittwoch 9 Uhr", "#B7832F")).toBe("ok");   // majuscules acceptées, stockées en minuscules
    expect(await zurueck("tom", "st-eva-01")).toBe("42501");
    expect(await zurueck("eva", "st-eva-01")).toBe("ok");
    expect(von(await lesen("tom"), "eva")).toBeUndefined();
    await db.query("update public.dispo_chat_status set erstellt_am = now() - interval '25 hours', ablauf_am = now() - interval '1 hour' where id = 'st-tom-01'");
    expect(von(await lesen("eva"), "tom")).toBeUndefined();
    expect(await gesehen("eva", "st-tom-01")).toBe("22023");
    expect(Number((await eins(db, "select count(*)::int n from public.dispo_chat_status where id in ('st-tom-01', 'st-eva-01')")).n)).toBe(2);
  });

  it("⑧ 10 Status vivants au plus ; classes ; anon n'exécute rien", async () => {
    for (let i = 0; i < 10; i++) expect(await setzen("eva", "st-eva-n" + i, "Nr. " + i)).toBe("ok");
    expect(await setzen("eva", "st-eva-n10", "Einer zu viel")).toBe("22023");
    // publier/retirer en boucle : 30 publications par 24 h, retirées comprises
    for (let i = 0; i < 10; i++) expect(await zurueck("eva", "st-eva-n" + i)).toBe("ok");
    let n = Number((await eins(db, "select count(*)::int n from public.dispo_chat_status where profil = $1 and erstellt_am > now() - interval '24 hours'", [KONTEN.eva.sub])).n);
    for (let i = 0; n < 30; i++, n++) {
      expect(await setzen("eva", "st-eva-r" + i, "Runde " + i)).toBe("ok");
      expect(await zurueck("eva", "st-eva-r" + i)).toBe("ok");
    }
    expect(await setzen("eva", "st-eva-r-zuviel", "Eine zu viel heute")).toBe("22023");
    for (const [t, o] of [["dispo_chat_status", 1], ["dispo_chat_status_gesehen", 2]]) {
      const k = await eins(db, "select klasse, ordnung from public.tabellen_klassen where tabelle = $1", [t]);
      expect(k.klasse, t).toBe("betrieb");
      expect(k.ordnung, t + " : la FK pointe vers dispo_chat_status").toBe(o);
    }
    const fn = (await eins(db, "select string_agg(p.proname, ',') f from pg_proc p where p.proname like 'dispo_chat_status%' and has_function_privilege('anon', p.oid, 'execute')")).f;
    expect(fn).toBeNull();
  });
});
