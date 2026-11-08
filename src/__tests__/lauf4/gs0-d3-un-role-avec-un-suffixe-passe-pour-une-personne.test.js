// ============================================================
//  LAUF 4 · GS-0 · D3 ⑨ — UN RÔLE QUI PORTE UN SUFFIXE PASSE LA GARDE DU
//  n°159, ET C'EST UN ROUGE QUI DOIT RESTER NOMMÉ.
//
//  CE QUE LA PREUVE DIT. `qmFreigabeRepository.freigabeErteilen` · AUDIT :
//  « aucune entrée au nom de « VT2609 qm · p-rolle-qm » (vus :
//  Qualitätsmanagement VT2609) » (BEWEIS-BANC-2026-12-06.jsonl:199).
//
//  CETTE CELLULE EST DÉJÀ NOMMÉE PAR L'INSTRUMENT, ET IL A RAISON DE LA GARDER
//  ROUGE : `banc/pruefer.mjs:124-128` — « DEUX CAS RESTENT ROUGES ET LE
//  DOIVENT : « Dennis Baum » contre « Fuhrpark-Manager », « p-rolle-qm » contre
//  « Qualitätsmanagement VT2609 ». Le journal y enregistre un RÔLE là où il
//  doit enregistrer une personne. Les absorber serait éteindre le défaut au lieu
//  de le montrer. » Ce banc ne le dément pas : il en MESURE les trois morceaux,
//  pour que la décision se prenne sur des faits et pas sur une impression.
//
//  ① CE QUE LE GESTE PASSE. Le registre écrit, dans l'eingabe de la porte,
//  `"von": "Qualitätsmanagement VT2609"` (`scripts/v10/lauf4/kontrollen.mjs`).
//  C'est le LIBELLÉ du profil `qm` (`roles.js:42`, `DROLE_LABEL.qm`) suivi du
//  nom de la campagne. Même forme que le `"wer":"Fuhrpark-Manager"` relevé pour
//  `fuhrparkRepository.fahrzeugDokumentAnlegen` : un RÔLE à la place d'un
//  auteur, dans la donnée du geste.
//
//  ② POURQUOI LA GARDE DE LA MAISON NE LE VOIT PAS. `akteurPerson`
//  (`lib/verlauf.js:161-179`) écarte ce qui n'est pas quelqu'un : un objet, un
//  cadavre textuel, un identifiant brut, et **un mot de rôle EXACT**
//  (`ROLLEN_WORTE`, l.156-158, construit sur `DISPO_ALLOW` et `DROLE_LABEL`).
//  « Qualitätsmanagement » y est ; « Qualitätsmanagement VT2609 » n'y est pas.
//  Le suffixe suffit à faire passer le rôle pour une personne. La porte, elle,
//  fait exactement ce que le n°159 demande (`qmFreigabe.js:94-100` : la session
//  d'abord, et `akteurPerson` des deux côtés) — elle enregistre ce que la garde
//  lui laisse passer.
//
//  ③ POURQUOI LE CÔTÉ ATTENDU N'EST PAS UNE PERSONNE NON PLUS. Le nom que le
//  contrôle cherche, « VT2609 qm · p-rolle-qm », est FABRIQUÉ par le banc, et
//  son auteur l'écrit : « Le QM n'a pas de fiche dans le monde VT2609 : son nom
//  est celui de son compte » (`banc/akteure.mjs:46-47`). Les deux côtés de la
//  comparaison sont donc des rôles : aucun des deux ne nomme un homme, parce
//  qu'il n'y a pas d'homme — le QM est joué par un COMPTE DE RÔLE.
//
//  CE QUI SE DÉCIDE, ET QUE JE NE DÉCIDE PAS. Faire écarter par `akteurPerson`
//  un libellé de rôle PORTANT UN SUFFIXE déplacerait une frontière dans
//  `lib/verlauf.js` (propriétaire `lib` = D1 au partage du §3) et toucherait les
//  vingt modules qui journalisent : un nom de personne peut légitimement
//  contenir un mot de rôle. Et même écartée, la signature ne deviendrait pas
//  une personne : elle retomberait sur la session, qui est le même compte de
//  rôle. **La vraie question est de produit : que signe un compte de rôle ?**
//  La maison ne l'a, à ma lecture, jamais écrit.
//  CE QUI SE CORRIGE SANS DÉCISION, et je le nomme sans le prendre : que le
//  geste cesse de passer un rôle comme auteur (K2, `kontrollen.mjs`), et que le
//  monde porte une personne pour le QM si la maison veut une signature (K3).
//  **Aucune ligne de produit ne change dans ce banc.**
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { akteurPerson, setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { DROLE_LABEL } = await import("../../lib/roles.js");
const { qmFreigabeRepository } = await import("../../modules/projekte/qmFreigabe.js");

const VERLAUF = "src/lib/verlauf.js";
const AKTEURE = "scripts/v10/lauf4/banc/akteure.mjs";
const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const KONTROLLEN = "scripts/v10/lauf4/kontrollen.mjs";
/** Le `von` que le geste du 06.12 passe à la porte, recopié du registre. */
const VON_DU_GESTE = "Qualitätsmanagement VT2609";
const VORLAGE = "JOS-QM-FB-IBK-001";

const lignes = async () => {
  await new Promise((r) => setTimeout(r, 0));
  return ((await verlaufListe("projekte")) || []).filter((l) => l && l.aktion === "qm_freigabe_erteilt");
};
/** La version que le modèle exige : lue au modèle, jamais devinée. */
const version = async () => {
  const { QM_VORLAGEN } = await import("../../modules/projekte/qmFreigabe.js");
  return QM_VORLAGEN[VORLAGE].version;
};

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "VT2609 qm · p-rolle-qm", rolle: "qm", drole: "qm" });
});

