// ============================================================
//  Z1 · Q6 16.6 + annexe 6 (13.12.2026) — « Aus den Fakten » : la prévision que le SERVEUR tire de la file commune
//  (zwilling_vorausblick_fakten, migration 20261213640400) — par règle, les cas de cette semaine, la semaine prochaine
//  attendue (moyenne des 4 dernières semaines closes, dite comme telle), les Fristen d'aujourd'hui et de demain (déjà
//  annoncées par un préavis : zwilling_vorwarnung_melden), et ce qui sort de l'habitude. Dès la première semaine close, avec le
//  nombre de semaines (24.12.2026, 20261224003600) ; aucune semaine close : dit, sans chiffre. Clé zwilling:q6_konzept_1213 ; AUS : rien.
// ============================================================
import { tt } from "../../../i18n.js";
import { REGEL_TEXT, vorausblickZeilen } from "./vorausblick.js";

const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

/** Sur combien de semaines la prévision s'appuie (4 au plus). Un serveur d'hier (5 semaines au moins) garde ses phrases. */
export function verlaufText(r) {
  const n = Number(r.verlauf_wochen);
  if (r.stand !== "gemessen") return n === 0 ? tt("noch keine abgeschlossene Woche") : tt("zu wenig Verlauf für eine Prognose");
  if (n === 1) return tt("erwartet: wie letzte Woche, bisher gibt es nur eine");
  if (n === 2 || n === 3) return `${tt("erwartet: Schnitt aus")} ${n} ${tt("Wochen, mehr gibt es noch nicht")}`;
  return tt("erwartet: Schnitt der letzten 4 Wochen");
}

export function FaktenVorausblickKarte({ vb }) {
  const z = vorausblickZeilen(vb);
  if (!z || !z.zeilen.length) return null;
  return (
    <section className="zpl-karte zqv-karte" aria-label={tt("Aus den Fakten")} data-anker="zwilling.leitstand.vorausblick-fakten">
      <span className="zls-fp-auge">{tt("Aus den Fakten · nächste Woche")}</span>
      <ul className="zqv-liste">
        {z.zeilen.map((r) => (
          <li key={r.regel} data-regel={r.regel} {...(r.ungewoehnlich ? { "data-ton": "gefahr" } : {})}>
            <b>{tt(REGEL_TEXT[r.regel])}</b>
            <span className="zqv-zahl">{r.stand === "gemessen" && r.prognose_naechste != null ? `≈ ${NF1.format(r.prognose_naechste)}` : "—"}</span>
            <small>{[
              `${r.diese_woche} ${tt("diese Woche")}`,
              verlaufText(r),
              r.droht ? `${r.droht} ${tt("mit Frist heute oder morgen — vorgewarnt")}` : "",
              r.ungewoehnlich ? tt("ungewöhnlich viele") : "",
            ].filter(Boolean).join(" · ")}</small>
          </li>
        ))}
      </ul>
      {z.weitere ? <small className="zpl-leise">{`${z.weitere} ${tt("weitere Regeln mit Fällen")}`}</small> : null}
    </section>
  );
}
