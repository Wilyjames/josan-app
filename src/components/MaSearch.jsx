// ============================================================
//  MaSearch — recherche globale CÔTÉ MITARBEITER (mobile-first).
//  Sources limitées à CE MA (routage strict) : ses Schichten (plan), le
//  matériel (inventaire + « Mein Material »), ses Anträge, ses fils de chat.
//  Navigation : onNavigate(tab, ziel) — plan (semaine + Schicht en grand),
//  material (article ouvert), antr, chat. ↑/↓ + Enter, Escape ferme.
// ============================================================
import { useMemo, useState, useEffect, useRef } from "react";
import { tt } from "../i18n.js"; import { statusWort } from "../modules/gemeinsam/statusWort.js";   // T27 : LA table statut → mot (M2 13:00Z)
import { C } from "../styles.js";
import { clean, gleicherName } from "../lib/format.js";
import { dateLabel } from "../lib/dates.js";
import { weekEinsaetze } from "../lib/woche.js";
import { useMaterial } from "../modules/material/hooks.js";
import { meinMaterial, matArtikelCode, matEinheitCode, matKategorieLabel, scanTreffer } from "../modules/material/logic.js";
import { lesbar } from "../lib/farbeLesbar.js"; import { schalterAn } from "../data/backendFlag.js"; import { dialogA11y } from "../lib/dialogFokus.js"; import { sucheQuellen, sucheNeuLesen } from "../lib/sucheLuecken.js"; import { maSucheStand } from "../lib/sucheStand.js"; import { usePlanUngelesen } from "../lib/planUngelesenHook.js"; import { detailMitDeDatum } from "../modules/ma-einreichen/krankDatumDe.js";

const norm = (s) => String(s || "").toLowerCase(); const ANTRAG_TYP_TEXT = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", vorschuss: "Vorschuss", korr: "Korrektur", korrektur: "Korrektur", tausch: "Tauschanfrage", gespraech: "Mitarbeitergespräch", sonstige: "Sonstiger Antrag", sonst: "Sonstiger Antrag" };   // REV-COMPONENTS 10 (H2) + 17 (P010-5) : les mots du Mitarbeiter (chat/gesendetAnsicht.js#TITEL, « Urlaubsantrag »), pas les codes bruts

/** La recherche, en fonction pure (sortie du composant à l'identique, 08.11 MA-C2) :
 *  MaSearch et la feuille de la palette (modules/ma-suche/MaC2Suche.jsx)
 *  appellent la MÊME logique. → [{ art, ic, titel, sub, tab, ziel }], 40 au plus. */
