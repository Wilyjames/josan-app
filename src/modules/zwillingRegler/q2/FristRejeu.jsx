// ============================================================
//  Z1 · Q2 LIGNE 68 (13.12.2026, clé zwilling:q2_konzept_1213) — AVANT « Speichern », L'EFFET REJOUÉ sur les quatre
//  dernières semaines pour les Fristen qui n'en avaient pas : vorwarnung, objektiv (hors plan_bestaetigt / ln_3t, rejoués
//  par HF2 sur la chaîne), relance, veraltet. Le calcul est au serveur (20261213731200 zwilling_frist_rejeu, lecture seule,
//  des nombres) ; ici : l'entrée, la valeur en vigueur, la phrase allemande. « schritt » reste au rejeu d'HF2.
//  AUS : rien n'est rendu, rien n'est lu. Textes allemands ; ni liste déroulante native ni champ de date natif. La Frist se règle en nombre (jours, heures) : il n'y a aucune date à saisir.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { q2An } from "./schalter.js";
import { tor, refusText } from "../leitstand/laden.js";
import { grenzenL7An } from "../grenzenL7/schalter.js";   // L7 (13.12) : veraltet sur 4 semaines réelles, Vorschuss daté (AUS : hier)

/** Les Fristen que le serveur sait rejouer, avec l'unité attendue et la valeur d'hier (le Standard sans réglage). */
export const REJEU_FRISTEN = Object.freeze({
  "objektiv:entscheidung_2t": { einheit: "werktage", hier: 2 }, "objektiv:blockiert_2t": { einheit: "tage", hier: 2 },
  "objektiv:abwesenheit_tag": { einheit: "tage", hier: 1 }, "objektiv:ruecklauf_2t": { einheit: "werktage", hier: 2 },
  "objektiv:beleg_48h": { einheit: "stunden", hier: 48 }, "objektiv:nk_5t": { einheit: "werktage", hier: 5 },
  "objektiv:vorschuss_2t": { einheit: "werktage", hier: 2 },
  "vorwarnung:fuhrpark": { einheit: "tage", hier: 30 }, "vorwarnung:nachweis": { einheit: "tage", hier: 30 },
  "vorwarnung:abfahrt": { einheit: "stunden", hier: 72 },
  "relance:nachtrag": { einheit: "tage", hier: 14 }, "veraltet:messung": { einheit: "stunden", hier: 24 },
});

/** La valeur en vigueur : le réglage « firma » de cette Frist, sinon le Standard. */
export function geltenderWert(fristen, art, element) {
  const f = (Array.isArray(fristen) ? fristen : []).find((x) => x && x.art === art && x.element === element && x.portee === "firma" && x.aktiv !== false);
  if (f && Number.isFinite(Number(f.wert)) && Number(f.wert) > 0) return Number(f.wert);
  const k = REJEU_FRISTEN[`${art}:${element}`];
  return k ? k.hier : null;
}

/** L'entrée du rejeu, ou null (Frist inconnue du rejeu, unité différente, valeur non entière ou hors borne). */
export function rejeuEingabe(art, element, einheit, alt, neu) {
  const k = REJEU_FRISTEN[`${art}:${String(element || "").trim()}`];
  if (!k || k.einheit !== einheit) return null;
  const max = einheit === "stunden" ? 8760 : 365;
  const ok = (x) => Number.isInteger(Number(x)) && Number(x) > 0 && Number(x) <= max;
  return ok(alt) && ok(neu) ? { p_art: art, p_element: String(element).trim(), p_einheit: einheit, p_alt: Number(alt), p_neu: Number(neu) } : null;
}

/** Une ligne du rejeu, en mots, selon la sorte. `l7` (clé zwilling:grenzen_l7_1213) : veraltet sur 4 semaines, minimum certain. */
export function rejeuZeile(art, x, l7 = false) {
  if (l7 && art === "veraltet") {
    if (!x || !Number(x.anzahl)) return "Kein offener Fall in den letzten 4 Wochen";
    return `mindestens ${x.spaet} von ${x.anzahl} Fällen zeitweise veraltet`;
  }
  if (!x || !Number(x.anzahl)) {
    return { objektiv: "Keine Fälle in den letzten 4 Wochen", vorwarnung: "Keine Meldung in den letzten 4 Wochen",
      relance: "Kein Nachtrag wartete in den letzten 4 Wochen", veraltet: "Kein offener Fall" }[art] || "Keine Fälle";
  }
  const q = x.quote == null ? "" : ` · ${String(x.quote).replace(".", ",")} % fristgerecht`;
  if (art === "objektiv") return `${x.spaet} von ${x.anzahl} zu spät${q}${l7 && Number(x.ohne_datum) > 0 ? ` · ${x.ohne_datum} entschieden ohne Datum, nicht mitgezählt` : ""}`;
  if (art === "vorwarnung") return `${x.anzahl} ${x.anzahl === 1 ? "Meldung" : "Meldungen"} · ${x.spaet} davon bei Ablauf noch offen`;
  if (art === "relance") return `${x.spaet} von ${x.anzahl} Nachträgen nachgefasst`;
  if (art === "veraltet") return `${x.spaet} von ${x.anzahl} offenen Fällen veraltet`;
  return `${x.spaet} von ${x.anzahl}`;
}

/** L7 : un refus de lecture du Vorschuss, en mots (jamais le code brut). */
export function rejeuGrundText(grund) {
  if (grund === "nur_traeger") return "Die Vorschuss-Fristen spielt nur durch, wer Geschäftsführung oder Lohnbüro trägt.";
  if (grund === "messung_aus") return "Die Messung ist ausgeschaltet — nichts nachzuspielen; die Frist wirkt ab dem Speichern.";
  return "Für diese Frist hält die App keine datierten Fälle — nichts nachzuspielen; sie wirkt ab dem Speichern.";
}

