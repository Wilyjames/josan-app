// ============================================================
//  K3-MA-AU-2 · Audit 30.10.2026 (02-M2, 02-K4) — LA LISTE « Anträge » DU
//  MITARBEITER. Règles pures, sans React :
//   · 02-M2 : le motif d'une Ablehnung, d'une Rückfrage, d'un Storno se lit
//     sous la demande, là où le hint le promet ;
//   · 02-K4 : le formulaire imprimable s'ouvre, ou se télécharge, ou le dit.
//
//  NE SONT PAS ICI, et c'est voulu — le gel 39 les porte déjà, en plus récent :
//   · 02-K1 (le chip dit un mot) : LA table de la maison,
//     modules/gemeinsam/statusWort.js, lue par App.jsx (FAUTE T27-1) ;
//   · 02-M1 (retirer sa demande) : `abwesenheitTor.zurueckziehen` et
//     components/MaAntragZurueckziehen.jsx (K3/fn-retours, 06.11), avec son
//     interrupteur `abwesenheit:selbstrueckzug`, le mois clos et le motif
//     obligatoire. Un second chemin ferait deux serrures pour une porte.
//  Banc : src/modules/abwesenheit/__tests__/k3-ma-antraege.test.js
// ============================================================

/** 02-M2 — le motif se montre pour ces trois issues. */
export const MA_GRUND_STATUS = ["abgelehnt", "rueckfrage", "storniert"];

export function maGrundText(a) {
  if (!a || !MA_GRUND_STATUS.includes(a.status)) return "";
  // La reprise du MA écrit son motif dans `zurueckGrund` (la porte du gel 39) ;
  // une décision du bureau l'écrit dans `grund`. L'homme lit celui qui existe.
  return String((a.status === "storniert" && a.zurueckGrund) || a.grund || "").trim();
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
