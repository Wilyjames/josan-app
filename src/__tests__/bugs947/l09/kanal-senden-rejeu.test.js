// ============================================================
//  BUGS-947 · L09 — UN ENVOI REJOUE NE DOUBLE PLUS LA PAROLE DANS LE CANAL.
//
//  CE CONSTAT N'EST PAS DANS MES 74 : il vient du Gate Sweep ⑧, de
//  l'instrument repare par L15 (`anhaengenGeklammert`, 1eb4bb1a5), qui fait
//  tomber `kanalRepository.senden` de `ohne` I0 vers `rot` I2. Mesure refaite
//  ici, dans mon perimetre : c'est la SEULE cellule de L09 que son correctif
//  deplace, et la porte se declarait REMPLACANTE alors qu'elle empile
//  (`[...((store && store.messages) || []), msg]`, identite frappee a
//  l'ecriture par `baueNachricht`).
//
//  LE DEFAUT, en clair. Le garde du doigt qui glisse (S158-5, le mien) ne
//  regarde que DEUX choses : le DERNIER message du fil, et quatre secondes.
//  Un seul et meme envoi passe donc en double par deux chemins reels :
//
//   · L'ENVOI LENT. Le champ garde la phrase jusqu'a la reponse de la porte
//     (S157-6, le mien aussi) et le bouton reste cliquable (`disabled` ne
//     regarde que le texte vide, SakraKanal.jsx L189). Depuis un chantier,
//     la porte repond au bout de cinq ou dix secondes : l'auteur ne voit
//     rien bouger, sa phrase est toujours la, il appuie encore. Les quatre
//     secondes sont passees — deux messages. Ma correction S157-6 est juste,
//     et elle ELARGIT ce chemin : avant, le champ se vidait tout de suite.
//
//   · LE FIL QUI VIT. Le canal est un groupe en temps reel (broadcast §16).
//     Qu'un autre membre poste entre les deux coups, et le jumeau n'est plus
//     `slice(-1)[0]` : la garde ne le voit pas, meme dans les quatre secondes.
//
//  LE REMEDE EST L'IDIOME DE LA MAISON, au mot : la clef du geste frappee par
//  l'EMETTEUR et portee dans la charge (`clientRequestId`) — celle que porte
//  deja `lnManagementRepository.lnHochladen` dans ce meme module, et que j'ai
//  posee sur `zeitbefundRepository.abrechnungSetzen` dans ce lot. Elle tranche
//  SANS HORLOGE et sans regarder le rang du message.
//
//  CE QU'IL NE FAUT PAS CASSER, et ce banc le tient :
//   · le garde du doigt qui glisse reste entier (un appelant sans clef garde
//     exactement le comportement d'hier) ;
//   · deux paroles DELIBEREES (deux clefs) restent deux messages ;
//   · la clef ne fait jamais passer un envoi vide ni un envoi refuse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kanalRepository, SAKRA_KANAL_KEY } from "../../../modules/ln/kanalRepository.js";

const VUE = readFileSync(
  new URL("../../../modules/ln/components/SakraKanal.jsx", import.meta.url), "utf8");
const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

const AUTOR = { vonName: "LN-Management", vonRolle: "lnb", vonId: "u-lnb" };
const PHRASE = "Bitte die LN von Woerth Hafen bis Freitag hochladen.";

const fil = async () => ((await sGet(SAKRA_KANAL_KEY, { messages: [] })).messages || []);

/** L'horloge a avance : le message deja pose date de `sek` secondes. On vieillit
 *  l'ecrit, pas le code — la porte lit `ts` et rien d'autre. */
