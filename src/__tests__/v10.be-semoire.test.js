// ============================================================
//  V10 · LES SEMOIRS DU BLOC BE : UNE ANCRE VERTE SE REJOUE QUAND SON
//  CONSOMMATEUR EST ROUGE, ET LE CONDUCTEUR SEME ET RETIRE SOUS CONDITION.
//
//  CE QUE LE TOUR 4 (23.09 → 24.09, 298/469) A MESURE. `be-lauf --nur-offen`
//  ecarte toute ancre deja PASS. Or plusieurs ancres sont des SEMOIRS : leur
//  geste laisse dans le monde la precondition d une ancre d un autre profil
//  (pm-nachtrag-circuit → chefin-nachtrag → pm-nachtrag-abrechnen ;
//  kraftstoff-annehmen → mitarbeiter-kraftstoff-beleg). Le semoir vert ne se
//  rejouait plus jamais, et le consommateur trouvait la place vide a chaque
//  tour. Et les semoirs HORS des 469 (tables SAAT : be-hub, ziel-el,
//  kraftstoff-saat) vivaient dans une constante du conducteur, sans leurs
//  retraits.
//
//  CE QUE CE BANC TIENT.
//   ① docs/AUTOPILOT/VT2609/BE-SEMOIRE.json ne nomme que des ancres qui
//     EXISTENT dans BE-PLAN.json, sous leur profil ; chaque entree dit
//     pourquoi, prouve par le code, et dit si son semoir est idempotent ;
//   ② la table est sans cycle ;
//   ③ `zuRejouer` (be-lauf.mjs, pure) rend exactement les ancres PASS dont un
//     consommateur n est pas PASS, de proche en proche, et rien d autre ;
//     « à confirmer » et « aktiv: false » n agissent pas ;
//   ④ sans table, --nur-offen fait ce qu il faisait ;
//   ⑤ les semoirs SAAT existent dans leur lot, gardent l ordre du conducteur
//     (be-hub, ziel-el, kraftstoff-saat, puis les retraits en fin de tour), et
//     `saatFaellig` (pure) ne retire un objet que quand TOUS ses consommateurs
//     sont PASS, une fois par pose ; leur registre n est pas un BEWEIS ;
//   ⑧ (24.09.2026) le rejeu sous un autre compte (UMSPIELER, be-lauf.mjs) :
//     ses ancres existent sous leur profil, ses semoirs de rejeu sont dans la
//     table avec `wann: "umspieler"` et se decident par `umspielerSaatFaellig`
//     (pure), le lauf principal laisse ses ancres de cote, le conducteur n a
//     plus sa propre copie de la table ; et deux contrats de noms entre lots
//     (le Stornokasten de material-1 / einsatzleiter-2, les joueurs du lot
//     fuhrpark-4) disent la meme chose des deux cotes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  zuRejouer, semoireLesen, semoirAktiv, saatFaellig, SEMOIRE_DATEI,
  UMSPIELER, umspielerVon, umspielerAnker, umspielerSaatFaellig,
  letzterVerdikt, registerDa,
} from "../../scripts/v10/kampagne/be-lauf.mjs";
// 24.09.2026 — le contrat des semences Kraftstoff qui PORTENT un justificatif
// (decision de Proprietaire, 14 h). Module sans effet a l import : des fonctions
// pures, et deux fonctions qui ne s executent que DANS la page.
import {
  KS_SAAT_KETTEN, KS_SAAT_ENTSCHEIDER, KS_SAAT_VERBRAUCHER, ksSaatMarke, ksKetteToken, ksBelegEtikett,
  saatKetteFaellig, ksBelegeOeffnen, ksBelegMangel,
} from "../../scripts/v10/schirm/proben/be/_ks-beleg.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const PLAN = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json"), "utf8"));
const LOTS = join(RACINE, "scripts", "v10", "schirm", "proben", "be");
const TABLE = semoireLesen();
// n°66 (C3 NP-1220) : un NOM de paie (« lohn » n'importe où, toute casse, et les fichiers de paie nommés) — jamais ouvert.
const PAIE_NOM = /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|maLohnSicht|lohnPruefung/i;

const profilVon = new Map(PLAN.zeilen.map((z) => [z.anker, z.profil]));
const zeilenVon = (profil) => PLAN.zeilen.filter((z) => z.profil === profil).sort((a, b) => (a.pdf || 0) - (b.pdf || 0));
const PROFILE = [...new Set(PLAN.zeilen.map((z) => z.profil))];
const schluessel = (s) => { const [p, ...rest] = String(s).split(":"); return { profil: p, anker: rest.join(":") }; };

/** Un registre ou tout est PASS, sauf ce qu on nomme. */
const registerAlles = (ausser = {}) => {
  const r = {};
  for (const z of PLAN.zeilen) r[`${z.profil}:${z.anker}`] = "PASS";
  return Object.assign(r, ausser);
};

describe("① la table des semoirs nomme des ancres du plan", () => {
  it("existe et porte ses deux listes", () => {
    expect(TABLE, `table absente : ${SEMOIRE_DATEI}`).not.toBeNull();
    expect(Array.isArray(TABLE.semoire) && TABLE.semoire.length > 0).toBe(true);
    expect(Array.isArray(TABLE.saat) && TABLE.saat.length > 0).toBe(true);
  });

  it("chaque semoir et chaque consommateur existe dans BE-PLAN.json, sous SON profil", () => {
    const fautes = [];
    const pruefe = (k, wo) => {
      const { profil, anker } = schluessel(k);
      if (!profilVon.has(anker)) fautes.push(`${wo} : ${k} — ancre inconnue du plan`);
      else if (profilVon.get(anker) !== profil) fautes.push(`${wo} : ${k} — l ancre appartient au profil « ${profilVon.get(anker)} »`);
    };
    for (const e of TABLE.semoire) for (const k of [e.semoir, ...(e.verbraucher || [])]) pruefe(k, e.semoir);
    for (const s of TABLE.saat) for (const k of s.verbraucher || []) pruefe(k, `${s.profil}:${s.nom}`);
    expect(fautes).toEqual([]);
  });

  it("chaque entree dit pourquoi, avec quelle preuve, sous quel statut, et si son semoir est idempotent", () => {
    for (const e of TABLE.semoire) {
      const wer = `${e.semoir} → ${(e.verbraucher || []).join(", ")}`;
      expect(Array.isArray(e.verbraucher) && e.verbraucher.length > 0, wer).toBe(true);
      expect(String(e.warum || "").length, `warum vide : ${wer}`).toBeGreaterThan(20);
      expect(Array.isArray(e.beweis) && e.beweis.length > 0, `aucune preuve : ${wer}`).toBe(true);
      expect(["prouvé", "à confirmer"], `statut : ${wer}`).toContain(e.statut);
      expect(typeof e.idempotent, `idempotent : ${wer}`).toBe("boolean");
      if ("aktiv" in e) expect(typeof e.aktiv, `aktiv : ${wer}`).toBe("boolean");
      if (e.aktiv === false || (e.statut === "prouvé" && e.idempotent === false)) {
        expect(String(e.achtung || "").length, `une entree hors service ou non idempotente dit pourquoi : ${wer}`).toBeGreaterThan(20);
      }
      expect(e.verbraucher, `un semoir ne se consomme pas lui-meme : ${wer}`).not.toContain(e.semoir);
    }
  });

  it("chaque preuve cite un lot qui existe", () => {
    const fautes = [];
    let paieAusgeschlossen = 0;   // n°66 (C3 NP-1220) : une preuve dont le CHEMIN est un nom de paie n'est jamais ouverte (exclue par le nom, comptée)
    const alle = [...TABLE.semoire.map((e) => [e.semoir, e.beweis]), ...TABLE.saat.map((s) => [`${s.profil}:${s.nom}`, s.beweis || []])];
    for (const [wer, beweise] of alle) for (const b of beweise) {
      const m = /^(scripts\/[^:]+\.mjs):\d+/.exec(b);
      if (!m) { fautes.push(`${wer} : preuve sans fichier:ligne — ${b}`); continue; }
      if (PAIE_NOM.test(m[1])) { paieAusgeschlossen++; continue; }
      try { readFileSync(join(RACINE, m[1])); } catch { fautes.push(`${wer} : ${m[1]} n existe pas`); }
    }
    expect(fautes).toEqual([]);
    expect(paieAusgeschlossen, "preuves de paie exclues par le nom (limite déclarée, n°66)").toBe(7);
  });
});

describe("② la table est sans cycle", () => {
  it("aucun semoir ne depend, de proche en proche, de son propre consommateur", () => {
    const kanten = new Map();
    for (const e of TABLE.semoire) kanten.set(e.semoir, [...(kanten.get(e.semoir) || []), ...e.verbraucher]);
    const etat = new Map(); // 1 = en cours, 2 = fini
    const zyklen = [];
    const besuch = (k, pfad) => {
      if (etat.get(k) === 2) return;
      if (etat.get(k) === 1) { zyklen.push([...pfad, k].join(" → ")); return; }
      etat.set(k, 1);
      for (const v of kanten.get(k) || []) besuch(v, [...pfad, k]);
      etat.set(k, 2);
    };
    for (const k of kanten.keys()) besuch(k, []);
    expect(zyklen).toEqual([]);
  });
});

describe("③ zuRejouer rend les semoirs PASS dont un consommateur n est pas PASS", () => {
  const T = {
    semoire: [
      { semoir: "projektmanager:pm-nachtrag-circuit", verbraucher: ["gf:chefin-nachtrag"], statut: "prouvé", idempotent: false },
      { semoir: "gf:chefin-nachtrag", verbraucher: ["projektmanager:pm-nachtrag-abrechnen"], statut: "prouvé", idempotent: false },
      { semoir: "kraftstoff:kraftstoff-annehmen", verbraucher: ["mitarbeiter:mitarbeiter-kraftstoff-beleg"], statut: "prouvé", idempotent: true },
      { semoir: "mitarbeiter:mitarbeiter-urlaub", verbraucher: ["einsatzleiter:einsatzleiter-freigabe-decider"], statut: "à confirmer", idempotent: true },
      { semoir: "lohn:lohn-klaerung-fragen", verbraucher: ["einsatzleiter:einsatzleiter-durch-klaerung-lohn"], statut: "prouvé", idempotent: false, aktiv: false },
    ],
  };

  it("un consommateur rouge fait rejouer son semoir vert, et le dit", () => {
    const reg = registerAlles({ "mitarbeiter:mitarbeiter-kraftstoff-beleg": "BLOCKED" });
    expect(zuRejouer(zeilenVon("kraftstoff"), reg, T))
      .toEqual([{ profil: "kraftstoff", anker: "kraftstoff-annehmen", fuer: ["mitarbeiter:mitarbeiter-kraftstoff-beleg"] }]);
  });

  it("un consommateur vert ne fait rien rejouer", () => {
    expect(zuRejouer(zeilenVon("kraftstoff"), registerAlles(), T)).toEqual([]);
  });

  it("un semoir qui n est pas PASS n y figure pas : --nur-offen le rejoue deja", () => {
    const reg = registerAlles({ "kraftstoff:kraftstoff-annehmen": "BLOCKED", "mitarbeiter:mitarbeiter-kraftstoff-beleg": "BLOCKED" });
    expect(zuRejouer(zeilenVon("kraftstoff"), reg, T)).toEqual([]);
  });

  it("un consommateur jamais joue compte comme non PASS", () => {
    const reg = registerAlles();
    delete reg["mitarbeiter:mitarbeiter-kraftstoff-beleg"];
    expect(zuRejouer(zeilenVon("kraftstoff"), reg, T).map((x) => x.anker)).toEqual(["kraftstoff-annehmen"]);
  });

  it("de proche en proche : le semoir d un consommateur vert qui doit lui-meme se rejouer", () => {
    const reg = registerAlles({ "projektmanager:pm-nachtrag-abrechnen": "BLOCKED" });
    expect(zuRejouer(zeilenVon("gf"), reg, T)).toEqual([
      { profil: "gf", anker: "chefin-nachtrag", fuer: ["projektmanager:pm-nachtrag-abrechnen"] },
    ]);
    expect(zuRejouer(zeilenVon("projektmanager"), reg, T)).toEqual([
      { profil: "projektmanager", anker: "pm-nachtrag-circuit", fuer: ["gf:chefin-nachtrag → projektmanager:pm-nachtrag-abrechnen"] },
    ]);
  });

  it("« à confirmer » et « aktiv: false » n agissent pas", () => {
    const reg = registerAlles({
      "einsatzleiter:einsatzleiter-freigabe-decider": "BLOCKED",
      "einsatzleiter:einsatzleiter-durch-klaerung-lohn": "BLOCKED",
    });
    expect(zuRejouer(zeilenVon("mitarbeiter"), reg, T)).toEqual([]);
    expect(zuRejouer(zeilenVon("lohn"), reg, T)).toEqual([]);
    expect(semoirAktiv(T.semoire[3])).toBe(false);
    expect(semoirAktiv(T.semoire[4])).toBe(false);
    expect(semoirAktiv(T.semoire[0])).toBe(true);
  });

  it("le registre se donne en Map ou en objet, en statut ou en ligne entiere", () => {
    const alsMap = new Map(Object.entries(registerAlles()).map(([k, v]) => [k, { statut: v }]));
    alsMap.set("mitarbeiter:mitarbeiter-kraftstoff-beleg", { statut: "FAIL", grund: "x" });
    expect(zuRejouer(zeilenVon("kraftstoff"), alsMap, T).map((x) => x.anker)).toEqual(["kraftstoff-annehmen"]);
    expect(zuRejouer(zeilenVon("kraftstoff"), alsMap, T.semoire).map((x) => x.anker)).toEqual(["kraftstoff-annehmen"]);
  });

  it("ne rend jamais une ancre hors de `zeilen`", () => {
    const reg = registerAlles({ "mitarbeiter:mitarbeiter-kraftstoff-beleg": "FAIL" });
    const nur = zeilenVon("kraftstoff").filter((z) => z.anker !== "kraftstoff-annehmen");
    expect(zuRejouer(nur, reg, T)).toEqual([]);
  });

  it("sur la VRAIE table : un monde tout vert ne rejoue rien, dans aucun profil", () => {
    for (const p of PROFILE) expect(zuRejouer(zeilenVon(p), registerAlles(), TABLE), p).toEqual([]);
  });

  it("sur la VRAIE table : chaque consommateur rouge d une entree active fait rejouer son semoir", () => {
    const aktive = TABLE.semoire.filter(semoirAktiv);
    expect(aktive.length).toBeGreaterThan(0);
    for (const e of aktive) {
      const s = schluessel(e.semoir);
      for (const v of e.verbraucher) {
        const treffer = zuRejouer(zeilenVon(s.profil), registerAlles({ [v]: "BLOCKED" }), TABLE).find((x) => x.anker === s.anker);
        expect(treffer, `${e.semoir} pour ${v}`).toBeTruthy();
        expect(treffer.fuer, `${e.semoir} pour ${v}`).toContain(v);
      }
    }
  });
});

