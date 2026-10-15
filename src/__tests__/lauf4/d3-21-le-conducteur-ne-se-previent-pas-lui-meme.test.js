// ============================================================
//  LAUF 4 · lot D3 — UN ÉVEIL S'INSTRUIT EN REJOUANT.
//
//  La coordination a relayé deux ÉVEILS mesurés par K12 sur une de mes
//  portes : le même geste, mesuré à deux jours, change de verdict et dans
//  le bon sens.
//
//      fahrgemeinschaftenRepository.empfangBestaetigen · NOTIFICATION
//        mitarbeiter|fg-antworten|M05 :  FAIL (12-03)  ->  PASS (12-05)
//        mitarbeiter|fg-antworten|M07 :  FAIL (12-03)  ->  PASS (12-05)
//
//  Un relevé dit QU'UN verdict a changé ; il ne dit pas POURQUOI, et les deux
//  causes possibles n'ont pas la même conséquence : si l'app a été corrigée
//  entre les deux jours, le FAIL du 12-03 est un défaut FERMÉ ; si le monde du
//  banc diffère, le PASS du 12-05 NE PROUVE RIEN. Seul le rejeu les sépare.
//
//  CE BANC REJOUE. Il ne recompte pas le relevé : il reprend les gestes de
//  covoiturage des deux journées, les joue sur le monde de la veille, et
//  mesure DANS LE MONDE JOUÉ le rôle de celui qui confirme.
//
//  CE QU'IL MESURE — et c'est la seconde cause, pas la première :
//
//      LE VERDICT NE SUIT PAS LE JOUR, IL SUIT LE RÔLE. Sur CHACUN des deux
//      jours, la confirmation du CONDUCTEUR ne fait sonner personne (FAIL) et
//      la confirmation du PASSAGER sonne chez le conducteur (PASS). Les deux
//      verdicts cohabitent le même jour, sur LA MÊME Fahrgemeinschaft, sous le
//      même code. M05 et M07 n'ont pas changé de code entre le 12-03 et le
//      12-05 : ils ont changé de SIÈGE.
//
//  Un id de cas nomme une PERSONNE (« fg-antworten|M05 »), le verdict suit un
//  RÔLE : voilà pourquoi la bascule se voit alors que rien n'a bougé. Et
//  l'éveil ne voit que les ids qui BASCULENT : les FAIL de cette porte sont AU
//  MOINS CINQ par jour, un par conducteur, pas deux.
//
//  POURQUOI LE FAIL DU CONDUCTEUR N'EST PAS UN DÉFAUT D'APP : la loi est
//  écrite dans la porte depuis le 15.10 (repository.js, bloc de bas de
//  fichier, critère resserré par la coordination) — « L'AVIS VA À CELUI QUI
//  DOIT AGIR. QUAND PERSONNE N'A À AGIR, IL N'Y A PERSONNE À PRÉVENIR. » Le
//  conducteur qui se confirme lui-même n'a personne à prévenir. La clause ⑤
//  tient que la condition est là, et qu'elle est SEULE.
//
//  CE QUI EST DONC EN FAUTE, ET QUI N'EST PAS À MOI : le contrôle NOTIFICATION
//  est NOMMÉ sur les dix cas, et la loi de la maison n'en doit qu'à cinq. Le
//  pruefer ne sait dire que « jamais d'avis » (code N0) ou « un avis » — il n'a
//  pas de mot pour un avis CONDITIONNEL (banc/pruefer.mjs:596-601), et la fiche
//  FAKTEN de la porte porte sa cloche sans sa condition. Le fragment
//  FAKTEN-K4/glocke-conditionnelle-empfang.d3.json livre cette condition ;
//  la plume de la fiche est à K4, celle du drehbuch à son poseur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tagSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../../modules/fahrgemeinschaft/repository.js";

const RACINE = fileURLToPath(new URL("../../../", import.meta.url));
const LAUF4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const DREH = join(LAUF4, "drehbuch");
const QUELLEN = ["deckung", "kontrolle", "stoerung", "v3"];
const PORTE = "fahrgemeinschaftenRepository.empfangBestaetigen";
const SRC = readFileSync(join(RACINE, "src/modules/fahrgemeinschaft/repository.js"), "utf8");

