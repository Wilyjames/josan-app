// BRANCHEMENTS (commit séparé) : tout ce qui suit la copie de TankBrut ne touche ni structure ni classes ;
// valeurs réelles (useKraftstoff, tankUebersicht) et gestionnaires uniquement.
// Feuilles tkNew / tkDet / tkKonto : pas encore convertibles (option de l'outil commun en attente) —
// en attendant, elles ouvrent les composants existants de kraftstoff/ (KraftstoffAnfrage, MeineAnfragen).
import { useState } from "react";
import "../ma-design/ma-stil.js";
import { euro } from "../../lib/format.js";
import { useKraftstoff } from "../kraftstoff/hooks.js";
import { statusInfo, anfrageZeitpunkt, belegFehlt } from "../kraftstoff/logic.js";
import { tankUebersicht, anfrageTitel, anfrageBetrag, zurAnfrageScrollen } from "../kraftstoff/tankHeld.js";
import KraftstoffAnfrage from "../kraftstoff/components/KraftstoffAnfrage.jsx";
import MeineAnfragen from "../kraftstoff/components/MeineAnfragen.jsx";

const STATUS_KLASSE = { eingereicht: "md-o", angenommen: "md-g", ausgezahlt: "md-g", beleg_erhalten: "md-b", abgeschlossen: "md-p", abgelehnt: "md-r" };
const MEINE_WOCHE_BEREIT = false;   // manque : la ligne « Meine Woche » (VerbrauchMeineWoche) n'est pas extraite en données
const tagKurz = (a) => {
  const t = anfrageZeitpunkt(a);
  const d = t ? new Date(t) : null;
  return d && !isNaN(d.getTime()) ? d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" }) : "";
};
const kmText = (a) => (a.kmBerechnet != null ? "≈ " + String(a.kmBerechnet).replace(".", ",") + " km" + (a.hinRueck ? " ⇄" : "") : "");

