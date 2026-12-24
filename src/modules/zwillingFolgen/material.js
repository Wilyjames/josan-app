// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · « MATERIAL AUSGEBEN ». PUR.
//  Décision COORD : le manque = les articles sortis contre le besoin des Schichten du jour ; aucun nouvel événement, l'état du stock suffit.
//  Rien n'est recompté ici : le stock est celui du module Material (v2/ressourcen/lesen/materialLesen.js → `artikelStand`), le besoin celui du
//  plan (`materialVerlauf`, les jours annulés exclus), le verdict celui du juge de la maison (v2/ressourcen/material.js `materialPruefen`).
//  La sortie demandée est UN mouvement de plus dans une copie ; le juge est appelé avant et après, la ligne dit ce qui s'aggrave.
// ============================================================
import { materialAusApp } from "../v2/ressourcen/lesen/materialLesen.js";
import { materialPruefen } from "../v2/ressourcen/material.js";
import { tagSegment, ueberlappt } from "../v2/ressourcen/kernBruecke.js";

const L = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => (x == null ? "" : String(x)).trim();
const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const mz = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const tagWort = (iso) => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit" }).format(new Date(`${iso}T12:00:00Z`)).replace(/[.,]+ /, " "); } catch { return iso; } };

/**
 * @param material  { inventar, bewegungen } de l'app (state:material), ou null : pas lu
 * @param weeks     les semaines chargées
 * @param werkzeuge { artikelStand, materialVerlauf } de l'app (v2/anschluss/werkzeugTor.js)
 * @param ausgabe   { artikelId, menge, baustelle, datum } : la sortie que la personne prépare
 * @returns null (pas lu, article inconnu, quantité vide : la ligne se tait)
 *   | { art: "ruhig", satz } | { art: "folgen", zahl, was, loesung: { da: false, satz }, satz, teile, dazu: [], wer: [], kosten: "", nichtGelesen: [] }
 */
export function ausgabeSicht({ material = null, weeks = [], werkzeuge = {}, ausgabe = {} } = {}) {
  const menge = zahl(ausgabe.menge), tag = /^\d{4}-\d{2}-\d{2}$/.test(txt(ausgabe.datum)) ? tagSegment(txt(ausgabe.datum)) : null;
  if (!material || !Array.isArray(material.inventar) || !Array.isArray(material.bewegungen) || !Array.isArray(weeks) || !tag || !(menge > 0)) return null;
  if (typeof werkzeuge.artikelStand !== "function" || typeof werkzeuge.materialVerlauf !== "function") return null;
  const art = material.inventar.find((a) => a && a.id === ausgabe.artikelId);
  if (!art) return null;
  const lesen = (bewegungen) => materialAusApp({ inventar: material.inventar, bewegungen, weeks }, werkzeuge);
  const vor = lesen(material.bewegungen), nach = lesen([...material.bewegungen, { artikelId: art.id, typ: "ausgabe", menge, baustelle: txt(ausgabe.baustelle) }]);
  // le besoin du jour pour CET article : une Schicht du plan = une demande
  const bedarfe = L(vor.reservierungen).filter((r) => r && r.artikelId === art.id && ueberlappt(r.segment, tag))
    .map((r) => ({ engagementId: r.engagementId, baustelle: r.baustelle, segment: r.segment, posten: [{ artikelId: art.id, name: txt(art.name), menge: r.menge }] }));
  const name = `„${txt(art.name)}“`, wann = tagWort(txt(ausgabe.datum));
  if (!bedarfe.length) return { art: "ruhig", satz: `Keine geplante Schicht braucht ${name} am ${wann}` }   // « … am Do 24.12. » : le point de la date ferme la phrase;
  const urteil = (a) => materialPruefen({ bedarfe, artikel: a.artikel, reservierungen: [] }).verdikte;
  const v0 = urteil(vor), v1 = urteil(nach), fehlt = (v) => L(v && v.positionen).reduce((s, p) => s + (p && p.fehlt > 0 ? p.fehlt : 0), 0);
  if (v0.some((v) => L(v.positionen).some((p) => p.status === "nicht_gelesen")) || v1.length !== bedarfe.length) return null;   // stock de l'article pas lu : pas de phrase
  const schlechter = bedarfe.map((b, i) => ({ b, mehr: fehlt(v1[i]) - fehlt(v0[i]), grund: L(v1[i].gruende).find((g) => g && g.code === "MAT_FEHLT") })).filter((x) => x.mehr > 0);
  if (!schlechter.length) return { art: "ruhig", satz: `Der Bestand reicht weiter: ${mz(bedarfe.length, "Schicht braucht", "Schichten brauchen")} ${name} am ${wann}, ${bedarfe.length === 1 ? "sie bleibt" : "alle bleiben"} versorgt.` };
  const n = schlechter.length, stueck = schlechter.reduce((s, x) => s + x.mehr, 0), orte = [...new Set(schlechter.map((x) => txt(x.b.baustelle)).filter(Boolean))];
  const was = `${n === 1 ? "bekommt" : "bekommen"} am ${wann} danach nicht mehr genug ${name}`;
  const loesung = { da: false, satz: `Es ${stueck === 1 ? "fehlt" : "fehlen"} ${stueck.toLocaleString("de-DE")} Stück${orte.length ? ` (${orte.join(", ")})` : ""}.` };
  const zahlText = mz(n, "Schicht", "Schichten");
  return { art: "folgen", zahl: zahlText, was, loesung, satz: `${zahlText} ${was}. ${loesung.satz}`,
    teile: schlechter.map((x, i) => ({ key: `material-${i}`, label: txt(x.b.baustelle) || "Schicht", text: x.grund ? `${txt(x.grund.text).replace(/ — /g, ", ")}.` : `${x.mehr.toLocaleString("de-DE")} Stück fehlen.` })),
    dazu: [], wer: [], kosten: "", nichtGelesen: [] };
}
