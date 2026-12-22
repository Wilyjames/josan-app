// ============================================================
//  PLANSPIEL · WENN-SIMULATION — le bloc « Probe auf der echten Woche » de l'onglet « Was wäre, wenn? » (compte 2, 21.12.2026,
//  paquet P1, clé planspiel:wenn_simulation_1221, chargé par import() depuis wennSimulation1221.js, clé AN seulement).
//  Hôte V2 inscrit (garde zeit V2_HOSTS) : szenarienEcht/modell.js (le calcul de Zwilling-Steuerung › Szenarien, pur, sans
//  client serveur) et anschluss/appStand.js (l'état déjà chargé par l'app). Aucune liste déroulante : des boutons. Rien n'est écrit.
//  Une source absente → « nicht gelesen », jamais 0. Les noms : la règle de la V2 (namenSicht), jamais un identifiant.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { appStand, appStandAbonnieren, appStandVersion } from "../../v2/anschluss/appStand.js";
import { wocheLesen, personenDerWoche, ausfall, fahrzeugeLesen, fahrzeugWeg } from "../../v2/ansicht/szenarienEcht/modell.js";
import { stadtMarken, PROBE_SATZ } from "./wennSimulation1221.js";
import { baustelleWegAn, baustellenDerWoche, baustelleWeg } from "./baustelleWeg1222.js";   // T7 planspiel:baustelle_weg_1222 (AUS : la troisième question n'existe pas)
import { uebungAn } from "./uebungMinute1222.js"; import { UebungMinute } from "./UebungMinute1222.jsx";   // planspiel:uebung_minute_1222 (AUS : aucun bloc)

const FRAGEN = [["person", "Jemand fällt aus"], ["fahrzeug", "Ein Fahrzeug fällt weg"]];
const NG = "nicht gelesen";
const heuteBerlin = () => { try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); } catch { return ""; } };
const datum = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

function Wahl({ label, eintraege, gewaehlt, setze }) {
  return (
    <div className="pl-liste" role="group" aria-label={label} data-wenn-wahl={label}>
      {eintraege.map((x, i) => (
        <button key={i} type="button" className="pl-z" aria-pressed={gewaehlt === x.schluessel} data-gewaehlt={gewaehlt === x.schluessel ? "1" : undefined}
          onClick={() => setze(gewaehlt === x.schluessel ? null : x.schluessel)}><span>{x.name}</span><em>{gewaehlt === x.schluessel ? "durchgespielt" : "durchspielen"}</em></button>
      ))}
    </div>
  );
}

//  T7 (22.12.2026) : « Eine Baustelle fällt weg » — ce qui disparaît, qui devient libre, ce qui devient couvrable ailleurs.
function BaustelleErgebnis({ r }) {
  return (
    <div className="pl-liste" data-wenn-ergebnis="baustelle">
      <div className="pl-z pl-wenn-z" data-zustand="nicht_moeglich" data-wenn-weg="">
        <span>{`${r.name}: fällt weg · ${r.weg.schichten} ${r.weg.schichten === 1 ? "Schicht" : "Schichten"} · ${r.weg.stunden}`}</span>
        <p className="pl-wenn-w">{r.weg.zeilen.map((x) => `${x.wann}: ${x.posten}`).join(" · ")}</p>
      </div>
      <div className="pl-z pl-wenn-z" data-wenn-frei="">
        <span>Dadurch frei</span>
        <p className="pl-wenn-w">{r.frei.length ? r.frei.map((x) => `${x.name} (${x.tage})`).join(" · ") : "Niemand war hier eingeplant."}</p>
      </div>
      {r.zeilen.map((x, i) => (
        <div key={i} className="pl-z pl-wenn-z" data-zustand={x.zustand} data-wenn-deckbar="">
          <span>{`${x.wo} · ${x.wann}`}</span>
          <p className="pl-wenn-w">{`${x.zustandText} · ${x.posten} · mit ${x.wer}`}</p>
        </div>
      ))}
      <p className="pl-hinweis" data-wenn-offen="">{!r.offenVorher ? "Anderswo ist in dieser Woche keine Schicht offen." : r.nochOffen.length ? `Bleibt offen: ${r.nochOffen.map((x) => `${x.wo} · ${x.wann}`).join("; ")}.` : "Alle offenen Schichten dieser Woche werden deckbar."}</p>
    </div>
  );
}

function Ergebnis({ art, r }) {
  if (!r) return null;
  if (r.fehler) return <p className="pl-satz" data-wenn-fehler="">{r.fehler}</p>;
  if (art === "baustelle") return <BaustelleErgebnis r={r} />;
  const z = r.zeilen || [];
  if (!z.length) return <p className="pl-satz" data-wenn-leer="">{art === "person" ? "Keine Schicht dieser Woche ist betroffen." : "Keine Schicht dieser Woche wird dadurch schlechter."}</p>;
  return (
    <div className="pl-liste" data-wenn-ergebnis={art}>
      {z.map((x, i) => (
        <div key={i} className="pl-z pl-wenn-z" data-zustand={x.zustand}>
          <span>{`${x.wo} · ${x.wann}`}</span>
          {art === "person"
            ? <p className="pl-wenn-w">{`${x.zustandText} · betroffene Stunden: ${x.stunden == null ? NG : x.stunden} · ${x.ersatz || `es fehlt: ${x.fehlt || NG}`}${x.umbau ? ` · ${x.umbau}` : ""}${x.fahrt ? ` · ${x.fahrt}` : ""}`}</p>
            : <p className="pl-wenn-w" aria-label={`vorher ${x.vorher}, nachher ${x.nachher}`}><s>{x.vorher}</s><i aria-hidden="true">→</i><b>{x.nachher}</b></p>}
        </div>
      ))}
    </div>
  );
}

