// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — LE TIROIR DE JOSAN.
//  (Concept V5 SMART V2 §2.1 : « Un clic ouvre le tiroir de l'assistant avec
//   le contexte de l'écran déjà chargé (la semaine affichée, la personne
//   ouverte, le mois en cours). On ne va plus chercher l'assistant en fin de
//   menu : il est là où l'on travaille. »)
//
//  Le bouton Josan menait à l'écran de l'assistant, et le commentaire de la
//  coque disait « le tiroir vient avec le lot C ». Le voici, sur l'écran
//  courant, sans le quitter :
//   ① le contexte de l'écran, en clair (le nom de l'écran, la semaine, ce que
//     l'hôte sait d'autre) ; une valeur que l'hôte n'a pas lue ne s'écrit pas ;
//   ② ce que Josan a à dire SUR CET ÉCRAN, les mêmes phrases que la bande
//     (`beifahrerFuer`), avec leurs gestes ; le silence se dit ;
//   ③ le champ de question, posé avec le même droit et les mêmes portes que
//     l'écran de l'assistant (l'hôte le rend, ce composant ne connaît aucune
//     porte) ;
//   ④ le chemin vers la conversation entière.
//
//  CE COMPOSANT NE CALCULE RIEN ET N'ÉCRIT RIEN. Échap et le voile ferment.
// ============================================================
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"; import { hausSetzen } from "../../../lib/zwilling/loesen/haus.js";
import { tt } from "../../../i18n.js";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { JosanMarke, JosanSatz } from "./JosanBand.jsx"; import ZwillingStimme from "../../zwillingRegler/etape5/ZwillingStimme.jsx";   // Z1 5b (13.12) : raccordement 7, la bande dite par Josan — clé zwilling:modul_band_1213 (AUS : rien)
import { faul } from "../../../components/FaulerBildschirm.jsx"; import { teamStadtAn } from "../../planspielFassung/team/schalter.js"; import { leerlaufNach } from "../../../lib/leerlauf.js"; import { lageKommt, nachDerLage } from "../../../lib/nachDerLage.js"; import { wilyPlattformAn } from "../../wilyPlattform1224/schalter.js"; import { stadtFensterMelden, stadtFrage, stadtFrageAbo, stadtFrageWeg } from "../../wilyPlattform1224/stadtFrage.js"; import { chatFensterMelden, chatFrage, chatFrageAbo, chatFrageWeg } from "../../wilyChat1225/post.js"; import { stadtStimmeAn } from "../../planspielFassung/stadtStimme/schalter.js";

/**
 * @param {object}   p
 * @param {boolean}  p.offen
 * @param {Function} p.onZu            () => void
 * @param {string}   [p.beruf]         le poste de l'assistant (clé de traduction)
 * @param {Array}    [p.kontext]       [{ id, wort, wert }] — `wert` vide : non rendu
 * @param {object}   [p.beifahrer]     ce que `beifahrerFuer` a rendu pour CET écran
 * @param {Function} [p.onGehZu] / [p.onSpaeter] / [p.onDossier]  les gestes des phrases
 * @param {Function} [p.onGanz]        () => void — la conversation entière
 * @param {Function} [p.onLage]        () => void — la Lage, quand Josan a à dire ailleurs
 * @param {object}   [p.children]      le champ de question, rendu par l'hôte
 */
function Tiroir({ offen = false, onZu = null, beruf = "", kontext = [],
  beifahrer = null, onGehZu = null, onSpaeter = null, onDossier = null, onGanz = null, onLage = null,
  children = null }) {
  const kopf = useRef(null);
  useEffect(() => { if (offen && kopf.current && kopf.current.focus) kopf.current.focus(); }, [offen]);
  if (!offen || typeof onZu !== "function") return null;
  const b = beifahrer && typeof beifahrer === "object" ? beifahrer : null;
  const zeilen = (Array.isArray(kontext) ? kontext : []).filter((k) => k && String(k.wert || "").trim());
  return (
    <>
      <div className="jd-tiroir-schleier no-print" aria-hidden="true" onClick={onZu} />
      <aside className="jd-tiroir jt" data-anker="josan-tiroir" aria-label={tt("Wily")} role="dialog"
        onKeyDown={(e) => { if (e.key === "Escape") onZu(); }}>
        <div className="jd-tiroir-kopf">
          <span className="jd-tiroir-titel" tabIndex={-1} ref={kopf}>
            <JosanMarke /><b>{beruf ? tt(beruf) : tt("Wily")}</b>
          </span>
          <button type="button" className="jd-g" data-anker="josan-tiroir-zu" onClick={onZu}>{tt("Schließen")}</button>
        </div>

        <section className="jt-kontext" data-anker="josan-tiroir-kontext" aria-label={tt("Auf diesem Schirm")}>
          <h3 className="jt-h">{tt("Auf diesem Schirm")}</h3>
          {zeilen.length
            ? <dl className="jt-kv">{zeilen.map((k) => (
              <div key={k.id} className="jt-kv-z" data-kontext={k.id}><dt>{tt(k.wort)}</dt><dd>{k.wert}</dd></div>
            ))}</dl>
            : <p className="jd-leer">{tt("Dieser Schirm gibt keinen Kontext mit.")}</p>}
        </section>

        <ZwillingStimme onGehZu={onGehZu} /><section className="jt-saetze" data-anker="josan-tiroir-saetze" aria-label={tt("Was Wily hier sieht")}>
          <h3 className="jt-h">{tt("Was Wily hier sieht")}</h3>
          {!b || !b.gelesen
            ? <p className="jd-leer" data-anker="josan-tiroir-ungelesen">{tt("Wily hat die Warteschlange noch nicht gelesen.")}</p>
            : b.saetze.length
              ? <ul className="jd-liste jt-liste">
                {b.saetze.map((s) => <JosanSatz key={s.id} s={s} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />)}
              </ul>
              : <p className="jd-leer" data-anker="josan-tiroir-still">
                {tt(b.grund === BEIFAHRER_GRUND.KOMPASS_HIER
                  ? "Auf diesem Schirm steht der Kompass selbst."
                  : "Auf diesem Schirm hat Wily nichts zu sagen.")}
              </p>}
          {b && b.gelesen && b.weitere > 0
            ? <p className="jt-mehr" data-anker="josan-tiroir-weitere">{tt("Weitere Hinweise auf diesem Schirm")} <span className="sm-chip">{b.weitere}</span></p>
            : null}
          {b && b.gelesen && b.anderswo > 0 && typeof onLage === "function"
            ? <button type="button" className="jd-g jt-anderswo" data-anker="josan-tiroir-lage" onClick={onLage}>
              {tt("Auf anderen Schirmen wartet noch etwas")} <span className="sm-chip">{b.anderswo}</span>
            </button>
            : null}
        </section>

        {children ? <section className="jt-frage" data-anker="josan-tiroir-frage">{children}</section> : null}

        {typeof onGanz === "function"
          ? <button type="button" className="jd-g jt-ganz" data-anker="josan-tiroir-ganz" onClick={onGanz}>{tt("Ganzes Gespräch öffnen")}</button>
          : null}
      </aside>
    </>
  );
}

