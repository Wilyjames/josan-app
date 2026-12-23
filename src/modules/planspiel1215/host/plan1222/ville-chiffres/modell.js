// PLANSPIEL 1222 · ville-chiffres — tout ce que le paquet dit, calculé une fois par état commun et par minute. PUR.
import { bedrohtVorUns, leitstandAbgleich } from "./distinkt.js";
import { fristenJeGlied, wasZuerst } from "./frist.js";
import { quellenBewerten, gliedVertrauen, Q } from "./quellen.js";
import { minuten } from "../stunde/_vertrag.js";
import { einsatzIndex, lnStandVon, lnVon, widersprueche } from "./einsatz.js";
import { tafel, messbarkeit } from "./vergleich.js";
import { vierZahlen, personAus, naechsterSchritt } from "./lage.js";
import { stundenSegment } from "./zeit.js";

/** @returns null si l'état commun n'a rien lu (la ville dit déjà « nicht gelesen »). */
export function modellBauen({ stand, daten = null, quellenListe = null, jetzt }) {
  if (!stand || !stand.fenster || !Array.isArray(stand.schichten)) return null;
  const index = einsatzIndex(daten), streit = widersprueche(stand, daten, index);
  const vorUns = bedrohtVorUns(stand, jetzt), fristen = fristenJeGlied(stand, jetzt, { lnStandVon: lnStandVon(daten, index) });
  const quellen = quellenBewerten({ stand, daten, quellenListe, widerspruch: streit }, jetzt);
  const lnStand = lnStandVon(daten, index), kommt = stand.schichten.filter((s) => { const g = stundenSegment(s); return !s.gezaehlt && g && g.von > jetzt; });
  return { stand, jetzt, index, vorUns, vier: vierZahlen(kommt, personAus(index)), schritt: (s) => naechsterSchritt(s, { stand, jetzt }, { lnStand: lnStand(s) }), abgleich: leitstandAbgleich(stand), fristen, zuerst: wasZuerst(stand, vorUns, jetzt), quellen, widersprueche: streit, tafel: tafel(stand, jetzt, { lnVon: lnVon(daten, index) }), messbar: messbarkeit(stand),
    vertrauen: stand.glieder.map((g) => gliedVertrauen(stand, g.nr, quellen, jetzt)) };
}

const LIEST = { 3: Q.best, 4: Q.durch, 5: Q.ln };
function nurBewiesen(g, M, std) {
  if (g.art !== "gezaehlt" || !LIEST[g.nr] || g.wert == null) return g;
  const q = M.quellen.find((x) => x.name === LIEST[g.nr]); if (!q || q.zustand === "nicht gelesen" || q.zustand === "nicht erlaubt") return g;
  const ja = M.stand.schichten.filter((s) => s.gezaehlt && s.stufen[g.nr] === "ja").reduce((n, s) => n + minuten(s.stunden), 0) / 60; if (ja >= g.wert) return g;
  const f = M.fristen.find((x) => x.nr === g.nr);
  return { ...g, wert: ja, zaehler: ja, anteil: g.nenner > 0 ? Math.round((ja / g.nenner) * 1000) / 10 : g.anteil, art: !ja && f && !f.ueberfaellig.minuten && f.wartet.minuten ? "wartet" : g.art, satz: `${g.name || M.stand.glieder[g.nr - 1].label}: ${std(ja * 60)}` };
}

/**
 * Les gares déjà peintes par « Wahrheit der Zahlen » (engagement1221) disaient « überfällig » dès le lendemain, sans délai : la même gare aurait
 * deux vérités. Leurs maillons 3 à 5 reprennent ici les échéances de frist.js ; valeur, dénominateur et source ne changent pas. Les heures
 * Un maillon « aus den Schichten gezählt » comptait aussi les Schichten seulement en route (LN pas encore là = « nachgewiesen ») : seules les réponses
 * « ja » de l'état commun y restent, si la source est lue. Les heures
 * en retard ou en attente sont TOUTES celles du maillon (aujourd'hui compris), comme dans le bloc d'à côté : un seul chiffre par gare.
 */
export function engagementMitFristen(eng, M, { std, datumVon }) {
  if (!eng || !M || !Array.isArray(eng.glieder)) return eng;
  return { ...eng, glieder: eng.glieder.map((g0) => {
    const g = nurBewiesen(g0, M, std), f = M.fristen.find((x) => x.nr === g.nr); if (!f || g.nr === 2 || g.wert == null) return g;
    const spaet = f.ueberfaellig.minuten, warten = f.wartet.minuten, naechste = f.wartet.liste[0], frist = naechste ? datumVon(naechste.faelligAm) : null, erst = g.satz.split(" · ")[0].replace(/(Std)?\.$/, (x, h) => (h ? x : ""));
    const rot = spaet > 0, gelb = !rot && (f.wartet.gezaehlt > 0 || f.korrektur.minuten > 0 || g.art === "wartet");
    const satz = [erst, ...(g.anteil != null ? [`${String(g.anteil).replace(".", ",")} % des Bahnhofs davor`] : []), ...(warten ? [`${std(warten)} warten, Frist noch nicht erreicht`] : []), ...(f.korrektur.minuten ? [`${std(f.korrektur.minuten)} brauchen eine Korrektur`] : []),
      ...(rot ? [`${std(spaet)} überfällig · zuständig: ${g.wer}`] : [])].join(" · ").replace(/\.$/, "");
    return { ...g, ueberfaellig: spaet / 60, offen: warten / 60, frist, farbe: rot ? "rot" : gelb ? "gelb" : "gruen", satz: `${satz}.` };
  }) };
}
