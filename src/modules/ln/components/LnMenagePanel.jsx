// ============================================================
//  T44 · 41 P74, part ménage — L'APPELANT QUI MANQUAIT.
//
//  `menageArchivieren` (lib/dokument/menage.js) était au gel depuis le 11.11 :
//  la fonction, ses trois serrures et son banc existaient, et AUCUN écran ne
//  l'appelait. Verdict M6 (20261116T153433Z-M6-M3_ma-b-g8ar) : l'hôte est
//  LnManagementView, l'auditoire Verwaltung et master, le couloir `ln` accordé
//  pour ce lot (écran + appel + banc).
//
//  CE PANNEAU NE DÉCIDE RIEN. Il montre l'inventaire (combien de pièces nées
//  du Wochenplan n'ont jamais servi), demande une confirmation EXPLICITE, puis
//  passe la main à `menageArchivieren`, qui re-juge chaque id sur la liste du
//  moment. Archivage logique, motif obligatoire, trace au Verlauf : aucune
//  ligne n'est effacée, rien ne passe par SQL.
//
//  AUS : ce composant n'est pas monté du tout (l'hôte lit `menageSichtbar`),
//  donc rien ne s'affiche ET la liste des documents n'est même pas lue.
// ============================================================
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { menageInventar } from "../../../lib/lnZeitraum.js";
import { menageArchivieren } from "../../../lib/dokument/menage.js";

export default function LnMenagePanel({ akteur = "LN-Management", toast = null }) {
  const qc = useQueryClient();
  const [offen, setOffen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ergebnis, setErgebnis] = useState(null);
  //  La liste entière ne traverse pas l'app pour un panneau fermé (n°450).
  const dokQ = useQuery({ queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste(), enabled: offen });
  //  `undefined` = PAS ENCORE LU ; `[]` = lu et vide. Un « rien à ranger » posé
  //  sur une lecture qui n'a pas eu lieu serait un inconnu montré comme un fait.
  const dokumente = dokQ.data;
  const inv = Array.isArray(dokumente) ? menageInventar(dokumente) : null;

  const raeumen = async () => {
    if (busy || !inv || !inv.unbenutzt.ids.length) return;
    const a = await frage({
      titel: tt("Nie benutzte Vorbereitungen archivieren?"),
      text: tt("Archiviert, nicht gelöscht: die Stücke bleiben lesbar und die Spur bleibt im Verlauf.")
        + ` (${inv.unbenutzt.anzahl})`,
      gefahr: true, okLabel: tt("Archivieren"),
    });
    if (!a || a.ok === false) return;   // sans confirmation explicite, rien ne part
    setBusy(true);
    try {
      const r = await menageArchivieren({ ablage: dokumentAblage, dokumente, ids: inv.unbenutzt.ids, bestaetigt: true, von: akteur });
      setErgebnis(r);
      if (r.refus) toast && toast(tt(r.refus.text), "err");
      else {
        toast && toast(`✓ ${r.archiviert.length} ${tt("archiviert")}${r.uebersprungen.length ? ` · ${r.uebersprungen.length} ${tt("übersprungen")}` : ""}`);
        try { qc.invalidateQueries({ queryKey: DOKUMENTE_QK }); } catch { /* hors React */ }
      }
    } catch (e) { toast && toast((e && e.message) || tt("Fehlgeschlagen"), "err"); }
    finally { setBusy(false); }
  };

  return (
    <div className="geld-banner no-print reihe" data-anker="ln.menage">
      <b>🧹 {tt("Nie benutzte Vorbereitungen")}</b>
      {!offen
        ? <button type="button" className="btn-dark" data-anker="ln.menage-oeffnen" onClick={() => setOffen(true)}>{tt("Nachsehen")}</button>
        : dokQ.isLoading || !inv
          ? <span className="wchip">{tt("Wird gelesen …")}</span>
          : inv.unbenutzt.anzahl === 0
            ? <span className="okrow" data-anker="ln.menage-leer">✓ {tt("Nichts aufzuräumen.")}</span>
            : (<>
              <span className="wchip amber" data-anker="ln.menage-zahl">{inv.unbenutzt.anzahl} {tt("Stücke")}</span>
              {Object.entries(inv.je).map(([v, n]) => <small key={v} data-vorlage={v}>{v} · {n}</small>)}
              <button type="button" className="btn-dark" data-anker="ln.menage-archivieren" disabled={busy}
                onClick={raeumen}>{busy ? tt("Läuft …") : tt("Archivieren")}</button>
            </>)}
      {ergebnis && !ergebnis.refus && <small data-anker="ln.menage-ergebnis">✓ {ergebnis.archiviert.length} {tt("archiviert")}
        {ergebnis.uebersprungen.length ? ` · ${ergebnis.uebersprungen.length} ${tt("übersprungen")}` : ""}</small>}
    </div>
  );
}
