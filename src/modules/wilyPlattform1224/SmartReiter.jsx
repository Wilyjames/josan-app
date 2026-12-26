// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'ONGLET « SMART » (plan 00-STAND, lot 3 ; référence maquette-smart).
//  Une proposition en grand, le reste calme : la carte de nuit (le meilleur plan de la semaine), « Auch bereit » (trois cartes au plus),
//  deux portes (« Ein Ziel, drei Pläne », « Was wäre, wenn … »). RIEN N'EST CALCULÉ NI ÉCRIT ICI : `useSmart` (daten/smart.js) range ce que
//  les pièces de l'app ont calculé ; ouvrir une carte monte LA pièce qui existe, avec le résultat déjà lu (jamais un second calcul).
//   · « Ja, übernehmen » passe par la feuille « Übernehmen » de l'app (besterPlan/rechnen.js#besterPlanUebergeben) : elle relit, demande « Ja »
//     et garde « Rückgängig » ; sans le droit d'écrire le plan, ou si l'app ne sait pas l'inscrire : pas de bouton ;
//   · chaque zone a la clé et le droit de sa pièce ; sinon elle n'existe pas. Pas lu : « Nicht gelesen: … », jamais un 0.
//  Les props sont le contrat `ctx` (ctx.js#ctxBauen).
// ============================================================
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { QueryClientContext } from "@tanstack/react-query";
import { faul } from "../../components/FaulerBildschirm.jsx";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { einGedaechtnisAn } from "../../lib/gedaechtnisEins1224/eins.js";
import { darfSchreiben } from "../../lib/roles.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { gesteAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { stadtZeigen } from "../planspielFassung/josan/oeffnen.js";
import { EntscheidungenNeu } from "../zwillingNeu/entscheidung/tor.jsx";
import Abschnitt from "./teile/Abschnitt.jsx";
import BlickKarte from "./teile/BlickKarte.jsx";
import Tor from "./teile/Tor.jsx";
import Vorschlag from "./teile/Vorschlag.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { useSmart } from "./daten/index.js";
import { profilVon } from "./daten/quellen.js";
import { planspielDarf } from "./daten/rechtStand.js";
import { siehtPlan, SMART } from "./daten/smartStand.js";
import { stadtTuer } from "./stadtTuer.js";
import { mitVorrechnung, vorrechnen } from "../planspielFassung/josan/dossierMitgeben.js";
import { dossierMerken } from "../../lib/zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dossierAn } from "../planspielFassung/direkt/dossierSchalter.js";
import { planDossier, planZurueck } from "./daten/smartDossier.js";
import { hoeheVon, mitgebracht, zurHoehe } from "./dossierWeg.js";
import WegZurNull from "./WegZurNull.jsx";

const Angekuendigt = faul(() => import("../zwillingNeu/mein/Angekuendigt1225.jsx"), { still: true });   // zwilling:angekuendigt_1225 : ce qui part seul, « Einspruch » en un appui
const Ersatzplaene = faul(() => import("../zwillingNacht/ErsatzplaeneZeile.jsx"), { still: true });
const Geloest = faul(() => import("../../components/loesen/Geloest.jsx"), { still: true });   // « Zuletzt gelöst », wie in der Lage und in « Mein Zwilling »
const Bericht = faul(() => import("../zwillingBericht/BerichtZeile.jsx"), { still: true });
const Gelernt = faul(() => import("../gedaechtnisEins1224/Gelernt1224.jsx"));
const DreiPlaene = faul(() => import("../zielPlan1224/ZielPlanHost.jsx").then((m) => ({ default: m.ZielPlanHost })));
const Schritte = faul(() => import("../einsatzsteuerung/besterPlan/BesterPlanVorSenden.jsx").then((m) => ({ default: m.BesterPlanZeile })), { still: true });

