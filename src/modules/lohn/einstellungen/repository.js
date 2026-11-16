// ============================================================
//  LOHN-EINSTELLUNGEN · Tranche 1 — DIE PORTE (state:lohneinstellungen).
//  Dieselbe Lehre wie azkEinstellungen.js :
//   · APPEND-ONLY : eine Version wird angefügt, nie geändert, nie entfernt ;
//     zurück = eine neue Version mit dem alten Wert ;
//   · Schalter read_from["lohn:einstellungen"] = "ein", STANDARD AUS : AUS =
//     jede Schreibung verweigert, bevor etwas gelesen oder geschrieben wird ;
//   · Recht lohn.einstellungen_pflegen (Standard : Administrator, Lohnbuchhaltung),
//     am Schirm UND am Server (Auslöser der Migration) ; Wache torWache("lohn") ;
//   · ein geschlossener Monat (oder ein früherer) wird verweigert ;
//   · jede Schreibung steht im Verlauf (domaene « lohn »).
// ============================================================
import { seriellesRepository, sGet, sSet } from "../../../lib/storage.js";
import { torWache } from "../../../lib/torwache.js";
import { logEreignis, verlaufAkteur } from "../../../lib/verlauf.js";
import { clean } from "../../../lib/format.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { readFromKarte } from "../../../data/backendFlag.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { LOHN_EINSTELLUNGEN_KEY, LOHN_EINSTELLUNGEN_SCHALTER, LOHN_EINSTELLUNGEN_RECHT, LOHN_EINSTELLUNGEN_RECHT_STANDARD, eintragFuer } from "./katalog.js";
import { versionPruefen, nurAngefuegt } from "./regel.js"; import { lohnEinstellungenAnwenden } from "../../../lib/lohnEinstellungenWirkung.js";   // P1 P49 : la liste lue/écrite arrive au calcul (AUS : rien lu, rien posé)

export const AUS_TEXT = "Lohn-Einstellungen sind noch nicht freigeschaltet";
export const RECHT_TEXT = "Keine Berechtigung — Lohn-Einstellungen ändert nur, wer das Recht „Lohn-Einstellungen pflegen“ hat";

/** Der Schalter : nur « ein » schaltet ein ; alles andere (fehlt, « aus », Tippfehler) = AUS. */
export const lohnEinstellungenAn = (karte = readFromKarte()) => !!karte && karte[LOHN_EINSTELLUNGEN_SCHALTER] === "ein";
/** Das Schreibrecht des Profils (Rechte-Tabelle, sonst Standard des Codes). */
export const darfLohnEinstellungen = (drole) => rechtOderStandard(LOHN_EINSTELLUNGEN_RECHT, drole, LOHN_EINSTELLUNGEN_RECHT_STANDARD);

const akteurVon = (akteur) => clean(akteur) || clean((verlaufAkteur() || {}).name) || "Lohnbüro";
const liste = async () => { const roh = await sGet(LOHN_EINSTELLUNGEN_KEY, []); return Array.isArray(roh) ? roh : []; };

const _roh = {
  /** Alle Versionen — der Verlauf. Unter AUS : leer, nichts gelesen. */
  async alle() { if (!lohnEinstellungenAn()) return []; const l = await liste(); lohnEinstellungenAnwenden(l); return l; },   // P1 P49 : chaque lecture pose la liste au calcul

  /** Eine Version anfügen. `drole` : das Profil (Recht) ; `ersterOffen` : der erste offene Monat (JJJJ-MM). */
  async setzen({ schluessel, wert, gueltigAb, grund, bestaetigt = false, akteur, drole, ersterOffen = null } = {}) {   // P1 P49 : + bestaetigt (Entscheidungen 2, 5, 7)
    if (!lohnEinstellungenAn()) throw new Error(AUS_TEXT);
    if (drole != null && !darfLohnEinstellungen(drole)) throw new Error(RECHT_TEXT);
    const alle = await liste();
    const abschluesse = (await abschlussRepository.list()) || {};
    const p = versionPruefen({ schluessel, wert, gueltigAb, grund, bestaetigt }, { versionen: alle, abschluesse, ersterOffen });
    if (p.fehler) throw new Error(p.fehler.join(" · "));
    const vorher = eintragFuer(schluessel);
    const eintrag = {
      id: `lohne-${gueltigAb}-${schluessel}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      ...p.version, akteur: akteurVon(akteur), rolle: clean(drole) || null, ts: new Date().toISOString(),
    };
    const neu = [...alle, eintrag];
    if (!nurAngefuegt(alle, neu)) throw new Error("append-only");
    await sSet(LOHN_EINSTELLUNGEN_KEY, neu); lohnEinstellungenAnwenden(neu);   // P1 P49 : la nouvelle version compte dès l'écriture
    try {
      await logEreignis({ domaene: "lohn", aktion: "lohn_einstellung_gesetzt", akteur: eintrag.akteur,
        ref: { schluessel, gueltigAb }, vorher: vorher ? vorher.standard : null, nachher: String(eintrag.wert), grund: eintrag.grund,
        details: { schluessel, gueltigAb, wert: eintrag.wert, rolle: eintrag.rolle } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    return eintrag;
  },
};

export const lohnEinstellungenRepository = seriellesRepository(LOHN_EINSTELLUNGEN_KEY, _roh, {
  nurLesen: ["alle"],
  wache: torWache("lohn"),
});
