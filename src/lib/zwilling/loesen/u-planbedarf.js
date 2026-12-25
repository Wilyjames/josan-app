// ============================================================
//  DER ZWILLING LÖST · DAS MATERIAL EINES SICHERUNGSPLANS (FONCTIONS-1, 25.12.2026). PUR : die Knöpfe ; die Türen in u-planbedarf-tueren.js. Vertrag : vertrag.js.
//  Ding : planbedarf:<Dossier> — was der Plan verlangt und noch in keiner Schicht steht (projektierung/planBedarf1225.js, planspielFassung/direkt/anschluss/dinge.js).
//  Steht es im Wochenplan, geht es Artikel für Artikel weiter (« bedarf:<Baustelle>|<Artikel> », u-ressourcen.js).
// ============================================================
export const PB_TUER = Object.freeze({ PLAN: "pbVormerken", LAGER: "pbAusgeben", BESTELLEN: "pbBestellAufgabe", WISSEN: "pbWissen", ZURUECK: "pbZurueck" });
export const PLANBEDARF = /^planbedarf:(.+)$/u;
/** Je Ding : { offen, lager, fehlt } — wie viele Artikel vorzumerken sind, im Lager frei liegen, fehlen. */
const WISSEN = new Map(), weiss = (d) => WISSEN.get(d.id) || null;
export function planbedarfWissenSetzen(je) { if (!je) return WISSEN.clear(); for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); }

const da = (feld) => (d) => PLANBEDARF.test(d.id) && (!weiss(d) || weiss(d)[feld] > 0), summe = (dinge, feld) => (dinge.every(weiss) ? dinge.reduce((n, d) => n + weiss(d)[feld], 0) : 0);
const K = { ursache: "material", wissen: PB_TUER.WISSEN, einzeln: true, args: (dinge) => ({ dinge: dinge.map((d) => d.id) }) }, artikel = (n) => (n === 1 ? "1 Artikel" : `${n} Artikel`);
export const LOESUNGEN = Object.freeze([
  { ...K, id: "planbedarf-vormerken", recht: ["plan"], passt: da("offen"), haupt: true, porte: PB_TUER.PLAN, danach: "Im Wochenplan vorgemerkt", kurz: "Reservieren", knopf: (_n, l) => (summe(l, "offen") ? `${artikel(summe(l, "offen"))} reservieren` : "Material reservieren"), wirkung: () => "Trägt die Artikel mit ihrer Menge in die Schichten dieses Plans ein. Für andere Baustellen zählen sie dann als vergeben." },
  { ...K, id: "planbedarf-ausgeben", recht: ["material"], passt: da("lager"), haupt: true, porte: PB_TUER.LAGER, danach: "Aus dem Lager gegeben", kurz: "Ausgeben", knopf: (_n, l) => (summe(l, "lager") ? `${artikel(summe(l, "lager"))} aus dem Lager geben` : "Aus dem Lager geben"), wirkung: () => "Bucht, was frei im Lager liegt, an eine eingeteilte Person dieser Baustelle, zuerst an die Sakra." },
  { ...K, id: "planbedarf-bestellen", recht: ["material", "plan"], passt: da("fehlt"), haupt: false, porte: PB_TUER.BESTELLEN, danach: "Bestellung vorgemerkt", kurz: "Bestellen", knopf: (_n, l) => (summe(l, "fehlt") ? `Bestellung für ${artikel(summe(l, "fehlt"))} vormerken` : "Bestellung vormerken"), wirkung: () => "Legt eine Aufgabe für das Material an, mit Artikel, fehlender Menge und Baustelle. Beim Händler bestellt die App nicht selbst." },
].map(Object.freeze));
