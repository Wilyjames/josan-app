// ============================================================
//  SRV2-SCHNELL (24.12.2026) — scripts/sicherung/speicher-kopie.mjs : la copie du casier kv-dateien, hors de Supabase.
//   ① compter n'écrit rien ; ② copier : chaque fichier une fois, chiffré, relu ; rejoué : rien de plus ; contenu changé : une copie de plus, l'ancienne reste ;
//   ③ la preuve : compte et empreintes ; un fichier abîmé, manquant, neuf ou changé se voit ; ④ la source n'est que lue (GET et liste) ;
//   ⑤ une erreur : pas de Verzeichnis ; ⑥ R2 : mêmes gestes, jamais d'écrasement.
//  DONNÉES INVENTÉES, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { schluesselpaarErzeugen } from "../../../scripts/sicherung/hybrid.mjs";
import { kopieren, pruefen, supabaseQuelle, ordnerZiel, r2Ziel, sha } from "../../../scripts/sicherung/speicher-kopie.mjs";

const speicher = new Map(), stand = new Map(); let rufe = [], paar, fremd, wurzel;
const setzen = (k, b, mitStand = true) => { speicher.set(k, Buffer.from(b)); if (mitStand) stand.set(k, sha(Buffer.from(b))); };
const antwort = (status, body) => ({ status, ok: status < 300, json: async () => JSON.parse(body), text: async () => String(body), arrayBuffer: async () => { const b = Buffer.from(body ?? ""); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
async function supabase(u, o = {}) {
  const url = new URL(u); rufe.push(`${o.method || "GET"} ${url.pathname.split("/").slice(1, 5).join("/")}`);
  if (url.pathname.startsWith("/storage/v1/object/list/")) {
    const { prefix, limit, offset } = JSON.parse(o.body), pre = prefix ? prefix + "/" : "", m = new Map();
    for (const [k, b] of speicher) if (k.startsWith(pre)) { const rest = k.slice(pre.length), i = rest.indexOf("/"); if (i < 0) m.set(rest, { name: rest, id: "i", metadata: { size: b.length } }); else m.set(rest.slice(0, i), { name: rest.slice(0, i), id: null }); }
    return antwort(200, JSON.stringify([...m.keys()].sort().slice(offset, offset + limit).map((n) => m.get(n))));
  }
  if (url.pathname === "/rest/v1/kv_dateien_stand") { const nach = url.searchParams.get("key")?.slice(3) ?? ""; return antwort(200, JSON.stringify([...stand].filter(([k]) => k > nach).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(0, Number(url.searchParams.get("limit"))).map(([key, sha256]) => ({ key, sha256 })))); }
  const n = url.pathname.split("/kv-dateien/")[1].split("/").map(decodeURIComponent).join("/");
  return speicher.has(n) ? antwort(200, speicher.get(n)) : antwort(404, "");
}
const quelle = () => supabaseQuelle("erfunden", "x", supabase);
const alle = (d = wurzel) => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name)).sort();

beforeAll(async () => {
  paar = await schluesselpaarErzeugen(); fremd = await schluesselpaarErzeugen(); wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "speicher-kopie-"));
  for (let i = 0; i < 620; i++) setzen(`file:erfunden-${String(i).padStart(4, "0")}`, JSON.stringify({ n: "ä„" + i, d: "x".repeat(i) }));
  setzen("foto:binaer", Buffer.from([0xff, 0xfe, 0, 1, 2, 0xc3]), false); setzen("foto:bom", Buffer.from("\uFEFFtext")); setzen("sicherung/w4/lauf/file:alt", "{}", false); setzen("file:leer", "");
}, 120000);
afterAll(() => fs.rmSync(wurzel, { recursive: true, force: true }));

