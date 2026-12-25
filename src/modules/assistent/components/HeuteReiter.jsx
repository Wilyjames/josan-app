// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — L'ONGLET « HEUTE » DE L'ASSISTANT.
//  (Concept Assistent V4 §5 ; concept V5 SMART V2 §7.2 règle 6 ; clause 384
//   réponse 3 : « Oui, avec un oui à chaque fois ».)
//
//  Trois parties, chacune avec son état « nicht gemessen » :
//   ① le matin du poste (`morgenLage`), lecture par lecture ;
//     clé josan:zwilling_eins_1223 (Z0, 24.12) : la liste commune à sa place (HeuteListe.jsx), avec les gestes de Josan ;
//   ② le soir (`abendBericht`) : fait aujourd'hui, reste ouvert, attend demain ;
//   ③ les ordres permanents : ce qui est dû (« Jetzt vorbereiten » pose la
//     phrase dans la conversation, où l'ordre attend son oui), la liste
//     (pause, reprise, fin), et un ordre neuf (phrase, jour, heure).
//
//  CE COMPOSANT N'ÉCRIT RIEN LUI-MÊME : l'hôte (AssistentFrage) tient
//  l'appareil et rend les gestes.
// ============================================================
import { useState } from "react"; import { berlinJetzt } from "../../zwillingNeu/kern/zeit.js";
import { tt, activeLocale } from "../../../i18n.js";
import { DAUER_STAND } from "../../../lib/assistent/dauerauftraege.js";
import { rhythmusWorte, WOCHENTAGE } from "../../../lib/assistent/heute.js";
// Clause 459 : la liste de choix de la maison, jamais un select natif.
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import VorbereitungenServer from "./VorbereitungenServer.jsx"; import { dauerauftragServerAn } from "../dauerauftragServer.js"; import DauerKonto from "./DauerKonto.jsx"; import HeuteListe from "./HeuteListe.jsx"; import { lageNeuAn } from "../../smart/lageListe.js"; import { useLageListe } from "../../smart/useLageListe.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { dauerKontoAn } from "../handelnKonto.js"; import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { assistentPremiumAn } from "../premium/Stil.jsx";   // N2 13.12 : champ de la maison, plus de champ natif   // Z1 · AP-A (13.12) : josan:assistent_premium_1213 — AN : deux attributs pour la feuille (zéro, état) ; AUS : rien

