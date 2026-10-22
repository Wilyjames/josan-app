// ============================================================
//  ORDRE PAIE n°4 — « LE CALCUL DU LOHN DOIT ETRE PRECIS »
//
//  Regle de Wilfrid, 22.10.2026 22 h 15 (ses mots), verifiee a la source :
//  CONSIGNES-SIM5.md §0 bis, branche sim5/kampagne, commit 59a1a0f5c.
//  Exigence (1) de cette entree, citee : « LA PAIE EST EXACTE AU CENTIME :
//  chaque montant de la paie d un Mitarbeiter se recalcule a la main depuis
//  ses Istzeiten, son taux, ses supplements […] et le resultat de l app est
//  IDENTIQUE a ce calcul manuel, pour les cinq salaries de la fixture
//  (SOLL-RECALCUL.json porte les oracles) […] toute difference, meme d un
//  centime, est un ECART (jamais arrondie dans l autre sens). »
//
//  CE QUE CE BANC MESURE, ET CE QU IL NE MESURE PAS.
//  Il compare les MONTANTS DE LA PAIE rendus par les fonctions de la maison
//  aux oracles de la campagne, en CENTIMES ENTIERS, sans tolerance. Les
//  oracles ne sont pas recopies ici : ils sont LUS dans
//  docs/.../SOLL-RECALCUL.json — si la campagne corrige un oracle, le banc
//  suit, et s il disparait le banc le dit (clause ⓿).
//  Les oracles WAGES-*, COST-*, REVENUE-*, RESULT-*, PROJECT-* et COMPANY-*
//  sont l exigence (2) de la meme entree — « TOUS LES COUTS REMONTENT » —
//  dont la meme entree nomme la ligne de correction : O5 (statistik/ln).
//  Ils ne sont pas a moi et ce banc ne les touche pas.
//
//  LE CALCUL CENTRAL N EST PAS REECRIT ICI. L ordre est explicite : « tu lis
//  sa fonction, tu n en fais pas une seconde. » Ce banc n implemente aucune
//  regle de paie : il appelle lohnVoll (lib/lohn.js:762, le montant d UNE
//  Schicht), rateFor, grundlohnAm, netMinutes, bueroLohnMonat et azkMonat —
//  les fonctions de la maison, celles que la fixture elle-meme nomme comme
//  adaptateurs (payment_parameters.source_adapters_to_verify). Le « calcul a
//  la main » est dans les oracles ; le banc ne fait que l arithmetique de
//  comparaison.
//
//  DONNEES : la fixture de campagne 03-FIXTURE-5-MA.json (personnes
//  fictives, domaine .invalid), transposee dans la forme stammdaten de la
//  maison. Les noms portent le prefixe P-PAIE4- pour ne croiser aucun autre
//  banc.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  lohnVoll, rateFor, grundlohnAm, netMinutes, geldLinie, statusWirkung,
} from "../../../lib/lohn.js";
import { azkMonat, azkKette } from "../../../lib/vertrag.js";
import { bueroLohnMonat } from "../buero.js";
import { abzuegeJeMitarbeiter } from "../logic.js";
import { konditionenAnwenden } from "../konditionen.js";

const BASIS = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21";
const lies = (p) => JSON.parse(readFileSync(`${BASIS}/${p}`, "utf8"));
const RECALCUL = lies("SOLL-RECALCUL.json");
const FIXTURE = lies("paket/03-FIXTURE-5-MA.json");

/** L oracle de la campagne, en centimes entiers. Absent = le banc rougit,
 *  il ne devine pas un chiffre (clause ⓿ le dit nommement). */
const oracle = (id) => {
  const l = (RECALCUL.lignes || []).find((x) => x.id === id);
  if (!l) throw new Error(`oracle absent de SOLL-RECALCUL.json : ${id}`);
  return l.soll_contrat;
};
/** L euro de l app en CENTIMES. Pas d arrondi complaisant : on multiplie
 *  l euro exact par 100 et on exige l entier de l oracle a 1e-9 — un
 *  dixieme de centime de derive serait donc deja vu. */
const ct = (eur) => Number(eur) * 100;
const EXACT = 9;   // chiffres apres la virgule exiges sur un CENTIME

