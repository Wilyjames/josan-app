// ============================================================
//  LE BANC DE LA POSE VAPID (24.09.2026, décision de le propriétaire).
//
//  `scripts/v10/balayage/push-schluessel-setzen.mjs` génère une paire VAPID,
//  la pose en secrets des deux projets Supabase et écrit la clé PUBLIQUE dans
//  .env. CE BANC NE TOUCHE AUCUNE BASE : l'API de gestion est un faux qui
//  retient chaque requête, .env vit dans un dossier temporaire.
//
//  CE QU'IL ÉPROUVE, et pourquoi chaque cas existe :
//   ① AUCUNE VALEUR SECRÈTE NE SORT. La clé privée et le jeton de gestion
//      sont cherchés dans TOUT ce
//      que l'outil écrit sur stdout et stderr (et dans la console, au cas où
//      une sortie contournerait les deux canaux injectés), y compris quand
//      l'API renvoie le corps de la requête dans son message d'erreur, entier
//      ou COUPÉ, et quand la requête lève avec un morceau du corps : aucun
//      morceau de 12 signes, à aucune position.
//   ② SANS --anwenden, AUCUNE REQUÊTE ÉCRIVANTE : que des GET, .env identique
//      octet pour octet, aucune sauvegarde créée.
//   ③ PAS D'ÉCRASEMENT SANS --ersetzen, et jamais une paire neuve pour un
//      monde seul quand l'autre en porte une : le build unique ne porte qu'une
//      clé publique.
//   ④ .env : UNE SEULE LIGNE REMPLACÉE, les autres octet pour octet (CRLF
//      compris), sauvegarde égale à l'original ; ou une ligne ajoutée.
//   ⑤ LA MÊME PAIRE DANS LES DEUX MONDES, saine (la publique dérive de la
//      privée). Et AUCUN PUSH_DISPATCH_SECRET : depuis la chaîne « horloge »
//      (24.09.2026), le secret de l'appel planifié naît dans Vault et n'en
//      sort pas ; un secret posé ici serait un second secret, orphelin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  hauptlauf, drapeauLesen, planen, envLesen, envSetzen, envPruefen, paarPruefen,
  vapidPaarErzeugen, maskieren, ohneBruchstueck, zeigbar, ZURUECKGEHALTEN, PROD_WARNUNG,
  sha256, backupName, GEHEIMNISSE, ENV_NAME,
} from "../../scripts/v10/balayage/push-schluessel-setzen.mjs";

const TOKEN = "sbp_banc_0123456789abcdef0123456789abcdef";
const REFS = { staging: "stagingrefbanc000000", production: "prodrefbanc000000000" };
const JETZT = () => new Date(2026, 8, 24, 10, 15, 0);
const BASIS = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "service" };

const antwort = (status, body) => ({
  ok: status >= 200 && status < 300, status,
  json: async () => body,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});

/** Le faux de l'API de gestion : deux projets, leurs secrets en CLAIR ici
 *  (le vrai ne rend que l'empreinte sha256, le faux fait de même). */
