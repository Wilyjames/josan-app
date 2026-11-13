// ============================================================
//  AUDIT2-1113 · A2-outils-02 · MAJEUR — banc ROUGE sur ee18deeb2c.
//  Écran « Abweichungen & Maßnahmen » (NkRegister), QM : le dossier dit
//  « Ursachenanalyse unvollständig », le QM rouvre « Ursachen festhalten »
//  pour compléter. Le panneau s'ouvre VIDE (NkRegister.jsx:585) et le
//  dossier n'affiche nulle part les « Warum » déjà écrits ; l'envoi
//  REMPLACE l'analyse (nichtkonformitaeten.js:666). Les causes saisies
//  avant sont perdues, le Verlauf n'en garde que le nombre.
//  Vert quand l'écran montre les causes déjà écrites, OU que l'envoi
//  partiel ne détruit pas celles d'avant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as NK, NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import NkRegister from "../../../modules/audit/components/NkRegister.jsx";

const T = (d) => `2026-10-${String(d).padStart(2, "0")}T08:00:00.000Z`;
const QM = { name: "QM Test", drole: "qm" };
const rendre = (daten) => {
  const qc = new QueryClient();
  qc.setQueryData(NK_QK, daten);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(NkRegister, { drole: "qm", person: { name: "QM Test" } })));
};

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("A2-outils-02 · les « Warum » déjà écrits ne se perdent pas", () => {
  it("ROUGE : le complément de 2 causes efface les 3 premières, que l'écran ne montrait pas", async () => {
    setVerlaufAkteur(QM);
    const { nichtkonformitaet: n } = await NK.erfassen({ herkunft: "kontrolle", titel: "Kabel offen",
      ziel: { art: "baustelle", id: "Baustelle A", bezeichnung: "Baustelle A" }, jetzt: T(1) });
    await NK.sofortmassnahme({ id: n.id, text: "Sofort gesichert", jetzt: T(1) });
    await NK.ursacheFesthalten({ id: n.id, warum: ["Kabel lose", "Kein Check", "Zeitdruck"], jetzt: T(2) });
    const html = rendre(await NK.liste());
    // témoin : le dossier est bien rendu (sa Sofortmaßnahme est à l'écran)
    expect(html).toContain("Kabel offen");
    const sichtbar = html.includes("Kabel lose");
    // le geste réel : le panneau s'ouvre vide, la personne saisit les 2 manquants
    await NK.ursacheFesthalten({ id: n.id, warum: ["Plan fehlte", "Keine Schulung"], jetzt: T(3) });
    const nach = (await NK.liste()).find((x) => x.id === n.id);
    const erhalten = nach.ursache.warum.includes("Kabel lose");
    expect(sichtbar || erhalten, "causes ni montrées avant, ni gardées après : données perdues").toBe(true);
  });
});
