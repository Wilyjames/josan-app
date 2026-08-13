// ============================================================
//  S-144 · DEUX PROFILS TOUCHENT LE MÊME OBJET EN MÊME TEMPS.
//  « EL · Verwaltung — une seule passe, l'autre reçoit un refus explicite. »
//
//  Le banc `optimierung.versionskonflikt` tient déjà le dernier maillon : la
//  PHRASE que lit l'utilisateur quand la reprise renonce. Il ne dit rien du
//  mécanisme qui, dans la vie réelle, fait que cette phrase n'apparaît
//  presque jamais — et c'est pourtant lui qui décide si du travail se perd.
//
//  CE QUE CE BANC MESURE, et que rien ne mesurait :
//    · le REJEU sur l'état frais (la mutation entière est rejouée) ;
//    · la SÉRIALISATION par clé (deux mutations ne s'entrelacent pas) ;
//    · le fait qu'un échec ne bloque pas la file derrière lui ;
//    · qu'un VRAI bug ne soit pas rejoué dix fois.
//
//  LECTURE DU SCÉNARIO, et je l'écris parce qu'elle nuance l'exigence :
//  « l'autre reçoit un refus explicite » décrit ce qu'il FAUT quand les deux
//  écritures sont inconciliables. Quand elles ne le sont pas — deux profils
//  qui touchent des objets DIFFÉRENTS de la même clé — rejouer est meilleur
//  qu'un refus : les deux gestes survivent. Refuser là serait faire perdre du
//  travail pour rien. Le banc tient donc les deux : le rejeu quand il sauve,
//  le refus quand il ne reste que ça.
// ============================================================
import { describe, it, expect } from "vitest";
import { sSeriell, istKollision } from "../lib/storage.js";

const kollision = () => Object.assign(new Error("409 version mismatch"), { kollision: true });

describe("S-144 · deux écritures sur la même clé", () => {
  it("① le rejeu : une collision passagère ne perd rien", async () => {
    let essais = 0;
    const r = await sSeriell("t:rejeu", async () => {
      essais++;
      if (essais < 3) throw kollision();
      return "geschrieben";
    });
    expect(r).toBe("geschrieben");
    expect(essais, "deux percussions, puis ça passe — sans un mot à l'écran").toBe(3);
  });

  it("② la mutation est rejouée ENTIÈRE — elle relit l'état frais", async () => {
    // C'est ce qui fait que deux profils qui touchent des objets différents
    // survivent tous les deux : le second recalcule sur ce que le premier a
    // écrit, au lieu d'écraser avec un état périmé.
    let magasin = ["A"];
    let premier = true;
    await sSeriell("t:frisch", async () => {
      const lu = [...magasin];          // lecture
      if (premier) { premier = false; magasin = ["A", "B"]; throw kollision(); }
      magasin = [...lu, "C"];           // écriture sur ce qui a été relu
    });
    expect(magasin, "B n'a pas été écrasé").toEqual(["A", "B", "C"]);
  });

  it("③ après dix percussions, le refus REMONTE — il ne se perd pas", async () => {
    let essais = 0;
    await expect(sSeriell("t:renonce", async () => { essais++; throw kollision(); }))
      .rejects.toSatisfy(istKollision);
    expect(essais, "dix reprises, pas une de plus").toBe(10);
  });

  it("④ un VRAI bug n'est pas rejoué dix fois", async () => {
    let essais = 0;
    await expect(sSeriell("t:bug", async () => {
      essais++; throw new Error("Menge muss größer 0 sein");
    })).rejects.toThrow(/Menge/);
    expect(essais, "on ne boucle pas sur ce qu'il faut corriger").toBe(1);
  });

  it("⑤ deux mutations sur la même clé ne s'entrelacent PAS", async () => {
    const trace = [];
    const lent = async () => { trace.push("a1"); await new Promise((r) => setTimeout(r, 30)); trace.push("a2"); };
    const vite = async () => { trace.push("b1"); trace.push("b2"); };
    await Promise.all([sSeriell("t:seriell", lent), sSeriell("t:seriell", vite)]);
    expect(trace, "la seconde attend que la première ait fini").toEqual(["a1", "a2", "b1", "b2"]);
  });

  it("⑥ un échec ne bloque pas la file derrière lui", async () => {
    const echec = sSeriell("t:file", async () => { throw new Error("kaputt"); });
    await expect(echec).rejects.toThrow(/kaputt/);
    await expect(sSeriell("t:file", async () => "danach")).resolves.toBe("danach");
  });

  it("⑦ deux clés différentes ne se bloquent pas l'une l'autre", async () => {
    const trace = [];
    const a = sSeriell("t:k1", async () => {
      await new Promise((r) => setTimeout(r, 40)); trace.push("lent");
    });
    const b = sSeriell("t:k2", async () => { trace.push("rapide"); });
    await Promise.all([a, b]);
    expect(trace, "une clé lente ne gèle pas le reste de l'app").toEqual(["rapide", "lent"]);
  });
});
