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
} from "../../scripts/v10/kampagne/be-lauf.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const PLAN = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json"), "utf8"));
const LOTS = join(RACINE, "scripts", "v10", "schirm", "proben", "be");
const TABLE = semoireLesen();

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
    const alle = [...TABLE.semoire.map((e) => [e.semoir, e.beweis]), ...TABLE.saat.map((s) => [`${s.profil}:${s.nom}`, s.beweis || []])];
    for (const [wer, beweise] of alle) for (const b of beweise) {
      const m = /^(scripts\/[^:]+\.mjs):\d+/.exec(b);
      if (!m) { fautes.push(`${wer} : preuve sans fichier:ligne — ${b}`); continue; }
      try { readFileSync(join(RACINE, m[1])); } catch { fautes.push(`${wer} : ${m[1]} n existe pas`); }
    }
    expect(fautes).toEqual([]);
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
    for (const s of TABLE.saat) {
      if (!PROFILE.includes(s.profil)) { fautes.push(`${s.profil}:${s.nom} : profil inconnu du plan`); continue; }
      if (profilVon.has(s.nom)) fautes.push(`${s.profil}:${s.nom} : c est le nom d une ANCRE du plan`);
      const traeger = readdirSync(LOTS).filter((f) => f.startsWith(`${s.profil}-`) && f.endsWith(".mjs")).filter((f) => {
        const t = readFileSync(join(LOTS, f), "utf8");
        const i = t.indexOf("export const SAAT");
        return i >= 0 && t.indexOf(`"${s.nom}"`, i) > i;
      });
      if (!traeger.length) fautes.push(`${s.profil}:${s.nom} : aucun lot be/${s.profil}-*.mjs n exporte SAAT["${s.nom}"]`);
      if (s.wann != null && !["nach-vorspiel", "ende", "umspieler"].includes(s.wann)) fautes.push(`${s.profil}:${s.nom} : wann « ${s.wann} » inconnu`);
      for (const p of s.fuer || []) if (!PROFILE.includes(p)) fautes.push(`${s.profil}:${s.nom} : fuer « ${p} » n est pas un profil du plan`);
      expect(String(s.warum || "").length, `${s.nom} : warum vide`).toBeGreaterThan(20);
    }
    expect(fautes).toEqual([]);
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
