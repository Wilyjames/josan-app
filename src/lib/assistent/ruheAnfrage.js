// ============================================================
//  23.12.2026 (Z2) — LE REPOS QUE CRÉERAIT UNE SCHICHT DEMANDÉE, sorti tel quel de faktenraum.js, qui le ré-exporte.
//  Pourquoi un fichier à part : le brouillon de la semaine (lib/planung/wochenVorschlag.js) n'a besoin que de cette mesure, et il
//  est lu au démarrage. Par faktenraum.js, il emmenait toute la connaissance de Josan (0,67 Mo de sources). PUR.
// ============================================================
import { weekEinsaetze } from "../woche.js";
import { arbzgMessung, ARBZG_MINUTEN, ARBZG_TEXT } from "../arbzg.js";

/** 27.10.2026 — Les Einsätze du SEUL Kasten que `wocheMitAnfrage` ajoute en
 *  fin de semaine : `weekEinsaetze` lit un tableau creux sans ses trous, et
 *  l'indice du Kasten (`block`) reste celui de la semaine entière. Ajoutés aux
 *  Einsätze déjà lus de la semaine, ils donnent exactement ceux de la semaine
 *  avec la demande — sans relire tout le plan pour chaque candidat. */
function anfrageEinsaetze(mitAnfrage) {
  const n = mitAnfrage.blocks.length - 1;
  const nur = new Array(n);
  nur.push(mitAnfrage.blocks[n]);
  return weekEinsaetze({ ...mitAnfrage, blocks: nur });
}

/** La semaine copiée, avec la Schicht DEMANDÉE posée pour une personne :
 *  c'est sur elle que la mesure du repos de la maison (`arbzgMessung`) dit ce
 *  que coûterait l'affectation. La semaine d'origine n'est jamais touchée. */
function wocheMitAnfrage(week, tag, { name, von, bis, funktion, ort }) {
  const leer7 = () => Array.from({ length: 7 }, () => ({}));
  const days = leer7(); days[tag] = { uhrzeit: `${von}-${bis}`, kunde: "", anr: "", status: "" };
  const titles = Array(7).fill(""); titles[tag] = ort || "Anfrage";
  const perDay = leer7(); perDay[tag] = { gemeldet: name, funktion: funktion || "" };
  return { ...week, blocks: [...(week.blocks || []), { addr: ort || "", titles, days, pers: [{ perDay }] }] };
}

/** Les lacunes de repos que la Schicht demandée CRÉE pour cette personne :
 *  la différence entre les deux mesures, avant et après. `null` quand la
 *  semaine ne se mesure pas — jamais « repos suffisant » sur rien. */
export function ruheFuerAnfrage(week, tag, anfrage, { einsaetze = null, vorher: schonGemessen = null, vorwoche = null } = {}) {   // 27.10.2026 : options du brouillon — Einsätze lus une fois, mesure d'avant gardée, semaine précédente (repos du dimanche soir)
  const vorher = schonGemessen || arbzgMessung(week, anfrage.name, vorwoche, { einsaetze });
  const mitAnfrage = wocheMitAnfrage(week, tag, anfrage); const nachher = arbzgMessung(mitAnfrage, anfrage.name, vorwoche, { einsaetze: Array.isArray(einsaetze) ? einsaetze.concat(anfrageEinsaetze(mitAnfrage)) : null });
  if (!vorher.gemessen || !nachher.gemessen) return null;
  const rest = vorher.ruheLuecken.map((l) => `${l.tag}|${l.minuten}`);
  const neu = [];
  for (const l of nachher.ruheLuecken) {
    const k = `${l.tag}|${l.minuten}`;
    const i = rest.indexOf(k);
    if (i >= 0) rest.splice(i, 1); else neu.push(l.minuten);
  }
  if (!neu.length) return { gemessen: true, minuten: null, erlaubt: ARBZG_MINUTEN.ruhe, verstoss: false, regel: ARBZG_TEXT.ruhe };
  const minuten = Math.min(...neu);
  return { gemessen: true, minuten, erlaubt: ARBZG_MINUTEN.ruhe, verstoss: minuten < ARBZG_MINUTEN.ruhe, regel: ARBZG_TEXT.ruhe };
}
