// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA FENÊTRE « WILY » D'UN AUTRE ÉCRAN : ce que la coque lui a donné, RANGÉ pour elle
//  (lot 5 ; référence fein-modulwily). PUR : rien n'est lu, rien n'est compté ici.
//   · `ladeBild`  : les phrases de cet écran (la bande « Wily denkt mit », les mêmes) : une en grand, les autres en lignes courtes, chacune avec UN bouton —
//                   ce que Wily sait faire de la chose (son « Ja » reste à la personne), sinon le geste de la phrase ;
//   · `planBild`  : le meilleur plan de la semaine, seulement là où il est à dire : sur le Wochenplan, sa semaine affichée, un plan que la personne peut prendre ;
//   · `sitzNach`  : ce que l'écran a à dire, ou la conversation — et ce qu'il advient quand on ferme, rouvre ou change d'écran ;
//   · `briefVon`  : ce que « Ganzes Gespräch öffnen » emporte (zustand.js).
// ============================================================
import { tt } from "../../../i18n.js";
import { anzeigeTag, weekLabel } from "../../../lib/dates.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { montagHeute } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { SCHIRM } from "../../planspielFassung/direkt/gesten/tabelle.js";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { kurzGeste, kurzTag, kurzTitel, ohneTag, ortVon } from "../../zwillingNeu/kern/zeile.js";
import { bisKopf } from "../../zwillingNeu/kern/zeit.js";
import { montagVon } from "../../zwillingRegler/verhalten/planZwilling.js";
import { GESPRAECH, START } from "../reiter.js";
import { wilyAuftrag } from "./blick.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const punkte = (...t) => t.filter(Boolean).join("\u00a0· ");

// ---------- ce que Wily voit ----------
/** La valeur d'une ligne du contexte (`tiroirKontext`) : « schirm », « woche » ; absente : "". */
export const wertVon = (kontext, id) => txt((L(kontext).find((k) => k && k.id === id) || {}).wert);
/** « Ich sehe: Wochenplan, KW 52 » : la semaine sans ses dates, l'écran dessous les montre. */
export function seheWort(kontext) {
  const l = L(kontext).filter((k) => k && txt(k.wert)).map((k) => (k.id === "woche" ? txt(k.wert).split("·")[0].trim() : txt(k.wert)));
  return l.length ? `${tt("Ich sehe")}: ${l.join(", ")}` : tt("Dieser Schirm gibt keinen Kontext mit.");
}

// ---------- les phrases de cet écran ----------
/** Une phrase de la bande. `lang` : la phrase entière ; `titel` et `unter` : la ligne courte ; `fakten` : [à gauche, à droite], sous la phrase entière ;
 *  `knopf` : { wort, name, satz } (la phrase part chez Wily) ou { wort, name } (le geste ouvre l'endroit), null : rien à faire d'ici ; `entscheidet` : qui le peut. */
export function zeileVon(s, opt = {}) {
  const e = s.eintrag || null, lang = txt(tt(s.text)), auftrag = e ? wilyAuftrag(e, opt) : null, entscheidet = e && !auftrag ? txt(e.entscheidet) : "";
  const geste = s.aktion && s.aktion.view ? txt(tt(s.geste || "Erledigen")) : "", basis = { id: s.id, satz: s, lang, entscheidet, auftrag: !!auftrag };
  const knopf = auftrag ? { wort: tt(auftrag.wort), name: `${tt(auftrag.wort)}: ${lang}`, satz: auftrag.satz } : geste && !entscheidet ? { wort: kurzGeste(geste), name: `${geste}: ${lang}` } : null;
  const mehrere = s.anzahl > 1 && !new RegExp(`\\b${s.anzahl}\\b`).test(lang) ? `${s.anzahl} ${tt("Stellen")}` : "";   // la phrase d'un groupe dit déjà combien ; une phrase redite, non
  if (!e) {
    const namen = L(s.namen).map((n) => txt(anzeigeTag(n))).filter((n) => n && !lang.includes(n)), tag = !namen.length && s.wochentag ? txt(tt(s.wochentag)) : "", bis = s.bis ? `${tt("Bis:")} ${txt(s.bis)}` : "";
    return { ...basis, knopf, ton: s.schwere === "rot" ? "rot" : "ruhig", titel: lang, tag: "", unter: punkte(...namen, tag, mehrere, bis), fakten: [[namen[0] || tag, namen.slice(1).join(" · ")], [mehrere, ""], [s.bis ? tt("Bis:") : "", txt(s.bis)]].filter(([a]) => a) };
  }
  const tag = txt(tt(kurzTag(e))), titel = ohneTag(tt(kurzTitel(e)), tag), wo = [e.wer, e.wo !== e.wer && !titel.includes(txt(e.wo)) ? e.wo : ""].map(txt).filter(Boolean).join(" · ");
  const ort = [e.wer, e.wo === e.wer ? "" : ortVon(e)].map(txt).filter(Boolean).join(" · "), wann = txt(e.wann);
  return { ...basis, knopf, ton: tonVon(e), titel, tag, unter: punkte(wo, mehrere), fakten: [ort ? [ort, wann] : [wann, ""], [mehrere, ""], [e.bis ? tt(bisKopf(e)) : "", txt(e.bis)]].filter(([a]) => a) };
}

