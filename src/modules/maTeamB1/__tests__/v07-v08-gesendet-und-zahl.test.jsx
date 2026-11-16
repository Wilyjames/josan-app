// ============================================================
//  t-mateam · Vidéo (M1.r17b, défauts vus dans les captures, 390×844, monde « palette »).
//  V-08 (MAJEUR) — Für dich › Gesendet : toucher une entrée ouvrait l'ANCIEN écran Anträge (grille emoji,
//    « Guten Morgen », pas de retour). Tranché (voie 1 du rapport, la seule dans les fichiers du poste) :
//    la feuille de détail de CET Antrag, dans Team ; « Zurück » referme la feuille → Gesendet.
//    ① la feuille dit titre, période, destinataire, motif, étapes et date ; ② Zurück/✕ ferme ;
//    ③ TeamMaB1 ne renvoie plus Gesendet vers l'onglet « antr ».
//  V-07 (démo) — la pastille « Für dich » disait 14 (chiffre fixe du seed) et l'écran « Offen · 0 » :
//    ④ dès que Für dich est lu, la pastille dit le compte de l'écran, seed compris.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import GesendetBlatt from "../GesendetBlatt.jsx";
import { fuerDichPastille } from "../fuerDichPalette.js";

const B1 = readFileSync(fileURLToPath(new URL("../TeamMaB1.jsx", import.meta.url)), "utf8");
const k = { id: "a-7", titel: "Urlaub", zeile: "12.11.–14.11.", tage: 3, am: "09.11.", an: "An Lohnbüro", grund: "", schritte: ["Gesendet", "In Prüfung", "Entschieden"], st: 1, abgelehnt: false };

describe("V-08 · Gesendet → le détail de CET Antrag, dans Team", () => {
  it("① la feuille montre l'Antrag", () => {
    const h = renderToStaticMarkup(<GesendetBlatt eintrag={k} onClose={() => {}} />);
    expect(h).toContain('data-anker="ma-team-b1.gesendet-blatt"');
    expect(h).toContain('role="dialog"');
    for (const t of ["Urlaub", "12.11.–14.11.", "3 Arbeitstage", "An Lohnbüro", "In Prüfung", "09.11."]) expect(h, t).toContain(t);
    expect(h).toContain('class="mx-on"');
  });
  it("② un retour visible : Zurück et ✕", () => {
    const h = renderToStaticMarkup(<GesendetBlatt eintrag={k} onClose={() => {}} />);
    expect(h).toContain('data-a="w-gesendet-zurueck"');
    expect(h).toContain('aria-label="Schließen"');
    expect(renderToStaticMarkup(<GesendetBlatt eintrag={null} onClose={() => {}} />)).toBe("");
  });
  it("③ TeamMaB1 n'envoie plus Gesendet vers l'onglet antr", () => {
    expect(B1).not.toMatch(/einreichen\(\{ tab: "antr" \}\)/);
    expect(B1).toMatch(/<TeamGesendet[^\n]*onOeffne=\{setGesendetDetail\}/);
    expect(B1).toContain("<GesendetBlatt eintrag={gesendetDetail}");
  });
});

describe("V-07 · la pastille Für dich dit le compte de l'écran", () => {
  it("④ Für dich lu : son compte, seed ou non ; pas encore lu : le chiffre d'avant", () => {
    const geladen = { laedt: false, fehler: null, n: 0 };
    expect(fuerDichPastille({ daten: geladen, seed: 14, offen: 5 })).toBe(0);
    expect(fuerDichPastille({ daten: geladen, offen: 5 })).toBe(0);
    expect(fuerDichPastille({ daten: { laedt: true }, seed: 14, offen: 5 })).toBe(14);
    expect(fuerDichPastille({ daten: null, offen: 5 })).toBe(5);
    expect(fuerDichPastille({ daten: { laedt: false, fehler: "x" }, offen: 5 })).toBe(5);
    expect(B1).toMatch(/fuerDich: fuerDichPastille\(/);
  });
});
