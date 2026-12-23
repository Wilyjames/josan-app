// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LES MEHRKOSTEN ET L'ISSUE DES DÉCISIONS, DANS LE WORKER DE LA LISTE (kern/rechner.js le charge à la première demande).
//  Relire tout le plan bloquait l'écran jusqu'à une seconde (mesuré à 360, processeur ×4 plus lent). Même client en lecture seule, même session prêtée.
//  `gruppe_laden` → ses tables ; `gruppe_los` → un passage ; `gruppe_geaendert` → ce qui a changé ; `gruppe_halt` : l'écran est fermé. `nr` : la demande d'UN écran.
//  Vers la page ne partent que les valeurs que l'écran montre, en données seules. Les montants ne sont demandés que si le profil les voit (quelle.js).
// ============================================================
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { ausgangLaden, kostenLaden, KOSTEN_VORHER, NACH } from "./laden.js";

const GRUPPEN = { kosten: { laden: kostenLaden, werte: ["KOSTENWELT", "BETTREGEL"], vorher: KOSTEN_VORHER }, ausgang: { laden: ausgangLaden, werte: ["ENTSCHIEDEN"] } };
const PORTEN = { gruppen: GRUPPEN, dauer: {} };

export function gruppenNeu({ E, senden, porten = {} }) {
  const p = { ...PORTEN, ...porten }, L = new Map();
  const bauen = async ({ gruppe, nr }) => {
    const { laden, werte, vorher = null } = p.gruppen[gruppe], teile = await laden(); let erst = true;
    const fertig = (r) => { const w = r.K ? r.K.werte : new Map(); E.schicken({ art: "gruppe_fertig", nr, werte: Object.fromEntries(werte.filter((n) => w.get(n)).map((n) => [n, w.get(n)])), nichtGelesen: r.nichtGelesen || [] }); };
    // der erste Lauf folgt der Liste : er vergisst nicht, was sie eben las, und holt den Rest auf einmal ; jeder weitere liest frisch
    const kontext = async (alt) => { const weiter = erst; erst = false; if (weiter && vorher && E.vorher) await E.vorher(vorher); return E.kontext(alt, weiter); };
    return { teile, D: dauerlaufNeu({ ...NACH[gruppe], ...p.dauer, teile, fertig, kontext }) };
  };
  const machen = async (d) => {
    if (d.art === "gruppe_halt") { const g = L.get(d.nr); L.delete(d.nr); if (g) (await g).D.halt(); return; }
    if (d.art === "gruppe_laden") { L.set(d.nr, bauen(d)); const g = await L.get(d.nr); senden({ art: "gruppe_da", nr: d.nr, t: [...new Set(g.teile.flatMap((t) => t.tabellen))] }); return; }
    const g = await L.get(d.nr); if (!g) return;
    if (d.art === "gruppe_los") { await E.da(); await g.D.start(); }
    if (d.art === "gruppe_geaendert") { await E.gehoert(d.tabellen); g.D.geaendert(d.tabellen); }
  };
  return { nachricht: (d) => machen(d).catch((e) => senden({ art: "gruppe_fehler", nr: d.nr, grund: String((e && e.message) || e).slice(0, 200) })) };
}
