// ============================================================
//  INFO-STANDARD · PROJEKTIERUNG (K11, 23.12.2026, clé projekte:info_standard_1223) — les tâches de heuteZuTun.js, chacune avec ses réponses :
//  was, wen, bis wann, warum, was passiert sonst, was tun und wer, woher, et la liste exacte des Schichten derrière son nombre.
//  Rien n'est jugé ici. Les Schichten sans Sicherungsplan ont une seule cause : une seule ligne, quel que soit le Kasten. PUR.
// ============================================================
import { berlinDatum } from "../../lib/dates.js";
import { ZU_TUN_ART as ART, ZU_TUN_KNOPF } from "./heuteZuTun.js";

const viele = (n, eins, mehr) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : mehr}`;
const schicht = (n) => viele(n, "Schicht", "Schichten");
const reihe = (l, max = 3) => (l.length > max ? `${l.slice(0, max).join(", ")} und ${l.length - max} weitere` : l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}` : l[0] || "");
const einmal = (l) => [...new Set(l.filter(Boolean))];
const GRUND = { sipla_text_ohne_nummer: "ein Sicherungsplan ist erwähnt, aber ohne Nummer", warnsystem_im_personal: "ein Warnsystem ist eingeteilt", sicherungspersonal_gesetzt: "Sicherungspersonal ist eingeteilt", atws_material_am_kasten: "ATWS-Material steht am Kasten" };
const ROLLE = { sicherungsaufsicht: "Sicherungsaufsicht", bediener_warnsystem: "Bediener Warnsystem", posten_handschalter: "Posten am Handschalter", sicherungsposten: "Sicherungsposten", absperrposten: "Absperrposten", bahnerder: "Bahnerder" };
const DRAN = { [ART.ABWEICHUNG]: "Einsatzleitung", [ART.UNBESETZT]: "Einsatzleitung", [ART.OHNE_SIPLA]: "Einsatzleitung" };
const spanne = (tage) => { const l = einmal(tage).sort(); return !l.length ? "" : l.length === 1 ? berlinDatum(l[0]) : `${berlinDatum(l[0])} bis ${berlinDatum(l[l.length - 1])}`; };
const liste = (l, mehr = () => "") => ({ zeilen: l.map((s) => [berlinDatum(s.datum), s.uhrzeit || "", s.baustelle || "Baustelle fehlt", mehr(s)]), summe: schicht(l.length), ziele: l.map((s) => s.ziel || (s.weekTag != null && s.bi != null ? { view: "plan", weekTag: s.weekTag, bi: s.bi } : null)) });
const fehlt = (s) => (s.rollen || []).filter((r) => r.fehlt > 0).map((r) => `${r.fehlt} ${ROLLE[r.rolle] || r.rolle}`);

