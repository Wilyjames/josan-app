// ============================================================
//  PLANSPIEL · RechteOrt.jsx (C2-KONZEPT-RECHTE P1, 22.12.2026) — bâtiment « Administrator » : « Wer sieht welche Baustelle » (§16.5, §10.2).
//  Le MÊME composant que Stammdaten › Alle Rechte › Baustellen, monté dans la ville. Droit : celui qui règle les droits (roles.js) ; le
//  serveur juge encore. Clé concept:v2_baustelle_rechte_1222 (pied1221/baustellenRechte.js) ; AUS : jamais chargé.
// ============================================================
import { useState } from "react";
import { appSupabase } from "../../../../v2/kern/appTor.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js";
import { darfRechteAendern } from "../../../../../lib/roles.js";
import BaustellenJeKonto from "../../../../rechte/BaustellenJeKonto.jsx";
import { ORT_CSS, adresseHalten } from "./ortCss.js";

export function RechteOrt({ supabase = undefined, darf = darfRechteAendern((verlaufAkteur() || {}).drole), start = null }) {
  const [meldung, setMeldung] = useState(null);
  const sb = supabase === undefined ? appSupabase() : supabase;
  return (
    <section className="pli-rechte" data-planspiel-baustellen-rechte="" aria-label="Wer sieht welche Baustelle">
      <style>{ORT_CSS}</style>
      <h2>Wer sieht welche Baustelle</h2>
      {darf ? <>
        {meldung ? <p role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
        <BaustellenJeKonto supabase={sb} start={start} wort={adresseHalten} toast={(text, art) => setMeldung({ text, fehler: art === "err" })} />
      </> : <p>Das stellt ein, wer die Rechte ändern darf (Administrator).</p>}
    </section>
  );
}
