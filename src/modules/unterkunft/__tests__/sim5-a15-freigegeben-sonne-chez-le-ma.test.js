// ============================================================
//  SIM5 — TRAIN 5 · A15, VOLET ② : « FREIGEGEBEN » SONNE CHEZ LE MA, ET
//  C'EST UN VEILLEUR QUI LE POSE.
//
//  ORDRE DE PROPRIETAIRE (22.10, 21 h 00) : « et la personne concerner voit sur
//  ces info q un unterkunft a ete freigegeben ».
//
//  CE QUE LA RELECTURE DU LOT B A MESURE (9566e33a9, trouvaille 2, fichier
//  fix/RELECTURE-O6-A15.md) : `planFreigaben()` rend { aufgaben, hinweise,
//  sollIds } ; l'unique lecteur de production prend `.aufgaben` et rien
//  d'autre. `UK_FREIGABE_TYP` n'est emis par AUCUN Waechter (compte : 0),
//  alors que six autres domaines suivent ce motif. « La regle est ecrite,
//  benchee, et n'atteint aucun ecran — ni panneau, ni cloche. »
//
//  CE QUE CE BANC JUGE :
//   · la couche PURE (`freigabeGlocken`) : le lot et sa liste de survie,
//     l'avis adresse a UN salarie (`ma:<id>`) et a lui seul ;
//   · le JEU REEL sur le magasin de demonstration : la cloche arrive chez le
//     MA, chez lui seul, et s'en va quand la decision est reprise (§11.1) ;
//   · le VEILLEUR : `UnterkunftWaechter` lit les dossiers sous la cle du
//     module, emet, et balaie sous SON prefixe — et rien tant que la
//     lecture n'a pas abouti.
//
//  LE PIEGE QUE LA MESURE A MONTRE AVANT LE CODE. `freigabeHinweis` replie
//  l'adresse sur le NOM quand le dossier n'a pas d'identifiant
//  (`"ma:" + (id || nom)`). Or `passtZuWho` ne livre `ma:<x>` qu'a
//  `who.id === x` : une cloche adressee a un nom n'atteint PERSONNE, en
//  silence (`pruefeEmpfaenger` laisse passer tout `ma:`). Le veilleur
//  resout donc le nom par la liste des salaries (un seul homonyme, sinon
//  rien), et ce qu'il ne peut pas resoudre, il le DIT (`ohneKonto`) au lieu
//  de le poster dans le vide.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import * as PF from "../planFreigabe.js";
import { UK_ENTSCHEIDUNG_ROH_QK } from "../entscheidungRoh.js";   // UK-08
import { UNTERKUNFT_SCHRITTE } from "../entscheidung.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const RACINE = join(import.meta.dirname, "..", "..", "..", "..");
const WAECHTER = join(RACINE, "src", "modules", "unterkunft", "components", "UnterkunftWaechter.jsx");

const vomPlan = (p = {}) => ({
  id: "e-a15-1", baustelle: "Speyer Bf", mitarbeiterId: "sverre-morgental", mitarbeiterName: "Sverre Morgental",
  wahl: "unterkunft", von: "2026-11-02", bis: "2026-11-06",
  schritt: UNTERKUNFT_SCHRITTE[0], entschiedenVon: "Einsatzplanung", ...p,
});

/** La fonction, chargee sans faire tomber le fichier : tant qu'elle n'existe
 *  pas, la clause le dit en un mot. */
const glocken = (args) => {
  expect(typeof PF.freigabeGlocken, "planFreigabe.js ne rend pas encore `freigabeGlocken`").toBe("function");
  return PF.freigabeGlocken(args);
};

const fuerMa = async (id) => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n.typ === PF.UK_FREIGABE_TYP);
const fuerDispo = async (drole) => (await notificationsRepository.list({ art: "dispo", drole }))
  .filter((n) => n.typ === PF.UK_FREIGABE_TYP);

/** Le source sans ses commentaires : on juge le CODE (motif de
 *  k322-der-waechter-und-die-gefilterte-liste). */
const sansCommentaires = (src) => {
  let dedans = false;
  return src.split("\n").map((l) => {
    let t = l, sortie = "";
    for (;;) {
      if (dedans) { const f = t.indexOf("*/"); if (f < 0) return ""; t = t.slice(f + 2); dedans = false; }
      const o = t.indexOf("/*");
      if (o < 0) { sortie += t; break; }
      sortie += t.slice(0, o); t = t.slice(o + 2); dedans = true;
    }
    const i = sortie.indexOf("//");
    return i < 0 ? sortie : sortie.slice(0, i);
  }).join("\n");
};

