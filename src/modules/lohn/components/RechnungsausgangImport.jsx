// G1 (Proprietaire 09.11.2026) : « Lohn/Büro importe le Rechnungsausgang chaque mois ».
// Le bloc du module Lohn ; la logique vit dans ../rechnungsausgangImport.js.
import { oderLuecke, QUELLE } from "../../../lib/planUngelesen.js"; import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { darfImportieren, registerEinlesen } from "../rechnungsausgangImport.js";

export default function RechnungsausgangImport({ drole, rechnreg, setRechnreg, data, toast }) {
  const [laeuft, setLaeuft] = useState(false);
  if (!setRechnreg || !darfImportieren(drole)) return null;
  const stand = rechnreg && rechnreg.stand ? new Date(rechnreg.stand).toLocaleDateString("de-DE") : null;
  const anzahl = ((rechnreg && rechnreg.rows) || []).length;
  const waehlen = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    if (!f) return;
    setLaeuft(true);
    const rd = new FileReader();
    rd.onload = async (ev) => { try {   // 11.11 · revue lohn2 I-1 : un import qui lève se dit et rouvre le champ
      const excel = await import("../../../lib/excel.js");
      const r = await registerEinlesen({ buffer: ev.target.result, altReg: rechnreg, data, frageFn: frage, excel });
      if (r.status === "ok" && (await setRechnreg(r.reg)) === false) return;   // 23.12 : refusé → l'erreur est déjà dite, jamais « Register geladen » à côté
      for (const [text, art] of r.meldungen) if (toast) toast(tt(text), art === "ok" ? undefined : art);
    } catch (err) { console.warn("[rechnungsausgang]", err); if (toast) toast(tt("Register-Fehler: Datei nicht lesbar"), "err"); } finally { setLaeuft(false); }
    };
    rd.onerror = () => { setLaeuft(false); if (toast) toast(tt("Register-Fehler: Datei nicht lesbar"), "err"); };
    rd.readAsArrayBuffer(f);
  };
  return (
    <section className="sec" data-anker="lohn-rechnungsausgang">
      <div className="sec-b">
        <div className="b">{tt("Rechnungsausgang — monatlicher Import")}</div>
        <div className="fns">{stand ? `${tt("Stand")} ${stand} · ${anzahl} ${tt("Rechnungen")}` : tt(oderLuecke("Noch kein Rechnungsausgang geladen.", QUELLE.rechnungen))}</div>
        <label className="btn-dark filebtn" style={{ maxWidth: 360 }} aria-busy={laeuft ? "true" : "false"}>
          <span>{laeuft ? tt("Wird gelesen …") : tt("Rechnungsausgang (.xlsx) wählen")}</span>
          <input type="file" accept=".xlsx" style={{ display: "none" }} onChange={waehlen} disabled={laeuft} />
        </label>
      </div>
    </section>
  );
}
