// ============================================================
//  rouge-t3 (13.12.2026) — la règle PURE « ce Kasten porte-t-il un LN accepté au Postfach ? », sortie de
//  rechnungLnPflicht.js (qui lit la carte des interrupteurs, backendFlag.js) pour que abschluss/logic.js — et
//  par lui le graphe de la règle carburant (banc t40-regel-graph-rein) — n'atteigne aucun module du navigateur.
//  Corps inchangé, à l'octet. rechnungLnPflicht.js la réexporte : ses importeurs ne changent pas.
// ============================================================
export function kastenHatAngenommenesDokument(dokumente, kastenKey) {
  const k = String(kastenKey || "").trim();
  if (!k || !Array.isArray(dokumente)) return false;
  const proKette = new Map();
  for (const d of dokumente) {
    if (!d || typeof d !== "object" || !String(d.vorlage || "").startsWith("LNW-")) continue;
    if (d.zustand === "archiviert" || d.zustand === "abgelehnt") continue;
    const unter = String(d.baustelle || "").trim() === k || (Array.isArray(d.baustellen) && d.baustellen.some((b) => String(b || "").trim() === k));
    if (!unter) continue;
    const kette = String(d.wurzel || d.id || "");
    for (const e of Array.isArray(d.entscheidungen) ? d.entscheidungen : []) {
      if (!e || (e.art !== "angenommen" && e.art !== "korrektur_angefordert")) continue;
      const alt = proKette.get(kette);
      if (!alt || String(e.am || "") >= String(alt.am || "")) proKette.set(kette, e);
    }
  }
  return [...proKette.values()].some((e) => e.art === "angenommen");
}