const wahr = (f) => { try { return f() === true; } catch { return false; } };
/** Les vrais noms des plans viennent du moteur, dans la pièce ouverte ; le dessin de la porte ne dit que « Plan A, Plan B, Plan C ». */
const DREI = [{ wort: "Plan A" }, { wort: "Plan B" }, { wort: "Plan C" }];
/** Les portes de cet écran, chacune avec sa clé et son droit. « Ein Ziel, drei Pläne » : zielPlan1224 (son moteur ne se charge qu'à l'ouverture, d'où la clé en toutes lettres). */
const TORE = [
  { id: "ziel", da: () => schalterAn("zwilling:ziel_drei_plaene_1224") === true && siehtPlan(), titel: "Ein Ziel, drei Pläne", satz: "Sag, was stehen soll. Smart rechnet drei ganze Pläne, du nimmst einen.", tat: "Ziel nennen", bild: "drei", wege: DREI },
  { id: "probe", da: (profil) => planspielDarf(profil) === true, titel: "Was wäre, wenn …", satz: "Nur eine Probe im Zwilling. Am echten Plan ändert sich nichts.", tat: "Probe starten", bild: "wenn", wege: [{ wort: "jemand ausfällt?" }, { wort: "ein Fahrzeug fehlt?" }, { wort: "Plan von heute", leise: true }] },
];

/** Un nombre ne se sépare pas de son mot en fin de ligne (« 1 | Bett nötig », « 07–15 | Uhr », « 27. | Dez. ») : une espace insécable, à l'écran seulement. */
const fest = (t) => (typeof t === "string" ? t.replace(/(\d\.?) (?=\p{L})/gu, "$1\u00a0") : t);
/** L'onglet reste ouvert, ses pièces sont relues toutes les cinq minutes. Relu et pareil : rien ne se remonte (ni clignotement, ni case perdue) ; autre chose : la pièce
 *  repart de zéro. Les heures de lecture ne comptent pas. */
const inhaltVon = (x) => JSON.stringify(x, (k, v) => (k === "um" || k === "jetzt" ? undefined : v));
/** Une seule pièce ouverte à la fois, d'un seul bloc ; elle vient sous les yeux de qui l'ouvre. */
function Offen({ id, children }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollIntoView({ block: "start", behavior: "smooth" }); }, [id]);
  return <div ref={ref} className="wpl-offen" data-anker="wily.smart.offen" data-teil={id} style={{ scrollMarginTop: "9rem" }}>{children}</div>;
}

/** La carte de nuit : la proposition, sa réponse, et tous ses pas quand on les demande (la ligne de « Plan senden », avec ses cases à décocher).
 *  Ce que la personne a décoché, et la phrase qu'on lui a rendue, valent pour CETTE proposition : une autre arrive, ils ne comptent plus. */
