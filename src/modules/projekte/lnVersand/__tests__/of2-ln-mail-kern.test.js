// OF-2 (M12, 03.12) — le noyau pur de supabase/functions/ln-mail/kern.js. Graph simulé ; adresses @example.com ;
// numéros de LN par l'API de M9 (lnNummer.js), injectée.
import { describe, it, expect } from "vitest";
import * as K from "../../../../../supabase/functions/ln-mail/kern.js";
import { lnMailBetreff, lnNummerParse } from "../../../ln/lnNummer.js";

const N = { betreff: lnMailBetreff, parse: lnNummerParse };

describe("Standardnachricht", () => {
  it("remplit les six variables, garde les inconnues, aucune variable de personne", () => {
    const t = K.variablenFuellen("{Projekt}/{Baustelle}/{A-Nummer}/{Zeitraum}/{KW}/{Firma}/{Name}", {
      Projekt: "BS OFF Kaiserlei", Baustelle: "Bf X", "A-Nummer": "G011513011", Zeitraum: "07.12.2026 – 13.12.2026", KW: 50, Firma: "Firma" });
    expect(t).toBe("BS OFF Kaiserlei/Bf X/G011513011/07.12.2026 – 13.12.2026/50/Firma/{Name}");
    expect(K.VARIABLEN).toEqual(["Baustelle", "A-Nummer", "Projekt", "Zeitraum", "KW", "Firma"]);
  });
  it("objet : une ligne + « [LN …] » de chaque LN (lnMailBetreff de M9), condensé au-delà de 200 caractères", () => {
    expect(K.betreffBauen("LN {Projekt}\n", { Projekt: "P" }, ["F-2026-0001", "F-2026-0002", "kaputt"], N.betreff))
      .toBe("LN P [LN F-2026-0001] [LN F-2026-0002]");
    const viele = Array.from({ length: 20 }, (_, i) => `F-2026-${String(i + 1).padStart(4, "0")}`);
    expect(K.betreffBauen("X", {}, viele, N.betreff)).toBe("X [LN F-2026-0001] (+19)");
  });
});

describe("calendrier Europe/Berlin", () => {
  it("KW ISO", () => {
    expect(K.isoWoche("2026-12-07")).toEqual({ jahr: 2026, kw: 50 });
    expect(K.isoWoche("2027-01-01")).toEqual({ jahr: 2026, kw: 53 });
    expect(K.isoWoche("2026-01-01")).toEqual({ jahr: 2026, kw: 1 });
  });
  it("période « semaine précédente » d'un lundi = Mo–So d'avant ; « vortag »", () => {
    expect(K.periodeFuer("2026-12-14")).toMatchObject({ von: "2026-12-07", bis: "2026-12-13", schluessel: "2026-W50", kw: 50, zeitraum: "07.12.2026 – 13.12.2026" });
    expect(K.periodeFuer("2026-12-16")).toMatchObject({ von: "2026-12-07", bis: "2026-12-13" });
    expect(K.periodeFuer("2026-12-14", "vortag")).toMatchObject({ von: "2026-12-13", bis: "2026-12-13", schluessel: "2026-12-13" });
    expect(K.periodeVonTag("2026-12-13")).toMatchObject({ von: "2026-12-07", schluessel: "2026-W50" });
    expect(K.periodeVonTag("2026-12-07")).toMatchObject({ von: "2026-12-07", schluessel: "2026-W50" });
  });
  it("Zeitplan par défaut : lundi 08:00 Berlin (hiver UTC+1, été UTC+2)", () => {
    expect(K.planNormal({})).toEqual({ rhythmus: "woechentlich", wochentag: 1, uhrzeit: "08:00", periode: "vorwoche", pausiert: false, nachtrag: "naechster_termin", erinnerung_tage: 5 });
    // lundi 14.12.2026 07:59 Berlin = 06:59Z : le Termin échu est le lundi d'avant
    expect(K.letzterTermin({}, new Date("2026-12-14T06:59:00Z"))).toEqual({ tag: "2026-12-07" });
    expect(K.letzterTermin({}, new Date("2026-12-14T07:00:00Z"))).toEqual({ tag: "2026-12-14" });
    // été : 08:00 Berlin = 06:00Z
    expect(K.letzterTermin({}, new Date("2026-06-15T06:00:00Z"))).toEqual({ tag: "2026-06-15" });
    expect(K.letzterTermin({}, new Date("2026-06-15T05:59:00Z"))).toEqual({ tag: "2026-06-08" });
    expect(K.naechsterTermin({}, new Date("2026-12-15T12:00:00Z"))).toEqual({ tag: "2026-12-21", uhrzeit: "08:00" });
  });
  it("pause et « manuell » : aucun Termin ; quotidien ; jour réglé", () => {
    expect(K.letzterTermin({ pausiert: true }, new Date())).toBeNull();
    expect(K.letzterTermin({ rhythmus: "manuell" }, new Date())).toBeNull();
    expect(K.letzterTermin({ rhythmus: "taeglich", uhrzeit: "06:30" }, new Date("2026-12-15T05:00:00Z"))).toEqual({ tag: "2026-12-14" });
    expect(K.letzterTermin({ wochentag: 3, uhrzeit: "10:00" }, new Date("2026-12-14T12:00:00Z"))).toEqual({ tag: "2026-12-09" });
  });
  it("jours ouvrés pour la relance (défaut 5)", () => {
    expect(K.werktageZwischen("2026-12-14", "2026-12-21")).toBe(5);
    expect(K.werktageZwischen("2026-12-18", "2026-12-21")).toBe(1);
  });
});

