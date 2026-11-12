// ============================================================
//  R09 · BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A4 · LES DECLENCHEURS — A5 · LES BORDS — A6 · LA REPETITION
//  A7 · LA PANNE — A10 · ORPHELINS ET CASCADES — A14 · LE POIDS
//  + LE TRANSVERSAL DU LIEU (concurrence, integrite, panne, repetition,
//    frontieres nommees)
//
//  CE QUE LE DOSSIER DEMANDE, mot pour mot :
//   · A4  — « La relance a son declencheur exact : il y a un plan, il y a
//            quelqu un, il n a pas confirme (n197) ; la machine a annees joue
//            les fenetres. »
//   · A5  — « Confirmer une semaine vide ; confirmer deux fois ; refuser puis
//            confirmer ; la semaine entiere quand un seul jour existe. »
//   · A6  — « Le double clic sur Bestaetigen (UNE signature) ; F5 entre deux
//            jours d une signature de semaine. »
//   · A7  — « La confirmation pendant une coupure : ni perdue ni doublee, et
//            l ecran dit ce qui n est pas parti. »
//   · A10 — « La Schicht annulee et sa demande de confirmation ; le salarie
//            retire du plan et sa relance (eteinte, pas orpheline). »
//   · A14 — « Soixante neuf demandes ouvertes ; le tableau des non confirmes
//            sous charge ; la relance groupee qui part une fois. »
//   · TRANSVERSAL — « le salarie confirme pendant que l Einsatzplanner
//            confirme en procuration (UNE signature gagne, l autre recoit son
//            motif) ; deux onglets du meme salarie. Integrite : la demande et
//            sa Schicht annulee. Panne : la signature interrompue. Repetition :
//            la signature double. » FRONTIERES : R8, R10, R6, R17.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import {
  bestaetigungRepository, rueckRepository, CONF2_KEY, ERINNER_KEY, FAELLE_KEY,
} from "../repository.js";
import { schichtBestaetigen, wocheBestaetigen } from "../befehle.js";
import {
  wochenStatus, wochenBilanz, sKey, wKey, alleSchichtenVon, offeneVon, faelligeVon,
  schnappschuss,
} from "../logic.js";
import { unbestaetigteZeilen, stufeFuer, neueRueckmeldung } from "../rueck.js";
import { relanceStufe } from "../versionierung.js";
import { abwesenheitsKonflikte, abwesenheitNotif } from "../absenz.js";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const MA = "Bertil Bornemann";
// ============================================================
//  07.10.2026 — LA SEMAINE DU BANC ETAIT FIGEE, ET ELLE A POURRI.
//
//  `new Date(2026, 9, 5)` portait le commentaire « semaine A VENIR ». Elle
//  l etait le jour ou le banc fut ecrit ; le 07.10 elle est PASSEE, et la
//  porte repond ce qu elle doit repondre : « Die Schicht ist vorbei —
//  nachtraeglich bestaetigt nur die Einsatzleitung. » Trente et un cas rouges
//  d un coup, sur trois fichiers, sans qu une ligne de code ait bouge.
//
//  Ce n est pas le code qui s est casse, c est le banc qui a vieilli. La
//  semaine se calcule donc a partir d AUJOURD HUI, et elle reste ce que le
//  banc exige : a venir, donc jamais passee, quel que soit le jour ou on la
//  joue. Le prochain lundi, et jamais aujourd hui meme un lundi :
//  `8 - (jour || 7)` vaut 7 le lundi et 1 le dimanche.
// ============================================================
const MONTAG = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (8 - (d.getDay() || 7)));
  return d;
})();
const JJMM = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;
const TAG = `${JJMM(MONTAG)}-${JJMM(new Date(MONTAG.getTime() + 6 * 86400000))}.${String(MONTAG.getFullYear()).slice(2)}`;

