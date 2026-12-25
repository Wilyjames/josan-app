// ============================================================
//  M2.s-edge · 11.11.2026 — assistent-ki, joué en entier (code LIVRÉ).
//   S-EDGE-11 : ce qui part chez le fournisseur ne porte ni e-mail, ni IBAN,
//               ni téléphone, ni montant en euros ; `sprache` est un code.
//   S-EDGE-12 : le délai couvre la lecture de la réponse ; dépassé = 504 ;
//               l'exception n'est plus avalée (son nom au journal, pas son texte).
//   Et ce qui doit rester vrai : sans jeton 401, compte désactivé 403, sans
//   clés 503 ; la clé vient de l'environnement et ne part que vers le
//   fournisseur ; rien de la phrase au journal ; un jeton inventé par le
//   modèle rend « unklar ».
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { ladeFunktion, anfrage, ENV, quelle } from "./_welt.js";

const U = "dddddddd-dddd-4ddd-8ddd-000000000001", AUS = "dddddddd-dddd-4ddd-8ddd-000000000002";
function welt({ antwort, fetchFn } = {}) {
  const w = { env: { ...ENV, CLOUDFLARE_AI_TOKEN: "BANC-KI-TOKEN", CLOUDFLARE_ACCOUNT_ID: "a".repeat(32) }, jwts: { J: U, "J-AUS": AUS }, rufe: [] };
  w.tabellen = { profiles: async (a) => ({ data: [{ aktiv: !a.filter.includes("eq id " + AUS) }] }) };
  w.tabellen.edge_drossel = async (a) => (a.op === "select" ? { count: 0, data: null } : { data: null });
  w.rpc = { c15_tuer_zu: async () => ({ data: false }), edge_drossel_zaehlen: async () => ({ data: true }) };
  w.fetch = fetchFn || (async (url, init) => {
    w.rufe.push({ url: String(url), init, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ choices: [{ message: { content: antwort ?? '{"art":"umschreibung","satz":"Wer arbeitet morgen bei ⟦B1⟧?"}' } }] }), { status: 200 });
  });
  return w;
}
const ruf = async (w, body, jwt = "J") => (await ladeFunktion("assistent-ki"))(w)(anfrage(body, { jwt }));

describe("S-EDGE-11 · rien de personnel ni de paie ne quitte la maison", () => {
  it("e-mail, IBAN, téléphone, montant : noircis dans la question ET les exemples ; dates, heures, jetons intacts", async () => {
    const w = welt();
    const r = await ruf(w, { frage: "Schreib an max.muster@x.invalid, Tel 0151 23456789, IBAN DE12 3456 7890 1234 5678 90, Lohn 2.345,67 € am 2026-11-12 um 14:30 bei ⟦B1⟧ KW 46",
      beispiele: ["Vorschuss 500 Euro für ⟦P1⟧", "Wer arbeitet am 12.11.2026?"], sprache: "de", heute: "2026-11-11" });
    expect(r.status).toBe(200);
    const raus = w.rufe[0].body.messages.map((m) => m.content).join("\n");
    expect(raus).not.toMatch(/max\.muster|x\.invalid|23456789|DE12|3456 7890|2\.345,67|500 Euro/);
    expect(raus).toMatch(/2026-11-12/);
    expect(raus).toMatch(/14:30/);
    expect(raus).toMatch(/⟦B1⟧/);
    expect(raus).toMatch(/⟦P1⟧/);
    expect(raus).toMatch(/KW 46/);
    expect(raus).toMatch(/12\.11\.2026/);
  });
  it("le bloc pur : chaque forme, et ce qui ne doit pas bouger", async () => {
    const src = quelle("assistent-ki");
    const bloc = src.slice(src.indexOf("// ---- sedge:schwaerzen"), src.indexOf("// ---- /sedge:schwaerzen"));
    const { transformWithOxc } = await import("vite");
    const js = (await transformWithOxc(bloc, "s.ts", { lang: "ts" })).code.replace(/export /g, "");
    const { schwaerzen } = new Function(js + "\nreturn { schwaerzen };")();
    expect(schwaerzen("a.b@c-d.de")).toBe("[…]");
    expect(schwaerzen("DE89370400440532013000")).toBe("[…]");
    expect(schwaerzen("+49 151 2345 6789")).toBe("[…]");
    expect(schwaerzen("1234,50 EUR")).toBe("[…]");
    for (const bleibt of ["Wer arbeitet morgen bei ⟦B1⟧?", "Schicht 06:00–14:30 am 2026-11-12", "SA SiPO BÜP SAS", "KW 46, 3 Personen, Gleis 12", "Bauvorhaben 4711"])
      expect(schwaerzen(bleibt)).toBe(bleibt);
  });
  it("`sprache` n'entre dans la consigne que comme code de langue", async () => {
    const w = welt();
    await ruf(w, { frage: "Wer arbeitet?", sprache: "x\ny!" });
    expect(w.rufe[0].body.messages[1].content).toMatch(/Sprache des Nutzers: de\./);
  });
});

