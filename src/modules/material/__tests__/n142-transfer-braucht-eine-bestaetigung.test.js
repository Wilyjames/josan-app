// ============================================================
//  14.08 · DÉFAUT n°142 — LE TRANSFERT SE FAISAIT SANS QUE PERSONNE
//  NE CONFIRME, ET SANS QUE PERSONNE NE SOIT PRÉVENU.
//
//  Relevé par le propriétaire en lisant le TEST 42 : « comment est-ce que l'Umbuchung
//  se fait sans faire intervenir les Mitarbeiter — personne n'a rien confirmé,
//  ce n'est pas normal. »
//
//  Mesuré en production juste avant : 4 `P-TEST40-Kegel` transférés de `T12-A`
//  vers `T12-B`, `T4-MA-STORNO` désigné receveur. Résultat immédiat dans SON
//  espace : « NOCH BEI MIR (1) · 4 Teile bei dir ». Il en devient comptable —
//  c'est lui qui devra les rendre — sans avoir rien vu, rien signé, rien reçu
//  comme message.
//
//  DEUX FACES, MÊME CAUSE.
//
//  ① La confirmation était IMPOSSIBLE. `uebergabeBestaetigen` sait pourtant
//     tout faire — voll / teilweise / abgelehnt, motif obligatoire pour les
//     deux derniers, reliquat renvoyé au Lager. Mais elle ne s'ouvre que pour
//     `uebergabeArt === "depot"` (repository.js ~307), et `transferBuchen`
//     écrivait `uebergabeArt: "direkt"` EN DUR. Famille (i) : une porte de
//     trop annule la règle — la constante fermait la porte avant qu'elle serve.
//
//  ② Le receveur n'était même pas PRÉVENU. `bewegungBuchen` envoie
//     `materialAusgegebenNotif` au destinataire d'une Ausgabe ; le transfert
//     ne notifiait personne. L'intéressé découvrait le matériel dans son
//     écran, sans savoir d'où il venait.
//
//  POURQUOI C'EST ICI QUE ÇA COMPTE LE PLUS : sur une sortie du Lager,
//  « direkt » se défend — le Manager remet le matériel en main propre. Sur un
//  transfert entre deux chantiers, LE RECEVEUR EST AILLEURS par définition.
//  C'est exactement le cas où une remise « directe » ne peut pas avoir eu lieu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
/** Le corps de `transferBuchen` : de sa signature à la méthode suivante. */
const TRANSFER = (() => {
  const d = REPO.indexOf("async transferBuchen(");
  const suite = REPO.indexOf("\n  async ", d + 10);
  return REPO.slice(d, suite > 0 ? suite : d + 6000);
})();

describe("n°142 · un transfert se confirme", () => {
  it("① `uebergabeArt` n'est plus une constante — il devient un paramètre", () => {
    expect(TRANSFER, "la valeur figée « direkt » a disparu")
      .not.toMatch(/uebergabeArt: "direkt", zustand: zs,/);
    expect(REPO).toMatch(/async transferBuchen\(\{[\s\S]*?uebergabeArt \}\)/);
  });

  it("② le défaut d'un transfert est « depot » — donc AVEC confirmation", () => {
    expect(TRANSFER).toMatch(/uebergabeArt: clean\(uebergabeArt\) \|\| "depot"/);
  });

  it("③ « direkt » reste possible, mais il faut le demander", () => {
    // Deux équipes qui se croisent vraiment, ça existe : on ne l'interdit pas,
    // on cesse d'en faire la règle muette.
    expect(TRANSFER).toMatch(/clean\(uebergabeArt\) \|\|/);
  });

  it("④ la porte que « depot » ouvre est bien celle de la confirmation", () => {
    // C'est le test du lien : sans « depot », `uebergabeBestaetigen` refuse.
    expect(REPO).toMatch(/if \(!alt \|\| alt\.typ !== "ausgabe" \|\| alt\.uebergabeArt !== "depot"\) throw new Error\("Übergabe nicht gefunden"\)/);
  });

  it("⑤ et cette confirmation offre les trois issues, pas seulement « oui »", () => {
    expect(REPO).toMatch(/if \(!\["voll", "teilweise", "abgelehnt"\]\.includes\(annahme\)\)/);
  });

  it("⑥ un refus ou une acceptation partielle exige son motif", () => {
    expect(REPO).toMatch(/annahme === "abgelehnt" \? "Ablehnung: der Grund ist Pflicht" : "Teilannahme: der Grund ist Pflicht"/);
  });
});

