// ============================================================
//  LAUF 4 · D1 — LES AVIS DONT L'ADRESSE EST PRÉSENTE ET N'ATTEINT PERSONNE.
//
//  POURQUOI CELUI-LÀ, ET POURQUOI MAINTENANT. Wilfrid : « TOUS LES AGENTS
//  ACTIFS DOIVENT CORRIGER LES FAILS, BLOCKED, ERREURS » et « ON DOIT AVOIR 0
//  FAILS PARTOUT ». Mesuré sur la part d'app de M4 (`e398d0c89`) : dans les
//  SEPT modules que son `DOMAINE` attribue à D1 — `data`, `bestaetigung`,
//  `durchfuehrung`, `abwesenheit`, `kraftstoff`, `notifications`,
//  `einsatzsteuerung` — il ne reste AUCUNE entrée ouverte qui soit à moi : les
//  quatre miennes sont closes, les autres sont à ANC1-3/K7 (l'ancre) et à
//  D-IDEM (le patron). Je ne prends donc pas le chantier d'un autre : JE
//  MESURE UN TROU DE MON DOMAINE QUE PERSONNE N'A ENCORE MESURÉ.
//
//  LE TROU. `pruefeEmpfaenger` (notifications/repository.js) crie TROIS
//  choses, et l'audit du 24.07 dit pourquoi c'est le pire cas : « une
//  notification adressée à un destinataire qui n'existe pas … ne lève aucune
//  erreur : elle est simplement livrée à personne. C'est le pire cas, parce
//  que TOUT PARAÎT FONCTIONNER. »
//    ① « ohne Empfänger »            → CORRIGÉ aujourd'hui : la porte refuse.
//    ② « unbekannter Empfänger „dispo:X" — diese Nachricht erreicht NIEMANDEN »
//    ③ « unbekanntes Adressformat „X" »
//  `d1-20` ne comptait que ①. **PERSONNE N'A JAMAIS COMPTÉ ② NI ③** — et ce
//  sont exactement les avis qui partent, s'écrivent, et n'arrivent nulle part.
//
//  CE BANC NE LES REFUSE PAS, ET C'EST DÉLIBÉRÉ. La maison a tranché juste
//  sous la garde : « on ne corrige PAS l'adresse automatiquement : deviner un
//  destinataire serait pire que de le signaler ». Un avis mal adressé EST un
//  avis. Ce banc COMPTE et NOMME L'ÉMETTEUR — et il exige la seule chose qui
//  soit à D1 : QU'AUCUN DE CES AVIS NE VIENNE DU CODE DE L'APP.
//
//  LA MÉTHODE EST CELLE DE `d1-20`, et ses trois leçons sont déjà dedans :
//  60 cadres de pile (dix ne suffisent pas), la CHAÎNE de trois cadres d'app
//  et non le premier (un seul nom ne dit pas qu'on regarde encore un relais),
//  et les relais génériques écartés par une liste NOMMÉE.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { tmpdir } from "node:os";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const TMP = mkdtempSync(join(tmpdir(), "d1-25-"));
const AUS = join(TMP, "aus");
const RAPPORT = process.env.D1_PILES25 || join(TMP, "piles.txt");

/** Les relais : des cadres qui REPASSENT l'appel sans le produire. La liste
 *  est NOMMÉE, jamais un motif large — elle est reprise de `d1-20`, où elle a
 *  été mesurée cadre par cadre. */
const RELAIS = ["notifications/repository.js", "lib/dienste.js", "lib/torwache.js",
  "lib/storage.js", "node:internal", "node_modules"];

/** Les trois premiers cadres d'app de la pile, du plus proche au plus loin. */
function chaineReelle(pile) {
  const aus = [];
  for (const l of String(pile).split("\n").slice(1)) {
    const m = /\(?((?:\/|file:)[^):]+\.(?:js|jsx|mjs)):(\d+):\d+\)?/.exec(l);
    if (!m) continue;
    const f = m[1].replace(/^file:\/\//, "").replace(/^.*\/josan-app\//, "");
    if (RELAIS.some((r) => f.includes(r))) continue;
    if (f.includes("/__tests__/")) continue;
    aus.push(`${f}:${m[2]}`);
    if (aus.length === 3) break;
  }
  return aus.length ? aus : ["(aucun cadre d'app)"];
}