/** L'appel (rpc injectable pour les bancs et les scènes). */
export async function fristRejeuLesen(eingabe, rpc) {
  if (!eingabe) return null;
  return rpc ? tor("zwilling_frist_rejeu", eingabe, rpc) : tor("zwilling_frist_rejeu", eingabe);
}

/**
 * @param art, element, einheit, neu (nombre valide ou null), fristen (les réglages lus), rpc (banc / scène)
 */
export default function FristRejeu({ art, element = "", einheit, neu = null, fristen = [], rpc = null, premium = false }) {
  const K = premium ? { block: "zrv-rejeu", hinweis: "zpl-leise", knopf: "zpl-knopf", liste: "zrv-rejeu-liste", zeile: "zrv-rejeu-zeile", meta: "zpl-leise" }
    : { block: "zrg-block", hinweis: "zrg-hinweis", knopf: "zrg-knopf", liste: "zrg-liste", zeile: "zrg-zeile", meta: "zrg-meta" };
  const [laeuft, setLaeuft] = useState(false);
  const [r, setR] = useState(null);
  if (!q2An()) return null;
  const el = String(element || "").trim();
  if (!REJEU_FRISTEN[`${art}:${el}`]) return null;
  const alt = geltenderWert(fristen, art, el);
  const eingabe = neu != null ? rejeuEingabe(art, el, einheit, alt, neu) : null;
  const spielen = async () => {
    setLaeuft(true);
    try { setR(await fristRejeuLesen(eingabe, rpc)); } catch { setR({ fehler: true, code: "" }); } finally { setLaeuft(false); }
  };
  const k = REJEU_FRISTEN[`${art}:${el}`];
  const l7 = grenzenL7An();
  return (
    <section className={K.block} style={premium ? { display: "flex", flexDirection: "column", gap: "var(--tbd-s2)", marginTop: "var(--tbd-s3)", minWidth: 0 } : undefined} data-anker="zwilling.regler.frist.rejeu-q2" aria-label={tt("Vor dem Speichern durchspielen")}>
      <h3 style={premium ? { margin: 0 } : undefined}>{tt("Vor dem Speichern: die letzten vier Wochen")}</h3>
      {art === "veraltet" ? <p className={K.hinweis}>{tt(l7 ? "Nachgespielt auf den letzten 4 Wochen: gezählt wird, was nach der letzten Messung sicher veraltet war — frühere Messlücken kennt die App nicht, die Zahl ist ein Mindestwert." : "Für „Veraltet nach“ hält die App keinen Verlauf der Messzeitpunkte: nachgespielt wird auf den offenen Fällen von heute.")}</p> : null}{l7 && el === "vorschuss_2t" ? <p className={K.hinweis}>{tt("Nachgespielt mit dem Datum des Antrags und dem Datum der Entscheidung — ohne Betrag, ohne Namen.")}</p> : null}
      {!eingabe ? <p className={K.hinweis}>{tt(k.einheit !== einheit ? `Nachspielen nur in ${k.einheit === "werktage" ? "Werktagen" : k.einheit === "tage" ? "Tagen" : "Stunden"} möglich.` : "Bitte einen ganzen Wert eingeben, dann durchspielen.")}</p> : null}
      {r && r.fehler ? <p className={K.hinweis} role="status">{tt(r.code ? refusText(r) : "Nachspielen gerade nicht möglich — Speichern geht trotzdem.")}</p> : null}
      {r && !r.fehler && r.quelle === false ? <p className={K.hinweis} role="status">{tt(l7 ? rejeuGrundText(r.grund) : "Für diese Frist hält die App keine datierten Fälle — nichts nachzuspielen; sie wirkt ab dem Speichern.")}</p> : null}
      {r && !r.fehler && r.quelle ? (
        <ul className={K.liste} style={premium ? { display: "grid", gap: "var(--tbd-s1)", margin: 0, padding: 0, listStyle: "none" } : undefined} data-anker="zwilling.regler.frist.rejeu-q2.ergebnis">
          <li className={K.zeile} style={premium ? { display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--tbd-s2)", minWidth: 0 } : undefined}><span className={K.meta}>{tt("Heute")} ({alt} {tt(einheit === "werktage" ? "Werktage" : einheit === "tage" ? "Tage" : "Stunden")})</span><b>{tt(rejeuZeile(art, r.heute, l7))}</b></li>
          <li className={K.zeile} style={premium ? { display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "var(--tbd-s2)", minWidth: 0 } : undefined}><span className={K.meta}>{tt("Mit diesem Wert")} ({neu} {tt(einheit === "werktage" ? "Werktage" : einheit === "tage" ? "Tage" : "Stunden")})</span><b>{tt(rejeuZeile(art, r.simuliert, l7))}</b></li>
        </ul>
      ) : null}
      <div className={premium ? "zrv-reihe" : "zrg-reihe"} style={{ justifyContent: "flex-start" }}>
        <button type="button" className={K.knopf} data-geste="frist-durchspielen-q2" title={!laeuft && !eingabe ? tt("Zuerst eine Frist und ihren neuen Wert wählen.") : undefined} disabled={laeuft || !eingabe} onClick={spielen}>{tt(laeuft ? "Wird nachgespielt …" : "Durchspielen")}</button>
      </div>
    </section>
  );
}
