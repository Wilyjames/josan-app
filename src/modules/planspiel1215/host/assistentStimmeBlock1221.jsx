// ============================================================
//  L10 P-V2-ASSISTENT-STIMME · 21.12.2026 — le BLOC « Josan-Assistent fragen » du lieu « Stimme » du Planspiel (monté par
//  ./assistentStimmeAnsicht1221.jsx, clé planspiel:v2_assistent_stimme_1221 AN seulement ; AUS : jamais chargé).
//  CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS, liste INCHANGÉE — COORD2 n°146) : ce fichier est HORS de src/modules/v2 et
//  n'importe RIEN de la V2. La réponse passe par la PORTE DES DOMAINES de l'Assistent, lib/assistent/wissen/stellen.js
//  (`wissenStellenFuerDomain`, hôte inscrit vers v2/anschluss/assistent.js) : son domaine « v2_verdikte » = V2_DOMAENE.leser
//  (v2Antworten + son cadre ; sa clé concept:v2_assistent_1218), le même lecteur qu'avant, avec le droit du profil (vue « plan »).
//  L'état déjà chargé (appStand) vient du lecteur des Quartiere de ./innenMotor.jsx (MONTAGE_LESER.quartiere, sa cible V2 inscrite).
//  « So wurde gerechnet » : les lignes de cadre que la réponse porte déjà (mitRahmen, clé concept:v2_audit_14_15_1219).
//  Rien n'est exécuté ni écrit. Rem et var(--fs-*), 1px seulement ; aucune liste déroulante.
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → gedaechtnis/rahmenZeilen.js.
//  Clé fix:planspiel_l10_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = le bloc ci-dessus à l'octet, aucun module
//  V2 chargé (import() dynamique, jamais exécuté) ; AN = une réponse qui porte son cadre (`rahmen`) sans ses lignes : « So wurde
//  gerechnet » montre les six lignes de rahmenZeilen (Stand, Umfang, Quelle, Rechnung, Fehlende Daten, Vorgeschlagene Aktion).
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { wissenStellenFuerDomain, aktiveDomaenen } from "../../../lib/assistent/wissen/stellen.js";
import { MONTAGE_LESER } from "./innenMotor.jsx";

/** Le domaine V2 de l'Assistent (id de V2_DOMAENE, v2/anschluss/assistent.js) et sa clé — littéraux : le banc tient l'égalité. */
export const V2_DOMAENE_ID = "v2_verdikte";
export const V2_ASSISTENT_SCHALTER = "concept:v2_assistent_1218";

export const BLOCK_ID = "ps-assistent-1221";
export const TEXT = Object.freeze({
  titel: "Josan-Assistent fragen",
  satz: "Stell eine Frage zur Woche. Josan antwortet mit den Zahlen des Zwillings und sagt, woher sie kommen. Josan führt nichts aus: eine Bitte um eine Aktion wird nur geprüft.",
  beispiele: "Beispiele, eines je Fragetyp",
  eingabe: "Deine Frage",
  fragen: "Fragen",
  leer: "Noch keine Frage gestellt.",
  rahmen: "So wurde gerechnet",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
  rahmenAus: "So wurde gerechnet: hier nicht verfügbar.",   // le cadre lisible vient de la réponse (mitRahmen, clé concept:v2_audit_14_15_1219) ; sans lui, rien n'est inventé
});
/** Un exemple par type de question du concept 15.3 (gedaechtnis/assistent.js FRAGETYPEN), plus « einstellen » et une demande de geste. */
export const BEISPIELE = Object.freeze([
  { typ: "baustelle_annehmen", wort: "Baustelle annehmen?", frage: "Können wir die neue Baustelle annehmen?" },
  { typ: "bestaetigungen_sinken", wort: "Bestätigungen sinken", frage: "Warum sinken die Bestätigungen?" },
  { typ: "entscheidungen_vor", wort: "Entscheidungen bis …", frage: "Welche Entscheidungen muss ich bis 12 Uhr treffen?" },
  { typ: "fahrer_faellt_aus", wort: "Fahrer fällt aus", frage: "Was tun, wenn ein Fahrer ausfällt?" },
  { typ: "investition", wort: "Anschaffung", frage: "Sollen wir ein zweites Fahrzeug anschaffen?" },
  { typ: "nach_entscheidung", wort: "Nach der Entscheidung", frage: "Was ist nach meiner Entscheidung passiert?" },
  { typ: "einstellen", wort: "Personal einstellen?", frage: "Sollen wir Personal einstellen?" },
  { typ: "anwendung", wort: "Aktion (nur geprüft)", frage: "Trag die Schicht jetzt in den Wochenplan ein." },
]);