describe("D1 · un avis dont l'adresse n'atteint personne (le 26.11 réel)", () => {
  const cris = { niemanden: [], format: [], ohne: [] };
  let joue = false;

  beforeAll(async () => {
    Error.stackTraceLimit = 60;
    const vrai = console.warn;
    const espion = vi.spyOn(console, "warn").mockImplementation((...a) => {
      const t = String(a[0] || "");
      const pile = new Error("pile").stack;
      if (t.includes("erreicht NIEMANDEN")) { cris.niemanden.push({ t, pile }); return; }
      if (t.includes("unbekanntes Adressformat")) { cris.format.push({ t, pile }); return; }
      if (t.includes("[notif] ohne Empfänger")) { cris.ohne.push({ t, pile }); return; }
      return vrai.apply(console, a);
    });
    await tagSpielen({ tag: "2026-11-26", dirs: [DREHBUCH_DIR], aus: AUS });
    espion.mockRestore();
    joue = true;
    writeFileSync(RAPPORT, Object.entries(cris).map(([k, v]) =>
      `=== ${k} : ${v.length}\n` + v.map((c) => `--- ${c.t}\n${c.pile}`).join("\n\n")).join("\n\n"));
  }, 900000);

  afterAll(() => { try { rmSync(TMP, { recursive: true, force: true }); } catch { /* part avec la machine */ } });

  it("① le jour a bien été joué — sans ça, « 0 cri » ne voudrait rien dire", () => {
    expect(joue).toBe(true);
  });

  it("② LA MESURE, TELLE QUELLE — les trois familles comptées et écrites", () => {
    // Le compte EST le rendu : un banc qui garde ses chiffres ne sert à rien.
    const table = { "ohne Empfänger": cris.ohne.length,
      "erreicht NIEMANDEN": cris.niemanden.length,
      "unbekanntes Adressformat": cris.format.length };
    console.log("D1-25 · LES TROIS FAMILLES DE CRIS DU 26.11 : " + JSON.stringify(table));
    for (const fam of ["niemanden", "format"]) {
      const par = new Map();
      for (const c of cris[fam]) {
        const k = chaineReelle(c.pile).join("  <-  ");
        par.set(k, (par.get(k) || 0) + 1);
      }
      for (const [k, n] of [...par].sort((a, b) => b[1] - a[1]).slice(0, 5))
        console.log(`   ${fam} ${String(n).padStart(5)}  ${k}`);
    }
    expect(Object.values(table).every((n) => Number.isInteger(n))).toBe(true);
  });

  it("③ AUCUN AVIS QUI N'ATTEINT PERSONNE NE VIENT DU CODE DE L'APP", () => {
    // La seule chose qui soit à D1 : que l'APP n'en émette aucun. Un cri dont
    // l'appelant est le banc n'est pas un défaut de l'application — c'est un
    // geste mal formé, et il se corrige chez qui tient le geste.
    const duCode = [];
    for (const fam of ["niemanden", "format"])
      for (const c of cris[fam]) {
        const ch = chaineReelle(c.pile);
        if (ch[0] && ch[0].startsWith("src/")) duCode.push(`${fam} · ${ch.join("  <-  ")}  ·  ${c.t.slice(0, 120)}`);
      }
    expect(duCode, `avis qui n'atteignent personne, émis par l'app :\n${duCode.join("\n")}\n(piles : ${RAPPORT})`)
      .toEqual([]);
  });

  it("⑤ LE TÉMOIN DE L'INSTRUMENT — les deux cris SE PRODUISENT quand on les provoque", async () => {
    // TROIS ZÉROS NE VALENT RIEN SANS CECI. Un zéro peut vouloir dire « rien
    // de mal n'est arrivé » ou « mon espion ne regardait pas le bon mot ». On
    // provoque donc les deux familles PAR LA PORTE RÉELLE, et on vérifie que
    // l'espion les attrape. Si ce témoin tombe, les trois zéros ci-dessus ne
    // mesurent plus rien et ce banc le dit au lieu de passer.
    //
    //   UN ZÉRO SANS TÉMOIN N'EST PAS UNE MESURE, C'EST UN SILENCE.
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    const vus = [];
    const espion = vi.spyOn(console, "warn").mockImplementation((...a) => { vus.push(String(a[0] || "")); });
    // ② un rôle qui n'est pas dans `DISPO_ALLOW` (la majuscule suffit)
    await notificationsRepository.sende({ an: "dispo:Teamleiter", typ: "d1_temoin", titel: "x" });
    // ③ une adresse d'une forme que la maison ne connaît pas
    await notificationsRepository.sende({ an: "bizarre:42", typ: "d1_temoin", titel: "x" });
    espion.mockRestore();
    expect(vus.some((t) => t.includes("erreicht NIEMANDEN")),
      `l'espion n'a pas vu « erreicht NIEMANDEN » : ${JSON.stringify(vus)}`).toBe(true);
    expect(vus.some((t) => t.includes("unbekanntes Adressformat")),
      `l'espion n'a pas vu « unbekanntes Adressformat » : ${JSON.stringify(vus)}`).toBe(true);
    // Et les deux sont bien ÉCRITS : un avis mal adressé EST un avis, la
    // maison refuse de deviner son destinataire. On ne les refuse donc pas.
    const toutes = await notificationsRepository.meldungenVomTyp(null);
    expect(toutes.filter((n) => n.typ === "d1_temoin")).toHaveLength(2);
  });

  it("④ ET LE TROU ① RESTE FERMÉ — la porte refuse toujours le non-avis", () => {
    // Témoin du correctif du jour, dans le même jour joué : si une régression
    // rouvrait `sende` au non-avis, ce compte repartirait de zéro vers les
    // milliers que `d1-20` mesurait avant.
    expect(cris.ohne.length, "les cris « ohne Empfänger » sont revenus").toBe(0);
  });
});
