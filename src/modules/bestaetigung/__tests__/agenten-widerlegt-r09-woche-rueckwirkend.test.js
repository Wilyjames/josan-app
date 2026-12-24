// ============================================================
//  03.09.2026 — REJEU FONCTIONNEL D'UN « REFUTE A LA MESURE » (R09).
//
//  LE CAS REJOUE (bilan du 02.09, « les 39 graves refutes ») :
//    « R09 — "Ganze Woche bestaetigen" n'a aucun verrou retroactif : le
//      magasin signe une Schicht deja finie. »
//  MOTIF DU REFUS D'ALORS : « aucun chemin reel ne le fait ; le verrou
//  demande a l'endroit accuse contredit le code tel qu'il est » — un
//  verdict rendu en LISANT les appelants, non en essayant d'ecrire l'etat.
//
//  CE QUE CE BANC FAIT DE PLUS. Le refus disait « aucun appelant de prod ne
//  contourne » : c'est une affirmation sur l'ENSEMBLE des portes, et elle ne
//  se prouve qu'en les essayant TOUTES. On tente donc de produire l'etat
//  denonce — une Schicht deja terminee marquee `bestaetigt` par le
//  Mitarbeiter lui-meme — par les QUATRE portes reelles qui savent ecrire
//  dans `state:conf2` :
//    ① la commande de semaine `wocheBestaetigen` (le bouton « Ganze Woche ») ;
//    ② la commande unitaire `schichtBestaetigen` (une case) ;
//    ③ la meme commande unitaire avec la fenetre qui MORD (liste calculee
//       a 14:59, postee a 15:01 — le cas que le hook React ne rattrape pas) ;
//    ④ le chemin « a la place » (`rueckmeldungErfassen`), sans motif.
//  Puis on verifie ce que le MAGASIN porte apres chaque tentative, et on
//  montre le seul chemin qui doit passer : l'Einsatzleitung, stellvertretend,
//  avec motif et source — trace comprise (garde n158).
//
//  PORTES REELLES EMPRUNTEES : les commandes de `modules/bestaetigung/
//  befehle.js`, le repository `bestaetigungRepository`, le magasin MEM de
//  src/lib/storage.js et le journal `logEreignis` relu par `verlaufRepository`.
//
//  VERDICT RENDU ICI : SAIN — aucune des quatre portes ne produit l'etat
//  denonce. Le banc reste comme garde-fou : il rougira le jour ou l'une
//  d'elles relachera le §3.4.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { alsBerlin } from "../../../lib/dates.js";   // h125 : une heure de Schicht est une heure de Berlin, quelle que soit l'horloge de la machine (Z5, 24.12.)
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { CONF2_KEY, bestaetigungRepository } from "../repository.js";
import { wocheBestaetigen as wocheBefehl, schichtBestaetigen,
  rueckmeldungErfassen } from "../befehle.js";
import { sKey, wKey, schnappschuss, selbstAntwortErlaubt } from "../logic.js";

const MA = "P-R09-MA-A";

/** Semaine du lundi 03.08.26 : UNE Schicht le mercredi, 07:00-15:00. */
function KW32() {
  const b = emptyBlock();
  b.titles[2] = "P-R09-BAUSTELLE";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "P-R09-KUNDE", tp: "Gleis 1" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
}

const NACH = alsBerlin(new Date(2026, 7, 5, 18, 0));   // mercredi 18 h — la Schicht est finie
const gezeichnet = (w, e) => {
  const eintrag = (MEM[CONF2_KEY] || {})[wKey(w.tag, MA)];
  return eintrag && eintrag.schichten && eintrag.schichten[sKey(e)];
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  // La montre de la maison est mercredi 18 h : la Schicht est finie depuis
  // trois heures. Toutes les portes sont essayees a CET instant.
  vi.useFakeTimers();
  vi.setSystemTime(NACH);
});
afterEach(() => { vi.useRealTimers(); });

