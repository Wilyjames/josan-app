// FAUTE FERMÉE le 11.11.2026 (src/lib/planMerge.js, blockFusion) — constat d'origine : la fusion du Wochenplan (planZusammenfuehren → blockFusion) reconstruit chaque Kasten
// champ par champ et OUBLIE `spur`, `zeile` et `soll` — même famille que le Wortlaut 293
// (eigentum/nachweis oubliés). Au navigateur, sous read_from planung = tables, chaque écriture relit
// puis fusionne : ces trois champs d'un Kasten EXISTANT tombent sans un conflit.
//   · « Soll » › « Funktion hinzufügen 100 SI » › « Speichern » : aucune écriture ne part (la semaine
//     fusionnée vaut celle du serveur), le Verlauf note « sollbesetzung_gesetzt », et en rouvrant
//     « Soll » la Sollbesetzung est VIDE — une Schicht sous-staffée ne passera jamais au rouge foncé.
//   · « ＋ Früh » sur un Kasten sans Spur › « Schichten anlegen » : le Kasten de départ perd `spur`/
//     `zeile` (envoyé sans `sp`/`zl`), seule la NOUVELLE ligne les garde : les Schichten de la même
//     Baustelle ne sont plus une ligne (Abdeckung « rund um die Uhr », « 🗑 Zeile », Soll par ligne).
// — à verdir par la correction dans src/lib/planMerge.js:437 (blockFusion : ajouter "zeile", "spur" et
//   "soll" à la fusion des champs du Kasten — valeurs simples pour zeile/spur via werteFusion, objet/
//   liste pour soll ; un champ vide ne s'écrit pas, comme eigentum/nachweis).
//
// PARCOURS 091 (Administrator · Wochenplan, 1366×768 et 390×844), 11.11.2026, KW 46, Kasten
// « Karlsruhe Gbf » : corps de plan_woche_schreiben_zeile capturé (bloc 0 sans sp/zl) ; table relue
// par plan_woche_lesen : bloc 0 sans sp/zl, bloc neuf avec ; la RPC seule garde sp/zl (vérifié).
import { describe, it, expect } from "vitest";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { emptyBlock } from "../../lib/woche.js";

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("Baustelle Bank");
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde Bank", anr: "A-0001" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? "Person Bank Eins" : "", abgerechnet: "", auto: "" })) }];
  return { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
const kopie = (x) => JSON.parse(JSON.stringify(x));

describe("PARCOURS 091 · la fusion du Wochenplan garde Spur, Zeile et Sollbesetzung d'un Kasten", () => {
  it("MA Sollbesetzung sur un Kasten existant passe (le serveur n'a rien changé)", () => {
    const basis = woche(); const server = kopie(basis); const meins = kopie(basis);
    meins.blocks[0].soll = [{ funktion: "100 SI", anzahl: 2 }];
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(0);
    expect(r.ergebnis.blocks[0].soll, "Sollbesetzung perdue à l'enregistrement").toEqual([{ funktion: "100 SI", anzahl: 2 }]);
  });

  it("MA Spur et MA Zeile (« Schichten anlegen ») passent pour le Kasten de départ", () => {
    const basis = woche(); const server = kopie(basis); const meins = kopie(basis);
    meins.blocks[0].spur = "F"; meins.blocks[0].zeile = "zl-bank-1";
    const nb = kopie(meins.blocks[0]); nb.spur = "S"; meins.blocks.push(nb);
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.ergebnis.blocks.map((b) => [b.spur, b.zeile])).toEqual([["F", "zl-bank-1"], ["S", "zl-bank-1"]]);
  });

  it("la Sollbesetzung posée par un COLLÈGUE n'est pas effacée par ma saisie sur une Uhrzeit", () => {
    const basis = woche(); const server = kopie(basis); const meins = kopie(basis);
    server.blocks[0].soll = [{ funktion: "150 SA", anzahl: 1 }];
    meins.blocks[0].days[0].uhrzeit = "06:00-14:00";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.ergebnis.blocks[0].days[0].uhrzeit).toBe("06:00-14:00");
    expect(r.ergebnis.blocks[0].soll).toEqual([{ funktion: "150 SA", anzahl: 1 }]);
  });
});