describe("règle d'or, Absender, destinataires", () => {
  const ABS = [
    { adresse: "z1@example.com", testmail_ok: true },
    { adresse: "z2@example.com", testmail_ok: true },
    { adresse: "z3@example.com", testmail_ok: false },
  ];
  it("seuls les LN freigegeben === true passent", () => {
    expect(K.nurFreigegeben([{ id: "a", freigegeben: true }, { id: "b", freigegeben: false }, { id: "c" }, { id: "d", freigegeben: "true" }]))
      .toEqual({ senden: [{ id: "a", freigegeben: true }], abgelehnt: ["b", "c", "d"] });
  });
  it("zuständig → Vertretung si abwesend ou Testmail KO ; manuel = moi si dans la liste", () => {
    expect(K.absenderWaehlen(ABS, { zustaendig: "z1@example.com", vertretung: "z2@example.com" })).toMatchObject({ adresse: "z1@example.com", grund: "zustaendig" });
    expect(K.absenderWaehlen(ABS.map((a) => (a.adresse === "z1@example.com" ? { ...a, abwesend: true } : a)), { zustaendig: "z1@example.com", vertretung: "z2@example.com" }))
      .toMatchObject({ adresse: "z2@example.com", grund: "vertretung" });
    expect(K.absenderWaehlen(ABS, { zustaendig: "z3@example.com", vertretung: "z2@example.com" })).toMatchObject({ adresse: "z2@example.com" });
    expect(K.absenderWaehlen(ABS, { zustaendig: "z1@example.com" }, "Z2@example.com")).toMatchObject({ adresse: "z2@example.com", grund: "ich" });
    expect(K.absenderWaehlen(ABS, { zustaendig: "z1@example.com" }, "fremd@example.com")).toMatchObject({ adresse: "z1@example.com" });
    expect(K.absenderWaehlen(ABS, { zustaendig: "z3@example.com" })).toEqual({ ok: false, grund: "kein_absender" });
  });
  it("destinataires : projet s'il a un To, sinon global ; adresses validées", () => {
    expect(K.adressenLesen("a@example.com; B@example.com, kaputt")).toEqual({ ok: false, liste: ["a@example.com", "b@example.com"], falsch: ["kaputt"] });
    expect(K.empfaengerWaehlen({ an: [] , cc: ["c@example.com"] }, { an: ["g@example.com"] })).toEqual({ an: ["g@example.com"], cc: [], bcc: [], quelle: "global" });
    expect(K.empfaengerWaehlen({ an: ["p@example.com"], bcc: ["b@example.com"] }, { an: ["g@example.com"] })).toEqual({ an: ["p@example.com"], cc: [], bcc: ["b@example.com"], quelle: "projekt" });
  });
  it("versandVorbereiten : refuse s'il n'y a que des non-freigegeben ; empreinte stable, triée", () => {
    const projekt = { key: "p1", name: "BS OFF Kaiserlei", baustelle: "Bf X", anummer: "G011513011",
      einstellungen: { zustaendig: "z1@example.com", empfaenger: { an: ["bau@example.com"] } } };
    const periode = K.periodeFuer("2026-12-14");
    expect(K.versandVorbereiten({ projekt, absender: ABS, periode, lns: [{ id: "d2", freigegeben: false }] }))
      .toEqual({ ok: false, grund: "nicht_freigegeben", abgelehnt: ["d2"] });
    const lns = [{ id: "d9", version: 2, nummer: "K-2026-0002", freigegeben: true }, { id: "d1", version: 1, nummer: "K-2026-0001", freigegeben: true }, { id: "d2", freigegeben: false }];
    const r = K.versandVorbereiten({ projekt, absender: ABS, periode, lns, firma: "Firma", nummer: N });
    expect(r.ok).toBe(true);
    expect(r.abgelehnt).toEqual(["d2"]);
    expect(r.auftrag.betreff).toBe("Leistungsnachweise BS OFF Kaiserlei · 07.12.2026 – 13.12.2026 [LN K-2026-0001] [LN K-2026-0002]");
    expect(r.auftrag.schluessel).toBe("p1|2026-W50|d1:1,d9:2");
    expect(r.auftrag.text).toContain("KW 50");
    expect(r.auftrag.lns.map((l) => l.id)).toEqual(["d1", "d9"]);
    const ohneEmp = K.versandVorbereiten({ projekt: { ...projekt, einstellungen: { zustaendig: "z1@example.com" } }, absender: ABS, periode, lns });
    expect(ohneEmp.grund).toBe("keine_empfaenger");
    const eigen = K.versandVorbereiten({ projekt, absender: ABS, periode, lns, textOverride: "Nur diesmal {KW}" });
    expect(eigen.auftrag.text).toBe("Nur diesmal 50");
  });
});