describe("R09 rejoue · tenter de signer une Schicht deja finie, par toutes les portes", () => {
  it("LE FAIT — a 18 h la Schicht est finie, et la maison le sait", () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    expect(selbstAntwortErlaubt(e, w.monday, NACH),
      "le Mitarbeiter ne repond plus lui-meme apres 15:00").toBe(false);
  });

  it("PORTE ① SAIN — « Ganze Woche bestaetigen » refuse, et n'ecrit rien", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    // Ce que fournit un appelant qui a cesse d'etre a l'heure : la liste
    // `faellige` calculee avant 15:00 et postee apres.
    const faellige = [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }];
    await expect(wocheBefehl({ week: w, name: MA, faellige }))
      .rejects.toThrow(/nachträglich bestätigt nur die Einsatzleitung/);
    expect(gezeichnet(w, e), "le magasin n'a pas ete touche").toBeUndefined();
  });

  it("PORTE ② SAIN — la case unitaire refuse aussi, et n'ecrit rien", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA,
      status: "bestaetigt", drole: "mitarbeiter" }))
      .rejects.toThrow(/nachträglich bestätigt nur die Einsatzleitung/);
    expect(gezeichnet(w, e)).toBeUndefined();
  });

  it("PORTE ③ SAIN — la fenetre qui MORD (14:59 → 15:01) ne passe pas non plus", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    // L'ecran a affiche le bouton a 14:59 (la Schicht courait encore) ; le
    // clic tombe a 15:01. Le juge est la commande, pas l'ecran : c'est
    // l'heure de L'ECRITURE qui decide.
    vi.setSystemTime(alsBerlin(new Date(2026, 7, 5, 14, 59)));
    expect(selbstAntwortErlaubt(e, w.monday), "a 14:59 la porte etait ouverte").toBe(true);
    vi.setSystemTime(alsBerlin(new Date(2026, 7, 5, 15, 1)));
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA,
      status: "bestaetigt", drole: "mitarbeiter" }))
      .rejects.toThrow(/nachträglich bestätigt nur die Einsatzleitung/);
    expect(gezeichnet(w, e)).toBeUndefined();
  });

  it("PORTE ④ SAIN — le chemin « a la place » exige le motif : sans lui, rien", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await expect(rueckmeldungErfassen({ week: w, drole: "einsatzleiter",
      rueckmeldung: { name: MA, schichtKey: sKey(e), antwort: "bestaetigt",
        quelle: "telefon", grund: "" } }))
      .rejects.toThrow(/Grund ist Pflicht/);
    expect(gezeichnet(w, e)).toBeUndefined();
  });

  it("SAIN — le SEUL chemin qui passe est celui qui se nomme : l'Einsatzleitung, stellvertretend, avec motif", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      grund: "P-R09-GRUND — telefonisch bestaetigt", quelle: "telefon",
      // 03.09.2026 · R09/A13 — la procuration est NOMMEE (Wortlaut l.167) :
      // depuis la reparation du jour, la porte exige le nom de qui inscrit.
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: "Sandra Keller" });
    const eintrag = gezeichnet(w, e);
    expect(eintrag, "la Schicht est signee").toBeTruthy();
    expect(eintrag.st).toBe("bestaetigt");
    // Et la SOURCE reste lisible : ce n'est pas le Mitarbeiter qui a clique.
    expect(eintrag.quelle, "la source est celle du chemin stellvertretend").toBe("telefon");
  });

  it("n158 SAIN — cette ecriture de decision laisse sa trace au Verlauf", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      grund: "P-R09-GRUND — telefonisch bestaetigt", quelle: "telefon",
      // 03.09.2026 · R09/A13 — la procuration est NOMMEE (Wortlaut l.167) :
      // depuis la reparation du jour, la porte exige le nom de qui inscrit.
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: "Sandra Keller" });
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    const spuren = await verlaufListe("bestaetigung");
    const ligne = spuren.find((s) => s && s.aktion === "schicht_bestaetigt"
      && s.ref && s.ref.name === MA);
    expect(ligne, "aucun acte sans trace").toBeTruthy();
    expect(ligne.grund, "et la trace porte le motif").toContain("P-R09-GRUND");
  });

  it("SAIN — le magasin, lui, reste un magasin : il n'a PAS de second verrou (il en aurait deux avis)", async () => {
    // La contre-preuve de la reparation : la regle est posee A LA PORTE, pas
    // dupliquee dans `bestaetigungRepository`. Dix bancs de la maison ecrivent
    // par ce magasin des semaines historiques deja finies ; s'il refusait ici,
    // il contredirait le module entier. On le montre au lieu de le supposer.
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    const n = await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: MA,
      monday: w.monday, faellige: [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }],
      alleSchichten: [{ schichtKey: sKey(e) }] });
    expect(n, "le magasin ecrit ce qu'on lui demande").toBe(1);
    expect(gezeichnet(w, e).st).toBe("bestaetigt");
    // 03.09.2026 (rejeu des « refutes ») — CE COMMENTAIRE ETAIT FAUX et il est
    // remplace. Il disait : « Aucun ecran n'appelle ce magasin directement ».
    // Verifie a la source : DEUX ecrans le font — la cloche du Mitarbeiter
    // (src/legacy/App.jsx:9882) et l'acceptation d'un Schichttausch
    // (src/legacy/App.jsx:1745). La bonne formulation est celle-ci : le verrou
    // du §3.4 vit A LA PORTE, et CHAQUE porte le porte — les commandes
    // (befehle.js) comme la cloche, qui tient sa propre garde
    // `selbstAntwortErlaubt`. C'est ce que la PORTE ⑤ ci-dessous mesure, en
    // executant la source de la cloche au lieu de la lire.
  });
});

