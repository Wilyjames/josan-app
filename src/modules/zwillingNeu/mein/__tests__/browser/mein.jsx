// Scène de « Mein digitaler Zwilling » : le VRAI branchement (MeinZwillingLive) sur le monde INVENTÉ du socle, aucun réseau. ?v=voll|leer|nicht|alt  ?dark=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { gesteRegistrieren } from "../../../../../lib/vernetzung/gesten.js";
import { vernetzungLeserKarteSetzen } from "../../../../../lib/vernetzung/leser.js";
import { BEISPIEL_JETZT, BEISPIEL_TEILE } from "../../../kern/beispiel.js";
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
const porten = { jetzt: () => BEISPIEL_JETZT, gestenLaden: async () => {}, auftraege, speicher: null, FAELLE: v === "nicht" ? undefined : v === "leer" ? { faelle: [], nichtGelesen: [] } : BEISPIEL_TEILE.FAELLE,
  stand: () => (v === "nicht" ? null : STAND), abonnieren: () => () => {}, standLesen: async () => null, oeffnen: (p) => { R.push(["oeffnen", p]); return ""; }, horchen: async (w) => { window.SIGNAL = w; return () => {}; },
  dran: async () => { R.push(["dran"]); if (v === "nicht") throw new Error("weg"); return v === "leer" ? LEER : BEISPIEL_TEILE.DRAN; } };
// eslint-disable-next-line react-refresh/only-export-components
const Alt = () => { R.push(["alt"]); return <p>Der Schirm von gestern</p>; };
createRoot(document.getElementById("root")).render(<main style={{ padding: "0.75rem", maxWidth: "80rem", margin: "0 auto" }}><MeinZwillingLive profil="einsatzleiter" Alt={Alt} porten={porten} /></main>);
