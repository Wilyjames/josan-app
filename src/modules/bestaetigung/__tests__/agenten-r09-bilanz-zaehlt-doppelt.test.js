// ============================================================
//  R09 · MESURE — LE BILAN DE LA SEMAINE COMPTE UN HOMME DEUX FOIS.
//
//  CE QUI L'A FAIT NAÎTRE. A2 du dossier R9 demande UN chiffre suivi de bout
//  en bout : « le clic du salarié, l'état de la cellule, le tableau des non
//  confirmés, la relance éteinte, la Bilanz ». `wochenBilanz` (logic.js
//  l.298-312) est le dernier maillon : c'est lui qui dit « n von m
//  Mitarbeitern bestätigt » à la Disposition, et ses `minuten` sont les heures
//  qui comptent bestätigt (règle verte).
//
//  Or dans le MÊME fichier, `zaehlende` (l.198-199) et `legacyProjektion`
//  (l.203-206) posent la question « est-ce le même homme ? » à `gleicherName`,
//  comme le n°320 l'a imposé — tandis que `wochenBilanz` INDEXE
//  `proName.set(e.name, …)` (l.305) avec le nom brut de la cellule. Deux
//  lectures du même fait dans quinze lignes d'écart : c'est la définition du
//  n°321, et depuis le n°345 (Wortlaut 169, décision du 26.08) la casse ne
//  distingue plus deux hommes.
//
//  CE QUI EST MESURÉ. Une semaine construite avec `emptyBlock`, un seul
//  salarié écrit « Hans Müller » mardi et « hans müller » jeudi, une seule
//  entrée `state:conf2` (la clé est commune, `wKey` le prouve ci-dessous)
//  couvrant les DEUX Schichten. On lit ensuite `wochenBilanz` et
//  `legacyProjektion` sur la MÊME statusMap. Aucun chiffre supposé.
// ============================================================
import { describe, it, expect } from "vitest";
import { alsBerlin } from "../../../lib/dates.js";   // h125 : une heure de Schicht est une heure de Berlin, quelle que soit l'horloge de la machine (Z5, 24.12.)
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import {
  wKey, sKey, wochenStatus, wochenBilanz, legacyProjektion, offeneVon,
  schnappschuss, fingerprint, neueSeitBestaetigung, schichtEnde,
} from "../logic.js";
import { relanceStufe, RELANCE_REGELN_STANDARD } from "../versionierung.js";

const NOM_A = "Hans Müller";
const NOM_B = "hans müller";   // même homme (n°345 / Wortlaut 169)

function KW32() {
  const mk = (titel, d, uhr, wer) => {
    const b = emptyBlock();
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: uhr, kunde: "InfraGo" };
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[d] = { funktion: "100 SI", gemeldet: wer, abgerechnet: "", auto: "" };
    b.pers.push(row);
    return b;
  };
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(),
    blocks: [mk("Kaiserslautern Hbf", 1, "07:00-15:00", NOM_A),
      mk("Mannheim Rbf", 3, "06:00-14:00", NOM_B)] };
}

/** conf2 : les DEUX Schichten confirmées, sous l'unique clé de semaine. */
function confAlleGruen(w) {
  const schichten = {};
  for (const e of weekEinsaetze(w)) {
    const snap = schnappschuss(e, w.monday);
    schichten[sKey(e)] = { st: "bestaetigt", ts: "2026-08-02T10:00:00.000Z", quelle: "app",
      v: fingerprint(snap), snap };
  }
  return { [wKey(w.tag, NOM_A)]: { ts: "2026-08-02T10:00:00.000Z", schichten } };
}

