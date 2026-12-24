// A1 SMART (24.12.2026, V5 §7.4.3) — la réponse à « Prüfe die Unterkunft für Hanau neu » : les logements sont relus sur le serveur, puis chaque personne du chantier est jugée.
import { useContext, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { queryClient } from "../../../data/queryClient.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { unterkunftPruefung } from "./unterkunftPruefung.js";
import { BettZiel } from "./bettZiel.js";

export function UnterkunftAntwort({ befehl, week, stammdaten }) {
  const [q, setQ] = useState({ stand: "laeuft", daten: null }), zumBett = useContext(BettZiel);
  useEffect(() => { let da = true; queryClient.fetchQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), staleTime: 0 }).then((d) => da && setQ({ stand: "da", daten: d }), () => da && setQ({ stand: "fehler", daten: null })); return () => { da = false; }; }, [befehl]);
  if (q.stand === "laeuft") return <p className="ps-satz" role="status">{tt("Josan liest die Unterkünfte neu …")}</p>;
  const r = q.stand === "da" ? unterkunftPruefung({ week, baustelle: befehl.baustelle, unterkuenfte: q.daten, stammdaten, t: tt }) : null;
  if (!r) return <p className="ps-satz ps-offen">{tt("Die Unterkünfte ließen sich nicht lesen. Bitte gleich noch einmal.")}</p>;
  const zeile = (x) => `${x.name} (${x.tage})`;
  return (
    <div className="ps-luecke" data-anker="planung.satz-unterkunft">
      <b>{befehl.baustelle}</b>
      {!r.fehlt.length && !r.unklar.length ? <p className="ps-satz ps-klar">{tt(r.ok.length ? "Jede Nacht ist geklärt." : "In dieser Woche ist hier niemand eingeplant.")}</p> : null}
      {r.fehlt.map((x) => <p key={"f" + x.name + x.grund} className="ps-satz ps-offen"><b>{zeile(x)}</b>: {tt(x.grund)}</p>)}
      {r.unklar.map((x) => <p key={"u" + x.name} className="ps-satz"><b>{zeile(x)}</b>: {tt("nicht beurteilbar")} · {tt(x.was)}</p>)}
      {r.ok.length ? <p className="ps-satz">{tt("Bett da oder keins nötig")}: {r.ok.map(zeile).join(", ")}</p> : null}
      {zumBett && r.fehlt.length ? <div className="pa2-akt"><button type="button" className="pa2-btn" onClick={() => zumBett()}>{tt("Zur Unterkunft")}</button></div> : null}
    </div>
  );
}
