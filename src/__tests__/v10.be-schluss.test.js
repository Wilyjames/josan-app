// ============================================================
//  V10 · LA SEQUENCE FINALE DU BLOC BE : LE PLAN ET SON CONDUCTEUR.
//
//  CE QUI SE JOUE. Proprietaire a leve le 23.09 l ordre du 13.09 (« ne pas
//  effacer les donnees de test ») pour UNE sequence, sur le staging
//  seulement : photo A, gestes irreversibles ou destructeurs, restauration
//  de A. Le plan vit dans docs/AUTOPILOT/VT2609/BE-SCHLUSS.json (le
//  squelette) et dans les fragments BE-SCHLUSS.d/*.json que d autres agents
//  deposent ; scripts/v10/kampagne/be-schluss.mjs le fusionne, le valide et
//  le joue, une ancre par be-lauf.
//
//  CE QUE CE BANC TIENT.
//   ① le plan (squelette et fragments) se lit, et chaque ancre existe dans
//     BE-PLAN.json sous SON profil ;
//   ② le squelette est deja dans l ordre de jeu (la fusion ne le deplace pas) ;
//   ③ les etapes du master viennent dans l ordre impose : photo A, puis les
//     destructeurs dans leur ordre, puis restaurer, restaurer, rueckgaengig,
//     puis le controle final ;
//   ④ tout ce qui arme ou detruit est ENTRE la photo et la restauration, et
//     les relectures apres elle ;
//   ⑤ rien ne cite la production : aucune adresse hors du staging, aucune
//     variable d hote, et le conducteur, be-treiben et _master-gemeinsam
//     nomment le meme staging ;
//   ⑥ (24.09, decision de Proprietaire « Oui, staging seul ») les deux
//     destructeurs de TABLES se jouent sur le STAGING SEULEMENT : le backfill
//     en PREMIER destructeur, la sortie d usine en DERNIER, la restauration
//     juste derriere elle ; armes exactement de leurs deux cles, derriere la
//     porte du conducteur (hote staging verifie, photo A intacte, restauration
//     planifiee apres, photo A des tables en base, prise et pas rendue), avec
//     la porte de la recette AVANT tout clic ; la PHOTO A DES TABLES prise
//     juste apres la photo A et rendue apres la restauration, empreintes
//     comparees par le retour ET par une relecture separee, tout ecart est
//     une ALARME TABLES et arrete la sequence ; la production est TOUJOURS
//     refusee (plan, porte, hote force, requetes figees au monde staging,
//     migration hors de supabase/migrations et gardee sur le cluster du
//     staging, recettes) ; « v2-Rollen setzen » reste JAMAIS ; jamais une
//     variable qui relache une garde ;
//   ⑦ chaque variable qu une etape pose est LUE par le lot qui porte son
//     ancre (une faute de frappe laisserait le geste desarme) ;
//   ⑧ la fusion range un fragment au bon endroit, et refuse ce qui sortirait
//     de la regle ;
//   ⑨ les pieces du conducteur : jugement d une ligne, photo A, filet,
//     sequence restee ouverte, environnement d une etape, commande ;
//   ⑩ LE DEROULE, effets simules : pas de photo A, pas de sequence ; pas de
//     photo A des tables, pas de sequence ; un FAIL arrete la fenetre MAIS la
//     restauration se joue, puis le retour des tables ; les trois issues de
//     la restauration ; l alarme ; l alarme des tables et son arret ; un
//     autre jeu d ecran. La photo elle-meme (SQL) est mesuree par
//     v10.be-schluss-photo-tabellen.test.js, sur un vrai Postgres.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, existsSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  schlussLesen, zusammenfuehren, ordnen, planPruefen, planKontext, klasse, rolleVon, fingerabdruck,
  umgebungFuer, befehlFuer, befehlText, fehlendePupitre, urteil, photoUrteil, filetUrteil, offeneSequenz, carnetPfad,
  fremdeSpiele, sequenzSpielen, bilanCode, nenntProduktion, fremdeHosts,
  PHOTO, ZERSTOERER, RESTAURATION, RESTAURER, RUECKGAENGIG, KONTROLLE, NIE_ANKER, NIE_ENV, PFLICHT_ENV,
  NUR_STAGING_ANKER, NUR_STAGING_ENV, ZWEI_ZEITEN_FIX, PFLICHT_ENV_NACHLESEN, OHNE_CAP, DIREKT_VOR_RESTAURATION, verboten, schlussTor,
  TABELLEN_SQL, TABELLEN_MONDE, PHOTO_SQL, PHOTO_ZEIT, zurueckSql, RECHTE_SQL, STAGING_CLUSTER, PHOTO_TUEREN, PHOTO_HILFEN,
  tabellenZaehlungLesen, photoAntwortLesen, tabellenPhotoUrteil, tabellenRueckUrteil, rechteUrteil, tabellenBewegung, tabellenNichtZurueck,
  STAGING_URL, STAGING_HOST, SCHLUSS_DATEI, FRAGMENT_ORDNER,
} from "../../scripts/v10/kampagne/be-schluss.mjs";
// 25.09.2026 — le compte hors ligne de la photo A, l autre moitie de la paire.
import { logZaehlen } from "../../scripts/v10/schirm/proben/be/_master-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...teile) => readFileSync(join(RACINE, ...teile), "utf8");
const KTX = planKontext();
const PLAN = JSON.parse(lies("docs", "AUTOPILOT", "VT2609", "BE-PLAN.json"));
const GELESEN = schlussLesen();
const BASIS = zusammenfuehren(GELESEN.basis, []);
const ALLE = ordnen(zusammenfuehren(GELESEN.basis, GELESEN.fragmente), KTX);
const kurz = (liste) => liste.map((s) => `${s.profil}:${s.anker}:${rolleVon(s)}:${(s.env || {}).JOSAN_V10_SCHLUSSSEQUENZ || ""}`);
const FIX = [PHOTO, ...ZERSTOERER, RESTAURER, RUECKGAENGIG, ...KONTROLLE];
/** Les etapes FIXES dans leur premier (ou seul) temps : le second temps d un
 *  destructeur en deux temps est une relecture, pas une etape fixe de plus. */
const fixeSchritte = (liste) => liste.filter((s) => FIX.includes(s.anker) && rolleVon(s) !== "nachlesen");
const WR = "master-werksreset";
const BF = "master-backfill-tables";
const PROD_HOST = "josan-cockpit.de";
const texteDesPlans = () => [
  { wo: "BE-SCHLUSS.json", text: readFileSync(SCHLUSS_DATEI, "utf8") },
  ...(existsSync(FRAGMENT_ORDNER) ? readdirSync(FRAGMENT_ORDNER).filter((n) => n.endsWith(".json"))
    .map((n) => ({ wo: `BE-SCHLUSS.d/${n}`, text: readFileSync(join(FRAGMENT_ORDNER, n), "utf8") })) : []),
];
/** Une ancre du plan pour un profil donne, qui n est pas une etape fixe. */
const ankerVon = (profil, n = 0) => PLAN.zeilen.filter((z) => z.profil === profil && !FIX.includes(z.anker) && !NIE_ANKER.includes(z.anker))[n].anker;

describe("① le plan se lit, et chaque ancre existe dans BE-PLAN.json sous son profil", () => {
  it("squelette et fragments se lisent sans faute, et le conducteur les jouerait", () => {
    expect(GELESEN.fehler).toEqual([]);
    expect(GELESEN.basis.length).toBeGreaterThan(10);
    expect(planPruefen(ALLE, KTX)).toEqual([]);
  });

  it("chaque ancre existe dans BE-PLAN.json, sous SON profil", () => {
    const fautes = [];
    for (const s of ALLE) {
      if (!KTX.profilVon.has(s.anker)) fautes.push(`${s.profil}:${s.anker} (${s.quelle}) : ancre inconnue`);
      else if (KTX.profilVon.get(s.anker) !== s.profil) fautes.push(`${s.profil}:${s.anker} : appartient a ${KTX.profilVon.get(s.anker)}`);
    }
    expect(fautes).toEqual([]);
  });

  it("chaque etape dit pourquoi, ce qu elle ecrit, et de quel cote de la restauration elle se joue", () => {
    for (const s of ALLE) {
      expect(String(s.warum || "").length, `${s.anker} : warum`).toBeGreaterThan(40);
      expect(["magasin", "hors", "rien"], `${s.anker} : schreibt`).toContain(klasse(s.schreibt));
      expect(["restauration", "nachlesen"], `${s.anker} : vor`).toContain(s.vor);
    }
  });
});

describe("② le squelette est deja dans l ordre de jeu", () => {
  it("la fusion ne deplace aucune etape de BE-SCHLUSS.json", () => {
    expect(kurz(ordnen(BASIS, KTX))).toEqual(kurz(BASIS));
  });
});

/** Les deux ordres : celui que le conducteur JOUE (fusion comprise), et
 *  celui qui est ECRIT dans BE-SCHLUSS.json. Les deux doivent tenir. */
const ORDRES = [["ordre joue", ALLE], ["ordre ecrit dans BE-SCHLUSS.json", BASIS]];

describe("③ les etapes du master viennent dans l ordre impose", () => {
  for (const [wie, liste] of ORDRES) {
    it(`${wie} : photo A, destructeurs, restaurer, restaurer, rueckgaengig, controle`, () => {
      const fixe = fixeSchritte(liste).map((s) => s.anker);
      expect(fixe).toEqual([PHOTO, ...ZERSTOERER, ...RESTAURATION, ...KONTROLLE]);
    });
    it(`${wie} : la photo est la premiere etape et le controle la derniere`, () => {
      expect(liste[0].anker).toBe(PHOTO);
      expect(liste[liste.length - 1].anker).toBe(KONTROLLE[KONTROLLE.length - 1]);
    });
  }
  it("les destructeurs sont ceux que le plan de fin de campagne nomme : le backfill en premier, rouvrir septembre avant son retour, le Verlauf puis la sortie d usine en dernier", () => {
    expect(ZERSTOERER[0]).toBe(BF);
    expect(ZERSTOERER.indexOf("master-mois-reouvrir")).toBeLessThan(ZERSTOERER.indexOf("master-backup-mois-reouvert"));
    expect(ZERSTOERER[ZERSTOERER.length - 1]).toBe(WR);
    expect(ZERSTOERER[ZERSTOERER.length - 2]).toBe("master-protokolle-leeren");
    for (const a of ["master-speicher-freigeben", "master-dashboards-zuruecksetzen", "master-protokolle-leeren"]) expect(ZERSTOERER).toContain(a);
    expect(RESTAURATION).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
  });
  it("chaque etape fixe porte exactement son armement, dans chacun de ses temps", () => {
    for (const s of ALLE.filter((x) => FIX.includes(x.anker))) {
      const soll = rolleVon(s) === "nachlesen" ? PFLICHT_ENV_NACHLESEN[s.anker] : PFLICHT_ENV[s.anker];
      expect(soll, `${s.anker} (${rolleVon(s)})`).toBeTruthy();
      expect(s.env || {}, `${s.anker} (${rolleVon(s)})`).toEqual(soll);
    }
  });
});

describe("④ ce qui arme ou detruit est entre la photo et la restauration", () => {
  for (const [wie, liste] of ORDRES) {
    const photo = liste.findIndex((s) => s.anker === PHOTO);
    const ersteRest = liste.findIndex((s) => s.anker === RESTAURER);
    const letzteRest = liste.map((s) => s.anker).lastIndexOf(RUECKGAENGIG);
    it(`${wie} : chaque geste et chaque destructeur`, () => {
      liste.forEach((s, i) => {
        if (!["geste", "zerstoerer"].includes(rolleVon(s))) return;
        expect(i > photo && i < ersteRest, `${i + 1}. ${s.anker}`).toBe(true);
      });
    });
    it(`${wie} : chaque variable qui arme (JOSAN_BE_*=1 hors restauration, ou SCHLUSSSEQUENZ=spielen)`, () => {
      liste.forEach((s, i) => {
        const env = s.env || {};
        const arme = env.JOSAN_V10_SCHLUSSSEQUENZ === "spielen"
          || Object.entries(env).some(([k, v]) => /^JOSAN_BE_/.test(k) && v === "1" && rolleVon(s) !== "restauration");
        if (arme) expect(i > photo && i < ersteRest, `${i + 1}. ${s.anker} ${JSON.stringify(env)}`).toBe(true);
      });
    });
    it(`${wie} : chaque relecture vient apres le retour, et relit un premier temps joue plus haut`, () => {
      liste.forEach((s, i) => {
        if (rolleVon(s) !== "nachlesen") return;
        expect(i, s.anker).toBeGreaterThan(letzteRest);
        const partner = liste.findIndex((t) => ["geste", "zerstoerer"].includes(rolleVon(t)) && t.anker === s.anker && t.profil === s.profil
          && (t.env || {}).JOSAN_V10_SCHLUSSSEQUENZ === "spielen");
        expect(partner, s.anker).toBeGreaterThan(photo);
        expect(partner, s.anker).toBeLessThan(ersteRest);
      });
    });
    it(`${wie} : les gestes qui n ecrivent que dans le magasin passent avant ceux qui ecrivent au dehors`, () => {
      const k = liste.filter((s) => rolleVon(s) === "geste").map((s) => klasse(s.schreibt));
      const ersterHors = k.indexOf("hors");
      if (ersterHors >= 0) expect(k.slice(ersterHors).every((x) => x === "hors")).toBe(true);
    });
  }
});