/** Ce que cet écran a à dire. `gelesen: false` : la liste n'est pas lue, à dire ; `still` : le silence, dit ; `mehr` : il y en a d'autres — « hier » (sur cet écran), « anderswo », "" (rien de plus). */
export function ladeBild(beifahrer, opt = {}) {
  const b = beifahrer && typeof beifahrer === "object" ? beifahrer : null;
  if (!b || !b.gelesen) return { gelesen: false, zeilen: [], mehr: "", still: tt("Wily hat die Warteschlange noch nicht gelesen.") };
  const zeilen = L(b.saetze).map((s) => zeileVon(s, opt)), kompass = b.grund === BEIFAHRER_GRUND.KOMPASS_HIER;
  return { gelesen: true, zeilen, mehr: b.weitere > 0 ? "hier" : b.anderswo > 0 && !kompass ? "anderswo" : "",   // sur la Lage, la liste entière est déjà sous les yeux : pas de lien vers elle-même
    still: zeilen.length ? "" : tt(kompass ? "Auf diesem Schirm steht der Kompass selbst." : "Auf diesem Schirm hat Wily nichts zu sagen.") };
}

// ---------- le meilleur plan, avant d'envoyer ----------
/** Ce plan a-t-il sa place ici : le Wochenplan, sur la semaine de maintenant, avec le droit d'y écrire. */
export function planOrt({ kontext, weeks, profil = "", schreibRechte = null, jetzt = Date.now() } = {}) {
  if (wertVon(kontext, "schirm") !== tt(SCHIRM.plan) || darfSchreiben("plan", profil, schreibRechte) !== true) return false;
  const woche = L(weeks).find((w) => { try { return String(montagVon(w)) === montagHeute(jetzt); } catch { return false; } });
  return !!woche && txt(weekLabel(woche)) === wertVon(kontext, "woche");
}
/**
 *  « Bevor du sendest · So sind 22,5 Stunden mehr besetzt. » Le plan est celui que « Smart » a calculé et qui vaut encore (smartStand.js#nochGueltig) : rien n'est recalculé.
 *  @param wert  `teile.plan.wert` : { roh, karte } (smartPlan.js#planKarte)
 *  @returns { ueber, titel, rest, fakten, liste } ou null : un autre écran, une autre semaine, pas le droit, ou rien à prendre
 */
export function planBild(wert, { kontext, profil = "", schreibRechte = null, jetzt = Date.now() } = {}) {
  const karte = wert && wert.karte, stand = wert && wert.roh && wert.roh.stand;
  if (!karte || karte.art !== "besser" || !karte.uebernehmbar || !planOrt({ kontext, weeks: stand && stand.weeks, profil, schreibRechte, jetzt })) return null;
  const zahl = txt(karte.zahl).replace(/^\+/, "");
  return { ueber: tt("Vorschlag, bevor du sendest"), titel: `${tt(zahl === "1" ? "So wäre" : "So wären")} ${[zahl, txt(karte.einheit).replace(/möglich$/, "besetzt")].filter(Boolean).join(" ")}.`, rest: karte.danach || karte.satz, liste: karte.liste,
    fakten: L(karte.schritte).map((s) => (s.gut ? [s.wann, s.was] : [s.was, [s.wann, s.wo].filter(Boolean).join(" · ")])) };
}

// ---------- l'écran, ou la conversation ----------
/** Où l'on est dans la fenêtre. `ort` : START (ce que l'écran a à dire) ou GESPRAECH ; `wechsel` : combien d'écrans depuis qu'elle est ouverte. */
export const SITZ = Object.freeze({ ort: START, schirm: "", offen: false, wechsel: 0 });
/** Rouverte sur le même écran : là où l'on était. Sur un autre : ce que CET écran a à dire, la conversation est à un clic. Ouverte pendant qu'on change d'écran : rien ne se ferme sous
 *  les yeux de la personne. Rend le MÊME objet quand rien ne change. */
export function sitzNach(z, { offen, schirm }) {
  if (!offen) return z.offen ? { ...z, offen: false } : z;
  if (!z.offen) return { ort: z.schirm === schirm ? z.ort : START, schirm, offen, wechsel: 0 };
  return z.schirm === schirm ? z : { ...z, schirm, wechsel: z.wechsel + 1 };
}

// ---------- « Ganzes Gespräch öffnen » ----------
/** Le Brief pour la plateforme : la dernière question, posée dans l'« Unterhaltung ». Un ordre qui attend revient avec SON brouillon ; répondu : rien n'est redemandé, jamais deux fois.
 *  @param letzte     la dernière réponse (`onAntwort`) : { frage, befehl } ou null
 *  @param auftraege  le livre de l'appareil (auftraegeLesen), le plus récent d'abord ; pas lu : null */
export function briefVon(letzte, auftraege = null) {
  const text = txt(letzte && letzte.frage); if (!text) return { reiter: GESPRAECH };
  if (!letzte.befehl) return { text };
  const da = L(auftraege).find((a) => a && txt(a.stand) === "offen" && !a.geste && txt(a.frage).toLowerCase() === text.toLowerCase());   // la règle d'un brouillon qui attend : handelnKonto.js#istEntwurfZeile
  return da ? { text, entwurfId: da.id } : { reiter: GESPRAECH };
}
