// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — CE QUE COÛTE UN WEG (recette R07, R12, R13, R19, R60 ; PUR, n'écrit rien).
//  Les prix viennent SEULEMENT de la personne qui simule : une annahme, jamais lue ni devinée dans l'app. Un prix absent n'est pas 0 :
//  le total est alors « mindestens » et dit ce qui manque. Der Lohn wird hier nie gerechnet. Tout est compté en centimes entiers.
//
//    optionKosten(option, PREISE, { bis? })   PREISE = { bettJeNacht?, weitere?: [{ text, betrag }], grenze? }     montants : 55, "55", "1.234,50"
//    naechteKosten({ von, bis, personen?, bettJeNacht })   du premier au dernier jour, `bis` = jour du départ
//    kostenVon([{ text, menge?, einheit?, preis }], { grenze? })
//      → KOSTEN { posten: [{ text, menge, einheit, preisCt, betragCt }], summeCt, vollstaendig, offen: [texte], ueberGrenzeCt (0 = dedans, null = pas de limite), satz }
//    mehrkosten(a, b)   ce que b coûte de plus que a (le coût marginal, distinct du total)
//    neuEntscheiden({ geplant, jetzt, rueckfall, ausstieg, grenze })   un prix a changé en route : hausse, dépassement, repli, nouveau oui
// ============================================================
import { liste, txt, plusTage, istIsoTag } from "./lesen.js";
import { satzRein } from "./worte.js";

/** « 1.234,50 » → 123450 ; null : pas un montant (vide, négatif, illisible). Un point suivi de trois chiffres est un millier, comme on l'écrit ici. */
export function centAus(v) {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) : null;
  const t = txt(v).replace(/\s|€/g, "");
  if (!/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$|^\d+\.\d{1,2}$/.test(t)) return null;
  const n = /^\d+\.\d{1,2}$/.test(t) ? Number(t) : Number(t.replace(/\./g, "").replace(",", "."));
  return Math.round(n * 100);
}
export const euro = (ct) => `${(ct / 100).toLocaleString("de-DE", ct % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })} €`;

export function kostenVon(posten, { grenze = null, luecken = [] } = {}) {
  const P = liste(posten).map((p) => {
    const menge = p.menge == null ? 1 : Number(p.menge), preisCt = centAus(p.preis);
    return { text: txt(p.text) || "Ohne Namen", menge, einheit: p.einheit || null, preisCt, betragCt: preisCt == null || !(menge >= 0) ? null : Math.round(menge * preisCt) };
  });
  const offen = [...P.filter((p) => p.betragCt == null).map((p) => `Preis für „${p.text}“ fehlt`), ...luecken], summeCt = P.reduce((n, p) => n + (p.betragCt || 0), 0);
  const vollstaendig = !offen.length, g = centAus(grenze), ueberGrenzeCt = g == null ? null : Math.max(0, summeCt - g), da = P.some((p) => p.betragCt != null);
  const satz = !P.length && vollstaendig ? "Dieser Vorschlag hat keine Mehrkosten, die hier gerechnet werden."
    : [da ? `${vollstaendig ? "" : "Mindestens "}${euro(summeCt)}.` : "Kein Preis angegeben.", ueberGrenzeCt ? `${euro(ueberGrenzeCt)} über deiner Grenze.` : "", vollstaendig ? "" : `Noch offen: ${offen.join("; ")}.`].filter(Boolean).join(" ");
  return { schreibt: false, posten: P, summeCt, vollstaendig, offen, ueberGrenzeCt, satz: satzRein(satz) };
}

