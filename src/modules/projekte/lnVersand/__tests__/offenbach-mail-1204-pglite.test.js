// ============================================================
//  M10-C3 (04.12.2026) — OFFENBACH · l'e-mail du LN, DE BOUT EN BOUT, Graph SIMULÉ (jamais un envoi réel).
//  La fonction de bord livrée (ln-mail/index.ts) joue contre PGlite (toutes les migrations) et un faux Microsoft Graph.
//  Ce fichier = CE QUI TIENT (vert). Ce qui manque ou casse : offenbach-mail-1204-defauts-pglite.test.js (rouge).
//  ① Testmail · ② Vorschau · ③ envoi manuel : Absender, Empfänger, Standardnachricht, pièce jointe, numéro dans l'objet
//  et le fichier · ④ idempotence · ⑤ le Termin du lundi (tic) · ⑥ échecs Graph, AUCUN repli silencieux · ⑦ reprise sans
//  double envoi · ⑧ règle d'or rejugée · ⑨ « erneut » · ⑩ numéros F/K/L/M · ⑪ la trace (journal + Verlauf des réglages).
//  Données inventées (décor : offenbach-mail-1204-welt.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, K, KONTEN, PF, PK, PM, DOKS, W51, PDF_B64 } from "./offenbach-mail-1204-welt.js";
import { lnNummerFormat, lnNummerParse, buchstabeVorschlag } from "../../../ln/lnNummer.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); await w.ende(); });

const msg = (i = 0) => w.graph.postfach[i].message;
const adr = (l) => l.map((x) => x.emailAddress.address);
const BETREFF_F = "Leistungsnachweise BS FFM Mühlberg · 14.12.2026 – 20.12.2026 [LN F-2026-0001] [LN F-2026-0002]";
/** Lundi 21.12.2026, 08:05 à Berlin : le premier Termin d'Offenbach (semaine 51). Seule l'horloge JS est figée. */
const montag = (iso = "2026-12-21T07:05:00Z") => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };

describe("① Testmail (Absender)", () => {
  it("accepté : UN /sendMail de l'adresse à elle-même, sans pièce ; l'état « ok » est mémorisé", async () => {
    const r = await w.ruf("testmail", { adresse: "Z3@example.com" }, "chefin");
    expect(r).toMatchObject({ status: 200, ok: true });
    expect(w.graph.gesendet().map((a) => a.pfad)).toEqual(["/v1.0/users/z3@example.com/sendMail"]);
    expect(msg().subject).toBe("Josan · Testmail LN-Versand");
    expect(adr(msg().toRecipients)).toEqual(["z3@example.com"]);
    expect(msg().attachments).toEqual([]);
    const a = (await w.q("select testmail_status, testmail_fehler, testmail_am is not null am from public.ln_mail_absender where adresse = 'z3@example.com'"))[0];
    expect(a).toEqual({ testmail_status: "ok", testmail_fehler: null, am: true });
  });
  it("refusé par Microsoft (403) : « Diese Adresse ist für den Versand nicht freigegeben », état « abgelehnt » + code court", async () => {
    w.graph.senden["z3@example.com"] = 403;
    const r = await w.ruf("testmail", { adresse: "z3@example.com" }, "chefin");
    expect(r).toMatchObject({ ok: false, grund: "berechtigung", meldung: "Diese Adresse ist für den Versand nicht freigegeben." });
    expect((await w.q("select testmail_status s, testmail_fehler f from public.ln_mail_absender where adresse = 'z3@example.com'"))[0]).toEqual({ s: "abgelehnt", f: "403:ErrorAccessDenied" });
  });
  it("adresse hors liste : 404 sans appel ; sans les secrets Microsoft : « nicht eingerichtet », aucun appel réseau", async () => {
    expect(await w.ruf("testmail", { adresse: "fremd@example.com" }, "chefin")).toMatchObject({ status: 404, grund: "unbekannt" });
    w.env.MS_CLIENT_SECRET = "";
    expect(await w.ruf("testmail", { adresse: "z3@example.com" }, "chefin")).toMatchObject({ ok: false, meldung: "E-Mail-Versand nicht eingerichtet." });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "nicht_eingerichtet" });
    expect(w.graph.anrufe).toEqual([]);
  });
  it("porte : sans JWT 401 ; sans le droit 403 ; « faellig » fermé à un utilisateur (403)", async () => {
    expect(await w.ohneAnmeldung("testmail", { adresse: "z3@example.com" })).toMatchObject({ status: 401, grund: "anmeldung" });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 }, "einsatzleiter")).toMatchObject({ status: 403, grund: "recht" });
    expect(await w.ruf("faellig", {}, "master")).toMatchObject({ status: 403, grund: "recht" });
    expect(w.graph.anrufe).toEqual([]);
  });
});

