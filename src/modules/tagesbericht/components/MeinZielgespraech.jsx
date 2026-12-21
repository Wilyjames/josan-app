// ============================================================
//  TAGESBERICHT · E4 · « Mein Zielgespräch » — le panneau de la personne (25.11.2026), dans Mein Tagesbericht,
//  SOUS la clé tagesbericht:zielgespraech (avec tagesbericht:modul et tagesbericht:ziele ; AUS : jamais monté).
//  Ce que la personne fait, sur SON entretien seulement :
//    · préparer (privé jusqu'à « Für das Gespräch freigeben ») : marquer ses objectifs à aborder, « Meine Punkte »
//      (Unterstützung, Wünsche, Weiterbildung) ;
//    · lire le protocole une fois clos par la GF, puis le BESTÄTIGEN (les Entwicklungsziele convenus naissent) ou
//      joindre une STELLUNGNAHME (son texte reste joint, la GF ne le change pas) — dans les 14 jours.
//  Aucune note, aucune échelle, aucun classement. Replié par défaut ; rien n'est gardé sur l'appareil.
// ============================================================
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DiktatFuer } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import { quartalVon } from "../ziele.js";
import { useZiele } from "../hooks.js";
import { istFehler } from "../repository.js";
import { useZielgespraeche, useZielgespraechSchreiben } from "../zielgespraechHooks.js";
import { datumDe, statusAnzeige, ZG_ZWECK_SATZ } from "../zielgespraech.js";
import { ProtokollAnsicht } from "./ZielgespraechTeile.jsx";

const meldungAus = (r) => (istFehler(r) ? { text: r.fehler, fehler: true } : { text: tt("Gespeichert"), fehler: false });
function Meldung({ m }) {
  return m ? <span className={m.fehler ? "tb-fehler" : "tb-gespeichert"} role={m.fehler ? "alert" : "status"}>{m.text}</span> : null;
}

