// BRANCHEMENTS (commit séparé) : tout ce qui suit la copie de TankBrut ne touche ni structure ni classes ;
// valeurs réelles (useKraftstoff, tankUebersicht) et gestionnaires uniquement.
// Feuilles tkDet / tkKonto : converties (TankBlattDetail, TankBlattKonto). FIX-TANK 08.11 (inventaire n°8, n°9, n°21) :
// « Neue Anfrage » ouvre l'assistant dans la feuille palette (TankBlattNeu, avec ✕) et « Beleg senden » la feuille
// palette du Beleg (TankBlattBeleg) ; « liste » ne remplace plus la page par MeineAnfragen : elle mène à la liste
// palette « Meine Anfragen » de cette page (#tk-liste). Banc : __tests__/tank-senden-palette.test.jsx.
import { maPlatzAn } from "../../lib/maPlatz1223.js"; import PlatzZu from "../ma-design/PlatzZu.jsx"; import { maWort } from "../../lib/maWorte1225.js";
import { useEffect, useState } from "react";
import useKaNummern from "./useKaNummern.js";
import { werkstattText } from "./werkstattText.js"; import { tasteKlick } from "./tasteKlick.js";
import { useBuero } from "./useBuero.js"; import { kopfDatum, kopfKuerzel, kopfGlocke } from "./kopfWerte.js";
import { euro } from "../../lib/format.js";
import { useKraftstoff, useFahrzeuge } from "../kraftstoff/hooks.js"; import { FUELREQ_KEY } from "../kraftstoff/repository.js"; import { NichtGeladen } from "../ma-design/NichtGeladen.jsx"; import { STRICH } from "../ma-design/nichtGeladenStand.js";   // MA-3 23.12 : nicht geladen ≠ 0
import { statusInfo, anfrageZeitpunkt, belegFehlt, fahrtenDerAnfrage, fahrtenFreigegebenDer, fahrtenText } from "../kraftstoff/logic.js"; import { tagAbsageAn, fahrtenAbgesagtDer, absageText } from "../kraftstoff/tagAbsage.js"; import { WARTET_AUF_NETZ } from "../kraftstoff/offlineWartend.js";   // T45.2 (AUS kraftstoff:tag_absage_grund_1119)
import { useMeineWoche } from "../kraftstoff/components/VerbrauchMeineWoche.jsx"; import { MeineKraftstoffWochen } from "../kraftstoff/components/KraftstoffDossier.jsx"; // M2.reste-non-fait : Wortlaut 523 ① (collé)
import { meineWocheKacheln, kwLabel } from "../kraftstoff/meineWoche.js";
import { tankUebersicht, anfrageTitel, anfrageBetrag, zurAnfrageScrollen } from "../kraftstoff/tankHeld.js";
import Blatt from "./Blatt.jsx"; import { leerSatz, nichtAllesGeladen, QUELLE } from "../../lib/planUngelesen.js"; import { tankPremiumAn, tankPremiumAttr, tankHilfe, TankLeerZeile, TANK_GUTHABEN_SATZ } from "./tankPremium1214.jsx";   // HOTFIX 14.12 hotfix:tank_ma_premium_1214 (AUS : rien)
import TankBlattKonto from "./TankBlattKonto.jsx";
import TankBlattDetail from "./TankBlattDetail.jsx";
import TankBlattBeleg from "./TankBlattBeleg.jsx";
import TankBlattNeu from "./TankBlattNeu.jsx";
import TankBlattFil from "./TankBlattFil.jsx";
import TankBelegAkte from "./TankBelegAkte.jsx"; import { markeText } from "../kraftstoff/belegStellvertretend.js";   // M3 27.11 : la marque « im Auftrag » sur SA transaction (rien sans marque)
import { letzteAblehnung } from "../kraftstoff/belegAblehnen.js";   // M3 28.11 : « abgelehnt: <Grund> » sur SA transaction (rien sans refus)
import { TankBlattNotfall, TankMaAktionen } from "./TankNachtraeglich.jsx"; import { nachtraeglichAn } from "../kraftstoff/maNachtraeglich.js";   // T04 (12.11) : derrière read_from["kraftstoff:ma_nachtraeglich"] = "ein", AUS = rien de monté
import { korrekturAn, korrigierbar } from "../kraftstoff/anfrageKorrektur.js"; import "./ma-b3.css"; import { kfDesignAttr } from "../kraftstoff/kfDesign1211.js"; import "../kraftstoff/kf-design-1211.css"; /* HOTFIX 11.12 kraftstoff:design_1211 */   // HOTFIX TANK (C) 13.11 : derrière read_from["kraftstoff:anfrage_korrektur"] = "ein", AUS = rien de neuf

