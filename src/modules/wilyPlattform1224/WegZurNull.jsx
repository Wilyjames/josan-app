// ============================================================
//  25.12.2026 · DIE PLATTFORM « SMART + WILY » — « NOCH 3, DANN IST DEINE WOCHE FERTIG » (V4, ordre du Chef de 01:56 ; clé zwilling:dossier_1225).
//  Trois problèmes au plus, le premier ouvert avec ses boutons (components/loesen, les mêmes que partout) ; réglé : son résultat reste, avec « Rückgängig », et le suivant s'ouvre seul.
//  Le nombre est celui de la liste commune, groupé par problème (daten/smartDossier.js#wocheFertig) ; la liste n'est pas entière : pas de nombre.
//  Rien de daté cette semaine, mais des choses à faire quand même (les Tankbelege du Lohn n'ont pas de jour) : « Deine nächsten Schritte », jamais « nichts mehr zu tun » (A6, 25.12.).
//  « Fertig » veut dire : plus rien à faire pour toi. Ce qui attend une réponse reste dit.
// ============================================================
import { useMemo, useState } from "react";
import ImZwilling from "../../components/loesen/ImZwilling.jsx";
import Loesungen from "../../components/loesen/Loesungen.jsx";
import { hin } from "../zwillingNeu/kern/Karten.jsx";
import { loesenVon } from "../zwillingNeu/kern/loesen1225.js";
import { sucheVon } from "../zwillingNeu/kern/zeigen.js";
import Abschnitt from "./teile/Abschnitt.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { useGemeinsameListe } from "./daten/liste.js";
import { hoeheVon } from "./dossierWeg.js";
import { profilVon, zeitVon } from "./daten/quellen.js";
import { HIER, nachDruck, schrittKey as key, wocheFertig } from "./daten/smartDossier.js";
import "./stil/weg.css";