describe("S-EDGE-12 · la montre et l'exception", () => {
  it("le fournisseur ne répond pas : 504 (plus un 500), l'appel porte un signal d'abandon", async () => {
    const w = welt({ fetchFn: async (_u, init) => { expect(init.signal).toBeTruthy(); const e = new Error("aborted"); e.name = "AbortError"; Object.defineProperty(init.signal, "aborted", { value: true }); throw e; } });
    const r = await ruf(w, { frage: "Wer arbeitet?" });
    expect(r.status).toBe(504);
  });
  it("le corps de la réponse se coupe après les en-têtes (délai) : 504, pas une attente sans fin", async () => {
    const w = welt({ fetchFn: async (_u, init) => ({ ok: true, status: 200, json: async () => { Object.defineProperty(init.signal, "aborted", { value: true }); throw new Error("body aborted"); } }) });
    const r = await ruf(w, { frage: "Wer arbeitet?" });
    expect(r.status).toBe(504);
  });
  it("une panne réseau : 500, son nom au journal, jamais la phrase ni la clé", async () => {
    const w = welt({ fetchFn: async () => { const e = new TypeError("fetch failed: Geheim-Satz BANC-KI-TOKEN"); throw e; } });
    const r = await ruf(w, { frage: "Geheim-Satz über ⟦P1⟧" });
    expect(r.status).toBe(500);
    const j = w.journal.map((x) => x[1]).join("\n");
    expect(j).toMatch(/TypeError/);
    expect(j).not.toMatch(/Geheim-Satz|BANC-KI-TOKEN/);
    expect(await r.text()).not.toMatch(/Geheim-Satz|BANC-KI-TOKEN/);
  });
});