describe("⑤ rien ne cite la production", () => {
  it("ni le squelette ni un fragment ne nomme un hote autre que le staging", () => {
    for (const { wo, text } of texteDesPlans()) {
      expect(nenntProduktion(text), `${wo} : ${fremdeHosts(text).join(", ")}`).toBe(false);
      expect(/josan-cockpit\.de(?![a-z0-9-])/i.test(text), wo).toBe(false);
    }
  });
  it("aucune etape ne pose l hote, et le conducteur le force au staging", () => {
    for (const s of ALLE) expect(Object.keys(s.env || {}), s.anker).not.toContain("JOSAN_V10_URL");
    const env = umgebungFuer(ALLE[0], { JOSAN_V10_URL: "https://ailleurs.example" });
    expect(env.JOSAN_V10_URL).toBe(STAGING_URL);
  });
  it("le conducteur, be-treiben et _master-gemeinsam nomment le MEME staging, et le conducteur aucune autre adresse", () => {
    const quelle = lies("scripts", "v10", "kampagne", "be-schluss.mjs");
    expect(fremdeHosts(quelle)).toEqual([]);
    const treiben = /const URL = "([^"]+)"/.exec(lies("scripts", "v10", "kampagne", "be-treiben.mjs"));
    expect(treiben && treiben[1]).toBe(STAGING_URL);
    const gemeinsam = /export const STAGING_HOST = "([^"]+)"/.exec(lies("scripts", "v10", "schirm", "proben", "be", "_master-gemeinsam.mjs"));
    expect(gemeinsam && gemeinsam[1]).toBe(STAGING_HOST);
  });
});

describe("⑥ les destructeurs de tables sur le staging seulement, sous la photo A des tables (decision du 24.09) ; jamais v2-Rollen setzen, jamais une garde relachee", () => {
  it("aucune ancre n est plus JAMAIS ; JOSAN_BE_V2ROLLEN ne s arme jamais", () => {
    expect(NIE_ANKER).toEqual([]);
    expect(NIE_ENV).toContain("JOSAN_BE_V2ROLLEN");
    for (const s of ALLE) expect(Object.keys(s.env || {}), `${s.anker} : JOSAN_BE_V2ROLLEN`).not.toContain("JOSAN_BE_V2ROLLEN");
  });

  it("le backfill et la sortie d usine sont « staging seulement » : chaque variable n est permise que sur son ancre", () => {
    expect(NUR_STAGING_ANKER).toEqual([BF, WR]);
    expect(DIREKT_VOR_RESTAURATION).toEqual([WR]);
    expect(NUR_STAGING_ENV).toEqual({ JOSAN_BE_BACKFILL: [BF], JOSAN_BE_WERKSRESET: [WR] });
    for (const k of ["JOSAN_BE_WERKSRESET", "JOSAN_BE_BACKFILL"]) expect(NIE_ENV).not.toContain(k);
    for (const s of ALLE) {
      if ((s.env || {}).JOSAN_BE_WERKSRESET != null) expect(s.anker, "JOSAN_BE_WERKSRESET sur une autre ancre").toBe(WR);
      if ((s.env || {}).JOSAN_BE_BACKFILL != null) expect(s.anker, "JOSAN_BE_BACKFILL sur une autre ancre").toBe(BF);
    }
  });

  it("la sortie d usine est jouee UNE fois, en DERNIER destructeur, la restauration de A juste derriere, armee exactement, avec le cap des destructeurs", () => {
    for (const [wie, liste] of ORDRES) {
      const i = liste.findIndex((s) => s.anker === WR && rolleVon(s) === "zerstoerer");
      expect(i, wie).toBeGreaterThan(0);
      expect(liste.filter((s) => s.anker === WR && rolleVon(s) === "zerstoerer").length, wie).toBe(1);
      expect(liste.slice(0, i).some((s) => s.anker === RESTAURER), `${wie} : aucune restauration avant elle`).toBe(false);
      expect(liste.slice(i + 1).filter((s) => rolleVon(s) === "zerstoerer" || rolleVon(s) === "geste").length, `${wie} : rien ne detruit apres elle`).toBe(0);
      expect(liste.slice(i + 1, i + 4).map((s) => s.anker), `${wie} : restaurer, restaurer, rueckgaengig juste derriere`).toEqual(RESTAURATION);
      expect(liste[i].env, wie).toEqual({ JOSAN_BE_WERKSRESET: "1", JOSAN_V10_SCHLUSSSEQUENZ: "spielen" });
      expect(liste[i].cap_min, `${wie} : le cap ordinaire des destructeurs`).toBeUndefined();
    }
    expect(OHNE_CAP).not.toContain(WR);
    expect(ZWEI_ZEITEN_FIX).toContain(WR);
  });

  it("le backfill est joue UNE fois, en PREMIER destructeur (le magasin encore entier), apres tous les gestes, arme exactement de ses deux cles, sans second temps", () => {
    for (const [wie, liste] of ORDRES) {
      const i = liste.findIndex((s) => s.anker === BF);
      expect(i, wie).toBeGreaterThan(0);
      expect(liste.filter((s) => s.anker === BF).length, wie).toBe(1);
      expect(rolleVon(liste[i]), wie).toBe("zerstoerer");
      expect(liste.slice(0, i).some((s) => rolleVon(s) === "zerstoerer"), `${wie} : aucun destructeur avant lui`).toBe(false);
      expect(liste.slice(i + 1).some((s) => rolleVon(s) === "geste"), `${wie} : aucun geste apres lui`).toBe(false);
      expect(liste[i].env, wie).toEqual({ JOSAN_BE_BACKFILL: "1", JOSAN_V10_SCHLUSSSEQUENZ: "spielen" });
      expect(liste[i].cap_min, wie).toBeUndefined();
    }
    expect(PFLICHT_ENV[BF]).toEqual({ JOSAN_BE_BACKFILL: "1", JOSAN_V10_SCHLUSSSEQUENZ: "spielen" });
    expect(ZWEI_ZEITEN_FIX).not.toContain(BF);
  });

  it("le second temps de la sortie d usine relit la maison apres la restauration, en TETE des relectures", () => {
    const ersteRelecture = ALLE.findIndex((s) => rolleVon(s) === "nachlesen");
    expect(ALLE[ersteRelecture].anker).toBe(WR);
    expect(ALLE[ersteRelecture].env).toEqual(PFLICHT_ENV_NACHLESEN[WR]);
    expect(ersteRelecture).toBeGreaterThan(ALLE.map((s) => s.anker).lastIndexOf(RUECKGAENGIG));
  });

  it("un plan qui glisse quoi que ce soit entre la sortie d usine et la restauration est refuse", () => {
    const i = ALLE.findIndex((s) => s.anker === WR && rolleVon(s) === "zerstoerer");
    const verschoben = [...ALLE.slice(0, i - 1), ALLE[i], ALLE[i - 1], ...ALLE.slice(i + 1)];
    expect(planPruefen(verschoben, KTX).join(" | ")).toMatch(/destructeurs du master sont exactement/);
    const ohneRestauration = ALLE.filter((s) => s.anker !== RESTAURER);
    expect(planPruefen(ohneRestauration, KTX).join(" | ")).toMatch(/suivre IMMEDIATEMENT|restauration est exactement/);
  });

  it("aucune variable interdite, aucune adresse dans le depot", () => {
    for (const s of ALLE) {
      for (const k of Object.keys(s.env || {})) {
        expect(NIE_ENV, `${s.anker} : ${k}`).not.toContain(k);
        expect(/_EMAIL$/.test(k), `${s.anker} : ${k}`).toBe(false);
      }
    }
  });
});