export const ASSISTENT_CSS = `
.ps1215 .ps-as{display:flex;flex-direction:column;gap:.75rem;margin:.75rem;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.875rem;color:var(--tx-body,#B9CEDC)}
.ps1215 .ps-as h2{margin:0;font-size:var(--fs-lg);line-height:1.25;color:var(--tinte,#E8F1F7)}
.ps1215 .ps-as h3{margin:0;font-size:var(--fs-md);line-height:1.3;color:var(--tinte,#E8F1F7)}
.ps1215 .ps-as p{margin:0;font-size:var(--fs-sm);line-height:1.4}
.ps1215 .ps-as-aus{padding:.5rem .75rem;border:1px dashed var(--ps-rand2,#2A4A61);border-radius:.625rem;color:var(--tx-muted,#8FA6B8)}
.ps1215 .ps-as-reihe{display:flex;flex-wrap:wrap;gap:.375rem}
.ps1215 .ps-as-reihe button,.ps1215 .ps-as-form button{min-height:2.75rem;padding:.375rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-sm);cursor:pointer;text-align:left}
.ps1215 .ps-as-reihe button[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#E8F1F7)}
.ps1215 .ps-as-form{display:flex;flex-direction:column;gap:.375rem}
.ps1215 .ps-as-form label{font-size:var(--fs-sm)}
.ps1215 .ps-as-form input{min-height:2.75rem;padding:.5rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.625rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-md);min-width:0}
.ps1215 .ps-as-antwort{display:flex;flex-direction:column;gap:.375rem;padding:.625rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.75rem}
.ps1215 .ps-as-antwort b{color:var(--tinte,#E8F1F7);font-size:var(--fs-md)}
.ps1215 .ps-as-antwort ul{margin:0;padding-left:1.125rem;display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm);overflow-wrap:anywhere}
`;

/** L'état que l'app a déjà chargé, à la forme `welt` de l'Assistent (standAusWelt) ; rien lu → welt sans data (« nicht gelesen »). */
export function weltAusStand(s, jetzt) {
  if (!s || typeof s !== "object" || !Array.isArray(s.weeks)) return { jetzt };
  return { data: { weeks: s.weeks, stammdaten: s.sd || null }, verfuegbarkeit: s.verf || null, antraege: Array.isArray(s.antraege) ? s.antraege : null, qualis: Array.isArray(s.qualis) ? s.qualis : null, jetzt };
}


/** Le lecteur par la porte des domaines : la réponse du domaine V2 ; sans droit, le refus de la porte ; domaine absent → null. */
export function stellenLeser(profil = null) {
  return (p, welt) => {
    const r = wissenStellenFuerDomain(V2_DOMAENE_ID, (p && p.text) || "", { drole: profil || null }, welt);
    if (!r) return null;
    if (r.refus) return { gemessen: false, kopf: r.refus.text, zeilen: [], verweigert: true };
    return r.antwort || null;
  };
}
const domaeneDa = () => aktiveDomaenen().some((d) => d && d.id === V2_DOMAENE_ID);   // clé concept:v2_assistent_1218 (lue par la porte)

