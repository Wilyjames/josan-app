// C2-RELECTURE-PLANSPIEL (lot F43, compte 2) — relecture indépendante des intérieurs du Planspiel (pose-1218-m).
// Chaque `fall` prouve un bug de logique CONFIRMÉ. Par défaut il est marqué `it.fails` (le banc reste vert tant que le bug
// est là, et deviendra rouge — « passe alors qu'il devrait échouer » — quand le compte 1 l'aura corrigé : il faudra alors
// retirer le `.fails`). La version ROUGE (`it`) se lance avec C2_ROUGE=1.
// Données 100 % inventées. Aucun fichier de paie ouvert ni importé.
import { describe, it, expect } from "vitest";
import { lesenInnenMitarbeiter } from "../../modules/planspiel1215/lesen/innen/mitarbeiter.js";
import { lesenInnenBaustelle } from "../../modules/planspiel1215/lesen/innen/baustelle.js";
import { schichtenAusWeeks } from "../../modules/planspiel1215/lesen/innen/_schichten.js";
import { lesenInnenWochenplan } from "../../modules/planspiel1215/lesen/innen/wochenplan.js";
import { lesenInnenFinanzen } from "../../modules/planspiel1215/lesen/innen/finanzen.js";

const ROUGE = process.env.C2_ROUGE === "1";
void ROUGE;   // tous corrigés : B1–B4 PLANSPIEL-3, B5 PLANSPIEL-2
const fall = it;   // F43 : B1–B4 corrigés par PLANSPIEL-3 (lesen/innen/mitarbeiter.js, baustelle.js, _schichten.js, wochenplan.js ; garde B3 = _innen.js#istAbwesenheitsAblauf de PLANSPIEL-2)

const HEUTE = "2026-12-16";           // KW 51 : 14.12. – 20.12.
const MA = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }, { id: "m3", name: "Person C (erfunden)" }];
const BS = [{ id: "b1", name: "Nordring 12 (erfunden)" }];
const SCHICHTEN = [
  { ma: "m1", datum: "2026-12-15", baustelle: "b1", kasten: 0, abwesend: false },
  { ma: "m2", datum: "2026-12-15", baustelle: "b1", kasten: 0, abwesend: true },
  { ma: "m3", datum: "2026-12-16", baustelle: "b1", kasten: 0, abwesend: true },
];

describe("C2-RELECTURE-PLANSPIEL · B1 mitarbeiter.js — un compte Mitarbeiter voit les chiffres des AUTRES", () => {
  fall("selbst = m1 : stand.abwesendTage et stand.zahlen ne comptent que m1", () => {
    const r = lesenInnenMitarbeiter({ mitarbeiter: MA, schichten: SCHICHTEN, tankanfragen: [{ ma: "m2", datum: "2026-12-15", status: "offen" }, { ma: "m3", datum: "2026-12-17", status: "offen" }] },
      { profil: "mitarbeiter", selbst: "m1", heute: HEUTE });
    expect(r.verweigert).toBeUndefined();
    expect(r.objekte.length).toBe(1);                 // lui seul (ceci passe déjà)
    expect(r.stand.abwesendTage).toBe(0);             // m1 n'a aucune absence ; aujourd'hui : 2 (celles de m2 et m3)
    expect(r.stand.zahlen.tankanfragen).toBe(0);      // m1 n'a aucune Tankanfrage ; aujourd'hui : 2
    expect(r.stand.zahlen.schichten).toBe(1);         // aujourd'hui : 3
  });
});

describe("C2-RELECTURE-PLANSPIEL · B2 baustelle.js — un compte Mitarbeiter voit ses collègues et leurs absences", () => {
  fall("selbst = m1 sur sa Baustelle : aucune autre personne, aucune absence d'autrui", () => {
    const r = lesenInnenBaustelle({ mitarbeiter: MA, baustellen: BS, schichten: SCHICHTEN }, { profil: "mitarbeiter", selbst: "m1", ziel: "b1", heute: HEUTE });
    expect(r.verweigert).toBeUndefined();
    const personen = r.objekte.schichten.flatMap((s) => s.mitarbeiter);
    // aujourd'hui : [{Du}, {Mitarbeiter 2, abwesend}, {Mitarbeiter 3, abwesend}]
    expect(personen).toEqual([{ anzeige: "Du" }]);
    expect(r.stand.zahlen.mitarbeiter).toBe(1);       // aujourd'hui : 3
  });
  fall("selbst = m1, aperçu sans ziel : pas le nombre de collègues de la Baustelle", () => {
    const r = lesenInnenBaustelle({ mitarbeiter: MA, baustellen: BS, schichten: SCHICHTEN }, { profil: "mitarbeiter", selbst: "m1", heute: HEUTE });
    expect(r.objekte.length).toBe(1);
    expect(r.objekte[0].werte.mitarbeiter).toBe(1);   // aujourd'hui : 3 (les collègues comptés)
  });
});

