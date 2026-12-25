// ============================================================
//  TAGESBERICHT · F4 — DiktatKnopf : le micro d'un champ, SUR L'APPAREIL seulement (concept v7 §4 « F2+ » ;
//  axe T5 §2.4 ; clé `tagesbericht:diktat`). Monté par TagEditor seulement si la clé est allumée ET si
//  diktat.lokalBereit() a répondu « available » : sinon, aucun bouton (pas de bouton gris, pas d'explication).
//
//  <DiktatKnopf feldLabel="…" onText={(endText) => …} speicher?={localStorage} w?={window} />
//  <DiktatZustimmungLeiste speicher?={localStorage} w?={window} /> — UNE fois par écran (TagEditor) : le seul
//  « Zustimmung zurückziehen » (relecture k97p N8). Le moteur parle toujours allemand (diktat.DIKTAT_SPRACHE, N10).
//
//  Sans accord sur cet appareil : « Diktieren » ouvre le texte d'accord (« Die Spracherkennung läuft nur auf
//  diesem Gerät. Es wird kein Ton gespeichert oder gesendet. ») — « Zustimmen und diktieren » / « Abbrechen ».
//  Accord donné : « Diktieren » écoute ; le texte provisoire se lit en gris sous le champ ; le texte FINAL va à
//  `onText` (c'est le texte de la personne : TagEditor l'ajoute au champ, l'enregistrement part comme après une
//  frappe). « Zustimmung zurückziehen » (une seule fois, DiktatZustimmungLeiste) retire l'accord. Aucun son gardé,
//  aucun son envoyé (diktat.js).
//  L'ACCORD EST UN SEUL pour tout l'écran : chaque micro s'abonne (diktat.zustimmungAbonnieren, et l'événement
//  `storage` pour un autre onglet) ; retiré sous un champ, les autres micros redemandent l'accord. Un moteur qui
//  répond « nicht_erlaubt » (accord retiré ailleurs) ramène le dialogue d'accord, avec un motif en allemand.
//  FOCUS : chaque changement d'état venu d'un geste rend le focus au bouton qui le continue (« Zustimmen und
//  diktieren », « Diktat beenden », puis « Diktieren ») — il ne retombe jamais sur la page.
//  Annonce : une seule région `role="status"`, toujours montée, dit l'état et le motif ; le texte provisoire se
//  lit à l'écran sans être annoncé mot à mot.
//
//  F4b (clé tagesbericht:diktat_online, décision de la GF du 27.11.2026) — prop `online` (posée seulement sous la clé) :
//  au CLIC, diktatOnline.diktatWeg() choisit le chemin local s'il est prêt (préféré), sinon la reconnaissance EN LIGNE du
//  navigateur, avec son accord DISTINCT (« Einverstanden » / « Abbrechen ») ; aucun objet de reconnaissance avant le clic.
//  Pendant l'écoute, le micro reste un micro, rouge et pulsé (tb-diktat-knopf--hoert) ; une erreur se lit sur la ligne
//  d'état (data-art="fehler"). `feldId` : le texte final va AU CURSEUR du champ (onText(text, [début, fin]) ; sans
//  onText, inséré dans le champ du DOM comme une frappe — DiktatFuer, pour les champs hors du TagEditor).
//  Sans `online` : le micro d'hier, mêmes octets, même comportement.
//  ZUSTIMMUNG IM TEAM (décision de la Geschäftsleitung du 27.11.2026) : sous la clé diktat_online, teamZustimmung() est
//  vrai — le clic sur le micro démarre directement (en ligne comme local), sans dialogue par personne ; TagEditor ne
//  monte alors aucune Leiste de retrait. Clé éteinte : l'accord par appareil d'hier, inchangé.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { lokalDiktieren, zustimmungLesen, zustimmungSetzen, zustimmungAbonnieren, geraetSpeicher, DIKTAT_ZUSTIMMUNG_TEXT, DIKTAT_ZUSTIMMUNG_KEY } from "../diktat.js";
// F4b (clé tagesbericht:diktat_online) : le repli EN LIGNE du navigateur, son accord distinct (diktatOnline.js).
import { onlineDiktieren, onlineZustimmungLesen, onlineZustimmungSetzen, onlineZustimmungAbonnieren, onlineMoeglich, diktatWeg, textEinsetzen, teamZustimmung,
  DIKTAT_ONLINE_ZUSTIMMUNG_TEXT, DIKTAT_ONLINE_ZUSTIMMUNG_KEY } from "../diktatOnline.js";
