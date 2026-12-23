// ============================================================
//  F1 · 29.09.2026 — LE BOUTON NE TENAIT À AUCUN FIL.
//
//  LE FAIT, mesuré sur 665bd94d. Deux défauts, et le premier cachait le
//  second :
//    ① `gruppeAusBaustelleKey` (phasec/gruppe.js) et sa copie dans
//      AkteAnsicht.jsx lisaient `reg.eintraege` sur la LISTE que rend
//      `baustellenRegister` (un groupe `{ kunde, eintraege }` par Kunde) : un
//      champ absent, replié sur `[]`, donc aucune grappe, jamais. La
//      Checkliste de la phase C disait « keine Akte » pour tout chantier,
//      l'écran Akte ne rassemblait rien, la Kontrolle recevait `akte: null` ;
//    ② la Checkliste rend son geste « Akte anlegen und Entwurf erzeugen » à
//      son appelant (`onAkteAnlegen`), et l'hôte PhaseCSchirme ne le lui
//      passait pas. Le bouton n'existait jamais à l'écran, et la porte
//      `aktenRepository.konsolidieren` n'avait aucun appelant.
//
//  DEUX ÉTAGES.
//    UNITÉ  — la grappe retrouvée depuis de vraies semaines ; l'écran Akte et
//             la Checkliste rendus par react-dom/server (React Query simulé,
//             comme le banc de rendu de P2) ; le bouton offert selon le droit.
//    CHAÎNE — le geste que l'hôte passe à la Checkliste, joué pour de vrai :
//             la porte du registre, le vrai storage.js contre un serveur
//             versionné, le toast, puis la relecture qui fait disparaître le
//             bouton et montre le numéro.
//
//  LES DONNÉES SONT INVENTÉES, ET ELLES LE DISENT : « Beispielbaustelle »,
//  « Musterkunde », « Max Muster », l'année 2099. Rien ne vient d'un monde
//  réel.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

// Ce que les lectures de l'écran rendent, par clé de requête ; et les props
// que l'hôte passe à la Checkliste, pour jouer son geste comme un clic.
const Q = vi.hoisted(() => ({ antworten: new Map(), checkliste: null }));

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
// La VRAIE Checkliste est rendue ; on ne fait que noter ce qu'elle reçoit.
vi.mock("../../projekte/components/Checkliste.jsx", async (orig) => {
  const echt = await orig();
  const react = await import("react");
  return { default: (props) => { Q.checkliste = props; return react.createElement(echt.default, props); } };
});
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// Le chargement se paie AVANT la montre.
await import("../PhaseCSchirme.jsx");
vi.resetModules();

const AKTEN = "state:akten";
const CARNET = "state:dokumentationen";
// Le magasin des documents : depuis la clause 235, la Checkliste du chantier
// naît avec l'AKTE, et ce cas la compte au lieu de la supposer.
const DOKUMENTE = "state:dokumente";
const JAHR = String(new Date().getFullYear());
const KNOPF = "Akte anlegen und Entwurf erzeugen";
const ENTWURF_KNOPF = "Entwurf in das Baustellen-Postfach legen";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
/** Une semaine, un chantier, un client, une personne affectée : de quoi faire
 *  UNE grappe au registre des chantiers. */
function wochen() {
  const b = emptyBlock();
  b.titles[0] = "Beispielbaustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "Musterkunde", anr: "A-9999" };
  b.pers = [mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const KEY = "05.01-11.01.99|0";

/** Ce que les lectures de l'écran rendent. `null` = lu, et la clé est vide. */
function lesen({ akten = null, carnet = null } = {}) {
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(["akten", "raw"]), akten);
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), carnet);
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), []);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// 20.11.2026 · hotfix 2 (OUI M3 56t2, OK CTRL c18m) : l'attente se mesure à l'HORLOGE (≤ 5 s), plus en
// 400 tours de pause(1) — sous une suite chargée, 400 tours ne suffisaient plus à un geste qui prend 0,2 s seul.
// Ce n'est pas une borne : le banc vérifie un comportement (quels toasts, combien de dossiers), pas une durée ;
// mêmes conditions, mêmes expect, mêmes textes. La condition atteinte, on n'attend pas une milliseconde de plus.
const warteBis = async (bedingung, ms = 5000) => {
  const bis = Date.now() + ms;
  while (!bedingung() && Date.now() < bis) await pause(1);
  return bedingung();
};
const ohneKommentare = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