describe("② Vorschau avec les LN réels du projet", () => {
  it("Absender zuständig, Empfänger du projet, objet avec les numéros, 2 LN freigegeben sur 3 ; rien ne part", async () => {
    const r = await w.ruf("vorschau", { projekt_key: PF.id, tag: W51 });
    expect(r.ok).toBe(true);
    expect(r.periode).toMatchObject({ von: "2026-12-14", bis: "2026-12-20", schluessel: "2026-W51", kw: 51 });
    expect(r.lns).toEqual([{ id: "lnf1", nummer: "F-2026-0001", freigegeben: true, versand: null }, { id: "lnf2", nummer: "F-2026-0002", freigegeben: true, versand: null },
      { id: "lnf3", nummer: "F-2026-0003", freigegeben: false, versand: null }]);
    expect(r.vorschau).toMatchObject({ absender: "z1@example.com", betreff: BETREFF_F, anzahl: 2,
      empfaenger: { an: ["bauueberwachung@example.com"], cc: ["kopie@example.com"], bcc: ["archiv@example.com"], quelle: "projekt" } });
    expect(w.graph.gesendet()).toEqual([]);
    expect(await w.versand()).toEqual([]);
  });
});

describe("③ envoi manuel « Jetzt versenden » (LN-Manager)", () => {
  it("UN message Graph depuis la zuständige : To/CC/BCC, Standardnachricht remplie, PDF joints nommés par le numéro", async () => {
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ status: 200, ok: true, lns: 2 });
    expect(w.graph.gesendet().map((a) => a.pfad)).toEqual(["/v1.0/users/z1@example.com/sendMail"]);
    expect([...new Set(w.graph.anrufe.map((a) => a.host))].sort()).toEqual(["graph.microsoft.com", "login.microsoftonline.com"]);
    const m = msg();
    expect(m.subject).toBe(BETREFF_F);
    expect(adr(m.toRecipients)).toEqual(["bauueberwachung@example.com"]);
    expect(adr(m.ccRecipients)).toEqual(["kopie@example.com"]);
    expect(adr(m.bccRecipients)).toEqual(["archiv@example.com"]);
    // la Standardnachricht (défaut du code), les six variables remplies, aucune accolade restante
    expect(m.body).toEqual({ contentType: "Text", content: "Sehr geehrte Damen und Herren,\n\nanbei erhalten Sie die Leistungsnachweise für BS FFM Mühlberg (Bf Frankfurt Mühlberg, G011513010) für den Zeitraum 14.12.2026 – 20.12.2026 (KW 51).\nBitte unterschreiben Sie die Leistungsnachweise und senden Sie sie als Antwort auf diese E-Mail zurück.\n\nMit freundlichen Grüßen\nJosan GmbH" });
    // la pièce jointe : le PDF de la Freigabe, seul, nommé par le numéro ; le LN non freigegeben (lnf3) n'y est pas
    expect(m.attachments).toEqual(["F-2026-0001.pdf", "F-2026-0002.pdf"].map((name) => ({ "@odata.type": "#microsoft.graph.fileAttachment", name, contentType: "application/pdf", contentBytes: PDF_B64 })));
    expect(m.internetMessageHeaders).toEqual([{ name: "x-josan-ln", value: "lnf1:1,lnf2:1" }]);
    expect(m.singleValueExtendedProperties[0].value).toMatch(/^josan-ln-v\d+$/);
  });
  it("la trace au journal : date, expéditrice, destinataires COMPTÉS (jamais leurs adresses), message-id, qui a déclenché", async () => {
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    const v = await w.versand();
    expect(v.length).toBe(1);
    expect(v[0]).toMatchObject({ projekt_key: PF.id, periode_schluessel: "2026-W51", art: "manuell", grund: null, absender: "z1@example.com",
      empfaenger_anzahl: 3, status: "gesendet", versuche: 1, fehler: null, message_id: "m1", internet_message_id: "<banc-1@example.com>",
      conversation_id: "conv-1", ausgeloest_von: KONTEN.lnb.sub });
    expect(v[0].gesendet_am).toBeTruthy();
    expect(v[0].empfaenger_hash).toEqual(await Promise.all(["bauueberwachung@example.com", "kopie@example.com", "archiv@example.com"].map((a) => K.adresseHash(a))));
    expect(JSON.stringify(v)).not.toMatch(/bauueberwachung|kopie@|archiv@/);
    expect(await w.q("select dok_id, version, nummer, datei_id, erneut from public.ln_mail_versand_ln order by dok_id")).toEqual([
      { dok_id: "lnf1", version: 1, nummer: "F-2026-0001", datei_id: "dokp-lnf1", erneut: false }, { dok_id: "lnf2", version: 1, nummer: "F-2026-0002", datei_id: "dokp-lnf2", erneut: false }]);
    // le journal de la fonction : des ids et des nombres, jamais une adresse
    expect(w.journal.join("\n")).toContain('"ereignis":"versand"');
    expect(w.journal.join("\n")).not.toMatch(/@example\.com|banc-geheim|banc-jeton/);
  });
  it("Absender = la personne connectée si son adresse est dans la liste (Testmail OK), sinon la zuständige", async () => {
    w.jwts = { ...w.jwts, "jwt-chefin": { id: KONTEN.chefin.sub, email: "Z2@example.com" } };
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 }, "chefin");
    expect(w.graph.postfach[0].absender).toBe("z2@example.com");
    expect((await w.versand())[0].absender).toBe("z2@example.com");
  });
  it("zuständige abwesend → Vertretung (prévu par la spec), et le journal note l'adresse réellement utilisée", async () => {
    await w.q("update public.ln_mail_absender set abwesend = true where adresse = 'z1@example.com'");
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(w.graph.postfach.map((x) => x.absender)).toEqual(["z2@example.com"]);
    expect((await w.versand())[0].absender).toBe("z2@example.com");
  });
  it("Empfänger : projet sans To → défaut global ; Standardnachricht : projet → global → défaut ; texte de CET envoi sans changer le standard", async () => {
    await w.q("update public.ln_mail_einstellungen set betreff = 'LN {Projekt} KW {KW}', text = 'Global {Firma} {A-Nummer} {Unbekannt}' where projekt_key = '*'");
    await w.ruf("senden", { projekt_key: PK.id, tag: W51 });
    expect(adr(msg().toRecipients)).toEqual(["standard@example.com"]);
    expect(msg().subject).toBe("LN BS OFF Kaiserlei KW 51 [LN K-2026-0001]");
    expect(msg().body.content).toBe("Global Josan GmbH G011513011 {Unbekannt}");
    expect(msg().attachments.map((x) => x.name)).toEqual(["K-2026-0001.pdf"]);
    await w.q("update public.ln_mail_einstellungen set text = 'Projekt-Text {Zeitraum}' where projekt_key = $1", [PF.id]);
    await w.ruf("senden", { projekt_key: PF.id, tag: W51, text: "Nur dieses Mal: {Projekt}, KW {KW}." });
    expect(msg(1).body.content).toBe("Nur dieses Mal: BS FFM Mühlberg, KW 51.");
    expect((await w.q("select text from public.ln_mail_einstellungen where projekt_key = $1", [PF.id]))[0].text).toBe("Projekt-Text {Zeitraum}");
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51, text: "x".repeat(8001) })).toMatchObject({ status: 400, grund: "text_zu_lang" });
  });
  it("un LN d'un autre projet ne part jamais avec ce projet ; un projet inconnu → 404", async () => {
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(msg().attachments.map((x) => x.name).some((n) => n.startsWith("K-"))).toBe(false);
    expect(await w.ruf("senden", { projekt_key: "kein-projekt", tag: W51 })).toMatchObject({ status: 404, grund: "projekt" });
  });
});

