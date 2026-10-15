// ============================================================
//  LAUF 4 · D1 · LES AVIS SANS DESTINATAIRE : QUI LES ÉMET ?
//
//  LE FAIT, apporté par M4 le 15.10.2026 et confirmé par COORD : pendant un
//  seul geste du 26.11, la console crache 336 lignes
//  « [notif] ohne Empfänger: undefined ». Mon propre comptage sur la suite
//  lauf4 en trouve BIEN PLUS (9 022 dans un journal partiel), dont 3 609 pour
//  la seule journée du 26.11 rejouée depuis le J0.
//
//  LA GARDE QUI CRIE est `pruefeEmpfaenger`, notifications/repository.js:1344 :
//    if (!an) { console.warn("[notif] ohne Empfänger:", n && n.typ); return; }
//  et `undefined` à la place du `typ` dit que l'objet n'a NI destinataire NI
//  type — donc que ce n'est pas un avis du tout. L'audit du 24.07 a eu raison
//  de crier : « tout paraît fonctionner » est le pire cas. Mais un cri répété
//  des milliers de fois n'est plus un signal : il apprend à ne plus lire les
//  vrais (la maison l'a déjà écrit, deux lignes plus bas, pour `konto:`).
//
//  CE QUE CE BANC NE FAIT PAS : deviner l'émetteur. La leçon du 15.10 est que
//  la famille d'une porte ne se déduit pas d'un nom — elle se mesure. Il
//  attrape donc la PILE D'APPEL au moment du cri et nomme le site d'appel
//  réel, fichier et ligne. Et il ne lit RIEN d'autre que ce que la maison
//  joue elle-même : le joueur du banc, sur le Drehbuch réel.
//
//  ÉTAT : ROUGE tant qu'un seul avis part sans destinataire.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const TMP = mkdtempSync(join(tmpdir(), "d1-ohne-empfaenger-"));
const AUS = join(TMP, "drehbuch");
const RAPPORT = join(TMP, "piles.txt");

/** Le premier cadre de la pile qui soit du code de l'app ET ne soit ni la
 *  garde qui crie, ni les deux relais génériques qui la précèdent toujours. */
const RELAIS = ["notifications/repository.js", "lib/dienste.js", "node:internal", "node_modules"];
function siteReel(pile) {
  for (const l of String(pile).split("\n").slice(1)) {
    const m = /\(?((?:\/|file:)[^):]+\.(?:js|jsx|mjs)):(\d+):\d+\)?/.exec(l);
    if (!m) continue;
    const f = m[1].replace(/^file:\/\//, "").replace(/^.*\/josan-app\//, "");
    if (RELAIS.some((r) => f.includes(r))) continue;
    if (f.includes("/__tests__/") || f.includes("scripts/v10/")) continue;
    return `${f}:${m[2]}`;
  }
  return "(aucun cadre d'app dans la pile)";
}

describe("D1 · aucun avis ne part sans destinataire (le 26.11 réel)", () => {
  let cris = [];
  let parSite = null;
  let espion = null;

  beforeAll(async () => {
    // Dix cadres (le defaut de Node) ne suffisent pas : entre la garde qui crie
    // et l'emetteur reel il y a les relais generiques et des cadres async. Une
    // pile tronquee ferait dire « aucun cadre d'app » a une pile qui en avait.
    Error.stackTraceLimit = 60;
    const vrai = console.warn;
    espion = vi.spyOn(console, "warn").mockImplementation((...a) => {
      if (String(a[0] || "").includes("[notif] ohne Empfänger")) {
        cris.push({ typ: a[1], pile: new Error("pile").stack });
        return;                       // on ne réécrit pas les milliers de lignes
      }
      return vrai.apply(console, a);
    });
    await tagSpielen({ tag: "2026-11-26", dirs: [DREHBUCH_DIR], aus: AUS });
    espion.mockRestore();
    parSite = new Map();
    for (const c of cris) {
      const s = siteReel(c.pile);
      parSite.set(s, (parSite.get(s) || 0) + 1);
    }
    // Les piles entières ne tiennent pas dans un message d'échec : elles vont
    // dans un fichier, et le message nomme les sites avec leur compte. Un
    // `console.log` d'un essai VERT est MUET sous le rapporteur (mesuré par K1
    // le 15.10) : l'échec ci-dessous est donc le seul endroit qui se lise.
    writeFileSync(RAPPORT, cris.map((c) => `--- typ=${c.typ}\n${c.pile}`).join("\n\n"));
  }, 600000);

  afterAll(() => {
    try { espion && espion.mockRestore(); } catch { /* déjà rendu */ }
    try { rmSync(TMP, { recursive: true, force: true }); } catch { /* part avec la machine */ }
  });

  it("① le jour a bien été joué : sans ça, « 0 cri » ne voudrait rien dire", () => {
    // La règle de M4 : la file dit faux sur ce qu'elle conclut chaque fois que
    // la porte n'a pas été réellement interrogée. Un zéro né d'un jour non joué
    // n'est pas un zéro.
    expect(parSite).not.toBeNull();
  });

  it("② aucun avis ne part sans destinataire, et chaque site d'appel est nommé", () => {
    const sites = [...parSite].sort((a, b) => b[1] - a[1]);
    const texte = sites.map(([s, n]) => `${String(n).padStart(5)}  ${s}`).join("\n");
    expect(cris.length, `avis sans destinataire : ${cris.length}\n`
      + `types rencontrés : ${[...new Set(cris.map((c) => String(c.typ)))].join(", ")}\n`
      + `sites d'appel réels :\n${texte}\n(piles entières : ${RAPPORT})`).toBe(0);
  });
});