describe("④ sans table, --nur-offen fait ce qu il faisait", () => {
  it("une table absente se lit null, et zuRejouer sans table ne rend rien", () => {
    expect(semoireLesen(join(RACINE, "docs", "AUTOPILOT", "VT2609", "BE-SEMOIRE-inexistante.json"))).toBeNull();
    const reg = registerAlles({ "mitarbeiter:mitarbeiter-kraftstoff-beleg": "BLOCKED" });
    for (const leer of [null, [], { semoire: [] }]) expect(zuRejouer(zeilenVon("kraftstoff"), reg, leer)).toEqual([]);
  });
});

describe("⑤ les semoirs SAAT : l ordre du conducteur, et des retraits sous condition", () => {
  const HUB = TABLE.saat.find((s) => s.profil === "einsatzleiter" && s.nom === "be-hub");

  it("chaque semoir SAAT est exporte par un lot de son profil, et ne porte pas le nom d une ancre", () => {
    const fautes = [];
    const saatPaie = [];
    for (const s of TABLE.saat) {
      if (!PROFILE.includes(s.profil)) { fautes.push(`${s.profil}:${s.nom} : profil inconnu du plan`); continue; }
      if (profilVon.has(s.nom)) fautes.push(`${s.profil}:${s.nom} : c est le nom d une ANCRE du plan`);
      // n°66 (C3 NP-1220) : un lot dont le NOM est de la paie n'est jamais ouvert (exclu par le nom AVANT la lecture). Une semence
      // dont le profil est un nom de paie ne peut avoir que des porteurs de paie : NON PROUVÉE (paie), comptée, jamais « verte ».
      const traeger = PAIE_NOM.test(s.profil) ? (saatPaie.push(s.profil), null) : readdirSync(LOTS).filter((f) => !PAIE_NOM.test(f)).filter((f) => f.startsWith(`${s.profil}-`) && f.endsWith(".mjs")).filter((f) => {
        const t = readFileSync(join(LOTS, f), "utf8");
        const i = t.indexOf("export const SAAT");
        return i >= 0 && t.indexOf(`"${s.nom}"`, i) > i;
      });
      if (traeger && !traeger.length) fautes.push(`${s.profil}:${s.nom} : aucun lot be/${s.profil}-*.mjs n exporte SAAT["${s.nom}"]`);
      if (s.wann != null && !["nach-vorspiel", "ende", "umspieler"].includes(s.wann)) fautes.push(`${s.profil}:${s.nom} : wann « ${s.wann} » inconnu`);
      for (const p of s.fuer || []) if (!PROFILE.includes(p)) fautes.push(`${s.profil}:${s.nom} : fuer « ${p} » n est pas un profil du plan`);
      expect(String(s.warum || "").length, `${s.nom} : warum vide`).toBeGreaterThan(20);
    }
    expect(fautes).toEqual([]);
    expect(saatPaie.length, "semences du profil de paie, NON PROUVÉES (paie) — limite déclarée, n°66").toBe(2);
  });

  it("l ordre du conducteur : menages, be-hub, lnb-boxen, material-stornokasten, ziel-el, aufgabe-gestern, kraftstoff-saat, material-uebergabe-saat, ma-uebergabe-saat, lohnabrechnung-m01 puis la Freigabe-Probe et la Klärung du moyeu apres le Vorspiel ; en fin de tour les retraits, lnb-boxen-abbau, les deux retraits material, puis be-hub-abbau en dernier ; les semoirs de rejeu a aucun des deux moments", () => {
    const tour = { profile: PROFILE, register: registerAlles({ "lnb:lnb-entkoppeln": "BLOCKED", "einsatzleiter:einsatzleiter-todos-ziele-bericht": "BLOCKED" }) };
    expect(saatFaellig(TABLE.saat, "nach-vorspiel", tour).map((f) => `${f.s.profil}:${f.s.nom}`))
      .toEqual(["fahrgemeinschaft:fg-reste-abbau", "kraftstoff:ks-reste-abbau", "unterkunft:uk-reste-abbau", "einsatzleiter:be-hub", "einsatzleiter:lnb-boxen", "einsatzleiter:material-stornokasten", "teamleiter:ziel-el", "teamleiter:aufgabe-gestern", "mitarbeiter:kraftstoff-saat", "material:material-uebergabe-saat", "material:ma-uebergabe-saat", "lohn:lohnabrechnung-m01",
        "mitarbeiter:urlaub-samstag", "gf:urlaub-samstag-genehmigen", "lnb:klaerung-el"]);
    expect(saatFaellig(TABLE.saat, "ende", tour).map((f) => `${f.s.profil}:${f.s.nom}`))
      .toEqual(["lohn:lohnabrechnung-m01-zurueck", "gf:urlaub-samstag-storno", "mitarbeiter:urlaub-samstag-quittung", "teamleiter:ziel-el-abbau", "teamleiter:aufgabe-gestern-abbau", "einsatzleiter:lnb-boxen-abbau", "material:ma-uebergabe-saat-quittung", "einsatzleiter:material-stornokasten-abbau", "einsatzleiter:be-hub-abbau"]);
    for (const moment of ["nach-vorspiel", "ende"]) {
      expect(saatFaellig(TABLE.saat, moment, tour).some((f) => f.s.wann === "umspieler"), moment).toBe(false);
    }
    const letzte = TABLE.saat[TABLE.saat.length - 1];
    expect(`${letzte.profil}:${letzte.nom}`).toBe("einsatzleiter:be-hub-abbau");
  });

  // 24.09.2026, decision n°5 — LA FREIGABE-PROBE SANS PAIE. m01 demande le
  // samedi 10.10 (le moyeu l y pose seul), la chefin l accorde, quatre
  // consommateurs jouent, puis la chefin storne et m01 relit le retour.
  it("la Freigabe-Probe : semee apres be-hub et avant tout profil, retiree en fin de tour quand ses quatre consommateurs sont PASS, avant le moyeu", () => {
    const VIER = ["einsatzleiter:einsatzleiter-freigabe-decider", "einsatzleiter:einsatzleiter-freigabe-zuruecknehmen",
      "einsatzleiter:einsatzleiter-unbest-fall-erledigt", "gf:chefin-einsatzfreigabe-zurueck"];
    const name = (s) => `${s.profil}:${s.nom}`;
    const reihe = TABLE.saat.map(name);
    // l ordre dans la table : moyeu, depot de m01, accord de la chefin ; storno, quittance, moyeu retire
    expect(reihe.indexOf("einsatzleiter:be-hub")).toBeLessThan(reihe.indexOf("mitarbeiter:urlaub-samstag"));
    expect(reihe.indexOf("mitarbeiter:urlaub-samstag")).toBeLessThan(reihe.indexOf("gf:urlaub-samstag-genehmigen"));
    expect(reihe.indexOf("gf:urlaub-samstag-storno")).toBeLessThan(reihe.indexOf("mitarbeiter:urlaub-samstag-quittung"));
    expect(reihe.indexOf("mitarbeiter:urlaub-samstag-quittung")).toBeLessThan(reihe.indexOf("einsatzleiter:be-hub-abbau"));
    for (const n of ["mitarbeiter:urlaub-samstag", "gf:urlaub-samstag-genehmigen"]) {
      const s = TABLE.saat.find((x) => name(x) === n);
      expect(s.verbraucher, n).toEqual(VIER);
      expect(s.wann || "nach-vorspiel", n).toBe("nach-vorspiel");
    }
    // le moyeu porte les quatre : il ne part pas avant eux
    for (const v of VIER) expect(HUB.verbraucher, v).toContain(v);
    // un seul consommateur rouge : les deux semoirs se jouent, aucun retrait
    const rouge = { profile: PROFILE, register: registerAlles({ "einsatzleiter:einsatzleiter-unbest-fall-erledigt": "BLOCKED" }) };
    const semis = saatFaellig(TABLE.saat, "nach-vorspiel", rouge).filter((f) => /urlaub-samstag/.test(f.s.nom));
    expect(semis.map((f) => [f.s.nom, f.jouer])).toEqual([["urlaub-samstag", true], ["urlaub-samstag-genehmigen", true]]);
    const retraits = saatFaellig(TABLE.saat, "ende", rouge).filter((f) => /urlaub-samstag/.test(f.s.nom));
    expect(retraits.map((f) => [f.s.nom, f.jouer])).toEqual([["urlaub-samstag-storno", false], ["urlaub-samstag-quittung", false]]);
    for (const f of retraits) expect(f.warum).toMatch(/pas encore PASS/);
    // tout vert : rien ne se seme, les deux retraits se jouent (une fois par pose)
    const vert = { profile: PROFILE, register: registerAlles() };
    expect(saatFaellig(TABLE.saat, "nach-vorspiel", vert).filter((f) => /urlaub-samstag/.test(f.s.nom)).map((f) => f.jouer)).toEqual([false, false]);
    expect(saatFaellig(TABLE.saat, "ende", vert).filter((f) => /urlaub-samstag/.test(f.s.nom)).map((f) => f.jouer)).toEqual([true, true]);
  });

  it("chaque retrait defait un semoir de la table qui declare ses consommateurs", () => {
    for (const s of TABLE.saat.filter((x) => x.abbauVon)) {
      const quelle = TABLE.saat.find((x) => `${x.profil}:${x.nom}` === s.abbauVon);
      expect(quelle, `${s.nom} defait ${s.abbauVon}`).toBeTruthy();
      expect((quelle.verbraucher || []).length, `${s.abbauVon} declare ses consommateurs`).toBeGreaterThan(0);
      // un retrait se joue en fin de tour ; celui d un semoir de rejeu, dans la meme liste de rejeu
      expect(s.wann, `${s.nom} se joue en fin de tour (ou dans la liste de rejeu de sa pose)`).toBe(quelle.wann === "umspieler" ? "umspieler" : "ende");
    }
  });

  it("un semoir se joue si un de ses profils est du tour ; sinon non, et il le dit", () => {
    const nurLohn = saatFaellig(TABLE.saat, "nach-vorspiel", { profile: ["lohn"], register: registerAlles({ "lnb:lnb-entkoppeln": "BLOCKED" }) });
    expect(nurLohn.every((f) => f.jouer === false)).toBe(true);
    expect(nurLohn[0].warum).toMatch(/n est du tour/);
    const gf = saatFaellig(TABLE.saat, "nach-vorspiel", { profile: ["gf"], register: registerAlles() });
    expect(gf.filter((f) => f.jouer).map((f) => f.s.nom)).toEqual(["kraftstoff-saat"]);
  });

  // 24.09.2026 — UN CONSOMMATEUR HORS DE « fuer » NE FAIT PAS JOUER SON
  // SEMOIR, ET RIEN NE LE DIT. `saatFaellig` ne retombe sur les profils des
  // consommateurs QUE si `fuer` est absent (be-lauf.mjs) : des qu il est
  // ecrit, il commande seul. Un profil oublie rend la precondition muette —
  // le tour joue l ancre sans son objet, rend BLOCKED, et son motif accuse un
  // semoir qui n a jamais ete appele. Mesure du 24.09 : « einsatzleiter:
  // be-hub » nomme « gf:chefin-einsatzfreigabe-zurueck » dans ses
  // consommateurs sans porter « gf » dans son `fuer` — un tour du seul profil
  // gf ne posait donc pas le moyeu.
  it("le `fuer` de chaque semoir couvre TOUS les profils de ses consommateurs", () => {
    for (const s of TABLE.saat.filter((x) => !x.abbauVon && (x.verbraucher || []).length && (x.fuer || []).length)) {
      const fuer = new Set(s.fuer);
      const manque = [...new Set(s.verbraucher.map((v) => schluessel(v).profil))].filter((p) => !fuer.has(p));
      expect(manque, `${s.profil}:${s.nom} : ses consommateurs ${manque.join(", ")} ne sont pas dans « fuer » — un tour de ce seul profil ne semerait rien pour eux`).toEqual([]);
    }
  });

  // KETTE — la VRAIE table, la VRAIE fonction du conducteur, et le tour que la
  // reprise du 24.09 va jouer : gf seul, ses deux gestes Kraftstoff et sa
  // Freigabe-Probe rouges. Les quatre semoirs dont ces trois ancres dependent
  // doivent etre joues, dans l ordre de la table, et eux seuls.
  it("un tour du seul profil gf seme be-hub, kraftstoff-saat et la Freigabe-Probe", () => {
    const rouges = {
      "gf:chefin-fuel-annehmen": "BLOCKED",
      "gf:chefin-fuel-ablehnen": "BLOCKED",
      "gf:chefin-einsatzfreigabe-zurueck": "BLOCKED",
    };
    const joues = saatFaellig(TABLE.saat, "nach-vorspiel", { profile: ["gf"], register: registerAlles(rouges) })
      .filter((f) => f.jouer).map((f) => `${f.s.profil}:${f.s.nom}`);
    expect(joues).toEqual([
      "einsatzleiter:be-hub",
      "mitarbeiter:kraftstoff-saat",
      "mitarbeiter:urlaub-samstag",
      "gf:urlaub-samstag-genehmigen",
    ]);
  });

  it("be-hub-abbau attend que TOUS les consommateurs du moyeu soient PASS", () => {
    expect(HUB.verbraucher.length).toBeGreaterThan(10);
    for (const v of [HUB.verbraucher[0], HUB.verbraucher[HUB.verbraucher.length - 1], "lnb:lnb-entkoppeln"]) {
      const f = saatFaellig(TABLE.saat, "ende", { profile: PROFILE, register: registerAlles({ [v]: "BLOCKED" }) })
        .find((x) => x.s.nom === "be-hub-abbau");
      expect(f.jouer, `un seul consommateur rouge (${v}) garde le moyeu`).toBe(false);
      expect(f.warum).toMatch(/pas encore PASS/);
    }
    const alles = saatFaellig(TABLE.saat, "ende", { profile: PROFILE, register: registerAlles() }).find((x) => x.s.nom === "be-hub-abbau");
    expect(alles.jouer).toBe(true);
  });

  it("un retrait ne se joue qu une fois par pose, et un semoir retire ne se reseme pas tant que tout est vert", () => {
    const vert = { profile: PROFILE, register: registerAlles() };
    const stand = new Map([
      ["einsatzleiter:be-hub", { letzte: { statut: "PASS" }, letzterPass: "2026-09-24T01:00:00.000Z" }],
      ["einsatzleiter:be-hub-abbau", { letzte: { statut: "PASS" }, letzterPass: "2026-09-24T09:00:00.000Z" }],
    ]);
    const abbau = saatFaellig(TABLE.saat, "ende", { ...vert, stand }).find((x) => x.s.nom === "be-hub-abbau");
    expect(abbau.jouer).toBe(false);
    expect(abbau.warum).toMatch(/deja retire/);
    // une pose plus recente que le retrait : il redevient jouable
    stand.set("einsatzleiter:be-hub", { letzte: { statut: "PASS" }, letzterPass: "2026-09-25T01:00:00.000Z" });
    expect(saatFaellig(TABLE.saat, "ende", { ...vert, stand }).find((x) => x.s.nom === "be-hub-abbau").jouer).toBe(true);
    // tout vert : ni be-hub ni ziel-el ne se sement (leur retrait les suit) ; kraftstoff-saat, sans retrait, garde la regle du conducteur
    const saat = saatFaellig(TABLE.saat, "nach-vorspiel", vert);
    expect(saat.filter((f) => f.jouer).map((f) => f.s.nom)).toEqual(["fg-reste-abbau", "ks-reste-abbau", "uk-reste-abbau", "kraftstoff-saat", "material-uebergabe-saat", "klaerung-el"]);   // les menages de residus et les semoirs sans retrait restent ; lohnabrechnung-m01 a un retrait : tout vert, il ne se seme pas
  });

  // 24.09.2026 (tour 6c) — LA KLÄRUNG DU MOYEU : semee sous lnb avant le
  // profil einsatzleiter, sans retrait (la reponse de l ancre la fait quitter
  // les « offen »), et le moyeu la porte jusqu a ce que son consommateur soit
  // PASS.
  it("klaerung-el : un semoir lnb pour einsatzleiter-durch-klaerung-ln, apres be-hub, sans retrait, porte par le moyeu", () => {
    const name = (s) => `${s.profil}:${s.nom}`;
    const reihe = TABLE.saat.map(name);
    const k = TABLE.saat.find((s) => name(s) === "lnb:klaerung-el");
    expect(k).toBeTruthy();
    expect(k.verbraucher).toEqual(["einsatzleiter:einsatzleiter-durch-klaerung-ln"]);
    expect(k.fuer).toEqual(["einsatzleiter"]);
    expect(k.wann || "nach-vorspiel").toBe("nach-vorspiel");
    expect(reihe.indexOf("einsatzleiter:be-hub")).toBeLessThan(reihe.indexOf("lnb:klaerung-el"));
    expect(TABLE.saat.some((s) => s.abbauVon === "lnb:klaerung-el")).toBe(false);
    expect(HUB.verbraucher).toContain("einsatzleiter:einsatzleiter-durch-klaerung-ln");
    const rouge = { profile: PROFILE, register: registerAlles({ "einsatzleiter:einsatzleiter-durch-klaerung-ln": "BLOCKED" }) };
    expect(saatFaellig(TABLE.saat, "nach-vorspiel", rouge).find((f) => f.s.nom === "klaerung-el").jouer).toBe(true);
    // sans le profil einsatzleiter dans le tour, rien ne se seme
    expect(saatFaellig(TABLE.saat, "nach-vorspiel", { profile: ["lnb"], register: rouge.register }).find((f) => f.s.nom === "klaerung-el").jouer).toBe(false);
  });

  it("le registre d un semoir n est pas un BEWEIS : ni le registre des 191 pages ni be-bilan ne le lisent", () => {
    const lauf = readFileSync(join(RACINE, "scripts", "v10", "kampagne", "be-lauf.mjs"), "utf8");
    expect(lauf).toContain("`SAAT-BE-${PROFIL}.jsonl`");
    // seiten-abdeckung.test.js lit /^BEWEIS-.*\.jsonl$/, be-bilan /^BEWEIS-BE-.*\.jsonl$/
    expect(/^BEWEIS-.*\.jsonl$/.test("SAAT-BE-mitarbeiter.jsonl")).toBe(false);
    expect(/^BEWEIS-BE-.*\.jsonl$/.test("SAAT-BE-mitarbeiter.jsonl")).toBe(false);
  });
});