/** Avant la ville : le dossier de la proposition, avec l'endroit où revenir. Clé éteinte, ou rien à emporter : false, et la ville s'ouvre comme avant. */
const mitgeben = (packenRef, modus) => { const d = dossierAn() && packenRef && packenRef.current ? packenRef.current(modus, hoeheVon()) : null; return d ? mitVorrechnung(dossierMerken(d, werJetzt())) : null; };   // → das Dossier für die Stadt, oder null
const VOR_RUHE_MS = 1500;
const NICHTS = Object.freeze({ aus: new Set(), satz: "" });
function Nacht({ ctx, karte, roh, auf, setAuf, onHand, packenRef, dossier }) {
  const { tt, kontext, tueren } = ctx, profil = profilVon(ctx), zu = useMemo(() => inhaltVon(karte), [karte]), [merk, setMerk] = useState(NICHTS), [laeuft, setLaeuft] = useState(false);
  // clé zwilling:dossier_1225 : ce qui était décoché avant la ville, ou dans la ville, l'est encore ; dès que la personne touche une case ici, c'est elle qui compte
  const alt = useMemo(() => { const x = dossier ? planZurueck(dossier, karte) : null; return x && { aus: x.aus, neu: x.neu, satz: x.neu ? [tt("Der Plan hat sich geändert, ich habe neu gerechnet."), x.geaendert ? tt("Deine Auswahl von vorhin gilt nicht mehr.") : ""].filter(Boolean).join(" ") : "" }; }, [dossier, karte, tt]);
  useEffect(() => { if (alt && alt.neu) dossierMerken(planDossier(karte, { hier: ctx.hier, um: karte.um, auf }), werJetzt()); }, [alt, karte]);   // eslint-disable-line react-hooks/exhaustive-deps -- einmal je neuem Plan ; nichts Besseres mehr : das alte Dossier geht zu
  const { aus, satz } = merk.zu === zu ? merk : (!merk.zu && alt) || NICHTS, setSatz = (text) => setMerk({ zu, aus, satz: text });
  const besser = karte.art === "besser", darf = besser && darfSchreiben("plan", profil, (kontext && kontext.schreibRechte) || null) === true, stadt = stadtZeigen(profil), geh = (z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false);
  const nehmen = async () => {
    const g = gesteAus(roh.V, karte.sicht, { aus, ruf: `bester-plan-${Date.now()}` });
    if (!g) { setSatz(tt("Diesen Plan kann die App nicht selbst eintragen.")); setAuf(true); return; }
    setLaeuft(true); setSatz("");
    try {
      const m = await import("../einsatzsteuerung/besterPlan/rechnen.js");
      if (await m.besterPlanUebergeben(g)) SMART.vergessen(); else setSatz(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."));   // la feuille de l'app s'ouvre ; au retour, la semaine est relue
    } catch (e) { setSatz(fehlerKlartext(e)); }
    setLaeuft(false);
  };
  const um = (id) => { const n = new Set(aus); if (n.has(id)) n.delete(id); else n.add(id); onHand(); setMerk({ zu, aus: n, satz }); }, ansehen = { label: tt(auf ? "Schließen" : "Ansehen"), zeichen: "chevron", offen: auf, onClick: () => setAuf(!auf) };
  useEffect(() => { if (packenRef) packenRef.current = (modus, scroll) => planDossier(karte, { hier: ctx.hier, aus, um: karte.um, auf, scroll, modus }); return () => { if (packenRef) packenRef.current = null; }; }, [packenRef, karte, aus, auf, ctx.hier]);
  useEffect(() => { if (!besser || !dossierAn()) return undefined; const t = setTimeout(() => { const d = planDossier(karte, { hier: ctx.hier, aus, um: karte.um }); if (d) vorrechnen(d, werJetzt()); }, VOR_RUHE_MS); return () => clearTimeout(t); }, [besser, karte, aus, ctx.hier]);   // erst wenn Smart ruhig steht
  const inStadt = () => { const d = mitgeben(packenRef, "jetzt"); return stadtTuer(ctx, d ? { dossier: d } : { haus: "wochenplan" }); };
  const neben = besser ? (stadt ? { label: tt("Im Zwilling ansehen"), onClick: inStadt } : ansehen)
    : karte.art === "ohne" ? { label: tt("Funktion im Wochenplan eintragen"), zeichen: "plan", onClick: () => geh({ view: "plan" }) }
      : karte.art === "bester" ? { label: tt("Zum Wochenplan"), zeichen: "plan", onClick: () => geh({ view: "plan" }) }
        : karte.art === "nicht" ? { label: tt("Noch einmal lesen"), zeichen: "sync", onClick: () => { SMART.nochmal(["plan"]); } } : null;
  // trois gestes au plus sur le fil ; le reste (tous les pas, ce qui est à éclaircir) tient en une ligne, à gauche avant la réponse ; elle ouvre la liste sous la carte
  const liste = karte.liste ? <button type="button" data-geste="wily-smart-liste" aria-expanded={auf} onClick={() => setAuf(!auf)}>{karte.liste}<Zeichen name="chevron" /></button> : null;
  return (
    <Vorschlag ueber={karte.ueber} um={karte.um} zahl={karte.zahl} einheit={karte.einheit} satz={karte.danach ? <>{fest(karte.satz)}<br />{fest(karte.danach)}</> : fest(karte.satz)} schritte={karte.schritte.map((s) => ({ ...s, wann: fest(s.wann), was: fest(s.was), wo: fest(s.wo) }))} klaeren={liste} laedt={karte.art === "laedt"} noch={besser ? tt("Im Plan ist noch nichts geändert.") : null} neben={neben}
      ja={darf && karte.uebernehmbar ? { label: tt("Ja, übernehmen"), onClick: nehmen, laeuft } : null}>
      {satz || (auf && besser) ? <>
        {satz ? <p role="status" data-anker="wily.smart.satz">{satz}</p> : null}
        {auf && besser ? <Schritte sicht={karte.sicht} ohne={karte.ohne} auf aus={aus} onAuf={() => setAuf(false)} onUm={um} onNehmen={nehmen} onGeste={(view) => geh({ view })} /> : null}
      </> : null}
    </Vorschlag>
  );
}

function Smart(ctx) {
  const { tt, tueren } = ctx, profil = profilVon(ctx), [auf, setAuf] = useState(null), [dossier] = useState(() => mitgebracht()), [pasAuf, setPasAuf] = useState(() => !!dossier && dossier.zurueck.filter.auf === true), packenRef = useRef(null), [zurueck, setZurueck] = useState(!!dossier), { nacht, karten, teile, laedt } = useSmart(ctx, { offen: true, halt: pasAuf && !zurueck });   // zurück aus der Stadt : erst neu lesen, auch bei offener Liste ; sobald die Person hier etwas anfasst, ändert sich nichts mehr unter ihren Fingern
  const um = (id) => setAuf((x) => (x === id ? null : id)), geh = (z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false);
  const [angek, setAngek] = useState(0), angekHuelle = useMemo(() => (x) => <Abschnitt titel={tt("Angekündigt")}>{x}</Abschnitt>, [tt]), berichtNeu = useMemo(() => () => { SMART.nochmal(["bericht"]); }, []);
  const wurzel = useRef(null), da0 = !!nacht && nacht.art !== "laedt"; useEffect(() => (dossier && da0 ? zurHoehe(wurzel.current, dossier.zurueck.scroll) : undefined), [dossier, da0]);
  const entscheid = useMemo(() => (teile.entscheidungen && teile.entscheidungen.stand === "laedt" ? { stand: "laedt" } : karten.find((k) => k.id === "entscheidungen") || null), [teile.entscheidungen, karten]);
  // ce profil n'a pas la ville sur un but (oeffnen.js#stadtZeigen) : le même cas, ici, avec ses pas à décocher ; rien n'est écrit avant « Ja »
  const hierProben = () => { if (nacht && nacht.art === "besser") { setAuf(null); setPasAuf(true); if (wurzel.current) wurzel.current.scrollIntoView({ block: "start", behavior: "smooth" }); return true; } if (karten.some((k) => k.id === "nacht" && k.stand === "gelesen")) { setAuf("nacht"); return true; } return false; };
  const mitDossier = dossierAn(), probeAuf = () => { if (!mitDossier) return stadtTuer(ctx); if (!stadtZeigen(profil) && hierProben()) return true; const d = mitgeben(packenRef, "simulation"); return stadtTuer(ctx, d ? { dossier: d } : { modus: "simulation" }); };
  const tore = TORE.filter((t) => wahr(() => t.da(profil))), gelernt = !!profil && wahr(einGedaechtnisAn);   // à chaque dessin : un droit peut arriver après l'écran (daten/rechtStand.js)
  // la pièce reçoit le résultat déjà calculé : `holen` / `lesen` sont ses propres portes (gardées stables, sinon elle relirait à chaque dessin)
  const N = teile.nacht && teile.nacht.wert, B = teile.bericht && teile.bericht.wert, holen = useMemo(() => () => Promise.resolve(N || null), [N]), lesen = useMemo(() => () => Promise.resolve(B ? B.roh : null), [B]);
  const da = auf === "gelernt" ? gelernt : auf === "ziel" ? tore.some((t) => t.id === "ziel") : karten.some((k) => k.id === auf && k.stand === "gelesen"), probe = useMemo(() => inhaltVon(N && N.probe), [N]);
  const stueck = !da ? null : auf === "nacht" ? <Ersatzplaene key={probe} holen={holen} offen /> : auf === "bericht" ? <Bericht lesen={lesen} geh={(view) => geh({ view })} offen />
    : auf === "entscheidungen" ? <EntscheidungenNeu profil={profil} goto={(view, z) => geh({ ...(z || {}), view })} /> : auf === "gelernt" ? <Gelernt profil={profil} drole={profil} /> : <DreiPlaene />;
  const leer = !nacht && !karten.length && !tore.length && !gelernt, nichts = <Abschnitt titel={tt("Smart")}><p data-anker="wily.smart.leer">{tt(laedt ? "Wird gerechnet …" : "Gerade ist kein Vorschlag offen.")}</p></Abschnitt>;
  // ce qui est annoncé a sa propre place, avec son bouton : la carte du même nom, qui ne fait que compter, s'efface devant elle
  const an = wahr(() => schalterAn("zwilling:angekuendigt_1225")) ? <Angekuendigt key={`an-${profil}`} profil={profil} onStand={setAngek} onEinspruch={berichtNeu} huelle={angekHuelle} /> : null, zeigK = angek ? karten.filter((k) => !(k.id === "bericht" && k.ueber === tt("Angekündigt"))) : karten;
  if (leer && !mitDossier) return an ? <>{angek ? null : nichts}{an}</> : nichts;
  const zuGelernt = gelernt ? { tat: tt("Das habe ich gelernt"), onTat: () => um("gelernt") } : {};
  return (
    <div ref={wurzel} data-anker="wily.smart" data-laedt={laedt ? "" : undefined} data-allein={karten.length === 1 && tore.length === 1 ? "" : undefined}>
      {nacht ? <Nacht ctx={ctx} karte={nacht} roh={teile.plan && teile.plan.wert ? teile.plan.wert.roh : null} auf={pasAuf} setAuf={setPasAuf} onHand={() => setZurueck(false)} packenRef={packenRef} dossier={dossier} /> : null}
      {mitDossier ? <WegZurNull ctx={ctx} start={dossier ? dossier.zurueck.filter.schritt || null : null} entscheidungen={entscheid} oeffne={(id) => setAuf(id)} sonst={leer ? nichts : null} /> : null}
      {mitDossier ? <Geloest /> : null}
      {an}
      {zeigK.length || gelernt ? (
        <Abschnitt titel={tt(zeigK.length ? (nacht ? "Auch bereit" : "Bereit") : "Smart")} {...zuGelernt}>
          {zeigK.length ? <div className="wpl-blick" data-anker="wily.smart.bereit" data-karten={zeigK.length}>{zeigK.map(({ id, ...k }) => <BlickKarte key={id} {...k} bild={null} offen={auf === id} onOeffnen={k.stand === "gelesen" ? () => um(id) : null} />)}</div> : null}
        </Abschnitt>
      ) : null}
      {stueck && auf !== "ziel" ? <Offen id={auf}>{stueck}</Offen> : null}
      {tore.length ? <div className="wpl-tore">{tore.map(({ id, titel, satz, tat, bild, wege }) => <Tor key={id} titel={tt(titel)} satz={tt(satz)} tat={tt(id === "ziel" && auf === "ziel" ? "Schließen" : tat)} bild={bild} wege={wege.map((w) => ({ ...w, wort: tt(w.wort) }))} onTat={id === "ziel" ? () => um("ziel") : probeAuf} />)}</div> : null}
      {stueck && auf === "ziel" ? <Offen id="ziel">{stueck}</Offen> : null}
    </div>
  );
}

/** Sans la source de données de l'app (rendu statique d'un banc), l'onglet se tait au lieu de tomber (comme Start.jsx). */
export default function SmartReiter(ctx) {
  return useContext(QueryClientContext) ? <Smart {...ctx} /> : null;
}
