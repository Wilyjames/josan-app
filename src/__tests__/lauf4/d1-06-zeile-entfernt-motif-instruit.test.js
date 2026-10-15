// ============================================================
//  LAUF 4 · LOT D1 · `D-MOTIF-NON-EXIGE` SUR `zeileEntfernt`, INSTRUIT —
//  ET CE N'EST PAS UN DÉFAUT : LA GARDE EST LÀ, ET ELLE MORD.
//
//  CE QUE LA FILE DE M4 M'ATTRIBUE : `D-MOTIF-NON-EXIGE`, 1 geste
//  (`2026-12-10|einsatzleiter|zeile-entfernen|B03-1012-M10#stoerung`),
//  `bestaetigungRepository.zeileEntfernt`, et la définition du tableau des
//  défauts : « sans `grund`, l'écriture passe ».
//
//  CE QUE LA SOURCE DIT, ET CE QUE LA MESURE CONFIRME. La garde existe
//  (`bestaetigung/repository.js`) : `if (r.zahl.entfernt && !sauberGrund)
//  return { ...r.zahl, refus: "ohne_grund" }`. Sans motif, une réponse de
//  Mitarbeiter ne s'efface PAS. Mais la garde est — volontairement —
//  CONDITIONNÉE À CE QUI PART : « une rangée dont rien ne part (seuls des
//  décalages) n'a rien à justifier », écrit en tête de la porte.
//
//  D'OÙ VIENT ALORS LE CONSTAT. D'un geste où la suppression de rangée ne fait
//  DISPARAÎTRE aucune Bestätigung : elle en décale. L'écriture passe donc sans
//  motif, et c'est juste — il n'y a rien à justifier, personne n'a rien perdu.
//  Le contrôle, lui, lit « une écriture a eu lieu sans `grund` » et conclut au
//  défaut sans distinguer les deux cas.
//
//  CE BANC TRANCHE LES DEUX CAS À LA FOIS, parce qu'un seul des deux ne
//  prouverait rien :
//   ① une réponse qui DISPARAÎT sans motif → la porte REFUSE, et rien n'est
//      écrit. C'est la garde, et elle mord.
//   ② une rangée qui ne fait que DÉCALER, sans motif → l'écriture passe, et
//      c'est la décision écrite de la maison.
//  Si l'un des deux change en silence, ce banc rougit.
//
//  MON VERDICT, qui part à M4 : classe C (bruit d'instrument). La cause est
//  dans ce que le contrôle ne distingue pas, pas dans ce que l'app fait. Et
//  surtout : ARMER LA GARDE SUR LE SIMPLE DÉCALAGE serait une régression —
//  elle réclamerait un motif à qui n'efface rien, et l'écran devrait inventer
//  une justification pour un geste anodin.
//
//  16.10.2026 · CE BANC EST JUSTE ET IL ÉTAIT INCOMPLET — voir
//  `d1-30-le-refus-qui-arrive-apres-le-clic.test.js`. Il pose son acteur avec
//  `rolle: "Einsatzleiter"`, un champ que `torWache` NE LIT PAS (elle lit
//  `drole`) : sans `drole`, « hors session : rien à juger », la garde se TAIT.
//  Mes sept clauses ont donc mesuré cette porte SANS JAMAIS RENCONTRER SA
//  GARDE DE RÔLE — et c'est par là qu'un `teamleiter` la fait lever.
//  > UN BANC QUI POSE UN ACTEUR DANS LE CHAMP QUE LA GARDE NE LIT PAS NE
//  > MESURE PAS UNE PORTE GARDÉE : IL MESURE LA MÊME PORTE SANS SA GARDE,
//  > ET IL PASSE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const DEPOT = readFileSync(
  new URL("../../modules/bestaetigung/repository.js", import.meta.url), "utf8");

const CONF2_KEY = "state:conf2";
const TAG = "07.12-13.12.26";
const BI = 3;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Marek Wolf", rolle: "Einsatzleiter" });
});

const magasin = () => sGet(CONF2_KEY, {});

/** Une semaine où `Anna` a répondu sur la rangée qu'on va retirer (`pi`), et
 *  `Bert` sur une rangée PLUS BASSE — celle qui se décalera. */
async function poser({ annaSurLaRangee }) {
  await sSet(CONF2_KEY, {
    ...(annaSurLaRangee
      ? { [wKey(TAG, "Anna")]: { schichten: { [`b${BI}:t0:p1`]: { st: "bestaetigt" } } } }
      : {}),
    [wKey(TAG, "Bert")]: { schichten: { [`b${BI}:t0:p3`]: { st: "bestaetigt" } } },
  });
}

describe("① Une réponse qui DISPARAÎT sans motif : la porte refuse", () => {
  it("elle rend `refus: \"ohne_grund\"`, et rien n'est écrit", async () => {
    await poser({ annaSurLaRangee: true });
    const avant = JSON.stringify(await magasin());
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "");
    expect(r.refus, "le motif du refus, nommé").toBe("ohne_grund");
    expect(r.entfernt, "une réponse allait bien disparaître").toBeGreaterThan(0);
    expect(JSON.stringify(await magasin()), "le magasin n'a pas bougé").toBe(avant);
  });

  it("TÉMOIN CONTRAIRE : AVEC un motif, la même suppression passe", async () => {
    await poser({ annaSurLaRangee: true });
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: Zeile doppelt erfasst");
    expect(r.refus, "aucun refus").toBeUndefined();
    expect(r.entfernt).toBeGreaterThan(0);
    const S = await magasin();
    expect(S[wKey(TAG, "Anna")].schichten[`b${BI}:t0:p1`], "la réponse est partie").toBeUndefined();
  });

  it("un motif d'espaces ne vaut PAS un motif", async () => {
    await poser({ annaSurLaRangee: true });
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "   ");
    expect(r.refus).toBe("ohne_grund");
  });
});

describe("② Une rangée qui ne fait que DÉCALER : pas de motif à donner", () => {
  it("l'écriture passe sans motif, et le décalage a bien eu lieu", async () => {
    await poser({ annaSurLaRangee: false });
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "");
    expect(r.entfernt, "aucune réponse ne disparaît").toBe(0);
    expect(r.verschoben, "mais une réponse se décale").toBeGreaterThan(0);
    expect(r.refus, "donc rien à justifier, et aucun refus").toBeUndefined();
    const S = await magasin();
    expect(S[wKey(TAG, "Bert")].schichten[`b${BI}:t0:p2`], "Bert a glissé de p3 à p2").toBeTruthy();
  });

  it("LA DÉCISION, ÉPINGLÉE : si elle change en silence, ce banc rougit", () => {
    expect(DEPOT).toContain("Une rangée");
    expect(DEPOT).toContain("n'a rien à justifier");
    expect(DEPOT).toContain('refus: "ohne_grund"');
  });
});

describe("③ Les bords, pour que le verdict ne tienne pas à un cas", () => {
  it("sans semaine, la porte ne touche à rien et ne refuse rien", async () => {
    const r = await bestaetigungRepository.zeileEntfernt("", BI, 1, "");
    expect(r).toEqual({ verschoben: 0, entfernt: 0 });
  });

  it("une rangée où il n'y a RIEN ne change rien, et ne réclame pas de motif", async () => {
    await poser({ annaSurLaRangee: false });
    const avant = JSON.stringify(await magasin());
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 9, "");
    expect(r.refus).toBeUndefined();
    expect(JSON.stringify(await magasin())).toBe(avant);
  });
});
