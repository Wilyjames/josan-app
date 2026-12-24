// ============================================================
//  R09 · BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A2 · UN CHIFFRE SUIVI DE BOUT EN BOUT — A3 · LE CYCLE DE VIE
//  A11 · L ARGENT — A12 · LE TEMPS
//
//  CE QUE LE DOSSIER DEMANDE, mot pour mot :
//   · A2  — « Une confirmation suivie : le clic du salarie, l etat de la
//            cellule, le tableau des non confirmes, la relance eteinte, la
//            Bilanz. »
//   · A3  — « Une demande de confirmation : nait avec la pose, se confirme ou
//            se refuse (avec motif), expire, se relance ; ce qu une Schicht
//            annulee en fait (frontiere R10 : l etalon n184, plus d actions
//            sur une annulee). »
//   · A11 — « La confirmation ne paie pas, mais elle date : ce que la tardive
//            change aux heures comptees (frontiere R1, R10). »
//   · A12 — « La tardive ; la fenetre de relance ; ganze Woche et demain
//            (134) ; la presence reelle a l heure reelle. »
//
//  LE CHIFFRE SUIVI est UNE Schicht de 07:00 a 15:00 avec 30 min de pause :
//  450 minutes nettes. On le suit sans jamais le supposer : il vaut 0 tant
//  que rien n est confirme (« rien ne se calcule a son nom », l.167 (2)), il
//  vaut 450 au vert, il retombe a 0 au retrait, et il ne vaut JAMAIS 900
//  parce que le nom est ecrit deux fois.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF2_KEY, ERINNER_KEY } from "../repository.js";
import { schichtBestaetigen } from "../befehle.js";
import {
  wochenStatus, wochenBilanz, legacyProjektion, sKey, wKey,
  schichtEnde, selbstAntwortErlaubt, faelligeVon, offeneVon,
  nichtBestaetigbareTage, rueckwirkendeFaellige, schichtEndeAusSnap,
} from "../logic.js";
import { alsBerlin, berlinTeile } from "../../../lib/dates.js";
import { unbestaetigteZeilen, stufeFuer } from "../rueck.js";
import { relanceStufe, RELANCE_REGELN_STANDARD } from "../versionierung.js";

const MA = "Joris Fernbach";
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
/** Un instant de la semaine du banc : le n-ieme jour apres le lundi, a h:m.
 *  Les anciennes dates figees (2026-10-06) nommaient le MARDI ; elles le
 *  nomment toujours, mais dans la semaine qui se calcule, et non dans un
 *  octobre 2026 revolu. */
