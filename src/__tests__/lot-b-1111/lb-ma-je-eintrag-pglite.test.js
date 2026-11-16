// ============================================================
//  LOT B (11.11.2026) — TANKANFRAGEN ET ANTRÄGE SANS COLLISION : UNE DEMANDE =
//  UNE LIGNE. Migration 20261111102000 (app_state_eigen_schreiben_eintrag,
//  interrupteur read_from["eigen_eintrag"]).
//
//  Base de bout en bout (toutes les migrations). Anna et Bert : deux
//  Mitarbeiter ; la Disposition écrit hors de leur session.
//  Pour state:fuelreq, state:antraege, state:sonstige_antraege :
//   (a) deux Mitarbeiter envoient chacun une demande à partir de la MÊME
//       version : les deux passent, les deux demandes sont là ;
//   (b) la Disposition traite UNE AUTRE demande de Bert (statut, montant)
//       pendant qu'il en envoie une neuve : il passe, la décision reste —
//       l'ancienne porte et celle du lot 1 refusent toutes deux ce cas ;
//   (c) la MÊME demande, deux écritures : la seconde est refusée, nommée
//       (PT409, hint eigen_eintrag, la ligne en detail), rien d'écrasé ;
//   (d) statut, montant, validation : refusés au Mitarbeiter comme avant ;
//   (e) deux naissances de ses propres lignes (deuxième téléphone) : refus ;
//   (f) base périmée à version égale : seul SON changement est écrit ;
//   (g) interrupteur AUS : la porte neuve = l'ancienne, sur un jeu varié ;
//   (h) sans session, clé hors des trois : comme l'ancienne.
//  state:antraege sous schreib_zeile.antraege : la marque « à côté de la
//  porte » devient la gardienne de la personne — la Verwaltung qui traite un
//  AUTRE passe, celle qui traite la MÊME personne est refusée ; par l'ancienne
//  porte elle est refusée dans les deux cas (l'état d'aujourd'hui).
//  LB_ROT=1 : la même base SANS la migration (le banc doit être rouge).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { baseAufbauen, setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { ZEILE_A_DOMAENEN, zeileAWaechterBereiche, bereich } from "../../lib/umzug/zeileA.js";

export const LB = "20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql";
const ROT = process.env.LB_ROT === "1";

