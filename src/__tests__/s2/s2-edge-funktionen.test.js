// ============================================================
//  LOT S2 (03.11.2026) — DIE EDGE-FUNKTIONEN, aus ihren Quellen gespielt
//  (kein Deploy, kein Netz) :
//   ① CORS : jede Funktion, die der Browser ruft, trägt DENSELBEN Block
//      s2:cors ; nur die Ursprünge der App erhalten Allow-Origin ; ein fremder
//      Ursprung bekommt keinen, seine Vorab-Anfrage 403 ; kein « * » mehr ;
//      jede Datei übersetzt sich (TS → JS) ;
//   ② notify (M2) : ein Mitarbeiter adressiert die Disposition, sich selbst
//      und seine Gesprächspartner — sonst 403 ; die Typen sind geschlossen ;
//      ziel begrenzt ; die Garde steht VOR dem Routage, hinter der Garde ma:* ;
//   ③ admin-accounts : scheitert die Rechte-Prüfung, ist die Antwort NEIN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const lies = (slug) => readFileSync(new URL(`../../../supabase/functions/${slug}/index.ts`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const BROWSER = ["admin-accounts", "assistent-ki", "backfill", "kartenlink", "konfig", "notify", "wily-hoeren"];

async function block(src, name, rueckgabe) {
  const von = src.indexOf(`// ---- ${name}`);
  const bis = src.indexOf(`// ---- /${name}`);
  expect(von, `Block ${name}`).toBeGreaterThan(-1);
  const js = (await transformWithOxc(src.slice(von, bis), name + ".ts", { lang: "ts" })).code
    .replace(/export (const|function|async function) /g, "$1 ");
  return new Function(js + `\nreturn { ${rueckgabe} };`)();
}

