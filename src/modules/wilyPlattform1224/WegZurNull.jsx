// ============================================================
//  25.12.2026 · DIE PLATTFORM « SMART + WILY » — « NOCH 3, DANN IST DEINE WOCHE FERTIG » (V4, ordre du Chef de 01:56 ; clé zwilling:dossier_1225).
//  Trois problèmes au plus, le premier ouvert avec ses boutons (components/loesen, les mêmes que partout) ; réglé : son résultat reste, avec « Rückgängig », et le suivant s'ouvre seul.
//  Le nombre est celui de la liste commune, groupé par problème (daten/smartDossier.js#wocheFertig) ; la liste n'est pas entière : pas de nombre.
//  Rien de daté cette semaine, mais des choses à faire quand même (les Tankbelege du Lohn n'ont pas de jour) : « Deine nächsten Schritte », jamais « nichts mehr zu tun » (A6, 25.12.).
//  « Fertig » veut dire : plus rien à faire pour toi. Ce qui attend une réponse reste dit.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import ImZwilling from "../../components/loesen/ImZwilling.jsx";
import { erledigtAbonnieren, erledigtLesen, schluessel } from "../../components/loesen/erledigt.js";
import Loesungen from "../../components/loesen/Loesungen.jsx";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { hin } from "../zwillingNeu/kern/Karten.jsx";
import { loesenVon } from "../zwillingNeu/kern/loesen1225.js"; import { useWiederDa } from "../zwillingNeu/kern/wiederOben.js";
import { sucheVon } from "../zwillingNeu/kern/zeigen.js";
import LnStand from "../zwillingNeu/mein/LnStand1225.jsx";
import Abschnitt from "./teile/Abschnitt.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { useGemeinsameListe, zahlHeute } from "./daten/liste.js";
import { wegZahlMerken } from "./daten/wegZahl.js";
import { dossierMerken } from "../../lib/zwilling/dossierSpeicher1225.js";
import { hoeheVon, mitgebracht, getanMerken, schonGetan, wiederOffen } from "./dossierWeg.js";
import { profilVon, zeitVon } from "./daten/quellen.js";
import { useHausSchritte } from "./daten/smartHaus.js";
import { useLohnSchritte } from "./daten/smartLohn.js";
import { HIER, nachDruck, schrittKey as key, wocheFertig } from "./daten/smartDossier.js";
import { dingeVon, wegSicht } from "./daten/stadtListe1225.js";
import "./stil/weg.css";

