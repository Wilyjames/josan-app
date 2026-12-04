// OF-3 (M12, 03.12) — invitations par Microsoft : supabase/functions/_shared/einladungMs.js (Graph simulé, admin simulé).
// AUS / secrets absents / Absender pas prêt = l'appel Supabase d'hier ; le lien n'est jamais journalisé ni rendu.
import { describe, it, expect, vi, afterEach } from "vitest";
import * as E from "../../../supabase/functions/_shared/einladungMs.js";
import { graphToken, graphTokenCacheLeeren } from "../../../supabase/functions/_shared/graph.js";
import { EINLADUNG_HTML, PASSWORT_HTML } from "../../../supabase/functions/_shared/einladungVorlagen.gen.js";

const ENV = { MS_TENANT_ID: "t", MS_CLIENT_ID: "c", MS_CLIENT_SECRET: "s" };
const LINK = "https://ref.supabase.co/auth/v1/verify?token=GEHEIM-123&type=invite&redirect_to=https://josan-cockpit.de";
const OK = [{ adresse: "einladung@example.com", aktiv: true, abwesend: false, testmail_status: "ok" }];
const antwort = (status, body) => ({ status, text: async () => (body == null ? "" : JSON.stringify(body)) });

function adminFake({ schalter = "an", absender = "einladung@example.com", zeilen = OK, linkFehler = null, lesenWirft = false } = {}) {
  const aufrufe = [];
  const tabelle = (name) => {
    const b = { select: () => b, eq: () => b,
      maybeSingle: async () => { if (lesenWirft) throw new Error("netz"); return name === "app_config" ? { data: { value: { "auth:einladung_ms_1203": schalter } } } : { data: { einladung_absender: absender } }; },
      then: (ok, no) => Promise.resolve({ data: zeilen }).then(ok, no) };
    return b;
  };
  return { aufrufe, from: tabelle, auth: { admin: { generateLink: async (o) => { aufrufe.push(["generateLink", o.type]);
    return linkFehler ? { data: null, error: linkFehler } : { data: { user: { id: "u1" }, properties: { action_link: LINK } }, error: null }; } } } };
}
function graphFake(status = 202) {
  const log = [];
  return { log, f: async (url, init) => {
    log.push({ url, body: typeof init.body === "string" && init.body.startsWith("{") ? JSON.parse(init.body) : null });
    if (url.includes("/oauth2/")) return antwort(200, { access_token: "tok" });
    if (url.endsWith("/sendMail")) return antwort(status, status === 202 ? null : { error: { code: "ErrorAccessDenied" } });
    return antwort(500, null);
  } };
}
afterEach(() => vi.restoreAllMocks());

describe("le chemin", () => {
  it("ms seulement si clé AN + secrets + Absender d'invitation prêt ; sinon supabase", () => {
    const w = (o) => E.einladungsWeg({ schalter: "an", env: ENV, absenderZeilen: OK, einladungAbsender: "Einladung@example.com", ...o });
    expect(w({})).toEqual({ weg: "ms", absender: "einladung@example.com" });
    expect(w({ schalter: undefined })).toEqual({ weg: "supabase", grund: "aus" });
    expect(w({ schalter: "ein" })).toEqual({ weg: "supabase", grund: "aus" });
    expect(w({ env: { MS_TENANT_ID: "t" } })).toEqual({ weg: "supabase", grund: "nicht_eingerichtet" });
    expect(w({ einladungAbsender: "" })).toEqual({ weg: "supabase", grund: "kein_absender" });
    for (const z of [{ testmail_status: "abgelehnt" }, { testmail_status: "ungeprueft" }, { aktiv: false }, { abwesend: true }])
      expect(w({ absenderZeilen: [{ ...OK[0], ...z }] }).grund).toBe("absender_nicht_bereit");
    expect(w({ einladungAbsender: "fremd@example.com" }).grund).toBe("absender_nicht_bereit");
  });
});

describe("modèle", () => {
  it("lien posé à chaque {{ .ConfirmationURL }}, échappé ; objet du commentaire Betreff ; lien non https → rien", () => {
    const h = E.vorlageFuellen(EINLADUNG_HTML, LINK);
    expect(h).not.toMatch(/ConfirmationURL/);
    expect(h.split("token=GEHEIM-123&amp;type=invite").length - 1).toBe(3);
    expect(E.vorlageFuellen(EINLADUNG_HTML, 'https://x/"><script>')).toBeNull();
    expect(E.vorlageFuellen(EINLADUNG_HTML, "javascript:alert(1)")).toBeNull();
    expect(E.vorlageBetreff(EINLADUNG_HTML)).toBe("Willkommen im Josan Cockpit – dein Zugang");
    expect(E.vorlageBetreff(PASSWORT_HTML)).toBe("Passwort zurücksetzen — Josan Cockpit");
  });
});