describe("⑥ bis la production est TOUJOURS refusee ; la photo A des tables", () => {
  const wr = ALLE.find((s) => s.anker === WR && rolleVon(s) === "zerstoerer");
  const bf = ALLE.find((s) => s.anker === BF);
  const tp = { ok: true, lauf: "L1", photo_id: "p-1", empreinte: "e".repeat(32), tabellen: 3, zeilen: 13 };
  const bereit = { datei: "C:/t/a.json", sha256: "a".repeat(64), bereit: true, host: STAGING_HOST,
    schluss: { lauf: "L1", photo_sha: "a".repeat(64), tabellen_photo: tp, tabellen_zurueck: false } };
  const inDerBasis = { ok: true, da: true, photo_id: "p-1", status: "genommen" };

  it("le plan ne se joue qu a l hote que le conducteur force, et c est le staging", () => {
    expect(KTX.host).toBe(STAGING_HOST);
    for (const s of [wr, bf]) expect(new URL(umgebungFuer(s, { JOSAN_V10_URL: `https://${PROD_HOST}` }).JOSAN_V10_URL).host).toBe(STAGING_HOST);
  });

  it("planPruefen refuse les deux destructeurs de tables et leurs variables pour la production, et pour un hote non dit", () => {
    for (const host of [PROD_HOST, `app.${PROD_HOST}`, null, undefined, "ailleurs.example"]) {
      const fautes = planPruefen(ALLE, { ...KTX, host }).join(" | ");
      for (const a of [WR, BF]) expect(fautes, `${host} ${a}`).toContain(`${a} ne se joue que sur le staging`);
      for (const k of ["JOSAN_BE_WERKSRESET", "JOSAN_BE_BACKFILL"]) expect(fautes, `${host} ${k}`).toContain(`variable « ${k} » interdite au plan hors du staging`);
    }
    expect(verboten(PROD_HOST).anker).toEqual(expect.arrayContaining([WR, BF]));
    expect(verboten(PROD_HOST).env).toEqual(expect.arrayContaining(["JOSAN_BE_WERKSRESET", "JOSAN_BE_BACKFILL", "JOSAN_BE_V2ROLLEN"]));
    expect(verboten(STAGING_HOST).anker).toEqual([]);
  });

  it("la porte du conducteur (schlussTor) se ferme sur un hote de production, sans photo A, sans restauration apres, ou sans photo A des tables", () => {
    for (const s of [wr, bf]) {
      const ok = schlussTor(s, ALLE, { staging: { ok: true, host: STAGING_HOST, build: "index-x.js" }, stand: bereit, filet: { ok: true }, tabellen: inDerBasis });
      expect(ok.ok, `${s.anker} : ${ok.grund}`).toBe(true);
      const mit = { tabellen: inDerBasis };
      expect(schlussTor(s, ALLE, { staging: { ok: true, host: PROD_HOST }, stand: bereit, filet: { ok: true }, ...mit }).ok).toBe(false);
      expect(schlussTor(s, ALLE, { staging: { ok: false, host: STAGING_HOST, grund: "build change" }, stand: bereit, filet: { ok: true }, ...mit }).ok).toBe(false);
      expect(schlussTor(s, ALLE, { staging: null, stand: bereit, filet: { ok: true }, ...mit }).ok).toBe(false);
      expect(schlussTor(s, ALLE, { staging: { ok: true, host: STAGING_HOST }, stand: bereit, filet: { ok: false, grund: "trop vieille" }, ...mit }).ok).toBe(false);
      expect(schlussTor(s, ALLE, { staging: { ok: true, host: STAGING_HOST }, stand: { ...bereit, sha256: "b".repeat(64) }, filet: { ok: true }, ...mit }).ok).toBe(false);
      expect(schlussTor(s, ALLE.filter((x) => x.anker !== RUECKGAENGIG), { staging: { ok: true, host: STAGING_HOST }, stand: bereit, filet: { ok: true }, ...mit }).ok).toBe(false);
      expect(schlussTor(s, ALLE, { staging: { ok: true, host: STAGING_HOST }, stand: bereit, filet: { ok: true }, modus: "restauration", ...mit }).ok).toBe(false);
      // ④ la photo A des tables : au fichier d etat ET en base, la meme, prise et pas rendue.
      const ohne = (schluss) => ({ ...bereit, schluss: { ...bereit.schluss, ...schluss } });
      for (const [was, stand, tabellen] of [
        ["aucune au fichier d etat", ohne({ tabellen_photo: undefined }), inDerBasis],
        ["celle d une autre sequence", ohne({ tabellen_photo: { ...tp, lauf: "L0" } }), inDerBasis],
        ["deja rendue", ohne({ tabellen_zurueck: true }), inDerBasis],
        ["prise en echec", ohne({ tabellen_photo: { ok: false, grund: "x" } }), inDerBasis],
        ["base illisible", bereit, { ok: false, grund: "sql-mondes muet" }],
        ["base vide", bereit, { ok: true, da: false }],
        ["une autre en base", bereit, { ...inDerBasis, photo_id: "p-2" }],
        ["rendue en base", bereit, { ...inDerBasis, status: "zurueckgegeben" }],
        ["aucune lecture", bereit, null],
      ]) {
        const t = schlussTor(s, ALLE, { staging: { ok: true, host: STAGING_HOST }, stand, filet: { ok: true }, tabellen });
        expect(t.ok, `${s.anker} : ${was}`).toBe(false);
        expect(t.grund, was).toMatch(/tables : .*rien ne rendrait les tables/);
      }
    }
  });

  it("les requetes : figees, sur le staging et lui seul ; le conducteur ne remplace jamais une photo pas rendue", () => {
    expect(TABELLEN_MONDE).toBe("staging");
    expect(TABELLEN_SQL).toBe("select public.betriebsdaten_zaehlen() as z");
    // Chaque porte de la photo pose AU SERVEUR son propre plafond de duree :
    // sans lui, le `statement_timeout` du monde (2 min, relu le 24.09) couperait
    // une instruction qui touche 205 tables, 836 index et 465 clefs etrangeres,
    // et un appel coupe apres le commit se lirait comme un echec.
    expect(PHOTO_ZEIT).toBe("10min");
    expect(PHOTO_SQL).toEqual({
      nehmen: "set statement_timeout = '10min'; select be_schluss_photo.photo_nehmen() as p",
      pruefen: "set statement_timeout = '10min'; select be_schluss_photo.photo_pruefen() as p",
      zurueck: "set statement_timeout = '10min'; select be_schluss_photo.photo_zurueck('%PHOTO_ID%'::uuid) as p",
    });
    expect(JSON.stringify(PHOTO_SQL)).not.toMatch(/true|production/);
    expect(RECHTE_SQL).toMatch(/^select /);
    expect(RECHTE_SQL).not.toMatch(/\b(insert|update|delete|create|drop|alter|grant|revoke|perform)\b/i);
    const quelle = lies("scripts", "v10", "kampagne", "be-schluss.mjs");
    // Une seule porte vers la base, au monde fige. Les deux plafonds du depot
    // restent AU DESSUS de celui que la requete pose au serveur.
    expect(quelle.split("spawnSync(process.execPath, [SQL_MONDES").length - 1).toBe(1);
    expect(quelle).toContain("spawnSync(process.execPath, [SQL_MONDES, TABELLEN_MONDE, abfrage, String(frist.sql)],");
    expect(quelle).toMatch(/FRIST_LANG = \{ sql: 660_000, kind: 720_000 \}/);
    const rufe = [...quelle.matchAll(/(?:sqlStaging|photoAufruf)\(\s*([A-Za-z_$][\w$.]*(?:\([^)]*\))?)/g)].map((m) => m[1]);
    expect(rufe.length).toBeGreaterThan(5);
    for (const a of rufe) {
      expect(["abfrage", "TABELLEN_SQL", "RECHTE_SQL", "PHOTO_SQL.nehmen", "PHOTO_SQL.pruefen",
        "zurueckSql(tp.photo_id)", "zurueckSql(u1.photo.photo_id)"], a).toContain(a);
    }
    // Le seul endroit ou une requete passe par une variable avant d aller a la
    // porte : le retour, et elle vient de zurueckSql, jamais d ailleurs.
    expect(quelle).toContain("const abfrage = zurueckSql(photoId);");
    expect(quelle.split("zurueckSql(").length - 1).toBe(3);   // sa definition, l essai a blanc, le retour de la sequence
    // La SEULE requete qui se compose : celle du retour, et seulement autour
    // d un identifiant qui a la forme exacte d un uuid.
    const uuid = "0f9c1c4e-1f2a-4b3c-8d5e-6a7b8c9d0e1f";
    expect(zurueckSql(uuid)).toBe(`set statement_timeout = '10min'; select be_schluss_photo.photo_zurueck('${uuid}'::uuid) as p`);
    for (const mauvais of [null, undefined, "", "p-1", `${uuid}'); drop table public.schichten; --`, `${uuid} `, uuid.toUpperCase(), { id: uuid }]) {
      expect(() => zurueckSql(mauvais), String(mauvais)).toThrow(/photo_id illisible/);
    }
    expect(quelle).not.toMatch(/photo_nehmen\(true\)"|sql-mondes\.mjs"[^\n]*production/);
    // La fonction comptee est STABLE dans sa migration : elle ne peut rien ecrire.
    expect(lies("supabase", "migrations", "20260912270000_k1_tabellenklassen_und_bestand.sql"))
      .toMatch(/function public\.betriebsdaten_zaehlen\(\)\s+returns jsonb\s+language plpgsql\s+stable/);
  });

  it("la migration de la photo : hors de supabase/migrations, refuse tout cluster qui n est pas le staging, et migration-anwenden refuse la production", () => {
    const datei = "20260924150000_be_schluss_photo_der_tabellen.sql";
    expect(existsSync(join(RACINE, "supabase", "migrations", datei))).toBe(false);
    const sql = lies("supabase", "nur-staging", datei);
    expect(sql.split(STAGING_CLUSTER).length - 1).toBe(2);
    expect(sql).toMatch(new RegExp(`do \\$wache\\$[\\s\\S]{0,200}is distinct from ${STAGING_CLUSTER} then\\s+raise exception`));
    // Le fichier n OUVRE rien a personne : pas un seul grant. Les neuf
    // fonctions restent au proprietaire (postgres pour l API de gestion, par
    // laquelle le conducteur passe) ; service_role n en tient aucune.
    expect(sql).not.toMatch(/^\s*grant /mi);
    for (const t of ["photo_nehmen(boolean)", "photo_pruefen()", "photo_zurueck(uuid)", "photo_verwerfen()"]) {
      expect(sql, t).toContain(`revoke all on function be_schluss_photo.${t} from public, anon, authenticated, service_role;`);
    }
    expect(sql).toContain("revoke all on schema be_schluss_photo from public, anon, authenticated, service_role;");
    const anwenden = lies("scripts", "v10", "balayage", "migration-anwenden.mjs");
    expect(anwenden).toMatch(/welt === "production" && \/\[\\\\\/\]nur-staging\[\\\\\/\]\/\.test\(pfad\)/);
  });

  it("les reponses de la base, lues : tabellenZaehlungLesen, photoAntwortLesen", () => {
    expect(tabellenZaehlungLesen(JSON.stringify([{ z: { zeilen: 3, tabellen: { event_log: 2, schichten: 1 }, am: "x" } }])))
      .toEqual({ ok: true, zeilen: 3, tabellen: { event_log: 2, schichten: 1 }, am: "x" });
    for (const roh of ["", "pas du json", "[]", JSON.stringify([{ z: null }]), JSON.stringify([{ z: { zeilen: 1 } }]),
      JSON.stringify([{ z: { zeilen: 1, tabellen: { a: "x" } } }])]) {
      expect(tabellenZaehlungLesen(roh).ok, roh).toBe(false);
    }
    expect(photoAntwortLesen(JSON.stringify([{ p: { da: false } }]))).toEqual({ ok: true, da: false });
    expect(photoAntwortLesen(JSON.stringify([{ p: { ok: false, photo_id: "x" } }]))).toEqual({ ok: true, photo_id: "x" });
    for (const roh of ["", "{", "[]", JSON.stringify([{ p: null }]), JSON.stringify([{ p: [1] }]), JSON.stringify([{ z: {} }])]) {
      expect(photoAntwortLesen(roh).ok, roh).toBe(false);
    }
  });

  const E0 = "0".repeat(32), E1 = "1".repeat(32);
  const photo = { ok: true, photo_id: "p-1", empreinte: E0, tabellen: 3, zeilen: 13, genommen_am: "t" };
  const gleich = { ok: true, da: true, photo_id: "p-1", status: "genommen", empreinte_photo: E0, empreinte_live: E0, gleich: true, abweichungen: [] };
  it("tabellenPhotoUrteil : prise, relue par une autre requete, et les tables vivantes la redisent", () => {
    expect(tabellenPhotoUrteil(photo, gleich)).toMatchObject({ ok: true, photo: { photo_id: "p-1", empreinte: E0, tabellen: 3, zeilen: 13 } });
    expect(tabellenPhotoUrteil({ ok: false, grund: "42501 : ce monde n est pas le staging" }, null).grund).toMatch(/pas prise.*staging/);
    expect(tabellenPhotoUrteil({ ...photo, empreinte: "x" }, gleich).ok).toBe(false);
    expect(tabellenPhotoUrteil({ ...photo, tabellen: 0 }, gleich).ok).toBe(false);
    expect(tabellenPhotoUrteil(photo, { ok: false, grund: "muet" }).ok).toBe(false);
    expect(tabellenPhotoUrteil(photo, { ...gleich, photo_id: "p-0" }).ok).toBe(false);
    expect(tabellenPhotoUrteil(photo, { ...gleich, status: "zurueckgegeben" }).ok).toBe(false);
    expect(tabellenPhotoUrteil(photo, { ...gleich, gleich: false, empreinte_live: E1, abweichungen: [{ tabelle: "notifications" }] }).grund)
      .toMatch(/notifications.*autre ecrivain/);
  });

  it("tabellenRueckUrteil : le retour ET une relecture separee redisent la photo de CETTE sequence", () => {
    const tp0 = { ok: true, lauf: "L1", photo_id: "p-1", empreinte: E0, tabellen: 3, zeilen: 13 };
    const zurueck = { ok: true, photo_id: "p-1", gleich: true, empreinte_live: E0, geloescht: 5, eingefuegt: 6, aktualisiert: 2, abweichungen: [], fehlend: {} };
    const danach = { ...gleich, status: "zurueckgegeben" };
    expect(tabellenRueckUrteil(tp0, zurueck, danach)).toMatchObject({ ok: true });
    expect(tabellenRueckUrteil(null, zurueck, danach).ok).toBe(false);
    expect(tabellenRueckUrteil(tp0, { ...zurueck, photo_id: "p-9" }, danach).ok).toBe(false);
    expect(tabellenRueckUrteil(tp0, { ...zurueck, gleich: false, empreinte_live: E1, abweichungen: [{ tabelle: "profiles" }], fehlend: { profiles: 1 } }, danach).grund)
      .toMatch(/profiles.*perdues/);
    expect(tabellenRueckUrteil(tp0, zurueck, { ok: false, grund: "muet" }).ok).toBe(false);
    expect(tabellenRueckUrteil(tp0, zurueck, { ...danach, gleich: false, empreinte_live: E1, abweichungen: [{ tabelle: "schichten" }] }).grund)
      .toMatch(/relecture separee.*schichten/);
    expect(tabellenRueckUrteil(tp0, zurueck, { ...danach, status: "genommen" }).ok).toBe(false);
  });

  it("tabellenRueckUrteil : un appel perdu n est PAS « rien n a ete rendu » : la relecture dit ce que la base porte", () => {
    const tp0 = { ok: true, lauf: "L1", photo_id: "p-1", empreinte: E0, tabellen: 3, zeilen: 13 };
    const danach = { ...gleich, status: "zurueckgegeben" };
    const perdu = { ok: false, grund: "sql-mondes (staging) n a pas rendu de reponse (TimeoutError)" };
    // Le client a lache, le serveur a fini et commite : la relecture separee
    // le MONTRE. On ne conclut pas au contraire sur le silence de l appel.
    const a = tabellenRueckUrteil(tp0, perdu, danach);
    expect(a.ok).toBe(true);
    expect(a.grund).toMatch(/l appel du retour ne s est pas rendu.*relecture separee montre les tables RENDUES/);
    // Rien n est plus affirme sans mesure : le motif CITE l etat relu.
    const b = tabellenRueckUrteil(tp0, { ok: false, grund: "23503 retour ANNULE" }, { ...gleich, gleich: false, empreinte_live: E1, abweichungen: [{ tabelle: "schichten" }] });
    expect(b.ok).toBe(false);
    expect(b.grund).toMatch(/23503.*etat de la photo relu : la base porte la photo p-1 \(genommen\), tables vivantes DIFFERENTES \(schichten\)/);
    expect(b.grund).not.toMatch(/RIEN n a ete rendu|reste intacte/);
    expect(b.abweichungen).toEqual([{ tabelle: "schichten" }]);
    for (const [pruef, motif] of [[null, /il ne se relit pas/], [{ ok: true, da: false }, /AUCUNE photo des tables/],
      [{ ...danach, photo_id: "p-9" }, /la base porte la photo p-9/]]) {
      const r = tabellenRueckUrteil(tp0, perdu, pruef);
      expect(r.ok, String(motif)).toBe(false);
      expect(r.grund, String(motif)).toMatch(motif);
    }
    // Le statut ne suffit pas : l empreinte des tables vivantes doit etre celle de la photo.
    expect(tabellenRueckUrteil(tp0, perdu, { ...danach, gleich: false, empreinte_live: E1 }).ok).toBe(false);
  });

  it("rechteUrteil : les neuf fonctions au proprietaire seul (service_role compris), search_path fixe, cluster du staging", () => {
    const zeile = (proname, tuer) => ({ proname, sd: tuer, konfig: "search_path=pg_catalog, pg_temp", eigner: "postgres",
      anon: false, authenticated: false, public: false, service_role: false,
      schema_anon: false, schema_authenticated: false, schema_service_role: false, cluster: STAGING_CLUSTER });
    const gut = [...PHOTO_TUEREN.map((n) => zeile(n, true)), ...PHOTO_HILFEN.map((n) => zeile(n, false))];
    expect(rechteUrteil(gut)).toEqual([]);
    expect(rechteUrteil([])[0]).toMatch(/pas posee/);
    const mit = (i, patch) => gut.map((z, k) => (k === i ? { ...z, ...patch } : z));
    expect(rechteUrteil(mit(0, { authenticated: true })).join(" ")).toMatch(/ouvert a authenticated/);
    expect(rechteUrteil(mit(0, { public: true })).join(" ")).toMatch(/ouvert a public/);
    expect(rechteUrteil(mit(0, { sd: false })).join(" ")).toMatch(/pas security definer/);
    expect(rechteUrteil(mit(0, { konfig: "" })).join(" ")).toMatch(/search_path non fixe/);
    // LE POUVOIR QUE PERSONNE N A DEMANDE. photo_zurueck vide et recharge les
    // 205 tables en un appel : au bout de la service key, ce serait un pouvoir
    // de destruction neuf, pour zero besoin (l API de gestion entre en
    // « postgres », le proprietaire). Ouvert a service_role, porte ou aide,
    // c est une faute.
    for (const i of [0, PHOTO_TUEREN.length]) {
      expect(rechteUrteil(mit(i, { service_role: true })).join(" "), `fonction ${i}`).toMatch(/EXECUTE ouvert a service_role/);
    }
    expect(rechteUrteil(mit(0, { schema_service_role: true })).join(" ")).toMatch(/schema be_schluss_photo est ouvert a anon, authenticated ou service_role/);
    expect(rechteUrteil(mit(0, { schema_anon: true })).join(" ")).toMatch(/schema be_schluss_photo est ouvert/);
    expect(rechteUrteil(mit(0, { cluster: "7656983981618135123" })).join(" ")).toMatch(/pas celui du staging/);
    expect(rechteUrteil(gut.slice(1)).join(" ")).toMatch(/attendues/);
    // La relecture DEMANDE ce droit a la base : sans la colonne, elle ne
    // pourrait pas le juger.
    expect(RECHTE_SQL).toContain("has_schema_privilege('service_role', n.oid, 'usage') as schema_service_role");
    expect(RECHTE_SQL).toContain("has_function_privilege('service_role', p.oid, 'execute') as service_role");
  });

  it("tabellenBewegung : une information pour le journal, jamais un verdict", () => {
    const vor = { ok: true, zeilen: 13, tabellen: { event_log: 10, notifications: 1, schichten: 2 } };
    expect(tabellenBewegung({ vor, nach: vor })).toMatchObject({ lesbar: true, bewegt: false });
    const b = tabellenBewegung({ vor, nach: { ok: true, zeilen: 11, tabellen: { event_log: 10, notifications: 1 } } });
    expect(b).toMatchObject({ lesbar: true, bewegt: true });
    expect(b.grund).toMatch(/en baisse schichten 2→0/);
    expect(tabellenBewegung({ vor, nach: { ok: false, grund: "muet" } })).toMatchObject({ lesbar: false, bewegt: null });
    expect(tabellenBewegung({})).toMatchObject({ lesbar: false });
  });

  it("les recettes : deux cles, la porte de la sequence AVANT tout clic (hote, photo A, fenetre ouverte, photo A des tables), aucun retour clique, rien dit des tables", () => {
    const t = lies("scripts", "v10", "schirm", "proben", "be", "master-1.mjs");
    expect(t).toContain('const WERKSRESET_ARMIERT = SCHARF_WERKSRESET && SCHLUSS_PHASE === "spielen";');
    expect(t).toContain('const BACKFILL_ARMIERT = SCHARF_BACKFILL && SCHLUSS_PHASE === "spielen";');
    expect(t).toContain('"master-werksreset": async (page, o) => werksresetMarkiert(await werksresetAnker(page, o)),');
    // La porte partagee : la garde d hote en PREMIER, puis la photo A de la
    // sequence, la fenetre ouverte, la photo A des tables prise et pas rendue.
    const tor = t.slice(t.indexOf("function schlussFensterTor(page, anker) {"), t.indexOf("/** La carte « 💾 Supabase-Speicher »"));
    expect(tor.indexOf("const wache = stagingWache(page);")).toBeGreaterThan(0);
    for (const teil of ["photoAusStand({ fuerZerstoerung: true })", "sch.photo_sha === photoA.sha",
      "sch.beruehrt === true && sch.restauriert === false", "tp.ok === true && tp.photo_id && tp.lauf && tp.lauf === sch.lauf && sch.tabellen_zurueck !== true"]) {
      expect(tor.indexOf(teil), teil).toBeGreaterThan(tor.indexOf("const wache = stagingWache(page);"));
    }
    expect(tor).not.toMatch(/page\.(click|evaluate|goto)|anfangLot|zumSchirm/);
    // La sortie d usine : la porte avant tout clic.
    const koerper = t.slice(t.indexOf("async function werksresetAnker(page, o) {"), t.indexOf("function werksresetMarkiert(r) {"));
    const torW = koerper.indexOf("const tor = schlussFensterTor(page, WERKSRESET);");
    expect(torW).toBeGreaterThan(0);
    for (const klick of ["anfangLot(page)", "zumSchirm(", "schalterKlicken(", "frageBestaetigen("]) expect(koerper.indexOf(klick), klick).toBeGreaterThan(torW);
    expect(koerper).toContain("if (!WERKSRESET_ARMIERT) {");
    expect(koerper).toContain("const fertig = await schalterFreiWarten(page, ZEILE.werksreset, 1800);");
    expect(koerper.indexOf("schalterFreiWarten(page, ZEILE.werksreset, 1800)")).toBeLessThan(koerper.indexOf("neuLaden(page, o, SCHIRM.diagnose)"));
    expect(koerper).toContain("const gesendet = ok.geschlossen === false;");
    expect(koerper).toContain('werksreset_bestaetigt: "unbekannt"');
    expect(koerper).toContain("la porte a repondu par un toast d erreur");
    expect(koerper.indexOf("await toastsHolen(page)")).toBeLessThan(koerper.indexOf("frageBestaetigen("));
    expect(koerper).toContain("werksreset_bestaetigt: true, tabellen: null, tabellen_grund: TABELLEN_GRUND");
    // Son second temps exige les tables rendues.
    const nach = t.slice(t.indexOf("async function werksresetNachlesen(page, o) {"), t.indexOf("async function werksresetAnker(page, o) {"));
    expect(nach.indexOf("stand.schluss.tabellen_zurueck !== true")).toBeLessThan(nach.indexOf("anfangLot(page)"));
    // Le backfill : la porte avant tout clic, les deux cles, la garde d hote encore avant le bouton.
    const bfK = t.slice(t.indexOf('"master-backfill-tables": async (page, o) => {'), t.indexOf("//  S182 · Diagnose › SYNCHRO › Lese-Umschalter"));
    const torB = bfK.indexOf("const tor = schlussFensterTor(page, BACKFILL);");
    expect(torB).toBeGreaterThan(0);
    expect(bfK.indexOf("if (BACKFILL_ARMIERT) {")).toBeLessThan(torB);
    expect(bfK.indexOf("await anfangLot(page);")).toBeGreaterThan(torB);
    expect(bfK).toContain("if (!BACKFILL_ARMIERT) {");
    expect(bfK.indexOf("const wacheArm = stagingWache(page);")).toBeLessThan(bfK.indexOf("werkzeugKlicken(page, WERKZEUG.backfill)"));
    expect(bfK.indexOf("aufTables.length")).toBeLessThan(bfK.indexOf("werkzeugKlicken(page, WERKZEUG.backfill)"));
    expect(bfK).toContain("tabellen: null, tabellen_grund: TABELLEN_GRUND");
    // Aucune recette ne rend les tables elle-meme, ni ne clique un point de retour.
    expect(t).not.toMatch(/sql-mondes|photo_zurueck|photo_nehmen|wiederherstellung_tabellen\(|werksresetZurueck/);
    expect(t).not.toMatch(/sicherungWerkzeugKlicken|letztesResetBackupWiederherstellen\(/);
    const markiert = t.slice(t.indexOf("function werksresetMarkiert(r) {"), t.indexOf("export const GESTE = {"));
    expect(markiert).toContain("if (lu.werksreset_bestaetigt !== undefined) return r;");
    expect(koerper + bfK + tor).not.toMatch(/passwort|password|kennwort/i);
  });
});

describe("⑦ chaque variable posee est lue par le lot qui porte l ancre", () => {
  const lotText = (datei) => {
    const haupt = readFileSync(join(RACINE, datei), "utf8");
    const dazu = [...haupt.matchAll(/from\s+"(\.\.?\/[^"]+\.mjs)"/g)].map((m) => {
      const p = join(RACINE, dirname(datei), m[1]);
      return existsSync(p) ? readFileSync(p, "utf8") : "";
    });
    return [haupt, ...dazu].join("\n");
  };
  it("les variables de l etape et celles du pupitre", () => {
    const fautes = [];
    for (const s of ALLE) {
      const datei = KTX.lotDatei.get(s.anker);
      if (!datei) { fautes.push(`${s.anker} : aucun lot dans BE-LOSE.json`); continue; }
      const text = lotText(datei);
      for (const k of [...Object.keys(s.env || {}), ...(s.pupitre || []), ...(s.pupitre_optional || [])]) {
        if (!text.includes(k)) fautes.push(`${s.anker} (${datei}) ne lit pas ${k}`);
      }
    }
    expect(fautes).toEqual([]);
  });
});