describe("copie du casier kv-dateien", () => {
  it("① compter n'écrit rien ; la source n'est que lue", async () => {
    rufe = []; const b = await kopieren({ quelle: quelle(), ziel: ordnerZiel(wurzel) });
    expect(b).toMatchObject({ objekte: 624, fehlt_in_der_kopie: 624, schon_da: 0, kopiert: 0, fehler: 0, verzeichnis: false }); expect(alle()).toEqual([]);
    expect(await pruefen({ quelle: quelle(), ziel: ordnerZiel(wurzel), privat: paar.privat })).toMatchObject({ ok: false });
  });
  it("②③ copier, prouver, rejouer", async () => {
    rufe = []; const b = await kopieren({ quelle: quelle(), ziel: ordnerZiel(wurzel), oeffentlich: paar.oeffentlich, ja: true, lauf: "1" });
    expect(b).toMatchObject({ kopiert: 624, fehler: 0, anders_als_die_basis: 0, fehlt_im_speicher: 0, verzeichnis: true }); expect(alle().length).toBe(625);
    expect(alle().some((f) => /erfunden|foto/.test(path.relative(wurzel, f)))).toBe(false); expect(fs.readFileSync(alle()[0]).toString("latin1")).toMatch(/^JOSAN-SICHERUNG-2/);
    expect(await pruefen({ quelle: quelle(), ziel: ordnerZiel(wurzel), privat: paar.privat })).toMatchObject({ objekte: 624, in_der_kopie: 624, geprueft: 624, gleich: 624, schlecht: 0, ok: true });
    await expect(pruefen({ quelle: quelle(), ziel: ordnerZiel(wurzel), privat: fremd.privat })).rejects.toThrow();
    const vor = alle(); const n = await kopieren({ quelle: quelle(), ziel: ordnerZiel(wurzel), oeffentlich: paar.oeffentlich, ja: true, lauf: "2" });
    expect(n).toMatchObject({ kopiert: 0, schon_da: 624, verzeichnis: true }); expect(alle().length).toBe(vor.length + 1);
    expect(new Set(rufe)).toEqual(new Set(["POST storage/v1/object/list", "GET storage/v1/object/kv-dateien", "GET rest/v1/kv_dateien_stand"]));   // jamais PUT, DELETE, ni autre POST
  }, 240000);
  it("③ neuf, changé, abîmé, manquant : la preuve le dit", async () => {
    const ziel = ordnerZiel(wurzel), P = (o = {}) => pruefen({ quelle: quelle(), ziel, privat: paar.privat, ...o });
    setzen("file:neu", "neu"); setzen("file:erfunden-0001", "anders"); expect(await P({ stichprobe: 5 })).toMatchObject({ neu_seit_der_kopie: 1, geaendert_seit_der_kopie: 1, geprueft: 5, gleich: 5, ok: false });
    const vor = alle().length; expect(await kopieren({ quelle: quelle(), ziel, oeffentlich: paar.oeffentlich, ja: true, lauf: "3" })).toMatchObject({ kopiert: 2, schon_da: 623, verzeichnis: true }); expect(alle().length).toBe(vor + 3);   // l'ancienne version reste
    expect((await P({ stichprobe: 5 })).ok).toBe(true);
    const [a, c] = alle().filter((f) => f.includes(`${path.sep}dateien${path.sep}`)).slice(-2), ra = fs.readFileSync(a), rc = fs.readFileSync(c);
    const k = Buffer.from(ra); k[k.length - 3] ^= 1; fs.writeFileSync(a, k); fs.rmSync(c); const s = await P(); expect(s.ok).toBe(false); expect(s.schlecht).toBeGreaterThanOrEqual(1); fs.writeFileSync(a, ra); fs.writeFileSync(c, rc); expect((await P()).ok).toBe(true);
  }, 240000);
  it("⑤ base et stockage différents : compté ; une lecture en erreur : pas de Verzeichnis ; clé privée refusée pour copier", async () => {
    const ziel = ordnerZiel(path.join(wurzel, "b")); stand.set("file:erfunden-0002", sha("ailleurs")); stand.set("file:weg", sha("weg"));
    const q = quelle(), kaputt = { ...q, lesen: async (n, s) => { if (n === "file:erfunden-0003") throw new Error("aus"); return q.lesen(n, s); } };
    expect(await kopieren({ quelle: kaputt, ziel, oeffentlich: paar.oeffentlich, ja: true, lauf: "1" })).toMatchObject({ fehler: 1, anders_als_die_basis: 1, fehlt_im_speicher: 1, verzeichnis: false });
    await expect(kopieren({ quelle: q, ziel, oeffentlich: paar.privat, ja: true })).rejects.toThrow(/PRIVATEN/);
  }, 240000);
  it("⑥ R2 : signé, jamais écrasé, listé page par page", async () => {
    const fach = new Map(), r2 = []; const holen = async (u, o) => {
      const url = new URL(u), n = decodeURIComponent(url.pathname.split("/").slice(2).join("/")); r2.push(o.method); expect(o.headers.authorization).toMatch(/^AWS4-HMAC-SHA256/);
      if (o.method === "PUT") { expect(o.headers["if-none-match"]).toBe("*"); if (fach.has(n)) return antwort(412, ""); fach.set(n, Buffer.from(o.body)); return antwort(200, ""); }
      if (url.searchParams.get("list-type")) { const ks = [...fach.keys()].filter((k) => k.startsWith(url.searchParams.get("prefix"))).sort(), i = Number(url.searchParams.get("continuation-token") || 0); return antwort(200, `<IsTruncated>${i + 1 < ks.length}</IsTruncated><NextContinuationToken>${i + 1}</NextContinuationToken>${ks[i] ? `<Key>${ks[i]}</Key>` : ""}`); }
      return fach.has(n) ? antwort(200, fach.get(n)) : antwort(404, ""); };
    const ziel = r2Ziel({ SICHERUNG_R2_ENDPOINT: "https://abc.eu.r2.cloudflarestorage.com", SICHERUNG_R2_BUCKET: "erfunden", SICHERUNG_R2_KEY_ID: "a", SICHERUNG_R2_SECRET: "b" }, holen);
    const wenig = { liste: async function* () { yield { name: "file:a", bytes: 1 }; }, lesen: async () => Buffer.from("a"), stand: async function* () { yield { key: "file:a", sha256: sha("a") }; } };
    for (const lauf of ["1", "2"]) expect((await kopieren({ quelle: wenig, ziel, oeffentlich: paar.oeffentlich, ja: true, lauf })).verzeichnis).toBe(true);
    expect(await pruefen({ quelle: wenig, ziel, privat: paar.privat })).toMatchObject({ lauf: "2", gleich: 1, ok: true }); await expect(ziel.legen([...fach.keys()][0], Buffer.from("x"))).rejects.toThrow(/412/); expect(r2).not.toContain("DELETE");
  }, 60000);
});
