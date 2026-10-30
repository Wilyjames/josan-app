// ============================================================
//  K3-MA-AU-2 · Audit 30.10.2026 (02-M1, 02-M2, 02-K1, 02-K4) — LA LISTE
//  « Anträge » DU MITARBEITER. Règles pures, sans React :
//   · 02-K1 : le chip dit un MOT, jamais le nom-machine du statut ;
//   · 02-M1 : une demande ENCORE OUVERTE (eingereicht, rueckfrage) se retire
//     par son auteur — `storniert`, avec Verlauf ; une décidée, jamais ;
//   · 02-M2 : le motif d'une Ablehnung, d'une Rückfrage, d'un Storno se lit
//     sous la demande, là où le hint le promet ;
//   · 02-K4 : le formulaire imprimable s'ouvre, ou se télécharge, ou le dit.
// ============================================================

/** 02-K1 — le mot que l'homme lit sur SA demande. */
export const MA_STATUS_WORT = {
  eingereicht: "Eingereicht",
  in_pruefung: "In Prüfung",
  rueckfrage: "Rückfrage",
  genehmigt: "Genehmigt",
  abgelehnt: "Abgelehnt",
  storniert: "Storniert",
};

export function maStatusWort(status) {
  const s = String(status || "");
  return MA_STATUS_WORT[s] || (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ") : "—");
}

/** 02-M1 — les seuls états que l'auteur peut retirer : rien n'est encore décidé. */
export const MA_ZURUECKZIEHBAR = ["eingereicht", "rueckfrage"];

export function maDarfZurueckziehen(a) {
  return !!(a && a.id && MA_ZURUECKZIEHBAR.includes(a.status));
}

export const ZURUECKGEZOGEN_GRUND = "Vom Mitarbeiter zurückgezogen";

/** Le refus de la porte, en allemand — jugé sur l'état FRAIS (`null` = permis). */
export function zurueckziehenFehler(a) {
  if (!a) return "Antrag nicht gefunden — die Liste wurde inzwischen geändert.";
  if (!MA_ZURUECKZIEHBAR.includes(a.status))
    return "Dieser Antrag ist schon entschieden und kann nicht mehr zurückgezogen werden.";
  return null;
}

/** La liste fraîche avec la demande retirée — seule CETTE ligne change. */
export function mitZurueckgezogen(liste, id, { akteur = null, jetzt = null } = {}) {
  const stempel = jetzt || new Date().toISOString();
  return (liste || []).map((x) => (x && x.id === id
    ? { ...x, status: "storniert", grund: ZURUECKGEZOGEN_GRUND, entschieden: stempel,
        zurueckgezogen: { am: stempel, von: akteur || null } }
    : x));
}

/** 02-M2 — le motif se montre pour ces trois issues. */
export const MA_GRUND_STATUS = ["abgelehnt", "rueckfrage", "storniert"];

export function maGrundText(a) {
  if (!a || !MA_GRUND_STATUS.includes(a.status)) return "";
  return String(a.grund || "").trim();
}

/** 02-K4 — ouvrir le formulaire. `window.open` rend `null` en WebView/PWA :
 *  on télécharge alors le même HTML ; si cela échoue aussi, on le DIT.
 *  → { weg: "fenster" | "datei" | "fehler", meldung } */
export function formularAusgeben(html, { oeffnen, herunterladen, dateiname = "Urlaubsantrag.html" } = {}) {
  let w;
  try { w = typeof oeffnen === "function" ? oeffnen("", "_blank") : null; } catch { w = null; }
  if (w && w.document) {
    try { w.document.write(html); w.document.close(); return { weg: "fenster", meldung: "" }; } catch { /* repli : la fenêtre a refusé l'écriture */ }
  }
  try {
    if (typeof herunterladen !== "function") throw new Error("kein Download");
    herunterladen(dateiname, html, "text/html");
    return { weg: "datei", meldung: "Kein neues Fenster möglich — das Formular wurde als Datei heruntergeladen. Öffne sie zum Drucken." };
  } catch {
    return { weg: "fehler", meldung: "Das Formular konnte weder geöffnet noch heruntergeladen werden. Bitte Pop-ups erlauben oder am Computer drucken." };
  }
}
