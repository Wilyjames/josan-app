// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — CE QUE L'ÉCRAN A À DIRE, dans la fenêtre « Wily » (Lade.jsx ; référence fein-modulwily).
//  UNE chose en grand, au filet d'or : le meilleur plan quand on est sur sa semaine, sinon la première phrase de l'écran. Les autres : « Auch hier », une ligne
//  et un bouton par chose. Le reste ne se montre qu'à la demande : toucher une ligne, ou « Warum? », ouvre ce qu'on en sait et les gestes plus rares
//  (« Öffnen », « Später », « Dossier öffnen », ce que Wily peut demander à quelqu'un). Rien de tout cela n'est neuf : ce sont les phrases, les causes et les gestes
//  du tiroir d'hier (smart/components/JosanTiroir.jsx).
//  AUCUN CALCUL À NOUS : les phrases viennent de la coque, le plan de « Smart » (daten/smartStand.js#usePlanHier : déjà là, ou demandé une fois à l'ouverture). Un geste sans porte n'est pas dessiné.
// ============================================================
import { useState } from "react";
import VorschlagMarke from "../gemeinsam/VorschlagMarke1226.jsx"; import { tt } from "../../i18n.js";
import { useLoest } from "../../components/loesen/useLoest.js";
import { faul } from "../../components/FaulerBildschirm.jsx";
import { anzeigeTag } from "../../lib/dates.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { dimension } from "../../lib/smart/dimensionen.js";
import { gesteAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { dossierAn } from "../planspielFassung/direkt/dossierSchalter.js";
import { SCHIRM } from "../planspielFassung/direkt/gesten/tabelle.js";
import JosanTat from "../smart/components/JosanTat.jsx";
import { BandWarumKette } from "../smart/components/WarumErstes.jsx";
import { warumErstesAn } from "../smart/warumErstes.js";
import { ZnEntscheidet } from "../zwillingNeu/kern/Karten.jsx";
import ZwillingStimme from "../zwillingRegler/etape5/ZwillingStimme.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { ladeBild, planBild, planOrt, wertVon } from "./daten/lade.js";
import { planVon, profilVon, zeitVon } from "./daten/quellen.js";
import { SMART, usePlanHier } from "./daten/smartStand.js";

/** « Ein Dossier » (zwilling:dossier_1225) : le cas que la personne a ouvert dans Smart ou dans la ville. Clé éteinte : jamais chargé. */
const DossierKarte = faul(() => import("./dossier/DossierKarte.jsx"), { still: true });

/** « 07–15 Uhr » reste d'un seul tenant. */
const fest = (t) => String(t).replace(/(\d)\s?–\s?(\d)/g, "$1\u2060–\u2060$2").replace(/(\d) (?=(?:Uhr|Std\.|km)(?!\p{L}))/gu, "$1\u00a0");
/** Deux colonnes : à gauche ce dont il s'agit, à droite le reste ; trop long, le reste passe dessous. */
const Fakten = ({ zeilen }) => (zeilen.length ? <ul className="wpl-lade-fakten">{zeilen.map(([a, b], i) => <li key={`${i}|${a}`}><b>{fest(a)}</b>{b ? <span>{fest(b)}</span> : null}</li>)}</ul> : null);

/** Ce qu'on sait d'une chose, et les gestes qui n'ont pas leur bouton au-dessus. */
function Mehr({ z, lage = null, fragen, onGehZu, onSpaeter, onDossier }) {
  const { satz: s, auftrag } = z, d = dimension(s.dimension), kette = warumErstesAn();
  const taten = [
    lage && lage.echt && auftrag && z.knopf && z.knopf.satz ? ["wily.lade.auftrag", z.knopf.wort, () => fragen(z.knopf.satz)] : null,   // der Zwilling löst es mit seinem Knopf : der Auftrag an Wily bleibt der andere Weg
    (auftrag || (lage && lage.echt && z.knopf)) && onGehZu && s.aktion && s.aktion.view ? ["josan-erledigen", "Öffnen", () => onGehZu(s.aktion, s)] : null,   // le grand bouton est un ordre à Wily : l'endroit reste à un clic
    onSpaeter ? ["josan-spaeter", "Später", () => onSpaeter(s)] : null,
    onDossier ? ["josan-dossier", "Dossier öffnen", () => onDossier(s)] : null,
  ].filter(Boolean);
  return (
    <div className="wpl-lade-mehr" data-anker="josan-warum-text">
      {kette ? <BandWarumKette s={s} /> : s.ursache ? <p>{tt(s.ursache)}</p> : null}
      {s.warumDu ? <p>{tt(s.warumDu)}</p> : null}
      {s.verantwortlichLabel ? <p>{tt("Verantwortlich")}: {tt(s.verantwortlichLabel)}</p> : null}
      {s.frist && !(kette && /^\d{4}-\d{2}-\d{2}/.test(s.frist)) ? <p>{tt("Frist")}: {anzeigeTag(s.frist)}</p> : null}
      {s.abschluss ? <p>{tt("Abgeschlossen, wenn")}: {tt(s.abschluss)}</p> : null}
      {d ? <p data-leise="">{tt(d.wort)}: {tt(d.satz)}</p> : null}
      {s.eintrag && !auftrag ? <JosanTat e={s.eintrag} klasse="wpl-lade-knopf" /> : null}
      {taten.length ? <p className="wpl-lade-taten">{taten.map(([anker, wort, tun]) => <button key={anker} type="button" className="wpl-lade-text" data-anker={anker} onClick={tun}>{tt(wort)}</button>)}</p> : null}
    </div>
  );
}

/** Le bouton d'une chose : ce que Wily sait faire (sa phrase part, il pose sa carte), sinon le geste ; à un autre de décider : on dit à qui. */
function Tat({ z, haupt = false, fragen, onGehZu }) {
  if (z.entscheidet) return <ZnEntscheidet wer={z.entscheidet} />;
  const k = z.knopf; if (!k || (!k.satz && !onGehZu)) return null;
  return <button type="button" className={haupt ? "wpl-lade-ja" : "wpl-lade-knopf"} data-anker={k.satz ? "wily.lade.auftrag" : "josan-erledigen"} aria-label={k.name} onClick={() => (k.satz ? fragen(k.satz) : onGehZu(z.satz.aktion, z.satz))}>{k.wort}</button>;
}

/** « Der Zwilling löst » (zwilling:loest_alles_1224) : ses boutons à la place du geste d'aujourd'hui ; aucune solution, ou seulement « Aufgabe an … » : celui d'aujourd'hui reste le premier. */
const Loest = ({ lage: l, klein = false, heute, onErledigt }) => (l ? <l.Loesungen ursache={l.ursache} dinge={l.dinge} klein={klein} sonst={heute} neben={klein || l.echt ? null : heute} onErledigt={onErledigt} /> : heute);

/** La carte au filet d'or. */
const Karte = ({ ueber, titel, vorn = null, children, ...p }) => <section className="wpl-lade-karte" aria-label={titel} {...p}>{vorn}<p className="wpl-lade-ueber">{ueber}</p><h3>{titel}</h3>{children}</section>;

/** La première chose de cet écran. */
function Erste({ z, auf, onAuf, lage = null, onErledigt, ...tueren }) {
  const heute = <Tat z={z} haupt fragen={tueren.fragen} onGehZu={tueren.onGehZu} />;
  return (
    <Karte ueber={tt(z.satz.anderswo ? "Am dringendsten" : "Zuerst")} titel={z.lang} data-anker="josan-satz" data-regel={z.satz.regel} data-entscheidung={z.id}>
      <Fakten zeilen={z.fakten} />
      {lage ? <Loest lage={lage} heute={heute} onErledigt={onErledigt} /> : null}
      <p className="wpl-lade-taten">{lage ? null : heute}<button type="button" className="wpl-lade-text" data-anker="josan-warum" aria-expanded={auf} onClick={onAuf}>{tt("Warum?")}</button></p>
      {auf ? <Mehr z={z} lage={lage} {...tueren} /> : null}
    </Karte>
  );
}

/** Une autre chose de cet écran, en une ligne ; la toucher ouvre ce qu'on en sait. */
function Zeile({ z, auf, onAuf, lage = null, onErledigt, ...tueren }) {
  const heute = <Tat z={z} fragen={tueren.fragen} onGehZu={tueren.onGehZu} />, ganz = auf && !!lage;   // ouverte : tous les chemins, au même endroit que le reste ; fermée : un seul petit bouton
  return (
    <li data-anker="josan-satz" data-regel={z.satz.regel} data-entscheidung={z.id} data-ton={z.ton}>
      <div className="wpl-lade-zeile">
        <button type="button" data-anker="josan-warum" aria-expanded={auf} onClick={onAuf}><strong>{z.titel}</strong>{z.tag || z.unter ? <small>{z.tag ? <b>{z.tag}</b> : null}{z.tag && z.unter ? " · " : ""}{z.unter}</small> : null}</button>
        {ganz ? null : <Loest lage={lage} klein heute={heute} onErledigt={onErledigt} />}
      </div>
      {ganz ? <Loest lage={lage} heute={heute} onErledigt={onErledigt} /> : null}
      {auf ? <Mehr z={z} lage={lage} {...tueren} /> : null}
    </li>
  );
}

/** « Bevor du sendest » : le plan que Smart a déjà calculé. « Ja, übernehmen » passe par la feuille de l'app (elle relit, demande, garde « Rückgängig »), comme dans l'onglet
 *  « Smart » ; « Ansehen » y mène, avec tous les pas. Envoyer reste au bouton « Plan senden » de l'écran : lui seul contrôle et confirme. */
function Plan({ bild, wert, onZu, onAnsehen }) {
  const [satz, setSatz] = useState(""), [laeuft, setLaeuft] = useState(false);
  const nehmen = async () => {
    const g = gesteAus(wert.roh.V, wert.karte.sicht, { aus: new Set(), ruf: `bester-plan-${Date.now()}` });
    if (!g) { setSatz(tt("Diesen Plan kann die App nicht selbst eintragen.")); return; }
    setLaeuft(true); setSatz("");
    try {
      const m = await import("../einsatzsteuerung/besterPlan/rechnen.js");
      if (await m.besterPlanUebergeben(g)) { SMART.vergessen(); onZu(); return; }   // la feuille de l'app s'ouvre par-dessus l'écran : la fenêtre s'efface
      setSatz(tt("Übernehmen ist hier gerade nicht möglich. Der Plan bleibt, wie er ist."));
    } catch (e) { setSatz(fehlerKlartext(e)); }
    setLaeuft(false);
  };
  return (
    <Karte ueber={bild.ueber} titel={bild.titel} vorn={<VorschlagMarke />} data-vorschlag="" data-anker="wily.lade.plan">
      {bild.rest ? <p className="wpl-lade-rest">{bild.rest}</p> : null}
      <Fakten zeilen={bild.fakten} />
      {bild.liste && onAnsehen ? <button type="button" className="wpl-lade-text" onClick={onAnsehen}>{bild.liste}<Zeichen name="chevron" /></button> : null}
      <p className="wpl-lade-taten"><button type="button" className="wpl-lade-ja" data-geste="wily-lade-uebernehmen" disabled={laeuft} onClick={nehmen}>{tt("Ja, übernehmen")}</button>{onAnsehen ? <button type="button" className="wpl-lade-text" data-geste="wily-lade-ansehen" onClick={onAnsehen}>{tt("Ansehen")}</button> : null}</p>
      {satz ? <p className="wpl-lade-rest" role="status">{satz}</p> : null}
    </Karte>
  );
}

function Bild({ kontext, beifahrer, ctx, wert = null, rechnet = false, onZu, onAnsehen, onLage, onWeiter, onGanz, ...tueren }) {
  const Z = useLoest(), [auf, setAuf] = useState(null), [fall, setFall] = useState(false), opt = { kontext, profil: profilVon(ctx), jetzt: zeitVon(ctx).getTime(), schreibRechte: (ctx.kontext && ctx.kontext.schreibRechte) || null };
  const { gelesen, zeilen: heute, mehr, still } = ladeBild(beifahrer, opt), zeilen = Z.mit(heute), plan = wert && !fall ? planBild(wert, opt) : null, rest = fall || plan || rechnet ? zeilen : zeilen.slice(1), auch = tt(rest.some((z) => z.satz.anderswo) ? "Am dringendsten" : "Auch hier");
  const je = (z) => { const lage = Z.von({ id: z.id, eintrag: z.satz.eintrag }); return { z, lage, onErledigt: Z.merken(z, lage, zeilen.indexOf(z)), auf: auf === z.id, onAuf: () => setAuf((x) => (x === z.id ? null : z.id)), ...tueren }; };
  return (
    <div className="wpl-lade-inhalt" data-anker="josan-tiroir-saetze">
      {dossierAn() ? <DossierKarte onDa={setFall} onZu={onZu} /> : null}
      {fall ? null : plan ? <Plan bild={plan} wert={wert} onZu={onZu} onAnsehen={onAnsehen} /> : rechnet ? <p className="wpl-lade-still" role="status" data-anker="wily.lade.rechnet">{tt("Die Woche wird gerechnet …")}</p> : zeilen.length ? <Erste {...je(zeilen[0])} /> : null}
      {rest.length ? <section aria-label={auch}><h4>{auch}</h4><ul className="wpl-lade-reihe">{rest.map((z) => <Zeile key={z.id} {...je(z)} />)}</ul></section> : null}
      {still && !(gelesen && (plan || zeilen.length)) ? <p className="wpl-lade-still" data-anker={gelesen ? "josan-tiroir-still" : "josan-tiroir-ungelesen"}>{still}</p> : null}
      {mehr && onLage ? <button type="button" className="wpl-lade-text" data-anker={mehr === "hier" ? "josan-tiroir-weitere" : "josan-tiroir-lage"} onClick={onLage}>{tt(mehr === "hier" ? "Weitere Hinweise auf diesem Schirm" : "Auf anderen Schirmen wartet noch etwas")}<Zeichen name="chevron" /></button> : null}
      <ZwillingStimme onGehZu={tueren.onGehZu} />
      {onWeiter ? <button type="button" className="wpl-lade-text" data-anker="wily.lade.weiter" onClick={onWeiter}>{tt("Weiter im Gespräch")}<Zeichen name="chevron" /></button>
        : onGanz ? <button type="button" className="wpl-lade-text" data-anker="josan-tiroir-ganz" onClick={onGanz}>{tt("Ganzes Gespräch öffnen")}<Zeichen name="chevron" /></button> : null}
    </div>
  );
}

/** Sur le Wochenplan : le meilleur plan de « Smart », s'il a sa place ici (daten/lade.js#planOrt). */
function MitPlan({ ctx, ...p }) {
  const { wert, laedt } = usePlanHier(ctx, planOrt({ kontext: p.kontext, weeks: planVon(ctx)().weeks, profil: profilVon(ctx), schreibRechte: (ctx.kontext && ctx.kontext.schreibRechte) || null, jetzt: zeitVon(ctx).getTime() }));
  return <Bild {...p} ctx={ctx} wert={wert} rechnet={laedt} />;
}

/** @param {object} p.ctx  ce que l'hôte donne au champ de Wily : { kontext, welt } — la personne, ses droits, et la porte du plan */
export default function LadeInhalt(p) { return wertVon(p.kontext, "schirm") === tt(SCHIRM.plan) ? <MitPlan {...p} /> : <Bild {...p} />; }