describe("n°142 · seconde face — le receveur est prévenu", () => {
  it("⑦ le transfert notifie le destinataire, comme une Ausgabe le fait", () => {
    expect(TRANSFER).toMatch(/if \(aus\.empfaengerId\)\s*\n\s*materialMelden\(materialAusgegebenNotif\(aus\.empfaengerId, \{/);
  });

  it("⑧ la notification porte l'article, la quantité ET la Baustelle d'arrivée", () => {
    // n°268 — `artikelId` s'est ajouté entre les deux (la clé déterministe de
    // l'avis, position × personne). Les trois champs de ce test-ci restent
    // exigés ; on ne fige plus ce qui les sépare, sinon un champ NEUF et
    // légitime fait rougir un banc qui parle d'autre chose.
    expect(TRANSFER).toMatch(/artikel: artikel\.name,.*menge: `\$\{m\} \$\{artikel\.einheit \|\| "Stück"\}`, baustelle: aus\.baustelle/);
  });

  it("⑨ c'est la MÊME notification que la sortie de Lager — une seule règle", () => {
    // 04.09.2026, constructeur B — CE QUE CE BANC VEUT DIRE, ET CE QU'IL
    // COMPTAIT. L'assertion est juste : le transfert ne s'invente PAS sa
    // propre cloche, il appelle celle de la sortie de Lager
    // (`materialAusgegebenNotif`). Elle le prouvait par un nombre exact — 2 —
    // et ce nombre disait « bewegungBuchen + transferBuchen ».
    //
    // La ronde ABC a ouvert deux portes de plus qui changent la CHARGE d'un
    // homme (`bewegungMengeKorrigieren` corrige la Menge qu'il porte,
    // `stornoAufheben` la lui remet sur le dos). Toutes deux appellent la
    // MÊME cloche — c'est exactement ce que le banc défend. Un compte figé
    // aurait donc rougi sur la preuve que la règle est RESPECTÉE.
    //
    // Le banc garde sa mesure et la formule autrement : la cloche du
    // destinataire existe en UN SEUL exemplaire dans le module (une seule
    // fonction, jamais recopiée), et chacun de ses appels est monté sur un
    // `empfaengerId`. C'est la règle, pas son arithmétique du jour.
    const appels = (REPO.match(/materialMelden\(materialAusgegebenNotif\(/g) || []).length;
    expect(appels, "au moins la sortie du Lager et le transfert").toBeGreaterThanOrEqual(2);
    // Une seule autorité : personne ne fabrique un second avis « ausgegeben ».
    expect((REPO.match(/materialAusgegebenNotif\s*\(/g) || []).length,
      "chaque appel passe par la fonction importée, jamais par une copie").toBe(appels);
    // Et chaque appel est adressé — jamais un avis sans destinataire.
    for (const m of REPO.matchAll(/materialMelden\(materialAusgegebenNotif\(([^,]+),/g))
      expect(m[1].trim(), "l'avis nomme la personne qu'il concerne").toMatch(/empfaengerId|\.maId/);
  });

  it("⑩ la trace au Verlauf demeure — la notification ne la remplace pas", () => {
    expect(TRANSFER).toMatch(/logEreignis\(\{ domaene: "material", aktion: "transfer"/);
    expect(TRANSFER).toMatch(/vorher: clean\(vonBaustelle\), nachher: clean\(nachBaustelle\)/);
  });
});

describe("n°142 · ce que le transfert garantissait déjà, et qui ne bouge pas", () => {
  it("⑪ les cinq refus nommés sont intacts", () => {
    for (const msg of [
      "Beide Baustellen angeben",
      "Quelle und Ziel sind identisch",
      "Der Grund des Transfers ist Pflicht",
      "Empfänger ist Pflicht — wer nimmt das Material auf der Ziel-Baustelle an?",
      "Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist Pflicht",
    ]) expect(TRANSFER, msg).toContain(msg);
  });

  it("⑫ le stock de la Baustelle source est toujours contrôlé", () => {
    expect(TRANSFER).toMatch(/if \(m > draussen\) throw new Error\("Auf der Quell-Baustelle liegt nicht so viel"\)/);
  });

  it("⑬ retour + sortie partagent toujours le même `transferId` et le même `ts`", () => {
    expect(TRANSFER).toMatch(/quelle: "transfer", transferId, ts \}/);
    const n = (TRANSFER.match(/quelle: "transfer", transferId, ts \}/g) || []).length;
    expect(n, "les deux écritures").toBe(2);
  });
});