export const WEG_VORN = 3;
/** Un problème réglé reste à l'écran avec son résultat, même quand la liste ne le porte plus ; « Rückgängig » le remet à sa place. « Noch nicht bestätigt » : fait ici, mais la liste relue le porte encore. */
export default function WegZurNull({ ctx, start = null, entscheidungen = null, oeffne = null, leer = null }) {
  const liste = useGemeinsameListe(ctx), profil = profilVon(ctx), minute = Math.floor(zeitVon(ctx).getTime() / 6e4), woche = useMemo(() => wocheFertig(liste, { jetzt: minute * 6e4, loesen: loesenVon, entscheidungen, profil }), [liste, minute, entscheidungen, profil]);
  return woche ? <Weg ctx={ctx} woche={woche} start={start} oeffne={oeffne} leer={leer} /> : leer;
}
/** `leer` : ce que l'écran dit quand il n'y a aucune étape. `bank` : des portes comptées, pour les essais seulement. */
export function Weg({ ctx, woche, start = null, oeffne = null, leer = null, bank = {}, tuer }) {
  const { tt, tueren } = ctx, [fertig, setFertig] = useState([]), [auf, setAuf] = useState(start);
  // réglé ici : seulement CES choses-là ; une nouvelle du même genre arrive, elle est une étape de plus
  const nr = (x) => (x.loesen ? x.loesen.dinge.map((d) => `${x.id}|${d.id}`) : []), getan = new Set(fertig.flatMap(nr)), durch = (x) => !!x.loesen && nr(x).every((id) => getan.has(id)), offen = woche.schritte.filter((x) => !durch(x)), dann = (woche.spaeter || []).filter((x) => !durch(x)), helfen = (woche.helfen || []).filter((x) => !durch(x)), alle = [...woche.schritte, ...(woche.spaeter || []), ...(woche.helfen || [])], steht = alle.length - offen.length - dann.length - helfen.length, n = offen.length, zeig = n ? offen : dann.length ? dann : helfen, fremd = zeig === helfen && helfen.length > 0, vorn = zeig.slice(0, WEG_VORN), offenId = vorn.some((x) => x.id === auf) ? auf : vorn[0] && vorn[0].id;
  if (!zeig.length && !fertig.length && !woche.ganz && (woche.laedt || !woche.fehlt.length)) return leer;
  const titel = !woche.ganz || (!n && dann.length) ? tt("Deine nächsten Schritte") : n ? `${tt("Noch")} ${n}, ${tt("dann ist deine Woche fertig")}` : tt(fremd ? "Hier kannst du helfen" : "Diese Woche ist bei dir nichts mehr zu tun");
  const neben = woche.laedt ? tt("Die Liste wird noch gelesen.") : woche.fehlt.length ? `${tt("Nicht gelesen")}: ${woche.fehlt.slice(0, 2).join(", ")}${woche.fehlt.length > 2 ? ` +${woche.fehlt.length - 2}` : ""}` : steht ? `${steht} ${tt("noch nicht bestätigt")}` : fremd ? tt("Bei dir selbst ist nichts offen") : "";
  const danach = (x) => (r) => { setFertig((l) => nachDruck(l, x, r)); if (r.zurueckgenommen || r.wiederOffen) setAuf(x.id); else if (nachDruck([], x, r).length) setAuf(null); };
  const geh = (e) => hin((z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false), e, sucheVon(e)), oeffnen = (x) => <button type="button" className={x.loesen ? "loes-weg" : "loes-ja"} onClick={() => (x.karte ? oeffne && oeffne(x.karte) : geh(x.eintrag))}>{tt(x.karte ? "Ansehen" : x.eintrag.geste || "Öffnen")}</button>;
  return (
    <Abschnitt titel={titel} neben={neben}>
      {zeig.length || fertig.length ? <ol className="wpl-weg" data-anker="wily.smart.weg" data-zahl={woche.ganz ? n : undefined}>
        {fertig.map((x) => <li key={`fertig ${key(x)}`} className="wpl-weg-schritt" data-stand="fertig"><i aria-hidden="true"><Zeichen name="check" /></i><div><strong>{tt(x.titel)}</strong><Loesungen ursache={x.loesen.ursache} dinge={x.loesen.dinge} {...bank} onErledigt={danach(x)} /></div></li>)}
        {vorn.map((x, i) => { const da = x.id === offenId; return (
          <li key={x.id} className="wpl-weg-schritt" data-stand={da ? "auf" : "zu"} data-schritt={x.id}>
            <i aria-hidden="true">{i + 1}</i>
            {da ? <div><strong>{tt(x.titel)}</strong>{x.ort ? <small>{x.ort}</small> : null}{fremd && x.eintrag && x.eintrag.warumDu ? <p>{tt(x.eintrag.warumDu)}</p> : null}{x.eintrag && x.eintrag.folge ? <p>{tt("Sonst")}: {tt(x.eintrag.folge)}</p> : null}
              {x.loesen ? <Loesungen ursache={x.loesen.ursache} dinge={x.loesen.dinge} {...bank} onErledigt={danach(x)} sonst={oeffnen(x)} neben={!x.loesen.eigen ? oeffnen(x) : <ImZwilling loesen={x.loesen} titel={x.titel} ort={x.ort} zurueck={{ ...HIER, filter: { schritt: x.id }, get scroll() { return hoeheVon(); } }} klasse="loes-weg" {...(tuer ? { tuer } : {})} />} /> : <div className="loes"><div className="loes-haupt">{oeffnen(x)}</div></div>}</div>
              : <button type="button" className="wpl-weg-zeile" aria-expanded="false" onClick={() => setAuf(x.id)}><span><strong>{tt(x.titel)}</strong>{x.ort ? <small>{x.ort}</small> : null}</span><Zeichen name="chevron" /></button>}
          </li>); })}
      </ol> : null}
      {woche.ganz && zeig.length > vorn.length ? <p className="wpl-weg-rest">{tt("Danach")}: {zeig.length - vorn.length} {tt(zeig.length - vorn.length === 1 ? "weiterer Schritt" : "weitere Schritte")}</p> : null}
    </Abschnitt>
  );
}