// ---- la fixture, dans la forme de la maison ----------------
const MAS = FIXTURE.employees.map((e) => ({
  id: e.id, name: `P-PAIE4-${e.name}`, vertrag: "vollzeit_168", steuerklasse: "1",
}));
const nomDe = (id) => MAS.find((m) => m.id === id).name;
/** payment_parameters.function_bonus_sources : bareme GLOBAL 150 SA +2, 100 SI +1 ;
 *  M05 surcharge INDIVIDUELLE 150 SA +3. C est exactement la forme que la maison
 *  porte deja (loehne[id].zusaetze sinon sd.funktionsZusaetze — zusatzFuer). */
const loehne = {};
for (const e of FIXTURE.employees) {
  loehne[e.id] = { std: e.grundlohn_cents / 100 };
  if (e.function_bonus_mode === "individual") {
    loehne[e.id].zusaetze = { "150": e.function_bonus_cents / 100 };
  }
}
const SD = Object.freeze({
  mitarbeiter: MAS,
  loehne,
  funktionsZusaetze: { "150": 2, "100": 1 },
  // payment_parameters : supplements_for_base 0, vma_for_base 0 — le
  // checkpoint BASE ne porte AUCUNE majoration. Une regle de Zuschlag ici
  // fausserait la mesure au lieu de la faire.
  zuschlaege: { feiertage: [], regeln: [] },
  vertragStunden: {},
});
const STATUS = "Erfolgreich";
/** Une Schicht de la fixture, dans la forme de la maison. */
const schicht = (d) => ({
  id: `p4-${d.id}`, name: nomDe(d.employee), funktion: d.function,
  date: d.date, von: d.start, bis: d.end,
  net: netMinutes(d.start, d.end),   // la maison compte les minutes, pas moi
  status: STATUS, wirk: statusWirkung(STATUS),
});
const SCHICHTEN = FIXTURE.day_shifts.map(schicht);
const paie = (s) => lohnVoll(SD, s, s.date, null);

afterEach(() => { konditionenAnwenden(null); });

describe("ORDRE PAIE n°4 ⓿ les oracles viennent de la campagne, pas de moi", () => {
  it("SOLL-RECALCUL.json est lu, et il porte bien les oracles de la paie", () => {
    expect(RECALCUL.schema).toBe("sim5-soll-recalcul-v1");
    expect(RECALCUL.source.fixture).toBe("03-FIXTURE-5-MA.json");
    // les oracles que CE banc revendique ; un seul absent et le banc rougit
    for (const id of ["SHIFT-GROSS-M01", "SHIFT-GROSS-M02", "SHIFT-GROSS-M03",
      "SHIFT-GROSS-M04", "SHIFT-GROSS-M05", "UP-M03", "BUERO-M05", "GROSS-ALL",
      "PAID-MINUTES", "MONTH-GROSS-M01", "MONTH-GROSS-M02", "MONTH-GROSS-M03",
      "MONTH-GROSS-M04", "MONTH-GROSS-M05", "NIGHT-NET", "RATE-AFTER",
      "AZK-CLOSING", "FINAL-MONTH-GROSS-M05", "FINAL-GROSS-ALL",
      "FINAL-PAID-MINUTES"]) {
      expect(() => oracle(id), `oracle ${id}`).not.toThrow();
    }
  });
  it("la fixture porte les cinq salaries et leurs parametres geles", () => {
    expect(FIXTURE.employee_count).toBe(5);
    expect(FIXTURE.day_shifts).toHaveLength(5);
    expect(FIXTURE.payment_parameters.supplements_for_base).toBe(0);
    expect(FIXTURE.payment_parameters.automatic_overtime_for_base).toBe(false);
  });
});

