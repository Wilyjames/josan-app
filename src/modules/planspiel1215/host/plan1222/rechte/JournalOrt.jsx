// ============================================================
//  PLANSPIEL · JournalOrt.jsx (C2-KONZEPT-RECHTE P2, 22.12.2026) — bâtiment « Verwaltung » : « Wer hat was geöffnet » (§16.5).
//  Le MÊME composant que sous le Verlauf. Droit : sonder.vollzugriff (le serveur juge encore). Les libellés des écrans viennent du
//  catalogue des droits, les noms des Stammdaten déjà lues. Clé concept:v2_lesejournal_1222 (pied1221/lesejournal.js) ; AUS : jamais chargé.
// ============================================================
import { useMemo, useState } from "react";
import { appSupabase } from "../../../../v2/kern/appTor.js";
import { appStand } from "../../../../v2/anschluss/appStand.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js";
import { hatRecht } from "../../../../../lib/rechte.js";
import { rechteKatalog } from "../../../../../lib/rechteKatalog.js";
import Lesejournal1222 from "../../../../verlauf/components/Lesejournal1222.jsx";
import { ORT_CSS, adresseHalten } from "./ortCss.js";

const navAusKatalog = () => { try { return [["", rechteKatalog().filter((k) => k.art === "ansicht").map((k) => [k.recht.slice(8), String(k.label).replace(/^Menü: /, "")])]]; } catch { return null; } };

export function JournalOrt({ supabase = undefined, darf = hatRecht("sonder.vollzugriff", (verlaufAkteur() || {}).drole || ""), start = null, mitarbeiter = undefined }) {
  const [meldung, setMeldung] = useState(null);
  const nav = useMemo(() => navAusKatalog(), []);
  const st = mitarbeiter === undefined ? appStand() : null, ma = mitarbeiter === undefined ? (st && st.sd && st.sd.mitarbeiter) || null : mitarbeiter;
  return (
    <section className="pli-rechte" data-planspiel-lesejournal="" aria-label="Wer hat was geöffnet">
      <style>{ORT_CSS}</style>
      <h2>Wer hat was geöffnet</h2>
      {darf ? <>
        {meldung ? <p role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
        <Lesejournal1222 supabase={supabase === undefined ? appSupabase() : supabase} nav={nav} mitarbeiter={ma} darf start={start} wort={adresseHalten} toast={(text, art) => setMeldung({ text, fehler: art === "err" })} />
      </> : <p>Das Lesejournal liest die Geschäftsführung und der Administrator.</p>}
    </section>
  );
}