const urlaub = (id, wer, maId, status, mehr = {}) => ({ id, name: wer, maId, typ: "Urlaub", von: "2026-12-0" + id.slice(-1), bis: "2026-12-0" + id.slice(-1), status, ...mehr });
// Par clé : la valeur de départ ; la demande neuve d'Anna / de Bert ; ce que la Disposition fait à UNE AUTRE
// demande de Bert (statut, montant) ; la demande que Bert ET la Disposition touchent ; un geste interdit.
const WELT = {
  "state:fuelreq": {
    start: { anfragen: [{ id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "angenommen" },
                        { id: "an-b0", maId: "bert-b", name: "Bert Brandt", status: "eingereicht", betrag: 60 },
                        { id: "an-b1", maId: "bert-b", name: "Bert Brandt", status: "angenommen" }],
      transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }, { id: "tx-b1", anfrageId: "an-b1", betrag: 40 }],
      belege: [{ id: "bl-a", transaktionId: "tx-a", status: "fehlt" }, { id: "bl-b1", transaktionId: "tx-b1", status: "fehlt" }],
      bewegungen: [], konten: {}, chats: [] },
    anna: (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-a2", maId: "anna-a", status: "eingereicht" }] }),
    bert: (s, n = 2) => ({ ...s, anfragen: [...s.anfragen, { id: "an-b" + n, maId: "bert-b", status: "eingereicht" }] }),
    hat: (v, id) => v.anfragen.some((a) => a.id === id), neuA: "an-a2", neuB: (n = 2) => "an-b" + n,
    dispoAndere: (v) => ({ ...v, anfragen: v.anfragen.map((a) => (a.id === "an-b0" ? { ...a, status: "angenommen", betragFreigegeben: 55, bearbeiter: "Dispo" } : a)),
      transaktionen: [...v.transaktionen, { id: "tx-b0", anfrageId: "an-b0", betrag: 55 }], belege: [...v.belege, { id: "bl-b0", transaktionId: "tx-b0", status: "fehlt" }] }),
    andereDa: (v) => v.anfragen.find((a) => a.id === "an-b0").betragFreigegeben === 55 && v.transaktionen.some((t) => t.id === "tx-b0") && v.belege.some((b) => b.id === "bl-b0"),
    dispoSelbe: (v) => ({ ...v, belege: v.belege.map((b) => (b.id === "bl-b1" ? { ...b, status: "geprueft", belegBetrag: 38 } : b)) }),
    bertSelbe: (s) => ({ ...s, belege: s.belege.map((b) => (b.id === "bl-b1" ? { ...b, status: "eingereicht", belegBetrag: 45 } : b)) }),
    selbe: /^belege\/bl-b1 \(eintrag\)$/,
    verboten: (s) => ({ ...s, anfragen: [...s.anfragen, { id: "an-b9", maId: "bert-b", status: "freigegeben" }] }),
  },
  "state:antraege": {
    start: [urlaub("u-a1", "Anna Arndt", "anna-a", "beantragt"), urlaub("u-b0", "Bert Brandt", "bert-b", "beantragt"),
            urlaub("u-b1", "Bert Brandt", "bert-b", "rueckfrage")],
    anna: (l) => [...l, urlaub("u-a2", "Anna Arndt", "anna-a", "beantragt")],
    bert: (l, n = 2) => [...l, urlaub("u-b" + n, "Bert Brandt", "bert-b", "beantragt")],
    hat: (v, id) => v.some((a) => a.id === id), neuA: "u-a2", neuB: (n = 2) => "u-b" + n,
    dispoAndere: (v) => v.map((a) => (a.id === "u-b0" ? { ...a, status: "genehmigt", entschiedenVon: "Dispo" } : a)),
    andereDa: (v) => v.find((a) => a.id === "u-b0").status === "genehmigt",
    dispoSelbe: (v) => v.map((a) => (a.id === "u-b1" ? { ...a, status: "genehmigt", entschiedenVon: "Dispo" } : a)),
    bertSelbe: (l) => l.map((a) => (a.id === "u-b1" ? { ...a, status: "eingereicht", rueckfrageAntwort: "Ja, bitte." } : a)),
    selbe: /^\/u-b1 \(eintrag\)$/,
    verboten: (l) => l.map((a) => (a.id === "u-b1" ? { ...a, status: "genehmigt" } : a)),
  },
  "state:sonstige_antraege": {
    start: { antraege: [{ id: "s-a", mitarbeiterId: "anna-a", typ: "vorschuss", status: "beantragt", betrag: 80 },
                        { id: "s-b0", mitarbeiterId: "bert-b", typ: "vorschuss", status: "beantragt", betrag: 100 },
                        { id: "s-b1", mitarbeiterId: "bert-b", typ: "vorschuss", status: "beantragt", betrag: 120 }], checkins: [] },
    anna: (s) => ({ ...s, antraege: [...s.antraege, { id: "s-a2", mitarbeiterId: "anna-a", typ: "vorschuss", status: "beantragt" }] }),
    bert: (s, n = 2) => ({ ...s, antraege: [...s.antraege, { id: "s-b" + n, mitarbeiterId: "bert-b", typ: "vorschuss", status: "beantragt" }] }),
    hat: (v, id) => v.antraege.some((a) => a.id === id), neuA: "s-a2", neuB: (n = 2) => "s-b" + n,
    dispoAndere: (v) => ({ ...v, antraege: v.antraege.map((a) => (a.id === "s-b0" ? { ...a, status: "genehmigt", betrag: 90 } : a)) }),
    andereDa: (v) => { const a = v.antraege.find((x) => x.id === "s-b0"); return a.status === "genehmigt" && a.betrag === 90; },
    dispoSelbe: (v) => ({ ...v, antraege: v.antraege.map((a) => (a.id === "s-b1" ? { ...a, status: "genehmigt", betrag: 110 } : a)) }),
    bertSelbe: (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === "s-b1" ? { ...a, status: "entfallen" } : a)) }),
    selbe: /^antraege\/s-b1 \(eintrag\)$/,
    verboten: (s) => ({ ...s, antraege: s.antraege.map((a) => (a.id === "s-b1" ? { ...a, status: "genehmigt" } : a)) }),
  },
};
const SCHLUESSEL = Object.keys(WELT);

