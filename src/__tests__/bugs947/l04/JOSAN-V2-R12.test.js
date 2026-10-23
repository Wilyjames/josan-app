// ============================================================
//  BUGS-947 · L04 · JOSAN-V2-R12 (C-SUR, P1) — LE REIMPORT EFFACAIT LE
//  LEISTUNGSNACHWEIS DU JOUR.
//
//  `zusatzFusionieren` (src/lib/dispoImport.js) reconstruit `z` champ par
//  champ : kontakte, hinweise, bemerkungen, eigentum, einweisung, artDerArbeit,
//  betra, sipla, unterlagen. `z.lnw` — le volet documentaire du jour, pose par
//  l'ecran et conserve par `zusatzNormalisieren` (woche.js, clause 231) — n'y
//  figurait pas. « La fusion ne garde que ce qu'elle nomme » : un second import
//  de la meme semaine emportait donc le Leistungsnachweis saisi a la main, sans
//  une erreur et sans une ligne de journal.
//
//  C'est mot pour mot la perte contre laquelle l'en-tete de
//  `zusatzNormalisieren` met en garde (« cette fonction JETTE ce qu'elle ne
//  connait pas »), et la meme famille que le Wortlaut 247 pour la Betra.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoZusammenfuehren } from "../../../lib/dispoImport.js";
import { emptyBlock } from "../../../lib/woche.js";

const TAG = "17.08-23.08.26";
const MONDAY = new Date(2026, 7, 17).toISOString();
const JOUR = 3;   // jeudi 20.08

/** Une semaine de la maison : un Kasten, un jeudi, avec son `z`. */
function woche(z) {
  const b = emptyBlock();
  b.titles[JOUR] = "P-TEST-R12";
  b.days[JOUR] = { ...b.days[JOUR], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  if (z) b.days[JOUR].z = z;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

/** Ce que l'import de la Dispo produit : les memes titres, aucun `lnw`. */
function importiert() {
  const b = emptyBlock();
  b.titles[JOUR] = "P-TEST-R12";
  b.days[JOUR] = { ...b.days[JOUR], uhrzeit: "07:00-15:00", anr: "A-42" };
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const LNW = { sakra: "Anna Weber", bemerkung: "Zwei Stunden Wartezeit am Tor" };

describe("JOSAN-V2-R12 · le reimport garde le volet documentaire du jour", () => {
  it("① `z.lnw` survit a la fusion", () => {
    const out = dispoZusammenfuehren(woche({ lnw: LNW }), importiert());
    expect(out.blocks[0].days[JOUR].z).toBeTruthy();
    expect(out.blocks[0].days[JOUR].z.lnw).toEqual(LNW);
  });

  it("② il survit meme quand il est le SEUL contenu du Zusatz", () => {
    // Le cas le plus cruel : sans `lnw`, la fusion rendait un `z` vide, donc
    // `null`, donc `delete a.z` — le jour perdait tout son Zusatz.
    const out = dispoZusammenfuehren(woche({ lnw: { bemerkung: "Tor verschlossen" } }), importiert());
    expect(out.blocks[0].days[JOUR].z).toEqual({ lnw: { bemerkung: "Tor verschlossen" } });
  });

  it("③ et il survit a cote des autres champs que la fusion nommait deja", () => {
    const z = { lnw: LNW, betra: "BETRA-7", sipla: "SiPla-3",
      bemerkungen: [{ id: "b1", text: "Gleis gesperrt" }] };
    const out = dispoZusammenfuehren(woche(z), importiert());
    const zOut = out.blocks[0].days[JOUR].z;
    expect(zOut.lnw).toEqual(LNW);
    expect(zOut.betra).toBe("BETRA-7");
    expect(zOut.sipla).toBe("SiPla-3");
    expect(zOut.bemerkungen).toHaveLength(1);
  });

  it("④ l'import comble le trou de base, sans toucher au reste", () => {
    const out = dispoZusammenfuehren(woche({ lnw: LNW }), importiert());
    expect(out.blocks[0].days[JOUR].anr).toBe("A-42");
    expect(out.blocks[0].days[JOUR].uhrzeit).toBe("07:00-15:00");
  });

  it("⑤ CE QUI NE CHANGE PAS : sans `lnw` d'aucun cote, rien n'est invente", () => {
    const out = dispoZusammenfuehren(woche(null), importiert());
    const zOut = out.blocks[0].days[JOUR].z;
    expect(zOut == null || zOut.lnw == null).toBe(true);
  });

  it("⑥ la fonction reste PURE : l'entree n'est pas touchee", () => {
    const alt = woche({ lnw: LNW });
    const avant = JSON.stringify(alt);
    dispoZusammenfuehren(alt, importiert());
    expect(JSON.stringify(alt)).toBe(avant);
  });
});
