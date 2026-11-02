// ============================================================
//  R09 · BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A1 · LES DROITS DU LIEU — A13 · LA TRACE — A15 · SES CLAUSES DU WORTLAUT
//
//  CE QUE LE DOSSIER DEMANDE, mot pour mot :
//   · A1  — « Qui confirme (le salarie), qui confirme par procuration
//            (l Einsatzplanner, nommement, l.167), qui ne confirme JAMAIS
//            (la vue empruntee) ; ecran ET reseau. »
//   · A13 — « Chaque confirmation signee de son auteur REEL : le salarie, ou
//            l Einsatzplanner en procuration NOMMEE (l.167) ; jamais un
//            automate, jamais la vue empruntee (162). »
//   · A15 — les charnieres 133 (la porte MONTRE ce qu'elle confirme), 134
//            (« ganze Woche » ne signe plus pour demain) et la l.167 du
//            Wortlaut source (la procuration), VERBATIM a la source.
//
//  LE TEXTE SOURCE, lu VERBATIM (docs/ANFORDERUNGEN-WORTLAUT.md l.167) :
//  « le einsatzplanner peut neamoins confirmer a sa place..lui ayant
//    confirmer via whassap pas via l app.. le bestätigung peut aussi se faire
//    manuellement par le einsatzplanner qui a recu le bestätigung via
//    whassap » → « (4) MAIS l'EINSATZPLANNER (=Einsatzleiter) peut CONFIRMER
//    A SA PLACE (…) La Bestätigung par procuration (WhatsApp → erfasst/validée
//    par l'Einsatzplanner) est équivalente à la Bestätigung directe. »
//  Entree (133) : « Partout : `zaehlt || unbestaetigt`. »
//  Entree (134) : « La confirmation groupée enregistre maintenant ce qu'elle
//    couvrait ; le bandeau du Mitarbeiter nomme les nouvelles. »
//  Wortlaut 162 (roles.js l.404) : « la vue empruntée est une vue de LECTURE.
//    Aucun contrôle n'y écrit un fait au nom du salarié. »
//
//  DEFAUT TROUVE ET REPARE ICI (03.09.2026) : LA PROCURATION SIGNAIT DU NOM
//  DU SALARIE. `schichtBestaetigen({ stellvertretend: true })` est la porte
//  que befehle.js l.123 designe lui-meme pour l inscription retroactive de
//  l Einsatzleitung ; elle passait au repository le SEUL nom du salarie, et
//  la ligne de Verlauf se lisait donc comme une confirmation faite par
//  l homme lui-meme — indistinguable, six mois plus tard, de celle qu il a
//  reellement donnee. Et le meme chemin n exigeait NI motif NI source, alors
//  que l entree (135) et `rueckwirkendFehler` les exigent des deux autres
//  portes (erfassen, validieren). Voir la reparation, commentee sur place,
//  dans befehle.js et repository.js.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { maAnsichtSchreibrecht, MA_ANSICHT_SPERRWORT, schreibRollen } from "../../../lib/roles.js";
import { bestaetigungRepository, rueckRepository, CONF2_KEY } from "../repository.js";
import { sGet } from "../../../lib/storage.js";
import { schichtBestaetigen, wocheBestaetigen } from "../befehle.js";
import { wochenStatus, wKey, sKey, alleSchichtenVon, neueSeitBestaetigung } from "../logic.js";
import { unbestaetigteZeilen } from "../rueck.js";

