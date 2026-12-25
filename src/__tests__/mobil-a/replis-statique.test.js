// ============================================================
//  MOBIL-A (30.11.2026) · P1?-a et 100vh — LES REPLIS SONT LÀ (banc statique, sans navigateur).
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  Le but : l'app reste utilisable sur iOS 15 (iPhone 6s, 7, SE 1). ROUGE sur la base (m3/hf-1130 @ec1f65c688) :
//   ① aucun repli des feuilles (src/lib/altSafariStil.js absent, rien dans main.jsx) ;
//   ② 100vh sans repli dvh : styles.js (.app-bg, .login, .shell, .maapp), team.js (dialog, device, embed ×2),
//      planungNachVertragStil.js, refonte/kopf.js.
//  Ce banc juge aussi la réécriture elle-même sur TOUTES les feuilles de l'app (la feuille de l'app, chaque gabarit
//  exporté de src/styles, chaque .css de src) : après elle, il ne reste ni color-mix(), ni overflow:clip (hors
//  html/body, voulu), ni liste de sélecteurs où un :has() ferait tomber ses voisins, ni @container.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SRC = path.join(WURZEL, "src");
const lies = (rel) => fs.readFileSync(path.join(WURZEL, rel), "utf8");
const MODUL = path.join(SRC, "lib/altSafariStil.js");
const lade = async () => import(pathToFileURL(MODUL).href);
const ALT = { colorMix: false, clip: false, has: false, container: false, lightDark: false };

