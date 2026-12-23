// ============================================================
//  M10-C3 (04.12.2026) — OFFENBACH · e-mail du LN : CE QUI MANQUE OU CASSE. BANCS ROUGES ATTENDUS.
//  Chaque `it` = UN défaut, décrit dans /home/user/rapports/C/DEFAUTS.md (D-C3-n) ; il dit ce que la spec demande
//  (bus travail/M3/OFFENBACH-LN-MAIL-1203.md) et devient VERT quand C5 a corrigé. C3 ne corrige pas le code applicatif.
//  Même décor que le banc vert (offenbach-mail-1204-welt.js) : fonction de bord livrée, PGlite, Graph SIMULÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, PF, PK, PM, W51 } from "./offenbach-mail-1204-welt.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); await w.ende(); });

const montag = (iso = "2026-12-21T07:05:00Z") => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };
const nur = (p) => w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [p.id]);
/** Les messages Graph réellement partis qui portent ce fichier. */
const mitDatei = (name) => w.graph.postfach.filter((x) => x.message.attachments.some((a) => a.name === name));
/** M40-CB (décision M10 109) : D-C3-1, -2, -3, -4, -7 sont corrigés SOUS la clé ln:mail_regeln_1204 ; leurs cas jouent la clé AN
 *  (AUS = prod nue : offenbach-mail-1204-regeln-aus-pglite). Assertions inchangées. */
/** M40-W2 (06.12, mission 5 de M3) : D-C3-5, -6, -10 sont corrigés par M10-C5 sous leurs clés SERVEUR (fiches docs/schalter/ln-mail-nummer-pflicht-1204.md,
 *  ln-mail-baustelle-1204.md, ln-mail-verlauf-1204.md ; AUS = hier : offenbach-mail-1204-c5-antworten-pglite) ; le cas pose SA clé. Assertions inchangées. */
const schluesselAn = (k) => w.q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [k]);
const regelnAn = () => w.q("update public.app_config set value = value || '{\"ln:mail_regeln_1204\":\"an\"}'::jsonb where key = 'read_from'");

describe("D-C3-1 · Absender « Zuständig (Standard) » (portée « Standard (alle Projekte) ») jamais utilisé", () => {
  it("spec compl. 3 « défaut global choisi dans la liste » : un projet sans zuständige propre part de la zuständige du Standard", async () => {
    await regelnAn();   // M40-CB : clé ln:mail_regeln_1204 AN
    await w.q("update public.ln_mail_einstellungen set zustaendig = 'z1@example.com', vertretung = 'z2@example.com' where projekt_key = '*'");
    await w.q("update public.ln_mail_einstellungen set zustaendig = null, vertretung = null where projekt_key = $1", [PF.id]);
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: true });                                   // aujourd'hui : { ok:false, grund:"kein_absender" }
    expect(w.graph.postfach.map((x) => x.absender)).toEqual(["z1@example.com"]);
  });
});

describe("D-C3-2 · le Termin du lundi échoue EN SILENCE quand un réglage manque", () => {
  it("aucun Absender prêt : le tic ne dit rien à personne (ni cloche, ni ligne au Verlauf) alors que 2 LN freigegeben attendent", async () => {
    await regelnAn();   // M40-CB : clé ln:mail_regeln_1204 AN
    montag(); await nur(PF);
    await w.q("update public.ln_mail_absender set testmail_status = 'abgelehnt' where adresse in ('z1@example.com', 'z2@example.com')");
    await w.dienst();
    expect(w.graph.postfach).toEqual([]);                                    // rien ne part : correct
    // M10-C3 (reprise) : la cloche « fehlt » de lnf3 (LN non freigegeben, sans rapport avec l'échec) rendait ce cas vert à tort.
    // Seule compte une trace de l'ÉCHEC d'envoi : une cloche autre que « fehlt », ou une ligne au journal des envois.
    const g = await w.glocken();
    expect(g.filter((x) => x.typ === "ln_mail_fehlt").map((x) => x.text)[0]).toContain("für diese KW wurde noch nichts versendet");   // P5 23.12 : corrigé, elle disait le faux (« versendet wurden nur die freigegebenen »)
    const spur = g.filter((x) => x.typ !== "ln_mail_fehlt").length + (await w.versand()).length;
    expect(spur).toBeGreaterThan(0);                                         // aujourd'hui : 0 — et la période est marquée « gelaufen »
  });
  it("aucun destinataire : même silence", async () => {
    await regelnAn();   // M40-CB : clé ln:mail_regeln_1204 AN
    montag(); await nur(PK);
    await w.q("update public.ln_mail_einstellungen set an = '{}' where projekt_key = '*'");
    await w.dienst();
    expect(w.graph.postfach).toEqual([]);
    expect((await w.glocken()).length + (await w.versand()).length).toBeGreaterThan(0);
  });
});

describe("D-C3-3 · échec du jeton Microsoft (secret expiré, 401) pendant l'envoi : aucune cloche", () => {
  it("spec OF-2 « échec = cloche au LN-Manager » : l'envoi passe « fehler » ET le LN-Management est sonné", async () => {
    await regelnAn();   // M40-CB : clé ln:mail_regeln_1204 AN
    montag(); await nur(PF);
    w.graph.token = 401;
    await w.dienst();
    expect((await w.versand())[0]).toMatchObject({ status: "fehler" });      // la ligne « fehler » existe bien
    expect((await w.glocken("fehler")).map((x) => x.drole)).toEqual(["lnb", "master"]);   // aujourd'hui : []
  });
});

