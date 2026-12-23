// Scène de « Mein digitaler Zwilling » : le VRAI branchement (MeinZwillingLive) sur le monde INVENTÉ du socle, aucun réseau. ?v=voll|leer|nicht|alt|server  ?dark=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { gesteRegistrieren } from "../../../../../lib/vernetzung/gesten.js";
import { vernetzungLeserKarteSetzen } from "../../../../../lib/vernetzung/leser.js";
import { BEISPIEL_JETZT, BEISPIEL_TEILE } from "../../../kern/beispiel.js";
import { listeAusApp } from "../../../kern/teile.js";
import { MeinZwillingLive } from "../../MeinZwillingTor.jsx";
const q = new URLSearchParams(location.search), v = q.get("v") || "voll";
setDemo(true); vernetzungLeserKarteSetzen(() => true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const R = (window.RUFE = []), tun = (n) => async (e) => { R.push([n, JSON.stringify(e)]); };
gesteRegistrieren({ id: "p.aufgabe", text: "Aufgabe für eine Bestellung anlegen", entwurf: () => ({}), ausfuehren: tun("ausfuehren"), rueckgaengig: tun("zurueck") });
gesteRegistrieren({ id: "p.pflicht", text: "Fehlende Pflichtangaben ergänzen", entwurf: () => ({}) });
let A = [{ id: "a1", geste: "p.aufgabe", status: "ausgefuehrt", ausgefuehrt_am: "2030-01-09T07:35:00Z", entwurf: { Baustelle: "Musterstadt Nord" } }, { id: "a2", geste: "p.aufgabe", status: "wartet_ja", entwurf: { Baustelle: "Beispielheim" } },
  ...Array.from({ length: 24 }, (_, i) => ({ id: `v${i}`, geste: "p.pflicht", status: "vorschlag", entwurf: { Akte: `Muster ${i + 1}`, fehlend: 3 } }))];
if (v === "leer") A = [];
const setz = (status) => async ({ p_id }) => { R.push([status, p_id]); const a = A.find((x) => x.id === p_id); a.status = status; if (status === "ausgefuehrt") a.ausgefuehrt_am = "2030-01-09T08:59:00Z"; return { ...a }; };
const auftraege = { lesen: async ({ p_status }) => (v === "nicht" ? { fehler: true } : A.filter((a) => p_status.includes(a.status)).map((a) => ({ ...a }))), ja: setz("faellig"), nein: setz("verworfen"), erledigt: setz("ausgefuehrt"), rueckgaengig: setz("rueckgaengig") };
const LEER = { nichtGelesen: [], vorgaenge: [], vertretung: {} }, um = new Date(BEISPIEL_JETZT).toISOString();
// la file du serveur (zwilling_fakten_lesen), au même monde que kern/beispiel.js
const F = (id, regel, titel, daten = {}, frist = null, schwere = "orange") => ({ id, regel, titel, schwere, frist, stand: "offen", katalog_id: null, objekt_art: null, objekt_ref: null, inhaber: ["einsatzleiter"], herkunft: "app", daten });
const STAND = { ich: ["einsatzleiter"], gelesenAm: v === "alt" ? "2030-01-09T07:00:00Z" : um, fakten: v === "leer" ? [] : [F("einweisung_fehlt:p7", "einweisung_fehlt", "Einweisung fehlt", { baustelle: "Musterstadt Nord", person: "Erika Beispiel", tag: "2030-01-10" }, null, "rot"), F("schicht_unbestaetigt:1", "schicht_unbestaetigt", "Zusage fehlt", { baustelle: "Beispielheim", tag: "2030-01-11" }), F("aufgabe_ueberfaellig:t1", "aufgabe_ueberfaellig", "Aufgabe überfällig", {}, "2030-01-05", "rot")] };
// la lecture de Z5, bâtie sur les mêmes ordres : v=server ; sinon la fonction n'existe pas encore (PGRST202)
const P = { "p.pflicht": ["einsatzleiter"], "p.aufgabe": ["verwaltung"] };
const schirm = async () => { R.push(["schirm"]); if (v !== "server") return { fehler: true, code: "PGRST202", weil: "fehler" };
  const offen = A.filter((a) => ["vorschlag", "wartet_ja", "einspruch_frist"].includes(a.status)), g = [...new Set(offen.map((a) => `${a.geste}|${a.status}`))].map((k) => { const [geste, status] = k.split("|"), l = offen.filter((a) => a.geste === geste && a.status === status); return { geste, status, anzahl: l.length, ids: l.map((a) => a.id), ids_ganz: true, ablaeufe: [{ ablauf: "x", anzahl: l.length, profile: P[geste] }] }; });
  const zeilen = A.filter((a) => a.status === "ausgefuehrt").map((a) => ({ ...a, profile: P[a.geste] }));
  return { teile: { auftraege: { offen: offen.length, gruppen: g }, getan: { anzahl: zeilen.length, rueckgaengig: 0, zeilen } }, nichtGelesen: [], ich: { profile: ["einsatzleiter"], leitung: false } }; };
let ST = v === "nicht" ? null : STAND; const HOERER = new Set(); window.SIGNAL = () => { ST = { ...ST, gelesenAm: new Date(Date.parse(ST.gelesenAm) + 1000).toISOString() }; HOERER.forEach((f) => f()); };
const TEILE = v === "nicht" ? {} : v === "leer" ? { DRAN: LEER, FAELLE: { faelle: [], nichtGelesen: [] } } : { DRAN: BEISPIEL_TEILE.DRAN, FAELLE: BEISPIEL_TEILE.FAELLE };
const LISTE = listeAusApp("einsatzleiter", { jetzt: BEISPIEL_JETZT, stand: ST, speicher: { getItem: () => null }, dazu: { ...TEILE, ...(v === "nicht" ? {} : { BERECHNET: { gelesen: BEISPIEL_JETZT, frisch: true, rechnet: false } }) } });
// v=viel : 26 Karten, wie bei einer Leitung (Chef, 23.12., 22:31 : die Liste rollt in ihrer Tafel)
if (v === "viel" && LISTE && LISTE.vorn) {
  const M = [["Schicht hat keine Besetzung", "Musterstadt Nord", "Besetzen", "rot"], ["Abgelaufen: Prüfungsschein Bahnerder", "Erika Beispiel", "Hinterlegen", "rot"], ["15 Aufgaben sind überfällig", "Beispielheim", "Status setzen", "rot"], ["Abwesenheit ohne Antwort", "Max Muster", "Entscheiden", "gelb"], ["Fehlende Rechnungen: 7", "Musterstadt Süd und 3 weitere Stellen", "Öffnen", "gelb"], ["TÜV: 3", "MU-ST 2604 und 2 weitere Stellen", "Öffnen", "rot"], ["1 Planänderung in KW 2 ist nicht geprüft", "Musterstadt Nord", "Ansehen", "gelb"], ["Material nicht bereit", "Beispielheim, Los 4", "Öffnen", "ruhig"]];
  const e0 = LISTE.vorn[0], viele = Array.from({ length: 26 }, (_, i) => { const [was, wo, geste, ton] = M[i % M.length]; return { ...e0, id: `viel-${i}`, ids: [], was, kurz: null, wo, geste, wann: `Do ${String(3 + (i % 25)).padStart(2, "0")}.01.`, tag: null, schwere: ton === "rot" ? "rot" : ton === "gelb" ? "orange" : "blau", ton, meins: i < 4 || i > 14, entscheidet: i === 9 ? "Verwaltung" : null }; });
  Object.assign(LISTE, { eintraege: viele, karten: viele, vorn: viele.slice(0, 5), andere: viele.slice(5, 8).map((x) => ({ ...x, id: `eilig-${x.id}` })), laedt: [], nichtGelesen: [], vorlaeufig: false });
}
const porten = { useListe: () => LISTE, jetzt: () => BEISPIEL_JETZT, gestenLaden: async () => {}, auftraege, schirm, spiegeln: async () => { R.push(["spiegeln"]); }, stand: () => ST, abonnieren: (f) => { HOERER.add(f); return () => HOERER.delete(f); }, standLesen: async () => null, oeffnen: (p) => { R.push(["oeffnen", p]); return ""; } };
// eslint-disable-next-line react-refresh/only-export-components
const Alt = () => { R.push(["alt"]); return <p>Der Schirm von gestern</p>; };
createRoot(document.getElementById("root")).render(<main style={{ padding: "0.75rem", maxWidth: "80rem", margin: "0 auto" }}><MeinZwillingLive profil="einsatzleiter" Alt={Alt} porten={porten} /></main>);
