// ============================================================
//  S5-LAGE · 23.12.2026 — la Kette der Stunde pendant que le reste se lit (leitstand/zuerst1223.js ; clé josan:zwilling_eins_1223).
//  Étapes 1 à 3 : les nombres de l'écran (même calcul, leitstandRechnen, mêmes pastilles). Étapes 4 à 7 et tuiles : « wird geladen »,
//  à la place exacte où elles viendront. Ni Engpass ni Soll : ils se jugent sur la chaîne entière.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { ketteGemessen } from "../../../lib/hotfixChiffresLage1215.js";
import { Teil, Kennzahl } from "../premium/leitstandBausteine.jsx";
import { Zp, ZpKette } from "../premium/Teile.jsx";
import { std } from "../premium/zahlen.js";
import { zeitraumHotfix } from "../../../lib/hotfixAnzeige1214.js";
import { ZUERST_GLIEDER } from "../leitstand/zuerst1223.js";
import { TelefonListe, GanzeWoche } from "./KetteKlar.jsx";
import { KETTE_KOPF_CSS, dGlieder } from "./KetteKopf.jsx";
import { leitstandRechnen } from "./modell.js";

const LIEST = "wird geladen";
const KACHELN = ["Fehlende Stunden diese Woche", "Hier hängt es gerade", "Was die Arbeit blockiert", "Sonderfälle mit Handlungsbedarf"];   // les quatre tuiles de kachelWorte, leur place gardée
// Les pastilles ne s'ouvrent pas encore : la place du bouton (premium/stil.js, .zp-glied>button) et les deux lignes de la légende sont gardées, rien ne saute.
const CSS = `.zkk[data-zuerst] .zp-glied{padding-top:.375rem;padding-bottom:.5rem}.zkk[data-zuerst] .zp-glied::before{top:1.3125rem}.zkk[data-zuerst] .zp-glied:not([data-stand=ungemessen]) .zp-glied-wert{font-size:var(--fs-md);font-weight:800;color:var(--tinte)}.zkk[data-zuerst] .zp-kette-legende{min-height:2.7em}@container zp (max-width:35rem){.zkk[data-zuerst] .zp-glied::before{top:1.1875rem}}`;
/** Les sept pastilles : les trois lues, les quatre en route. null : rien de sûr à montrer d'avance (période vide, plan tombé). PUR. */
export function kettenAnfang({ weeks, projekte, stand }, heute, zeitraum = "woche") {
  const r = leitstandRechnen({ weeks, projekte, stand, lnState: null, istState: null, wahr: null, soll: null, historie: null, fristen: null, quellen: {} }, [], heute, zeitraum);
  if (!r || r.leer || !ketteGemessen(r.kette)) return null;
  const gl = r.kette.glieder; if (!gl.slice(0, ZUERST_GLIEDER).every((g) => g.gemessen)) return null;
  return { ganz: r.ganz, glieder: dGlieder({ glieder: gl, engpass: null }).map((g) => (g.nr <= ZUERST_GLIEDER ? { ...g, onClick: undefined, wert: g.gross }
    : { id: g.id, nr: g.nr, name: g.name, stand: "ungemessen", gross: tt(LIEST), wert: tt(LIEST), wort: true, fuss: "", aria: `${g.nr}. ${g.name}: ${tt(LIEST)}` })) };
}

export function KetteZuerst({ da, heute, zeitraumStart = "woche", sonst = null }) {
  const k = useMemo(() => kettenAnfang(da, heute, zeitraumHotfix(zeitraumStart, heute)), [da, heute, zeitraumStart]);
  if (!k) return sonst;
  return (<>
    <section className="zpl-karte zkk" aria-label={tt("Die sieben Glieder")} aria-busy="true" data-anker="zwilling.leitstand.kette" data-kopf="" data-zuerst="">
      <style>{KETTE_KOPF_CSS + CSS}</style>
      <Teil auge="Kette der Stunde" titel={tt("Jede beauftragte Stunde bis in die Bilanz")} />
      <GanzeWoche ganz={k.ganz} fmt={(h) => std(h)} />
      <Zp anker="zwilling.leitstand.kette.frise">
        <ZpKette label={tt("Die sieben Glieder")} glieder={k.glieder.map((g) => (g.nr > 1 && g.nr <= ZUERST_GLIEDER ? g : { ...g, fuss: "" }))} legende={tt("Der Rest der Kette wird geladen.")} />
        <TelefonListe glieder={k.glieder} />
      </Zp>
    </section>
    <ul className="zpl-zahlen" aria-label={tt("Zustand")} data-zuerst="kacheln">{KACHELN.map((t) => <Kennzahl key={t} label={t} wert="…" fuss={tt(LIEST)} />)}</ul>
  </>);
}
