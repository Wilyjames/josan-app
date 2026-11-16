/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  PARCOURS 046 (11.11.2026), repris par la revue pflichten — la scène du
//  banc navigateur (pflichten-kopf-browser.test.js) : le VRAI écran « Dokumente &
//  Befähigungen » de la Verwaltung (VerwaltungBereich, view « dokumente »),
//  magasin en mémoire (setDemo), AUCUN réseau. Données INVENTÉES.
//  ?szene=lang : un type au nom très long, sans espace.
// ============================================================
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import VerwaltungBereich from "../../../modules/verwaltung/components/VerwaltungBereich.jsx";

setDemo(true);
setVerlaufAkteur({ name: "Vera Probe", rolle: "verwaltung", drole: "verwaltung" });

const q = new URLSearchParams(location.search);
const szene = q.get("szene") || "basis";
const MA = [{ id: "m-anna", name: "Anna Probe" }, { id: "m-bert", name: "Bert Beispiel" }];
const TYP = { id: "t-schein", name: "Testschein Sicherung", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const LANG = { id: "t-lang", name: "Langname" + "x".repeat(150), kategorie: "sonstiges", pflicht: false, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const DOK = { id: "d-anna", mitarbeiterId: "m-anna", typId: "t-schein", ausgestelltAm: "2025-01-01", ablaufAm: "2027-03-31",
  pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-10-01T08:00:00.000Z" }, createdAt: "2025-01-02T08:00:00.000Z", deletedAt: null };

window.__bank = { toasts: [], sGet };
const toast = (t, art) => { window.__bank.toasts.push({ t: String(t), art: art || "ok" }); };

await sSet("state:verwaltung", { dokumentTypen: szene === "lang" ? [TYP, LANG] : [TYP], maDokumente: [DOK], schulungen: [], kostenPositionen: [],
  urlaubKonto: {}, maFunktionen: {}, psaArtikel: [], psaBestellungen: [] });
await sSet("state:personalakte", { dokumente: { "d-anna": { dateiId: null, fname: null, notiz: null } } });

function Bank() {
  const [n] = useState(0);
  return (
    <QueryClientProvider client={queryClient}>
      <style>{css}</style>
      <div className="content" data-anker="bank.bereit" data-n={n}>
        <VerwaltungBereich view="dokumente" drole="verwaltung" mitarbeiter={MA} toast={toast}
          akteur="Verwaltung" unterzeichner="Vera Probe" einstellungen={{ mitarbeiter: MA }} />
      </div>
    </QueryClientProvider>);
}
createRoot(document.getElementById("root")).render(<Bank />);
