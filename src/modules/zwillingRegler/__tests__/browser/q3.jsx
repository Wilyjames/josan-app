// ============================================================
//  Z1 · Q3 (13.12.2026) — SCÈNE de la clé zwilling:q3_konzept_1213 (captures). DONNÉES INVENTÉES, aucun réseau.
//  ?v=mitgezogen (G5 : la carte sous « Plan senden », après l'envoi)   ?v=imvorschlag (R3 : Unterkunft et Fahrgemeinschaft)
//  ?dark=1   ?an=0 (clé éteinte : rien)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { zwillingMelden } from "../../etape5/zwillingStand.js";
import { sendungMelden } from "../../q3/mitgezogenStand.js";
import { fuhrparkLeserSetzen } from "../../q3/fuhrparkMit.js";
import Mitgezogen from "../../q3/Mitgezogen.jsx";
import { entwurfMelden } from "../../q3/entwurfStand.js";
import ImVorschlag from "../../q3/ImVorschlag.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const AN = q.get("an") !== "0";
_readFromFuerBank({ ...(AN ? { "zwilling:q3_konzept_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const WELT = {
  unterkunftFehlt: [{ baustelle: "Baustelle Nord", sid: "s1" }, { baustelle: "Baustelle Nord", sid: "s2" }],
  fahrtNachPlanaenderung: [{ baustelle: "Baustelle Ost" }],
  nichtErhaltenGemeldet: [],
  lvAlarm: [{ id: "p1", name: "Baustelle Nord Los 2" }],
};
zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
// 147/169 : la semaine envoyée porte des besoins « Auto » ; le Fuhrpark (injecté) n'en couvre qu'un.
const tage = Array.from({ length: 7 }, () => ({})); tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
const pd = (n, id, d = [0, 1]) => ({ perDay: Object.fromEntries(d.map((t) => [t, { gemeldet: n, maId: id, funktion: "150", auto: "X" }])) });
const WOCHE = { tag: "KW51-Szene", monday: "2026-12-14", blocks: [
  { titles: Array(7).fill("Baustelle Nord"), days: tage, pers: [pd("Testperson A", "m1"), pd("Testperson B", "m2")] },
  { titles: Array(7).fill("Baustelle Ost"), days: tage, pers: [pd("Testperson C", "m3", [0])] }] };
fuhrparkLeserSetzen(async () => ({ fahrzeuge: [{ id: "f1", kennzeichen: "X-1", status: "aktiv", mitarbeiterId: "m1", sitzplaetze: 5 }], zuordnungen: [] }));
sendungMelden(WOCHE, [{ name: "Testperson A", baustelle: "Baustelle Nord" }, { name: "Testperson B", baustelle: "Baustelle Ost" }], new Date("2026-12-13T08:00:00Z"));

// R3 : le brouillon rangé du Planungsassistent (axes tels que kandidatAchsen les pose).
entwurfMelden("14.12-20.12.26", [
  { zeile: { baustelle: "Baustelle Nord", vorschlag: "Testperson A" }, achsen: [{ key: "weg", stand: "minus" }, { key: "fahrt", stand: "neutral" }, { key: "unterkunft", stand: "minus" }] },
  { zeile: { baustelle: "Baustelle Nord", vorschlag: "Testperson B" }, achsen: [{ key: "weg", stand: "plus" }, { key: "fahrt", stand: "neutral" }, { key: "unterkunft", stand: "plus" }] },
  { zeile: { baustelle: "Baustelle Ost", vorschlag: "Testperson C" }, achsen: [{ key: "weg", stand: "ungemessen" }, { key: "unterkunft", stand: "ungemessen" }] },
  { zeile: { baustelle: "Baustelle West", vorschlag: "Testperson D" }, achsen: [{ key: "weg", stand: "plus" }, { key: "unterkunft", stand: "plus" }] },
]);
const v = q.get("v") || "mitgezogen";

createRoot(document.getElementById("root")).render(v === "imvorschlag" ? (
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">
      <section className="sec"><div className="sec-b"><div className="kf-lt stk uk-bereich"><h2 className="fns">Unterkunft</h2><ImVorschlag modul="unterkunft" /></div></div></section>
      <section className="sec"><div className="sec-b"><div className="kf-lt fg-bereich"><h2 className="fns">Fahrgemeinschaften</h2><ImVorschlag modul="fahrgemeinschaft" /></div></div></section>
    </div></main>
  </div>
) : (
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content"><section className="sec"><div className="sec-b">
      <div className="geld-banner no-print reihe"><b>📨 Plan senden</b><span className="fns">Alle Eingeplanten haben den Plan erhalten</span><span className="fns">Zuletzt gesendet: heute 09:00</span></div>
      <Mitgezogen weekTag={WOCHE.tag} />
    </div></section></div></main>
  </div>
));
