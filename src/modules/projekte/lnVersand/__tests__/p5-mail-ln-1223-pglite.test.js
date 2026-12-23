// ============================================================
//  P5-MAIL-LN (23.12.2026) — « gelaufen » et 0 e-mail : la cause rejouée, le oui d'une personne, ce que l'écran reçoit, les retours.
//  Décor offenbach-mail-1204-welt.js : la fonction de bord LIVRÉE, PGlite, Microsoft Graph SIMULÉ. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, PF, PL, PM, DOKS, W51, PDF_B64 } from "./offenbach-mail-1204-welt.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); await w.ende(); });

const um = (iso) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };
const MONTAG = "2026-12-21T07:05:00Z";
const nur = (p) => w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [p.id]);
const ohneJa = () => w.q("update public.ln_mail_einstellungen set bestaetigt_am = null, bestaetigt_von = null");
const an = (...k) => w.q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(k.map((x) => [x, "an"])))]);
const marken = () => w.q("select projekt_key, periode_schluessel, art from public.ln_mail_termin_lauf order by 1, 2");
const ergebnis = async () => (await w.q("select ergebnis from public.ln_mail_uhr where id = 1"))[0].ergebnis;
const lage = async (p, wer) => (await w.ruf("lage", {}, wer)).projekte.find((x) => x.key === p.id);
const codes = (l) => l.maengel.map((m) => m.code);
const offeneJa = async () => (await w.glocken("fehler")).filter((g) => g.titel.includes("Bestätigung") && !g.zurueckgezogen_am);

describe("la cause : « gelaufen » ne veut pas dire « gesendet »", () => {
  it("aucun LN freigegeben : trois lundis « gelaufen », aucun envoi, aucune trace — et maintenant l'état le dit", async () => {
    await nur(PF); await w.setzen("state:dokumente", DOKS.map((d) => ({ ...d, entscheidungen: [], zustand: "Entwurf" })));
    for (const t of ["2026-12-12T09:00:00Z", "2026-12-14T07:05:00Z", MONTAG]) { um(t); await w.dienst(); }
    expect((await marken()).map((m) => [m.periode_schluessel, m.art])).toEqual([["2026-W49", "gelaufen"], ["2026-W50", "gelaufen"], ["2026-W51", "gelaufen"]]);
    expect(await w.versand()).toEqual([]);
    expect(w.graph.gesendet()).toEqual([]);
    expect((await w.glocken("fehlt"))[0].text).toContain("für diese KW wurde noch nichts versendet");
    expect(await ergebnis()).toMatchObject({ ok: true, gesendet: 0 });
    const r = await w.ruf("lage");
    expect(r.gesendet_gesamt).toBe(0);
    const l = r.projekte.find((x) => x.key === PF.id);
    expect(l.maengel).toContainEqual({ code: "nicht_freigegeben", text: "3 LN sind noch nicht freigegeben.", wo: { ort: "ln" }, sperrt: true,
      lns: [{ id: "lnf3", nummer: "F-2026-0003", tag: "2026-12-16" }, { id: "lnf2", nummer: "F-2026-0002", tag: "2026-12-15" }, { id: "lnf1", nummer: "F-2026-0001", tag: "2026-12-14" }] });
    expect(l.perioden.slice(0, 3)).toMatchObject([{ schluessel: "2026-W51", marke: "gelaufen", gesendet: 0, ln: 3, wartend: 0 }, { marke: "gelaufen", ln: 0 }, { marke: "gelaufen", ln: 0 }]);
  });
  it("aucun LN digital : dit que photo, upload et WhatsApp ne partent pas par e-mail", async () => {
    um(MONTAG); await w.setzen("state:dokumente", []);
    const l = await lage(PF);
    expect(codes(l)).toEqual(["keine_ln"]);
    expect(l.maengel[0].text).toContain("WhatsApp");
  });
  it("Microsoft non réglé : le passage répond 200, le résultat gardé dit nicht_eingerichtet", async () => {
    w.env.MS_CLIENT_SECRET = "";
    expect((await w.dienst()).status).toBe(200);
    expect(await ergebnis()).toEqual({ ok: false, grund: "nicht_eingerichtet" });
    expect(codes(await lage(PF))).toContain("nicht_eingerichtet");
  });
});