describe("⑧ la fusion range un fragment, et refuse ce qui sort de la regle", () => {
  const lohnA = ankerVon("lohn", 0), lohnB = ankerVon("lohn", 1), gfA = ankerVon("gf", 0);
  const frag = (schritte) => ordnen(zusammenfuehren(GELESEN.basis, [{ name: "zz-essai.json", schritte }]), KTX);
  const geste = (profil, anker, extra = {}) => ({ profil, anker, env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen" }, vor: "restauration",
    warum: "geste d essai du banc, arme par la phase spielen de la sequence finale", schreibt: ["magasin: state:essai"], ...extra });
  const relecture = (profil, anker) => ({ profil, anker, env: { JOSAN_V10_SCHLUSSSEQUENZ: "nachlesen" }, vor: "nachlesen",
    warum: "relecture d essai du banc, apres la restauration de la photo A", schreibt: ["rien"] });

  it("un fragment valide : gestes dans la fenetre, magasin avant dehors, relecture apres le retour", () => {
    const plan = frag([
      geste("lohn", lohnB, { schreibt: ["hors-magasin: un e-mail d essai"] }),
      geste("lohn", lohnA),
      relecture("lohn", lohnA),
      geste("gf", gfA),
    ]);
    expect(planPruefen(plan, KTX)).toEqual([]);
    const pos = (a, r = "geste") => plan.findIndex((s) => s.anker === a && rolleVon(s) === r);
    const reouvrir = pos("master-mois-reouvrir", "zerstoerer");
    expect(pos(lohnA)).toBeGreaterThan(0);
    expect(pos(lohnA)).toBeLessThan(pos(lohnB));
    expect(pos(gfA)).toBeLessThan(pos(lohnB));
    expect(pos(lohnB)).toBeLessThan(reouvrir);
    expect(pos("master-einladen")).toBeLessThan(reouvrir);
    expect(pos(lohnA, "nachlesen")).toBeGreaterThan(plan.map((s) => s.anker).lastIndexOf(RUECKGAENGIG));
    expect(plan[plan.length - 1].anker).toBe(KONTROLLE[0]);
    expect(fingerabdruck(plan)).not.toBe(fingerabdruck(ALLE));
  });

  const refus = [
    ["la sortie d usine apportee par un fragment", { ...geste("master", WR), env: { JOSAN_BE_WERKSRESET: "1" } }, /etape fixe de role « zerstoerer »/],
    ["la variable de la sortie d usine sur une autre ancre", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_BE_WERKSRESET: "1" } }, /interdite au plan sur une autre ancre/],
    ["le backfill apporte par un fragment", { ...geste("master", BF), env: { JOSAN_BE_BACKFILL: "1" } }, /etape fixe de role « zerstoerer »/],
    ["la variable du backfill sur une autre ancre", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_BE_BACKFILL: "1" } }, /interdite au plan sur une autre ancre/],
    ["la variable du backfill au pupitre", { ...geste("lohn", lohnA), pupitre: ["JOSAN_BE_BACKFILL"] }, /pupitre « JOSAN_BE_BACKFILL » interdit/],
    ["v2-Rollen setzen", { ...geste("master", "master-v2-rollen"), env: { JOSAN_BE_V2ROLLEN: "1" } }, /interdite au plan/],
    ["la variable de la sortie d usine au pupitre", { ...geste("lohn", lohnA), pupitre: ["JOSAN_BE_WERKSRESET"] }, /pupitre « JOSAN_BE_WERKSRESET » interdit/],
    ["un destructeur apporte par un fragment", { ...geste("lohn", lohnA), rolle: "zerstoerer" }, /reserve aux etapes fixes/],
    ["une troisieme restauration", { ...geste("master", RESTAURER), env: { JOSAN_BE_BACKUP_WIEDERHERSTELLEN: "1" } }, /etape fixe|restauration est exactement/],
    ["une seconde photo", { ...geste("master", PHOTO), env: {} }, /PREMIERE etape|etape fixe/],
    ["l hote", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_V10_URL: STAGING_URL } }, /interdite/],
    ["une garde relachee", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_BE_SICHERUNG_MAX_STUNDEN: "99" } }, /interdite/],
    ["une adresse dans le depot", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_BE_X_EMAIL: "a@b.c" } }, /adresse/],
    ["la production dans un motif", { ...geste("lohn", lohnA), warum: "voir https://josan-cockpit.de/ pour le geste d essai du banc" }, /pas le staging/],
    ["une ancre inconnue", geste("lohn", "lohn-ancre-qui-n-existe-pas"), /inconnue/],
    ["le mauvais profil", geste("gf", lohnA), /appartient au profil/],
    ["un « schreibt » non classe", { ...geste("lohn", lohnA), schreibt: ["des choses"] }, /schreibt/],
    ["un geste qui n arme rien", { ...geste("lohn", lohnA), env: {} }, /n arme rien/],
    ["une relecture sans premier temps", relecture("lohn", lohnB), /premier temps/],
    ["une phase inconnue", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "vielleicht" } }, /spielen/],
  ];
  for (const [was, schritt, motif] of refus) {
    it(`refuse ${was}`, () => {
      const fautes = planPruefen(frag([schritt]), KTX);
      expect(fautes.length, was).toBeGreaterThan(0);
      expect(fautes.join(" | ")).toMatch(motif);
    });
  }
});