describe("Microsoft Graph (simulé)", () => {
  const ENV = { MS_TENANT_ID: "t", MS_CLIENT_ID: "c", MS_CLIENT_SECRET: "s" };
  const antwort = (status, body) => ({ status, text: async () => (body == null ? "" : JSON.stringify(body)) });
  it("sans les trois secrets : aucun appel réseau", async () => {
    let n = 0;
    const r = await K.graphToken({ MS_TENANT_ID: "t" }, async () => { n += 1; return antwort(200, {}); });
    expect(r).toEqual({ ok: false, fehler: "nicht_eingerichtet" });
    expect(n).toBe(0);
  });
  it("jeton, brouillon, pièces une par une, send ; ids rendus ; l'erreur est assainie", async () => {
    const appels = [];
    const f = async (url, init) => {
      appels.push([init.method, url.replace(/\?.*$/, "")]);
      if (url.includes("/oauth2/")) return antwort(200, { access_token: "tok" });
      if (url.endsWith("/messages")) return antwort(201, { id: "m1", conversationId: "conv1", internetMessageId: "<x@example.com>" });
      if (url.endsWith("/attachments")) return antwort(201, { id: "a" });
      if (url.endsWith("/send")) return antwort(202, null);
      return antwort(500, null);
    };
    const t = await K.graphToken(ENV, f);
    expect(t).toEqual({ ok: true, token: "tok" });
    const r = await K.graphSenden({ token: "tok", absender: "z1@example.com", betreff: "B", text: "T",
      empfaenger: { an: ["bau@example.com"], cc: [], bcc: [] }, anhaenge: [{ name: "F-2026-0001.pdf", base64: "JVBERi0=" }, { name: "F-2026-0002.pdf", base64: "JVBERi0=" }], fetchFn: f });
    expect(r).toEqual({ ok: true, message_id: "m1", internet_message_id: "<x@example.com>", conversation_id: "conv1" });
    expect(appels.map((a) => a[1].replace("https://graph.microsoft.com/v1.0", ""))).toEqual([
      "https://login.microsoftonline.com/t/oauth2/v2.0/token",
      "/users/z1%40example.com/messages", "/users/z1%40example.com/messages/m1/attachments",
      "/users/z1%40example.com/messages/m1/attachments", "/users/z1%40example.com/messages/m1/send"]);
    const refus = await K.graphTestmail({ token: "tok", absender: "z9@example.com", fetchFn: async () => antwort(403, { error: { code: "ErrorAccessDenied", message: "secret z9@example.com" } }) });
    expect(refus).toEqual({ ok: false, fehler: "403:ErrorAccessDenied", klasse: "berechtigung" });
  });
  it("PDF d'un file:<id> : dataURL PDF seulement", () => {
    expect(K.pdfAusDatei({ data: "data:application/pdf;base64,JVBERi0=" })).toEqual({ base64: "JVBERi0=", bytes: 5 });
    expect(K.pdfAusDatei({ data: "data:image/png;base64,iVBO" })).toBeNull();
    expect(K.anhangName({ id: "dok-1", nummer: "F-2026-0001" })).toBe("F-2026-0001.pdf");
    expect(K.anhangName({ id: "dok-1/../x" })).toBe("LN-dok-1x.pdf");
  });
});

