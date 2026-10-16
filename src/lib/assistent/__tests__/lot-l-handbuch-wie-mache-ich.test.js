// ============================================================
//  LOT L · 02.10.2026 — « WIE MACHE ICH … ? », RÉPONDU DEPUIS LES MANUELS.
//
//  Ordre de la fenêtre intégratrice (clause 340) : « répond depuis les
//  manuels de la maison (docs/handbuch/), avec le nom du manuel et de la
//  section : l'assistant cite, il n'invente pas une marche à suivre. Un index
//  construit des manuels, cherché par mots, dans les six langues. »
//
//  DEUX ÉTAGES.
//   · UNIT  — le repli des mots partagé avec le constructeur de l'index, le
//             pont des langues, les trois poids de la recherche, le refus de
//             répondre « au plus proche », les phrases, la porte.
//   · KETTE — six questions, une par langue de la maison, de la question au
//             texte que l'assistant prononce.
//
//  CE QUE CE BANC GARDE AVANT TOUT : que l'assistant CITE et n'invente pas.
//  Aucune phrase rendue ne doit contenir de marche à suivre ; elles nomment
//  un manuel et une section, et rien d'autre.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  handbuchSuche, handbuchSaetze, handbuchGeste, handbuchName,
  frageWoerter, SPRACHBRUECKE,
} from "../handbuch.js";
import { ABSCHNITTE, HANDBUECHER } from "../handbuchIndex.js";
import { wortNormal, woerterVon, LEERE_WOERTER } from "../worte.js";

describe("Lot L · UNIT — le repli des mots, partagé avec l'index", () => {
  it("accents et casse disparaissent : les manuels sont en français ET en allemand", () => {
    expect(wortNormal("Leistungsnachweis")).toBe("leistungsnachweis");
    expect(wortNormal("Véhicule")).toBe("vehicule");
    //  BUGS-947/S039-1 : le repli TRANSLITTERE a l allemande avant de retirer
    //  les accents. Ce banc attendait l ancienne forme (« geschaftsfuhrung »),
    //  qui ne rencontrait ni « Geschaeftsfuehrung » tape sans tremas, ni les
    //  mots vides du fichier, ecrits eux-memes en translittere. Ce qu il garde
    //  — un seul repli pour les deux orthographes — est desormais VRAI dans
    //  les deux sens, et les deux assertions qui suivent le prouvent.
    expect(wortNormal("Geschäftsführung")).toBe("geschaeftsfuehrung");
    expect(wortNormal("Geschaeftsfuehrung")).toBe("geschaeftsfuehrung");
    expect(wortNormal("Straße")).toBe(wortNormal("Strasse"));
    expect(wortNormal("  Lohn,  ")).toBe("lohn");
    expect(wortNormal(null)).toBe("");
  });

  it("les mots vides et les mots DE QUESTION sont écartés des deux côtés", () => {
    expect(LEERE_WOERTER.has("comment")).toBe(true);
    expect(LEERE_WOERTER.has("warum")).toBe(true);
    expect(LEERE_WOERTER.has("dlaczego")).toBe(true);
    // « wie mache ich den Lohn » ne garde que ce dont la question parle
    expect(woerterVon("Wie mache ich den Lohn?")).toEqual(["mache", "lohn"]);
  });

  it("l'index est construit, figé, et chaque section se cite", () => {
    expect(Object.isFrozen(ABSCHNITTE)).toBe(true);
    expect(HANDBUECHER.length).toBeGreaterThan(20);
    expect(ABSCHNITTE.length).toBeGreaterThan(300);
    for (const a of ABSCHNITTE.slice(0, 50)) {
      expect(a.h, "la section sait de quel manuel elle vient").toBeTruthy();
      expect(a.t, "elle a un titre").toBeTruthy();
      expect(Array.isArray(a.w) && a.w.length, "elle a des mots").toBeTruthy();
    }
  });

  it("un manuel se nomme, et un manuel inconnu garde son nom de fichier", () => {
    // le nom vient de l'INDEX, pas d'un littéral de la logique : un titre de
    // manuel n'est pas un texte d'écran, il ne se traduit pas en cinq langues.
    const lohn = HANDBUECHER.find((h) => h.h === "lohn");
    expect(lohn.name, "l'index porte le nom").toBeTruthy();
    expect(handbuchName("lohn")).toBe(lohn.name);
    expect(handbuchName("unterweisung-lohn")).toBe("Unterweisung " + lohn.name);
    expect(handbuchName("un-manuel-qui-nexiste-pas")).toBe("un-manuel-qui-nexiste-pas");
    expect(handbuchName("")).toBe("");
  });
});

