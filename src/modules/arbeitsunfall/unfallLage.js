// ============================================================
//  A2-TERRAIN · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD AU VERBANDBUCH.
//
//  Clé `arbeitsunfall:lage_zuerst_1223`, livrée AUS (fiche docs/schalter/arbeitsunfall-lage-zuerst-1223.md).
//  La liste est celle que l'écran a déjà lue ; l'état est celui de la ligne (`unfallStand`), l'échéance celle de § 193 SGB VII
//  (`bgFristListe` : jour de l'accident + 3 jours). Aucun détail de santé : ni corps, ni Hergang, ni Verletzung.
//  UNE CAUSE = UNE LIGNE ; un accident qui attend la décision BG n'est que là, même s'il n'est pas encore bearbeitet.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { unfallStand } from "./logic.js";
import { bgFristListe, unfallTag } from "./bgFrist1213.js";

export const UNFALL_LAGE_SCHALTER = "arbeitsunfall:lage_zuerst_1223";
export function unfallLageAn() { try { return schalterAn(UNFALL_LAGE_SCHALTER) === true; } catch { return false; } }

const de = (t) => (t ? t.split("-").reverse().join(".") : "Tag nicht eingetragen");
const wort = (n) => `${n} ${n === 1 ? "Arbeitsunfall" : "Arbeitsunfälle"}`;
const kurz = (l) => (l.length > 3 ? `${l.slice(0, 3).join(", ")} und ${l.length - 3} weitere` : l.join(", "));

/** @param liste `arbeitsunfallRepository.verbandbuch()` ; null = pas lu → null. @param heute « AAAA-MM-JJ » (Berlin) */
export function unfallLage(liste, heute) {
  if (!Array.isArray(liste)) return null;
  const da = liste.filter((r) => r && !r.archiviert_am), fristVon = new Map(bgFristListe(da, heute).map((x) => [x.id.slice(3), x.frist]));
  const bg = da.filter((r) => unfallStand(r).key === "bg_offen").sort((a, b) => (fristVon.get(String(a.id)) || "9").localeCompare(fristVon.get(String(b.id)) || "9")), rest = da.filter((r) => unfallStand(r).key === "offen");
  const punkt = (id, l, x) => {
    const tage = l.map(unfallTag).filter(Boolean).sort(), orte = [...new Set(l.map((r) => String(r.baustelle || "").trim()).filter(Boolean))];
    return { id, anzahl: l.length, einheit: l.length === 1 ? "Unfall" : "Unfälle", seit: tage[0] || "", wen: [kurz([...new Set(l.map((r) => String(r.ma_name || "").trim()).filter(Boolean))]), orte.length > 3 ? `${orte.length} Baustellen` : orte.join(", ")].filter(Boolean).join(" · "),
      eintraege: l.map((r) => ({ id: String(r.id), text: [r.ma_name || "Name nicht eingetragen", String(r.baustelle || "").trim(), `Unfall am ${de(unfallTag(r))}`, fristVon.has(String(r.id)) ? `Frist ${de(fristVon.get(String(r.id)))}` : ""].filter(Boolean).join(" · "), ziel: { id: String(r.id) } })), ...x };
  };
  const punkte = [];
  if (bg.length) {
    const frist = fristVon.get(String(bg[0].id)) || "", vorbei = bg.filter((r) => { const x = fristVon.get(String(r.id)); return x && x < heute; }).length;
    punkte.push(punkt("bg", bg, { gruppe: frist && frist <= heute ? "heute" : "woche", bisZeit: frist, bis: vorbei ? `überfällig seit ${de(frist)}` : frist ? de(frist) : "",
      was: `${wort(bg.length)} ohne Entscheidung zur BG-Unfallanzeige`, warum: "Die Person war danach arbeitsunfähig, niemand hat die Anzeige eingetragen oder als nicht nötig vermerkt",
      folge: vorbei ? `${vorbei < bg.length ? `Bei ${vorbei} von ${bg.length} ist die` : "Die"} gesetzliche Frist von drei Tagen${vorbei < bg.length ? "" : " ist"} vorbei` : "Die gesetzliche Frist von drei Tagen läuft ab",
      tun: { text: "Zur Meldung und entscheiden", dran: "Verwaltung oder Lohn", ziel: { id: String(bg[0].id) } }, woher: "aus dem Verbandbuch" }));
  }
  if (rest.length) punkte.push(punkt("offen", rest, { gruppe: "woche", bis: "", was: `${wort(rest.length)} gemeldet, noch nicht bearbeitet`, warum: "Niemand hat die Meldung als bearbeitet markiert",
    folge: "Der Eintrag im Verbandbuch bleibt ungeprüft", tun: { text: "Zur Meldung", dran: "Verwaltung oder Lohn", ziel: { id: String(rest[0].id) } }, woher: "aus dem Verbandbuch" }));
  const fertig = da.length - bg.length - rest.length;
  return { punkte, satz: !da.length ? "Noch kein Arbeitsunfall ist gemeldet." : punkte.length ? `${fertig} von ${da.length} gemeldeten Arbeitsunfällen ${fertig === 1 ? "ist" : "sind"} fertig bearbeitet, bei ${da.length - fertig} fehlt noch etwas.` : `Alle ${da.length} gemeldeten Arbeitsunfälle sind fertig bearbeitet.` };
}

/** Was die Bande des Zwillings über diesen Schirm sagt (24.12.) : sie zählt nur die Entscheidungen und sagte « 0 · ruhig » über einer offenen
 *  BG-Anzeige. Eine Zahl und ein Wort, nie ein Name. null = nicht gelesen oder nichts offen. */
export function unfallBefund(liste, heute) {
  const l = unfallLage(liste, heute); if (!l || !l.punkte.length) return null;
  const n = l.punkte.reduce((s, p) => s + p.anzahl, 0), ton = l.punkte.some((p) => p.id === "bg" && p.gruppe === "heute") ? "rot" : "orange";
  return { zahlen: [{ n, text: n === 1 ? "Arbeitsunfall offen" : "Arbeitsunfälle offen", ton }], zeilen: [{ ton }] };
}