import { tagesberichtDiktatOnlineAn } from "../schalter.js"; import { diktatGeraet } from "../diktatGeraet.js"; import DiktatPruefen from "./DiktatPruefen.jsx";
// TB-3 (décision TB.2 n° 5) : au téléphone, « Diktieren » devient un bouton-icône compact (le micro de la maison, celui des
// Sprachnachrichten de dispoteam) ; au PC, le mot reste et l'icône est masquée (feuille §15). Le nom accessible ne change pas.
import AudioIcon from "../../dispoteam/audio/AudioIcon.jsx";

const GRUND_TEXT = Object.freeze({
  "fehler:no-speech": "Nichts gehört — bitte noch einmal.",
  "fehler:not-allowed": "Das Mikrofon ist für diese Seite gesperrt.",
  "fehler:audio-capture": "Kein Mikrofon gefunden.",
  "fehler:language-not-supported": "Diese Sprache erkennt das Gerät nicht.",
  nicht_erlaubt: "Die Zustimmung zum Diktat auf diesem Gerät fehlt — bitte zuerst zustimmen.",
  "fehler:geraet": "Die Spracherkennung konnte nicht geladen werden. Bitte Netz und freien Speicher prüfen, dann noch einmal.",
  nicht_lokal: "Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet.",
  nicht_verfuegbar: "Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet.",
});

/** F4b : les motifs du mode en ligne (une ligne claire ; micro refusé, pas de réseau, …). */
const GRUND_ONLINE = Object.freeze({
  "fehler:network": "Keine Internetverbindung — das Diktat über den Browser braucht Netz.",
  "fehler:not-allowed": "Das Mikrofon ist für diese Seite gesperrt — bitte im Browser erlauben.",
  "fehler:service-not-allowed": "Der Browser lässt die Spracherkennung hier nicht zu.",
  "fehler:audio-capture": "Kein Mikrofon gefunden.",
  "fehler:no-speech": "Nichts gehört — bitte noch einmal.",
  "fehler:language-not-supported": "Diese Sprache erkennt der Browser nicht.",
  "fehler:start": "Das Diktat konnte nicht starten — bitte noch einmal.",
  nicht_erlaubt: "Die Zustimmung zum Diktat über den Browser fehlt — bitte zuerst zustimmen.",
  nicht_verfuegbar: "Diktat ist in diesem Browser nicht verfügbar.",
});

/** F4b : le micro en ligne est-il à montrer ? Les trois clés ET une classe de reconnaissance (lecture seule, aucune sonde). */
export function diktatOnlineSichtbar(w) {
  try { const f = w || (typeof window === "undefined" ? null : window); return tagesberichtDiktatOnlineAn() && (diktatGeraet(f) || onlineMoeglich(f)); } catch { return false; }
}

/** F4b : la sélection d'un champ du DOM ([début, fin]) — elle reste lisible quand le focus est passé au micro. */
function auswahlLesen(feldId) {
  try {
    const el = feldId && typeof document !== "undefined" && typeof document.getElementById === "function" ? document.getElementById(feldId) : null;
    return el && typeof el.selectionStart === "number" ? [el.selectionStart, typeof el.selectionEnd === "number" ? el.selectionEnd : el.selectionStart] : null;
  } catch { return null; }
}

/** F4b : insérer le texte dicté au curseur d'un champ contrôlé par React, COMME UNE FRAPPE (setter natif + événement
 *  « input » : le onChange du champ le reçoit, rien d'autre n'est écrit). Rend la nouvelle fin d'insertion, ou null. */
