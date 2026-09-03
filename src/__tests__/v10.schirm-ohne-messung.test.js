// ============================================================
//  V10 · K-1713 — LE VERT MENTEUR DE 12h15 : TRENTE SONDES SAUTÉES, UN
//  MOTIF FAUX, ET UN EXIT 0.
//
//  MESURÉ LE 03.09 (SCHIRM --produktion --profil ~/JosanV10/profil,
//  rapport SCHIRM-LETZTER-LAUF.json) : la page de garde lit un JETON
//  VALIDE (`sitzung_befund.lebt=true`, clé `sb-<ref>-auth-token`,
//  échéance 10:20Z, relevable) mais l'ÉCRAN ne se pose pas en 40,4 s
//  (`sitzung_schirm.zustand=unentschieden`, titre « JOSAN · COCKPIT ·
//  WIRD GELADEN », ni barre latérale ni formulaire). SCHIRM posait alors
//  `sitzungLebt=false`, sautait les 30 sondes « braucht: sitzung » avec
//  le motif du n°364 — « le profil fourni ne porte AUCUNE session »,
//  faux, le jeton était là — et rendait VERT, exit 0, sur 4 sondes
//  jouées sur 34. La Porte (P5/P7) et la ronde du couloir A lisaient ce
//  vert comme une preuve de production.
//
//  CE BANC NE LIT PAS LE CODE : IL REJOUE L'ÉTAT. La garde réelle
//  (`sitzungAmSchirm`, gemeinsam.mjs) est appelée avec une PAGE qui rend
//  exactement l'écran mesuré ce jour-là — la lecture brute `schirmLesen`
//  s'exécute pour de vrai contre ce DOM. Si le motif faux ou le vert se
//  reproduisent, ces tests tombent.
//
//  LES TROIS POINTS POSÉS (K-1713) :
//   (1) écran indécis + jeton vivant → « SANS MESURE », jamais VERT ;
//   (2) le motif du saut dit la vérité ;
//   (3) la garde attend plus longtemps quand le jeton vit (l'app met
//       > 40 s à se poser en production, K-1714) et mesure ce temps.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sitzungAmSchirm, SITZUNG_SCHIRM_SEKUNDEN } from "../../scripts/v10/gemeinsam.mjs";

const SCHIRM = readFileSync(new URL("../../scripts/v10/schirm/schirm.mjs", import.meta.url), "utf8");
const PORTE = readFileSync(new URL("../../scripts/v10/porte/porte.mjs", import.meta.url), "utf8");
// Ce fichier-ci parle de `process.exit`, d'« OHNE MESSUNG » et du motif du
// n°364 dans ses propres phrases : les gardes de câblage lisent le CODE,
// jamais les commentaires (la leçon de la garde des sondes, schirm.mjs).
const ohneKommentar = (s) => s.replace(/^[ \t]*[/][/].*$/gm, "");

/** UNE PAGE QUI REND UN ÉCRAN. `evaluate` exécute la VRAIE fonction de
 *  lecture de gemeinsam.mjs contre ce DOM — on ne simule pas la lecture,
 *  on simule l'écran. */
const seite = (zustand, titel) => {
  const champ = () => ({});
  const formulare = zustand === "anmeldeformular"
    ? [{ querySelector: (s) => (s === "input[type=email]" || s === "input[type=password]" ? champ() : null) }]
    : [];
  const doc = {
    body: { innerText: titel },
    querySelector: (s) => {
      if (s === "nav.side-nav") return zustand === "angemeldet" ? champ() : null;
      if (s === ".pw-h1") return zustand === "profilwahl" ? champ() : null;
      return null;
    },
    querySelectorAll: (s) => (s === "form" ? formulare : []),
  };
  return {
    evaluate: async (fn) => {
      const avant = globalThis.document;
      globalThis.document = doc;
      try { return await fn(); } finally { globalThis.document = avant; }
    },
  };
};

