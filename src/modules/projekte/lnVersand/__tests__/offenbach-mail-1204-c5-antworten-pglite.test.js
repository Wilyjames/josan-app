// ============================================================
//  M10-C5 (04.12.2026) — réponses de la propriétaire aux défauts D-C3-5, D-C3-6, D-C3-10 (rapports/C/DEFAUTS.md),
//  chacune sous SA clé read_from (lnMailRegeln1204.js). Même décor que C3 (offenbach-mail-1204-welt.js) : la VRAIE
//  fonction de bord ln-mail, PGlite, Microsoft Graph SIMULÉ, données inventées (@example.com).
//  AUS (clé absente, « aus », autre valeur) : l'envoi d'hier (mêmes messages Graph, mêmes lignes) ; AN : la réponse.
//  Les bancs de C3 (…-defauts-pglite) restent rouges sous AUS : c'est voulu (la clé n'y est pas posée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { weltAufbauen, PF, PK, PL, PM, W51 } from "./offenbach-mail-1204-welt.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { await w.ende(); });

const KEYS = ["ln:mail_nummer_pflicht_1204", "ln:mail_baustelle_1204", "ln:mail_verlauf_1204", "ln:mail_signatur_pflicht_1204"];
const schalten = (werte) => w.q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(werte)]);
const alle = (wert) => schalten(Object.fromEntries(KEYS.map((k) => [k, wert])));
const verlaufZeilen = () => w.q("select aktion, domaene, nachher, ref_text, payload from public.event_log where aktion = 'ln_mail_versendet' order by id");
const dok = async (id) => JSON.parse((await w.q("select value from public.app_state where key = 'state:dokumente'"))[0].value).find((d) => d.id === id);
/** Ce que l'envoi a produit, sans les ids/horodatages variables. */
const bild = (r) => ({ r: { ok: r.ok, grund: r.grund ?? null, lns: r.lns ?? null }, post: w.graph.postfach.map((x) => ({ s: x.message.subject, t: x.message.body.content,
  f: x.message.attachments.map((a) => a.name) })) });

describe("AUS (clés absentes, « aus », « true ») = l'envoi d'hier", () => {
  for (const p of [PF, PK, PM]) {
    it(`${p.titel} : mêmes messages et même réponse qu'avec les clés absentes ; aucune trace nouvelle`, async () => {
      const ref = bild(await w.ruf("senden", { projekt_key: p.id, tag: W51 }));
      await w.ende(); await w.beginn();
      for (const wert of ["aus", "true"]) {
        await alle(wert);
        expect(bild(await w.ruf("senden", { projekt_key: p.id, tag: W51 }))).toEqual(ref);
        expect(await verlaufZeilen()).toEqual([]);
        await w.ende(); await w.beginn();
      }
    });
  }
});

describe("D-C3-5 AN (ln:mail_nummer_pflicht_1204) : un LN sans numéro ne part pas", () => {
  it("projet sans lettre : refus dit, rien ne part, cloche au LN-Management", async () => {
    await schalten({ "ln:mail_nummer_pflicht_1204": "an" });
    const r = await w.ruf("senden", { projekt_key: PM.id, tag: W51 });
    expect(r).toMatchObject({ ok: false, grund: "ohne_nummer" });
    expect(r.meldung).toMatch(/ohne Nummer/);
    expect(w.graph.postfach).toHaveLength(0);
    expect(await w.versand()).toHaveLength(0);
    const gl = await w.glocken("fehler");
    expect(gl.length).toBeGreaterThan(0);
    expect(gl[0]).toMatchObject({ titel: "LN ohne Nummer — nicht gesendet" });
    expect(gl[0].text).toContain("F/K/L/M");
    expect(gl.every((g) => !/@/.test(g.text))).toBe(true);
  });
  it("l'aperçu le dit aussi ; un projet numéroté part comme hier", async () => {
    await schalten({ "ln:mail_nummer_pflicht_1204": "an" });
    expect(await w.ruf("vorschau", { projekt_key: PM.id, tag: W51 })).toMatchObject({ ok: true, vorschau: null, grund: "ohne_nummer" });
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: true });
    expect(w.graph.postfach[0].message.subject).toContain("[LN F-2026-0001]");
  });
  it("le Termin du lundi : rien ne part pour le projet sans lettre, la cloche sonne", async () => {
    await schalten({ "ln:mail_nummer_pflicht_1204": "an" });
    const { vi } = await import("vitest");
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-21T07:05:00Z"));
    try {
      await w.dienst();
      expect(w.graph.postfach.some((x) => x.message.attachments.some((a) => /^LN-/.test(a.name)))).toBe(false);
      expect((await w.glocken("fehler")).some((g) => g.titel === "LN ohne Nummer — nicht gesendet")).toBe(true);
    } finally { vi.useRealTimers(); }
  });
});

