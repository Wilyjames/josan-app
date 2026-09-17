// ============================================================
//  V10 · 03.09.2026 (soir) — QUATRE DEFAUTS DE L'INSTRUMENT, REPARES
//  ET TENUS PAR UN BANC QUI LES REJOUE.
//
//  K-1761 §1 · SCHIRM ne traversait JAMAIS la porte « Profil wählen » — le
//           rappel `aufProfilwahl` etait offert par gemeinsam.mjs et
//           branche NULLE PART (30 sondes sautees sur 35).
//  K-1761 §2 · la page de garde abandonnait sur un ERR_ABORTED TRANSITOIRE,
//           un seul essai, 29 sondes perdues.
//  K-1761 §3 · un lauf qui n'avait mesure que 5 sondes sur 34 rendait VERT
//           (exit 0) : la garde de K-1713 n'armait que si le JETON
//           VIVAIT, et le couloir part `--ohne-sitzung` depuis K-1715 §1.
//  K-1755 · l'Œil photographiait une AUTRE image du film que celle qu'il
//           declarait avoir gelee, et son faux ECART etait indiscernable
//           d'une regression de l'app (la ronde en depose un konstat).
//
//  CES BANCS NE LISENT PAS LE CODE POUR JUGER : ils JOUENT les fonctions
//  reelles — la garde `sitzungAmSchirm` et le clic `klickText` de
//  gemeinsam.mjs contre un ecran qui se comporte comme celui du 03.09,
//  le verdict `laufVerdikt` de SCHIRM, le jugement `gelUrteil` de l'Œil.
//  Les seules assertions de TEXTE sont des assertions de CABLAGE (les
//  lauf autonomes ouvrent Chrome a l'import : personne ne les importe),
//  et elles lisent le code sans ses commentaires.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sitzungAmSchirm, klickText } from "../../scripts/v10/gemeinsam.mjs";
import { laufVerdikt } from "../../scripts/v10/schirm/verdikt.mjs";
import { gelUrteil, pixelWort } from "../../scripts/v10/oeil/gel.mjs";

const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const SCHIRM = lire("../../scripts/v10/schirm/schirm.mjs");
const OEIL = lire("../../scripts/v10/oeil/oeil.mjs");
const PORTE = lire("../../scripts/v10/porte/porte.mjs");
const sansCommentaires = (s) => s.replace(/^[ \t]*[/][/].*$/gm, "");

// ------------------------------------------------------------
//  L'ECRAN DU 03.09 : « Profil wählen · Wähle dein Profil, um
//  fortzufahren. · 👑 » — mesure au diagnostic isole (schirmDeutung
//  rendait « profilwahl » des la 3e seconde, STABLE a 3/8/15/30 s). Le
//  clic sur le libelle « 👑 Administrator » (Q22 : le libelle QUI
//  ACTIVE) rendait « angemeldet » des la 3e seconde.
//
//  Cette page-ci n'imite PAS la lecture : `evaluate` execute pour de vrai
//  les fonctions de gemeinsam.mjs (schirmLesen ET klickText) contre un
//  document qui change quand on le clique.
// ------------------------------------------------------------
function ecranMitProfilwahl({ tuiles = ["👑 Administrator", "Julia Frank"] } = {}) {
  const etat = { zustand: "profilwahl", clics: [] };
  const elementDe = (texte) => ({
    innerText: texte, textContent: texte,
    offsetParent: {}, getClientRects: () => [{}],
    scrollIntoView() {},
    click() { etat.clics.push(texte); if (texte.includes("Administrator")) etat.zustand = "angemeldet"; },
  });
  const doc = {
    get body() { return { innerText: etat.zustand === "angemeldet" ? "JOSAN COCKPIT GESCHÄFTSFÜHRUNG PLANUNG" : "Profil wählen · Wähle dein Profil, um fortzufahren. · 👑" }; },
    querySelector: (s) => {
      if (s === "nav.side-nav") return etat.zustand === "angemeldet" ? {} : null;
      if (s === ".pw-h1") return etat.zustand === "profilwahl" ? {} : null;
      return null;
    },
    querySelectorAll: (s) => {
      if (s === "form") return [];
      // Le selecteur de `klickText` : les tuiles du choix de profil.
      return etat.zustand === "profilwahl" ? tuiles.map(elementDe) : [];
    },
  };
  return {
    etat,
    evaluate: async (fn, ...args) => {
      const avant = globalThis.document;
      globalThis.document = doc;
      try { return await fn(...args); } finally { globalThis.document = avant; }
    },
  };
}