describe("④ idempotence", () => {
  it("un second « Jetzt versenden » ne renvoie rien : chaque version de LN part une fois", async () => {
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: false, grund: "nichts", meldung: "Keine freigegebenen Leistungsnachweise in diesem Zeitraum." });   // lnf3 n'est pas freigegeben
    expect(w.graph.gesendet().length).toBe(1);
    expect((await w.versand()).length).toBe(1);
  });
});

describe("⑤ le Termin du lundi (tic du serveur)", () => {
  it("lundi 21.12. 08:05 Berlin : la semaine 51 part pour chaque projet actif, depuis sa zuständige ; cloche « fehlt » pour le LN non freigegeben", async () => {
    montag();
    const r = await w.dienst();
    expect(r).toMatchObject({ status: 200, ok: true });
    const v = await w.versand();
    const f = v.find((x) => x.projekt_key === PF.id);
    expect(f).toMatchObject({ art: "termin", status: "gesendet", absender: "z1@example.com", empfaenger_anzahl: 3, periode_schluessel: "2026-W51", ausgeloest_von: null });
    const mf = w.graph.postfach.find((x) => x.message.subject === BETREFF_F);
    expect(mf.message.attachments.map((x) => x.name)).toEqual(["F-2026-0001.pdf", "F-2026-0002.pdf"]);
    expect((await w.q("select art from public.ln_mail_termin_lauf where projekt_key = $1 and periode_schluessel = '2026-W51'", [PF.id]))[0].art).toBe("gelaufen");
    const g = await w.glocken("fehlt");
    expect(g.map((x) => x.drole)).toEqual(["lnb", "master"]);
    expect(g[0]).toMatchObject({ typ: "ln_mail_fehlt", titel: "LN noch nicht freigegeben" });
    expect(g[0].text).toContain("BS FFM Mühlberg: 1 LN der KW 51 noch nicht freigegeben");
    // un second tic ne renvoie rien
    const n = w.graph.gesendet().length;
    await w.dienst();
    expect(w.graph.gesendet().length).toBe(n);
  });
  it("avant 08:00 Berlin le lundi : la semaine 51 ne part pas encore ; projet non « aktiv » : jamais", async () => {
    montag("2026-12-21T06:55:00Z");
    await w.dienst();
    expect(w.graph.postfach.filter((x) => /14\.12\.2026/.test(x.message.subject))).toEqual([]);
    vi.setSystemTime(new Date("2026-12-21T07:05:00Z"));
    await w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key = $1", [PF.id]);
    await w.dienst();
    expect(w.graph.postfach.some((x) => x.message.subject === BETREFF_F)).toBe(false);
  });
  it("clé AUS : le tic rend « aus », rien n'est lu chez Microsoft, rien ne part", async () => {
    montag();
    await w.q(`update public.app_config set value = value || '{"ln:mail_ms_1203":"aus"}'::jsonb where key = 'read_from'`);
    expect(await w.dienst()).toMatchObject({ ok: false, grund: "aus" });
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "aus", meldung: "E-Mail-Versand ist ausgeschaltet." });
    expect(w.graph.anrufe).toEqual([]);
  });
});