describe("D-C3-6 AN (ln:mail_baustelle_1204) : pas de « (, …) » ; Baustelle de l'Einsatzleiter", () => {
  it("projet sans Baustellen, LN sans Baustelle : « (G011513011) »", async () => {
    await schalten({ "ln:mail_baustelle_1204": "an" });
    await w.ruf("senden", { projekt_key: PK.id, tag: W51 });
    const t = w.graph.postfach[0].message.body.content;
    expect(t).toContain("BS OFF Kaiserlei (G011513011)");
    expect(t).not.toMatch(/\(\s*,|,\s*\)|\(\s*\)/);
  });
  it("projet sans Baustellen, LN avec la Baustelle saisie par l'Einsatzleiter : elle entre au texte", async () => {
    await schalten({ "ln:mail_baustelle_1204": "an" });
    const docs = JSON.parse((await w.q("select value from public.app_state where key = 'state:dokumente'"))[0].value)
      .map((d) => (d.id === "lnk1" ? { ...d, baustelle: "Bf Offenbach-Kaiserlei (erfunden)" } : d));
    await w.setzen("state:dokumente", docs);
    await w.ruf("senden", { projekt_key: PK.id, tag: W51 });
    expect(w.graph.postfach[0].message.body.content).toContain("BS OFF Kaiserlei (Bf Offenbach-Kaiserlei (erfunden), G011513011)");
  });
  it("projet complet : le texte est celui d'hier, à l'octet", async () => {
    const ref = bild(await w.ruf("senden", { projekt_key: PF.id, tag: W51 }));
    await w.ende(); await w.beginn();
    await schalten({ "ln:mail_baustelle_1204": "an" });
    expect(bild(await w.ruf("senden", { projekt_key: PF.id, tag: W51 }))).toEqual(ref);
  });
});

describe("D-C3-10 AN (ln:mail_verlauf_1204) : trace dans les DEUX Verlauf", () => {
  it("envoi réussi : une entrée au Verlauf de l'app (domaine ln, sans adresse) et un pas au Verlauf de chaque document LN", async () => {
    await schalten({ "ln:mail_verlauf_1204": "an" });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: true });
    const [v] = await w.versand();
    const z = await verlaufZeilen();
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ aktion: "ln_mail_versendet", domaene: "ln", ref_text: PF.id });
    expect(z[0].nachher).toContain("LN per E-Mail versendet · 2 LN · 3 Empfänger");
    expect(z[0].payload.details).toMatchObject({ versand_id: Number(v.id), empfaenger_anzahl: 3, message_id: v.internet_message_id });
    expect(JSON.stringify(z[0]).split(String(v.internet_message_id)).join("")).not.toMatch(/@/);   // jamais une adresse
    for (const id of ["lnf1", "lnf2"]) {
      const d = await dok(id);
      const s = d.verlauf[d.verlauf.length - 1];
      expect(s).toMatchObject({ art: "ln_mail_versendet", wer: "LN-Versand", von: "freigegeben", nach: "freigegeben" });
      expect(s.grund).toContain("LN per E-Mail versendet");
    }
    expect((await dok("lnf3")).verlauf || []).toEqual([]);   // non envoyé : rien
  });
  it("une seule trace par envoi (rejouée = « bereits ») ; un échec Graph n'écrit rien", async () => {
    await schalten({ "ln:mail_verlauf_1204": "an" });
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    const [v] = await w.versand();
    expect((await w.q("select public.ln_mail_verlauf_eintragen($1) r", [v.id]))[0].r).toMatchObject({ ok: true, bereits: true });
    expect(await verlaufZeilen()).toHaveLength(1);
    await w.ende(); await w.beginn();
    await schalten({ "ln:mail_verlauf_1204": "an" });
    w.graph.senden["*"] = 403;
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false });
    expect(await verlaufZeilen()).toEqual([]);
    expect(((await dok("lnf1")).verlauf || []).some((s) => s.art === "ln_mail_versendet")).toBe(false);
  });
  it("la fonction relit sa clé : AUS → rien n'est écrit", async () => {
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    const [v] = await w.versand();
    expect((await w.q("select public.ln_mail_verlauf_eintragen($1) r", [v.id]))[0].r).toMatchObject({ ok: false, grund: "aus" });
    expect(await verlaufZeilen()).toEqual([]);
  });
});

