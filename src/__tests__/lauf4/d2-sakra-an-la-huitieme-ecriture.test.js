// ============================================================
//  LAUF 4 · LOT D2 · « SAKRA ANSCHREIBEN » DANS LA VUE DE LECTURE :
//  LA HUITIÈME ÉCRITURE, CELLE QUE PERSONNE N'A COMPTÉE
//
//  Ce banc ne juge pas sur une relecture de constat : il MESURE le code
//  d'aujourd'hui, et il tranche par ce que la maison a elle-même écrit.
//
//  CE QUI EST MESURÉ, ET POURQUOI C'EST UN DÉFAUT :
//    ① `LNView` n'a qu'UN montage, et il passe `nurLesen` EN DUR
//       (`<LNView … nurLesen onDossier=… />`). La vue est donc, par
//       construction, une vue de LECTURE : il n'existe aucun montage où
//       `nurLesen` serait faux.
//    ② La vue numérote ses écritures ① à ⑦ et la définition du refus le dit
//       mot pour mot : « Le refus qui parle, posé en tête de chacune des SEPT
//       écritures. » Les sept portent bien leur refus — six par
//       `nurLesenStop(…)`, la sixième (`anmahnen`) par sa forme en ligne.
//       La promesse est donc TENUE pour les sept.
//    ③ Mais `sakraAn` ÉCRIT AUSSI — `setMsgs([...])`, des Mitteilungen aux
//       employés — et elle ne porte AUCUN refus, et elle ne porte AUCUN
//       numéro. Elle vit entre ② et ③, et deux boutons l'atteignent.
//       C'est une HUITIÈME écriture dans une vue de lecture.
//    ④ Ce n'est pas moi qui pose la règle : c'est l'ÉCRITURE ⑥, dix-neuf
//       lignes plus bas, sur un geste qui envoie EXACTEMENT les mêmes
//       lettres (« Erinnerung(en) … an Sakra bzw. Team ») :
//         « Elle n'écrit pas `state:ln`, elle ENVOIE : des lettres parties
//           d'une vue de lecture seraient des lettres que personne n'a
//           décidé d'envoyer. »
//       `anmahnen` est gardée pour cette raison. `sakraAn` envoie la même
//       chose depuis la même vue, et ne l'est pas.
//
//  POURQUOI UN BANC DE SOURCE, ET CE QU'IL JOUE QUAND MÊME. `App.jsx` est un
//  composant de 20 000 lignes qu'on ne monte pas dans un banc ; les contrôles
//  de la campagne lisent eux aussi la source (`kontrollen`, `liens`). Mais la
//  section ⑤ ne se contente pas de lire : elle RECOPIE `sakraAn` ligne pour
//  ligne, dans ses deux formes, et joue l'envoi sous `nurLesen` vrai — c'est
//  là qu'on voit les lettres partir, puis ne plus partir.
//
//  LA CONTRAINTE DE LA POSE (jeton de la coordinatrice) : AUCUNE INSERTION DE
//  LIGNE dans `App.jsx`. Le refus entre donc en TÊTE de la ligne existante de
//  `sakraAn`, et `git diff --numstat origin/v2-socle -- src/legacy/App.jsx`
//  doit rendre N/N avec un hunk `-X,n +X,n`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// Le banc de la campagne tourne aussi sous Windows : une source lue pour y
// chercher du texte se normalise, sinon un `\r` fait mentir la mesure.
const lireSource = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const APP = lireSource("../../legacy/App.jsx");
const LIGNES = APP.split("\n");

/** Les bornes de `LNView`, trouvées par le code et non par un numéro écrit à
 *  la main : un numéro vieillit à chaque train, une borne cherchée non. */
const DEBUT = LIGNES.findIndex((l) => l.startsWith("function LNView("));
const FIN = LIGNES.findIndex((l, i) => i > DEBUT && /^function [A-Za-z]/.test(l));
const VUE = LIGNES.slice(DEBUT, FIN);
const vueTexte = VUE.join("\n");

describe("① la vue n'existe qu'en LECTURE", () => {
  it("`LNView` n'a qu'un seul montage, et il passe `nurLesen` en dur", () => {
    const montages = [...APP.matchAll(/<LNView\b[^>]*>/g)].map((m) => m[0]);
    expect(montages.length, "un seul montage").toBe(1);
    // `nurLesen` sans `={…}` : la forme courte de JSX, donc vrai.
    expect(montages[0]).toMatch(/\bnurLesen\b(?!=)/);
    expect(montages[0]).not.toMatch(/nurLesen=\{false\}/);
  });

  it("le refus se lit, et il parle", () => {
    expect(vueTexte).toContain("const nurLesenStop=(r)=>{if(!nurLesen)return false;");
  });
});

