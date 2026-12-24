// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LA NAVIGATION MA DE LA PALETTE (coord/uebergabe
//  · maquettes/palette, ordre de Proprietaire) : un seul module, deux formes.
//   · < 1024 px : la barre du bas `.mx-tabbar` (fixe, safe-area : maquette-tabbar.css) ;
//   · ≥ 1024 px : le menu de gauche `.mx-side` (logo JOSAN, 6 onglets, profil),
//     décision de A / Proprietaire du 08.11 (INTEGRATION.md).
//  Une seule forme est montée à la fois : les pastilles (hooks et abonnements)
//  ne tournent jamais en double. Elles viennent de l'appelant (`pastille(id, klasse)`) ; leur classe passe
//  aussi par PastilleKlasseKontext (les Pastille de TabBadges la lisent) :
//  le module ne sait rien des données, il ne fait que les placer.
//  Classes : seulement celles de la palette (mx-*), sous .maapp (feuille de A1).
// ============================================================
import { hfTexteMa } from "../gemeinsam/hfTexte1214.js";
import { useState } from "react";
import { tt } from "../../i18n.js";
import { MaTabIcon } from "./MaTabIcon.jsx";
import { MA_NAV_TABS, pastilleKlasse, profilKuerzel, useMaNavBreit } from "./maNavLogik.js";
import { PastilleKlasseKontext } from "./pastilleKontext.js";
import { kopfMenuOeffnen } from "../ma-design/kopfMenu.js";
import { grosszielAttr } from "./navGrossziel.js";   /* T44 P58 (b) : la cible tactile des sept boutons, sous `ma:nav_grossziel` (AUS) — ne change ni le nombre ni l'ordre */
import LinienLogo from "../../components/LinienLogo.jsx";   // 08.11 2c (Proprietaire) : le logo au trait blanc et or, « JOSAN COCKPIT », comme la barre de l'admin

export default function MaNav({ tab, setTab, pastille = () => null, name = "", rolle = "", onProfil = null, breit: breitVorgabe = null }) {
  hfTexteMa();   // « 37:30 Std. », jamais « h » (hotfix:texte_1214)
  const breitMedia = useMaNavBreit();
  const breit = breitVorgabe == null ? breitMedia : !!breitVorgabe;
  // 09.11 HOTFIX (Proprietaire) : dans Team, le menu se retire ; après un clic dans le menu, il RESTE retiré même sous la souris,
  // jusqu'à ce que la souris le quitte (sinon il restait ouvert par-dessus la liste juste après « Team »). 11.11 : ou que le FOCUS arrive sur un de ses boutons (Tab) — sans souris il ne revenait jamais ; Entrée (clic du clavier, detail 0) ne le retient pas.
  const [ruhig, setRuhig] = useState(false);
  const knopf = (id, l, seitlich) => (
    <button key={id} type="button" aria-current={tab === id ? "page" : undefined}
      data-anker={"ma-tab-" + id} onClick={(e) => { if (!e || e.detail !== 0) setRuhig(true); if (setTab) setTab(id); }}>
      <MaTabIcon id={id} />{seitlich ? tt(l) : <span>{tt(l)}</span>}<PastilleKlasseKontext.Provider value={pastilleKlasse(id)}>{pastille(id, pastilleKlasse(id))}</PastilleKlasseKontext.Provider>
    </button>
  );
  if (breit) {
    return (
      <aside className="mx-side" data-anker="ma-tabbar" data-grossziel={grosszielAttr()} data-ruhig={ruhig ? "" : undefined} onMouseLeave={() => setRuhig(false)} onFocus={() => setRuhig(false)}>
        <div className="mx-brand"><LinienLogo farbe="weissgold" breite={96} mitSchrift style={{ gap: 4 }} /></div>
        <nav>{MA_NAV_TABS.map(([id, l]) => knopf(id, l, true))}</nav>
        <button type="button" className="mx-me" data-anker="ma-tab-profil" aria-current={tab === "profil" ? "page" : undefined}
          onClick={() => (kopfMenuOeffnen() || (onProfil ? onProfil() : setTab && setTab("profil")))}>
          <span className="mx-av">{profilKuerzel(name)}</span>
          <span><b>{name}</b><small>{tt("Profil")}{rolle ? " · " + rolle : ""}</small></span>
        </button>
      </aside>
    );
  }
  return <nav className="mx-tabbar" data-anker="ma-tabbar" data-grossziel={grosszielAttr()}>{MA_NAV_TABS.map(([id, l]) => knopf(id, l, false))}</nav>;
}
