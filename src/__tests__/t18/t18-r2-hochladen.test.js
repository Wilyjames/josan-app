// ============================================================
//  T18 · LA COPIE QUOTIDIENNE VERS CLOUDFLARE R2 (UE) — banc À BLANC (aucun réseau, aucun secret).
//  Choix du propriétaire (12.11.2026, via M2) : R2 UE + verrouillage, 30 + 12, chaque nuit 02:17 Berlin
//  par GitHub Actions, rien avant le GO.
//   ① la signature S3 (SigV4) = l'exemple officiel AWS « GET Object » (Range bytes=0-9) ;
//   ② une nuit : taeglich/ posé, monatlich/ posé si le mois n'en a pas ; rejouer le même jour
//      n'écrase rien (If-None-Match: *) ; le 2e jour du mois ne repose pas la mensuelle ;
//      aucune requête DELETE, jamais ;
//   ③ secrets manquants → refus qui NOMME les secrets sans montrer de valeur ; point d'accès hors UE refusé ;
//   ④ la règle du compartiment (taeglich ≤ 30 j ∪ 1re du mois ≤ 12 mois) = aufbewahrung.mjs, sur 2 ans ;
//   ⑤ le workflow : éteint sans vars.SICHERUNG_AN == 'ein', 02:17 Berlin été comme hiver, lecture seule,
//      secrets seulement par ${{ secrets.X }}, aucune valeur, aucun effacement, fichier détruit à la fin ;
//      chiffré → relu (--pruefen) → envoyé ;
//   ⑥ la preuve R2 (13:07Z) : l'objet du jour est RELU sur R2 (GET) et sa somme rendue ; un objet
//      altéré sur R2 → erreur, aucune somme ; le workflow confirme la preuve PUIS vide les photos
//      archivées prouvées, dans cet ordre, sans DELETE.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { signieren, hochladen, imFach, schluesselFuer } from "../../../scripts/sicherung/hochladen.mjs";
import { aufbewahrung } from "../../../scripts/sicherung/aufbewahrung.mjs";

const ENV = {
  SICHERUNG_R2_ENDPOINT: "https://0123456789abcdef.eu.r2.cloudflarestorage.com",
  SICHERUNG_R2_BUCKET: "josan-sicherung-bank",
  SICHERUNG_R2_KEY_ID: "BANKSCHLUESSELID",
  SICHERUNG_R2_SECRET: "bank-geheimnis-nur-fuer-den-banc",
};

/** Un faux compartiment R2 : garde les objets, honore If-None-Match: *, compte les méthodes. */
function fach() {
  const objekte = new Map(), methoden = [], metas = new Map();
  const holen = async (url, { method, headers, body }) => {
    methoden.push(method);
    expect(headers.authorization).toMatch(/^AWS4-HMAC-SHA256 Credential=BANKSCHLUESSELID\/\d{8}\/auto\/s3\/aws4_request,/);
    const key = new URL(url).pathname.replace(/^\/josan-sicherung-bank\//, "");
    if (method === "HEAD") return { status: objekte.has(key) ? 200 : 404 };
    if (method === "GET") {
      if (!objekte.has(key)) return { status: 404 };
      const b = objekte.get(key), m = metas.get(key);
      return { status: 200, headers: { get: (n) => (n === "x-amz-meta-sha256" ? m : null) }, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) };
    }
    if (method === "PUT") {
      if (headers["if-none-match"] === "*" && objekte.has(key)) return { status: 412 };
      expect(headers["x-amz-content-sha256"]).toBe(createHash("sha256").update(body).digest("hex"));
      objekte.set(key, Buffer.from(body));
      metas.set(key, headers["x-amz-meta-sha256"]);
      return { status: 200 };
    }
    return { status: 405 };
  };
  return { objekte, methoden, metas, holen };
}

