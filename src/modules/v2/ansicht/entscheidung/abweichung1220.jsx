// ============================================================
//  LOT concept:v2_vorpruefung_abweichung_1220 (20.12.2026, compte 3) — concept 14.3 point 3 (l. 1035) : « Montrer les écarts et
//  conserver les actions encore valides. Une modification sans effet opérationnel ne doit pas obliger à recommencer toute
//  l'étude. » Hôte : l'écran « Entscheidung anlegen », après « Quellen neu prüfen » (vorpruefen, G7).
//  · Les ÉCARTS : chaque source changée depuis la diagnose (vorher → jetzt), les sources non relues, les sources restées
//    identiques (leur lecture reste valable). Tout vient de la réponse du serveur et de la diagnose stockée.
//  · Les ACTIONS VALIDES : les options du dossier restent telles quelles ; « Optionen übernehmen » les remet dans le formulaire
//    « Neues Dossier » (geste gardé s'il existe encore dans la Vernetzung, sinon « Nur lesen »). Rien n'est écrit : le bureau relit
//    puis enregistre par le chemin habituel (dossierSpeichern) — pas de nouvelle étude à ressaisir.
//  · L'EFFET OPÉRATIONNEL d'un écart (lien source → option) n'est pas stocké : « nicht gelesen », jamais déduit.
//  Clé AUS : abweichungMehr rend EXACTEMENT l'élément reçu (identité), aucun appel. Fiche : docs/schalter/concept-v2-vorpruefung-abweichung-1220.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { tt } from "../../../../i18n.js";
import { ZpAktion } from "../../../zwillingRegler/premium/Teile.jsx";

export const ABWEICHUNG_SCHALTER = "concept:v2_vorpruefung_abweichung_1220";
export const abweichungAn = (karte = schalterAn) => { try { return karte(ABWEICHUNG_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const MAX_OPTIONEN = 6;
/** Eine Version, die ein Mensch lesen kann (kurz, kein Hash) ; sonst "" → « Version geändert » ohne Kennung. */
const lesbar = (v) => { const s = txt(v); return s && s.length <= 24 && !/^[0-9a-f]{12,}$/i.test(s) && /^[0-9A-Za-zÄÖÜäöüß .:\-]+$/.test(s) ? s : ""; };

/**
 * Les écarts d'une pré-vérification. `v` = le rendu de vorpruefen (speicher.js) ; `d` = le dossier stocké.
 * @returns null (pas de pré-vérification) | { stand: "gueltig"|"abweichung"|"nicht_gelesen"|"ohne_quellen", zeilen: string[] }
 */
export function abweichungZeilen(d, v) {
  if (!v || typeof v !== "object") return null;
  if (!v.lief) return { stand: "nicht_gelesen", zeilen: ["Abweichungen: nicht gelesen (Quellen konnten nicht neu gelesen werden)."] };
  if (v.ohneQuellen) return { stand: "ohne_quellen", zeilen: ["Abweichungen: nicht gemessen (die Diagnose nennt keine Quelle)."] };
  const geaendert = Array.isArray(v.geaendert) ? v.geaendert.filter((g) => g && txt(g.quelle)) : [];
  const nicht = Array.isArray(v.nichtGelesen) ? v.nichtGelesen.map(txt).filter(Boolean) : [];
  if (v.gueltig && !geaendert.length && !nicht.length) return { stand: "gueltig", zeilen: ["Keine Abweichung: die Freigabe bleibt, keine neue Prüfung nötig."] };
  const zeilen = geaendert.map((g) => {
    const a = lesbar(g.alt), n = lesbar(g.neu);
    return `Geändert seit der Diagnose: ${txt(g.quelle)}${a && n ? ` (${a} → ${n})` : " (Version geändert)"}`;
  });
  if (nicht.length) zeilen.push(`Nicht gelesen: ${nicht.join(", ")}. Erst neu lesen.`);
  const q = d && d.diagnose && typeof d.diagnose.quellen === "object" && d.diagnose.quellen ? d.diagnose.quellen : {};
  const weg = new Set([...geaendert.map((g) => txt(g.quelle)), ...nicht]);
  const gleich = Object.keys(q).filter((k) => q[k] === "gelesen" && !weg.has(k)).sort();
  zeilen.push(gleich.length ? `Unverändert, diese Lesungen bleiben gültig: ${gleich.join(", ")}` : "Unverändert: nicht gelesen");
  zeilen.push("Wirkung der Abweichung auf die Optionen: nicht gelesen");
  return { stand: "abweichung", zeilen };
}

/** Das Formular « Neues Dossier » aus einem Dossier : Objekt und Optionen bleiben, ein Geste nur wenn es noch existiert (sonst « Nur lesen »). */
export function optionenUebernehmen(d, erlaubt = []) {
  const opt = d && Array.isArray(d.optionen) ? d.optionen.filter((o) => o && txt(o.name)).slice(0, MAX_OPTIONEN) : [];
  if (!opt.length) return null;
  const optionen = opt.map((o) => ({ name: txt(o.name), geste: o.geste && erlaubt.includes(o.geste) ? o.geste : null }));
  while (optionen.length < 2) optionen.push({ name: "", geste: null });
  return { objekt: txt(d.objekt), optionen };
}

/**
 * Le bloc de l'hôte (« mehr » de la ligne). Clé AUS, ou pas de pré-vérification, ou pas d'écart à montrer : `rest` inchangé (même objet).
 * @param rest  l'élément que l'hôte rendait déjà
 * @param {{ erlaubt?: string[], laeuft?: boolean, uebernehmen?: (form: object) => void }} hand
 */
export function abweichungMehr(d, v, karte, rest, { erlaubt = [], laeuft = false, uebernehmen = () => {} } = {}) {
  if (!abweichungAn(karte)) return rest;
  const a = abweichungZeilen(d, v);
  if (!a) return rest;
  const form = a.stand === "gueltig" ? null : optionenUebernehmen(d, erlaubt);
  return (
    <>
      {rest}
      <div data-v2a="abweichung" data-stand={a.stand}>
        {a.zeilen.map((t, i) => <p key={i} className="zp-zeile-meta">{tt(t)}</p>)}
        {form ? <ZpAktion art="sek" disabled={laeuft} data-v2a="uebernehmen" onClick={() => uebernehmen(form)}>{tt("Optionen übernehmen")}</ZpAktion> : null}
      </div>
    </>
  );
}
