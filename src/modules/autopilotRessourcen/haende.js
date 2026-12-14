// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LES « MAINS » DU PILOTE DES RESSOURCES : chaque geste passe par la PORTE qui existe déjà.
//    ① aufgabe_anlegen    → onAufgabe de l'Entscheidungsfeld (todoSpeichern ; clientRequestId = id du fait, la porte
//                           refuse une deuxième naissance) ; une tâche ouverte existe déjà → « hinfaellig ».
//    ② psa_bestellentwurf → vw.psaBestellungSpeichern (status « offen », rien commandé ; clientRequestId = clé du journal,
//                           la porte rend la même commande au rejeu) ; l'article n'est plus sous le minimum → « hinfaellig ».
//    ③ fg_analyse         → la fonction du bouton « Analyse aktualisieren » (FgVorschlaege.analysieren), seulement pour
//                           la Baustelle et le jour affichés ; elle rend true quand l'analyse est enregistrée, sinon le geste
//                           reste « wartet » au journal (rejoué au passage suivant).
//  Une main ne lit ni n'écrit rien d'autre que sa porte. Jamais la paie.
// ============================================================
import { psaUnterMindest } from "../verwaltung/logic.js";
import { offeneAufgabeZurEntscheidung, vorgangsSchluessel } from "../koordination/sichten.js";

/** ① La main « Aufgabe » : la porte onAufgabe(entwurf, fakt) de l'Entscheidungsfeld. */
export function aufgabeHand({ onAufgabe, todos }) {
  if (typeof onAufgabe !== "function") return null;
  return async (geste) => {
    const a = geste && geste.aufgabe;
    if (!a || !a.refId) return "hinfaellig";
    if (offeneAufgabeZurEntscheidung(todos, a.refId)) return "hinfaellig";
    const entwurf = { ...a, clientRequestId: vorgangsSchluessel(todos, a.refId) };
    await onAufgabe(entwurf, { id: a.refId, automatisch: true });
    return "ok";
  };
}

/** ② La main « PSA-Bestellentwurf » : la porte vw.psaBestellungSpeichern. */
export function psaHand({ speichern, artikel }) {
  if (typeof speichern !== "function") return null;
  return async (geste) => {
    const noch = psaUnterMindest(artikel || []).some((x) => x && String(x.id) === String(geste.artikelId));
    if (!noch) return "hinfaellig";
    await speichern({ artikelId: geste.artikelId, menge: geste.menge, status: "offen", lieferant: "", betrag: 0,
      notiz: "Automatisch angelegt (unter Mindestbestand) — noch nicht bestellt",
      clientRequestId: geste.schluessel || null });
    return "ok";
  };
}

/** ③ La main « Fahrgemeinschaft-Analyse » : la fonction du bouton, pour la Baustelle et le jour affichés seulement. */
export function fgAnalyseHand({ analysieren, baustelle, datum }) {
  if (typeof analysieren !== "function") return null;
  return async (geste) => {
    if (!geste || geste.baustelle !== baustelle || geste.tag !== datum) throw new Error("nicht angezeigt");
    const ok = await analysieren();
    if (ok !== true) throw new Error("Analyse nicht gespeichert");
    return "ok";
  };
}

/** ③ La situation que le planificateur lit, tirée de ce que FgVorschlaege a déjà en main. */
export function fgLage({ datum, baustelle, eintraege, vorschlaege }) {
  if (!datum || !baustelle) return { einsaetze: [], fgLetzteAnalyse: {} };
  const maIds = [...new Set((eintraege || []).map((e) => e && (e.maId || e.name)).filter(Boolean))];
  const k = `${baustelle}|${datum}`;
  const schonDa = (vorschlaege || []).some((v) => v && v.datum === datum
    && String(v.baustelle || "").trim().toLowerCase() === String(baustelle).trim().toLowerCase());
  return { einsaetze: [{ baustelle, tag: datum, maIds }], fgLetzteAnalyse: schonDa ? { [k]: "da" } : {} };
}

/** ③ Prêt seulement quand chaque adresse de départ connue est géocodée (sinon l'analyse calculerait sans distance). */
export function fgAdressenGeladen({ eintraege, mitarbeiter, koords, gleich }) {
  const k = koords || {};
  for (const e of eintraege || []) {
    const m = (mitarbeiter || []).find((x) => gleich(x.name, e.name));
    if (m && m.start && k[m.start] === undefined) return false;
  }
  return true;
}
