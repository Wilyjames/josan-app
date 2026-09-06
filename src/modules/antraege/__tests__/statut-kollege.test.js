// ============================================================
//  11.08 — L'ÉTAT « KOLLEGE » EXISTAIT PARTOUT, SAUF LÀ OÙ ON LE NOMME.
//
//  Trouvé en simulant un Schicht-Tausch en production. FINALTEST-MA-03
//  demande d'échanger sa Schicht du 11.08 avec FINALTEST-MA-05. Le
//  repository crée bien la demande à l'état `kollege` — « on n'échange pas
//  la Schicht de quelqu'un sans son accord ». Mais sa carte affichait :
//
//      🔄 Schicht-Tausch   BEANTRAGT
//
//  `beantragt`, c'est l'étape d'AVANT : celle où la demande attend la
//  Disposition. Le demandeur ne pouvait donc pas savoir qui il attend.
//
//  Une cause, trois conséquences :
//   ① `ANTRAG_STATUS` ne listait pas `kollege`, alors que son commentaire
//      la présente comme « la seule liste de statuts du module » et que
//      `ANTRAG_UEBERGANG` (timeline) le traite en état à part entière ;
//   ② `statusInfo("kollege")` tombait dans le `default` → « beantragt » ;
//   ③ le Verlauf écrivait `nachher: "beantragt"` EN DUR, même quand la
//      demande naissait `kollege` — un journal qui nomme un autre état que
//      celui qu'il vient d'écrire ne prouve plus rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { ANTRAG_STATUS, statusInfo } from "../logic.js";
import { ANTRAG_UEBERGANG } from "../timeline.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("l'état qui attend le collègue porte SON nom", () => {
  it("① il figure dans la liste des statuts du module", () => {
    expect(ANTRAG_STATUS).toContain("kollege");
  });

  // n°68 (11.08) — CE BANC S'EXEMPTAIT DE SA PROPRE RÈGLE.
  // Il portait « tout état de la machine est dans la liste », puis écartait
  // `umgesetzt` d'un `if`. C'est-à-dire : le seul état qui manquait encore.
  // Une exception non motivée dans un garde-fou n'est pas une exception,
  // c'est le défaut suivant, écrit à l'avance et signé.
  it("② tout état de la machine est dans la liste — SANS exception", () => {
    const desTransitions = new Set(Object.keys(ANTRAG_UEBERGANG));
    for (const s of desTransitions)
      expect(ANTRAG_STATUS, `${s} pilote la machine`).toContain(s);
  });

  it("③ il ne se dit plus « beantragt »", () => {
    expect(statusInfo("kollege").label).not.toBe("beantragt");
    expect(statusInfo("kollege").label).toMatch(/Kollegen/);
  });

  it("④ …et il reste distinct des deux étapes voisines", () => {
    const l = (s) => statusInfo(s).label;
    expect(new Set([l("kollege"), l("beantragt"), l("rueckfrage")]).size,
      "trois attentes différentes, trois mots différents").toBe(3);
  });

  it("⑤ un statut inconnu retombe toujours sur le repli — rien n'a régressé", () => {
    expect(statusInfo("inconnu").label).toBe("beantragt");
    expect(statusInfo("genehmigt").label).toBe("genehmigt");
  });
});

describe("le Verlauf consigne l'état RÉEL du dépôt", () => {
  const tausch = (ziel) => sonstigeAntraegeRepository.antragStellen({
    typ: "tausch", mitarbeiterId: "ma-03", name: "FINALTEST-MA-03",
    grund: "Arzttermin", zielMitarbeiterId: ziel,
    schichtRef: { weekTag: "10.08-16.08.26", block: 0, tag: 1, pi: 3 },
  });

  it("⑥ un Tausch qui NOMME un collègue naît « kollege », et le journal le dit", async () => {
    await tausch("ma-05");
    const S = await sGet(SONSTIGE_KEY, {});
    expect(S.antraege[0].status, "il commence chez le collègue").toBe("kollege");
    const spuren = await verlaufListe();
    const d = spuren.find((x) => x.aktion === "antrag_gestellt");
    expect(d.nachher, "le journal écrivait « beantragt » en dur").toBe("kollege");
  });

  // 06.09.2026 · DÉCISION 37 (S29) — « Le dépôt exige Grund ET Schicht ; les
  // deux <select> refusent le vide. » Le Tausch « — egal — » n'existe plus au
  // dépôt. Ce que ce test garde de son sens : le journal ne raconte JAMAIS un
  // état que le magasin n'a pas écrit — refusé, il n'écrit rien du tout.
  it("⑦ un Tausch « — egal — » ne se dépose plus, et le journal n'en dit rien", async () => {
    await expect(tausch(null)).rejects.toThrow(/Ohne benannten Kollegen/);
    const S = await sGet(SONSTIGE_KEY, {});
    expect(S.antraege || []).toHaveLength(0);
    const spuren = await verlaufListe();
    expect(spuren.filter((x) => x.aktion === "antrag_gestellt")).toHaveLength(0);
  });
});
