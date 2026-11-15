// ============================================================
//  M1.ba-14 · 12.11.2026 — src/supabase.js : HORS DE L'HÔTE DE PRODUCTION, AUCUN REPLI VERS LA PROD (ordre de M2).
//
//  Avant : `umgebungVonHost` (lib/umgebung.js) range tout hôte inconnu — localhost, `vite preview`, un hôte de passage,
//  un monde « lokal » / « test » du .env — dans « produktion », et `WELTEN[UMGEBUNG] || WELTEN.produktion` y ajoute
//  le repli de tout monde inconnu : le client se créait sur l'adresse de PRODUCTION, sans un mot.
//  Après (src/supabase.js, `keinRueckfallAufProduktion`, appelée l.53 AVANT createClient) : le monde de production
//  ne se crée que sur josan-cockpit.de / www., dans la coque native (Capacitor, `isNativePlatform()` SEUL — jamais le
//  nom d'hôte), ou sur une adresse MORTE (bancs). Partout ailleurs l'app refuse de démarrer, et l'écran de démarrage
//  (#boot0) le DIT. Un monde que WELTEN ne connaît pas refuse aussi.
//
//  DÉTERMINISTE (M1, 12.11) : aucun chargement du graphe de supabase.js (des centaines de modules, 60 s sous 4 workers),
//  aucune attente, aucun réseau. Le banc lit le TEXTE livré des deux fonctions dans src/supabase.js et les exécute
//  telles quelles, avec le vrai HOSTS_PRODUKTION ; le câblage (l'appel l.53, avant createClient, au niveau du module)
//  se vérifie sur le source. Sans le correctif, les fonctions n'existent pas : le banc est rouge.
//  Adresses FICTIVES. Aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { HOSTS_PRODUKTION } from "../../lib/umgebung.js";

const SRC = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
const ZEILEN = SRC.split("\n");

/** Le texte d'une déclaration `function name(…) { … }` du source, accolades comptées hors chaînes et hors commentaires. */
function funktionText(name) {
  const i = SRC.indexOf(`function ${name}(`);
  if (i < 0) return null;
  let tiefe = 0, quote = null;
  for (let j = SRC.indexOf("{", i); j < SRC.length; j++) {
    const c = SRC[j];
    if (quote) { if (c === "\\") { j++; continue; } if (c === quote) quote = null; continue; }
    if (c === "/" && SRC[j + 1] === "*") { j = SRC.indexOf("*/", j + 2) + 1; continue; }   // un commentaire : ses apostrophes ne sont pas des chaînes
    if (c === "/" && SRC[j + 1] === "/") { j = SRC.indexOf("\n", j); continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "{") tiefe++;
    else if (c === "}" && --tiefe === 0) return SRC.slice(i, j + 1);
  }
  return null;
}
const PRUEFER = funktionText("keinRueckfallAufProduktion");
const SCHIRM = funktionText("startSchirmSagt");
/** Les deux fonctions LIVRÉES, exécutées avec un `document` donné (l'écran de démarrage) et le vrai HOSTS_PRODUKTION. */
const laden = (document = undefined) =>
  new Function("HOSTS_PRODUKTION", "document", `${SCHIRM}\n${PRUEFER}\nreturn keinRueckfallAufProduktion;`)(HOSTS_PRODUKTION, document);

const FIKTIV = "https://projekt-fiktiv-ohne-daten.supabase.co";
const WELTEN = (prod = FIKTIV, staging = "") => ({ produktion: { url: prod, key: "k" }, staging: { url: staging, key: staging ? "k" : "" } });
const NATIV = { isNativePlatform: () => true }, WEB = { isNativePlatform: () => false };
/** Rend null si l'app démarre, sinon le message du refus. */
const pruefen = (umgebung, host, { welten = WELTEN(), cap = null, document } = {}) => {
  try { laden(document)(umgebung, welten, host, cap); return null; } catch (e) { return String(e && e.message); }
};