/* 24.12.2026 — clé josan:wily_plattform_1224 allumée : la fenêtre « Wily » (wilyPlattform1224/Lade.jsx), chargée au repos après le démarrage. Un téléchargement tombé
   (hors ligne) : le tiroir d'au-dessus s'ouvre à sa place, le bouton ne reste jamais sans effet. Clé éteinte : le tiroir, tel quel. */
const Lade = faul(() => import("../../wilyPlattform1224/Lade.jsx"), { still: true });
function Neu({ offen: auf = false, onZu, ...rest }) {
  const stadt = useSyncExternalStore(stadtFrageAbo, stadtFrage, () => null), chat = useSyncExternalStore(chatFrageAbo, chatFrage, () => null), [ruht, setRuht] = useState(0), offen = auf || !!stadt || (!!chat && chat.t !== ruht), [stand, setStand] = useState("");   // 25.12 (FONCTIONS-2) : une question de la ville ouvre la fenêtre par-dessus elle
  const zu = useCallback(() => { stadtFrageWeg(); chatFrageWeg(); onZu(); }, [onZu]), weicht = useCallback(() => { stadtFrageWeg(); const c = chatFrage(); setRuht(c ? c.t : 0); onZu(); }, [onZu]) /* au téléphone la fenêtre s'écarte devant le plan qu'elle vient d'ouvrir : rouverte, « In den Chat schreiben? » est encore là */, p = { ...rest, offen, onZu: zu, onWeicht: weicht, stadtFrage: stadt, chatFrage: chat }, feldDa = !!rest.children;
  useEffect(() => (feldDa ? chatFensterMelden() : undefined), [feldDa]);   // 25.12 (ZWILLING-SMART-4) : « Wily damit beauftragen » aus einem Chat
  useEffect(() => (stand === "da" ? stadtFensterMelden() : undefined), [stand]);
  useEffect(() => leerlaufNach(() => {   // 26.12 (A5) : la première page d'abord ; à 400 kbit/s ces 2 Mo passaient devant elle. Un clic sur le bouton n'attend pas (l'effet d'en dessous)
    const holen = () => Lade.vorladen().then(() => { if (stadtStimmeAn() || teamStadtAn()) setStand((x) => x || "da"); }, () => {});
    if (lageKommt()) nachDerLage(holen); else holen();
  }, { verzoegerung: 6000 }), []);
  useEffect(() => {
    if (!offen || stand === "da") return undefined;
    let hier = true; Lade.vorladen().then(() => { if (hier) setStand("da"); }, () => { if (hier) setStand("weg"); }); return () => { hier = false; };
  }, [offen, stand]);
  return stand === "da" ? <Lade {...p} /> : stand === "weg" ? <Tiroir {...p} /> : null;
}
/** A1 24.12 : die Knöpfe des Zwillings schreiben durch dieselben Türen wie Wily, mit dem Plan dieses Bildes. 25.12 (CONTENU) : hier oben, für beide Fenster ; im Tiroir allein war das Haus leer, sobald
 *  die Plattform an ist, und jede Plan-Tür sagte « Der Plan ist gerade nicht gelesen ». */
function Haus({ von }) { useEffect(() => { hausSetzen(von && von.props); }); useEffect(() => () => hausSetzen(null), []); return null; }
export default function JosanTiroir(p) { return <><Haus von={p.children} />{wilyPlattformAn() && typeof p.onZu === "function" ? <Neu {...p} /> : <Tiroir {...p} />}</>; }