describe("⑥ échecs Graph : dits, tracés, AUCUN repli silencieux", () => {
  it("403 sur /sendMail : envoi « fehler » + code, cloche au LN-Management, message clair — et AUCUN essai depuis une autre adresse", async () => {
    w.graph.senden["z1@example.com"] = 403;
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: false, grund: "berechtigung", fehler: "403:ErrorAccessDenied", meldung: "Diese Adresse ist für den Versand nicht freigegeben." });
    expect(w.graph.gesendet().map((a) => a.pfad)).toEqual(["/v1.0/users/z1@example.com/sendMail"]);   // pas de Vertretung z2, pas de boîte par défaut
    expect(w.graph.postfach).toEqual([]);
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", fehler: "403:ErrorAccessDenied", absender: "z1@example.com", gesendet_am: null, message_id: null });
    const g = await w.glocken("fehler");
    expect(g.map((x) => x.drole)).toEqual(["lnb", "master"]);
    expect(g[0]).toMatchObject({ typ: "ln_mail_fehler", titel: "LN-Versand fehlgeschlagen" });
    expect(g[0].text).toBe("BS FFM Mühlberg · 14.12.2026 – 20.12.2026: Versand fehlgeschlagen (403:ErrorAccessDenied). Im LN-Versand « Erneut senden ».");
  });
  it("MS_SENDER_MAILBOX (ancien défaut) n'est JAMAIS une boîte de repli : sans Absender prêt, rien ne part et la raison est rendue", async () => {
    w.env.MS_SENDER_MAILBOX = "repli@example.com";
    await w.q("update public.ln_mail_absender set testmail_status = 'abgelehnt' where adresse in ('z1@example.com', 'z2@example.com')");
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: false, grund: "kein_absender", meldung: "Kein Absender bereit (Testmail fehlt oder abwesend)." });
    expect(w.graph.anrufe).toEqual([]);
  });
  it("sans destinataire (ni projet ni global) : refus dit, rien ne part ; PDF de la Freigabe introuvable : « fehler pdf_fehlt » + cloche, aucun appel Graph", async () => {
    await w.q("update public.ln_mail_einstellungen set an = '{}' where projekt_key = '*'");
    expect(await w.ruf("senden", { projekt_key: PK.id, tag: W51 })).toMatchObject({ ok: false, grund: "keine_empfaenger", meldung: "Keine Empfänger eingetragen." });
    await w.setzen("file:dokp-lnf2", { name: "ln.pdf" });   // le PDF de la Freigabe n'est plus lisible
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "pdf" });
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", fehler: "pdf_fehlt" });
    expect((await w.glocken("fehler"))[0].text).toContain("PDF fehlt.");
    expect(w.graph.anrufe).toEqual([]);
  });
});

