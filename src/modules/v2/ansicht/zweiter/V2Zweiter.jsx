// ============================================================
//  V2 · ÉCRANS · zweiter/V2Zweiter.jsx (A32, audit DOSSIER K1 ; concept 17.1 L6 l. 1307, 11.3) — « Zweite Verantwortung ».
//  Le second responsable d'un dossier de décision stocké (R6) : la liste de MES dossiers (premier ou second responsable,
//  zwilling_entscheidungen_meine) — le second retrouve le dossier —, et, pour le premier responsable, « Zweite Person
//  benennen » parmi les comptes du Büro (choix par boutons radio, jamais de liste déroulante).
//  Clé v2audit:k1_zweiter_1218 AVEC concept:v2_dossier_1218 (dossier/zweiter.js zweiterAn) ; migrations 20261218550000 +
//  20261218570000 (déjà posées). AUS : zweiterSichtbar() (zweiterStand.js) est faux — l'hôte (ausfuehrungDazu, V2Ausfuehrung.jsx) rend
//  exactement ce qu'il rendait. Droit : role_permissions `ansicht.entscheidungen` (hatRecht, union des profils du compte).
//  Textes allemands ; aucun montant, aucun motif d'absence, aucun nom de Mitarbeiter (comptes du Büro seulement).
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpAktion, ZpLeer, ZpFehler, ZpMeldung } from "../../../zwillingRegler/premium/Teile.jsx";
import { meineDossiers, zweiterSetzen } from "../../dossier/zweiter.js";
import { kandidaten, zweiterZeile, fehlerText } from "./zweiterStand.js";

// rem seulement ; le focus des boutons radio reste celui du navigateur (visible), souligné par :focus-visible.
const WAHL_CSS = ".zp-wahl{display:flex;flex-direction:column;gap:.5rem;border:0;padding:0;margin:.5rem 0 0;min-width:0}.zp-wahl legend{padding:0;margin-bottom:.25rem}.zp-wahl label{display:flex;align-items:center;gap:.5rem;min-height:2.75rem;overflow-wrap:anywhere}.zp-wahl input:focus-visible{outline:.125rem solid currentColor;outline-offset:.125rem}.zp-wahl-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}";

export function V2Zweiter({ rpc, karte = undefined, akteur = undefined }) {
  const [liste, setListe] = useState(null);
  const [konten, setKonten] = useState(undefined);   // undefined : pas encore lu ; null : nicht gelesen
  const [offen, setOffen] = useState(null);
  const [wahl, setWahl] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const laden = async () => {
    const m = await meineDossiers({ rpc, karte, akteur });
    let k;
    try { k = kandidaten(typeof rpc === "function" ? await rpc("zwilling_buero_offen_lesen", {}) : null); } catch { k = null; }
    return { liste: m.lief ? m.dossiers : { fehler: true }, konten: k };
  };
  const setzen = (r) => { setListe(r.liste); setKonten(r.konten); };
  const lesen = () => laden().then(setzen);
  const tabRunde = useTabellenRunde(/^zwilling_entscheidung/); useEffect(() => {
    let aktiv = true;
    laden().then((r) => { if (aktiv) setzen(r); });
    return () => { aktiv = false; };
  }, [tabRunde]);   // eslint-disable-line react-hooks/exhaustive-deps
  const benennen = async (d) => {
    setLaeuft(true);
    try {
      const r = await zweiterSetzen(d, wahl, { rpc, karte, akteur });
      setMeldung(r && r.lief ? { fehler: false, text: "Zweite Verantwortung gespeichert." } : { fehler: true, text: fehlerText(r) });
      if (r && r.lief) { setOffen(null); setWahl(""); await lesen(); }
    } finally { setLaeuft(false); }
  };
  const titel = tt("Zweite Verantwortung");
  const satz = tt("Wer ein Entscheidungsdossier zusätzlich verantwortet, findet es hier wieder. Nur Büro-Konten.");
  if (!liste) return <ZpKarte anker="v2-zweiter" label={titel}><ZpKopf titel={titel} /><ZpLeer titel={tt("Wird geladen …")} neutral /></ZpKarte>;
  if (liste.fehler) return <ZpKarte anker="v2-zweiter" label={titel}><ZpKopf titel={titel} /><ZpFehler titel={tt("Dossiers nicht gelesen")} onErneut={lesen} /></ZpKarte>;
  const kl = konten === undefined ? null : konten;
  return (
    <ZpKarte anker="v2-zweiter" label={titel}>
      <style>{WAHL_CSS}</style>
      <ZpKopf titel={titel} satz={satz} zahl={liste.length} />
      {meldung ? <ZpMeldung fehler={meldung.fehler}>{tt(meldung.text)}</ZpMeldung> : null}
      {!liste.length ? <ZpLeer titel={tt("Keine Dossiers mit Ihrer Verantwortung")} neutral /> : (
        <ZpListe>
          {liste.map((d) => {
            const z = zweiterZeile(d, kl);
            const meta = [tt(z.rolleText), tt(z.zweiteText), z.kannBenennen && !kl ? `${tt("Büro-Konten")}: ${tt("nicht gelesen")}` : ""].filter(Boolean).join(" · ");
            return (
              <ZpZeile key={z.id || d.id} titel={z.objekt} meta={meta} data-zweiter-dossier={z.id} data-rolle={z.rolle}
                rechts={z.kannBenennen && kl && offen !== z.id ? <ZpAktion art="sek" disabled={laeuft} onClick={() => { setOffen(z.id); setWahl(""); setMeldung(null); }}>{tt(z.zweiter ? "Zweite Person ändern …" : "Zweite Person benennen …")}</ZpAktion> : null}
                mehr={offen === z.id && kl ? (
                  <fieldset className="zp-wahl" data-wahl={z.id}>
                    <legend>{tt("Zweite Person wählen")}</legend>
                    {!z.auswahl.length ? <p>{tt("Kein anderes Büro-Konto vorhanden")}</p> : z.auswahl.map((k) => (
                      <label key={k.id}><input type="radio" name={`zweiter-${z.id}`} value={k.id} checked={wahl === k.id} onChange={() => setWahl(k.id)} />{k.name}</label>
                    ))}
                    <div className="zp-wahl-knoepfe">
                      <ZpAktion disabled={laeuft || !wahl} onClick={() => benennen(d)}>{tt("Benennen")}</ZpAktion>
                      <ZpAktion art="sek" disabled={laeuft} onClick={() => { setOffen(null); setWahl(""); }}>{tt("Abbrechen")}</ZpAktion>
                    </div>
                  </fieldset>
                ) : null} />
            );
          })}
        </ZpListe>
      )}
    </ZpKarte>
  );
}