describe("A15 ② — la couche pure : un avis, une personne, une liste de survie", () => {
  it("① un dossier decide depuis le plan donne UN avis « freigegeben », adresse au MA", () => {
    const r = glocken({ entscheidungen: [vomPlan()] });
    expect(r.lot).toHaveLength(1);
    const n = r.lot[0];
    expect(n.typ).toBe(PF.UK_FREIGABE_TYP);
    expect(n.an, "l'avis va a LA personne concernee, jamais a un service").toBe("ma:sverre-morgental");
    expect(n.id.startsWith(PF.UK_FREIGABE_PRAEFIX)).toBe(true);
    expect(n.id).toBe(PF.ukFreigabeId("e-a15-1"));
    expect(r.sollIds, "l'emetteur et le retrait composent le MEME id").toEqual(r.lot.map((x) => x.id));
    // CE LOT N'EST QUE L'AVIS AU MA : la tache du manager a son panneau, et
    // ce veilleur ne la double pas d'une seconde cloche que personne n'a demandee.
    expect(r.lot.some((x) => x.typ === PF.UK_SUCHE_TYP)).toBe(false);
  });

  it("② le texte est celui de `freigabeHinweis` au caractere pres — une seule autorite de mot", () => {
    const r = glocken({ entscheidungen: [vomPlan()] });
    const h = PF.freigabeHinweis(vomPlan());
    expect(r.lot[0].text).toBe(h.text);
    expect(r.lot[0].titel).toBe(h.titel);
  });

  it("③ reserve : l'avis RESTE (il se complete) ; repris : il part", () => {
    const gebucht = glocken({ entscheidungen: [vomPlan({ gebucht: true, schritt: "gebucht",
      angebotName: "Pension Bahnblick", quelle: "berechnet", kostenEuro: 240 })] });
    expect(gebucht.lot).toHaveLength(1);
    expect(gebucht.lot[0].text).toContain("Pension Bahnblick");
    const repris = glocken({ entscheidungen: [vomPlan({ zurueckgenommen: true })] });
    expect(repris.lot).toEqual([]);
    expect(repris.sollIds).toEqual([]);
    expect(glocken({ entscheidungen: [vomPlan({ wahl: "fahrt" })] }).lot,
      "une decision de route n'accorde aucun logement").toEqual([]);
  });

  it("④ un dossier SANS identifiant : le nom se resout par la liste des salaries, sinon rien n'est poste dans le vide", () => {
    const sansId = vomPlan({ mitarbeiterId: null });
    // LA FORME FAUTIVE, mesuree : `freigabeHinweis` adresse au nom.
    expect(PF.freigabeHinweis(sansId).an).toBe("ma:Sverre Morgental");
    // Resolu par l'unique homonyme de la liste.
    const r = glocken({ entscheidungen: [sansId],
      mitarbeiter: [{ id: "sverre-morgental", name: "Sverre Morgental" }, { id: "lea-horn", name: "Lea Horn" }] });
    expect(r.lot.map((n) => n.an)).toEqual(["ma:sverre-morgental"]);
    expect(r.ohneKonto).toEqual([]);
    // Introuvable : pas d'avis, et la chose est DITE.
    const r2 = glocken({ entscheidungen: [sansId], mitarbeiter: [{ id: "lea-horn", name: "Lea Horn" }] });
    expect(r2.lot).toEqual([]);
    expect(r2.sollIds).toEqual([]);
    expect(r2.ohneKonto).toEqual(["e-a15-1"]);
    // Deux homonymes : on ne devine pas.
    const r3 = glocken({ entscheidungen: [sansId], mitarbeiter: [
      { id: "m1", name: "Sverre Morgental" }, { id: "m2", name: "Sverre Morgental" }] });
    expect(r3.lot).toEqual([]);
    expect(r3.ohneKonto).toEqual(["e-a15-1"]);
  });
});