describe("K-1761 §1 · la porte « Profil wählen » se traverse, elle ne se contourne pas", () => {
  it("① L'ETAT DENONCE — sans rappel, la garde reste PLANTEE devant la porte et ne voit jamais l'app", async () => {
    const page = ecranMitProfilwahl();
    const r = await sitzungAmSchirm(page, { jetonLebt: true, sekunden: 1, takt: 100 });
    expect(r.zustand, "l'ecran attend un clic que personne ne donne").toBe("profilwahl");
    expect(r.profilwahlDurchschritten, "aucune porte traversee").toBe(false);
    expect(page.etat.clics, "aucun clic n'est parti").toEqual([]);
  });

  it("② REPARE — avec le rappel que schirm.mjs branche desormais, la porte est traversee et l'app se rend", async () => {
    const page = ecranMitProfilwahl();
    // Exactement le geste de schirm.mjs : klickText sur le nom du profil.
    const r = await sitzungAmSchirm(page, {
      jetonLebt: true, sekunden: 5, takt: 100,
      aufProfilwahl: (p) => klickText(p, "Administrator"),
    });
    expect(r.profilwahlDurchschritten, "la porte a ete traversee").toBe(true);
    expect(page.etat.clics, "le libelle QUI ACTIVE a ete clique (Q22)").toEqual(["👑 Administrator"]);
    expect(r.zustand, "la barre laterale est rendue : l'app travaille").toBe("angemeldet");
    expect(r.lebt).toBe(true);
    expect(r.sprungGrund, "plus aucune sonde « sitzung » ne saute").toBeNull();
  });

  it("③ le rappel NOMME le profil : une tuile absente ne se contourne pas en silence", async () => {
    const page = ecranMitProfilwahl({ tuiles: ["Julia Frank"] });
    const r = await sitzungAmSchirm(page, {
      jetonLebt: true, sekunden: 1, takt: 100,
      aufProfilwahl: (p) => klickText(p, "Administrator"),
    });
    expect(page.etat.clics, "aucune tuile ne porte ce nom : rien n'est clique au hasard").toEqual([]);
    expect(r.zustand).toBe("profilwahl");
  });

  it("④ CABLAGE — schirm.mjs passe le rappel aux TROIS portes (les deux gardes et le geste du coffre)", () => {
    const code = sansCommentaires(SCHIRM);
    expect(code, "le rappel existe et clique le profil").toMatch(/klickText\(page,\s*PROFIL_NAME\)/);
    // 16.09.2026 — LE CHIFFRE « 3 » ÉTAIT UNE PHOTO, PAS LA RÈGLE. La règle est
    // que CHAQUE porte de session passe le rappel ; le 14.09 la campagne a
    // ajouté une porte (`anmeldenVt2609ImFenster`) et une prise de session de
    // plus, toutes deux câblées — et ce banc rendait « expected 5 to be 3 »
    // sur un câblage complet. On compte donc les portes ET les rappels, et on
    // exige qu'ils soient aussi nombreux : une porte de plus sans rappel
    // rougit toujours, une porte de plus câblée ne rougit plus.
    const portes = (code.match(/\b(?:sitzungAmSchirm|anmeldenImFenster|anmeldenVt2609ImFenster)\(sonde\b/g) || []).length;
    const n = (code.match(/aufProfilwahl:\s*durchDieProfilwahl/g) || []).length;
    expect(portes, "au moins les trois portes d'origine").toBeGreaterThanOrEqual(3);
    expect(n, `chaque porte passe le rappel (${portes} porte(s), ${n} rappel(s))`).toBe(portes);
    expect(code, "le fait est au rapport : rencontree ? traversee ?").toMatch(/rapport\.profilwahl = \{/);
  });
});

describe("K-1761 §2 · une page de garde ne se rend pas sur un seul essai", () => {
  it("⑤ CABLAGE — le goto de la page de garde est rejoue, et l'echec final NOMME les essais", () => {
    const code = sansCommentaires(SCHIRM);
    expect(code).toMatch(/for \(let essai = 1; essai <= 3; essai\+\+\)/);
    expect(code).toMatch(/versucheGoto\.push/);
    expect(code, "l'echec dit combien de fois on a essaye").toMatch(/n'a pas pu etre ouverte en 3 essais/);
  });
});

describe("K-1761 §3 · un lauf qui n'a pas mesure ne rend pas un vert — jeton ou pas", () => {
  // L'etat EXACT de SCHIRM-COULOIR-A-LOKAL2.json : 29 sondes sautees,
  // 5 vertes, JETON ABSENT (le couloir part --ohne-sitzung, K-1715 §1),
  // et l'ancien code rendait « SCHIRM: VERT », exit 0.
  const laufLokal2 = () => ({
    geplant: 34,
    sondes: [
      ...Array.from({ length: 5 }, (_, i) => ({ nom: `publique-${i}`, verdict: "VERT" })),
      ...Array.from({ length: 29 }, (_, i) => ({ nom: `sitzung-${i}`, verdict: "UEBERSPRUNGEN", motif: "le profil fourni ne porte AUCUNE session (n°364)" })),
    ],
    ohneMessung: false,   // le jeton est ABSENT : la premisse de K-1713 est fausse
    sprungGrund: null,
    verdict: "VERT",
  });

  it("⑥ DEFAUT REPARE — 29 sondes sautees sur 34, jeton ABSENT : SANS MESURE et exit 2, jamais VERT/0", () => {
    const r = laufVerdikt(laufLokal2());
    expect(r.verdict, "le vert menteur de LOKAL2 ne revient pas").toBe("OHNE MESSUNG");
    expect(r.exitCode).toBe(2);
    expect(r.uebersprungen).toBe(29);
    expect(r.gespielt).toBe(5);
    expect(r.sprungGrund).toMatch(/SANS MESURE/);
    expect(r.sprungGrund, "le compte est dans le motif").toMatch(/29 sonde\(s\) sur 34/);
  });

  it("⑦ le motif de la page de garde, quand il existe, l'emporte — c'est lui qui repare", () => {
    const r = laufVerdikt({ ...laufLokal2(), ohneMessung: true, sprungGrund: "SANS MESURE : le coffre n'est pas pose" });
    expect(r.verdict).toBe("OHNE MESSUNG");
    expect(r.sprungGrund).toBe("SANS MESURE : le coffre n'est pas pose");
  });

  it("⑧ LE ROUGE L'EMPORTE — un fait mesure et faux vaut plus qu'une absence de mesure (exit 1)", () => {
    const r = laufVerdikt({ ...laufLokal2(), verdict: "ROUGE" });
    expect(r.verdict).toBe("ROUGE");
    expect(r.exitCode).toBe(1);
    expect(r.ohneMessung, "l'absence de mesure reste dite au rapport").toBe(true);
  });

  it("⑨ ET LE VERT RESTE POSSIBLE — un lauf qui a tout joue rend VERT, exit 0", () => {
    const r = laufVerdikt({ geplant: 3, sondes: [{ verdict: "VERT" }, { verdict: "VERT" }, { verdict: "VERT" }], verdict: "VERT" });
    expect(r.verdict).toBe("VERT");
    expect(r.exitCode).toBe(0);
    expect(r.ohneMessung).toBe(false);
    expect(r.uebersprungen).toBe(0);
  });

  it("⑩ CABLAGE — schirm.mjs prend son verdict de cette fonction-la", () => {
    const code = sansCommentaires(SCHIRM);
    // 04.09.2026 · K-1928 — l'import s'est ELARGI (messungVerdikt,
    // daumenVerdikt : la meme loi, un cran plus fin). Ce qui compte pour
    // K-1755, et que la garde continue d'exiger, c'est que `laufVerdikt`
    // vienne de verdikt.mjs et de nulle part ailleurs — pas que la liste
    // des noms importes reste figee a un seul.
    expect(code).toMatch(/import \{[^}]*\blaufVerdikt\b[^}]*\} from "\.\/verdikt\.mjs";/);
    expect(code).toMatch(/laufVerdikt\(\{/);
    expect(code).toMatch(/ohneMessung = urteilDesLaufs\.ohneMessung;/);
    expect(code, "K-1713 tient toujours : VERT 0, ROUGE 1, SANS MESURE 2")
      .toMatch(/process\.exitCode = rapport\.verdict === "VERT" \? 0 : \(rapport\.verdict === "OHNE MESSUNG" \? 2 : 1\);/);
  });
});

describe("K-1755 · l'Œil n'accuse pas l'app d'une image dont il n'est pas sur", () => {
  // Le gel INSCRIT au rapport du lauf de 16:45 : reussi, sur les quatre
  // champs. C'est ce gel-la qui autorisait le mot « ECART ».
  const gelInscrit = [{ readyState: 4, currentTime: 0, paused: true, peint: "frame", gele: true }];

  it("⑪ DEFAUT REJOUE — gel inscrit VERT mais video repartie au declic : la cellule est un TROU, jamais un ECART", () => {
    const auDeclic = [{ readyState: 4, currentTime: 3.48, paused: false, derive_seit_dem_gel: true, gele: false }];
    const u = gelUrteil(gelInscrit, auDeclic);
    expect(u.derive, "la video a bouge entre le gel et le declic").toBe(true);
    expect(u.gelOk).toBe(false);
    expect(u.grund).toMatch(/BOUGE entre le gel et le declic/);
    // LE POINT QUI COUTE : ronde.mjs l.349 fait de « ECART » un rouge et
    // l.357 depose un konstat de REGRESSION contre l'app.
    const mot = pixelWort({ gelOk: u.gelOk, pixelsIdentiques: false });
    expect(mot, "18fa78ca32d0927f n'accuse plus l'app").toBe("GEL_IMPOSSIBLE");
    expect(mot).not.toBe("ECART");
  });

  it("⑫ une video REPOSEE au declic (elle avait derive, on l'a regelee) reste un TROU : le declic a eu lieu apres", () => {
    const auDeclic = [{ readyState: 4, currentTime: 0, paused: true, derive_seit_dem_gel: true, gele: true }];
    expect(gelUrteil(gelInscrit, auDeclic).gelOk).toBe(false);
  });

  it("⑬ L'INSTRUMENT N'EST PAS AVEUGLE POUR AUTANT — gel tenu aux deux instants : ECART reste ECART", () => {
    const auDeclic = [{ readyState: 4, currentTime: 0, paused: true, derive_seit_dem_gel: false, gele: true }];
    const u = gelUrteil(gelInscrit, auDeclic);
    expect(u.gelOk).toBe(true);
    expect(pixelWort({ gelOk: true, pixelsIdentiques: false }), "une vraie regression se dit encore").toBe("ECART");
    expect(pixelWort({ gelOk: true, pixelsIdentiques: true })).toBe("IDENTIQUES");
    expect(pixelWort({ gelOk: true, pixelsIdentiques: null })).toBe("SANS_REFERENCE");
    expect(pixelWort({ approuver: true, gelOk: true, pixelsIdentiques: true })).toBe("REFERENCE_POSEE");
  });

  it("⑭ n426/K-0085 tient : un gel qui n'a jamais pris reste un TROU (le poster photographie)", () => {
    const jamais = [{ readyState: 0, currentTime: 0, paused: true, peint: "poster", gele: false }];
    const u = gelUrteil(jamais, [{ readyState: 0, currentTime: 0, paused: true, derive_seit_dem_gel: false, gele: false }]);
    expect(u.gelOk).toBe(false);
    expect(pixelWort({ gelOk: false, pixelsIdentiques: false })).toBe("GEL_IMPOSSIBLE");
  });

  it("⑮ CABLAGE — l'Œil relit le gel A LA SECONDE DU DECLIC, et les DEUX gels vont au rapport", () => {
    const code = sansCommentaires(OEIL);
    expect(code, "un second releve existe").toMatch(/const gelAmKlick = await page\.evaluate\(/);
    expect(code).toMatch(/derive_seit_dem_gel/);
    // 03.09.2026 (soir, supervision K-1778) — L'ASSERTION D'HIER PROUVAIT
    // UN JUMEAU. Elle figeait la copie a la main de la regle dans l'Œil
    // (`const gelOk = gelVorher && !derive;`) pendant que les tests ⑪..⑭
    // jouaient `gelUrteil`/`pixelWort` de gel.mjs, que l'Œil n'importait
    // PAS : la regle pouvait changer ici sans rougir nulle part. L'Œil
    // prend desormais sa decision de gel.mjs, et c'est CELA qu'on exige.
    expect(code, "l'Œil importe la regle, il ne la recopie pas")
      .toMatch(/import \{ gelUrteil, pixelWort(?:, zelleRot)? \} from "\.\/gel\.mjs";/);
    expect(code, "et il en prend son verdict de gel")
      .toMatch(/const \{ gelOk, derive \} = gelUrteil\(gel, gelAmKlick\);/);
    expect(code, "comme le mot des pixels")
      .toMatch(/pixels: pixelWort\(\{ approuver: APPROUVER, gelOk, pixelsIdentiques \}\)/);
    expect(code, "et plus aucune copie de la regle ne traine")
      .not.toMatch(/const gelOk = gelVorher && !derive;/);
    expect(code, "les deux gels sont lisibles au rapport").toMatch(/gel_am_klick: gelAmKlick/);
    // L'ORDRE EST LE FAIT : le releve du declic vient APRES la mesure des
    // lois et JUSTE AVANT l'obturateur. Un releve place ailleurs ne
    // prouverait rien.
    const iLois = code.indexOf("const lois = await page.evaluate(MESURE_LOIS");
    const iKlick = code.indexOf("const gelAmKlick = await page.evaluate(");
    const iFoto = code.indexOf("await page.screenshot(");
    expect(iLois).toBeGreaterThan(0);
    expect(iKlick, "apres la mesure des lois").toBeGreaterThan(iLois);
    expect(iFoto, "et avant le declic").toBeGreaterThan(iKlick);
  });
});

describe("K-1744 · « SUR » se dit du lancer QUI A DECIDE, pas du precedent", () => {
  it("⑯ CABLAGE — l'arbre est rephotographie JUSTE AVANT la reprise et relu apres", () => {
    const p = sansCommentaires(PORTE);
    // L'etat denonce : `bewegt` calcule une fois, sur l'empreinte d'AVANT
    // le premier lancer, et recopie tel quel dans l'attribution.
    expect(p, "une empreinte neuve avant le second lancer").toMatch(/const vorZweitem = abdruck\(repo\);\s*\n\s*r = spawnSync/);
    expect(p, "et relue apres lui").toMatch(/const bewegtBeiReprise = gewandert\(repo, vorZweitem\);/);
    expect(p, "« SUR » ne se dit plus que d'un sol qui bougeait ENCORE")
      .toMatch(/bewegtBeiReprise\.length \? \{ attribution: "SUR"/);
    expect(p, "un sol redevenu tranquille rend UNSICHER, avec sa phrase")
      .toMatch(/attribution: "UNSICHER"/);
    expect(p).toMatch(/attribution_grund:/);
  });
});