describe("LAUF 4 · GS-0 · D3 ⑨ un rôle avec un suffixe passe pour une personne", () => {
  it("① la garde du n°159 n'écarte qu'un mot de rôle EXACT : le suffixe suffit à passer", () => {
    expect(DROLE_LABEL.qm).toBe("Qualitätsmanagement");
    expect(akteurPerson("Qualitätsmanagement")).toBe(null);          // le mot exact : écarté
    expect(akteurPerson(VON_DU_GESTE)).toBe(VON_DU_GESTE);           // le même, suffixé : passe
    // et la garde dit sur quoi elle se juge
    expect(readFileSync(VERLAUF, "utf8")).toContain("return ROLLEN_WORTE.has(s.toLowerCase()) ? null : s;");
  });

  it("② JOUÉ : la porte enregistre au journal ce que la garde lui laisse passer", async () => {
    const r = await qmFreigabeRepository.freigabeErteilen(
      { vorlage: VORLAGE, version: await version(), von: VON_DU_GESTE, drole: "qm" });
    expect(r.art).toBe("erteilt");
    const l = await lignes();
    expect(l.length).toBe(1);
    expect(l[0].akteur).toBe(VON_DU_GESTE);        // un rôle suffixé, à la place d'un auteur
  });

  it("③ TÉMOIN : avec le mot de rôle EXACT la garde mord, avec une personne la personne est nommée", async () => {
    // le mot exact : écarté, la session fait foi (elle-même un compte de rôle)
    const a = await qmFreigabeRepository.freigabeErteilen(
      { vorlage: VORLAGE, version: await version(), von: "Qualitätsmanagement", drole: "qm" });
    expect(a.art).toBe("erteilt");
    expect((await lignes())[0].akteur).toBe("VT2609 qm · p-rolle-qm");
    // et une personne, pour montrer que la porte sait la nommer
    for (const k of Object.keys(S.MEM)) delete S.MEM[k];
    setVerlaufAkteur({ name: "VT2609 qm · p-rolle-qm", rolle: "qm", drole: "qm" });
    const b = await qmFreigabeRepository.freigabeErteilen(
      { vorlage: VORLAGE, version: await version(), von: "Clara Hoff", drole: "qm" });
    expect(b.art).toBe("erteilt");
    expect((await lignes())[0].akteur).toBe("Clara Hoff");
  });

  it("④ les deux côtés de la comparaison sont des rôles, et les deux instruments le disent", () => {
    // 05.11.2026 — le geste NE passe PLUS de rôle : `von` est retiré de la
    // fiche, la porte retombe sur la personne de la SESSION (`handelnde`),
    // comme à l'écran. Le défaut du geste est réparé à sa source.
    expect(readFileSync(KONTROLLEN, "utf8")).not.toContain(`"von":"${VON_DU_GESTE}"`);
    // et le nom attendu est fabriqué, faute de fiche pour le QM dans le monde
    const a = readFileSync(AKTEURE, "utf8");
    expect(a).toMatch(/Le QM n'a pas de fiche dans le monde VT2609 : son nom est celui de son compte/);
    expect(a).toContain("`VT2609 ${profil} · ${konto || profil}`");
    // et le juge garde ce rouge exprès : ce banc ne le dément pas
    const pr = readFileSync(PRUEFER, "utf8");
    expect(pr).toContain("DEUX CAS RESTENT ROUGES ET LE");
    expect(pr).toContain("Les absorber serait éteindre le défaut au lieu de le montrer.");
  });
});