describe("ORDRE PAIE n°4 ① le brut d une Schicht, au centime", () => {
  it("les minutes payees sont celles de la maison : 08:00-16:30 moins 30 = 480", () => {
    // net_hour_definition de la fixture, mot pour mot, et c est netMinutes
    // qui le dit — pas une constante recopiee dans ce banc.
    expect(FIXTURE.payment_parameters.net_hour_definition)
      .toContain("480 minutes");
    for (const s of SCHICHTEN) expect(s.net, s.id).toBe(480);
  });

  it.each(FIXTURE.day_shifts.map((d) => [d.employee, d]))(
    "%s : le total rendu par lohnVoll est l oracle SHIFT-GROSS, au centime",
    (maId, d) => {
      const L = paie(schicht(d));
      const soll = oracle(`SHIFT-GROSS-${maId}`);
      // le TAUX d abord : Grundlohn + Funktionszusatz, la composition que
      // la fixture decrit (global, sauf M05 qui a sa surcharge)
      const emp = FIXTURE.employees.find((e) => e.id === maId);
      expect(L.rate, `${maId} taux`)
        .toBeCloseTo((emp.grundlohn_cents + emp.function_bonus_cents) / 100, 12);
      // puis L ARGENT, en centimes entiers, sans tolerance
      expect(ct(L.total), `${maId} brut de la Schicht`).toBeCloseTo(soll, EXACT);
      // et le centime AFFICHE (geldLinie, l unique arrondi d argent de la
      // maison) tombe sur le meme entier : rien ne se perd a l affichage
      expect(ct(geldLinie(L.total)), `${maId} centime affiche`).toBeCloseTo(soll, EXACT);
      // BASE ne porte aucune majoration : un Zuschlag ici serait un ecart
      expect(L.zu.sum, `${maId} aucune majoration au checkpoint BASE`).toBe(0);
    },
  );

  it("M05 paie sa surcharge INDIVIDUELLE, pas le bareme global", () => {
    // le piege que la fixture nomme : « aucun taux explicite de fonction ne
    // doit masquer cette composition ». 150 SA vaut +2 pour tous et +3 pour
    // M05 ; si le global gagnait, M05 serait paye 176,00 au lieu de 184,00.
    const m05 = SCHICHTEN.find((s) => s.name === nomDe("M05"));
    expect(ct(paie(m05).total)).toBeCloseTo(oracle("SHIFT-GROSS-M05"), EXACT);
    expect(ct(paie(m05).total)).not.toBeCloseTo(oracle("SHIFT-GROSS-M01"), EXACT);
    expect(rateFor(SD, "M05", "150 SA")).toBe(23);
    expect(rateFor(SD, "M01", "150 SA")).toBe(22);
  });
});

describe("ORDRE PAIE n°4 ② la formation UP, au Grundlohn SEUL", () => {
  it("4 h d UP de M03 valent 76,00 EUR — et surtout PAS 84,00", () => {
    const t = FIXTURE.training;
    const soll = oracle("UP-M03");
    // training_paid_rule : « UP au Grundlohn ». La regle de la fixture dit
    // « aucun Funktionszusatz » : c est grundlohnAm, pas rateFor.
    const grund = grundlohnAm(SD, t.employee, t.date);
    expect(ct(grund * (t.net_minutes / 60)), "UP au Grundlohn").toBeCloseTo(soll, EXACT);
    // LE PIEGE, nomme : si l UP passait par le taux de la fonction, M03
    // toucherait 21,00 x 4 = 84,00 EUR, soit 8,00 EUR de trop.
    const avecZusatz = rateFor(SD, t.employee, "150 SA") * (t.net_minutes / 60);
    expect(ct(avecZusatz)).toBeCloseTo(8400, EXACT);
    expect(ct(avecZusatz)).not.toBeCloseTo(soll, EXACT);
    expect(ct(avecZusatz) - soll, "l ecart qu un UP au taux de fonction creerait")
      .toBeCloseTo(800, EXACT);
  });
});