function fauxApi({ staging = {}, production = {}, fn = { staging: { version: 2, verify_jwt: false, status: "ACTIVE" }, production: { version: 2, verify_jwt: false, status: "ACTIVE" } }, postPanne = {} } = {}) {
  const welt = {
    [REFS.staging]: { name: "staging", secrets: { ...BASIS, ...staging }, fn: fn.staging, panne: postPanne.staging },
    [REFS.production]: { name: "production", secrets: { ...BASIS, ...production }, fn: fn.production, panne: postPanne.production },
  };
  const appels = [];
  const f = async (url, opt = {}) => {
    const methode = opt.method || "GET";
    appels.push({ url, methode, body: opt.body || null, auth: (opt.headers || {}).Authorization });
    const m = String(url).match(/\/v1\/projects\/([^/]+)\/(secrets|functions\/push-dispatch)$/);
    if (!m || !welt[m[1]]) return antwort(404, { message: "inconnu" });
    const w = welt[m[1]];
    if (m[2] === "secrets" && methode === "GET") {
      return antwort(200, Object.entries(w.secrets).map(([name, v]) => ({ name, value: sha256(v), updated_at: "2026-09-24T08:00:00Z" })));
    }
    if (m[2] === "secrets" && methode === "POST") {
      //  La panne la plus traîtresse : l'API qui RENVOIE le corps reçu, entier
      //  (`postPanne: { monde: 500 }`) ou coupé à sa façon
      //  (`postPanne: { monde: { status, text: (corps) => … } }`), ou la
      //  requête qui lève avec lui dans son message (`{ wirft: (corps) => … }`).
      if (w.panne && w.panne.wirft) throw new Error(w.panne.wirft(opt.body));
      if (w.panne && typeof w.panne === "object") return antwort(w.panne.status, w.panne.text(opt.body));
      if (w.panne) return antwort(w.panne, `erreur interne, corps reçu : ${opt.body}`);
      for (const { name, value } of JSON.parse(opt.body)) w.secrets[name] = value;
      return antwort(201, {});
    }
    if (m[2].startsWith("functions") && methode === "GET") return w.fn ? antwort(200, { slug: "push-dispatch", ...w.fn }) : antwort(404, { message: "Function not found" });
    return antwort(405, { message: "méthode" });
  };
  return { f, appels, welt };
}

const dossiers = [];
function envDatei(inhalt) {
  const d = mkdtempSync(join(tmpdir(), "push-vapid-banc-"));
  dossiers.push(d);
  const p = join(d, ".env");
  if (inhalt != null) writeFileSync(p, inhalt, "utf8");
  return { d, p };
}
afterEach(() => { while (dossiers.length) rmSync(dossiers.pop(), { recursive: true, force: true }); vi.restoreAllMocks(); });

async function lauf(args, api, envPfad) {
  const out = [], err = [];
  const konsole = [vi.spyOn(console, "log"), vi.spyOn(console, "error"), vi.spyOn(console, "warn")];
  const code = await hauptlauf(["node", "push-schluessel-setzen.mjs", ...args], {
    refs: REFS, token: TOKEN, fetch: api.f, envPfad, jetzt: JETZT,
    log: (...x) => out.push(x.join(" ")), err: (...x) => err.push(x.join(" ")),
    laden: () => { throw new Error("le banc ne doit jamais ouvrir sql-mondes.mjs"); },
  });
  const nebenbei = konsole.reduce((n, s) => n + s.mock.calls.length, 0);
  return { code, out: out.join("\n"), err: err.join("\n"), alles: out.concat(err).join("\n"), nebenbei };
}

const posts = (api) => api.appels.filter((a) => a.methode !== "GET");
const gepostet = (api, welt) => {
  const p = api.appels.find((a) => a.methode === "POST" && a.url.includes(REFS[welt]));
  return p ? Object.fromEntries(JSON.parse(p.body).map((x) => [x.name, x.value])) : null;
};
/** Aucun morceau de 12 signes d'aucune valeur, à aucune position. */
function keinMorceau(text, werte) {
  for (const v of werte) {
    expect(typeof v === "string" && v.length >= 12).toBe(true);
    for (let i = 0; i + 12 <= v.length; i++) expect(text.includes(v.slice(i, i + 12))).toBe(false);
  }
}

const ENV_CRLF = [
  "VITE_SUPABASE_URL=\"https://prodref.supabase.co\"",
  "VITE_SUPABASE_KEY=\"sb_publishable_x\"",
  "# commentaire",
  "VITE_UMGEBUNG=\"produktion\"",
  "VITE_VAPID_PUBLIC_KEY=\"BAncienneCleOrpheline\"",
  "VITE_SUPABASE_URL_STAGING=\"https://stagingref.supabase.co\"",
  "",
].join("\r\n");

