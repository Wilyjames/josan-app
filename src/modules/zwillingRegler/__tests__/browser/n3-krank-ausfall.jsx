// ============================================================
//  Z1 · N3 (13.12.2026) — SCÈNE « une Krankmeldung découvre ses Schichten » (lignes 19/94 ; captures). DONNÉES INVENTÉES,
//  aucun réseau. Les trois faits ci-dessous sont ceux que 20261213731400 a ÉCRITS dans PGlite (banc 12, Krankmeldung
//  accordée du 15.12. au 18.12., Schicht du 16.12. stornée) et que zwilling_fakten_lesen a rendus à l'Einsatzleitung, à
//  l'octet près (champs lus). Deux écrans, clé AN :
//   · Bestätigungen — le panneau de F5b (ErsatzZwilling, monté dans UnbestaetigtBoard sur la fusion) : les Schichten
//     libérées et les remplaçants. Absent de cette branche (F5b n'y est pas) : la scène le dit au lieu de l'inventer.
//   · Entscheidungen de l'Einsatzleitung — la file, où le fait « Ausfall » arrive : titre fixe, « Ausfall · fehlt von–bis ».
//  La Krankmeldung porte un motif inventé (« Grippe (erfunden) ») : il ne doit paraître NULLE PART.
//  ?dark=1 · ?aus=1 (clé n3 éteinte : la file sans ces faits, comme le serveur sous AUS)
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { zustandSetzen } from "../../../zwillingZustand/zustand.js";
import { abwesenheitsPruefer } from "../../../abwesenheit/deckung.js";
import Entscheidungsfeld from "../../../koordination/components/Entscheidungsfeld.jsx";

const q = new URLSearchParams(location.search);
const AN = q.get("aus") !== "1";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:design": "an", "zwilling:ein_zustand_1213": "an", ...(AN ? { "n3:q2_reste_1213": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css + `
.n3ka{display:flex;flex-direction:column;gap:20px;max-width:1500px;margin:0 auto;padding:20px 16px;box-sizing:border-box;color:var(--tinte)}
.n3ka>section>h2{margin:0 0 10px;font-size:var(--fs-xl,20px);font-weight:750}
.n3ka-leer{margin:0;padding:14px 16px;border:1px dashed var(--linie-weich);border-radius:14px;color:var(--tx-muted)}`;
document.head.appendChild(s);

const HEUTE = "2026-12-13";
const F = (id, tag, de) => ({ id: `ereignis:ausfall:schicht:${id}`, neu: true, quelle: "ereignis", herkunft: "ausfall", regel: "ausfall", katalog_id: null,
  objekt_art: "schicht", objekt_ref: id, titel: `Schicht ohne Besetzung · ${de}`, frist: tag, schwere: "rot", erste_am: "2026-12-13T17:18:50.079+01:00",
  daten: { tag, ziel: "plan", handelt: "einsatzleiter", ursache: "Ausfall · fehlt 15.12.2026–18.12.2026" } });
const FAKTEN = [F("2c6d29ec5e129098", "2026-12-15", "15.12.2026"), F("2e6d2d12601293be", "2026-12-17", "17.12.2026"), F("296d253363129877", "2026-12-18", "18.12.2026")];
zustandSetzen({ fakten: AN ? FAKTEN : [], ich: ["einsatzleiter"], gelesenAm: `${HEUTE}T16:00:00Z` });

// le même Kasten que le banc 12, côté poste (titles / pers / perDay)
const zelle = (name, maId) => ({ gemeldet: name, abgerechnet: name, maId, funktion: "SiPo" });
const KAI = zelle("Kai Muster (erfunden)", "erf-kai-01");
const WOCHE = { tag: "KW-erfunden-1", monday: "2026-12-14", blocks: [{
  titles: ["Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "", ""],
  days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00", storniert: true }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
  pers: [{ perDay: [KAI, KAI, null, KAI, KAI] }, { perDay: [null, zelle("Lea Probe (erfunden)", "erf-lea-02"), zelle("Lea Probe (erfunden)", "erf-lea-02"), null, null] }],
}] };
const MA = [{ id: "erf-kai-01", name: "Kai Muster (erfunden)", funktionen: ["SiPo"] }, { id: "erf-lea-02", name: "Lea Probe (erfunden)", funktionen: ["SiPo"] },
  { id: "erf-ole-03", name: "Ole Beispiel (erfunden)", funktionen: ["SiPo"] }];
const ABW = [{ id: "k-erf-1", typ: "krank", name: "Kai Muster (erfunden)", maId: "erf-kai-01", von: "2026-12-15", bis: "2026-12-18", status: "genehmigt", grund: "Grippe (erfunden)" }];

const F5B = Object.values(import.meta.glob("../../verhalten/AlarmZwilling.jsx", { eager: true }))[0];
const Ersatz = F5B && F5B.ErsatzZwilling;

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}>
    <main className="n3ka">
      <section data-szene="bestaetigungen">
        <h2>Bestätigungen</h2>
        {Ersatz
          ? <Ersatz weeks={[WOCHE]} abwesend={abwesenheitsPruefer({ antraege: ABW })} mitarbeiter={MA} drole="einsatzleiter" an heute={HEUTE} />
          : <p className="n3ka-leer">Ersatz-Vorschläge (F5b) sind in diesem Stand nicht enthalten.</p>}
      </section>
      <section data-szene="entscheidungen">
        <h2>Entscheidungen · Einsatzleitung</h2>
        <Entscheidungsfeld profil="einsatzleiter" welt={{}} akteur="Einsatzleitung" />
      </section>
    </main>
  </QueryClientProvider>,
);
