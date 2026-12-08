// ============================================================
//  X04 · LES DEUX DERNIERS CHEMINS DE LA COQUE
//
//  ABW-X04-LOHNMONAT-LO-SETZEN a été corrigé à la cause en huit gestes, puis
//  recensé chemin par chemin : « chercher TOUS les chemins qui appellent
//  `updateWeek` pour un jour d'un mois clos sans consulter la clôture
//  centrale ». Quatre restaient. Deux n'étaient pas des écarts (voir le fix) ;
//  les deux que ce banc tient écrivent bel et bien.
//
//  ── ① LE TAUSCH DE LA DISPOSITION (App.jsx, `tauschAnwenden`) ──
//  Un échange accepté écrit DEUX fois : la confirmation (porte
//  `bestaetigungRepository.antwort`) puis le plan (`updateWeek` →
//  `tauschImPlan`). Aucune des deux ne demandait le mois. La garde se pose
//  donc AVANT LA PREMIÈRE — sinon la confirmation reste et le plan ne suit
//  pas : un homme marqué « bestätigt » sur une Schicht qu'il n'a pas reprise.
//
//  ── ② LA MARQUE RE DES FINANCES (App.jsx, `reSync`) ──
//  Le même acte de facturation écrit deux choses sur un Kasten :
//  `propagateNr` pose le numéro, `reSync` recalcule le drapeau RE des jours.
//  `propagateNr` ÉCARTE les semaines décomptées (`abschluss[w.tag]
//  .abgerechnet`) ; `reSync` ne demandait rien. Deux écritures d'UN acte,
//  deux verrous différents — « une garde qui surveille un nom se contourne »,
//  la famille même de ce lot. La correction ne pose AUCUNE règle nouvelle :
//  elle fait lire à `reSync` le verrou que sa sœur lit déjà.
//
//  Les fenêtres de ce banc sont des appariements d'accolades, jamais des
//  `slice(i, i+900)` (chantier des fenêtres, 17.10) — et l'on franchit la
//  parenthèse de la signature avant de chercher le corps (la septième forme
//  de la faute, trouvée le 22.10 dans mon propre banc A16).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/legacy/App.jsx", "utf8");

/** Le corps d'une fonction ou d'une flèche nommée, de son `=>{` ou de sa
 *  signature jusqu'à l'accolade qui la referme. */
function corps(decl) {
  const i = SRC.indexOf(decl);
  if (i < 0) return null;
  const debut = SRC.indexOf("{", i + decl.length - 1);
  let p = 0;
  for (let j = debut; j < SRC.length; j++) {
    if (SRC[j] === "{") p++;
    else if (SRC[j] === "}") { p--; if (!p) return SRC.slice(i, j + 1); }
  }
  return null;
}