function feldEinsetzen(feldId, text, stelle) {
  try {
    const el = feldId && typeof document !== "undefined" && typeof document.getElementById === "function" ? document.getElementById(feldId) : null;
    if (!el || typeof el.value !== "string") return null;
    let neu = textEinsetzen(el.value, text, stelle);
    if (typeof el.maxLength === "number" && el.maxLength > 0 && neu.length > el.maxLength) neu = neu.slice(0, el.maxLength);
    const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value");
    if (desc && typeof desc.set === "function") desc.set.call(el, neu); else el.value = neu;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return neu;
  } catch { return null; }
}

/** F4b : l'accord au mode en ligne, partagé par tous les micros de l'écran (et suivi d'un onglet à l'autre). */
export function useOnlineZustimmung(speicher, w) {
  const [zustimmung, setZustimmung] = useState(() => onlineZustimmungLesen(speicher) === true);
  useEffect(() => {
    const lesen = () => setZustimmung(onlineZustimmungLesen(speicher) === true);
    const weg = onlineZustimmungAbonnieren(lesen);
    const fenster = w || (typeof window === "undefined" ? null : window);
    const anderesFenster = (e) => { if (!e || e.key == null || e.key === DIKTAT_ONLINE_ZUSTIMMUNG_KEY) lesen(); };
    try { if (fenster && typeof fenster.addEventListener === "function") fenster.addEventListener("storage", anderesFenster); } catch { /* sans fenêtre */ }
    lesen();
    return () => {
      weg();
      try { if (fenster && typeof fenster.removeEventListener === "function") fenster.removeEventListener("storage", anderesFenster); } catch { /* idem */ }
    };
  }, [speicher, w]);
  return [zustimmung, setZustimmung];
}

/** F4b : le retrait de l'accord EN LIGNE, une fois par écran (à côté de DiktatZustimmungLeiste), même modèle. */
export function DiktatOnlineZustimmungLeiste({ speicher = geraetSpeicher(), w }) {
  const [zustimmung, setZustimmung] = useOnlineZustimmung(speicher, w);
  const [zurueck, setZurueck] = useState(false);
  const fokus = useRef(false);
  const fokusRef = (el) => {
    if (!el || !fokus.current) return;
    fokus.current = false;
    try { if (typeof el.focus === "function") el.focus(); } catch { /* rien à faire */ }
  };
  const zurueckziehen = () => { onlineZustimmungSetzen(speicher, false); setZustimmung(false); fokus.current = true; setZurueck(true); };
  if (!zustimmung && !zurueck) return null;
  return (
    <div className="tb-diktat" data-anker="tagesbericht.diktat.online.zustimmung">
      {zustimmung ? (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" onClick={zurueckziehen}>{tt("Zustimmung zum Diktat über den Browser widerrufen")}</button>
        </div>
      ) : (
        <p className="tb-diktat-text" role="status" tabIndex={-1} ref={fokusRef}>{tt("Zustimmung widerrufen — „Diktieren“ fragt wieder, bevor etwas gesendet wird.")}</p>
      )}
    </div>
  );
}

/** F4b : le micro d'un champ hors du TagEditor (Rückmeldung, Übergabe, Notiz …) — rien tant que la clé en ligne est
 *  éteinte ou que le navigateur n'a pas d'API (mêmes octets qu'hier). Le texte va au curseur du champ `feldId`. */
export function DiktatFuer({ feldId, feldLabel = "", onText, speicher, w }) {
  if (!feldId || !diktatOnlineSichtbar(w)) return null;
  return <DiktatKnopf online feldId={feldId} feldLabel={feldLabel} {...(typeof onText === "function" ? { onText } : {})}
    {...(speicher !== undefined ? { speicher } : {})} {...(w ? { w } : {})} />;
}

/** L'accord de l'appareil, partagé par tous les micros de l'écran (et suivi d'un onglet à l'autre). */
export function useDiktatZustimmung(speicher, w) {
  const [zustimmung, setZustimmung] = useState(() => zustimmungLesen(speicher) === true);
  useEffect(() => {
    const lesen = () => setZustimmung(zustimmungLesen(speicher) === true);
    const weg = zustimmungAbonnieren(lesen);
    const fenster = w || (typeof window === "undefined" ? null : window);
    const anderesFenster = (e) => { if (!e || e.key == null || e.key === DIKTAT_ZUSTIMMUNG_KEY) lesen(); };
    try { if (fenster && typeof fenster.addEventListener === "function") fenster.addEventListener("storage", anderesFenster); } catch { /* sans fenêtre */ }
    lesen();
    return () => {
      weg();
      try { if (fenster && typeof fenster.removeEventListener === "function") fenster.removeEventListener("storage", anderesFenster); } catch { /* idem */ }
    };
  }, [speicher, w]);
  return [zustimmung, setZustimmung];
}

