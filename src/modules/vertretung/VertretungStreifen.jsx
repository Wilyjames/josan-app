// C2-EINSTELLEN K3 (23.12.2026, rollen:vertretung_menue_1223) — « Heute in Vertretung für … », avec le chemin vers les écrans et le retour.
import { tt } from "../../i18n.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import "./vertretungStreifen.css";

export default function VertretungStreifen({ vertretung = [], drole, eigenes, onWechsel }) {
  if (!vertretung.length || typeof onWechsel !== "function") return null;
  const name = (p) => tt(DROLE_LABEL[p] || p);
  const drin = vertretung.find((v) => v.profil === drole);
  return (
    <div className="vt-streifen no-print" role="status" data-anker="schale-vertretung">
      <span>{tt("Heute in Vertretung für")} <b>{(drin ? [drin] : vertretung).map((v) => name(v.profil)).join(", ")}</b>{drin ? ` · ${tt("bis")} ${drin.bis.split("-").reverse().join(".")}` : ""}</span>
      {drin
        ? <button type="button" className="btn-ghost sm" onClick={() => onWechsel(eigenes)}>{tt("Zurück zu")} {name(eigenes)}</button>
        : vertretung.map((v) => <button key={v.profil} type="button" className="btn-ghost sm" onClick={() => onWechsel(v.profil)}>{tt("Öffnen")}: {name(v.profil)}</button>)}
    </div>
  );
}
