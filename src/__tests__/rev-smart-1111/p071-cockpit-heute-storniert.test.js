// REPRIS DU PARCOURS 071 (rev-smart, vert) : le Cockpit (Disposition › Cockpit) compte et affiche une Schicht STORNIERT ou AUSFALL comme « Einsätze heute / Heute im Einsatz », alors que la Lage dit « Heute ist niemand eingeplant » — à verdir par la correction dans src/legacy/App.jsx:6233 (filtre du Cockpit) + src/lib/smart/startTag.js (un seul juge exporté)
//
// Parcours 071 (QM, 11.11.2026), mesuré dans l'app locale (build réel, monde de banc
// PGlite, horloge 14.10.2026 10:00) : Cockpit « 1 EINSÄTZE HEUTE » et la ligne
// « 08:00 – 16:00 Dorian Hellmann 100 SI Karlsruhe Gbf », sans aucune marque —
// sa Schicht du jour est « Storniert ». Même jour, Lage : « Heute ist niemand
// eingeplant. » Le 15.10 le Cockpit montre de même l'Ausfallschicht de Fabian.
//
// Cause : App.jsx:6233 `const heute=E.filter(e=>e.tag===tag)` — aucun filtre
// `geplanteSchicht(e) && !istKeinName(e.name)`, que `dispoHeute` (Lage) applique
// (startTag.js:60). Deux écrans, deux règles pour « qui est au travail aujourd'hui ».
//
// Correction proposée : exporter de startTag.js un juge unique
//   export function heuteEinsaetze(week, tagIndex) {
//     return weekEinsaetze(week).filter((e) => e && e.tag === tagIndex && geplanteSchicht(e) && !istKeinName(e.name));
//   }
// l'employer dans dispoHeute (l.60) ET le Cockpit remplace UNE ligne pour une (App.jsx:6233) :
//   const heute=heuteEinsaetze(week,tag).sort((a,b)=>(a.von||"").localeCompare(b.von||""));
// (avec `week?…:[]` comme aujourd'hui ; import ajouté sur une ligne d'import existante).
import { describe, it, expect } from "vitest";
import * as startTag from "../../lib/smart/startTag.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { kw42 } from "./_woche.js";

const MI = 2;   // mercredi 14.10 : la Schicht de Dorian est « Storniert »
const DO = 3;   // jeudi 15.10 : celle de Fabian est « Ausfallschicht »

describe("Parcours 071 · Cockpit « Heute im Einsatz » = Lage « Heute im Einsatz »", () => {
  it("la semaine de banc porte bien une Schicht annulée le mercredi et une Ausfall le jeudi (règle actuelle du Cockpit)", () => {
    const w = kw42();
    // Ce que le Cockpit montre AUJOURD'HUI (sa règle, App.jsx:6233) : la Schicht annulée est là.
    const cockpitHeute = weekEinsaetze(w).filter((e) => e.tag === MI);
    expect(cockpitHeute.map((e) => e.status)).toEqual(["Storniert"]);
    expect(weekEinsaetze(w).filter((e) => e.tag === DO).map((e) => e.status)).toEqual(["Ausfallschicht"]);
    // Ce que la Lage montre le même jour : personne.
    const lage = startTag.dispoHeute({ weeks: [w], jetzt: new Date("2026-10-14T10:00:00+02:00") });
    expect(lage.schichten).toBe(0);
  });

  it("un seul juge exporté (heuteEinsaetze) : ni Storniert ni Ausfall, et les mêmes personnes que la Lage", () => {
    const w = kw42();
    expect(typeof startTag.heuteEinsaetze, "startTag.js n'exporte pas encore heuteEinsaetze : le Cockpit (App.jsx:6233) garde son propre filtre").toBe("function");
    for (const [tag, jetzt] of [[0, "2026-10-12T10:00:00+02:00"], [MI, "2026-10-14T10:00:00+02:00"], [DO, "2026-10-15T10:00:00+02:00"]]) {
      const c = startTag.heuteEinsaetze(w, tag);
      expect(c.some((e) => /Storniert|Ausfall/.test(String(e.status)))).toBe(false);
      const lage = startTag.dispoHeute({ weeks: [w], jetzt: new Date(jetzt) });
      expect(c.length).toBe(lage.schichten);
    }
  });
});
