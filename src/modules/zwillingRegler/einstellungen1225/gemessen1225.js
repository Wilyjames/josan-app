// ============================================================
//  EINSTELLUNGEN · GEMESSEN UND ZULETZT GEÄNDERT (Z3, 25.12.2026 ; Chef : « le régleur doit être corrigé, optimisé, calibré, précis »). PUR.
//   · messungKarte : was zwilling_zeiten_lesen_1225 gezählt hat (90 Tage), je Einstellung : wie viele Fälle, der Satz dazu, ein Vorschlag, wenn die Zahl nicht passt.
//     Dieselben Regeln wie der Reiter « Schwellen » (q2rest/zeitVorschlag1225.js) : zwei Bildschirme, ein Rat.
//   · gemessenText : « Gemessen an 97 Fällen … », sonst « Standard, noch nicht gemessen ». Nie eine erfundene Zahl.
//   · spurKarte / spurText : wann, wer, vorher → nachher (zwilling_einstellung_spuren_1225). Ein Name kommt nur, wenn der Server ihn dieser Person gibt.
// ============================================================
import { zeitVorschlaege } from "../q2rest/zeitVorschlag1225.js";
import { spurLesen } from "../../planspiel1215/host/plan1222/regler/verlauf.js";
import { profilName } from "../../planspiel1215/host/plan1222/regler/katalog.js";
import { dauerText } from "../../planspiel1215/host/plan1222/regler/namen.js";
import { gleich, wertText } from "../../planspiel1215/host/einstellen/einfach1222/lage.js";
import { standardVon } from "./themen1225.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const idVon = (v) => (v.art === "profilziel" ? `soll.profil.${v.profil}.${v.zielId}` : `frist.${v.fristArt}.${v.element}`);

/** La réponse du serveur → Map(id du réglage → { faelle, satz, vorschlag: { wert, warum } | null }) ; pas lue : null (l'écran se tait, il ne dit pas « pas mesuré »). */
export function messungKarte(m, katalog) {
  if (!m || m.fehler || !(Array.isArray(m.zeiten) || m.am)) return null;
  const { vorschlaege, ohne } = katalog ? zeitVorschlaege(m, katalog) : zeitVorschlaege(m), aus = new Map();
  for (const o of ohne) aus.set(idVon(o), { faelle: Number(o.stichprobe) || 0, satz: o.grund, vorschlag: null, tage: o.art === "profilziel" });
  for (const v of vorschlaege) aus.set(idVon(v), { faelle: v.stichprobe, satz: v.begruendung, vorschlag: { wert: v.vorschlag, warum: v.begruendung }, tage: v.art === "profilziel" });
  // die Frist für die Zusage nach dem Versand : dieselben Zusagen, an ihrer Stunde gezählt
  const z = liste(m.zeiten).find((x) => x.element === "relance:bestaetigung" && x.quelle === "zusagen"), n = z ? Number(z.fertig) + Number(z.offen) : 0;
  if (n && z.unter && z.unter[1] != null) aus.set("betriebswert.deadline_bestaetigung_h", { faelle: n, satz: `${z.unter[1]} von ${n} Zusagen kamen in den ersten 24 Stunden.`, vorschlag: null });
  return aus;
}

/** Sortes dont la valeur est un nombre qu'on peut mesurer ; les autres sont des décisions (qui, combien seul). */
const ZAHL_ART = (r) => (r.art === "frist" || r.art === "profilziel" || r.art === "wert" || r.art === "betriebswert") && r.form === "zahl";
export function gemessenText(r, karte) {
  if (!karte || !ZAHL_ART(r) || r.heute.nichtGelesen || r.heute.wert == null) return "";
  const e = karte.get(r.id), s = standardVon(r);
  if (e && e.faelle > 0) return `Gemessen an ${e.faelle} ${e.tage ? (e.faelle === 1 ? "Tag" : "Tagen") : e.faelle === 1 ? "Fall" : "Fällen"}: ${e.satz}`;
  return `${s && gleich(s.wert, r.heute.wert) ? "Standard, noch nicht gemessen" : "Noch nicht gemessen"}${e && e.satz ? `: ${e.satz}` : ""}`;
}
/** Le conseil vient de la mesure ; sans mesure, il n'y en a pas (jamais « reviens au standard » contre une valeur réglée d'après des cas). */
export function mitMessung(r, karte) {
  if (!karte || r.fest) return r;
  const v = (karte.get(r.id) || {}).vorschlag, g = r.grenzen || {};
  if (!v || gleich(v.wert, r.heute.wert) || (g.min != null && v.wert < g.min) || (g.max != null && v.wert > g.max)) return r;
  return { ...r, empfohlen: { wert: v.wert, text: r.frist ? dauerText(v.wert, r.frist.einheit) : wertText({ ...r, empfohlen: null }, v.wert), warum: v.warum } };
}

const zeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
/** Les traces du serveur → Map(id → { am, wer, vorher, nachher (textes) }). `nach(id)` rend le réglage, pour dire une valeur nue avec son unité. */
export function spurKarte(spuren, katalog, nach) {
  const aus = new Map(); if (!Array.isArray(spuren)) return null;
  for (const e of spuren) {
    if (!e || !Number.isFinite(Date.parse(e.am))) continue;
    const wer = [e.wer, e.von_profil ? profilName(e.von_profil) : ""].filter(Boolean), z = { am: zeit.format(new Date(e.am)), wer: wer.length > 1 ? `${wer[0]} (${wer[1]})` : wer[0] || "" };
    if (e.art === "betriebswert" || e.art === "wert") {
      const id = `${e.art}.${e.ziel}`, r = nach(id); if (!r) continue;
      const t = (x) => (x == null ? (r.standard ? r.standard.text : "Standard") : wertText({ ...r, heute: null, empfohlen: null }, Number(x)));
      aus.set(id, { ...z, vorher: t(e.vorher), nachher: t(e.nachher) }); continue;
    }
    if (e.art === "traeger") { const t = (x) => { const n = Number(x && x.n) || 0; return n === 0 ? "niemand" : n === 1 ? "1 Konto" : `${n} Konten`; }; aus.set(`traeger.${e.ziel}`, { ...z, vorher: t(e.vorher), nachher: t(e.nachher) }); continue; }
    const x = spurLesen(e, katalog); if (x) aus.set(x.id, { ...z, vorher: x.vorherText, nachher: x.nachherText });
  }
  return aus;
}
export function spurText(s) { return s ? `Zuletzt geändert am ${s.am.replace(",", " um")}${s.wer ? ` von ${s.wer}` : ", nach der Messung der App"}: ${s.vorher} → ${s.nachher}` : ""; }

/** Les deux lectures ; l'une tombée n'arrête pas l'autre, et l'écran ne dit rien de ce qu'il n'a pas lu. */
export const GEMESSEN_PORTEN = Object.freeze({
  async lesen({ nurSpuren = false } = {}) {
    const { supabase } = await import("../../../supabase.js"), ruf = (n) => supabase.rpc(n, {}).then(({ data, error }) => (error ? null : data), () => null);
    const [messung, spuren] = await Promise.all([nurSpuren ? null : ruf("zwilling_zeiten_lesen_1225"), ruf("zwilling_einstellung_spuren_1225")]);
    return { messung, spuren: spuren && spuren.spuren };
  },
});