describe("ce qui manque, projet par projet, avec où le régler", () => {
  it("Absender : liste vide, pas choisi, désactivé, Testmail, absent ; Empfänger ; inactif ; pause ; Buchstabe ; signature", async () => {
    um(MONTAG); await an("ln:mail_nummer_pflicht_1204", "ln:mail_signatur_pflicht_1204");
    const ein = async (sql, p = [PF.id]) => { await w.db.exec("savepoint x"); await w.q(sql, sql.includes("$1") ? p : []); const l = await lage(PF); await w.db.exec("rollback to savepoint x"); return l; };
    const abs = async (sql) => { const l = await ein(sql); expect(l.bereit).toBe(false); return l.maengel.find((m) => m.code.startsWith("absender_")); };
    expect(await abs("delete from public.ln_mail_absender")).toMatchObject({ code: "absender_liste_leer", wo: { ort: "versand", reiter: "absender" } });
    expect((await abs("update public.ln_mail_einstellungen set zustaendig = null, vertretung = null where projekt_key = $1")).code).toBe("absender_nicht_gewaehlt");
    expect((await abs("update public.ln_mail_absender set aktiv = false where adresse in ('z1@example.com','z2@example.com')")).code).toBe("absender_inaktiv");
    expect((await abs("update public.ln_mail_absender set testmail_status = 'ungeprueft'")).code).toBe("absender_testmail");
    expect((await abs("update public.ln_mail_absender set abwesend = true")).code).toBe("absender_abwesend");
    expect((await ein("update public.ln_mail_einstellungen set an = '{}'")).maengel).toContainEqual({ code: "keine_empfaenger", text: "Keine Empfänger eingetragen.", wo: { ort: "versand", reiter: "empfaenger" }, sperrt: true });
    expect(codes(await ein("update public.ln_mail_einstellungen set plan = '{\"pausiert\":true}' where projekt_key = $1"))).toContain("pausiert");
    expect(codes(await lage(PL))).toContain("inaktiv");                                  // projet Büro sans ligne de réglage
    expect((await lage(PM)).maengel.find((m) => m.code === "ohne_buchstabe").wo).toEqual({ ort: "projekt" });
    expect(codes(await lage(PF))).toContain("ohne_signatur");
  });
  it("lecture seule : « lage » n'appelle pas Microsoft et n'écrit rien ; sans le droit 403", async () => {
    um(MONTAG); const l = await lage(PF);
    expect(w.graph.anrufe).toEqual([]); expect(await marken()).toEqual([]); expect(await w.glocken()).toEqual([]);
    expect(l.wartend.map((x) => x.nummer)).toEqual(["F-2026-0001", "F-2026-0002"]);
    expect(await w.ruf("lage", {}, "einsatzleiter")).toMatchObject({ status: 403, grund: "recht" });
  });
});

describe("rien ne part tout seul avant le oui d'une personne", () => {
  it("LN prêts, tout réglé, pas de oui : 0 envoi, la cloche reste d'un passage à l'autre ; après le oui, le Termin suivant envoie une fois", async () => {
    await nur(PF); await ohneJa();
    um(MONTAG); const r = await w.dienst();
    expect(r.versand).toContainEqual({ projekt: PF.id, periode: "2026-W51", ok: false, grund: "bestaetigung" });
    um("2026-12-21T07:15:00Z"); await w.dienst();
    expect(w.graph.gesendet()).toEqual([]); expect(await w.versand()).toEqual([]);
    expect((await offeneJa()).length).toBeGreaterThan(0);
    expect((await offeneJa())[0].text).toContain("2 freigegebene LN sind bereit und wurden nicht gesendet");
    const l = await lage(PF);
    expect(codes(l)).toContain("bestaetigung"); expect(l.empfaenger.an).toEqual(["bauueberwachung@example.com"]);
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, gesehen: l.wartend.map((x) => `${x.id}:${x.version}`) })).toMatchObject({ ok: true, anzahl: 2 });
    expect(w.graph.gesendet()).toEqual([]);                                              // le oui n'envoie rien lui-même
    expect(await offeneJa()).toEqual([]);
    um("2026-12-28T07:05:00Z"); await w.dienst(); um("2026-12-28T07:15:00Z"); await w.dienst();
    expect(w.graph.postfach.length).toBe(1);
    expect(w.graph.postfach[0].message.attachments.length).toBe(2);
  });
  it("oui refusé : liste changée entre-temps, liste absente, réglage manquant, sans droit ; un compte ne peut pas l'écrire à la main", async () => {
    um(MONTAG); await ohneJa();
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, gesehen: ["lnf1:1"] })).toMatchObject({ ok: false, grund: "liste_geaendert" });
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id })).toMatchObject({ ok: false, grund: "liste_geaendert" });
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, gesehen: [] }, "einsatzleiter")).toMatchObject({ status: 403 });
    const mig = (await import("node:fs")).readFileSync("supabase/migrations/20261203001200_ln_mail.sql", "utf8");
    await w.db.exec(mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$")));   // les droits de table de la prod (le décor donne tout)
    expect(await w.alsKonto("chefin", () => w.q("update public.ln_mail_einstellungen set bestaetigt_am = now() where projekt_key = $1", [PF.id]))).toBe("42501");
    expect(await w.alsKonto("chefin", () => w.q("select public.ln_mail_bestaetigen($1, null)", [PF.id]))).toBe("42501");
    await w.q("update public.ln_mail_einstellungen set an = '{}'");
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, gesehen: ["lnf1:1", "lnf2:1"] })).toMatchObject({ ok: false, grund: "unvollstaendig" });
    expect((await w.q("select count(*)::int n from public.ln_mail_einstellungen where bestaetigt_am is not null"))[0].n).toBe(0);
  });
  it("« Jetzt versenden » par une personne marche sans le oui, et sa reprise après une panne aussi ; un ancien échec du Termin attend le oui", async () => {
    await nur(PF); um(MONTAG);
    w.graph.senden["z1@example.com"] = [503];
    await w.dienst(); await ohneJa();                                                    // un échec du Termin d'avant la correction
    um("2026-12-21T07:15:00Z"); await w.dienst();
    expect(w.graph.postfach).toEqual([]);
    expect((await lage(PF)).wartend.length).toBe(2);                                     // il se montre, il n'est pas repris
    await w.db.exec("delete from public.ln_mail_versand_ln; delete from public.ln_mail_versand");
    w.graph.senden["z1@example.com"] = [503];
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    um("2026-12-21T07:25:00Z"); await w.dienst();
    expect(w.graph.postfach.length).toBe(1);
  });
  it("sans la migration (colonne absente) : rien ne part tout seul", async () => {
    await nur(PF); um(MONTAG);
    await w.db.exec("alter table public.ln_mail_einstellungen drop column bestaetigt_am");
    await w.dienst(); expect(w.graph.gesendet()).toEqual([]);
  });
});

