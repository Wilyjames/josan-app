// ============================================================
//  RevisionKnopf — 04.09.2026 (ronde 7).
//
//  RÈGLE POSÉE PAR PROPRIETAIRE (04.09) : toute décision tranchée reste RÉVISABLE
//  par un rôle habilité, avec un MOTIF obligatoire. Le module en compte
//  désormais sept (Anfrage, Freigabe, Lohnabzug, Prüfung, Buchung,
//  Belegverlust, Rückzahlung) et la ronde 6 en a fixé la forme :
//  bouton « ↩ … » en `btn-ghost sm`, champ de motif Pflicht, bouton d'action
//  `bst-ok` désactivé sans motif, `Abbrechen` à côté, et le message du magasin
//  rendu tel quel par le toast — jamais avalé.
//
//  Le composant ne décide RIEN : il ne s'affiche que si le porteur lui donne
//  `darf`, et le magasin refuse de toute façon sans droit, sans motif et sur
//  mois clos (leçon de S050 — « le bouton peut se cacher, le magasin doit
//  refuser »). Le sortir en composant évite la sixième copie du même bloc.
// ============================================================
import { bezug } from "../../gemeinsam/barrierefrei.js"; import { kfStand } from "../kfStand.js"; import { useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";

export default function RevisionKnopf({
  darf = false, label, titel = "", platzhalter = "", bestaetigen = null,
  tun, toast, erfolg = "", zeichen = "↩", anker, datenId,
}) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  const [busy, setBusy] = useState(false);
  if (!darf) return null;

  const los = async () => {
    if (!clean(grund)) { toast && toast(tt("Grund ist Pflicht"), "warn"); return; }
    setBusy(true);
    try {
      await tun(clean(grund));
      toast && toast(...kfStand(zeichen + " " + (erfolg || tt("Erledigt"))));
      setOffen(false); setGrund("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  if (!offen)
    return (
      <button className="btn-ghost sm" data-anker={anker} data-id={datenId} title={titel} onClick={() => setOffen(true)}>
        {zeichen} {tt(label)}
      </button>
    );

  return (
    <div className="kf-lt-form kf-revision">
      <label className="lbl" {...bezug("kfr-1").lbl}>{tt("Grund (Pflicht)")}</label>
      <textarea {...bezug("kfr-1").feld} className="inp ta" rows={2} value={grund}
        placeholder={platzhalter ? tt(platzhalter) : tt("Begründung")}
        onChange={(e) => setGrund(e.target.value)} />
      <div className="kf-lt-akt">
        <button className="bst-ok" data-anker={anker} data-id={datenId} disabled={busy || !clean(grund)}
          title={clean(grund) ? "" : tt("Grund ist Pflicht")} onClick={los}>
          {zeichen} {tt(bestaetigen || label)}
        </button>
        <button className="btn-ghost sm" disabled={busy}
          onClick={() => { setOffen(false); setGrund(""); }}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}
