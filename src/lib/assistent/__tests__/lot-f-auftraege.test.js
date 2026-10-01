// ============================================================
//  LOT F · 02.10.2026 — LA LISTE DES TRAVAUX, À DEUX ÉTAGES.
//
//  UNIT — ce que le module tient seul : les trois niveaux et ce qu'ils
//  exigent, un travail qui ne touche à rien déjà soldé, un motif obligatoire,
//  un travail soldé qui ne se solde pas deux fois, et la coupe au plafond qui
//  ne retire JAMAIS une ligne qui attend quelqu'un.
//
//  KETTE — le module avec un VRAI stockage (un faux localStorage à trois
//  comportements : qui répond, qui se tait, qui refuse d'écrire) : rien ne
//  s'écrase sans avoir été lu, et la liste survit à un tour complet.
//
//  CE QU'IL NE PROUVE PAS : un banc n'est pas un navigateur, et il ne dit pas
//  si la liste se lit au pouce. La mesure d'écran est à part.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  AUFTRAEGE_KEY, AUFTRAEGE_MAX, STUFE, STAND, brauchtJa, brauchtGrund, istSolde,
  auftragNeu, auftragMerken, auftragSetzen, auftraegeLesen, auftraegeLage,
  AUFTRAG_REFUS,
} from "../auftraege.js";

const WER = { name: "Gerda Muster" };
const T = (h) => `2026-10-02T${String(h).padStart(2, "0")}:00:00.000Z`;

/** Un stockage de démonstration : il répond, il écrit, et on peut le rendre
 *  muet ou cassant pour jouer les deux silences. */
function speicherMit(valeur = "[]", { stumm = false, schreibtNicht = false } = {}) {
  let v = valeur;
  return {
    getItem: (k) => { if (stumm) throw new Error("kein Zugriff"); return k === AUFTRAEGE_KEY ? v : null; },
    setItem: (k, x) => { if (schreibtNicht) throw new Error("voll"); if (k === AUFTRAEGE_KEY) v = x; },
    lire: () => v,
  };
}

// ------------------------------------------------------------ UNIT
describe("LOT F · UNIT — les trois niveaux, et ce que chacun exige", () => {
  it("montrer n'exige aucun oui ; préparer et exécuter en exigent un", () => {
    expect(brauchtJa(STUFE.ZEIGEN)).toBe(false);
    expect(brauchtJa(STUFE.VORBEREITEN)).toBe(true);
    expect(brauchtJa(STUFE.AUSFUEHREN)).toBe(true);
  });

  it("un travail qui ne touche à rien naît DÉJÀ soldé ; les deux autres attendent", () => {
    expect(auftragNeu({ titel: "Nur zeigen", stufe: STUFE.ZEIGEN, person: WER }).stand).toBe(STAND.ERLEDIGT);
    expect(auftragNeu({ titel: "Vorbereiten", stufe: STUFE.VORBEREITEN, person: WER }).stand).toBe(STAND.OFFEN);
    expect(auftragNeu({ titel: "Ausführen", stufe: STUFE.AUSFUEHREN, person: WER }).stand).toBe(STAND.OFFEN);
  });

  it("sans titre, sans personne, ou avec un niveau inconnu : un refus NOMMÉ", () => {
    expect(auftragNeu({ titel: "", person: WER }).refus).toBe(AUFTRAG_REFUS.ohne_titel);
    expect(auftragNeu({ titel: "X", person: null }).refus).toBe(AUFTRAG_REFUS.ohne_person);
    expect(auftragNeu({ titel: "X", person: { rolle: "chefin" } }).refus,
      "un rôle nu n'est pas une personne").toBe(AUFTRAG_REFUS.ohne_person);
    expect(auftragNeu({ titel: "X", person: WER, stufe: "erfinden" }).refus)
      .toBe(AUFTRAG_REFUS.unbekannte_stufe);
  });
});

describe("LOT F · UNIT — un refus muet n'existe pas, et l'histoire ne se réécrit pas", () => {
  const sp = () => {
    const s = speicherMit("[]");
    auftragMerken(s, auftragNeu({ titel: "Ersatz suchen", stufe: STUFE.AUSFUEHREN, person: WER, zeit: T(8) }));
    return s;
  };

  it("écarter ou échouer EXIGE un motif", () => {
    expect(brauchtGrund(STAND.VERWORFEN)).toBe(true);
    expect(brauchtGrund(STAND.GESCHEITERT)).toBe(true);
    expect(brauchtGrund(STAND.ERLEDIGT)).toBe(false);
    const s = sp();
    const id = auftraegeLesen(s)[0].id;
    expect(auftragSetzen(s, id, STAND.VERWORFEN).refus).toBe(AUFTRAG_REFUS.ohne_grund);
    expect(auftragSetzen(s, id, STAND.VERWORFEN, "Nicht mehr nötig.").auftrag.grund)
      .toBe("Nicht mehr nötig.");
  });

  it("un travail déjà soldé ne se solde pas deux fois", () => {
    const s = sp();
    const id = auftraegeLesen(s)[0].id;
    expect(auftragSetzen(s, id, STAND.ERLEDIGT).auftrag.stand).toBe(STAND.ERLEDIGT);
    expect(auftragSetzen(s, id, STAND.VERWORFEN, "zu spät").refus).toBe(AUFTRAG_REFUS.schon_erledigt);
  });

  it("un identifiant inconnu et un état inconnu se refusent, chacun par son mot", () => {
    const s = sp();
    expect(auftragSetzen(s, "n-existe-pas", STAND.ERLEDIGT).refus).toBe(AUFTRAG_REFUS.nicht_gefunden);
    expect(auftragSetzen(s, auftraegeLesen(s)[0].id, "erfunden").refus)
      .toBe(AUFTRAG_REFUS.unbekannter_stand);
  });
});