/** Un #boot0 minimal (index.html). */
function startSchirm() {
  const el = () => ({ attr: {}, kinder: [], textContent: "", setAttribute(k, v) { this.attr[k] = String(v); }, appendChild(c) { this.kinder.push(c); return c; },
    querySelector(sel) { const m = /data-anker='([^']+)'/.exec(sel); const passt = (c) => (m ? c.attr["data-anker"] === m[1] : sel === ".b0c" && c.attr.class === "b0c");
      const such = (n) => { for (const c of n.kinder) { if (passt(c)) return c; const t = such(c); if (t) return t; } return null; }; return such(this); } });
  const boot = el(); const b0c = el(); b0c.setAttribute("class", "b0c"); boot.appendChild(b0c);
  const text = (n) => [n.textContent, ...n.kinder.map(text)].join(" ");
  return { document: { getElementById: (id) => (id === "boot0" ? boot : null), createElement: el }, boot, text: () => text(boot) };
}

describe("supabase.js · le câblage (source livré)", () => {
  it("les deux fonctions existent, au niveau du module, sur la DERNIÈRE ligne (aucune ligne citée ne bouge) ; 1189 lignes", () => {
    expect(PRUEFER, "keinRueckfallAufProduktion manque").not.toBe(null);
    expect(SCHIRM, "startSchirmSagt manque").not.toBe(null);
    // c7ae837361 (R3, L-REFUS-9 « ecrire:direkt_part ») a écrit 33 lignes APRÈS la l.1189 : la ligne
    // des deux fonctions n'a pas bougé (l.1189, mot pour mot), elle n'est plus la dernière. Le banc
    // pèse ce qu'il a toujours pesé : la ligne citée reste à sa place, et ce qui suit est ce bloc-là.
    const letzte = ZEILEN[1188];
    expect(letzte).toContain("function keinRueckfallAufProduktion(");
    expect(letzte).toContain("function startSchirmSagt(");
    expect(ZEILEN[1189], "après la l.1189 : le bloc L-REFUS-9 (c7ae837361), rien d'autre").toMatch(/^\/\/ L-REFUS-9 · ba04-7/);
  });
  it("l.53 : l'appel suit le calcul de UMGEBUNG, AVANT `const welt` et AVANT createClient ; l'import d'umgebungVonHost reste mot pour mot", () => {
    expect(ZEILEN[52]).toMatch(/^\s*\{ dev: .*\}\); keinRueckfallAufProduktion\(UMGEBUNG, WELTEN, typeof location !== "undefined" \? location\.hostname : "", typeof window !== "undefined" \? window\.Capacitor : null\);/);
    const appel = SRC.indexOf("keinRueckfallAufProduktion(UMGEBUNG");
    expect(appel).toBeGreaterThan(SRC.indexOf("export const UMGEBUNG = umgebungVonHost("));
    expect(appel).toBeLessThan(SRC.indexOf("const welt = WELTEN[UMGEBUNG]"));
    expect(appel).toBeLessThan(SRC.indexOf("createClient(welt.url"));
    expect(SRC).toMatch(/import \{ umgebungVonHost \} from "\.\/lib\/umgebung\.js"; import \{ HOSTS_PRODUKTION \} from "\.\/lib\/umgebung\.js";/);
  });
});

