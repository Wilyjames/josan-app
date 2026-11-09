// ============================================================
//  03.11.2026 · DIE MITTEILUNGEN-ZENTRALE — Kopf, zwei Bereiche, eine Schlange.
//
//  Inhaber : « selon le profil, on doit pouvoir voir les messages et les
//  attentes (demandes) des Mitarbeiter et pouvoir rapidement traiter leur
//  demande. »
//
//  · Kopf (ModulKopf) : der Stand in einem Satz — ungelesene Nachrichten,
//    offene Anfragen, das Dringendste.
//  · Bereich « Anfragen der Mitarbeiter » : EINE Schlange (warteschlange.js),
//    je Profil, nach Dringlichkeit. Jede Zeile führt in den bestehenden
//    Schirm (go(view)) ; nur die Nachricht wird hier beantwortet, mit dem
//    Faden-Baustein des Posteingangs (DispoFaden) — kein zweiter Chat-Code.
//  · Bereich « Nachrichten » : die drei bestehenden Bausteine (Baustellen-
//    Chat, Posteingang, Mitteilungen + Brett), UNVERÄNDERT. Sie stehen in
//    App.jsx als Geschwister NACH diesem Element ; die Feuille
//    (styles/mitteilungen.js) blendet sie im Bereich « Anfragen » nur aus —
//    sie bleiben montiert, ihr Zustand (offener Faden, Entwurf) bleibt.
//
//  Gelesen wird über die Schlüssel der Domänen (React Query) : was der
//  Schirm des Moduls schon gelesen hat, wird hier nicht noch einmal geholt,
//  und jede Entscheidung dort frischt diese Schlange von selbst auf.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { queryClient } from "../../../data/queryClient.js";
import ModulKopf from "../../gemeinsam/ModulKopf.jsx";
import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx";
import { chatRepository } from "../../chat/repository.js";
import { DispoFaden } from "../../chat/components/DispoChatFaeden.jsx";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { kraftstoffAusgabeRueckgabe } from "../../kraftstoff/ausgabeRueckgabe.js";
import { materialRepository } from "../../material/repository.js";
import { materialAusgabeRueckgabe } from "../../material/ausgabeRueckgabe.js";
import { lnAusgabeRueckgabe } from "../../ln/ausgabeRueckgabe.js";
import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";
import { unterkunftRepository, UNTERKUNFT_QK, unterkunftRegelnRepository } from "../../unterkunft/repository.js";
import { neueAnfragen } from "../../unterkunft/ukBedarf.js";
import { REGELN_STANDARD } from "../../unterkunft/logic.js";
import { baustellenPersonal } from "../../../lib/einsatzbereich.js";
import { notationRepository } from "../../notation/repository.js";
import {
  ARTEN, anfragenWarteschlange, filtereWarteschlange, warteschlangeZahlen,
  gruppiereWarteschlange, wartetSeitText, warteKurz, initialen,
} from "../warteschlange.js";
import { BEREICH_SPEICHER, leseBereich, mzBereichMelden } from "../bereichSignal.js";   // AUD-D05-G2-006 : le Chat se lit à l'ouverture des Nachrichten

export const MZ_BEREICHE = [
  { id: "anfragen", icon: "inbox", titel: "Anfragen der Mitarbeiter", unter: "Was ein Mitarbeiter von dir erwartet — nach Dringlichkeit, mit einem Klick erledigt.", segs: ["anfragen"] },
  { id: "nachrichten", icon: "chat", titel: "Nachrichten", unter: "Baustellen-Chat, Posteingang der Abteilung, Mitteilungen und Schwarzes Brett.", segs: ["nachrichten"] },
];
const QUELLE_LABEL = { posteingang: "Posteingang", mitteilungen: "Mitteilungen", antraege: "Anträge", sonstige: "Tausch und Vorschuss", kraftstoff: "Kraftstoff", material: "Material", ln: "Leistungsnachweise", unterkunft: "Unterkunft", stellungnahmen: "Stellungnahmen" };
const REITER_LABEL = { anfragen: "Eine Schlange für alles", nachrichten: "Chat · Posteingang · Brett" };

const merkeBereich = (v) => { try { globalThis.localStorage && globalThis.localStorage.setItem(BEREICH_SPEICHER, v); } catch { /* gerätelokal */ } };

