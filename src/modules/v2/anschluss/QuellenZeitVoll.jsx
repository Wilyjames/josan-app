// ============================================================
//  V2 · ANSCHLUSS · QuellenZeitVoll.jsx (compte 3, K-R3) — le bandeau des sources complété, sous la clé
//  concept:v2_quellen_zeit_voll_1219 (AUS : jamais monté ; QuellenBand garde son bandeau R3 à l'octet).
//  Monté par QuellenBand.jsx (ligne existante complétée) seulement si concept:v2_quellen_zeit_1218 ET cette clé sont AN.
//  L'heure de jugement avance d'elle-même (une fois par minute) : une source peut devenir « veraltet » sans relecture.
//  « Neu lesen » : la même relecture dédiée qu'avant (zusatz.js), passée par QuellenBand (`anstossen`). Rien n'est écrit.
//  Suite K-R3, clé concept:v2_quellen_lesung_1219 (AUS = l'écran d'avant à l'octet) : heure de lecture = la plus récente de (nouvelle référence, lecture réussie — lesung.js) ; « widerspruch » sur
//  constat du détecteur A42 (quellen/widerspruchLage.js) ; échec de lecture affiché « Lesen fehlgeschlagen, TT.MM.JJJJ hh:mm ».
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { appStandZeiten } from "./appStand.js";
import { zusatzZuletzt } from "./zusatz.js";
import { maxAlterFuer } from "./maxAlter.js";
import { quellenZeitVoll, datumUhr } from "./quellenZeitVoll.js";
import { lesungZeiten, lesungErgebnis, lesungMelden, zeitenVereinen, quellenLesungAn } from "./lesung.js";
import { lageWidersprueche } from "../quellen/widerspruchLage.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { VOREINSTELLUNG } from "../zeit/voreinstellung.js";

const zustaendigAn = () => { try { return schalterAn("fix:v2_quellen_zustaendig_1219") === true; } catch { return false; } };   // même clé que QuellenBand (V2_QUELLEN_ZUSTAENDIG)

const minuteJetzt = () => Math.floor(Date.now() / 60000);

/** L'heure de jugement, en minutes, réveillée chaque minute. */
function useMinute() {
  const [m, setM] = useState(minuteJetzt);
  useEffect(() => {
    const t = setInterval(() => setM(minuteJetzt()), 60000);
    return () => clearInterval(t);
  }, []);
  return m;
}

export function QuellenZeitVoll({ q, stand, L, anstossen }) {
  const [liest, setLiest] = useState(false);
  const [versuch, setVersuch] = useState(() => zusatzZuletzt());
  const la = quellenLesungAn();
  const ergebnis = la ? lesungErgebnis() : null;   // lu à chaque rendu (minute, fin de « Neu lesen », nouvelle référence)
  const jetzt = useMinute();
  const mA = maxAlterFuer();
  const lz = la ? lesungZeiten() : null, az = appStandZeiten();
  const z = useMemo(() => {
    if (!la) return quellenZeitVoll(q.a, { zeiten: az, weeks: stand ? stand.weeks : null, von: q.von, L, maxAlter: mA, jetzt });   // AUS : l'appel d'avant
    const zeiten = zeitenVereinen(az, lz);
    // « widerspruch » : le détecteur A42 tel quel, sur les mêmes heures (droits : sans darf.plan rien, sans darf.antraege rien)
    const widersprueche = lageWidersprueche({ stand, zeiten, leser: L, jetzt, an: () => true });
    return quellenZeitVoll(q.a, { zeiten, weeks: stand ? stand.weeks : null, von: q.von, L, maxAlter: mA, jetzt, widersprueche });
  }, [q, stand, L, mA, jetzt, lz, az, la]);
  if (!z) return null;
  const neuLesen = () => {
    setLiest(true);
    Promise.resolve(typeof anstossen === "function" ? anstossen({ sofort: true }) : null)
      .then((teil) => { if (!teil || typeof teil !== "object") lesungMelden(null); }, () => lesungMelden(null))   // porte absente / refus : un échec, daté (AUS : rien)
      .finally(() => { setLiest(false); setVersuch(zusatzZuletzt()); });
  };
  return (
    <div data-v2-quellen-zeit="" data-v2-quellen-zeit-voll="">
      <p className="v2e-leise" data-v2-quellen-summe="">{tt(z.summe)} · {tt(z.stand)}</p>
      <div className="v2e-quellen" aria-label={tt("Quellen")}>
        {z.zeilen.map((r) => <span key={r.quelle} className="v2e-chip" data-quelle={r.quelle} data-zustand={r.zustand} data-gelesen={r.zustand === "gelesen" ? "ja" : "nein"} title={`${tt(r.schluss)} · ${tt(r.verhalten)}`}>{tt(r.text)}</span>)}
      </div>
      {z.hinweis ? <p className="v2e-leise" role="alert" data-v2-veraltet-hinweis="">{tt(z.hinweis)}</p> : null}
      {la && z.widerspruch ? <div className="v2e-leise" role="alert" data-v2-widerspruch-hinweis="">{z.widerspruch.zeilen.map((t) => <p key={t}>{tt(t)}</p>)}{z.widerspruch.weitere ? <p>+ {z.widerspruch.weitere} {tt("weitere")}</p> : null}</div> : null}
      {z.wochen ? <p className="v2e-leise" data-v2-nachbarwochen="">{tt(z.wochen.text)}</p> : null}
      {z.gueltigkeit ? <p className="v2e-leise" data-v2-gueltigkeit="">{tt(z.gueltigkeit)}</p> : null}
      <p className="v2e-leise">
        <button type="button" className="v2e-knopf" data-v2-neu-lesen="" disabled={liest} title={liest ? tt("Die Quellen werden gerade gelesen.") : undefined} onClick={neuLesen}>{tt(liest ? "Wird gelesen …" : "Neu lesen")}</button>
        {" "}{tt("Fuhrpark, Material, Unterkünfte, Verwaltung und Katalog werden neu gelesen; den Wochenplan liest die App beim Öffnen der Woche.")}
        {ergebnis && !ergebnis.ok ? <span data-v2-lesen-fehler=""> · {tt("Lesen fehlgeschlagen")}, {datumUhr(ergebnis.um)}</span> : versuch != null ? ` · ${tt("letzter Versuch")} ${datumUhr(Math.floor(versuch / 60000))}` : ""}
      </p>
      {zustaendigAn() ? <p className="v2e-leise" data-v2-zustaendig="">{tt("Zuständig für den Wochenplan")}: {tt(VOREINSTELLUNG.zustaendig.text)}</p> : null}
    </div>
  );
}
