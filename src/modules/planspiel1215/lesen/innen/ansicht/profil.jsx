// PLANSPIEL-3 · 18.12.2026 — vue spéciale PROFIL (sortie de PROFIL_INNEN / lesenProfilInnen), ordre de COORD.
// Le lecteur rend des OBJETS (ablaeufe { eigen, beteiligt, laufend, kommend, erledigt } ; objekte { arbeit, austausch,
// schirme, lohn, schwerpunkt }) : la vue générique ne sait pas les lire, cette vue les montre.
// Sections : « Meine Abläufe », « Beteiligt », « Laufend · Kommend · Erledigt », Austausch, Schirme, Schwerpunkt.
// Paie : objekte.lohn n'est JAMAIS affiché ; un Ablauf ou un pas de paie n'est pas nommé (seulement « bleibt in der
// Lohnbuchhaltung », avec leur nombre). Lecture seule. Clé planspiel:innen_ansicht_1218 (AUS), lue par l'hôte.
import InnenAnsicht, { form1220, label, umlautText, schrittText, WERT_TEXT } from "./InnenAnsicht.jsx";
import { pfadOder, SPEZIAL_CSS, tagKurz, liste, gelesen, NICHT_GELESEN } from "./_spezial.js";

const ZEIGEN = 24;   // au-delà, le reste est replié (même seuil que OFFEN_MAX de la vue générique)
const t = (s) => umlautText(String(s == null ? "" : s));

function Teil({ titel, anzahl, offen = false, children }) {
  return (
    <details className="p3a-teil" open={offen}>
      <summary><span>{titel}</span> <span className="p3a-leise">{anzahl}</span></summary>
      <div className="p3a-teilinhalt">{children}</div>
    </details>
  );
}

function AblaufListe({ liste: l }) {
  const ohneLohn = l.filter((a) => !a.lohn);
  const lohn = l.length - ohneLohn.length;
  const zeile = (a) => (
    <li key={a.id}>
      <strong>{t(a.name) || "Ablauf"}</strong>
      {liste(a.meineSchritte).filter((s) => !s.lohn).length ? (
        <ul className="p3a-namen">{liste(a.meineSchritte).filter((s) => !s.lohn).map((s) => <li key={s.nr}>{s.nr}. {schrittText(String(s.titel || ""))}</li>)}</ul>
      ) : null}
    </li>
  );
  return (
    <>
      <ul className="p3a-abl">{ohneLohn.slice(0, ZEIGEN).map(zeile)}</ul>
      {ohneLohn.length > ZEIGEN ? (
        <details><summary>{ohneLohn.length - ZEIGEN} weitere</summary><ul className="p3a-abl">{ohneLohn.slice(ZEIGEN).map(zeile)}</ul></details>
      ) : null}
      {lohn ? <p className="p3a-leise">{lohn} {lohn === 1 ? "Ablauf bleibt" : "Abläufe bleiben"} in der Lohnbuchhaltung (hier nicht gezeigt).</p> : null}
    </>
  );
}

function DossierListe({ wert, leer }) {
  if (!gelesen(wert)) return <p className="p3a-leise">{NICHT_GELESEN}</p>;
  const l = liste(wert).filter((e) => !e.lohn);
  const lohn = liste(wert).length - l.length;
  return (
    <>
      {l.length === 0 ? <p className="p3a-leise">{leer}</p> : (
        <ul>{l.map((e, i) => (
          <li key={e.ketteId || i}>{t(e.name || e.ablauf) || "Ablauf"}{e.schritt ? ` · ${t(e.schritt)}` : ""}
            {e.frist ? <span className="p3a-leise"> · Frist {tagKurz(e.frist)}</span> : null}{e.am ? <span className="p3a-leise"> · {tagKurz(e.am)}</span> : null}</li>
        ))}</ul>
      )}
      {lohn ? <p className="p3a-leise">{lohn} in der Lohnbuchhaltung (hier nicht gezeigt).</p> : null}
    </>
  );
}

const anzahlText = (v) => (gelesen(v) ? String(liste(v).length) : NICHT_GELESEN);

// K-INNEN-REAL 1220 (ordre n°136, clé fix:innen_real_1220 AN) : à la place du tableau « Austausch » (Gibt/Bekommt/Meldet = pas du
// catalogue), la réalité Kraftstoff de la semaine (profil Kraftstoff) et « Zusammenarbeit laut Ablauf » en texte simple, sans ✓.
function RealListe({ R }) {
  const K = R.kraftstoff && typeof R.kraftstoff === "object" ? R.kraftstoff : null;
  const Z = R.zusammenarbeit, REAL_TEXT = R.texte && typeof R.texte === "object" ? R.texte : {};
  return (
    <>
      {K && (
        <Teil titel={REAL_TEXT.kraftstoffTitel} anzahl={String(liste(K.objekte).length)} offen>
          <ul>{liste(K.zeilen).map((z) => <li key={z}>{z}</li>)}</ul>
          {liste(K.objekte).length > 0 && <ul>{liste(K.objekte).map((o) => <li key={o.id}>{t(o.titel)}: {t(o.zustandText)}</li>)}</ul>}
          {liste(K.nichtGelesen).filter((x) => x === REAL_TEXT.verweigert).map((x) => <p className="p3a-leise" key={x}>{x}</p>)}
        </Teil>
      )}
      <Teil titel={REAL_TEXT.zusammenarbeitTitel} anzahl={gelesen(Z) ? String(liste(Z).length) : NICHT_GELESEN}>
        <p className="p3a-leise">{REAL_TEXT.zusammenarbeitHinweis}</p>
        {!gelesen(Z) ? <p className="p3a-leise">{NICHT_GELESEN}</p> : liste(Z).length === 0 ? <p className="p3a-leise">{REAL_TEXT.keineZusammenarbeit}</p>
          : <ul>{liste(Z).map((z) => <li key={z.mit}>{t(z.text)}</li>)}</ul>}
      </Teil>
    </>
  );
}

