// ============================================================
//  LAUF 4 · GS-0 · D3 ⑥ — LES TROIS DOUBLE CLICK DE `dokumentation` :
//  CE QUI DOUBLE N'EST PAS LA PIÈCE, C'EST SON OCTET.
//
//  LES TROIS PREUVES (BEWEIS-BANC-2026-12-06:164, :168, :181) portent le même
//  motif, et il nomme la clef du magasin : « deux appels en vol n'égalent pas
//  un appel : **state:fileindex** ». Ce n'est donc ni l'entrée d'archive, ni la
//  cloche, ni le Verlauf qui double : c'est le BLOB du PDF, déposé sous un
//  `doku-<uid>` frappé neuf à chaque appel.
//
//  CE QUE LA MESURE DIT, PORTE PAR PORTE :
//   · SÉQUENTIELLEMENT, `archivieren` est JUSTE. Son `if (!neu) return`
//     (`repository.js:1092`) tombe AVANT le dépôt (`saveFile`, :1109) : le
//     second appel reconnaît l'empreinte, rend la pièce déjà numérotée et ne
//     dépose RIEN. Clause ①.
//   · EN VOL, LE CARNET EST PROTÉGÉ — et c'est ce que je croyais cassé. Les
//     deux appels entrent dans la file `sSeriell(DOKUMENTATIONEN_KEY)` et le
//     second est REFUSÉ par la garde de collision (`:1132-1141`, §14.3,
//     `e.kollision`). L'archive ne double donc PAS. Clause ②.
//   · MAIS L'OCTET DU REFUSÉ RESTE, et **la maison l'a écrit elle-même** le
//     29.09.2026, deux lignes au-dessus de la garde : « Le PDF déjà déposé
//     reste au magasin des fichiers, comme avant ce changement lors d'une
//     collision. » C'est donc une conséquence NOMMÉE et assumée, pas un oubli.
//     Clauses ② et ⑥.
//   · `senden` A DÉJÀ LA CLEF DE LA MAISON et elle fonctionne : deux envois
//     sous le MÊME `clientRequestId` ne déposent qu'un octet (clause ③), deux
//     clefs différentes en déposent deux (clause ④, « deux envois délibérés
//     restent deux envois »). Son écran la frappe — `DokumentationBereich.jsx:209`,
//     clef neuve reposée après l'envoi (:212). La chaîne est FERMÉE là.
//
//  CE QUE LE CONTRÔLE ⑦ COMPTE, ET CE QU'IL NE DISTINGUE PAS. Le banc mesure
//  `state:fileindex` et voit une ligne de plus : « deux appels en vol n'égalent
//  pas un appel ». C'est exact à la lettre — mais ce qui a doublé est un OCTET
//  ORPHELIN laissé par un appel REFUSÉ, pas une pièce archivée deux fois. Le
//  contrôle ne sait pas lire la différence entre « la porte a dédoublé son
//  effet » et « la porte a refusé, et son brouillon traîne ».
//
//  CE QUI EST GARDÉ EN PRODUCTION : les trois appels d'`erstellen` posent
//  `setBusy(...)` avant d'appeler, boutons `disabled={!!busy}` (clause ⑤). Le
//  double clic d'un doigt sur un onglet ne part pas deux fois ; reste l'appel
//  vraiment concurrent (deux onglets, renvoi après coupure), que la garde de
//  collision refuse proprement.
//
//  CE QUE JE NE CORRIGE PAS, ET POURQUOI. Rien ici n'est un défaut d'app : le
//  carnet est protégé, le refus est juste, et l'octet orphelin est une décision
//  datée. Ce qui reste ouvert est une question de MÉNAGE que la maison n'a pas
//  tranchée — **qui balaie les octets qu'aucune pièce ne réclame ?** Elle n'a
//  pas de propriétaire au §3 pour le magasin de fichiers ; la porte, elle, est
//  `dokumentation` = D3. Je la nomme et je n'invente pas le balai : supprimer
//  un octet sur un chemin de refus demande de savoir si un autre lecteur le
//  tient (la cloche d'un envoi voisin porte `dateien: [id]`).
//
//  RÉPARÉ LE 05.11.2026 (4121a8004, forme de garde recalée par 1891b4146).
//  Ce que ce fichier épinglait aux clauses ② et ⑥ — un passe + un refus de
//  collision, et l'octet du refusé laissé au magasin par décision écrite — n'est
//  plus la conduite de la maison. `archivieren` passe désormais les appels de
//  MÊME lignée l'un après l'autre dans l'onglet (`nacheinander`, clef
//  `archiv|archivSchluessel(...)`) : le second relit le carnet, reconnaît
//  l'empreinte, rend la pièce du premier (neu:false) et ne dépose RIEN. Entre
//  deux onglets, la file du carnet rend la pièce rangée ailleurs et RETIRE notre
//  dépôt (`dateiEntfernen`), au second clic comme à la vraie collision. Deux
//  passes, donc — mais UNE seule pièce : ce n'est pas l'archive qui double,
//  c'est le refus qui est devenu une reconnaissance.
//  LE RETRAIT EST PARTI LE MÊME JOUR (décision de coordination, règle du
//  propriétaire « aucune suppression de données sans décision ») : aucun
//  `dateiEntfernen` sur le chemin archivieren ; entre deux onglets, l'octet
//  du dépôt non nommé reste, et fileindexZeilenPruefen le signale. La phrase
//  du 29.09 (« Le PDF déjà déposé reste au… ») est revenue au présent. La
//  question du balai reste donc ouverte, comme écrit plus haut. Tests produit
//  de référence : `src/modules/dokumentation/__tests__/archivieren-doppelklick-ohne-waise.test.js`
//  et `src/modules/dokumentation/__tests__/archivieren-kein-dateientfernen.test.js`.
//
//  REMÈDE DES TROIS ROUGES (historique, avant le 05.11.2026) : le contrôle DOUBLE CLICK du joueur
//  (`banc/pruefer.mjs`) devrait distinguer l'effet dédoublé du brouillon d'un
//  refus — M4/K12, classe C du §2. Pour `senden` c'est en plus l'adaptateur
//  qui ne frappe pas la clef (K2). Aucune ligne de produit modifiée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { dokumentationRepository } = await import("../../modules/dokumentation/repository.js");

