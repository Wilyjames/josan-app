// ============================================================
//  FEHLER 26 (30.10.2026) — « ÖFFNEN UND ZEIGEN », SANS UNE LIGNE DE MANUEL.
//
//  MESURÉ SUR STAGING r363 (compte d'essai « Einsatzleiter », `/assistent`,
//  1440 px). Trois questions, trois fois la même réponse — l'ordre « Öffnen
//  und zeigen » (ouvrir l'écran, noter au Verlauf), et RIEN des manuels :
//   · « Wie lege ich einen Urlaubsantrag an? »
//   · « Was bedeutet die Wirksamkeitsprüfung? »
//   · « Was ist der Ablauf einer Arbeitswoche? »
//  Alors que `handbuchAntwort(q, { erkannt: false }, "de")` rend pour les deux
//  dernières SIX phrases : le manuel, la section, sa date, et les réserves.
//
//  LA CAUSE N'EST PAS CELLE QU'ON CROYAIT, et ce banc la nomme. Le garde
//  `if (e && e.erkannt) return null` (kiFluss.js) ne joue PAS ici : le
//  Faktenraum ne reconnaît aucune des trois (`erkannt: false`). C'est le
//  CATALOGUE DES ORDRES qui répond d'abord : la grammaire lit « wie » et
//  « was » comme le verbe `zeig` (grammatik.js, VERBEN.zeig), le catalogue y
//  voit son ordre le plus faible — `oeffnen`, « Den Schirm öffnen, der das
//  zeigt » — et la branche de l'ordre dans `AssistentFrage.stellen` REND LA
//  MAIN avant la ligne qui interroge les manuels. La citation n'était donc
//  pas filtrée : elle n'était jamais calculée.
//
//  CE QUE CE BANC TIENT :
//   ① le chemin mesuré : les trois questions deviennent l'ordre `oeffnen`,
//     et le Faktenraum ne les reconnaît pas ;
//   ② à côté de cet ordre, le manuel se cite : nom, section, date, réserves ;
//   ③ rien n'est retiré : l'ordre, son titre et son aperçu ne changent pas ;
//   ④ aucun ordre QUI ÉCRIT ne reçoit de citation (la citation accompagne la
//     réponse la plus faible, elle ne s'invite pas devant un travail) ;
//   ⑤ pas de citation hors sujet : sans section, rien ;
//   ⑥ les autres chemins ne changent pas d'un mot (`handbuchAntwort`).
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR. Le monde est inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { auftragAusSatz } from "../../../lib/assistent/auftragAusSatz.js";
import { frageStellen, woerterDerWelt } from "../../../lib/assistent/faktenraum.js";
import { STUFE } from "../../../lib/assistent/auftraege.js";
import { handbuchAntwort, handbuchNebenBefehl, befehlEintrag, BEFEHL_NUR_ZEIGEN } from "../kiFluss.js";
import { handbuchSuche, frageWoerter } from "../../../lib/assistent/handbuch.js";
import { welt, ANTRAEGE, EINSATZLEITUNG } from "../../../lib/assistent/__tests__/s8-welt.js";

const JETZT = "2026-10-30T18:00:00.000Z";
const W = () => welt({ antraege: ANTRAEGE });
/** Les portes que l'hôte de l'assistant offre vraiment (`TUEREN_VORHANDEN`). */
const TUEREN = { gehZu: () => {}, sende: () => {}, logEreignis: () => {} };
/** Avec les deux portes qui écrivent, pour mesurer le garde du ④. */
const TUEREN_ALLE = { ...TUEREN, planSchreiben: () => {}, unterkunftEntscheiden: () => {} };

/** Les trois questions du jour, telles qu'elles ont été tapées. */
const GEMESSEN = [
  "Wie lege ich einen Urlaubsantrag an?",
  "Was bedeutet die Wirksamkeitsprüfung?",
  "Was ist der Ablauf einer Arbeitswoche?",
];

const lesen = (q, tueren = TUEREN) => {
  const w = W();
  const e = frageStellen(q, EINSATZLEITUNG, w);
  const befehl = auftragAusSatz(q, { erkannt: !!e.erkannt, tueren, woerter: woerterDerWelt(w), jetzt: JETZT });
  return { e, befehl };
};