const KONTO = { ...U, master: "00000000-0000-4000-8000-0000000a4a09" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(wer ? { sub: KONTO[wer], role: "authenticated" } : { role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** La part comme le client la reçoit : le TEXTE, la valeur, la version. */
async function teil(wer, key) {
  const r = await als(wer, async () => (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r);
  return r ? { text: r.value, value: JSON.parse(r.value), version: Number(r.version) } : null;
}
const ruf = (fn, wer, args) => als(wer, async () => {
  try { return { ok: true, r: (await q(`select public.${fn}(${args.map((_, i) => "$" + (i + 1)).join(", ")}) r`, args))[0].r }; }
  catch (e) { return { ok: false, code: e.code, hint: e.hint || null, detail: e.detail || null, message: String(e.message || e).split("\n")[0] }; }
});
const alt = (wer, key, wert, version) => ruf("app_state_eigen_schreiben", wer, [key, JSON.stringify(wert), version]);
const lot1 = (wer, key, wert, version, basis) => ruf("app_state_eigen_schreiben_zeile", wer, [key, JSON.stringify(wert), version, basis]);
const neu = (wer, key, wert, version, basis) => ruf("app_state_eigen_schreiben_eintrag", wer, [key, typeof wert === "string" ? wert : JSON.stringify(wert), version, basis]);
const schalter = (karte) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
const zurueck = (key) => setzen(db, key, WELT[key].start);
/** La Disposition écrit (hors session Mitarbeiter) : la version de la clé monte. */
const dispo = async (key, fn) => { const v = await lesen(db, key); await setzen(db, key, fn(v.value)); };
const stand = async (key) => JSON.stringify(await q("select value::jsonb as value, version from public.app_state where key = $1", [key]));
const EIN = { eigen_eintrag: "ein", eigen_zeile: "ein" };

beforeAll(async () => {
  db = await baseAufbauen({ ohne: ROT ? [LB] : [] });
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" }] });
  await db.query("insert into auth.users (id, email) values ($1, 'master@test')", [KONTO.master]);
  await db.query("insert into public.profiles (id, email, role, drole, name) values ($1, 'master@test', 'disposition', 'master', 'Vera Verwaltung')", [KONTO.master]);
  for (const k of SCHLUESSEL) await zurueck(k);
  await schalter(EIN);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT B · le décor", () => {
  it("la migration : des fonctions seulement (hors corps : ni table, ni donnée, ni déclencheur, ni interrupteur posé)", async () => {
    const sql = fs.readFileSync(`supabase/migrations/${LB}`, "utf8").replace(/^\s*--.*$/gm, "").replace(/\$\$[\s\S]*?\$\$/g, "$$$$");
    expect(sql).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b|\binsert\s+into\b|\bupdate\s+public|\balter\s+table|\bcreate\s+(table|trigger|policy)/i);
    const f = await q("select proname, prosecdef from pg_proc where proname like 'app_state_eigen_eintrag%' or proname = 'app_state_eigen_schreiben_eintrag' order by 1");
    expect(f.map((x) => x.proname)).toEqual(["app_state_eigen_eintrag_an", "app_state_eigen_eintrag_bereiche", "app_state_eigen_eintrag_fuegen", "app_state_eigen_eintrag_nz", "app_state_eigen_schreiben_eintrag"]);
    // seule la porte est ouverte au client ; les aides ne s'appellent pas de dehors
    const g = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
                         from pg_proc p where p.proname like 'app_state_eigen_eintrag%' or p.proname = 'app_state_eigen_schreiben_eintrag' order by 1`);
    expect(g.filter((x) => x.a).map((x) => x.proname)).toEqual(["app_state_eigen_schreiben_eintrag"]);
    expect(g.filter((x) => x.n)).toEqual([]);
  });
  it("chaque clé : Anna et Bert lisent leur part, sans les demandes de l'autre", async () => {
    for (const k of SCHLUESSEL) {
      const a = await teil("anna", k), b = await teil("bert", k);
      expect(a && b, k).toBeTruthy();
      expect(b.text, k).not.toMatch(/an-a|u-a1|s-a"/);
      expect(a.text, k).not.toMatch(/an-b|u-b|s-b/);
    }
  });
});

for (const k of SCHLUESSEL) {
  const W = WELT[k];
  describe(`LOT B · ${k}`, () => {
    it("(a) deux Mitarbeiter, la même version, deux demandes : les deux passent, les deux sont là", async () => {
      await zurueck(k);
      const a = await teil("anna", k), b = await teil("bert", k);
      expect(a.version).toBe(b.version);
      const r1 = await neu("anna", k, W.anna(a.value), a.version, a.text);
      expect(r1, JSON.stringify(r1)).toMatchObject({ ok: true });
      const r2 = await neu("bert", k, W.bert(b.value), b.version, b.text);
      expect(r2, JSON.stringify(r2)).toMatchObject({ ok: true });
      const v = (await lesen(db, k)).value;
      expect(W.hat(v, W.neuA) && W.hat(v, W.neuB())).toBe(true);
      expect((await lesen(db, k)).version).toBe(a.version + 2);
    });

    it("(b) la Disposition traite UNE AUTRE demande de Bert pendant qu'il envoie la sienne : il passe, la décision reste", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      await dispo(k, W.dispoAndere);
      const vor = await stand(k);
      // l'état d'aujourd'hui : l'ancienne porte refuse ; celle du lot 1 aussi (SA part a changé)
      expect(await alt("bert", k, W.bert(b.value), b.version)).toMatchObject({ ok: false, code: "PT409" });
      expect(await lot1("bert", k, W.bert(b.value), b.version, b.text)).toMatchObject({ ok: false, code: "PT409" });
      expect(await stand(k)).toBe(vor);
      const r = await neu("bert", k, W.bert(b.value), b.version, b.text);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true, r: { version: b.version + 2, eintrag: true } });
      const v = (await lesen(db, k)).value;
      expect(W.hat(v, W.neuB()), "sa demande est là").toBe(true);
      expect(W.andereDa(v), "la décision de la Disposition est restée").toBe(true);
      // et sa part de maintenant porte les deux
      const nach = await teil("bert", k);
      expect(W.hat(nach.value, W.neuB())).toBe(true);
    });

    it("(b') dans l'autre ordre : il envoie, puis la Disposition traite l'autre demande — les deux restent", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      expect(await neu("bert", k, W.bert(b.value), b.version, b.text)).toMatchObject({ ok: true });
      await dispo(k, W.dispoAndere);
      const v = (await lesen(db, k)).value;
      expect(W.hat(v, W.neuB()) && W.andereDa(v)).toBe(true);
    });

    it("(c) la MÊME demande, deux écritures : la seconde est refusée, nommée, rien n'est écrasé", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      await dispo(k, W.dispoSelbe);
      const vor = await stand(k);
      const r = await neu("bert", k, W.bertSelbe(b.value), b.version, b.text);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "PT409", hint: "eigen_eintrag" });
      expect(r.detail).toMatch(W.selbe);
      expect(await stand(k)).toBe(vor);
      // après relecture, le même geste repasse par les gardes d'aujourd'hui (accepté ou refusé PAR ELLES, plus par la collision)
      const b2 = await teil("bert", k);
      const r2 = await neu("bert", k, W.bertSelbe(b2.value), b2.version, b2.text);
      const a2 = await (async () => { await setzen(db, k, JSON.parse(JSON.parse(vor)[0] ? JSON.stringify(JSON.parse(vor)[0].value) : "null")); const t = await teil("bert", k); return alt("bert", k, W.bertSelbe(t.value), t.version); })();
      expect({ ok: r2.ok, code: r2.code || null }).toEqual({ ok: a2.ok, code: a2.code || null });
    });

    it("(d) statut, montant, validation : refusés au Mitarbeiter comme par l'ancienne porte — version égale ET version bougée", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      const a = await alt("bert", k, W.verboten(b.value), b.version);
      expect(a, JSON.stringify(a)).toMatchObject({ ok: false, code: "42501" });
      await zurueck(k);
      const b1 = await teil("bert", k);
      const vor = await stand(k);
      const n = await neu("bert", k, W.verboten(b1.value), b1.version, b1.text);
      expect(n).toMatchObject({ ok: false, code: "42501" });
      expect(n.message).toBe(a.message);
      expect(await stand(k)).toBe(vor);
      await dispo(k, W.dispoAndere);   // la clé bouge, pas la ligne qu'il veut forcer
      const vor2 = await stand(k);
      expect(await neu("bert", k, W.verboten(b1.value), b1.version, b1.text)).toMatchObject({ ok: false, code: "42501" });
      expect(await stand(k)).toBe(vor2);
    });

    it("(e) deuxième téléphone : une demande À LUI est née entre-temps → sa naissance est refusée (geburt), il relit", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      expect(await neu("bert", k, W.bert(b.value, 7), b.version, b.text)).toMatchObject({ ok: true });   // téléphone 1
      const vor = await stand(k);
      const r = await neu("bert", k, W.bert(b.value, 8), b.version, b.text);                             // téléphone 2, même lecture
      expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "PT409", hint: "eigen_eintrag" });
      expect(r.detail).toMatch(/\(geburt\)$/);
      expect(await stand(k)).toBe(vor);
    });

    it("(f) base périmée à version ÉGALE (l'écran n'a pas relu après une écriture fondue) : seul SON changement est écrit", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      await dispo(k, W.dispoAndere);
      const w1 = W.bert(b.value, 2);
      const r1 = await neu("bert", k, w1, b.version, b.text);
      expect(r1).toMatchObject({ ok: true, r: { eintrag: true } });
      // geste suivant, bâti sur w1 (qui ne porte PAS la décision de la Disposition), à la version rendue
      const r2 = await neu("bert", k, W.bert(w1, 3), r1.r.version, JSON.stringify(w1));
      expect(r2, JSON.stringify(r2)).toMatchObject({ ok: true });
      const v = (await lesen(db, k)).value;
      expect(W.hat(v, W.neuB(2)) && W.hat(v, W.neuB(3))).toBe(true);
      expect(W.andereDa(v), "la décision n'a pas été renvoyée en arrière").toBe(true);
    });

    it("(g) interrupteur AUS : la porte neuve répond et écrit exactement comme l'ancienne", async () => {
      const faelle = [
        (b) => [W.bert(b.value), b.version, b.text],            // passe
        (b) => [W.bert(b.value), b.version - 1, b.text],        // version périmée
        (b) => [W.verboten(b.value), b.version, b.text],        // geste interdit
        (b) => [W.bertSelbe(b.value), b.version, b.text],       // sa ligne
        (b) => ["{kaputt", b.version, b.text],                  // illisible
        (b) => [W.bert(b.value), null, b.text],                 // sans version
      ];
      try {
        await schalter({ eigen_zeile: "ein" });
        for (const [i, fall] of faelle.entries()) {
          await zurueck(k);
          const b = await teil("bert", k); const [w, v, basis] = fall(b);
          const a = await ruf("app_state_eigen_schreiben", "bert", [k, typeof w === "string" ? w : JSON.stringify(w), v]);
          const sa = JSON.parse(await stand(k))[0].value;
          await zurueck(k);
          const b2 = await teil("bert", k); const [w2, v2] = fall(b2);
          const n = await neu("bert", k, w2, v2, basis === b.text ? b2.text : basis);
          const sn = JSON.parse(await stand(k))[0].value;
          expect({ ok: n.ok, code: n.code || null, message: n.message || null, hint: n.hint }, `${k} cas ${i}`)
            .toEqual({ ok: a.ok, code: a.code || null, message: a.message || null, hint: a.hint });
          if (a.ok) expect({ ...n.r, version: 0 }).toEqual({ ...a.r, version: 0 });
          expect(sn, `${k} cas ${i} : même valeur stockée`).toEqual(sa);
        }
        // et le cas (b) retombe dans le refus d'aujourd'hui, sans hint
        await zurueck(k);
        const b = await teil("bert", k);
        await dispo(k, W.dispoAndere);
        const r = await neu("bert", k, W.bert(b.value), b.version, b.text);
        expect(r).toMatchObject({ ok: false, code: "PT409", hint: null });
      } finally { await schalter(EIN); }
    });

    it("(g') l'interrupteur par clé : « ein » pour elle seule, « aus » pour elle sous le général", async () => {
      const b0 = async () => { await zurueck(k); const b = await teil("bert", k); await dispo(k, W.dispoAndere); return b; };
      try {
        await schalter({ ["eigen_eintrag." + k]: "ein" });
        let b = await b0();
        expect(await neu("bert", k, W.bert(b.value), b.version, b.text)).toMatchObject({ ok: true });
        await schalter({ eigen_eintrag: "ein", ["eigen_eintrag." + k]: "aus" });
        b = await b0();
        expect(await neu("bert", k, W.bert(b.value), b.version, b.text)).toMatchObject({ ok: false, code: "PT409", hint: null });
      } finally { await schalter(EIN); }
    });

    it("(h) sans session, sans base, sans version : l'ancienne porte, telle quelle", async () => {
      await zurueck(k);
      const b = await teil("bert", k);
      const a = await ruf("app_state_eigen_schreiben", null, [k, JSON.stringify(W.bert(b.value)), b.version]);
      const n = await ruf("app_state_eigen_schreiben_eintrag", null, [k, JSON.stringify(W.bert(b.value)), b.version, b.text]);
      expect(a.ok).toBe(false);
      expect({ code: n.code, message: n.message }).toEqual({ code: a.code, message: a.message });
      await dispo(k, W.dispoAndere);
      expect(await neu("bert", k, W.bert(b.value), b.version, null)).toMatchObject({ ok: false, code: "PT409", hint: null });
    });
  });
}

describe("LOT B · hors des trois clés, rien ne change", () => {
  it("state:ist (lot 1) et une clé sans part : la porte neuve = l'ancienne", async () => {
    await setzen(db, "state:verf", { "anna-a": { "2026-11-03": "ja" }, "bert-b": { "2026-11-03": "ja" } });
    const b = await teil("bert", "state:verf");
    await setzen(db, "state:verf", { "anna-a": { "2026-11-03": "nein" }, "bert-b": { "2026-11-03": "ja" } });   // la ligne d'Anna bouge
    const w = { ...b.value, "bert-b": { "2026-11-03": "nein" } };
    expect(await neu("bert", "state:verf", w, b.version, b.text)).toMatchObject({ ok: false, code: "PT409", hint: null });
    const a = await ruf("app_state_eigen_schreiben", "bert", ["state:lohn", "{}", 1]);
    const n = await ruf("app_state_eigen_schreiben_eintrag", "bert", ["state:lohn", "{}", 1, "{}"]);
    expect(a.ok).toBe(false);
    expect({ ok: n.ok, code: n.code, message: n.message }).toEqual({ ok: a.ok, code: a.code, message: a.message });
  });
});

describe("LOT B · la fusion par ligne (app_state_eigen_eintrag_fuegen)", () => {
  const f = async (b, w, j, ids = ["bert-b"], name = "bert brandt") =>
    (await q("select public.app_state_eigen_eintrag_fuegen($1::jsonb, $2::jsonb, $3::jsonb, $4::text[], $5) r", [JSON.stringify(b), JSON.stringify(w), JSON.stringify(j), ids, name]))[0].r;
  const e = (id, x = {}) => ({ id, maId: "bert-b", ...x });
  it("naissance en tête, en queue, au milieu : à la place qu'il lui a donnée, dans la liste de MAINTENANT", async () => {
    const b = [e("1"), e("2")], j = [e("1", { s: "x" }), e("2"), { id: "9", maId: "anna-a" }];
    expect((await f(b, [...b, e("n")], j)).wert.map((x) => x.id)).toEqual(["1", "2", "n", "9"]);
    expect((await f(b, [e("n"), ...b], j)).wert.map((x) => x.id)).toEqual(["n", "1", "2", "9"]);
    expect((await f(b, [e("1"), e("n"), e("2")], j)).wert).toEqual([e("1", { s: "x" }), e("n"), e("2"), { id: "9", maId: "anna-a" }]);
  });
  it("modification et retrait de SA ligne : appliqués ; la ligne changée par un autre : gardée telle que maintenant", async () => {
    const b = [e("1"), e("2"), e("3")], j = [e("1", { s: "dispo" }), e("2"), e("3")];
    expect((await f(b, [e("1"), e("2", { t: "ich" })], j)).wert).toEqual([e("1", { s: "dispo" }), e("2", { t: "ich" })]);
  });
  it("même ligne des deux côtés : refus nommé ; retrait d'une ligne changée : refus", async () => {
    const b = [e("1"), e("2")], j = [e("1", { status: "genehmigt" }), e("2")];
    expect(await f(b, [e("1", { betrag: 5 }), e("2")], j)).toEqual({ ok: false, teil: "", id: "1", grund: "eintrag" });
    expect(await f(b, [e("2")], j)).toEqual({ ok: false, teil: "", id: "1", grund: "eintrag" });
    expect(await f({ l: b }, { l: [e("1", { betrag: 5 }), e("2")] }, { l: j })).toEqual({ ok: false, teil: "l", id: "1", grund: "eintrag" });
  });
  it("champ hors liste : le sien passe, celui d'un autre reste, le même des deux côtés est refusé", async () => {
    const b = { a: 1, k: { x: 1 }, l: [e("1")] };
    expect((await f(b, { ...b, a: 2 }, { ...b, k: { x: 2 } })).wert).toEqual({ a: 2, k: { x: 2 }, l: [e("1")] });
    expect(await f(b, { ...b, a: 2 }, { ...b, a: 3 })).toEqual({ ok: false, teil: "a", id: "", grund: "feld" });
    expect((await f(b, { k: { x: 1 }, l: [e("1")] }, { ...b, z: 1 })).wert).toEqual({ k: { x: 1 }, l: [e("1")], z: 1 });   // il retire « a », un autre ajoute « z »
  });
  it("naissance : la ligne d'un AUTRE née entre-temps ne gêne pas ; la sienne (id, nom, cible, ou sans propriétaire) refuse", async () => {
    const b = [e("1")], w = [e("1"), e("n")];
    expect((await f(b, w, [e("1"), { id: "9", maId: "anna-a", name: "Anna Arndt" }])).ok).toBe(true);
    for (const x of [{ id: "9", maId: "bert-b" }, { id: "9", name: "Bert  BRANDT" }, { id: "9", mitarbeiterId: "anna-a", zielMitarbeiterId: "bert-b" }, { id: "9", transaktionId: "t" }])
      expect(await f(b, w, [e("1"), x]), JSON.stringify(x)).toEqual({ ok: false, teil: "", id: "9", grund: "geburt" });
  });
  it("liste sans id : un seul champ (pas de fusion) ; formes mêlées : refus « form »", async () => {
    expect(await f({ l: [1, 2] }, { l: [1, 2, 3] }, { l: [1, 2, 4] })).toEqual({ ok: false, teil: "l", id: "", grund: "feld" });
    expect((await f({ l: [1, 2], a: 1 }, { l: [1, 2, 3], a: 1 }, { l: [1, 2], a: 2 })).wert).toEqual({ l: [1, 2, 3], a: 2 });
    expect(await f([e("1")], { a: 1 }, [e("1"), e("2")])).toMatchObject({ ok: false, grund: "form" });
  });
});

describe("LOT B · state:antraege sous schreib_zeile.antraege : la marque devient la gardienne de la personne", () => {
  const K = "state:antraege";
  const D = ZEILE_A_DOMAENEN.find((d) => d.domaene === "antraege");
  /** Le geste de la Verwaltung comme lib/umzug/d9.js#zeileASchreiben : la ligne (CAS par `alt`) + ses gardiennes. */
  async function verwaltung(basis, wert, basisV) {
    const aenderungen = [];
    for (const n of wert) { const a = basis.find((x) => x.id === n.id); if (JSON.stringify(a) !== JSON.stringify(n)) aenderungen.push({ teil: "", id: n.id, alt: a || null, neu: JSON.stringify(n), basis_v: basisV }); }
    for (const b of zeileAWaechterBereiche(D, basis, wert)) aenderungen.push({ teil: "*waechter", id: b, basis_v: basisV });
    return als(WER, async () => (await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [K, JSON.stringify(aenderungen)]))[0].r);
  }
  const WER = "master";   // la Verwaltung : un profil qui lit et écrit la clé entière
  const entscheiden = (id) => (l) => l.map((a) => (a.id === id ? { ...a, status: "genehmigt", entschiedenVon: "Verwaltung" } : a));
  const an = async () => { await schalter({ ...EIN, "schreib_zeile.antraege": "ein" }); await zurueck(K); await q("select public.kv_zeilen_rueckfuellen('antraege', true)"); };

  it("la Verwaltung traite la demande d'ANNA pendant que BERT envoie la sienne : les deux passent (ancienne porte : elle est refusée)", async () => {
    try {
      for (const tuer of ["alt", "neu"]) {
        await an();
        const v = await lesen(db, K), b = await teil("bert", K);
        const r = tuer === "alt" ? await alt("bert", K, WELT[K].bert(b.value), b.version) : await neu("bert", K, WELT[K].bert(b.value), b.version, b.text);
        expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
        const g = await verwaltung(v.value, entscheiden("u-a1")(v.value), v.version);
        if (tuer === "alt") expect(g, "aujourd'hui : refusée à cause de la marque").toMatchObject({ ok: false, grund: "konflikt", teil: "*waechter" });
        else {
          expect(g, JSON.stringify(g)).toMatchObject({ ok: true });
          const fin = (await lesen(db, K)).value;
          expect(fin.find((a) => a.id === "u-a1").status).toBe("genehmigt");
          expect(fin.some((a) => a.id === "u-b2")).toBe(true);
          // les lignes par demande suivent la copie (trg_97, inchangé)
          const zeilen = await q("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null order by 1", [K]);
          expect(zeilen.map((z) => z.eintrag_id)).toEqual(fin.map((a) => a.id).sort());
          for (const z of zeilen) expect(z.daten).toEqual(fin.find((a) => a.id === z.eintrag_id));
        }
      }
    } finally { await schalter(EIN); }
  });

  it("la Verwaltung traite une demande de BERT pendant qu'il en envoie une autre : refusée (sa règle par personne doit relire), puis passe", async () => {
    try {
      await an();
      const v = await lesen(db, K), b = await teil("bert", K);
      expect(await neu("bert", K, WELT[K].bert(b.value), b.version, b.text)).toMatchObject({ ok: true });
      const g = await verwaltung(v.value, entscheiden("u-b0")(v.value), v.version);
      expect(g).toMatchObject({ ok: false, grund: "konflikt", teil: "*waechter", id: "p:bert brandt" });
      const v2 = await lesen(db, K);
      expect(await verwaltung(v2.value, entscheiden("u-b0")(v2.value), v2.version)).toMatchObject({ ok: true });
    } finally { await schalter(EIN); }
  });

  it("la marque d'un VRAI passage à côté (ancien client) reste : la porte neuve ne l'efface jamais", async () => {
    try {
      await an();
      const v = await lesen(db, K);
      const a = await teil("anna", K);
      expect(await alt("anna", K, WELT[K].anna(a.value), a.version)).toMatchObject({ ok: true });      // ancien client : marque posée
      const marke = Number((await q("select version from public.kv_zeilen_fremd where schluessel = $1", [K]))[0].version);
      const b = await teil("bert", K);
      expect(await neu("bert", K, WELT[K].bert(b.value), b.version, b.text)).toMatchObject({ ok: true });
      expect(Number((await q("select version from public.kv_zeilen_fremd where schluessel = $1", [K]))[0].version)).toBe(marke);
      expect(await verwaltung(v.value, entscheiden("u-a1")(v.value), v.version)).toMatchObject({ ok: false, grund: "konflikt" });   // base d'avant le passage à côté
    } finally { await schalter(EIN); }
  });

  it("nom hors Latin-1 : la zone n'est pas calculable à l'identique → la marque reste (le refus d'aujourd'hui)", async () => {
    try {
      await schalter({ ...EIN, "schreib_zeile.antraege": "ein" });
      await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
        { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandtş", email: "bert@test", tel: "2" }] });
      await setzen(db, K, [urlaub("u-a1", "Anna Arndt", "anna-a", "beantragt")]);
      await q("select public.kv_zeilen_rueckfuellen('antraege', true)");
      const v = await lesen(db, K), b = await teil("bert", K);
      expect(await neu("bert", K, [...b.value, urlaub("u-b2", "Bert Brandtş", "bert-b", "beantragt")], b.version, b.text)).toMatchObject({ ok: true });
      expect(await verwaltung(v.value, entscheiden("u-a1")(v.value), v.version)).toMatchObject({ ok: false, grund: "konflikt", teil: "*waechter" });
    } finally {
      await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
        { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" }] });
      await schalter(EIN);
    }
  });

  it("les zones du serveur = celles du client (zeileA.js), caractère par caractère sur tout le Latin-1", async () => {
    const namen = ["Bert Brandt", "  Änne   MÜLLER-Lüdenscheid ", "ÀÉÎÕÜ Þorn ß×÷ÿ", "a\tb\nc d", "", " ", "O'Neil, J.-P."];
    let alle = ""; for (let c = 0x20; c <= 0xff; c++) if (c < 0x7f || c >= 0xa0) alle += String.fromCharCode(c);
    namen.push(alle, "x" + alle.toUpperCase().slice(0, 60));
    for (const n of namen) {
      const r = (await q("select public.app_state_eigen_eintrag_nz($1) r", [n]))[0].r;
      const js = bereich("p", n)[0];
      expect("p:" + (r === "" ? "*" : r), JSON.stringify(n)).toBe(js);
    }
    for (const n of ["Bert Brandtş", "Ünal İbrahim", "李", "a b", "a\u0085b"])
      expect((await q("select public.app_state_eigen_eintrag_nz($1) r", [n]))[0].r, n).toBeNull();
    const zonen = async (vor, nach) => (await q("select public.app_state_eigen_eintrag_bereiche('state:antraege', $1::jsonb, $2::jsonb) r", [JSON.stringify(vor), JSON.stringify(nach)]))[0].r;
    const paare = [
      [[urlaub("u-1", "Anna Arndt", "anna-a", "beantragt")], [urlaub("u-1", "Anna Arndt", "anna-a", "beantragt"), { ...urlaub("u-2", " Bert  BRANDT", "bert-b", "beantragt"), clientRequestId: "Ruf-7" }]],
      [[urlaub("u-1", "Anna Arndt", "anna-a", "beantragt"), urlaub("u-2", "Bert Brandt", "bert-b", "beantragt")], [urlaub("u-1", "Anna Arndt", "anna-a", "storniert")]],
      [[{ id: "u-1", typ: "Urlaub" }], [{ id: "u-1", typ: "Urlaub", name: null, status: "x" }]],
    ];
    for (const [vor, nach] of paare) expect((await zonen(vor, nach)).sort(), JSON.stringify(nach)).toEqual(zeileAWaechterBereiche(D, vor, nach));
    expect(await zonen([{ id: "u-1", name: 5 }], [])).toBeNull();
    expect(await zonen([{ name: "ohne id" }], [])).toBeNull();
    expect((await q("select public.app_state_eigen_eintrag_bereiche('state:fuelreq', '[]'::jsonb, '[]'::jsonb) r"))[0].r).toBeNull();
  });
});