function dateien(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") dateien(p, out); }
    else if (/\.(js|jsx|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

describe("MOBIL-A · ① le repli des feuilles est posé au démarrage", () => {
  it("src/lib/altSafariStil.js existe et main.jsx l'importe juste après kompat.js et la garde de la place", () => {
    expect(fs.existsSync(MODUL), "src/lib/altSafariStil.js").toBe(true);
    const imports = [...lies("src/main.jsx").matchAll(/^\s*import\s+[^;]*?["']([^"']+)["']|import\s+["']([^"']+)["']/gm)].map((m) => m[1] || m[2]);
    expect(imports[0]).toBe("./lib/kompat.js");
    // 25.12 : la garde de la place sur l'appareil vient entre les deux, avant tout module qui range quelque chose. Elle ne pose aucune feuille, son fichier non plus.
    expect(imports[1]).toBe("./lib/platzStart1225.js");
    expect([...lies("src/lib/platzStart1225.js").matchAll(/^\s*import\s+[^;]*?["']([^"']+)["']/gm)].map((m) => m[1])).toEqual(["./platzAufGeraet1225.js"]);
    for (const f of ["src/lib/platzStart1225.js", "src/lib/platzAufGeraet1225.js"]) expect(lies(f), f).not.toMatch(/createElement|insertRule|styleSheets/);
    expect(imports[2]).toBe("./lib/altSafariStil.js");
    // 23.12 : appRuht.js vient juste après, il doit être là avant react-dom. Il ne prend que « scheduler » et ne pose aucune feuille.
    expect(imports[3]).toBe("./lib/appRuht.js");
    expect([...lies("src/lib/appRuht.js").matchAll(/^\s*import\s+[^;]*?["']([^"']+)["']/gm)].map((m) => m[1])).toEqual(["scheduler"]);
    expect(lies("src/lib/appRuht.js")).not.toMatch(/createElement|insertRule|styleSheets/);
  });
  it("un navigateur récent ne déclenche rien ; un iOS 15 déclenche la réécriture", async () => {
    if (!fs.existsSync(MODUL)) throw new Error("altSafariStil.js absent");
    const { brauchtUmbau, merkmale } = await lade();
    expect(merkmale(null)).toBeNull();
    expect(brauchtUmbau({ colorMix: true, clip: true, has: true, container: true, lightDark: true })).toBe(false);
    expect(brauchtUmbau({ colorMix: true, clip: true, has: true, container: true, lightDark: false })).toBe(false);
    expect(brauchtUmbau({ colorMix: false, clip: false, has: true, container: false, lightDark: false })).toBe(true);
    const ios15 = { CSS: { supports: (a, b) => (b === undefined ? false : !/color-mix|light-dark/.test(b) && b !== "clip" && b !== "inline-size") } };
    expect(brauchtUmbau(merkmale(ios15))).toBe(true);
  });
});

describe("MOBIL-A · ① aucune exception au démarrage (relecture : le module est en tête de main.jsx)", () => {
  it("l'appel du module est sous try/catch ; un navigateur hostile (vieux, DOM qui jette) n'empêche pas l'import", async () => {
    const roh = lies("src/lib/altSafariStil.js");
    expect(roh).toMatch(/\ntry \{ installieren\(\); \} catch/);
    expect(/^installieren\(\);/m.test(roh), "appel nu de installieren()").toBe(false);
    const vorher = globalThis.window;
    globalThis.window = {
      CSS: { supports: () => false },
      document: { get documentElement() { throw new Error("feindlich"); } },
      MutationObserver: function () { throw new Error("feindlich"); },
      location: { href: "http://127.0.0.1/", origin: "http://127.0.0.1" },
    };
    try {
      await expect(import(pathToFileURL(MODUL).href + "?feindlich=" + Date.now())).resolves.toBeTruthy();
    } finally {
      if (vorher === undefined) delete globalThis.window; else globalThis.window = vorher;
    }
  });
});

describe("MOBIL-A · ① la réécriture, au cas par cas", () => {
  it("color-mix : calculé quand les deux couleurs se lisent ; une var dominante reste ; une var légère part au profit de l'autre", async () => {
    if (!fs.existsSync(MODUL)) throw new Error("altSafariStil.js absent");
    const { umbauen } = await lade();
    expect(umbauen(".a{color:color-mix(in srgb,#ff0000 50%,#0000ff)}", ALT)).toBe(".a{color:rgba(128,0,128,1)}");
    expect(umbauen(".a{background:color-mix(in srgb,#000 10%,transparent)}", ALT)).toBe(".a{background:rgba(0,0,0,0.1)}");
    expect(umbauen(".a{color:color-mix(in srgb,var(--tinte) 70%,transparent)}", ALT)).toBe(".a{color:var(--tinte)}");
    expect(umbauen(".a{background:color-mix(in srgb,var(--akzent) 14%,#ffffff)}", ALT)).toBe(".a{background:rgba(255,255,255,1)}");
    expect(umbauen(".a{background:color-mix(in srgb,var(--akzent) 14%,#ffffff)}", ALT, { varWert: () => "#000000" })).toBe(".a{background:rgba(219,219,219,1)}");
    // la valeur vue plus haut dans la feuille (hors thème sombre) sert au calcul
    expect(umbauen(".m{--k:#ffffff}.d[data-theme=dark] .m{--q:#000}.i{color:color-mix(in srgb,var(--k) 35%,transparent)}", ALT)).toBe(".m{--k:#ffffff}.d[data-theme=dark] .m{--q:#000}.i{color:rgba(255,255,255,0.35)}");
    // une var qui change de thème et domine reste ; une var illisible devant « transparent » : un texte la garde, un fond la perd
    expect(umbauen(".m{--f:#fff}[data-theme=dark] .m{--f:#1B222D}.i{background:color-mix(in srgb,#00f 14%,var(--f))}", ALT)).toBe(".m{--f:#fff}[data-theme=dark] .m{--f:#1B222D}.i{background:var(--f)}");
    expect(umbauen(".i{color:color-mix(in srgb,var(--x) 35%,transparent);background:color-mix(in srgb,var(--x) 35%,transparent)}", ALT)).toBe(".i{color:var(--x);background:rgba(0,0,0,0)}");
    expect(umbauen(".a{color:color-mix(in srgb,var(--h) 45%,var(--tinte))}", ALT)).toBe(".a{color:var(--tinte)}");
    expect(umbauen(".a{color:color-mix(in oklab,color-mix(in srgb,#000 50%,#fff) 50%,#fff)}", ALT)).toBe(".a{color:rgba(192,192,192,1)}");
    expect(umbauen(".a{box-shadow:0 0 0 1px color-mix(in srgb,#000 10%,transparent),inset 0 1px 0 #fff}", ALT)).toBe(".a{box-shadow:0 0 0 1px rgba(0,0,0,0.1),inset 0 1px 0 #fff}");
    expect(umbauen(".a{--mx-gold:color-mix(in srgb,var(--akzent) 80%,#000)}", ALT)).toBe(".a{--mx-gold:var(--akzent)}");
  });
  it(":has() ne fait plus tomber ses voisins ; @supports garde sa condition ; overflow:clip → hidden (html/body : laissé)", async () => {
    if (!fs.existsSync(MODUL)) throw new Error("altSafariStil.js absent");
    const { umbauen } = await lade();
    expect(umbauen(".a,.b:has(.c),.d{x:y}", ALT)).toBe(".a,.d{x:y}");
    expect(umbauen(".b:has(.c){x:y}", ALT)).toBe("");
    expect(umbauen("@supports not selector(:has(a)){.e{x:y}}", ALT)).toBe("@supports not selector(:has(a)){.e{x:y}}");
    expect(umbauen("@media (max-width:600px){.a,.b:has(c){overflow-x:clip}}", ALT)).toBe("@media (max-width:600px){.a{overflow-x:hidden}}");
    expect(umbauen("html{overflow-x:hidden}body{overflow-x:clip}", ALT)).toBe("html{overflow-x:hidden}body{overflow-x:clip}");
    expect(umbauen("html[data-v] body,.shell{overflow-x:clip}", ALT)).toBe("html[data-v] body{overflow-x:clip}.shell{overflow-x:hidden}");
    expect(umbauen(".a{text-overflow:clip;overflow:clip}", ALT)).toBe(".a{text-overflow:clip;overflow:hidden}");
  });
  it("@container : max-width → @media (sûr : le conteneur n'est pas plus large que l'écran) ; min-width laissé de côté", async () => {
    if (!fs.existsSync(MODUL)) throw new Error("altSafariStil.js absent");
    const { umbauen } = await lade();
    expect(umbauen("@container kitab (max-width:839px){.a{b:c}}", ALT)).toBe("@media (max-width:839px){.a{b:c}}");
    expect(umbauen("@container tbmo (width < 520px){.a{b:c}}", ALT)).toBe("@media (max-width:519.98px){.a{b:c}}");
    expect(umbauen("@container qmu (min-width:640px){.a{b:c}}", ALT)).toBe("");
    expect(umbauen("@container komm (min-width:721px) and (max-width:900px){.a{b:c}}", ALT)).toBe("");
  });
  it("un navigateur qui sait tout : la feuille n'est pas touchée", async () => {
    if (!fs.existsSync(MODUL)) throw new Error("altSafariStil.js absent");
    const { umbauen } = await lade();
    const t = "/* x */.a,.b:has(c){color:color-mix(in srgb,red 50%,blue);overflow:clip}@container q (max-width:9px){.c{d:e}}";
    expect(umbauen(t, null)).toBe(t);
  });
});

describe("MOBIL-A · ① la réécriture sur TOUTES les feuilles de l'app", () => {
  it("après elle : 0 color-mix, 0 overflow:clip (hors html/body), 0 :has() mêlé à des voisins, 0 @container ; accolades justes", async () => {
    if (!fs.existsSync(MODUL)) throw new Error("altSafariStil.js absent");
    const { umbauen } = await lade();
    const feuilles = [];
    const { css } = await import(pathToFileURL(path.join(SRC, "styles.js")).href);
    feuilles.push(["styles.js (feuille de l'app)", css]);
    for (const f of dateien(path.join(SRC, "styles"))) {
      if (!f.endsWith(".js")) continue;
      const mod = await import(pathToFileURL(f).href);
      for (const [k, v] of Object.entries(mod)) if (typeof v === "string" && /[{}]/.test(v) && /:/.test(v)) feuilles.push([path.relative(SRC, f) + " · " + k, v]);
    }
    for (const f of dateien(SRC)) if (f.endsWith(".css")) feuilles.push([path.relative(SRC, f), fs.readFileSync(f, "utf8")]);
    expect(feuilles.length, "témoin : des feuilles").toBeGreaterThan(40);
    const fehler = [];
    let vorher = 0;
    for (const [name, text] of feuilles) {
      vorher += (text.match(/color-mix\(/gi) || []).length;
      const o = umbauen(text, ALT);
      const zaehl = (re) => (o.match(re) || []).length;
      if (zaehl(/color-mix\(/gi)) fehler.push(`${name} : color-mix ×${zaehl(/color-mix\(/gi)}`);
      if (zaehl(/@container/gi)) fehler.push(`${name} : @container`);
      for (const m of o.matchAll(/([^{};]*)\{([^{}]*)\}/g)) {
        const sel = m[1].trim(), decl = m[2];
        if (sel.startsWith("@")) continue;
        const liste = sel.split(/,(?![^(]*\))/);
        if (liste.length > 1 && liste.some((x) => /:has\(/i.test(x)) && liste.some((x) => !/:has\(/i.test(x))) fehler.push(`${name} : :has mêlé « ${sel.slice(0, 80)} »`);
        if (/(^|[^-])overflow(-[xy])?\s*:[^;]*\bclip\b/i.test(decl) && !liste.every((x) => /(^|[\s>])(html|body)(\[[^\]]*\])?\s*$/i.test(x.trim()))) fehler.push(`${name} : overflow:clip « ${sel.slice(0, 80)} »`);
      }
      const ohneKom = text.replace(/\/\*[\s\S]*?\*\//g, "");
      const bal = (s) => [...s].reduce((a, ch) => a + (ch === "{") - (ch === "}"), 0);
      if (bal(o) !== bal(ohneKom)) fehler.push(`${name} : accolades ${bal(ohneKom)} → ${bal(o)}`);
    }
    expect(vorher, "témoin : la base porte bien des color-mix").toBeGreaterThan(1500);
    expect(fehler.slice(0, 20)).toEqual([]);
  }, 120000);
});

describe("MOBIL-A · ② 100vh : chaque hauteur au viewport a son repli dvh juste après", () => {
  it("dans toutes les feuilles de src (JS et .css), hors fichiers de comportement .jsx (feuilles du bas : hors lot)", () => {
    const ohne = [];
    for (const f of dateien(SRC)) {
      if (f.endsWith(".jsx")) continue;
      const roh = fs.readFileSync(f, "utf8");
      if (roh.indexOf("100vh") < 0) continue;
      const t = roh.replace(/\/\*[\s\S]*?\*\//g, (k) => k.replace(/[^\n]/g, " "));   // les commentaires ne comptent pas (lignes gardées)
      for (const m of t.matchAll(/((?:min-|max-)?height)\s*:\s*([^;{}`"]*\b100vh\b[^;{}`"]*)(?:;|(?=[}`"]))/g)) {
        const danach = t.slice(m.index + m[0].length, m.index + m[0].length + 160);
        const twin = new RegExp("^\\s*" + m[1] + "\\s*:\\s*[^;{}]*\\b100[ds]vh\\b");
        const zeile = t.slice(0, m.index).split("\n").length;
        // les commentaires qui citent la règle ne comptent pas
        const vorZeile = t.slice(t.lastIndexOf("\n", m.index) + 1, m.index);
        if (/^\s*(\/\/|\*|\/\*)/.test(vorZeile)) continue;
        if (!twin.test(danach)) ohne.push(`${path.relative(SRC, f)}:${zeile} ${m[1]}:${m[2].trim()}`);
      }
    }
    expect(ohne).toEqual([]);
  });
  it("les dix emplacements du diagnostic portent leur repli", () => {
    const fall = [
      ["src/styles.js", ".app-bg{min-height:100vh;min-height:100dvh;"],
      ["src/styles.js", ".login{min-height:100vh;min-height:100dvh;"],
      ["src/styles.js", "min-height:100vh;min-height:100dvh}"],
      ["src/styles.js", ".maapp{max-width:520px;margin:0 auto;min-height:100vh;min-height:100dvh;"],
      ["src/styles/team.js", "max-height:calc(100vh - var(--sp-6));max-height:calc(100dvh - var(--sp-6));"],
      ["src/styles/team.js", "height:min(852px,calc(100vh - 150px));height:min(852px,calc(100dvh - 150px));"],
      ["src/styles/team.js", ".teamapp .embed .shell{height:100vh;height:100dvh}"],
      ["src/styles/team.js", ".embed .device{width:100%;height:100vh;height:100dvh;"],
      ["src/modules/stammdaten/planungNachVertragStil.js", "max-height:calc(100vh - 2rem);max-height:calc(100dvh - 2rem);"],
      ["src/styles/refonte/kopf.js", "max-height:calc(100dvh - 8rem + var(--tap) + var(--sp-3) - var(--rf-kopf-unten))}"],
    ];
    for (const [f, t] of fall) expect(lies(f).includes(t), `${f} : « ${t} »`).toBe(true);
  });
});

describe("MOBIL-A · ② overflow:clip critique : un hidden avant, dans la même règle", () => {
  it(".content coupe en clip avec hidden avant ; body garde clip seul (html porte hidden : le viewport ne défile pas en travers)", () => {
    const s = lies("src/styles.js");
    const content = [...s.matchAll(/\.content\{[^}]*overflow-x:clip[^}]*\}/g)].map((m) => m[0]);
    expect(content.length).toBeGreaterThan(0);
    for (const r of content) expect(r, r.slice(0, 80)).toMatch(/overflow-x:hidden;overflow-x:clip/);
    expect(s).toMatch(/html\{max-width:100vw;overflow-x:hidden;/);
    expect(s).toMatch(/body\{max-width:100vw;overflow-x:clip;/);
  });
});