describe("einladungOderHeute (le pas d'admin-accounts)", () => {
  it("AUS : l'appel d'hier, sans generateLink ni Graph", async () => {
    for (const o of [{ schalter: null }, { schalter: "aus" }, { absender: null }, { zeilen: [] }, { lesenWirft: true }]) {
      const admin = adminFake(o); const g = graphFake(); const heute = vi.fn(async () => ({ data: { user: { id: "h" } }, error: null }));
      const r = await E.einladungOderHeute({ admin, env: ENV, typ: "invite", art: "einladung", email: "neu@example.com", heute, fetchFn: g.f });
      expect(heute).toHaveBeenCalledTimes(1);
      expect(r).toEqual({ data: { user: { id: "h" } }, error: null, ms: false });
      expect(admin.aufrufe).toEqual([]);
      expect(g.log).toEqual([]);
    }
  });
  it("secrets absents : l'appel d'hier", async () => {
    const heute = vi.fn(async () => ({ error: null }));
    const r = await E.einladungOderHeute({ admin: adminFake(), env: {}, typ: "recovery", art: "passwort", email: "a@example.com", heute, fetchFn: graphFake().f });
    expect(heute).toHaveBeenCalledTimes(1); expect(r.ms).toBe(false);
  });
  it("AN : generateLink puis /sendMail HTML depuis l'Absender ; ni le lien ni l'adresse au journal ni dans la réponse", async () => {
    const spion = [vi.spyOn(console, "log"), vi.spyOn(console, "error"), vi.spyOn(console, "info"), vi.spyOn(console, "warn")];
    const admin = adminFake(); const g = graphFake(); const heute = vi.fn(); const protokoll = vi.fn();
    const r = await E.einladungOderHeute({ admin, env: ENV, typ: "invite", art: "einladung", email: "Neu@Example.com", redirectTo: "https://josan-cockpit.de", heute, fetchFn: g.f, protokoll });
    expect(heute).not.toHaveBeenCalled();
    expect(r).toEqual({ data: { user: { id: "u1" } }, error: null, ms: true });
    expect(admin.aufrufe).toEqual([["generateLink", "invite"]]);
    const send = g.log.find((x) => x.url.endsWith("/sendMail"));
    expect(send.url).toBe("https://graph.microsoft.com/v1.0/users/einladung%40example.com/sendMail");
    expect(send.body.message.body.contentType).toBe("HTML");
    expect(send.body.message.body.content).toContain("GEHEIM-123");
    expect(send.body.message.toRecipients).toEqual([{ emailAddress: { address: "neu@example.com" } }]);
    expect(send.body.message.subject).toBe("Willkommen im Josan Cockpit – dein Zugang");
    expect(JSON.stringify(r)).not.toMatch(/GEHEIM|verify|neu@example/i);
    for (const s of spion) for (const c of s.mock.calls) expect(JSON.stringify(c)).not.toMatch(/GEHEIM|neu@example|einladung@example/i);
    expect(protokoll).not.toHaveBeenCalled();
  });
  it("AN, Graph refuse : erreur assainie (code seul au journal), jamais le lien", async () => {
    const g = graphFake(403); const protokoll = vi.fn(); const heuteNie = vi.fn();
    const r = await E.einladungOderHeute({ admin: adminFake(), env: ENV, typ: "recovery", art: "passwort", email: "a@example.com", heute: heuteNie, fetchFn: g.f, protokoll });
    expect(r).toEqual({ data: null, error: { message: "ms_versand 403:ErrorAccessDenied", status: 502, quelle: "ms_versand" }, ms: true });
    expect(heuteNie).not.toHaveBeenCalled();   // M3 : pas de repli silencieux sur Supabase/Brevo
    expect(protokoll.mock.calls).toEqual([["403:ErrorAccessDenied"]]);
    expect(g.log.find((x) => x.url.endsWith("/sendMail")).body.message.subject).toBe("Passwort zurücksetzen — Josan Cockpit");
  });
  it("AN : erreur de generateLink (ex. déjà inscrit) rendue telle quelle à la suite d'hier ; recovery sans compte = silence, rien ne part", async () => {
    const doppelt = { message: "A user with this email address has already been registered", status: 422 };
    const g = graphFake();
    const r = await E.einladungOderHeute({ admin: adminFake({ linkFehler: doppelt }), env: ENV, typ: "invite", art: "einladung", email: "a@example.com", heute: vi.fn(), fetchFn: g.f });
    expect(r).toEqual({ data: null, error: doppelt, ms: true });
    const r2 = await E.einladungOderHeute({ admin: adminFake({ linkFehler: { message: "User not found", status: 404 } }), env: ENV, typ: "recovery", art: "passwort", email: "x@example.com", heute: vi.fn(), fetchFn: g.f });
    expect(r2).toEqual({ data: {}, error: null, ms: true });
    expect(g.log).toEqual([]);
  });
});