describe("⑦ reprise : la même boîte, jamais deux fois", () => {
  it("503 puis tic suivant : cherché d'abord dans « Gesendete Elemente » de la MÊME boîte, renvoyé une fois, cloche retirée", async () => {
    montag();
    await w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [PF.id]);
    w.graph.senden["z1@example.com"] = [503];
    await w.dienst();
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", fehler: "503:ServiceUnavailable", versuche: 1 });
    expect((await w.glocken("fehler")).length).toBe(2);
    await w.q("update public.ln_mail_einstellungen set zustaendig = 'z2@example.com' where projekt_key = $1", [PF.id]);   // la zuständige change entre-temps
    await w.q("update public.ln_mail_einstellungen set bestaetigt_am = now(), bestaetigt_weg = null where projekt_key = $1", [PF.id]);   // P4 23.12 : un réglage changé fait tomber le oui ; ici une personne a confirmé de nouveau
    vi.setSystemTime(new Date("2026-12-21T07:15:00Z"));
    await w.dienst();
    const v = await w.versand();
    expect(v.length).toBe(1);
    expect(v[0]).toMatchObject({ status: "gesendet", versuche: 2, absender: "z1@example.com", fehler: null, conversation_id: "conv-1" });
    expect(w.graph.postfach.map((x) => x.absender)).toEqual(["z1@example.com"]);
    expect(w.graph.anrufe.filter((a) => a.pfad.endsWith("sentitems/messages"))[0].pfad).toBe("/v1.0/users/z1@example.com/mailFolders/sentitems/messages");
    expect((await w.glocken("fehler")).every((x) => x.zurueckgezogen_am)).toBe(true);
  });
  it("message parti mais réponse perdue : la reprise le RETROUVE par sa marque et ne renvoie rien", async () => {
    montag();
    await w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [PF.id]);
    w.graph.senden["z1@example.com"] = ["verloren"];
    await w.dienst();
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", fehler: "0" });
    vi.setSystemTime(new Date("2026-12-21T07:15:00Z"));
    await w.dienst();
    expect(w.graph.postfach.length).toBe(1);
    expect(w.graph.gesendet().length).toBe(1);
    expect((await w.versand())[0]).toMatchObject({ status: "gesendet", versuche: 2, message_id: "m1", conversation_id: "conv-1" });
  });
  it("recherche dans « Gesendete Elemente » impossible : rien ne part, l'envoi reste « fehler » ; au plus 6 essais", async () => {
    montag();
    await w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key <> $1 and projekt_key <> '*'", [PF.id]);
    w.graph.senden["z1@example.com"] = [503];
    await w.dienst();
    w.graph.suche = 503;
    await w.dienst();
    expect(w.graph.gesendet().length).toBe(1);
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", versuche: 2 });
    await w.q("update public.ln_mail_versand set versuche = 6");
    w.graph.suche = "ok";
    await w.dienst();
    expect(w.graph.gesendet().length).toBe(1);
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", versuche: 6 });
  });
});

