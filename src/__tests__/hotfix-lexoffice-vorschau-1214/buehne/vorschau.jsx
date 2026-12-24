// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX — scène du VRAI KraftstoffLeitstand, onglet « Lexoffice » (kraftstoff:lexoffice_tab_1212),
//  pour « Vor dem Senden prüfen » (hotfix:lexoffice_vorschau_1214). Paramètres : ?an=1 la clé ; ?dunkel=1 sombre.
//  Cadre de App, feuille RÉELLE (styles.js), mode démo, aucun réseau (supabase.js doublé par le banc).
//  Belege inventés (Testfahrer 01…), DONNÉES INVENTÉES, aucun nom réel. Pose window.__fertig quand la scène est montée.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../lib/ui-schrift.js";
import KraftstoffLeitstand from "../../../modules/kraftstoff/components/KraftstoffLeitstand.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
_readFromFuerBank({
  "kraftstoff:lexoffice_status_1201": "an", "kraftstoff:lexoffice_status_frisch_1208": "an", "kraftstoff:lexoffice_schon_da_1208": "an",
  "lexoffice:schluessel_app_1202": "an", "kraftstoff:design_1211": "an", "kraftstoff:lexoffice_tab_1212": "an",
  ...(q.get("an") === "1" ? { "hotfix:lexoffice_vorschau_1214": "an" } : {}),
  ...(q.get("schnitt") === "1" ? { "kraftstoff:beleg_zuschneiden_1208": "an" } : {}),   // 24.12 : rogner depuis la feuille d'envoi
  ...(q.get("geld") === "1" ? { "autopilot:geld_1214": "an", "zwilling:autopilot_1214": "an" } : {}),   // incident 14.12 21:49Z : la carte du Geld-Autopilot

});
document.documentElement.dataset.theme = q.get("dunkel") === "1" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
window.__toasts = []; window.__rpc = []; window.__geldAlt = q.get("geldalt") === "1";   // geldalt : la réponse d'AVANT 20261214160200 (pour la capture « vorher »)

const nr = (i) => String(i).padStart(2, "0");
const BETRAG = [0, 48.3, 61.2, 92.4, 55, 73.15, 39.9];
const anfrage = (i, betrag) => ({ id: "an-" + i, maId: "ma-" + i, name: "Testfahrer " + nr(i), status: "abgeschlossen",
  createdAt: "2026-12-0" + (1 + i) + "T06:00:00Z", betragVorschlag: 80, betragFreigegeben: 80,
  transaktion: { id: "tx-" + i, anfrageId: "an-" + i, betrag: 80, gesendetAm: "2026-12-04T06:30:00Z" },
  beleg: { id: "bl-" + i, transaktionId: "tx-" + i, status: "geprueft", betragGesendet: 80, belegBetrag: betrag, geprueftAm: "2026-12-04T09:00:00Z",
    dateien: ["d-" + i], verbuchtDifferenz: betrag - 80 } });
const ANFRAGEN = BETRAG.slice(1).map((b, k) => anfrage(k + 1, b));
window.__lexZeilen = BETRAG.slice(1).map((b, k) => ({ id: k + 1, beleg_id: "bl-" + (k + 1), teil_id: null, status: "wartet_freigabe",
  betrag_gesendet: null, betrag_aktuell: b.toFixed(2), beleg_datum: "2026-12-0" + (2 + k), datei_ids: ["d-" + (k + 1)],
  voucher_nummer: "TB-" + nr(k + 1) + "a1b2c3d4", abgleich_am: "2026-12-14T08:52:00Z", abgleich_treffer: false }));

// une pièce inventée (ticket dessiné), pour l'aperçu
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><rect width="300" height="420" fill="#fbfaf6"/><rect x="1" y="1" width="298" height="418" fill="none" stroke="#c9c4b8"/><text x="150" y="50" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#333">TANKSTELLE BEISPIEL</text><text x="30" y="110" font-family="monospace" font-size="16" fill="#333">Diesel   41,20 l</text><text x="30" y="140" font-family="monospace" font-size="16" fill="#333">Preis    1,172 EUR/l</text><text x="30" y="200" font-family="monospace" font-size="20" fill="#111">SUMME   48,30 EUR</text><text x="30" y="240" font-family="monospace" font-size="14" fill="#555">MwSt 19 %  7,71 EUR</text><text x="30" y="380" font-family="monospace" font-size="13" fill="#777">03.12.2026  06:41</text></svg>`;
const bild = "data:image/svg+xml;base64," + btoa(svg);
const fertig = Promise.all([1, 2, 3, 4, 5, 6].map((i) => sSet("file:d-" + i, { name: "beleg-" + i + ".svg", type: "image/svg+xml", data: bild }).catch(() => {})));

queryClient.setQueryDefaults(["kraftstoff", "leitstand"], { staleTime: Infinity, refetchOnMount: false, refetchOnWindowFocus: false });
queryClient.setQueryData(["kraftstoff", "leitstand"], { anfragen: ANFRAGEN, bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });

const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
fertig.then(() => {
  createRoot(document.getElementById("root")).render(
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <QueryClientProvider client={queryClient}>
        <div data-anker="fuel" className="rf-kraft">
          <KraftstoffLeitstand wer="Probe KM" drole="master" toast={(t) => { window.__toasts.push(String(t)); }} weeks={[]} mitarbeiter={[]} />
        </div>
      </QueryClientProvider>
    </div></main></div>);
  window.__fertig = true;
});
