// ============================================================
//  LOT F · 02.10.2026 — LA LISTE « AUFTRÄGE » À L'ÉCRAN (concept v4 §5.3).
//
//  CE QU'ELLE MONTRE : ce que l'assistant a reçu, ce qui est fait, ce qui
//  attend la personne, ce qu'il n'a pas pu faire et pourquoi. RIEN NE
//  DISPARAÎT : un travail change d'état, il ne s'efface pas, et les deux états
//  qui portent un motif le montrent.
//
//  CET ÉCRAN N'ÉCRIT RIEN. Il ne touche ni au stockage, ni à une porte : il
//  reçoit la liste et rend deux gestes, `onAnnehmen` et `onVerwerfen`. C'est
//  l'hôte qui tient le stockage de l'appareil et les portes de la maison —
//  « l'assistant n'écrit jamais lui-même », et un panneau non plus.
//
//  TROIS ÉTATS : `null` = la liste n'a pas été lue, et l'écran écrit « nicht
//  gemessen » ; `[]` = lue et vide ; une liste = lue. Un « aucun travail »
//  pour une liste qu'on n'a pas pu lire serait un mensonge tranquille.
//
//  LE TÉLÉPHONE D'ABORD (étalon 311) : une colonne, cibles de 44 px, aucun
//  défilement horizontal, et chaque bouton dit son motif quand il refuse.
// ============================================================
import { tt, activeLocale } from "../../../i18n.js";
import {
  STUFE, STAND, brauchtJa, istSolde,
} from "../../../lib/assistent/auftraege.js"; import { ANTWORT_FEHLT, WARTET_AUF_NETZ } from "../../../lib/assistent/antwortFehlt.js"; import { kontoHandelnAn, istEntwurfZeile, istLaufZeile } from "../handelnKonto.js";

/** Le mot de chaque niveau et de chaque état, en allemand ; `tt` dit les cinq
 *  autres. Ces tables ne décident rien : le module a déjà tranché. */
const STUFE_WORT = Object.freeze({
  [STUFE.ZEIGEN]: "Nur gezeigt",
  [STUFE.VORBEREITEN]: "Vorbereitet",
  [STUFE.AUSFUEHREN]: "Wartet auf dein Ja",
});
const STAND_WORT = Object.freeze({
  [STAND.OFFEN]: "Offen",
  [STAND.ERLEDIGT]: "Erledigt",
  [STAND.VERWORFEN]: "Verworfen",
  [STAND.GESCHEITERT]: "Nicht ausgeführt",
});

/** 24.12 : la liste n'a que quatre états ; un ordre sans réponse du serveur y est « gescheitert » avec ce motif, et se lit « Nicht bestätigt ». */
const ohneAntwort = (a) => (txt(a.stand) !== STAND.GESCHEITERT ? null : txt(a.grund).endsWith(ANTWORT_FEHLT.text) ? "Nicht bestätigt" : txt(a.grund) === WARTET_AUF_NETZ.text ? "Wartet auf Netz" : null);
const txt = (v) => String(v == null ? "" : v).trim();
const uhr = (iso) => {
  const d = new Date(txt(iso));
  return isNaN(d) ? "" : d.toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

export default function AuftraegeListe({
  auftraege = null, lage = null, onAnnehmen = null, onVerwerfen = null, busy = false,
}) {
  const gelesen = Array.isArray(auftraege);
  const wartet = (lage && Array.isArray(lage.wartetSeitGestern)) ? lage.wartetSeitGestern : [];

  return (
    <section className="jaa" data-anker="assistent.auftraege">
      <div className="jaa-kopf">
        <b className="jaa-t">{tt("Aufträge")}</b>
        {gelesen
          ? <span className="jaa-z" data-anker="assistent.auftraege.zahl">{auftraege.length}</span>
          : null}
      </div>

      {/* LA RELANCE (§5.5) : un travail préparé et pas confirmé depuis un jour
          revient se rappeler. Il ne se répète pas dans la liste, il la coiffe. */}
      {gelesen && wartet.length
        ? <p className="jaa-wartet" data-anker="assistent.auftraege.wartet">
          {tt("Etwas wartet seit gestern auf dein Ja.")}</p>
        : null}

      {!gelesen
        ? <p className="jaa-leer" data-anker="assistent.auftraege.ungelesen">{tt("nicht gemessen")}</p>
        : auftraege.length === 0
          ? <p className="jaa-leer" data-anker="assistent.auftraege.leer">
            {tt("Noch nichts aufgetragen.")}</p>
          : (
            <ul className="jaa-liste">
              {auftraege.map((a) => {
                const solde = istSolde(a.stand);
                const konto = kontoHandelnAn(); const laeuftNoch = konto && istLaufZeile(a); const jaNoetig = (brauchtJa(a.stufe) && txt(a.stand) === STAND.OFFEN && !laeuftNoch) || (konto && istEntwurfZeile(a));
                return (
                  <li key={a.id} className={"jaa-zeile" + (solde ? " jaa-solde" : "")}
                    data-anker="assistent.auftrag" data-stand={txt(a.stand)} data-stufe={txt(a.stufe)}>
                    <b className="jaa-zeile-t">{txt(a.titel)}{konto && istEntwurfZeile(a) ? <span className="jaa-zeit" data-anker="assistent.auftrag.satz"> · {txt(a.frage)}</span> : null}</b>
                    <span className="jaa-p" data-anker="assistent.auftrag.stufe">
                      {tt(STUFE_WORT[txt(a.stufe)] || txt(a.stufe))}</span>
                    <span className="jaa-p jaa-p-stand" data-anker="assistent.auftrag.stand">
                      {tt(laeuftNoch ? "Läuft" : konto && jaNoetig ? "Wartet auf dein Ja" : ohneAntwort(a) || STAND_WORT[txt(a.stand)] || txt(a.stand))}</span>
                    <span className="jaa-wer" data-anker="assistent.auftrag.wer">{txt(a.person)}</span>
                    <span className="jaa-zeit" data-anker="assistent.auftrag.zeit">{uhr(a.zeit)}</span>
                    {/* UN TRAVAIL ÉCARTÉ OU MANQUÉ MONTRE SON MOTIF : un refus
                        muet est le défaut que cette maison refuse partout. */}
                    {txt(a.grund)
                      ? <em className="jaa-grund" data-anker="assistent.auftrag.grund">{tt(txt(a.grund))}</em>
                      : null}
                    {jaNoetig
                      ? (
                        <div className="jaa-akt">
                          <button type="button" className="jaa-btn jaa-btn-stark"
                            data-anker="assistent.auftrag.annehmen" disabled={busy || !onAnnehmen}
                            title={onAnnehmen ? "" : tt("Dieser Bildschirm kann diesen Schritt nicht ausführen.")}
                            onClick={() => onAnnehmen && onAnnehmen(a)}>{tt(konto && istEntwurfZeile(a) ? "Ansehen und entscheiden" : "Ja, ausführen")}</button>
                          <button type="button" className="jaa-btn"
                            data-anker="assistent.auftrag.verwerfen" disabled={busy || !onVerwerfen}
                            title={onVerwerfen ? "" : tt("Dieser Bildschirm kann diesen Schritt nicht ausführen.")}
                            onClick={() => onVerwerfen && onVerwerfen(a)}>{tt("Verwerfen")}</button>
                        </div>
                      )
                      : null}
                  </li>
                );
              })}
            </ul>
          )}
    </section>
  );
}
