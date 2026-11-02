// ============================================================
//  LAUF 4 · K9 · LA COPIE FIGÉE DU PAQUET EN LIGNE (Wortlaut 540, Wortlaut 541, §12 décision 2).
//
//  L'écran joue sur une copie figée du dist, servie sous une adresse qui
//  contient « staging ». Ce banc garde, sans navigateur et sans réseau
//  (seulement l'interface de bouclage de la machine pour le serveur) :
//    ① un hôte qui ne mène pas au staging est refusé (localhost mènerait à la PRODUCTION) ;
//    ② les en-têtes du Worker, moins HSTS et upgrade-insecure-requests (http local) ;
//    ③ le repli SPA du Worker, /x servi par x.html, un morceau absent rend 404 ;
//    ④ une copie touchée n'est plus figée, et n'est pas servie ;
//    ⑤ le serveur de bouclage refuse le mauvais hôte et sert le bon ;
//    ⑥ le téléchargement du paquet du staging (cloud) : entrée vérifiée, fichiers suivis de proche en proche.
// ============================================================
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import http from "node:http";
import { Buffer } from "node:buffer";
import {
  eintrittAusIndex, headersParsen, headersFuer, hostErlaubt, pfadAufloesen, manifestBauen, manifestPruefen, servieren, einfrieren,
  paketHolen, verweiseFinden, MANIFEST, serviertePruefen, baumHash,
  holenMitFetch, ueberBoucle, unterLocalhost, dnsFehlerCode, nameLoest,
} from "../../../scripts/v10/lauf4/ecran/kopie.mjs";

const INDEX = '<!doctype html><html><head><script type="module" crossorigin src="/assets/index-B5qs7fIN.js"></script><link rel="stylesheet" href="/assets/index-Ab.css"></head><body><div id="root"></div></body></html>';
const HEADERS = `# commentaire
/*
  Content-Security-Policy: default-src 'self'; connect-src 'self' https://*.supabase.co; frame-ancestors 'none'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=31536000
  X-Frame-Options: DENY
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`;

function distBauen() {
  const d = mkdtempSync(join(tmpdir(), "lauf4-dist-"));
  mkdirSync(join(d, "assets"));
  writeFileSync(join(d, "index.html"), INDEX);
  writeFileSync(join(d, "_headers"), HEADERS);
  writeFileSync(join(d, "datenschutz.html"), "<p>Datenschutz</p>");
  writeFileSync(join(d, "assets", "index-B5qs7fIN.js"), 'import("./chunk-1.js");');
  writeFileSync(join(d, "assets", "index-Ab.css"), "body{}");
  writeFileSync(join(d, "assets", "chunk-1.js"), "export const x=1;");
  return d;
}
const holen = (port, pfad, host) => new Promise((res, rej) => {
  http.get({ host: "127.0.0.1", port, path: pfad, headers: { host } }, (r) => { let b = ""; r.on("data", (c) => { b += c; }); r.on("end", () => res({ status: r.statusCode, headers: r.headers, body: b })); }).on("error", rej);
});