/** Le seul « Zustimmung zurückziehen » de l'écran (N8) : visible tant que l'accord est donné ; retiré, la mention
 *  « Zustimmung zurückgezogen » prend le focus (il ne retombe pas sur la page) et chaque micro redemandera l'accord. */
export function DiktatZustimmungLeiste({ speicher = geraetSpeicher(), w }) {
  const [zustimmung, setZustimmung] = useDiktatZustimmung(speicher, w);
  const [zurueck, setZurueck] = useState(false);
  const fokus = useRef(false);
  const fokusRef = (el) => {
    if (!el || !fokus.current) return;
    fokus.current = false;
    try { if (typeof el.focus === "function") el.focus(); } catch { /* rien à faire */ }
  };
  const zurueckziehen = () => { zustimmungSetzen(speicher, false); setZustimmung(false); fokus.current = true; setZurueck(true); };
  if (!zustimmung && !zurueck) return null;
  return (
    <div className="tb-diktat" data-anker="tagesbericht.diktat.zustimmung">
      {zustimmung ? (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" onClick={zurueckziehen}>{tt("Zustimmung zurückziehen")}</button>
        </div>
      ) : (
        <p className="tb-diktat-text" role="status" tabIndex={-1} ref={fokusRef}>{tt("Zustimmung zurückgezogen — „Diktieren“ fragt wieder.")}</p>
      )}
    </div>
  );
}