describe("C1-D2 AN (ln:mail_signatur_pflicht_1204) : sans signature bureau, le serveur refuse l'envoi", () => {
  const docs = async () => JSON.parse((await w.q("select value from public.app_state where key = 'state:dokumente'"))[0].value);
  const signieren = async (ids) => w.setzen("state:dokumente", (await docs()).map((d) => (ids.includes(d.id)
    ? { ...d, unterschriften: [{ zone: "ln_management", version: d.version, am: "2026-12-18T09:00:00Z", von: "buero-erfunden" }] } : d)));
  it("LN freigegeben NON signés : refus dit, rien ne part, cloche au LN-Management", async () => {
    await schalten({ "ln:mail_signatur_pflicht_1204": "an" });
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: false, grund: "ohne_signatur" });
    expect(r.meldung).toMatch(/Unterschrift/);
    expect(w.graph.postfach).toHaveLength(0);
    expect((await w.glocken("fehler")).some((g) => g.titel === "LN ohne Unterschrift — nicht gesendet")).toBe(true);
  });
  it("signés (zone ln_management) : l'envoi part comme hier", async () => {
    await signieren(["lnf1", "lnf2"]);
    const ref = bild(await w.ruf("senden", { projekt_key: PF.id, tag: W51 }));
    await w.ende(); await w.beginn();
    await signieren(["lnf1", "lnf2"]);
    await schalten({ "ln:mail_signatur_pflicht_1204": "an" });
    expect(bild(await w.ruf("senden", { projekt_key: PF.id, tag: W51 }))).toEqual(ref);
    expect(ref.r.ok).toBe(true);
  });
  it("projet qui a levé l'obligation (unterschrift_vor_freigabe = false) : part sans signature", async () => {
    const pj = JSON.parse((await w.q("select value from public.app_state where key = 'state:projekte'"))[0].value);
    await w.setzen("state:projekte", pj.map((p) => (p.id === PF.id ? { ...p, unterschrift_vor_freigabe: false } : p)));
    await schalten({ "ln:mail_signatur_pflicht_1204": "an" });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: true });
  });
});

describe("D-C2-4 (C2) : PREUVE SQL seulement (aucune correction : choix de M3, décision M10 pt 57) — sous la Leitung, l'upsert PostgREST est refusé", () => {
  it("upsert (projekt_key dans le SET, forme de l'écran) = 42501 ; update sans projekt_key / insert = permis", async () => {
    const upsert = await w.alsKonto("chefin", () => w.q(`insert into public.ln_mail_einstellungen (projekt_key, zustaendig) values ($1, 'z2@example.com')
      on conflict (projekt_key) do update set projekt_key = excluded.projekt_key, zustaendig = excluded.zustaendig returning projekt_key`, [PF.id]));
    expect(upsert).toBe("42501");
    const update = await w.alsKonto("chefin", () => w.q("update public.ln_mail_einstellungen set zustaendig = 'z2@example.com' where projekt_key = $1 returning projekt_key", [PF.id]));
    expect(update).toEqual([{ projekt_key: PF.id }]);
    const insert = await w.alsKonto("chefin", () => w.q("insert into public.ln_mail_einstellungen (projekt_key, zustaendig) values ($1, 'z1@example.com') returning projekt_key", [PL.id]));
    expect(insert).toEqual([{ projekt_key: PL.id }]);
  });
});

describe("D-C2-1 (décision M10 pt 56, ln:nummer_geburt_rolle_1204) : le numéro tiré au serveur à la naissance chez l'Einsatzleitung", () => {
  const ziehen = (wer) => w.alsKonto(wer, () => w.q("select public.ln_nummer_ziehen($1, 2026) n", [PF.id]));
  it("AUS : comme hier — l'Einsatzleitung reçoit 42501, la Leitung tire", async () => {
    expect(await ziehen("einsatzleiter")).toBe("42501");
    expect((await ziehen("chefin"))[0].n).toBeGreaterThan(0);
  });
  it("AN : l'Einsatzleitung (qui écrit les documents) tire le numéro suivant et l'inscrit au journal ; la règle du projet (lettre) reste", async () => {
    await schalten({ "ln:nummer_geburt_rolle_1204": "an" });
    const a = await ziehen("einsatzleiter");
    expect(Array.isArray(a) && a[0].n > 0).toBe(true);
    expect(await w.alsKonto("einsatzleiter", () => w.q("select public.ln_nummer_zuordnen($1, 2026, $2, 'dok-erf-el-1') ok", [PF.id, a[0].n]))).toEqual([{ ok: true }]);
    expect(await w.alsKonto("einsatzleiter", () => w.q("select public.ln_nummer_ziehen($1, 2026) n", [PM.id]))).toBe("P0002");   // sans lettre : non
  });
});