describe("Lot L · UNIT — le pont des langues", () => {
  it("il élargit la question SANS perdre le mot d'origine", () => {
    const w = frageWoerter("How do I create a vehicle protocol?");
    expect(w).toContain("vehicle");          // le mot tel qu'il a été écrit
    expect(w).toContain("vehicule");         // et ce qu'il désigne dans les manuels
    expect(w).toContain("fahrzeug");
  });

  // CETTE LECTURE DISAIT L'INVERSE, ET ELLE AVAIT TORT. J'avais écrit que le
  // français et l'allemand n'avaient pas besoin de pont « puisque ce sont les
  // langues des manuels ». Chaque manuel est écrit dans UNE langue, pas dans
  // les deux : « Fahrzeug » n'atteignait pas le Fuhrpark, qui est en français.
  it("l'allemand et le français se rejoignent : chaque manuel n'est QUE dans une langue", () => {
    expect(SPRACHBRUECKE.fahrzeug).toContain("vehicule");
    expect(SPRACHBRUECKE.vehicule).toContain("fahrzeug");
    const w = frageWoerter("Fahrzeug");
    expect(w).toContain("vehicule");
    // et la question allemande atteint bien le manuel français
    const t = handbuchSuche("Fahrzeug", { handbuch: "fuhrpark" });
    expect(t.length, "une question allemande trouve le manuel francais").toBeGreaterThan(0);
  });
});

describe("Lot L · UNIT — chercher, et refuser de répondre à peu près", () => {
  it("le manuel pèse : une question d'un seul mot rend le BON manuel", () => {
    const t = handbuchSuche("Wie mache ich den Lohn?");
    expect(t.length).toBeGreaterThan(0);
    expect(t[0].handbuch, "le manuel Lohn d'abord").toBe("lohn");
    expect(t[0].woerter).toContain("lohn");
  });

  it("rien ne correspond : AUCUNE section, et l'assistant le dit", () => {
    const t = handbuchSuche("xyzzy quux fnord");
    expect(t).toEqual([]);
    const s = handbuchSaetze(t, "xyzzy quux fnord");
    expect(s).toHaveLength(1);
    expect(s[0].grenze, "c'est une réserve, pas un fait").toBe(true);
    expect(s[0].text).toContain("nichts");
    expect(s[0].text).toContain("Ich schreibe keine Anleitung");
    expect(handbuchGeste(t), "aucune porte ouverte au hasard").toBeNull();
  });

  it("une question vide ne cherche rien", () => {
    expect(handbuchSuche("")).toEqual([]);
    expect(handbuchSuche(null)).toEqual([]);
    expect(handbuchSuche("de la et")).toEqual([]);
  });

  it("on peut chercher dans UN manuel seulement", () => {
    const t = handbuchSuche("Fahrzeug", { handbuch: "fuhrpark" });
    expect(t.length).toBeGreaterThan(0);
    for (const x of t) expect(x.handbuch).toBe("fuhrpark");
  });

  it("le nombre de sections rendues se borne : au-delà, la réponse noie ce qu'elle éclaire", () => {
    expect(handbuchSuche("Lohn").length).toBeLessThanOrEqual(3);
    expect(handbuchSuche("Lohn", { max: 1 })).toHaveLength(1);
  });
});