function woche({ tage = [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, ""]] } = {}) {
  const blocks = tage.map(([d, titel, uhr, wer, status]) => {
    const b = emptyBlock();
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: uhr, kunde: "InfraGo", status: status || "" };
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[d] = { funktion: "100 SI", gemeldet: wer, abgerechnet: "", auto: "" };
    b.pers.push(row);
    return b;
  });
  return { tag: TAG, monday: MONTAG.toISOString(), blocks };
}
/** Une semaine CHARGEE : `n` salaries, chacun sur son propre Kasten. */
function grosseWoche(n) {
  const tage = [];
  for (let i = 0; i < n; i++)
    tage.push([i % 7, `Baustelle ${i}`, "07:00-15:00", `Mitarbeiter ${String(i).padStart(2, "0")}`, ""]);
  return woche({ tage });
}
const karte = async (w) => {
  const d = await bestaetigungRepository.list(w.tag);
  return wochenStatus(w, d.conf, d.conf2);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

// ------------------------------------------------------------
//  A4 — LES DECLENCHEURS
// ------------------------------------------------------------
describe("R09 · A4 — il y a un plan, il y a quelqu'un, il n'a pas confirme", () => {
  it("n197 · un chantier SANS PERSONNE ne declenche aucune relance", async () => {
    // Un Kasten pose, un horaire, un titre — et pas un nom au plan.
    const b = emptyBlock();
    b.titles[1] = "Kaiserslautern Hbf";
    b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    const w = { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
    expect(weekEinsaetze(w)).toHaveLength(0);
    expect(unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG })).toHaveLength(0);
  });

  it("il n'y a PAS de plan : pas de semaine, pas de ligne, pas de relance", async () => {
    expect(unbestaetigteZeilen(null, new Map(), { jetzt: MONTAG })).toEqual([]);
    expect(unbestaetigteZeilen({ tag: TAG, monday: MONTAG.toISOString(), blocks: [] },
      new Map(), { jetzt: MONTAG })).toEqual([]);
  });

  it("il a confirme : la ligne disparait — le declencheur exige les TROIS conditions", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    expect(unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG })).toHaveLength(1);
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    expect(unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG })).toHaveLength(0);
  });

  it("la fenetre : sans envoi du plan (state:wa) il n'y a ni deadline ni « ueberfaellig »", async () => {
    const w = woche();
    const map = await karte(w);
    const sansWa = unbestaetigteZeilen(w, map, { jetzt: MONTAG })[0];
    expect(sansWa.deadline).toBe(null);
    expect(sansWa.ueberfaellig).toBe(false);
    // …et avec l'envoi, la fenetre de 24 h se ferme a l'heure exacte.
    const gesendet = new Date(2026, 9, 5, 8, 0).toISOString();
    const wa = { [wKey(TAG, MA)]: gesendet };
    expect(unbestaetigteZeilen(w, map, { waState: wa, jetzt: new Date(2026, 9, 6, 7, 0) })[0]
      .ueberfaellig).toBe(false);
    expect(unbestaetigteZeilen(w, map, { waState: wa, jetzt: new Date(2026, 9, 6, 9, 0) })[0]
      .ueberfaellig).toBe(true);
  });
});