const STATUS_KLASSE = { eingereicht: "o", angenommen: "g", ausgezahlt: "g", beleg_erhalten: "b", abgeschlossen: "p", abgelehnt: "r" };
const tagKurz = (a) => {
  const t = anfrageZeitpunkt(a);
  const d = t ? new Date(t) : null;
  return d && !isNaN(d.getTime()) ? d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit" }) : "";
};
const kmText = (a) => (a.kmBerechnet != null && Number.isFinite(+a.kmBerechnet) ? "≈ " + (+a.kmBerechnet).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " km" + (a.hinRueck ? " ⇄" : "") : "");

// palette : das echte Minuszeichen (U+2212), nicht der Bindestrich von euro()
const minus = (t) => String(t).replace(/^-/, "\u2212");

export default function TankMa({ me, name, sd, toast, nurLesen = false, mitKopf = false, onTeam, onGlocke, onProfil, onZuSchichten = null, glockeZahl = 0 }) {
  const buero = useBuero(), platz = !buero && maPlatzAn();   // ma:platz_1223
  const t04 = !nurLesen && nachtraeglichAn(); const korr = !nurLesen && korrekturAn();
  const [ansicht, setAnsicht] = useState("bild");
  const [blatt, setBlatt] = useState(null);   // { art: "konto" } | { art: "det", id } | { art: "beleg", id }
  const kf = useKraftstoff(me);
  const fz = useFahrzeuge();
  const laedt = kf.laedt;
  const anfragen = useKaNummern(kf.anfragen || []);
  const fehlt = !!kf.gefallen && !anfragen.length && !(kf.bewegungen || []).length;   // MA-3 23.12
  const offen = laedt || !!kf.gefallen || kf.gelesen === false;   // MA-3 24.12 (S8, S9) : tant que ce n'est pas lu, aucun « 0 », aucun « kein offener Betrag »
  const u = tankUebersicht({ anfragen, saldo: kf.saldo, jetzt: new Date() });
  const n = u.fehlt.length; const P = tankPremiumAn();   // HOTFIX 14.12 : AUS = l'écran d'hier
  const mw = useMeineWoche({ me, name, sd });
  const kacheln = meineWocheKacheln(mw.z, { ungewiss: offen || nichtAllesGeladen(QUELLE.kraftstoff) });
  const pruef = anfragen.find((x) => x.status === "eingereicht" && !x.offlineWartend);   // MA-TELEFON 23.12 : une demande encore sur le téléphone n'est pas « in Prüfung »
  const wocheLead = mw.weeksQ.isError || mw.fehler ? "Dieser Bereich konnte nicht geladen werden."
    : !mw.weeksQ.data ? leerSatz("Keine Woche im Plan.", QUELLE.kraftstoff)
      : mw.laedt ? "Wird geladen …"
        : !mw.z ? leerSatz("Diese Woche keine Fahrt mit Auto im Plan.", QUELLE.kraftstoff)
          : (pruef ? (pruef.nummer ? pruef.nummer + " " : "") + "wartet auf die Prüfung" + (pruef.betragVorschlag != null ? " (Vorschlag " + euro(pruef.betragVorschlag) + ")" : "") + ". " : "") + "Tippe auf eine Zahl für die Details.";
  // 09.11 APRÈS-A (parité, point 1) : « Nachrichten zum Tankbeleg » ouvre LE fil de la transaction (TransaktionsChat, même chemin
  // serveur que l'ancien écran Kraftstoff du MA) ; sans transaction encore, le fil Kraftstoff de Team.
  // 09.11 APRÈS-A (parité 3) : « Zur Bestätigung » depuis Neue Anfrage — la feuille se ferme, le Plan s'ouvre sur la Schicht (comme KraftstoffBereich)
  const zurBestaetigung = onZuSchichten ? (z) => { setAnsicht("bild"); onZuSchichten(z); } : undefined;
  const fadenOeffnen = (id) => { const a = anfragen.find((x) => x.id === id); if (a && a.transaktion) setBlatt({ art: "fil", id }); else { setBlatt(null); if (onTeam) onTeam("kraftstoff"); } };
  const beleg = (id) => { if (nurLesen) { setAnsicht("liste"); setTimeout(() => zurAnfrageScrollen(id), 60); } else setBlatt({ art: "beleg", id }); };   // n° 16 : zurAnfrageScrollen vise la carte de #tk-liste (Correctifs G3)
  // « liste » : la page reste, elle défile jusqu'à la liste palette (#tk-liste) — plus d'écran de remplacement.
  useEffect(() => {
    if (ansicht !== "liste") return undefined;
    const t = setTimeout(() => { const el = typeof document !== "undefined" && document.getElementById("tk-liste"); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); setAnsicht("bild"); }, 30);
    return () => clearTimeout(t);
  }, [ansicht]);
  const hero = (
        <section className="mx-hero mx-tkh">
          <div className="mx-k">
            {"Kraftstoff"}
          </div>
          <h2>
            {"Erst anfragen,"}
            <br />
            {"dann tanken."}
          </h2>
          {platz ? null : <p className="mx-hp">
            {"Die Disposition prüft die Anfrage und sendet dir das Geld. Danach tippst du auf die Anfrage und sendest dort den Beleg („Beleg senden“)."}
          </p>}
          {!nurLesen && <button className="mx-btn gold mx-hcta" data-anker="ma-tank-neu" data-a="tkNew" onClick={() => setAnsicht("neu")}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {maWort("Neue Anfrage", "Tankgeld anfragen")}
          </button>}
          {!nurLesen && maEinfachAn() && <TankPlanVorschlag vorschlag={naechsteFahrtVorschlag(mw.z, { heute: heuteIso(), anfragen })} onAnfrage={() => setAnsicht("neu")} />}{/* J2 13.12 (Z1, concept ch. 6) : le montant proposé d'après le trajet planifié — ma:zwilling_einfach_1213 (AUS : rien) */}
          {t04 && <button className="mx-btn line mx-hcta" data-a="tkNotfall" onClick={() => setAnsicht("notfall")}>
            {maWort("Ohne Anfrage getankt?", "Tanken ohne Anfrage melden")}
          </button>}
          <div className="mx-hst c3">
            <button data-a="tkJump" data-v="pruef" onClick={() => setAnsicht("liste")}>
              <b>
                {laedt ? "…" : fehlt || (offen && !u.inPruefung) ? STRICH : u.inPruefung}
              </b>
              <small>
                {"in Prüfung"}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className={n ? "warn" : ""} data-a="tf" data-v="tank" onClick={() => (n ? beleg(u.fehlt[0].anfrage.id) : setAnsicht("liste"))}>
              <b>
                {laedt ? "…" : fehlt || (offen && !n) ? STRICH : n}
              </b>
              <small>
                {fehlt || laedt ? "Belege offen" : belegOffenWort(u.fehlt)}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button data-a="tkKonto" onClick={() => setBlatt({ art: "konto" })}>
              <b className={u.saldo < 0 ? "neg" : ""}>
                {laedt ? "…" : fehlt || (offen && !u.saldo) ? STRICH : minus(euro(u.saldo))}
              </b>
              <small>
                {"Mein Konto"}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>
  );
  const warn = n > 0 && (
        <section className="mx-card mx-tkw">
          <div className="mx-sec-h">
            <h3>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
              </svg>
              {"Tankbeleg fehlt (" + n + ")"}
            </h3>
          </div>
          <p className="mx-lead">
            {"Geld wurde ausgezahlt, der Beleg fehlt noch. Tippe auf die Anfrage, fotografiere den Beleg und tippe auf „Beleg senden“."}
          </p>
          <div className="mx-rows">
            {u.fehlt.map(({ anfrage: a, stufe }) => (
              <div key={a.id} className="mx-tkm" role="button" tabIndex="0" data-a="tkDet" data-v={a.id} onClick={() => setBlatt({ art: "det", id: a.id })} onKeyDown={tasteKlick(() => setBlatt({ art: "det", id: a.id }))}>
                <span className="mx-ri r">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                    <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                  </svg>
                </span>
                <span className="mx-tx">
                  <b>
                    {anfrageTitel(a)}
                  </b>
                  <small>
                    {(a.nummer ? a.nummer + " · " : "") + euro(anfrageBetrag(a)) + " am " + tagKurz(a)}
                    <br />{tankSatz(a)}
                  </small>
                  <span className={"mx-mst " + (stufe.dringend ? "r" : "o")}>
                    {stufe.tage >= 14 ? "seit zwei Wochen offen" : stufe.tage >= 7 ? "seit einer Woche offen" : stufe.titel}
                  </span>
                </span>
                {!nurLesen && <button className="mx-mini gold" data-a="tkBeleg" data-v={a.id} onClick={(e) => { e.stopPropagation(); beleg(a.id); }}>
                  {"Senden"}
                </button>}
              </div>
            ))}
          </div>
        </section>
  );
  const woche = P && !mw.weeksQ.isLoading && !mw.z ? <TankLeerZeile titel="Meine Woche · Kraftstoff" zusatz={kwLabel(mw.w && mw.w.weekTag)} text={wocheLead} /> : !mw.weeksQ.isLoading && (
        <section className="mx-card">
          <div className="mx-sec-h">
            <h3>
              {"Meine Woche · Kraftstoff"}
            </h3>
            <small>
              {kwLabel(mw.w && mw.w.weekTag)}
            </small>
          </div>
          <div className="mx-tkwk">
            {kacheln.map((k) => (
              <button key={k.key} className={k.key === "rest" ? "mx-on" : ""} data-a="tkWk" data-v={k.key} onClick={() => setAnsicht("liste")}>
                <small>
                  {k.label}
                </small>
                <b className={k.neg ? "neg" : ""}>
                  {k.wert}
                </b>
                <span>
                  {k.sub}
                </span>
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            ))}
          </div>
          <p className="mx-lead">
            {wocheLead}
          </p>
        </section>
  );
  const wochenArchiv = <MeineKraftstoffWochen me={me} name={name} karte leerZeile={P} />;   // M2.reste-non-fait : Wortlaut 523 ① — AUS kraftstoff:wochen_archiv : rend null
  const list = (
        <section className="mx-card" id="tk-liste" data-anker="ma-tank-anfragen">
          <div className="mx-sec-h">
            <h3>
              {"Meine Anfragen"}
            </h3>
            <small className={P ? "tkp-badge" : undefined}>
              {laedt ? "…" : fehlt || (offen && !anfragen.length) ? STRICH : anfragen.length}
            </small>
          </div>
          {fehlt && <NichtGeladen was="tank" quelle={FUELREQ_KEY} />}
          <div className="mx-tkl">
            {anfragen.map((a) => {
              const st = statusInfo(a.status);
              const fehlt = belegFehlt(a);
              return (
                  <button key={a.id} className="mx-tkc" data-a="tkDet" data-v={a.id} onClick={() => setBlatt({ art: "det", id: a.id })}>
                    <span className={"mx-tkc-i " + (a.besonderheit ? "bes" : "")}>
                      {a.besonderheit ? <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9-4.9-1.8 4.9-1.8z" />
                        <path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                      </svg> : <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
                        <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
                      </svg>}
                    </span>
                    <span className="mx-tx">
                      <span className="mx-l1">
                        <b>
                          {anfrageTitel(a)}
                        </b>
                        <span className={"mx-mst " + (a.zurueckgezogen ? "" : (STATUS_KLASSE[a.status] || ""))}>
                          {a.zurueckgezogen ? "zurückgezogen" : a.offlineWartend || a.belegWartet ? "⏳ " + WARTET_AUF_NETZ : st.label}
                        </span>
                      </span>
                      <small>
                        {(a.nummer ? a.nummer + " · " : "") + tagKurz(a) + (a.besonderheit ? (werkstattText(a) ? " · " + werkstattText(a) : "") : a.schichtInfo && a.schichtInfo.uhrzeit ? " · " + a.schichtInfo.uhrzeit : "")}
                      </small>
                      <span className="mx-tkc-n">
                        {a.kmBerechnet != null && <i>
                          {kmText(a)}
                        </i>}
                        {a.betragVorschlag != null && a.betragFreigegeben == null && <i>
                          {"Vorschlag " + euro(a.betragVorschlag) + (fahrtenText(fahrtenDerAnfrage(a)) ? " · " + fahrtenText(fahrtenDerAnfrage(a)) : "")}
                        </i>}{a.betragVorschlag == null && a.betragFreigegeben == null && fahrtenText(fahrtenDerAnfrage(a)) && <i data-testid="mx-tk-fahrten">{fahrtenText(fahrtenDerAnfrage(a))}</i>}
                        {a.betragFreigegeben != null && <i className="mx-g">
                          {"✓ Freigegeben " + euro(a.betragFreigegeben) + (fahrtenText(fahrtenDerAnfrage(a)) ? " — für " + (fahrtenText(fahrtenFreigegebenDer(a), { immer: true }) || "—") : "")}
                        </i>}{tagAbsageAn() && fahrtenAbgesagtDer(a).length > 0 && <i className="mx-r" data-testid="mx-tk-absage">{"✕ Abgesagt: " + absageText(fahrtenAbgesagtDer(a))}</i>}
                        {a.beleg && a.beleg.status !== "fehlt" && <i>
                          {"Beleg " + euro(a.beleg.belegBetrag) + (hatTeile(a.beleg) ? " · " + a.beleg.teile.length + (a.beleg.teile.length === 1 ? " Tankbeleg" : " Tankbelege") : "")}
                        </i>}{a.beleg && a.beleg.stellvertretend && <i data-testid="mx-tk-stellvertretend">{"🛈 " + markeText(a.beleg.stellvertretend)}</i>}{a.beleg && a.beleg.status === "fehlt" && letzteAblehnung(a.beleg) && <i className="mx-r" data-testid="mx-tk-abgelehnt">{"✕ abgelehnt: " + letzteAblehnung(a.beleg).grund}</i>}
                        {fehlt && <i className="mx-r">
                          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                            <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                          </svg>
                          {"Tankbeleg fehlt"}
                        </i>}
                      </span>
                      {(!fehlt || a.belegAbgewiesen) && tankSatz(a) && <small data-testid="mx-tk-info">{tankSatz(a)}</small>}
                      {a.status === "abgelehnt" && a.ablehnungsgrund && <span className="mx-tkc-x">
                        {"✕ Ablehnungsgrund: " + a.ablehnungsgrund}
                      </span>}
                    </span>
                    <svg className="mx-i mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
              );
            })}
          </div>
          <p className={P ? "mx-lead tkp-hilfe" : "mx-lead"} style={P ? undefined : { paddingBottom: "12px" }}>
            {P ? tankHilfe(t04) : t04 ? "Neueste zuerst. Solange eine Anfrage nicht bearbeitet ist, kannst du sie korrigieren oder zurückziehen. Fragen dazu im Chat " : "Neueste zuerst. Eine gesendete Anfrage kann man nicht ändern. Fragen dazu im Chat "}
            <b role="button" tabIndex={0} onClick={() => onTeam && onTeam("kraftstoff")} onKeyDown={tasteKlick(() => onTeam && onTeam("kraftstoff"))}>
              {"Kraftstoff"}
            </b>
            {P ? "" : " in Team."}
          </p>
        </section>
  );
  const konto = !fehlt && (
        <section className="mx-card" data-anker="ma-tank-konto">
          <div className="mx-sec-h">
            <h3>
              {"Mein Kraftstoff-Konto"}
            </h3>
          </div>
          <button className="mx-tkk" data-a="tkKonto" onClick={() => setBlatt({ art: "konto" })}>
            <b className={u.saldo < 0 ? "mx-r" : ""}>
              {laedt ? "…" : offen && !u.saldo ? STRICH : minus(euro(u.saldo))}
            </b>
            <span>
              {laedt ? "Wird geladen …" : offen && !u.saldo ? "Dein Konto konnte gerade nicht geladen werden." : u.saldo < 0 ? "Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet." : P && u.saldo > 0 ? TANK_GUTHABEN_SATZ : "Kein offener Betrag."}
            </span>
          </button>
          {offen && !(kf.bewegungen || []).length ? null : P && !(kf.bewegungen || []).length ? <span className="mx-tkv tkp-still" aria-disabled="true">{"Verlauf: noch keine Buchung"}</span> : <button className="mx-tkv" data-a="tkKonto" onClick={() => setBlatt({ art: "konto" })}>
            {"Verlauf ansehen (" + (kf.bewegungen || []).length + ")"}
          </button>}
        </section>
  );
  return (
    <div {...kfDesignAttr()}>
      {mitKopf && (
      <header className="mx-top" {...tankPremiumAttr(P)}>
        <span className="mx-hi">
          <small>
            {kopfDatum()}
          </small>
          <b>
            {"Tank"}
          </b>
        </span>
        <button className="mx-ib" data-a="open" data-v="bell" aria-label="Benachrichtigungen" onClick={() => onGlocke && onGlocke()}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          {kopfGlocke(glockeZahl) && <i className="mx-dotn">
            {kopfGlocke(glockeZahl)}
          </i>}
        </button>
        <button className="mx-avb" data-a="tab" data-v="profil" aria-label="Profil" onClick={() => onProfil && onProfil()}>
          <span className="mx-av">
            {kopfKuerzel((me && me.name) || name)}
          </span>
        </button>
      </header>
      )}
      <div className="mx-page" {...tankPremiumAttr(P)}>
        {buero ? (
          <>
            <div className="mx-col">
              {hero}
              {warn}
              {list}
            </div>
            <div className="mx-col">
              {P ? konto : <>{woche}{wochenArchiv}</>}
              {P ? <>{woche}{wochenArchiv}</> : konto}
            </div>
          </>
        ) : (
          <>
            {hero}
            {warn}
            {platz ? list : null}{P ? konto : <>{woche}{wochenArchiv}</>}
            {platz ? null : list}
            {P ? <>{woche}{wochenArchiv}</> : konto}
            {platz ? <PlatzZu titel="So geht es: erst anfragen, dann tanken" offen anker="ma-tank-so-gehts" text="Die Disposition prüft die Anfrage und sendet dir das Geld. Danach tippst du auf die Anfrage und sendest dort den Beleg („Beleg senden“)." /> : null}
            <div style={{ height: "6px" }} />
          </>
        )}
      </div>
      {blatt && (
        <Blatt onClose={() => setBlatt(null)}>
          {blatt.art === "konto" && fehlt && <NichtGeladen was="tank" quelle={FUELREQ_KEY} className="mx-nichtgeladen mx-ng-blatt" />}
          {blatt.art === "konto" && !fehlt && offen && !u.saldo && !(kf.bewegungen || []).length && <p className="mx-lead" role="status">{laedt ? "Wird geladen …" : "Dein Konto konnte gerade nicht geladen werden."}</p>}
          {blatt.art === "konto" && !fehlt && !(offen && !u.saldo && !(kf.bewegungen || []).length) && <TankBlattKonto saldo={u.saldo} bewegungen={kf.bewegungen || []} lohnabzuege={kf.lohnabzuege || []} saldoSatz={P && u.saldo > 0 ? TANK_GUTHABEN_SATZ : null}
            onClose={() => setBlatt(null)} onTeam={() => { setBlatt(null); onTeam && onTeam("kraftstoff"); }} />}
          {blatt.art === "det" && anfragen.find((x) => x.id === blatt.id) && <TankBlattDetail anfrage={anfragen.find((x) => x.id === blatt.id)} fahrzeug={((fz && fz.fahrzeuge) || []).find((f) => f.id === (anfragen.find((x) => x.id === blatt.id) || {}).fahrzeugId) || null}
            onClose={() => setBlatt(null)} onTeam={() => fadenOeffnen(blatt.id)}
            akte={<TankBelegAkte anfrage={anfragen.find((x) => x.id === blatt.id)} toast={toast} onTeilHinzufuegen={nurLesen ? null : kf.belegTeilHinzufuegen} />}
            onBeleg={(id) => { setBlatt(null); beleg(id); }} />}
          {blatt.art === "det" && t04 && anfragen.find((x) => x.id === blatt.id) && <TankMaAktionen anfrage={anfragen.find((x) => x.id === blatt.id)} me={me} toast={toast}
            onFertig={() => { setBlatt(null); kf.refresh && kf.refresh(); }} />} {blatt.art === "det" && korr && korrigierbar(anfragen.find((x) => x.id === blatt.id)) && ( <div className="mx-sh-f" data-hotfix-tank="korrektur"> <button type="button" className="mx-btn gold" data-a="tkAnfrageKorrigieren" onClick={() => setBlatt({ art: "korr", id: blatt.id })}>{"Anfrage korrigieren"}</button> </div>)} {blatt.art === "korr" && korr && korrigierbar(anfragen.find((x) => x.id === blatt.id)) && <TankBlattNeu me={me} name={name} sd={sd} toast={toast} korrektur={anfragen.find((x) => x.id === blatt.id)} onClose={() => setBlatt({ art: "det", id: blatt.id })} />}
          {blatt.art === "fil" && anfragen.find((x) => x.id === blatt.id) && <TankBlattFil anfrage={anfragen.find((x) => x.id === blatt.id)}
            chats={kf.chats || []} chatSenden={kf.chatSenden} name={(me && me.name) || name || ""} toast={toast} nurLesen={nurLesen}
            onClose={() => setBlatt(null)} onZurueck={() => setBlatt({ art: "det", id: blatt.id })} />}
          {blatt.art === "beleg" && anfragen.find((x) => x.id === blatt.id) && <TankBlattBeleg anfrage={anfragen.find((x) => x.id === blatt.id)}
            onEinreichen={kf.belegEinreichen} onErgaenzen={kf.belegErgaenzen} toast={toast} onClose={() => setBlatt(null)} />}
        </Blatt>
      )}
      {ansicht === "notfall" && t04 && (
        <Blatt onClose={() => setAnsicht("bild")}>
          <TankBlattNotfall me={me} name={name} toast={toast} onFertig={() => kf.refresh && kf.refresh()} onClose={() => setAnsicht("bild")} />
        </Blatt>
      )}
      {ansicht === "neu" && !nurLesen && (
        <Blatt onClose={() => setAnsicht("bild")}>
          <TankBlattNeu me={me} name={name} sd={sd} toast={toast} onZurBestaetigung={zurBestaetigung} onClose={() => setAnsicht("bild")} />
        </Blatt>
      )}
    </div>
  );
}
import { hatTeile } from "../kraftstoff/mehrereBelege.js";   // M9 (01.12) kraftstoff-mehrere-belege (hier : la somme des Teilbelege et leur nombre ; sans Teile, l'écran d'aujourd'hui)
import { tankSatz, belegOffenWort } from "../ma-design/infoSatz.js"; import TankPlanVorschlag from "./TankPlanVorschlag.jsx"; import { naechsteFahrtVorschlag } from "../kraftstoff/naechsteFahrt.js"; import { maEinfachAn } from "../maHeute/components/DeinStand.jsx"; import { heuteIso } from "../../lib/dates.js";   // J2 13.12 (Z1) : « Nach deinem Plan »