/** L'état déjà chargé : la fonction appStand du lecteur des Quartiere, chargée une fois (à l'ouverture du lieu). */
let STAND = null, LADEN = null;
export function standLaden(leser = MONTAGE_LESER) {
  if (!LADEN) LADEN = Promise.resolve().then(() => leser.quartiere()).then((L) => { STAND = L && typeof L.stand === "function" ? L.stand : null; }, () => { LADEN = null; });
  return LADEN;
}
const standApp = () => { try { return STAND ? STAND() : null; } catch { return null; } };

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 du bloc. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l10_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge rahmenZeilen (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = import("../../v2/gedaechtnis/rahmenZeilen.js").then((r) => (ecransV2 = { rahmenZeilen: r.rahmenZeilen }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les modules déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(ja) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!ja || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [ja]);
  return ja ? (m || ecransV2) : null;
}

/** Règle d'écran TT.MM.JJJJ (rahmenZeilen écrit « Mo 21.12. 11:50 » tant que fix:datum_anzeige_1219 est AUS) : l'année de `datum`
 *  (minute epoch, Europe/Berlin) est ajoutée à la ligne « Stand » ; toute autre ligne, ou une date déjà complète, reste telle quelle. */
export function standMitJahr(text, datum) {
  const m = /^(Stand: \S+ \d{2}\.\d{2}\.)( \d{2}:\d{2})$/.exec(String(text || ""));
  if (!m || !Number.isInteger(datum)) return text;
  let j = ""; try { j = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric" }).format(new Date(datum * 60000)); } catch { return text; }
  return /^\d{4}$/.test(j) ? `${m[1]}${j}${m[2]}` : text;
}

function Antwort({ a, m = null }) {
  if (!a) return <p role="status">{TEXT.leer}</p>;
  const zeilen = Array.isArray(a.zeilen) ? a.zeilen.filter((z) => z && !z.rahmen) : [];
  let rahmen = Array.isArray(a.zeilen) ? a.zeilen.filter((z) => z && z.rahmen) : [];
  if (!rahmen.length && a.rahmen && m) { try { rahmen = m.rahmenZeilen(a.rahmen).map((z) => ({ ...z, text: standMitJahr(z.text, a.rahmen.datum) })); } catch { rahmen = []; } }   // HÔTES 1221 (clé fix AN)
  return (
    <div className="ps-as-antwort" role="status" data-ps-antwort="" data-gemessen={a.gemessen ? "ja" : "nein"}>
      <b>{a.kopf}</b>
      {zeilen.length ? <ul>{zeilen.map((z, i) => <li key={i}>{z.text}</li>)}</ul> : null}
      {a.grenze ? <p>{a.grenze}</p> : null}
      {rahmen.length ? <><h3>{TEXT.rahmen}</h3><ul data-ps-rahmen="">{rahmen.map((z, i) => <li key={i}>{z.text}</li>)}</ul></> : a.rahmen ? <p className="ps-as-aus" data-ps-rahmen-aus="">{TEXT.rahmenAus}</p> : null}
    </div>
  );
}

/** Le bloc ; `leser`, `an`, `stand`, `jetzt` : portes des bancs (sinon l'app). `profil` : celui de la ville. `anfang` : la question déjà posée (bancs). */
export function AssistentBlock({ profil = null, leser = undefined, an = domaeneDa, stand = standApp, jetzt = () => new Date(), anfang = "" } = {}) {
  let k = false; try { k = an() === true; } catch { k = false; }
  const L = typeof leser === "function" ? leser : stellenLeser(profil);
  const fragen = (t) => { try { return L({ text: t }, weltAusStand(stand(), jetzt())) || { gemessen: false, kopf: TEXT.aus(V2_ASSISTENT_SCHALTER), zeilen: [] }; } catch { return { gemessen: false, kopf: "Antwort nicht gelesen: der Leser hat keine Antwort gegeben.", zeilen: [] }; } };
  const [text, setText] = useState(anfang);
  const [antwort, setAntwort] = useState(() => (k && anfang ? fragen(anfang) : null));
  const [typ, setTyp] = useState(null);
  const m = useEcransV2(k && ecransV2An());
  useEffect(() => { if (k && stand === standApp) standLaden(); }, [k, stand]);
  const los = (t, ty = null) => { setText(t); setTyp(ty); setAntwort(fragen(t)); };
  return (
    <section className="ps-as" id={BLOCK_ID} data-ps-assistent="" aria-label={TEXT.titel}>
      <style>{ASSISTENT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      {!k ? <p className="ps-as-aus" role="note" data-aus={V2_ASSISTENT_SCHALTER}>{TEXT.aus(V2_ASSISTENT_SCHALTER)}</p> : (
        <>
          <h3>{TEXT.beispiele}</h3>
          <div className="ps-as-reihe">{BEISPIELE.map((b) => <button key={b.typ} type="button" data-typ={b.typ} aria-pressed={typ === b.typ} onClick={() => los(b.frage, b.typ)}>{b.wort}</button>)}</div>
          <form className="ps-as-form" onSubmit={(e) => { e.preventDefault(); if (text.trim()) los(text.trim()); }}>
            <label htmlFor="ps-as-frage">{TEXT.eingabe}</label>
            <input id="ps-as-frage" type="text" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
            <button type="submit" data-geste="planspiel-assistent-fragen">{TEXT.fragen}</button>
          </form>
          <Antwort a={antwort} m={m} />
        </>
      )}
    </section>
  );
}