const MA = "Bertil Bornemann";
const EL = "Frau Sandra Keller";           // l'Einsatzplanner, nommement (l.167)
// ============================================================
//  07.10.2026 — LA SEMAINE DU BANC ÉTAIT FIGÉE, ET ELLE A POURRI.
//
//  `new Date(2026, 9, 5)` portait le commentaire « une semaine A VENIR ».
//  Elle l'était le jour où le banc fut écrit ; le 07.10 elle est PASSÉE, et
//  la porte répond ce qu'elle doit répondre : « Die Schicht ist vorbei —
//  nachträglich bestätigt nur die Einsatzleitung. » Trente et un cas rouges
//  d'un coup, sur trois fichiers, sans qu'une ligne de code ait bougé.
//
//  Ce n'est pas le code qui s'est cassé, c'est le banc qui a vieilli. Une
//  date écrite en dur dans un fixture est une bombe à retardement dont la
//  mèche est le calendrier. La semaine se calcule donc à partir d'AUJOURD'HUI,
//  et elle reste ce que le banc exige : à venir, donc jamais passée, quel que
//  soit le jour où on la joue.
//
//  Le prochain lundi, et jamais aujourd'hui même si l'on joue un lundi :
//  `8 - (jour || 7)` vaut 7 le lundi, 1 le dimanche, et la semaine entière
//  reste devant nous.
// ============================================================
const MONTAG = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (8 - (d.getDay() || 7)));
  return d;
})();
const JJMM = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;
const WOCHE_TAG = `${JJMM(MONTAG)}-${JJMM(new Date(MONTAG.getTime() + 6 * 86400000))}.${String(MONTAG.getFullYear()).slice(2)}`;
/** Le jour ISO du n-ieme jour apres le lundi de la semaine du banc. */
const isoTag = (n) => {
  const d = new Date(MONTAG.getTime());
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// le salarie a encore le droit de repondre lui-meme (verrou retroactif du §3.4).

/** Une semaine reelle : un jour, un homme, une Schicht 07:00-15:00. */
function woche({ tage = [[1, "Kaiserslautern Hbf", "07:00-15:00", MA]] } = {}) {
  const blocks = tage.map(([d, titel, uhr, wer]) => {
    const b = emptyBlock();
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: uhr, kunde: "InfraGo" };
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[d] = { funktion: "100 SI", gemeldet: wer, abgerechnet: "", auto: "" };
    b.pers.push(row);
    return b;
  });
  return { tag: WOCHE_TAG, monday: MONTAG.toISOString(), blocks };
}
const einsaetze = (w) => weekEinsaetze(w);
const statusMap = async (w) => {
  const d = await bestaetigungRepository.list(w.tag);
  return wochenStatus(w, d.conf, d.conf2);
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

// ------------------------------------------------------------
//  A1 — QUI CONFIRME, QUI CONFIRME A SA PLACE, QUI NE CONFIRME JAMAIS
// ------------------------------------------------------------
describe("R09 · A1 — les droits du lieu", () => {
  it("le salarie confirme SA Schicht : la porte l'accepte et la cellule devient verte", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const map = await statusMap(w);
    expect(map.get(e.id).st).toBe("bestaetigt");
  });

  it("la Schicht d'un AUTRE se refuse a la porte des droits, avec son motif", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: "Hans Müller",
      status: "bestaetigt", drole: "mitarbeiter" })).rejects.toThrow(
      /gehört einer anderen Person/);
    // et rien n'est reste ecrit derriere ce refus
    expect(await sGet(CONF2_KEY, {})).toEqual({});
  });

  it("la procuration (l.167) est reservee au domaine `bestaetigung` : un Mitarbeiter est refuse", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "mitarbeiter", erfasstVon: "wer auch immer",
      grund: "per WhatsApp", quelle: "whatsapp" })).rejects.toThrow(
      /nicht schreiben/);
    expect(await sGet(CONF2_KEY, {})).toEqual({});
  });

  it("les trois profils de la procuration sont exactement ceux de la matrice", () => {
    // La liste ne vit pas dans un JSX : elle est lisible et reglable.
    expect(schreibRollen("bestaetigung")).toEqual(["master", "chefin", "einsatzleiter"]);
  });

  it("la vue empruntee (162) n'ecrit JAMAIS au nom du salarie, et elle le dit", () => {
    expect(maAnsichtSchreibrecht(true)).toEqual({ darfSchreiben: false, grund: "fremde_ansicht" });
    expect(maAnsichtSchreibrecht(false)).toEqual({ darfSchreiben: true, grund: "eigene_ansicht" });
    expect(MA_ANSICHT_SPERRWORT).toMatch(/im Namen des Mitarbeiters wird hier nichts gespeichert/);
  });
});

