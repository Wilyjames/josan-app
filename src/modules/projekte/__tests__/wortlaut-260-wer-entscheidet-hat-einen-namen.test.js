// ============================================================
//  QUI DÉCIDE A UN NOM — 01.10.2026 (Wortlaut 260, n°159).
//
//  LE FAIT, MESURÉ. `ProjekteBereich.jsx` l. 137 déduisait l'acteur du PROFIL :
//  « Administrator » pour le master, « Geschäftsführung » pour la direction,
//  « Projektmanager » POUR TOUS LES AUTRES. Le Verlauf était sauf (le n°159 fait
//  passer tout acteur par `akteurPerson`, et un libellé de profil tombe dans sa
//  colonne `rolle`), mais trois champs que le module stocke lui-même étaient
//  restés dehors : `von_wem` d'un projet, `erfasstVon` d'un Nachtrag, et
//  l'`akteur` de chaque mouvement de son verlauf propre. Un Nachtrag saisi par
//  le Teamleiter portait donc `erfasstVon: "Projektmanager"`.
//
//  ET CELA S'AFFICHAIT, ce qui en faisait un rouge et pas une dette : l'écran
//  rendait « Genehmigt · Geschäftsführung — <motif> » à côté d'une décision
//  d'argent, là où le Wortlaut 260 demande le nom complet de qui décide.
//
//  CE QUE CE BANC TIENT. Les trois champs stockés ne reçoivent qu'une personne
//  ou `null` ; l'écran ne déduit plus rien du profil et reçoit le nom de son
//  hôte ; et un libellé de profil déjà en magasin ne se rend pas comme un nom
//  (les dossiers d'avant ce jour en portent un : leur vrai auteur est au
//  Verlauf, qui l'a toujours écrit par `akteurPerson`).
//
//  Le patron suivi est celui de `projekte/qmFreigabe.js` l. 90 : la personne
//  d'abord, la session en repli, `null` plutôt qu'un rôle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";
import { akteurPerson } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const SCHIRM = readFileSync(join(RACINE, "src", "modules", "projekte", "components", "ProjekteBereich.jsx"), "utf8");
const WIRT = readFileSync(join(RACINE, "src", "legacy", "App.jsx"), "utf8");
const LAGER = readFileSync(join(RACINE, "src", "modules", "projekte", "repository.js"), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// `anlegen` nomme ses champs `titel` et `pnr`, et c'est LUI qui pose l'id
// (`uid()`) : un projet se retrouve donc par son titre, jamais par un id que
// l'appelant aurait cru fixer.
const PROJEKT = { titel: "Ausbau Musterstadt", kunde: "Muster AG",
  pnr: "PR-MUSTER", anrs: ["A-MUSTER-42"] };

describe("① les trois champs stockés ne portent qu'une personne", () => {
  it("un projet créé sous un libellé de profil n'a PAS d'auteur, plutôt qu'un faux", async () => {
    await projekteRepository.anlegen(PROJEKT, "Projektmanager");
    const [p] = await projekteRepository.liste();
    expect(p.titel).toBe("Ausbau Musterstadt");
    expect(p.von_wem, "« Projektmanager » est un rôle, pas quelqu'un").toBeNull();
  });

  it("un autre projet créé par une personne garde son nom", async () => {
    await projekteRepository.anlegen(
      { ...PROJEKT, titel: "Umbau Beispielstadt", pnr: "PR-BEISPIEL", anrs: ["A-MUSTER-43"] }, "Anna Muster");
    const liste = await projekteRepository.liste();
    expect(liste.find((p) => p.titel === "Umbau Beispielstadt").von_wem).toBe("Anna Muster");
  });

  it("erfasstVon d'un Nachtrag suit la même garde", async () => {
    const a = await projekteRepository.nachtragErfassen(
      { projektId: "p-muster", betreff: "Mehrstunden", betrag: 1200 }, "Projektmanager");
    const b = await projekteRepository.nachtragErfassen(
      { projektId: "p-muster", betreff: "Zusatzfahrzeug", betrag: 800 }, "Bernd Beispiel");
    expect(a.erfasstVon, "le rôle ne signe pas la saisie").toBeNull();
    expect(b.erfasstVon).toBe("Bernd Beispiel");
  });

  it("l'acteur d'un mouvement de statut aussi, et c'est la ligne que l'écran rend", async () => {
    const n = await projekteRepository.nachtragErfassen(
      { projektId: "p-muster", betreff: "Mehrstunden", betrag: 1200 }, "Bernd Beispiel");
    // Le chemin prévu : erfasst, pruefung, eingereicht, puis la décision.
    await projekteRepository.nachtragStatus(n.id, "pruefung", "Bernd Beispiel", "zur Prüfung");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "Bernd Beispiel", "eingereicht");
    await projekteRepository.nachtragStatus(n.id, "genehmigt", "Geschäftsführung", "ok", { istGf: true });
    const alle = await projekteRepository.nachtraege();
    const v = alle.find((x) => x.id === n.id).verlauf;
    expect(v.find((e) => e.nach === "eingereicht").akteur).toBe("Bernd Beispiel");
    expect(v.find((e) => e.nach === "genehmigt").akteur,
      "une décision d'argent ne se signe pas d'un libellé de profil").toBeNull();
  });

  it("TÉMOIN — sans la garde, chacun des trois champs garderait la chaîne littérale", () => {
    // Le témoin ne remet pas le défaut dans le magasin : il mesure la garde
    // elle-même, celle que les trois champs traversent désormais.
    for (const wort of Object.values(DROLE_LABEL))
      expect(akteurPerson(wort), wort).toBeNull();
    expect(akteurPerson("Projektmanager")).toBeNull();
    expect(akteurPerson("Anna Muster")).toBe("Anna Muster");
    // Et les trois lignes du magasin passent bien par elle.
    expect(LAGER).toContain("von_wem: akteurPerson(akteur)");
    expect(LAGER).toContain("erfasstVon: akteurPerson(akteur)");
    expect(LAGER).toContain("akteur: akteurPerson(akteur)");
  });
});

