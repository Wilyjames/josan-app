// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — le réglage LN d'un projet, dans le détail du projet (ProjekteBereich).
//  Rendu SEULEMENT sous la clé client ln:projekt_buero_1203 (lnProjektBueroAn) : l'appelant le garde ; AUS =
//  l'écran d'aujourd'hui, à l'octet (banc of1-projekt-ln-modus-schirm).
//  Écrit par la porte existante du projet (projekteRepository.aendern, via `setzen` = sollSetzen de l'écran) :
//    ln_modus                  null (Standard) | 'infrago_buero'
//    unterschrift_vor_freigabe null (= ja, coché) | false
//  NULL = le comportement d'aujourd'hui. Seule la Leitung (sonder.vollzugriff, `darf`) écrit ; le serveur le
//  juge aussi (garde trg_18d de 20261203000700 sur state:projekte). Aucune donnée de projet n'est posée ici.
//  M9 (03.12) OF-1, numéro de LN : pour un projet Büro seulement, la lettre `ln_buchstabe` (A–Z, unique parmi les
//  projets Büro ; garde trg_18e de 20261203004300). Proposée et préremplie (Mühlberg/Frankfurt F, Kaiserlei K,
//  Ledermuseum L, Marktplatz M), jamais imposée : rien n'est écrit sans « Buchstabe speichern ». L'écran appelant
//  (ProjekteBereich) n'est pas touché : la liste des projets vient du cache PROJEKTE_QK.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { lnAuditFixAn } from "../../ln/auditFix1208.js";   // M3 AUDIT C20/C21
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de <select> natif (M9, 04.12)
import { LN_MODUS_INFRAGO_BUERO, unterschriftVorFreigabe } from "../../ln/projektBuero.js";
import { LN_BUCHSTABE_FELD, buchstabeVorschlag, buchstabeGueltig } from "../../ln/lnNummer.js";
import { queryClient } from "../../../data/queryClient.js";
import { PROJEKTE_QK } from "../repository.js";

/** La liste des projets pour l'unicité de la lettre : la prop si donnée, sinon le cache de l'écran Projekte
 *  (PROJEKTE_QK, le même queryClient que l'app) — l'écran appelant reste intact. Le serveur juge de toute façon (23505). */
function projekteListe(projekte) {
  if (Array.isArray(projekte)) return projekte;
  try { const d = queryClient.getQueryData(PROJEKTE_QK); return (d && Array.isArray(d.projekte)) ? d.projekte : []; } catch { return []; }
}