describe("LAUF 4 · K9 · la copie figée", () => {
  it("① seul un hôte du staging est servi : localhost irait sur la production", () => {
    expect(hostErlaubt("lauf4.staging.localhost:4609")).toBe(true);
    expect(hostErlaubt("josan-app-staging.josan-cockpit.workers.dev")).toBe(true);
    expect(hostErlaubt("localhost:4609")).toBe(false);
    expect(hostErlaubt("127.0.0.1:4609")).toBe(false);
    expect(hostErlaubt("josan-cockpit.de")).toBe(false);
    expect(hostErlaubt("")).toBe(false);
  });

  it("② les en-têtes du Worker, sans HSTS ni upgrade-insecure-requests", () => {
    const r = headersParsen(HEADERS);
    expect(r.map((x) => x.muster)).toEqual(["/*", "/assets/*"]);
    const h = headersFuer("/assets/index-B5qs7fIN.js", r);
    expect(h["Content-Security-Policy"]).toBe("default-src 'self'; connect-src 'self' https://*.supabase.co; frame-ancestors 'none'");
    expect(h["Strict-Transport-Security"]).toBe(undefined);
    expect(h["X-Frame-Options"]).toBe("DENY");
    expect(h["Cache-Control"]).toMatch(/immutable/);
    expect(headersFuer("/plan/kw48-2026", r)["Cache-Control"]).toBe(undefined);
    expect(eintrittAusIndex(INDEX)).toBe("index-B5qs7fIN.js");
  });

  it("③ repli SPA, /x → x.html, morceau absent → 404, jamais hors de la copie", () => {
    const d = distBauen();
    try {
      expect(pfadAufloesen(d, "/plan/kw48-2026")).toEqual({ datei: join(d, "index.html"), status: 200 });
      expect(pfadAufloesen(d, "/datenschutz")).toEqual({ datei: join(d, "datenschutz.html"), status: 200 });
      expect(pfadAufloesen(d, "/assets/fehlt.js")).toEqual({ datei: null, status: 404 });
      expect(pfadAufloesen(d, "/assets/chunk-1.js").status).toBe(200);
      expect(pfadAufloesen(d, "/../../etc/passwd")).toEqual({ datei: null, status: 403 });
      expect(pfadAufloesen(d, "/%2e%2e/%2e%2e/etc/passwd")).toEqual({ datei: null, status: 403 });
      expect(pfadAufloesen(d, "/%E0%A4%A")).toEqual({ datei: null, status: 400 });
    } finally { rmSync(d, { recursive: true, force: true }); }
  });

  it("④ une copie touchée n'est plus figée", () => {
    const d = distBauen();
    try {
      const m = manifestBauen(d);
      expect(m.eintritt).toBe("index-B5qs7fIN.js");
      expect(manifestPruefen(d, m)).toEqual([]);
      writeFileSync(join(d, "assets", "chunk-1.js"), "export const x=2;");
      writeFileSync(join(d, "assets", "neu.js"), "");
      expect(manifestPruefen(d, m).sort()).toEqual(["ajouté : assets/neu.js", "modifié : assets/chunk-1.js"]);
    } finally { rmSync(d, { recursive: true, force: true }); }
  });

  it("⑤ le serveur de bouclage : vérifie la copie, refuse le mauvais hôte, sert le bon", async () => {
    const quelle = distBauen();
    const wurzel = mkdtempSync(join(tmpdir(), "lauf4-kopie-"));
    const log = [];
    try {
      const kopie = einfrieren({ von: quelle, nach: wurzel, erwartet: "index-B5qs7fIN.js", log: (m) => log.push(m) });
      expect(existsSync(join(kopie, MANIFEST))).toBe(true);
      expect(() => einfrieren({ von: quelle, nach: wurzel, erwartet: "index-ANDERS.js", log: () => {} })).toThrow(/ce n'est pas le paquet servi/);
      const s = servieren({ kopie, port: 0, adressen: ["127.0.0.1"], log: (m) => log.push(m) });
      const port = await s.bereit;
      try {
        const falsch = await holen(port, "/", "localhost:4609");
        expect(falsch.status).toBe(421);
        const gut = await holen(port, "/plan/kw48-2026", "lauf4.staging.localhost:4609");
        expect(gut.status).toBe(200);
        expect(gut.body).toContain("index-B5qs7fIN.js");
        expect(gut.headers["content-security-policy"]).not.toMatch(/upgrade-insecure-requests/);
        expect(gut.headers["strict-transport-security"]).toBe(undefined);
        const js = await holen(port, "/assets/chunk-1.js", "lauf4.staging.localhost:4609");
        expect(js.headers["content-type"]).toMatch(/javascript/);
        expect((await holen(port, "/assets/fehlt.js", "lauf4.staging.localhost:4609")).status).toBe(404);
      } finally { await s.schliessen(); }
      writeFileSync(join(kopie, "assets", "chunk-1.js"), "touché");
      expect(() => servieren({ kopie, port: 0, adressen: ["127.0.0.1"], log: () => {} })).toThrow(/non figée/);
    } finally { rmSync(quelle, { recursive: true, force: true }); rmSync(wurzel, { recursive: true, force: true }); }
  });

  it("⑤ bis LE NOM QUI NE SE RÉSOUT PAS : le pré-contrôle parle par l'adresse, en portant l'hôte", async () => {
    // 15.10.2026 — ce banc est né d'une phase F arrêtée. Le pré-contrôle de
    // `spielen.mjs` demandait le morceau d'entrée PAR NOM et rendait
    // « fetch failed » alors que `curl` sur la même adresse rendait 200 :
    // Chrome envoie `*.localhost` sur la machine elle-même, le résolveur que
    // node utilise connaît `localhost` et REFUSE ses sous-domaines. Mesuré dans
    // ce conteneur, donc ce n'est pas une affaire de Windows.
    expect(unterLocalhost("http://lauf4.staging.localhost:4609/x")).toBe(true);
    expect(unterLocalhost("http://localhost:4609/x")).toBe(false);
    expect(unterLocalhost("http://127.0.0.1:4609/x")).toBe(false);

    // ET LE DÉCLENCHEUR NE DÉPEND PAS DE LA FORME D'UNE ERREUR, parce que je ne
    // peux PAS mesurer sur la machine où la phase F se joue. On demande d'abord
    // au résolveur — le seul test qui ne dépende de rien d'autre :
    expect(await nameLoest("lauf4.staging.localhost")).toBe(false);
    expect(await nameLoest("localhost")).toBe(true);
    // et le second filet lit le code PARTOUT où node le range : sur l'erreur,
    // sur son `cause`, dans les `errors` d'un AggregateError quand plusieurs
    // adresses ont été essayées, et à deux étages. Ma première écriture ne lisait
    // que les deux premiers : sur un Windows qui rend un AggregateError, le repli
    // ne se serait pas déclenché et la phase F serait restée bloquée avec le même
    // message, le remède écrit juste à côté.
    expect(dnsFehlerCode({ code: "ENOTFOUND" })).toBe("ENOTFOUND");
    expect(dnsFehlerCode(new TypeError("fetch failed", { cause: { code: "EAI_AGAIN" } }))).toBe("EAI_AGAIN");
    expect(dnsFehlerCode(new AggregateError([{ code: "ECONNRESET" }, { code: "ENOTFOUND" }], "x"))).toBe("ENOTFOUND");
    expect(dnsFehlerCode({ cause: { cause: { code: "ENOTFOUND" } } })).toBe("ENOTFOUND");
    expect(dnsFehlerCode({ code: "ECONNREFUSED" })).toBe(null);
    expect(dnsFehlerCode(null)).toBe(null);
    // et une chaîne circulaire ne fait pas tourner le juge en rond
    const boucle = { code: "ECONNRESET" }; boucle.cause = boucle;
    expect(dnsFehlerCode(boucle)).toBe(null);

    const quelle = distBauen();
    const wurzel = mkdtempSync(join(tmpdir(), "lauf4-kopie-dns-"));
    try {
      const kopie = einfrieren({ von: quelle, nach: wurzel, erwartet: "index-B5qs7fIN.js", log: () => {} });
      const s = servieren({ kopie, port: 0, adressen: ["127.0.0.1"], log: () => {} });
      const port = await s.bereit;
      try {
        const base = `http://lauf4.staging.localhost:${port}`;
        // ① LA GARDE RESTE ENTIÈRE : l'adresse nue est refusée, parce qu'un
        // `localhost` nu brancherait l'app sur la PRODUCTION. Ce 421 n'est pas
        // un obstacle à contourner, c'est la raison pour laquelle on porte
        // l'en-tête `Host` au lieu de changer d'adresse.
        const nu = await ueberBoucle(`http://127.0.0.1:${port}/index.html`, {});
        expect(nu.status).toBe(421);
        // ② l'adresse AVEC l'hôte d'origine : le serveur voit le staging
        const porte = await ueberBoucle(`${base}/index.html`);
        expect(porte.status).toBe(200);
        expect(porte.ueberIp).toBe("127.0.0.1");
        expect(porte.body.toString("utf8")).toContain("index-B5qs7fIN.js");
        // ③ et le chemin complet du pré-contrôle marche sur le nom qui ne se
        // résout pas : c'est ce qui rouvre la phase F.
        const manifest = JSON.parse(readFileSync(join(kopie, MANIFEST), "utf8"));
        const v = await serviertePruefen({ basis: base, manifest, holen: holenMitFetch });
        expect(v.ok, v.grund).toBe(true);
        expect(v.grund).toMatch(/copie figée confirmée/);
      } finally { await s.schliessen(); }
    } finally { rmSync(quelle, { recursive: true, force: true }); rmSync(wurzel, { recursive: true, force: true }); }
  });

  it("⑥ le paquet du staging, téléchargé de proche en proche (cloud), entrée vérifiée", async () => {
    const quelle = distBauen();
    writeFileSync(join(quelle, "assets", "index-B5qs7fIN.js"), 'const m=["assets/chunk-1.js","assets/index-Ab.css"];import("./chunk-1.js");fetch("/sw.js");');
    writeFileSync(join(quelle, "sw.js"), "self.addEventListener('fetch',()=>{})");
    const ziel = mkdtempSync(join(tmpdir(), "lauf4-dl-"));
    const gefragt = [];
    const holenDoublure = async (url) => {
      const p = new URL(url).pathname;
      gefragt.push(p);
      const f = join(quelle, p === "/" ? "index.html" : p.slice(1));
      if (!existsSync(f)) return { status: 200, headers: { "content-type": "text/html" }, body: Buffer.from(INDEX) };   // le repli SPA du Worker
      const kopf = p === "/" ? { "content-type": "text/html", "content-security-policy": "default-src 'self'", "x-frame-options": "DENY", "strict-transport-security": "max-age=1" }
        : { "content-type": p.endsWith(".css") ? "text/css" : "text/javascript", "cache-control": "public, max-age=31536000, immutable" };
      return { status: 200, headers: kopf, body: readFileSync(f) };
    };
    try {
      await expect(paketHolen({ von: "http://localhost:4173", ziel, erwartet: "index-B5qs7fIN.js", holen: holenDoublure, log: () => {} })).rejects.toThrow(/refusé/);
      await expect(paketHolen({ von: "https://josan-app-staging.josan-cockpit.workers.dev", ziel, erwartet: "index-AUTRE.js", holen: holenDoublure, log: () => {} })).rejects.toThrow(/la coordination attend/);
      gefragt.length = 0;
      const r = await paketHolen({ von: "https://josan-app-staging.josan-cockpit.workers.dev", ziel, erwartet: "index-B5qs7fIN.js", holen: holenDoublure, log: () => {} });
      expect(r.eintritt).toBe("index-B5qs7fIN.js");
      for (const f of ["index.html", "assets/index-B5qs7fIN.js", "assets/chunk-1.js", "assets/index-Ab.css", "sw.js"]) expect(existsSync(join(ziel, f)), f).toBe(true);
      expect(r.fehlend).toEqual([]);
      const h = readFileSync(join(ziel, "_headers"), "utf8");
      expect(h).toMatch(/content-security-policy: default-src 'self'/);
      expect(h).toMatch(/Cache-Control: public/);
      expect(new Set(gefragt).size).toBe(gefragt.length);           // chaque fichier une fois
      expect(verweiseFinden('url(../fonts/x.woff2)', "/assets/a.css")).toEqual(["/fonts/x.woff2"]);
    } finally { rmSync(quelle, { recursive: true, force: true }); rmSync(ziel, { recursive: true, force: true }); }
  });

  it("⑦ ce qui est SERVI est confronté au manifeste, avant toute mesure", async () => {
    // `manifestPruefen` vérifie la copie SUR LE DISQUE, et ne dit rien de ce
    // qu'un serveur répond. Un Vite oublié sur le port, une copie d'avant ou
    // un serveur lancé depuis un autre arbre répondraient tout aussi bien, et
    // on signerait un vert sur l'app de quelqu'un d'autre. La fenêtre Plugin
    // l'a payé le 13.10 sur son terrain : 1 477 670 octets servis contre
    // 1 628 911 attendus, quatre marqueurs à zéro occurrence.
    const corps = Buffer.from("le vrai morceau d'entree");
    const sha = createHash("sha256").update(corps).digest("hex");
    const manifest = { eintritt: "index-abc.js", dateien: { "assets/index-abc.js": sha } };
    const basis = "http://lauf4.staging.localhost:4609";
    const gefragt = [];
    const holen = (body, status = 200) => async (url) => { gefragt.push(url); return { status, headers: {}, body }; };

    const bon = await serviertePruefen({ basis, manifest, holen: holen(corps) });
    expect(bon.ok).toBe(true);
    // LA BARRE HAUTE DU VÉRIFICATEUR : le NOM du morceau d'entrée, relevé sur
    // ce qui est SERVI. Un autre build le dit avant tout contenu, et le refus
    // nomme les deux noms plutôt que de laisser croire à un serveur cassé.
    const avecIndex = (nom, body) => async (u) => (u.endsWith("/index.html")
      ? { status: 200, headers: {}, body: Buffer.from(`<script type="module" src="/assets/${nom}"></script>`) }
      : { status: 200, headers: {}, body });
    const meme = await serviertePruefen({ basis, manifest, holen: avecIndex("index-abc.js", corps) });
    expect(meme.ok).toBe(true);
    const autre = await serviertePruefen({ basis, manifest, holen: avecIndex("index-ZZZ.js", corps) });
    expect(autre.ok).toBe(false);
    expect(autre.serviert).toBe("index-ZZZ.js");
    expect(autre.grund).toMatch(/UN AUTRE BUILD EST SERVI.*index-ZZZ\.js.*index-abc\.js/s);
    expect(autre.grund).toMatch(/le nom porte l'empreinte du contenu/i);
    expect(bon.erhalten).toBe(sha);
    // les DEUX barres : l'index pour le NOM du morceau d'entrée (l'identité du
    // build), puis le morceau lui-même pour son CONTENU (aucun octet d'écart)
    expect(gefragt).toEqual([`${basis}/index.html`, `${basis}/assets/index-abc.js`]);

    // un autre arbre répond : on refuse, et on dit les deux empreintes
    const faux = await serviertePruefen({ basis, manifest, holen: holen(Buffer.from("un autre arbre")) });
    expect(faux.ok).toBe(false);
    expect(faux.grund).toContain("CE QUI EST SERVI N'EST PAS LA COPIE FIGÉE");
    expect(faux.grund).toContain(sha.slice(0, 16));
    expect(faux.erhalten).not.toBe(sha);

    // rien ne répond, ou pas 200 : refus nommé aussi
    expect((await serviertePruefen({ basis, manifest, holen: holen(Buffer.alloc(0), 404) })).grund).toMatch(/répond 404/);
    expect((await serviertePruefen({ basis, manifest, holen: async () => { throw new Error("ECONNREFUSED"); } })).grund).toMatch(/ne se charge pas.*ECONNREFUSED/s);

    // un manifeste qui ne nomme pas son entrée, ou sans son sha : on le DIT
    expect((await serviertePruefen({ basis, manifest: {} })).grund).toMatch(/ne nomme pas son morceau d'entrée/);
    expect((await serviertePruefen({ basis, manifest: { eintritt: "x.js" } })).grund).toMatch(/ne porte pas le sha256/);
  });

  it("⑧ la copie figée dit DE QUEL ARBRE elle sort, et n'invente pas un hash", () => {
    // Demandé par la coordination le 13.10 : la séance de la porte 3 avait
    // tourné sur un arbre d'un cran en arrière du socle. Sans conséquence
    // cette fois, mais l'écart grandit train après train, et une séance qui ne
    // nomme pas l'arbre servi ne se vérifie pas. Le manifeste portait la
    // source et l'heure du gel, pas le commit.
    const h = baumHash(() => "abc123\n");
    expect(h).toMatchObject({ commit: "abc123" });
    expect(typeof h.schmutzig).toBe("boolean");
    // un arbre sale au moment du gel est DIT, parce que la copie ne vaut alors
    // pas exactement ce commit
    const sale = baumHash((cmd) => (cmd[0] === "rev-parse" ? "def456\n" : " M src/x.js\n"));
    expect(sale).toEqual({ commit: "def456", schmutzig: true });
    // HORS D'UN DÉPÔT, on rend null : « inconnu » est une information, un hash
    // inventé n'en est pas une
    expect(baumHash(() => { throw new Error("not a git repository"); })).toBe(null);
    // et sur l'arbre d'ici, le vrai commit sort
    const vrai = baumHash();
    expect(vrai === null || /^[0-9a-f]{40}$/.test(vrai.commit)).toBe(true);
  });
});