// 24.09.2026 — LES BOXES DE LA FAMILLE lnb (tour 6c : 1/15 PASS). Une box par
// ancre lnb qui en consomme une, reposee neuve a chaque tour par le semoir
// « lnb-boxen » (einsatzleiter-2), retiree par « lnb-boxen-abbau ».
describe("⑦ la famille lnb : une box par ancre, a chaque tour", () => {
  const POSE = TABLE.saat.find((s) => s.profil === "einsatzleiter" && s.nom === "lnb-boxen");
  const ABBAU = TABLE.saat.find((s) => s.profil === "einsatzleiter" && s.nom === "lnb-boxen-abbau");

  it("le semoir et son retrait sont dans la table, le retrait avant celui du moyeu", () => {
    expect(POSE, "lnb-boxen").toBeTruthy();
    expect(ABBAU && ABBAU.abbauVon).toBe("einsatzleiter:lnb-boxen");
    const reihe = TABLE.saat.map((s) => `${s.profil}:${s.nom}`);
    expect(reihe.indexOf("einsatzleiter:be-hub")).toBeLessThan(reihe.indexOf("einsatzleiter:lnb-boxen"));
    expect(reihe.indexOf("einsatzleiter:lnb-boxen-abbau")).toBeLessThan(reihe.indexOf("einsatzleiter:be-hub-abbau"));
    expect(POSE.fuer).toEqual(["lnb"]);
  });

  it("les consommateurs de la table sont exactement les ancres du contrat _lnb-boxen.mjs, chacune a SON role", async () => {
    const { LNB_VERBRAUCHER, LNB_BOXEN, lnbBoxenVon, istLnbBox, istLnbKasten } = await import("../../scripts/v10/schirm/proben/be/_lnb-boxen.mjs");
    expect([...POSE.verbraucher].sort()).toEqual([...LNB_VERBRAUCHER].sort());
    const boxen = lnbBoxenVon("2026-10-07");
    const titel = boxen.map((b) => b.titel);
    expect(new Set(titel).size).toBe(titel.length);
    for (const b of boxen) {
      expect(b.titel.startsWith("BE-EL2 LNB-"), b.titel).toBe(true);
      expect(istLnbKasten(`🛠 ${b.titel}`), b.titel).toBe(true);
      // un titre ne repond qu a SON role (« Tag-Quelle » n est ni « Tag-Ziel » ni « Box-Quelle »)
      const treffer = LNB_BOXEN.filter((x) => istLnbBox(b.titel, x.rolle)).map((x) => x.rolle);
      expect(treffer, b.titel).toEqual([b.rolle]);
    }
    expect(istLnbKasten("BE-EL2 Probekasten 2026-10-07")).toBe(false);
    // les boxes du tour vivent hors de la fenetre du Probekasten (jeudi a samedi), la box Rechnung seule le dimanche
    for (const b of LNB_BOXEN) expect([0, 1, 2, 6], b.rolle).toContain(b.spalte);
    expect(LNB_BOXEN.filter((b) => b.spalte === 6).map((b) => b.rolle)).toEqual(["Rechnung"]);
  });

  it("un seul consommateur rouge seme les boxes ; tout vert, rien ne se seme et le retrait se joue une fois", () => {
    const rouge = saatFaellig(TABLE.saat, "nach-vorspiel", { profile: PROFILE, register: registerAlles({ "lnb:lnb-als-erhalten": "BLOCKED" }) })
      .find((f) => f.s.nom === "lnb-boxen");
    expect(rouge.jouer).toBe(true);
    const retraitRouge = saatFaellig(TABLE.saat, "ende", { profile: PROFILE, register: registerAlles({ "lnb:lnb-rechnung-abgleich": "BLOCKED" }) })
      .find((f) => f.s.nom === "lnb-boxen-abbau");
    expect(retraitRouge.jouer).toBe(false);
    expect(retraitRouge.warum).toMatch(/pas encore PASS/);
    const vert = { profile: PROFILE, register: registerAlles() };
    expect(saatFaellig(TABLE.saat, "nach-vorspiel", vert).find((f) => f.s.nom === "lnb-boxen").jouer).toBe(false);
    expect(saatFaellig(TABLE.saat, "ende", vert).find((f) => f.s.nom === "lnb-boxen-abbau").jouer).toBe(true);
    // sans le profil lnb dans le tour, le semoir ne se joue pas
    expect(saatFaellig(TABLE.saat, "nach-vorspiel", { profile: ["einsatzleiter"], register: registerAlles({ "lnb:lnb-als-erhalten": "BLOCKED" }) })
      .find((f) => f.s.nom === "lnb-boxen").jouer).toBe(false);
  });

  it("le lot einsatzleiter-2 pose et retire par les portes du Wochenplan, jamais par le magasin", () => {
    const t = readFileSync(join(LOTS, "einsatzleiter-2.mjs"), "utf8");
    const i = t.indexOf("export async function lnbBoxenSichern");
    const j = t.indexOf("export async function lnbBoxenAbbauen");
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    const koerper = t.slice(i, t.indexOf("\n}\n", j) + 3);
    expect(koerper).toContain("beKastenPosieren(");
    expect(koerper).toContain("beKastenLoeschen(");
    expect(koerper).toContain("page.reload(");
    expect(/sSet\(|localStorage|fetch\(/.test(koerper)).toBe(false);
  });
});

describe("⑥ un semoir peut poser sous une autre horloge (--uhr)", () => {
  it("aufgabe-gestern porte une horloge anterieure d au moins 24 h a celle du tour, son retrait aucune", () => {
    const pose = TABLE.saat.find((s) => s.nom === "aufgabe-gestern");
    const abbau = TABLE.saat.find((s) => s.nom === "aufgabe-gestern-abbau");
    expect(pose && pose.uhr).toBeTruthy();
    expect(Date.parse("2026-10-07T10:00:00+02:00") - Date.parse(pose.uhr)).toBeGreaterThanOrEqual(24 * 3600 * 1000);
    expect(abbau.uhr).toBeUndefined();
  });
  it("be-treiben relaie l horloge du semoir en --uhr vers be-lauf", () => {
    const treiben = readFileSync(join(RACINE, "scripts", "v10", "kampagne", "be-treiben.mjs"), "utf8");
    expect(treiben).toContain('if (s.uhr) args.push("--uhr", s.uhr)');
  });
});

describe("⑧ le rejeu sous un autre compte (UMSPIELER) et les contrats de noms entre lots", () => {
  const lies = (...teile) => readFileSync(join(RACINE, ...teile), "utf8");

  it("chaque ancre d un rejeu existe dans BE-PLAN.json sous le profil du rejeu, et chaque etape est un rejeu OU un semoir", () => {
    const fautes = [];
    for (const [profil, etappen] of Object.entries(UMSPIELER)) {
      if (!PROFILE.includes(profil)) fautes.push(`${profil} : profil inconnu du plan`);
      for (const u of umspielerVon(profil)) {
        if (u.saat && (u.spieler || u.anker)) fautes.push(`${profil} : une etape est un rejeu OU un semoir, pas les deux`);
        if (u.saat) continue;
        if (!/^[a-z0-9-]+$/.test(String(u.spieler || ""))) fautes.push(`${profil} : joueur « ${u.spieler} »`);
        for (const a of u.anker || []) {
          if (profilVon.get(a) !== profil) fautes.push(`${profil} : ${a} n est pas une ancre de ce profil`);
        }
      }
      expect(Array.isArray(etappen), profil).toBe(true);
    }
    expect(fautes).toEqual([]);
  });

  it("chaque semoir de rejeu est dans la table, avec wann « umspieler », exporte par un lot du profil, et son retrait vient APRES sa pose dans la liste", () => {
    const fautes = [];
    for (const profil of Object.keys(UMSPIELER)) {
      const liste = umspielerVon(profil);
      liste.forEach((u, i) => {
        if (!u.saat) return;
        const s = TABLE.saat.find((x) => x.profil === profil && x.nom === u.saat);
        if (!s) { fautes.push(`${profil}:${u.saat} absent de BE-SEMOIRE.json`); return; }
        if (s.wann !== "umspieler") fautes.push(`${profil}:${u.saat} : wann « ${s.wann} », attendu « umspieler »`);
        if (s.abbauVon) {
          const pose = liste.findIndex((x) => x.saat && `${profil}:${x.saat}` === s.abbauVon);
          if (pose < 0 || pose > i) fautes.push(`${profil}:${u.saat} : sa pose ${s.abbauVon} ne le precede pas dans la liste`);
        } else if (!(s.verbraucher || []).length) fautes.push(`${profil}:${u.saat} : une pose de rejeu nomme ses consommateurs`);
      });
    }
    // et reciproquement : un semoir « umspieler » de la table est nomme par une liste
    for (const s of TABLE.saat.filter((x) => x.wann === "umspieler")) {
      if (!umspielerVon(s.profil).some((u) => u.saat === s.nom)) fautes.push(`${s.profil}:${s.nom} : wann « umspieler » sans etape de rejeu qui le nomme`);
    }
    expect(fautes).toEqual([]);
    // les consommateurs de la pose sont joues ENTRE la pose et le retrait
    const fp = umspielerVon("fuhrpark");
    const pose = fp.findIndex((u) => u.saat === "fp-pruefwagen-uebergabe");
    const zurueck = fp.findIndex((u) => u.saat === "fp-pruefwagen-rueckgabe");
    const m02 = fp.findIndex((u) => u.spieler === "m02");
    expect(pose).toBeLessThan(m02);
    expect(m02).toBeLessThan(zurueck);
    const s = TABLE.saat.find((x) => x.nom === "fp-pruefwagen-uebergabe");
    expect(s.verbraucher.map((v) => v.split(":")[1]).sort()).toEqual([...fp[m02].anker].sort());
  });

  it("umspielerSaatFaellig : une pose se joue si un consommateur n est pas PASS ; un retrait si sa pose a ete jouee dans ce passage, ou n a jamais ete retiree", () => {
    const pose = { profil: "fuhrpark", nom: "fp-pruefwagen-uebergabe", wann: "umspieler", verbraucher: ["fuhrpark:fuhrpark-panne-melden-ma", "fuhrpark:fuhrpark-qr-selfservice-ma"] };
    const zurueck = { profil: "fuhrpark", nom: "fp-pruefwagen-rueckgabe", wann: "umspieler", abbauVon: "fuhrpark:fp-pruefwagen-uebergabe" };
    const vert = registerAlles();
    expect(umspielerSaatFaellig(pose, { register: vert }).jouer).toBe(false);
    expect(umspielerSaatFaellig(pose, { register: registerAlles({ "fuhrpark:fuhrpark-qr-selfservice-ma": "BLOCKED" }) }).jouer).toBe(true);
    // le retrait suit la pose de CE passage, quel que soit le verdict des consommateurs
    const gesaet = new Set(["fuhrpark:fp-pruefwagen-uebergabe"]);
    expect(umspielerSaatFaellig(zurueck, { register: registerAlles({ "fuhrpark:fuhrpark-panne-melden-ma": "FAIL" }), gesaet }).jouer).toBe(true);
    // pas de pose : rien a reprendre ; une pose plus recente que le dernier retrait : on reprend
    expect(umspielerSaatFaellig(zurueck, { register: vert }).jouer).toBe(false);
    const stand = new Map([
      ["fuhrpark:fp-pruefwagen-uebergabe", { letzte: { statut: "FAIL", zeit: "2026-09-25T03:00:00.000Z" }, letzterPass: null }],
      ["fuhrpark:fp-pruefwagen-rueckgabe", { letzte: { statut: "PASS", zeit: "2026-09-24T03:00:00.000Z" }, letzterPass: "2026-09-24T03:00:00.000Z" }],
    ]);
    expect(umspielerSaatFaellig(zurueck, { register: vert, stand }).jouer).toBe(true);
    stand.set("fuhrpark:fp-pruefwagen-rueckgabe", { letzte: { statut: "PASS", zeit: "2026-09-26T03:00:00.000Z" }, letzterPass: "2026-09-26T03:00:00.000Z" });
    expect(umspielerSaatFaellig(zurueck, { register: vert, stand }).jouer).toBe(false);
    // un semoir d un autre moment ne se joue jamais dans une liste de rejeu
    expect(umspielerSaatFaellig({ ...pose, wann: "ende" }, { register: registerAlles({ "fuhrpark:fuhrpark-qr-selfservice-ma": "BLOCKED" }) }).jouer).toBe(false);
    expect(umspielerSaatFaellig(undefined).jouer).toBe(false);
    // sur la VRAIE table
    const echt = TABLE.saat.find((x) => x.nom === "fp-pruefwagen-uebergabe");
    expect(umspielerSaatFaellig(echt, { register: registerAlles({ "fuhrpark:fuhrpark-panne-melden-ma": "BLOCKED" }) }).jouer).toBe(true);
  });

  it("le lauf principal laisse de cote les ancres des autres comptes, sauf une etape « hauptlauf »", () => {
    expect([...umspielerAnker("fuhrpark")].sort()).toEqual(["fuhrpark-anfrage-ma", "fuhrpark-panne-melden-ma", "fuhrpark-qr-selfservice-ma"]);
    expect(umspielerAnker("material").has("material-ma-rueckgabe-einreichen")).toBe(true);
    // material-etiketten-qr-einzel se joue toujours aussi sous le compte material (comme avant le 24.09)
    expect(umspielerAnker("material").has("material-etiketten-qr-einzel")).toBe(false);
    expect(umspielerVon("material").some((u) => u.spieler === "master" && u.anker.includes("material-etiketten-qr-einzel"))).toBe(true);
    // m01 passe AVANT le profil material
    expect(umspielerVon("material").find((u) => u.spieler === "m01").vorher).toBe(true);
    const lauf = lies("scripts", "v10", "kampagne", "be-lauf.mjs");
    expect(lauf).toContain('drapeau("mit-umspieler-anker")');
    const treiben = lies("scripts", "v10", "kampagne", "be-treiben.mjs");
    expect(treiben).not.toMatch(/const UMSPIELER\s*=/);
    expect(treiben).toContain("umspielerVon, umspielerSaatFaellig");
    expect(treiben).toContain('"--mit-umspieler-anker"');
  });

  it("les joueurs que le lot fuhrpark-4 nomme dans ses BLOCKED sont ceux de la table", () => {
    const text = readFileSync(join(LOTS, "fuhrpark-4.mjs"), "utf8");
    const m = /const SPIELER_FUER = \{([\s\S]*?)\};/.exec(text);
    expect(m, "SPIELER_FUER absent de fuhrpark-4.mjs").toBeTruthy();
    const lot = Object.fromEntries([...m[1].matchAll(/"([a-z0-9-]+)":\s*"([a-z0-9]+)"/g)].map((x) => [x[1], x[2]]));
    const tabelle = {};
    for (const u of umspielerVon("fuhrpark")) for (const a of u.anker || []) tabelle[a] = u.spieler;
    expect(lot).toEqual(tabelle);
  });

  it("le Stornokasten : material-1 le cherche sous le nom que einsatzleiter-2 pose", () => {
    const m1 = readFileSync(join(LOTS, "material-1.mjs"), "utf8");
    const el2 = readFileSync(join(LOTS, "einsatzleiter-2.mjs"), "utf8");
    const praefix = (/const PRAEFIX = "([^"]+)";/.exec(m1) || [])[1];
    expect(m1).toContain("export const STORNO_KASTEN_PRAEFIX = `${PRAEFIX} Stornokasten`;");
    const el2Name = (/const STORNO_KASTEN = "([^"]+)";/.exec(el2) || [])[1];
    expect(`${praefix} Stornokasten`).toBe(el2Name);
    const s = TABLE.saat.find((x) => x.profil === "einsatzleiter" && x.nom === "material-stornokasten");
    expect(s && s.verbraucher).toEqual(["material:material-kaskade-storno"]);
  });
});

