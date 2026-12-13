// ============================================================
//  N1 (13.12.2026, lot réseau) — LA CLOCHE : un premier chargement en panne n'est jamais « Keine Benachrichtigungen ».
//  NotificationCenter reçoit `nichtGelesen` (NotificationBell : pas encore de liste lue ET une erreur de lecture) :
//  ① nichtGelesen → « Benachrichtigungen konnten nicht geladen werden … » et « Erneut laden » ;
//  ② liste lue et vide → « Keine Benachrichtigungen », comme avant ;
//  ③ NotificationBell passe bien le drapeau (lu au source : même nombre de lignes, fichier cité par numéro).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NotificationCenter from "../../modules/notifications/components/NotificationCenter.jsx";

const rendu = (p) => renderToStaticMarkup(<NotificationCenter list={[]} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} {...p} />);

describe("N1 · cloche : « nicht gelesen » n'est pas « Keine Benachrichtigungen »", () => {
  it("① liste non lue : le texte de panne et « Erneut laden »", () => {
    const h = rendu({ nichtGelesen: true, onErneut: () => {} });
    expect(h).toContain("Benachrichtigungen konnten nicht geladen werden");
    expect(h).toContain("Erneut laden");
    expect(h).not.toContain("Keine Benachrichtigungen");
  });
  it("② liste lue et vide : « Keine Benachrichtigungen »", () => {
    const h = rendu({});
    expect(h).toContain("Keine Benachrichtigungen");
    expect(h).not.toContain("nicht geladen");
  });
  it("③ NotificationBell : le drapeau vient de useNotifications (fehler) et de bereit", () => {
    const src = fs.readFileSync("src/modules/notifications/components/NotificationBell.jsx", "utf8");
    expect(src).toMatch(/fehler: leseFehler \} =/);
    expect(src).toMatch(/nichtGelesen=\{!bereit && !!leseFehler && !pf\.liste\} onErneut=\{refresh\}/);
  });
});