/** Les gestes de covoiturage du jour, dans l'ordre des fichiers que
 *  `liesDrehbuch` lit (readdirSync().sort() : deckung, kontrolle, stoerung, v3). */
function fahrgemeinschaftsGesten(tag) {
  const out = [];
  for (const q of QUELLEN) {
    const p = join(DREH, `${tag}.${q}.json`);
    if (!existsSync(p)) continue;
    out.push(...JSON.parse(readFileSync(p, "utf8")).gesten
      .filter((g) => String(g.tor || "").startsWith("fahrgemeinschaft")));
  }
  return out;
}

const notif = (z) => (z.kontrollen || []).find((k) => k.kontrolle === "NOTIFICATION") || null;

/** Un jour rejoué, et pour chaque confirmation : le rôle de celui qui confirme
 *  LU DANS LE MONDE JOUÉ (jamais dans la prose du drehbuch). */
async function rejeu(tag) {
  const R = await tagSpielen({ tag, gesten: fahrgemeinschaftsGesten(tag), aus: LAUF4, schreiben: false });
  const monde = [...(await fahrgemeinschaftRepository.liste()), ...(await fahrgemeinschaftenRepository.liste())];
  const faelle = R.zeilen.filter((z) => z.tor === PORTE).map((z) => {
    const o = (z.aufruf && z.aufruf.objekt) || {};
    const fg = monde.find((f) => f.id === o.id) || null;
    const fahrer = fg && fg.fahrer ? fg.fahrer.maId : null;
    const n = notif(z);
    return { id: z.id, wer: z.id.split("|").pop().replace("#v3", ""), maId: o.maId, fgId: o.id,
      fahrer, selbstFahrer: !!fahrer && fahrer === o.maId, verdict: z.verdict,
      notif: n ? n.verdict : null, avis: n && n.mesure ? (n.mesure.avis || []).map((a) => a.an) : [] };
  });
  // Le contrôle NOTIFICATION n'est pas nommé sur TOUS les gestes de cette
  // porte : les sources `deckung` et `kontrolle` en jouent sans lui. L'éveil
  // porte sur un verdict de NOTIFICATION ; les cas sans ce contrôle sont
  // comptés (clause ①) et ne sont pas jugés.
  return { tag, faelle, mitNotif: faelle.filter((c) => c.notif), ohneNotif: faelle.filter((c) => !c.notif), zeilen: R.zeilen.length };
}

let A = null; let B = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  A = await rejeu("2026-12-03");
  B = await rejeu("2026-12-05");
}, 1800000);
afterAll(() => vi.useRealTimers());

