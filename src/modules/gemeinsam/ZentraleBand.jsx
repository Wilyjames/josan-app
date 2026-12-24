// ============================================================
//  03.11.2026 · DIE BANDE EINER ZENTRALE — über jedem Schirm, der zu einer
//  Zentrale gehört : der Name der Zentrale, ihr Satz, und ihre Module als
//  Karten. Ein Klick = `go(view)`, derselbe Weg wie das Menü (Rechte
//  inklusive). Warum : `zentralen.js`.
//  Zweite Hand (Inhaber : « grossier … on doit se repérer ») : jedes Modul
//  trägt die Ikone, die es im Menü trägt — dasselbe Zeichen hier und dort ;
//  keine Nummer, kein Emoji. Das geöffnete Modul ist die goldene Karte.
// ============================================================
import { tt } from "../../i18n.js";
import { zentraleBand, kontoBand, EIGENER_KOPF } from "./zentralen.js"; import { useModulBand, modulBandGlieder, enteteVueAn, enteteAlleAn, ENTETE_ALLE_VIEWS } from "./enteteModell.js"; import { ressourcenStil } from "../../lib/ressourcenCss1222.jsx"; function ZentraleBandModell(p) { return ZentraleBand({ ...p, mb: useModulBand(p.view) }); } import { zwillingModulAn, ZWILLING_MODUL, useTeil, modulGlieder } from "../../lib/zwillingModul1224.js"; import { durch } from "../../lib/appRuht.js"; const ZWILLING_VUEN = ZWILLING_MODUL.glieder.map((g) => g.view); function ZentraleBandZwilling(p) { return ZentraleBand({ ...p, mb: null, teil: useTeil() }); }   // nav:zwilling_modul_1224 : la ligne aux trois onglets (AUS : rien) ; n°1055 · ui:entete_modell_1123 : sous AN (3 vues), seul ce composant s'abonne ; AUS : aucun hook, la bande d'aujourd'hui
import LinienIcon from "./LinienIcon.jsx"; import "./zentraleBand.css"; import { ueberlauf } from "./ueberlauf.js"; import { bereichZahl } from "./modulBereiche.js"; const bandGlieder = (mb) => modulBandGlieder(mb).map((g) => { const zahl = mb.zahlen ? bereichZahl(mb.bereiche, g.view, mb.zahlen, null, mb.da || (() => true)) : 0; return zahl > 0 ? { ...g, zahl } : g; });   // M9 C-3 (03.12) : `zahlen` optionnel du Ressort → pastille ; absent → les Glieder d'hier, à l'octet
import { hfTexteMelden } from "./hfTexte1214.js";   // hotfix 14.12 : « Std. », « Zwilling-Steuerung », pied du menu

// REFONTE 11.2026 (canvas v32, Szene.dc.html) : le sigle du Ressort dans la pastille de gauche,
// peint par la feuille (refonte/szene.js, attribut data-kurz) : aucun texte ajoute au DOM.
// Sans sigle (Mein Konto), l icone au trait reste.
const KURZ = Object.freeze({ kraftstoff: "KS", fuhrpark: "FP", unterkunft: "UK", fahrgemeinschaft: "FG", planung: "DI", protokoll: "PA", material: "MA", lohn: "LG", statistik: "CO", koordination: "KO", kommunikation: "KM", qualitaet: "QM", projekt: "PJ", assistenz: "AS", leistungsnachweise: "LN", system: "VS", personal: "PE", zwilling: "DZ" });