describe("X04 · le Tausch de la Disposition demande le mois AVANT d écrire", () => {
  const K = corps("const tauschAnwenden=async(a)=>{");

  it("① la fonction est bien celle qui écrit les deux fois", () => {
    expect(K, "tauschAnwenden introuvable").toBeTruthy();
    expect(K).toContain("bestaetigungRepository.antwort(");
    expect(K).toContain("tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId})");   // M3 dispo-verw-fix-1208 (08.12, constat 4) : l'écriture réelle passe le 4e argument
  });

  it("② elle demande la clôture centrale à l autorité unique de la maison", () => {
    expect(K).toMatch(/await zentralerMonatsStopp\(/);
    // jamais une seconde lecture de la clôture : `zentralerMonatsStopp` passe
    // par `ersterGesperrterMonat`, et c est le seul juge du fait.
    expect(K, "aucune lecture directe du magasin de clôture ici")
      .not.toMatch(/abschlussRepository\.istGeschlossen/);
  });

  it("③ la question est posée AVANT la première écriture", () => {
    const garde = K.indexOf("zentralerMonatsStopp(");
    const conf = K.indexOf("bestaetigungRepository.antwort(");
    const plan = K.indexOf("tauschImPlan(");
    expect(garde).toBeGreaterThan(0);
    expect(garde, "la garde doit précéder l écriture de la confirmation").toBeLessThan(conf);
    expect(garde, "et a fortiori celle du plan").toBeLessThan(plan);
  });

  it("④ le refus est une levée, comme les trois autres refus de cette fonction", () => {
    // `tauschAnwenden` refuse en levant (son appelant montre le message) :
    // un `return` muet ici serait la doctrine B que cette campagne poursuit.
    expect(K).toMatch(/if\(\s*stopp[A-Za-z]*\s*\)\s*throw new Error\(\s*stopp[A-Za-z]*\s*\)/);
  });

  it("⑤ le mois se lit DANS LE PLAN, jamais dans un champ de l objet reçu", () => {
    const g = K.slice(0, K.indexOf("zentralerMonatsStopp("));
    // la semaine est celle que `data.weeks` porte (l index `i` déjà résolu
    // plus haut par `findIndex`), et le jour est celui de la référence.
    expect(g).toMatch(/data\.weeks\[i\]/);
    expect(g).toMatch(/dayDate\(/);
    expect(g).toMatch(/monthKey\(/);
    expect(g, "aucun champ `datum`/`dateIso` de l objet reçu ne sert de garde")
      .not.toMatch(/a\.datum|a\.dateIso|r\.datum|r\.dateIso/);
  });
});

describe("X04 · la marque RE lit le verrou de sa sœur", () => {
  const RE = corps("const reSync=(r,quellen)=>{");
  const PROP = corps("const propagateNr=(nrv,anr,von,bis,titel,opt)=>{");

  it("⑥ les deux écritures du même acte sont bien là", () => {
    expect(RE, "reSync introuvable").toBeTruthy();
    expect(PROP, "propagateNr introuvable").toBeTruthy();
    expect(PROP).toMatch(/w\.blocks\[bi\]\.rechnr=clean\(nrv\)/);
    expect(RE).toMatch(/D\.re=/);
  });

  it("⑦ reSync demande le MÊME verrou que propagateNr, au mot près", () => {
    const motif = /abschluss\s*&&\s*abschluss\[w0\.tag\]\s*&&\s*abschluss\[w0\.tag\]\.abgerechnet/;
    expect(PROP, "le verrou de référence a changé de forme — relire les deux")
      .toMatch(motif);
    expect(RE, "reSync doit lire le verrou de sa sœur, pas un autre").toMatch(motif);
  });

  it("⑧ et il le demande AVANT d écrire", () => {
    const garde = RE.search(/abschluss\[w0\.tag\]/);
    const ecrit = RE.indexOf("updateWeek(r.wi");
    expect(garde).toBeGreaterThan(0);
    expect(garde).toBeLessThan(ecrit);
  });

  it("⑨ exécuté : une semaine décomptée ne bouge plus, une semaine ouverte oui", () => {
    // Le corps est joué avec des doubles : rien de React, rien du magasin.
    const faire = (abschluss) => {
      const ecrits = [];
      const data = { weeks: [{ tag: "2026-W43", monday: "2026-10-19" }] };
      const updateWeek = (wi, fn) => {
        const w = { blocks: [{ days: [{ re: "" }, { re: "" }, { re: "" }, { re: "" },
          { re: "" }, { re: "" }, { re: "" }] }] };
        fn(w);
        ecrits.push(w.blocks[0].days.map((d) => d.re).join(""));
      };
      const reTageDesBlocks = () => [1, 2];
      const isX = (v) => String(v || "").toUpperCase() === "X";
      const fn = new Function("data", "abschluss", "updateWeek", "reTageDesBlocks", "isX",
        `${RE}; return reSync;`)(data, abschluss, updateWeek, reTageDesBlocks, isX);
      fn({ wi: 0, bi: 0 }, []);
      return ecrits;
    };
    // semaine décomptée : AUCUN appel à updateWeek.
    expect(faire({ "2026-W43": { abgerechnet: true } })).toEqual([]);
    // semaine ouverte, et semaine sans entrée du tout : le recalcul a lieu.
    expect(faire({ "2026-W43": { abgerechnet: false } })).toEqual(["XX     ".replace(/ /g, "")]);
    expect(faire({})).toEqual(["XX"]);
  });

  it("⑩ on ne refuse JAMAIS sur une ignorance", () => {
    // ni `abschluss` absent, ni semaine introuvable ne ferment le recalcul :
    // seul un `abgerechnet` vrai le ferme.
    expect(RE).not.toMatch(/if\(!w0\)return/);
  });
});