// L'écran exact du 03.09 à 12h15 : rien de rendu, le titre de chargement.
const ECRAN_INDECIS = () => seite("unentschieden", "JOSAN · COCKPIT · WIRD GELADEN");

describe("K-1713 · un écran indécis avec un jeton vivant ne rend plus un vert", () => {
  it("① DÉFAUT RÉPARÉ — jeton VALIDE + écran indécis : la garde rend SANS MESURE, jamais « aucune session »", async () => {
    const r = await sitzungAmSchirm(ECRAN_INDECIS(), {
      jetonLebt: true, jetonMotif: "jeton encore valide", sekunden: 1, takt: 100,
    });
    // L'état dénoncé : la garde concluait `lebt: false` et l'appelant en
    // faisait une ABSENCE de session. `lebt` reste faux — l'app n'a rien
    // prouvé — mais l'absence n'est plus déclarée.
    expect(r.lebt, "l'app n'a jamais dit qu'elle travaillait").toBe(false);
    expect(r.ohneMessung, "l'instrument n'a PAS PU mesurer (K-1713)").toBe(true);
    expect(r.zustand).toBe("unentschieden");
    expect(r.sprungGrund).toMatch(/SANS MESURE/);
    expect(r.sprungGrund).toMatch(/JETON VALIDE/);
    expect(r.sprungGrund, "le motif faux du n°364 ne revient pas").not.toMatch(/AUCUNE session/);
  });

  it("② le motif du saut nomme les DEUX faits mesurés : l'état de l'écran ET le temps", async () => {
    const r = await sitzungAmSchirm(ECRAN_INDECIS(), { jetonLebt: true, sekunden: 1, takt: 100 });
    expect(r.sprungGrund).toMatch(/ecran INDECIS/);
    expect(r.sprungGrund).toMatch(/unentschieden/);
    expect(r.sprungGrund).toMatch(new RegExp(`${String(r.sekunden).replace(".", "\\.")} s`));
    expect(r.sekunden, "le temps est mesuré, pas récité").toBeGreaterThan(0);
  });

  it("③ sans jeton, l'écran indécis reste une absence — et le motif le dit sans mentir non plus", async () => {
    const r = await sitzungAmSchirm(ECRAN_INDECIS(), {
      jetonLebt: false, jetonMotif: "aucune cle sb-<ref>-auth-token", sekunden: 1, takt: 100,
    });
    expect(r.ohneMessung, "il n'y avait rien à attendre : le saut est légitime").toBe(false);
    expect(r.sprungGrund).toMatch(/aucun jeton\s+vivant/);
    expect(r.sprungGrund).toMatch(/anmeldung reste a faire/);
    expect(r.sprungGrund).not.toMatch(/SANS MESURE/);
  });

  it("④ un formulaire qui TIENT reste une absence MESURÉE, jeton vivant ou non (n°379 intact)", async () => {
    const r = await sitzungAmSchirm(seite("anmeldeformular", "Anmeldung"), {
      jetonLebt: true, sekunden: 3, takt: 100, haltenMs: 0,
    });
    expect(r.gesetzt, "l'écran a tranché").toBe(true);
    expect(r.lebt).toBe(false);
    expect(r.ohneMessung, "l'instrument a mesuré : ce n'est pas une absence de mesure").toBe(false);
    expect(r.sprungGrund).toMatch(/formulaire de connexion TIENT/);
  });

  it("⑤ la barre latérale reste la preuve d'une session, et rien ne saute", async () => {
    const r = await sitzungAmSchirm(seite("angemeldet", "Datencenter"), { jetonLebt: true, takt: 100 });
    expect(r.lebt).toBe(true);
    expect(r.ohneMessung).toBe(false);
    expect(r.sprungGrund, "rien à justifier : aucune sonde ne saute").toBeNull();
  });

  it("⑥ LA PATIENCE SUIT LE JETON — plus de 40 s quand il vit, 40 s quand il n'y a rien à attendre", async () => {
    expect(SITZUNG_SCHIRM_SEKUNDEN.ohneJeton).toBe(40);
    expect(SITZUNG_SCHIRM_SEKUNDEN.mitJeton,
      "l'app met > 40 s à se poser en production (K-1714) : 40 s rendaient « aucune session »")
      .toBeGreaterThan(40);
    // Et la garde l'applique VRAIMENT : on lit le budget qu'elle s'est donné
    // sur un écran qui répond tout de suite (le banc ne poireaute pas 150 s).
    const avecJeton = await sitzungAmSchirm(seite("angemeldet", "Datencenter"), { jetonLebt: true, takt: 50 });
    const sansJeton = await sitzungAmSchirm(seite("angemeldet", "Datencenter"), { jetonLebt: false, takt: 50 });
    expect(avecJeton.geplant_sekunden).toBe(SITZUNG_SCHIRM_SEKUNDEN.mitJeton);
    expect(sansJeton.geplant_sekunden).toBe(SITZUNG_SCHIRM_SEKUNDEN.ohneJeton);
  });
});

