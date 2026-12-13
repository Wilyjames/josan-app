// ============================================================
//  Z1 HOTFIX 5 (13.12.2026) — « Konten prüfen » dans les Stammdaten (Verwaltung, Administrator :
//  le droit d'inviter, comme la colonne Konto). Sous `verwaltung:konten_hotfix_1213` (AUS : rien
//  n'est rendu, l'écran d'hier à l'octet).
//   ① Konto ohne Personalakte → « Mit Akte verknüpfen » : liste avec recherche des fiches sans
//     compte (jamais un <select>), confirmation, RPC konto_akte_verknuepfen ;
//   ③ Zweites Konto derselben Akte → marque sur chaque compte + « Konto deaktivieren » ;
//   ④ bandeau « N Mitarbeiter ohne App-Zugang » (chiffre calculé) + « Einladen » existant.
//  Comptes de test ignorés partout (kontenHotfix1213.js#istTestkonto).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../i18n.js";
import { aktenSuchen, kontoAnzeige } from "./kontenHotfix1213.js";
import { KONTEN_PRUEFUNG_CSS } from "./kontenPruefungStil.js";

function AkteWahl({ akten, busy, onWahl }) {
  const [suche, setSuche] = useState("");
  const treffer = useMemo(() => aktenSuchen(akten, suche), [akten, suche]);
  return (
    <div className="khf-wahlbox" data-anker="stammdaten.konten-pruefung.wahl">
      <input className="khf-such" type="search" value={suche} autoFocus
        aria-label={tt("Personalakte suchen")} placeholder={tt("Name, E-Mail oder Personalnummer suchen")}
        onChange={(e) => setSuche(e.target.value)} />
      <p className="khf-treffer" aria-live="polite">
        {treffer.length === akten.length
          ? `${akten.length} ${akten.length === 1 ? tt("Personalakte ohne Konto") : tt("Personalakten ohne Konto")}`
          : `${treffer.length} ${tt("von")} ${akten.length}`}
      </p>
      {treffer.length ? (
        <ul className="khf-wahlliste">
          {treffer.map((m) => (
            <li key={m.id}>
              <button type="button" className="khf-wahl" disabled={busy} data-akte={m.id} onClick={() => onWahl(m)}>
                <span className="khf-wahl-n">{m.name}</span>
                {m.email ? <span className="khf-wahl-m">{m.email}</span> : <span className="khf-wahl-m">{tt("Keine E-Mail hinterlegt")}</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="khf-leer">{akten.length ? tt("Keine passende Personalakte ohne Konto.") : tt("Alle aktiven Personalakten haben schon ein Konto.")}</p>
      )}
    </div>
  );
}

export default function KontenPruefung({ pruefung, busyK = "", sammelLauf = null, einladeStand, onVerknuepfen, onDeaktivieren, onEinladen }) {
  const [offen, setOffen] = useState("");
  const [bandOffen, setBandOffen] = useState(false);
  if (!pruefung) return null;
  const { verwaist, doppelt, ohneZugang, freieAkten } = pruefung;
  const zweit = doppelt.reduce((s, g) => s + g.konten.length - 1, 0);   // les comptes EN TROP (une fiche à deux comptes : 1)
  const alles = !verwaist.length && !doppelt.length && !ohneZugang.length;
  const gesperrt = !!busyK || !!sammelLauf;

  return (
    <section className="khf" data-anker="stammdaten.konten-pruefung" aria-labelledby="khf-titel">
      <style>{KONTEN_PRUEFUNG_CSS}</style>
      <div className="khf-kopf">
        <div>
          <h3 className="khf-titel" id="khf-titel">{tt("Konten prüfen")}</h3>
          <p className="khf-unter">{tt("Jedes Mitarbeiter-Konto gehört zu genau einer Personalakte — nur dann trägt es ihren Namen und sieht ihre Schichten. Testkonten werden nicht mitgezählt.")}</p>
        </div>
        <div className="khf-zahlen">
          <span className="khf-zahl" data-stufe={verwaist.length ? "warn" : "ok"} data-anker="stammdaten.konten-pruefung.zahl-verwaist"><b>{verwaist.length}</b> {verwaist.length === 1 ? tt("Konto ohne Personalakte") : tt("Konten ohne Personalakte")}</span>
          <span className="khf-zahl" data-stufe={zweit ? "warn" : "ok"} data-anker="stammdaten.konten-pruefung.zahl-zweit"><b>{zweit}</b> {zweit === 1 ? tt("Zweitkonto") : tt("Zweitkonten")}</span>
          <span className="khf-zahl" data-stufe={ohneZugang.length ? "warn" : "ok"} data-anker="stammdaten.konten-pruefung.zahl-ohne"><b>{ohneZugang.length}</b> {tt("ohne App-Zugang")}</span>
        </div>
      </div>

      {alles ? <p className="khf-ruhe" data-anker="stammdaten.konten-pruefung.ruhe">✓ {tt("Alle Konten sind ihren Personalakten zugeordnet, und jede aktive Personalakte hat einen App-Zugang.")}</p> : null}

      {(verwaist.length || doppelt.length) ? (
        <div className="khf-gitter">
          {verwaist.length ? (
            <div className="khf-karte" data-anker="stammdaten.konten-pruefung.verwaist">
              <h4 className="khf-karte-t">{tt("Konto ohne Personalakte")}</h4>
              <p className="khf-karte-u">{tt("Diese Konten erscheinen ohne Namen und erhalten keine Schichten. Verknüpfe jedes mit seiner Personalakte.")}</p>
              <ul className="khf-liste">
                {verwaist.map((a) => (
                  <li key={a.id || a.email} className="khf-zeile" data-konto={a.id}>
                    <span className="khf-wer">
                      <span className="khf-name">{kontoAnzeige(a)}</span>
                      {a.name && a.email ? <span className="khf-mail">{a.email}</span> : null}
                      <span className="khf-marke">{tt("Mit keiner Personalakte verknüpft")}</span>
                    </span>
                    <button type="button" className="khf-knopf" data-art={offen === a.id ? "leise" : undefined}
                      data-anker="stammdaten.konten-pruefung.verknuepfen" title={gesperrt ? tt("Eine andere Prüfung läuft gerade – bitte kurz warten.") : undefined} disabled={gesperrt} aria-expanded={offen === a.id}
                      onClick={() => setOffen(offen === a.id ? "" : a.id)}>
                      {offen === a.id ? tt("Abbrechen") : tt("Mit Akte verknüpfen")}
                    </button>
                    {offen === a.id ? (
                      <AkteWahl akten={freieAkten} busy={gesperrt}
                        onWahl={async (m) => { if (await onVerknuepfen(a, m)) setOffen(""); }} />
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {doppelt.length ? (
            <div className="khf-karte" data-anker="stammdaten.konten-pruefung.doppelt">
              <h4 className="khf-karte-t">{tt("Zwei Konten für eine Personalakte")}</h4>
              <p className="khf-karte-u">{tt("Eine Personalakte hat genau ein Konto. Deaktiviere das Konto, das nicht mehr benutzt wird — gelöscht wird nichts.")}</p>
              <ul className="khf-liste">
                {doppelt.map((g) => (
                  <li key={g.akte.id} className="khf-gruppe" data-akte={g.akte.id}>
                    <p className="khf-gruppe-t">{g.akte.name}</p>
                    <ul className="khf-liste">
                      {g.konten.map((a) => (
                        <li key={a.id || a.email} className="khf-zeile" data-konto={a.id}>
                          <span className="khf-wer">
                            <span className="khf-name">{a.email || kontoAnzeige(a)}</span>
                            <span className="khf-mail">{(a.last_sign_in_at || a.confirmed) ? tt("Schon angemeldet") : tt("Noch nie angemeldet")}</span>
                            <span className="khf-marke" data-anker="stammdaten.konten-pruefung.zweitkonto">{tt("Zweites Konto derselben Akte")}</span>
                          </span>
                          <button type="button" className="khf-knopf" data-art="gefahr" title={gesperrt ? tt("Eine andere Prüfung läuft gerade – bitte kurz warten.") : undefined} disabled={gesperrt}
                            data-anker="stammdaten.konten-pruefung.deaktivieren" onClick={() => onDeaktivieren(a, g.akte)}>
                            {busyK === a.id ? "…" : tt("Konto deaktivieren")}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {ohneZugang.length ? (
        <div className="khf-band" data-anker="stammdaten.konten-pruefung.ohne-zugang">
          <div>
            <p className="khf-band-t">{ohneZugang.length} {tt("Mitarbeiter ohne App-Zugang")}</p>
            <p className="khf-band-u">{tt("Aktive Personalakten ohne Konto: Sie werden eingeplant, sehen ihre Schichten aber nicht in der App.")}</p>
          </div>
          <button type="button" className="khf-band-auf" aria-expanded={bandOffen} onClick={() => setBandOffen(!bandOffen)}>
            {bandOffen ? tt("Ausblenden") : tt("Anzeigen")}
          </button>
          {bandOffen ? (
            <ul className="khf-band-liste">
              {ohneZugang.map((m) => {
                const st = einladeStand ? einladeStand(m) : { st: "einladbar" };
                const kann = st.st === "einladbar";
                const grund = !m.email ? tt("Keine E-Mail hinterlegt") : st.titel || (st.st === "unbekannt" ? st.wort : "");
                return (
                  <li key={m.id} className="khf-zeile" data-akte={m.id}>
                    <span className="khf-wer">
                      <span className="khf-name">{m.name}</span>
                      <span className="khf-mail">{m.email || tt("Keine E-Mail hinterlegt")}</span>
                    </span>
                    <button type="button" className="khf-knopf" data-art="leise" disabled={!kann || gesperrt} title={kann ? undefined : grund || undefined}
                      data-anker="stammdaten.konten-pruefung.einladen" onClick={() => onEinladen(m)}>
                      {busyK === m.id ? "…" : tt("Einladen")}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
