//  S092-9 (ordonne par la coordination le 16.10.2026) — UN OUBLI D'ETAT
//  N'ETEINT QUE CE QU'IL A ALLUME.
//
//  Trouve en repondant a la question de L02 : « as-tu ajoute un oubli d'etat
//  parce qu'un endroit VOISIN le faisait ? Si oui, verifie que rien n'a ECRIT
//  cet etat juste avant ton oubli. » Chez moi : oui, et oui.
//
//  LE DEFAUT. `AssistentFrage.jsx` faisait, dans les rappels de la voix,
//  `setSpricht(null)` SANS CONDITION — et la ligne juste en dessous ecrit
//  `setSpricht(eintrag.id)`. Or `vorlesen` appelle `cancel()` en entrant : lire
//  B pendant que A parle fait tomber A, et le moteur livre l'`onend` de A de
//  facon ASYNCHRONE, donc APRES l'ecriture de `setSpricht(B.id)`. Le
//  gestionnaire de A, qui ne connait que A, eteignait l'indicateur de B. La
//  voix de B parlait et l'ecran affichait « ne parle pas ».
//
//  L'ASYMETRIE QUI L'A CAUSE, et c'est elle que ce banc tient : S092-7 a pose
//  la garde sur `onerror` (il ignore `interrupted` et `canceled`, les deux
//  codes qu'un `cancel()` provoque) et S092-8 a ajoute `onend` SANS la garde
//  equivalente — dans le meme commit. La garde que je savais ecrire d'un cote,
//  je ne l'ai pas ecrite de l'autre.
//
//  CE BANC MESURE, il ne raisonne pas : `vorlesen` prend `w` en parametre
//  injectable, donc le moteur de parole se simule sans jsdom (la maison n'en a
//  pas) et sans toucher a `globalThis`.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { vorlesen } from "../../../modules/assistent/stimme.js";

//  Un faux moteur de parole. `cancel()` imite ce que fait un navigateur : il
//  fait tomber l'enonce courant, ce qui declenche SES gestionnaires. On garde
//  la main sur le moment de la livraison pour pouvoir reproduire l'ordre reel
//  — l'ecran ecrit d'abord, le moteur livre ensuite.
const moteur = () => {
  let courant = null;
  const enAttente = [];
  const w = {
    speechSynthesis: {
      speak(u) { courant = u; },
      cancel() {
        const u = courant;
        courant = null;
        //  Le navigateur ne livre pas ici : il met en file.
        if (u) enAttente.push(u);
      },
      getVoices: () => [],
      speaking: false, paused: false, pending: false,
    },
    SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
  };
  return {
    w,
    //  La livraison asynchrone, declenchee quand on veut.
    livrerFin() { for (const u of enAttente.splice(0)) if (u.onend) u.onend(); },
    livrerAnnulation() { for (const u of enAttente.splice(0)) if (u.onerror) u.onerror({ error: "canceled" }); },
  };
};

//  `useState` en miniature : il accepte une VALEUR ou une fonction de mise a
//  jour, comme celui de React. C'est tout ce dont la garde a besoin.
const etat = (depart) => {
  let v = depart;
  return { lire: () => v, ecrire: (x) => { v = typeof x === "function" ? x(v) : x; } };
};

const A = { id: "a-1" }, B = { id: "b-2" };

//  La garde telle que l'ecran la pose : chaque lecture n'eteint que SON entree.
const lireAvecGarde = (m, s, eintrag) => {
  const nurMeines = () => s.ecrire((p) => (p === eintrag.id ? null : p));
  const ok = vorlesen("un texte lisible", { w: m.w, onEnde: nurMeines, onFehler: nurMeines });
  s.ecrire(ok ? eintrag.id : null);
};

//  La meme chose SANS la garde — le code d'avant, pour montrer ce qu'il faisait.
const lireSansGarde = (m, s, eintrag) => {
  const ok = vorlesen("un texte lisible", { w: m.w, onEnde: () => s.ecrire(null), onFehler: () => s.ecrire(null) });
  s.ecrire(ok ? eintrag.id : null);
};