describe("① le chemin mesuré : l'ordre le plus faible répond le premier", () => {
  for (const q of GEMESSEN) {
    it(`« ${q} » devient l'ordre « Öffnen und zeigen », et le Faktenraum ne la reconnaît pas`, () => {
      const { e, befehl } = lesen(q);
      expect(e.erkannt, "le garde `e.erkannt` ne joue pas ici").toBe(false);
      expect(befehl, "le catalogue des ordres répond").toBeTruthy();
      expect(befehl.auftrag, "la porte de navigation est là, l'ordre existe").toBeTruthy();
      expect(befehl.auftrag.id).toBe(BEFEHL_NUR_ZEIGEN);
      expect(befehl.auftrag.stufe, "il ne touche rien : il ouvre un écran").toBe(STUFE.ZEIGEN);
      expect(befehl.titel).toBe("Öffnen und zeigen");
    });
  }
});

describe("② à côté de cet ordre, le manuel se cite", () => {
  for (const q of GEMESSEN) {
    it(`« ${q} » : le manuel, la section, la date et les réserves`, () => {
      const { e, befehl } = lesen(q);
      const f = handbuchNebenBefehl(befehl, q, e, "de");
      expect(f, "la citation est calculée, pas filtrée").toBeTruthy();
      expect(f.art).toBe("antwort");
      expect(f.saetze.length).toBeGreaterThanOrEqual(3);
      // Elle est MOT POUR MOT celle que les manuels rendent déjà ailleurs :
      // aucun second juge, aucun texte neuf.
      expect(f).toEqual(handbuchAntwort(q, { erkannt: false }, "de"));
      const zitat = f.saetze.find((s) => (s.quelleText || "").startsWith("Handbuch "));
      expect(zitat, "une phrase porte son manuel comme source").toBeTruthy();
      expect(zitat.text).toMatch(/Abschnitt „/);
      expect(f.saetze.some((s) => s.grenze && s.text.includes("Ich zitiere die Handbücher")), "la réserve « je cite » est là").toBe(true);
      // Et elle ne donne AUCUNE marche à suivre : elle cite.
      for (const s of f.saetze) expect(s.text).not.toMatch(/klicke|öffne |trage ein|gib ein|drücke/i);
    });
  }

  //  LA PREMIÈRE DES TROIS N'ATTEIGNAIT AUCUNE SECTION, et ce n'est pas la
  //  plomberie : « Urlaubsantrag » est un mot composé que les manuels
  //  n'écrivent pas d'un seul tenant. Le pont des langues — la table qui
  //  existe pour cela, et qui porte déjà « erstellen » → « anlegen » — le
  //  rend lisible comme « Urlaub » et « Antrag ». Rien d'autre n'est touché :
  //  le pont n'élargit que les questions qui portent CE mot.
  it("« Urlaubsantrag » atteint les sections du congé, par le pont des langues", () => {
    const w = frageWoerter("Wie lege ich einen Urlaubsantrag an?");
    expect(w).toContain("urlaubsantrag");
    expect(w).toContain("urlaub");
    expect(w).toContain("antrag");
    const t = handbuchSuche("Wie lege ich einen Urlaubsantrag an?", { max: 6 });
    expect(t.some((x) => (x.woerter || []).includes("urlaub") || (x.woerter || []).includes("conges")),
      "une section du congé est trouvée").toBe(true);
  });
});

describe("③ rien n'est retiré : l'ordre reste l'ordre", () => {
  it("le titre, l'étape et l'aperçu de « Öffnen und zeigen » ne changent pas", () => {
    const { befehl } = lesen(GEMESSEN[1]);
    expect(befehl.auftrag.schritte).toHaveLength(1);
    expect(befehl.auftrag.schritte[0].text).toBe("Den Schirm öffnen, der das zeigt");
    expect(befehl.auftrag.vorschau).toEqual(["Den Schirm öffnen, der das zeigt", "Den Vorgang im Verlauf eintragen"]);
    expect(befehl.fehlt).toEqual([]);
  });
});

