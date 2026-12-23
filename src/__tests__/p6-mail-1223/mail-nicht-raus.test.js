// P6 (23.12.2026) — un mail de connexion qui ne part pas se DIT, et l'autre chemin se propose. DATEN ERFUNDEN.
// Serveur : le code livré (harnais zero-aus-edge). Écran : les gestes livrés de StammdatenSchirm, extraits et joués.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { welt, ruf, MA } from "../zero-aus-edge-1111/_konten.js";
import * as MAIL from "../../modules/stammdaten/mailNichtRaus1223.js";
import { zuruecksetzenFehlerText } from "../../modules/rechte/zuruecksetzen.js";

// L'erreur vient de la VRAIE bibliothèque : elle jette le texte des 5xx, un objet écrit à la main l'aurait caché.
async function authFehler(status, body) {
  const c = createClient("https://bank.invalid", "k", { auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }) } });
  return (await c.auth.resetPasswordForEmail("probe@x.invalid")).error;
}
const SMTP = await authFehler(500, { code: 500, error_code: "unexpected_failure", msg: "Error sending recovery email" });
const SPAET = await authFehler(504, { code: 504, error_code: "request_timeout", msg: "Processing this request timed out" });
const LIMIT = await authFehler(429, { code: 429, error_code: "over_email_send_rate_limit", msg: "email rate limit exceeded" });
const NEU = { action: "invite", email: "neu.erfunden@x.invalid", role: "disposition", drole: "lohn" };
const RE = { action: "reinvite", email: "ma.erfunden@x.invalid" };
const antwort = async (w, b) => { const r = await ruf(w, b, "J-ADMIN"); return { st: r.status, ...(await r.json()) }; };
const wartend = (error) => { const w = welt(); w.auth.find((a) => a.id === MA).email_confirmed_at = null; w.authAdmin.resetPasswordForEmail = async () => ({ error }); return w; };

describe("admin-accounts : le refus d'envoi a son motif", () => {
  it("invite : SMTP refuse → mail_versand, sans accuser l'adresse, avec l'autre chemin", async () => {
    const w = welt(); w.authAdmin.inviteUserByEmail = async () => ({ data: null, error: SMTP });
    const a = await antwort(w, NEU);
    expect([a.st, a.grund]).toEqual([502, "mail_versand"]);
    expect(a.error).toMatch(/ging nicht raus/); expect(a.error).toMatch(/Absender für Einladungen/);
    expect(a.error).not.toMatch(/Adresse prüfen|Error sending/);
  });
  it("reinvite et lien : mail_versand, le chemin « Reset » est nommé", async () => {
    for (const b of [RE, { action: "resetPassword", email: RE.email }]) {
      const a = await antwort(wartend(SMTP), b);
      expect([a.st, a.grund]).toEqual([502, "mail_versand"]); expect(a.error).toMatch(/„Reset“/);
    }
  });
  it("délai dépassé : on dit qu'on ne sait pas", async () => {
    const a = await antwort(wartend(SPAET), RE);
    expect([a.st, a.grund]).toEqual([504, "mail_unklar"]); expect(a.error).toMatch(/nicht bekannt/);
  });
  it("les autres refus ne bougent pas (inconnu, limite)", async () => {
    expect((await antwort(wartend({ status: 400, message: "x" }), RE)).grund).toBe("unbekannt");
    expect((await antwort(wartend(LIMIT), RE)).grund).toBe("versand_limit");
  });
});

it("la bibliothèque jette bien le texte du 500 : seul le statut reste", () => {
  expect([SMTP.name, SMTP.status]).toEqual(["AuthRetryableFetchError", 500]); expect(SMTP.message).not.toMatch(/sending/);
});
it("rien envoyé (adresse de test) ne se dit plus « gesendet »", () => {
  expect(MAIL.einladungSatz("nicht_gesendet_testadresse", "a@x.invalid")).toMatch(/keine E-Mail gesendet/);
});