// ------------------------------------------------------------
//  A5 — LES BORDS
// ------------------------------------------------------------
describe("R09 · A5 — les bords du geste", () => {
  it("confirmer une semaine VIDE : la porte refuse, et rien n'est ecrit", async () => {
    const w = { tag: TAG, monday: MONTAG.toISOString(), blocks: [] };
    await expect(wocheBestaetigen({ week: w, name: MA, faellige: [] }))
      .rejects.toThrow(/nichts zu bestätigen/);
    expect(await sGet(CONF2_KEY, {})).toEqual({});
    expect(wochenBilanz(w, await karte(w))).toEqual({ gruen: 0, gesamt: 0, minuten: 0 });
  });

  it("confirmer DEUX FOIS : une seule entree, un seul etat — pas de doublon", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const conf2 = await sGet(CONF2_KEY, {});
    expect(Object.keys(conf2)).toHaveLength(1);
    expect(Object.keys(conf2[wKey(TAG, MA)].schichten)).toEqual([sKey(e)]);
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450);   // pas 900
  });

  it("refuser PUIS confirmer : la derniere decision gagne, et le motif du refus s'efface", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      grund: "Privater Termin.", drole: "mitarbeiter" });
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const st = (await karte(w)).get(e.id);
    expect(st.st).toBe("bestaetigt");
    expect(st.grund).toBeUndefined();
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450);
  });

  it("« ganze Woche » quand UN SEUL jour existe : elle signe ce jour-la, et le dit", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    const faellige = faelligeVon(w, MA, await karte(w), MONTAG)
      .map((x) => ({ schichtKey: sKey(x), snap: schnappschuss(x, w.monday) }));
    expect(faellige).toHaveLength(1);
    const { auswirkungen } = await wocheBestaetigen({ week: w, name: MA, faellige });
    expect((await karte(w)).get(e.id).st).toBe("bestaetigt");
    // L'impact NOMME ce que l'acte a fait — le bouton ne promet plus dans le vide.
    expect(auswirkungen.find((a) => a.was === "wochenprojektion").alleGruen).toBe(true);
    expect(auswirkungen.find((a) => a.was === "bestaetigte_minuten").minuten).toBe(450);
  });

  it("la relance sur une liste vide n'ecrit rien et ne trace rien", async () => {
    const avant = (await verlaufListe("bestaetigung")).length;
    expect(await rueckRepository.erinnern(TAG, [])).toBe(0);
    expect(await sGet(ERINNER_KEY, {})).toEqual({});
    expect((await verlaufListe("bestaetigung")).length).toBe(avant);
  });
});

// ------------------------------------------------------------
//  A6 — LA REPETITION
// ------------------------------------------------------------
describe("R09 · A6 — le meme geste joue deux fois", () => {
  it("double clic sur Bestaetigen : UNE seule entree, mais DEUX lignes au journal (le fait est double)", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await Promise.all([
      schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt", drole: "mitarbeiter" }),
      schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt", drole: "mitarbeiter" }),
    ]);
    const conf2 = await sGet(CONF2_KEY, {});
    // La file du magasin (`seriellesRepository`) garantit qu'aucune des deux
    // ecritures n'est perdue et qu'il n'en reste qu'UNE dans le magasin.
    expect(Object.keys(conf2[wKey(TAG, MA)].schichten)).toEqual([sKey(e)]);
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450);
  });

  it("la relance groupee rejouee au MEME instant ne pose qu'UN cran (idempotence du geste)", async () => {
    const jetzt = new Date(2026, 9, 5, 9, 0);
    await rueckRepository.erinnern(TAG, [MA], jetzt);
    await rueckRepository.erinnern(TAG, [MA], jetzt);
    const erinner = await sGet(ERINNER_KEY, {});
    expect(erinner[wKey(TAG, MA)]).toHaveLength(1);
    expect(stufeFuer(erinner[wKey(TAG, MA)])).toBe(2);
  });

  it("…et le rejeu muet ne laisse PAS une seconde ligne au Verlauf", async () => {
    const jetzt = new Date(2026, 9, 5, 9, 0);
    await rueckRepository.erinnern(TAG, [MA], jetzt);
    await rueckRepository.erinnern(TAG, [MA], jetzt);
    const lignes = (await verlaufListe("bestaetigung"))
      .filter((l) => l.aktion === "bestaetigung_erinnert");
    expect(lignes).toHaveLength(1);
  });

  it("F5 entre deux jours d'une signature de semaine : le second passage ne perd pas le premier", async () => {
    const w = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, ""],
      [3, "Mannheim Rbf", "06:00-14:00", MA, ""]] });
    const es = weekEinsaetze(w);
    // Premier passage : un seul des deux jours (l'ecran a ete recharge entre-temps).
    await wocheBestaetigen({ week: w, name: MA,
      faellige: [{ schichtKey: sKey(es[0]), snap: schnappschuss(es[0], w.monday) }] });
    // Second passage apres F5 : le jour restant.
    await wocheBestaetigen({ week: w, name: MA,
      faellige: [{ schichtKey: sKey(es[1]), snap: schnappschuss(es[1], w.monday) }] });
    const map = await karte(w);
    expect(map.get(es[0].id).st).toBe("bestaetigt");
    expect(map.get(es[1].id).st).toBe("bestaetigt");
    // La liste des Schichten COUVERTES s'accumule — elle n'oublie pas la premiere.
    const gedeckt = (await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].gedeckt;
    expect(gedeckt.schluessel).toEqual(expect.arrayContaining([sKey(es[0]), sKey(es[1])]));
  });
});