describe("LAUF 4 · D3 · l'éveil de empfangBestaetigen, rejoué", () => {
  it("① le verdict suit le SIÈGE, pas le jour : le conducteur qui se confirme ne sonne nulle part, le passager sonne chez son conducteur", () => {
    for (const j of [A, B]) {
      expect(j.mitNotif.length, `${j.tag} : cas de la porte qui NOMMENT NOTIFICATION`).toBeGreaterThanOrEqual(5);
      expect(j.ohneNotif.every((c) => c.avis.length === 0), "un cas sans le contrôle n'est pas jugé ici").toBe(true);
      for (const c of j.mitNotif) {
        expect(c.fahrer, `${c.id} : la pièce jouée doit porter un conducteur`).toBeTruthy();
        if (c.selbstFahrer) {
          expect([c.id, c.notif, c.avis], "le conducteur qui se confirme lui-même").toEqual([c.id, "FAIL", []]);
        } else {
          expect([c.id, c.notif, c.avis], "le passager qui confirme").toEqual([c.id, "PASS", ["ma:" + c.fahrer]]);
        }
      }
    }
  });

  it("② les deux verdicts cohabitent LE MÊME JOUR, sur LA MÊME Fahrgemeinschaft : rien n'a été corrigé entre les deux jours", () => {
    for (const j of [A, B]) {
      const parPiece = new Map();
      for (const c of j.mitNotif) parPiece.set(c.fgId, [...(parPiece.get(c.fgId) || []), c]);
      const paires = [...parPiece.values()].filter((g) => g.length > 1);
      expect(paires.length, `${j.tag} : au moins une pièce confirmée deux fois`).toBeGreaterThanOrEqual(1);
      for (const g of paires) {
        expect(new Set(g.map((c) => c.selbstFahrer)).size, `${j.tag} : conducteur ET passager sur la même pièce`).toBe(2);
        expect(new Set(g.map((c) => c.notif))).toEqual(new Set(["FAIL", "PASS"]));
      }
    }
  });

  it("③ AU MOINS cinq FAIL par jour, un par conducteur : l'éveil ne voit que les ids qui basculent", () => {
    for (const j of [A, B]) {
      const rouges = j.mitNotif.filter((c) => c.notif === "FAIL");
      expect(rouges.length, `${j.tag} : FAIL sur cette porte`).toBeGreaterThanOrEqual(5);
      expect(rouges.every((c) => c.selbstFahrer), "chaque FAIL est un conducteur qui se confirme").toBe(true);
    }
  });

  it("④ M05 et M07 n'ont pas changé de code entre les deux jours : ils ont changé de siège", () => {
    for (const wer of ["M05", "M07"]) {
      const a = A.mitNotif.find((c) => c.wer === wer);
      const b = B.mitNotif.find((c) => c.wer === wer);
      expect([wer, !!a, !!b]).toEqual([wer, true, true]);
      expect([wer, a.selbstFahrer, a.notif], "le 12-03 il conduit").toEqual([wer, true, "FAIL"]);
      expect([wer, b.selbstFahrer, b.notif], "le 12-05 il est passager").toEqual([wer, false, "PASS"]);
      expect(a.fgId).not.toBe(b.fgId);
    }
  });

  it("⑥ le relevé de K12 n'est pas une erreur de mesure : pour chaque cas rejoué, le verdict de NOTIFICATION est celui qu'il a relevé", () => {
    for (const j of [A, B]) {
      const releve = new Map();
      for (const l of readFileSync(join(LAUF4, `BEWEIS-BANC-${j.tag}.jsonl`), "utf8").trim().split("\n")) {
        const o = JSON.parse(l);
        const n = (o.kontrollen || []).find((k) => k.kontrolle === "NOTIFICATION");
        if (n) releve.set(o.id, n.verdict);
      }
      const confrontes = j.mitNotif.filter((c) => releve.has(c.id));
      expect(confrontes.length, `${j.tag} : cas présents des deux côtés`).toBeGreaterThanOrEqual(5);
      for (const c of confrontes) expect([c.id, c.notif]).toEqual([c.id, releve.get(c.id)]);
    }
    // Et les deux cas de l'éveil, nommés : le FAIL rejoue FAIL, le PASS rejoue PASS.
    expect(["M05", "M07"].map((w) => A.mitNotif.find((c) => c.wer === w).notif)).toEqual(["FAIL", "FAIL"]);
    expect(["M05", "M07"].map((w) => B.mitNotif.find((c) => c.wer === w).notif)).toEqual(["PASS", "PASS"]);
  });

  it("⑤ la condition est dans la porte, et elle y est SEULE : un seul avis, sous « le conducteur n'est pas celui qui confirme »", () => {
    const porte = SRC.slice(SRC.indexOf("async empfangBestaetigen("), SRC.indexOf("async empfangZurueckziehen("));
    expect(porte).toMatch(/if \(fg\.fahrer && fg\.fahrer\.maId && fg\.fahrer\.maId !== maId\)\s*\n\s*await melde\(/);
    expect(porte.match(/await melde\(/g)).toHaveLength(1);
    // La loi écrite du 15.10, qui range les sept avis conditionnels de ce fichier.
    expect(SRC).toContain("L'AVIS VA À CELUI QUI DOIT AGIR. QUAND PERSONNE N'A À AGIR, IL N'Y A");
  });
});