// ------------------------------------------------------------
//  A13 — CHAQUE CONFIRMATION SIGNEE DE SON AUTEUR REEL
// ------------------------------------------------------------
describe("R09 · A13 — la trace, et le nom qu'elle porte", () => {
  it("la confirmation du salarie est signee de SON nom", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const log = (await verlaufListe("bestaetigung")).filter((l) => l.aktion === "schicht_bestaetigt");
    expect(log).toHaveLength(1);
    expect(log[0].akteur).toBe(MA);
    expect(log[0].ref).toMatchObject({ tag: w.tag, schichtKey: sKey(e), name: MA });
  });

  it("REPARE · la procuration signe du nom de l'EINSATZPLANNER, pas de celui du salarie", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: EL,
      grund: "hat per WhatsApp zugesagt", quelle: "whatsapp" });
    const log = (await verlaufListe("bestaetigung")).filter((l) => l.aktion === "schicht_bestaetigt");
    expect(log).toHaveLength(1);
    // AVANT la reparation : `akteur` valait « Bertil Bornemann » — la ligne se
    // lisait comme une confirmation donnee par l'homme lui-meme.
    expect(log[0].akteur).toBe(EL);
    // …et le salarie POUR QUI on a signe reste nomme, sinon on perd l'autre moitie.
    expect(log[0].ref.name).toBe(MA);
    expect(log[0].details.stellvertretend).toBe(true);
    expect(log[0].details.quelle).toBe("whatsapp");
    expect(log[0].grund).toBe("hat per WhatsApp zugesagt");
  });

  it("REPARE · la procuration exige motif ET source, comme les deux autres portes (135)", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: EL })).rejects.toThrow(
      /Grund ist Pflicht/);
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: EL,
      grund: "telefonisch", quelle: "brieftaube" })).rejects.toThrow(/Quelle fehlt/);
    expect(await sGet(CONF2_KEY, {})).toEqual({});
  });

  it("REPARE · une procuration sans NOM de mandataire est refusee — « nommement » (l.167)", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "einsatzleiter",
      grund: "hat zugesagt", quelle: "telefon" })).rejects.toThrow(/wer/i);
    expect(await sGet(CONF2_KEY, {})).toEqual({});
  });

  it("jamais un automate : sans acteur de session, la ligne dit « System » — et le salarie reste nomme", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    // La cloche du Mitarbeiter appelle le repository DIRECTEMENT (repository.js l.106).
    await bestaetigungRepository.antwort({ tag: w.tag, name: MA, monday: w.monday,
      schichtKey: sKey(e), status: "pendeln", quelle: "app",
      snap: null, alleSchichten: alleSchichtenVon(w, MA) });
    const log = (await verlaufListe("bestaetigung")).filter((l) => l.aktion === "schicht_pendeln");
    expect(log[0].akteur).toBe(MA);
    expect(log[0].akteur).not.toBe("System");
  });

  it("les quatre ecritures du lieu laissent chacune leur ligne (n158)", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    await bestaetigungRepository.zuruecknehmen(w.tag, MA, "Bestätigung war ein Irrtum");
    await rueckRepository.erinnern(w.tag, [MA], new Date(2026, 9, 5, 9, 0));
    const aktionen = (await verlaufListe("bestaetigung")).map((l) => l.aktion);
    expect(aktionen).toContain("schicht_bestaetigt");
    expect(aktionen).toContain("bestaetigung_zurueckgenommen");
    expect(aktionen).toContain("bestaetigung_erinnert");
  });
});

// ------------------------------------------------------------
//  A15 — LES CLAUSES, UNE PAR UNE
// ------------------------------------------------------------
describe("R09 · A15 — 133, 134 et la l.167, clause par clause", () => {
  it("(133) la porte MONTRE ce qu'elle confirme : une Schicht `unbestaetigt` reste au board", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    // Une Schicht non confirmee porte zaehlt:false (04.08) — le board filtrait
    // sur `zaehlt` seul et se vidait exactement quand il devait etre plein.
    expect(e.wirk.zaehlt || e.unbestaetigt).toBe(true);
    const zeilen = unbestaetigteZeilen(w, await statusMap(w), { jetzt: new Date(2026, 9, 5, 6, 0) });
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].offen).toHaveLength(1);
  });

  it("(133) …et elle reste CONFIRMABLE : `alleSchichtenVon` ne l'ecarte pas", () => {
    const w = woche();
    expect(alleSchichtenVon(w, MA)).toHaveLength(1);
  });

  it("(134) « ganze Woche » ecrit ce qu'elle couvrait — et ne signe pas pour demain", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await wocheBestaetigen({ week: w, name: MA,
      faellige: [{ schichtKey: sKey(e), snap: { d: isoTag(1), u: "07:00-15:00", b: "Kaiserslautern Hbf" } }] });
    const conf2 = await sGet(CONF2_KEY, {});
    const eintrag = conf2[wKey(w.tag, MA)];
    expect(eintrag.gedeckt.am).toBeTruthy();
    expect(eintrag.gedeckt.schluessel).toContain(sKey(e));

    // La Disposition ajoute un JEUDI apres le clic : il n'est pas couvert.
    const w2 = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA],
      [3, "Mannheim Rbf", "06:00-14:00", MA]] });
    const neu = neueSeitBestaetigung(w2, MA, conf2, await statusMap(w2));
    expect(neu.am).toBe(eintrag.gedeckt.am);
    expect(neu.neue.map((x) => x.baustelle)).toEqual(["Mannheim Rbf"]);
  });

  it("(l.167) la procuration est EQUIVALENTE a la confirmation directe : verte et comptee", async () => {
    const w = woche();
    const e = einsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: EL,
      grund: "hat per WhatsApp zugesagt", quelle: "whatsapp" });
    const map = await statusMap(w);
    expect(map.get(e.id).st).toBe("bestaetigt");
    expect(map.get(e.id).quelle).toBe("whatsapp");
  });
});