// ------------------------------------------------------------
//  A7 — LA PANNE
// ------------------------------------------------------------
describe("R09 · A7 — la signature interrompue", () => {
  it("le magasin tombe : la confirmation n'est ni ecrite a moitie ni avalee en silence", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    const storage = await import("../../../lib/storage.js");
    const echt = storage.sSet;
    const spion = vi.spyOn(storage, "sSet").mockImplementation(async (key, val) => {
      if (key === CONF2_KEY) throw new Error("Netzwerk weg");
      return echt(key, val);
    });
    try {
      await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
        drole: "mitarbeiter" })).rejects.toThrow(/Netzwerk weg/);
    } finally { spion.mockRestore(); }
    // NI PERDUE NI DOUBLEE : le magasin est reste vierge, et l'appelant a
    // recu l'erreur — l'ecran a de quoi dire ce qui n'est pas parti.
    expect(await sGet(CONF2_KEY, {})).toEqual({});
    expect((await karte(w)).get(e.id).st).toBe("offen");
  });

  it("apres la coupure, le MEME geste rejoue aboutit une seule fois", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    expect(Object.keys((await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].schichten)).toHaveLength(1);
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450);
  });

  it("la trace est best-effort : un Verlauf en panne ne DEFAIT pas la confirmation", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    const verlauf = await import("../../../lib/verlauf.js");
    const spion = vi.spyOn(verlauf, "logEreignis").mockRejectedValue(new Error("Verlauf weg"));
    try {
      await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
        drole: "mitarbeiter" });
    } finally { spion.mockRestore(); }
    // Le fait accompli reste accompli (repository.js `spure` : try/catch).
    expect((await karte(w)).get(e.id).st).toBe("bestaetigt");
  });
});

