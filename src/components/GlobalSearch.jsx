// ============================================================
//  GlobalSearch — recherche transversale dans toute l'app (Wortlaut 19.07 :
//  « un système de recherche globale »). Cherche Mitarbeiter, Baustellen,
//  A-Nummern, Rechnungen et Anträge depuis les données déjà en mémoire, et
//  navigue vers la vue concernée (deep-link Kasten pour les Baustellen).
// ============================================================
import { useMemo, useState, useEffect, useRef } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import { clean } from "../lib/format.js";

const norm = (s) => String(s || "").toLowerCase();

export default function GlobalSearch({ data, antraege = [], rechnreg = null, allow = [], onNavigate, onClose }) {
  const [q, setQ] = useState("");
  const inputRef = useRef();
  useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = norm(q).trim();
  const sd = (data && data.stammdaten) || {};
  const weeks = (data && data.weeks) || [];

  const results = useMemo(() => {
    if (query.length < 2) return [];
    const out = [];
    const add = (art, ic, titel, sub, view, ziel) => out.push({ art, ic, titel, sub, view, ziel });

    // Mitarbeiter
    for (const m of (sd.mitarbeiter || [])) {
      const hay = norm([m.name, m.tel, m.email, m.funktion, m.start].filter(Boolean).join(" "));
      if (hay.includes(query))
        add(tt("Mitarbeiter"), "👷", m.name, [m.funktion, m.tel].filter(Boolean).join(" · "),
          allow.includes("stamm") ? "stamm" : (allow.includes("plan") ? "plan" : null));
    }
    // Baustellen (blocs des semaines) — dédup par titre + adresse
    const seen = new Set();
    weeks.forEach((w) => (w.blocks || []).forEach((b, bi) => {
      const titel = (b.titles || []).find(Boolean) || "";
      const anrs = [...new Set((b.days || []).map((d) => clean(d && d.anr)).filter(Boolean))];
      const kunden = [...new Set((b.days || []).map((d) => clean(d && d.kunde)).filter(Boolean))];
      const hay = norm([titel, b.addr, ...anrs, ...kunden].join(" "));
      const key = titel + "|" + (b.addr || "");
      if (titel && hay.includes(query) && !seen.has(key)) {
        seen.add(key);
        add(tt("Baustelle"), "🛠", titel, [b.addr, anrs[0], kunden[0]].filter(Boolean).join(" · "),
          allow.includes("plan") ? "plan" : null, { weekTag: w.tag, bi });
      }
    }));
    // Anträge
    for (const a of (antraege || [])) {
      const hay = norm([a.name, a.typ, a.detail, a.grund].filter(Boolean).join(" "));
      if (hay.includes(query))
        add(tt("Antrag"), "📩", `${a.name || ""} — ${a.typ || ""}`, a.detail || a.grund || "",
          allow.includes("antr") ? "antr" : null);
    }
    // Rechnungen
    for (const r of ((rechnreg && rechnreg.rows) || [])) {
      const hay = norm([r.nr, r.kunde, r.anr, r.baustelle].filter(Boolean).join(" "));
      if (hay.includes(query))
        add(tt("Rechnung"), "🧾", `Nr. ${r.nr}`, [r.kunde, r.baustelle, r.anr].filter(Boolean).join(" · "),
          allow.includes("ln") ? "ln" : (allow.includes("finanzen") ? "finanzen" : null));
    }
    return out.slice(0, 50);
  }, [query, sd, weeks, antraege, rechnreg, allow]);

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className="modal" style={{ maxWidth: 640, width: "94vw", maxHeight: "82vh", overflow: "auto" }}>
        <div className="modal-h"><span className="antrag-ic" style={{ background: C.prim }}>🔎</span>
          <b>{tt("Suche in der ganzen App")}</b>
          <button className="m-x" onClick={onClose}>×</button></div>
        <input ref={inputRef} className="inp" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder={tt("Mitarbeiter, Baustelle, A-Nr., Rechnung, Antrag …")} />
        {query.length >= 2 && !results.length &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Nichts gefunden.")}</div>}
        {query.length < 2 &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Mindestens 2 Zeichen eingeben.")}</div>}
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          {results.map((r, i) => (
            <button key={i} className="team-pill" disabled={!r.view}
              style={{ textAlign: "left", alignItems: "center", cursor: r.view ? "pointer" : "default", opacity: r.view ? 1 : 0.6 }}
              onClick={() => { if (!r.view) return; onNavigate && onNavigate(r.view, r.ziel); onClose && onClose(); }}>
              <span style={{ fontSize: 18, marginRight: 8 }}>{r.ic}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.titel}</b>
                <em className="fns" style={{ fontStyle: "normal", color: C.slate }}>{r.art}{r.sub ? " · " + r.sub : ""}</em>
              </span>
              {r.view && <span style={{ color: C.slate }}>→</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