/** `stand`/`heute` : bancs ; sinon l'état déposé par l'app et le jour de Berlin. `merk` : le choix gardé par l'hôte (relectures). */
export function WennSimulation({ stand = undefined, heute = undefined, profil = null, merk = { art: null, wahl: null }, markieren = () => {}, projekte = () => null, baustelleAn = baustelleWegAn, uebung = uebungAn }) {
  const fragen = baustelleAn() ? [...FRAGEN, ["baustelle", "Eine Baustelle fällt weg"]] : FRAGEN;   // T7 (AUS : les deux questions d'hier)
  useSyncExternalStore(appStandAbonnieren, appStandVersion, appStandVersion);
  const st = stand === undefined ? appStand() : stand;
  const tag = heute || heuteBerlin();
  const w = useMemo(() => wocheLesen(st, { heute: tag, profil }), [st, tag, profil]);
  const [art, setArt0] = useState(merk.art);
  const [wahl, setWahl0] = useState(merk.wahl);
  const setArt = (a) => { merk.art = a; merk.wahl = null; setArt0(a); setWahl0(null); };
  const setWahl = (x) => { merk.wahl = x; setWahl0(x); };
  const personen = useMemo(() => personenDerWoche(w), [w]);
  const fz = useMemo(() => fahrzeugeLesen(st), [st]);
  const baustellen = useMemo(() => baustellenDerWoche(w), [w]);   // T7
  const r = useMemo(() => {
    if (wahl == null || !w.gelesen) return null;
    try { return art === "person" ? ausfall(w, wahl) : art === "fahrzeug" ? fahrzeugWeg(st, wahl, { heute: tag }) : art === "baustelle" ? baustelleWeg(w, wahl) : null; } catch { return { fehler: "Für diese Auswahl kann die Probe nicht rechnen. Nichts wird angenommen.", zeilen: [] }; }
  }, [art, wahl, w, st, tag]);
  const marken = useMemo(() => stadtMarken(r, art, projekte()), [r, art]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { markieren(marken); }, [marken]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => markieren(null), []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pl-wenn-k" data-planspiel-wenn-sim="" data-gelesen={w.gelesen ? "1" : "0"}>
      <b>Probe auf der echten Woche</b>
      <p>{w.gelesen ? `Woche ${datum(w.von)} – ${datum(w.bis)}. Gerechnet wie in Zwilling-Steuerung › Szenarien. ${PROBE_SATZ}` : `Wochenplan: ${NG}. Ohne gelesenen Plan wird nichts durchgespielt.`}</p>
      {w.gelesen ? <>
        <div className="pl-liste" role="group" aria-label="Was wäre, wenn">
          {fragen.map(([id, t]) => <button key={id} type="button" className="pl-z" aria-pressed={art === id} data-wenn-frage={id} onClick={() => setArt(art === id ? null : id)}><span>{t}</span><em>{art === id ? "gewählt" : "auswählen"}</em></button>)}
        </div>
        {art === "person" ? (personen.length ? <Wahl label="Wer fällt aus?" eintraege={personen} gewaehlt={wahl} setze={setWahl} /> : <p className="pl-hinweis">In dieser Woche ist niemand eingeplant.</p>) : null}
        {art === "fahrzeug" ? (!fz.gelesen ? <p className="pl-hinweis">{`Fuhrpark: ${NG}.`}</p> : fz.fahrzeuge.length ? <Wahl label="Welches Fahrzeug fällt weg?" eintraege={fz.fahrzeuge} gewaehlt={wahl} setze={setWahl} /> : <p className="pl-hinweis">Im Fuhrpark ist kein Fahrzeug eingetragen.</p>) : null}
        {art === "baustelle" ? (baustellen.length ? <Wahl label="Welche Baustelle fällt weg?" eintraege={baustellen} gewaehlt={wahl} setze={setWahl} /> : <p className="pl-hinweis">In dieser Woche ist keine Baustelle mit Schicht.</p>) : null}
        <Ergebnis art={art} r={r} />
        {r && !r.fehler && Array.isArray(r.nichtGelesen) && r.nichtGelesen.length ? <p className="pl-hinweis" data-wenn-quellen="">{`Nicht gelesen: ${r.nichtGelesen.join(", ")}`}</p> : null}
        {marken ? <p className="pl-hinweis" data-wenn-stadt="">In der Stadt markiert: Einsatzleitung{art === "person" ? ", Teamleitung" : art === "baustelle" ? "" : ", Fuhrpark"}{marken.orte.some((o) => o.startsWith("bs.")) ? ", die betroffenen Projekte der Woche" : ""}.</p> : null}
        {uebung() ? <UebungMinute woche={w} personen={personenDerWoche} ausfall={ausfall} heute={tag} merk={merk} /> : null}
      </> : null}
    </div>
  );
}

/** Monte le bloc dans le conteneur que la ville a posé ; → la racine (l'hôte la démonte). */
export function montieren(el, props) {
  const wurzel = createRoot(el);
  wurzel.render(<WennSimulation {...props} />);
  return wurzel;
}