describe("⑧ règle d'or rejugée juste avant /sendMail", () => {
  it("Freigabe retirée pendant l'envoi : rien ne part, « fehler nicht_mehr_freigegeben », cloche", async () => {
    w.graph.beiToken = () => w.setzen("state:dokumente", DOKS.map((d) => (d.id === "lnf1"
      ? { ...d, entscheidungen: [...d.entscheidungen, { art: "freigabe_zurueckgenommen", am: "2026-12-19T08:00:00Z", von: "buero-erfunden", version: 1 }] } : d)));
    const r = await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(r).toMatchObject({ ok: false, grund: "nicht_freigegeben", meldung: "Nur freigegebene Leistungsnachweise werden versendet." });
    expect(w.graph.gesendet()).toEqual([]);
    expect((await w.versand())[0]).toMatchObject({ status: "fehler", fehler: "nicht_mehr_freigegeben" });
    expect((await w.glocken("fehler"))[0].text).toContain("Ein LN ist nicht mehr freigegeben — nichts wurde gesendet.");
  });
});

describe("⑨ « Erneut senden »", () => {
  it("motif obligatoire (≥ 3 caractères) ; avec motif : un nouvel envoi tracé « erneut » avec son motif", async () => {
    await w.ruf("senden", { projekt_key: PF.id, tag: W51 });
    expect(await w.ruf("erneut", { projekt_key: PF.id, tag: W51, grund: "  x " })).toMatchObject({ status: 400, grund: "grund_fehlt" });
    expect(w.graph.gesendet().length).toBe(1);
    expect(await w.ruf("erneut", { projekt_key: PF.id, tag: W51, grund: "Kunde bittet um erneute Zusendung" })).toMatchObject({ ok: true, lns: 2 });
    expect(w.graph.postfach.length).toBe(2);
    expect(msg(1).subject).toBe(BETREFF_F);
    expect((await w.versand()).map((x) => [x.art, x.grund, x.status])).toEqual([["manuell", null, "gesendet"], ["erneut", "Kunde bittet um erneute Zusendung", "gesendet"]]);
  });
});

describe("⑩ numéro F/K/L/M-AAAA-NNNN", () => {
  it("lettres proposées F/K/L/M ; compteur par projet et par année, jamais réutilisé ; journal des tirages", async () => {
    expect([PF, PK, { titel: "BS OFF Ledermuseum" }, { titel: "BS OFF Marktplatz" }].map(buchstabeVorschlag)).toEqual(["F", "K", "L", "M"]);
    const zieh = (p, jahr) => w.alsKonto("lnb", async () => (await w.q("select public.ln_nummer_ziehen($1, $2) n", [p.id, jahr]))[0].n);
    expect([await zieh(PF, 2026), await zieh(PF, 2026), await zieh(PK, 2026), await zieh(PF, 2027)]).toEqual([1, 2, 1, 1]);
    expect(lnNummerFormat("F", 2026, 2)).toBe("F-2026-0002");
    expect(lnNummerFormat("K", 2026, 12345)).toBe("K-2026-12345");
    expect(lnNummerParse("M-2027-0001")).toEqual({ buchstabe: "M", jahr: 2027, n: 1 });
    expect(await zieh(PM, 2026)).toBe("P0002");   // projet Büro sans lettre : aucun numéro
    expect(await w.alsKonto("ma", () => w.q("select public.ln_nummer_ziehen($1, 2026)", [PF.id]))).toBe("42501");
    expect(await w.q("select projekt_key, jahr, n, ln_id from public.ln_nummer_journal order by 1, 2, 3")).toEqual([
      { projekt_key: PF.id, jahr: 2026, n: 1, ln_id: null }, { projekt_key: PF.id, jahr: 2026, n: 2, ln_id: null },
      { projekt_key: PF.id, jahr: 2027, n: 1, ln_id: null }, { projekt_key: PK.id, jahr: 2026, n: 1, ln_id: null }]);
  });
  it("le MÊME numéro dans l'objet « [LN …] », dans le nom du fichier et au journal ; une nouvelle version garde le numéro et repart", async () => {
    await w.ruf("senden", { projekt_key: PK.id, tag: W51 });
    expect(msg().subject).toContain("[LN K-2026-0001]");
    expect(msg().attachments.map((x) => x.name)).toEqual(["K-2026-0001.pdf"]);
    expect((await w.q("select nummer from public.ln_mail_versand_ln"))[0].nummer).toBe("K-2026-0001");
    // version 2 du même LN (même numéro), freigegeben : elle part à son tour, la version 1 ne repart pas
    const v2 = { ...DOKS.find((d) => d.id === "lnk1"), id: "lnk1-v2", wurzel: "lnk1", version: 2,
      entscheidungen: [{ art: "freigabe", am: "2026-12-19T09:00:00Z", von: "buero-erfunden", version: 2, nachher: { dateiId: "dokp-lnk1-v2" } }] };
    await w.setzen("state:dokumente", [...DOKS.map((d) => (d.id === "lnk1" ? { ...d, wurzel: "lnk1" } : d)), v2]);
    await w.setzen("file:dokp-lnk1-v2", { name: "ln.pdf", type: "application/pdf", data: `data:application/pdf;base64,${PDF_B64}` });
    expect(await w.ruf("senden", { projekt_key: PK.id, tag: W51 })).toMatchObject({ ok: true, lns: 1 });
    expect(msg(1).subject).toContain("[LN K-2026-0001]");
    expect(msg(1).internetMessageHeaders[0].value).toBe("lnk1-v2:2");
    expect(await w.q("select dok_id, version, nummer from public.ln_mail_versand_ln order by version")).toEqual([
      { dok_id: "lnk1", version: 1, nummer: "K-2026-0001" }, { dok_id: "lnk1-v2", version: 2, nummer: "K-2026-0001" }]);
  });
  it("au-delà de 200 caractères d'étiquettes (≈ 12 LN), l'objet ne porte que la 1re + « (+n) » — les fichiers gardent chacun leur numéro", async () => {
    const viele = Array.from({ length: 21 }, (_, i) => ({ id: `w${i}`, version: 1, nummer: lnNummerFormat("F", 2026, i + 1), freigegeben: true, datei_id: "x" }));
    const v = K.versandVorbereiten({ projekt: { key: PF.id, name: PF.titel, einstellungen: { zustaendig: "z1@example.com", empfaenger: { an: ["b@example.com"] } } },
      absender: [{ adresse: "z1@example.com", testmail_ok: true }], lns: viele, periode: K.periodeFuer("2026-12-21"), nummer: { betreff: (n) => `[LN ${n}]` } });
    expect(v.auftrag.betreff).toBe("Leistungsnachweise BS FFM Mühlberg · 14.12.2026 – 20.12.2026 [LN F-2026-0001] (+20)");
    expect(v.auftrag.lns.map(K.anhangName)[20]).toBe("F-2026-0021.pdf");
  });
});