const datum = (iso) => {
  const d = new Date(String(iso || ""));
  return isNaN(d) ? "" : d.toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

function Rhythmus({ r }) {
  const w = rhythmusWorte(r);
  return w ? <span className="jah-rh">{tt(w.tag)} · {w.uhrzeit}</span> : <span className="jah-rh">{tt("nicht gemessen")}</span>;
}

/**
 * @param {object}   p
 * @param {object}   p.lage        ce que `heuteLage` a rendu
 * @param {Array}    p.dauerListe  les ordres permanents (ou `null`)
 * @param {Function} p.onVorbereiten (auftrag) => void
 * @param {Function} p.onNeu       ({ satz, rhythmus }) => refus | null
 * @param {Function} p.onStand     (id, stand) => void
 */
export default function HeuteReiter({ lage, dauerListe = null, onVorbereiten = null, onNeu = null, onStand = null, busy = false, person = null, onKonto = null, liste = null }) {
  const [satz, setSatz] = useState("");
  const [tag, setTag] = useState("4");
  const [uhrzeit, setUhrzeit] = useState("15:00");
  const [fehler, setFehler] = useState(null);
  const ap = assistentPremiumAn();
  const null0 = (z) => (ap && z === 0 ? "" : undefined);
  // une seule liste pour tout l'onglet : le matin la montre, le soir y compte ce qui attend demain
  const an = !!liste && lageNeuAn(), eine = useLageListe({ an, drole: liste && liste.profil });
  const fuerMorgen = an && eine && eine.gelesen ? [...eine.eintraege, ...eine.danach].filter((e) => e.tag === berlinTagPlus(berlinTag(liste.jetzt ? new Date(liste.jetzt) : new Date()), 1)).length : null;
  const l = lage || {};
  const morgen = l.morgen || null;
  const abend = l.abend || { saetze: [] };
  const dauer = l.dauer || null;
  // Ordre du Chef (25.12.) : am Morgen keine drei leeren Zahlen. Vor 14 Uhr steht der Abend nur da, wenn heute schon etwas getan ist oder offen bleibt.
  const abendDa = !an || Number(berlinJetzt(liste.jetzt ? new Date(liste.jetzt).getTime() : Date.now()).uhr.slice(0, 2)) >= 14 || abend.saetze.some((s) => s.id !== "morgen" && s.zahl > 0);

  const anlegen = () => {
    if (typeof onNeu !== "function") return;
    const rhythmus = tag === "t" ? { taeglich: true, uhrzeit } : { wochentag: Number(tag), uhrzeit };
    const refus = onNeu({ satz, rhythmus });
    setFehler(refus || null);
    if (!refus) setSatz("");
  };

  return (
    <div className={an ? "jah jah-liste-eins" : "jah"} data-anker="assistent.heute">
      <section className="jah-teil" data-anker="assistent.heute.morgen">
        <h4 className="jah-h">{tt("Das Wichtigste für heute")}</h4>
        {an ? <HeuteListe {...liste} liste={eine} /> : !morgen
          ? <p className="ja-stumm">{tt("nicht gemessen")}</p>
          : <ul className="jah-liste">
            {morgen.lesungen.map((x) => (
              <li key={x.wort} className="jah-zeile">
                <span>{tt(x.wort)}</span>
                {x.gemessen ? <span className="ja-zahl" data-null={null0(x.zahl)}>{x.zahl}</span> : <span className="jah-nicht" title={x.fehlt ? tt(x.fehlt) : ""}>{tt("nicht gemessen")}</span>}
              </li>
            ))}
          </ul>}
      </section>

      {!abendDa ? null : <section className="jah-teil" data-anker="assistent.heute.abend">
        <h4 className="jah-h">{tt("Der Bericht des Abends")}</h4>
        <ul className="jah-liste">
          {abend.saetze.map((s) => (s.id === "morgen" && fuerMorgen !== null ? { ...s, text: "Wartet auf morgen", zahl: fuerMorgen, grenze: undefined } : s)).map((s) => (
            <li key={s.id} className={"jah-zeile" + (s.grenze ? " jah-grenze" : "")}>
              <span>{tt(s.text)}</span>
              {Number.isFinite(s.zahl) ? <span className="ja-zahl" data-null={null0(s.zahl)}>{s.zahl}</span> : null}
            </li>
          ))}
        </ul>
      </section>}

      {dauerKontoAn() ? <DauerKonto person={person} onVorbereiten={onKonto} busy={busy} /> : <section className="jah-teil" data-anker="assistent.heute.dauer">
        <h4 className="jah-h">{tt("Daueraufträge")}</h4>
        <p className="jah-sub">{tt("Wily bereitet zur Zeit vor und wartet jedes Mal auf dein Ja.")}</p>
        {dauer === null ? <p className="ja-stumm">{tt("Die Daueraufträge dieses Geräts sind nicht lesbar.")}</p> : null}
        {dauer && dauer.faellig.length ? (
          <ul className="jah-liste" data-anker="assistent.dauer.faellig">
            {dauer.faellig.map((f) => (
              <li key={f.auftrag.id} className="jah-zeile jah-faellig">
                <span className="jah-satz">{f.auftrag.satz}</span>
                <span className="jah-rh">{tt("fällig seit")} {datum(f.faelligSeit)}</span>
                {f.verpasst > 0 ? <span className="jah-rh">{tt("verpasst")} <span className="ja-zahl">{f.verpasst}</span></span> : null}
                {typeof onVorbereiten === "function"
                  ? <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.dauer.vorbereiten" disabled={busy}
                    onClick={() => onVorbereiten(f.auftrag)}>{tt("Jetzt vorbereiten")}</button>
                  : null}
              </li>
            ))}
          </ul>
        ) : null}
        {Array.isArray(dauerListe) && dauerListe.length ? (
          <ul className="jah-liste jah-dauer" data-anker="assistent.dauer">
            {dauerListe.map((a) => (
              <li key={a.id} className={"jah-zeile jah-" + a.stand}>
                <span className="jah-satz">{a.satz}</span>
                <Rhythmus r={a.rhythmus} />
                <span className="jah-rh" data-stand={ap ? a.stand : undefined}>{tt(a.stand === DAUER_STAND.AKTIV ? "aktiv" : a.stand === DAUER_STAND.PAUSIERT ? "pausiert" : "beendet")}</span>
                {typeof onStand === "function" && a.stand !== DAUER_STAND.BEENDET ? (
                  <span className="jah-gesten">
                    <button type="button" className="ja-btn" data-anker="assistent.dauer.pause"
                      onClick={() => onStand(a.id, a.stand === DAUER_STAND.AKTIV ? DAUER_STAND.PAUSIERT : DAUER_STAND.AKTIV)}>
                      {tt(a.stand === DAUER_STAND.AKTIV ? "Pausieren" : "Fortsetzen")}</button>
                    <button type="button" className="ja-btn" data-anker="assistent.dauer.beenden"
                      onClick={() => onStand(a.id, DAUER_STAND.BEENDET)}>{tt("Beenden")}</button>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (Array.isArray(dauerListe) ? <p className="ja-stumm" data-anker="assistent.dauer.leer">{tt("Noch kein Dauerauftrag auf diesem Gerät.")}</p> : null)}
        {typeof onNeu === "function" && Array.isArray(dauerListe) ? (
          <div className="jah-neu" data-anker="assistent.dauer.neu">
            <input className="inp" value={satz} placeholder={tt("Was soll Wily regelmäßig vorbereiten?")}
              aria-label={tt("Was soll Wily regelmäßig vorbereiten?")} onChange={(e) => setSatz(e.target.value)} />
            <JosanWahl className="jah-tag" value={tag} aria-label={tt("Tag")} onChange={(e) => setTag(e.target.value)}>
              {WOCHENTAGE.map((w, i) => <option key={w} value={String(i)}>{tt(w)}</option>)}
              <option value="t">{tt("Täglich")}</option>
            </JosanWahl>
            <ZeitFeld className="inp" value={uhrzeit} aria-label={tt("Uhrzeit")} onChange={(e) => setUhrzeit(e.target.value)} />
            <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.dauer.anlegen" disabled={!satz.trim()} onClick={anlegen}>{tt("Anlegen")}</button>
            {fehler ? <p className="ja-hinweis" role="alert">{tt(fehler.text || "")}</p> : null}
          </div>
        ) : null}
        {dauerauftragServerAn() ? <VorbereitungenServer dauerListe={dauerListe} onVorbereiten={onVorbereiten} busy={busy} /> : null}
      </section>}
    </div>
  );
}