describe("ORDRE PAIE n°4 ③ le Buero, au Grundlohn du jour", () => {
  it("4 h de bureau de M05 valent 80,00 EUR", () => {
    const o = FIXTURE.office;
    const eintraege = [{ maId: o.employee, datum: o.date,
      stunden: o.net_minutes / 60, geprueft: true }];
    const je = bueroLohnMonat(eintraege, SD, o.date.slice(0, 7), {});
    expect(ct(je[o.employee].betrag), "Buero M05").toBeCloseTo(oracle("BUERO-M05"), EXACT);
    expect(je[o.employee].stunden).toBe(4);
  });
  it("une ecriture NON validee est comptee en heures mais ne paie rien", () => {
    // requires_review: true dans la fixture. La maison le dit deja
    // (`if (!e.geprueft) continue;`) ; le banc le tient, pour que la revue
    // ne puisse pas disparaitre sans qu un rouge le dise.
    const o = FIXTURE.office;
    expect(o.requires_review).toBe(true);
    const je = bueroLohnMonat([{ maId: o.employee, datum: o.date,
      stunden: 4, geprueft: false }], SD, o.date.slice(0, 7), {});
    expect(je[o.employee].erfasst).toBe(4);
    expect(je[o.employee].betrag).toBe(0);
  });
});

describe("ORDRE PAIE n°4 ④ le mois, et la somme de tous", () => {
  const upEur = () => grundlohnAm(SD, "M03", FIXTURE.training.date)
    * (FIXTURE.training.net_minutes / 60);
  const bueroEur = () => bueroLohnMonat([{ maId: "M05", datum: FIXTURE.office.date,
    stunden: FIXTURE.office.net_minutes / 60, geprueft: true }],
  SD, FIXTURE.office.date.slice(0, 7), {}).M05.betrag;

  it.each([["M01", 0], ["M02", 0], ["M03", 1], ["M04", 0], ["M05", 2]])(
    "%s : son mois est la somme de ses lignes, au centime", (maId, extra) => {
      const d = FIXTURE.day_shifts.find((x) => x.employee === maId);
      let eur = paie(schicht(d)).total;
      if (extra === 1) eur += upEur();        // M03 porte son UP
      if (extra === 2) eur += bueroEur();     // M05 porte son Buero
      expect(ct(eur), `mois de ${maId}`).toBeCloseTo(oracle(`MONTH-GROSS-${maId}`), EXACT);
    },
  );

  it("GROSS-ALL : les cinq mois font 980,00 EUR, au centime", () => {
    const somme = SCHICHTEN.reduce((s, x) => s + paie(x).total, 0) + upEur() + bueroEur();
    expect(ct(somme), "brut de tous").toBeCloseTo(oracle("GROSS-ALL"), EXACT);
    // le repere que la campagne publie a cote des oracles
    expect(RECALCUL["repères"].brut_BASE_eur).toBe(980);
  });

  it("PAID-MINUTES : 2880 minutes payees, et elles viennent des memes lignes", () => {
    const min = SCHICHTEN.reduce((s, x) => s + x.net, 0)
      + FIXTURE.training.net_minutes + FIXTURE.office.net_minutes;
    expect(min).toBe(oracle("PAID-MINUTES"));
    expect(RECALCUL["repères"].heures_BASE).toBe(min / 60);
  });

  it("NIGHT-NET : 22:00-06:00 fait 450 minutes nettes", () => {
    const v = FIXTURE.isolated_variants.find((x) => x.id === "V-NIGHT");
    expect(netMinutes(v.input.start, v.input.end)).toBe(oracle("NIGHT-NET"));
  });
});

describe("ORDRE PAIE n°4 ⑤ un taux date paie le jour de la Schicht", () => {
  it("V-RATE : avant 176,00 EUR, apres 192,00 EUR, ecart 16,00 EUR", () => {
    const v = FIXTURE.isolated_variants.find((x) => x.id === "V-RATE");
    const d = FIXTURE.day_shifts.find((x) => x.employee === "M01");
    const avant = schicht({ ...d, date: "2026-11-03" });
    const apres = schicht({ ...d, date: v.input.effective_from });
    // la version datee se pose par la porte de la maison, pas par une
    // seconde table : konditionenAnwenden, exactement comme E2b.
    konditionenAnwenden([{ id: "p4-rate", mitarbeiterId: "M01", art: "grundlohn",
      schluessel: "", wert: v.input.new_base_cents / 100,
      gueltigAb: v.input.effective_from }]);
    const a = ct(lohnVoll(SD, avant, avant.date, null).total);
    const b = ct(lohnVoll(SD, apres, apres.date, null).total);
    expect(a, "la veille paie l ancien taux").toBeCloseTo(v.expected.before_cents, EXACT);
    expect(a).toBeCloseTo(oracle("SHIFT-GROSS-M01"), EXACT);
    expect(b, "le jour dit paie le nouveau").toBeCloseTo(oracle("RATE-AFTER"), EXACT);
    expect(b - a, "l ecart").toBeCloseTo(v.expected.delta_cents, EXACT);
  });
});

