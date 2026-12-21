// (banc du parcours 005, repris par le lot C et verdi le 11.11.2026) la Krankmeldung, le Mitarbeitergespräch et le Sonstiger Antrag envoyés par le Mitarbeiter ne
// sonnent PAS chez ceux que l'écran nomme (« Geht sofort an Verwaltung & Lohnbuchhaltung », « an Verwaltung,
// Geschäftsführung & Einsatzleitung ») — à verdir par la correction dans src/legacy/App.jsx:19742-19763
// (la table ANTRAG_ZIELE écrite en dur dans `submit` de l'app MA).
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, téléphone 390×844, Anträge / Abwesenheit.
//
//  GESTES JOUÉS (build local, monde de banc PGlite) :
//   · Team › Antrag stellen › Krankmeldung — la feuille dit « Geht sofort an Verwaltung &
//     Lohnbuchhaltung. Die Einsatzleitung bekommt sie auch ». Relu dans state:notifv2 après l'envoi :
//     UNE cloche, `dispo:einsatzleiter`. Ni Verwaltung, ni Lohnbuchhaltung.
//   · Sonstiger Antrag — « an Verwaltung, Geschäftsführung & Einsatzleitung » ; cloche : `dispo:teamleiter`
//     seul, sous l'id `antrag:<id>` (la clé que la maison réserve à la Verwaltung, antraege/logic.js:386).
//   · Mitarbeitergespräch (envoyé hors ligne, rejoué au retour du réseau) — même promesse ; cloche :
//     `dispo:verwaltung` seule, titrée « Neu: Antrag » (le mot du type manque).
//  La règle existe pourtant : décision de Proprietaire du 09.11 (chat/einreichenZiel.js EINREICHEN_EMPFAENGER,
//  « le menu ET le routage disent la même chose »), appliquée par antragGlockenEmpfaenger
//  (antraege/logic.js:378) — que le chemin Vorschuss/Tausch (antraege/repository.js:436) suit déjà, et
//  que la ligne d'App.jsx n'a jamais reprise.
//
//  LE BANC EXÉCUTE LA VRAIE LIGNE : il découpe dans App.jsx le bloc des cloches de `submit` (entre le
//  journal « antrag_eingereicht » et le retour « AU ohne Netz ») et le joue avec un notificationsRepository
//  qui enregistre chaque envoi. Il ne lit aucun mot de la source : seul le comportement est jugé.
//
//  CORRECTION PROPOSÉE (une ligne remplacée par une ligne, App.jsx garde 22520 lignes) :
//   remplacer la boucle `for(const[i,an]of(ANTRAG_ZIELE[typ]||["dispo:verwaltung"]).entries())` par
//   `for(const[i,an]of antragGlockenEmpfaenger(typ).map(d=>"dispo:"+d).entries())`, et l'id par
//   `antragGlockenId(antragId,an.split(":")[1])` (même clé que antraege/repository.js, que le retrait
//   `antragGlockenIds` sait retrouver) ; ajouter `gespraech:"Mitarbeitergespräch"` à ANTRAG_WORT.
//   Les lignes 19742-19746 (la table) deviennent des lignes neutres (commentaire de renvoi) pour garder
//   le compte. Domaine : antraege (+ la fenêtre autorisée dans App.jsx).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import * as antraegeLogic from "../../modules/antraege/logic.js";
import * as einreichenZiel from "../../modules/chat/einreichenZiel.js";
import { KRANK_AU_OHNE_NETZ_GLOCKE } from "../../lib/files.js";
// 15.11.2026 (gel 41, M4 w5ja A3, au 42) : d9c0e7cda9 (P1 P39) fait sonner le Gespräch par luAn(LU_SCHALTER.GESPRAECH_GLOCKE)
// (App.jsx:404 les importe) ; la portée du bloc les reçoit. Clé AUS par défaut : le repli d avant.
import { luAn, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";

const APP = readFileSync(process.env.LOTC_APP || new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const START = 'logEreignis({domaene:"antraege",aktion:"antrag_eingereicht"';
const ENDE_JOURNAL = '.catch(e=>console.warn("[antrag] Verlauf",e));';
const ENDE = "if(auOhneNetz)return toast(KRANK_AU_OHNE_NETZ_TEXT";

/** Le bloc des cloches de `submit` (App MA), tel qu'il est écrit aujourd'hui. */
function glockenBlock() {
  const a = APP.indexOf(START);
  const b = APP.indexOf(ENDE_JOURNAL, a);
  const c = APP.indexOf(ENDE, b);
  if (a < 0 || b < 0 || c < 0) throw new Error("bloc des cloches introuvable dans App.jsx (submit)");
  return APP.slice(b + ENDE_JOURNAL.length, c);
}

/** Joue le bloc pour un dépôt du Mitarbeiter ; rend les cloches envoyées. */
async function glocken(typ, payload = {}) {
  const gesendet = [];
  // 15.11.2026 (gel 41, M4 w5ja, au 42) : P67 (5d9c80a6e2, Audit 02-M6) envoie les cloches en UN lot par sendeAlle ;
  // le double note chaque cloche du lot comme sende le faisait une à une.
  const notificationsRepository = { sende: async (n) => { gesendet.push(n); return n; },
    sendeAlle: async (liste) => { for (const n of liste || []) gesendet.push(n); return liste; } };
  const S = {
    ...antraegeLogic, ...einreichenZiel,
    typ, name: "Test Person", antragId: "p005-a1", payload: { von: "2026-11-12", ...payload },
    auOhneNetz: false, KRANK_AU_OHNE_NETZ_GLOCKE, notificationsRepository, luAn, LU_SCHALTER, dokOhneNetz: false, ANHANG_OHNE_NETZ_GLOCKE: "", glockenTag: (x) => x,   /* ma-audit-fix-1208 : le bloc lit aussi le jour lisible (CONFORT 2, clé AUS = le texte tel quel) et le mot « sans document » (G2) */
    tt: (s) => s, console: { ...console, warn: () => {} },
  };
  // sloppy mode exprès : `with` donne au bloc la même portée de noms que dans App.jsx
  await new Function("S", "with(S){" + glockenBlock() + "}")(S);
  await new Promise((r) => setTimeout(r, 0));
  return gesendet;
}
const an = (g) => g.map((n) => n.an).sort();
const versprochen = (art) => einreichenZiel.einreichenEmpfaengerRollen(art).map((d) => "dispo:" + d);

describe("P005-02 · la cloche d'un Antrag sonne chez ceux que l'écran nomme", () => {
  it("témoin (vert) : le bloc se joue, Urlaub sonne chez la Verwaltung", async () => {
    const g = await glocken("urlaub");
    expect(an(g)).toContain("dispo:verwaltung");
    expect(new Set(g.map((n) => n.id)).size).toBe(g.length);
  });
  it("Krankmeldung : « Geht sofort an Verwaltung & Lohnbuchhaltung » → leurs deux cloches", async () => {
    expect(versprochen("krank")).toEqual(["dispo:lohn", "dispo:verwaltung"]);
    expect(an(await glocken("krank"))).toEqual(expect.arrayContaining(versprochen("krank")));
  });
  it("Krankmeldung : l'Einsatzleitung la reçoit toujours (« bekommt sie auch »)", async () => {
    expect(an(await glocken("krank"))).toContain("dispo:einsatzleiter");
  });
  it("Sonstiger Antrag : Verwaltung, Geschäftsführung & Einsatzleitung", async () => {
    expect(an(await glocken("sonstige", { grund: "Arbeitshose fehlt" }))).toEqual(expect.arrayContaining(versprochen("sonstiges")));
  });
  it("Mitarbeitergespräch : Verwaltung, Geschäftsführung & Einsatzleitung", async () => {
    expect(an(await glocken("gespraech"))).toEqual(expect.arrayContaining(versprochen("gespraech")));
  });
  it("chaque cloche suit la règle de la maison (antragGlockenEmpfaenger), comme le chemin Vorschuss", async () => {
    for (const typ of ["urlaub", "krank", "sonstige", "gespraech"]) {
      const soll = antraegeLogic.antragGlockenEmpfaenger(typ).map((d) => "dispo:" + d);
      expect(an(await glocken(typ)), typ).toEqual(expect.arrayContaining(soll));
    }
  });
  it("le titre de la cloche d'un Gespräch nomme le type (pas « Neu: Antrag »)", async () => {
    const g = await glocken("gespraech");
    expect(g.length).toBeGreaterThan(0);
    for (const n of g) expect(n.titel).not.toBe("Neu: Antrag");
  });
});

// LOT C (11.11.2026) — ajouté à la reprise : aucune cloche d'avant n'est retirée, et les clés sont celles
// que le retrait (`antragGlockenIds`) sait retrouver.
describe("P005-02 · lot C — rien n'est retiré, les clés sont retrouvables", () => {
  const VORHER = { krank: ["dispo:einsatzleiter"], urlaub: ["dispo:verwaltung", "dispo:lohn", "dispo:teamleiter", "dispo:chefin"],
    sonstige: ["dispo:teamleiter"], gespraech: ["dispo:verwaltung"] };
  for (const [typ, alt] of Object.entries(VORHER)) {
    it(`${typ} : les destinataires d'avant y sont toujours ; une cloche par profil ; clés de la maison`, async () => {
      const g = await glocken(typ);
      expect(an(g)).toEqual(expect.arrayContaining(alt));
      expect(new Set(an(g)).size).toBe(g.length);
      const retrait = new Set(antraegeLogic.antragGlockenIds("p005-a1"));
      for (const n of g) expect(retrait.has(n.id), `${n.an} → ${n.id}`).toBe(true);
    });
  }
});
