// C2-BLOCKADEN (23.12.2026) — la carte « Warum geht es nicht weiter? » de la Zwilling-Steuerung (clé zwilling:warum_stau_1223, AUS : rien).
// Les causes par nombre, chacune avec sa personne et un bouton. Direction seulement : le serveur refuse les autres, et la carte se tait.
import { useCallback, useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpAktion, ZpLeer, ZpFehler, ZpAbschnitt, ZpMeldung, ZpFuss } from "../premium/Teile.jsx";
import { profilName } from "../etape6/kontrolle.js";
import { stauAn, stauZeilen, tagBerlin, STAU_PORTEN, STAU_TABELLEN } from "./stau.js";
import { ruheAn } from "../../../lib/zwillingRuhe1224.js";   // JUMEAU-3 24.12 (zwilling:ruhe_1224 ; AUS : la carte d'hier) : rien ne bloque → le titre ne demande plus « Warum geht es nicht weiter? »

const ZEIGE = 5;
function Ursache({ z }) {
  const wer = z.profil ? `${tt(profilName(z.profil))}${z.wer.length ? ` (${z.wer.join(", ")})` : ""}` : "";
  const meta = [z.folge ? tt(z.folge) : "", z.tun ? `${tt("Was tun")}: ${tt(z.tun)}` : "", wer ? `${tt("Dran")}: ${wer}` : "", z.seit ? `${tt("Ältester Punkt vom")} ${z.seit}` : ""].filter(Boolean).join(" · ");
  return <ZpZeile rang={z.anzahl} titel={tt(z.was)} meta={meta} data-ursache={z.id} rechts={z.ziel ? <a className="zp-aktion" data-art="sek" href={z.ziel}>{tt(z.knopf)}</a> : null} />;
}

export function WarumStauKarte({ porten = STAU_PORTEN }) {
  const [d, setD] = useState(null), [laeuft, setLaeuft] = useState(false), [fehler, setFehler] = useState(false), runde = useTabellenRunde(STAU_TABELLEN);
  const lesen = useCallback(async () => { setD((await porten.lesen()) || { fehler: true }); }, [porten]);
  useEffect(() => { let weg = false; porten.lesen().then((r) => { if (!weg) setD(r || { fehler: true }); }); return () => { weg = true; }; }, [porten, runde]);
  if (d && d.fehler && (d.code === "42501" || d.code === "55000")) return null;
  const schliessen = async (id) => {
    setLaeuft(true); setFehler(false);
    try { const r = await porten.schliessen(id); if (!r || r.fehler) setFehler(true); else await lesen(); } finally { setLaeuft(false); }
  };
  const titel = tt("Warum geht es nicht weiter?"), zeilen = d && !d.fehler ? stauZeilen(d) : null;
  if (!d) return <Zp anker="warum-stau"><ZpKarte label={titel}><ZpKopf titel={titel} klein /><ZpLeer titel={tt("Wird geladen …")} neutral /></ZpKarte></Zp>;
  if (!zeilen) return <Zp anker="warum-stau"><ZpKarte label={titel}><ZpKopf titel={titel} klein /><ZpFehler titel="Nicht gelesen" onErneut={lesen} /></ZpKarte></Zp>;
  const ereignisse = Array.isArray(d.ereignisse) ? d.ereignisse : [], ohne = Array.isArray(d.ohne_konto) ? d.ohne_konto : [], stand = tagBerlin(d.stand), rest = zeilen.slice(ZEIGE);
  if (ruheAn() && !zeilen.length) {   // la question et sa réponse se contredisaient : la réponse devient le titre
    const frei = tt("Alles geht weiter");
    return (
      <Zp anker="warum-stau">
        <ZpKarte label={frei}>
          <ZpKopf titel={frei} klein satz={tt("Kein Punkt hängt fest.")} />
          {fehler ? <ZpMeldung fehler>{tt("Nicht geschlossen. Bitte erneut versuchen.")}</ZpMeldung> : null}
          {ereignisse.length ? (
            <ZpAbschnitt titel={tt("Gemeldete Ereignisse")} zahl={ereignisse.length}>
              <ZpListe>{ereignisse.map((e) => <ZpZeile key={e.id} titel={e.titel} meta={tagBerlin(e.seit) ? `${tt("Offen seit")} ${tagBerlin(e.seit)}` : ""} rechts={<ZpAktion art="sek" disabled={laeuft} onClick={() => schliessen(e.id)}>{tt("Schließen")}</ZpAktion>} />)}</ZpListe>
            </ZpAbschnitt>
          ) : null}
          {ohne.length ? <ZpFuss>{tt("Profile, die niemand benutzt")}: {ohne.map((o) => `${tt(profilName(o.profil))} → ${o.ersatz ? tt(profilName(o.ersatz)) : tt("niemand")}`).join(", ")}.</ZpFuss> : null}
          {stand ? <ZpFuss>{tt("Stand")} {stand}{d.vorher && tagBerlin(d.vorher.tag) ? ` · ${tagBerlin(d.vorher.tag)}: ${d.vorher.anzahl}` : ""}</ZpFuss> : null}
        </ZpKarte>
      </Zp>
    );
  }
  return (
    <Zp anker="warum-stau">
      <ZpKarte label={titel}>
        <ZpKopf titel={titel} klein satz={zeilen.length ? tt("Jeder Punkt zählt einmal. Das Häufigste steht oben.") : ""} />
        {fehler ? <ZpMeldung fehler>{tt("Nicht geschlossen. Bitte erneut versuchen.")}</ZpMeldung> : null}
        {zeilen.length ? <ZpListe label={titel}>{zeilen.slice(0, ZEIGE).map((z) => <Ursache key={z.id} z={z} />)}</ZpListe> : <ZpLeer titel={tt("Alles geht weiter")} text={tt("Kein Punkt hängt fest.")} />}
        {rest.length ? <details className="zp-ruhig"><summary>{rest.length} {tt(rest.length === 1 ? "weiterer Grund" : "weitere Gründe")}</summary><ZpListe>{rest.map((z) => <Ursache key={z.id} z={z} />)}</ZpListe></details> : null}
        {ereignisse.length ? (
          <ZpAbschnitt titel={tt("Gemeldete Ereignisse")} zahl={ereignisse.length}>
            <ZpListe>{ereignisse.map((e) => <ZpZeile key={e.id} titel={e.titel} meta={tagBerlin(e.seit) ? `${tt("Offen seit")} ${tagBerlin(e.seit)}` : ""} rechts={<ZpAktion art="sek" disabled={laeuft} onClick={() => schliessen(e.id)}>{tt("Schließen")}</ZpAktion>} />)}</ZpListe>
          </ZpAbschnitt>
        ) : null}
        {ohne.length ? <ZpFuss>{tt("Profile, die niemand benutzt")}: {ohne.map((o) => `${tt(profilName(o.profil))} → ${o.ersatz ? tt(profilName(o.ersatz)) : tt("niemand")}`).join(", ")}.</ZpFuss> : null}
        {stand ? <ZpFuss>{tt("Stand")} {stand}{d.vorher && tagBerlin(d.vorher.tag) ? ` · ${tagBerlin(d.vorher.tag)}: ${d.vorher.anzahl}` : ""}</ZpFuss> : null}
      </ZpKarte>
    </Zp>
  );
}
export default function WarumStau(props) { return stauAn() ? <WarumStauKarte {...props} /> : null; }
