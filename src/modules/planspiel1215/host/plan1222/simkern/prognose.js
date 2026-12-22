// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — PROGNOSE GEGEN IST (concept §6 ; mission 6 ; PUR).
//  On garde ce que le calcul annonçait pour chaque Schicht, puis on relit la même fenêtre plus tard, avec le même juge.
//  `ist` (facultatif) : les minutes vraiment faites par Schicht, quand l'appelant les a lues ; sinon l'Ist est l'état du plan relu.
//  Une Schicht qui n'existe plus ou qui n'est pas encore finie est dite, jamais comptée comme juste.
// ============================================================
import { rechnen } from "./index.js";
import { liste, istIsoTag } from "./lesen.js";
import { stundenText } from "./worte.js";

/** → l'objet à garder (petit, sans nom de personne). `optionId` : l'option retenue ; absent : « si personne ne fait rien ». */
export function prognoseMerken(ergebnis, optionId = null) {
  if (!ergebnis || !ergebnis.gelesen) return null;
  const o = optionId ? liste(ergebnis.optionen).find((x) => x.id === optionId) : null;
  if (optionId && !o) return null;
  return { vertrag: 1, art: "prognose", gerechnetFuer: ergebnis.gerechnetFuer, titel: o ? o.titel : "Niemand tut etwas", ereignisse: ergebnis.ereignisse.map((e) => ({ art: e.art, titel: e.titel })),
    erwartet: (o || ergebnis).woche.map((s) => ({ schichtId: s.schichtId, minuten: s.minuten, minutenOffen: s.minutenOffen, zustand: s.zustand, bis: s.segment.bis })) };
}

/**
 * → { gelesen, grund, zeilen: [{ schichtId, baustelle, prognose, ist, abweichung, urteil }], treffer, geprueft, quote (0..1|null), abweichungMinuten, satz }
 * prognose, ist : minutes COUVERTES ; urteil : "richtig" | "zu_gut" | "zu_schlecht" | "laeuft_noch" | "weg" | "neu"
 */
export function prognosePruefen(prognose, standSpaeter, { jetzt = null, ist = null } = {}) {
  const leer = (grund) => ({ gelesen: false, grund, zeilen: [], treffer: 0, geprueft: 0, quote: null, abweichungMinuten: null, satz: grund });
  if (!prognose || prognose.art !== "prognose") return leer("Keine Prognose gespeichert.");
  const { von, bis } = prognose.gerechnetFuer;
  if (!istIsoTag(von)) return leer("Keine Prognose gespeichert.");
  const r = rechnen({ stand: standSpaeter, heute: von }, [], { bis });
  if (!r.gelesen) return leer(r.grund);
  const spaeter = new Map(r.woche.map((s) => [s.schichtId, s])), da = new Set();
  const zeilen = prognose.erwartet.map((p) => {
    da.add(p.schichtId);
    const s = spaeter.get(p.schichtId), soll = p.minuten - p.minutenOffen;
    if (jetzt != null && p.bis > jetzt) return { schichtId: p.schichtId, baustelle: s ? s.baustelle : "", prognose: soll, ist: null, abweichung: null, urteil: "laeuft_noch" };
    if (!s) return { schichtId: p.schichtId, baustelle: "", prognose: soll, ist: 0, abweichung: -soll, urteil: soll ? "weg" : "richtig" };
    const echt = ist ? (ist[p.schichtId] == null ? null : Number(ist[p.schichtId])) : s.minuten - s.minutenOffen;
    if (echt == null || !Number.isFinite(echt)) return { schichtId: p.schichtId, baustelle: s.baustelle, prognose: soll, ist: null, abweichung: null, urteil: "nicht_gelesen" };
    return { schichtId: p.schichtId, baustelle: s.baustelle, prognose: soll, ist: echt, abweichung: echt - soll, urteil: echt === soll ? "richtig" : echt < soll ? "zu_gut" : "zu_schlecht" };
  });
  for (const s of r.woche) if (!da.has(s.schichtId)) zeilen.push({ schichtId: s.schichtId, baustelle: s.baustelle, prognose: 0, ist: s.minuten - s.minutenOffen, abweichung: null, urteil: "neu" });
  const gezaehlt = zeilen.filter((z) => z.abweichung != null), treffer = gezaehlt.filter((z) => z.urteil === "richtig").length;
  const abweichungMinuten = gezaehlt.reduce((n, z) => n + z.abweichung, 0);
  return { gelesen: true, grund: null, zeilen, treffer, geprueft: gezaehlt.length, quote: gezaehlt.length ? treffer / gezaehlt.length : null, abweichungMinuten: gezaehlt.length ? abweichungMinuten : null,
    satz: !gezaehlt.length ? "Noch keine Schicht zu vergleichen." : `${treffer} von ${gezaehlt.length} Schichten wie vorhergesagt${abweichungMinuten ? `, ${stundenText(Math.abs(abweichungMinuten))} ${abweichungMinuten < 0 ? "weniger" : "mehr"} als gedacht` : ""}.` };
}