describe("⑨ les pieces du conducteur", () => {
  it("klasse : magasin, dehors, rien, et le reste est inconnu", () => {
    expect(klasse(["magasin: x", "state:y"])).toBe("magasin");
    expect(klasse(["magasin: x", "hors-magasin: y"])).toBe("hors");
    expect(klasse("rien")).toBe("rien");
    expect(klasse(["un peu de tout"])).toBe("inconnu");
    expect(klasse([])).toBe("inconnu");
  });

  it("urteil : FAIL, OHNE et l absence de ligne arretent ; PASS et BLOCKED non", () => {
    expect(urteil({ statut: "PASS" }).halt).toBe(false);
    expect(urteil({ statut: "BLOCKED", grund: "x" }).halt).toBe(false);
    expect(urteil({ statut: "FAIL", grund: "x" }).halt).toBe(true);
    expect(urteil({ statut: "OHNE" }).halt).toBe(true);
    expect(urteil(null)).toMatchObject({ statut: "AUCUNE LIGNE", halt: true });
  });

  const photoZeile = (p = {}) => ({ statut: "PASS", ref: { anker: PHOTO },
    lu: { photo_a: { datei: "C:/t/josan-backup_a.json", sha256: "a".repeat(64), sequenz_bereit: true, stand_geschrieben: true, ...p } } });
  const stand = (s = {}) => ({ datei: "C:/t/josan-backup_a.json", sha256: "a".repeat(64), bereit: true, host: STAGING_HOST, ...s });
  it("photoUrteil : les trois temoins doivent dire oui", () => {
    expect(photoUrteil(photoZeile(), stand(), { ok: true }).ok).toBe(true);
    expect(photoUrteil(photoZeile({ sequenz_bereit: false, sequenz_bereit_grund: "2026-09 n est pas clos" }), stand(), { ok: true }))
      .toMatchObject({ ok: false, grund: expect.stringMatching(/sequenz_bereit/) });
    expect(photoUrteil(photoZeile(), stand({ sha256: "b".repeat(64) }), { ok: true }).ok).toBe(false);
    expect(photoUrteil(photoZeile(), stand({ host: "ailleurs" }), { ok: true }).ok).toBe(false);
    expect(photoUrteil(photoZeile(), stand(), { ok: false, grund: "trop vieille" }).ok).toBe(false);
    expect(photoUrteil({ statut: "BLOCKED", grund: "session absente" }, stand(), { ok: true }).ok).toBe(false);
  });

  it("filetUrteil : on ne restaure que LA photo A de la sequence", () => {
    const st = stand({ schluss: { photo_sha: "a".repeat(64) } });
    expect(filetUrteil(st, { ok: true }).ok).toBe(true);
    expect(filetUrteil({ ...st, sha256: "c".repeat(64) }, { ok: true }).ok).toBe(false);
    expect(filetUrteil(stand(), { ok: true }).ok).toBe(false);
  });

  it("offeneSequenz : une fenetre qui a ecrit sans etre rendue bloque la sequence complete", () => {
    expect(offeneSequenz(null)).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: false } })).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: true, restauriert: true } })).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: true, restauriert: false, lauf: "L1" } })).toMatch(/--nur-restauration/);
    // Les tables : une photo prise et pas rendue garde la sequence ouverte.
    const tp = { ok: true, photo_id: "p", lauf: "L1" };
    expect(offeneSequenz({ schluss: { beruehrt: true, restauriert: true, tabellen_photo: tp, tabellen_zurueck: false } })).toMatch(/PAS les tables/);
    expect(offeneSequenz({ schluss: { beruehrt: true, restauriert: true, tabellen_photo: tp, tabellen_zurueck: true } })).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: false, tabellen_photo: tp, tabellen_zurueck: false } })).toBeNull();
    expect(tabellenNichtZurueck({ schluss: { tabellen_photo: tp } })).toBe(true);
    expect(tabellenNichtZurueck({ schluss: { tabellen_photo: { ok: false } } })).toBe(false);
    expect(tabellenNichtZurueck(null)).toBe(false);
  });

  it("umgebungFuer : un armement du shell n atteint pas l etape d a cote, l hote est force", () => {
    const shell = { PATH: "/bin", JOSAN_BE_SPERRREGEL: "1", JOSAN_BE_SICHERUNG_MAX_STUNDEN: "999", JOSAN_BE_BACKUP_ORDNER: "D:/ab",
      JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_V10_URL: "https://ailleurs.example", JOSAN_BE_EINLADEN_EMAIL: "x@y.z" };
    const photo = umgebungFuer(ALLE[0], shell);
    expect(photo.JOSAN_BE_SPERRREGEL).toBeUndefined();
    expect(photo.JOSAN_BE_SICHERUNG_MAX_STUNDEN).toBeUndefined();
    expect(photo.JOSAN_V10_SCHLUSSSEQUENZ).toBeUndefined();
    expect(photo.JOSAN_BE_EINLADEN_EMAIL).toBeUndefined();
    expect(photo.JOSAN_BE_BACKUP_ORDNER).toBe("D:/ab");
    expect(photo.JOSAN_V10_URL).toBe(STAGING_URL);
    expect(photo.PATH).toBe("/bin");
    const einladen = ALLE.find((s) => (s.pupitre || []).includes("JOSAN_BE_EINLADEN_EMAIL"));
    if (einladen) {
      expect(umgebungFuer(einladen, shell).JOSAN_BE_EINLADEN_EMAIL).toBe("x@y.z");
      expect(fehlendePupitre(einladen, {})).toEqual(["JOSAN_BE_EINLADEN_EMAIL"]);
      expect(befehlText(einladen, befehlFuer(einladen, "o.json"))).not.toContain("x@y.z");
    }
  });

  it("befehlFuer : une ancre, --register-nur PASS,FAIL, --ausgabe, et seulement des drapeaux de be-lauf", () => {
    const beLauf = lies("scripts", "v10", "kampagne", "be-lauf.mjs");
    for (const s of ALLE) {
      const a = befehlFuer({ ...s, spieler: "m02", uhr: "2026-10-08T10:00:00+02:00", tag: "2026-10-08" }, "out.json");
      expect(a.slice(1, 9)).toEqual(["--profil", s.profil, "--anker", s.anker, "--register-nur", "PASS,FAIL", "--ausgabe", "out.json"]);
      expect(a).not.toContain("--ohne-vorspiel");
      expect(a).not.toContain("--nur-offen");
      for (const d of a.filter((x) => String(x).startsWith("--"))) expect(beLauf, d).toMatch(new RegExp(`(arg|drapeau)\\("${d.slice(2)}"`));
    }
  });

  it("fremdeSpiele : be-treiben, be-lauf, schirm, spielen, un autre be-schluss ; jamais soi-meme", () => {
    const p = [
      { pid: 1, cmd: "node C:/r/scripts/v10/kampagne/be-lauf.mjs --profil master" },
      { pid: 2, cmd: "\"C:\\node.exe\" C:\\r\\scripts\\v10\\schirm\\schirm.mjs --url x" },
      { pid: 3, cmd: "node scripts/v10/kampagne/be-treiben.mjs" },
      { pid: 4, cmd: "node C:/r/scripts/v10/kampagne/be-schluss.mjs --ja-ich-will x" },
      { pid: 5, cmd: "node C:/r/node_modules/vitest/vitest.mjs run" },
      { pid: 6, cmd: "node C:/r/scripts/v10/kampagne/tag.mjs --tag 2026-10-01" },
      { pid: 7, cmd: "node C:/r/scripts/v10/kampagne/be-lauf-alt.mjs" },
    ];
    expect(fremdeSpiele(p, [4]).map((x) => x.pid)).toEqual([1, 2, 3, 6]);
  });

  it("carnetPfad : la regle de nom de _verwaltung-gemeinsam", () => {
    expect(carnetPfad("verwaltung-urlaub-vorlage", "R")).toMatch(/scripts[\\/]v10[\\/]tmp[\\/]schluss-verwaltung-urlaub-vorlage\.json$/);
    expect(lies("scripts", "v10", "schirm", "proben", "be", "_verwaltung-gemeinsam.mjs")).toContain("`schluss-${String(anker).replace(/[^a-z0-9-]/gi, \"_\")}.json`");
  });
});

