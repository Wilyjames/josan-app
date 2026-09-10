// ============================================================
//  03.09.2026 (soir) · COULOIR app-jsx — TROIS RÉPARATIONS DANS `App.jsx`,
//  CHACUNE AVEC SA PREUVE JOUÉE (jamais un verdict lu).
//
//  ① K-1728 — L'ÉCHÉANCE NE SONNAIT QUE SI QUELQU'UN OUVRAIT LA VERWALTUNG.
//     Mesuré par `messung-k1728-ablaufmelden-nicht-am-boot` : après le boot
//     seul, deux échéances vivaient dans le magasin et ZÉRO cloche
//     `dok-ablauf:*` était partie ; la porte du magasin, elle, sonnait dès
//     qu'on l'appelait. `verwaltung/repository.js` l. 932 nommait lui-même le
//     manque : « le vrai déclencheur est au boot (App.jsx), qui ne
//     m'appartient pas ». Il appartient à ce couloir : il est branché.
//     PREUVE : `ablaufAmBootMelden` — la fonction que l'effet de démarrage
//     appelle, pas une copie — est IMPORTÉE de `legacy/App.jsx` et JOUÉE sur
//     le magasin en mémoire.
//
//  ② K-1729 (moitié `App.jsx`) — `rechteSetzen` montrait le motif de refus
//     BRUT : en langue fr, « Mindestens eine Rolle wählen — … » alors que le
//     catalogue traduit déjà la tête de phrase. Branchement manquant, pas
//     traduction absente.
//
//  ③ K-1691 — la cascade de suppression d'une Baustelle affichait le nom
//     d'une CLEF TECHNIQUE quand une écriture entrait en collision
//     (« Kollision: state:lohn », capturé à l'écran le 03.09,
//     R08-C77-KOLLISION-ODER-REFUS.json). La phrase humaine existe depuis
//     toujours dans `storage.js` (`schreibFehlerText` → `KOLLISION_MELDUNG`)
//     et le reste de l'app l'utilise déjà. PREUVE : la collision est produite
//     par le VRAI `sSet` au-dessus d'un magasin d'équipe qui refuse sur
//     version périmée — l'objet d'erreur est celui de l'app, pas une fiction.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

// LE POINT UNIQUE D'AFFICHAGE des toasts, copié à l'identique d'`App.jsx`
// (`<div className={"toast "+t.type}>{t.msg}</div>`) — la même div que le
// mesureur K-1729 a utilisée pour constater le rouge.
const ToastDiv = ({ t }) => createElement("div", { className: "toast " + t.type }, t.msg);
const rendu = (msg, type = "err") => renderToStaticMarkup(createElement(ToastDiv, { t: { msg, type } }));

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