describe("« Passwort vergessen? » : la vraie cause, et qui aide", () => {
  const faelle = [
    ["SMTP refusé", SMTP, /konnte gerade nicht gesendet werden/],
    ["quota d'envoi", LIMIT, /Versand-Limit/],
    ["délai", SPAET, /nicht rechtzeitig/],
  ];
  it.each(faelle)("%s", (_n, e, muster) => {
    const t = zuruecksetzenFehlerText(e);
    expect(t).toMatch(muster); expect(t).toMatch(/Administrator oder die Geschäftsführung/);
    expect(t).not.toMatch(/gesperrt|Verbindung fehlt|Passwort falsch/);
  });
  it("inchangé : réseau coupé, deux clics trop rapprochés", () => {
    expect(zuruecksetzenFehlerText({ name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" })).toMatch(/Verbindung fehlt/);
    expect(zuruecksetzenFehlerText({ status: 429, message: "For security purposes, you can only request this after 51 seconds." })).toMatch(/einen Moment warten/);
  });
});

const SRC = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8").replace(/\r\n/g, "\n");
const schnitt = (von, bis) => { const i = SRC.indexOf(von); const j = SRC.indexOf(bis, i + 10); expect(i).toBeGreaterThan(0); expect(j).toBeGreaterThan(i); return SRC.slice(i, j); };
function gesten({ callAdmin, isAdmin = true, ja = true, liste = [] }) {
  const log = { toasts: [], fragen: [], reset: [], busy: [] };
  const code = `${schnitt("const reinviteMA=async", "\n  // M3 konto-fix 1208 (B2 · G4)")}\n${schnitt("const alleEinladen=async", "\n  const resetPw=async")}\nreturn { reinviteMA, alleEinladen };`;
  const g = new Function("callAdmin", "isAdmin", "frage", "resetPw", "toast", "tt", "setBusyK", "loadKonten", "accOf", "location", "einladbare", "sammelLauf", "setSammelLauf", "einladeStand", "andererWeg", "serienWache", "versandTon", code)(
    callAdmin, isAdmin, async (o) => { log.fragen.push(o); return ja; }, async (a) => log.reset.push(a.id), (t, a) => log.toasts.push([t, a]), (s) => s,
    (b) => log.busy.push(b), async () => {}, (m) => ({ id: "k-" + m.id }), { origin: "http://bank" }, liste, null, () => {}, () => ({ st: "einladbar" }), MAIL.andererWeg, MAIL.serienWache, MAIL.versandTon);
  return { ...g, log };
}
const wirf = (grund) => () => Promise.reject(Object.assign(new Error("Text der Tür"), { grund }));
const M = (n) => ({ id: "m" + n, name: "Probe " + n, email: `p${n}@x.invalid` });

describe("Stammdaten : l'écran propose l'autre chemin", () => {
  it("renvoi refusé, Administrator : « Passwort setzen » mène au Reset du bon compte", async () => {
    const { reinviteMA, log } = gesten({ callAdmin: wirf("mail_versand") });
    await reinviteMA(M(1));
    expect(log.fragen[0]).toMatchObject({ titel: "Die E-Mail ging nicht raus", okLabel: "Passwort setzen" });
    expect(log.reset).toEqual(["k-m1"]); expect(log.toasts).toEqual([]); expect(log.busy.at(-1)).toBe("");
  });
  it("« Später » : rien n'est posé", async () => {
    const { reinviteMA, log } = gesten({ callAdmin: wirf("ms_versand"), ja: false });
    await reinviteMA(M(1)); expect(log.reset).toEqual([]);
  });
  it("Verwaltung (sans Reset) : le message, pas le bouton", async () => {
    const { reinviteMA, log } = gesten({ callAdmin: wirf("mail_versand"), isAdmin: false });
    await reinviteMA(M(1));
    expect(log.fragen).toEqual([]); expect(log.reset).toEqual([]); expect(log.toasts).toEqual([["Text der Tür", "err"]]);
  });
  it("série : deux refus de suite l'arrêtent, le reste est nommé « nicht versucht »", async () => {
    let n = 0;
    const { alleEinladen, log } = gesten({ callAdmin: () => { n++; return wirf("mail_versand")(); }, liste: [1, 2, 3, 4, 5].map(M) });
    await alleEinladen();
    expect(n).toBe(2); expect(log.toasts[0][1]).toBe("err");
    expect(log.toasts[0][0]).toMatch(/^0\/5 .*nimmt gerade nichts an — 3 nicht versucht/);
  });
  it("série : une seule adresse refusée n'arrête pas les autres", async () => {
    let n = 0;
    const { alleEinladen, log } = gesten({ callAdmin: () => (++n % 2 ? wirf("mail_versand")() : Promise.resolve({})), liste: [1, 2, 3, 4].map(M) });
    await alleEinladen();
    expect(n).toBe(4); expect(log.toasts[0][0]).toMatch(/^2\/4 an den E-Mail-Server übergeben/); expect(log.toasts[0][1]).toBe("warn");
  });
});