describe("les retours signés", () => {
  const pdf = (name) => ({ "@odata.type": "#microsoft.graph.fileAttachment", name, contentType: "application/pdf", size: 15, contentBytes: PDF_B64 });
  const antwort = (id, mehr) => w.graph.eingang.push({ postfach: "z1@example.com", id, subject: "AW: LN", conversationId: "conv-1", receivedDateTime: "2026-12-22T10:00:00Z", von: "bauueberwachung@example.com", anhaenge: [], ...mehr });
  // gesendet_am vient de now() de la base : posé au lundi du décor
  const gesendet = async () => { await nur(PF); um(MONTAG); await w.dienst(); await w.q("update public.ln_mail_versand set gesendet_am = $1", [MONTAG]); um("2026-12-22T11:00:00Z"); };
  it("PDF lu, rattaché par le numéro, une seule fois ; deux « scan.pdf » dans un message = deux retours", async () => {
    await gesendet();
    antwort("r1", { anhaenge: [pdf("F-2026-0002.pdf"), pdf("scan.pdf"), pdf("scan.pdf")] });
    await w.dienst(); await w.dienst();
    const z = await w.q("select anhang_name, dok_id, status, absender_unbekannt from public.ln_mail_eingang order by id");
    expect(z.map((x) => [x.anhang_name, x.dok_id, x.status])).toEqual([["F-2026-0002.pdf", "lnf2", "vorschlag"], ["scan.pdf", null, "zuordnen"], ["scan (2).pdf", null, "zuordnen"]]);
    expect(z.every((x) => x.absender_unbekannt === false)).toBe(true);
  });
  it("réponse avec photo sans PDF : une cloche, plus de silence", async () => {
    await gesendet();
    antwort("r2", { anhaenge: [{ ...pdf("foto.jpg"), contentType: "image/jpeg" }] });
    await w.dienst();
    expect((await w.glocken("fehler")).map((g) => g.titel)).toContain("Antwort auf LN-Versand ohne PDF");
    expect((await ergebnis()).eingang).toMatchObject({ ok: true, neu: 0, ohne_pdf: 1, boxen: 1 });
  });
  it("Microsoft refuse la lecture (403) : le résultat gardé le dit", async () => {
    await gesendet(); w.graph.lesen = 403;
    await w.dienst();
    expect((await ergebnis()).eingang).toMatchObject({ ok: false, fehler: "403:ErrorAccessDenied" });
  });
});

describe("quel LN bloque la semaine", () => {
  it("un seul LN sans numéro arrête les autres : il est nommé, avec son jour et son id ; l'envoi le confirme", async () => {
    um(MONTAG); await an("ln:mail_nummer_pflicht_1204"); await nur(PF);
    await w.setzen("state:dokumente", DOKS.map((d) => (d.id === "lnf2" ? { ...d, lnNummer: null } : d)));
    expect((await lage(PF)).maengel.find((m) => m.code === "ohne_nummer")).toMatchObject({ lns: [{ id: "lnf2", nummer: null, tag: "2026-12-15" }], text: expect.stringContaining("wartet sein ganzer Zeitraum") });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "ohne_nummer" });
    expect(w.graph.gesendet()).toEqual([]);
  });
});

