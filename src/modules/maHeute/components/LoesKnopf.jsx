// MA-TELEFON · 24.12.2026 — le bouton d'une chose qui attend, et ce qu'il a fait, à la même place (knoepfe1224.js).
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { fotoWaehlen, springen, wartetMerken, wartetText } from "../knoepfe1224.js";
import "./loesen1224.css";

/** @param k  knopfFuer(…) ; `onGetan(text)` : la ligne va partir, le parent garde la phrase. */
export default function LoesKnopf({ k, onGetan = null, klasse = "mx-btn pri", schlicht = false }) {
  const [s, setS] = useState(() => { const w = wartetText(k); return w ? { art: "getan", text: w, wartet: true } : { art: "bereit", text: "" }; }); const lebt = useRef(true); useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  if (!k) return null;
  const druecken = async (e) => {
    if (e && e.stopPropagation) e.stopPropagation(); if (s.art === "laeuft" || s.art === "getan") return;
    if (!k.tun) { if (k.sprung && !k.nachTuer) { springen(k.sprung); return; } if (k.tuer) k.tuer(); if (k.sprung) springen(k.sprung); return; }
    const dateien = k.foto ? await fotoWaehlen() : null; if (dateien && !dateien.length) return;   // fermé sans choisir : rien
    const zahl = k.zahl; setS({ art: "laeuft", text: "" }); let r;   // le total de l'appui : la ligne, elle, recompte pendant ce temps
    try { r = await (await import("../knopfTun1224.js")).knopfTun(k, { dateien, zeige: (n) => { if (lebt.current && k.thema === "bestaetigen") setS({ art: "laeuft", text: "", n, zahl }); } }); } catch { r = { ok: false, text: "Das hat gerade nicht geklappt. Bitte versuch es gleich noch einmal." }; }
    if (r.ok && r.wartet) wartetMerken(k, r.text); if (r.ok && onGetan) onGetan(r.text, r.zurueck || null); if (lebt.current) setS({ art: r.ok ? "getan" : "nein", text: r.text || "", wartet: !!r.wartet, zurueck: (r.ok && r.zurueck) || null });
  };
  return (<>
    {s.art === "getan" ? null : <button type="button" className={klasse} data-anker="loesen.knopf" data-thema={k.thema || undefined} aria-busy={s.art === "laeuft"} disabled={s.art === "laeuft"} title={s.art === "laeuft" ? tt("Wird gerade gesendet …") : undefined} onClick={druecken}>{s.art !== "laeuft" ? tt(k.wort) : s.n ? (s.zahl > 1 ? `${Math.min(s.n, s.zahl)} ${tt("von")} ${s.zahl}` : `${s.n} ${tt("bestätigt")}`) : tt("Einen Moment …")}</button>}
    {s.text ? <span className={"mx-loes-t " + (s.art === "getan" ? "ok" : "nein")} role={s.art === "nein" ? "alert" : "status"}>{s.art === "getan" && !schlicht && !s.wartet ? "✓ " : ""}{tt(s.text)}</span> : null}{s.zurueck ? <RueckKnopf zurueck={s.zurueck} onZurueck={() => { if (lebt.current) setS({ art: "bereit", text: "" }); }} /> : null}
  </>);
}

/** « Rückgängig » à côté de ce qui vient d'être fait (25.12, zwilling:dossier_1225) : défait par la même porte, dit pourquoi si ce n'est plus possible. */
export function RueckKnopf({ zurueck, onZurueck }) {
  const [s, setS] = useState({ laeuft: false, text: "" }), lebt = useRef(true); useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  const druecken = async (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (s.laeuft) return; setS({ laeuft: true, text: "" }); let r; try { r = await zurueck(); } catch { r = { ok: false, text: "Das Zurücknehmen hat gerade nicht geklappt. Bitte versuch es gleich noch einmal." }; } if (r && r.ok) onZurueck(); if (lebt.current) setS({ laeuft: false, text: r && r.ok ? "" : (r && r.text) || "" }); };
  return <><button type="button" className="mx-loes-z" data-anker="loesen.rueckgaengig" aria-busy={s.laeuft} disabled={s.laeuft} title={s.laeuft ? tt("Wird gerade zurückgenommen …") : undefined} onClick={druecken}>{tt(s.laeuft ? "Einen Moment …" : "Rückgängig")}</button>{s.text ? <span className="mx-loes-t nein" role="alert">{tt(s.text)}</span> : null}</>;
}

/** Sous une carte de Team : le bouton, aligné sur le texte. */
export function LoesFuss({ children, innen = false }) { return <span className={"mx-loes-f" + (innen ? " innen" : "")} onKeyDown={innen ? (e) => e.stopPropagation() : undefined}>{children}</span>; }

/** La ligne de « Noch offen » du 22.12., et dessous sa Frist à gauche, son bouton à droite. La ligne elle-même ouvre toujours l'endroit. */
export function LoesZeile({ z, k, bild, fristKlasse, onGetan }) {
  const inhalt = <>{bild}<span className="mx-tx"><b>{z.zahl ? `${z.zahl} ` : ""}{tt(z.verb)}</b>{z.sub ? <small>{z.sub}</small> : null}</span></>;
  return (
    <div className="mx-loes" data-anker="loesen.zeile" data-id={z.id}>
      {z.tuer ? <button type="button" className="mx-task" data-anker="start.ma.tun" data-id={z.id} onClick={z.tuer}>{inhalt}</button> : <div className="mx-task" data-anker="start.ma.tun" data-id={z.id}>{inhalt}</div>}
      <div className="mx-loes-f">{z.due ? <span className={fristKlasse}>{tt(z.due)}</span> : null}<LoesKnopf k={k} onGetan={onGetan} /></div>
    </div>);
}