/** LE MAGASIN, tel que supabase.js le sert (CAS quand l'attente est
 *  lisible, upsert sinon) ; `verweigertAuf` : la RLS qui dit non. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { verweigertAuf: new Set() };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        if (zustand.verweigertAuf.has(key)) {
          const v = new Error("permission denied for table app_state"); v.status = 403; v.code = "42501"; throw v;
        }
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return {
    tisch, zustand,
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

/** L'hôte de la phase C, rendu une fois, avec son écran Checkliste ouvert. */
async function checklisteRendern({ drole = "chefin", toast = () => {} } = {}) {
  const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
  // 23.12.2026 : gelesene, leere Schalterkarte (alles AUS) ; ungelesen hält der planFolger an (planfolger-ohne-schalterkarte-1223.test.js)
  (await import("../../../data/backendFlag.js"))._readFromFuerBank({});
  Q.checkliste = null;
  const html = renderToStaticMarkup(createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: KEY },
    data: { weeks: wochen() }, drole, akteur: "Beispiel Chefin", schreibRechte: null, toast,
  }));
  return { html, props: Q.checkliste };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); Q.antworten.clear(); Q.checkliste = null; });

describe("UNITÉ · la grappe est retrouvée, et l'écran le montre", () => {
  it("① gruppeAusBaustelleKey retrouve la grappe depuis de vraies semaines ; une clé inconnue rend null", async () => {
    const { gruppeAusBaustelleKey } = await import("../gruppe.js");
    const g = gruppeAusBaustelleKey(wochen(), KEY);
    expect(g, "le registre a UNE grappe pour ce Kasten").not.toBeNull();
    expect([g.baustelle, g.anrs]).toEqual(["Beispielbaustelle", ["A-9999"]]);
    expect(gruppeAusBaustelleKey(wochen(), "05.01-11.01.99|7")).toBeNull();
    expect(gruppeAusBaustelleKey([], KEY)).toBeNull();
  });

  it("② l'écran Akte rassemble sa grappe : sans dossier il le dit, avec un dossier il en porte le numéro", async () => {
    const { default: AkteAnsicht } = await import("../../projekte/components/AkteAnsicht.jsx");
    const { gruppeAusBaustelleKey } = await import("../gruppe.js");
    const { akteSchluessel } = await import("../../../lib/akte.js");
    const data = { weeks: wochen() };
    lesen();
    const ohne = renderToStaticMarkup(createElement(AkteAnsicht, { data, baustelleKey: KEY }));
    expect(ohne).toContain("Diese Baustelle hat noch keine Akte.");
    const nummer = `AKTE-${JAHR}-0007`;
    lesen({ akten: { eintraege: [{ nummer, schluessel: akteSchluessel(gruppeAusBaustelleKey(data.weeks, KEY)) }] },
      carnet: { eintraege: [], zaehler: { [`akte|${JAHR}`]: 7 } } });
    const mit = renderToStaticMarkup(createElement(AkteAnsicht, { data, baustelleKey: KEY }));
    expect(mit).toContain(nummer);
    expect(mit).not.toContain("Diese Baustelle hat noch keine Akte.");
  });

  it("③ « le bouton doit s'afficher pour tout le monde » (Wortlaut 243) : les quinze profils voient « Akte anlegen » ; le dépôt au Postfach reste à qui écrit les documents", async () => {
    const { ALLE_PROFILE, darfSchreiben } = await import("../../../lib/roles.js");
    expect(ALLE_PROFILE).toHaveLength(15);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 1) : QM verliert `akte` — il ne voit plus
    // « Akte anlegen » ; les quatorze autres, si. La grappe reste trouvée pour lui.
    for (const p of ALLE_PROFILE) {
      lesen();
      const r = await checklisteRendern({ drole: p });
      expect(r.html, `${p} : la grappe est trouvée, pas de panneau vide`).not.toContain("Zu dieser Baustelle gibt es keine Akte");
      if (p === "qm") {
        expect(r.html, "qm ne voit plus le bouton").not.toContain(KNOPF);
        expect(r.props.onAkteAnlegen, p).toBeUndefined();
        continue;
      }
      expect(r.html, `${p} voit le bouton`).toContain(KNOPF);
      expect(typeof r.props.onAkteAnlegen, p).toBe("function");
      // Le second geste suit SON droit, celui de la porte des documents.
      const dateien = darfSchreiben("dateien", p, null);
      expect(typeof r.props.onEntwurfSpeichern === "function", `${p} · dépôt`).toBe(dateien);
      expect(r.html.includes(ENTWURF_KNOPF), `${p} · bouton du dépôt`).toBe(dateien);
    }
    // Un compte qui n'est pas un profil de la matrice ne reçoit aucun geste.
    lesen();
    const fremd = await checklisteRendern({ drole: "mitarbeiter" });
    expect(fremd.props.onAkteAnlegen).toBeUndefined();
    expect(fremd.html).not.toContain(KNOPF);
  });

  });

