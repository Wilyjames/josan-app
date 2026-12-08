// ============================================================
//  M3 (08.12.2026) — scène du VRAI LeitstandBelege (Kraftstoff · Belege) pour « déjà dans Lexoffice »
//  (clé kraftstoff:lexoffice_schon_da_1208). Cadre de App (.shell > main.main > .content), feuille RÉELLE (styles.js), mode
//  démo, aucun réseau : src/supabase.js est doublé (supabase-stub.js, par le banc). ?an=1 : la clé ; ?dunkel=1 : sombre.
//  Cinq Belege geprüft inventés :
//   A — envoyé par l'app (gesendet, TB-…) ;  B — « bereits in Lexoffice » (Nr RE-2026-77) ;  C — bereits, erledigt ;
//   D — wartet auf Freigabe, abgeglichen : nicht vorhanden ;  E — aufgegeben avec voucher (une pièce n'est pas montée).
//  Pose window.__fertig quand la scène est montée. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import LeitstandBelege from "../../components/LeitstandBelege.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
const streng = q.get("streng") === "1";   // M3 08.12 kraftstoff:lexoffice_streng_1208 : quatre Belege de plus — F trouvé d'avance (EN AMONT),
//   G absent, H Lexoffice en panne, I absent d'avance puis trouvé à la confirmation
_readFromFuerBank({ "kraftstoff:lexoffice_status_1201": "an", ...(q.get("an") === "1" ? { "kraftstoff:lexoffice_schon_da_1208": "an" } : {}),
  ...(streng ? { "kraftstoff:lexoffice_streng_1208": "an" } : {}) });
document.documentElement.dataset.theme = q.get("dunkel") === "1" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
window.__toasts = []; window.__rpc = [];

const VID = "0b7c1e2a-1111-4222-8333-444455556666";
const anfrage = (id, betrag, x = {}) => ({ id: "an-" + id, maId: "ma-" + id, name: "Probe Fahrer " + id.toUpperCase(), status: "abgeschlossen",
  createdAt: "2026-12-04T06:00:00Z", betragVorschlag: 80, betragFreigegeben: 80,
  transaktion: { id: "tx-" + id, anfrageId: "an-" + id, betrag: 80, gesendetAm: "2026-12-04T06:30:00Z" },
  beleg: { id: "bl-" + id, transaktionId: "tx-" + id, status: "geprueft", betragGesendet: 80, belegBetrag: betrag, geprueftAm: "2026-12-04T09:00:00Z", dateien: ["d-" + id], verbuchtDifferenz: betrag - 80 }, ...x });
const LT = {
  anfragen: [anfrage("a", 35), anfrage("b", 48.3), anfrage("c", 20), anfrage("d", 60), anfrage("e", 15),
    ...(streng ? [anfrage("f", 52.4), anfrage("g", 41), anfrage("h", 27.9), anfrage("i", 33.5)] : [])],
  bewegungen: [], konten: {}, chats: [], belegverluste: [],
  belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {}, chatSenden: () => {},
};
const basis = (id, x) => ({ id, teil_id: null, betrag_gesendet: x.b, betrag_aktuell: x.b, beleg_datum: "2026-12-04", datei_ids: ["d-" + x.k], beleg_id: "bl-" + x.k, ...x.z });
window.__lexZeilen = [
  basis(1, { k: "a", b: "35.00", z: { status: "gesendet", voucher_nummer: "TB-0a1b2c3d4e", lexoffice_voucher_id: VID, gesendet_am: "2026-12-04T10:05:00Z" } }),
  basis(2, { k: "b", b: "48.30", z: { status: "bereits_in_lexoffice", voucher_nummer: "TB-1b2c3d4e5f", schon_da_nummer: "RE-2026-77", schon_da_datum: "2026-12-04",
    schon_da_betrag: "48.30", schon_da_anzahl: 1, schon_da_am: "2026-12-08T09:10:00Z" } }),
  basis(3, { k: "c", b: "20.00", z: { status: "bereits_in_lexoffice", voucher_nummer: "TB-2c3d4e5f6a", schon_da_nummer: "2026-1187", schon_da_datum: "2026-12-03",
    schon_da_betrag: "20.00", schon_da_anzahl: 1, erledigt_am: "2026-12-08T09:20:00Z" } }),
  basis(4, { k: "d", b: "60.00", z: { status: "wartet_freigabe", voucher_nummer: "TB-3d4e5f6a7b", abgleich_am: "2026-12-08T09:10:00Z", abgleich_treffer: false } }),
  basis(5, { k: "e", b: "15.00", z: { status: "aufgegeben", voucher_nummer: "TB-4e5f6a7b8c", lexoffice_voucher_id: VID, letzter_fehler: "datei:503:x", versuche: 8 } }),
];
if (streng) {
  window.__lexZeilen.push(
    basis(6, { k: "f", b: "52.40", z: { status: "wartet_freigabe", voucher_nummer: "TB-5f6a7b8c9d" } }),
    basis(7, { k: "g", b: "41.00", z: { status: "wartet_freigabe", voucher_nummer: "TB-6a7b8c9d0e" } }),
    basis(8, { k: "h", b: "27.90", z: { status: "wartet_freigabe", voucher_nummer: "TB-7b8c9d0e1f" } }),
    basis(9, { k: "i", b: "33.50", z: { status: "wartet_freigabe", voucher_nummer: "TB-8c9d0e1f2a" } }));
  // la réponse de la fonction de bord (action « pruefen »), par Beleg
  window.__pruefAntwort = {
    "bl-f": { data: { schon_da: true, nummer: "RE-2026-0815", datum: "2026-12-04", betrag: "52.40", anzahl: 1, markiert: true }, error: null },
    "bl-g": { data: { schon_da: false, geprueft: true }, error: null },
    "bl-h": { status: 502 },
    "bl-i": { vorab: { data: { schon_da: false, geprueft: true }, error: null },
      freigabe: { data: { schon_da: true, nummer: "RE-2026-0815", datum: "2026-12-04", betrag: "33.50", anzahl: 1, markiert: true }, error: null } },
  };
}

const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
    <QueryClientProvider client={queryClient}>
      <LeitstandBelege lt={LT} drole="kraftstoff" wer="Probe KM" mitarbeiter={[]} toast={(t) => { window.__toasts.push(String(t)); }} />
    </QueryClientProvider>
  </div></main></div>);
window.__fertig = true;