describe("ORDRE PAIE n°4 ⑥ le Nachtrag C, et les totaux finaux", () => {
  const nachtrag = () => {
    const c = FIXTURE.extension_C;
    const d = FIXTURE.day_shifts.find((x) => x.employee === c.employee);
    return lohnVoll(SD, { ...schicht({ ...d, date: c.date, start: c.start, bis: c.end }),
      von: c.start, bis: c.end, net: c.net_minutes }, c.date, null);
  };
  it("2 h a 23,00 EUR font 46,00 EUR", () => {
    const c = FIXTURE.extension_C;
    const L = nachtrag();
    expect(L.rate).toBeCloseTo(c.hourly_wage_cents / 100, 12);
    expect(ct(L.total), "le complement").toBeCloseTo(c.extra_wage_cents, EXACT);
  });
  it("FINAL-MONTH-GROSS-M05 : 310,00 EUR, et FINAL-GROSS-ALL 1026,00 EUR", () => {
    const d05 = FIXTURE.day_shifts.find((x) => x.employee === "M05");
    const buero = bueroLohnMonat([{ maId: "M05", datum: FIXTURE.office.date,
      stunden: 4, geprueft: true }], SD, FIXTURE.office.date.slice(0, 7), {}).M05.betrag;
    const m05 = paie(schicht(d05)).total + buero + nachtrag().total;
    expect(ct(m05), "mois final de M05").toBeCloseTo(oracle("FINAL-MONTH-GROSS-M05"), EXACT);

    const up = grundlohnAm(SD, "M03", FIXTURE.training.date) * 4;
    const tous = SCHICHTEN.reduce((s, x) => s + paie(x).total, 0)
      + up + buero + nachtrag().total;
    expect(ct(tous), "brut final de tous").toBeCloseTo(oracle("FINAL-GROSS-ALL"), EXACT);
    expect(RECALCUL["repères"].brut_final_eur).toBe(1026);
  });
  it("FINAL-PAID-MINUTES : 3000 minutes", () => {
    const min = SCHICHTEN.reduce((s, x) => s + x.net, 0)
      + FIXTURE.training.net_minutes + FIXTURE.office.net_minutes
      + FIXTURE.extension_C.net_minutes;
    expect(min).toBe(oracle("FINAL-PAID-MINUTES"));
  });
});

describe("ORDRE PAIE n°4 ⑦ l AZK se clot a 360 minutes", () => {
  it("300 d ouverture, +120, -60 : la maison rend 6 h", () => {
    const v = FIXTURE.isolated_variants.find((x) => x.id === "V-AZK");
    const h = (m) => m / 60;
    // azkMonat ne connait qu un ECART net par mois ; les deux mouvements
    // explicites de la fixture se chainent donc par azkKette — la fonction
    // de la maison pour « le neu d un mois EST le vormonat du suivant ».
    const k = azkKette([{ soll: 0, ist: h(v.input.credit_minutes) },
      { soll: h(v.input.debit_minutes), ist: 0 }], h(v.input.opening_minutes));
    expect(k[1].neu * 60, "cloture AZK").toBeCloseTo(oracle("AZK-CLOSING"), EXACT);
    // et le meme solde par l ecart net, pour que les deux lectures concordent
    expect(azkMonat({ soll: h(v.input.debit_minutes), ist: h(v.input.credit_minutes),
      vormonat: h(v.input.opening_minutes) }).neu * 60)
      .toBeCloseTo(oracle("AZK-CLOSING"), EXACT);
    // un credit AZK n est PAS une remuneration (scope de la variante) :
    // aucune de ces minutes n a bouge le brut du mois.
    expect(RECALCUL["repères"].brut_BASE_eur).toBe(980);
  });
});