describe("① aucune valeur secrète ne sort, ⑤ la même paire dans les deux mondes", () => {
  it("beide --anwenden : deux POST, même paire, trois secrets et pas de PUSH_DISPATCH_SECRET, rien de secret à l'écran", async () => {
    const api = fauxApi();
    const { p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(0);
    expect(posts(api).map((a) => a.methode)).toEqual(["POST", "POST"]);
    const s = gepostet(api, "staging"), pr = gepostet(api, "production");
    expect(Object.keys(s).sort()).toEqual([...GEHEIMNISSE].sort());
    expect(s.VAPID_PUBLIC_KEY).toBe(pr.VAPID_PUBLIC_KEY);
    expect(s.VAPID_PRIVATE_KEY).toBe(pr.VAPID_PRIVATE_KEY);
    expect(s.PUSH_DISPATCH_SECRET).toBeUndefined();
    expect(pr.PUSH_DISPATCH_SECRET).toBeUndefined();
    expect(s.VAPID_SUBJECT).toBe("mailto:info@josan-gmbh.de");
    expect(paarPruefen({ publicKey: s.VAPID_PUBLIC_KEY, privateKey: s.VAPID_PRIVATE_KEY })).toBeNull();
    for (const geheim of [s.VAPID_PRIVATE_KEY, TOKEN, sha256(s.VAPID_PRIVATE_KEY)]) {
      expect(r.alles.includes(geheim)).toBe(false);
    }
    expect(r.nebenbei).toBe(0);
    expect(r.out).toMatch(/empreintes conformes 3\/3/);
    //  Rien de secret sur le disque non plus : .env et sa sauvegarde.
    const dir = p.replace(/[\\/]\.env$/, "");
    for (const n of readdirSync(dir)) {
      const t = readFileSync(join(dir, n), "utf8");
      expect(t.includes(s.VAPID_PRIVATE_KEY)).toBe(false);
    }
  });

  it("l'API renvoie le corps de la requête dans son erreur : le texte est retenu, .env n'est pas écrit, PAIRE INCOMPLÈTE", async () => {
    const api = fauxApi({ postPanne: { production: 500 } });
    const { p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(1);
    const s = gepostet(api, "staging");
    const pr = gepostet(api, "production");
    expect(pr.VAPID_PRIVATE_KEY).toBe(s.VAPID_PRIVATE_KEY);
    keinMorceau(r.alles, [s.VAPID_PRIVATE_KEY, TOKEN]);
    expect(r.err).toContain(`ÉCHEC production : HTTP 500 ${ZURUECKGEHALTEN}`);
    expect(r.err).toMatch(/PAIRE INCOMPLÈTE/);
    expect(readFileSync(p, "utf8")).toBe(ENV_CRLF);
    expect(existsSync(join(p.replace(/[\\/]\.env$/, ""), backupName(JETZT())))).toBe(false);
  });

  //  24.09.2026 (relecture) — le masque par valeur ENTIÈRE laissait passer un
  //  corps COUPÉ : les 200 premiers signes du POST portent les 36 premiers de
  //  la clé privée. Mesuré sur le faux ci-dessous avant le correctif : 16 puis
  //  30 signes de VAPID_PRIVATE_KEY en clair, aucun masque.
  it("l'API renvoie un MORCEAU du corps reçu (premier monde) : aucun signe de la clé privée ne sort, rien n'est écrit", async () => {
    const api = fauxApi({ postPanne: { staging: { status: 400, text: (corps) => `invalid payload: ${corps.slice(0, 200)}` } } });
    const { d, p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(1);
    const s = gepostet(api, "staging");
    //  Le témoin : le morceau renvoyé par le faux porte bien la clé privée.
    expect(`invalid payload: ${api.appels.find((a) => a.methode === "POST").body.slice(0, 200)}`.includes(s.VAPID_PRIVATE_KEY.slice(0, 12))).toBe(true);
    keinMorceau(r.alles, [s.VAPID_PRIVATE_KEY, TOKEN]);
    expect(r.err).toContain(`ÉCHEC staging : HTTP 400 ${ZURUECKGEHALTEN}`);
    expect(r.err).toMatch(/aucun monde n'a été écrit/);
    expect(posts(api).length).toBe(1);
    expect(readdirSync(d)).toEqual([".env"]);
  });

  it("un MORCEAU dans l'erreur du second monde, puis une exception qui en porte un autre : rien ne sort", async () => {
    const coupe = fauxApi({ postPanne: { production: { status: 422, text: (corps) => `bad value near ${corps.slice(150, 190)}…` } } });
    const { p } = envDatei(ENV_CRLF);
    const r1 = await lauf(["beide", "--anwenden"], coupe, p);
    expect(r1.code).toBe(1);
    const pr = gepostet(coupe, "production");
    keinMorceau(r1.alles, [pr.VAPID_PRIVATE_KEY, TOKEN]);
    expect(r1.err).toContain(ZURUECKGEHALTEN);
    expect(r1.err).toMatch(/PAIRE INCOMPLÈTE/);

    //  24.09.2026 (chaine « horloge ») : le corps ne finit plus par un secret
    //  (plus de PUSH_DISPATCH_SECRET) ; l exception porte donc le morceau qui
    //  entoure la cle privee, la ou elle se trouve.
    const leve = fauxApi({ postPanne: { staging: { wirft: (corps) => {
      const i = corps.indexOf("VAPID_PRIVATE_KEY");
      return `socket hang up while sending ${corps.slice(i, i + 60)}`;
    } } } });
    const { p: p2 } = envDatei(ENV_CRLF);
    const r2 = await lauf(["beide", "--anwenden"], leve, p2);
    expect(r2.code).toBe(1);
    const s2 = gepostet(leve, "staging");
    keinMorceau(r2.alles, [s2.VAPID_PRIVATE_KEY, TOKEN]);
    expect(r2.err).toContain(`ÉCHEC staging : HTTP 0 ${ZURUECKGEHALTEN}`);
  });

  it("ohneBruchstueck juge le texte EN ENTIER, avant la coupe ; maskieren reste la seconde barrière", () => {
    const g = "Zk3_q9XvA-Lm2Pw8";
    expect(ohneBruchstueck(`erreur ${g.slice(4, 10)} ici`, [g])).toBe(ZURUECKGEHALTEN);
    expect(ohneBruchstueck(`erreur ${g.slice(4, 9)} ici`, [g])).toBe(`erreur ${g.slice(4, 9)} ici`);
    expect(ohneBruchstueck("Unauthorized", [g])).toBe("Unauthorized");
    //  Un morceau AU-DELÀ de la coupe fait quand même retenir le texte.
    expect(zeigbar("x".repeat(299) + g, [g], 300)).toBe(ZURUECKGEHALTEN);
    expect(maskieren("a SECRET123 b SECRET123", ["SECRET123"])).toBe("a «masqué» b «masqué»");
  });
});

describe("② sans --anwenden, aucune requête écrivante", () => {
  it("lecture : que des GET, .env identique, aucune sauvegarde, code 0", async () => {
    const api = fauxApi();
    const { d, p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide"], api, p);
    expect(r.code).toBe(0);
    expect(api.appels.length).toBeGreaterThan(0);
    expect(posts(api)).toEqual([]);
    expect(readFileSync(p, "utf8")).toBe(ENV_CRLF);
    expect(readdirSync(d)).toEqual([".env"]);
    expect(r.out).toMatch(/RIEN n'a été écrit/);
    //  Chaque requête porte le jeton, et le jeton ne sort jamais.
    expect(api.appels.every((a) => a.auth === `Bearer ${TOKEN}`)).toBe(true);
    expect(r.alles.includes(TOKEN)).toBe(false);
    //  24.09.2026 (relecture) : la conséquence d'écran de production se dit
    //  AVANT toute pose, dans le mode lecture.
    expect(r.out).toContain(PROD_WARNUNG);
    expect(PROD_WARNUNG).toMatch(/accord de le propriétaire/);
  });

  it("sans monde, ou avec un drapeau mal tapé : code 1, et la porte des mondes n'est même pas ouverte", async () => {
    const api = fauxApi();
    const { p } = envDatei(ENV_CRLF);
    for (const args of [[], ["beide", "--anwenen"], ["prod", "--anwenden"], ["beide", "staging"]]) {
      const r = await lauf(args, api, p);
      expect(r.code).toBe(1);
    }
    expect(api.appels).toEqual([]);
    expect(drapeauLesen(["n", "x", "beide", "--anwenden"]).welten).toEqual(["staging", "production"]);
    expect(drapeauLesen(["n", "x", "staging"]).anwenden).toBe(false);
  });
});

describe("③ pas d'écrasement sans --ersetzen, jamais une paire pour un monde seul", () => {
  it("le staging porte déjà une paire : beide --anwenden refuse (code 2), rien n'est posé", async () => {
    const api = fauxApi({ staging: { VAPID_PUBLIC_KEY: "Bexistante", VAPID_PRIVATE_KEY: "privee-existante" } });
    const { d, p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(2);
    expect(posts(api)).toEqual([]);
    expect(r.err).toMatch(/REFUS : staging porte déjà VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY/);
    expect(readFileSync(p, "utf8")).toBe(ENV_CRLF);
    expect(readdirSync(d)).toEqual([".env"]);
  });

  it("un seul des trois suffit à refuser (VAPID_SUBJECT posé à la main)", async () => {
    const api = fauxApi({ production: { VAPID_SUBJECT: "mailto:a@b.de" } });
    const { p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(2);
    expect(posts(api)).toEqual([]);
  });

  it("un ancien PUSH_DISPATCH_SECRET n'est pas un des trois : il ne bloque rien et n'est pas réécrit", async () => {
    const api = fauxApi({ staging: { PUSH_DISPATCH_SECRET: "x".repeat(64) } });
    const { p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(0);
    expect(Object.keys(gepostet(api, "staging")).sort()).toEqual([...GEHEIMNISSE].sort());
  });

  it("avec --ersetzen, la paire des deux mondes est renouvelée", async () => {
    const api = fauxApi({ staging: { VAPID_PUBLIC_KEY: "Bexistante", VAPID_PRIVATE_KEY: "p", VAPID_SUBJECT: "mailto:a@b.de", PUSH_DISPATCH_SECRET: "d" } });
    const { p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden", "--ersetzen"], api, p);
    expect(r.code).toBe(0);
    expect(posts(api).length).toBe(2);
    expect(api.welt[REFS.staging].secrets.VAPID_PUBLIC_KEY).not.toBe("Bexistante");
  });

  it("production seule alors que le staging porte une paire : refusé, même avec --ersetzen", async () => {
    const api = fauxApi({ staging: { VAPID_PUBLIC_KEY: "Bexistante", VAPID_PRIVATE_KEY: "p" } });
    const { p } = envDatei(ENV_CRLF);
    for (const args of [["production", "--anwenden"], ["production", "--anwenden", "--ersetzen"]]) {
      const r = await lauf(args, api, p);
      expect(r.code).toBe(2);
      expect(r.err).toMatch(/staging porte déjà une paire/);
    }
    expect(posts(api)).toEqual([]);
  });

  it("un monde illisible : refus, on n'écrit pas à l'aveugle", () => {
    const zustand = { staging: { ok: true, vorhanden: [] }, production: { ok: false, status: 401 } };
    const { refus } = planen({ welten: ["staging"], ersetzen: false, zustand, env: { datei: true, anzahl: 0 } });
    expect(refus.join(" ")).toMatch(/production n'a pas pu être lu \(HTTP 401\)/);
  });

  it("staging seul sur deux mondes vides : permis, et l'avis dit que la production demandera `beide --ersetzen`", async () => {
    const api = fauxApi();
    const { p } = envDatei(ENV_CRLF);
    const r = await lauf(["staging", "--anwenden"], api, p);
    expect(r.code).toBe(0);
    expect(posts(api).length).toBe(1);
    expect(r.out).toMatch(/production ne pourra PAS recevoir cette paire/);
  });
});

describe("④ .env : une seule ligne", () => {
  it("CRLF, ligne orpheline : la seule ligne remplacée, le reste octet pour octet, la sauvegarde est l'original", async () => {
    const api = fauxApi();
    const { d, p } = envDatei(ENV_CRLF);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(0);
    const pub = gepostet(api, "staging").VAPID_PUBLIC_KEY;
    const vorher = ENV_CRLF.split("\n"), nachher = readFileSync(p, "utf8").split("\n");
    expect(nachher.length).toBe(vorher.length);
    const geaendert = vorher.map((l, i) => (l === nachher[i] ? null : i)).filter((i) => i != null);
    expect(geaendert).toEqual([4]);
    expect(nachher[4]).toBe(`${ENV_NAME}="${pub}"\r`);
    expect(readFileSync(join(d, backupName(JETZT())), "utf8")).toBe(ENV_CRLF);
    expect(r.out).toMatch(/orpheline/);
  });

  it("sans la ligne, sans saut final : une ligne ajoutée, les autres intactes", () => {
    const vorher = "A=1\nB=2";
    const { text, art } = envSetzen(vorher, "BPUB");
    expect(art).toBe("ajoutée");
    expect(text).toBe(`A=1\nB=2\n${ENV_NAME}="BPUB"\n`);
    expect(envPruefen(vorher, text, "BPUB")).toBeNull();
    expect(envLesen(text)).toMatchObject({ anzahl: 1, wert: "BPUB" });
  });

  it("deux lignes de la clé : refus (laquelle ferait foi ?)", () => {
    const zwei = `${ENV_NAME}="A"\n${ENV_NAME}="B"\n`;
    expect(() => envSetzen(zwei, "C")).toThrow(/2 lignes/);
    const { refus } = planen({ welten: ["staging", "production"], ersetzen: false,
      zustand: { staging: { ok: true, vorhanden: [] }, production: { ok: true, vorhanden: [] } }, env: { datei: true, ...envLesen(zwei) } });
    expect(refus.join(" ")).toMatch(/2 lignes/);
  });

  it("la relecture voit une ligne voisine qui bouge", () => {
    const vorher = `A=1\n${ENV_NAME}="X"\nB=2\n`;
    expect(envPruefen(vorher, `A=1\n${ENV_NAME}="Y"\nB=2\n`, "Y")).toBeNull();
    expect(envPruefen(vorher, `A=9\n${ENV_NAME}="Y"\nB=2\n`, "Y")).toMatch(/autre ligne/);
  });

  it(".env absent : refus", async () => {
    const api = fauxApi();
    const { p } = envDatei(null);
    const r = await lauf(["beide", "--anwenden"], api, p);
    expect(r.code).toBe(2);
    expect(posts(api)).toEqual([]);
  });
});

describe("⑤ la paire elle-même", () => {
  it("node:crypto rend le format de web-push : 87 et 43 signes base64url, point non compressé, publique dérivée de la privée", () => {
    for (let i = 0; i < 20; i++) {
      const k = vapidPaarErzeugen();
      expect(k.publicKey).toMatch(/^[A-Za-z0-9_-]{87}$/);
      expect(k.privateKey).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(paarPruefen(k)).toBeNull();
    }
    expect(paarPruefen({ publicKey: "B" + "A".repeat(86), privateKey: "A".repeat(43) })).not.toBeNull();
  });
});
