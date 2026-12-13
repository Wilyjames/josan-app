// ============================================================
//  Z1 · N3 « reste Q2 », concept 6.V5 (13.12.2026) — SCÈNE « Träger ohne Recht » dans la file de l'Administrator (captures).
//  DONNÉES INVENTÉES, aucun réseau. La vraie chaîne : la réponse de n3_traeger_ohne_recht (forme du serveur) →
//  traegerOhneRechtListe → entscheidungen (règle traeger_ohne_recht) → kompassFuerProfil("master") → le vrai Kompass.
//  ?dark=1 · ?aus=1 (clé éteinte : la file d'hier, sans le fait)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import Kompass from "../../../../components/Kompass.jsx";
import { kompassFuerProfil } from "../../../../lib/kompass.js";
import { traegerOhneRechtListe } from "../../../../lib/n3TraegerOhneRecht1213.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN } from "../../../../lib/entscheidungen.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:premium_ueberall_1213": "an", "tagesbericht:design": "an", ...(q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const ANTWORT = { heute: "2026-12-13", zeilen: [
  { profil_id: "p-1", name: "Testperson Einsatz", profil: "einsatzleiter", funktion_id: "verwaltung", funktion: "Verwaltung", art: "haupt",
    recht: "ansicht.dokumente", recht_label: "Menü: Dokumente & Scheine", ablaeufe: ["Neueinstellung"] },
  { profil_id: "p-2", name: "Testperson Fuhrpark", profil: "fuhrpark", funktion_id: "ln_ausgang", funktion: "LN-Ausgang", art: "vertretung",
    recht: "ansicht.ln", recht_label: "Menü: Leistungsnachweise", ablaeufe: ["Neueinstellung", "Rechnung verfolgen"] },
  { profil_id: "p-3", name: "Testperson Statistik", profil: "statistiker", funktion_id: "material_logistik", funktion: "Material-Logistik", art: "haupt",
    recht: "ansicht.material", recht_label: "Menü: Material", ablaeufe: ["Baustellenstart"] },
] };
// les autres sources de la file : lues et vides (la scène montre ce fait-là, pas trente « nicht gemessen » du décor)
const leer = Object.fromEntries([...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...C2_REGELN, ...N3_REGELN].flatMap((r) => r.quellen || []).map((k) => [k, []]));
const welt = { ...leer, jetzt: "2026-12-13T09:00:00.000Z", traegerOhneRecht: traegerOhneRechtListe(ANTWORT) };
const kompass = kompassFuerProfil("master", welt);

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <section className="lage start-seite sx" data-n3-tor={kompass.aufgaben.length}>
      <Kompass kompass={kompass} onGehZu={() => {}} onVertagen={() => {}} onAblehnen={() => {}} />
    </section>
  </div></main></div>
);
