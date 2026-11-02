// ============================================================
//  BUGS-947 · LOT L09 — LE CANAL SAKRA : CE QUI PART, CE QUI SE PERD,
//  ET QUI RECOIT.
//
//  S157-6 (`components/SakraKanal.jsx` L45-57) — `setTxt("")` etait pose
//  AVANT l'`await`, et l'envoi n'avait pas de `catch`. Hors ligne, ou porte
//  fermee : le champ etait deja vide, la phrase ecrite a la main perdue, et
//  personne ne disait qu'elle n'etait pas partie.
//
//  S158-5 (`kanalRepository.js` L115-118) — le garde anti-double-clic
//  comparait le TEXTE, l'auteur et quatre secondes. Deux messages sans texte
//  (le cas courant du canal : on poste des photos), chacun avec SA piece,
//  portaient le meme texte vide : le second disparaissait en silence. Le
//  meme texte envoye a deux personnes differentes se perdait pareil.
//
//  S158-6 (`management.js` L1060) — `verantwortlicheDerBox` lisait
//  `isSakraFn` (150/175) la ou `sakraZiele` et `istLnZustaendig` lisent
//  `traegtLn` (325/350 en plus). Son propre commentaire promet « miroir
//  exact d'istLnZustaendig ». Une equipe avec un BUP et aucun Sakra
//  recevait la reclamation de LN en entier.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { verantwortlicheDerBox, sakraZiele } from "../../../modules/ln/management.js";

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const KANAL_VUE = strip(readFileSync(
  new URL("../../../modules/ln/components/SakraKanal.jsx", import.meta.url), "utf8"));

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("S157-6 — la phrase tapee ne s'efface pas avant d'etre partie", () => {
  const k = korpus(KANAL_VUE, "const senden = async () => {");

  it("la fonction existe et appelle toujours la porte du canal", () => {
    expect(k, "senden introuvable").not.toBe("");
    expect(k).toContain("kanal.senden(");
  });

  it("LE VIDAGE VIENT APRES L'ENVOI, pas avant", () => {
    const iEnvoi = k.indexOf("kanal.senden(");
    const iVidage = k.indexOf('setTxt("")');
    expect(iVidage, "setTxt(\"\") introuvable").toBeGreaterThan(-1);
    expect(iVidage, "c'etait exactement le releve S157-6").toBeGreaterThan(iEnvoi);
  });

  it("un echec est DIT, et la phrase reste a son auteur", () => {
    expect(k).toMatch(/catch\s*\(\s*err\s*\)/);
    const iCatch = k.indexOf("catch");
    const iVidage = k.indexOf('setTxt("")');
    expect(iCatch).toBeLessThan(iVidage);
    const bloc = k.slice(iCatch, iVidage);
    expect(bloc, "le motif est montre").toMatch(/toast\([\s\S]*"err"\)/);
    expect(bloc, "et on sort : on ne vide ni les cibles ni le champ").toMatch(/return;/);
  });
});

