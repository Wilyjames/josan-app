// ROUGE VOULU : une Krankmeldung dont l'AU est introuvable (ou déjà libérée du stockage) ne peut PLUS JAMAIS être décidée — « Bestätigen » et « Ablehnen » restent grisés (« 📎 zuerst öffnen ») — à verdir par la correction dans src/legacy/App.jsx (openAU, l. 13485-13487)
// ============================================================
//  PARCOURS 095 · Administrator (master) · Anträge & Abwesenheit.
//
//  JOUÉ À L'ÉCRAN (monde de banc local, 1366×768) : /antr, carte
//  « Krankmeldung (AU) » avec pièce jointe. Les deux boutons de décision sont
//  verrouillés tant que l'AU n'a pas été ouverte (`locked=a.fileId&&!seenAU.has(a.id)`,
//  App.jsx:13533). Clic sur « 📎 AU-Bescheinigung herunterladen » : toast
//  « Datei nicht gefunden » — et les boutons RESTENT grisés. Aucun autre
//  chemin ne déverrouille : la demande reste « offen » pour TOUS les profils.
//  Même impasse quand l'AU a été libérée du stockage (`a.freigegeben`).
//
//  Or la maison dit elle-même que la Krankmeldung vaut SANS pièce (« die AU
//  darf nachgereicht werden », AbwesenheitenView) : le verrou « regarde la
//  pièce d'abord » ne peut pas devenir « tu ne décideras jamais ».
//
//  Ce banc EXÉCUTE `openAU` tel qu'il est livré, avec des doublures.
// ============================================================
import { describe, it, expect } from "vitest";
import { ausschnitt, auswerten } from "./_quelle.js";

const code = ausschnitt("async(a)=>{if(a&&a.freigegeben)", "setSeenAU(v=>new Set(v).add(a.id));}");

function welt(datei) {
  const gesehen = new Set(); const toasts = [];
  const openAU = auswerten(code, {
    tt: (s) => s,
    toast: (t, art) => toasts.push([t, art]),
    getFile: async () => datei,
    setAuVorschau: () => {},
    setSeenAU: (f) => { for (const x of f(gesehen)) gesehen.add(x); },
  });
  return { openAU, gesehen, toasts };
}

describe("parcours 095 · F1 — l'AU introuvable ne doit pas bloquer la décision", () => {
  it("témoin : AU présente → ouverte, la décision se déverrouille", async () => {
    const w = welt({ name: "AU.pdf", data: "data:application/pdf;base64,AA==" });
    await w.openAU({ id: "k-1", fileId: "f-1", name: "Erfunden, Eins" });
    expect(w.gesehen.has("k-1")).toBe(true);
  });

  it("AU introuvable → le refus est dit ET la décision se déverrouille", async () => {
    const w = welt(null);
    await w.openAU({ id: "k-2", fileId: "f-weg", name: "Erfunden, Zwei" });
    expect(w.toasts.map((t) => t[0]).join(" ")).toMatch(/nicht gefunden/);
    expect(w.gesehen.has("k-2")).toBe(true);   // ROUGE : reste verrouillée pour toujours
  });

  it("AU libérée du stockage (freigegeben) → la décision se déverrouille", async () => {
    const w = welt(null);
    await w.openAU({ id: "k-3", fileId: "f-frei", freigegeben: true, name: "Erfunden, Drei" });
    expect(w.gesehen.has("k-3")).toBe(true);   // ROUGE
  });
});