describe("② l'écran ne déduit plus l'acteur du profil", () => {
  it("la ligne qui le déduisait a disparu", () => {
    expect(SCHIRM, "le rôle ne fabrique plus un nom")
      .not.toMatch(/drole === "master" \? "Administrator"/);
    expect(SCHIRM, "ni aucune autre déduction du même genre")
      .not.toMatch(/akteur\s*=\s*drole\s*===/);
  });

  it("il reçoit le nom de son hôte, et retombe sur la session, jamais sur un rôle", () => {
    expect(SCHIRM).toContain("akteur: akteurName");
    expect(SCHIRM).toContain("akteurPerson(akteurName) || akteurPerson(verlaufAkteur()) || null");
  });

  it("l'hôte le lui passe par la source des zones de signature", () => {
    const i = WIRT.indexOf("view===\"projekte\"&&<ProjekteBereich");
    expect(i, "l'hôte monte bien cet écran").toBeGreaterThan(0);
    const montage = WIRT.slice(i, WIRT.indexOf("/>", i) + 2);
    expect(montage).toContain("akteur={unterzeichnerName(props.account?.email,props.dispoProfiles)}");
    expect(montage, "le profil reste pour les droits, pas pour le nom").toContain("drole={drole}");
  });

  it("un libellé de profil déjà en magasin ne se rend pas comme un nom", () => {
    expect(SCHIRM).toContain("akteurPerson(d.akteur) ? ` · ${akteurPerson(d.akteur)}`");
    expect(SCHIRM, "l'ancienne forme rendait la valeur brute").not.toContain("{d.akteur ? ` · ${d.akteur}`");
  });

  it("le droit, lui, continue de se lire sur le profil", () => {
    expect(SCHIRM).toContain('rechteDienst.darf("nachtrag", drole)');
    expect(SCHIRM).toContain('rechteDienst.darf("nachtrag_entscheiden", drole)');
  });
});