// ------------------------------------------------------------
//  ⑩ LE DEROULE, EFFETS SIMULES
// ------------------------------------------------------------
/** Joue le plan ALLE (ou un autre) contre des effets simules. `verdikt(s,
 *  n)` rend le statut de la n-ieme fois que l ancre est jouee (defaut PASS).
 *  `tabellen({ phase })` rend le compte des tables serveur (defaut : le meme
 *  a chaque lecture). `db` simule la photo A des tables en base (voir
 *  `tabellenDb`). Rend { aus, gespielt, logs, stand, zaehlungen, spur }. */
const TAB0 = { ok: true, zeilen: 13, tabellen: { event_log: 10, notifications: 1, schichten: 2 } };
const E0 = "0".repeat(32), E1 = "1".repeat(32);
/** LA BASE SIMULEE : une photo, des tables vivantes (E0 = celles de la
 *  photo), un destructeur de tables joue les change (E1), le retour les rend.
 *  Les pannes : `photo` « fehler » (photo_nehmen jette), `nachPhoto`
 *  « fremd » (un autre ecrivain juste apres la photo), `zurueck` « fehler »
 *  (orphelin : rien n est rendu) ou « ungleich » (rendu, empreinte
 *  differente), `nachZurueck` « fremd » (un ecrivain apres le retour),
 *  `status0` (une photo deja en base, pour --nur-restauration). */
function tabellenDb({ photo = "ok", nachPhoto = "ok", zurueck = "ok", nachZurueck = "ok", status0 = null } = {}) {
  const b = { status: status0, live: status0 ? E1 : E0, spur: [], pruefungen: 0, zurueckIds: [] };
  b.io = (gespielt) => ({
    tabellenPhoto: () => {
      b.spur.push(`photo nach ${gespielt.length}`);
      if (photo === "fehler") return { ok: false, grund: "sql-mondes (staging) : 42501 ce monde n est pas le staging" };
      b.status = "genommen"; b.live = nachPhoto === "fremd" ? E1 : E0;
      return { ok: true, photo_id: "p-banc", empreinte: E0, tabellen: 205, zeilen: 2100, genommen_am: "t0" };
    },
    tabellenPruefen: () => {
      b.spur.push(`pruefen nach ${gespielt.length}`);
      b.pruefungen += 1;
      if (!b.status) return { ok: true, da: false };
      const live = b.status === "zurueckgegeben" && nachZurueck === "fremd" ? E1 : b.live;
      return { ok: true, da: true, photo_id: "p-banc", status: b.status, empreinte_photo: E0, empreinte_live: live, gleich: live === E0,
        abweichungen: live === E0 ? [] : [{ tabelle: "schichten", photo: { n: 11 }, live: { n: 0 } }] };
    },
    // La base REFUSE de rendre une autre photo que celle qu on lui nomme
    // (photo_zurueck(p_photo_id)) : le faux le fait aussi, sinon il serait
    // plus genereux que le vrai.
    tabellenZurueck: (photoId) => {
      b.spur.push(`zurueck nach ${gespielt.length}`);
      b.zurueckIds.push(photoId === undefined ? "(sans id)" : String(photoId));
      if (photoId !== "p-banc") {
        return { ok: false, grund: `sql-mondes (staging) : 55000 la base porte la photo p-banc, pas celle demandee (${photoId})` };
      }
      if (zurueck === "fehler") return { ok: false, grund: "sql-mondes (staging) : 23503 retour ANNULE, des lignes perdraient leur parent" };
      if (zurueck === "ungleich") {
        return { ok: true, photo_id: "p-banc", gleich: false, empreinte_live: E1, abweichungen: [{ tabelle: "profiles" }], fehlend: { profiles: 1 },
          geloescht: 1, eingefuegt: 1, aktualisiert: 44 };
      }
      b.live = E0; b.status = "zurueckgegeben";
      return { ok: true, photo_id: "p-banc", gleich: true, empreinte_live: E0, empreinte_photo: E0, abweichungen: [], fehlend: {},
        geloescht: 1300, eingefuegt: 2100, aktualisiert: 45, sequenzen: [] };
    },
  });
  return b;
}
function simuliere({ plan = ALLE, verdikt = () => "PASS", fremde = () => [], ruhe = () => [], build = () => true,
  photo = {}, filet = () => ({ ok: true }), pupitre = true, schonPass = () => false, weiter = false, modus = "voll", stand0 = null,
  staging = () => ({ ok: true, host: STAGING_HOST, build: "index-banc.js" }),
  tabellen = () => TAB0,
  db = tabellenDb(), ohneDb = false,
  werksresetLu = { werksreset_bestaetigt: true, tabellen: null } } = {}) {
  const gespielt = [], logs = [], zaehler = new Map(), zaehlungen = [];
  const stand = stand0 || { datei: "C:/t/a.json", sha256: "a".repeat(64), bereit: true, host: STAGING_HOST, schluss: {} };
  const io = {
    spiele: (s, { zusatz }) => {
      const n = (zaehler.get(s.anker) || 0) + 1;
      zaehler.set(s.anker, n);
      gespielt.push(`${s.anker}${zusatz ? ` (${zusatz})` : ""}${(s.env || {}).JOSAN_V10_SCHLUSSSEQUENZ ? ` [${s.env.JOSAN_V10_SCHLUSSSEQUENZ}]` : ""}`);
      // Un destructeur de tables joue change les tables, quelle que soit sa ligne.
      if (NUR_STAGING_ANKER.includes(s.anker) && rolleVon(s) === "zerstoerer") db.live = E1;
      const statut = verdikt(s, n);
      if (statut === null) return { zeile: null, befehl: "x" };
      const lu = s.anker === PHOTO ? { photo_a: { datei: "C:/t/a.json", sha256: "a".repeat(64), sequenz_bereit: true, stand_geschrieben: true, ...photo } }
        : s.anker === WR && rolleVon(s) === "zerstoerer" ? { ...werksresetLu } : {};
      return { zeile: { statut, grund: statut === "PASS" ? "" : `motif ${statut}`, ref: { anker: s.anker }, lu }, befehl: "x", exit: statut === "PASS" ? 0 : 1 };
    },
    fremde, warteAufRuhe: ruhe, buildGleich: build,
    stagingPruefen: staging,
    tabellenZaehlen: tabellen === null ? undefined : (o) => { zaehlungen.push(`${o && o.phase} apres ${gespielt.length}`); return tabellen(o); },
    ...(ohneDb ? {} : db.io(gespielt)),
    standLesen: () => stand,
    photoFilet: filet,
    standSchluss: (patch, { neu = false } = {}) => { stand.schluss = { ...(neu ? {} : stand.schluss), ...patch }; },
    schonPass,
    pupitreFehlt: (s) => (pupitre ? [] : (s.pupitre || [])),
    log: (e) => logs.push(e),
  };
  const aus = sequenzSpielen(plan, io, { weiter, modus, lauf: "banc" });
  return { aus, gespielt, logs, stand, zaehlungen, spur: db.spur, db };
}
const anker = (liste) => liste.map((x) => x.replace(/ \(.*\)$/, "").replace(/ \[.*\]$/, ""));
const zweizeitig = new Set(ALLE.filter((s) => rolleVon(s) === "nachlesen").map((s) => s.anker));