/** Ein Abschnitt von « Mein Konto » : der Abschnitt, dessen Titel so heißt. */
function zumAbschnitt(knopf, titel) {
  const schirm = knopf && knopf.closest ? knopf.closest(".konto-schirm") : null;
  const ziel = schirm && [...schirm.querySelectorAll(".sec")].find((s) => {
    const t = s.querySelector(".sec-t");
    return t && t.textContent.trim() === tt(titel);
  });
  if (ziel && ziel.scrollIntoView) ziel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Au telephone la bande defile en largeur : le module ouvert est ramene dans la bande (sa seule barre, jamais la page).
const ramenen = (el) => { let n = el && el.parentElement; if (!n || !el.isConnected) return; while (n.parentElement && n.scrollWidth <= n.clientWidth + 1 && !n.classList.contains("zentrale")) n = n.parentElement; const r = el.getBoundingClientRect(), b = n.getBoundingClientRect(); if (r.right > b.right - 12 || r.left < b.left + 12) n.scrollLeft += (r.left + r.right - b.left - b.right) / 2; };
// M3.perf-rendu (11.11) — APRÈS LA PEINTURE, PAS PENDANT LE COMMIT.
// `zeigeAktiv` est un ref callback : React l'appelle juste après avoir muté le DOM de l'écran
// qu'on vient d'ouvrir, et AVANT la première peinture. Les trois mesures qu'elle prend
// (`scrollWidth`, `clientWidth`, `getBoundingClientRect`) forcent chacune le navigateur à refaire
// la mise en page de TOUT l'écran, à l'instant où elle est la plus chère. Mesuré (boot-bank,
// CPU ×4, 10 s après le menu) : 337 ms de temps propre à l'ouverture de Stammdaten GF (2572 nœuds),
// 238 ms sur Wochenplan Dispo, 114 ms sur Lohn GF ; la sonde compte 6 lectures forcées, ~260 ms.
// Ramener le module ouvert dans la bande n'est pas urgent : rien ne le montre tant que l'écran
// n'est pas peint. Le rAF donne le frame, le setTimeout le rend APRÈS sa peinture : la mise en
// page est alors déjà faite et en cache, les trois lectures ne coûtent plus rien. À l'œil, le
// même défilement, au même endroit — rien de replié, rien de réordonné.
// Banc : __tests__/perf-rendu-1111-zentraleband-browser.test.js (un compte de frames, pas un temps).
// M9 (04.12, revue M3 int15 #3) : au premier affichage, la police (Inter) arrive APRÈS cette mesure et élargit les
// pastilles : l'onglet ouvert est ramené une seconde fois quand les polices sont prêtes. Et quand la fenêtre change de
// taille (rotation, fenêtre redimensionnée), une fois par frame : rien n'est mesuré tant que rien ne bouge. Toujours hors
// du commit, toujours dans la bande seule. React 19 : la fonction rendue par ce ref callback retire l'écoute au démontage.
const zeigeAktiv = (el) => {
  if (!el || !el.getBoundingClientRect) return undefined;
  if (typeof requestAnimationFrame !== "function") { ramenen(el); return undefined; }
  requestAnimationFrame(() => setTimeout(() => ramenen(el), 0));
  const f = typeof document !== "undefined" && document.fonts;
  if (f && f.status !== "loaded" && f.ready && typeof f.ready.then === "function") f.ready.then(() => requestAnimationFrame(() => ramenen(el)), () => {});
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
  let wartet = false;
  const groesse = () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; ramenen(el); }); };
  window.addEventListener("resize", groesse, { passive: true });
  return () => window.removeEventListener("resize", groesse);
};

// KOMM-11 (08.11) : à 320 la bande coupait « Durch… » net. Comme la palette (.xs.ovf de team.js) : l'état de
// débordement est posé sur la bande (data-ueberlauf = start | mitte | ende), le fondu se met du côté qui déborde
// (zentraleBand.css). Rien n'est posé quand tout tient (gemeinsam/ueberlauf.js).

