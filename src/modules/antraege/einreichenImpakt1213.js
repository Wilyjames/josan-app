// ============================================================
//  Z1 · LOT N3 · reste Q2 (13.12.2026), contre-audit 6.T2 — CE QU'UN ANTRAG COÛTE AU PLAN, CALCULÉ POUR LE BUREAU.
//  Clé `n3:q2_reste_1213` (readFromKarte, seul « an » allume). AUS : rien n'appelle ce fichier.
//
//  Constat : quand un Mitarbeiter dépose un Schichttausch, la carte de décision montrait la demande et ses étapes, jamais
//  ce qu'elle déplace : quelle Schicht (jour, chantier), combien d'heures, si la Schicht tombe sous son besoin, et qui
//  pourrait la reprendre. Le bureau décidait à l'aveugle, puis cherchait dans le Wochenplan.
//
//  LA RÈGLE (pure, lecture seule) — sur ce que le lecteur a lu (einreichenImpaktLesen1213.js) :
//   · Schichten touchées : la Schicht du Tausch (`schichtRef`) au plan — jour, chantier, heure, heures planifiées
//     (`schichtStunden` de l'aperçu d'impact : heures brutes du plan, inconnues = null, jamais 0) ;
//   · couverture : la Sollbesetzung de la case (`sollAbgleich`, la règle qui colore la Schicht) AVANT et APRÈS l'accord.
//     Collègue nommé → il reprend la case (même fonction) : la couverture ne bouge pas. Sans collègue → la case se vide.
//     Sans Soll au plan, la Besetzung planifiée tient lieu de besoin (dit à l'écran) ;
//   · remplaçants : les candidats du Planungsassistent (`kandidatenBefund`, la porte de la maison) rangés par leur effet
//     (`wirkungsRangliste`, raccordement 3 / raccord-36), celui qui demande et le collègue exclus ; contexte non lu →
//     « nicht ermittelbar », jamais une liste inventée ;
//   · lit, Einweisung, matériel : les conséquences de l'aperçu d'impact (6.P1, `wechselFolgen`).
//  Vorschuss : routage seul, aucun calcul d'argent — « keine Schicht betroffen ». Krank / Unfall : jamais (santé).
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { sollAbgleich, sollText } from "../../lib/sollBesetzung.js";
import { schichtStunden } from "../zwillingRegler/etape5/impakt.js";
import { planSchicht, tauschWechsel, wechselFolgen, deTag } from "../zwillingRegler/q2rest/impaktFolgen.js";

/** Les types que la carte du bureau peut chiffrer. Tout ce qui touche la santé est exclu, par nom. */
export const IMPAKT_TYPEN = Object.freeze(["tausch", "vorschuss"]);
export const istGesundheit = (a) => /krank|unfall|\bau\b|arbeitsunf/i.test(`${(a && a.typ) || ""} ${(a && a.art) || ""}`);
export const ERSATZ_MAX = 3;

/** La case de celui qui demande dans la Schicht (pi du ref, sinon maId, sinon nom). */
export function eigeneZelle(schicht, antrag) {
  const a = antrag || {};
  const l = (schicht && schicht.personen) || [];
  const pi = a.schichtRef && Number.isInteger(+a.schichtRef.pi) ? +a.schichtRef.pi : null;
  return (pi != null && l.find((p) => p.pi === pi && p.name)) || l.find((p) => a.mitarbeiterId && p.maId && p.maId === clean(a.mitarbeiterId))
    || l.find((p) => p.name && a.name && !(p.maId && a.mitarbeiterId) && gleicherName(p.name, a.name)) || null;
}

/** La couverture avant/après l'accord. → { mitSoll, soll, vorher:[manques], nachher:[manques], besetztVorher, besetztNachher, sinkt } */
export function deckungNachTausch(week, antrag, schicht) {
  const a = antrag || {};
  const r = a.schichtRef || {};
  const b = week && week.blocks ? week.blocks[+r.block] : null;
  const d = +r.tag;
  if (!b || !schicht) return null;
  const zelle = eigeneZelle(schicht, a);
  const vorher = sollAbgleich(b, d);
  const besetztVorher = schicht.personen.filter((p) => p.name).length;
  const nimmt = !!(a.zielMitarbeiterId || clean(a.zielName));
  let nachher = vorher, besetztNachher = besetztVorher;
  if (zelle && !nimmt) {
    const pers = (b.pers || []).map((p, pi) => (pi !== zelle.pi ? p : { ...p, perDay: (p.perDay || []).map((c, t) => (t !== d ? c : { ...c, gemeldet: "", abgerechnet: "", maId: "", abMaId: "" })) }));
    nachher = sollAbgleich({ ...b, pers }, d);
    besetztNachher = besetztVorher - 1;
  }
  const mitSoll = !!schicht.soll;
  const fehlt = (l) => l.reduce((s, x) => s + x.fehlt, 0);
  return {
    mitSoll, soll: mitSoll ? sollText(b.soll) : "", vorher, nachher, besetztVorher, besetztNachher, zelleGefunden: !!zelle,
    funktion: zelle ? zelle.funktion : "",
    sinkt: mitSoll ? fehlt(nachher) > fehlt(vorher) : besetztNachher < besetztVorher,
  };
}

