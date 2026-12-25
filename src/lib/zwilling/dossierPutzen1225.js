// 25.12.2026 · EIN NEUES PROFIL, EIN NEUER TAG AM SELBEN GERÄT : das offene Dossier (dossierSpeicher1225.js) gehört nur, wer es noch sehen darf. Die App ruft das bei jeder Anmeldung und jedem
// Profilwechsel (legacy/App.jsx, neben setVerlaufAkteur) ; ohne Dossier kostet es einen Blick in den Speicher, sonst nichts. Kein Import von oben : die Rechte kommen erst, wenn etwas da ist.
const FACH = "josan-dossier-1225";   // DOSSIER_FACH ; der Test hält beide gleich
export async function dossierPutzen(akteur) {
  try { if (!akteur || !akteur.drole || !globalThis.sessionStorage || !globalThis.sessionStorage.getItem(FACH)) return false; } catch { return false; }
  try { const S = await import("./dossierSpeicher1225.js"); return S.dossierLesen({ drole: akteur.drole, id: akteur.id || akteur.userId || null, email: akteur.email || "" }) === null; } catch (e) { console.warn("[dossier]", e && e.message); return false; }
}
