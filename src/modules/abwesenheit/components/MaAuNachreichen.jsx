// ============================================================
//  K3-FIX-MA-AU · 02-H1 (Audit 30.10.2026) — « AU nachreichen » CHEZ LE
//  MITARBEITER. Le geste vivait seulement au bureau (AbwesenheitenView,
//  `AuFehlt`) ; la même suite est ici, sur SA Krankmeldung : prepFile →
//  saveFile → la porte `abwesenheitTor.auNachreichen` (relit, juge, écrit) →
//  Verlauf + cloche « AU eingegangen » à la Verwaltung. Rien de ce qui a des
//  conséquences ne part avant que l'écriture ait tenu (n°119).
// ============================================================
import { useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import { uid } from "../../../lib/format.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { abwesenheitTor } from "../repository.js";
import { maAuOffen, ohneNetz } from "../maAu.js";
import { auditFix1208An, glockenTag } from "../../ma/auditFix1208.js";   // ma-audit-fix-1208 CONFORT 2 et 3 (clé)

export default function MaAuNachreichen({ antrag, name, setAntraege, toast, nurLesen = false }) {
  const [busy, setBusy] = useState(false);
  const laeuft = useRef(false);   // deux clics du même tick : la porte est un ref, pas un state
  if (!maAuOffen(antrag) || !setAntraege) return null;
  const nachreichen = async (datei) => {
    if (!datei || nurLesen || laeuft.current) return;
    laeuft.current = true;
    setBusy(true);
    try {
      const vorbereitet = await prepFile(datei, 1400);
      let fileId = uid();
      if (auditFix1208An()) fileId = await saveFile(fileId, vorbereitet, { einmal: true, nurIn: "state:antraege" });   // CONFORT 3 : le même contenu renvoyé (second essai après une panne) reprend son id — pas de fichier orphelin
      else await saveFile(fileId, vorbereitet);
      const tor = await abwesenheitTor.auNachreichen({
        id: antrag.id, fileId, fname: vorbereitet.name, akteur: name, schreibe: setAntraege,
      });
      if (tor.fehler) { toast && toast(tor.fehler, "warn"); return; }
      if (!tor.ok) return;   // l'écrivain a déjà dit pourquoi
      logEreignis({
        domaene: "antraege", aktion: "au_nachgereicht", akteur: name, rolle: "mitarbeiter",
        vorher: "ohne AU", nachher: "AU vorhanden",
        ref: { antragId: antrag.id, name: antrag.name, von: antrag.von, bis: antrag.bis },
        dateien: [fileId],
      }).catch((e) => console.warn("[au] Verlauf", e));
      notificationsRepository.sende({ an: "dispo:verwaltung", typ: "au_eingegangen",
        prioritaet: "info", id: "au-eingegangen:" + antrag.id,
        titel: "AU eingegangen",
        text: `${antrag.name || "—"} · ${glockenTag(antrag.von)}${antrag.bis && antrag.bis !== antrag.von ? " – " + glockenTag(antrag.bis) : ""}`,   // CONFORT 2 (clé) : « 08.12.2026 », pas l'ISO
        ziel: { view: "abwesenheiten" },
      }).catch((e) => console.warn("[au] Glocke", e));
      toast && toast("📎 AU-Bescheinigung nachgereicht");   // le toast se traduit au point de rendu unique (toastText)
    } catch (e) {
      toast && toast(ohneNetz(e)
        ? "Kein Netz — die AU wurde nicht hochgeladen. Bitte später erneut versuchen."
        : ((e && e.message) || "Datei konnte nicht gespeichert werden"), "err");
    } finally {
      laeuft.current = false;
      setBusy(false);
    }
  };
  return (
    <label className={"btn-ghost sm filebtn" + (busy || nurLesen ? " disabled" : "")} data-testid="ma-au-nachreichen"
      title={nurLesen ? undefined : tt("AU nachreichen")} onClick={(ev) => ev.stopPropagation()}>
      📎 <span>{busy ? tt("Wird hochgeladen …") : tt("AU nachreichen")}</span>
      <input type="file" accept="image/*,application/pdf" style={{ display: "none" }}
        disabled={busy || nurLesen}
        onChange={(ev) => { const d = ev.target.files && ev.target.files[0];
          ev.target.value = ""; nachreichen(d); }} />
    </label>
  );
}