describe("retours (Mail.Read)", () => {
  it("un retour = conversationId connue ou [LN …] valide dans l'objet", () => {
    const bekannt = new Set(["conv1"]);
    expect(K.rueckmeldungPruefen({ subject: "AW: x", conversationId: "conv1" }, bekannt, N.parse)).toMatchObject({ treffer: true, via: "konversation" });
    expect(K.rueckmeldungPruefen({ subject: "AW: Leistungsnachweise [LN F-2026-0003]", conversationId: "neu" }, bekannt, N.parse))
      .toMatchObject({ treffer: true, via: "betreff", nummern: ["F-2026-0003"] });
    expect(K.rueckmeldungPruefen({ subject: "Rechnung", conversationId: "neu" }, bekannt, N.parse).treffer).toBe(false);
  });
  it("pièces : PDF fileAttachment seulement", () => {
    const a = [
      { "@odata.type": "#microsoft.graph.fileAttachment", name: "F-2026-0001.pdf", contentType: "application/pdf", contentBytes: "JVBE", size: 10 },
      { "@odata.type": "#microsoft.graph.fileAttachment", name: "bild.png", contentType: "image/png", contentBytes: "iVBO", size: 10 },
      { "@odata.type": "#microsoft.graph.itemAttachment", name: "mail.pdf", contentType: "application/pdf", size: 10 },
      { "@odata.type": "#microsoft.graph.fileAttachment", name: "scan.PDF", contentType: "application/octet-stream", contentBytes: "JVBE", size: 10 },
    ];
    expect(K.pdfAnhaengeFiltern(a).map((x) => x.name)).toEqual(["F-2026-0001.pdf", "scan.PDF"]);
  });
  it("rattachement : nom du fichier, sinon l'unique numéro de l'objet, sinon l'unique LN de l'envoi ; sinon Zuordnen", () => {
    const versandLns = [{ id: "d1", nummer: "F-2026-0001" }, { id: "d2", nummer: "F-2026-0002" }];
    expect(K.anhangZuordnen({ name: "F-2026-0002 unterschrieben.pdf" }, { versandLns })).toEqual({ ln_id: "d2", via: "dateiname" });
    expect(K.anhangZuordnen({ name: "scan.pdf" }, { nummern: ["F-2026-0001"], versandLns })).toEqual({ ln_id: "d1", via: "betreff" });
    expect(K.anhangZuordnen({ name: "scan.pdf" }, { versandLns: [versandLns[0]] })).toEqual({ ln_id: "d1", via: "versand" });
    expect(K.anhangZuordnen({ name: "scan.pdf" }, { versandLns })).toBeNull();
  });
});

