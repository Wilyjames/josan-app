// A4, 24.12.2026 — die eine ruhige Zeile « In diesen Kosten fehlt noch : 16 Artikel ohne Preis » (Schalter statistik:kosten_fehlen_1224).
// Dieselbe Rechnung wie Wily (« Welche Kosten fehlen? »). Ein Tipp zeigt die Einträge, der nächste öffnet den Eintrag dort, wo der Betrag steht.
// `dazu` : was ein anderer Teil der Statistik noch weiß ([{ key, text }]) ; es steht in derselben Zeile, nie in einer zweiten.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js"; import "./wirtschaftLageStil.js"; import { ansichtenVon } from "../../../lib/roles.js";
import { artikelZielSetzen } from "../../material/artikelZiel1224.js"; import { kostenFehlenAn, fehltZeile, eintragView } from "../kostenFehlen1224.js"; import { kostenFehlenLesen } from "../kostenFehlenLesen1224.js";

const ZEIGT = 8, darfSehen = (drole, view) => { try { return (ansichtenVon(drole) || []).includes(view); } catch { return false; } };
const wort = (e) => [e.name, e.art === "preis" && e.raus > 0 ? `${String(e.raus).replace(".", ",")} ${e.einheit} ${tt("schon ausgegeben")}` : "", e.nummer, e.tag].filter(Boolean).join(", ");

export function KostenFehlenAnsicht({ module, dazu = [], drole = null, goto = null, offenAmAnfang = null }) {
  const [offen, setOffen] = useState(offenAmAnfang), [alle, setAlle] = useState(false), z = fehltZeile(module), teile = [...z.teile, ...dazu]; if (!teile.length && !z.ungelesen.length) return null;
  const i = z.teile.findIndex((t) => t.key === offen), modul = i < 0 ? null : module.find((m) => m.key === z.teile[i].modul), arten = modul ? [...new Set(modul.eintraege.map((e) => e.art))] : [], liste = modul ? modul.eintraege.filter((e) => e.art === arten[Number(offen.split(":")[1])]) : [];
  const hin = (e) => { if (e.art === "preis") artikelZielSetzen(e.id); goto(eintragView(e, modul.view)); };
  const kann = (e) => typeof goto === "function" && darfSehen(drole, eintragView(e, modul.view));
  return (
    <div className="kfz-fehlt" role="note" data-anker="statistik.kosten-fehlen">
      <p>
        {teile.length ? <span className="muted">{tt("In diesen Kosten fehlt noch")}</span> : null}
        {teile.map((t) => (t.modul ? <button key={t.key} type="button" aria-expanded={offen === t.key} data-anker="statistik.kosten-fehlen-teil" onClick={() => { setOffen(offen === t.key ? null : t.key); setAlle(false); }}>{tt(t.text)}</button> : <span key={t.key}>{tt(t.text)}</span>))}
        {z.ungelesen.length ? <span className="muted">{tt("Gerade nicht gelesen")}: {z.ungelesen.map((n) => tt(n)).join(", ")}</span> : null}
      </p>
      {liste.length ? (
        <ul>
          {liste.slice(0, alle ? liste.length : ZEIGT).map((e) => <li key={e.id}>{kann(e) ? <button type="button" data-anker="statistik.kosten-fehlen-eintrag" onClick={() => hin(e)}>{wort(e)}</button> : <span>{wort(e)}</span>}</li>)}
          {!alle && liste.length > ZEIGT ? <li><button type="button" className="muted" onClick={() => setAlle(true)}>{tt("Alle zeigen")} (+{liste.length - ZEIGT})</button></li> : null}
        </ul>
      ) : null}
    </div>
  );
}

export default function KostenFehlenZeile({ drole = null, goto = null, dazu = [] }) {
  const an = kostenFehlenAn(), [module, setModule] = useState(null);
  useEffect(() => { let da = true; if (an) kostenFehlenLesen({ drole }).then((l) => da && setModule(l), () => {}); return () => { da = false; }; }, [an, drole]);
  return an && module ? <KostenFehlenAnsicht module={module} dazu={dazu} drole={drole} goto={goto} /> : null;
}