/** La lettre du numéro de LN (« F » → F-2026-0001). État local : le brouillon et le motif d'un refus. */
export function ProjektLnBuchstabe({ projekt, projekte, darf, setzen }) {
  const gespeichert = projekt && typeof projekt[LN_BUCHSTABE_FELD] === "string" ? projekt[LN_BUCHSTABE_FELD] : "";
  const vorschlag = buchstabeVorschlag(projekt);
  const [entwurf, setEntwurf] = useState(gespeichert || vorschlag);
  const [fehler, setFehler] = useState("");
  // M3 AUDIT C20 (clé ln:audit_fix_1208) : AN, la lettre ENREGISTRÉE (rechargée, posée ailleurs, refusée par le serveur)
  // revient dans le champ tant que personne n'y tape — le brouillon initial ne suivait jamais la donnée.
  const getippt = useRef(false);
  useEffect(() => { if (lnAuditFixAn() && !getippt.current) setEntwurf(gespeichert || vorschlag); }, [gespeichert, vorschlag]);
  const speichern = async () => {
    const b = entwurf.trim().toUpperCase();
    const g = buchstabeGueltig(b, projekteListe(projekte), projekt.id);
    if (!g.ok) { setFehler(g.grund === "doppelt" ? tt("Dieser Buchstabe gehört schon einem anderen Büro-Projekt.") : tt("Ein Großbuchstabe A–Z.")); return; }
    setFehler("");
    if (!lnAuditFixAn()) { setzen({ [LN_BUCHSTABE_FELD]: b || null }); return; }
    // M3 AUDIT C21 (clé ln:audit_fix_1208) : AN, l'écriture est ATTENDUE et son refus (doublon jugé au serveur, 23505 ;
    // droit ; réseau) se dit sous le champ, au lieu d'un silence.
    try {
      const r = await setzen({ [LN_BUCHSTABE_FELD]: b || null });
      if (r === false) return;   // refusé : le motif est déjà dit, l'essai reste dans le champ (P1, 24.12)
      if (r && r.refus) { setFehler(tt(String(r.refus.text || r.refus.code || "Nicht gespeichert."))); return; }
      getippt.current = false;
    } catch (e) {
      const t = String((e && e.message) || e);
      setFehler(/23505|unique|doppel/i.test(t) ? tt("Dieser Buchstabe gehört schon einem anderen Büro-Projekt.") : `${tt("Nicht gespeichert")}: ${t}`);
    }
  };
  return (
    <div className="no-print pj-ln-buchst">{/* M12 hotfix 04.12 : libellé .lbl au-dessus, champ 44 px, bouton sur la ligne de base */}
      <label className="pj-ln-feld" htmlFor={"pj-ln-buchstabe-" + projekt.id}><span className="lbl">{tt("LN-Buchstabe (Nummer z. B. F-2026-0001)")}</span></label>
      <div className="pj-ln-zeile"><input id={"pj-ln-buchstabe-" + projekt.id} className="inp" value={entwurf} maxLength={1} disabled={!darf} aria-label={tt("LN-Buchstabe")}
          style={{ width: "3.5em", textAlign: "center" }}
          onChange={(e) => { getippt.current = true; setEntwurf(String(e.target.value || "").toUpperCase().slice(0, 1)); setFehler(""); }} />
      {darf && <><button type="button" className="btn-ghost sm" disabled={(entwurf || "") === gespeichert} title={(entwurf || "") === gespeichert ? tt("Keine Änderung zu speichern") : undefined} onClick={speichern}>{tt("Buchstabe speichern")}</button></>}</div>
      {!gespeichert && <p className="pa2-hinweis" data-testid="ln-buchstabe-fehlt">{tt("Buchstabe fehlt noch: ohne ihn bekommt kein Leistungsnachweis dieses Projekts eine Nummer.")}</p>}
      {!gespeichert && vorschlag && <p className="pa2-hinweis">{tt("Vorschlag")}: {vorschlag} — {tt("noch nicht gespeichert.")}</p>}
      {fehler && <p className="pa2-hinweis" role="alert">{fehler}</p>}
    </div>
  );
}

export default function ProjektLnModus({ projekt, projekte, darf, setzen }) {
  const modus = projekt && projekt.ln_modus === LN_MODUS_INFRAGO_BUERO ? LN_MODUS_INFRAGO_BUERO : "";
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🧾")}</span><span className="sec-t">{tt("LEISTUNGSNACHWEIS — LN-MODUS")}</span></div>
      <div className="sec-b">
        <div className="pj-ln-form no-print">{/* M12 hotfix 04.12 : champ de largeur normale ; case SUR la ligne de son libellé */}
          <label className="pj-ln-feld"><span className="lbl">{tt("LN-Modus")}</span>
            <JosanWahl className="inp" value={modus} disabled={!darf}
              onChange={(e) => setzen({ ln_modus: e.target.value === LN_MODUS_INFRAGO_BUERO ? LN_MODUS_INFRAGO_BUERO : null })}>
              <option value="">{tt("Standard")}</option>
              <option value={LN_MODUS_INFRAGO_BUERO}>{tt("Infrago Büro (Offenbach)")}</option>
            </JosanWahl></label>
          <label className="pj-check">
            <input type="checkbox" checked={unterschriftVorFreigabe(projekt)} disabled={!darf}
              onChange={(e) => setzen({ unterschrift_vor_freigabe: e.target.checked ? null : false })} />
            <span>{tt("Unterschrift vor Freigabe erforderlich")}</span></label>
        </div>
        {modus === LN_MODUS_INFRAGO_BUERO && <ProjektLnBuchstabe key={projekt.id} projekt={projekt} projekte={projekte} darf={darf} setzen={setzen} />}
        {!darf && <p className="pa2-hinweis">{tt("Nur die Leitung stellt den LN-Modus ein.")}</p>}
      </div>
    </section>
  );
}