// Revue M3 F1 : generateLink(invite) crée le compte Auth AVANT l'envoi Graph. Auth simulé : un vrai registre de comptes.
function authRegister(vorhanden = []) {
  const konten = new Map(vorhanden.map((k) => [k.email, k.id]));
  let n = 0; const geloescht = [];
  const admin = adminFake();
  admin.auth.admin.generateLink = async (o) => {
    const e = String(o.email).toLowerCase();
    if (!konten.has(e)) konten.set(e, `neu-${++n}`);   // invite : le compte naît ici (ou on reprend l'invité non confirmé)
    return { data: { user: { id: konten.get(e) }, properties: { action_link: LINK } }, error: null };
  };
  admin.auth.admin.deleteUser = async (id) => { geloescht.push(id); for (const [e, i] of konten) if (i === id) konten.delete(e); return { error: null }; };
  const kontoVorhanden = async (e) => konten.has(e);
  return { admin, konten, geloescht, kontoVorhanden };
}
describe("F1 : échec Graph sur invite → aucun compte orphelin, aucun compte préexistant touché", () => {
  it("compte né de cet appel + Graph 502 → retiré ; registre comme avant", async () => {
    const a = authRegister([{ email: "alt@example.com", id: "alt-1" }]); const protokoll = vi.fn();
    const r = await E.einladungOderHeute({ admin: a.admin, env: ENV, typ: "invite", art: "einladung", email: "Neu@example.com", heute: vi.fn(), fetchFn: graphFake(403).f, protokoll, kontoVorhanden: a.kontoVorhanden });
    expect(r.error.quelle).toBe("ms_versand");
    expect(a.geloescht).toEqual(["neu-1"]);
    expect([...a.konten.keys()]).toEqual(["alt@example.com"]);
    expect(protokoll.mock.calls).toEqual([["403:ErrorAccessDenied"]]);
  });
  it("compte préexistant (invité non confirmé, generateLink le reprend) + Graph 502 → jamais supprimé", async () => {
    const a = authRegister([{ email: "alt@example.com", id: "alt-1" }]);
    const r = await E.einladungOderHeute({ admin: a.admin, env: ENV, typ: "invite", art: "einladung", email: "alt@example.com", heute: vi.fn(), fetchFn: graphFake(403).f, kontoVorhanden: a.kontoVorhanden });
    expect(r.error.quelle).toBe("ms_versand");
    expect(a.geloescht).toEqual([]);
    expect(a.konten.get("alt@example.com")).toBe("alt-1");
  });
  it("existence inconnue (lecture des comptes en échec) → rien supprimé, code au journal", async () => {
    const a = authRegister(); const protokoll = vi.fn();
    await E.einladungOderHeute({ admin: a.admin, env: ENV, typ: "invite", art: "einladung", email: "neu@example.com", heute: vi.fn(), fetchFn: graphFake(403).f, protokoll,
      kontoVorhanden: async () => { throw new Error("listUsers"); } });
    expect(a.geloescht).toEqual([]);
    expect(protokoll.mock.calls).toEqual([["403:ErrorAccessDenied"], ["konto_vorher_unbekannt"]]);
  });
  it("Graph OK → le compte neuf reste ; recovery en échec → jamais de suppression", async () => {
    const a = authRegister();
    const ok = await E.einladungOderHeute({ admin: a.admin, env: ENV, typ: "invite", art: "einladung", email: "neu@example.com", heute: vi.fn(), fetchFn: graphFake().f, kontoVorhanden: a.kontoVorhanden });
    expect(ok.error).toBeNull(); expect(a.geloescht).toEqual([]); expect(a.konten.has("neu@example.com")).toBe(true);
    const b = authRegister([{ email: "alt@example.com", id: "alt-1" }]);
    await E.einladungOderHeute({ admin: b.admin, env: ENV, typ: "recovery", art: "passwort", email: "alt@example.com", heute: vi.fn(), fetchFn: graphFake(403).f, kontoVorhanden: b.kontoVorhanden });
    expect(b.geloescht).toEqual([]);
  });
});

describe("cache du jeton Graph (revue M3, facultatif)", () => {
  afterEach(() => graphTokenCacheLeeren());
  it("réutilisé jusqu'à expiration − 5 min, puis redemandé ; sans expires_in : jamais en cache", async () => {
    let n = 0; let t = 1_000_000;
    const f = async () => { n += 1; return antwort(200, { access_token: `tok${n}`, expires_in: 3600 }); };
    expect((await graphToken(ENV, f, () => t)).token).toBe("tok1");
    t += 54 * 60 * 1000; expect((await graphToken(ENV, f, () => t)).token).toBe("tok1");
    t += 2 * 60 * 1000; expect((await graphToken(ENV, f, () => t)).token).toBe("tok2");
    expect(n).toBe(2);
    graphTokenCacheLeeren(); let m = 0;
    const g = async () => { m += 1; return antwort(200, { access_token: "x" }); };
    await graphToken(ENV, g); await graphToken(ENV, g); expect(m).toBe(2);
  });
});