export default function DiktatKnopf({ feldLabel = "", onText, speicher = geraetSpeicher(), w, online = false, feldId = "" }) {
  const [zustimmung, setZustimmung] = useDiktatZustimmung(speicher, w);
  const [onlineZustimmung, setOnlineZustimmung] = useOnlineZustimmung(speicher, w);   // F4b : lu seulement sous `online`
  const [modus, setModus] = useState("lokal");          // F4b : lokal · online (le chemin choisi au clic)
  const team = teamZustimmung();                       // Zustimmung im Team (clé diktat_online) : aucun dialogue
  const [fehlerZeile, setFehlerZeile] = useState(false); // F4b : la ligne d'état dit une erreur
  const waehlt = useRef(false);
  const lebt = useRef(true);
  const stelle = useRef(null);
  const [stand, setStand] = useState("ruhe");         // ruhe · frage · hoert
  const [vorlaeufig, setVorlaeufig] = useState("");
  const [meldung, setMeldung] = useState(""); const [pruefen, setPruefen] = useState(null);   // { text, unsicher } : die Wörter, die der Motor auf dem Gerät nicht sicher gehört hat
  const lauf = useRef(null);
  const fokus = useRef(null);                          // le bouton qui doit prendre le focus au prochain rendu
  const name = feldLabel ? ": " + feldLabel : "";
  /** Ref de rappel : le bouton nommé prend le focus s'il est celui qu'un geste attend. */
  const fokusRef = (wer) => (el) => {
    if (!el || fokus.current !== wer) return;
    fokus.current = null;
    try { if (typeof el.focus === "function") el.focus(); } catch { /* rien à faire */ }
  };

  // Quitter l'écran : la dictée est JETÉE (abort), rien de ce qui suit n'entre dans le champ.
  useEffect(() => { lebt.current = true; return () => { lebt.current = false; const l = lauf.current; lauf.current = null; if (l) l.verwerfen(); }; }, []);
  // L'accord retiré ailleurs pendant que ce micro demandait ou écoutait : il revient au repos.
  useEffect(() => { if (!team && !zustimmung && stand === "hoert" && modus === "lokal") { const l = lauf.current; if (l) l.stop(); } }, [team, zustimmung, stand, modus]);
  // F4b : idem pour l'accord en ligne (retiré pendant l'écoute : la dictée s'arrête).
  useEffect(() => { if (online && !team && !onlineZustimmung && stand === "hoert" && modus === "online") { const l = lauf.current; if (l) l.stop(); } }, [online, team, onlineZustimmung, stand, modus]);

  const fragen = (grund, m = "lokal") => {
    if (m === "online") setOnlineZustimmung(false); else setZustimmung(false);
    setVorlaeufig("");
    if (online) setFehlerZeile(!!grund);
    setMeldung(grund ? tt((m === "online" ? GRUND_ONLINE[grund] : null) || GRUND_TEXT[grund]) : "");
    fokus.current = "zustimmen";
    setStand("frage");
  };

  /** Le texte final : au curseur (F4b, `feldId`) ou, sans feldId, comme hier (onText(text)). */
  const nehmen = (t) => {
    if (typeof onText === "function") { if (online && stelle.current) onText(t, stelle.current); else onText(t); return true; }
    if (online && feldId) { const neu = feldEinsetzen(feldId, t, stelle.current); if (neu != null) { stelle.current = null; return true; } }
    return false;
  };

  const starten = (m = "lokal") => {
    setMeldung(""); setVorlaeufig(""); setPruefen(null);
    if (online) setFehlerZeile(false);
    let vorbei = false;
    const diktieren = m === "online" ? onlineDiktieren : lokalDiktieren;
    const l = diktieren({
      ...(w ? { w } : {}), speicher, ...(team ? { team: true } : {}),
      onText: (text, endgueltig, mehr) => {
        if (!endgueltig) { setVorlaeufig(text); return; }
        setVorlaeufig("");
        const t = String(text || "").trim();
        if (t && nehmen(t)) { setMeldung(tt("Diktierter Text eingefügt.")); if (mehr && mehr.unsicher && mehr.unsicher.length) setPruefen({ text: t, unsicher: mehr.unsicher }); }
      },
      onZustand: (z, mehr) => {   // unser Motor auf dem Gerät : beim ersten Mal lädt er sich, danach hört er sofort
        if (vorbei) return;
        if (z === "laedt") setMeldung(mehr && mehr.mb ? tt("Die Spracherkennung wird einmal auf dieses Gerät geladen") + ` (${mehr.mb} MB) … ${Math.round((mehr.anteil || 0) * 100)} %` : tt("Einen Moment …"));
        else if (z === "hoert") setMeldung(tt("Ich höre zu … (nur auf diesem Gerät)"));
        else if (z === "denkt" || z === "genauer") setMeldung(tt("Einen Moment …"));
      },
      onEnde: (grund) => {
        vorbei = true;
        if (grund === "verworfen") return;             // l'écran est parti : plus rien à dire
        lauf.current = null;
        if (grund === "nicht_erlaubt") { fragen(grund, m); return; }
        setVorlaeufig("");
        fokus.current = "diktieren";
        setStand("ruhe");
        if (grund && grund !== "ende" && grund !== "fehler:aborted") {
          if (online) setFehlerZeile(true);
          setMeldung(tt((m === "online" ? GRUND_ONLINE[grund] : null) || GRUND_TEXT[grund] || "Die Spracherkennung wurde beendet."));
        }
      },
    });
    if (!vorbei) {
      lauf.current = l; fokus.current = "beenden"; setStand("hoert");
      setMeldung(tt(m === "online" ? "Ich höre zu … (Erkennung über den Browser)" : diktatGeraet(w) ? "Einen Moment …" : "Ich höre zu … (nur auf diesem Gerät)"));
    }
  };

  const zustimmen = () => {
    if (modus === "online") {
      if (!onlineZustimmungSetzen(speicher, true)) { setMeldung(tt("Die Zustimmung konnte auf diesem Gerät nicht gespeichert werden.")); fokus.current = "diktieren"; setStand("ruhe"); return; }
      setOnlineZustimmung(true);
      starten("online");
      return;
    }
    if (!zustimmungSetzen(speicher, true)) { setMeldung(tt("Die Zustimmung konnte auf diesem Gerät nicht gespeichert werden.")); fokus.current = "diktieren"; setStand("ruhe"); return; }
    setZustimmung(true);
    starten();
  };
  const abbrechen = () => { setMeldung(""); fokus.current = "diktieren"; setStand("ruhe"); };
  const beenden = () => { const l = lauf.current; if (l) l.stop(); };

  /** F4b : le clic sur le micro, sous la clé en ligne — le chemin est choisi ICI (jamais au montage). */
  const klickOnline = async () => {
    if (waehlt.current) return;
    waehlt.current = true;
    stelle.current = auswahlLesen(feldId);
    let weg = null;
    try { weg = await diktatWeg(w ? { w } : {}); } catch { weg = null; } finally { waehlt.current = false; }
    if (!lebt.current) return;
    if (weg === "lokal") { setModus("lokal"); if (team || zustimmungLesen(speicher) === true) starten("lokal"); else fragen("", "lokal"); return; }
    if (weg === "online") { setModus("online"); if (team || onlineZustimmungLesen(speicher) === true) starten("online"); else fragen("", "online"); return; }
    setFehlerZeile(true);
    setMeldung(tt(GRUND_ONLINE.nicht_verfuegbar));
  };

  return (
    <div className="tb-diktat" data-anker="tagesbericht.diktat">
      {stand === "frage" && online && modus === "online" ? (
        <div className="tb-diktat-frage" role="group" aria-label={tt("Diktat über den Browser")} data-anker="tagesbericht.diktat.online.frage">
          <p className="tb-diktat-text">{tt(DIKTAT_ONLINE_ZUSTIMMUNG_TEXT)}</p>
          <div className="tb-werkzeug">
            <button type="button" className="tb-knopf tb-knopf-prim" ref={fokusRef("zustimmen")} onClick={zustimmen}>{tt("Einverstanden")}</button>{" "}
            <button type="button" className="tb-knopf" onClick={abbrechen}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : stand === "frage" ? (
        <div className="tb-diktat-frage" role="group" aria-label={tt("Diktat auf diesem Gerät")}>
          <p className="tb-diktat-text">{tt(DIKTAT_ZUSTIMMUNG_TEXT)}</p>
          <div className="tb-werkzeug">
            <button type="button" className="tb-knopf tb-knopf-prim" ref={fokusRef("zustimmen")} onClick={zustimmen}>{tt("Zustimmen und diktieren")}</button>{" "}
            <button type="button" className="tb-knopf" onClick={abbrechen}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : (
        <div className="tb-werkzeug">
          {stand === "hoert" && online ? (
            <button type="button" className="tb-knopf tb-diktat-knopf tb-diktat-knopf--mikro tb-diktat-knopf--hoert" ref={fokusRef("beenden")}
              aria-label={tt("Diktat beenden") + name} title={tt("Diktat beenden")} onClick={beenden}>
              <span className="tb-diktat-ic" aria-hidden="true"><AudioIcon name="mikro" /></span>
              <span className="tb-diktat-wort">{tt("Diktat beenden")}</span>
            </button>
          ) : stand === "hoert" ? (
            <button type="button" className="tb-knopf tb-diktat-knopf" ref={fokusRef("beenden")}
              aria-label={tt("Diktat beenden") + name} onClick={beenden}>
              {tt("Diktat beenden")}
            </button>
          ) : (
            <button type="button" className="tb-knopf tb-diktat-knopf tb-diktat-knopf--mikro" ref={fokusRef("diktieren")}
              aria-label={tt("Diktieren") + name} title={tt("Diktieren")}
              onClick={online ? klickOnline : () => (zustimmung || team ? starten() : fragen(""))}>
              <span className="tb-diktat-ic" aria-hidden="true"><AudioIcon name="mikro" /></span>
              <span className="tb-diktat-wort">{tt("Diktieren")}</span>
            </button>
          )}
        </div>
      )}
      {stand === "hoert" && vorlaeufig ? <p className="tb-diktat-vorlaeufig">{vorlaeufig}</p> : null}
      {pruefen && stand === "ruhe" ? <DiktatPruefen {...pruefen} feldId={feldId} zu={() => setPruefen(null)} /> : null}
      <p className="tb-diktat-text" role="status" {...(online && fehlerZeile && meldung ? { "data-art": "fehler" } : {})}>{meldung}</p>
    </div>
  );
}
