// ============================================================
//  23.12.2026 — CE QUI RESTE D'UNE SUPPRESSION VRAIMENT À MOITIÉ FAITE.
//  Remplace le bandeau « Löschung unterbrochen – prüfen » : une ligne calme
//  dans « Mein Zwilling » de l'Administrator, une par Baustelle, avec les sept
//  réponses (INFO-STANDARD) et deux gestes. Rien à dire : rien n'est rendu.
//  « Fertig löschen » passe par la même porte que le bandeau d'hier : l'aperçu
//  (à sec, rien n'est écrit), la question, puis la reprise AVEC cet aperçu.
// ============================================================
import { useState, useSyncExternalStore } from "react";
import { tt } from "../i18n.js";
import { frage } from "../lib/frage.js";
import { klartextBreit } from "../lib/klartextBreit.js";
import { berlinZeit } from "../lib/dates.js";
import { verlaufAkteur } from "../lib/verlauf.js";
import { baustelleKaskadeWiederaufnehmen, kaskadeWiederaufnahmeVorschau } from "../lib/baustelleCascade.js";
import { aufLoeschReste, loeschResteKlaeren, loeschResteStand, loeschRestBehalten } from "../lib/loeschReste.js";
import { loeschRestAntworten, loeschRestVorschauText } from "../lib/loeschResteText.js";
import { Zp, ZpAktion, ZpKarte, ZpKopf, ZpListe, ZpMeldung, ZpZeile } from "../modules/zwillingRegler/premium/Teile.jsx";

const CSS = ".lr-karte{margin:0 0 1rem}.lr-antworten{margin:.5rem 0 0;display:grid;grid-template-columns:max-content 1fr;gap:.25rem .75rem;font-size:var(--fs-sm)}.lr-antworten dt{color:var(--text-leise,#5b6470)}.lr-antworten dd{margin:0;overflow-wrap:anywhere}.lr-karte summary{cursor:pointer;text-decoration:underline;text-underline-offset:.2rem;font-size:var(--fs-sm);min-height:2rem;display:inline-flex;align-items:center}"
  + "@media (max-width:37.5rem){.lr-karte .zp-zeile{display:flex;flex-direction:column;align-items:stretch;gap:.625rem}.lr-karte .zp-zeile-rechts{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-start}.lr-antworten{grid-template-columns:1fr}.lr-antworten dd{margin-bottom:.375rem}}";

/** `reste` : bancs. `nurLesen` : vue empruntée, les gestes sont désarmés. */
export default function LoeschResteKarte({ reste = null, akteur = undefined, nurLesen = false }) {
  const live = useSyncExternalStore(aufLoeschReste, loeschResteStand, loeschResteStand);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const ich = akteur === undefined ? verlaufAkteur() : akteur;
  const liste = reste || live;
  if (!ich || ich.drole !== "master" || (!liste.length && !meldung)) return null;
  const geste = async (f) => {
    setLaeuft(true); setMeldung(null);
    try { const m = await f(); if (m) setMeldung(m); }
    catch (e) { setMeldung({ fehler: true, text: klartextBreit(tt((e && e.message) || "Nichts wurde gelöscht.")) }); }
    finally { setLaeuft(false); }
  };
  const fertigLoeschen = (rest, a) => geste(async () => {
    const v = await kaskadeWiederaufnahmeVorschau(rest.id);
    if (!v || !v.erlaubt) return { fehler: true, text: rest.warum === "reste" ? tt((v && v.grund) || "Vorschau nicht möglich") : `${tt("Fertig löschen geht hier nicht, es wurde nichts gelöscht.")} ${a.rat}` };
    const ja = await frage({ titel: `${tt("Fertig löschen")}: ${(rest.eintrag.ziele || []).join(", ")}`, gefahr: true, text: tt("Das wird noch gelöscht:"), details: loeschRestVorschauText(v), okLabel: tt("Fertig löschen") });
    if (!ja) return null;
    const r = await baustelleKaskadeWiederaufnehmen(rest.id, { vorschau: v });
    await loeschResteKlaeren();
    return r && r.kaskadeGeschlossen ? { text: tt("Löschung abgeschlossen.") } : { fehler: true, text: tt("Ein Teil ließ sich nicht löschen. Die Zeile bleibt hier stehen.") };
  });
  const behalten = (rest, a) => geste(async () => {
    const ja = await frage({ titel: `${tt("Behalten")}: ${a.name}`, text: tt("Es wird nichts weiter gelöscht. Was noch da ist, bleibt, wie es jetzt ist."), details: a.folge, okLabel: tt("Behalten") });
    if (!ja) return null;
    return await loeschRestBehalten(rest) ? { text: tt("Behalten. Es wurde nichts gelöscht.") } : { fehler: true, text: tt("Nicht gespeichert — der Stand hat sich geändert. Bitte die Seite neu öffnen.") };
  });
  const zu = laeuft || nurLesen;
  return (
    <Zp anker="loesch-reste">
      <style>{CSS}</style>
      <div className="lr-karte">
        <ZpKarte label={tt("Nicht fertig gelöscht")}>
          <ZpKopf klein titel={tt("Nicht fertig gelöscht")} />
          {meldung ? <ZpMeldung fehler={!!meldung.fehler}>{meldung.text}</ZpMeldung> : null}
          <ZpListe>
            {liste.map((rest) => {
              const a = loeschRestAntworten(rest, berlinZeit);
              return (
                <ZpZeile key={rest.id} data-loeschrest={rest.id} titel={a.was} meta={`${tt("seit")} ${a.seit} · ${a.folgeKurz}`}
                  rechts={<>
                    <ZpAktion art={rest.warum === "reste" ? "prim" : "sek"} disabled={zu} data-geste="loeschrest-fertig" onClick={() => fertigLoeschen(rest, a)}>{tt("Fertig löschen")}</ZpAktion>
                    <ZpAktion art={rest.warum === "reste" ? "sek" : "prim"} disabled={zu} data-geste="loeschrest-behalten" onClick={() => behalten(rest, a)}>{tt("Behalten")}</ZpAktion>
                  </>}
                  mehr={<details><summary>{tt("Was ist passiert, und was tun?")}</summary>
                    <dl className="lr-antworten">{a.zeilen.map(([k, w]) => [<dt key={`${k}t`}>{k}</dt>, <dd key={`${k}d`}>{w}</dd>])}</dl></details>} />
              );
            })}
          </ZpListe>
        </ZpKarte>
      </div>
    </Zp>
  );
}