describe("④ aucun ordre qui ÉCRIT ne reçoit de citation", () => {
  const SCHREIBT = [
    { q: "Buche eine Unterkunft in Hanau für Adel Muster", id: "unterkunft-buchen" },
    { q: "Plane Adel Muster am 02.11. in Hanau ein", id: "plan-schreiben" },
  ];
  for (const { q, id } of SCHREIBT) {
    it(`« ${q} » : l'ordre reste seul, même quand les manuels auraient une section`, () => {
      const { e, befehl } = lesen(q, TUEREN_ALLE);
      expect(befehl.auftrag.id).toBe(id);
      expect(befehl.auftrag.stufe).toBe(STUFE.AUSFUEHREN);
      expect(handbuchNebenBefehl(befehl, q, e, "de"), "une citation ne s'invite pas devant un travail").toBeNull();
    });
  }
  it("les manuels AURAIENT répondu à la première : le garde ne vient pas d'un manque", () => {
    expect(handbuchAntwort("Buche eine Unterkunft in Hanau für Adel Muster", { erkannt: false }, "de")).toBeTruthy();
  });
  it("sans ordre du tout, il n'y a rien à accompagner", () => {
    expect(handbuchNebenBefehl(null, "Was bedeutet die Wirksamkeitsprüfung?", { erkannt: false }, "de")).toBeNull();
    expect(handbuchNebenBefehl({ auftrag: null, fehlt: ["tuer:gehZu"], titel: "Öffnen und zeigen" },
      "Was bedeutet die Wirksamkeitsprüfung?", { erkannt: false }, "de")).toBeNull();
  });
});

describe("⑤ pas de citation hors sujet", () => {
  it("une question dont aucun mot porteur n'est dans les manuels n'est pas accompagnée", () => {
    const q = "Zeig mir xyzzy quux fnord";
    const { e, befehl } = lesen(q);
    expect(befehl && befehl.auftrag ? befehl.auftrag.id : null).toBe(BEFEHL_NUR_ZEIGEN);
    expect(handbuchNebenBefehl(befehl, q, e, "de")).toBeNull();
  });
});

describe("⑥ les autres chemins ne changent pas d'un mot", () => {
  it("`handbuchAntwort` garde son garde et ses refus", () => {
    expect(handbuchAntwort("Was bedeutet die Wirksamkeitsprüfung?", { erkannt: true }, "de")).toBeNull();
    expect(handbuchAntwort("xyzzy quux fnord", { erkannt: false }, "de")).toBeNull();
    expect(handbuchAntwort("Was bedeutet die Wirksamkeitsprüfung?", { erkannt: false }, "de").saetze.length).toBe(6);
  });
});

describe("⑦ l'entrée du fil porte les deux : la carte de l'ordre et la citation", () => {
  const basis = Object.freeze({ id: "a7", text: "Was bedeutet die Wirksamkeitsprüfung?",
    befehl: { auftrag: { id: BEFEHL_NUR_ZEIGEN, titel: "Öffnen und zeigen" } }, stand: "offen", zeit: JETZT });
  it("avec une citation : UNE seule entrée, qui garde l'ordre et reçoit la réponse", () => {
    const f = handbuchAntwort(basis.text, { erkannt: false }, "de");
    const x = befehlEintrag(basis, f);
    // Une seule entrée : deux auraient peint la question deux fois dans le fil.
    expect(x.f).toBe(f);
    expect(x.befehl, "l'ordre reste sur l'entrée").toBe(basis.befehl);
    expect(x.stand).toBe("offen");
    expect(x.id).toBe(basis.id);
    expect(x.text).toBe(basis.text);
    expect(x.zeit).toBe(JETZT);
    // L'entrée d'origine n'est pas touchée.
    expect(basis.f).toBeUndefined();
  });
  it("sans citation : l'entrée est rendue telle quelle — rien ne change", () => {
    expect(befehlEintrag(basis, null)).toBe(basis);
    expect(befehlEintrag(basis, undefined)).toBe(basis);
  });
});

// ⑧ La ligne qui FERME le défaut est dans l'écran, que ce banc ne rend pas :
//    sans elle, la citation est calculée et jamais peinte (K4-PRÜFER-7,
//    #43 6534271882, mutation P7-M5). On lit donc la source.
describe("⑧ l'écran peint la citation à côté de la carte de l'ordre", () => {
  const SCHIRM = readFileSync(fileURLToPath(new URL("../components/AssistentFrage.jsx", import.meta.url)), "utf8");
  it("la réponse ne se tait derrière un ordre que s'il n'y a pas de citation", () => {
    expect(SCHIRM).toMatch(/\{\s*x\.befehl\s*&&\s*!x\.f\s*\?\s*null\s*:\s*(?:ruhig\s*\?\s*)?<Antwort/);   // 25.12. : la réponse ruhig (josan:antwort_ruhig_1225) d'abord, derrière la même condition
  });
  // La carte de l'ordre reste là, citation ou pas : la rendre conditionnelle à
  // `!x.f` retirerait son « ja » précisément quand un manuel répond (R3).
  it("la carte de l'ordre ne dépend que de l'ordre, jamais de la citation", () => {
    expect(SCHIRM).toMatch(/\{\s*x\.befehl\s*\?\s*\(\s*<AuftragKarte/);
  });
});
