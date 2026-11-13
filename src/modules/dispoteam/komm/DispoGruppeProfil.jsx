// ============================================================
//  09.11.2026 · KOMM-12 — « Ganzes Team » (le groupe Dispo) : son NOM, sa DESCRIPTION
//  et sa PHOTO DE PROFIL, depuis Team. Ordre de Proprietaire, relayé par A : « on doit pouvoir
//  mettre les photos de profil de groupe … changer le nom des groupes ».
//
//  Les groupes de Team ont déjà leur fenêtre (TeamGruppen.jsx · GruppeBearbeiten) : elle
//  gère aussi les MEMBRES, que le groupe Dispo n'a pas — sa composition EST le rôle
//  disposition. D'où cette fenêtre-ci, plus courte, sur le même gabarit (.modal-bg > .modal)
//  et les mêmes pièces (compressImage, bildGueltig).
//
//  DROITS : elle ne s'ouvre que si le serveur a dit darf_verwalten (dispo_gruppe_lesen,
//  migration 20261109100000) — c'est-à-dire sonder.betriebsregeln. Tant que la migration
//  n'est pas posée, le serveur ne rend pas 'gruppe', darfVerwalten est faux, et rien de
//  tout ceci n'apparaît : l'écran reste celui d'avant.
// ============================================================
import { useState } from "react";
import BildZuschnitt from "../../gemeinsam/BildZuschnitt.jsx";   // KOMM-12 : recadrer avant de poser, fond blanc (plus de noir)
import { bildGueltig } from "../../chat/gruppen.js";
import { tt } from "../../../i18n.js";

export default function DispoGruppeProfil({ profil, onSpeichern, onZu, toast = null }) {
  const [name, setName] = useState(profil.name || "");
  const [text, setText] = useState(profil.beschreibung || "");
  const [bild, setBild] = useState(profil.bild || null);
  const [bildSetzen, setBildSetzen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const n = name.trim();

  const [zuschnitt, setZuschnitt] = useState(null);   // le fichier choisi, en cours de recadrage
  const waehlen = (f) => { if (f) setZuschnitt(f); };
  const zugeschnitten = (d) => {
    setZuschnitt(null);
    if (!bildGueltig(d)) { if (toast) toast(tt("Bitte ein Foto (PNG, JPEG oder WebP) wählen."), "warn"); return; }
    setBild(d); setBildSetzen(true);
  };

  const speichern = async () => {
    if (!n || laeuft) return;
    setLaeuft(true);
    try { await onSpeichern({ name: n, beschreibung: text.trim(), bild: bildSetzen ? bild : null, bildSetzen }); onZu(); }
    catch (e) { if (toast) toast((e && e.message) || tt("Nicht gespeichert"), "err"); }
    finally { setLaeuft(false); }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onZu()}>
      <div className="modal tg-fenster tg-form" role="dialog" aria-modal="true" aria-label={tt("Gruppe verwalten")} data-anker="team.dispogruppe.fenster">
        <div className="modal-h"><b className="tg-fenster-t">{tt("Gruppe verwalten")}</b>
          <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={onZu}>×</button></div>

        <label className="lbl" htmlFor="dg-name">{tt("Name")}</label>
        <input id="dg-name" className="inp" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} data-anker="team.dispogruppe.name" />

        <label className="lbl" htmlFor="dg-text">{tt("Beschreibung")}</label>
        <input id="dg-text" className="inp" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} data-anker="team.dispogruppe.beschreibung" />

        <span className="lbl">{tt("Gruppenbild")}</span>
        <div className="tg-bild-zeile">
          {bild ? <span className="av grp km-av-foto" style={{ backgroundImage: "url(" + bild + ")", backgroundSize: "cover", backgroundPosition: "center", backgroundColor: "var(--flaeche)" }} role="img" aria-label={tt("Gruppenbild")} />
            : <span className="av grp" aria-hidden="true" />}
          <label className="tg-knopf tg-datei">{tt("Gruppenbild wählen")}
            <input type="file" accept="image/png,image/jpeg,image/webp" data-anker="team.dispogruppe.bild"
              onChange={(e) => { waehlen(e.target.files && e.target.files[0]); e.target.value = ""; }} /></label>
          {bild && <button type="button" className="linkbtn" onClick={() => { setBild(null); setBildSetzen(true); }} data-anker="team.dispogruppe.bild.weg">{tt("Bild entfernen")}</button>}
        </div>

        {zuschnitt && <BildZuschnitt datei={zuschnitt} tt={tt} onFertig={zugeschnitten}
          onAbbrechen={(m) => { setZuschnitt(null); if (m && toast) toast(m, "err"); }} />}
        <div className="m-actions">
          <button type="button" className="btn-ghost" onClick={onZu}>{tt("Abbrechen")}</button>
          <button type="button" className="btn-prim" disabled={!n || laeuft} title={!n ? tt("Zuerst einen Gruppennamen eingeben") : undefined}
            onClick={speichern} data-anker="team.dispogruppe.speichern">{tt("Speichern")}</button>
        </div>
      </div>
    </div>
  );
}