// ============================================================
//  03.09.2026 (rejeu des « refutes ») — PORTE ⑤ : LA CLOCHE.
//
//  Le refus du 02.09 tenait sur « aucun appelant de prod ne contourne ». Relu
//  a la source, c'etait inexact : `bestaetigungRepository.antwort` a DEUX
//  appelants directs dans src/legacy/App.jsx, hors de toute commande — la
//  cloche du Mitarbeiter (l.9882) et l'acceptation d'un Schichttausch
//  (l.1745). Le premier est exactement le chemin par lequel le verrou avait
//  deja fui une fois (JOSAN-P1-023). Il fallait donc l'ESSAYER, pas le
//  supposer : la cloche vit dans une fermeture React et ne s'importe pas — on
//  extrait sa source VERBATIM de App.jsx et on l'EXECUTE avec les vraies
//  dependances, sur le magasin en memoire. Si App.jsx perd sa garde, ce banc
//  rougit.
// ============================================================
describe("R09 rejoue · PORTE ⑤ — la cloche du Mitarbeiter, EXECUTEE depuis App.jsx", () => {
  /** La source de `onEntscheidung`, prise verbatim entre deux ancres, rendue
   *  appelable avec les dependances de l'ecran. */
  async function cloche(w, { toasts = [] } = {}) {
    const { readFileSync } = await import("node:fs");
    const pathMod = (await import("node:path")).default;
    const processMod = (await import("node:process")).default;
    const { gleicherName } = await import("../../../lib/format.js");
    const { queryClient } = await import("../../../data/queryClient.js");
    const { alleSchichtenVon } = await import("../logic.js");
    const APP = readFileSync(pathMod.join(processMod.cwd(), "src", "legacy", "App.jsx"), "utf8");
    const DEBUT = "onEntscheidung={";
    const a = APP.indexOf(DEBUT);
    expect(a, "ancre `onEntscheidung={` introuvable dans App.jsx").toBeGreaterThan(-1);
    const b = APP.indexOf("onOpen={(n)=>{", a);
    expect(b, "ancre de fin introuvable").toBeGreaterThan(a);
    // Le `}}` final ferme l'expression JSX : on n'en garde qu'une accolade.
    const src = APP.slice(a + DEBUT.length, b).trim().replace(/\}\}$/, "}");
    const deps = {
      nurLesen: false,
      sperrHinweis: () => toasts.push({ msg: "SPERRE", art: "err" }),
      data: { weeks: [w] },
      weekEinsaetze, gleicherName, selbstAntwortErlaubt, queryClient,
      bestaetigungRepository,
      bstKey: sKey, bstSchnappschuss: schnappschuss, bstAlleSchichten: alleSchichtenVon,
      wartetInSchlange: (await import("../../../lib/ehrlicheRueckmeldung.js")).wartetInSchlange, WARTET_TEXT: (await import("../../../lib/ehrlicheRueckmeldung.js")).WARTET_TEXT, antwortFehlerMeldung: (await import("../kollisionGehalten.js")).antwortFehlerMeldung,   // n°97 (21.11) : la cloche regarde la file et reconnaît la réponse gardée
      name: MA,
      tt: (x) => x,
      toast: (msg, art) => toasts.push({ msg, art }),
      // La boite de la maison : si on y arrive, le motif est donne.
      frage: async () => ({ ok: true, text: "P-R09-CLOCHE-GRUND" }),
    };
    const noms = Object.keys(deps);
    const fabrik = new Function(...noms, `"use strict"; return (${src});`);
    return { fn: fabrik(...noms.map((n) => deps[n])), toasts };
  }

  const notif = (w, e) => ({ ziel: { weekTag: w.tag, bi: e.block, block: e.block, tag: e.tag } });

  it("LE FAIT — la cloche EST bien un appelant direct du magasin (le refus de 02.09 disait le contraire)", async () => {
    const { readFileSync } = await import("node:fs");
    const pathMod = (await import("node:path")).default;
    const processMod = (await import("node:process")).default;
    const APP = readFileSync(pathMod.join(processMod.cwd(), "src", "legacy", "App.jsx"), "utf8");
    const directs = APP.split("bestaetigungRepository.antwort(").length - 1;
    expect(directs, "deux appels directs, hors commande : la cloche et le Tausch")
      .toBeGreaterThanOrEqual(2);
  });

  it("PORTE ⑤ SAIN — a 18 h la cloche REFUSE, et le magasin reste vide", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    const c = await cloche(w);
    const ok = await c.fn(notif(w, e), "bestaetigen");
    expect(ok, "la cloche rend false : rien n'a ete signe").toBe(false);
    expect(c.toasts.map((t) => t.msg).join(" | "))
      .toContain("Die Schicht ist vorbei");
    expect(gezeichnet(w, e), "AUCUNE ecriture dans state:conf2").toBeFalsy();
  });

  it("PORTE ⑤ SAIN — le refus par la cloche est refuse lui aussi (meme regle, meme heure)", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    const c = await cloche(w);
    expect(await c.fn(notif(w, e), "ablehnen")).toBe(false);
    expect(gezeichnet(w, e)).toBeFalsy();
  });

  it("PORTE ⑤ SAIN — la garde n'est pas un mutisme : AVANT la fin, la cloche signe", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    // Mercredi 08 h : la Schicht court encore.
    vi.setSystemTime(alsBerlin(new Date(2026, 7, 5, 8, 0)));
    const c = await cloche(w);
    expect(await c.fn(notif(w, e), "bestaetigen")).toBe(true);
    expect(gezeichnet(w, e).st, "et c'est bien une VRAIE Bestaetigung").toBe("bestaetigt");
    vi.setSystemTime(NACH);
  });
});
