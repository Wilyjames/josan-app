// C2-INTERIEURS-2 · 21.12.2026 — la scène du banc du chemin affiché (innen-angezeigt-1221*.test.jsx) : clés de la prod, lectures
// injectées, le vrai moteur de la ville et la vraie vue. Données inventées et neutres.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { innenQuellen } from "../innen.js";
import { innenMotorBauen } from "../innenMotor.jsx";
import { ansichtFuer } from "../innenAnsichten.js";
import { universModell } from "../../lesen/innen/ansicht/univers/universModell.js";
import { UniversSeite } from "../../lesen/innen/ansicht/univers/UniversAnsicht.jsx";
import { wocheKw51 } from "../../lesen/innen/__tests__/_domaenen-hilfe.js";

export const PROD_AN = [
  "concept:planspiel_innen_univers_1220", "fix:planspiel_innen_nur_bild_1220",
  ...["ansicht", "antraege", "baustelle", "berichte", "fahrgemeinschaft", "finanzen", "fuhrpark", "kommunikation", "kraftstoff", "material", "mitarbeiter",
    "profile", "qm", "quellen", "signale", "unterkunft", "verwaltung", "wochenplan", "zwilling"].map((d) => `planspiel:innen_${d}_1218`),
  // les 8 clés 1220 AN en prod (COORD2 16:19Z) et les lectures 1220 des intérieurs
  "fix:innen_real_1220", "fix:planspiel_innen_signale_1220", "fix:planspiel_innen_meldungen_1220", "fix:planspiel_innen_sperren_1220",
  "fix:planspiel_innen_bau_material_1220", "fix:planspiel_innen_ma_ln_1220", "fix:planspiel_innen_liens_kasten_1220", "fix:planspiel_innen_ablauf_oeffnen_1220",
  "fix:planspiel_innen_quellen_1220", "fix:planspiel_innen_listen_1220", "fix:planspiel_innen_listen_quellen_1220", "fix:planspiel_innen_listen_baustelle_1220",
  "fix:planspiel_innen_objektquellen_1220", "fix:planspiel_innen_bau_ln_1220", "fix:planspiel_innen_bau_tagesberichte_1220", "fix:planspiel_innen_form_1220",
];
const HEUTE = "2026-12-16";

export async function szene(extra = []) {
  const AN = new Set([...PROD_AN, ...extra]);
  const an = (k) => AN.has(k);
  schalterLeserSetzen(() => Object.fromEntries([...AN].map((k) => [k, "an"])));
  const W = wocheKw51(); W[0].blocks[0].mat = [{ tag: 0, artikelId: "art1", name: "Testkabel", menge: 3, einheit: "m" }];
  const quellen = innenQuellen({ karte: {}, schalter: {}, dossiers: { ketten: [] }, leitstand: { weeks: W, projekte: [] } },
    { stammdatenMitarbeiter: [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }], baustellenNamen: ["BS Nord"], an });
  Object.assign(quellen, {
    sperren: [{ maId: "m1", datum: "2026-12-15" }], ln: [{ ma: "m1", datum: "2026-12-14", status: "eingereicht" }],
    meldungen: [{ id: "n1", typ: "tankbeleg_eingereicht", created_at: "2026-12-16T08:00:00Z", an: "ma:m1" }, { id: "n2", typ: "ln_fehlt", created_at: "2026-12-16T08:00:00Z", an: "ma:m1" },
      { id: "n3", typ: "material_nicht_bereit", created_at: "2026-12-16T08:00:00Z", ziel: { baustelleKey: "BS Nord" } }],
    einweisungen: [{ id: "e1", maId: "m1", baustelle: quellen.baustellen[0].id, datum: "2026-12-14", erledigt: false }],
  });
  const motor = innenMotorBauen({ app: { _innenQ: quellen, baustellen: null }, profil: "chefin", heute: HEUTE, ansichtLaden: ansichtFuer, an });
  const zeigen = async (domaene, ziel = null) => {
    const r = await motor.lesen({ domaene, ziel });
    const A = await ansichtFuer(domaene);
    const html = renderToStaticMarkup(<A innen={r.modell} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: domaene }]} onZiel={() => {}} onZurueck={() => {}} nacht thema="dunkel" alle={[]} onAlle={() => {}} />);
    return { r, m: r.modell, html, text: html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") };
  };
  const fiche = (m, domaene, pred) => {
    const U = universModell(m, { domaene, alle: true });
    const item = U.gruppen.flatMap((g) => g.alle).find(pred);
    if (!item) return null;
    return renderToStaticMarkup(<UniversSeite modell={U} innen={m} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: domaene }]} onZiel={() => {}} onZurueck={() => {}} nacht thema="dunkel" aktionen={null}
      ablaufZiel={(id) => `ablauf:${id}`} nurBild wahl={{ art: "objekt", item }} onWahl={() => {}} ficheZu={() => {}} />);
  };
  return { quellen, zeigen, fiche };
}