describe("Lot L · UNIT — ce que l'assistant dit, et ce qu'il ne dit pas", () => {
  it("il cite le manuel et la section, et il dit qu'il cite", () => {
    const t = handbuchSuche("Wie mache ich den Lohn?");
    const s = handbuchSaetze(t, "Wie mache ich den Lohn?");
    expect(s[0].text).toContain("Handbüch");
    const cite = s[1];
    expect(cite.text).toContain(t[0].name);
    expect(cite.text).toContain(t[0].titel);
    expect(cite.quelle).toContain("Handbuch " + t[0].handbuch);
    // deux réserves ferment la réponse : « je cite » et l'AGE du manuel
    const reserves = s.filter((x) => x.grenze);
    expect(reserves.some((x) => x.text.includes("Ich zitiere die Handbücher"))).toBe(true);
    expect(reserves.some((x) => /vom \d{2}\.\d{2}\.\d{4}/.test(x.text) && x.text.includes("veraltet")),
      "l'age du manuel est dit, sinon une citation vieille passe pour la regle d'aujourd hui").toBe(true);
    //  BUGS-947/S037-2 : la date est desormais ECRITE EN ALLEMAND dans une
    //  phrase allemande (« Stand 09.08.2026 »), et non plus en ISO. Ce que ce
    //  banc garde ne change pas — la citation PORTE sa date, et l'age du manuel
    //  est dit — seule la forme attendue suit le correctif.
    expect(cite.text, "la citation elle-meme porte sa date").toMatch(/\(Stand \d{2}\.\d{2}\.\d{4}\)/);
  });

  it("AUCUNE phrase ne contient de marche à suivre", () => {
    const s = handbuchSaetze(handbuchSuche("Urlaub beantragen"), "Urlaub beantragen");
    for (const x of s) {
      // un impératif de procédure (« klicke », « öffne », « trage ein ») serait
      // une anleitung inventée : l'assistant ne la donne pas, il cite.
      expect(x.text).not.toMatch(/klicke|öffne |trage ein|gib ein|drücke/i);
    }
  });

  it("la porte ouvre le manuel à sa section, et seulement s'il y en a une", () => {
    const t = handbuchSuche("Fahrzeug", { handbuch: "fuhrpark" });
    const g = handbuchGeste(t);
    expect(g.art).toBe("navigation");
    expect(g.ziel).toContain("handbuch:fuhrpark");
    expect(handbuchGeste([])).toBeNull();
    expect(handbuchGeste(null)).toBeNull();
  });
});

describe("Lot L · KETTE — une question par langue, jusqu'à la phrase prononcée", () => {
  const QUESTIONS = [
    { langue: "de", frage: "Wie mache ich den Lohn?" },
    { langue: "fr", frage: "préparer un leistungsnachweis" },
    { langue: "en", frage: "How do I create a vehicle protocol?" },
    { langue: "pl", frage: "urlop dla pracownika" },
    { langue: "tr", frage: "malzeme nasil alinir" },
    { langue: "ro", frage: "cazare pentru angajat" },
  ];

  it("les six langues trouvent une section, et la citent", () => {
    for (const q of QUESTIONS) {
      const t = handbuchSuche(q.frage);
      expect(t.length, q.langue + " : « " + q.frage + " » trouve une section").toBeGreaterThan(0);
      const s = handbuchSaetze(t, q.frage);
      // la première phrase annonce, les suivantes citent, la dernière réserve
      expect(s.length).toBeGreaterThanOrEqual(3);
      expect(s[1].quelle, q.langue + " : la citation porte sa source").toContain("Handbuch ");
      expect(s[1].text, q.langue + " : elle nomme la section").toContain(t[0].titel);
    }
  });

  it("le chemin entier : question polonaise, section allemande, porte vers le manuel", () => {
    const t = handbuchSuche("urlop dla pracownika");
    expect(t[0].woerter, "le pont a traduit urlop").toContain("urlaub");
    const s = handbuchSaetze(t, "urlop dla pracownika");
    expect(s.some((x) => x.text.includes(t[0].name))).toBe(true);
    const g = handbuchGeste(t);
    expect(g.handbuch).toBe(t[0].handbuch);
    expect(g.ziel.startsWith("handbuch:")).toBe(true);
  });

  it("le piège : une question dont les mots existent mais pas ensemble ne rend pas n'importe quoi", () => {
    const t = handbuchSuche("zzzz");
    expect(t).toEqual([]);
    expect(handbuchSaetze(t, "zzzz")[0].grenze).toBe(true);
  });
});
