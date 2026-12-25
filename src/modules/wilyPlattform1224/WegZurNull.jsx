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
import { loesenVon } from "../zwillingNeu/kern/loesen1225.js";
import { sucheVon } from "../zwillingNeu/kern/zeigen.js";
import Abschnitt from "./teile/Abschnitt.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { useGemeinsameListe } from "./daten/liste.js";
import { hoeheVon, getanMerken, schonGetan, wiederOffen } from "./dossierWeg.js";
import { profilVon, zeitVon } from "./daten/quellen.js";
import { HIER, nachDruck, schrittKey as key, wocheFertig } from "./daten/smartDossier.js";
import "./stil/weg.css";

export const WEG_VORN = 3;
const tagWort = (t) => new Date(`${t}T12:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
const liest = ({ tt }) => <Abschnitt titel={tt("Deine nächsten Schritte")}><p className="wpl-ruhig" role="status" data-anker="wily.smart.liest">{tt("Deine Liste wird gelesen …")}</p></Abschnitt>;
/** Un problème réglé reste à l'écran avec son résultat, même quand la liste ne le porte plus ; « Rückgängig » le remet à sa place. « Noch nicht bestätigt » : fait ici, mais la liste relue le porte encore. */
export default function WegZurNull({ ctx, start = null, entscheidungen = null, oeffne = null, sonst = null }) {
  const liste = useGemeinsameListe(ctx), profil = profilVon(ctx), minute = Math.floor(zeitVon(ctx).getTime() / 6e4), woche = useMemo(() => wocheFertig(liste, { jetzt: minute * 6e4, loesen: loesenVon, entscheidungen, profil }), [liste, minute, entscheidungen, profil]);
  return woche ? <Weg ctx={ctx} woche={woche} start={start} oeffne={oeffne} sonst={liste ? sonst && liest(ctx) : sonst} /> : liste && sonst ? liest(ctx) : sonst;
}
/** Une chose réglée se reconnaît à sa cause et à elle-même : relue, la liste donne parfois un autre nom à la même étape, elle reviendrait en double. */
const dingKey = (x, d) => `${x.loesen.ursache}|${d.id}`, dingeVon = (x) => (x.loesen ? x.loesen.dinge.map((d) => dingKey(x, d)) : []);
/** Dans la ville, une partie seulement a été réglée : l'étape garde les autres choses, son bouton ne reprend pas ce qui est fait. */
const restVon = (x, getan) => { const l = x.loesen ? x.loesen.dinge.filter((d) => !getan.has(dingKey(x, d))) : []; return !x.loesen || l.length === x.loesen.dinge.length ? x : { ...x, teil: [x.loesen.dinge.length - l.length, x.loesen.dinge.length], loesen: { ...x.loesen, dinge: l } }; };
/** `bank` : des portes comptées, pour les essais seulement. */
export function Weg({ ctx, woche, start = null, oeffne = null, sonst = null, bank = {}, tuer }) {
  const { tt, tueren } = ctx, [fertig, setFertig] = useState(() => schonGetan()), [auf, setAuf] = useState(start);
  useEffect(() => erledigtAbonnieren(() => setFertig((l) => (l.some(wiederOffen) ? l.filter((x) => !wiederOffen(x)) : l))), []);   // der Beweis aus der Stadt kommt oft erst hier an
  useEffect(() => { getanMerken(fertig); }, [fertig]);
  // la source relue a dit « geprüft » (components/loesen/erledigt.js#beweisLegen) : cette étape n'attend plus rien, même si la liste la porte encore un moment
  const wer = (bank.tueren && bank.tueren.werJetzt) || werJetzt, lesen = () => fertig.filter((x) => { const e = erledigtLesen(schluessel(x.loesen.ursache, x.loesen.dinge, wer())); return !!e && !!e.beweis && e.beweis.stand === "geprueft"; }).flatMap(dingeVon).join("\n"), geprueft = new Set(useSyncExternalStore(erledigtAbonnieren, lesen, lesen).split("\n"));
  // réglé ici : seulement CES choses-là ; une nouvelle du même genre arrive, elle est une étape de plus
  const getan = new Set(fertig.flatMap(dingeVon)), durch = (x) => !!x.loesen && dingeVon(x).every((id) => getan.has(id)), rest = (l) => l.filter((x) => !durch(x)).map((x) => restVon(x, getan)), offen = rest(woche.schritte), danachOffen = rest(woche.danach), helfen = rest(woche.helfen), steht = [...woche.schritte, ...woche.danach, ...woche.helfen].filter((x) => durch(x) && !dingeVon(x).every((id) => geprueft.has(id))).length, n = offen.length, zeig = n ? offen : danachOffen.length ? danachOffen : helfen, fremd = zeig === helfen && helfen.length > 0, vorn = zeig.slice(0, WEG_VORN), offenId = vorn.some((x) => x.id === auf) ? auf : vorn[0] && vorn[0].id;
  if (!zeig.length && !fertig.length && !woche.ganz && (woche.laedt || !woche.fehlt.length)) return sonst;
  const titel = !woche.zaehlt || (!n && (!woche.ganz || danachOffen.length)) ? tt("Deine nächsten Schritte") : !woche.ganz ? `${tt("Noch")} ${n} ${tt(n === 1 ? "Schritt für diese Woche" : "Schritte für diese Woche")}` : n ? `${tt("Noch")} ${n}, ${tt("dann ist deine Woche fertig")}` : tt(fremd ? "Hier kannst du helfen" : "Diese Woche ist bei dir nichts mehr zu tun");
  const neben = woche.laedt ? tt("Die Liste wird noch gelesen.") : woche.fehlt.length ? `${tt("Nicht gelesen")}: ${woche.fehlt.slice(0, 2).join(", ")}${woche.fehlt.length > 2 ? ` +${woche.fehlt.length - 2}` : ""}` : steht ? `${steht} ${tt("noch nicht bestätigt")}` : fremd ? tt("Bei dir selbst ist nichts offen") : "";
  // rien (plus) à faire : ce qui vient, et où est le reste ; jamais un titre seul
  const dann = zeig.length || woche.laedt ? [] : [woche.spaeter ? `${tt("Als Nächstes")}: ${tt(woche.spaeter.was)}, ${tagWort(woche.spaeter.tag)}` : "", woche.ohneTag ? `${tt("Ohne festen Tag")}: ${woche.ohneTag}` : "", woche.andere ? `${tt("Dringend bei anderen")}: ${woche.andere}` : ""].filter(Boolean);
  const danach = (x) => (r) => { setFertig((l) => nachDruck(l, x, r)); if (r.zurueckgenommen || r.wiederOffen) setAuf(x.id); else if (nachDruck([], x, r).length) setAuf(null); };
  const geh = (e) => hin((z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false), e, sucheVon(e)), oeffnen = (x) => <button type="button" className={x.loesen ? "loes-weg" : "loes-ja"} onClick={() => (x.karte ? oeffne && oeffne(x.karte) : geh(x.eintrag))}>{tt(x.karte ? "Ansehen" : x.eintrag.geste || "Öffnen")}</button>;
  return (
    <Abschnitt titel={titel} neben={neben}>
      {zeig.length || fertig.length ? <ol className="wpl-weg" data-anker="wily.smart.weg" data-zahl={woche.zaehlt ? n : undefined}>
        {fertig.map((x) => <li key={`fertig ${key(x)}`} className="wpl-weg-schritt" data-stand="fertig"><i aria-hidden="true"><Zeichen name="check" /></i><div><strong>{tt(x.titel)}</strong><Loesungen einzeln ursache={x.loesen.ursache} dinge={x.loesen.dinge} {...bank} onErledigt={danach(x)} /></div></li>)}
        {vorn.map((x, i) => { const da = x.id === offenId; return (
          <li key={x.id} className="wpl-weg-schritt" data-stand={da ? "auf" : "zu"} data-schritt={x.id}>
            <i aria-hidden="true">{i + 1}</i>
            {da ? <div><strong>{tt(x.titel)}</strong>{x.ort ? <small>{x.ort}</small> : null}{x.teil ? <p>{x.teil[0]} {tt("von")} {x.teil[1]} {tt("schon getan")}</p> : null}{fremd && x.eintrag && x.eintrag.warumDu ? <p>{tt(x.eintrag.warumDu)}</p> : null}{x.eintrag && x.eintrag.folge ? <p>{tt("Sonst")}: {tt(x.eintrag.folge)}</p> : null}
              {x.loesen ? <Loesungen einzeln ursache={x.loesen.ursache} dinge={x.loesen.dinge} {...bank} onErledigt={danach(x)} sonst={oeffnen(x)} neben={<>{x.loesen.eigen ? null : oeffnen(x)}<ImZwilling loesen={x.loesen} titel={x.titel} ort={x.ort} zurueck={{ ...HIER, filter: { schritt: x.id }, get scroll() { return hoeheVon(); } }} klasse="loes-weg" {...(tuer ? { tuer } : {})} /></>} /> : <div className="loes"><div className="loes-haupt">{oeffnen(x)}</div></div>}</div>
              : <button type="button" className="wpl-weg-zeile" aria-expanded="false" onClick={() => setAuf(x.id)}><span><strong>{tt(x.titel)}</strong>{x.ort ? <small>{x.ort}</small> : null}</span><Zeichen name="chevron" /></button>}
          </li>); })}
      </ol> : null}
      {dann.length || (!zeig.length && woche.ganz && !fertig.length) ? <div className="wpl-weg wpl-weg-dann" data-anker="wily.smart.dann"><ul>{(dann.length ? dann : [tt("Sobald etwas kommt, steht es hier.")]).map((x) => <li key={x}>{x}</li>)}</ul>{dann.length && tueren && tueren.gehZu ? <button type="button" className="wpl-knopf" onClick={() => tueren.gehZu({ view: "lage" })}>{tt("Meine Lage öffnen")}</button> : null}</div> : null}
      {woche.zaehlt && zeig.length > vorn.length ? <p className="wpl-weg-rest">{tt("Danach")}: {zeig.length - vorn.length} {tt(zeig.length - vorn.length === 1 ? "weiterer Schritt" : "weitere Schritte")}</p> : null}
    </Abschnitt>
  );
}