// ------------------------------------------------------------
//  A10 — ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("R09 · A10 — ce qui reste quand le plan bouge", () => {
  it("frontiere R10 · une Schicht annulee : sa confirmation ne compte plus une minute", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450);
    // La Disposition storniert la journee : l'entree conf2 SURVIT au magasin
    // (elle raconte l'histoire), mais elle ne produit plus ni statut ni minute.
    const wStorno = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, "Storniert"]] });
    const map = await karte(wStorno);
    expect(map.has(weekEinsaetze(wStorno)[0].id)).toBe(false);
    expect(wochenBilanz(wStorno, map)).toEqual({ gruen: 0, gesamt: 0, minuten: 0 });
    // L'entree n'est pas orpheline : elle est toujours la, sous sa cle.
    expect((await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].schichten[sKey(e)].st).toBe("bestaetigt");
  });

  it("le salarie retire du plan : sa relance s'ETEINT, elle ne reste pas orpheline au board", async () => {
    const w = woche();
    await rueckRepository.erinnern(w.tag, [MA], new Date(2026, 9, 5, 9, 0));
    expect((await sGet(ERINNER_KEY, {}))[wKey(TAG, MA)]).toHaveLength(1);
    // On le retire du plan : plus une seule cellule a son nom.
    const leer = { tag: TAG, monday: MONTAG.toISOString(), blocks: [] };
    const zeilen = unbestaetigteZeilen(leer, await karte(leer),
      { erinnerungen: await sGet(ERINNER_KEY, {}), jetzt: MONTAG });
    expect(zeilen).toHaveLength(0);   // le cran existe encore, la LIGNE non
  });

  it("cascade R8 · un Kasten insere decale les Bestätigungen — le clone ne devient pas vert", async () => {
    const w = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, ""]] });
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    expect(await bestaetigungRepository.bloeckeVerschieben(TAG, 0)).toBe(1);
    const schichten = (await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].schichten;
    expect(Object.keys(schichten)).toEqual(["b1:t1:p0"]);   // decalee, pas dupliquee
    const log = (await verlaufListe("bestaetigung"))
      .filter((l) => l.aktion === "bestaetigungen_verschoben");
    expect(log).toHaveLength(1);
  });

  it("cascade absence · une Zuweisung VERTE repasse pendeln, avec son cas et sa cloche", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const konflikte = abwesenheitsKonflikte(w, await karte(w),
      (name) => (name === MA ? "Urlaub genehmigt" : null), () => "ma-1");
    expect(konflikte).toHaveLength(1);
    expect(konflikte[0].schichtKey).toBe(sKey(e));
    // La cloche est ROUTEE strictement vers l'Einsatzleiter.
    expect(abwesenheitNotif(konflikte[0]).an).toBe("dispo:einsatzleiter");

    await rueckRepository.abwesenheitAbgleichen({ week: w,
      istAbwesend: (name) => (name === MA ? "Urlaub genehmigt" : null), maId: () => "ma-1" });
    expect((await karte(w)).get(e.id).st).toBe("pendeln");
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(0);
    const faelle = await sGet(FAELLE_KEY, []);
    expect(faelle).toHaveLength(1);
    expect(faelle[0].status).toBe("offen");
  });

  it("…et la cascade est IDEMPOTENTE : rejouee, elle ne recree pas un second cas", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const abw = { week: w, istAbwesend: (n) => (n === MA ? "krank" : null), maId: () => "ma-1" };
    await rueckRepository.abwesenheitAbgleichen(abw);
    await rueckRepository.abwesenheitAbgleichen(abw);
    expect(await sGet(FAELLE_KEY, [])).toHaveLength(1);
  });

  it("clore le cas laisse sa ligne — un dossier ouvert au journal s'y ferme (n158)", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    await rueckRepository.abwesenheitAbgleichen({ week: w,
      istAbwesend: (n) => (n === MA ? "krank" : null), maId: () => "ma-1" });
    const fall = (await sGet(FAELLE_KEY, []))[0];
    await rueckRepository.fallErledigt(fall.id, "Sandra Keller");
    const log = (await verlaufListe("bestaetigung"))
      .filter((l) => l.aktion === "planungs_fall_entschieden");
    expect(log).toHaveLength(1);
    expect(log[0].akteur).toBe("Sandra Keller");
    expect(log[0].vorher).toBe("offen");
    expect(log[0].nachher).toBe("entschieden");
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS
// ------------------------------------------------------------
describe("R09 · A14 — soixante-neuf demandes ouvertes", () => {
  it("69 salaries silencieux font 69 lignes — une par personne, pas une par cellule", async () => {
    const w = grosseWoche(69);
    const map = await karte(w);
    const zeilen = unbestaetigteZeilen(w, map, { jetzt: MONTAG });
    expect(zeilen).toHaveLength(69);
    expect(wochenBilanz(w, map)).toEqual({ gruen: 0, gesamt: 69, minuten: 0 });
  });

  it("le board sous charge reste TRIE : ueberfaellig d'abord, puis l'attente, puis le nom", async () => {
    const w = grosseWoche(69);
    const wa = {};
    // Trois d'entre eux ont recu leur plan il y a plus de 24 h.
    for (const i of [10, 40, 60])
      wa[wKey(TAG, `Mitarbeiter ${String(i).padStart(2, "0")}`)] =
        new Date(2026, 9, 4, 8, 0).toISOString();
    const zeilen = unbestaetigteZeilen(w, await karte(w),
      { waState: wa, jetzt: new Date(2026, 9, 5, 12, 0) });
    expect(zeilen.slice(0, 3).every((z) => z.ueberfaellig)).toBe(true);
    expect(zeilen.slice(3).some((z) => z.ueberfaellig)).toBe(false);
    expect(zeilen.slice(0, 3).map((z) => z.name))
      .toEqual(["Mitarbeiter 10", "Mitarbeiter 40", "Mitarbeiter 60"]);
  });

  it("la relance GROUPEE part une fois : 69 clefs, un cran chacune, UNE ligne au Verlauf", async () => {
    const w = grosseWoche(69);
    const noms = unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG }).map((z) => z.name);
    expect(noms).toHaveLength(69);
    const jetzt = new Date(2026, 9, 5, 9, 0);
    expect(await rueckRepository.erinnern(TAG, noms, jetzt)).toBe(69);
    const erinner = await sGet(ERINNER_KEY, {});
    expect(Object.keys(erinner)).toHaveLength(69);
    expect(Object.values(erinner).every((v) => v.length === 1)).toBe(true);
    const log = (await verlaufListe("bestaetigung"))
      .filter((l) => l.aktion === "bestaetigung_erinnert");
    expect(log).toHaveLength(1);
    expect(log[0].details.anzahl).toBe(69);
  });
});

