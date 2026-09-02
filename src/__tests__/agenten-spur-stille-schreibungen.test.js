// ============================================================
//  SPUR · LES ECRITURES SILENCIEUSES — la regle n°158 balayee sur les
//  VINGT-TROIS repositories, et non plus sur deux.
//
//  CE QUI L'A FAIT NAITRE. Le banc n°158 (src/__tests__/n158-kein-akt-ohne-
//  spur.test.js, clause ⑦) monte une garde reelle : « aucune nouvelle
//  ecriture muette ne s'ajoute ». Mesure ici : cette garde ne lit QUE deux
//  fichiers — modules/material/repository.js et modules/verwaltung/
//  repository.js. Les vingt-et-un autres repositories ecrivent sans temoin.
//  L'en-tete de lib/verlauf.js l'avait dit mot pour mot : « vingt Verlauf
//  ecrits a la main, c'est vingt occasions d'en oublier un ».
//
//  CE QUI EST MESURE ICI, jamais suppose. Le meme detecteur que le n°158
//  (une methode `async nom(` du backend kv qui appelle sSet sans appeler
//  logEreignis), applique a TOUS les repository.js du dossier modules/. On
//  ne juge pas l'intention : on lit le texte de la source, fonction par
//  fonction, et on nomme celles qui detruisent ou qui decident.
//
//  Aucun reseau, aucune ecriture : ce banc ne fait que LIRE des fichiers.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MODULE_DIR = fileURLToPath(new URL("../modules/", import.meta.url));
const NETT = (txt) => txt.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** Les methodes du backend kv qui ECRIVENT (sSet) sans laisser de trace.
 *  Detecteur identique a celui du banc n°158, clause ⑦. */