describe("CHAÎNE · le geste passe la porte, et l'écran se relit", () => {
  it("⑤ le clic ouvre le dossier au compteur de la maison, le dit, et la relecture montre le numéro sans bouton", async () => {
    const U = welt();
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 0), "le geste répond").toBe(true);
    const nummer = `AKTE-${JAHR}-0001`;
    expect(toast.mock.calls[0]).toEqual([`Akte angelegt: ${nummer}`, undefined]);
    const akten = U.lies(AKTEN);
    const { akteSchluessel } = await import("../../../lib/akte.js");
    expect(akten.eintraege.map((e) => [e.nummer, e.baustelle, e.kunde])).toEqual([[nummer, "Beispielbaustelle", "Musterkunde"]]);
    expect(akten.eintraege[0].schluessel).toEqual(akteSchluessel(props.gruppe));
    expect(U.lies(CARNET).zaehler).toEqual({ [`akte|${JAHR}`]: 1 });
    const spur = (U.lies("state:eventlog") || []).filter((e) => e.aktion === "akten_register_gesetzt");
    expect(spur.map((e) => [e.ref, e.akteur])).toEqual([[nummer, "Beispiel Chefin"]]);
    // La porte a invalidé « akten » : l'écran relit ce que le serveur porte.
    lesen({ akten, carnet: U.lies(CARNET) });
    const danach = await checklisteRendern({ drole: "chefin", toast });
    expect(danach.html).toContain(nummer);
    expect(danach.html, "le dossier existe : plus de geste à offrir").not.toContain(KNOPF);
  });

  it("⑥ un double clic n'ouvre qu'un dossier ; un clic de plus retrouve le dossier et le dit", async () => {
    const U = welt();
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    props.onAkteAnlegen(props.gruppe);
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 1)).toBe(true);
    await pause(30);
    // 30.09.2026 · P5 (clause 235) — LA CHECKLISTE NAÎT AVEC LE DOSSIER.
    // Le cas mesurait UN seul mot ; il en mesure deux, parce que le geste
    // fait désormais deux choses : ouvrir l'AKTE et engendrer la Checkliste
    // du chantier. Le double clic reste tenu — une seule AKTE, une seule
    // Checkliste — et c'est cela que le cas garde.
    expect(toast.mock.calls.map((c) => c[0])).toEqual([
      `Akte angelegt: AKTE-${JAHR}-0001`,
      "Checkliste im Baustellen-Postfach abgelegt.",
    ]);
    expect(U.lies(AKTEN).eintraege).toHaveLength(1);
    expect(U.lies(DOKUMENTE), "une seule Checkliste pour ce chantier").toHaveLength(1);
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 2)).toBe(true);
    await pause(30);
    expect(toast.mock.calls[2][0]).toBe(`Diese Baustelle hat bereits eine Akte: AKTE-${JAHR}-0001`);
    expect(U.lies(AKTEN).eintraege, "rien de neuf n'est écrit").toHaveLength(1);
    // ET AUCUNE VERSION MUETTE. Un second appui ne relie pas une version
    // neuve : la naissance a eu lieu, le recalcul a son propre bouton.
    expect(toast.mock.calls, "aucun mot de plus").toHaveLength(3);
    expect(U.lies(DOKUMENTE), "toujours une seule Checkliste").toHaveLength(1);
  });

  it("⑦ un refus du serveur se dit par le toast, jamais en silence, et le geste se rejoue ensuite", async () => {
    const U = welt();
    U.zustand.verweigertAuf.add(CARNET);
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 0)).toBe(true);
    expect(toast.mock.calls[0][1]).toBe("err");
    expect(String(toast.mock.calls[0][0]).length, "le refus a un texte").toBeGreaterThan(0);
    expect(U.lies(AKTEN), "rien n'est écrit").toBeNull();
    U.zustand.verweigertAuf.clear();
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 1)).toBe(true);
    expect(toast.mock.calls[1][0]).toMatch(new RegExp(`^Akte angelegt: AKTE-${JAHR}-000[12]$`));
  });

  it("⑧ SOURCE — l'hôte passe le geste sous le droit de la porte, l'écran Akte n'a plus de seconde dérivation, et aucun fichier ne relit `.eintraege` sur le registre", () => {
    const hote = ohneKommentare(readFileSync(new URL("../PhaseCSchirme.jsx", import.meta.url), "utf8"));
    expect(hote).toMatch(/const kannAkteAnlegen = darfSchreiben\("akte", drole, schreibRechte\);/);
    expect(hote).toMatch(/onAkteAnlegen=\{kannAkteAnlegen \? akteAnlegen : undefined\}/);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 2) : das Abzeichnen
    // haengt nur an checkliste_abzeichnen — der dritte Term haelt es offen,
    // wenn akte und dateien fehlen (QM). Die beiden ersten bleiben.
    expect(hote).toMatch(/darfSchreiben=\{kannSchreiben \|\| kannAkteAnlegen \|\| kannPunktPruefen\}/);
    expect(hote).toMatch(/aktenRepository\.konsolidieren\(/);
    const akte = ohneKommentare(readFileSync(new URL("../../projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8"));
    expect(akte).toMatch(/gruppeAusBaustelleKey\(weeks, baustelleKey\)/);
    expect(akte).not.toMatch(/baustellenRegister\(/);
    // La famille du défaut, dans toute la maison : une variable qui reçoit
    // DIRECTEMENT `baustellenRegister(...)` (la liste entière, sans `.find`
    // ni `.flatMap` chaîné) puis qu'on lit comme un objet. Une variable qui
    // reçoit UN groupe par `.find(...)` lit son `.eintraege` à bon droit
    // (projekte/logic.js, `const gruppe = baustellenRegister(...).find(...)`).
    const SRC = new URL("../../../", import.meta.url);
    const dateien = [];
    const gehe = (dir) => {
      for (const n of readdirSync(dir)) {
        const p = join(dir, n);
        if (n === "__tests__" || n === "node_modules" || n === "legacy") continue;
        if (statSync(p).isDirectory()) gehe(p);
        else if (/\.(js|jsx)$/.test(n)) dateien.push(p);
      }
    };
    gehe(SRC.pathname.replace(/^\/([A-Za-z]:)/, "$1"));
    const faute = [];
    for (const f of dateien) {
      const s = ohneKommentare(readFileSync(f, "utf8"));
      for (const m of s.matchAll(/(?:const|let|var)\s+(\w+)\s*=\s*baustellenRegister\((?:[^()]|\([^()]*\))*\)\s*;/g)) {
        if (new RegExp(`\\b${m[1]}\\s*(?:&&\\s*${m[1]}\\s*)?\\.eintraege\\b`).test(s)) faute.push(f + " · " + m[1]);
      }
    }
    expect(dateien.length, "le balayage voit bien l'arbre").toBeGreaterThan(100);
    expect(faute).toEqual([]);
  });
});