describe("ORDRE PAIE n°4 ⑨ la RETENUE sur la paie, au centime", () => {
  // V-ADVANCE est un montant de PAIE : une avance de 40,00 EUR dont une
  // tranche de 15,00 est coupee sur le mois. La coupe vit dans mon module
  // (`abzuegeJeMitarbeiter`, logic.js) et part au Steuerberater sur la
  // lohnart 2000. Le solde restant est l arithmetique des deux.
  const MONAT = "2026-11";
  const avance = (abzuege) => ({ id: "p4-v", typ: "vorschuss", name: nomDe("M01"),
    mitarbeiterId: "M01", betrag: 40, grund: "Exercice PAIE n°4", abzuege });

  it("V-ADVANCE : 15,00 coupes, il reste 25,00 EUR", () => {
    const v = FIXTURE.isolated_variants.find((x) => x.id === "V-ADVANCE");
    const coupe = v.input.first_withholding_cents / 100;
    const m = abzuegeJeMitarbeiter({ monat: MONAT, kraftstoff: [],
      antraege: [avance([{ monat: `${MONAT}-10`, betrag: coupe, grund: "Teilbetrag" }])] });
    expect(ct(m.get(nomDe("M01"))), "la tranche coupee").toBeCloseTo(1500, EXACT);
    const reste = v.input.approved_advance_cents / 100 - m.get(nomDe("M01"));
    expect(ct(reste), "le solde de l avance").toBeCloseTo(oracle("ADVANCE-REMAINDER"), EXACT);
  });

  it("ADVANCE-AFTER-STORNO : la coupe annulee, il reste les 40,00 entiers", () => {
    const v = FIXTURE.isolated_variants.find((x) => x.id === "V-ADVANCE");
    const m = abzuegeJeMitarbeiter({ monat: MONAT, kraftstoff: [], antraege: [avance([])] });
    expect(m.get(nomDe("M01")), "plus aucune retenue").toBeUndefined();
    expect(ct(v.input.approved_advance_cents / 100))
      .toBeCloseTo(oracle("ADVANCE-AFTER-STORNO"), EXACT);
  });

  it("une coupe d un AUTRE mois ne touche pas cette paie", () => {
    // la regle que la maison ecrit deja : « une avance coupee en septembre
    // n a rien a faire dans la paie d aout ». Un centime venu d un autre
    // mois serait un ecart comme un autre.
    const m = abzuegeJeMitarbeiter({ monat: MONAT, kraftstoff: [],
      antraege: [avance([{ monat: "2026-09-10", betrag: 15, grund: "Teilbetrag" }])] });
    expect(m.get(nomDe("M01"))).toBeUndefined();
  });
});

describe("ORDRE PAIE n°4 ⑧ UN CENTIME EST UN ECART", () => {
  it("la comparaison de ce banc refuse un centime, dans les deux sens", () => {
    // « toute difference, meme d un centime, est un ECART (jamais arrondie
    // dans l autre sens) ». Une mesure qui tolere un centime ne mesure rien :
    // on verifie donc que LA COMPARAISON ELLE-MEME mord, sans toucher au code.
    const vrai = ct(paie(SCHICHTEN[0]).total);
    const soll = oracle("SHIFT-GROSS-M01");
    expect(vrai).toBeCloseTo(soll, EXACT);
    expect(() => expect(vrai).toBeCloseTo(soll + 1, EXACT)).toThrow();
    expect(() => expect(vrai).toBeCloseTo(soll - 1, EXACT)).toThrow();
    // et elle mord aussi sur un DIXIEME de centime : aucune derive binaire
    // ne peut se cacher sous l arrondi d affichage.
    expect(() => expect(vrai).toBeCloseTo(soll + 0.1, EXACT)).toThrow();
  });
  it("aucun montant de ce banc n a ete arrondi pour tomber juste", () => {
    // chaque total vaut un nombre ENTIER de centimes des l euro exact —
    // geldLinie ne corrige rien ici, il confirme.
    for (const s of SCHICHTEN) {
      const t = paie(s).total;
      expect(geldLinie(t), `${s.id} : l euro exact est deja au centime`).toBe(t);
    }
  });
});