export default function ZentraleBand({ view, nav, go, konto = null, mb = undefined, teil = null }) { hfTexteMelden(konto ? undefined : view);   // hotfix 14.12 : clé hotfix:texte_1214 (AUS : rien)
  if (mb === undefined && !konto && enteteVueAn(view)) return <ZentraleBandModell view={view} nav={nav} go={go} />;
  if (mb === undefined && !konto && ZWILLING_VUEN.includes(view) && zwillingModulAn()) return <ZentraleBandZwilling view={view} nav={nav} go={go} />;
  // 04.11.2026 : « Mein Konto » trägt seine Zentrale — die Karten sind seine Abschnitte.
  const z0 = konto ? kontoBand(konto) : (zentraleBand(view, nav) || (mb && mb.zentrale) || null); const z = z0 && teil ? { ...z0, glieder: modulGlieder(z0.glieder, teil, go, durch) } : z0 && mb ? { ...z0, glieder: [...bandGlieder(mb), ...(z0.glieder || []).filter((g) => g.view !== view)] } : z0;   // n°1055 : sous AN, les Bereiche annoncés par l'écran deviennent les pastilles (modèle Personal)
  if (!z) return null;
  return (
    <section className="zentrale no-print" ref={ueberlauf} data-anker={`zentrale.${z.id}`} aria-label={tt(z.titel)} data-kompakt={!mb && EIGENER_KOPF.includes(view) && !(ENTETE_ALLE_VIEWS.includes(view) && enteteAlleAn()) ? "ja" : undefined} data-einzeln={!mb && z.glieder.length === 1 && tt(z.glieder[0].label) === tt(z.titel) ? "" : undefined}>
      {konto ? null : ressourcenStil(view)}<div className="zentrale-kopf">
        <span className="zentrale-ic" aria-hidden="true" data-kurz={KURZ[z.id]}><LinienIcon name={z.linie} size={24} /></span>
        <div className="zentrale-text">
          <span className="zentrale-ueber">{tt("Ressort")} · {z.glieder.length} {tt(z.wort || "Module")}</span>
          <h2 className="zentrale-titel">{tt(z.titel)}</h2>
          <p className="zentrale-satz">{tt(z.satz)}</p>
        </div>
      </div>
      <nav className="zentrale-glieder" ref={ueberlauf} aria-label={tt("Module des Ressorts")}>
        {z.glieder.map((g) => (
          <button key={g.schluessel || g.view} type="button" className={"zentrale-glied" + (g.an ? " an" : "")} aria-current={g.an ? "page" : undefined} ref={g.an ? zeigeAktiv : undefined} title={g.unter ? tt(g.unter) : undefined}
            data-anker={`zentrale.${z.id}.${g.schluessel || g.view}`} onClick={(ev) => { if (konto) { zumAbschnitt(ev.currentTarget, g.titel); return; } if (g.waehle) { g.waehle(); return; } if (!g.an && typeof go === "function") go(g.view); }}>
            <span className="zentrale-glied-ic" aria-hidden="true">{g.ikone || (g.linie ? <LinienIcon name={g.linie} size={18} /> : null)}</span>
            <span className="zentrale-glied-text">
              <b className="zentrale-glied-t">{tt(g.label)}</b>
              <span className="zentrale-glied-u">{tt(g.unter)}</span>
            </span>
            {g.zahl > 0 && <span className="seg-badge" aria-label={`${g.zahl} ${tt("offen")}`} title={`${g.zahl} ${tt("offen")}`}>{g.zahl}</span>}
          </button>))}
      </nav>
      {z.team && (
        // KOMM 08.11 (Proprietaire) : « Team » remplace Showroom et Mitteilungen (Anträge garde sa carte) —
        // leurs écrans s'ouvrent ici, comme onglets de Team ; même `go`, mêmes droits (seuls les écrans du menu).
        <nav className="zentrale-team" data-anker={`zentrale.${z.id}.team`} aria-label={tt("Team")}>
          {z.team.map((t) => (
            <button key={t.view} type="button" className={"zentrale-team-reiter" + (t.an ? " an" : "")} aria-current={t.an ? "page" : undefined}
              data-anker={`zentrale.${z.id}.team.${t.view}`} onClick={() => { if (!t.an && typeof go === "function") go(t.view); }}>
              {tt(t.label)}
            </button>))}
        </nav>)}
    </section>);
}
