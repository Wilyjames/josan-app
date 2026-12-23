// PLANSPIEL 1222 · ville-passation (K5) — l'ascenseur du bâtiment d'un profil : un seul étage à la fois, rien n'est empilé.
import { useState } from "react";
import PassationFiche from "./Fiche.jsx";
import Haus from "./Haus.jsx";
import Schranken from "./Schranken.jsx";
import Nachweis from "./Nachweis.jsx";
import Wirkung from "./Wirkung.jsx";
import { fuerProfil } from "./modell.js";

/** Les bâtiments où une décision sur une Schicht se suit jusqu'au bout. */
const MIT_WIRKUNG = new Set(["chefin", "teamleiter", "einsatzleiter", "projektmanager", "lnb"]);

/** `m` = la passation ; `w` = { dossiers, schranken, tafel, regler } (null = pas encore calculé). */
export default function Stockwerke({ m, w, profil, ich, name, springen, zeigen, geaendert, notizAn, notizNeu, fachLaden = null, wirkung = null, start = null }) {
  const [wahl, setWahl] = useState(start);
  if (!m || !w) return null;
  const pass = fuerProfil(m, profil).length > 0 || (ich === profil && notizAn), eng = w.dossiers ? w.dossiers.filter((d) => d.eng).length : 0;
  const E = [pass ? ["uebergabe", "Übergabe", null] : null, ["dossiers", "Dossiers", w.dossiers ? w.dossiers.length : null, eng], ["schranken", "Was Josan darf", null], ["nachweis", "Getan oder geschafft", null], wirkung && MIT_WIRKUNG.has(profil) ? ["wirkung", "Was hat es gebracht", null] : null].filter(Boolean);
  const hier = E.some((e) => e[0] === wahl) ? wahl : E[0][0];
  return (
    <section className="vp" aria-label="Stockwerke dieses Hauses" data-vp-stock={hier}>
      <div className="vp-lift" role="tablist" aria-label="Stockwerk wählen">{E.map(([k, t, n, warn]) => <button type="button" role="tab" key={k} aria-selected={k === hier} data-vp-etage={k} data-eng={warn ? "" : undefined} onClick={() => setWahl(k)}>{t}{n ? ` ${n}` : ""}</button>)}</div>
      {hier === "uebergabe" ? <PassationFiche m={m} profil={profil} ich={ich} name={name} springen={springen} notizAn={notizAn} notizNeu={notizNeu} innen />
        : hier === "dossiers" ? <><h3>Ein Ergebnis, ein Verantwortlicher</h3><Haus key={profil} dossiers={w.dossiers} profil={profil} ich={ich} regler={w.regler} vertritt={w.vertritt} name={name} springen={springen} zeigen={zeigen} geaendert={geaendert} /></>
        : hier === "schranken" ? <><h3>Was Josan hier allein darf</h3><Schranken key={profil} schranken={w.schranken} /></>
        : hier === "wirkung" ? <><h3>Von der Vorhersage bis zum Euro</h3><Wirkung key={profil} {...wirkung} /></>
        : <><h3>Getan ist nicht geschafft</h3><Nachweis key={profil} tafel={w.tafel} profil={profil} fachLaden={fachLaden} /></>}
    </section>
  );
}