function punkt(z) {
  const q = z.quellen || [], p = q[0] || {}, plan = z.nummer ? `Sicherungsplan ${z.nummer}` : "", ort = z.baustelle || plan || "Ohne Baustelle", e = p.eintrag || null, stand = e && e.geaendert ? `Zuletzt geändert am ${berlinDatum(e.geaendert)}.` : "", kommt = p.schichten || [];
  const deckt = kommt.length ? `${schicht(kommt.length)} ${kommt.length === 1 ? "hängt" : "hängen"} daran.` : "Noch keine Schicht nennt diesen Plan.";
  switch (z.art) {
    case ART.ABWEICHUNG: return { was: `${ort}: ${q.length === 1 ? "eine Schicht passt" : `${schicht(q.length)} passen`} nicht zum ${plan || "Sicherungsplan"}`, folge: "Niemand darf ins Gleis, bevor die Besetzung stimmt.", l: q, spalte: (s) => (s.saetze || [])[0] || "",
      warum: reihe(einmal(q.flatMap((s) => s.saetze || []))) || "Der Grund steht im Abgleich der Besetzung.", tun: "Besetzung im Wochenplan ändern.", woher: "Wochenplan, verglichen mit der Projektierung." };
    case ART.UNBESETZT: return { was: `${ort}: ${q.length === 1 ? "eine Schicht ist" : `${schicht(q.length)} sind`} noch nicht besetzt`, folge: (() => { const f = fehlt(p); return f.length ? `Es fehlen je Schicht ${reihe(f)}.` : "Ohne Besetzung findet die Schicht nicht statt."; })(), l: q, spalte: (s) => reihe(fehlt(s)),
      warum: `Laut ${plan || "Sicherungsplan"} wird Personal gebraucht, im Wochenplan steht noch niemand.`, tun: "Personal im Wochenplan einteilen.", woher: "Wochenplan, verglichen mit der Projektierung." };
    case ART.OHNE_SIPLA: return { was: `${schicht(q.length)} ohne Sicherungsplan-Nummer${einmal(q.map((s) => s.baustelle)).length === 1 ? ` auf ${q[0].baustelle}` : ` auf ${einmal(q.map((s) => s.baustelle)).length} Baustellen`}`, folge: "Personal und Material lassen sich dort nicht gegen einen Plan prüfen.", l: q, spalte: (s) => reihe((s.gruende || []).map((g) => GRUND[g] || g)),
      warum: `Ein Plan wird erwartet, denn ${reihe(einmal(q.flatMap((s) => s.gruende || [])).map((g) => GRUND[g] || g))}.`, tun: "Nummer des Sicherungsplans an der Schicht eintragen.", woher: "Aus den Schichten im Wochenplan." };
    case ART.ERNEUERN: { const g = p.geltung, nach = g ? kommt.filter((s) => s.datum > g.bis) : kommt; return { was: `${ort}: ${plan} gilt nicht mehr für alle Schichten`, folge: nach.length ? `${schicht(nach.length)} ${nach.length === 1 ? "liegt" : "liegen"} nach dem Ablauf.` : deckt, l: nach.length ? nach : kommt,
      warum: g ? `Der Plan gilt bis ${berlinDatum(g.bis)}.` : "Die Geltung des Plans ist nicht eingetragen.", tun: "Neue Fassung des Sicherungsplans besorgen und einlesen.", woher: "Geltung aus dem gelesenen Sicherungsplan, Schichten aus dem Wochenplan." }; }
    case ART.ABLAUF: { const g = p.geltung; return { was: `${ort}: ${plan} läuft ${g ? `am ${berlinDatum(g.bis)}` : "bald"} ab`, folge: `Danach darf mit diesem Plan nicht mehr gearbeitet werden. ${deckt}`, l: kommt, warum: g ? `Der Plan gilt von ${berlinDatum(g.von)} bis ${berlinDatum(g.bis)}.` : "Die Geltung endet bald.", tun: "Verlängerung oder neue Fassung anfragen.", woher: "Geltung aus dem gelesenen Sicherungsplan." }; }
    case ART.LESEN: return { was: `${ort}: ${plan} ist noch nicht eingelesen`, folge: `Personal und Material sind für ${schicht(kommt.length)} nicht geprüft.`, l: kommt, warum: "Die Schichten nennen den Plan, aber das PDF wurde hier noch nicht gelesen.", tun: "PDF des Sicherungsplans hochladen.", woher: "Nummer aus dem Wochenplan, verglichen mit den gespeicherten Projektierungen." };
    case ART.PRUEFEN: return { was: `${ort}: die Projektierung wartet auf die Planprüfung`, folge: `Ohne Prüfung ist sie nicht freigegeben. ${deckt}`, l: kommt, warum: `Die Planung ist fertig, geprüft hat noch niemand. ${stand}`.trim(), tun: "Prüfen. Das darf nur, wer nicht mitgeplant hat.", wer: "eine zweite Person der Projektierung", woher: "Aus dem Stand des Dossiers." };
    default: return { was: `${ort}: die Projektierung ist noch im Entwurf`, folge: `Vor der Planprüfung fehlt noch der Abschluss. ${deckt}`, l: kommt, warum: `Der ${plan} ist gelesen, die Projektierung noch nicht zur Prüfung gegeben. ${stand}`.trim(), tun: "Projektierung fertigstellen und zur Prüfung geben.", woher: "Aus dem Stand des Dossiers." };
  }
}

