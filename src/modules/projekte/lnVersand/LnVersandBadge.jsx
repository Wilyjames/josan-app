// ============================================================
//  OF-2 (M12, 03.12) — LE BADGE D'ÉTAT D'ENVOI d'un LN (composant neuf, clé ln:mail_ms_1203 ; AUS = rien rendu).
//  « nach Freigabe » · « geplant » · « versendet · wartet auf Unterschrift Bauüberwacher » · « vollständig » · « Fehler ».
//  Lecture seule (RLS : sonder.ln_mail_senden). Posé dans DokumentAnsicht (accord M9 04.12), LN seuls (istVersandLn) :
//    <LnVersandBadge dok={dok} freigegeben={istFreigegeben(dok)} />
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { lnMailAn } from "./lnVersandDaten.js";
import { lnVersandStatus, istVersandLn } from "./lnVersandStatus.js";

const KLASSE = { geplant: "lnv-neutral", versendet: "lnv-warn", vollstaendig: "lnv-ok", fehler: "lnv-err", offen: "lnv-neutral" };
const STIL = { display: "inline-flex", alignItems: "center", minHeight: 28, padding: "2px 10px", borderRadius: 999, border: "1px solid currentColor", fontSize: "var(--fs-sm)", fontWeight: 700 };

export default function LnVersandBadge({ dok, freigegeben = false }) {
  const an = lnMailAn() && istVersandLn(dok);
  const [zeilen, setZeilen] = useState(null);
  const id = dok && dok.id;
  const tabRunde = useTabellenRunde(/^ln_mail_eingang$|^leistungsnachweise$/); useEffect(() => {
    if (!an || !id) return undefined;
    let lebt = true;
    (async () => {
      try {
        const { supabase } = await import("../../../supabase.js");
        const [v, e] = await Promise.all([
          supabase.from("ln_mail_versand_ln").select("version,ln_mail_versand(status,gesendet_am)").eq("dok_id", id),
          supabase.from("ln_mail_eingang").select("status").eq("dok_id", id),
        ]);
        if (lebt) setZeilen({ versand: v.data || [], eingang: e.data || [] });
      } catch { if (lebt) setZeilen({ versand: [], eingang: [] }); }
    })();
    return () => { lebt = false; };
  }, [an, id, tabRunde]);
  if (!an || !id || !zeilen) return null;
  const s = lnVersandStatus({ version: Number(dok.version) || 1, freigegeben, ...zeilen });
  return <span className={`lnv-chip ${KLASSE[s.art] || ""}`} style={STIL} data-anker="ln.versand-badge" title={tt(s.text)}>{tt(s.text)}</span>;
}