describe("R09 · A2 — le chiffre de la Bilanz, suivi de bout en bout", () => {
  it("SAIN · la clé de semaine est UNE ; les deux cellules tombent au même endroit", () => {
    const w = KW32();
    expect(wKey(w.tag, NOM_A)).toBe(wKey(w.tag, NOM_B));
    expect(Object.keys(confAlleGruen(w))).toHaveLength(1);
  });

  it("SAIN · la projection v1 connaît son homme : les deux Schichten vertes ⇒ semaine verte", () => {
    const w = KW32();
    const st = wochenStatus(w, {}, confAlleGruen(w));
    expect(legacyProjektion(w, NOM_A, st)).toBe(true);
    expect(legacyProjektion(w, NOM_B, st)).toBe(true);
    expect(offeneVon(w, NOM_A, st)).toHaveLength(0);
  });

  it("DÉFAUT · un seul salarié planifié ⇒ `gesamt` vaut 1, pas 2", () => {
    const w = KW32();
    const b = wochenBilanz(w, wochenStatus(w, {}, confAlleGruen(w)));
    // MESURE : { gruen: 2, gesamt: 2, minuten: 960 } — la Disposition lit
    // « 2 von 2 Mitarbeitern bestätigt » pour UN homme. Le même écran, deux
    // lignes plus haut, dit « 1 Mitarbeiter » via `legacyProjektion`.
    expect(b.gesamt).toBe(1);
  });

  it("DÉFAUT · à moitié confirmé, la Bilanz n'annonce pas un homme tout vert", () => {
    const w = KW32();
    const conf2 = confAlleGruen(w);
    const k = wKey(w.tag, NOM_A);
    // seule la Schicht de mardi reste confirmée ; jeudi retombe à offen
    const jeudi = weekEinsaetze(w).find((e) => e.tag === 3);
    delete conf2[k].schichten[sKey(jeudi)];
    const b = wochenBilanz(w, wochenStatus(w, {}, conf2));
    // MESURE : { gruen: 1, gesamt: 2 } — « 1 von 2 bestätigt » alors qu'AUCUN
    // salarié n'a sa semaine verte : `legacyProjektion` rend false pour lui.
    expect(b.gruen).toBe(0);
  });

  it("SAIN · les minutes bestätigt, elles, ne comptent que le vert — et rien deux fois", () => {
    const w = KW32();
    const b = wochenBilanz(w, wochenStatus(w, {}, confAlleGruen(w)));
    // 8 h brutes moins la pause légale, deux fois (netMinutes) — et pas un
    // quart d'heure de plus : le nom écrit deux fois ne double pas les heures.
    expect(b.minuten).toBe(450 + 450);
    expect(wochenBilanz(w, wochenStatus(w, {}, {})).minuten).toBe(0);
  });
});

describe("R09 · A5 — les bords que la Bilanz et la relance doivent tenir", () => {
  it("SAIN · une semaine vide, une semaine nulle : zéro partout, aucune exception", () => {
    expect(wochenBilanz(null, new Map())).toEqual({ gruen: 0, gesamt: 0, minuten: 0 });
    const vide = { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [emptyBlock()] };
    expect(wochenBilanz(vide, new Map())).toEqual({ gruen: 0, gesamt: 0, minuten: 0 });
    expect(legacyProjektion(vide, NOM_A, new Map())).toBe(false);
    expect(neueSeitBestaetigung(vide, NOM_A, {}, new Map())).toEqual({ am: null, neue: [] });
  });

  it("SAIN · minuit franchi : une Schicht 22:00-06:00 finit le LENDEMAIN", () => {
    const b = emptyBlock();
    b.titles[1] = "Nachtbaustelle";
    b.days[1] = { ...b.days[1], uhrzeit: "22:00-06:00", kunde: "InfraGo" };
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[1] = { funktion: "100 SI", gemeldet: NOM_A, abgerechnet: "", auto: "" };
    b.pers.push(row);
    const w = { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
    const e = weekEinsaetze(w)[0];
    expect(schichtEnde(e, w.monday).getTime()).toBe(alsBerlin(new Date(2026, 7, 5, 6, 0)).getTime());
  });

  it("SAIN · l'escalade tient ses bornes exactes (96 / 48 / 24 / 8) et le passé", () => {
    const s = (h) => relanceStufe({ stundenBisStart: h }).stufe;
    expect(RELANCE_REGELN_STANDARD).toEqual({ einfachAb: 96, prioritaerAb: 48, elAlarmAb: 24, ersatzAb: 8 });
    expect(s(120)).toBe("keine");
    expect(s(96)).toBe("einfach");
    expect(s(48)).toBe("prioritaer");
    expect(s(24)).toBe("el_alarm");
    expect(s(8)).toBe("ersatz");
    expect(s(0)).toBe("ersatz");
    expect(relanceStufe({ stundenBisStart: -1 }).text).toMatch(/Vergangenheit/);
    expect(relanceStufe({ stundenBisStart: 4, bestaetigt: true }).stufe).toBe("keine");
    expect(relanceStufe({ stundenBisStart: 200, abgelehnt: true }).stufe).toBe("ersatz");
  });

  it("DÉFAUT · une durée illisible n'a pas le droit de dire « noch früh genug »", () => {
    // Entrée plausible : `stundenBisNaechste` (UnbestaetigtBoard.jsx l.42-55)
    // rend `min` sans jamais vérifier que le calcul a abouti — une date de jour
    // illisible, et `h` vaut NaN. Toutes les comparaisons `<=` de `relanceStufe`
    // sont alors fausses, et la fonction retombe sur son dernier `return`.
    // MESURE : { stufe: "keine", text: "noch früh genug" } — donc AUCUNE puce à
    // l'écran (l.244) pour un salarié qui n'a rien confirmé.
    expect(relanceStufe({ stundenBisStart: NaN }).stufe).not.toBe("keine");
  });
});
