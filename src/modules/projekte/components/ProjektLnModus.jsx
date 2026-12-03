// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — le réglage LN d'un projet, dans le détail du projet (ProjekteBereich).
//  Rendu SEULEMENT sous la clé client ln:projekt_buero_1203 (lnProjektBueroAn) : l'appelant le garde ; AUS =
//  l'écran d'aujourd'hui, à l'octet (banc of1-projekt-ln-modus-schirm).
//  Écrit par la porte existante du projet (projekteRepository.aendern, via `setzen` = sollSetzen de l'écran) :
//    ln_modus                  null (Standard) | 'infrago_buero'
//    unterschrift_vor_freigabe null (= ja, coché) | false
//  NULL = le comportement d'aujourd'hui. Seule la Leitung (sonder.vollzugriff, `darf`) écrit ; le serveur le
//  juge aussi (garde trg_18d de 20261203000700 sur state:projekte). Aucune donnée de projet n'est posée ici.
// ============================================================
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { LN_MODUS_INFRAGO_BUERO, unterschriftVorFreigabe } from "../../ln/projektBuero.js";

export default function ProjektLnModus({ projekt, darf, setzen }) {
  const modus = projekt && projekt.ln_modus === LN_MODUS_INFRAGO_BUERO ? LN_MODUS_INFRAGO_BUERO : "";
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🧾")}</span><span className="sec-t">{tt("LEISTUNGSNACHWEIS — LN-MODUS")}</span></div>
      <div className="sec-b">
        <div className="fgrid no-print">
          <label>{tt("LN-Modus")}
            <select className="inp" value={modus} disabled={!darf}
              onChange={(e) => setzen({ ln_modus: e.target.value === LN_MODUS_INFRAGO_BUERO ? LN_MODUS_INFRAGO_BUERO : null })}>
              <option value="">{tt("Standard")}</option>
              <option value={LN_MODUS_INFRAGO_BUERO}>{tt("Infrago Büro (Offenbach)")}</option>
            </select></label>
          <label className="f2">
            <input type="checkbox" checked={unterschriftVorFreigabe(projekt)} disabled={!darf}
              onChange={(e) => setzen({ unterschrift_vor_freigabe: e.target.checked ? null : false })} />{" "}
            {tt("Unterschrift vor Freigabe erforderlich")}</label>
        </div>
        {!darf && <p className="fns">{tt("Nur die Leitung stellt den LN-Modus ein.")}</p>}
      </div>
    </section>
  );
}