// ------------------------------------------------------------
describe("S158-5 — un jumeau se reconnait a ses pieces et a ses destinataires", () => {
  const charger = async () => {
    const mod = await import("../../../modules/ln/kanalRepository.js");
    return mod.kanalRepository;
  };
  const nachrichten = async () => {
    const mod = await import("../../../modules/ln/kanalRepository.js");
    return (await sGet(mod.SAKRA_KANAL_KEY, { messages: [] })).messages || [];
  };

  it("DEUX PHOTOS SANS TEXTE, a la suite : les deux restent", async () => {
    const repo = await charger();
    await repo.senden({ text: "", vonName: "LN", vonId: "u1", dateien: [{ fileId: "f1", fname: "a.jpg" }] });
    await repo.senden({ text: "", vonName: "LN", vonId: "u1", dateien: [{ fileId: "f2", fname: "b.jpg" }] });
    const msgs = await nachrichten();
    expect(msgs, "la seconde photo etait avalee par le garde du double clic").toHaveLength(2);
    expect(msgs.map((m) => m.dateien[0].fileId)).toEqual(["f1", "f2"]);
  });

  it("LE MEME TEXTE A DEUX PERSONNES DIFFERENTES : les deux partent", async () => {
    const repo = await charger();
    await repo.senden({ text: "LN bitte heute", vonName: "LN", vonId: "u1", an: { id: "s1", name: "Ben" } });
    await repo.senden({ text: "LN bitte heute", vonName: "LN", vonId: "u1", an: { id: "s2", name: "Carl" } });
    const msgs = await nachrichten();
    expect(msgs, "Carl ne recevait rien").toHaveLength(2);
    expect(msgs.map((m) => m.an.name)).toEqual(["Ben", "Carl"]);
  });

  it("et une personne nommee n'est pas le canal entier", async () => {
    const repo = await charger();
    await repo.senden({ text: "LN bitte heute", vonName: "LN", vonId: "u1" });
    await repo.senden({ text: "LN bitte heute", vonName: "LN", vonId: "u1", an: { id: "s1", name: "Ben" } });
    expect(await nachrichten()).toHaveLength(2);
  });

  it("LE DOIGT QUI GLISSE RESTE ATTRAPE — meme texte, meme cible, meme piece", async () => {
    const repo = await charger();
    const arg = { text: "Bericht fertig", vonName: "LN", vonId: "u1",
      an: { id: "s1", name: "Ben" }, dateien: [{ fileId: "f1", fname: "a.pdf" }] };
    await repo.senden({ ...arg });
    const r2 = await repo.senden({ ...arg });
    expect(r2.doppelt, "le garde du double clic ne doit pas avoir ete affaibli").toBe(true);
    expect(await nachrichten()).toHaveLength(1);
  });

  it("le meme lot de pieces dans un autre ordre reste le meme lot", async () => {
    const repo = await charger();
    const a = { fileId: "f1" }, b = { fileId: "f2" };
    await repo.senden({ text: "zwei Blatt", vonName: "LN", vonId: "u1", dateien: [a, b] });
    const r2 = await repo.senden({ text: "zwei Blatt", vonName: "LN", vonId: "u1", dateien: [b, a] });
    expect(r2.doppelt).toBe(true);
    expect(await nachrichten()).toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("S158-6 — qui repond du LN d'une box : la MEME regle qu'ailleurs", () => {
  const mkPers = () => ({ perDay: Array(7).fill(null)
    .map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

  function mkWeek(funktion) {
    const b = emptyBlock();
    b.titles[3] = "BUP-OHNE-SAKRA";
    b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    b.pers = [mkPers(), mkPers()];
    b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    b.pers[1].perDay[3] = { funktion, gemeldet: "Carl", abgerechnet: "", auto: "" };
    return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
  }
  const SD = { mitarbeiter: [{ id: "a", name: "Anna" }, { id: "c", name: "Carl" }] };

  it("un BUP (325) et aucun Sakra : la reclamation va au BUP SEUL", () => {
    const v = verantwortlicheDerBox(mkWeek("325 BÜP"), 0, SD);
    expect(v.personen.map((p) => p.name), "toute l'equipe recevait la reclamation")
      .toEqual(["Carl"]);
    expect(v.ganzesTeam).toBe(false);
  });

  it("un HBUP (350) ferme aussi la branche « ganzes Team »", () => {
    const v = verantwortlicheDerBox(mkWeek("350 HBÜP"), 0, SD);
    expect(v.personen.map((p) => p.name)).toEqual(["Carl"]);
    expect(v.ganzesTeam).toBe(false);
  });

  it("le Sakra 150 continue de repondre comme avant", () => {
    const v = verantwortlicheDerBox(mkWeek("150 SA"), 0, SD);
    expect(v.personen.map((p) => p.name)).toEqual(["Carl"]);
    expect(v.ganzesTeam).toBe(false);
  });

  it("vraiment personne qui porte le LN : alors TOUTE l'equipe, nommee", () => {
    const v = verantwortlicheDerBox(mkWeek("100 SI"), 0, SD);
    expect(v.ganzesTeam).toBe(true);
    expect(v.personen.map((p) => p.name).sort()).toEqual(["Anna", "Carl"]);
  });

  it("le miroir est exact : verantwortlicheDerBox et sakraZiele disent la MEME chose", () => {
    for (const fn of ["150 SA", "175 SA W", "325 BÜP", "350 HBÜP", "100 SI", "300 SAS"]) {
      const v = verantwortlicheDerBox(mkWeek(fn), 0, SD);
      const z = sakraZiele({ teamFns: [{ name: "Anna", funktion: "100 SI" },
        { name: "Carl", funktion: fn }], team: ["Anna", "Carl"] });
      expect(v.ganzesTeam, fn).toBe(z.anTeam);
      expect(v.personen.map((p) => p.name).sort(), fn).toEqual([...z.ziele].sort());
    }
  });
});