// ============================================================
//  ⑨ LE CONSOMMATEUR DE « aufgabe-gestern » — 24.09.2026.
//
//  CE QUI A ETE MESURE. Le semoir posait bien sa tache sous l horloge de la
//  veille (SAAT-BE-teamleiter.jsonl, PASS du 06:13), la tache etait bien sur
//  l Überwachung du tour suivant — et l ancre consommatrice rendait
//  `kritische_meldungen: []` (BEWEIS-BE-teamleiter.jsonl, l.74 et l.80). Le
//  panneau de la cloche n etait pas vide : il etait REPLIE. La contre-preuve
//  est dans le meme registre, au meme lancement du 17.09 : `glockeLesen`
//  (teamleiter-1, qui deplie) lisait 90 entrees dont les escalades (l.2)
//  pendant que cette ancre en lisait zero (l.18). NotificationCenter groupe
//  « Zu erledigen » des six lignes (`GRUPPE_AB = 6`) et les groupes naissent
//  fermes — aucun `.nc-item` dans le DOM. L escalade, `kritisch`, y est
//  toujours. La precondition etait bonne, l instrument aveugle, et le BLOCKED
//  accusait la decision du pupitre au lieu de la lecture.
//
//  CE BANC TIENT LA LECTURE, pas le monde : que l ancre deplie avant de lire,
//  qu elle ne clique jamais une ligne (ouvrir une notification la marque LUE),
//  qu un squelette de chargement ne passe pas pour une liste vide, que son
//  verdict tienne a la marque du semoir et non aux escalades du monde, et
//  qu une cloche muette sur une tache pourtant agee soit un FAIL — un defaut
//  de l application — et non un BLOCKED d instrument.
// ============================================================
const LOT_TL2 = readFileSync(join(LOTS, "teamleiter-2.mjs"), "utf8");
/** Le morceau de source entre deux reperes, ou null : une extraction ratee est
 *  un verdict de CE bloc, jamais une erreur de chargement du fichier entier. */
