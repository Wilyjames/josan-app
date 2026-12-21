// T51 W4 · F7 (M1, 12.11 ; audit ba-13 ; SPEC §7.2) — la Handlung en couleur (JETZT / nachfassen rouge, Prognose ocre,
// beobachten bleu) et un bouton d'action par ligne, fourni par l'hôte (`onAktion`), seulement avec le droit.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TrackerAlarm from "../components/TrackerAlarm.jsx";
import { bau, pos, HEUTE } from "./_t51w4.js";

const daten = (ctx) => ({ reg: ctx.reg, zuordnung: ctx.zuordnung, nachtraege: ctx.nachtraege });
// Le composant n'a aucun hook : l'appeler rend l'arbre d'éléments ; on y cherche les boutons et on clique.
const finde = (el, pred, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => finde(x, pred, out)); return out; }
  if (typeof el.type === "function") return finde(el.type(el.props), pred, out);
  if (el.props && pred(el.props)) out.push(el);
  if (el.props) finde(el.props.children, pred, out);
  return out;
};
const { projekt, ctx } = bau({ positionen: [pos("01"), pos("02"), pos("03")], lns: [{ mengen: { "01": 80, "02": 80, "03": 62 }, datum: "2026-03-01" }],
  nachtraege: [{ id: "n", ref: "lv:los_A", status: "eingereicht", positionen: [{ nr: "02", menge: 1 }] }] });

describe("T51 W4 · F7 Handlung en couleur, action par ligne", () => {
  it("couleurs : JETZT rouge ; Prognose ocre ; beobachten bleu ; « – » sans pastille", () => {
    const h = renderToStaticMarkup(<TrackerAlarm projekt={projekt} daten={daten(ctx)} heute={HEUTE} an />);
    expect(h).toContain('<span class="kf-chip rot">➜ NT jetzt beantragen</span>');
    expect(h).toContain('<span class="kf-chip orange">Prognose: NT einplanen</span>');
    const b = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 60 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
    expect(renderToStaticMarkup(<TrackerAlarm projekt={b.projekt} daten={daten(b.ctx)} heute={HEUTE} an />)).toContain('<span class="kf-chip blau">beobachten</span>');
  });
  it("sans onAktion, ou sans le droit : aucun bouton", () => {
    expect(renderToStaticMarkup(<TrackerAlarm projekt={projekt} daten={daten(ctx)} heute={HEUTE} an darf />)).not.toContain("tracker-alarm-aktion");
    expect(renderToStaticMarkup(<TrackerAlarm projekt={projekt} daten={daten(ctx)} heute={HEUTE} an onAktion={() => {}} />)).not.toContain("tracker-alarm-aktion");
  });
  it("avec onAktion et le droit : « NT beantragen » sur JETZT, « Nachträge öffnen » sur nachfassen ; le clic dit le Los et la position", () => {
    const rufe = [];
    const baum = TrackerAlarm({ projekt, daten: daten(ctx), heute: HEUTE, an: true, darf: true, onAktion: (a) => rufe.push(a) });
    const knoepfe = finde(baum, (p) => p["data-testid"] === "tracker-alarm-aktion");
    expect(knoepfe.map((k) => k.props["data-art"])).toEqual(["beantragen", "nachfassen"]);   // 01 et 02 à 20 % (02 a un NT en cours) ; 03 en Prognose : pas de bouton
    knoepfe.forEach((k) => k.props.onClick());
    expect(rufe).toEqual([{ art: "beantragen", losId: "los_A", nr: "01" }, { art: "nachfassen", losId: "los_A", nr: "02" }]);
  });
});