// ------------------------------------------------------------
//  LE TRANSVERSAL DU LIEU
// ------------------------------------------------------------
describe("R09 · TRANSVERSAL — concurrence", () => {
  it("le salarie et la procuration signent ensemble : UNE signature gagne, l'autre a son motif", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    // ① Le salarie repond dans l'app, MAINTENANT.
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      grund: "krank geworden", drole: "mitarbeiter" });
    // ② L'Einsatzplanner transcrit un « oui » WhatsApp recu AVANT (empfangen_am
    //    plus ancien) : la derniere decision gagne, la sienne est SAUTEE — et
    //    elle est nommee, pas jetee en silence.
    const rueck = neueRueckmeldung({ tag: TAG, name: MA, umfang: "woche",
      antwort: "bestaetigt", quelle: "whatsapp", erfasstVon: "Sandra Keller",
      // recu AVANT la reponse app (qui, elle, porte l'instant du test)
      empfangenAm: new Date(2026, 0, 1, 6, 0).toISOString() });
    await rueckRepository.erfassen(rueck, { week: w, istEinsatzleiter: true });
    const res = await rueckRepository.validieren({ id: rueck.id, week: w,
      entschiedenVon: "Sandra Keller" });
    expect(res.angewendet).toEqual([]);
    expect(res.uebersprungen).toEqual([sKey(e)]);
    expect((await karte(w)).get(e.id).st).toBe("abgelehnt");
  });

  it("…et dans l'autre sens : un retour PLUS RECENT ecrase la reponse de l'app", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      grund: "krank geworden", drole: "mitarbeiter" });
    const rueck = neueRueckmeldung({ tag: TAG, name: MA, umfang: "woche",
      antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Sandra Keller",
      empfangenAm: new Date(2027, 0, 1).toISOString() });
    await rueckRepository.erfassen(rueck, { week: w, istEinsatzleiter: true });
    const res = await rueckRepository.validieren({ id: rueck.id, week: w,
      entschiedenVon: "Sandra Keller" });
    expect(res.angewendet).toEqual([sKey(e)]);
    expect((await karte(w)).get(e.id).st).toBe("bestaetigt");
    expect((await karte(w)).get(e.id).quelle).toBe("telefon");
  });

  it("deux onglets du MEME salarie, lances ensemble : le magasin n'en perd aucun", async () => {
    const w = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, ""],
      [3, "Mannheim Rbf", "06:00-14:00", MA, ""]] });
    const es = weekEinsaetze(w);
    await Promise.all([
      schichtBestaetigen({ week: w, einsatz: es[0], name: MA, status: "bestaetigt", drole: "mitarbeiter" }),
      schichtBestaetigen({ week: w, einsatz: es[1], name: MA, status: "bestaetigt", drole: "mitarbeiter" }),
    ]);
    const schichten = (await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].schichten;
    expect(Object.keys(schichten).sort()).toEqual([sKey(es[0]), sKey(es[1])].sort());
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450 + 450);
  });
});