describe("⑩ le deroule", () => {
  it("tout PASS : chaque etape jouee une fois, dans l ordre du plan, code 0", () => {
    const { aus, gespielt, stand } = simuliere({ verdikt: (s) => (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS") });
    expect(anker(gespielt)).toEqual(ALLE.map((s) => s.anker));
    expect(aus.code).toBe(0);
    expect(aus.restauriert).toBe(true);
    expect(stand.schluss).toMatchObject({ beruehrt: true, restauriert: true, photo_sha: "a".repeat(64) });
  });

  it("PAS DE PHOTO A, PAS DE SEQUENCE : sequenz_bereit faux arrete tout, rien d autre n est joue, code 4", () => {
    const { aus, gespielt } = simuliere({ photo: { sequenz_bereit: false, sequenz_bereit_grund: "2026-09 ouvert" } });
    expect(gespielt).toEqual([PHOTO]);
    expect(aus.code).toBe(4);
    expect(aus.beruehrt).toBe(false);
  });

  it("une photo BLOCKED (session absente) n ouvre pas la fenetre non plus", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === PHOTO ? "BLOCKED" : "PASS") });
    expect(gespielt).toEqual([PHOTO]);
    expect(aus.code).toBe(4);
  });

  it("un FAIL dans la fenetre arrete la fenetre, MAIS la restauration se joue, et le journal le dit ; code 4", () => {
    const fautif = "master-speicher-freigeben";
    const { aus, gespielt, logs } = simuliere({ verdikt: (s) => (s.anker === fautif ? "FAIL" : "PASS") });
    const a = anker(gespielt);
    expect(a).toContain(fautif);
    expect(a).not.toContain("master-dashboards-zuruecksetzen");
    expect(a).not.toContain("master-protokolle-leeren");
    expect(a.slice(a.indexOf(fautif) + 1)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(aus.code).toBe(4);
    expect(aus.restauriert).toBe(true);
    expect(logs.some((l) => l.art === "restauration" && /MALGRE/.test(l.grund))).toBe(true);
    expect(a).not.toContain(KONTROLLE[0]);
  });

  it("une coupure (aucune ligne) apres un geste qui ecrit se traite comme un FAIL : restauration", () => {
    const erster = ALLE.find((s) => rolleVon(s) === "geste").anker;
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === erster ? null : "PASS") });
    expect(anker(gespielt).slice(-3)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(aus.code).toBe(4);
  });

  it("--weiter : un FAIL ne coupe pas la fenetre ; la sequence finit, code 1", () => {
    const fautif = "master-dashboards-zuruecksetzen";
    const { aus, gespielt } = simuliere({ weiter: true, verdikt: (s) => (s.anker === fautif ? "FAIL" : (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS")) });
    expect(anker(gespielt)).toEqual(ALLE.map((s) => s.anker));
    expect(aus.code).toBe(1);
  });

  it("premier passage rate, second PASS : la maison est rendue, le retour N EST PAS joue", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s, n) => (s.anker === RESTAURER && n === 1 ? "FAIL" : "PASS") });
    const a = anker(gespielt);
    expect(a.filter((x) => x === RESTAURER).length).toBe(2);
    expect(a).not.toContain(RUECKGAENGIG);
    expect(aus.restauriert).toBe(true);
    expect(aus.code).toBe(1);
    expect(aus.bilan.find((e) => e.schritt === `master:${RUECKGAENGIG}`).statut).toBe("SAUTE");
  });

  it("le retour rate : une restauration de A de plus repare avant toute relecture", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === RUECKGAENGIG ? "FAIL" : "PASS") });
    const a = anker(gespielt);
    const i = a.indexOf(RUECKGAENGIG);
    expect(a[i + 1]).toBe(RESTAURER);
    expect(gespielt[i + 1]).toMatch(/reparation/);
    expect(aus.restauriert).toBe(true);
    expect(aus.code).toBe(1);
  });

  it("aucune restauration ne rend PASS : ALARME, code 5, aucune relecture", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === RESTAURER ? "FAIL" : "PASS") });
    expect(anker(gespielt).filter((x) => x === RESTAURER).length).toBe(3);
    expect(aus.code).toBe(5);
    expect(aus.restauriert).toBe(false);
    expect(anker(gespielt)).not.toContain(KONTROLLE[0]);
  });

  it("la photo du fichier d etat n est plus A : ALARME sans cliquer une restauration", () => {
    const { aus, gespielt } = simuliere({ filet: (o) => (o && o.fuerZerstoerung ? { ok: true } : { ok: false, grund: "empreinte changee" }) });
    expect(anker(gespielt)).not.toContain(RESTAURER);
    expect(aus.code).toBe(5);
  });

  it("un autre jeu d ecran AVANT la photo : refus, rien n est joue, code 3", () => {
    const { aus, gespielt } = simuliere({ fremde: () => [{ pid: 9, was: "be-lauf.mjs" }] });
    expect(gespielt).toEqual([]);
    expect(aus.code).toBe(3);
  });

  it("on ne sait pas lire les processus : refus, code 3", () => {
    const { aus, gespielt } = simuliere({ fremde: () => null });
    expect(gespielt).toEqual([]);
    expect(aus.code).toBe(3);
  });

  it("un autre jeu d ecran APRES un geste qui ecrit : on attend, puis on arrete la fenetre et on RESTAURE quand meme", () => {
    let n = 0;
    const { aus, gespielt, logs } = simuliere({ fremde: () => (++n > 3 ? [{ pid: 9, was: "schirm.mjs" }] : []), ruhe: () => [{ pid: 9, was: "schirm.mjs" }] });
    expect(anker(gespielt).slice(-3)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(logs.some((l) => l.art === "warnung")).toBe(true);
    expect(aus.code).toBe(4);
  });

  it("le build change avant le premier geste qui ecrit : refus, code 3, rien de detruit", () => {
    const { aus, gespielt } = simuliere({ build: () => false });
    expect(gespielt).toEqual([PHOTO]);
    expect(aus.code).toBe(3);
    expect(aus.beruehrt).toBe(false);
  });

  it("variable du pupitre absente : l etape est sautee et le dit, jamais jouee ; code 1", () => {
    const { aus, gespielt } = simuliere({ pupitre: false, verdikt: (s) => (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS") });
    for (const s of ALLE.filter((x) => (x.pupitre || []).length)) {
      expect(anker(gespielt), s.anker).not.toContain(s.anker);
      expect(aus.bilan.find((e) => e.schritt === `${s.profil}:${s.anker}`).statut).toBe("SAUTE");
    }
    expect(aus.code).toBe(ALLE.some((x) => (x.pupitre || []).length) ? 1 : 0);
  });

  it("une relecture dont le premier temps n a pas ete joue dans ce lauf est sautee", () => {
    const zwei = ALLE.find((s) => rolleVon(s) === "nachlesen");
    if (!zwei) return;
    // Le premier temps est saute (variable du pupitre absente) : le second ne doit pas relire un carnet d avant.
    const plan = ALLE.map((s) => (s.anker === zwei.anker && ["geste", "zerstoerer"].includes(rolleVon(s)) ? { ...s, pupitre: ["JOSAN_BE_ESSAI"] } : s));
    const { gespielt, aus } = simuliere({ plan, pupitre: false });
    expect(gespielt.filter((x) => x.startsWith(zwei.anker)).length).toBe(0);
    const zeilen = aus.bilan.filter((e) => e.schritt === `${zwei.profil}:${zwei.anker}`);
    expect(zeilen.length).toBe(2);
    expect(zeilen.every((e) => e.statut === "SAUTE")).toBe(true);
  });

  it("--nur-restauration : rien d autre que la restauration ; --nur-nachlesen : rien d autre que les relectures", () => {
    const r = simuliere({ modus: "restauration", stand0: { sha256: "a".repeat(64), schluss: { photo_sha: "a".repeat(64), beruehrt: true } } });
    expect(anker(r.gespielt)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(r.aus.restauriert).toBe(true);
    const n = simuliere({ modus: "nachlesen" });
    expect(anker(n.gespielt)).toEqual(ALLE.filter((s) => ["nachlesen", "kontrolle"].includes(rolleVon(s))).map((s) => s.anker));
  });

  const allePass = (s) => (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS");

  it("regle D ① : la photo A des tables juste APRES la photo A, avant tout geste ; relue par une autre requete", () => {
    const { aus, spur, stand, logs } = simuliere({ verdikt: allePass });
    expect(spur.slice(0, 2)).toEqual(["photo nach 1", "pruefen nach 1"]);
    expect(stand.schluss.tabellen_photo).toMatchObject({ ok: true, lauf: "banc", photo_id: "p-banc", empreinte: E0, tabellen: 205 });
    expect(logs.findIndex((l) => l.art === "photo-tables")).toBeGreaterThan(logs.findIndex((l) => l.art === "photo"));
    expect(logs.findIndex((l) => l.art === "photo-tables")).toBeLessThan(logs.findIndex((l) => l.art === "fenetre"));
    expect(aus.code).toBe(0);
  });

  it("regle D ① : PAS DE PHOTO A DES TABLES, PAS DE SEQUENCE : rien d autre que la photo A n est joue, code 4, rien touche", () => {
    for (const db of [tabellenDb({ photo: "fehler" }), tabellenDb({ nachPhoto: "fremd" })]) {
      const { aus, gespielt, logs, stand } = simuliere({ db });
      expect(gespielt).toEqual([PHOTO]);
      expect(aus.code).toBe(4);
      expect(aus.beruehrt).toBe(false);
      expect(logs.some((l) => l.art === "abbruch" && /PAS DE PHOTO A DES TABLES/.test(l.grund))).toBe(true);
      expect(stand.schluss.tabellen_photo.ok).toBe(false);
    }
    const ohne = simuliere({ ohneDb: true });
    expect(ohne.gespielt).toEqual([PHOTO]);
    expect(ohne.aus.code).toBe(4);
  });

  it("regle D ④ : le retour des tables APRES la restauration du magasin, AVANT toute relecture, puis une relecture separee", () => {
    const { aus, gespielt, spur, stand, logs, db } = simuliere({ verdikt: allePass });
    const letzte = gespielt.map((x) => x.replace(/ \(.*\)$/, "")).lastIndexOf(RUECKGAENGIG);
    const erste = gespielt.findIndex((x) => / \[nachlesen\]$/.test(x));
    expect(spur).toContain(`zurueck nach ${letzte + 1}`);
    expect(erste).toBe(letzte + 1);
    expect(spur[spur.length - 1]).toBe(`pruefen nach ${letzte + 1}`);
    // La BASE est relue juste avant le retour, comme devant chaque
    // destructeur : le fichier d etat ne suffit pas a lancer le geste qui
    // vide et recharge 205 tables, et la photo est NOMMEE a la base.
    expect(spur.slice(-3)).toEqual([`pruefen nach ${letzte + 1}`, `zurueck nach ${letzte + 1}`, `pruefen nach ${letzte + 1}`]);
    expect(db.zurueckIds).toEqual(["p-banc"]);
    expect(stand.schluss).toMatchObject({ restauriert: true, tabellen_zurueck: true, tabellen_alarm: null });
    expect(logs.some((l) => l.art === "tables" && l.statut === "RENDUES")).toBe(true);
    expect(aus.code).toBe(0);
  });

  it("regle D ④ : la base porte une AUTRE photo que le fichier d etat : le retour n est PAS lance, ALARME TABLES, code 5", () => {
    // Le seul geste destructeur de l ensemble qui se joue APRES le Werksreset,
    // quand plus rien ne rattrape : il se relit d abord. Une photo etrangere
    // (un photo_nehmen(true) a la main, une photo d une sequence d avant, un
    // fichier d etat repris) ramenerait le staging a un etat etranger.
    for (const [patch, motif] of [
      [{ da: true, photo_id: "p-fremd", status: "genommen" }, /la base porte la photo p-fremd \(genommen\)/],
      [{ da: true, photo_id: "p-banc", status: "zurueckgegeben" }, /la base porte la photo p-banc \(zurueckgegeben\)/],
      [{ da: false }, /la base porte aucune photo/],
      [{ ok: false, grund: "muet" }, /ne se relit pas en base \(muet\)/],
    ]) {
      const db = tabellenDb();
      const io0 = db.io;
      // La DERNIERE relecture (celle d avant le retour) ne montre plus la photo de la sequence.
      db.io = (g) => {
        const i = io0(g);
        const p = i.tabellenPruefen;
        return { ...i, tabellenPruefen: () => { const r = p(); return g.some((x) => x.startsWith(RUECKGAENGIG)) ? { ok: true, ...patch } : r; } };
      };
      const { aus, gespielt, stand, logs } = simuliere({ db, verdikt: allePass });
      expect(db.zurueckIds, String(motif)).toEqual([]);
      expect(aus.code, String(motif)).toBe(5);
      expect(aus.alarm, String(motif)).toMatch(/^TABLES : /);
      expect(aus.alarm, String(motif)).toMatch(motif);
      expect(aus.alarm).toMatch(/le retour des tables n est PAS joue/);
      expect(gespielt.some((x) => / \[nachlesen\]$/.test(x))).toBe(false);
      expect(stand.schluss).toMatchObject({ tabellen_zurueck: false });
      expect(logs.some((l) => l.art === "tables" && l.statut === "ALARME")).toBe(true);
    }
  });

  it("regle D ④ : une photo des tables d un AUTRE lauf au fichier d etat : le retour n est pas lance", () => {
    const tp = { ok: true, lauf: "L0", photo_id: "p-banc", empreinte: E0, tabellen: 205, zeilen: 2100 };
    const stand0 = { sha256: "a".repeat(64), schluss: { lauf: "L1", photo_sha: "a".repeat(64), beruehrt: true, restauriert: true, tabellen_photo: tp, tabellen_zurueck: false } };
    const db = tabellenDb({ status0: "genommen" });
    const r = simuliere({ modus: "restauration", stand0, db });
    expect(db.zurueckIds).toEqual([]);
    expect(r.spur).toEqual([]);
    expect(r.aus.code).toBe(5);
    expect(r.aus.alarm).toMatch(/photo A des tables d un autre lauf \(L0 contre L1\)/);
    expect(r.stand.schluss.tabellen_zurueck).toBe(false);
  });

  it("regle D ② : la porte fermee (hote qui n est pas le staging) devant le backfill, premier destructeur : rien n est lance, la restauration se joue, code 4", () => {
    const { aus, gespielt, logs, spur } = simuliere({ staging: () => ({ ok: false, host: PROD_HOST, grund: "hote de production" }) });
    const a = anker(gespielt);
    expect(a).not.toContain(BF);
    expect(a).not.toContain(WR);
    expect(a).not.toContain("master-mois-reouvrir");
    expect(a.slice(-3)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(aus.code).toBe(4);
    expect(aus.restauriert).toBe(true);
    expect(logs.some((l) => l.art === "tor" && l.statut === "FERMEE")).toBe(true);
    expect(aus.bilan.find((e) => e.schritt === `master:${BF}`).statut).toBe("REFUSE");
    // La fenetre avait ecrit : les tables se rendent aussi.
    expect(spur.some((x) => x.startsWith("zurueck"))).toBe(true);
  });

  it("regle D ② : sans verification d hote (io muet), porte fermee ; --weiter n y change rien", () => {
    const { aus, gespielt } = simuliere({ staging: null, weiter: true });
    expect(anker(gespielt)).not.toContain(BF);
    expect(anker(gespielt)).not.toContain(WR);
    expect(aus.code).toBe(4);
  });

  it("regle D ② : la photo A n est plus intacte au moment d un destructeur de tables : pas lance, restauration, code 4", () => {
    let n = 0;
    const filet = (o) => (o && o.fuerZerstoerung && ++n > 1 ? { ok: false, grund: "empreinte changee" } : { ok: true });
    const { aus, gespielt } = simuliere({ filet });
    expect(anker(gespielt)).not.toContain(BF);
    expect(anker(gespielt)).not.toContain(WR);
    expect(anker(gespielt).slice(-3)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(aus.code).toBe(4);
  });

  it("regle D ② : la photo A des tables n est plus en base (ou une autre) au moment du destructeur : porte fermee, code 4", () => {
    const db = tabellenDb();
    const io0 = db.io;
    // La deuxieme lecture (celle de la porte du backfill) ne trouve plus la photo en base.
    let k = 0;
    db.io = (g) => { const i = io0(g); const p = i.tabellenPruefen; return { ...i, tabellenPruefen: () => (++k === 2 ? { ok: true, da: false } : p()) }; };
    const { aus, gespielt, logs } = simuliere({ db });
    expect(anker(gespielt)).not.toContain(BF);
    expect(aus.code).toBe(4);
    expect(logs.find((l) => l.art === "tor").grund).toMatch(/tables : .*aucune photo/);
  });

  it("regle D ② ③ : porte ouverte ; les deux destructeurs joues, comptes des tables releves avant et apres chacun, au journal ; sortie d usine relue en tete des relectures", () => {
    const { aus, gespielt, logs, zaehlungen, stand } = simuliere({ verdikt: allePass });
    expect(logs.filter((l) => l.art === "tor" && l.statut === "OUVERTE").length).toBe(2);
    const b = gespielt.indexOf(`${BF} [spielen]`);
    const i = gespielt.indexOf(`${WR} [spielen]`);
    expect(b).toBeGreaterThan(0);
    expect(i).toBeGreaterThan(b);
    expect(anker(gespielt).slice(i + 1, i + 4)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(gespielt[i + 4]).toBe(`${WR} [nachlesen]`);
    expect(zaehlungen).toEqual([`vor apres ${b}`, `nach apres ${b + 1}`, `vor apres ${i}`, `nach apres ${i + 1}`]);
    expect(logs.filter((l) => l.art === "tables" && l.statut === "INCHANGEES").length).toBe(2);
    expect(Object.keys(stand.schluss.tabellen_bewegung)).toEqual([BF, WR]);
    expect(aus.code).toBe(0);
  });

  it("regle D ③ : un compte illisible ou des tables qui bougent ne sont PAS une alarme : le retour et ses empreintes jugent", () => {
    const nachWR = (nach) => ({ phase }) => (phase === "nach" ? nach : TAB0);
    for (const tabellen of [nachWR({ ok: false, grund: "muet" }), nachWR({ ok: true, zeilen: 0, tabellen: {} }), () => { throw new Error("reseau"); }, null]) {
      const { aus, logs } = simuliere({ tabellen, verdikt: allePass });
      expect(aus.code).toBe(0);
      expect(logs.some((l) => l.art === "tables" && ["ILLISIBLES", "BOUGEES"].includes(l.statut))).toBe(true);
    }
  });

  it("ALARME TABLES : le retour echoue (orphelin, rien rendu) : code 5, magasin rendu, AUCUNE relecture, la photo reste a rendre", () => {
    const { aus, gespielt, stand, logs } = simuliere({ db: tabellenDb({ zurueck: "fehler" }), verdikt: allePass });
    expect(aus.code).toBe(5);
    expect(aus.restauriert).toBe(true);
    expect(aus.alarm).toMatch(/^TABLES : le retour des tables n a pas rendu de reponse : .*23503/);
    // Ce que la base porte est CITE, il n est pas deduit du silence de l appel.
    expect(aus.alarm).toMatch(/etat de la photo relu : la base porte la photo p-banc \(genommen\), tables vivantes DIFFERENTES/);
    expect(aus.alarm).not.toMatch(/RIEN n a ete rendu|reste intacte/);
    expect(gespielt.some((x) => / \[nachlesen\]$/.test(x))).toBe(false);
    expect(anker(gespielt)).not.toContain(KONTROLLE[0]);
    expect(stand.schluss).toMatchObject({ tabellen_zurueck: false });
    expect(stand.schluss.tabellen_alarm).toMatch(/23503/);
    expect(logs.some((l) => l.art === "alarme" && /--nur-restauration/.test(l.grund))).toBe(true);
    // Une sequence complete relancee est refusee tant que les tables ne sont pas rendues.
    expect(offeneSequenz(stand)).toMatch(/PAS les tables.*--nur-restauration/);
  });

  it("ALARME TABLES : le retour rend des tables qui ne redisent pas la photo, ou un ecrivain passe apres lui : code 5, aucune relecture", () => {
    for (const db of [tabellenDb({ zurueck: "ungleich" }), tabellenDb({ nachZurueck: "fremd" })]) {
      const { aus, gespielt } = simuliere({ db, verdikt: allePass });
      expect(aus.code).toBe(5);
      expect(aus.alarm).toMatch(/^TABLES/);
      expect(gespielt.some((x) => / \[nachlesen\]$/.test(x))).toBe(false);
    }
  });

  it("le magasin n est pas rendu mais les tables le sont : ALARME (magasin), code 5 ; les tables se rendent quand meme", () => {
    const { aus, spur, stand } = simuliere({ verdikt: (s) => (s.anker === RESTAURER ? "FAIL" : "PASS") });
    expect(aus.code).toBe(5);
    expect(aus.restauriert).toBe(false);
    expect(aus.alarm).toMatch(/AUCUNE restauration.*les tables, elles, sont rendues/);
    expect(spur.some((x) => x.startsWith("zurueck"))).toBe(true);
    expect(stand.schluss.tabellen_zurueck).toBe(true);
  });

  it("un FAIL de la sortie d usine (« unbekannt ») ou une coupure : la restauration se joue, les tables se rendent, code 4", () => {
    for (const statut of ["FAIL", null]) {
      const r = simuliere({ werksresetLu: { werksreset_bestaetigt: "unbekannt", tabellen: null },
        verdikt: (s) => (s.anker === WR && rolleVon(s) === "zerstoerer" ? statut : "PASS") });
      expect(r.aus.code).toBe(4);
      expect(r.aus.restauriert).toBe(true);
      expect(r.stand.schluss.tabellen_zurueck).toBe(true);
      expect(String(r.aus.alarm || "")).not.toMatch(/TABLES/);
    }
  });

  it("--nur-restauration apres une ALARME TABLES : le magasin deja rendu n est pas rejoue, seules les tables se rendent", () => {
    const tp = { ok: true, lauf: "L1", photo_id: "p-banc", empreinte: E0, tabellen: 205, zeilen: 2100 };
    const stand0 = { sha256: "a".repeat(64), schluss: { lauf: "L1", photo_sha: "a".repeat(64), beruehrt: true, restauriert: true, tabellen_photo: tp, tabellen_zurueck: false } };
    const r = simuliere({ modus: "restauration", stand0, db: tabellenDb({ status0: "genommen" }) });
    expect(r.gespielt).toEqual([]);
    expect(r.spur).toEqual(["pruefen nach 0", "zurueck nach 0", "pruefen nach 0"]);
    expect(r.db.zurueckIds).toEqual(["p-banc"]);
    expect(r.stand.schluss.tabellen_zurueck).toBe(true);
    expect(r.aus.code).toBe(0);
    expect(offeneSequenz(r.stand)).toBeNull();
    // Sans photo des tables au fichier d etat (une sequence d avant la regle) : rien a rendre cote tables.
    const alt = simuliere({ modus: "restauration", stand0: { sha256: "a".repeat(64), schluss: { photo_sha: "a".repeat(64), beruehrt: true } } });
    expect(anker(alt.gespielt)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(alt.spur).toEqual([]);
    expect(alt.logs.some((l) => l.art === "tables" && l.statut === "SANS PHOTO")).toBe(true);
  });

  it("bilanCode : un premier temps BLOCKED compte quand son second temps est PASS, pas autrement", () => {
    const zwei = ALLE.find((s) => rolleVon(s) === "nachlesen");
    if (!zwei) return;
    const k = `${zwei.profil}:${zwei.anker}`;
    expect(bilanCode([{ rolle: "geste", schritt: k, statut: "BLOCKED" }, { rolle: "nachlesen", schritt: k, statut: "PASS" }], ALLE)).toBe(0);
    expect(bilanCode([{ rolle: "geste", schritt: k, statut: "BLOCKED" }, { rolle: "nachlesen", schritt: k, statut: "FAIL" }], ALLE)).toBe(1);
    expect(bilanCode([{ rolle: "geste", schritt: "master:master-sperrregel", statut: "BLOCKED" }], ALLE)).toBe(1);
  });
});

// ============================================================
//  25.09.2026 — LA REGLE DE PAIRE DU COMPTE DU VERLAUF.
//
//  MESURE : trois passages de `master-backup-restaurer` rendaient FAIL sur une
//  maison pourtant rendue, parce que le compte lisait 2 la ou la recette en
//  attendait 1. Un geste ecrit son evenement (domaine « system ») ET la trace
//  de sa cloche (domaine « notifications », dont les `details` NOMMENT le
//  code) ; les deux comptes — celui de l ecran et celui de la photo — cherchent
//  par du TEXTE, et prenaient donc les deux lignes.
//
//  CE QUE CE BANC PROTEGE n est pas le filtre : c est la PAIRE. Les deux cotes
//  d une soustraction se prennent de la meme facon. Un cote filtre face a un
//  cote qui ne l est pas rend un ecart qui n existe pas — pire que le double
//  compte d origine, qui au moins se compensait.
// ============================================================
describe("le compte du Verlauf : la trace d une cloche n est pas un geste", () => {
  // Une maison ou UNE restauration a eu lieu : son evenement, et la trace de
  // la cloche qu elle a fait sonner. Deux lignes, un seul geste.
  const keys = {
    "state:eventlog": [
      { id: "e1", domaene: "system", aktion: "backup_wiederhergestellt", akteur: "Proprietaire",
        details: { geschrieben: 42, wochen: 3 } },
      { id: "e2", domaene: "notifications", aktion: "notification_gesendet", ref: "nx-1",
        nachher: "Wiederherstellung", details: { typ: "backup_wiederhergestellt", an: "dispo:chefin", prioritaet: "wichtig" } },
    ],
    "state:eventlog_archiv": [],
  };

  it("sans domaine, il compte la cloche avec le geste — le defaut mesure du 25.09", () => {
    expect(logZaehlen(keys, "backup_wiederhergestellt")).toBe(2);
  });

  it("dans « system », il compte les GESTES, et il y en a un", () => {
    expect(logZaehlen(keys, "backup_wiederhergestellt", { bereich: "system" })).toBe(1);
  });

  it("l archive compte comme la fenetre vive, dans le domaine comme hors de lui", () => {
    const avecArchiv = { ...keys, "state:eventlog_archiv": [
      { id: "a1", domaene: "system", aktion: "backup_wiederhergestellt", details: { geschrieben: 7 } },
    ] };
    expect(logZaehlen(avecArchiv, "backup_wiederhergestellt", { bereich: "system" })).toBe(2);
    expect(logZaehlen(avecArchiv, "backup_wiederhergestellt")).toBe(3);
  });

  it("une ligne sans domaine ne se glisse pas dans un domaine nomme", () => {
    const sansDom = { "state:eventlog": [{ id: "x", aktion: "backup_wiederhergestellt" }], "state:eventlog_archiv": [] };
    expect(logZaehlen(sansDom, "backup_wiederhergestellt", { bereich: "system" })).toBe(0);
    expect(logZaehlen(sansDom, "backup_wiederhergestellt")).toBe(1);
  });

  // LA PAIRE, ecrite dans les deux fichiers. Si quelqu un retire le filtre d un
  // cote, ce banc rougit avant que la sequence ne coute une fenetre.
  it("les deux cotes de la soustraction nomment le MEME domaine", () => {
    const gem = readFileSync(join(RACINE, "scripts", "v10", "schirm", "proben", "be", "_master-gemeinsam.mjs"), "utf8");
    const m2 = readFileSync(join(RACINE, "scripts", "v10", "schirm", "proben", "be", "master-2.mjs"), "utf8");
    // le compte de la photo A
    expect(gem, "la photo A compte ses restaurations dans « system »")
      .toContain('logZaehlen(keys, "backup_wiederhergestellt", { bereich: "system" })');
    expect(gem, "et les annulations aussi")
      .toContain('logZaehlen(keys, "backup_wiederherstellung_rueckgaengig", { bereich: "system" })');
    // le compte de l ecran
    expect(m2, "l ecran compte dans le meme domaine")
      .toContain('codeZaehlen(page, CODE.wiederhergestellt, oeffnen, { bereich: "system" })');
    expect(m2, "pour les deux codes")
      .toContain('codeZaehlen(page, CODE.rueckgaengig, oeffnen, { bereich: "system" })');
    // et le mois rouvert reste hors filtre DES DEUX COTES (master-4.mjs:842, 949)
    expect(gem, "le mois rouvert ne se filtre d aucun cote")
      .toContain('logZaehlen(keys, "lohn_monat_wieder_geoeffnet")');
  });
});
