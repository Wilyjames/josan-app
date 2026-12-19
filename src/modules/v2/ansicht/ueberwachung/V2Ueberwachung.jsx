// ============================================================
//  V2 · ÜBERWACHUNG · V2Ueberwachung.jsx (plan 1217, V2-TERRAIN LOT R8, concept 13.3 et 14.7) — par Bereich : ce qui « läuft am
//  Server » et ce qui ne tourne « nur mit offenem Browser » ; la dernière publication d'un navigateur ; « nicht mehr gemeldet »
//  compté à part de « geschlossen ». LECTURE seule (zwilling_ueberwachung_stand, Geschäftsführung) ; rien n'est écrit ni envoyé.
//  Clé concept:v2_ueberwachung_1218 : `ueberwachungDazu(el)` rend `el` LUI-MÊME quand elle est AUS (aucune lecture).
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { ueberwachungAn, ueberwachungDatumAn } from "./schalter.js"; import { anzeigeDatum } from "../../zeit/anzeigeDatum.js"; import { ueberwachungNamenAn, jobName, ohneJobIds } from "./namen1219.js";   // I163d : fix:v2_ueberwachung_datum_1219 (AUS : dates comme avant) ; HOTFIX 19.12 : fix:v2_ueberwachung_namen_1219 (AUS : noms bruts comme avant)
import { ueberwachungBild, standLesen } from "./modell.js";
import { ueberwachungServerAnsichtAn, SERVER_JOBS_1219 } from "./server1219.js"; import { V2UeberwachungLuecken } from "./V2UeberwachungLuecken.jsx";   // K-R8 (C3, 19.12) : concept:v2_ueberwachung_server_ansicht_1219 (AUS : rien de plus)

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
const online = () => (typeof navigator === "undefined" || navigator.onLine !== false);

export function UeberwachungAnsicht({ roh, laedt = false, onNeu = null, luecken = null }) {
  const b = useMemo(() => ueberwachungBild(roh && !roh.fehler ? roh : null, ueberwachungDatumAn() ? anzeigeDatum : null, ueberwachungServerAnsichtAn() ? SERVER_JOBS_1219 : null), [roh]);   // K-R8 : AUS → null, le registre d'hier   // I163d : AUS → null, les dates comme avant
  const fehler = roh && roh.fehler ? roh.text : null;
  return (
    <section className="v2e" aria-label={tt("Überwachung ohne offenen Browser")} data-anker="v2.ueberwachung" data-gelesen={b.gelesen ? "ja" : "nein"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Selbstständigkeit · Überwachung")}{b.stand ? ` · ${tt("Stand")} ${b.stand}` : ""}</p>
        <h2>{tt("Was läuft ohne offenen Browser?")}</h2>
        <p className="v2e-kopie" role="note" data-v2u-band="">{tt(laedt ? "Wird gelesen …" : fehler || b.band)}</p>
        <p data-v2u-faelle=""><b>{tt("Befunde")}:</b> {tt(b.faelleText)}</p>
        <p className="v2e-leise">{tt(b.nichtMehrGemeldetSatz)}</p>
        {onNeu ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-geste="v2-ueberwachung-neu" onClick={onNeu} disabled={laedt}>{tt("Neu lesen")}</button></div> : null}
      </div>
      {luecken}
      {b.bereiche.map((x) => (
        <details key={x.bereich} className="v2e-karte" data-bereich={x.bereich}>
          <summary><b>{tt(x.bereich)}</b> · {x.server.length} {tt("am Server")}{x.browser.length ? <> · <b>{x.browser.length} {tt("nur mit offenem Browser")}</b></> : null}</summary>
          <div className="v2e-stapel">
            {x.browser.map((p) => (
              <div key={p.id} className="v2e-ergebnis" data-ton="warn" data-laeuft="browser" data-produzent={p.id}>
                <p><b>{tt(p.text)}</b> · {tt(p.laeuft)}</p>
                {p.zuletzt ? <p className="v2e-leise">{tt("Letzte Meldung")}: {tt(p.zuletzt)}</p> : null}
                {p.hinweis ? <p className="v2e-leise">{tt(ueberwachungNamenAn() ? ohneJobIds(p.hinweis) : p.hinweis)}</p> : null}
              </div>
            ))}
            {x.server.map((s) => (
              <div key={s.name} className="v2e-vgl-zeile" data-laeuft="server" data-job={s.name} data-zustand={s.zustand}>
                <span>{ueberwachungNamenAn() ? jobName(s.name) : s.name}</span>
                <span>{s.zustand === "nicht gelesen" ? <span className="v2e-ng">{tt("nicht gelesen")}</span> : tt(ueberwachungNamenAn() ? ohneJobIds(s.zustand) : s.zustand)}{s.zuletzt ? ` · ${tt("zuletzt")} ${s.zuletzt}` : ""}{s.status ? ` · ${tt(s.status)}` : ""}</span>
              </div>
            ))}
          </div>
        </details>
      ))}
      <p className="v2e-leise">{tt("Bereich nach dem Namen des Server-Jobs. Ob ein Job wirklich läuft, sagt nur seine letzte Ausführung.")}</p>
    </section>
  );
}

/** `rpc` : bancs (sinon le client serveur de l'app, chargé au premier appel). Hors ligne : rien n'est lu, l'écran le dit. */
export function V2Ueberwachung({ rpc = null } = {}) {
  const [roh, setRoh] = useState(null);
  const [laedt, setLaedt] = useState(false);
  const lesen = useCallback(async () => {
    if (!online()) { setRoh({ fehler: true, code: "offline", text: "Offline: nicht gelesen." }); return; }
    setLaedt(true);
    setRoh(await standLesen(rpc || echtesRpc));
    setLaedt(false);
  }, [rpc]);
  useEffect(() => { lesen(); }, [lesen]);
  return <UeberwachungAnsicht roh={roh} laedt={laedt} onNeu={lesen} luecken={ueberwachungServerAnsichtAn() ? <V2UeberwachungLuecken rpc={rpc || echtesRpc} /> : null} />;
}

/** Le relais de l'onglet Autonomie : clé AUS → `el` lui-même ; AN → la surveillance sous la Selbstständigkeit. */
export function ueberwachungDazu(el) {
  if (!ueberwachungAn() || el == null) return el;   // Selbstständigkeit AUS : rien du tout
  return <>{el}<V2Ueberwachung /></>;
}