function Vorbereitung({ g, ziele, schreiben }) {
  const basis = "tb-zgv-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const v = g.vorbereitung || {};
  const [markiert, setMarkiert] = useState(() => new Set(Array.isArray(v.markiert) ? v.markiert : []));
  const [punkte, setPunkte] = useState(v.punkte || "");
  const [m, setM] = useState(null);
  const umschalten = (id) => setMarkiert((alt) => { const n = new Set(alt); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const speichern = () => schreiben({ art: "vorbereiten", id: g.id, version: g.version, markiert: [...markiert], punkte });
  return (
    <div className="tb-ziel-form">
      <p className="tb-hinweis">{tt("Privat — die Geschäftsführung sieht deine Vorbereitung erst, wenn du sie freigibst.")}</p>
      {ziele.length ? (
        <fieldset className="tb-zg-teil">
          <legend className="tb-feld-label">{tt("Ansprechen")}</legend>
          {ziele.map((z) => (
            <label key={z.id} className="tb-ziel-check">
              <input type="checkbox" checked={markiert.has(z.id)} onChange={() => umschalten(z.id)} />
              {" "}{z.titel}
            </label>
          ))}
        </fieldset>
      ) : null}
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-p"}>{tt("Meine Punkte (Unterstützung, Wünsche, Weiterbildung)")}</label>
        <textarea id={basis + "-p"} className="tb-ziel-eingabe" rows={4} maxLength={2000} value={punkte} onChange={(e) => setPunkte(e.target.value)} />
        <DiktatFuer feldId={basis + "-p"} feldLabel={tt("Meine Punkte")} />
      </div>
      <div className="tb-zg-aktionen">
        <button type="button" className="tb-knopf" onClick={async () => setM(meldungAus(await speichern()))}>{tt("Speichern")}</button>
        <button type="button" className="tb-knopf tb-knopf-prim" onClick={async () => {
          const r = await speichern();
          if (istFehler(r)) { setM(meldungAus(r)); return; }
          setM(meldungAus(await schreiben({ art: "freigeben", id: g.id, version: r.version })));
        }}>{tt("Für das Gespräch freigeben")}</button>
      </div>
      <Meldung m={m} />
    </div>
  );
}

function Antwort({ g, schreiben }) {
  const basis = "tb-zga-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [text, setText] = useState("");
  const [m, setM] = useState(null);
  // TB-3 (décision TB.2 n° 3) : le bouton fermé dit pourquoi, en title ET en ligne visible (au doigt), nommée par le
  // bouton fermé seulement (aria-describedby), comme JosanAbendKarte. Le motif est celui du serveur et de la démo
  // (tagesbericht_zielgespraech_schreiben, zielgespraechRepository : « Stellungnahme: Text (1 bis 2000 Zeichen) »).
  const motiv = !text.trim() ? tt("Stellungnahme: Text (1 bis 2000 Zeichen)") : undefined;
  return (
    <div className="tb-ziel-form">
      <p className="tb-hinweis">{tt("Bitte bis")} {datumDe(g.frist_bis)} {tt("bestätigen oder eine Stellungnahme anfügen. Ohne Antwort gilt das Protokoll als „nicht bestätigt“ — ohne Folgen.")}</p>
      <div className="tb-zg-aktionen">
        <button type="button" className="tb-knopf tb-knopf-prim"
          onClick={async () => setM(meldungAus(await schreiben({ art: "bestaetigen", id: g.id, version: g.version })))}>
          {tt("Protokoll bestätigen")}
        </button>
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-s"}>{tt("Stellungnahme (statt Bestätigung)")}</label>
        <textarea id={basis + "-s"} className="tb-ziel-eingabe" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
        <DiktatFuer feldId={basis + "-s"} feldLabel={tt("Stellungnahme")} />
      </div>
      <div className="tb-zg-aktionen">
        <button type="button" className="tb-knopf" disabled={!text.trim()} title={motiv} aria-describedby={motiv ? basis + "-grund" : undefined}
          onClick={async () => setM(meldungAus(await schreiben({ art: "stellungnahme", id: g.id, version: g.version, text })))}>
          {tt("Stellungnahme senden")}
        </button>
      </div>
      {motiv ? <span id={basis + "-grund"} className="tb-hinweis" data-anker="tagesbericht.zielgespraech.grund">{motiv}</span> : null}
      <Meldung m={m} />
    </div>
  );
}

/**
 * @param {{ heute:string, profilId?:string|null, offenStart?:boolean }} props
 */
export default function MeinZielgespraech({ heute, profilId = null, offenStart = false }) {
  const basis = "tb-mzg-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [offen, setOffen] = useState(!!offenStart);
  const q = quartalVon(heute);
  const { daten, laedt, fehler } = useZielgespraeche(null, { aktiv: offen });
  const { ziele: zDaten } = useZiele(q && q.von, q && q.bis, { aktiv: offen });
  const { schreiben } = useZielgespraechSchreiben();
  const eigeneZiele = useMemo(() => ((zDaten && Array.isArray(zDaten.ziele)) ? zDaten.ziele : [])
    .filter((z) => z.art === "funktion" || !profilId || z.profil_id === profilId), [zDaten, profilId]);
  const titel = useMemo(() => new Map(eigeneZiele.map((z) => [z.id, z.titel])), [eigeneZiele]);
  const liste = daten && Array.isArray(daten.gespraeche) ? daten.gespraeche : [];

  return (
    <section className="tb-zg" aria-labelledby={basis + "-t"} data-anker="tagesbericht.mein-zielgespraech">
      <button type="button" className="tb-knopf" id={basis + "-t"} aria-expanded={offen} aria-controls={basis + "-p"} onClick={() => setOffen((o) => !o)}>
        {tt("Mein Zielgespräch")}
      </button>
      {offen ? (
        <div id={basis + "-p"} className="tb-zg-inhalt">
          <p className="tb-ziel-zweck">{tt(ZG_ZWECK_SATZ)}</p>
          {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
          {laedt ? <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p> : null}
          {!laedt && !fehler && !liste.length ? <p className="tb-hinweis">{tt("Kein Zielgespräch geplant.")}</p> : null}
          <ul className="tb-zg-liste">
            {liste.map((g) => {
              const st = statusAnzeige(g);
              return (
                <li key={g.id + ":" + g.version} className={"tb-zg-karte" + (g.status === "geplant" ? "" : " tb-zg-karte--zu")}>
                  <div className="tb-zg-kopf">
                    <h4>{tt("Zielgespräch am")} {datumDe(g.datum)}</h4>
                    <span className="tb-zg-status">{tt(st.label)}</span>
                  </div>
                  {g.status === "geplant" && !g.vorbereitet ? <Vorbereitung g={g} ziele={eigeneZiele} schreiben={schreiben} /> : null}
                  {g.status === "geplant" && g.vorbereitet ? (
                    <p className="tb-zg-meta">{tt("Vorbereitung freigegeben am")} {datumDe(g.freigegeben_am)}</p>
                  ) : null}
                  {g.protokoll ? <ProtokollAnsicht protokoll={g.protokoll} titel={titel} /> : null}
                  {g.status === "gefuehrt" && !g.nicht_bestaetigt ? <Antwort g={g} schreiben={schreiben} /> : null}
                  {g.stellungnahme ? (
                    <div className="tb-zg-teil"><h5>{tt("Meine Stellungnahme")}</h5><p className="tb-zg-text">{g.stellungnahme}</p></div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
