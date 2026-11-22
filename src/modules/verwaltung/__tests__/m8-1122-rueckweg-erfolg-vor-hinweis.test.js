// ============================================================
//  M8 · nuit du 22.11.2026 — Verwaltung › Schulungen › Papierkorb › « Wiederherstellen » :
//  LE SUCCÈS D'ABORD, PUIS L'AVERTISSEMENT.
//  DÉFAUT (1b24) : RueckwegKnopf.jsx fait `await onGrund(...)` puis le toast de succès ; mais le
//  `onGrund` du Papierkorb (VerwaltungBereich.jsx:1721) toastait « ⚠ Hinweis an den Mitarbeiter
//  ist nicht rausgegangen » (et les conflits) DANS l'attente : l'avertissement passait AVANT
//  « Schulung wiederhergestellt » et le retour se lisait comme un échec.
//  CORRECTIF : l'appelant rend ses remarques en FONCTION ; le bouton l'appelle APRÈS le toast de
//  succès. Les autres portes rendent un objet ou rien : rien ne change pour elles.
//  Le banc joue la VRAIE ligne de l'écran (extraite de VerwaltungBereich.jsx) dans le vrai bouton.
//  Sur 1b24 : ①② ROUGES, ③④⑤ VERTS (⑤ : la remarque qui lève ne casse pas le succès).
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [v, () => {}] }));
const antwort = { v: { ok: true, text: "  Versehentlich entfernt  " } };
vi.mock("../../../lib/frage.js", () => ({ frage: async () => antwort.v }));

import { setActiveLang, tt } from "../../../i18n.js";
import RueckwegKnopf from "../components/RueckwegKnopf.jsx";
import { avisWeg, AVIS_WEG_TEXT } from "../schulungAvis.js";
import { schulungKonfliktMelden } from "../schulungPose.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ERFOLG = "Schulung wiederhergestellt — im Verlauf dokumentiert";
const UNLESBAR = "Plan nicht lesbar — ob am Schulungstag schon Schichten stehen, ist nicht geprüft";

/** Le `onGrund` du Papierkorb, tel que l'écran l'écrit. */
function papierkorbOnGrund(vw, toast) {
  const zeile = fs.readFileSync(path.join(HIER, "../components/VerwaltungBereich.jsx"), "utf8")
    .split("\n").find((l) => l.includes("vw.schulungWiederherstellen(")) || "";
  const m = /onGrund=\{(async \(g\) => \{.*?\})\} \/>/.exec(zeile);
  expect(m, "la ligne du Papierkorb est lisible").toBeTruthy();
  // eslint-disable-next-line no-new-func
  return new Function("vw", "s", "akteur", "rolle", "toast", "tt", "avisWeg", "AVIS_WEG_TEXT", "schulungKonfliktMelden", "return " + m[1])(
    vw, { id: "sch-m8" }, "Probe Verwaltung", "verwaltung", toast, tt, avisWeg, AVIS_WEG_TEXT, schulungKonfliktMelden);
}

async function klicke(props) {
  const el = RueckwegKnopf({ darf: true, ...props });
  expect(el && el.props && typeof el.props.onClick).toBe("function");
  await el.props.onClick();
}

const spion = () => { const l = []; const f = (...a) => { l.push(a); }; f.l = l; return f; };

beforeEach(() => { setActiveLang("de"); antwort.v = { ok: true, text: "  Versehentlich entfernt  " }; });

describe("M8 1122 · Papierkorb « Wiederherstellen » — succès, puis remarques", () => {
  it("① avis tombé : « Schulung wiederhergestellt » d'abord, « ⚠ Hinweis … » ensuite", async () => {
    const toast = spion(); const gerufen = [];
    const vw = { schulungWiederherstellen: async (a) => { gerufen.push(a); return { id: "sch-m8", avis: { ok: false }, konflikte: [] }; } };
    await klicke({ erfolg: ERFOLG, toast, onGrund: papierkorbOnGrund(vw, toast) });
    expect(gerufen).toEqual([{ id: "sch-m8", grund: "Versehentlich entfernt", akteur: "Probe Verwaltung", drole: "verwaltung" }]);
    expect(toast.l).toEqual([[tt(ERFOLG)], ["⚠ " + tt(AVIS_WEG_TEXT), "warn"]]);
  });

  it("② avis tombé ET plan illisible : succès, avis, conflit — dans cet ordre", async () => {
    const toast = spion();
    const vw = { schulungWiederherstellen: async () => ({ id: "sch-m8", avis: { ok: false }, konflikte: null }) };
    await klicke({ erfolg: ERFOLG, toast, onGrund: papierkorbOnGrund(vw, toast) });
    expect(toast.l).toEqual([[tt(ERFOLG)], ["⚠ " + tt(AVIS_WEG_TEXT), "warn"], ["⚠ " + tt(UNLESBAR), "warn"]]);
  });

  it("③ rien à dire : le seul toast est le succès (comme avant)", async () => {
    const toast = spion();
    const vw = { schulungWiederherstellen: async () => ({ id: "sch-m8", avis: { ok: true }, konflikte: [] }) };
    await klicke({ erfolg: ERFOLG, toast, onGrund: papierkorbOnGrund(vw, toast) });
    expect(toast.l).toEqual([[tt(ERFOLG)]]);
  });

  it("④ refus de la porte : le message de la porte, en `err`, aucune remarque ; les autres portes (objet rendu) inchangées", async () => {
    const toast = spion();
    const vw = { schulungWiederherstellen: async () => { throw new Error("Monat 2026-08 ist abgeschlossen — erst den Monat wieder öffnen"); } };
    await klicke({ erfolg: ERFOLG, toast, onGrund: papierkorbOnGrund(vw, toast) });
    expect(toast.l).toEqual([[tt("Monat 2026-08 ist abgeschlossen — erst den Monat wieder öffnen"), "err"]]);
    const t2 = spion();
    await klicke({ toast: t2, onGrund: async () => ({ id: "k1", endgueltig: true }) });
    expect(t2.l).toEqual([[tt("Zurückgenommen — im Verlauf dokumentiert")]]);
    const t3 = spion();
    await klicke({ toast: t3, onGrund: async () => "ein Text" });
    expect(t3.l, "une chaîne rendue n'est pas une remarque : rien ne change").toEqual([[tt("Zurückgenommen — im Verlauf dokumentiert")]]);
  });

  it("⑤ une remarque qui lève ne transforme pas le succès en échec ; Abbrechen ne fait rien", async () => {
    const toast = spion(); const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await klicke({ erfolg: ERFOLG, toast, onGrund: async () => () => { throw new Error("kaputt"); } });
    expect(toast.l.filter((x) => x[1] === "err")).toEqual([]);
    expect(toast.l[0]).toEqual([tt(ERFOLG)]);
    warn.mockRestore();
    antwort.v = { ok: false }; const t2 = spion(); let gerufen = 0;
    await klicke({ toast: t2, onGrund: async () => { gerufen++; } });
    expect([gerufen, t2.l]).toEqual([0, []]);
  });
});