function schreibtOhneSpur(src) {
  const re = /^ {2}async ([A-Za-z0-9_]+)\(/gm;
  const marks = []; let m;
  while ((m = re.exec(src))) marks.push({ name: m[1], start: m.index });
  const out = [];
  for (let i = 0; i < marks.length; i++) {
    const body = src.slice(marks[i].start, i + 1 < marks.length ? marks[i + 1].start : src.length);
    if (/\bsSet\(/.test(body) && !/logEreignis\(|spure\(/.test(body)) out.push(marks[i].name);
  }
  return [...new Set(out)];
}

/** { modul: [methodes muettes] } sur TOUT le dossier modules/. */
function balayen() {
  const raus = {};
  for (const mod of readdirSync(MODULE_DIR)) {
    let src;
    try { src = NETT(readFileSync(`${MODULE_DIR}${mod}/repository.js`, "utf8")); } catch { continue; }
    const stumm = schreibtOhneSpur(src);
    if (stumm.length) raus[mod] = stumm;
  }
  return raus;
}

const STUMM = balayen();
const platt = () => Object.entries(STUMM).flatMap(([mod, fns]) => fns.map((f) => `${mod}.${f}`));

// ------------------------------------------------------------
//  Le detecteur d'abord : un banc qui ne mesure rien ne prouve rien.
// ------------------------------------------------------------
describe("SPUR · le balayage lui-meme", () => {
  it("SAIN — le detecteur voit les repositories et retrouve la dette deja NOMMEE par le n°158", () => {
    expect(Object.keys(STUMM).length, "aucun repository lu — le detecteur est casse").toBeGreaterThan(5);
    // Ces deux-la sont la dette declaree du 15.08 : le detecteur les retrouve.
    expect(STUMM.material || [], "material.bewegungBuchen est la dette connue du n°158")
      .toContain("bewegungBuchen");
    expect(STUMM.verwaltung || [], "verwaltung.urlaubSpeichern est la dette connue du n°158")
      .toContain("urlaubSpeichern");
  });

  it("SAIN — quatre modules ecrivent TOUT au Verlauf : aucune ecriture muette chez eux", () => {
    for (const mod of ["einsatzsteuerung", "fahrgemeinschaft", "projekte", "unterkunft"])
      expect(STUMM[mod], `${mod} a perdu une trace`).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES — ce qui DETRUIT sans temoin.
// ------------------------------------------------------------
describe("SPUR · A10 — une suppression sans proces verbal", () => {
  it.fails("DEFAUT — des SUPPRESSIONS effacent des donnees sans une ligne au Verlauf", () => {
    const detruit = platt().filter((n) =>
      /(loeschen|entfernen|leeren|zuruecknehmen|zurueckziehen|storn)/i.test(n.split(".")[1]));
    // Le cahier §1 : « chaque operation doit apparaitre dans un Verlauf
    // clair ». Une suppression est l'operation qu'on relit le plus tard,
    // quand plus personne ne se souvient. Elles sont muettes.
    expect(detruit, `suppressions muettes : ${detruit.join(", ")}`).toEqual([]);
  });

  it.fails("DEFAUT — fuhrpark.loeschen detruit SEPT collections liees au vehicule sans trace ni inventaire", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}fuhrpark/repository.js`, "utf8"));
    const corps = SRC.slice(SRC.indexOf("  async loeschen(id) {"));
    const bis = corps.slice(0, corps.indexOf("\n  },") + 4);
    // Ce que la fonction emporte : zuordnungen, ereignisse, kfzKosten,
    // versicherungen, dokumente, protokolle — et le vehicule.
    for (const feld of ["zuordnungen", "ereignisse", "kfzKosten", "versicherungen", "dokumente", "protokolle"])
      expect(bis, `la cascade emporte ${feld}`).toContain(feld);
    // n°129 : « la suppression nomme son objet ». Ici, rien n'est nomme.
    expect(bis, "fuhrpark.loeschen n'ecrit aucune entree de Verlauf").toContain("logEreignis");
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE — ce qui DECIDE sans temoin.
// ------------------------------------------------------------
describe("SPUR · A13 — une decision sans temoin", () => {
  it.fails("DEFAUT — des DECISIONS (fermer un mois, trancher une faute, arreter un modele de couts) sont muettes", () => {
    const entscheidet = platt().filter((n) =>
      /(entscheiden|schliessen|oeffnen|pruefen|freigeb|freischalt|ablehn|bestaetig|status|setzen|Setzen)/i
        .test(n.split(".")[1]));
    expect(entscheidet, `decisions muettes : ${entscheidet.join(", ")}`).toEqual([]);
  });

  it.fails("DEFAUT — abschluss tient un journal PRIVE : fermer un mois n'atteint jamais le Verlauf de la maison", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}abschluss/repository.js`, "utf8"));
    // Le module range bien un historique — mais DANS son propre
    // enregistrement (`verlauf: [...]`), invisible pour l'ecran Verlauf
    // dont le titre annonce « Jede Entscheidung der App steht hier ».
    expect(SRC, "abschluss tient bien un historique local").toContain("verlauf: [");
    expect(SRC, "…mais il n'appelle jamais le journal universel").toContain("logEreignis");
  });

  it.fails("DEFAUT — notation.schuldEntscheiden declare un homme fautif et note son malus sans une ligne au Verlauf", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}notation/repository.js`, "utf8"));
    const start = SRC.indexOf("  async schuldEntscheiden(");
    const corps = SRC.slice(start, SRC.indexOf("\n  },", start) + 4);
    expect(corps, "la decision touche la note du salarie").toContain("bewertungEreignisse");
    expect(corps, "…et ne laisse aucune trace universelle").toContain("logEreignis");
  });
});

// ------------------------------------------------------------
//  LA GARDE ELLE-MEME — pourquoi cela a pu durer.
// ------------------------------------------------------------
describe("SPUR · la garde du n°158 et son perimetre", () => {
  it("SAIN — la garde du n°158 existe et nomme sa dette au lieu de l'arrondir", () => {
    const G = readFileSync(new URL("./n158-kein-akt-ohne-spur.test.js", import.meta.url), "utf8");
    expect(G).toContain("BEKANNT_MATERIAL");
    expect(G).toContain("BEKANNT_VERWALTUNG");
  });

  it.fails("DEFAUT — la garde ne surveille que DEUX repositories : les autres peuvent devenir muets sans que rien ne rougisse", () => {
    const G = readFileSync(new URL("./n158-kein-akt-ohne-spur.test.js", import.meta.url), "utf8");
    const unbewacht = Object.keys(STUMM).filter((mod) => !G.includes(`modules/${mod}/repository.js`));
    expect(unbewacht, `repositories muets et non surveilles : ${unbewacht.join(", ")}`).toEqual([]);
  });
});