// ------------------------------------------------------------
//  ① K-1728 — LE BOOT SONNE.
// ------------------------------------------------------------
describe("K-1728 réparé — le déclencheur d'échéance est AU BOOT (App.jsx)", () => {
  beforeEach(() => {
    // `src/supabase.js` touche `window` au chargement : sans ce stub,
    // `App.jsx` ne s'importe pas du tout (voir agenten-app-q21…).
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("la porte du boot, importée d'App.jsx, fait sonner les échéances que le semis démo pose — et une seule fois par palier", async () => {
    const { MEM, setDemo } = await import("../lib/storage.js");
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    const { seedeDemoVerwaltung } = await import("../modules/verwaltung/repository.js");
    const { notificationsRepository } = await import("../modules/notifications/repository.js");
    // LA fonction que l'effet de démarrage appelle — importée du fichier livré.
    const { ablaufAmBootMelden } = await import("../legacy/App.jsx");
    expect(typeof ablaufAmBootMelden, "App.jsx exporte bien la porte du boot").toBe("function");

    const now = new Date("2026-09-03T08:00:00");
    const VERW = { art: "dispo", drole: "verwaltung" };
    const glocken = async () => (await notificationsRepository.list(VERW))
      .filter((m) => String(m.id || "").startsWith("dok-ablauf:"));

    seedeDemoVerwaltung(now);                    // exactement l'appel du boot
    expect((await glocken()).length, "avant l'appel : le magasin des cloches est vide").toBe(0);

    // Les Mitarbeiter que le semis démo connaît par id (repository.js l. 1446).
    const MA = [
      { id: "daniel-hebinger", name: "Daniel Hebinger" },
      { id: "franck-nami", name: "Franck Nami" },
      { id: "teddy-noumsi", name: "Teddy Noumsi" },
      { id: "mesut-akbas", name: "Mesut Akbas" },
      { id: "bertan-bogazkaya", name: "Bertan Bogazkaya" },
    ];
    const r = await ablaufAmBootMelden({ mitarbeiter: MA }, now);
    expect(r.gesendet, "K-1728 réparé : le boot seul fait sonner les échéances").toBeGreaterThan(0);
    expect((await glocken()).length).toBe(r.gesendet);

    // Idempotence : un second démarrage (ou un second rendu) ne réémet rien.
    const encore = await ablaufAmBootMelden({ mitarbeiter: MA }, now);
    expect(encore.gesendet, "un palier ne sonne qu'une fois").toBe(0);
    expect((await glocken()).length).toBe(r.gesendet);

    // Sans stammdaten (boot avant les données) : la porte ne jette pas.
    await expect(ablaufAmBootMelden(null, now)).resolves.toBeTruthy();
    // 10.09.2026 : ce banc importe App.jsx ENTIER (et supabase.js, les repositories) a froid ;
    // dans la suite complete la transformation seule depasse les 20 s du plafond par defaut
    // (vert seul en 9 s, rouge trois fois de suite en suite complete, machine vide). Le plafond
    // suit le poids de l'import, comme les bancs VT10F (180 s) - la mesure, elle, ne change pas.
  }, 60000);

  it("l'effet de démarrage est bien celui qui l'appelle (le branchement, pas seulement la porte)", () => {
    expect(APP).toMatch(/ablaufGemeldetRef\.current=true;\s*\n\s*ablaufAmBootMelden\(data\.stammdaten\)/);
    expect(APP).toMatch(/export const ablaufAmBootMelden=/);
  });
});

// ------------------------------------------------------------
//  ② K-1729 — LE REFUS DE DROITS PARLE LA LANGUE DE L'ÉCRAN.
// ------------------------------------------------------------
describe("K-1729 réparé (moitié App.jsx) — `rechteSetzen` traduit son motif de refus", () => {
  it("le motif rendu par la porte réelle atteint le markup du toast EN FRANÇAIS", async () => {
    const { schreibRechteFehler } = await import("../lib/roles.js");
    const { tt, setActiveLang } = await import("../i18n.js");
    setActiveLang("fr");
    try {
      const fehler = schreibRechteFehler("bestaetigung", []);
      expect(fehler).toBe("Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard bleibt).");
      // CE QUE L'ÉCRAN AFFICHE MAINTENANT — `toast(tt(fehler),"warn")`.
      const markup = rendu(tt(fehler), "warn");
      expect(markup).toContain("Choisissez au moins un rôle");
      expect(markup, "plus une syllabe d'allemand sur ce chemin").not.toContain("Mindestens eine Rolle wählen");
    } finally { setActiveLang("de"); }
  });

  it("le branchement est dans le fichier livré, et l'ancien appel brut n'y est plus", () => {
    expect(APP).toMatch(/if\(fehler\)\{toast\(tt\(fehler\),"warn"\);return;\}/);
    expect(APP).not.toMatch(/if\(fehler\)\{toast\(fehler,"warn"\)/);
  });

  it("LE POINT UNIQUE : `toastText` (celui que `toast()` appelle) traduit tout refus qui lui arrive, d'où qu'il vienne", async () => {
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    try {
      const { MEM, setDemo } = await import("../lib/storage.js");
      for (const k of Object.keys(MEM)) delete MEM[k];
      setDemo(true);
      const { toastText } = await import("../legacy/App.jsx");
      const { abschlussRepository } = await import("../modules/abschluss/repository.js");
      const { schreibRechteFehler } = await import("../lib/roles.js");
      const { tt, setActiveLang } = await import("../i18n.js");
      setActiveLang("fr");

      // ① le refus d'une PORTE RÉELLE : double clôture d'un mois.
      const args = { monat: "2026-01", akteur: "P-K1729-APP", rolle: "master" };
      await abschlussRepository.schliessen(args);
      let message = null;
      try { await abschlussRepository.schliessen(args); } catch (e) { message = e.message; }
      expect(message).toBe("Monat ist bereits geschlossen");
      expect(rendu(toastText(message))).toContain("Le mois est déjà clôturé");

      // ② le refus de droits, même porte que `rechteSetzen`.
      expect(rendu(toastText(schreibRechteFehler("bestaetigung", [])), "warn"))
        .toContain("Choisissez au moins un rôle");

      // ③ LE BANC QUE LE KONSTAT DEMANDAIT : le même refus rendu en tr et pl.
      for (const [lang, mot] of [["tr", "Ay zaten kapatıldı"], ["pl", "Miesiąc jest już zamknięty"]]) {
        setActiveLang(lang);
        const m = rendu(toastText(message));
        expect(m, `le refus doit être lisible en ${lang}`).not.toContain("Monat ist bereits geschlossen");
        expect(m).toContain(mot);
      }
      setActiveLang("fr");

      // ④ CE QUE LE POINT UNIQUE NE CASSE PAS : un message déjà traduit
      //    reste intact, et un texte composé n'est pas mutilé.
      expect(toastText(tt("Excel exportiert"))).toBe(tt("Excel exportiert"));
      expect(toastText("✓ B-42 · 3 Kasten vollständig gelöscht")).toContain("B-42");
      const noeud = { nicht: "eine Zeichenkette" };
      expect(toastText(noeud), "un nœud React passe tel quel").toBe(noeud);
      setActiveLang("de");
      expect(toastText("Monat ist bereits geschlossen"), "en allemand, rien ne change")
        .toBe("Monat ist bereits geschlossen");
    } finally {
      const { setActiveLang } = await import("../i18n.js");
      setActiveLang("de");
      vi.unstubAllGlobals(); vi.resetModules();
    }
  });

  it("le point unique porte le branchement dans le fichier livré", () => {
    expect(APP).toMatch(/setToasts\(t=>\[\.\.\.t,\{id,msg:toastText\(msg\),type\}\]\)/);
    expect(APP).toMatch(/export const toastText=\(msg\)=>typeof msg==="string"\?tt\(msg\):msg;/);
  });
});

// ------------------------------------------------------------
//  ③ K-1691 — UNE COLLISION NE MONTRE PLUS UN NOM DE CLEF.
// ------------------------------------------------------------
describe("K-1691 réparé — la cascade de suppression dit une phrase, plus « Kollision: state:lohn »", () => {
  beforeEach(() => { vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage()); vi.resetModules(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("l'erreur vient du VRAI sSet (magasin d'équipe, version périmée) et le toast la rend en clair", async () => {
    // Le magasin d'équipe tel que `supabase.js` le sert : version attendue
    // fausse → collision. C'est la porte que `sSet` connaît.
    const tisch = new Map([["state:lohn", { value: "{}", version: 7 }]]);
    const speicher = {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; },
      subscribe() { return () => {}; },
    };
    vi.stubGlobal("window", { storage: speicher });
    const st = await import("../lib/storage.js");
    st.setDemo(false);
    expect(st.istTeamModus(), "le banc joue bien le mode équipe").toBe(true);

    await st.sGet("state:lohn", {});                 // prend la version 7
    let erreur = null;
    try { await st.sSet("state:lohn", { a: 1 }); } catch (e) { erreur = e; }
    expect(erreur, "le vrai sSet remonte bien une collision").toBeTruthy();
    expect(st.istKollision(erreur)).toBe(true);
    expect(erreur.message, "le message brut est un nom de clef, illisible pour un humain").toContain("state:lohn");

    const { tt, setActiveLang } = await import("../i18n.js");
    setActiveLang("fr");
    try {
      // L'EXPRESSION EXACTE que porte maintenant `App.jsx` dans les deux
      // `catch` de la cascade (clearWeeks et la suppression d'une Baustelle).
      const texte = tt(erreur && erreur.message ? st.schreibFehlerText(erreur) : "Löschen fehlgeschlagen");
      const markup = rendu(texte, "err");
      expect(markup).toContain("Les données ont été modifiées entre-temps");
      expect(markup, "K-1691 réparé : plus de nom de clef à l'écran").not.toContain("state:lohn");
      // L'ANCIEN code, joué côte à côte, montre ce qui était affiché avant.
      expect(rendu(tt(erreur.message || "Löschen fehlgeschlagen"))).toContain("state:lohn");
      // Une erreur qui n'est PAS une collision garde son message (on ne
      // masque pas les vrais bugs — doctrine de `schreibFehlerText`).
      const autre = new Error("Netzwerk weg");
      expect(tt(autre.message ? st.schreibFehlerText(autre) : "x")).toContain("Netzwerk weg");
      // Et sans message du tout, le repli reste celui de CE geste.
      const leer = new Error("");
      expect(tt(leer && leer.message ? st.schreibFehlerText(leer) : "Löschen fehlgeschlagen"))
        .toBe(tt("Löschen fehlgeschlagen"));
    } finally { setActiveLang("de"); }
  });

  it("les deux `catch` de la cascade portent le branchement, et plus l'ancien `e.message`", () => {
    const branche = APP.match(/catch\(e\)\{toast\(tt\(e&&e\.message\?schreibFehlerText\(e\):"Löschen fehlgeschlagen"\),"err"\);\}/g) || [];
    expect(branche.length, "clearWeeks ET la suppression d'une Baustelle").toBe(2);
    expect(APP).not.toMatch(/toast\(tt\(e\.message\|\|"Löschen fehlgeschlagen"\)/);
  });
});
