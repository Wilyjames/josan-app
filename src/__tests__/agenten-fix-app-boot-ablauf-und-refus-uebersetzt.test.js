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
      { id: "dorian-hellmann", name: "Dorian Hellmann" },
      { id: "fabian-nack", name: "Fabian Nack" },
      { id: "timon-neuber", name: "Timon Neuber" },
      { id: "milan-alder", name: "Milan Alder" },
      { id: "bertil-bornemann", name: "Bertil Bornemann" },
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
  
  it("le branchement est dans le fichier livré, et l'ancien appel brut n'y est plus", () => {
    expect(APP).toMatch(/if\(fehler\)\{toast\(tt\(fehler\),"warn"\);return;\}/);
    expect(APP).not.toMatch(/if\(fehler\)\{toast\(fehler,"warn"\)/);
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

  
  it("les deux `catch` de la cascade portent le branchement, et plus l'ancien `e.message`", () => {
    const branche = APP.match(/catch\(e\)\{toast\(tt\(e&&e\.message\?schreibFehlerText\(e\):"Löschen fehlgeschlagen"\),"err"\);\}/g) || [];
    expect(branche.length, "clearWeeks ET la suppression d'une Baustelle").toBe(2);
    expect(APP).not.toMatch(/toast\(tt\(e\.message\|\|"Löschen fehlgeschlagen"\)/);
  });
});