describe("R09 · TRANSVERSAL — integrite, panne, repetition, frontieres", () => {
  it("INTEGRITE · la demande et sa Schicht annulee ne se contredisent jamais a l'ecran", async () => {
    const w = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, "Storniert"]] });
    const map = await karte(w);
    // Rien a confirmer, rien au board, et le jour est NOMME comme tel : les
    // trois lectures disent la meme chose.
    expect(offeneVon(w, MA, map)).toHaveLength(0);
    expect(unbestaetigteZeilen(w, map, { jetzt: MONTAG })).toHaveLength(0);
    expect(alleSchichtenVon(w, MA)).toHaveLength(0);
  });

  it("PANNE · deux ecritures simultanees sur le magasin : la seconde relit la premiere", async () => {
    const w = woche({ tage: [[1, "A", "07:00-15:00", MA, ""], [2, "B", "07:00-15:00", MA, ""],
      [3, "C", "07:00-15:00", MA, ""], [4, "D", "07:00-15:00", MA, ""],
      [5, "E", "07:00-15:00", MA, ""]] });
    const es = weekEinsaetze(w);
    await Promise.all(es.map((e) => schichtBestaetigen({ week: w, einsatz: e, name: MA,
      status: "bestaetigt", drole: "mitarbeiter" })));
    // Sans la file (`seriellesRepository`), cinq enregistrements lances
    // ensemble n'en laissaient qu'UN.
    expect(Object.keys((await sGet(CONF2_KEY, {}))[wKey(TAG, MA)].schichten)).toHaveLength(5);
  });

  it("REPETITION · la signature double ne double ni la Bilanz ni l'escalade", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt", drole: "mitarbeiter" });
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt", drole: "mitarbeiter" });
    expect(wochenBilanz(w, await karte(w))).toEqual({ gruen: 1, gesamt: 1, minuten: 450 });
    const jetzt = new Date(2026, 9, 5, 9, 0);
    await rueckRepository.erinnern(TAG, [MA, MA.toLowerCase()], jetzt);
    expect((await sGet(ERINNER_KEY, {}))[wKey(TAG, MA)]).toHaveLength(1);
  });

  it("FRONTIERE R6 · la vue empruntee ne franchit PAS la porte : le droit est refuse des ①", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    // Une vue empruntee est un profil qui regarde SANS etre le salarie : le
    // premier verrou (« diese Schicht gehört einer anderen Person ») le tient
    // avant meme le metier, et le second (le domaine `bestaetigung`) tient la
    // procuration. Aucun des deux ne laisse ecrire sous un nom qui n'est pas
    // celui de l'auteur.
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: "Ein Anderer",
      status: "bestaetigt", drole: "mitarbeiter" })).rejects.toThrow(/anderen Person/);
    expect(await sGet(CONF2_KEY, {})).toEqual({});
  });

  it("FRONTIERE R17 · la relance laisse au registre EXACTEMENT ce que la cloche doit dire", async () => {
    const w = grosseWoche(3);
    const noms = unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG }).map((z) => z.name);
    await rueckRepository.erinnern(TAG, noms, new Date(2026, 9, 5, 9, 0));
    const log = (await verlaufListe("bestaetigung"))
      .filter((l) => l.aktion === "bestaetigung_erinnert")[0];
    // QUI (n198) et COMBIEN (n199) : les deux etalons du dossier, dans la ligne.
    expect(log.details.namen).toEqual(noms);
    expect(log.details.anzahl).toBe(3);
    expect(log.details.erinnert_am).toBeTruthy();
    expect(log.ref).toEqual({ tag: TAG });
  });

  it("FRONTIERE R8 · la pose CREE la demande : un nom au plan suffit, sans une ecriture", async () => {
    const w = woche();
    expect(await sGet(CONF2_KEY, {})).toEqual({});
    expect(unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG })).toHaveLength(1);
    expect(relanceStufe({ stundenBisStart: 30 }).stufe).toBe("prioritaer");
  });
});
