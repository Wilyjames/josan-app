// ============================================================
//  P5-MAIL-LN (23.12.2026) — « gelaufen » et 0 e-mail : la cause rejouée, le oui d'une personne, ce que l'écran reçoit, les retours.
//  Décor offenbach-mail-1204-welt.js : la fonction de bord LIVRÉE, PGlite, Microsoft Graph SIMULÉ. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, PF, PK, PL, PM, DOKS, W51, PDF_B64 } from "./offenbach-mail-1204-welt.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); await w.ende(); });

const um = (iso) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };
const MONTAG = "2026-12-21T07:05:00Z";
const nur = (p) => w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [p.id]);
/** Le oui comme l'écran l'envoie : la liste et les réglages montrés. */
const jaSagen = async (p, art = "immer", mehr = {}) => { const l = await lage(p); return w.ruf("bestaetigen", { projekt_key: p.id, art, gesehen: l.wartend.map((x) => `${x.id}:${x.version}`), stand: l.stand, ...mehr }); };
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
    expect(await jaSagen(PF)).toMatchObject({ ok: true, anzahl: 2 });
    expect(w.graph.gesendet()).toEqual([]);                                              // le oui n'envoie rien lui-même
    expect(await offeneJa()).toEqual([]);
    um("2026-12-28T07:05:00Z"); await w.dienst(); um("2026-12-28T07:15:00Z"); await w.dienst();
    expect(w.graph.postfach.length).toBe(1);
    expect(w.graph.postfach[0].message.attachments.length).toBe(2);
  });
  it("oui refusé : liste changée entre-temps, liste absente, réglage manquant, sans droit ; un compte ne peut pas l'écrire à la main", async () => {
    um(MONTAG); await ohneJa();
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, art: "immer", gesehen: ["lnf1:1"] })).toMatchObject({ ok: false, grund: "liste_geaendert" });
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id })).toMatchObject({ ok: false, grund: "liste_geaendert" });
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, gesehen: [] }, "einsatzleiter")).toMatchObject({ status: 403 });
    const mig = (await import("node:fs")).readFileSync("supabase/migrations/20261203001200_ln_mail.sql", "utf8");
    await w.db.exec(mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$")));   // les droits de table de la prod (le décor donne tout)
    expect(await w.alsKonto("chefin", () => w.q("update public.ln_mail_einstellungen set bestaetigt_am = now() where projekt_key = $1", [PF.id]))).toBe("42501");
    expect(await w.alsKonto("chefin", () => w.q("update public.ln_mail_einstellungen set bestaetigt_weg = null where projekt_key = $1", [PF.id]))).toBe("42501");
    expect(await w.alsKonto("chefin", () => w.q("select public.ln_mail_bestaetigen($1, null, null, null)", [PF.id]))).toBe("42501");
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

describe("RECETTE 23.12 : le oui vaut pour ce qui a été montré, et pour rien d'autre", () => {
  const setze = (sql, key = PF.id) => w.q(`update public.ln_mail_einstellungen set ${sql} where projekt_key = $1`, [key]);
  const ja = async (p = PF) => (await w.q("select bestaetigt_am is not null ja, bestaetigt_lns lns, bestaetigt_weg weg from public.ln_mail_einstellungen where projekt_key = $1", [p.id]))[0];
  const text = async (p = PF) => (await lage(p)).maengel.find((m) => m.code === "bestaetigung")?.text;
  const montag = async () => { um("2026-12-28T07:05:00Z"); await w.dienst(); um("2026-12-28T07:15:00Z"); await w.dienst(); };

  it("oui donné pour l'adresse A, puis adresse B : le lundi, rien ne part vers B ; l'écran et la cloche disent pourquoi ; le nouveau oui envoie à B", async () => {
    await nur(PF); await ohneJa(); um(MONTAG); await w.dienst();
    expect(await jaSagen(PF)).toMatchObject({ ok: true });
    await setze("an = array['fremd@example.com']");
    expect(await ja()).toEqual({ ja: false, lns: null, weg: ["an"] });
    expect(await text()).toBe("Neu bestätigen, weil Empfänger (An) geändert wurde.");
    await montag();
    expect(w.graph.gesendet()).toEqual([]);
    expect((await offeneJa())[0].text).toContain("weil Empfänger (An) geändert wurde");
    await setze("an = array['bauueberwachung@example.com']");                            // revenir à A ne rend pas le oui
    expect((await ja()).ja).toBe(false);
    await setze("an = array['fremd@example.com']");
    expect(await jaSagen(PF)).toMatchObject({ ok: true }); expect((await ja()).weg).toBeNull();
    um("2027-01-04T07:05:00Z"); await w.dienst();
    expect(w.graph.postfach.map((x) => x.message.toRecipients.map((a) => a.emailAddress.address))).toEqual([["fremd@example.com"]]);
  });

  it("chaque réglage du projet fait tomber le oui et se nomme ; le même réglage réécrit, un rappel ou un texte ne le font pas", async () => {
    um(MONTAG);
    const nach = async (sql) => { await w.db.exec("savepoint z"); await setze(sql); const r = await ja(); await w.db.exec("rollback to savepoint z"); return r.ja ? "gilt" : r.weg.join(); };
    expect(await nach("cc = array['neu@example.com']")).toBe("cc");
    expect(await nach("bcc = '{}'")).toBe("bcc");
    expect(await nach("zustaendig = 'z2@example.com'")).toBe("absender");
    expect(await nach("vertretung = null")).toBe("absender");
    expect(await nach("an = array['x@example.com'], plan = '{\"wochentag\":2}'")).toBe("an,termin");
    for (const plan of ['{"uhrzeit":"09:00"}', '{"rhythmus":"taeglich"}', '{"periode":"vortag"}', '{"nachtrag":"sofort"}', '{"pausiert":true}']) expect(await nach(`plan = '${plan}'`), plan).toBe("termin");
    expect(await nach("aktiv = false")).toBe("aktiv");
    expect(await nach("an = '{}'")).toBe("an,bcc,cc");                                   // le projet retombe sur « Standard »
    for (const gleich of ["an = an, cc = cc, plan = plan", "plan = '{\"wochentag\":1,\"uhrzeit\":\"08:00\",\"rhythmus\":\"woechentlich\"}'", "plan = '{\"erinnerung_tage\":7}'", "betreff = 'LN {nummer}', text = 'Guten Tag'"]) expect(await nach(gleich), gleich).toBe("gilt");
  });
  it("coupé puis rallumé : le oui ne revient pas", async () => {
    um(MONTAG); await setze("aktiv = false"); await setze("aktiv = true");
    expect(await ja()).toEqual({ ja: false, lns: null, weg: ["aktiv"] });
    await montag(); expect(w.graph.postfach.filter((x) => x.message.toRecipients[0].emailAddress.address === "bauueberwachung@example.com")).toEqual([]);
  });
  it("« Standard » : fait tomber le oui des seuls projets qui en dépendent", async () => {
    um(MONTAG);
    await setze("an = array['neu-standard@example.com']", "*");
    expect((await ja(PF)).ja).toBe(true);                                                 // PF a ses propres destinataires
    expect(await ja(PK)).toEqual({ ja: false, lns: null, weg: ["an"] });
    await setze("cc = array['neu@example.com'], bcc = array['neu@example.com']", "*");
    expect((await ja(PK)).weg).toEqual(["an", "bcc", "cc"]);
    expect((await ja(PF)).ja).toBe(true);
    await setze("plan = '{\"uhrzeit\":\"10:00\"}'", "*"); expect((await ja(PF)).weg).toEqual(["termin"]);
  });
  it("« Standard » : Termin déjà posé au projet et Zuständig déjà choisi → le oui reste ; Vertretung vide au projet → il tombe", async () => {
    um(MONTAG); await setze("plan = '{\"uhrzeit\":\"08:00\"}'");
    await setze("plan = '{\"uhrzeit\":\"10:00\"}', zustaendig = 'z2@example.com'", "*");
    expect((await ja(PF)).ja).toBe(true);
    await setze("vertretung = 'z2@example.com'", "*");
    expect((await ja(PF)).ja).toBe(true); expect((await ja(PK)).weg).toEqual(["absender", "termin"]);
  });
  it("réglage changé pendant que la liste est ouverte : le oui est refusé, rien n'est écrit ; sans empreinte ou sans « art » aussi", async () => {
    um(MONTAG); await ohneJa(); const l = await lage(PF); const gesehen = l.wartend.map((x) => `${x.id}:${x.version}`);
    await setze("an = array['fremd@example.com']");
    expect(await w.ruf("bestaetigen", { projekt_key: PF.id, art: "immer", gesehen, stand: l.stand })).toMatchObject({ ok: false, grund: "stand_geaendert" });
    expect(await jaSagen(PF, "immer", { stand: null })).toMatchObject({ ok: false, grund: "stand_geaendert" });
    expect(await jaSagen(PF, null)).toMatchObject({ ok: false, status: 400 });
    expect((await ja()).ja).toBe(false);
  });

  it("« Ja für diese Woche » : les LN vus partent, celui libéré après attend un nouveau oui", async () => {
    await nur(PF); await ohneJa(); um(MONTAG); await w.dienst();
    expect(await jaSagen(PF, "einmal")).toMatchObject({ ok: true, art: "einmal", anzahl: 2 });
    expect((await ja()).lns.sort()).toEqual(["lnf1:1", "lnf2:1"]);
    expect(await lage(PF)).toMatchObject({ bestaetigt: true, ja: "einmal" });
    const frei3 = DOKS.map((d) => (d.id === "lnf3" ? { ...d, zustand: "freigegeben", entscheidungen: [{ ...DOKS[0].entscheidungen[0], nachher: { dateiId: "dokp-lnf1" } }] } : d));
    await w.setzen("state:dokumente", frei3);
    expect(await text()).toBe("1 LN ist neu dazugekommen und noch nicht bestätigt.");
    await montag();
    expect(w.graph.postfach.map((x) => x.message.attachments.length)).toEqual([2]);
    expect((await lage(PF)).wartend.map((x) => x.id)).toEqual(["lnf3"]);
    expect((await offeneJa())[0].text).toContain("1 freigegebene LN");
    expect(await text()).toBe("Die Bestätigung galt nur für die damalige Liste. Für neue LN neu bestätigen.");
    um("2027-01-04T07:05:00Z"); await w.dienst(); expect(w.graph.postfach.length).toBe(1);
  });
  it("« Ja für diese Woche » : une nouvelle version d'un LN vu n'est pas couverte ; un échec se reprend sous ce même oui", async () => {
    await nur(PF); await ohneJa(); um(MONTAG); await w.dienst(); await jaSagen(PF, "einmal");
    await w.db.exec("savepoint v");
    await w.setzen("state:dokumente", DOKS.map((d) => (d.id === "lnf1" ? { ...d, version: 2, entscheidungen: [{ ...d.entscheidungen[0], version: 2 }] } : d)));
    expect((await lage(PF)).bestaetigt).toBe(false);
    await w.db.exec("rollback to savepoint v");
    w.graph.senden["z1@example.com"] = [503];
    um("2026-12-28T07:05:00Z"); await w.dienst(); expect(w.graph.postfach).toEqual([]);
    um("2026-12-28T07:15:00Z"); await w.dienst(); expect(w.graph.postfach.length).toBe(1);
  });
  it("« Ja, auch künftig » : un LN libéré plus tard part sans autre question", async () => {
    await nur(PF); await ohneJa(); um(MONTAG); await w.dienst(); await jaSagen(PF, "immer");
    await w.setzen("state:dokumente", DOKS.map((d) => (d.id === "lnf3" ? { ...d, zustand: "freigegeben", entscheidungen: [{ ...DOKS[0].entscheidungen[0], nachher: { dateiId: "dokp-lnf1" } }] } : d)));
    expect(await lage(PF)).toMatchObject({ bestaetigt: true, ja: "immer" });
    await montag(); expect(w.graph.postfach[0].message.attachments.length).toBe(3);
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
  expect((await w.q("select 1 from information_schema.columns where table_schema='public' and column_name in ('bestaetigt_am','bestaetigt_von','bestaetigt_lns','bestaetigt_weg','ergebnis_am') and table_name in ('ln_mail_einstellungen','ln_mail_uhr')")).length).toBe(0);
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