describe("S092-9 — l'oubli d'etat de la voix n'eteint que sa propre lecture", () => {
  it("MESURE DU MECANISME : un enonce annule livre bien son `onend`", () => {
    const m = moteur();
    const vus = [];
    vorlesen("texte A", { w: m.w, onEnde: () => vus.push("onEnde(A)") });
    vorlesen("texte B", { w: m.w, onEnde: () => vus.push("onEnde(B)") });
    //  Rien n'est encore livre : le navigateur a mis A en file.
    expect(vus, "la livraison n'est pas synchrone").toEqual([]);
    m.livrerFin();
    //  C'est le gestionnaire de A qui parle, alors que c'est B qui est en voix.
    expect(vus, "l'enonce annule livre son onend").toEqual(["onEnde(A)"]);
  });

  it("et son `onerror` « canceled », lui, est DEJA garde par S092-7", () => {
    const m = moteur();
    const vus = [];
    vorlesen("texte A", { w: m.w, onFehler: (g) => vus.push("onFehler(A):" + g) });
    vorlesen("texte B", { w: m.w, onFehler: (g) => vus.push("onFehler(B):" + g) });
    m.livrerAnnulation();
    expect(vus, "un refus d'annulation n'est pas une erreur a montrer").toEqual([]);
  });

  it("LE DEFAUT, sur le code d'avant : l'indicateur de B tombe pendant que B parle", () => {
    const m = moteur();
    const s = etat(null);
    lireSansGarde(m, s, A);
    expect(s.lire()).toBe(A.id);
    lireSansGarde(m, s, B);
    expect(s.lire(), "B vient d'etre ecrit").toBe(B.id);
    m.livrerFin();                       // l'`onend` perime de A arrive
    expect(s.lire(), "le code d'avant eteignait l'indicateur de B").toBe(null);
  });

  it("AVEC LA GARDE : le gestionnaire perime de A laisse B allume", () => {
    const m = moteur();
    const s = etat(null);
    lireAvecGarde(m, s, A);
    expect(s.lire()).toBe(A.id);
    lireAvecGarde(m, s, B);
    expect(s.lire()).toBe(B.id);
    m.livrerFin();
    expect(s.lire(), "un gestionnaire perime n'eteint pas la lecture du suivant").toBe(B.id);
  });

  it("et la garde n'empeche PAS la fin normale d'eteindre sa propre lecture", () => {
    const m = moteur();
    const s = etat(null);
    lireAvecGarde(m, s, A);
    expect(s.lire()).toBe(A.id);
    //  A s'acheve d'elle-meme : son `onend` arrive alors que A est encore
    //  l'entree en voix. L'indicateur DOIT tomber, sinon le bouton « arreter »
    //  reste sur une voix qui s'est tue — c'est le defaut S092-8 d'origine.
    m.w.speechSynthesis.cancel();        // le moteur met l'enonce de A en file
    m.livrerFin();
    expect(s.lire(), "la fin naturelle eteint bien SA lecture").toBe(null);
  });

  //  L'ECRAN POSE-T-IL LA GARDE ? Les composants de la maison se rendent par
  //  `renderToStaticMarkup`, qui ne garde aucun etat entre deux rendus : le
  //  comportement ci-dessus ne peut donc pas etre prouve a travers React ici.
  //  On confronte alors la SOURCE, idiome de la maison, pour que le banc tombe
  //  si quelqu'un remet un oubli sans condition.
  it("l'ecran passe une fonction de mise a jour gardee, jamais un `null` nu", () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), "src/modules/assistent/components/AssistentFrage.jsx"), "utf8");
    const bloc = src.slice(src.indexOf("const lesen = (eintrag)"), src.indexOf("const diktatStarten"));
    expect(bloc, "le bloc de lecture n'a pas ete trouve").toBeTruthy();
    //  La garde est posee, et elle se branche sur l'identite de l'entree.
    expect(bloc).toMatch(/setSpricht\(\(p\)\s*=>\s*\(p === eintrag\.id \? null : p\)\)/);
    //  Et aucun rappel de la voix ne rend plus un `null` nu.
    expect(bloc).not.toMatch(/onEnde:\s*\(\)\s*=>\s*setSpricht\(null\)/);
    expect(bloc).not.toMatch(/onFehler:\s*\(grund\)\s*=>\s*\{[^}]*setSpricht\(null\)/);
  });
});