/** `undefined` solange nicht gelesen (n°450 : nie « nichts offen » vortäuschen). */
const gelesen = (q, f) => (q.isSuccess && q.data != null ? f(q.data) : undefined);

function useQuellen({ arten, drole, michId, marke, data, msgs, antraege, lnState }) {
  const an = (a) => arten.includes(a);
  const weeks = (data && data.weeks) || null;
  const sd = (data && data.stammdaten) || null;
  const qPost = useQuery({ queryKey: ["chat-abt-buero", drole || "?", michId || "?", marke],
    queryFn: () => chatRepository.abteilungPosteingang({ drole, michId }), enabled: an("nachricht") && !!drole });
  const qSonst = useQuery({ queryKey: ["sonstige_antraege", "uebersicht"],
    queryFn: () => sonstigeAntraegeRepository.uebersicht(), enabled: an("antrag") });
  const qKf = useQuery({ queryKey: ["kraftstoff", "leitstand"], queryFn: () => kraftstoffRepository.leitstand(), enabled: an("kraftstoff") });
  const qMat = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht(), enabled: an("material") });
  const qDok = useQuery({ ...dokumenteListeAbfrage(), enabled: an("ln") });
  const qUk = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), enabled: an("unterkunft") });
  const qUkR = useQuery({ queryKey: ["unterkunft", "regeln"], queryFn: () => unterkunftRegelnRepository.lesen(), enabled: an("unterkunft") });
  const qNot = useQuery({ queryKey: ["notation", "uebersicht"], queryFn: () => notationRepository.uebersicht(), enabled: an("stellungnahme") });

  const material = useMemo(() => gelesen(qMat, (d) => {
    const ar = materialAusgabeRueckgabe({ inventar: d.inventar || [], bewegungen: d.bewegungen, rueckgaben: d.rueckgaben || [], weeks: weeks || [], now: new Date() });
    return ar ? ar.maAnfragen : undefined;
  }), [qMat.isSuccess, qMat.data, weeks]);   // eslint-disable-line react-hooks/exhaustive-deps
  const kraftstoff = useMemo(() => gelesen(qKf, (d) => {
    const ar = kraftstoffAusgabeRueckgabe(d.anfragen);
    return ar ? ar.maAnfragen : undefined;
  }), [qKf.isSuccess, qKf.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const ln = useMemo(() => {
    if (!an("ln") || !weeks || !qDok.isSuccess) return undefined;
    const ar = lnAusgabeRueckgabe(weeks, lnState || {}, sd, qDok.data || null);
    return ar ? ar.maAnfragen : undefined;
  }, [arten, weeks, lnState, sd, qDok.isSuccess, qDok.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const unterkunft = useMemo(() => {
    if (!an("unterkunft") || !weeks || !qUk.isSuccess) return undefined;
    return neueAnfragen({ weeks, unterkuenfte: qUk.data || [], mitarbeiter: baustellenPersonal((sd && sd.mitarbeiter) || []),
      baustellenAdr: (sd && sd.baustellenAdr) || {}, regeln: qUkR.data || REGELN_STANDARD, wochen: 4 });
  }, [arten, weeks, sd, qUk.isSuccess, qUk.data, qUkR.data]);   // eslint-disable-line react-hooks/exhaustive-deps

  return {
    posteingang: gelesen(qPost, (d) => d),
    mitteilungen: Array.isArray(msgs) ? msgs : undefined,
    antraege: Array.isArray(antraege) ? antraege : undefined,
    sonstige: gelesen(qSonst, (d) => d.antraege || []),
    kraftstoff, material, ln, unterkunft,
    stellungnahmen: gelesen(qNot, (d) => d.stellungnahmen || []),
  };
}

function kopfSatz(zahlen) {
  if (!zahlen.gesamt) return tt("Alles beantwortet — niemand wartet.");
  const teile = [];
  if (zahlen.ungeleseneNachrichten) teile.push(`${zahlen.ungeleseneNachrichten} ${tt(zahlen.ungeleseneNachrichten === 1 ? "ungelesene Nachricht" : "ungelesene Nachrichten")}`);
  if (zahlen.anfragen) teile.push(`${zahlen.anfragen} ${tt(zahlen.anfragen === 1 ? "offene Anfrage" : "offene Anfragen")}`);
  const v = zahlen.vorn;
  if (v) {
    const seit = wartetSeitText(v.seit);
    teile.push(`${tt("am dringendsten")}: ${tt(v.titel)}${v.maName ? ` · ${v.maName}` : ""}${seit ? ` (${tt(seit)})` : ""}`);
  }
  return teile.join(" · ");
}

export function Zeile({ z, onAktion, busy, imBand = false }) {   // imBand : die Bande sagt « Dringend » schon, die Zeile wiederholt es nicht
  const art = ARTEN[z.art] || {};
  const kurz = warteKurz(z.seit);
  const satz = wartetSeitText(z.seit);
  const ganz = satz ? `${tt("wartet")} ${tt(satz)}` : undefined;   // ANFR-1 : der ganze Satz bleibt für den Schirmleser
  return (
    <li className="mz-zeile" data-art={z.art} data-prio={z.prioritaet} data-stufe={z.stufe} data-anker={`mitteilungen.zeile.${z.id}`}>
      <span className="mz-avatar" aria-hidden="true">{initialen(z.maName || z.baustelle)}</span>
      <div className="mz-zeile-text">
        <div className="mz-zeile-kopf">
          <b className="mz-name">{z.maName || tt("Ohne Namen")}</b>
          <span className="mz-chip" data-art={z.art}><span className="mz-chip-ic" aria-hidden="true">{art.ic}</span>{tt(art.einzeln || z.art)}</span>
          {z.prioritaet >= 3 && !imBand && <span className="mz-dringend">{tt("Dringend")}</span>}
          {z.ungelesen > 0 && <span className="mz-ungelesen" aria-label={`${z.ungelesen} ${tt("ungelesen")}`}>{z.ungelesen}</span>}
          {kurz && <span className="mz-seit" data-stufe={z.stufe} aria-label={ganz} title={ganz}>{tt(kurz)}</span>}
        </div>
        <div className="mz-titel">{tt(z.titel)}</div>
        {z.detail && <div className="mz-detail">{z.detail}</div>}
        {(z.baustelle || z.kw) && (
          <div className="mz-meta">
            {z.baustelle && <span className="mz-ort">{z.baustelle}</span>}
            {z.kw && <span className="mz-kw">{z.kw}</span>}
          </div>)}
      </div>
      <div className="mz-aktionen no-print">
        {z.aktionen.map((a, i) => (
          <button key={a.id} type="button" disabled={busy}
            className={i === 0 ? "mz-btn mz-btn-prim" : "mz-btn mz-btn-leise"}
            data-anker={`mitteilungen.aktion.${a.id}`} onClick={() => onAktion(z, a)}>{tt(a.label)}</button>))}
      </div>
    </li>);
}

/** Ein Band der Schlange (ANFR-1) : sein Name, seine Zahl, sein Satz, seine Zeilen. */
export function Band({ g, onAktion, busy }) {
  return (
    <section className="mz-band" data-gruppe={g.id} data-anker={`mitteilungen.band.${g.id}`} aria-label={tt(g.titel)}>
      <div className="mz-band-kopf">
        <span className="mz-band-punkt" aria-hidden="true" />
        <h3 className="mz-band-titel">{tt(g.titel)}</h3>
        <span className="mz-band-n">{g.zeilen.length}</span>
        <span className="mz-band-unter">{tt(g.unter)}</span>
      </div>
      <ul className="mz-liste">
        {g.zeilen.map((z) => <Zeile key={z.id} z={z} onAktion={onAktion} busy={busy} imBand />)}
      </ul>
    </section>);
}

export default function MitteilungenZentrale({ data = null, drole = null, ansichten = [], msgs, topics = null, antraege, lnState = null,
  go = null, michId = null, michName = "", schreibRechte = null, toast = null, nurLesen = false, imTeam = false }) {   // imTeam : rendu dans Team › Anfragen (KOMM-11, audit de parité A 09.11) — sans le tableau « N warten »
  const [bereich, setBereichS] = useState(leseBereich);
  const setBereich = (v) => { setBereichS(v); merkeBereich(v); };
  const [art, setArt] = useState("alle");
  const [suche, setSuche] = useState("");
  const [offen, setOffen] = useState(null);   // der beantwortete Faden
  const [marke, setMarke] = useState(0);
  const [busy, setBusy] = useState(false);
  const mitarbeiter = (data && data.stammdaten && data.stammdaten.mitarbeiter) || [];

  // Die Arten dieses Profils zuerst — die Quellen lesen nur, was gezeigt wird.
  const artenVorab = useMemo(() => anfragenWarteschlange({ drole, ansichten, schreibRechte }).arten, [drole, ansichten, schreibRechte]);
  const quellen = useQuellen({ arten: artenVorab, drole, michId, marke, data, msgs, antraege, lnState });
  const schlange = useMemo(() => anfragenWarteschlange({ drole, ansichten, schreibRechte, quellen, mitarbeiter, topics }),
    [drole, ansichten, schreibRechte, quellen, mitarbeiter, topics]);   // eslint-disable-line react-hooks/exhaustive-deps
  const zahlen = useMemo(() => warteschlangeZahlen(schlange.zeilen), [schlange.zeilen]);
  const artGueltig = art === "alle" || schlange.arten.includes(art) ? art : "alle";
  const sichtbar = useMemo(() => filtereWarteschlange(schlange.zeilen, { art: artGueltig, suche }), [schlange.zeilen, artGueltig, suche]);
  const baender = useMemo(() => gruppiereWarteschlange(sichtbar), [sichtbar]);   // ANFR-1 : « mieux sortiert » — Dringend, Diese Woche, Neu
  const laedt = schlange.ungelesen.length > 0 && schlange.zeilen.length === 0;

  useEffect(() => { if (bereich !== "anfragen") setOffen(null); }, [bereich]);
  useEffect(() => { mzBereichMelden(bereich); }, [bereich]);   // AUD-D05-G2-006 (04.11.2026) : voir bereichSignal.js
  useEffect(() => () => mzBereichMelden(null), []);

  const auffrischen = () => { setMarke((m) => m + 1); queryClient.invalidateQueries({ queryKey: ["chat-abt-buero"] }); };
  const zuNachrichten = () => {
    setBereich("nachrichten");
    try { globalThis.requestAnimationFrame && globalThis.requestAnimationFrame(() => {
      const el = globalThis.document && globalThis.document.querySelector(".mz-zentrale");
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "start", behavior: "smooth" });
    }); } catch { /* ohne DOM */ }
  };
  const onAktion = async (z, a) => {
    if (a.id === "antworten" && z.faden) { setOffen(z.faden); return; }
    if (a.id === "nachrichten") { zuNachrichten(); return; }
    if (a.id === "archivieren" && z.faden) {
      // derselbe Ruf wie der Posteingang (DispoPosteingang#archiviere)
      setBusy(true);
      try {
        await chatRepository.archivieren(z.faden.konvId, { akteur: michName, drole });
        auffrischen();
        if (toast) toast(tt("Unterhaltung archiviert"));
      } catch (e) { console.warn("[mitteilungen] archivieren", e); if (toast) toast(tt("Archivieren fehlgeschlagen"), "err"); }
      finally { setBusy(false); }
      return;
    }
    const ziel = a.ziel || (z.ziel && z.ziel.view);
    if (ziel === "msgs") { zuNachrichten(); return; }
    if (ziel && typeof go === "function") {
      const ok = go(ziel, z.ziel && z.ziel.anker ? { anker: z.ziel.anker } : undefined);
      if (!ok && toast) toast(tt("Dieser Schirm ist für dein Profil nicht freigegeben."), "warn");
    }
  };

  const satz = kopfSatz(zahlen);
  // ANFR-1 : eine Reihe statt zweier — eine Art ohne Anfrage steht nicht im Weg
  // (sie kommt zurück, sobald sie wieder etwas hat) ; die gewählte bleibt immer sichtbar.
  const chips = [{ id: "alle", label: "Alle", n: zahlen.gesamt }, ...schlange.arten.map((a) => ({ id: a, label: ARTEN[a].label, n: zahlen.jeArt[a] || 0, ic: ARTEN[a].ic }))]
    .filter((c) => c.id === "alle" || c.n > 0 || c.id === artGueltig);
  const versteckt = schlange.arten.length + 1 - chips.length;

  return (
    <section className="mz-zentrale rf-komm rf-komm-msgs" data-mz-bereich={bereich} data-anker="mitteilungen.zentrale" aria-label={tt(imTeam ? "Anfragen" : "Mitteilungen")}>
      {!imTeam && <ModulKopf anker="mitteilungen" ueber={tt("Kommunikation")} titel="Mitteilungen" satz={satz}
        kennzahl={{ wert: zahlen.gesamt, label: zahlen.gesamt === 1 ? "wartet" : "warten" }} />}
      <ModulBereiche anker="mitteilungen" bereiche={MZ_BEREICHE} aktiv={bereich} reiterLabel={REITER_LABEL}
        zahlen={{ anfragen: zahlen.anfragen, nachrichten: zahlen.ungeleseneNachrichten }} onWahl={setBereich} />

      {bereich === "anfragen" && (offen ? (
        <div className="mz-faden" data-anker="mitteilungen.faden">
          <DispoFaden
            faden={{
              id: offen.konvId,
              baustelle: `${(offen.abteilung && offen.abteilung.ikone) || ""} ${tt((offen.abteilung && offen.abteilung.label) || "")} · ${offen.wer || ""}`.trim(),
              team: offen.wer ? [{ name: offen.wer, id: offen.maId || null }] : [],
              archiviert: !!offen.archiviert,
              abteilungId: offen.abteilungId,
            }}
            data={data} me={{ id: michId, name: michName }} tt={tt} toast={toast} drole={drole}
            schreibRechte={schreibRechte} nurLesen={nurLesen}
            onZurueck={() => { setOffen(null); auffrischen(); }} />
        </div>
      ) : (
        <div className="mz-schlange" data-anker="mitteilungen.schlange">
          <div className="mz-leiste">
            <div className="mz-filter" role="tablist" aria-label={tt("Art der Anfrage")}>
              {chips.map((c) => (
                <button key={c.id} type="button" role="tab" aria-selected={artGueltig === c.id}
                  className={"mz-filter-chip" + (artGueltig === c.id ? " an" : "")} data-anker={`mitteilungen.filter.${c.id}`}
                  onClick={() => setArt(c.id)}>
                  {c.ic && <span className="mz-filter-ic" aria-hidden="true">{c.ic}</span>}
                  <span className="mz-filter-tx">{tt(c.label)}</span>
                  <span className="mz-filter-n">{c.n}</span>
                </button>))}
              {versteckt > 0 && <span className="mz-filter-ruhig" aria-hidden="true">{versteckt} {tt("ohne Anfrage")}</span>}
            </div>
            <label className="mz-suche" data-anker="mitteilungen.suche-feld">
              <span className="mz-suche-ic" aria-hidden="true">⌕</span>
              <span className="mz-suche-lbl">{tt("Mitarbeiter suchen")}</span>
              <input type="search" value={suche} onChange={(e) => setSuche(e.target.value)}
                placeholder={tt("Mitarbeiter oder Baustelle")} data-anker="mitteilungen.suche" />
            </label>
          </div>

          {laedt ? (
            <ul className="mz-liste" aria-busy="true">
              {[0, 1, 2].map((i) => <li key={i} className="mz-zeile mz-zeile-platz" aria-hidden="true"><span className="mz-avatar" /><div className="mz-zeile-text"><span className="mz-platz-b" /><span className="mz-platz-s" /></div></li>)}
            </ul>
          ) : baender.length ? (
            <div className="mz-baender">
              {baender.map((g) => <Band key={g.id} g={g} onAktion={onAktion} busy={busy} />)}
            </div>
          ) : (
            <div className="mz-leer" role="status">
              <span className="mz-leer-zeichen" aria-hidden="true">✓</span>
              <b>{suche || artGueltig !== "alle" ? tt("Nichts Offenes in dieser Auswahl.") : tt("Alles beantwortet — niemand wartet.")}</b>
              <span>{suche || artGueltig !== "alle" ? tt("Filter zurücksetzen, um die ganze Schlange zu sehen.") : tt("Jede Antwort ist ein Dienst am Nächsten. Danke.")}</span>
              {(suche || artGueltig !== "alle") && <button type="button" className="mz-btn mz-btn-leise" onClick={() => { setSuche(""); setArt("alle"); }}>{tt("Alle zeigen")}</button>}
            </div>
          )}
          {schlange.ungelesen.length > 0 && !laedt && (
            <p className="mz-hinweis" role="status">{tt("Noch nicht gelesen")}: {schlange.ungelesen.map((u) => tt(QUELLE_LABEL[u] || u)).join(", ")}</p>)}
          {!schlange.arten.length && <p className="mz-hinweis">{tt("Für dieses Profil ist keine Anfrage-Quelle freigegeben.")}</p>}
        </div>
      ))}
    </section>);
}
