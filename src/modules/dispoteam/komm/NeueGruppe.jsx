// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ — « Neue Gruppe » dans Team (Dispo) : un nom, les membres qu'on coche
//  (la Dispo d'abord), « Erstellen » — le groupe s'ouvre aussitôt. Comme dans une messagerie.
//  HOTFIX 10.11 (le propriétaire) : le rond du haut choisit la photo du groupe (recadrage), posée juste après la création.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic } from "./kommTeile.jsx";
import { avatarFarbe, initialen } from "./kommAnsicht.js";
import { GRUPPE_NAME_MAX, bildGueltig } from "../../chat/gruppen.js";
import BildZuschnitt from "../../gemeinsam/BildZuschnitt.jsx";   // HOTFIX 10.11 : la photo du groupe dès sa création (recadrée, fond blanc)
import { gruppeKandidaten, neueGruppeFehler } from "./neueGruppe.js";

export default function NeueGruppe({ kandidatenLaden, onAnlegen, onZurueck, nurLesen = false }) {
  const [liste, setListe] = useState(null);
  const [name, setName] = useState("");
  const [q, setQ] = useState("");
  const [wahl, setWahl] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const [bild, setBild] = useState(null); const [zuschnitt, setZuschnitt] = useState(null);
  useEffect(() => { let weg = false; kandidatenLaden().then((r) => { if (!weg) setListe(Array.isArray(r) ? r : []); }, () => { if (!weg) setListe([]); }); return () => { weg = true; }; }, [kandidatenLaden]);
  const { dispo, andere } = gruppeKandidaten(liste, q);
  const umschalten = (id) => setWahl((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const erstellen = async () => {
    const ids = [...wahl]; const f = neueGruppeFehler(name, ids);
    if (f) { setFehler(tt(f)); return; }
    setBusy(true); setFehler("");
    try { await onAnlegen(name.trim(), ids, bild); } catch (e) { setFehler(tt((e && e.code === "42501") ? "Keine Berechtigung" : "Gruppe nicht erstellt")); } finally { setBusy(false); }
  };
  const zeile = (k) => (
    <label key={k.id} className="row km-ng-zeile" data-anker={"team.neue-gruppe.kandidat." + k.id}>
      <span className="av" style={{ "--ab": avatarFarbe(k.id) }}>{initialen(k.name)}</span>
      <span className="body"><span className="l"><span className="nm">{k.name}</span></span><span className="l"><span className="pv">{tt(k.seite === "dispo" ? "Disposition" : "Mitarbeiter")}</span></span></span>
      <input type="checkbox" className="km-ng-haken" checked={wahl.has(k.id)} onChange={() => umschalten(k.id)} aria-label={k.name} disabled={nurLesen} />
    </label>);
  return <>
    <div className="lh sub"><button type="button" className="ib" aria-label={tt("Zurück")} onClick={onZurueck}><Ic n="back" /></button><h1>{tt("Neue Gruppe")}</h1></div>
    <section className="km-ng" data-anker="team.neue-gruppe" aria-label={tt("Neue Gruppe")}>
      <div className="km-ng-kopf">
        <label className={"av km-ng-bild" + (bild ? " km-av-foto" : "")} style={bild ? { backgroundImage: "url(" + bild + ")" } : undefined} title={tt("Gruppenbild wählen")} data-anker="team.neue-gruppe.bild">
          {!bild && <Ic n="cam" />}<input type="file" hidden accept="image/png,image/jpeg,image/webp" aria-label={tt("Gruppenbild wählen")} disabled={nurLesen}
            onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) setZuschnitt(f); }} /></label>
        {zuschnitt && <BildZuschnitt datei={zuschnitt} tt={tt} onFertig={(d) => { setZuschnitt(null); if (bildGueltig(d)) setBild(d); else setFehler(tt("Bitte ein Foto (PNG, JPEG oder WebP) wählen.")); }} onAbbrechen={(m) => { setZuschnitt(null); if (m) setFehler(m); }} />}
        <input className="km-ng-name" placeholder={tt("Gruppenname")} aria-label={tt("Gruppenname")} maxLength={GRUPPE_NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} disabled={nurLesen} data-anker="team.neue-gruppe.name" />
      </div>
      <label className="search"><Ic n="search" /><input placeholder={tt("Suchen")} aria-label={tt("Mitglieder suchen")} value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <div className="km-ng-zahl" aria-live="polite">{wahl.size + " " + tt(wahl.size === 1 ? "Mitglied gewählt" : "Mitglieder gewählt")}</div>
      <div className="list km-ng-liste">
        {liste === null && <div className="empty-l">{tt("Wird geladen …")}</div>}
        {dispo.length > 0 && <div className="km-seite" role="heading" aria-level={3}>{tt("Disposition")}</div>}
        {dispo.map(zeile)}
        {andere.length > 0 && <div className="km-seite" role="heading" aria-level={3}>{tt("Mitarbeiter")}</div>}
        {andere.map(zeile)}
        {liste !== null && !dispo.length && !andere.length && <div className="empty-l">{tt("Keine Kontakte")}</div>}
      </div>
      {fehler && <div className="km-ng-fehler" role="alert">{fehler}</div>}
      <button type="button" className="km-ng-los" onClick={erstellen} disabled={busy || nurLesen} title={nurLesen ? tt("In der Ansicht nur lesen") : busy ? tt("Wird gespeichert …") : ""} data-anker="team.neue-gruppe.erstellen"><Ic n="check" />{tt("Erstellen")}</button>
    </section>
  </>;
}
