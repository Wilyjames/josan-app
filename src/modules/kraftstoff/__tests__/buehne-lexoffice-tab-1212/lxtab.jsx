// ============================================================
//  M3 (12.12.2026) — scène du VRAI KraftstoffLeitstand pour l'onglet « Lexoffice » (clé kraftstoff:lexoffice_tab_1212).
//  Cadre de App (.shell > main.main > .content > .rf-kraft), feuille RÉELLE (styles.js), mode démo, aucun réseau :
//  src/supabase.js est doublé pour le module kraftstoff (supabase-stub.js, par le banc). Paramètres :
//   ?an=1 la clé ; ?dunkel=1 sombre ; ?leer=1 aucune ligne de suivi ; ?langsam=1 la lecture ne revient jamais (chargement).
//  Douze Belege inventés (Testfahrer 01…12), un par état de suivi — DONNÉES INVENTÉES, aucun nom réel.
//  Pose window.__fertig quand la scène est montée.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import KraftstoffLeitstand from "../../components/KraftstoffLeitstand.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
_readFromFuerBank({
  "kraftstoff:lexoffice_status_1201": "an", "kraftstoff:lexoffice_status_frisch_1208": "an", "kraftstoff:lexoffice_schon_da_1208": "an",
  "lexoffice:schluessel_app_1202": "an", "kraftstoff:design_1211": "an",
  ...(q.get("an") === "1" ? { "kraftstoff:lexoffice_tab_1212": "an" } : {}),
});
document.documentElement.dataset.theme = q.get("dunkel") === "1" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
window.__toasts = []; window.__rpc = []; window.__lexLangsam = q.get("langsam") === "1";

const nr = (i) => String(i).padStart(2, "0");
const anfrage = (i, betrag) => ({ id: "an-" + i, maId: "ma-" + i, name: "Testfahrer " + nr(i), status: "abgeschlossen",
  createdAt: "2026-12-0" + (1 + (i % 8)) + "T06:00:00Z", betragVorschlag: 80, betragFreigegeben: 80,
  transaktion: { id: "tx-" + i, anfrageId: "an-" + i, betrag: 80, gesendetAm: "2026-12-04T06:30:00Z" },
  beleg: { id: "bl-" + i, transaktionId: "tx-" + i, status: "geprueft", betragGesendet: 80, belegBetrag: betrag, geprueftAm: "2026-12-04T09:00:00Z",
    dateien: ["d-" + i], verbuchtDifferenz: betrag - 80 } });
const BETRAG = [0, 48.3, 61.2, 92.4, 55, 73.15, 39.9, 52.4, 88.05, 20, 64.7, 31.5, 77.2];
const ANFRAGEN = BETRAG.slice(1).map((b, k) => anfrage(k + 1, b));
const vid = (i) => `5f0c${nr(i)}a2-7d41-4c8e-9b1a-3e2d6c${nr(i)}9f10`;
const zeile = (id, i, z) => ({ id, beleg_id: "bl-" + i, teil_id: null, betrag_gesendet: BETRAG[i].toFixed(2), betrag_aktuell: BETRAG[i].toFixed(2),
  beleg_datum: "2026-12-0" + (1 + (i % 8)), datei_ids: ["d-" + i], ...z });
const ZEILEN = [
  zeile(1, 1, { status: "wartet_freigabe", datei_ids: ["d-1", "d-1b"] }),
  zeile(2, 2, { status: "trocken", trocken_am: "2026-12-05T10:00:00Z" }),
  zeile(3, 3, { teil_id: "t-3a", betrag_aktuell: "50.00", betrag_gesendet: "50.00", status: "gesendet", voucher_nummer: "TB-3a01c4e2f9", lexoffice_voucher_id: vid(3), gesendet_am: "2026-12-04T10:05:00Z", gesendet: true }),
  zeile(4, 3, { teil_id: "t-3b", betrag_aktuell: "42.40", betrag_gesendet: null, status: "wartet_freigabe" }),
  zeile(5, 4, { status: "wartet", freigegeben_am: "2026-12-12T09:58:00Z", naechster_versuch: "2026-12-12T10:00:00Z" }),
  zeile(6, 5, { status: "fehler", letzter_fehler: "voucher:503:upstream unavailable", versuche: 3, naechster_versuch: "2026-12-12T10:10:00Z", post_versucht: true }),
  zeile(7, 6, { status: "aufgegeben", letzter_fehler: "voucher:422:validation failed", versuche: 8 }),
  zeile(8, 7, { status: "bereits_in_lexoffice", schon_da_nummer: "RE-2026-0815", schon_da_datum: "2026-12-07", schon_da_betrag: "52.40", schon_da_anzahl: 1, schon_da_am: "2026-12-08T09:10:00Z" }),
  zeile(9, 8, { status: "gesendet", voucher_nummer: "TB-8c2e5a9d01", lexoffice_voucher_id: vid(8), gesendet_am: "2026-12-11T15:42:00Z" }),
  zeile(10, 9, { status: "bereits_in_lexoffice", schon_da_nummer: "2026-1187", schon_da_datum: "2026-12-02", schon_da_betrag: "20.00", schon_da_anzahl: 1, erledigt_am: "2026-12-08T09:20:00Z" }),
  zeile(11, 10, { status: "gesendet", lexoffice_voucher_id: vid(10), adoptiert_am: "2026-12-06T08:00:00Z", betrag_lexoffice: "64.00", gesendet_am: "2026-12-06T08:00:00Z" }),
  zeile(12, 11, { status: "verworfen", zurueckgezogen_am: "2026-12-05T12:00:00Z" }),
  zeile(13, 12, { status: "gesendet", voucher_nummer: "TB-c4d7e1f2a3", lexoffice_voucher_id: vid(12), gesendet_am: "2026-12-10T07:12:00Z", betrag_gesendet: "75.00" }),
];
window.__lexZeilen = q.get("leer") === "1" ? [] : ZEILEN;

// le Leitstand lit ["kraftstoff", "leitstand"] : la scène le pose, sans relecture (staleTime infini)
queryClient.setQueryDefaults(["kraftstoff", "leitstand"], { staleTime: Infinity, refetchOnMount: false, refetchOnWindowFocus: false });
queryClient.setQueryData(["kraftstoff", "leitstand"], { anfragen: ANFRAGEN, bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });

const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
    <QueryClientProvider client={queryClient}>
      <div data-anker="fuel" className="rf-kraft">
        <KraftstoffLeitstand wer="Probe KM" drole="master" toast={(t) => { window.__toasts.push(String(t)); }} weeks={[]} mitarbeiter={[]} />
      </div>
    </QueryClientProvider>
  </div></main></div>);
window.__fertig = true;