/** @param {object} o  tafel (wochenplanBindung.js), zeilen (heuteZuTun, mitQuellen), bereit  @returns {{satz:string, punkte:Array}} */
export function projektierungLage({ tafel = null, zeilen = [], bereit = false } = {}) {
  if (!tafel) return { satz: "Der Wochenplan wird gelesen …", punkte: [] };
  const ohne = zeilen.filter((z) => z.art === ART.OHNE_SIPLA), rest = zeilen.filter((z) => z.art !== ART.OHNE_SIPLA);
  if (ohne.length) { const q = ohne.flatMap((z) => z.quellen || []).sort((a, b) => a.datum.localeCompare(b.datum)); rest.push({ ...ohne[0], schluessel: "ohne_sipla", quellen: q, baustelle: "" }); }
  const punkte = rest.map((z) => {
    const t = punkt(z), n = z.tageBis, tage = (z.quellen || []).map((s) => s.datum), schichten = t.l || [];
    return {
      key: z.schluessel, zeile: z, was: t.was, folge: t.folge, zeit: spanne(tage.some(Boolean) ? tage : schichten.map((s) => s.datum)) || "ohne Termin",
      ton: z.art === ART.ABWEICHUNG || z.art === ART.ERNEUERN || (n != null && n <= 1 && z.art !== ART.OHNE_SIPLA) ? "rot" : "orange",
      gruppe: n == null ? "spaeter" : n <= 0 ? (z.art === ART.ABWEICHUNG ? "jetzt" : "heute") : n <= 7 ? "woche" : "spaeter", gewicht: schichten.length, tageBis: n == null ? 9999 : n,
      fragen: [["Wen trifft es?", schichten.length ? `${schicht(schichten.length)} auf ${reihe(einmal(schichten.map((s) => s.baustelle))) || "einer Baustelle ohne Namen"}` : "Noch keine Schicht"], ["Warum?", t.warum], ["Was passiert sonst?", t.folge], ["Was tun, und wer?", `${t.tun} Dran: ${t.wer || DRAN[z.art] || "Projektierung"}.`], ["Woher weiß die App das?", t.woher]],
      zahl: schichten.length ? schicht(schichten.length) : "", liste: schichten.length ? liste(schichten, t.spalte) : null, knopf: ZU_TUN_KNOPF[z.art],
    };
  });
  const RANG = { jetzt: 0, heute: 1, woche: 2, spaeter: 3 };
  punkte.sort((a, b) => RANG[a.gruppe] - RANG[b.gruppe] || a.tageBis - b.tageBis || b.gewicht - a.gewicht);
  const k = tafel.kpis || {}, s = [];
  if (!k.schichtenKommend) s.push("Ab heute steht keine Schicht im Wochenplan.");
  else {
    s.push(`Ab heute stehen ${schicht(k.schichtenKommend)} im Wochenplan, ${k.schichtenMitSipla === 0 ? "keine nennt" : k.schichtenMitSipla === 1 ? "eine nennt" : `${k.schichtenMitSipla.toLocaleString("de-DE")} nennen`} einen Sicherungsplan.`);
    if (k.schichtenMitSipla) s.push(`Fertig geprüft: ${(k.schichten || {}).geprueft || 0} von ${k.schichtenMitSipla}.`);
    if (k.ohneSipla) s.push(`Bei ${k.ohneSipla.toLocaleString("de-DE")} fehlt die Nummer, obwohl ein Plan zu erwarten ist.`);
    else if (bereit && !punkte.length) s.push("Alles ist projektiert, geprüft und nach Plan besetzt.");
  }
  return { satz: s.join(" "), punkte };
}
