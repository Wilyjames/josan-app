// ============================================================
//  l-revue-b (11.11.2026) · n°51 — LA DÉCISION PRISE AVEC LA POLICE DE
//  REMPLACEMENT NE SE REPRENAIT JAMAIS.
//
//  `feldPassung.js` existe pour une seule raison, écrite dans son en-tête :
//  « ein Platzhalter, der nicht ins Feld passt, wird durch seine Kurzform
//  ersetzt », et la mesure se fait « mit der Schrift des Felds ». Au premier
//  rendu, cette police n'est pas encore posée : c'est celle du système qui
//  mesure. `leinwandBreite` le sait déjà et refuse de METTRE EN CACHE une
//  largeur mesurée pendant `document.fonts.status === "loading"` (R71) — mais
//  la DÉCISION partait avec cette largeur-là, et plus rien ne la reprenait :
//  `usePasstPlatzhalter` ne mesure que dans le rappel du ResizeObserver, et
//  l'échange de police ne change pas la largeur d'un `<input>` dont le CSS
//  fixe la taille. Aucun `resize`, donc aucune mesure de plus — jusqu'au
//  prochain F5.
//
//  CE BANC MESURE LA RÈGLE, PAS L'ÉCRAN : `schriftenAbwarten` est le corps
//  neuf, et c'est lui qui décide s'il y a quelque chose à attendre, combien de
//  fois il rappelle, et ce qu'il fait quand le poste n'a pas de
//  `document.fonts` du tout. `document` est posé à la main ici (les bancs de
//  ce projet tournent sans DOM) et retiré après chaque cas.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schriftenAbwarten } from "../feldPassung.js";

const echtesDocument = globalThis.document;
afterEach(() => {
  if (echtesDocument === undefined) delete globalThis.document;
  else globalThis.document = echtesDocument;
});

/** Un `document.fonts` de banc : son état, ses écouteurs, sa promesse. */
function poste({ status = "loading", mitEvents = true, mitReady = true } = {}) {
  const hoerer = new Map();
  let aufloesen = null;
  const fonts = {
    status,
    ...(mitReady ? { ready: new Promise((ok) => { aufloesen = ok; }) } : {}),
    ...(mitEvents ? {
      addEventListener: (art, fn) => { hoerer.set(art, [...(hoerer.get(art) || []), fn]); },
      removeEventListener: (art, fn) => { hoerer.set(art, (hoerer.get(art) || []).filter((x) => x !== fn)); },
    } : {}),
  };
  globalThis.document = { fonts };
  return {
    fonts, hoerer,
    gesetzt: () => { fonts.status = "loaded"; for (const fn of [...(hoerer.get("loadingdone") || [])]) fn(); },
    aufloesen: () => { fonts.status = "loaded"; if (aufloesen) aufloesen(); },
  };
}

describe("n°51 · le placeholder est remesuré quand la vraie police arrive", () => {
  it("① les polices chargent : on remesure UNE fois, et une seule", async () => {
    const p = poste({ status: "loading" });
    let mesures = 0;
    const ab = schriftenAbwarten(() => { mesures += 1; });
    // ← rouge avant : `schriftenAbwarten` n'existait pas, personne ne remesurait.
    expect(ab, "il y avait quelque chose à attendre").toBeTypeOf("function");
    expect(mesures, "rien avant que les polices soient posées").toBe(0);
    p.gesetzt();
    expect(mesures).toBe(1);
    p.aufloesen();
    await Promise.resolve(); await Promise.resolve();
    expect(mesures, "la première des deux voies gagne : jamais deux mesures").toBe(1);
    expect(p.hoerer.get("loadingdone"), "et l'écouteur est retiré").toHaveLength(0);
  });

  it("② sans `loadingdone`, la promesse `ready` suffit", async () => {
    const p = poste({ status: "loading", mitEvents: false });
    let mesures = 0;
    schriftenAbwarten(() => { mesures += 1; });
    expect(mesures).toBe(0);
    p.aufloesen();
    await Promise.resolve(); await Promise.resolve();
    expect(mesures).toBe(1);
  });

  it("③ les polices sont DÉJÀ posées : rien à attendre, rien à écouter, rien à mesurer", () => {
    const p = poste({ status: "loaded" });
    let mesures = 0;
    expect(schriftenAbwarten(() => { mesures += 1; }), "aucun abonnement dans le cas normal").toBeNull();
    expect(p.hoerer.size).toBe(0);
    expect(mesures).toBe(0);
  });

  it("④ le champ qui s'en va avant les polices ne mesure plus — un démontage est un démontage", async () => {
    const p = poste({ status: "loading" });
    let mesures = 0;
    const ab = schriftenAbwarten(() => { mesures += 1; });
    ab();
    p.gesetzt();
    p.aufloesen();
    await Promise.resolve(); await Promise.resolve();
    expect(mesures, "aucune mesure sur un champ démonté").toBe(0);
    expect(p.hoerer.get("loadingdone")).toHaveLength(0);
  });

  it("⑤ un poste sans `document.fonts`, sans `document`, ou sans rappel : `null`, jamais un jet", () => {
    globalThis.document = {};
    expect(schriftenAbwarten(() => {})).toBeNull();
    globalThis.document = { fonts: { status: "loading" } };   // ni écouteur ni promesse
    expect(schriftenAbwarten(() => {}), "un `fonts` muet n'est pas une panne").toBeTypeOf("function");
    delete globalThis.document;
    expect(schriftenAbwarten(() => {})).toBeNull();
    poste({ status: "loading" });
    expect(schriftenAbwarten(null)).toBeNull();
    expect(schriftenAbwarten("mesure"), "un rappel qui n'est pas une fonction").toBeNull();
  });

  it("⑥ une promesse `ready` qui échoue remesure quand même : on ne reste pas sur la mauvaise police", async () => {
    const hoerer = new Map();
    let brechen = null;
    globalThis.document = { fonts: {
      status: "loading",
      ready: new Promise((ok, nein) => { brechen = nein; }),
      addEventListener: (a, fn) => { hoerer.set(a, [...(hoerer.get(a) || []), fn]); },
      removeEventListener: (a, fn) => { hoerer.set(a, (hoerer.get(a) || []).filter((x) => x !== fn)); },
    } };
    let mesures = 0;
    schriftenAbwarten(() => { mesures += 1; });
    brechen(new Error("erfunden"));
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    expect(mesures).toBe(1);
  });
});