describe("⑪ Verlauf des réglages (qui, quand, avant, après)", () => {
  it("Absender, Empfänger et Standardnachricht changés par la Leitung : une ligne par changement ; le LN-Manager lit, n'écrit pas", async () => {
    const als = (wer, sql, p) => w.alsKonto(wer, () => w.q(sql, p));
    const mig = (await import("node:fs")).readFileSync("supabase/migrations/20261203001200_ln_mail.sql", "utf8");
    await w.db.exec(mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$")));   // les droits de table de la prod (le décor donne tout)
    expect(Array.isArray(await als("chefin", "insert into public.ln_mail_absender (adresse) values ('z4@example.com') returning id"))).toBe(true);
    expect(Array.isArray(await als("chefin", "update public.ln_mail_einstellungen set an = array['neu@example.com'], text = 'Neu {KW}' where projekt_key = $1 returning projekt_key", [PF.id]))).toBe(true);
    expect(await als("lnb", "update public.ln_mail_einstellungen set text = 'x' where projekt_key = $1 returning projekt_key", [PF.id])).toEqual([]);
    expect(await als("chefin", "update public.ln_mail_absender set testmail_status = 'ok' where adresse = 'z4@example.com'")).toBe("42501");
    const v = await w.q("select tabelle, schluessel, von, vorher->>'text' t0, nachher->>'text' t1, nachher->'an' an from public.ln_mail_einstellungen_verlauf order by id desc limit 2");
    expect(v[0]).toEqual({ tabelle: "einstellungen", schluessel: PF.id, von: KONTEN.chefin.sub, t0: null, t1: "Neu {KW}", an: ["neu@example.com"] });
    expect(v[1]).toMatchObject({ tabelle: "absender", schluessel: "z4@example.com", von: KONTEN.chefin.sub });
    expect(await als("lnb", "select count(*)::int n from public.ln_mail_einstellungen_verlauf where schluessel = $1", [PF.id])).toEqual([{ n: 2 }]);
  });
});
