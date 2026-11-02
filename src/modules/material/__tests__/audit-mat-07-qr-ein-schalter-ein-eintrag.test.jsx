// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°7 (QR) — LA CLEF DU RÉGLAGE QR SE
//  PERDAIT EN ROUTE.
//
//  La porte `qrEinzelKategorieSetzen(kategorie, aktiv, wer, clientRequestId)`
//  sait, depuis le Gate Sweep ① du 24.10, reconnaître un second départ du
//  même clic : la clef vient de l'ÉMETTEUR et se relit dans le journal privé.
//  Mais la clef n'arrivait jamais :
//   · le hook (`hooks.js` l. ~90) ne transmettait que TROIS arguments — le
//     quatrième, la clef, était coupé ;
//   · l'écran (`MaterialVerfolgung.jsx` l. ~1609) n'en fabriquait aucune, et
//     n'avait aucun verrou : un double déclenchement de la case (double tap,
//     rebond tactile) partait deux fois.
//  LE SCÉNARIO MESURÉ : deux départs du même geste « ATWS pièce par pièce »
//  laissaient 2 lignes `qr_einzel_kategorie` dans l'audit ET 2 lignes au
//  Verlauf — deux décisions lues là où un doigt a appuyé une fois.
//
//  LA RÈGLE : le hook passe la clef ; l'écran la frappe UNE fois par geste,
//  dans un ref posé AVANT le premier await, et un second départ du même geste
//  pendant que le premier est en vol ne repart pas.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { queryClient } from "../../../data/queryClient.js";
import { materialRepository } from "../repository.js";
import { useMaterial } from "../hooks.js";
import { qrKategorieRuf } from "../components/MaterialVerfolgung.jsx";
import { _resetDemo } from "../../notifications/repository.js";

const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

/** Le hook réel, lu par un rendu réel : ce que l'écran reçoit. */
function hookMat() {
  let mat = null;
  const Sonde = () => { mat = useMaterial(); return null; };
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  return mat;
}
const zeilen = async () => ({
  audit: ((await materialRepository.uebersicht()).audit || []).filter((a) => a.aktion === "qr_einzel_kategorie"),
  verlauf: (await verlaufListe()).filter((e) => e.aktion === "qr_einzel_kategorie_gesetzt"),
});

describe("Audit n°7 · QR — un geste sur la case, une seule décision au journal", () => {
  it("le hook transmet la clef : deux envois de la MÊME clef n'écrivent qu'une ligne", async () => {
    const mat = hookMat();
    await mat.qrEinzelKategorieSetzen("atws", true, "Nadja Lager", "ruf-audit-07");
    await mat.qrEinzelKategorieSetzen("atws", true, "Nadja Lager", "ruf-audit-07");
    const { audit, verlauf } = await zeilen();
    expect(audit).toHaveLength(1);
    expect(audit[0].clientRequestId).toBe("ruf-audit-07");
    expect(verlauf).toHaveLength(1);
  });

  it("l'écran frappe UNE clef par geste et ne repart pas pendant le vol", async () => {
    const mat = hookMat();
    const rufe = { current: new Map() };
    const a = qrKategorieRuf(rufe, mat, "atws", true, "Nadja Lager");
    const b = qrKategorieRuf(rufe, mat, "atws", true, "Nadja Lager");
    await Promise.all([a, b]);
    const { audit, verlauf } = await zeilen();
    expect(audit).toHaveLength(1);
    expect(audit[0].clientRequestId, "la clef vient de l'émetteur").toBeTruthy();
    expect(verlauf).toHaveLength(1);
    expect(rufe.current.size, "le verrou se relâche au retour").toBe(0);
  });

  it("deux gestes successifs restent deux décisions (la doctrine K1690 n'est pas avalée)", async () => {
    const mat = hookMat();
    const rufe = { current: new Map() };
    await qrKategorieRuf(rufe, mat, "atws", true, "Nadja Lager");
    await qrKategorieRuf(rufe, mat, "atws", false, "Nadja Lager");
    const { audit } = await zeilen();
    expect(audit.map((x) => x.aktiv)).toEqual([true, false]);
  });

  it("la case de l'écran passe par ce verrou", () => {
    expect(VERFOLGUNG).toContain("onChange={(e)=>qrKategorieRuf(qrRufe,mat,k,e.target.checked,wer,toast)}");
    expect(VERFOLGUNG).not.toContain("onChange={(e)=>mat.qrEinzelKategorieSetzen(k,e.target.checked,wer)}");
  });
});
