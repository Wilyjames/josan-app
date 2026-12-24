// ============================================================
//  Z1 · F5b (13.12.2026) — GELD · KRAFTSTOFF (concept ch. 6 : Terrain « Kraftstoff-Anfrage : montant proposé d'après le
//  trajet planifié ; écart à justifier seulement s'il y en a un » ; Geld « Tankbeleg rapproché du trajet planifié et du
//  véhicule. Anomalies signalées. Envoi à Lexoffice proposé en lot pour les Belege contrôlés »).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  DÉCISION DE Z1 (13.12, corrigée le même jour) : le MONTANT proposé apparaît SEULEMENT
//   · dans l'écran du profil Kraftstoff (Leitstand, profil principal « kraftstoff ») ;
//   · dans la Kraftstoff-Anfrage du Mitarbeiter lui-même (sa propre demande).
//  Jamais dans la bande, la file du Zwilling, Josan, ni chez un autre profil ; aucun lien avec un calcul de paie. Ce
//  fichier ne parle donc à AUCUNE file (pas de useAssistentMelden / useEreignisseMelden) : il rend un Befund, et seuls
//  les deux écrans ci-dessus le montrent.
//
//  UNE AUTORITÉ pour le trajet planifié : kraftstoff/verbrauchSchaetzung.js (`planFahrten` + `fahrtSchaetzen` : domicile
//  ou lit du soir → chantier, aller-retour, la Weg-Toleranz comprise, `betragVorschlag` comme fabricant unique).
//   · écart = (montant demandé − montant du trajet planifié) / montant du trajet planifié ;
//   · |écart| ≤ seuil (la règle du module, `schwelleProzent`, sinon 10 %) → concorde, rien à justifier ;
//   · au-delà → à justifier : la justification lue est celle que la demande porte déjà (Besonderheit, départ ≠
//     domicile, détours) ; sans elle → « ohne Begründung ».
//   · Tankbeleg : un Beleg plus élevé que le montant versé (+10 %) est une anomalie.
// ============================================================
import { kraftstoffInfo } from "./ressourcenInfo1223.js"; import { anfrageZeitpunkt } from "../../kraftstoff/logic.js"; import { berlinTag } from "../../../lib/dates.js"; import { gleicherName } from "../../../lib/format.js"; import { kraftstoffBefund1215 } from "../../../lib/hotfixChiffresRessourcen1215.js"; const r2 = (n) => Math.round((+n || 0) * 100) / 100;   // hotfix:chiffres_ressourcen_1215 R3 (AUS : le Befund tel quel)
const eur = (n) => `${r2(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
export const STANDARD_SCHWELLE = 10;

/** La justification que la demande porte déjà (texte), ou "". */
export function begruendungVon(a) {
  if (!a) return "";
  const t = [];
  if (a.besonderheitGrund) t.push(String(a.besonderheitGrund));
  else if (a.besonderheit) t.push(String(a.besonderheit));
  if (a.startAbweichung && (a.startAbweichung.grund || a.startAbweichung.art)) t.push(`Start: ${a.startAbweichung.grund || a.startAbweichung.art}`);
  if (Array.isArray(a.umwege) && a.umwege.length) t.push(`Umweg: ${a.umwege.map((u) => u && (u.grund || u.adresse)).filter(Boolean).join(", ")}`);
  return t.join(" · ");
}

/** Le montant d'une demande : le montant proposé à l'envoi (betragVorschlag), sinon `betrag`. */
const betragVon = (a) => (a && a.betragVorschlag != null ? +a.betragVorschlag : a && a.betrag != null ? +a.betrag : null);

/** Le trajet planifié (estimé) d'une Schicht : { km, eur } ou null. `fahrten` : les trajets chiffrés (wochenVerbrauch). */
export function planFahrtVon(schichtId, fahrten = []) {
  const f = (Array.isArray(fahrten) ? fahrten : []).find((x) => x && x.schichtId === schichtId);
  return f && f.eur != null ? { km: f.km, eur: f.eur, datumIso: f.datumIso, baustelle: f.baustelle } : null;
}

/** Die geplanten Fahrten mit ihrer Person (die Zeile trägt sie, nicht die Fahrt). */
export const fahrtenAus = (wochen) => (Array.isArray(wochen) ? wochen : []).flatMap((w) => ((w && w.zeilen) || []).flatMap((z) => (z.fahrten || []).map((f) => ({ ...f, maId: f.maId || z.maId || "", person: f.name || z.name || "" }))));
/** Die geplante Fahrt einer Anfrage : ihre Schicht ; ohne Schicht die einzige Fahrt derselben Person an diesem Tag (bei mehreren die ihrer Baustelle, sonst keine). */
export function fahrtDerAnfrage(a, fahrten = []) {
  const l = Array.isArray(fahrten) ? fahrten : [], eigen = a && a.schichtId ? l.find((x) => x && x.schichtId === a.schichtId) : null;
  if (eigen || !a || a.schichtId || a.besonderheit) return eigen || null;
  const t = String(anfrageZeitpunkt(a) || ""), tag = /^\d{4}-\d{2}-\d{2}/.test(t) ? berlinTag(t) : "", name = a.maName || a.name;
  const da = tag ? l.filter((x) => x && x.datumIso === tag && (a.maId && x.maId ? x.maId === a.maId : gleicherName(x.person, name))) : [];
  if (da.length <= 1) return da[0] || null;
  const orte = [a.baustelle, ...(Array.isArray(a.baustellen) ? a.baustellen : [])].filter(Boolean), passt = da.filter((x) => orte.includes(x.baustelle));
  return passt.length === 1 ? passt[0] : null;
}

/** N6 24.12 : warum es zu einer Anfrage keinen Betrag aus dem Plan gibt, in Worten des Weges (Adresse, Verbrauch, Preis). */
export function ohnePlanGrund(a, fahrten = []) {
  if (betragVon(a) == null) return "Betrag fehlt in der Anfrage";
  if (a.besonderheit) return "besondere Fahrt, steht nicht im Plan";
  const f = fahrtDerAnfrage(a, fahrten);
  return !f ? (a.schichtId ? "Schicht ohne geplante Fahrt" : "an dem Tag keine Fahrt im Plan") : f.grund === "nicht berechnet" ? "Weg noch nicht gemessen" : f.grund || "Weg ohne Betrag";
}

/** L'écart d'UNE demande au trajet planifié. → { stand: "passt" | "abweichung" | "ohnePlan", plan, betrag, pz, begruendung } */
export function anfrageGegenPlan(a, fahrten = [], schwelle = STANDARD_SCHWELLE) {
  const f = fahrtDerAnfrage(a, fahrten), plan = f ? planFahrtVon(f.schichtId, fahrten) : null;
  const betrag = betragVon(a);
  if (!plan || !(plan.eur > 0) || betrag == null) return { stand: "ohnePlan", plan, betrag, pz: null, begruendung: begruendungVon(a) };
  const pz = Math.round(((betrag - plan.eur) / plan.eur) * 1000) / 10;
  return { stand: Math.abs(pz) <= schwelle ? "passt" : "abweichung", plan, betrag, pz, begruendung: begruendungVon(a) };
}

/** Le Befund du Leitstand Kraftstoff (profil principal « kraftstoff » seulement — l'appelant le garantit). */
export function kraftstoffBefund({ anfragen = [], wochen = [], schwelleProzent = null, zuLexoffice = null, fahrzeugVerbrauch = [], lexofficeZahl = null, belegeFehlen = [], heute = "" } = {}) {
  const schwelle = +schwelleProzent > 0 ? +schwelleProzent : STANDARD_SCHWELLE;
  const fahrten = fahrtenAus(wochen);
  const zeilen = [];
  let passt = 0, begruendet = 0, ohne = 0, beleg = 0, geprueft = 0; const mx = { eingereicht: 0, vergleichbar: 0, ohnePlan: 0, belegZu: new Set(), ohneListe: [], gruende: {} };   // R3 : ce qui a été mesuré (lu seulement sous la clé)
  for (const a of Array.isArray(anfragen) ? anfragen : []) {
    if (!a || a.geloescht) continue;
    if (a.status === "eingereicht") {
      const v = anfrageGegenPlan(a, fahrten, schwelle); mx.eingereicht++; if (v.stand === "ohnePlan") { mx.ohnePlan++; mx.ohneListe.push(a); { const g = ohnePlanGrund(a, fahrten); mx.gruende[g] = (mx.gruende[g] || 0) + 1; } } else mx.vergleichbar++;
      if (v.stand === "passt") { passt++; continue; }
      if (v.stand !== "abweichung") continue;
      const mit = !!v.begruendung;
      if (mit) begruendet++; else ohne++;
      zeilen.push({
        key: a.id, tag: kurz(v.plan.datumIso || (a.schichtInfo && a.schichtInfo.datum)), klein: `${v.pz > 0 ? "+" : ""}${String(v.pz).replace(".", ",")} %`,
        wer: a.name || "Mitarbeiter", was: (a.schichtInfo && a.schichtInfo.baustelle) || v.plan.baustelle || "",
        grund: `${eur(v.betrag)} beantragt, ${eur(v.plan.eur)} aus dem geplanten Weg (${String(r2(v.plan.km)).replace(".", ",")} km)${mit ? ` — begründet: ${v.begruendung}` : " — ohne Begründung"}`,
        warum: [`Abweichung über ${schwelle} % (Regel des Moduls).`, "Geplanter Weg: Wohnort oder Unterkunft zur Baustelle, hin und zurück, mit Weg-Toleranz."],
        ton: mit ? "orange" : "rot", rang: mit ? 1 : 0,
      });
    }
    const b = a.beleg || null;
    const gezahlt = a.transaktion && a.transaktion.betrag != null ? +a.transaktion.betrag : a.betragFreigegeben != null ? +a.betragFreigegeben : null;
    if (b && b.belegBetrag != null && gezahlt > 0 && +b.belegBetrag > gezahlt * 1.1) {
      beleg++; if (b.status === "geprueft" || b.status === "ok" || a.status === "abgeschlossen") mx.belegZu.add(`${a.id}|b`);
      zeilen.push({ key: `${a.id}|b`, tag: "Beleg", klein: "über Auszahlung", wer: a.name || "Mitarbeiter", was: (a.schichtInfo && a.schichtInfo.baustelle) || "", grund: `Tankbeleg ${eur(b.belegBetrag)} bei ${eur(gezahlt)} ausgezahlt`, ton: "orange", rang: 2 });
    }
    if (b && (b.status === "geprueft" || b.status === "ok") && !a.lexofficeVoucherId) geprueft++;
  }
  // Le véhicule : la consommation mesurée de plein à plein (logic.js `echterVerbrauch`) contre celle de sa fiche.
  let fzAuff = 0;
  for (const z of Array.isArray(fahrzeugVerbrauch) ? fahrzeugVerbrauch : []) {
    if (!z || z.istVerbrauch == null || !(z.sollVerbrauch > 0)) continue;
    const pz = Math.round(((z.istVerbrauch - z.sollVerbrauch) / z.sollVerbrauch) * 1000) / 10;
    if (Math.abs(pz) < 20) continue;
    fzAuff++;
    const zahl = (n) => String(n).replace(".", ",");
    zeilen.push({ key: `fz|${z.fahrzeugId}`, tag: z.kennzeichen || "Fahrzeug", klein: `${pz > 0 ? "+" : ""}${zahl(pz)} %`, wer: z.name || z.kennzeichen || "Fahrzeug", was: "Verbrauch",
      grund: `${zahl(z.istVerbrauch)} l/100 km getankt, ${zahl(z.sollVerbrauch)} l/100 km laut Fahrzeug`,
      warum: [`Von Tank zu Tank gemessen (${z.messungen} ${z.messungen === 1 ? "Strecke" : "Strecken"}).`, "Ab 20 % Abweichung ist es keine Fahrweise mehr: Beleg, Fahrzeug oder km-Stand prüfen."],
      ton: "orange", rang: 3 });
  }
  zeilen.sort((x, y) => x.rang - y.rang);
  return kraftstoffInfo(kraftstoffBefund1215({
    titel: ohne ? `${ohne} ${ohne === 1 ? "Anfrage weicht" : "Anfragen weichen"} ohne Begründung vom geplanten Weg ab` : begruendet ? `${begruendet} ${begruendet === 1 ? "Abweichung ist" : "Abweichungen sind"} begründet — zur Entscheidung` : beleg ? `${beleg} Tankbeleg${beleg === 1 ? "" : "e"} über der Auszahlung` : fzAuff ? `${fzAuff} ${fzAuff === 1 ? "Fahrzeug verbraucht" : "Fahrzeuge verbrauchen"} auffällig anders als geplant` : "Alle offenen Anfragen passen zum geplanten Weg",
    ruhig: !zeilen.length,
    ruhigText: passt ? `${passt} offene ${passt === 1 ? "Anfrage passt" : "Anfragen passen"} zum geplanten Weg — nichts zu begründen` : "Keine offene Anfrage weicht vom geplanten Weg ab",
    sub: `Betrag aus dem geplanten Weg vorgeschlagen; begründet werden muss nur eine Abweichung über ${schwelle}\u00a0%.`,
    zahlen: [
      { n: passt, text: "passen zum Plan", ton: "ok" },
      { n: ohne, text: "ohne Begründung", ton: ohne ? "rot" : "ok" },
      { n: fzAuff, text: "Fahrzeug auffällig", ton: fzAuff ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Anfragen gegen den geplanten Weg",
    aktion: geprueft && typeof zuLexoffice === "function" ? { text: `${geprueft} geprüfte Belege an Lexoffice`, anker: "zwilling.kf-lexoffice", los: zuLexoffice } : null,
  }, { ...mx, lexofficeZahl, fzGemessen: (Array.isArray(fahrzeugVerbrauch) ? fahrzeugVerbrauch : []).some((z) => z && z.istVerbrauch != null && z.sollVerbrauch > 0) }), { anfragen, ohnePlan: mx.ohneListe, schwelle, belegeFehlen, heute });
}

/** Pour la Kraftstoff-Anfrage du Mitarbeiter (SA demande) : le montant du trajet planifié et l'écart à justifier. */
export function eigeneAnfrageHinweis({ plan = null, vorschlag = null, schwelleProzent = null } = {}) {
  if (!plan || !(plan.eur > 0)) return null;
  const schwelle = +schwelleProzent > 0 ? +schwelleProzent : STANDARD_SCHWELLE;
  const pz = vorschlag != null ? Math.round(((+vorschlag - plan.eur) / plan.eur) * 1000) / 10 : null;
  return { planEur: r2(plan.eur), planKm: plan.km, pz, begruenden: pz != null && Math.abs(pz) > schwelle, schwelle, text: eur(plan.eur) };
}