describe("suite M3 03.12 : rattrapage, cloches, Mail.Read", () => {
  it("périodes regardées : 0 = dernier Termin, puis les précédentes", () => {
    const l = K.periodenListe({}, new Date("2026-12-15T12:00:00Z"), 3);
    expect(l.map((p) => p.schluessel)).toEqual(["2026-W50", "2026-W49", "2026-W48"]);
    expect(l[0].termin).toBe("2026-12-14");
    expect(K.periodenListe({ pausiert: true }, new Date(), 3)).toEqual([]);
  });
  it("période 0 jamais traitée : rattrapée toute seule (Termin manqué de moins d'une période)", () => {
    expect(K.periodeEntscheiden({ index: 0, marke: null, offen: 2 })).toMatchObject({ markieren: "gelaufen", senden: true, art: "termin", terminLauf: true });
    expect(K.periodeEntscheiden({ index: 0, marke: null, offen: 2, schonVersand: true })).toMatchObject({ art: "nachtrag" });
    expect(K.periodeEntscheiden({ index: 0, marke: null, offen: 0 })).toMatchObject({ markieren: "gelaufen", senden: false });
  });
  it("au-delà d'une période : rien ne part tout seul, cloche « nachholen » ; une fois nachgeholt, compléments normaux", () => {
    expect(K.periodeEntscheiden({ index: 2, marke: null, offen: 1 })).toEqual({ markieren: "verpasst", senden: false, art: null, nachholenGlocke: true, terminLauf: false });
    expect(K.periodeEntscheiden({ index: 2, marke: "verpasst", offen: 1, nachtrag: "sofort", terminLauf: true })).toMatchObject({ markieren: null, senden: false, nachholenGlocke: true });
    expect(K.periodeEntscheiden({ index: 2, marke: null, offen: 0 })).toMatchObject({ markieren: null, senden: false, nachholenGlocke: false });
    expect(K.periodeEntscheiden({ index: 2, marke: "nachgeholt", offen: 1, terminLauf: true })).toMatchObject({ senden: true, art: "nachtrag" });
  });
  it("compléments d'une période traitée : au Termin, ou tout de suite si « sofort »", () => {
    expect(K.periodeEntscheiden({ index: 1, marke: "gelaufen", offen: 1, nachtrag: "naechster_termin", terminLauf: false }).senden).toBe(false);
    expect(K.periodeEntscheiden({ index: 1, marke: "gelaufen", offen: 1, nachtrag: "naechster_termin", terminLauf: true }).senden).toBe(true);
    expect(K.periodeEntscheiden({ index: 0, marke: "gelaufen", offen: 1, nachtrag: "sofort" }).senden).toBe(true);
  });
  it("rappel après N jours ouvrés (Berlin)", () => {
    expect(K.erinnerungFaellig("2026-12-14T07:00:00Z", new Date("2026-12-18T12:00:00Z"), 5)).toBe(false);
    expect(K.erinnerungFaellig("2026-12-14T07:00:00Z", new Date("2026-12-21T07:00:00Z"), 5)).toBe(true);
    expect(K.erinnerungFaellig(null, new Date(), 5)).toBe(false);
  });
  it("LN ↔ projet : le projet posé par OF-1 fait foi, sinon A-Nummer", () => {
    const p = { key: "p1", anrs: ["G011513011"] };
    expect(K.lnGehoertZuProjekt({ projekt: "p1", anr: "X" }, p)).toBe(true);
    expect(K.lnGehoertZuProjekt({ projekt: "p2", anr: "G011513011" }, p)).toBe(false);
    expect(K.lnGehoertZuProjekt({ anr: "g011513011 " }, p)).toBe(true);
  });
  it("clé de période → premier jour", () => {
    expect(K.periodeTagAusSchluessel("2026-W48")).toBe("2026-11-23");
    expect(K.periodeTagAusSchluessel("2026-W01")).toBe("2025-12-29");
    expect(K.periodeTagAusSchluessel("2026-W53")).toBe("2026-12-28");
    expect(K.periodeTagAusSchluessel("2026-12-13")).toBe("2026-12-13");
    expect(K.periodeTagAusSchluessel("kaputt")).toBeNull();
  });
  it("pièces reçues : PDF ≤ 10 Mo, 10 au plus, refus comptés", () => {
    const pdf = (i, size = 100) => ({ "@odata.type": "#microsoft.graph.fileAttachment", name: `a${i}.pdf`, contentType: "application/pdf", contentBytes: "JVBE", size });
    const r = K.pdfAnhaengeAuswahl([...Array.from({ length: 12 }, (_, i) => pdf(i)), pdf(99, 11 * 1024 * 1024),
      { "@odata.type": "#microsoft.graph.fileAttachment", name: "x.exe", contentType: "application/octet-stream", contentBytes: "TVq", size: 3 }]);
    expect(r.behalten.length).toBe(10);
    expect(r.abgelehnt).toEqual({ typ: 1, zu_gross: 1, zu_viele: 2 });
  });
});