describe("S2 · ① CORS", async () => {
  const QUELLEN = Object.fromEntries(BROWSER.map((s) => [s, lies(s)]));
  const cors = await block(QUELLEN.notify, "s2:cors", "ursprungErlaubt, corsKoepfe, mitCors");

  it("jede Datei übersetzt sich und trägt denselben Block ; kein « * » mehr", async () => {
    const schnitt = (src) => src.slice(src.indexOf("// ---- s2:cors"), src.indexOf("// ---- /s2:cors"));
    for (const s of BROWSER) {
      await expect(transformWithOxc(QUELLEN[s], s + ".ts", { lang: "ts" })).resolves.toBeTruthy();
      expect(schnitt(QUELLEN[s]), s).toBe(schnitt(QUELLEN.notify));
      expect(QUELLEN[s], s).not.toMatch(/"Access-Control-Allow-Origin":\s*"\*"/);
      expect(QUELLEN[s], s).toContain("Deno.serve((req) => mitCors(req, behandeln));");
      expect(QUELLEN[s].match(/Deno\.serve\(/g), s).toHaveLength(1);
    }
    expect(lies("push-dispatch")).not.toMatch(/Access-Control-Allow-Origin/);
  });

  it("die Ursprünge der App — und nur sie", () => {
    for (const o of ["https://josan-cockpit.de", "https://www.josan-cockpit.de",
      "https://josan-app-staging.josan-cockpit.workers.dev", "capacitor://localhost", "https://localhost",
      "http://localhost:5173", "http://127.0.0.1:4173", "http://localhost"]) expect(cors.ursprungErlaubt(o), o).toBe(true);
    for (const o of [null, "", "https://evil.example", "https://josan-cockpit.de.evil.example", "http://josan-cockpit.de",
      "https://x.josan-cockpit.workers.dev", "http://localhost.evil.example", "null", "*"]) expect(cors.ursprungErlaubt(o), String(o)).toBe(false);
    expect(cors.corsKoepfe("https://josan-cockpit.de")["Access-Control-Allow-Origin"]).toBe("https://josan-cockpit.de");
    expect(cors.corsKoepfe("https://evil.example")["Access-Control-Allow-Origin"]).toBeUndefined();
    expect(cors.corsKoepfe("https://evil.example").Vary).toBe("Origin");
  });

  it("die Hülle : Vorab-Anfrage 200 / 403, Antwort mit dem Kopf des Ursprungs, der Inhalt unverändert", async () => {
    const innen = async () => new Response(JSON.stringify({ ok: true }), { status: 201, headers: { "Content-Type": "application/json" } });
    const anfrage = (method, origin) => new Request("https://x.supabase.co/functions/v1/notify",
      { method, headers: origin ? { origin } : {} });
    expect((await cors.mitCors(anfrage("OPTIONS", "https://josan-cockpit.de"), innen)).status).toBe(200);
    expect((await cors.mitCors(anfrage("OPTIONS", "https://evil.example"), innen)).status).toBe(403);
    const gut = await cors.mitCors(anfrage("POST", "https://www.josan-cockpit.de"), innen);
    expect(gut.status).toBe(201);
    expect(gut.headers.get("access-control-allow-origin")).toBe("https://www.josan-cockpit.de");
    expect(gut.headers.get("content-type")).toBe("application/json");
    expect(await gut.json()).toEqual({ ok: true });
    const fremd = await cors.mitCors(anfrage("POST", "https://evil.example"), innen);
    expect(fremd.headers.get("access-control-allow-origin")).toBeNull();
    const ohne = await cors.mitCors(anfrage("POST", null), innen);
    expect(ohne.status).toBe(201);   // Server / Skript : der JWT entscheidet, wie vorher
  });
});

describe("S2 · ② notify M2", async () => {
  const TS = lies("notify");
  const R = await block(TS, "s2:notifyRegeln", "NOTIFY_TYPEN, typNorm, zielBegrenzt, maDarf, maBrauchtTeilnehmer, maAdresse");
  const ICH = { id: "11111111-1111-4111-8111-111111111111", mitarbeiter_id: "ma-ich" };
  const KOLLEGE = "22222222-2222-4222-8222-222222222222";
  const FREMD = "33333333-3333-4333-8333-333333333333";
  const teilnehmer = new Set(["ma-ich", "ma-kollege", KOLLEGE]);

  it("die Disposition : ja", () => {
    for (const an of ["dispo", "dispo:lohn", "dispo:qm"]) expect(R.maDarf(an, ICH, new Set()), an).toBe(true);
  });
  it("sich selbst : ja, ohne Gesprächspartner zu fragen", () => {
    expect(R.maDarf(`konto:${ICH.id}`, ICH, new Set())).toBe(true);
    expect(R.maDarf("ma:ma-ich", ICH, new Set())).toBe(true);
    expect(R.maBrauchtTeilnehmer(`konto:${ICH.id}`, ICH)).toBe(false);
    expect(R.maBrauchtTeilnehmer("ma:ma-ich", ICH)).toBe(false);
    expect(R.maBrauchtTeilnehmer("dispo", ICH)).toBe(false);
  });
  it("ein Gesprächspartner : ja (Konto-id, Mitarbeiter-id, oder Konto hinter seiner Mitarbeiter-id)", () => {
    expect(R.maDarf(`konto:${KOLLEGE}`, ICH, teilnehmer)).toBe(true);
    expect(R.maDarf("ma:ma-kollege", ICH, teilnehmer)).toBe(true);
    expect(R.maDarf(`konto:${FREMD}`, ICH, teilnehmer, "ma-kollege")).toBe(true);
    expect(R.maBrauchtTeilnehmer(`konto:${KOLLEGE}`, ICH)).toBe(true);
  });
  it("ein Fremder, alle, ein leeres Ziel, ein unbekanntes Format : nein", () => {
    for (const an of [`konto:${FREMD}`, "ma:ma-fremd", "ma:*", "konto:", "ma:", "konto:*", "alle", "", "dispo2", "kontox:1"])
      expect(R.maDarf(an, ICH, teilnehmer), an).toBe(false);
    expect(R.maDarf(`konto:${FREMD}`, ICH, teilnehmer, "ma-fremd")).toBe(false);
    expect(R.maDarf("ma:ma-ich", { id: ICH.id, mitarbeiter_id: null }, new Set())).toBe(false);
  });
  it("die Typen sind geschlossen : bekannte bleiben, fremde werden « nachricht »", () => {
    // jeder Typ, der in Prod oder Staging je geschrieben wurde (03.11.2026)
    for (const t of ["zuweisung_status", "chat_nachricht", "antrag_neu", "recht_geaendert", "push_probe", "fz_tuev",
      "statistik_daten_unvollstaendig", "material_rueckgabe_akzeptiert", "dokument_unklar", "ln_eingereicht", "nachricht"])
      expect(R.typNorm(t), t).toBe(t);
    expect(R.typNorm("dokument_irgendwas")).toBe("dokument_irgendwas");
    expect(R.typNorm("dokument_")).toBe("nachricht");
    expect(R.typNorm("ADMIN")).toBe("nachricht");
    expect(R.typNorm("<script>")).toBe("nachricht");
    expect(R.typNorm(undefined)).toBe("nachricht");
    expect(R.typNorm("x".repeat(500))).toBe("nachricht");
    expect(new Set(R.NOTIFY_TYPEN).size).toBe(R.NOTIFY_TYPEN.length);
  });
  it("ziel : ein Objekt bis 2 000 Zeichen, sonst nichts", () => {
    expect(R.zielBegrenzt({ view: "plan" })).toEqual({ view: "plan" });
    expect(R.zielBegrenzt({ x: "y".repeat(3000) })).toBe(null);
    expect(R.zielBegrenzt([1])).toBe(null);
    expect(R.zielBegrenzt("plan")).toBe(null);
  });
  it("die Garde steht hinter der Garde ma:* und VOR dem Routage ; der Routage bleibt rein", () => {
    const ma = TS.indexOf('if (an === "ma:*" && absender.role !== "disposition")');
    const s2 = TS.indexOf("if (!maDarf(an, ich, teilnehmer, zielMa))");
    const routage = TS.indexOf('let q = admin.from("profiles")');
    expect(ma).toBeGreaterThan(-1);
    expect(s2).toBeGreaterThan(ma);
    expect(s2).toBeLessThan(routage);
    expect(TS.slice(s2, TS.indexOf(";", s2) + 1)).toMatch(/403/);
    expect(TS).toContain('.select("id,aktiv,role,mitarbeiter_id")');
    expect(TS).toContain("p_typ: typNorm(b?.typ),");
    expect(TS).toContain("p_ziel: zielBegrenzt(b?.ziel),");
    expect(TS).toMatch(/p_titel: titel,/);
    expect(TS).toMatch(/const titel = \(clean\(b\?\.titel\) \|\| clean\(b\?\.text\)\)\.slice\(0, 200\);/);
    expect(TS).toMatch(/p_text: clean\(b\?\.text\)\.slice\(0, 600\) \|\| null,/);
  });
});

describe("S2 · ③ admin-accounts : Fehler = Nein", async () => {
  const TS = lies("admin-accounts");
  const { rechtUrteil } = await block(TS, "s2:rechtUrteil", "rechtUrteil");
  it("rechtUrteil", () => {
    expect(rechtUrteil({ data: true, error: null })).toBe(true);
    expect(rechtUrteil({ data: false, error: null })).toBe(false);
    expect(rechtUrteil({ data: null, error: { message: "timeout" } })).toBe(false);
    expect(rechtUrteil({ data: true, error: { message: "seltsam" } })).toBe(false);
    expect(rechtUrteil({ data: "true" })).toBe(false);
    expect(rechtUrteil(null)).toBe(false);
  });
  it("rechtFuer entscheidet nur über rechtUrteil ; kein Repli mehr", () => {
    const i = TS.indexOf("const rechtFuer = async");
    const f = TS.slice(i, TS.indexOf(";", i) + 1);
    expect(f).toContain("rechtUrteil(await admin.rpc(\"hat_recht_fuer\"");
    expect(f).not.toMatch(/\?\s*repli|error \?/);
  });
});