const SCHIRM = "src/modules/dokumentation/components/DokumentationBereich.jsx";
const SPANNE = { art: "monat", schluessel: "2026-12", label: "Dezember 2026" };
const dok = (titel) => ({ titel, bloecke: [], dateiname: "doku.pdf" });
const datei = { name: "doku.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjMK" };

const octets = async () => ((await S.sGet("state:fileindex", [])) || []).length;
const arch = (o = {}) => ({ abteilungId: "einsatzleitung", spanne: SPANNE, dok: dok("Mesure GS-0"),
  akteur: "GS-0", drole: "einsatzleiter", datei, ...o });

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("LAUF 4 · GS-0 · D3 ⑥ le blob orphelin des deux appels en vol", () => {
  it("① SÉQUENTIEL : `archivieren` reconnaît l'empreinte et ne dépose pas un second octet", async () => {
    await dokumentationRepository.archivieren(arch());
    const apres1 = await octets();
    const r2 = await dokumentationRepository.archivieren(arch());
    expect(r2.neu).toBe(false);              // l'empreinte est reconnue
    expect(await octets()).toBe(apres1);     // et RIEN n'est déposé
  });

  // ② — HISTOIRE (avant le 05.11.2026) : en vol, un appel passait, l'autre était
  // refusé par la garde de collision (§14.3, `e.kollision`), et le PDF du refusé
  // restait au magasin : DEUX octets pour UNE pièce. RÉPARÉ par 4121a8004 : le
  // second appel attend le premier, reconnaît l'empreinte et rend sa pièce.
  it("② RÉPARÉ : EN VOL, le second rend la pièce du premier — une pièce, un seul octet, aucun orphelin", async () => {
    const avant = await octets();
    const r = await Promise.allSettled([
      dokumentationRepository.archivieren(arch()),
      dokumentationRepository.archivieren(arch()),
    ]);
    const passes = r.filter((x) => x.status === "fulfilled").map((x) => x.value);
    // plus de refus : les deux passent, mais l'un est une reconnaissance
    expect(passes.length).toBe(2);
    expect(passes.map((p) => p.neu).sort()).toEqual([false, true]);
    expect(passes[0].eintrag.id).toBe(passes[1].eintrag.id);   // la MÊME pièce
    // et l'octet orphelin a disparu : UN dépôt pour UNE pièce archivée
    expect(await octets()).toBe(avant + 1);
  });

  it("③ `senden` SOUS LA MÊME CLEF : un seul octet, la garde de la maison tient", async () => {
    const avant = await octets();
    const a = { abteilungId: "einsatzleitung", spanne: SPANNE, an: "chefin", datei,
      akteur: "GS-0", drole: "einsatzleiter", schreibRechte: null, variante: "", clientRequestId: "gs0-doku-1" };
    await dokumentationRepository.senden(a);
    const r2 = await dokumentationRepository.senden(a);
    expect(r2.schon).toBe(true);             // la porte rend l'envoi déjà fait
    expect(await octets()).toBe(avant + 1);
  });

  it("④ deux clefs différentes restent deux envois — la garde ne refuse rien de légitime", async () => {
    const avant = await octets();
    const base = { abteilungId: "einsatzleitung", spanne: SPANNE, an: "chefin", datei,
      akteur: "GS-0", drole: "einsatzleiter", schreibRechte: null, variante: "" };
    await dokumentationRepository.senden({ ...base, clientRequestId: "gs0-doku-a" });
    await dokumentationRepository.senden({ ...base, clientRequestId: "gs0-doku-b" });
    expect(await octets()).toBe(avant + 2);
  });

  it("⑤ CE QUE L'ÉCRAN GARDE DÉJÀ : les trois `erstellen` posent `busy`, et les boutons sont désactivés", () => {
    const src = readFileSync(SCHIRM, "utf8");
    const lignes = src.split("\n");
    const appels = lignes.map((l, i) => [l, i]).filter(([l]) => l.includes("dokumentationRepository.erstellen("));
    expect(appels.length).toBe(3);
    for (const [, i] of appels) {
      // `setBusy(...)` est posé dans les lignes qui précèdent l'appel
      expect(lignes.slice(Math.max(0, i - 6), i).join("\n")).toMatch(/setBusy\(/);
    }
    expect(src).toMatch(/disabled=\{!!busy/);
    // et la clef de `senden`, frappée par l'écran puis reposée
    expect(src).toContain("clientRequestId: (vorschau && vorschau.sendeRuf) || null");
    expect(src).toMatch(/sendeRuf: neuerSendeRuf\(\)/);
  });

  // ⑥ — HISTOIRE : avant le 05.11.2026 la source disait au présent « Le PDF
  // déjà déposé reste au magasin des fichiers ». 4121a8004 l'avait passée à
  // l'imparfait et retirait le dépôt non nommé ; la coordination a révoqué ce
  // retrait (aucune suppression de données sans décision du propriétaire) :
  // la phrase est revenue au présent, et aucun retrait ne suit la file.
  it("⑥ DÉCIDÉ : l'octet du dépôt non nommé reste au magasin, aucun dateiEntfernen sur le chemin archivieren", () => {
    const repo = readFileSync("src/modules/dokumentation/repository.js", "utf8");
    expect(repo).toMatch(/Le PDF d[ée]j[àa] d[ée]pos[ée] reste au/);
    expect(repo).toMatch(/fileindexZeilenPruefen le signale/);
    const code = repo.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(code).not.toMatch(/dateiEntfernen/);
    // la file du carnet suit toujours le dépôt
    const iSave = repo.indexOf("await saveFile(dateiId,");
    const iFile = repo.indexOf("const konflikt = await sSeriell(DOKUMENTATIONEN_KEY");
    expect(iSave).toBeGreaterThan(0);
    expect(iFile).toBeGreaterThan(iSave);
  });
});
