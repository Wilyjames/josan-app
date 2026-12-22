// PLANSPIEL 1222 · ville-chiffres — tout ce que le paquet dit, calculé une fois par état commun et par minute. PUR.
import { bedrohtVorUns, leitstandAbgleich } from "./distinkt.js";
import { fristenJeGlied, wasZuerst } from "./frist.js";
import { quellenBewerten, gliedVertrauen } from "./quellen.js";
import { einsatzIndex, lnStandVon, lnVon, widersprueche } from "./einsatz.js";
import { tafel, messbarkeit } from "./vergleich.js";

/** @returns null si l'état commun n'a rien lu (la ville dit déjà « nicht gelesen »). */
export function modellBauen({ stand, daten = null, quellenListe = null, jetzt }) {
  if (!stand || !stand.fenster || !Array.isArray(stand.schichten)) return null;
  const index = einsatzIndex(daten), streit = widersprueche(stand, daten, index);
  const vorUns = bedrohtVorUns(stand, jetzt), fristen = fristenJeGlied(stand, jetzt, { lnStandVon: lnStandVon(daten, index) });
  const quellen = quellenBewerten({ stand, daten, quellenListe, widerspruch: streit }, jetzt);
  return { stand, jetzt, index, vorUns, abgleich: leitstandAbgleich(stand), fristen, zuerst: wasZuerst(stand, vorUns, jetzt), quellen, widersprueche: streit, tafel: tafel(stand, jetzt, { lnVon: lnVon(daten, index) }), messbar: messbarkeit(stand),
    vertrauen: stand.glieder.map((g) => gliedVertrauen(stand, g.nr, quellen, jetzt)) };
}

/**
 * Les gares déjà peintes par « Wahrheit der Zahlen » (engagement1221) disaient « überfällig » dès le lendemain, sans délai : la même gare aurait
 * deux vérités. Leurs maillons 3 à 5 reprennent ici les échéances de frist.js ; valeur, dénominateur et source ne changent pas. Les heures
 * en retard ou en attente sont TOUTES celles du maillon (aujourd'hui compris), comme dans le bloc d'à côté : un seul chiffre par gare.
 */
export function engagementMitFristen(eng, M, { std, datumVon }) {
  if (!eng || !M || !Array.isArray(eng.glieder)) return eng;
  return { ...eng, glieder: eng.glieder.map((g) => {
    const f = M.fristen.find((x) => x.nr === g.nr); if (!f || g.nr === 2 || g.wert == null) return g;
    // le magasin est lu mais aucune heure n'est encore jugée : la gare dit « noch nicht erfasst » partout, sans valeur ni pourcentage (AU-5.2)
    const z = M.stand.glieder[g.nr - 1], offenErfasst = z && z.messung.ist == null ? z.nichtErfasstStunden || 0 : 0;
    if (offenErfasst) return { ...g, wert: null, zaehler: null, nenner: null, anteil: null, art: "wartet", nichtErfasst: offenErfasst, ueberfaellig: f.ueberfaellig.minuten / 60, offen: offenErfasst, frist: f.wartet.liste[0] ? datumVon(f.wartet.liste[0].faelligAm) : null, farbe: "gelb", satz: `${g.name}: noch nicht erfasst · ${std(offenErfasst * 60)} warten.` };
    const spaet = f.ueberfaellig.minuten, warten = f.wartet.minuten, naechste = f.wartet.liste[0], frist = naechste ? datumVon(naechste.faelligAm) : null, erst = g.satz.split(" · ")[0].replace(/(Std)?\.$/, (m, s) => (s ? m : ""));
    const rot = spaet > 0, gelb = !rot && (f.wartet.gezaehlt > 0 || f.korrektur.minuten > 0 || g.art === "wartet");
    const satz = [erst, ...(g.anteil != null ? [`${String(g.anteil).replace(".", ",")} % des Bahnhofs davor`] : []), ...(warten ? [`${std(warten)} der Woche warten, Frist noch nicht erreicht`] : []), ...(f.korrektur.minuten ? [`${std(f.korrektur.minuten)} brauchen eine Korrektur`] : []),
      ...(rot ? [`${std(spaet)} überfällig · zuständig: ${g.wer}`] : [])].join(" · ").replace(/\.$/, "");
    return { ...g, ueberfaellig: spaet / 60, offen: warten / 60, frist, farbe: rot ? "rot" : gelb ? "gelb" : "gruen", satz: `${satz}.` };
  }) };
}