const am = (n, h = 0, m = 0) => {
  const d = new Date(MONTAG.getTime());
  d.setDate(d.getDate() + n);
  d.setHours(h, m, 0, 0);
  return h || m ? alsBerlin(d) : d;   // une heure de Schicht est une heure de Berlin (h125) ; sans heure : le jour, tel quel
};
const isoTag = (n) => {
  const d = am(n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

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
//  A2 — LE CHIFFRE, DE BOUT EN BOUT
// ------------------------------------------------------------
describe("R09 · A2 — 450 minutes suivies du clic a la Bilanz", () => {
  it("① au depart : cellule rouge, une ligne au board, relance armee, ZERO minute", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    expect(e.net).toBe(450);                       // le chiffre que l'on suit
    const map = await karte(w);
    expect(map.get(e.id).st).toBe("offen");
    const zeilen = unbestaetigteZeilen(w, map, { jetzt: MONTAG });
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].wartend).toBe(1);
    expect(wochenBilanz(w, map)).toEqual({ gruen: 0, gesamt: 1, minuten: 0 });
    expect(legacyProjektion(w, MA, map)).toBe(false);
  });

  it("② le clic du salarie : la cellule verte, le board VIDE, 450 minutes, la semaine verte", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const map = await karte(w);
    expect(map.get(e.id).st).toBe("bestaetigt");
    expect(unbestaetigteZeilen(w, map, { jetzt: MONTAG })).toHaveLength(0);
    expect(wochenBilanz(w, map)).toEqual({ gruen: 1, gesamt: 1, minuten: 450 });
    expect(legacyProjektion(w, MA, map)).toBe(true);
  });

  it("③ la relance s'eteint sur un vert — meme a quatre heures du depart", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const map = await karte(w);
    expect(relanceStufe({ stundenBisStart: 4, bestaetigt: map.get(e.id).st === "bestaetigt" }).stufe)
      .toBe("keine");
  });

  it("④ le retrait rend le chiffre : 450 → 0, et la ligne revient au board", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    await bestaetigungRepository.zuruecknehmen(w.tag, MA, "Bestätigung war ein Irrtum");
    const map = await karte(w);
    expect(wochenBilanz(w, map).minuten).toBe(0);
    expect(unbestaetigteZeilen(w, map, { jetzt: MONTAG })).toHaveLength(1);
  });

  it("⑤ le meme homme ecrit sous deux casses ne fait ni deux lignes ni deux fois 450", async () => {
    const w = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", "Hans Müller", ""],
      [3, "Mannheim Rbf", "07:00-15:00", "hans müller", ""]] });
    const map = await karte(w);
    expect(unbestaetigteZeilen(w, map, { jetzt: MONTAG })).toHaveLength(1);
    expect(wochenBilanz(w, map).gesamt).toBe(1);
    expect(wKey(TAG, "Hans Müller")).toBe(wKey(TAG, "hans müller"));
  });
});

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE D UNE DEMANDE
// ------------------------------------------------------------
describe("R09 · A3 — naitre, repondre, refuser, se relancer, s'eteindre", () => {
  it("elle NAIT avec la pose : une Schicht posee, une demande ouverte, sans rien ecrire", async () => {
    const w = woche();
    // Aucun magasin n'a ete touche : la demande existe par la seule presence
    // de la Schicht au plan.
    expect(await sGet(CONF2_KEY, {})).toEqual({});
    expect(offeneVon(w, MA, await karte(w))).toHaveLength(1);
  });

  it("elle se REFUSE avec motif — et un refus sans motif n'est pas un refus", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await expect(schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      drole: "mitarbeiter" })).rejects.toThrow(/Ablehnungsgrund ist Pflicht/);
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      grund: "Privater Termin.", drole: "mitarbeiter" });
    const map = await karte(w);
    expect(map.get(e.id).st).toBe("abgelehnt");
    expect(map.get(e.id).grund).toBe("Privater Termin.");
  });

  it("un refus reste au board — c'est le cas le PLUS urgent, pas un dossier clos", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      grund: "krank", drole: "mitarbeiter" });
    const zeilen = unbestaetigteZeilen(w, await karte(w), { jetzt: MONTAG });
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].abgelehnt).toHaveLength(1);
    expect(relanceStufe({ stundenBisStart: 200, abgelehnt: true }).stufe).toBe("ersatz");
  });

  it("elle se RELANCE, et l'escalade monte d'un cran par geste — jamais par cellule", async () => {
    const w = woche();
    await rueckRepository.erinnern(w.tag, [MA], new Date(2026, 9, 5, 9, 0));
    await rueckRepository.erinnern(w.tag, [MA], new Date(2026, 9, 5, 15, 0));
    const erinner = await sGet(ERINNER_KEY, {});
    expect(erinner[wKey(TAG, MA)]).toHaveLength(2);
    expect(stufeFuer(erinner[wKey(TAG, MA)])).toBe(3);
  });

  it("frontiere R10 · une Schicht STORNIERT sort du cycle : plus de demande, plus de ligne", async () => {
    const w = woche({ tage: [[1, "Kaiserslautern Hbf", "07:00-15:00", MA, "Storniert"]] });
    const e = weekEinsaetze(w)[0];
    expect(e.wirk.zaehlt).toBe(false);
    expect(e.unbestaetigt).toBeFalsy();
    const map = await karte(w);
    expect(map.has(e.id)).toBe(false);
    expect(unbestaetigteZeilen(w, map, { jetzt: MONTAG })).toHaveLength(0);
    expect(offeneVon(w, MA, map)).toHaveLength(0);
    // …et le jour est NOMME comme inconfirmable, motif « zaehlt_nicht » (n192).
    expect(nichtBestaetigbareTage(w, MA, map, { now: MONTAG, tagName: () => "Dienstag" }))
      .toEqual([{ tag: 1, name: "Dienstag", grund: "zaehlt_nicht" }]);
  });
});

// ------------------------------------------------------------
//  A11 — L ARGENT : elle ne paie pas, elle DATE
// ------------------------------------------------------------
describe("R09 · A11 — les minutes que la confirmation ouvre", () => {
  it("« rien ne se calcule a son nom » : zero minute tant que c'est rouge (l.167 (2))", async () => {
    const w = woche();
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(0);
  });

  it("seul le VERT compte : pendeln et abgelehnt ne paient pas une minute", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "pendeln",
      drole: "mitarbeiter" });
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(0);
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "abgelehnt",
      grund: "krank", drole: "mitarbeiter" });
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(0);
  });

  it("la confirmation DATE : l'entree porte son horodatage, et il ouvre la porte", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    const avant = new Date().toISOString();
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    const conf2 = await sGet(CONF2_KEY, {});
    const eintrag = conf2[wKey(TAG, MA)].schichten[sKey(e)];
    expect(eintrag.ts >= avant).toBe(true);
    expect(eintrag.v).toBeTruthy();               // l'empreinte de la version confirmee
    expect(eintrag.snap.u).toBe("07:00-15:00");
  });

  it("la TARDIVE (frontiere R1/R10) ne rattrape rien toute seule : la Schicht deplacee repasse orange", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      drole: "mitarbeiter" });
    expect(wochenBilanz(w, await karte(w)).minuten).toBe(450);
    // La Disposition deplace la Schicht APRES la confirmation. (22.10, ordre
    // de Proprietaire : l'horaire seul ne perime plus — la Baustelle, si.)
    const w2 = woche({ tage: [[1, "Worms Hbf", "07:00-15:00", MA, ""]] });
    const map2 = await karte(w2);
    expect(map2.get(weekEinsaetze(w2)[0].id).st).toBe("geaendert");
    // …et les minutes ne comptent plus : le vert vaut a la VERSION confirmee.
    expect(wochenBilanz(w2, map2).minuten).toBe(0);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS
// ------------------------------------------------------------
describe("R09 · A12 — la fin de Schicht, la fenetre de relance, la tardive", () => {
  it("la fin de Schicht est l'heure REELLE, minuit franchi compris", () => {
    const e = { tag: 1, von: "07:00", bis: "15:00" };
    expect(berlinTeile(schichtEnde(e, MONTAG.toISOString())).stunde).toBe(15);
    const nuit = { tag: 1, von: "22:00", bis: "06:00" };
    const fin = schichtEnde(nuit, MONTAG.toISOString());
    expect(fin.getDate()).toBe(am(2).getDate());   // le lendemain du mardi, pas le mardi
    expect(berlinTeile(fin).stunde).toBe(6);
  });

  it("le salarie repond lui-meme JUSQU'A la fin, pas apres — a la minute", () => {
    const e = { tag: 1, von: "07:00", bis: "15:00" };
    expect(selbstAntwortErlaubt(e, MONTAG.toISOString(), am(1, 14, 59))).toBe(true);
    expect(selbstAntwortErlaubt(e, MONTAG.toISOString(), am(1, 15, 0))).toBe(true);
    expect(selbstAntwortErlaubt(e, MONTAG.toISOString(), am(1, 15, 1))).toBe(false);
  });

  it("la porte de la SEMAINE lit la meme heure depuis le SNAPSHOT — un seul juge", () => {
    const snap = { d: isoTag(1), u: "07:00-15:00", b: "Kaiserslautern Hbf" };
    expect(berlinTeile(schichtEndeAusSnap(snap)).stunde).toBe(15);
    expect(rueckwirkendeFaellige([{ schichtKey: "b0:t1:p0", snap }],
      am(1, 14, 0))).toHaveLength(0);
    expect(rueckwirkendeFaellige([{ schichtKey: "b0:t1:p0", snap }],
      am(1, 18, 0))).toHaveLength(1);
  });

  it("le compteur du bouton et l'acte ont le MEME juge : `faellige` tombe a zero apres l'heure", async () => {
    const w = woche();
    const map = await karte(w);
    expect(faelligeVon(w, MA, map, am(1, 9, 0))).toHaveLength(1);
    expect(faelligeVon(w, MA, map, am(1, 18, 0))).toHaveLength(0);
    // …et le jour est NOMME, motif « vorbei » — le bouton ne dit plus (1) en silence.
    expect(nichtBestaetigbareTage(w, MA, map,
      { now: am(1, 18, 0), tagName: () => "Dienstag" }))
      .toEqual([{ tag: 1, name: "Dienstag", grund: "vorbei" }]);
  });

  it("la fenetre de relance a ses quatre bornes exactes, et un NaN ne dit pas « noch früh genug »", () => {
    expect(RELANCE_REGELN_STANDARD).toEqual({ einfachAb: 96, prioritaerAb: 48, elAlarmAb: 24, ersatzAb: 8 });
    expect(relanceStufe({ stundenBisStart: 120 }).stufe).toBe("keine");
    expect(relanceStufe({ stundenBisStart: 96 }).stufe).toBe("einfach");
    expect(relanceStufe({ stundenBisStart: 48 }).stufe).toBe("prioritaer");
    expect(relanceStufe({ stundenBisStart: 24 }).stufe).toBe("el_alarm");
    expect(relanceStufe({ stundenBisStart: 8 }).stufe).toBe("ersatz");
    expect(relanceStufe({ stundenBisStart: NaN }).stufe).toBe("einfach");
    expect(relanceStufe({ stundenBisStart: -1 }).text).toMatch(/Vergangenheit/);
  });

  it("la tardive laisse sa ligne au journal comme toute autre reponse", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt",
      stellvertretend: true, drole: "einsatzleiter", erfasstVon: "Sandra Keller",
      grund: "nachtraeglich per Telefon", quelle: "telefon" });
    const log = await verlaufListe("bestaetigung");
    expect(log.some((l) => l.aktion === "schicht_bestaetigt" && l.details.quelle === "telefon"))
      .toBe(true);
  });
});
