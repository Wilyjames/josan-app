// LIVE (25.12.2026, ZWILLING-SMART-2) — un geste qui n'avait pas de ligne au Verlauf en reçoit une, après le oui du serveur, sans rien de privé. Monde inventé.
import fs from "node:fs"; import { describe, expect, it } from "vitest";
import { liveSpurAnlegen, liveSpurJournal, serverJa, SPUREN, spurVon } from "../lib/liveSpur1225.js"; import { aktionLabel, aktionRepli } from "../modules/verlauf/aktionen.js"; import { BEREICHE } from "../modules/zwillingNeu/live/quelle.js";
const klient = (antwort) => { const l = []; return { l, rpc(name, args) { l.push([name, args]); return { then: (ja, nein) => Promise.resolve(antwort).then(ja, nein), abortSignal() { return this; } }; } }; };
describe("la ligne des gestes muets", () => {
  it("clé allumée : une ligne après le oui, une seule même si la réponse est lue deux fois ; la réponse passe telle quelle", async () => {
    const k = klient({ data: { ok: 1 }, error: null }), z = []; liveSpurAnlegen(k, { an: () => true, schreiben: (x) => z.push(x) }); liveSpurAnlegen(k, { an: () => true, schreiben: (x) => z.push(x) });
    const b = k.rpc("tagesbericht_frist_erledigen", { p_frist_id: "f-1", p_zurueck: false }); expect(z).toEqual([]); expect(await b).toEqual({ data: { ok: 1 }, error: null }); await b; expect(z).toEqual([{ domaene: "koordination", aktion: "frist_erledigt", ref: "f-1", nachher: "erledigt" }]);
  });
  it("refus du serveur, clé éteinte, porte inconnue : aucune ligne ; une ligne qui tombe n'arrête pas le geste", async () => {
    const z = [], fall = async (antwort, an, porte) => { const k = klient(antwort); liveSpurAnlegen(k, { an: () => an, schreiben: (x) => z.push(x) }); return k.rpc(porte, {}); };
    await fall({ data: null, error: { code: "42501" } }, true, "papierkorb_wiederherstellen"); await fall({ data: 1, error: null }, false, "papierkorb_wiederherstellen"); await fall({ data: 1, error: null }, true, "tagesbericht_lesen"); expect(z).toEqual([]);
    const k = klient({ data: 1, error: null }); liveSpurAnlegen(k, { an: () => true, schreiben: () => { throw new Error("x"); } }); expect((await k.rpc("papierkorb_wiederherstellen", { p_id: 3 })).data).toBe(1);
  });
  it("jamais un motif, un nom, un montant, une adresse ni un texte libre", () => {
    const privat = { p_grund: "Bandscheibe", p_text: "krank", p_name: "Ada Beispiel", p_frage: "Lohn 21?", p_optionen: ["krank"], p_antwort: { text: "geheim" }, p_inhalt: { text: "geheim" }, p_wert: 41, p_status: "krank", p_ort: "Beispiel", p_titel: "Ada Beispiel", p_betrag: 41.5, p_bezeichnung: "Tanken Ada", p_werte: { lohn: 21 }, p_notiz: { text: "krank", funktion_id: "f" }, p_rueckgabe: { text: "geheim" }, p_frist: { id: "x", text: "krank" }, p_ablauf: { id: "D1.x", titel: "t" }, p_konto: "ada@beispiel.example" };
    for (const p of Object.keys(SPUREN)) expect(JSON.stringify(spurVon(p, privat)), p).not.toMatch(/Bandscheibe|Ada|41|21|krank|geheim|beispiel/i);
  });
  it("le journal se charge après : la ligne attend, puis part une fois ; ce module n'importe rien de statique, ni le journal", async () => {
    liveSpurJournal(null); const k = klient({ data: 1, error: null }), z = []; liveSpurAnlegen(k, { an: () => true }); await k.rpc("papierkorb_wiederherstellen", { p_id: 7 }); expect(z).toEqual([]);
    liveSpurJournal((x) => { z.push(x.aktion); }); await Promise.resolve(); await k.rpc("papierkorb_wiederherstellen", { p_id: 8 }); await new Promise((r) => setTimeout(r)); expect(z).toEqual(["papierkorb_wiederhergestellt", "papierkorb_wiederhergestellt"]); liveSpurJournal(null);
    const t = fs.readFileSync("src/lib/liveSpur1225.js", "utf8"); expect(t).not.toMatch(/^import /m); expect(t).not.toMatch(/import\("\.\/verlauf/); expect(fs.readFileSync("src/lib/verlauf.js", "utf8")).toContain("liveSpurJournal(logEreignis)");
  });
  it("mot de passe et photo : une ligne après la réussite, jamais le mot de passe ni l'image ; échec ou clé éteinte : rien", async () => {
    const z = []; let an = true, nein = false; const k = { ...klient({}), auth: { updateUser: async () => ({ error: nein ? { message: "x" } : null }) } }, sp = {}; liveSpurAnlegen(k, { an: () => an, schreiben: (x) => z.push(x), speicher: sp });
    sp.set = async () => { if (nein) throw new Error("netz"); return { version: 2 }; }; await Promise.resolve(); await Promise.resolve();   // supabase.js pose sa vraie porte après
    await k.auth.updateUser({ password: "geheim-1" }); await k.auth.updateUser({ data: { x: 1 } }); await sp.set("foto:ma-1", '"data:image/geheim"'); await sp.set("foto:ma-2", "null"); await sp.set("state:msgs", "[]");
    expect(z).toEqual([{ domaene: "system", aktion: "passwort_geaendert" }, { domaene: "verwaltung", aktion: "profilfoto_gespeichert", ref: "ma-1" }]); expect(JSON.stringify(z)).not.toContain("geheim");
    nein = true; await k.auth.updateUser({ password: "y" }); await expect(sp.set("foto:ma-1", "null")).rejects.toThrow("netz"); nein = false; an = false; await k.auth.updateUser({ password: "y" }); expect(z).toHaveLength(2);
  });
  it("un non dit sans erreur (« ok: false », « neu: false », « veraltet ») : aucune ligne ; le Tagesbericht enregistré en tapant : une fois en dix minutes", async () => {
    for (const d of [false, { ok: false }, { neu: false }, { veraltet: true }, { schon: true }, { pausiert: false }, { fortgesetzt: false }, { fehler: "x" }]) expect(serverJa(d), JSON.stringify(d)).toBe(false);
    for (const d of [true, null, undefined, 3, "id", [], { ok: true }, { neu: true }, { an: false }, { offen: false }]) expect(serverJa(d), JSON.stringify(d)).toBe(true);
    const z = [], ruf = async (porte, args, data) => { const k = klient({ data, error: null }); liveSpurAnlegen(k, { an: () => true, schreiben: (x) => z.push(x) }); await k.rpc(porte, args); };
    await ruf("team_tausch_entscheiden", { p_id: "t1", p_genehmigt: true }, { neu: false }); expect(z).toEqual([]);
    await ruf("tagesbericht_tag_schreiben", { p_datum: "2026-12-21" }, {}); await ruf("tagesbericht_tag_schreiben", { p_datum: "2026-12-21" }, {}); await ruf("tagesbericht_tag_schreiben", { p_datum: "2026-12-22" }, {}); expect(z.map((x) => x.ref)).toEqual(["2026-12-21", "2026-12-22"]);
  });
  it("aucune de ces portes n'écrit déjà sa ligne au serveur : pas de doublon", () => {
    const f = new Map(); for (const n of fs.readdirSync("supabase/migrations").filter((x) => x.endsWith(".sql")).sort()) for (const m of fs.readFileSync(`supabase/migrations/${n}`, "utf8").matchAll(/create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?"?(\w+)"?\s*\([\s\S]*?\bas\s+(\$\w*\$)([\s\S]*?)\2/gi)) f.set(m[1], m[3].replace(/--.*$/gm, ""));
    expect(Object.keys(SPUREN).filter((p) => /verlauf_anhaengen\s*\(/.test(f.get(p) || ""))).toEqual([]);
  });
  it("chaque porte existe au serveur, son action a un libellé, son domaine est lisible par quelqu'un", () => {
    const sql = fs.readdirSync("supabase/migrations").map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    for (const [p, [d, a]] of Object.entries(SPUREN)) { expect(new RegExp(`function\\s+(?:public\\.)?${p}\\s*\\(`, "i").test(sql), p).toBe(true); expect(aktionLabel(a, (x) => x), a).not.toBe(aktionRepli(a)); expect(Object.hasOwn(BEREICHE, d), d).toBe(true); }
  });
});