export const WEG_VORN = 3;
const liest = ({ tt }) => <Abschnitt titel={tt("Deine nächsten Schritte")}><p className="wpl-ruhig" role="status" data-anker="wily.smart.liest">{tt("Deine Liste wird gelesen …")}</p></Abschnitt>;
/** Un problème réglé reste à l'écran avec son résultat, même quand la liste ne le porte plus ; « Rückgängig » le remet à sa place. « Noch nicht bestätigt » : fait ici, mais la liste relue le porte encore. */
export default function WegZurNull({ ctx, start = null, entscheidungen = null, oeffne = null, sonst = null }) {
  const liste = useGemeinsameListe(ctx), profil = profilVon(ctx), minute = Math.floor(zeitVon(ctx).getTime() / 6e4), lohn = useLohnSchritte(profil, !!liste), haus = useHausSchritte(profil, liste), wieder = useWiederDa(liste), woche = useMemo(() => wocheFertig(liste, { jetzt: minute * 6e4, loesen: loesenVon, entscheidungen, profil, lohn, haus, wieder }), [liste, minute, entscheidungen, profil, lohn, haus, wieder]);
  const vorbei = !!start && !!woche && woche.zaehlt && !woche.schritte.some((x) => x.id === start); useEffect(() => { if (vorbei && mitgebracht()) dossierMerken(null, werJetzt()); }, [vorbei]);   // der Fall, mit dem man in die Stadt ging, steht nicht mehr in der Liste : sein Dossier geht zu
  return woche ? <Weg ctx={ctx} woche={woche} heute={zahlHeute(liste)} start={start} vorbei={vorbei} oeffne={oeffne} sonst={liste ? sonst && liest(ctx) : sonst} /> : liste && sonst ? liest(ctx) : sonst;
}
/** `bank` : des portes comptées, pour les essais seulement. */
export function Weg({ ctx, woche, start = null, oeffne = null, vorbei = false, sonst = null, heute = undefined, bank = {}, tuer }) {
  const { tt, tueren } = ctx, [fertig, setFertig] = useState(() => schonGetan()), [auf, setAuf] = useState(start);
  useEffect(() => erledigtAbonnieren(() => setFertig((l) => (l.some(wiederOffen) ? l.filter((x) => !wiederOffen(x)) : l))), []);   // der Beweis aus der Stadt kommt oft erst hier an
  useEffect(() => { getanMerken(fertig); }, [fertig]);
  // la source relue a dit « geprüft » (components/loesen/erledigt.js#beweisLegen) : cette étape n'attend plus rien, même si la liste la porte encore un moment
  const wer = (bank.tueren && bank.tueren.werJetzt) || werJetzt, lesen = () => fertig.filter((x) => { const e = erledigtLesen(schluessel(x.loesen.ursache, x.loesen.dinge, wer())); return !!e && !!e.beweis && e.beweis.stand === "geprueft"; }).flatMap(dingeVon).join("\n"), geprueft = new Set(useSyncExternalStore(erledigtAbonnieren, lesen, lesen).split("\n"));
  const { n, zeig, fremd, titel, neben, dann } = wegSicht(woche, { fertig, geprueft, tt }), vorn = zeig.slice(0, WEG_VORN), offenId = vorn.some((x) => x.id === auf) ? auf : vorn[0] && vorn[0].id;   // un seul calcul avec la ville (daten/stadtListe1225.js)
  const wessen = profilVon(ctx), zahl = woche.zaehlt ? n : null; useEffect(() => { if (heute !== undefined) wegZahlMerken(wessen, heute, zahl); }, [wessen, heute, zahl]);   // der Reiter « Smart » zeigt dieselbe Zahl
  if (!zeig.length && !fertig.length && !woche.ganz && (woche.laedt || !woche.fehlt.length)) return sonst;
  const danach = (x) => (r) => { setFertig((l) => nachDruck(l, x, r)); if (r.zurueckgenommen || r.wiederOffen) setAuf(x.id); else if (nachDruck([], x, r).length) setAuf(null); };
  const geh = (e) => hin((z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false), e, sucheVon(e)), oeffnen = (x) => <button type="button" className={x.loesen ? "loes-weg" : "loes-ja"} onClick={() => (x.karte ? oeffne && oeffne(x.karte) : geh(x.eintrag))}>{tt(x.karte ? "Ansehen" : x.eintrag.geste || "Öffnen")}</button>;
  const folge = (x) => (x.eintrag && x.eintrag.folge ? `${tt("Sonst")}: ${tt(x.eintrag.folge)}` : "");   // ce qui arrive sinon : derrière « Einzelheiten », une seule phrase reste devant le bouton
  return (
    <Abschnitt titel={titel} neben={neben}>
      {vorbei && !fertig.some((x) => x.id === start) ? <p className="wpl-weg-satz" role="status">{tt("Der Fall von vorhin ist nicht mehr offen.")}</p> : null}
      {zeig.length || fertig.length ? <ol className="wpl-weg" data-anker="wily.smart.weg" data-zahl={woche.zaehlt ? n : undefined}>
        {fertig.map((x) => <li key={`fertig ${key(x)}`} className="wpl-weg-schritt" data-stand="fertig"><i aria-hidden="true"><Zeichen name="check" /></i><div><strong>{tt(x.titel)}</strong><Loesungen einzeln ursache={x.loesen.ursache} dinge={x.loesen.dinge} {...bank} onErledigt={danach(x)} /></div></li>)}
        {vorn.map((x, i) => { const da = x.id === offenId; return (
          <li key={x.id} className="wpl-weg-schritt" data-stand={da ? "auf" : "zu"} data-schritt={x.id}>
            <i aria-hidden="true">{i + 1}</i>
            {da ? <div><strong>{tt(x.titel)}</strong>{x.ort ? <small>{x.ort}</small> : null}{x.teil ? <p>{x.teil[0]} {tt("von")} {x.teil[1]} {tt("schon getan")}</p> : null}{fremd && x.eintrag && x.eintrag.warumDu ? <p>{tt(x.eintrag.warumDu)}</p> : null}{x.loesen || !folge(x) ? null : <p>{folge(x)}</p>}
              <LnStand loesen={x.loesen} />
              {x.loesen ? <Loesungen einzeln ursache={x.loesen.ursache} dinge={x.loesen.dinge} {...bank} onErledigt={danach(x)} einzelheiten={[folge(x)]} sonst={<>{folge(x) ? <p>{folge(x)}</p> : null}{oeffnen(x)}</>} neben={<>{x.loesen.eigen ? null : oeffnen(x)}<ImZwilling loesen={x.loesen} titel={x.titel} ort={x.ort} zurueck={{ ...(ctx.hier || HIER), filter: { schritt: x.id }, get scroll() { return hoeheVon(); } }} klasse="loes-weg" knapp {...(tuer ? { tuer } : {})} /></>} /> : <div className="loes"><div className="loes-haupt">{oeffnen(x)}</div></div>}</div>
              : <button type="button" className="wpl-weg-zeile" aria-expanded="false" onClick={() => setAuf(x.id)}><span><strong>{tt(x.titel)}</strong>{x.ort ? <small>{x.ort}</small> : null}</span><Zeichen name="chevron" /></button>}
          </li>); })}
      </ol> : null}
      {dann.length || (!zeig.length && woche.ganz && !fertig.length) ? <div className="wpl-weg wpl-weg-dann" data-anker="wily.smart.dann"><ul>{(dann.length ? dann : [tt("Sobald etwas kommt, steht es hier.")]).map((x) => <li key={x}>{x}</li>)}</ul>{dann.length && tueren && tueren.gehZu ? <button type="button" className="wpl-knopf" onClick={() => tueren.gehZu({ view: "lage" })}>{tt("Meine Lage öffnen")}</button> : null}</div> : null}
      {woche.zaehlt && zeig.length > vorn.length ? <p className="wpl-weg-rest">{tt("Danach")}: {zeig.length - vorn.length} {tt(zeig.length - vorn.length === 1 ? "weiterer Schritt" : "weitere Schritte")}</p> : null}
    </Abschnitt>
  );
}
