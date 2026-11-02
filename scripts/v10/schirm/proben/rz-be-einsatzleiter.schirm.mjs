// ============================================================
//  BLOC BE · einsatzleiter — la recette qui joue les 44 fonctions du document.
//
//  ECRITE PAR scripts/v10/kampagne/be-montieren.mjs. Ne pas la modifier a
//  la main : elle se regenere. Les gestes vivent dans les lots
//  scripts/v10/schirm/proben/be/einsatzleiter-*.mjs.
//
//  Le lanceur la joue par be-lauf.mjs : un seul profil Chrome, une seule
//  session, toutes les fonctions du profil a la suite. Chaque verdict porte
//  l ANCRE de la fonction jouee (gesteErgebnis, sixieme argument) : c est
//  par elle que le registre des 191 pages colore sa ligne, par identite et
//  non par un rapprochement de mots.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang, sitzungNachholen } from "./_vt2609-gemeinsam.mjs";
import * as M1 from "./be/einsatzleiter-1.mjs";
import * as M2 from "./be/einsatzleiter-2.mjs";
import * as M3 from "./be/einsatzleiter-3.mjs";
import * as M4 from "./be/einsatzleiter-4.mjs";
import * as M5 from "./be/einsatzleiter-5.mjs";

const GESTE = Object.assign({}, M1.GESTE, M2.GESTE, M3.GESTE, M4.GESTE, M5.GESTE);
// Les SEMOIRS des lots (table SAAT, facultative) : des gestes qui ne prouvent
// aucune fonction du document ; be-lauf les joue par `--saat <nom>` et les
// inscrit dans SAAT-BE-<profil>.jsonl, jamais dans BEWEIS ni dans les 469.
const SAAT = Object.assign({}, M1.SAAT || {}, M2.SAAT || {}, M3.SAAT || {}, M4.SAAT || {}, M5.SAAT || {});

export const probe = {
  nom: "rz-be-einsatzleiter",
  braucht: "sitzung",
  origine: "VT2609 · bloc BE (BE-PLAN.json, profil einsatzleiter)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!(await anfang(page, o))) {
      // 17.09.2026 — le motif de anfang() se rend avec le BLOCKED : un
      // formulaire de connexion est une session perdue, « aucune barre de
      // travail en 60s » est une app qui ne s est pas posee (memoire).
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente — " + (anfang.letzterGrund || "motif non rendu par anfang()"));
      return;
    }
    o.mesure("bloc-be", { profil: "einsatzleiter", gefragt: gesten.length, bekannt: Object.keys(GESTE).length });
    for (const g of gesten) {
      const anker = (g.params && g.params.anker) || (g.be || [])[0] || "";
      const f = GESTE[anker] || SAAT[anker];
      if (typeof f !== "function") {
        gesteErgebnis(o, g, "BLOCKED", null, `aucune recette pour l'ancre ${anker} : le lot qui la porte n'est pas ecrit`);
        continue;
      }
      // 24.09.2026 — LA SESSION PERDUE AU MILIEU DU LOT (tour 5, master : 26
      // ancres jouees sur le formulaire de connexion apres un rechargement,
      // chacune ecrivant « entree absente du groupe »). anfang() ne passe
      // qu une fois : avant CHAQUE ancre, le formulaire a l ecran se releve
      // par la seconde chance d anfang (_vt2609-gemeinsam.mjs), et une
      // releve ratee rend BLOCKED en nommant la session, jamais le menu.
      const wach = await sitzungNachholen(page, o, { wo: anker });
      if (wach.noetig && !wach.lebt) {
        gesteErgebnis(o, g, "BLOCKED", { sitzung: wach }, `session perdue avant cette fonction (formulaire de connexion a l ecran) et non relevee : ${wach.grund}`);
        continue;
      }
      try {
        const r = (await f(page, o, g)) || {};
        let lu = r.lu === undefined ? null : r.lu;
        if (wach.noetig && lu && typeof lu === "object" && !Array.isArray(lu)) {
          lu = { ...lu, sitzung_nachgeholt: { vor: anker, s: wach.s, anzahl: wach.anzahl, vorher: wach.vorher } };
        }
        gesteErgebnis(o, g, r.statut || "FAIL", lu, r.grund || (r.statut ? "" : "la recette de l'ancre n'a rendu aucun statut"));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 220));
      }
      await warten(150);
    }
  },
};