// eslint-disable-next-line react-refresh/only-export-components -- la logique reste dans ce fichier (bancs n°300, S024-1 lisent sa source)
export function maSuchTreffer({ q = "", weeks = [], name = "", antraege = [], material = {}, heute = new Date(), meId = null, antraegePerId = undefined } = {}) {   // SICHT-03 (12.11) : meId optionnel ; AN = « Mes Anträge » par id
  const query = norm(q).trim();
    if (query.length < 2) return [];
    const out = [];
    const add = (art, ic, titel, sub, tab, ziel) => out.push({ art, ic, titel, sub, tab, ziel });

    // Mes Schichten (toutes les semaines) — Baustelle / Kunde / A-Nr / jour.
    // PR-ma-f-06 : seule la Schicht stornierte se tait (n°116) ; une Schicht
    // non confirmée ou « Ausfall · Entscheidung offen » (`wirk.zaehlt` faux)
    // reste SA Schicht et se trouve. Ordre : à venir d'abord (date croissante),
    // puis le passé (date décroissante) — avant la coupe à 40.
    const t0 = new Date(heute); t0.setHours(0, 0, 0, 0); const schichten = [];
    for (const [wi, w] of weeks.entries()) {
      for (const e of weekEinsaetze(w)) {
        // n°116 : storniert = invisible, y compris chez le Mitarbeiter.
        if (!gleicherName(e.name, name) || (e.wirk && e.wirk.label === "Storniert")) continue;   // n°320
        const hay = norm([e.baustelle, e.kunde, e.anr, e.funktion, e.tp].filter(Boolean).join(" "));
        if (!hay.includes(query)) continue;
        const dd = w.monday ? new Date(new Date(w.monday).getTime() + e.tag * 86400000) : null;
        const sammeln = (...args) => schichten.push({ t: dd ? dd.getTime() : NaN, i: schichten.length, args });
        sammeln(tt("Schicht"), "🛠", e.baustelle || "—",
          [dd ? dateLabel(dd) : w.tag, e.uhrzeit, e.funktion].filter(Boolean).join(" · "),
          "plan", { wi, block: e.block, tag: e.tag });
      }
    }
    const rang = (x) => (Number.isNaN(x.t) ? 2 : x.t >= t0.getTime() ? 0 : 1);
    schichten.sort((a, b) => rang(a) - rang(b) || (rang(a) === 0 ? a.t - b.t : rang(a) === 1 ? b.t - a.t : a.i - b.i));
    for (const x of schichten) add(...x.args);
    // Matériel : « Mein Material » d'abord (bei mir), puis le reste de l'inventaire.
    // n°300, même famille que la loupe de la Dispo : le salarié LIT le code
    // d'unité sur sa propre fiche (`MaterialMaBereich`, n°299) — sa recherche
    // à lui doit donc l'accepter, et par la MÊME autorité que le scan.
    const gescannt = scanTreffer(q, material.inventar || []);
    const artById = new Map((material.inventar || []).map((a) => [a.id, a]));
    const mein = meinMaterial(material.inventar, material.bewegungen, name);
    const meinIds = new Set(mein.map((m) => m.artikelId));
    for (const m of mein) {
      const hay = norm([m.name, m.code, m.baustelle].join(" "));
      const perScan = gescannt.ids.has(m.artikelId);
      if (!hay.includes(query) && !perScan) continue;
      // Cette ligne-ci ne portait AUCUN code : quand l'homme en a tapé un, le
      // lui rendre muet serait un demi-refus. Le texte vient de l'autorité.
      const nr = perScan ? gescannt.einheitNr : null;
      add(tt("Mein Material"), "📦", m.name,
        [nr ? matEinheitCode(artById.get(m.artikelId), nr) : null, `${m.menge} · ${m.baustelle}`]
          .filter(Boolean).join(" · "),
        "material", nr ? { matId: m.artikelId, einheitNr: nr } : { matId: m.artikelId });
    }
    for (const a of (material.inventar || [])) {
      if (meinIds.has(a.id)) continue;
      const hay = norm([a.name, matArtikelCode(a), matKategorieLabel(a.kategorie)].join(" "));
      const perScan = gescannt.ids.has(a.id);
      if (!hay.includes(query) && !perScan) continue;
      const nr = perScan ? gescannt.einheitNr : null;
      add(tt("Material"), "📦", a.name, matEinheitCode(a, nr) + " · " + tt(matKategorieLabel(a.kategorie)),
        "material", nr ? { matId: a.id, einheitNr: nr } : { matId: a.id });
    }
    // Mes Anträge.
    for (const a of (antraege || [])) {
      if (!meinAntrag(a, name, meId, antraegePerId)) continue;   // SICHT-03 : sans meId ou sous AUS ma:antraege_per_id, le nom comme avant
      const typText = ANTRAG_TYP_TEXT[a.typ] ? tt(ANTRAG_TYP_TEXT[a.typ]) : a.typ, statusText = a.status ? statusWort(a.status) : a.status; const hay = norm([a.typ, typText, a.detail, a.grund, a.status, statusText].filter(Boolean).join(" "));
      if (hay.includes(query))
        add(tt("Antrag"), "📩", typText || tt("Antrag"), [statusText, detailMitDeDatum(a.detail) || a.grund].filter(Boolean).join(" · "), "antr", null);   // n°156b : la date d'une ancienne Krankmeldung se montre en DE (clé AUS)
    }
    return out.slice(0, 40);
}