describe("ce qui reste vrai · porte, clés, réponse", () => {
  it("sans jeton 401 ; compte désactivé 403 ; sans clés 503 — et aucun appel dehors", async () => {
    const w = welt();
    expect((await ruf(w, { frage: "x" }, null)).status).toBe(401);
    expect((await ruf(w, { frage: "x" }, "J-AUS")).status).toBe(403);
    const ohne = welt(); delete ohne.env.CLOUDFLARE_AI_TOKEN;
    expect((await ruf(ohne, { frage: "x" })).status).toBe(503);
    expect(w.rufe.length + ohne.rufe.length).toBe(0);
  });
  it("la clé vient de l'environnement, part au seul fournisseur, et n'est dans aucune réponse", async () => {
    const w = welt();
    const r = await ruf(w, { frage: "Wer arbeitet bei ⟦B1⟧?" });
    expect(w.rufe).toHaveLength(1);
    expect(new URL(w.rufe[0].url).host).toBe("api.cloudflare.com");
    expect(w.rufe[0].init.headers.Authorization).toBe("Bearer BANC-KI-TOKEN");
    expect(await r.text()).not.toMatch(/BANC-KI-TOKEN|BANC-DIENST/);
    expect(quelle("assistent-ki")).not.toMatch(/Bearer [A-Za-z0-9_-]{20,}/);
    expect((w.journal || []).length).toBe(0);
  });
  it("aucun plafond par compte (ordre du Chef, 24.12.2026) : 60 questions de suite passent ; question vide : 400", async () => {
    const w = welt(); let gezaehlt = 0; w.rpc.edge_drossel_zaehlen = async () => { gezaehlt += 1; return { data: false }; };
    for (let i = 0; i < 60; i++) expect((await ruf(w, { frage: "x" })).status).toBe(200);
    expect(w.rufe).toHaveLength(60); expect(gezaehlt).toBe(0);
    expect((await ruf(welt(), { frage: "   " })).status).toBe(400);
  });
  it("deux lectures : « auswahl » ; une seule qui tient : la phrase ; un jeton inventé tombe", async () => {
    const w = (saetze) => welt({ antwort: JSON.stringify({ art: "auswahl", saetze }) });
    expect(await (await ruf(w(["Wer ist frei?", "Wer hat Urlaub?"]), { frage: "Wer ist weg?" })).json()).toEqual({ art: "auswahl", saetze: ["Wer ist frei?", "Wer hat Urlaub?"] });
    expect(await (await ruf(w(["Wer ist frei?", "Ist ⟦P9⟧ frei?"]), { frage: "Wer ist weg?" })).json()).toEqual({ art: "umschreibung", satz: "Wer ist frei?" });
  });
  it("les phrases du catalogue et les mots de la maison arrivent au modèle, noircis comme la question", async () => {
    const w = welt(); await ruf(w, { frage: "x", beispiele: Array.from({ length: 80 }, (_, i) => `Satz ${i}?`), woerter: ["Bude = Unterkunft", "Mail a@b.invalid = x"] });
    const n = w.rufe[0].body.messages[1].content; expect(n).toContain("Wörter des Betriebs: Bude = Unterkunft"); expect(n).not.toContain("b.invalid"); expect(n).toContain("Satz 59?"); expect(n).not.toContain("Satz 60?");
  });
  it("compris, mais Wily ne sait pas le faire : « fehlt » avec le sens, jetons contrôlés ; la sûreté passe, bornée", async () => {
    expect(await (await ruf(welt({ antwort: '{"art":"fehlt","sinn":"Den Stundensatz von ⟦P1⟧ ändern."}' }), { frage: "⟦P1⟧ kriegt mehr" })).json()).toEqual({ art: "fehlt", sinn: "Den Stundensatz von ⟦P1⟧ ändern." });
    expect(await (await ruf(welt({ antwort: '{"art":"fehlt","sinn":"Den Satz von ⟦P7⟧ ändern."}' }), { frage: "⟦P1⟧ kriegt mehr" })).json()).toEqual({ art: "unklar" });
    expect(await (await ruf(welt({ antwort: '{"art":"umschreibung","satz":"Wer ist frei?","sicher":250}' }), { frage: "wer kann" })).json()).toEqual({ art: "umschreibung", satz: "Wer ist frei?", sicher: 100 });
  });
  it("une consigne d'essai : lue sur la base de test, ignorée partout ailleurs", async () => {
    const A = "Eine Anweisung zum Probieren, lang genug, damit sie zählt.", sys = async (url) => { const w = welt(); w.env = { ...w.env, SUPABASE_URL: url }; await ruf(w, { frage: "x", anweisung: A }); return w.rufe[0].body.messages[0].content; };
    expect(await sys("https://sbiwnyrmfroabvnbjslj.supabase.co")).toBe(A); expect(await sys("https://eine-andere-base.supabase.co")).toMatch(/Ohr von Wily/);
  });
  it("la première réponse tarde : une deuxième demande part après 3 s, la première bonne réponse compte", async () => {
    const src = quelle("assistent-ki"), bloc = src.slice(src.indexOf("export async function zweiter"), src.indexOf("// ---- /modell")), { transformWithOxc } = await import("vite");
    const { zweiter } = new Function((await transformWithOxc(bloc, "z.ts", { lang: "ts" })).code.replace(/export /g, "") + "\nreturn { zweiter };")(), nie = new Promise(() => {}); let n = 0;
    expect(await zweiter(() => { n += 1; return n === 1 ? nie : Promise.resolve("zwei"); }, 5, { aborted: false })).toBe("zwei"); expect(n).toBe(2);
    n = 0; expect(await zweiter(() => { n += 1; return Promise.resolve("eins"); }, 50, { aborted: false })).toBe("eins"); expect(n).toBe(1);
  });
  it("un seul modèle, Gemma, sur le TEST comme ailleurs (25.12.2026)", async () => {
    const llama = "@cf/meta/llama-3.3-70b-instruct-fp8-fast", modell = async (url, m) => { const w = welt(); w.env = { ...w.env, SUPABASE_URL: url }; await ruf(w, { frage: "x", modell: m }); return w.rufe[0].body.model; };
    expect(await modell("https://sbiwnyrmfroabvnbjslj.supabase.co", llama)).toMatch(/gemma/);
    expect(await modell("https://eine-andere-base.supabase.co", llama)).toMatch(/gemma/);
    expect(await modell("https://sbiwnyrmfroabvnbjslj.supabase.co", "@cf/x/teuer")).toMatch(/gemma/);
  });
  it("un jeton que la question ne portait pas : « unklar »", async () => {
    const w = welt({ antwort: '{"art":"umschreibung","satz":"Wer arbeitet bei ⟦P9⟧?"}' });
    expect(await (await ruf(w, { frage: "Wer arbeitet bei ⟦B1⟧?" })).json()).toEqual({ art: "unklar" });
  });
});
describe("le quota du jour (25.12.2026)", () => {
  const TEST = "https://sbiwnyrmfroabvnbjslj.supabase.co", aufTest = (count, error = null) => { const w = welt(); w.env = { ...w.env, SUPABASE_URL: TEST }; w.geschrieben = 0; w.tabellen.edge_drossel = async (a) => { if (a.op === "select") return { count, error, data: null }; if (a.op === "insert") w.geschrieben += 1; return { data: null }; }; return w; };
  it("le TEST a sa borne, comptée en base ; sans compteur, aucun appel ; la production n'est pas bornée", async () => {
    const frei = aufTest(199); expect((await ruf(frei, { frage: "x" })).status).toBe(200); expect(frei.geschrieben).toBe(1); expect(frei.rufe).toHaveLength(1);
    for (const w of [aufTest(200), aufTest(null, { message: "weg" })]) { const r = await ruf(w, { frage: "x" }); expect(r.status).toBe(429); expect((await r.json()).grund).toBe("tageskontingent"); expect(w.rufe).toHaveLength(0); }
    const p = aufTest(9999); p.env.SUPABASE_URL = "https://eine-andere-base.supabase.co"; expect((await ruf(p, { frage: "x" })).status).toBe(200);
  });
  it("4006 : « tageskontingent », l'Administrator l'apprend une fois ; un simple 429 ne le dit pas", async () => {
    const mit = (text, da = []) => { const w = welt({ fetchFn: async () => { w.n = (w.n || 0) + 1; return new Response(text, { status: 429 }); } }); w.glocken = []; w.tabellen.notifications = async () => ({ data: da }); const prof = w.tabellen.profiles; w.tabellen.profiles = async (a) => (a.filter.includes("eq drole master") ? { data: [{ id: "m1" }] } : prof(a)); w.rpc.benachrichtige_profil = async (a) => { w.glocken.push(a); return { data: "x" }; }; return w; };
    const leer = '{"errors":[{"code":4006,"message":"you have used up your daily free allocation of 10,000 neurons"}]}';
    const w = mit(leer), f = (await ladeFunktion("assistent-ki"))(w), r = await f(anfrage({ frage: "x" }, { jwt: "J" })); expect(r.status).toBe(429); expect((await r.json()).grund).toBe("tageskontingent"); expect(w.glocken).toHaveLength(1); expect(["info", "wichtig", "kritisch"]).toContain(w.glocken[0].p_prioritaet); expect(w.glocken[0].p_titel).toBe("Wilys KI hat ihr Tageskontingent verbraucht");
    await f(anfrage({ frage: "y" }, { jwt: "J" })); expect(w.n).toBe(1); expect(w.glocken).toHaveLength(1);
    const schon = mit(leer, [{ id: "n" }]); await ruf(schon, { frage: "x" }); expect(schon.glocken).toHaveLength(0);
    const andrang = mit("Too many requests"); expect((await (await ruf(andrang, { frage: "x" })).json()).grund).toBeUndefined(); expect(andrang.glocken).toHaveLength(0);
  });
});