describe("LOT F · UNIT — la coupe au plafond ne perd jamais une promesse", () => {
  it("au-delà du plafond, seules des lignes SOLDÉES partent", () => {
    const s = speicherMit("[]");
    // Une seule qui attend, et elle est la PLUS ANCIENNE : la coupe naïve
    // l'aurait prise la première.
    auftragMerken(s, auftragNeu({ titel: "Wartet seit dem Anfang", stufe: STUFE.AUSFUEHREN, person: WER, zeit: T(1) }));
    for (let i = 0; i < AUFTRAEGE_MAX + 5; i += 1) {
      auftragMerken(s, auftragNeu({ titel: "Gezeigt " + i, stufe: STUFE.ZEIGEN, person: WER, zeit: T(2) }));
    }
    const liste = auftraegeLesen(s);
    expect(liste.length).toBeLessThanOrEqual(AUFTRAEGE_MAX);
    expect(liste.some((a) => a.titel === "Wartet seit dem Anfang"),
      "la ligne qui attend quelqu'un a été coupée").toBe(true);
    expect(liste.filter((a) => !istSolde(a.stand))).toHaveLength(1);
  });
});

describe("LOT F · UNIT — la relance est un calcul, jamais une horloge", () => {
  const liste = [
    { id: "a", titel: "Hier", stand: STAND.OFFEN, zeit: "2026-10-01T06:00:00.000Z" },
    { id: "b", titel: "Heute", stand: STAND.OFFEN, zeit: "2026-10-02T06:00:00.000Z" },
    { id: "c", titel: "Ohne Zeit", stand: STAND.OFFEN, zeit: "kein Datum" },
    { id: "d", titel: "Fertig", stand: STAND.ERLEDIGT, zeit: "2026-10-01T06:00:00.000Z" },
  ];

  it("ce qui attend depuis plus d'un jour revient ; ce qui n'a pas d'heure ne revient PAS", () => {
    const l = auftraegeLage(liste, { jetzt: "2026-10-02T07:00:00.000Z" });
    expect(l.wartetSeitGestern.map((a) => a.id)).toEqual(["a"]);
    expect(l.offen.map((a) => a.id)).toEqual(["a", "b", "c"]);
    expect(l.jeStand[STAND.ERLEDIGT]).toBe(1);
  });

  it("une liste non lue n'a pas de situation : `null`, et jamais une liste vide", () => {
    expect(auftraegeLage(null)).toBeNull();
    expect(auftraegeLage([])).not.toBeNull();
    expect(auftraegeLage([]).offen).toEqual([]);
  });
});

// ------------------------------------------------------------ KETTE
describe("LOT F · KETTE — avec un vrai stockage, et avec un stockage qui se tait", () => {
  it("un travail entre, change d'état, et se relit tel quel au tour suivant", () => {
    const s = speicherMit("[]");
    const a = auftragNeu({ titel: "LN der KW 40 vorbereiten", stufe: STUFE.VORBEREITEN, person: WER, zeit: T(8) });
    expect(auftragMerken(s, a)).toHaveLength(1);
    const fin = auftragSetzen(s, a.id, STAND.ERLEDIGT, null, T(9));
    expect(fin.auftrag.geaendert).toBe(T(9));
    const relu = auftraegeLesen(s);
    expect(relu).toHaveLength(1);
    expect(relu[0].stand).toBe(STAND.ERLEDIGT);
    expect(relu[0].titel).toBe("LN der KW 40 vorbereiten");
  });

  it("STOCKAGE MUET : on ne lit rien, et surtout on n'écrase rien", () => {
    const s = speicherMit("[]", { stumm: true });
    expect(auftraegeLesen(s)).toBeNull();
    expect(auftragMerken(s, auftragNeu({ titel: "X", person: WER })), "il a écrit sans avoir lu").toBeNull();
    expect(auftragSetzen(s, "a", STAND.ERLEDIGT).refus).toBe(AUFTRAG_REFUS.ungelesen);
  });

  it("STOCKAGE QUI REFUSE D'ÉCRIRE : la liste ne ment pas sur ce qu'elle a gardé", () => {
    const s = speicherMit("[]", { schreibtNicht: true });
    expect(auftragMerken(s, auftragNeu({ titel: "X", person: WER }))).toBeNull();
  });

  it("CE QUI N'EST PAS UNE LISTE ne se lit pas comme une liste vide", () => {
    expect(auftraegeLesen(speicherMit("{}"))).toBeNull();
    expect(auftraegeLesen(speicherMit("pas du json"))).toBeNull();
    expect(auftraegeLesen(speicherMit("")), "une clef absente est une liste vide").toEqual([]);
  });
});
