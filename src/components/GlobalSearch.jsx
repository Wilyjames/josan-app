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
import { useMaterial } from "../modules/material/hooks.js";
import { artikelStand, matArtikelCode } from "../modules/material/logic.js";

const norm = (s) => String(s || "").toLowerCase();

export default function GlobalSearch({ data, antraege = [], rechnreg = null, allow = [], onNavigate, onClose }) {
  const material = useMaterial();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({ q: "", i: 0 }); // navigation clavier ↑/↓ + Enter (dérivée par requête)
  const inputRef = useRef();
  useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = norm(q).trim();
  const sd = useMemo(() => (data && data.stammdaten) || {}, [data]);
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);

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
    // Material/QR — recherche par nom, code, catégorie, Lagerort, chantier,
    // détenteur et dernier état documenté. Les résultats utilisent la même
    // source dynamique que Bestand, QR-Verfolgung et Mein Material.
    for (const a of (material.inventar || [])) {
      const stand = artikelStand(a, material.bewegungen || []);
      const letzte = [...(material.bewegungen || [])].filter((b)=>b.artikelId===a.id)
        .sort((x,z)=>String(z.ts||"").localeCompare(String(x.ts||"")))[0];
      const orte = Object.keys(stand.jeBaustelle || {});
      const hay = norm([a.name, matArtikelCode(a), a.kategorie, a.gruppe, a.standort,
        ...orte, letzte && letzte.empfaenger, letzte && letzte.wer, letzte && letzte.zustand].filter(Boolean).join(" "));
      if (hay.includes(query)) add(tt("Material"), "📦", a.name,
        [matArtikelCode(a), `${stand.imLager} ${tt("im Lager")}`, orte.join(", "), letzte && letzte.empfaenger].filter(Boolean).join(" · "),
        allow.includes("material") ? "material" : (allow.includes("matverfolgung") ? "matverfolgung" : null), { matId: a.id });
    }
    for (const k of (sd.kunden || [])) if (norm(k).includes(query))
      add(tt("Kunde"), "🏢", k, tt("Kunden-Stammdaten"), allow.includes("stamm") ? "stamm" : (allow.includes("plan") ? "plan" : null));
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
          // Le registre des Rechnungen vit dans « Kosten & Erlöse » — priorité finanzen.
          allow.includes("finanzen") ? "finanzen" : (allow.includes("ln") ? "ln" : null));
    }
    return out.slice(0, 50);
  }, [query, sd, weeks, antraege, rechnreg, allow, material.inventar, material.bewegungen]);

  // Sélection clavier DÉRIVÉE : nouvelle requête → index 0 (aucun effet).
  const aktiv = sel.q === query ? Math.min(sel.i, Math.max(0, results.length - 1)) : 0;
  const setAktiv = (fn) => setSel({ q: query, i: typeof fn === "function" ? fn(aktiv) : fn });
  const waehle = (r) => { if (!r || !r.view) return; onNavigate && onNavigate(r.view, r.ziel); onClose && onClose(); };
  const tastatur = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); waehle(results[aktiv]); }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className="modal" style={{ maxWidth: 640, width: "94vw", maxHeight: "82vh", overflow: "auto" }}>
        <div className="modal-h"><span className="antrag-ic" style={{ background: C.prim }}>🔎</span>
          <b>{tt("Suche in der ganzen App")}</b>
          <button className="m-x" onClick={onClose}>{tt("×")}</button></div>
        <input ref={inputRef} className="inp" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tastatur}
          role="combobox" aria-expanded={results.length > 0} aria-activedescendant={results.length ? "gs-opt-" + aktiv : undefined}
          placeholder={tt("Mitarbeiter, Baustelle, Material/QR, Kunde, A-Nr., Rechnung, Antrag …")} />
        {query.length >= 2 && !results.length &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Nichts gefunden.")}</div>}
        {query.length < 2 &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Mindestens 2 Zeichen eingeben — ↑/↓ wählen, Enter öffnen.")}</div>}
        <div role="listbox" style={{ margin: "8px 22px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
          {results.map((r, i) => (
            <button key={i} id={"gs-opt-" + i} role="option" aria-selected={i === aktiv}
              className="team-pill" disabled={!r.view}
              style={{ textAlign: "left", alignItems: "center", cursor: r.view ? "pointer" : "default", opacity: r.view ? 1 : 0.6,
                outline: i === aktiv ? `2px solid ${C.prim}` : "none", outlineOffset: 1 }}
              onMouseEnter={() => setAktiv(i)}
              onClick={() => waehle(r)}>
              <span style={{ fontSize: 18, marginRight: 8 }}>{r.ic}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.titel}</b>
                <em className="fns" style={{ fontStyle: "normal", color: C.slate, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.art}{r.sub ? " · " + r.sub : ""}</em>
              </span>
              {r.view && <span style={{ color: C.slate }}>→</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
