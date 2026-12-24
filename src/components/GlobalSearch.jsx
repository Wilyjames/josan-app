// ============================================================
//  GlobalSearch — recherche transversale dans toute l'app (Wortlaut 19.07 :
//  « un système de recherche globale »). Cherche Mitarbeiter, Baustellen,
//  A-Nummern, Rechnungen et Anträge depuis les données déjà en mémoire, et
//  navigue vers la vue concernée (deep-link Kasten pour les Baustellen).
// ============================================================
import { useMemo, useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../i18n.js";
import { useMaterial } from "../modules/material/hooks.js";
import { sucheAlles, MIN_ZEICHEN } from "../lib/globalSuche.js"; import { sucheNah, tippfehlerAn } from "../lib/sucheNah.js"; import { sucheStand, sucheLuecke } from "../lib/sucheStand.js"; import { sucheQuellen, sucheNeuLesen } from "../lib/sucheLuecken.js"; import { usePlanUngelesen } from "../lib/planUngelesenHook.js";
import { JosanMarke } from "../modules/smart/components/JosanBand.jsx";
// 30.09.2026 · D5 (clause 219, section 4A, règle ⑦) — la loupe lit AUSSI le
// registre des AKTE et l'étagère des documents. Elle les lit ELLE-MÊME, par
// leurs portes de lecture : les faire descendre depuis App.jsx aurait ajouté
// deux lectures à CHAQUE rendu de l'application pour un écran qu'on ouvre
// trois fois par jour.
import { aktenRepository, AKTEN_QK } from "../modules/projekte/repository.js"; import { dialogA11y } from "../lib/dialogFokus.js";
import { dokumenteListeAbfrage } from "../lib/dokument/listenLeser.js";   // K3-SCHALTER-D2 : têtes sous tables

const norm = (s) => String(s || "").toLowerCase();

// n°281 : `fin` descend jusqu'ici — les factures saisies A LA MAIN vivent là,
// et seul le registre importé (`rechnreg`) était relu par la loupe.
// 07.10.2026 · clause 407, lot N3 : `schirme` (le menu du profil) et
// `entscheidungen` (la file du profil) entrent dans la loupe ; `onFragen`
// passe la phrase à Josan quand rien ne répond.
export default function GlobalSearch({ data, antraege = [], rechnreg = null, fin = null, allow = [], onNavigate, onClose,
  schirme = null, entscheidungen = null, onFragen = null, papierkorbLesbar = true, drole = null, mitarbeiterId = null,   /* T43 12.11 : profil actif et fiche du compte, pour filtrer les Anträge comme l'écran (AUS suche:antraege_recht = rien ne change) */   // 050-F8 × P100-10 : sans droit de lire le Papierkorb, « Papierkorb » ne mène pas à Personal
  // Lot N4 : les favoris et les récents de l'appareil, montrés avant la
  // première lettre ; `onOrt(pfad)` relit l'adresse dans la coque.
  favoriten = null, zuletzt = null, onOrt = null }) {
  const material = useMaterial();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({ q: "", i: 0 }); // navigation clavier ↑/↓ + Enter (dérivée par requête)
  const inputRef = useRef(); const gewaehltRef = useRef(false); const einmal = (los) => { if (gewaehltRef.current) return; gewaehltRef.current = true; los(); setTimeout(() => onClose && onClose(), 350); }; const zumOrt = (ev) => { const pfad = ev.currentTarget.dataset.pfad; einmal(() => onOrt(pfad)); };   // P030-5 : on ne choisit qu'UNE fois, et la loupe reste ~350 ms sous le doigt — le 2e tap d'un double tap ne tombe plus sur le bouton du dessous
  useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose && onClose(); };   // REV-COMPONENTS 4 : Échap déjà pris par une question au-dessus
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = norm(q).trim(); usePlanUngelesen(); const [liest, setLiest] = useState(false);   // S1 24.12 : fällt eine Lesung oder kommt sie zurück, zeichnet die Lupe neu
  const sd = useMemo(() => (data && data.stammdaten) || {}, [data]);
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);

  // Le moteur vit dans lib/globalSuche.js — testable, et testé jusqu'à ses
  // verrous (`allow`) : une recherche traverse tous les domaines à la fois,
  // c'est la porte la plus large de l'app.
  // n°300 : le texte BRUT descend au moteur — il interroge l'autorité de
  // lecture du matériel, qui distingue la casse sur l'id complet. `query`
  // (minuscules) reste la botte de foin des sous-chaînes.
  // Les deux lectures neuves. `data` vaut `undefined` tant que la porte n'a pas
  // répondu, et `undefined` N'EST PAS une liste vide : on passe alors la source
  // ABSENTE au moteur, qui ne cherche pas là où il n'a rien à lire. Sans cela
  // la loupe écrirait « Nichts gefunden. » sur une lecture qui n'a pas eu lieu
  // (n°450, « un inconnu montré comme un fait »).
  const aktenQ = useQuery({ queryKey: AKTEN_QK, queryFn: () => aktenRepository.lesen() });
  const dokQ = useQuery(dokumenteListeAbfrage());
  const akten = aktenQ.data === undefined ? null : aktenQ.data;
  const dokumente = dokQ.data === undefined ? null : dokQ.data;
  const fund = useMemo(
    () => { const suche = (q) => sucheAlles(q, { sd, weeks, material, antraege, rechnreg, fin, allow, akten, dokumente, schirme, entscheidungen, papierkorbLesbar, drole, mitarbeiterId, uebersetze: tt }), treffer = suche(q); return (!treffer.length && q.trim().length >= MIN_ZEICHEN && tippfehlerAn() && sucheNah(q, { sd, weeks, material, schirme, uebersetze: tt }, suche)) || { treffer }; },   // A6 23.12, clé suche:tippfehler_1223 (AUS : la recherche d'avant)
    [q, sd, weeks, antraege, rechnreg, fin, allow, material, akten, dokumente, schirme, entscheidungen, papierkorbLesbar, drole, mitarbeiterId],
  ); const results = fund.treffer; const quellen = sucheQuellen({ weeks, sd, antraege, rechnreg, material, akten: aktenQ, dokumente: dokQ }), luecke = sucheLuecke({ quellen, allow });

  // Sélection clavier DÉRIVÉE : nouvelle requête → index 0 (aucun effet).
  const aktiv = sel.q === query ? Math.min(sel.i, Math.max(0, results.length - 1)) : 0;
  const setAktiv = (fn) => setSel({ q: query, i: typeof fn === "function" ? fn(aktiv) : fn });
  const fragen = () => einmal(() => onFragen && onFragen(q.trim()));
  const waehle = (r) => { if (!r || !r.view) return; einmal(() => onNavigate && onNavigate(r.view, r.ziel)); };
  const tastatur = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault();
      if (results.length) waehle(results[aktiv]); else if (onFragen && query.length >= MIN_ZEICHEN) fragen(); }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      {/* 29.09.2026 · P3, clause 228 (section 4C) et clause 232 — LA LOUPE
          GLOBALE, RENDUE ET ANCRÉE.
          La largeur, la hauteur et le défilement restent ICI, en ligne :
          `.modal` sert toute la maison, et les lui imposer depuis la
          feuille changerait vingt autres modales. Ce que P3 ajoute est
          NOMMÉ (`suche-…`), donc adressable par la feuille et par une
          recette — sans toucher à ce qui existe.
          Les deux troncatures avec leur `title` (règle (4) du 04.09) ne
          bougent pas d'un caractère : un banc les compte à l'unité
          (`agenten-bauD-app-zusage-kachel-feld`), et les déplacer dans la
          feuille aveuglerait la garde qui prouve qu'un texte coupé se
          laisse lire. */}
      <div className="modal suche-modal" {...dialogA11y(tt("Suchen"))} data-anker="schale-suche"
        style={{ maxWidth: 640, width: "94vw", maxHeight: "82vh", overflow: "auto" }}>
        <div className="modal-h"><span className="antrag-ic" style={{ background: "var(--akzent)", color: "var(--akzent-tinte)" }}>🔎</span>
          <b>{tt("Suche in der ganzen App")}</b>
          <button className="m-x" aria-label={tt("Schließen")} data-anker="schale-suche-schliessen" onClick={onClose}>{tt("×")}</button></div>
        {/* 04.09.2026, règle (3) : le placeholder disparaît à la frappe — il ne peut pas être la seule étiquette. */}
        <input ref={inputRef} className="inp suche-feld" data-anker="schale-suche-feld"
          aria-label={tt("Suche in der ganzen App")} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tastatur}
          role="combobox" aria-expanded={results.length > 0} aria-activedescendant={results.length ? "gs-opt-" + aktiv : undefined}
          placeholder={tt("Mitarbeiter, Baustelle, Material/QR, Kunde, A-Nr., Rechnung, Antrag, Akte, Dokument, Einweisung, Fremdfirma …")} />
        {query.length >= MIN_ZEICHEN && !results.length &&
          <div className="hint suche-leer" data-anker="schale-suche-leer" style={{ marginTop: 10 }}>{luecke ? tt("Im geladenen Teil nichts gefunden.") : tt("Nichts gefunden.")}</div>}{fund.wort ? <div className="hint suche-leer" data-anker="schale-suche-nah" role="status">{tt("Nichts zu „{q}“. Gefunden zu „{w}“:").replace("{q}", () => q.trim()).replace("{w}", () => fund.wort)}</div> : null}
        {query.length >= MIN_ZEICHEN && sucheStand({ treffer: results, quellen, allow }).map((t) => <div key={t} className="hint suche-leer" data-anker="schale-suche-stand" role="status">{t}</div>)}{query.length >= MIN_ZEICHEN && luecke ? <div className="hint suche-leer"><button type="button" className="btn-ghost sm" data-anker="schale-suche-erneut" disabled={liest} title={liest ? tt("Wird geladen …") : ""} onClick={async () => { setLiest(true); try { await sucheNeuLesen(material.refresh, aktenQ.refetch, dokQ.refetch); } finally { setLiest(false); } }}>{liest ? tt("Wird geladen …") : tt("Erneut laden")}</button></div> : null}{/* N3 : la loupe trouve, Josan comprend. Quand rien ne répond, la
            phrase passe à l'assistant telle qu'elle a été tapée. */}
        {query.length >= MIN_ZEICHEN && !results.length && onFragen &&
          <button type="button" className="team-pill suche-zeile suche-josan" data-anker="schale-suche-josan" onClick={fragen}>
            <span className="suche-ic" aria-hidden="true"><JosanMarke /></span>
            <span className="suche-josan-text">{tt("Josan fragen")}: <b>{q.trim()}</b></span>
            <span className="suche-pfeil" aria-hidden="true">→</span></button>}
        {query.length < MIN_ZEICHEN &&
          <div className="hint suche-hinweis" data-anker="schale-suche-hinweis" style={{ marginTop: 10 }}>{tt("Mindestens 2 Zeichen eingeben — ↑/↓ wählen, Enter öffnen.")}</div>}
        {/* N4 : avant la première lettre, les favoris puis les récents de CET
            appareil. Une ligne relit son adresse ; la coque juge par `go`. */}
        {query.length < MIN_ZEICHEN && onOrt && [["favoriten", tt("Favoriten"), "★", favoriten], ["zuletzt", tt("Zuletzt geöffnet"), "↺", zuletzt]]
          .filter(([, , , l]) => Array.isArray(l) && l.length)
          .map(([art, kopf, ic, l]) => (
            <div key={art} className="suche-merk" data-anker={"schale-suche-" + art}>
              <div className="suche-merk-kopf">{kopf}</div>
              {l.map((e, i) => (
                <button key={e.pfad} type="button" className="team-pill suche-zeile" data-anker={"schale-suche-" + art + "-" + i}
                  title={e.titel} data-pfad={e.pfad} onClick={zumOrt}>
                  <span className="suche-ic" aria-hidden="true">{ic}</span>
                  <span className="suche-merk-titel">{e.titel}</span>
                  <span className="suche-pfeil" aria-hidden="true">→</span></button>
              ))}
            </div>
          ))}
        {/* Le retrait quitte le JSX : ecrit ici, il ne suivait pas la
            fenetre, et la liste se tenait 10 px plus a droite que le champ
            au-dessus d elle sur un telephone. La feuille le pose desormais
            par la meme regle que `.modal>.inp` (bloc ANKER-P3-COQUE). */}
        <div role="listbox" className="suche-treffer" data-anker="schale-suche-treffer"
          style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {results.map((r, i) => (
            <button key={i} id={"gs-opt-" + i} role="option" aria-selected={i === aktiv}
              data-anker={"schale-suche-treffer-" + i}
              className={"team-pill suche-zeile" + (i === aktiv ? " suche-zeile-aktiv" : "")} disabled={!r.view}
              /* S38 (11.09.2026) — une ligne de résultat éteinte laissait
                 croire à une panne. Elle n'en est pas une : ce résultat n'a
                 pas d'écran à lui, il ne sert qu'à situer. */
              title={r.view ? "" : tt("Für dein Profil nicht freigegeben")}   /* P054-2 : `view` ne vaut null que par un refus de droit (lib/globalSuche.js, ersteErlaubte) — l'écran existe, il est fermé à ce profil */
              style={{ textAlign: "left", alignItems: "center", cursor: r.view ? "pointer" : "default", opacity: r.view ? 1 : 0.6,
                }}
              onMouseEnter={() => setAktiv(i)}
              onClick={() => waehle(r)}>
              {/* 29.09.2026 · P3 — LES COULEURS EN DUR SONT PARTIES D'ICI.
                  `color: C.slate` et `fontSize: "var(--fs-2xl)"` étaient
                  écrits en ligne, donc plus forts que toute feuille : le
                  sous-titre et la flèche gardaient leur gris de thème CLAIR
                  en thème sombre, et rien n'aurait pu les en sortir. Ils
                  portent maintenant une classe, et la feuille les peint avec
                  la palette (bloc ANKER-P3-COQUE). Ce qui RESTE en ligne y
                  reste pour une raison : la troncature et son `title`
                  (règle (4) du 04.09) sont comptées au caractère près par
                  `agenten-bauD-app-zusage-kachel-feld`, et l'opacité dit
                  l'état désactivé que le `title` explique déjà. */}
              <span className="suche-ic" aria-hidden="true">{r.ic}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                {/* 04.09.2026, règle (4) : on tronque — donc on donne le texte entier
                    au survol et au lecteur d'écran. Le modèle est DateiVorschau.jsx:51. */}
                <b title={r.titel} style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.titel}</b>
                <em className="fns" title={r.art + (r.sub ? " · " + r.sub : "")} style={{ fontStyle: "normal", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.art}{r.sub ? " · " + r.sub : ""}</em>
              </span>
              {r.view ? <span className="suche-pfeil" aria-hidden="true">→</span> : <span className="fns suche-gesperrt">{tt("Für dein Profil nicht freigegeben")}</span>}{/* P054-1 : au doigt, le motif se LIT — un title ne s'affiche pas au toucher */}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