describe("supabase.js · hors de l'hôte de production, aucun repli vers la production", () => {
  for (const host of ["localhost", "example.org", "127.0.0.1", ""]) {
    it(`hôte « ${host || "(aucun)"} » + adresse de production : refus, et il le dit`, () => {
      const m = pruefen("produktion", host);
      expect(m).toMatch(/kein Rückfall auf die Produktion/);
      expect(m).toMatch(/josan-cockpit\.de/);
    });
  }
  it("localhost SANS le signal natif (vite local, Capacitor absent, Capacitor WEB) : refus — l'hôte seul ne vaut jamais natif", () => {
    for (const cap of [null, undefined, {}, WEB, { isNativePlatform: () => { throw new Error("x"); } }]) expect(pruefen("produktion", "localhost", { cap })).toMatch(/kein Rückfall/);
  });
  it("l'hôte de production (josan-cockpit.de, www., casse et espaces) : démarre ; un hôte qui l'imite : refus", () => {
    for (const h of ["josan-cockpit.de", "www.josan-cockpit.de", " JOSAN-COCKPIT.DE "]) expect(pruefen("produktion", h)).toBe(null);
    expect(pruefen("produktion", "josan-cockpit.de.example.org")).toMatch(/kein Rückfall/);
  });
  it("la coque native (Capacitor, isNativePlatform() = true) : démarre, quel que soit l'hôte", () => {
    expect(pruefen("produktion", "localhost", { cap: NATIV })).toBe(null);
  });
  it("une adresse MORTE (les bancs) : démarre partout ; une adresse vide ou illisible : refus", () => {
    for (const tot of ["http://127.0.0.1:9", "http://localhost:54321", "https://bank.supabase.co", "https://x.invalid", "https://x.test", "http://a.localhost"]) {
      expect(pruefen("produktion", "localhost", { welten: WELTEN(tot) })).toBe(null);
    }
    for (const leer of ["", "pas une adresse"]) expect(pruefen("produktion", "example.org", { welten: WELTEN(leer) })).toMatch(/kein Rückfall/);
  });
  it("le staging n'est pas jugé ici (sa garde existante, l.56, reste celle d'avant) ; un monde inconnu refuse", () => {
    expect(pruefen("staging", "josan-app-staging.josan-cockpit.workers.dev", { welten: WELTEN(FIKTIV, "https://bank.supabase.co") })).toBe(null);
    for (const w of ["lokal", "test", "dev", ""]) expect(pruefen(w, "localhost")).toMatch(/Unbekannte Umgebung — kein Rückfall/);
  });
});

describe("supabase.js · ce que VOIT l'utilisateur au refus", () => {
  it("l'écran de démarrage dit « Die App startet hier nicht » + la raison, sous l'ancre de boot-wache (pas son faux motif)", () => {
    const sch = startSchirm();
    expect(pruefen("produktion", "example.org", { document: sch.document })).toMatch(/kein Rückfall/);
    const box = sch.boot.querySelector("[data-anker='boot.wache']");
    expect(box, "un encart sous #boot0").not.toBe(null);
    expect(box.attr.role).toBe("alert"); expect(box.attr["data-grund"]).toBe("umgebung");
    expect(sch.text()).toContain("Die App startet hier nicht");
    expect(sch.text()).toContain("nur von josan-cockpit.de / www.josan-cockpit.de aus erreichbar");
    expect(sch.text()).not.toContain("Server nicht erreichbar");
  });
  it("un monde inconnu le dit aussi ; une ancre déjà posée n'est pas doublée ; sans écran (ou un écran qui casse), le refus part quand même", () => {
    const sch = startSchirm();
    pruefen("lokal", "localhost", { document: sch.document });
    expect(sch.text()).toContain("Unbekannte Umgebung");
    pruefen("produktion", "example.org", { document: sch.document });
    expect(sch.boot.kinder[0].kinder.filter((k) => k.attr["data-anker"] === "boot.wache")).toHaveLength(1);
    expect(pruefen("produktion", "example.org", { document: undefined })).toMatch(/kein Rückfall/);
    expect(pruefen("produktion", "example.org", { document: { getElementById: () => { throw new Error("x"); } } })).toMatch(/kein Rückfall/);
  });
  it("sur l'hôte de production : rien n'est écrit sur l'écran de démarrage", () => {
    const sch = startSchirm();
    expect(pruefen("produktion", "josan-cockpit.de", { document: sch.document })).toBe(null);
    expect(sch.boot.querySelector("[data-anker='boot.wache']")).toBe(null);
  });
});