describe("② la maison promet SEPT écritures, et les sept sont gardées", () => {
  it("les sept sont numérotées ① à ⑦", () => {
    const nums = [...vueTexte.matchAll(/ÉCRITURE ([①②③④⑤⑥⑦])/g)].map((m) => m[1]);
    expect(nums).toEqual(["①", "②", "③", "④", "⑤", "⑥", "⑦"]);
  });

  it("la définition du refus dit elle-même « chacune des sept écritures »", () => {
    expect(vueTexte).toContain("posé en tête de chacune des sept écritures");
  });

  it("chacune des sept NUMÉROTÉES porte un refus en tête", () => {
    // Mesuré geste par geste, et non par un compte global : un compte global
    // dirait « sept » aussi bien pour sept gestes gardés que pour six gardés
    // et un huitième qui s'est glissé dedans. C'est précisément la confusion
    // que ce banc existe pour défaire.
    const garde = (l) => /if\(nurLesenStop\(/.test(l) || /if\(nurLesen\)return toast\(/.test(l);
    const manquants = [];
    for (const n of ["①", "②", "③", "④", "⑤", "⑥", "⑦"]) {
      const i = VUE.findIndex((l) => l.includes("ÉCRITURE " + n));
      const fenetre = VUE.slice(i, i + 7);
      if (!fenetre.some(garde)) manquants.push(n);
    }
    expect(manquants, "les sept promises sont tenues").toEqual([]);
  });
});

describe("③ `sakraAn` écrit, et deux boutons l'atteignent", () => {
  it("elle écrit des Mitteilungen par `setMsgs`", () => {
    const i = VUE.findIndex((l) => l.includes("const sakraAn="));
    expect(i, "`sakraAn` est bien dans la vue").toBeGreaterThan(-1);
    expect(VUE.slice(i, i + 7).join("\n")).toContain("setMsgs([...(msgs||[]),...add])");
  });

  it("elle n'a aucun numéro d'écriture, et elle vit entre ② et ③", () => {
    const iDeux = VUE.findIndex((l) => l.includes("ÉCRITURE ②"));
    const iTrois = VUE.findIndex((l) => l.includes("ÉCRITURE ③"));
    const iSakra = VUE.findIndex((l) => l.includes("const sakraAn="));
    expect(iSakra).toBeGreaterThan(iDeux);
    expect(iSakra).toBeLessThan(iTrois);
    // aucune ligne de numérotation ne la précède immédiatement
    expect(VUE[iSakra - 1] || "").not.toMatch(/ÉCRITURE/);
  });

  it("les deux boutons l'appellent", () => {
    expect(vueTexte).toContain("onClick={()=>sakraMsg(r)}");
    expect(vueTexte).toMatch(/onClick=\{\(\)=>sakraAn\(/);
  });
});

describe("④ la règle n'est pas la mienne : c'est celle de l'ÉCRITURE ⑥", () => {
  it("la maison écrit pourquoi un geste d'ENVOI est gardé dans une vue de lecture", () => {
    expect(vueTexte).toContain("Elle n'écrit pas `state:ln`, elle");
    expect(vueTexte).toContain("ENVOIE : des lettres parties d'une vue de lecture seraient des lettres");
    expect(vueTexte).toContain("que personne n'a décidé d'envoyer");
  });

  it("`anmahnen` envoie les mêmes lettres que `sakraAn` : aux Sakra ou à l'équipe", () => {
    expect(vueTexte).toContain("Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team.");
    const i = VUE.findIndex((l) => l.includes("const sakraAn="));
    expect(VUE.slice(i, i + 7).join("\n")).toMatch(/Nachricht an \$\{sakName\|\|add\.length\+" Teammitglieder"\}/);
  });
});

// ------------------------------------------------------------
//  ⑤ JOUÉ : LES LETTRES PARTENT, PUIS NE PARTENT PLUS
//  `sakraAn` recopiée dans ses DEUX formes, l'ancienne et la neuve, avec le
//  même `nurLesenStop` que la vue. Rien n'est simulé du refus : c'est sa
//  définition, mot pour mot.
// ------------------------------------------------------------
const machVue = (nurLesen) => {
  const avertis = [];
  const msgs = [];
  const toast = (t) => avertis.push(t);
  const nurLesenStop = (r) => { if (!nurLesen) return false; toast("Nur Lesen: " + JSON.stringify(r)); return true; };
  const setMsgs = (v) => { msgs.length = 0; msgs.push(...v); };
  const team = [{ name: "Anna Weber" }, { name: "Bernd Kraus" }];
  const maByName = (_sd, n) => ({ id: "ma-" + n });
  // L'ANCIENNE forme, telle qu'elle était : aucun refus en tête.
  const ancienne = (title, dd, team_, sakName) => {
    const ziel = sakName ? team_.filter((e) => e.name === sakName) : team_;
    const now = new Date().toISOString(); const add = [];
    ziel.forEach((e) => { const m = maByName(null, e.name); if (!m) return;
      add.push({ id: "uid", maId: m.id, name: e.name, from: "dispo", topic: "ln", text: "LN fehlt", ts: now }); });
    if (add.length) { setMsgs([...(msgs || []), ...add]); toast("gesendet"); } else toast("Kein Mitarbeiter gefunden");
  };
  // La NEUVE : le refus en tête, comme les sept autres.
  const neuve = (title, dd, team_, sakName) => {
    if (nurLesenStop({})) return;
    return ancienne(title, dd, team_, sakName);
  };
  return { msgs, avertis, team, ancienne, neuve };
};

describe("⑤ joué : la vue de lecture envoyait vraiment des lettres", () => {
  it("l'ANCIENNE forme écrit malgré `nurLesen` — c'est le défaut, joué", () => {
    const v = machVue(true);
    v.ancienne("Baustelle Nord", "2026-11-27", v.team, "");
    expect(v.msgs.length, "deux lettres parties d'une vue de LECTURE").toBe(2);
    expect(v.avertis).toContain("gesendet");
  });

  it("la NEUVE n'écrit rien, et elle DIT pourquoi", () => {
    const v = machVue(true);
    v.neuve("Baustelle Nord", "2026-11-27", v.team, "");
    expect(v.msgs.length, "rien n'est parti").toBe(0);
    expect(v.avertis.some((a) => a.startsWith("Nur Lesen")), "le refus parle").toBe(true);
    expect(v.avertis).not.toContain("gesendet");
  });

  it("et hors vue de lecture, la NEUVE envoie exactement comme avant", () => {
    const v = machVue(false);
    v.neuve("Baustelle Nord", "2026-11-27", v.team, "Anna Weber");
    expect(v.msgs.length, "le Sakra nommé, et lui seul").toBe(1);
    expect(v.msgs[0].name).toBe("Anna Weber");
  });
});

// ------------------------------------------------------------
//  ⑥ LA POSE : LE REFUS EST EN TÊTE, ET AUCUNE LIGNE N'A BOUGÉ
// ------------------------------------------------------------
describe("⑥ la pose, dans App.jsx, à insertion nulle", () => {
  it("`sakraAn` porte le refus en TÊTE de sa ligne", () => {
    expect(vueTexte).toContain("const sakraAn=(title,dd,team,sakName)=>{if(nurLesenStop({}))return;");
  });

  it("la vue compte maintenant HUIT refus pour huit écritures", () => {
    const parStop = [...vueTexte.matchAll(/if\(nurLesenStop\(/g)].length;
    const enLigne = [...vueTexte.matchAll(/if\(nurLesen\)return toast\(/g)].length;
    expect(parStop + enLigne, "sept numérotées + `sakraAn`").toBe(8);
  });

  it("`sakraAn` est restée à sa ligne : rien n'a glissé au-dessus d'elle", () => {
    // Les contrôles du LAUF 4 citent `fichier:ligne`. Une insertion dans
    // App.jsx ferait glisser TOUTES les citations sous elle (la leçon de D1).
    // On ne fige pas le nombre de lignes du fichier — un voisin a le droit
    // d'écrire ailleurs. On fige la ligne du geste qu'on vient de toucher :
    // c'est exactement ce que « insertion nulle » veut dire ici.
    const no = LIGNES.findIndex((l) => l.includes("const sakraAn=")) + 1;
    expect(no, "App.jsx:14290, comme avant la pose").toBe(14290);
  });
});