const stueck = (anfang, ende) => {
  const i = LOT_TL2.indexOf(anfang);
  if (i < 0) return null;
  const j = LOT_TL2.indexOf(ende, i + anfang.length);
  return j < 0 ? null : LOT_TL2.slice(i, j + ende.length);
};
const ANKER_ESK = stueck('"teamleiter-eskalation-aufgabe-fallige": async (page, o) =>', "\n  },\n");
const AUFKLAPPEN = stueck("async function glockeAufklappen(", "\n}\n");

describe("⑨ le consommateur d aufgabe-gestern lit la cloche DEPLIEE et ne touche rien", () => {
  it("le panneau se deplie par le chevron, jamais par un mot, et un squelette ne passe pas pour une liste vide", () => {
    expect(AUFKLAPPEN, "l outil glockeAufklappen manque a teamleiter-2.mjs").toBeTruthy();
    expect(AUFKLAPPEN).toContain(".nc-gruppe-h");
    expect(AUFKLAPPEN).toContain("nc-gruppe-pf");
    expect(AUFKLAPPEN, "le chevron replie « ▸ » est le critere — un SIGNE, jamais un mot").toContain("▸");
    expect(AUFKLAPPEN, "le squelette de chargement doit etre attendu").toContain(".nc-skel");
    expect(AUFKLAPPEN, "un panneau illisible rend messbar:false, jamais une liste vide").toContain("messbar: false");
    expect(AUFKLAPPEN, "le nombre de groupes restes replies est rendu").toContain("noch_zu");
    expect(/einzeln zeigen|gruppieren|Alle als gelesen/.test(AUFKLAPPEN),
      "aucun libelle traduit ne sert de critere (regle 2 du lot)").toBe(false);
  });

  it("l ancre passe par cet outil, referme la cloche, et ne clique jamais une ligne", () => {
    expect(ANKER_ESK, "l ancre teamleiter-eskalation-aufgabe-fallige ne se lit pas").toBeTruthy();
    expect(ANKER_ESK).toContain("glockeAufklappen(page)");
    expect(ANKER_ESK).toContain("glockeSchliessen(page)");
    expect(/\.nc-item[^\n]*\.click\(\)/.test(ANKER_ESK + (AUFKLAPPEN || "")),
      "ouvrir une ligne de la cloche la marque LUE : une sonde ne le fait pas").toBe(false);
    expect(/markGelesen|nc-alle|bestaetigen\(/.test(ANKER_ESK)).toBe(false);
  });

  it("le verdict tient a la marque du semoir, et ne confond pas l instrument avec l application", () => {
    expect(ANKER_ESK).toBeTruthy();
    expect(ANKER_ESK).toContain('const ESKAL_MARKE = "BE-TL eskal "');
    expect(ANKER_ESK, "cloche illisible = instrument = BLOCKED")
      .toMatch(/if \(!glocke\.messbar\)[\s\S]{0,260}statut: "BLOCKED"/);
    expect(ANKER_ESK, "panneau lu a moitie = instrument = BLOCKED")
      .toMatch(/if \(glocke\.noch_zu\)[\s\S]{0,260}statut: "BLOCKED"/);
    expect(ANKER_ESK, "precondition absente = BLOCKED, et le semoir est nomme")
      .toMatch(/if \(!gesaetAlt\.length\) \{[\s\S]{0,800}statut: "BLOCKED"/);
    expect(ANKER_ESK).toContain("teamleiter:aufgabe-gestern");
    expect(ANKER_ESK, "tache agee a l ecran et rien qui sonne = defaut d application = FAIL")
      .toMatch(/if \(!unsere\.length\)[\s\S]{0,300}statut: "FAIL"/);
    expect(ANKER_ESK, "une tache nee du jour qui serait escaladee = delai casse = FAIL")
      .toMatch(/zuFrueh\.length\)[\s\S]{0,300}statut: "FAIL"/);
    // L emission de la sentinelle est asynchrone (sendeAlle puis invalidation
    // de la liste) : une seule lecture pourrait tomber AVANT. On relit.
    expect(ANKER_ESK, "la cloche est relue avant de conclure au silence")
      .toMatch(/for \(let versuch = 1; versuch <= 3; versuch\+\+\)/);
  });

  it("l ancre n ecrit rien : ni formulaire, ni boite de danger, ni rechargement", () => {
    expect(ANKER_ESK).toBeTruthy();
    expect(/aufgabeAnlegen|boxDurchlaufen|zeileKlick|page\.reload\(/.test(ANKER_ESK),
      "la fiche dit « aucun geste du Teamleiter n est requis » : ce geste LIT").toBe(false);
  });
});

// ============================================================
//  ⑩ 24.09.2026, 14 h — LA SEMENCE KRAFTSTOFF PORTE SON JUSTIFICATIF.
//
//  DECISION DE PROPRIETAIRE (reco n°⑨ de la fenetre Gate Sweep). Les semences du
//  semoir `SAAT["kraftstoff-saat"]` partaient NUES. Sans piece jointe, la garde
//  du Leitstand `dateiGeprueft` vaut `[].every(...)`, c est-a-dire VRAI : elle
//  est levee D OFFICE, « ✓ Annehmen » et « ✕ Ablehnen » sont ouverts sans que
//  personne ait rien ouvert, et les PASS du 24.09 le disaient sans le savoir
//  (`dokumente_geoeffnet: { geoeffnet: 0 }` ; la boucle d ouverture de gf-2
//  etait parcourue ZERO fois). Un PASS qui commente une garde qui n a pas mordu.
//
//  CE QUE CE BLOC TIENT.
//   · `saatKetteFaellig` (pure, ./_ks-beleg.mjs) : quand une chaine reprend une
//     semence neuve, et quand elle RELIT celle qui est deja la ;
//   · `ksBelegeOeffnen`, le decideur de la garde : aucune piece → BLOCKED qui
//     nomme la semence nue ; piece annoncee mais introuvable → BLOCKED (la
//     garde tomberait par la porte de secours de DateiLink SANS qu aucun
//     justificatif ait ete vu) ; pieces ouvertes et garde qui ne se leve pas →
//     FAIL ; sinon la garde relue levee, avec son avant et son apres ;
//   · le CABLAGE : le semoir joint un fichier qu il ECRIT, les trois lots
//     visent le jeton de generation « -BELEG », et les quatre decisions
//     d argent passent toutes par cette porte ;
//   · la GARDE DE L APP est bien celle que le contrat decrit — sans ce dernier
//     point, le contrat pourrait deriver de l application en silence.
// ============================================================
describe("⑩ la semence Kraftstoff porte son justificatif, et la garde est exigee", () => {
  const LOT = (f) => readFileSync(join(LOTS, f), "utf8");
  const M2 = LOT("mitarbeiter-2.mjs");
  const KS1 = LOT("kraftstoff-1.mjs");
  const GF2 = LOT("gf-2.mjs");
  const CONTRAT = LOT("_ks-beleg.mjs");
  const SRC = join(RACINE, "src", "modules", "kraftstoff", "components");
  const LEITSTAND = readFileSync(join(SRC, "LeitstandAnfragen.jsx"), "utf8");
  const DATEILINK = readFileSync(join(SRC, "DateiLink.jsx"), "utf8");
  const SAAT_KS = TABLE.saat.find((s) => s.profil === "mitarbeiter" && s.nom === "kraftstoff-saat");

  /** Une carte de « Meine Anfragen » telle que `kfKarten` (be/mitarbeiter-2) la
   *  rend : la marque vit dans la Besonderheit ET dans le motif du detour. */
  const karte = (marque, status, stempel = "10:02") => ({
    status, stempel, eingereicht: status === "eingereicht",
    texte: `M01 Kowalski ${marque} ${status}`,
    besonderheit: `„${marque}“`, umwegGruende: [marque],
  });
  const PASS_PARTOUT = () => "PASS";

  it("aucune carte de la generation : la chaine depose, et le motif nomme la marque entiere", () => {
    for (const k of KS_SAAT_KETTEN) {
      const r = saatKetteFaellig(k, [], PASS_PARTOUT);
      expect(r.faellig, `chaine ${k}`).toBe(true);
      expect(r.warum).toContain(ksSaatMarke(k));
      expect(r.karten).toEqual([]);
    }
  });

  it("une semence NUE d avant la decision n est plus de la chaine : elle ne retient plus le depot", () => {
    const nue = karte("BE2609 mitarbeiter-kraftstoff-anfrage · BE-KS1-A", "eingereicht");
    const r = saatKetteFaellig("A", [nue], PASS_PARTOUT);
    expect(r.faellig, "la carte nue ne compte pas pour la chaine A").toBe(true);
    expect(r.karten).toEqual([]);
  });

  it("le jeton est ENTIER : « BE-KS1-A-BELEG » n est pas « BE-KS1-GA-BELEG »", () => {
    const ga = karte(ksSaatMarke("GA"), "eingereicht");
    expect(saatKetteFaellig("A", [ga], PASS_PARTOUT).faellig, "A ne prend pas la carte de GA").toBe(true);
    expect(saatKetteFaellig("GA", [ga], PASS_PARTOUT).faellig, "GA relit la sienne").toBe(false);
    for (const k of KS_SAAT_KETTEN) expect(ksSaatMarke(k)).toContain(ksKetteToken(k));
  });

  it("une semence de la chaine qui attend « eingereicht » est RELUE, jamais doublee", () => {
    for (const k of KS_SAAT_KETTEN) {
      const r = saatKetteFaellig(k, [karte(ksSaatMarke(k), "eingereicht")], PASS_PARTOUT);
      expect(r.faellig, `chaine ${k}`).toBe(false);
      expect(r.offen.length, `chaine ${k}`).toBe(1);
      expect(r.warum).toContain("eingereicht");
    }
  });

  it("R, GR et V decidees : relues, jamais reposees — elles se rendent l objet, ou travaillent dessus", () => {
    for (const [k, statut] of [["R", "abgelehnt"], ["GR", "abgelehnt"], ["V", "angenommen"]]) {
      const r = saatKetteFaellig(k, [karte(ksSaatMarke(k), statut)], () => "BLOCKED");
      expect(r.faellig, `chaine ${k} (${statut})`).toBe(false);
      expect(KS_SAAT_ENTSCHEIDER[k], `chaine ${k} n a pas de decideur definitif`).toBeUndefined();
    }
  });

  it("A et GA decidees, decideurs PASS : relues — on ne fabrique pas une seconde Freigabe", () => {
    for (const k of ["A", "GA"]) {
      const r = saatKetteFaellig(k, [karte(ksSaatMarke(k), "angenommen")], PASS_PARTOUT);
      expect(r.faellig, `chaine ${k}`).toBe(false);
      expect(r.warum).toContain("PASS");
      for (const v of KS_SAAT_ENTSCHEIDER[k]) expect(r.register[v]).toBe("PASS");
    }
  });

  it("A decidee et un decideur rouge : une Anfrage NEUVE, et le motif nomme le decideur", () => {
    const reg = (v) => (v === "kraftstoff:kraftstoff-annehmen" ? "BLOCKED" : "PASS");
    const r = saatKetteFaellig("A", [karte(ksSaatMarke("A"), "angenommen")], reg);
    expect(r.faellig).toBe(true);
    expect(r.warum).toContain("kraftstoff:kraftstoff-annehmen est BLOCKED");
    expect(r.warum).toContain("DECIDEE");
  });

  it("GA decidee et sa chefin rouge : une Anfrage NEUVE ; une ancre jamais jouee compte comme non PASS", () => {
    const r = saatKetteFaellig("GA", [karte(ksSaatMarke("GA"), "angenommen")], () => "—");
    expect(r.faellig).toBe(true);
    expect(r.warum).toContain("gf:chefin-fuel-annehmen est —");
  });

  it("registre ILLISIBLE : on ne depose pas — le doute ne fabrique pas une seconde Freigabe", () => {
    const r = saatKetteFaellig("A", [karte(ksSaatMarke("A"), "angenommen")], () => null);
    expect(r.faellig).toBe(false);
    expect(r.warum).toContain("illisible");
  });

  // ------------------------------------------------------------
  //  24.09.2026 (correcteur) — « REGISTRE ILLISIBLE : ON NE DEPOSE PAS »
  //  N ETAIT PAS CE QUE FAISAIT LE CODE. L invariant reposait sur un lecteur
  //  qui ne rendait `null` que si `schonGespielt` JETAIT. Or elle commence par
  //  `if (!existsSync(datei)) return nach;` : un fichier
  //  PROBE/BEWEIS-BE-<profil>.jsonl ABSENT rendait une Map VIDE, sans
  //  exception, donc « — » pour toutes les ancres du profil — donc « non
  //  PASS », donc, par la regle ④, une Anfrage NEUVE. Le seul doute qui arrive
  //  vraiment (arbre exporte sans PROBE, worktree neuf, profil renomme,
  //  nom d ancre mal ecrit dans KS_SAAT_ENTSCHEIDER) prenait exactement la
  //  branche que le commentaire interdisait — et ici on ne decide pas de
  //  rejouer une recette idempotente, on decide de CREER de l argent.
  // ------------------------------------------------------------
  it("le registre : fichier ABSENT et ancre HORS PLAN rendent null ; une ancre du plan jamais jouee rend « — »", () => {
    const LAUF = readFileSync(join(RACINE, "scripts", "v10", "kampagne", "be-lauf.mjs"), "utf8");
    expect(registerDa("gf"), "les quinze profils du plan ont leur registre").toBe(true);
    expect(registerDa("profil-qui-n-existe-pas"), "et l absence se SAIT").toBe(false);
    expect(LAUF, "le fichier est regarde AVANT le plan, et chacun rend null pour son compte")
      .toMatch(/if \(!registerDa\(profil\)\) return null;[\s\S]{0,400}if \(PLAN_ANKER\.get\(cle\) !== true\) return null;/);
    expect(LAUF, "et `schonGespielt`, elle, se tait toujours : c est POURQUOI ce lecteur existe")
      .toMatch(/if \(!existsSync\(datei\)\) return nach;/);
    expect(letzterVerdikt("profil-qui-n-existe-pas:chefin-fuel-annehmen"),
      "pas de fichier de registre : un doute, jamais un « jamais joue »").toBeNull();
    expect(letzterVerdikt("gf:ancre-qui-nexiste-pas"),
      "un nom d ancre qui ne designe rien au plan ne decide pas d argent").toBeNull();
    expect(letzterVerdikt("gf"), "une clef sans ancre").toBeNull();
    const vrai = letzterVerdikt("gf:chefin-fuel-annehmen");
    expect(vrai, "registre present + ancre du plan : la ligne entiere").toBeTruthy();
    expect(typeof vrai.statut).toBe("string");
    expect(Object.prototype.hasOwnProperty.call(vrai, "lu"), "le `lu` voyage avec le statut").toBe(true);
  });

  it("registre ABSENT : la chaine GA ne depose PAS — mesure sur le vrai lecteur", () => {
    const absent = (v) => letzterVerdikt(String(v).replace(/^gf:/, "profil-qui-n-existe-pas:"));
    const r = saatKetteFaellig("GA", [karte(ksSaatMarke("GA"), "angenommen")], absent);
    expect(r.faellig, "sans registre, aucune seconde Freigabe").toBe(false);
    expect(r.warum).toContain("illisible");
    // Et la branche « jamais jouee », elle, reste celle d avant.
    expect(saatKetteFaellig("GA", [karte(ksSaatMarke("GA"), "angenommen")], () => "—").faellig).toBe(true);
  });

  it("le verdict se donne en statut seul OU en ligne entiere { statut, lu }", () => {
    const k = [karte(ksSaatMarke("A"), "angenommen")];
    expect(saatKetteFaellig("A", k, () => "PASS").faellig).toBe(false);
    expect(saatKetteFaellig("A", k, () => ({ statut: "PASS", lu: { quoi: "que ce soit" } })).faellig).toBe(false);
    expect(saatKetteFaellig("A", k, () => ({ statut: "BLOCKED" })).faellig).toBe(true);
    expect(saatKetteFaellig("A", k, () => ({ lu: {} })), "une ligne sans statut est un doute").toMatchObject({ faellig: false });
  });

  // ------------------------------------------------------------
  //  24.09.2026 (correcteur) — LA REGLE ② AVAIT BESOIN D UNE SORTIE.
  //  Une carte de la generation peut attendre « eingereicht » et pourtant
  //  n avoir, AU LEITSTAND, aucun justificatif ouvrable : une restauration de
  //  monde qui perd les `file:*`, une piece retiree a la main. Le semoir ne le
  //  voit pas de son cote — « Meine Anfragen » ne rend pas les pieces d une
  //  Anfrage, c est tout le motif de la marque de generation. La regle ②
  //  verrouillait alors POUR TOUJOURS : le semoir restait vert, la carte
  //  bloquait la chaine, et le motif du consommateur (« c est lui qu il faut
  //  rejouer ») designait un remede inerte — ni le rejeu ni `zuRejouer` ne
  //  sortent de cet etat. Le seul temoin est le consommateur : il l ecrit dans
  //  son `lu` (`beleg_mangel`), et le contrat le relit.
  // ------------------------------------------------------------
  it("une semence « eingereicht » dont le justificatif est INUTILISABLE : unbrauchbar, jamais un vert", () => {
    for (const [kette, temoin, art] of [
      ["A", "kraftstoff:kraftstoff-annehmen", "fehlt"],
      ["GA", "gf:chefin-fuel-annehmen", "ohne"],
      ["R", "kraftstoff:kraftstoff-ablehnen", "ohne"],
      ["GR", "gf:chefin-fuel-ablehnen", "fehlt"],
      ["V", "kraftstoff:kraftstoff-belegverlust", "fehlt"],
    ]) {
      const reg = (v) => (v === temoin ? { statut: "BLOCKED", lu: { beleg_mangel: art } } : "PASS");
      const r = saatKetteFaellig(kette, [karte(ksSaatMarke(kette), "eingereicht")], reg);
      expect(r.faellig, `chaine ${kette} : on n ajoute jamais une seconde Anfrage`).toBe(false);
      expect(r.unbrauchbar, `chaine ${kette}`).toBe(true);
      expect(r.mangel[temoin]).toEqual({ statut: "BLOCKED", beleg_mangel: art });
      expect(r.warum).toContain("INUTILISABLE");
      expect(r.warum).toContain("au pupitre");
    }
  });

  it("le defaut se lit aussi quand le consommateur range le `lu` du contrat sous `garde`", () => {
    expect(ksBelegMangel({ beleg_mangel: "ohne" })).toBe("ohne");
    expect(ksBelegMangel({ garde: { beleg_mangel: "fehlt" } })).toBe("fehlt");
    expect(ksBelegMangel({ garde: { dateien: 2 } })).toBeNull();
    expect(ksBelegMangel(null)).toBeNull();
    expect(ksBelegMangel({ beleg_mangel: "autre chose" }), "un mot inconnu n est pas un defaut").toBeNull();
  });

  it("un consommateur PASS, ou muet, ne verrouille rien : la carte ouverte est simplement RELUE", () => {
    const r = saatKetteFaellig("A", [karte(ksSaatMarke("A"), "eingereicht")], () => "BLOCKED");
    expect(r.unbrauchbar).toBeUndefined();
    expect(r.faellig).toBe(false);
    expect(r.warum).toContain("relue(s), aucune seconde");
  });

  it("le defaut ne verrouille QUE tant que la carte est ouverte : tranchee, la chaine repart", () => {
    const reg = () => ({ statut: "BLOCKED", lu: { beleg_mangel: "fehlt" } });
    // La carte a ete refusee au pupitre : elle n est plus « eingereicht ».
    const r = saatKetteFaellig("A", [karte(ksSaatMarke("A"), "abgelehnt")], reg);
    expect(r.unbrauchbar, "plus de carte ouverte, plus de verrou").toBeUndefined();
    expect(r.faellig, "et la regle ④ reprend la main : un decideur non PASS fait reposer").toBe(true);
    // Retiree du monde : la regle ① fait reposer.
    expect(saatKetteFaellig("A", [], reg).faellig).toBe(true);
  });

  it("KS_SAAT_VERBRAUCHER : chaque temoin est un consommateur declare de la table, sous son profil du plan", () => {
    expect(Object.keys(KS_SAAT_VERBRAUCHER).sort()).toEqual([...KS_SAAT_KETTEN].sort());
    for (const [k, liste] of Object.entries(KS_SAAT_VERBRAUCHER)) {
      expect(liste.length, `chaine ${k} a au moins un temoin`).toBeGreaterThan(0);
      for (const v of liste) {
        expect(SAAT_KS.verbraucher, `${k} : ${v}`).toContain(v);
        const { profil, anker } = schluessel(v);
        expect(profilVon.get(anker), `${v} : ancre du plan`).toBe(profil);
      }
    }
    // Les decideurs definitifs sont un sous-ensemble des temoins de leur chaine.
    for (const [k, liste] of Object.entries(KS_SAAT_ENTSCHEIDER))
      for (const v of liste) expect(KS_SAAT_VERBRAUCHER[k], `${k} : ${v}`).toContain(v);
  });

  it("le semoir rend BLOCKED sur une semence unbrauchbar, et ne redepose rien", () => {
    expect(M2, "il lit le verdict du contrat").toMatch(/const unbrauchbar = SAAT_KETTEN\.filter\(\(k\) => urteil\[k\]\.unbrauchbar\);/);
    expect(M2).toMatch(/if \(unbrauchbar\.length\) \{[\s\S]{0,400}statut: "BLOCKED"/);
    expect(M2, "et il dit que rien n est parti").toContain("Aucune n a ete redeposee");
    expect(M2, "le lecteur du registre vient de be-lauf, la ou vit le silence qu il corrige")
      .toMatch(/import \{ letzterVerdikt \} from "\.\.\/\.\.\/\.\.\/kampagne\/be-lauf\.mjs"/);
  });

  it("chaque decideur de KS_SAAT_ENTSCHEIDER est un consommateur declare dans BE-SEMOIRE.json", () => {
    expect(SAAT_KS, "l entree « mitarbeiter:kraftstoff-saat » existe").toBeTruthy();
    for (const [k, liste] of Object.entries(KS_SAAT_ENTSCHEIDER)) {
      for (const v of liste) {
        expect(SAAT_KS.verbraucher, `${k} : ${v}`).toContain(v);
        const { profil, anker } = schluessel(v);
        expect(profilVon.get(anker), `${v} : ancre du plan`).toBe(profil);
      }
    }
    expect(SAAT_KS.fuer).toEqual(expect.arrayContaining(["kraftstoff", "mitarbeiter", "gf"]));
    expect(SAAT_KS.warum, "la table dit la decision du 24.09").toContain("JUSTIFICATIF");
  });

  // ------------------------------------------------------------
  //  `ksBelegeOeffnen` : LE DECIDEUR DE LA GARDE, SANS NAVIGATEUR.
  //  La carte est un ETAT que la fausse page rend telle quelle — exactement ce
  //  que `ksKarteBeleg` lit dans la page. Un clic sur la piece n° k applique
  //  `surClic` : c est la seule chose qui fait avancer ce monde-la.
  // ------------------------------------------------------------
  const ETAT = (o = {}) => ({
    da: true, treffer: 1, vorschau: false, dateien: 1, namen: ["be2609-ks1-a-beleg-1.png"],
    fehlt: 0, fehltText: null, chip: true, zaehler: null,
    annehmen: { da: true, offen: false }, ablehnen: { da: true, offen: false }, ...o,
  });
  const faussePage = (etat, surClic = () => {}) => ({
    clics: [],
    evaluate(fn, arg) {
      if (arg && Number.isInteger(arg.klick)) {
        this.clics.push(arg.klick);
        const da = arg.klick < etat.dateien;
        if (da) surClic(etat, arg.klick);
        return Promise.resolve({ ...etat, geklickt: da });
      }
      return Promise.resolve({ ...etat });
    },
    keyboard: { press: () => { etat.vorschau = false; return Promise.resolve(); } },
  });

  it("aucune piece sur la carte : BLOCKED `ohneBeleg`, et rien n est decide", async () => {
    const etat = ETAT({ dateien: 0, namen: [], chip: false,
      annehmen: { da: true, offen: true }, ablehnen: { da: true, offen: true } });
    const r = await ksBelegeOeffnen(faussePage(etat), { schluessel: "M01 ¦ mission ¦ 10:02" });
    expect(r.ok).toBe(false);
    expect(r.statut).toBe("BLOCKED");
    expect(r.ohneBeleg).toBe(true);
    expect(r.grund).toContain("AUCUN justificatif");
    expect(r.grund).toContain("Rien n a ete decide");
  });

  it("une piece ANNONCEE mais introuvable : BLOCKED — la garde tombe sans qu aucun justificatif ait ete vu", async () => {
    const etat = ETAT();
    const r = await ksBelegeOeffnen(faussePage(etat, (e) => {
      e.fehlt = 1; e.fehltText = "⚠ Datei nicht mehr vorhanden — Entscheidung trotzdem möglich.";
      e.chip = false; e.annehmen.offen = true; e.ablehnen.offen = true;
    }), { teile: ["M01"] });
    expect(r.ok).toBe(false);
    expect(r.statut).toBe("BLOCKED");
    expect(r.fehlt).toBe(true);
    expect(r.grund).toContain("porte de secours");
  });

  it("pieces ouvertes et vues, garde LEVEE : ok, avec son avant et son apres", async () => {
    const etat = ETAT();
    const page = faussePage(etat, (e) => {
      e.vorschau = true; e.chip = false; e.annehmen.offen = true; e.ablehnen.offen = true;
    });
    const r = await ksBelegeOeffnen(page, { schluessel: "M01 ¦ mission ¦ 10:02" });
    expect(r.ok, r.grund).toBe(true);
    expect(page.clics).toEqual([0]);
    expect(r.beleg.dateien).toBe(1);
    expect(r.beleg.garde_vorher.scharf).toBe(true);
    expect(r.beleg.garde_vorher.pastille).toBe(true);
    expect(r.beleg.geoeffnet[0].gesehen).toBe("apercu");
    expect(r.beleg.geoeffnet[0].name).toBe("be2609-ks1-a-beleg-1.png");
    expect(r.beleg.garde_nachher.gelost).toBe(true);
    expect(r.beleg.garde_nachher.annehmen_offen).toBe(true);
    expect(r.beleg.garde_nachher.ablehnen_offen).toBe(true);
  });

  it("la carte arrive DESARMEE : on la remonte, et une carte fraiche toujours ouverte est un FAIL de la garde", async () => {
    const etat = ETAT({ chip: false, annehmen: { da: true, offen: true }, ablehnen: { da: true, offen: true } });
    let remontee = 0;
    const r = await ksBelegeOeffnen(faussePage(etat), { schluessel: "M01 ¦ mission ¦ 10:02" },
      { neuMontieren: async () => { remontee++; return { ok: true }; } });
    expect(remontee, "la liste a ete remontee UNE fois avant de conclure").toBe(1);
    expect(r.ok).toBe(false);
    expect(r.statut).toBe("FAIL");
    expect(r.grund).toContain("LA GARDE NE MORD PAS");
    expect(r.grund, "le FAIL ne s accorde qu a un remontage CONFIRME").toContain("remontage CONFIRME");
  });

  // ------------------------------------------------------------
  //  24.09.2026 (correcteur) — UN REMONTAGE QUI ECHOUE N EST PAS UN DEFAUT DE
  //  L APPLICATION. `ksVoletWechsel` rend `{ ok:false, grund }` apres 30 s
  //  sans que le volet soit devenu actif (barre absente, ecran parti,
  //  Leitstand non rendu) : la carte n a alors PAS ete remontee, son
  //  `geoeffnet` est celui d avant, et conclure « LA GARDE NE MORD PAS »
  //  ecrivait au registre un defaut MESURE de `dateiGeprueft` pour un ecran
  //  que la recette n avait pas su changer — d autant que ce FAIL remonte
  //  desormais tel quel jusqu au verdict de l ancre.
  // ------------------------------------------------------------
  it("le remontage REFUSE : BLOCKED qui cite le volet, jamais un FAIL au nom de l application", async () => {
    const etat = ETAT({ chip: false, annehmen: { da: true, offen: true }, ablehnen: { da: true, offen: true } });
    const r = await ksBelegeOeffnen(faussePage(etat), { schluessel: "M01 ¦ mission ¦ 10:02" },
      { neuMontieren: async () => ({ ok: false, grund: "aller au volet « 🧾 » : le volet « 🧾 » n est pas devenu actif en 30 s" }) });
    expect(r.ok).toBe(false);
    expect(r.statut, "la recette n a pas su changer d ecran : BLOCKED").toBe("BLOCKED");
    expect(r.grund).toContain("REMONTAGE de la liste n a pas abouti");
    expect(r.grund).toContain("n est pas devenu actif en 30 s");
    expect(r.grund, "et rien n est decide").toContain("rien n a ete decide");
    expect(r.grund, "on n accuse pas la garde").not.toContain("LA GARDE NE MORD PAS");
  });

  it("un remontage MUET ne confirme rien non plus : seul { ok: true } confirme", async () => {
    const etat = ETAT({ chip: false, annehmen: { da: true, offen: true }, ablehnen: { da: true, offen: true } });
    for (const rendu of [undefined, null, false, {}, { ok: false }]) {
      const r = await ksBelegeOeffnen(faussePage(etat), { schluessel: "M01 ¦ mission ¦ 10:02" },
        { neuMontieren: async () => rendu });
      expect(r.statut, `neuMontieren -> ${JSON.stringify(rendu)}`).toBe("BLOCKED");
    }
  });

  it("les trois appelants rendent le verdict de LEURS deux bascules de volet", () => {
    expect(KS1, "belegePflicht lit ses deux ksVoletWechsel")
      .toMatch(/neuMontieren: async \(\) => \{\s*(?:\/\/[^\n]*\n\s*)*const aus = await ksVoletWechsel\(page, VOLET\.belege\);[\s\S]{0,400}return \{ ok: true \};/);
    expect(KS1, "et un volet qui n aboutit pas est CITE").toMatch(/return \{ ok: false, grund: `aller au volet/);
    expect(GF2.split("const aus = await ksVoletWechsel(page,").length - 1,
      "les deux ancres de la chefin aussi").toBe(2);
    expect(GF2.split("const zurueck = await ksVoletWechsel(page,").length - 1,
      "chacune attend le RETOUR au volet des Anfragen").toBe(2);
    expect(GF2.split(/neuMontieren: async \(\) => \{[\s\S]{0,700}?return \{ ok: true \};\s*\r?\n\s*\},/).length - 1,
      "et chacune ne confirme qu au bout de ses deux bascules").toBe(2);
    expect(CONTRAT, "et le contrat n accepte que la confirmation explicite")
      .toMatch(/const rm = await neuMontieren\(\);\s*\r?\n\s*if \(!rm \|\| rm\.ok !== true\)/);
  });

  it("sans `neuMontieren`, une carte desarmee est SUIVIE : la garde d avant est dite, jamais tue", async () => {
    const etat = ETAT({ chip: false, annehmen: { da: true, offen: true }, ablehnen: { da: true, offen: true } });
    const page = faussePage(etat, (e) => { e.vorschau = true; });
    const r = await ksBelegeOeffnen(page, { schluessel: "M01 ¦ mission ¦ 10:02" });
    expect(r.ok, r.grund).toBe(true);
    expect(r.beleg.garde_vorher.scharf).toBe(false);
    expect(r.beleg.garde_vorher.hinweis, "le rapport dit que la garde etait deja levee").toBeTruthy();
  });

  // ------------------------------------------------------------
  //  24.09.2026 (correcteur) — LE JOINT ENTRE LE TEMOIN ET LE SEMOIR. Le
  //  semoir ne voit pas les pieces d une Anfrage depuis « Meine Anfragen » :
  //  la seule facon qu il apprenne qu une semence est indecidable est que le
  //  consommateur l ait ECRIT dans son `lu`, et que ce `lu` soit remonte
  //  jusqu au registre. Les deux bouts sont mesures ici ; sans eux, la sortie
  //  de la regle ② serait une regle qui ne se declenche jamais.
  // ------------------------------------------------------------
  it("les deux BLOCKED du justificatif inscrivent leur defaut DANS le `lu`, et les consommateurs le font remonter", async () => {
    const sans = await ksBelegeOeffnen(faussePage(ETAT({ dateien: 0, namen: [], chip: false,
      annehmen: { da: true, offen: true }, ablehnen: { da: true, offen: true } })), { schluessel: "M01 ¦ m ¦ 10:02" });
    expect(sans.lu.beleg_mangel, "aucune piece").toBe("ohne");
    expect(ksBelegMangel(sans.lu)).toBe("ohne");
    const etat = ETAT();
    const perdu = await ksBelegeOeffnen(faussePage(etat, (e) => {
      e.fehlt = 1; e.fehltText = "⚠ Datei nicht mehr vorhanden — Entscheidung trotzdem möglich.";
      e.chip = false; e.annehmen.offen = true; e.ablehnen.offen = true;
    }), { teile: ["M01"] });
    expect(perdu.lu.beleg_mangel, "piece annoncee, introuvable").toBe("fehlt");
    expect(ksBelegMangel(perdu.lu)).toBe("fehlt");
    // Et le `lu` du contrat remonte tel quel, a plat ou sous `garde`, chez
    // CHACUN des appelants — les deux formes que `ksBelegMangel` sait lire.
    expect(KS1, "la precondition rend le `lu` du contrat").toMatch(/return \{ ok: false, statut: doc\.statut, lu: doc\.lu,/);
    const plat = KS1.split("lu: pret.lu || null").length - 1;
    const sousGarde = KS1.split("garde: pret.lu || null").length - 1;
    expect(plat + sousGarde, "aucune ancre ne perd le `lu` en chemin").toBeGreaterThanOrEqual(5);
    expect(KS1, "y compris celle qui le passe par sorgeFuerFehlendenBeleg").toMatch(/\.\.\.\(pret\.lu \? \{ garde: pret\.lu \} : \{\}\)/);
    expect(GF2.split("lu: { vorher, garde: beleg.lu }").length - 1, "les deux ancres de la chefin").toBe(2);
  });

  it("deux cartes repondent a la designation : on ne decide pas une carte qu on ne sait pas nommer seule", async () => {
    const r = await ksBelegeOeffnen(faussePage(ETAT({ treffer: 2 })), { teile: ["M01"] });
    expect(r.ok).toBe(false);
    expect(r.statut).toBe("BLOCKED");
    expect(r.grund).toContain("2 cartes repondent");
  });

  // ------------------------------------------------------------
  //  LE CABLAGE : le semoir joint, les consommateurs exigent.
  // ------------------------------------------------------------
  it("le semoir depose AVEC un fichier qu il ecrit lui-meme, et le relit avant l envoi", () => {
    expect(M2, "le lot lit le contrat").toMatch(/import \{[^}]*ksBelegEtikett[^}]*\} from "\.\/_ks-beleg\.mjs"/);
    expect(M2, "SAAT_KETTEN vient du contrat").toMatch(/const SAAT_KETTEN = KS_SAAT_KETTEN;/);
    expect(M2, "la regle du redepot est celle du contrat").toMatch(/saatKetteFaellig\(k, avant, letzterVerdikt\)/);
    expect(M2, "chaque depot du semoir porte son justificatif")
      .toMatch(/ksAnfrageStellen\(page, o, \{ marque: m, startAdresse, entwurfCle, beleg: ksBelegEtikett\(kette\) \}\)/);
    expect(M2, "le fichier est ECRIT par la recette, jamais pris dans le depot").toMatch(/const datei = pngEcrire\(beleg\);/);
    expect(M2, "le champ de piece jointe de l etape ⑤ est celui de la maison").toContain(".kfs-body .kfs-upl input[type=file]");
    expect(M2, "le nom se relit dans la liste des pieces").toContain(".kfs-body .kfs-upl .kfs-upok");
    expect(M2, "et une derniere fois AVANT le clic d envoi")
      .toMatch(/const encore = await belegPruefen\(belegLu\.datei\);[\s\S]{0,500}n est plus dans la liste des pieces au moment d envoyer/);
    expect(M2, "la carte neuve est celle qui fait MONTER le compte des cartes marquees")
      .toMatch(/markiert\.length > vorherMarkiert/);
    expect(ksBelegEtikett("A"), "l etiquette porte la chaine").toBe("ks1-A-beleg");
  });

  it("le champ de piece jointe existe dans l ecran du Mitarbeiter, et l Anfrage sait porter plusieurs pieces", () => {
    const ANFRAGE = readFileSync(join(SRC, "KraftstoffAnfrage.jsx"), "utf8");
    expect(ANFRAGE).toMatch(/<input ref=\{dateiRef\} type="file" multiple accept="image\/\*,application\/pdf"/);
    expect(ANFRAGE, "les ids partent dans dateiIds").toMatch(/dateiId, dateiIds,/);
  });

  it("kraftstoff-1 vise le jeton « -BELEG » et EXIGE la piece avant toute decision", () => {
    expect(KS1).toMatch(/import \{[^}]*ksBelegeOeffnen[^}]*\} from "\.\/_ks-beleg\.mjs"/);
    expect(KS1, "les chaines A, R, V par le jeton de generation")
      .toMatch(/const KETTE = \{ A: ksKetteJeton\("A"\), R: ksKetteJeton\("R"\), V: ksKetteJeton\("V"\), S: KETTE_S\.jeton \}/);
    expect(KS1, "la porte obligatoire existe")
      .toMatch(/async function belegePflicht\(page, schluessel\) \{[\s\S]{0,400}ksBelegeOeffnen\(/);
    expect(KS1, "la precondition n ouvre plus « seulement si la carte a des pieces »")
      .not.toMatch(/dateienZuOeffnen \? await dokumenteOeffnen\(page, c\.schluessel\)/);
    expect(KS1, "sans piece, la precondition nomme la semence nue et le semoir a rejouer")
      .toMatch(/doc\.ohneBeleg[\s\S]{0,600}est NUE[\s\S]{0,500}kraftstoff-saat/);
    expect(KS1).toMatch(/"kraftstoff-ablehnen": async[\s\S]{0,4000}motifWas: "Vorbedingung Ablehnung", kette: "R"/);
    expect(KS1).toMatch(/"kraftstoff-annehmen": async[\s\S]{0,8000}motifWas: "Vorbedingung Freigabe", kette: "A"/);
    expect(KS1, "un FAIL de la garde ne se range pas sous BLOCKED")
      .toMatch(/statut: pret\.statut \|\| "BLOCKED"/);
  });

  it("gf-2 : les deux decisions de la chefin ouvrent chaque justificatif, et la boucle a zero tour a disparu", () => {
    expect(GF2).toMatch(/import \{[^}]*ksBelegeOeffnen[^}]*\} from "\.\/_ks-beleg\.mjs"/);
    expect(GF2).toMatch(/const GF_KETTE = \{ GA: ksKetteJeton\("GA"\), GR: ksKetteJeton\("GR"\) \}/);
    expect(GF2, "plus de boucle qui tourne zero fois sur une carte sans piece")
      .not.toMatch(/for \(let d = 0; d < (ziel\.dateien|dateien); d\+\+\)/);
    expect(GF2.split("await ksBelegeOeffnen(page, { teile: marke }").length - 1,
      "une par ancre : chefin-fuel-annehmen et chefin-fuel-ablehnen").toBe(2);
    expect(GF2.split("beleg.ohneBeleg").length - 1, "les deux nomment la semence nue").toBe(2);
    expect(GF2, "aucune Freigabe n est posee sur une semence nue").toContain("AUCUNE Freigabe n a ete posee ici");
    expect(GF2, "aucun refus n est pose sur une semence nue").toContain("AUCUN refus n a ete pose ici");
    expect(GF2.split("dokumente_geoeffnet: beleg.beleg").length - 1,
      "les deux PASS montrent la garde mesuree").toBe(2);
  });

  // ------------------------------------------------------------
  //  24.09.2026 (correcteur) — LA PIECE EST LA SEULE ECRITURE QUE LE DEPOT NE
  //  CONFRONTAIT PAS A LA FILE. On a cherche si un justificatif pouvait
  //  rester dans la file locale de m01 pendant que la semence, elle, revenait
  //  du serveur : le semoir aurait rendu PASS sur une carte que le Leitstand
  //  verrait nue. La reponse est NON, et elle est dans l application :
  //  `file:<id>` est exclu de la file (SPIEGEL_AUS) et chaque echec de `sSet`
  //  JETTE pour une telle clef, `saveFile` la relit encore au serveur, et
  //  `senden` enregistre les pieces AVANT `einreichen` — un justificatif qui
  //  n arrive pas au serveur empeche l Anfrage de partir. Ce que le depot
  //  ignorait vraiment, c est `state:fileindex`, une clef `state:` ordinaire
  //  qui, elle, peut attendre en file : le binaire au serveur, sa ligne
  //  d index non — « un fichier deja perdu » a la prochaine restauration.
  // ------------------------------------------------------------
  it("le depot relit la file sur l Anfrage ET sur l index des justificatifs", () => {
    expect(M2, "les deux clefs, ancrees a la fin comme avant (le monde demo prefixe)")
      .toMatch(/ausstandLesen\(page, \/\(\?:state:fuelreq\|state:fileindex\)\$\/\)/);
    expect(M2).toContain("l index des justificatifs qu elles portent");
  });

  it("un BINAIRE ne peut pas attendre en file : l application le dit, et c est pourquoi le depot n a rien d autre a surveiller", () => {
    const STORAGE = readFileSync(join(RACINE, "src", "lib", "storage.js"), "utf8");
    const FILES = readFileSync(join(RACINE, "src", "lib", "files.js"), "utf8");
    const FILEINDEX = readFileSync(join(RACINE, "src", "lib", "fileindex.js"), "utf8");
    expect(STORAGE, "file: est hors miroir ET hors file")
      .toMatch(/const SPIEGEL_AUS=\(k\)=>k\.startsWith\("file:"\)/);
    expect(STORAGE, "la mise en file sort d office pour un binaire")
      .toMatch(/function ausstandMerken\(key,json,grund="netz"(?:,erwartung=undefined)?(?:,vorab=false)?\)\{[\s\S]{0,400}if\(SPIEGEL_AUS\(key\)\)return true;/);   // W2 P06 (26.10.2026) : l'attente entre dans le même dépôt
    expect(STORAGE, "et l echec d ecriture d un binaire JETTE au lieu d attendre")
      .toMatch(/if\(SPIEGEL_AUS\(key\)\)\{console\.warn\("\[storage\] Datei nicht gesendet[^)]*\);throw e;\}/);
    // W2 P09 (26.10.2026) : la garde reste AU SERVEUR, mais sans rapatrier le
    // binaire — le reçu (`sKopf` : une valeur non nulle sous la clef) d'abord,
    // la relecture entière quand ce reçu manque. Le banc w2-dokumente-p05-p09
    // joue les deux chemins et le refus.
    expect(FILES, "saveFile relit la piece AU SERVEUR avant d aller plus loin")
      .toMatch(/const kopf=await sKopf\("file:"\+id\),gespeichert=kopf\?\(kopf\.da\?kopf:null\):await sGet\("file:"\+id,null\);[^\n]*\r?\n\s*if\(!gespeichert\|\|!\(kopf\?gespeichert\.da:gespeichert\.data\)\)throw new Error/);
    expect(FILES, "et l index, lui, est une clef state: ordinaire").toContain("await dateiIndexieren(id);");
    expect(FILEINDEX).toMatch(/export const FILEINDEX_KEY = "state:fileindex";/);
    const ANFRAGE = readFileSync(join(SRC, "KraftstoffAnfrage.jsx"), "utf8");
    // ------------------------------------------------------------
    //  BUGS-947 L07, 16.10.2026 — TEMOIN RETOURNE, ET CE QU IL GARDE.
    //
    //  Cette clause exigeait LITTERALEMENT
    //    `for (const d of dateien) { const id = uid(); await saveFile(id, d); dateiIds.push(id); }`
    //  Le correctif S145-8 a remplace ce `uid()` neuf-a-chaque-tentative par des
    //  ids DERIVES de la clef du brouillon : un envoi refuse puis reessaye
    //  reecrit les MEMES octets au MEME endroit, y compris apres un F5. Avant,
    //  chaque clic laissait dans le magasin une serie de fichiers orphelins
    //  qu aucune demande ne nommait.
    //
    //  CE QUE LA NOUVELLE FORME GARDE — l intention ENTIERE de cette clause :
    //  les pieces sont toujours enregistrees AVANT `einreichen`. C est ce que la
    //  premiere moitie mesure, en cessant d en geler la forme.
    //  ET ELLE AJOUTE ce que la clause ne mesurait pas : que les ids soient
    //  STABLES d une tentative a l autre. Le temoin est donc plus exigeant
    //  qu avant, pas moins — aucune mise a vide, aucun seuil relache.
    // ------------------------------------------------------------
    expect(ANFRAGE, "les pieces sont enregistrees AVANT l envoi de l Anfrage")
      // HOTFIX TANKBELEG 07.12 (H4) : les pieces passent par `dateienAblegen` (le motif de fotoAnhang :
      // reseau faible → file hors ligne des fichiers) — toujours AVANT `einreichen`, sous les memes ids.
      .toMatch(/await dateienAblegen\(dateiIds, dateien\);[\s\S]{0,600}await kraftstoff\.einreichen\(\{/);
    expect(ANFRAGE, "et leurs ids ne sont plus frappes a chaque tentative")
      .toMatch(/const dateiIds = dateien\.map\(\(_, i\) => `file-\$\{ruf\}-\$\{i\}`\);/);
  });

  // ------------------------------------------------------------
  //  24.09.2026 (correcteur) — LA BASCULE NE LAISSE PAS SES ORPHELINES.
  //  Depuis que les consommateurs ne visent que « -BELEG », les semences nues
  //  « BE-KS1-A / -R / -V / -GA / -GR » ne sont visees par personne : celles
  //  qui sont « eingereicht » resteraient ORANGE au Leitstand pour toujours.
  //  Le menage ne pouvait pas les prendre — MESURE : `/BE-KS1(?![\w-])/` ne
  //  mord pas sur « BE-KS1-A », le tiret tue le lookahead. Et il rendait PASS
  //  des qu UNE carte portait deja son motif, laissant les autres oranges
  //  sous un vert.
  // ------------------------------------------------------------
  it("le menage ks-reste-abbau prend l ancienne generation, jamais la vivante ni la neuve", () => {
    const m = KS1.match(/const BARE = (\/[^\n]*\/);/);
    const a = KS1.match(/const ALTE_KETTE = (\/[^\n]*\/);/);
    expect(m, "le motif de la semence unique").toBeTruthy();
    expect(a, "le motif de la generation NUE abandonnee").toBeTruthy();
    // Le motif est RECONSTRUIT depuis la source du lot, jamais recopie ici :
    // une divergence entre les deux ferait passer un banc qui ne mesure rien.
    const litteral = (txt) => { const p = /^\/(.*)\/([a-z]*)$/.exec(String(txt).trim()); return new RegExp(p[1], p[2]); };
    const BARE = litteral(m[1]), ALTE = litteral(a[1]);
    const vise = (t) => BARE.test(t) || ALTE.test(t);
    for (const t of ["x BE-KS1 y", ...KS_SAAT_KETTEN.map((k) => `x BE-KS1-${k} y`)])
      expect(vise(t), `${t} : orpheline, a retirer`).toBe(true);
    for (const t of ["x BE-KS1-B y", ...KS_SAAT_KETTEN.map((k) => `x ${ksKetteToken(k)} y`), "x BE-KS10 y", "x BE-KS2 y"])
      expect(vise(t), `${t} : vivante ou etrangere, on n y touche pas`).toBe(false);
  });

  it("le menage refuse TOUTES les oranges visees, et ne rend PASS que si aucune ne reste", () => {
    expect(KS1, "il boucle sur les oranges").toMatch(/for \(const cible of orange\) \{/);
    expect(KS1, "une carte deja traitee ne fait plus rendre PASS a elle seule")
      .not.toMatch(/const dejaTraitee = cartesBe\.find\(/);
    expect(KS1, "apres le rechargement, plus aucune orange visee")
      .toMatch(/const resteOrange = apresListe\.filter\(treffer\)\.filter\(\(c\) => c\.pastille === "orange"\)/);
    expect(KS1, "et ce qu il ne peut pas prendre est NOMME, jamais tu").toContain("ausser_reichweite");
    const RESTE = TABLE.saat.find((s) => s.profil === "kraftstoff" && s.nom === "ks-reste-abbau");
    expect(RESTE, "l entree du menage existe").toBeTruthy();
    expect(RESTE.warum, "la table dit qu il prend aussi la generation nue").toContain("-BELEG");
  });

  it("LA GARDE DE L APP est bien celle que le contrat decrit — sinon le contrat derive en silence", () => {
    expect(LEITSTAND, "la liste des pieces, puis la garde")
      .toMatch(/const alleDateien = \(a\.dateiIds && a\.dateiIds\.length \? a\.dateiIds : \[a\.dateiId\]\.filter\(Boolean\)\)/);
    expect(LEITSTAND, "SANS piece, `[].every(...)` vaut VRAI : c est tout le motif de la decision")
      .toMatch(/const dateiGeprueft = alleDateien\.every\(\(id\) => geoeffnet\.has\(id\)\)/);
    expect(LEITSTAND, "les deux boutons de decision portent la garde")
      .toMatch(/<button className="bst-ok" disabled=\{!dateiGeprueft\}/);
    expect(LEITSTAND).toMatch(/<button className="bst-nein" disabled=\{!dateiGeprueft\}/);
    expect(LEITSTAND, "la pastille « Vor der Entscheidung öffnen » tant qu une piece reste fermee")
      .toMatch(/alleDateien\.length > 0 && !dateiGeprueft/);
    expect(LEITSTAND, "chaque piece leve SA part de la garde par onOpened")
      .toMatch(/onOpened=\{\(\) => setGeoeffnet\(\(s\) => new Set\(\[\.\.\.s, id\]\)\)\}/);
    expect(DATEILINK, "le geste qui leve la garde est le clic sur .kf-datei button.linkbtn")
      .toMatch(/<button className="linkbtn" onClick=\{oeffnen\}>/);
    expect(DATEILINK, "un fichier INTROUVABLE leve AUSSI la garde : ce chemin ne compte jamais comme une piece vue")
      .toMatch(/if \(!f\) \{ onOpened && onOpened\(null\); setBild\(\{ fehlt: true/);
    expect(CONTRAT, "le contrat cite cette porte de secours").toContain("onOpened(null)");
  });
});