export default function TankMa({ me, name, sd, toast, nurLesen = false, mitKopf = false }) {
  const [ansicht, setAnsicht] = useState("bild");
  const kf = useKraftstoff(me);
  const laedt = kf.laedt;
  const anfragen = kf.anfragen || [];
  const u = tankUebersicht({ anfragen, saldo: kf.saldo, jetzt: new Date() });
  const n = u.fehlt.length;
  const beleg = (id) => { setAnsicht("liste"); setTimeout(() => zurAnfrageScrollen(id), 60); };
  if (ansicht === "neu") return <KraftstoffAnfrage me={me} name={name} sd={sd} toast={toast} onFertig={() => setAnsicht("bild")} />;
  if (ansicht === "liste") return (
    <div className="mad">
      <button type="button" className="linkbtn" onClick={() => setAnsicht("bild")}>‹ Tank</button>
      <MeineAnfragen me={me} toast={toast} nurLesen={nurLesen} />
    </div>
  );
  return (
    <div className="mad">
      {mitKopf && (
      <header className="md-top">
        <span className="md-hi">
          <small>
            {"Mo., 09.11.2026"}
          </small>
          <b>
            {"Tank"}
          </b>
        </span>
        <button className="md-ib" data-a="open" data-v="bell" aria-label="Benachrichtigungen">
          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          <i className="md-dotn">
            {"5"}
          </i>
        </button>
        <button className="md-avb" data-a="tab" data-v="profil" aria-label="Profil">
          <span className="md-av">
            {"13"}
          </span>
        </button>
      </header>
      )}
      <div className="md-page">
        <section className="md-hero md-tkh">
          <div className="md-k">
            {"Kraftstoff"}
          </div>
          <h2>
            {"Erst anfragen,"}
            <br />
            {"dann tanken."}
          </h2>
          <p className="md-hp">
            {"Die Disposition prüft die Anfrage und sendet dir das Geld. Danach schickst du den Beleg in Team."}
          </p>
          <button className="md-btn md-gold md-hcta" data-a="tkNew" disabled={nurLesen} onClick={() => setAnsicht("neu")}>
            <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {"Neue Anfrage"}
          </button>
          <div className="md-hst md-c3">
            <button data-a="tkJump" data-v="pruef" onClick={() => setAnsicht("liste")}>
              <b>
                {laedt ? "…" : u.inPruefung}
              </b>
              <small>
                {"in Prüfung"}
              </small>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className={n ? "md-warn" : ""} data-a="tf" data-v="tank" onClick={() => (n ? beleg(u.fehlt[0].anfrage.id) : setAnsicht("liste"))}>
              <b>
                {laedt ? "…" : n}
              </b>
              <small>
                {n === 1 ? "Beleg offen" : "Belege offen"}
              </small>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button data-a="tkKonto" onClick={() => setAnsicht("liste")}>
              <b className={u.saldo < 0 ? "md-neg" : ""}>
                {laedt ? "…" : euro(u.saldo)}
              </b>
              <small>
                {"Mein Konto"}
              </small>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>
        {n > 0 && (
        <section className="md-card md-tkw">
          <div className="md-sec-h">
            <h3>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
              </svg>
              {"Tankbeleg fehlt (" + n + ")"}
            </h3>
          </div>
          <p className="md-lead">
            {"Geld wurde ausgezahlt, der Beleg fehlt noch. Beleg fotografieren und in Team zur Anfrage senden."}
          </p>
          <div className="md-rows">
            {u.fehlt.map(({ anfrage: a, stufe }) => (
              <div key={a.id} className="md-tkm" role="button" tabIndex="0" data-a="tkDet" data-v={a.id} onClick={() => beleg(a.id)}>
                <span className="md-ri md-r">
                  <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                    <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                  </svg>
                </span>
                <span className="md-tx">
                  <b>
                    {anfrageTitel(a)}
                  </b>
                  <small>
                    {(a.nummer ? a.nummer + " · " : "") + euro(anfrageBetrag(a)) + " am " + tagKurz(a)}
                  </small>
                  <span className={"md-mst " + (stufe.dringend ? "md-r" : "md-o")}>
                    {stufe.titel}
                  </span>
                </span>
                <button className="md-mini md-gold" data-a="tkBeleg" data-v={a.id} disabled={nurLesen} onClick={(e) => { e.stopPropagation(); beleg(a.id); }}>
                  {"Senden"}
                </button>
              </div>
            ))}
          </div>
        </section>
        )}
        {MEINE_WOCHE_BEREIT && (
        <section className="md-card">
          <div className="md-sec-h">
            <h3>
              {"Meine Woche · Kraftstoff"}
            </h3>
            <small>
              {"KW 46"}
            </small>
          </div>
          <div className="md-tkwk">
            <button className="" data-a="tkWk" data-v="schaetz">
              <small>
                {"Schätzung"}
              </small>
              <b>
                {"28,05 €"}
              </b>
              <span>
                {"1 Fahrt mit Auto · 152 km"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="" data-a="tkWk" data-v="ausg">
              <small>
                {"Ausgezahlt (Schicht)"}
              </small>
              <b>
                {"0,00 €"}
              </b>
              <span>
                {"noch nichts ausgezahlt"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="" data-a="tkWk" data-v="ohne">
              <small>
                {"Ausgezahlt (ohne Auto)"}
              </small>
              <b>
                {"0,00 €"}
              </b>
              <span>
                {"Schicht ohne „Du fährst“"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="" data-a="tkWk" data-v="auss">
              <small>
                {"Außerhalb des Plans"}
              </small>
              <b>
                {"0,00 €"}
              </b>
              <span>
                {"Besonderheiten"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button className="md-on" data-a="tkWk" data-v="rest">
              <small>
                {"Rest"}
              </small>
              <b>
                {"—"}
              </b>
              <span>
                {"noch nichts ausgezahlt"}
              </span>
              <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
          <p className="md-lead">
            {"KA-124 wartet auf die Prüfung (Vorschlag 14,77 €). Tippe auf eine Zahl für die Details."}
          </p>
        </section>
        )}
        <section className="md-card" id="tk-liste">
          <div className="md-sec-h">
            <h3>
              {"Meine Anfragen"}
            </h3>
            <small>
              {anfragen.length}
            </small>
          </div>
          <div className="md-tkl">
            {anfragen.map((a) => {
              const st = statusInfo(a.status);
              const fehlt = belegFehlt(a);
              return (
                  <button key={a.id} className="md-tkc" data-a="tkDet" data-v={a.id} onClick={() => setAnsicht("liste")}>
                    <span className={"md-tkc-i " + (a.besonderheit ? "md-bes" : "md-schicht")}>
                      {a.besonderheit ? <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9-4.9-1.8 4.9-1.8z" />
                        <path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                      </svg> : <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
                        <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
                      </svg>}
                    </span>
                    <span className="md-tx">
                      <span className="md-l1">
                        <b>
                          {anfrageTitel(a)}
                        </b>
                        <span className={"md-mst " + (STATUS_KLASSE[a.status] || "")}>
                          {st.label}
                        </span>
                      </span>
                      <small>
                        {(a.nummer ? a.nummer + " · " : "") + tagKurz(a) + (a.besonderheit ? (a.besonderheitGrund ? " · " + a.besonderheitGrund : "") : a.schichtInfo && a.schichtInfo.uhrzeit ? " · " + a.schichtInfo.uhrzeit : "")}
                      </small>
                      <span className="md-tkc-n">
                        {a.kmBerechnet != null && <i>
                          {kmText(a)}
                        </i>}
                        {a.betragVorschlag != null && a.betragFreigegeben == null && <i>
                          {"Vorschlag " + euro(a.betragVorschlag)}
                        </i>}
                        {a.betragFreigegeben != null && <i className="md-g">
                          {"✓ Freigegeben " + euro(a.betragFreigegeben)}
                        </i>}
                        {a.beleg && a.beleg.status !== "fehlt" && <i>
                          {"Beleg " + euro(a.beleg.belegBetrag)}
                        </i>}
                        {fehlt && <i className="md-r">
                          <svg className="md-i" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
                            <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
                          </svg>
                          {"Tankbeleg fehlt"}
                        </i>}
                      </span>
                      {a.status === "abgelehnt" && a.ablehnungsgrund && <span className="md-tkc-x">
                        {"✕ Ablehnungsgrund: " + a.ablehnungsgrund}
                      </span>}
                    </span>
                    <svg className="md-i md-chev" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
              );
            })}
          </div>
          <p className="md-lead" style={{ paddingBottom: "12px" }}>
            {"Neueste zuerst. Eine gesendete Anfrage kann man nicht ändern. Fragen dazu im Chat "}
            <b>
              {"Kraftstoff"}
            </b>
            {" in Team."}
          </p>
        </section>
        <section className="md-card">
          <div className="md-sec-h">
            <h3>
              {"Mein Kraftstoff-Konto"}
            </h3>
          </div>
          <button className="md-tkk" data-a="tkKonto" onClick={() => setAnsicht("liste")}>
            <b className={u.saldo < 0 ? "md-r" : ""}>
              {euro(u.saldo)}
            </b>
            <span>
              {u.saldo < 0 ? "Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet." : "Kein offener Betrag."}
            </span>
          </button>
          <button className="md-tkv" data-a="tkKonto" onClick={() => setAnsicht("liste")}>
            {"Verlauf ansehen (" + (kf.bewegungen || []).length + ")"}
          </button>
        </section>
        <div style={{ height: "6px" }} />
      </div>
    </div>
  );
}