const naechteZahl = (von, bis) => { let n = 0; for (let t = von; t < bis; t = plusTage(t, 1)) n += 1; return n; };
export function naechteKosten({ von, bis, personen = 1, bettJeNacht = null, grenze = null }) {
  if (!istIsoTag(von) || !istIsoTag(bis) || bis < von) return kostenVon([], { luecken: ["Der Zeitraum ist nicht lesbar"] });
  return kostenVon([{ text: "Betten", menge: naechteZahl(von, bis) * Math.max(0, Math.trunc(Number(personen)) || 0), einheit: "Nächte", preis: bettJeNacht }], { grenze });
}
/** Le prix d'une option : les lits à trouver (option.mengen, comptés par le moteur) et ce que la personne ajoute. `bis` : la fin voulue ; au-delà de ce qui est calculé, le total n'est pas complet. */
export function optionKosten(option, { bettJeNacht = null, weitere = [], grenze = null } = {}, { bis = null } = {}) {
  const m = (option && option.mengen) || {}, naechte = m.bettNaechte || 0;
  return kostenVon([...(naechte ? [{ text: "Betten, die zu suchen sind", menge: naechte, einheit: naechte === 1 ? "Nacht" : "Nächte", preis: bettJeNacht }] : []), ...liste(weitere).map((w) => ({ text: w.text, preis: w.betrag }))],
    { grenze, luecken: bis && m.bis && bis > m.bis ? [`gerechnet nur bis ${m.bis.slice(8, 10)}.${m.bis.slice(5, 7)}.${m.bis.slice(0, 4)}`] : [] });
}
/** null quand l'un des deux n'est pas complet : une différence de deux minimums ne veut rien dire. */
export function mehrkosten(a, b) {
  if (!a || !b || !a.vollstaendig || !b.vollstaendig) return { ct: null, satz: "Nicht vergleichbar: Es fehlen Preise." };
  const ct = b.summeCt - a.summeCt;
  return { ct, satz: ct ? `${euro(Math.abs(ct))} ${ct > 0 ? "mehr" : "weniger"}.` : "Gleich teuer." };
}
/**
 * Un prix a changé pendant l'exécution. geplant, jetzt, rueckfall : KOSTEN ; ausstieg : ce qui reste dû si l'on renonce ; grenze : le mandat.
 * → { hoeherCt, ueberGrenzeCt, neuesJa, rueckfallCt, weiterMehrCt, saetze } ; un montant non connu → null, et dit.
 */
export function neuEntscheiden({ geplant, jetzt, rueckfall = null, ausstieg = null, grenze = null }) {
  const h = mehrkosten(geplant, jetzt).ct, g = centAus(grenze), aus = centAus(ausstieg);
  const ueber = g == null || !jetzt.vollstaendig ? null : Math.max(0, jetzt.summeCt - g), rueck = rueckfall && rueckfall.vollstaendig && aus != null ? rueckfall.summeCt + aus : null;
  const weiter = rueck == null || !jetzt.vollstaendig ? null : jetzt.summeCt - rueck;
  // sans limite connue, toute hausse demande un nouveau oui ; un coût incomplet aussi
  const neuesJa = !jetzt.vollstaendig || (g == null ? h == null || h > 0 : ueber > 0);
  return { schreibt: false, hoeherCt: h, ueberGrenzeCt: ueber, neuesJa, rueckfallCt: rueck, weiterMehrCt: weiter, saetze: [
    `Jetzt ${jetzt.vollstaendig ? "" : "mindestens "}${euro(jetzt.summeCt)}${h ? `, ${euro(Math.abs(h))} ${h > 0 ? "mehr" : "weniger"} als geplant` : ""}.`,
    ueber ? `${euro(ueber)} über der Grenze.` : "", neuesJa ? "Dafür braucht es ein neues Ja." : "Das bleibt in der Grenze.",
    rueck != null ? `Zurück zum alten Weg kostet ${euro(rueck)}. Weitermachen kostet ${weiter >= 0 ? `${euro(weiter)} mehr` : `${euro(-weiter)} weniger`}.` : rueckfall ? "Was ein Ausstieg kostet, ist nicht bekannt." : "",
  ].filter(Boolean) };
}