describe("A15 ② — le jeu reel : la cloche arrive chez le MA, et s'en va", () => {
  const tour = async (entscheidungen) => {
    const r = glocken({ entscheidungen });
    if (r.lot.length) await notificationsRepository.sendeAlle(r.lot);
    await notificationsRepository.raeumeAuf({ praefix: PF.UK_FREIGABE_PRAEFIX,
      typen: [PF.UK_FREIGABE_TYP], sollIds: r.sollIds });
    return r;
  };

  it("⑤ le MA concerne la voit — et lui seul : ni un collegue, ni le Unterkunft-Manager", async () => {
    await tour([vomPlan()]);
    const chezLui = await fuerMa("sverre-morgental");
    expect(chezLui).toHaveLength(1);
    expect(chezLui[0].titel).toBe("Unterkunft freigegeben");
    expect(await fuerMa("lea-horn")).toEqual([]);
    expect(await fuerDispo("unterkunft")).toEqual([]);
  });

  it("⑥ rejouer ne reecrit rien ; reprendre la decision retire l'avis dans le meme tour", async () => {
    await tour([vomPlan()]);
    const [avant] = await fuerMa("sverre-morgental");
    await tour([vomPlan()]);
    const [apres] = await fuerMa("sverre-morgental");
    expect(apres.created_at, "une reemission a l'identique garde sa date de naissance").toBe(avant.created_at);
    await tour([vomPlan({ zurueckgenommen: true })]);
    expect(await fuerMa("sverre-morgental"), "la decision reprise emporte sa cloche (§11.1)").toEqual([]);
  });
});

describe("A15 ② — le veilleur pose l'avis (motif de la maison)", () => {
  const SRC = readFileSync(WAECHTER, "utf8");
  const CODE = sansCommentaires(SRC);

  it("⑦ UnterkunftWaechter lit les dossiers sous la cle du MODULE", () => {
    // 14.11.2026 (UK-08, audit 08-B4) : la clé des décisions se lit UNE fois. Le veilleur
    // garde la clé du MODULE — UK_ENTSCHEIDUNG_ROH_QK vaut ["unterkunft", "entscheidung-roh"],
    // donc le même préfixe et la même invalidation — et tire sa liste par `select`.
    expect(CODE).toMatch(/queryKey:\s*UK_ENTSCHEIDUNG_ROH_QK/);
    expect(CODE).toMatch(/ukEntscheidungenAus/);
    expect(CODE).toMatch(/unterkunftEntscheidungRepository\.beides\(\)/);
    expect(UK_ENTSCHEIDUNG_ROH_QK[0], "la cle garde le prefixe du module").toBe("unterkunft");
  });

  it("⑧ il emet par `freigabeGlocken` et balaie sous SON prefixe, avec la liste de survie", () => {
    expect(CODE).toMatch(/freigabeGlocken\(/);
    expect(CODE).toMatch(/raeumeAuf\(\{\s*praefix:\s*UK_FREIGABE_PRAEFIX,\s*typen:\s*\[UK_FREIGABE_TYP\],\s*sollIds:/);
  });

  it("⑨ un tour qui n'a rien lu ne poste ni ne retire RIEN", () => {
    const bloc = CODE.slice(CODE.indexOf("freigabeGlocken("));
    const debut = CODE.lastIndexOf("useEffect(", CODE.indexOf("freigabeGlocken("));
    const effet = CODE.slice(debut, CODE.indexOf("freigabeGlocken(") + 1);
    expect(bloc.length, "l'appel est introuvable : ce cas ne mesure plus rien").toBeGreaterThan(20);
    // Une liste vide inventee sur une lecture absente se lirait « tout est
    // regle » et balaierait les avis de tous les salaries.
    expect(effet).toMatch(/qEnt\.isSuccess/);
  });

  it("⑩ le compte de la relecture : au moins UN veilleur emet `UK_FREIGABE_TYP` (il etait de 0)", () => {
    const fichiers = [];
    const parcours = (d) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (f === "__tests__" || f === "node_modules") continue;
        if (statSync(p).isDirectory()) parcours(p);
        else if (/Waechter\.jsx$/.test(f)) fichiers.push(p);
      }
    };
    parcours(join(RACINE, "src", "modules"));
    const emetteurs = fichiers.filter((p) => /UK_FREIGABE_PRAEFIX/.test(sansCommentaires(readFileSync(p, "utf8"))));
    expect(emetteurs.length).toBeGreaterThanOrEqual(1);
  });

  it("⑪ et il n'engage toujours RIEN (clause k322)", () => {
    expect(SRC).not.toMatch(/entscheidungFesthalten/);
  });
});
