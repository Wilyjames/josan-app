// ============================================================
//  V2 · ANSICHT · rechnungen/RechnungenEcht.jsx (compte 2, I161, R25) — ce que montre le lecteur réel des factures
//  (ansicht/rechnungen/rechnungenEcht.js) : par facture le net après avoir, les imputations CONFIRMÉES par Baustelle, les
//  avoirs, les doubles, et les encaissements du registre Rechnungsausgang (I161c ; sinon « Zahlungen: nicht gelesen »). Source manquante ou vide → « nicht gelesen » ; jamais la Kopie.
//  Clé concept:v2_rechnungen_echt_1219 (AUS) : `r.aus` → rien rendu. Monté par aucun hôte (pose = choix du compte 1) :
//  app identique à l'octet. I158g : `r.bezahlt` (2e source, clé concept:v2_rechnungen_bezahlt_echt_1219 AUS) → une ligne de plus.
//  Profils Geld seulement ; tout autre profil : la phrase « Keine Berechtigung », aucun montant.
// ============================================================
import { tt } from "../../../../i18n.js"; import { euroAn, euroText } from "../euro1219.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

// I172e (réserve r25-r44) : les sources nommées en allemand, jamais le nom de table ni la clé app_state.
const QUELLE_DE = Object.freeze({ rechnungen: "Rechnungen", rechnung_zuordnungen: "Zuordnungen der Rechnungen", "state:rechnreg": "Rechnungsausgang", "state:rechnungzuordnung": "Zahlungszuordnung" });
const quelleDe = (k) => QUELLE_DE[k] || "weitere Quelle";
// I172f (COORD 2) : jamais l'id brut d'une Baustelle à l'écran. Le moteur garde « Baustelle <id> · Rechnung <nr> » comme
// IDENTITÉ (dienstId : deux Baustellen ne sont jamais fusionnées) ; seul l'affichage la remplace : le nom si l'hôte l'a lu
// (`baustellen` = { id: nom }), sinon « eine Baustelle ». Aucune lecture de plus.
const BAUSTELLE_ID = /Baustelle ([^·]+?) · Rechnung/g;
const ohneBaustellenId = (t, namen) => String(t == null ? "" : t).replace(BAUSTELLE_ID, (m, id) => {
  const n = namen && typeof namen === "object" ? String(namen[id.trim()] || "").trim() : "";
  return n ? `Baustelle ${n} · Rechnung` : "eine Baustelle · Rechnung";
});
const eur = (x) => (x == null ? tt("nicht gemessen") : euroAn() ? euroText(x) : `${Number(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`);   /* fix:n91_euro_1219 : AN espace insécable avant € */

export function RechnungenEcht({ r, baustellen = null }) {
  const ohneId = (t) => ohneBaustellenId(t, baustellen);
  if (!r || r.aus) return null;
  return (
    <section className="v2e" aria-label={tt("Rechnungen · echte Daten")} data-v2-rechnungen-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Rechnungen · echte Daten · nur lesen")}</p>
        {!r.recht ? <p className="v2e-satz">{tt(r.text)}</p>
          : !r.gelesen ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <p className="v2e-leise">{Object.entries(r.quellen).map(([k, v]) => `${tt(quelleDe(k))}: ${tt(v)}`).join(" · ")}</p>
              <ul>
                {r.ergebnis.rechnungen.map((x) => (
                  <li key={x.rechnungId} data-rechnung={x.rechnungId}>
                    {tt("Rechnung")} {x.rechnungId}: {tt("berechnet")} {eur(x.brutto)} · {tt("Gutschrift")} {eur(x.gutschrift)} · {tt("netto")} {eur(x.netto)}
                  </li>
                ))}
              </ul>
              <ul>
                {r.ergebnis.dienste.map((d) => <li key={d.dienstId} data-zuordnung="">{ohneId(d.dienstId)}: {tt("netto")} {eur(d.netto)}</li>)}
              </ul>
              {r.ergebnis.hinweise.length ? <ul>{r.ergebnis.hinweise.map((h, i) => <li key={`${h.code}-${i}`} data-hinweis={h.code}>{ohneId(tt(h.text))}</li>)}</ul> : null}
              <p className="v2e-leise" data-v2-zahlungen="">{tt(r.zahlungen)}</p>
              {(r.zahlungsHinweise || []).length ? <ul>{r.zahlungsHinweise.map((h, i) => <li key={`${h.code}-${i}`} data-hinweis={h.code}>{tt(h.text)}</li>)}</ul> : null}
              {r.bezahlt ? <p className="v2e-leise" data-v2-bezahlt="">{tt(r.bezahlt)}</p> : null}
              {(r.bezahltHinweise || []).length ? <ul>{r.bezahltHinweise.map((h, i) => <li key={`${h.code}-${i}`} data-hinweis={h.code}>{tt(h.text)}</li>)}</ul> : null}
            </>
          )}
      </div>
    </section>
  );
}