describe("lot 2 : une lecture par passage, et les LN trop anciens", () => {
  it("quatre projets, huit semaines : les documents sont lus UNE fois, par le tic comme par « lage »", async () => {
    um(MONTAG); await w.dienst();
    // le tic : 1 lecture ; les autres appels viennent de l'ouverture des envois, qui rejuge chaque LN DANS le serveur
    expect(w.rpcs.filter((x) => x === "ln_mail_lns").length).toBe(1);
    w.rpcs.length = 0; await w.ruf("lage");
    expect(w.rpcs.filter((x) => x === "ln_mail_lns").length).toBe(1);
  });
  it("plus de 1000 LN dans l'année : l'API coupe à 1000, aucun LN prêt n'est perdu", async () => {
    await nur(PF); um(MONTAG);
    const viele = Array.from({ length: 1500 }, (_, i) => ({ ...DOKS[0], id: `alt${i}`, entscheidungen: [], zustand: "Entwurf", zeitraum: { von: new Date(Date.UTC(2026, 0, 5 + (i % 300))).toISOString().slice(0, 10) } }));
    await w.setzen("state:dokumente", [...viele, ...DOKS]);
    expect((await lage(PF)).wartend.map((x) => x.id)).toEqual(["lnf1", "lnf2"]);
  });
  it("un LN libéré de septembre : montré, jamais envoyé tout seul, envoyé à la main par sa semaine", async () => {
    await nur(PF); um(MONTAG);
    await w.setzen("state:dokumente", [{ ...DOKS[0], zeitraum: { von: "2026-09-08" } }]);
    await w.dienst(); expect(w.graph.gesendet()).toEqual([]);
    const l = await lage(PF);
    expect(l.wartend).toMatchObject([{ nummer: "F-2026-0001", periode: "2026-W37", nur_hand: true }]);
    expect(codes(l)).toContain("nur_hand");
    const p = l.perioden.find((x) => x.wartend > 0);
    expect(p).toMatchObject({ schluessel: "2026-W37", von: "2026-09-07" });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: p.von })).toMatchObject({ ok: true, lns: 1 });
    expect((await lage(PF)).wartend).toEqual([]);
  });
});

it("la migration passe deux fois ; son inverse aussi, sans autre trace", async () => {
  const fs = await import("node:fs");
  const lies = (f) => fs.readFileSync(f, "utf8");
  const mig = lies("supabase/migrations/20261223440000_ln_mail_ja_und_ergebnis_1223.sql"), inv = lies("supabase/rollback/20261223440000_ln_mail_ja_und_ergebnis_1223_inverse.sql");
  await w.db.exec(mig); await w.db.exec(inv); await w.db.exec(inv);
  expect((await w.q("select 1 from information_schema.columns where table_schema='public' and column_name in ('bestaetigt_am','bestaetigt_von','ergebnis_am') and table_name in ('ln_mail_einstellungen','ln_mail_uhr')")).length).toBe(0);
  await w.db.exec(mig);
  expect((await w.q("select count(*)::int n from public.ln_mail_einstellungen where bestaetigt_am is not null"))[0].n).toBe(0);
});

it("les deux requêtes de contrôle : avant (0 mail, 0 freigegeben) et après (Edge neuve vue, rien sans le oui)", async () => {
  const fs = await import("node:fs"); const lies = async (f) => Object.fromEntries((await w.q(fs.readFileSync(`scripts/p5-mail-ln-1223/${f}`, "utf8"))).map((x) => [x.messung[0], x.wert]));
  // les requêtes comptent depuis aujourd'hui (horloge de la base) : LN datés d'hier
  const hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  await ohneJa(); await w.setzen("state:dokumente", DOKS.map((d) => ({ ...d, entscheidungen: [], zeitraum: { von: hier } })));
  expect(await lies("1-vor-der-pose.sql")).toMatchObject({ 1: "an", 2: "0", 5: "5", 6: "0", 7: "0", 8: "0" });
  await w.setzen("state:dokumente", DOKS.map((d) => ({ ...d, zeitraum: { von: hier } })));
  expect(await lies("1-vor-der-pose.sql")).toMatchObject({ 6: "4", 7: "4" });
  expect(await lies("2-nach-der-pose.sql")).toMatchObject({ 1: "true", 2: "true", 3: "0", 4: "false", 6: "0", 7: "0" });
  await w.dienst();
  expect(await lies("2-nach-der-pose.sql")).toMatchObject({ 3: "0", 4: "true", 6: "0", 7: "0" });
});
