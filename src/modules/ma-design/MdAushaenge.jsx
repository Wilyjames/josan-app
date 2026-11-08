// « Aushänge zu bestätigen » — maquette aush() ; données : les mêmes que
// MappeAushaenge (anschlaege/logic.js#aushaengeZuBestaetigen). La confirmation
// elle-même vit au Schwarzes Brett, où la ligne mène.
import { createContext, useContext } from "react";
import * as RQ from "@tanstack/react-query";
import { tt } from "../../i18n.js";
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK } from "../anschlaege/repository.js";
import { aushaengeZuBestaetigen } from "../anschlaege/logic.js";
import { Ic } from "./icons.jsx";
import { w } from "./worte.js";

export function MdAushaengeListe({ offen = null, onGehZu = null }) {
  if (!Array.isArray(offen) || !offen.length) return null;
  return (
    <section className="md-card" data-anker="sakra-mappe-aushaenge">
      <div className="md-sec-h"><h3>{w("Aushänge zu bestätigen")}</h3><small data-anker="sakra-mappe-aushaenge-anzahl">{offen.length}</small></div>
      <div className="md-rows">{offen.map((a) => (
        <button type="button" key={a.id} className="md-row" data-anker="sakra-mappe-aushang" data-aushang={a.id} data-grund={a.grund}
          title={tt("Im Schwarzen Brett lesen und bestätigen")}
          onClick={() => onGehZu && onGehZu({ tab: "chat" })}>
          <span className="md-ri"><Ic n="mega" /></span>
          <span className="md-tx"><b>{a.titel || tt("Aushang")}</b>
            <small>{w(a.grund === "geaendert" ? "geändert seit deiner Bestätigung" : "noch nicht bestätigt")}</small></span>
          <span className="md-cnt md-u">{w("Lesen")}</span><Ic n="chev" c="i chev" />
        </button>))}</div>
    </section>);
}

function Gelesen({ leser, onGehZu }) {
  const storeQ = RQ.useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list() });
  const lesQ = RQ.useQuery({ queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen() });
  const offen = aushaengeZuBestaetigen(storeQ.isSuccess ? storeQ.data : null, lesQ.isSuccess ? (lesQ.data || {}) : null, leser);
  return <MdAushaengeListe offen={offen} onGehZu={onGehZu} />;
}

const LEER = createContext(undefined);
const kontext = (() => { try { return RQ.QueryClientContext || LEER; } catch { return LEER; } })();

export function MdAushaenge({ leser = null, onGehZu = null }) {
  const qc = useContext(kontext);
  if (!qc || !leser || !(leser.id || leser.name)) return null;
  return <Gelesen leser={leser} onGehZu={onGehZu} />;
}