// ------------------------------------------------------------
//  LE CÂBLAGE. La décision est prouvée ci-dessus, sur la garde réelle ;
//  reste à prouver que les deux appelants la LISENT. `schirm.mjs` et
//  `porte.mjs` sont des lauf autonomes (top-level await, Chrome ouvert à
//  l'import) : on ne les importe pas, on lit leur code — et seulement
//  leur code, jamais leurs commentaires.
// ------------------------------------------------------------
describe("K-1713 · SCHIRM et la Porte lisent le verdict de la garde", () => {
  const code = ohneKommentar(SCHIRM);

  it("⑦ SCHIRM donne le jeton à la garde — sans lui, elle ne peut ni attendre ni conclure", () => {
    expect(code).toMatch(/sitzungAmSchirm\(sonde,\s*\{\s*jetonLebt:\s*!!befund\.lebt/);
  });

  it("⑧ le motif du saut vient de la garde, et la phrase du n°364 ne survit que sans profil", () => {
    expect(code, "le motif de la garde est celui qu'on écrit").toMatch(/ligne\.motif = PROFIL\s*\n?\s*\?\s*\(sprungGrund \|\|/);
    // La phrase reste, en dernier recours, pour un profil dont la garde
    // n'a rien pu dire (page illisible) : elle n'est plus le cas GÉNÉRAL.
    const nAucune = (code.match(/ne porte AUCUNE session/g) || []).length;
    expect(nAucune, "une seule occurrence, en repli").toBe(1);
  });

  it("⑨ le verdict et le code de sortie : VERT 0, ROUGE 1, SANS MESURE 2 — jamais un vert sur un lauf sans mesure", () => {
    expect(code).toMatch(/if \(ohneMessung && rapport\.verdict === "VERT"\) rapport\.verdict = "OHNE MESSUNG";/);
    expect(code).toMatch(/process\.exitCode = rapport\.verdict === "VERT" \? 0 : \(rapport\.verdict === "OHNE MESSUNG" \? 2 : 1\);/);
  });

  it("⑩ le rapport porte le fait : combien de sondes sautées, pourquoi, et ce que le lecteur doit en conclure", () => {
    expect(code).toMatch(/rapport\.ohne_messung = \{/);
    expect(code).toMatch(/uebersprungen:/);
    expect(SCHIRM).toMatch(/ROUGE D'INSTRUMENT/);
  });

  it("⑪ la Porte (P7) nomme « SANS MESURE » au lieu de laisser chercher un défaut de l'app", () => {
    const p = ohneKommentar(PORTE);
    expect(p).toMatch(/if \(r\.verdict === "OHNE MESSUNG"\)/);
    expect(p).toMatch(/compte\.instrument = "SANS MESURE";/);
  });
});