const manqueText = (l) => l.map((x) => `${x.fehlt} × ${x.funktion}`).join(", ");

/** La phrase de couverture et son ton. */
export function deckungSatz(dk, { nimmt = false } = {}) {
  if (!dk) return { ton: "ungemessen", text: "Besetzung der Schicht nicht lesbar — Bedarf nicht geprüft." };
  if (!dk.zelleGefunden) return { ton: "ungemessen", text: "Die Person steht nicht mehr in dieser Schicht — Bedarf nicht geprüft." };
  if (dk.mitSoll) {
    if (dk.sinkt) return { ton: "gefahr", text: `Nach Genehmigung unter Bedarf: es fehlt ${manqueText(dk.nachher)} (Soll ${dk.soll}).` };
    if (dk.vorher.length) return { ton: "warn", text: `Schon vorher unter Bedarf: es fehlt ${manqueText(dk.vorher)} (Soll ${dk.soll}) — der Tausch ändert daran nichts.` };
    return { ton: "ok", text: nimmt ? `Bedarf bleibt gedeckt (Soll ${dk.soll}) — der Kollege übernimmt den Platz.` : `Bedarf bleibt gedeckt (Soll ${dk.soll}).` };
  }
  if (dk.sinkt) return { ton: "gefahr", text: `Besetzung sinkt von ${dk.besetztVorher} auf ${dk.besetztNachher} Personen — kein Soll im Plan, die geplante Besetzung gilt als Bedarf.` };
  return { ton: "ok", text: `Besetzung bleibt bei ${dk.besetztVorher} ${dk.besetztVorher === 1 ? "Person" : "Personen"} — der Kollege übernimmt den Platz.` };
}

/**
 * L'impact pour la carte du bureau.
 * Entrées lues : `week` (la semaine du Tausch, null = non lue), `unterkuenfte` (liste|null), `ersatz` ({ liste:[{name,rang,grund}] } |
 * { grund:"…" } | null), `antrag`.
 * → null (type hors périmètre) | { typ:"vorschuss", keineSchicht:true } | { typ:"tausch", gelesen, schichten:[…], stunden,
 *    deckung:{ton,text,…}, ersatz, folgen }
 */
export function einreichenImpakt({ antrag, week = null, unterkuenfte = null, ersatz = null } = {}) {
  const a = antrag || {};
  if (!IMPAKT_TYPEN.includes(a.typ) || istGesundheit(a)) return null;
  if (a.typ === "vorschuss") return { typ: "vorschuss", keineSchicht: true };
  const r = a.schichtRef || {};
  const schicht = week ? planSchicht(week, r.block, r.tag) : null;
  if (!schicht) return { typ: "tausch", gelesen: false, grund: r && r.weekTag != null ? "Plan dieser Schicht nicht gelesen." : "Der Antrag nennt keine Schicht." };
  const nimmt = !!(a.zielMitarbeiterId || clean(a.zielName));
  const stunden = schichtStunden({ uhrzeit: schicht.uhrzeit });
  const dk = deckungNachTausch(week, a, schicht);
  const wochen = new Map([[String(r.weekTag), week]]);
  const f = wechselFolgen({ wechsel: tauschWechsel(a, wochen), unterkuenfte, modus: "tausch", max: 6 });
  return {
    typ: "tausch", gelesen: true, nimmt, kollege: nimmt ? clean(a.zielName) || "Kollege" : "",
    schichten: [{ datum: schicht.datum, tag: deTag(schicht.datum), baustelle: schicht.baustelle || "—", uhrzeit: schicht.uhrzeit, stunden, funktion: dk ? dk.funktion : "" }],
    stunden, stundenSatz: stunden == null ? "Stunden nicht im Plan" : `${String(stunden).replace(".", ",")} Std. laut Plan (mit Pause)`,
    deckung: { ...(dk || {}), ...deckungSatz(dk, { nimmt }) },
    ersatz: ersatz || { grund: "Ersatz nicht ermittelt." },
    folgen: f.folgen,
  };
}

/** Les candidats exclus du remplacement : celui qui demande et le collègue nommé. */
export function ersatzOhne(namen, antrag) {
  const a = antrag || {};
  return (Array.isArray(namen) ? namen : []).filter((n) => n && !(a.name && gleicherName(n, a.name)) && !(a.zielName && gleicherName(n, a.zielName)));
}

const RANG = Object.freeze({ gefahr: 0, warn: 1, ungemessen: 2, info: 3, ok: 4 });
/** Le ton de tête : le pire de la couverture et des conséquences. */
export function kopfTon(i) {
  if (!i || i.laedt) return "info";
  if (i.typ === "vorschuss") return "ok";
  if (!i.gelesen) return "ungemessen";
  const tone = [i.deckung && i.deckung.ton, ...(i.folgen || []).map((f) => f.ton)].filter(Boolean);   // les conséquences comptent même quand le volet d'impact les montre
  return tone.sort((a, b) => (RANG[a] ?? 9) - (RANG[b] ?? 9))[0] || "ok";
}