export default function MaSearch({ data, name, antraege = [], onNavigate, onClose }) {
  const material = useMaterial();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({ q: "", i: 0 });
  const inputRef = useRef();
  useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose && onClose(); };   // REV-COMPONENTS 4 : Échap déjà pris par une question au-dessus
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = norm(q).trim(); usePlanUngelesen();
  const weeks = useMemo(() => (data && data.weeks) || [], [data]); const stand = maSucheStand(sucheQuellen({ weeks, antraege, material }));   // S1 24.12 : was nicht gelesen ist, wird gesagt

  const results = useMemo(() => {
    return maSuchTreffer({ q, weeks, name, antraege, material: { inventar: material.inventar, bewegungen: material.bewegungen } });
    // `q` BRUT en dépendance, pas seulement `query` : l'autorité de lecture
    // distingue la casse sur l'id complet — « ab » et « AB » donnent le même
    // `query` mais pas le même verdict de scan.
  }, [q, weeks, name, antraege, material.inventar, material.bewegungen]);

  const aktiv = sel.q === query ? Math.max(0, Math.min(sel.i, results.length - 1)) : 0;   // REV-COMPONENTS 11 (H1·S1) : « ↓ » avant les résultats ne laisse plus −1 (Entrée sans effet)
  const setAktiv = (fn) => setSel({ q: query, i: typeof fn === "function" ? fn(aktiv) : fn });
  const waehle = (r) => { if (!r) return; onNavigate && onNavigate(r.tab, r.ziel); onClose && onClose(); };
  const tastatur = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((i) => Math.max(0, Math.min(i + 1, results.length - 1))); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); waehle(results[aktiv]); }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className="modal" {...dialogA11y(tt("Suchen"))} style={{ maxWidth: 560, width: "94vw", maxHeight: "82vh", overflow: "auto" }}>
        <div className="modal-h"><span className="antrag-ic" style={{ background: C.prim }}>🔎</span>
          <b>{tt("Suchen")}</b>
          <button className="m-x" aria-label={tt("Schließen")} onClick={onClose}>{tt("×")}</button></div>
        {/* 04.09.2026, règle (3) : le placeholder n'est pas une étiquette. */}
        <input ref={inputRef} className="inp" aria-label={tt("Suchen")} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tastatur}
          role="combobox" aria-expanded={results.length > 0} aria-activedescendant={results.length ? "mas-opt-" + aktiv : undefined}
          placeholder={tt("Baustelle, Material, Antrag …")} />
        {query.length >= 2 && !results.length &&
          <div className="hint" style={{ marginTop: 10 }}>{material.laedt ? tt("Wird geladen …") : stand.length ? tt("Im geladenen Teil nichts gefunden.") : tt("Nichts gefunden.")}</div>}{query.length >= 2 && stand.map((s) => <div key={s} className="hint" role="status" data-anker="ma-suche-stand" style={{ marginTop: 10 }}>{s} <button type="button" className="btn-ghost sm" onClick={() => sucheNeuLesen(material.refresh)}>{tt("Erneut laden")}</button></div>)}   {/* REV-COMPONENTS 11 (H1·S2) : pas « Nichts gefunden. » tant que le matériel se lit */}
        {query.length < 2 &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Mindestens 2 Zeichen eingeben.")}</div>}
        <div role="listbox" style={{ margin: "8px 22px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
          {results.map((r, i) => (
            <button key={i} id={"mas-opt-" + i} role="option" aria-selected={i === aktiv}
              className="team-pill"
              style={{ textAlign: "left", alignItems: "center", cursor: "pointer" }}
              onMouseEnter={() => setAktiv(i)} onClick={() => waehle(r)}>
              <span style={{ fontSize: "var(--fs-2xl)", marginRight: 8 }}>{r.ic}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                {/* 04.09.2026, règle (4) : tronqué ⇒ `title`. Copie exacte du geste
                    posé dans GlobalSearch.jsx — les deux écrans sont le même écran. */}
                <b title={r.titel} style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.titel}</b>
                <em className="fns" title={r.art + (r.sub ? " · " + r.sub : "")} style={{ fontStyle: "normal", color: lesbar(C.slate), display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.art}{r.sub ? " · " + r.sub : ""}</em>
              </span>
              <span style={{ color: lesbar(C.slate) }}>→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  SICHT-03 · 12.11.2026 (audit ba-14) — LES HOMONYMES. « Mes Anträge » rapprochait par le NOM : l'Antrag d'un
//  homonyme (autre maId) se rangeait chez moi. Avec `meId` ET l'interrupteur read_from["ma:antraege_per_id"] = "an" :
//  une ligne qui porte un id (maId / mitarbeiterId) est à moi si cet id est le mien ; une ligne SANS id garde le nom.
//  Sans meId, ou AUS (absent = AUS) : le nom, mot pour mot comme avant. On RETIRE une ligne : AUS livré.
//  Fiche : docs/schalter/ma-antraege_per_id.md. Ajouté en fin de module (aucune ligne citée ne bouge).
// ============================================================
export const MA_ANTRAEGE_PER_ID_SCHALTER = "ma:antraege_per_id";
const perIdAn = () => { try { return schalterAn(MA_ANTRAEGE_PER_ID_SCHALTER); } catch { return false; } };
export function meinAntrag(a, name, meId = null, perId = undefined) {
  const perName = clean(a && a.name).toLowerCase() === clean(name).toLowerCase();
  const an = typeof perId === "boolean" ? perId : perIdAn();
  if (!an || meId == null || meId === "") return perName;
  const id = a && (a.maId != null && a.maId !== "" ? a.maId : a.mitarbeiterId);
  if (id == null || id === "") return perName;
  return String(id) === String(meId);
}