export function ProfilTeile({ innen }) {
  const A = innen && innen.ablaeufe && typeof innen.ablaeufe === "object" && !Array.isArray(innen.ablaeufe) ? innen.ablaeufe : {};
  const O = innen && innen.objekte && typeof innen.objekte === "object" && !Array.isArray(innen.objekte) ? innen.objekte : {};
  // O.lohn n'est JAMAIS lu ici (ordre de COORD)
  const eigen = liste(A.eigen), beteiligt = liste(A.beteiligt);
  const schwer = O.schwerpunkt;
  const R = innen && innen.real1220 && typeof innen.real1220 === "object" ? innen.real1220 : null;   // K-INNEN-REAL (fix:innen_real_1220 ; AUS : absent)
  return (
    <div className="p3a" data-teil="profil">
      <style>{SPEZIAL_CSS}</style>
      {schwer ? (
        <div className="p3a-band" aria-label="Schwerpunkt">
          <strong>Schwerpunkt</strong>
          {Array.isArray(schwer) ? schwer.map((s, i) => <span className="p3a-chip" key={i}>{t(typeof s === "string" ? s : s && (s.titel || s.name))}</span>)
            : <span>{t(typeof schwer === "string" ? schwer : (schwer.titel || schwer.satz || ""))}</span>}
        </div>
      ) : null}
      <Teil titel="Meine Abläufe" anzahl={anzahlText(A.eigen)} offen><AblaufListe liste={eigen} /></Teil>
      <Teil titel="Beteiligt" anzahl={anzahlText(A.beteiligt)}><AblaufListe liste={beteiligt} /></Teil>
      <Teil titel="Laufend · Kommend · Erledigt" anzahl={`${anzahlText(A.laufend)} · ${anzahlText(A.kommend)} · ${anzahlText(A.erledigt)}`} offen>
        <div className="p3a-karten">
          <div className="p3a-karte"><h4>Laufend</h4><DossierListe wert={A.laufend} leer="nichts in dieser KW" /></div>
          <div className="p3a-karte"><h4>Kommend</h4><DossierListe wert={A.kommend} leer="nichts in dieser KW" /></div>
          <div className="p3a-karte"><h4>Erledigt</h4><DossierListe wert={A.erledigt} leer="nichts in dieser KW" /></div>
        </div>
      </Teil>
      {R ? <RealListe R={R} /> : <Teil titel="Austausch" anzahl={anzahlText(O.austausch)} offen>
        {!gelesen(O.austausch) ? <p className="p3a-leise">{NICHT_GELESEN}</p> : (
          <div className="p3a-gitterhuelle">
            <table className="p3a-gitter">
              <thead><tr><th scope="col">Mit</th><th scope="col">{label(WERT_TEXT, "gibt")}</th><th scope="col">{label(WERT_TEXT, "bekommt")}</th><th scope="col">{label(WERT_TEXT, "meldet")}</th></tr></thead>
              <tbody>{liste(O.austausch).map((x, i) => (
                <tr key={x.mit || i}><th scope="row">{t(form1220(x.name || x.mit))}</th><td>{x.gibt ?? NICHT_GELESEN}</td><td>{x.bekommt ?? NICHT_GELESEN}</td><td>{x.meldet ?? NICHT_GELESEN}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Teil>}
      <Teil titel="Schirme" anzahl={anzahlText(O.schirme)}>
        {!gelesen(O.schirme) ? <p className="p3a-leise">{NICHT_GELESEN}</p> : liste(O.schirme).length === 0 ? <p className="p3a-leise">keine eigenen Schirme</p>
          : <ul>{liste(O.schirme).map((s) => <li key={s}>{label(WERT_TEXT, s)}</li>)}</ul>}
      </Teil>
    </div>
  );
}

/** La vue Profil complète : InnenAnsicht (PLANSPIEL-2) + les sections du profil ; les Abläufe sont montrés ici, pas en double. */
export default function ProfilAnsicht(props) {
  const I = props.innen || {};
  // la vue générique reçoit les Abläufe EN COURS de la KW (forme du contrat) ; le catalogue du profil est montré ici
  const A = I.ablaeufe && typeof I.ablaeufe === "object" && !Array.isArray(I.ablaeufe) ? I.ablaeufe : {};
  const laufend = gelesen(A.laufend) ? liste(A.laufend).filter((e) => !e.lohn).map((e, i) => ({
    ablaufId: e.ablaufId || e.ketteId || `laufend-${i}`, name: e.name || e.ablauf || "Ablauf", laufend: 1,
    schritte: e.schritt ? [{ nr: 1, titel: e.schritt, offen: 1 }] : [], objekte: e.ketteId ? [`kette:${e.ketteId}`] : [] })) : NICHT_GELESEN;
  const fuerGenerisch = I.verweigert ? I : { ...I, ablaeufe: laufend };
  return <InnenAnsicht {...props} innen={fuerGenerisch} pfad={pfadOder(props, "profil")} vorObjekten={I.verweigert ? null : <ProfilTeile innen={I} />} />;
}