const KRANK_DOSSIER = { ketten: [{
  kette: { id: "k1", kontext: { ma: "m2", baustelle: "b1", folge: { modell: { id: "d1_app_krankmeldung", name: "Krankmeldung bestätigen" } } } },
  lage: [{ nr: 1, stand: "offen", titel: "Krankmeldung bestätigen", aufgabe: { deadline: "2026-12-17" } }],
}] };
const MOTIF = /krank|urlaub|\bAU\b|arbeitsunf/i;

describe("C2-RELECTURE-PLANSPIEL · B3 motif d'absence par le nom de l'Ablauf (dossiers) — à côté du NOM de la personne", () => {
  fall("mitarbeiter.js : le bureau voit « Person B » + « Krankmeldung bestätigen »", () => {
    const r = lesenInnenMitarbeiter({ mitarbeiter: MA, dossiers: KRANK_DOSSIER }, { profil: "teamleiter", heute: HEUTE });
    const b = r.objekte.find((o) => o.id === "m2");
    expect(b.anzeige).toBe("Person B (erfunden)");
    expect(b.ablaeufe.length).toBe(1);
    expect(JSON.stringify(b.ablaeufe)).not.toMatch(MOTIF);   // aujourd'hui : name et schritt = « Krankmeldung bestätigen »
    expect(JSON.stringify(r.ablaeufe)).not.toMatch(MOTIF);   // la liste à plat porte aussi « bei: Person B »
  });
  fall("baustelle.js : les ketten de la Baustelle disent « Krankmeldung »", () => {
    const r = lesenInnenBaustelle({ mitarbeiter: MA, baustellen: BS, schichten: SCHICHTEN, dossiers: KRANK_DOSSIER }, { profil: "teamleiter", ziel: "b1", heute: HEUTE });
    expect(r.ketten.length).toBe(1);
    expect(JSON.stringify(r.ketten)).not.toMatch(MOTIF);
  });
});

// Deux Mitarbeiter qui portent le même nom (cas réel fréquent : homonymes). Le Wochenplan n'a que « gemeldet » (pas de maId).
const HOMONYME = [{ id: "m1", name: "Max Muster (erfunden)" }, { id: "m9", name: "max  muster (erfunden)" }];
const WEEKS = [{ monday: "2026-12-14", blocks: [{ titles: ["Nordring 12 (erfunden)"], days: [{ uhrzeit: "07:00" }], pers: [{ perDay: [{ gemeldet: "Max Muster (erfunden)" }] }] }] }];

describe("C2-RELECTURE-PLANSPIEL · B4 homonymes — la Schicht est donnée à la MAUVAISE personne (la dernière du carnet)", () => {
  fall("_schichten.js#schichtenAusWeeks : un nom ambigu ne donne aucun id (jamais deviné)", () => {
    const s = schichtenAusWeeks(WEEKS, { baustellen: BS, mitarbeiter: HOMONYME });
    expect(s.length).toBe(1);
    expect(s[0].ma).toBeNull();                        // aujourd'hui : "m9" (le dernier homonyme gagne, en silence)
  });
  fall("wochenplan.js : même règle — pas de lien « eingeteilt » vers un homonyme deviné", () => {
    const r = lesenInnenWochenplan({ weeks: WEEKS, mitarbeiter: HOMONYME, baustellen: BS }, { profil: "teamleiter", heute: HEUTE, rechte: ["plan"] });
    const l = r.links.filter((x) => x.art === "eingeteilt");
    expect(l).toEqual([]);                             // aujourd'hui : [{ nach: "mitarbeiter:m9" }]
  });
});

describe("C2-RELECTURE-PLANSPIEL · B5 finanzen.js — une facture dont « offen » est vide est dite « bezahlt »", () => {
  // corrigé par le compte 1 (PLANSPIEL-2, reprise/planspiel2-f43-1218) : `.fails` retiré
  it("offen vide ou null → pas « bezahlt » (Number('') = 0)", () => {
    const rows = [
      { nr: "R-1", datum: "2026-12-01", netto: 1000, brutto: 1190, offen: "", faellig: "2026-12-10" },
      { nr: "R-2", datum: "2026-12-01", netto: 1000, brutto: 1190, offen: null, faellig: "2026-12-10" },
    ];
    const r = lesenInnenFinanzen({ rechnreg: { stand: "2026-12-15", rows } }, { profil: "chefin", heute: HEUTE, rechte: ["finanzen"] });
    for (const o of r.objekte) {
      expect(o.werte.offen).toBe("nicht gelesen");     // la valeur, elle, est bien « nicht gelesen »…
      expect(o.zustand).not.toBe("bezahlt");           // …mais l'état dit « bezahlt » aujourd'hui
    }
    expect(r.stand.rechnungen.bezahlt).toBe(0);        // aujourd'hui : 2
  });
});
