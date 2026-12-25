// Unter jeder Antwort und jeder Karte : « Falsch verstanden? » (ZWILLING-SMART-4, 25.12.2026 ; clé josan:wily_trainieren_1225). Zu : ein leiser Knopf. Auf : die Tafel « Was hast du gemeint? » (Lehren1225.jsx).
//  Der Druck allein zählt schon : der Satz ist falsch verstanden worden, und als was. Kein Name geht mit.
import "./lernt.css";
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { musterVon, merkbar } from "../../../lib/assistent/wilyLernt1224.js";
import { trainierenAn, lerntLehren } from "./speicher.js"; import { fragbar, klasseVon } from "./lernWorte1225.js";

const Lehren = faul(() => import("./Lehren1225.jsx"), { still: true });
export default function Falsch({ eintrag, kontext, welt, woerter, onStellen, sofort = true, an = trainierenAn, lehren = lerntLehren }) {
  const [auf, setAuf] = useState(null); if (!an() || !fragbar(eintrag)) return null; const drole = (kontext && kontext.drole) || null, gesagt = eintrag.gesagt || eintrag.text;
  const oeffnen = () => { const w = woerter(), als = klasseVon(eintrag), { muster } = musterVon(gesagt, w); setAuf({ w, als, welt: welt() }); if (merkbar(gesagt, muster)) lehren({ muster, als: als || "unklar" }); };
  if (!auf) return <button type="button" className="ja-falsch" data-anker="assistent.falsch" onClick={oeffnen}>{tt("Falsch verstanden?")}</button>;
  return <Lehren satz={gesagt} als={auf.als} drole={drole} person={(kontext && kontext.person && kontext.person.name) || ""} kontext={kontext} welt={auf.welt} woerter={auf.w} regelt={["chefin", "master"].includes(drole)} sofort={sofort} onStellen={(satz) => onStellen(satz, eintrag)} onZu={() => setAuf(null)} />;
}