describe("D-C3-4 · « Erneut senden » après un échec + reprise automatique = le même LN part DEUX fois", () => {
  it("la cloche d'échec dit « Im LN-Versand Erneut senden » ; après ce renvoi réussi, le tic ne doit plus renvoyer l'envoi d'origine", async () => {
    await regelnAn();   // M40-CB : clé ln:mail_regeln_1204 AN
    montag(); await nur(PF);
    w.graph.senden["z1@example.com"] = [503];
    await w.dienst();                                                         // envoi du Termin : échec 503, cloche « Erneut senden »
    expect((await w.glocken("fehler"))[0].text).toContain("Erneut senden");
    expect(await w.ruf("erneut", { projekt_key: PF.id, grund: "Versand fehlgeschlagen, erneut" })).toMatchObject({ ok: true });
    expect(mitDatei("F-2026-0001.pdf").length).toBe(1);
    vi.setSystemTime(new Date("2026-12-21T07:15:00Z"));
    await w.dienst();                                                         // le tic suivant reprend l'envoi d'origine
    expect(mitDatei("F-2026-0001.pdf").length).toBe(1);                       // aujourd'hui : 2 — le Bauüberwacher reçoit le LN deux fois
  });
});

describe("D-C3-5 · un LN Büro SANS numéro part quand même, sans « [LN …] » et sous le nom « LN-<id>.pdf »", () => {
  it("spec compl. 11 : le numéro F/K/L/M-AAAA-NNNN est dans l'objet ET le fichier de tout LN envoyé (sinon : refus dit, rien ne part)", async () => {
    await schluesselAn("ln:mail_nummer_pflicht_1204");   // M40-W2 : la clé de la correction C5
    const r = await w.ruf("senden", { projekt_key: PM.id, tag: W51 });       // projet tel que créé en prod : sans lettre → LN sans numéro
    const partis = w.graph.postfach;
    const ok = partis.length === 0 ? r.ok === false && !!r.meldung
      : partis.every((x) => /\[LN [A-Z]-\d{4}-\d{4,}\]/.test(x.message.subject) && x.message.attachments.every((a) => /^[A-Z]-\d{4}-\d{4,}\.pdf$/.test(a.name)));
    expect({ ok, objet: partis[0]?.message.subject, fichiers: partis[0]?.message.attachments.map((a) => a.name) }).toMatchObject({ ok: true });
  });
});

describe("D-C3-6 · Standardnachricht : {Baustelle} vide pour les projets tels que créés en prod → « (, G011513011) »", () => {
  it("le message standard d'un projet sans « baustellen » ne montre aucun trou de variable", async () => {
    await schluesselAn("ln:mail_baustelle_1204");   // M40-W2 : la clé de la correction C5
    await w.ruf("senden", { projekt_key: PK.id, tag: W51 });
    const text = w.graph.postfach[0].message.body.content;
    expect(text).toContain("BS OFF Kaiserlei");
    expect(text).not.toMatch(/\(\s*,|,\s*\)|\(\s*\)/);                       // aujourd'hui : « … für BS OFF Kaiserlei (, G011513011) für den Zeitraum … »
  });
});

describe("D-C3-10 · aucun envoi n'entre au Verlauf de l'app (journal event_log / state:eventlog)", () => {
  it("spec OF-2 « Trace : Verlauf « LN per E-Mail versendet » (date, destinataires comptés, message-id) » : un envoi réussi laisse une entrée au Verlauf", async () => {
    const zaehlen = async () => ({
      tabelle: (await w.q("select count(*)::int n from public.event_log where tabelle like 'ln_mail%' or typ ilike '%mail%'"))[0].n,
      kv: (await w.q("select count(*)::int n from public.app_state where key like 'state:eventlog%' and value::text ilike '%E-Mail%'"))[0].n });
    await schluesselAn("ln:mail_verlauf_1204");   // M40-W2 : la clé de la correction C5 (migration 20261204202010, en prod)
    const vorher = await zaehlen();
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: true });
    expect((await w.versand())[0]).toMatchObject({ status: "gesendet" });   // le journal propre à ln-mail existe (onglet Verlauf du LN-Versand)
    const nachher = await zaehlen();
    expect(nachher.tabelle + nachher.kv).toBeGreaterThan(vorher.tabelle + vorher.kv);   // aujourd'hui : rien — ln-mail n'écrit jamais au Verlauf de l'app
  });
});

describe("D-C3-7 · Testmail : une panne PASSAGÈRE de Microsoft (503) rétrograde une adresse « ok » en « Nicht freigegeben »", () => {
  it("après un 503, l'adresse déjà validée reste utilisable (l'état « abgelehnt » est réservé au refus de Microsoft)", async () => {
    await regelnAn();   // M40-CB : clé ln:mail_regeln_1204 AN
    w.graph.senden["z1@example.com"] = [503];
    const r = await w.ruf("testmail", { adresse: "z1@example.com" }, "chefin");
    expect(r).toMatchObject({ ok: false, grund: "voruebergehend" });         // le message est honnête : « Fehler 503:ServiceUnavailable »
    expect((await w.q("select testmail_status s from public.ln_mail_absender where adresse = 'z1@example.com'"))[0].s).toBe("ok");   // aujourd'hui : « abgelehnt »
  });
});