async function altern(sek) {
  const store = await sGet(SAKRA_KANAL_KEY, { messages: [] });
  const msgs = (store.messages || []).map((m) =>
    ({ ...m, ts: new Date(Date.parse(m.ts) - sek * 1000).toISOString() }));
  await sSet(SAKRA_KANAL_KEY, { ...store, messages: msgs });
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("l'envoi lent : la meme phrase renvoyee apres cinq secondes", () => {
  it("UNE SEULE FOIS DANS LE FIL, et c'est le message deja pose qui revient", async () => {
    const ruf = "r-kanal-lent-1";
    const r1 = await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: ruf });
    await altern(10); // la porte a mis dix secondes a repondre
    const r2 = await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: ruf });
    expect(await fil(), "les quatre secondes etaient passees : deux fois la meme phrase")
      .toHaveLength(1);
    expect(r2.doppelt).toBe(true);
    expect(r2.msg.id, "le second appel rend l'ecrit du premier").toBe(r1.msg.id);
  });

  it("et la clef est PORTEE par le message pose — sans quoi rien ne la retrouve", async () => {
    await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: "r-kanal-porte" });
    expect((await fil())[0].clientRequestId).toBe("r-kanal-porte");
  });
});

// ------------------------------------------------------------
describe("le fil qui vit : un autre membre poste entre les deux coups", () => {
  it("le jumeau n'est plus le dernier message — et il est reconnu quand meme", async () => {
    const ruf = "r-kanal-interleave";
    await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: ruf });
    await kanalRepository.senden({ vonName: "Dorian Hellmann", vonRolle: "sakra", vonId: "u-s1",
      text: "Mache ich heute Abend." });
    await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: ruf });
    const msgs = await fil();
    expect(msgs, "dans les quatre secondes, et pourtant double").toHaveLength(2);
    expect(msgs.filter((m) => m.vonId === AUTOR.vonId), "une seule parole du LN-Management")
      .toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("ce que la clef ne doit PAS faire", () => {
  it("DEUX CLEFS = DEUX PAROLES : la meme phrase voulue deux fois reste deux fois", async () => {
    await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: "r-a" });
    await altern(10);
    await kanalRepository.senden({ ...AUTOR, text: PHRASE, clientRequestId: "r-b" });
    expect(await fil()).toHaveLength(2);
  });

  it("SANS CLEF, le comportement d'hier a l'identique — le doigt qui glisse attrape", async () => {
    await kanalRepository.senden({ ...AUTOR, text: PHRASE });
    const r2 = await kanalRepository.senden({ ...AUTOR, text: PHRASE });
    expect(r2.doppelt, "le garde S158-5 ne doit pas avoir ete affaibli").toBe(true);
    expect(await fil()).toHaveLength(1);
  });

  it("SANS CLEF et au-dela des quatre secondes, hier aussi : deux messages", async () => {
    await kanalRepository.senden({ ...AUTOR, text: PHRASE });
    await altern(10);
    await kanalRepository.senden({ ...AUTOR, text: PHRASE });
    expect(await fil(), "un appelant qui n'envoie pas de clef n'est ni puni ni servi")
      .toHaveLength(2);
  });

  it("une clef ne fait pas partir un envoi VIDE", async () => {
    const r = await kanalRepository.senden({ ...AUTOR, text: "   ", clientRequestId: "r-leer" });
    expect(r.leer).toBe(true);
    expect(await fil()).toHaveLength(0);
  });
});

// ------------------------------------------------------------
describe("l'ecran frappe la clef une fois par geste et la garde jusqu'au succes", () => {
  const src = ohneKommentar(VUE);

  it("une clef est frappee et passee a la porte", () => {
    expect(src, "la clef du geste").toMatch(/clientRequestId/);
    const i = src.indexOf("kanal.senden(");
    const bloc = src.slice(i, src.indexOf("}", src.indexOf("catch", i)));
    expect(bloc).toMatch(/clientRequestId/);
  });

  it("ELLE SURVIT A L'ECHEC : un renvoi apres une porte fermee est le MEME geste", () => {
    const iCatch = src.indexOf("catch");
    const iRetour = src.indexOf("return;", iCatch);
    const bloc = src.slice(iCatch, iRetour);
    expect(bloc, "la clef ne se remet pas a zero dans le catch").not.toMatch(/ruf/i);
  });

  it("et elle se remet a zero APRES le succes — la phrase suivante est neuve", () => {
    const iVidage = src.indexOf('setTxt("")');
    expect(iVidage).toBeGreaterThan(-1);
    const apres = src.slice(iVidage - 200, iVidage + 200);
    expect(apres, "sans remise a zero, deux phrases differentes partageraient la clef")
      .toMatch(/ruf[A-Za-z]*\.current\s*=\s*""/);
  });
});
