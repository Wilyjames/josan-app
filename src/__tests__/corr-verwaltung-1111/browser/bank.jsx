/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  CORRECTIFS VERWALTUNG (11.11.2026) — la scène du banc navigateur
//  (dokumente-schirm-browser.test.js). Le VRAI écran, magasin en mémoire
//  (setDemo), AUCUN réseau. Données INVENTÉES. Scène reprise du parcours 046
//  (branche a/parcours-046-1111) et étendue.
//    ?szene=basis   VerwaltungBereich, view « dokumente »
//    ?szene=lang    + un type au nom très long, sans espace
//    ?szene=stumm   MaDokumente seul, `vw.maDokumente` = null (magasin non lu)
//    ?szene=gelesen MaDokumente seul, `vw.maDokumente` = [] (lu, vide)
//    ?szene=gefallen MaDokumente seul, [] rendu par une lecture TOMBÉE
//    ?szene=langsam MaDokumente seul, un enregistrement qui dure (réseau lent)
//    ?szene=psa     PsaKleidungTab seul (les gestes notent leur appel)
//    ?szene=vorschau VerwaltungBereich + un plan : une Schicht d'Anna dans 8 à 14 jours, son titre échu la veille
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { leseFehlerMelden } from "../../../lib/leseFehler.js";
import VerwaltungBereich, { MaDokumente, PsaKleidungTab } from "../../../modules/verwaltung/components/VerwaltungBereich.jsx";

setDemo(true);
setVerlaufAkteur({ name: "Vera Probe", rolle: "verwaltung", drole: "verwaltung" });

const q = new URLSearchParams(location.search);
const szene = q.get("szene") || "basis";
const MA = [{ id: "m-anna", name: "Anna Probe" }, { id: "m-bert", name: "Bert Beispiel" }];
const TYP = { id: "t-schein", name: "Testschein Sicherung", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const LANG = { id: "t-lang", name: "Langname" + "x".repeat(150), kategorie: "sonstiges", pflicht: false, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const DOK = { id: "d-anna", mitarbeiterId: "m-anna", typId: "t-schein", ausgestelltAm: "2026-09-01", ablaufAm: "2027-03-31",
  pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-10-01T08:00:00.000Z" }, createdAt: "2026-09-02T08:00:00.000Z", deletedAt: null };   // APRÈS le Stichtag du Bestandsschutz (04.08.2026) : sans contrôle, la pièce est « ungeprueft »
const REGEL = { mitarbeiter: MA, dokumentRegel: "auch_fehlend" };

window.__bank = { toasts: [], sGet, rufe: [] };
const toast = (t, art) => { window.__bank.toasts.push({ t: String(t), art: art || "ok" }); };

await sSet("state:verwaltung", { dokumentTypen: szene === "lang" ? [TYP, LANG] : [TYP], maDokumente: [DOK], schulungen: [], kostenPositionen: [],
  urlaubKonto: szene === "urlaubgefallen" ? { "m-anna": { anspruch: 24, jahr: new Date().getFullYear() } } : {}, maFunktionen: {}, psaArtikel: [], psaBestellungen: [] });   // R29A-9 : un compte de congés lisible
await sSet("state:personalakte", { dokumente: { "d-anna": { dateiId: null, fname: null, notiz: null } } });

// Un `vw` de scène pour les composants montés seuls : les données sont
// celles que le hook rendrait, les gestes notent leur appel.
const ruf = (name) => async (...a) => { window.__bank.rufe.push({ name, a }); return {}; };
// L'enregistrement qui dure : il n'aboutit que quand le banc appelle `__bank.los()`.
const langsam = (...a) => new Promise((ok) => { window.__bank.rufe.push({ name: "dokumentSpeichern", a }); window.__bank.los = () => ok({}); });
const vwSzene = (maDokumente, typen = [TYP]) => ({ laedt: false, dokumentTypen: typen, maDokumente, maFunktionen: { "m-bert": ["100 SI"] },
  medizinischZugriffe: [], dokumentSpeichern: szene === "langsam" ? langsam : ruf("dokumentSpeichern"), dokumentLoeschen: ruf("dokumentLoeschen"),
  dokumentPruefen: ruf("dokumentPruefen"), dokumentAnfordern: ruf("dokumentAnfordern"), funktionenSetzen: ruf("funktionenSetzen"),
  medizinischOeffnen: ruf("medizinischOeffnen"), refresh: () => {} });

// La semaine PROCHAINE (lundi UTC), Anna planifiée du lundi au vendredi ; son titre échoit le dimanche d'avant.
const montag = (() => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7)); return d; })();
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const woche = () => {
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  const pz = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (let d = 0; d < 5; d++) pz.perDay[d] = { funktion: "150 SA", gemeldet: "Anna Probe", abgerechnet: "", auto: "x" };
  b.pers.push(pz);
  return { tag: "bank-woche", monday: montag.toISOString(), blocks: [b] };
};
const QUALIS = [{ id: "q-anna", maId: "m-anna", name: "Probeschein Sakra", ablauf: new Date(montag.getTime() - 86400000).toISOString().slice(0, 10) }];

if (szene === "gefallen" || szene === "vwgefallen") leseFehlerMelden("state:verwaltung", { status: 0, message: "Failed to fetch" }); if (szene === "urlaubgefallen") leseFehlerMelden("state:antraege", { status: 0, message: "Failed to fetch" });   // R29A-9 : les Anträge ne se lisent pas (repli [])

function Bank() {
  let schirm;
  if (szene === "stumm" || szene === "gelesen" || szene === "gefallen" || szene === "langsam")
    schirm = <MaDokumente vw={vwSzene(szene === "stumm" ? null : szene === "langsam" ? [DOK] : [])} maId={szene === "langsam" ? "m-anna" : "m-bert"} mitarbeiter={MA} toast={toast}
      akteur="Verwaltung" unterzeichner="Vera Probe" rolle="verwaltung" einstellungen={REGEL} />;
  else if (szene === "psa")
    schirm = <PsaKleidungTab vw={{ psaArtikel: [], psaBestellungen: [], psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [], psaArtikelSpeichern: ruf("psaArtikelSpeichern") }} toast={toast} akteur="Verwaltung" rolle="verwaltung" />;
  else
    schirm = <VerwaltungBereich view={q.get("view") || "dokumente"} drole="verwaltung" mitarbeiter={MA} toast={toast}
      akteur="Verwaltung" unterzeichner="Vera Probe" einstellungen={{ mitarbeiter: MA }}
      {...(szene === "vorschau" ? { weeks: [woche()], qualis: QUALIS, onVorschauAktion: (a) => { window.__bank.rufe.push({ name: "onVorschauAktion", a: [a.code, a.ziel] }); } } : {})} />;
  return (
    <QueryClientProvider client={queryClient}>
      <style>{css}</style>
      <div className="content" data-anker="bank.bereit" data-szene={szene}>{schirm}</div>
    </QueryClientProvider>);
}
createRoot(document.getElementById("root")).render(<Bank />);