describe("T18 · R2", () => {
  it("① SigV4 = l'exemple officiel AWS (GET Object)", () => {
    const h = signieren({ methode: "GET", url: "https://examplebucket.s3.amazonaws.com/test.txt", kopf: { range: "bytes=0-9" },
      koerperSha: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      schluesselId: "AKIAIOSFODNN7EXAMPLE", geheim: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", region: "us-east-1",
      jetzt: new Date("2013-05-24T00:00:00Z") });
    expect(h.authorization).toBe("AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request,"
      + "SignedHeaders=host;range;x-amz-content-sha256;x-amz-date,Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41");
  });

  it("② une nuit, la même nuit rejouée, le lendemain : rien d'écrasé, aucun DELETE", async () => {
    const f = fach();
    const a = Buffer.from("JOSAN-SICHERUNG-1 jour un"), b = Buffer.from("JOSAN-SICHERUNG-1 rejoué"), c = Buffer.from("JOSAN-SICHERUNG-1 jour deux");
    const r1 = await hochladen({ datei: a, tag: "2026-12-01", info: { schema: "x", tabellen: 3, zeilen: 9 }, env: ENV, holen: f.holen });
    expect([r1.taeglich.stand, r1.monatlich.stand]).toEqual(["neu", "neu"]);
    expect(r1.monatlich.schluessel).toBe("monatlich/josan-sicherung-2026-12.jsc");
    const r2 = await hochladen({ datei: b, tag: "2026-12-01", env: ENV, holen: f.holen });
    expect([r2.taeglich.stand, r2.monatlich.stand]).toEqual(["schon_da", "schon_da"]);
    expect(f.objekte.get("taeglich/josan-sicherung-2026-12-01.jsc").equals(a)).toBe(true);   // pas écrasé
    const r3 = await hochladen({ datei: c, tag: "2026-12-02", env: ENV, holen: f.holen });
    expect([r3.taeglich.stand, r3.monatlich.stand]).toEqual(["neu", "schon_da"]);
    expect(f.objekte.get("monatlich/josan-sicherung-2026-12.jsc").equals(a)).toBe(true);     // la 1re du mois reste
    expect([...f.objekte.keys()].sort()).toEqual(["monatlich/josan-sicherung-2026-12.jsc", "taeglich/josan-sicherung-2026-12-01.jsc", "taeglich/josan-sicherung-2026-12-02.jsc"]);
    expect(f.methoden.filter((m) => !["PUT", "HEAD", "GET"].includes(m))).toEqual([]);
    const sha = (x) => createHash("sha256").update(x).digest("hex");
    expect([r1.r2Pruefsumme, r2.r2Pruefsumme, r3.r2Pruefsumme]).toEqual([sha(a), sha(a), sha(c)]);   // rejoué : la somme de l'objet en place
    expect(JSON.stringify([r1, r2, r3])).not.toContain(ENV.SICHERUNG_R2_SECRET);
  });

  it("③ secrets manquants nommés sans valeur ; point d'accès hors UE refusé ; date invalide refusée", async () => {
    const f = fach();
    await expect(hochladen({ datei: Buffer.from("x"), tag: "2026-12-01", env: { SICHERUNG_R2_SECRET: "geheim-xyz" }, holen: f.holen }))
      .rejects.toThrow(/SICHERUNG_R2_ENDPOINT, SICHERUNG_R2_BUCKET, SICHERUNG_R2_KEY_ID/);
    await hochladen({ datei: Buffer.from("x"), tag: "2026-12-01", env: { SICHERUNG_R2_SECRET: "geheim-xyz" }, holen: f.holen })
      .catch((e) => expect(e.message).not.toContain("geheim-xyz"));
    await expect(hochladen({ datei: Buffer.from("x"), tag: "2026-12-01", env: { ...ENV, SICHERUNG_R2_ENDPOINT: "https://0123456789abcdef.r2.cloudflarestorage.com" }, holen: f.holen }))
      .rejects.toThrow(/Juridiktion EU/);
    expect(() => schluesselFuer("12.11.2026")).toThrow(/AAAA-MM-JJ/);
    expect(f.methoden).toEqual([]);
  });

  it("④ la règle du compartiment = aufbewahrung.mjs (30 quotidiennes + 1re des 12 derniers mois), sur 2 ans", () => {
    const tage = [];
    for (let i = 0; i < 760; i++) if (i % 17 !== 5) tage.push(new Date(Date.UTC(2026, 0, 1) + i * 86400000).toISOString().slice(0, 10));   // des nuits manquent
    for (const heute of ["2026-03-01", "2026-07-15", "2026-12-31", "2027-01-01", "2027-06-30", "2027-12-31"]) {
      expect(imFach(tage, heute), heute).toEqual(aufbewahrung(tage, heute).behalten);
    }
    const g = imFach(tage, "2027-06-30");
    expect(g.length).toBeLessThanOrEqual(30 + 12);
  });

  it("⑤ le workflow : éteint sans GO, 02:17 Berlin, lecture seule, secrets par référence, rien effacé à distance", () => {
    const y = readFileSync(".github/workflows/sicherung-taeglich.yml", "utf8");
    const ohne = y.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
    expect(ohne).toMatch(/if: \$\{\{ vars\.SICHERUNG_AN == 'ein' \}\}/);
    expect(ohne).toMatch(/- cron: "17 0 \* \* \*"/);
    expect(ohne).toMatch(/- cron: "17 1 \* \* \*"/);
    expect(ohne).toMatch(/TZ=Europe\/Berlin date \+%H/);
    expect(ohne).toMatch(/"\$STUNDE" != "02"/);
    expect(ohne).toMatch(/permissions:\s*\n\s*contents: read/);
    const secrets = [...ohne.matchAll(/(\w+): \$\{\{ secrets\.(\w+) \}\}/g)].map((m) => [m[1], m[2]]);
    expect(secrets.map(([a, b]) => a === b)).toEqual(secrets.map(() => true));
    expect(secrets.map(([a]) => a).sort()).toEqual(["SICHERUNG_DB_URL", "SICHERUNG_R2_BUCKET", "SICHERUNG_R2_ENDPOINT", "SICHERUNG_R2_KEY_ID", "SICHERUNG_R2_SECRET", "SICHERUNG_SCHLUESSEL"]);
    expect(ohne).not.toMatch(/SICHERUNG_\w+:\s*["']?[A-Za-z0-9+/=]{20,}/);         // aucune valeur écrite
    expect(ohne).not.toMatch(/echo\s+"?\$SICHERUNG_/);                              // aucun secret affiché
    expect(ohne).not.toMatch(/\bdelete\b|DELETE|rm -rf|aws s3 rm|truncate/i);
    expect(ohne).toMatch(/exportieren\.mjs --aus[\s\S]*wiederherstellen\.mjs --datei "\$DATEI" --pruefen[\s\S]*hochladen\.mjs --datei "\$DATEI"/);
    expect(ohne).toMatch(/shred -u "\$DATEI"/);
    expect(ohne).toMatch(/umask 077/);
  });

  it("⑥ la preuve R2 : relu sur R2 ; objet altéré → aucune somme ; le workflow confirme PUIS vide, sans DELETE", async () => {
    const f = fach();
    const a = Buffer.from("JOSAN-SICHERUNG-1 jour un");
    const r = await hochladen({ datei: a, tag: "2026-12-01", env: ENV, holen: f.holen });
    expect(r.r2Pruefsumme).toMatch(/^[0-9a-f]{64}$/);
    expect(f.methoden).toContain("GET");
    // l'objet est altéré sur R2 après l'envoi : le rejeu du jour ne rend AUCUNE somme
    f.objekte.set("taeglich/josan-sicherung-2026-12-01.jsc", Buffer.from("altéré"));
    await expect(hochladen({ datei: a, tag: "2026-12-01", env: ENV, holen: f.holen })).rejects.toThrow(/stimmt nicht/);
    // R2 ne rend pas l'objet : aucune somme
    const leer = fach();
    const kaputt = async (url, o) => (o.method === "GET" ? { status: 404 } : leer.holen(url, o));
    await expect(hochladen({ datei: a, tag: "2026-12-02", env: ENV, holen: kaputt })).rejects.toThrow(/keine R2-Bestätigung/);
    // le workflow : envoi → preuve → sortie, dans cet ordre ; la sortie ne prend que les archivées prouvées
    const y = readFileSync(".github/workflows/sicherung-taeglich.yml", "utf8");
    const ohne = y.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
    const i = (re) => ohne.search(re);
    expect(i(/hochladen\.mjs --datei/)).toBeGreaterThan(0);
    expect(i(/sicherung_r2_bestaetigen\(:'tag'::date, :'summe'\)/)).toBeGreaterThan(i(/hochladen\.mjs --datei/));
    expect(i(/sicherung_archiv_leeren\(id, r2_pruefsumme\)/)).toBeGreaterThan(i(/sicherung_r2_bestaetigen/));
    expect(ohne).toMatch(/archiviert_am is not null and r2_geprueft_am is not null and geleert_am is null/);
    expect(ohne).toMatch(/\^\[0-9a-f\]\{64\}\$/);                      // somme vérifiée avant psql
    expect(i(/sicherung_taeglich\(:'tag'::date\)/)).toBeLessThan(i(/sicherung_export_buendel/));
  });
});
