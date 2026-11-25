// ============================================================
//  TAGESBERICHT · F3 — JosanAbendKarte : la carte du soir de Josan, « In den Tagesbericht »
//  (concept v7 §4 « F2+ · Brouillon et Josan », §0 Q7 ; axe T5 §2.5 ; clé `tagesbericht:josan`).
//
//  <JosanAbendKarte themen=[{id,titel}] onNehmen={({ themaId, feld, text }) => …} lesen?={async () => liste|null} heute="YYYY-MM-DD" />
//
//  JOSAN PROPOSE, LA PERSONNE VALIDE. La carte est repliée : rien n'est lu tant que la personne n'a pas
//  ouvert « Vorschlag ansehen » (Josan ne dérange pas : pas de cloche, pas de push, rien vers la GF).
//  Ouverte, elle lit le livre des ordres que Josan tient déjà (lib/assistent/auftraege.js, par le stockage de
//  l'appareil de smart/speicher.js, chargés À LA DEMANDE) et montre, en état « Vorschlag – nicht gespeichert » :
//   · « Heute erledigt » — les ordres soldés aujourd'hui, pour « Erledigt » ;
//   · « Noch offen » — les ordres ouverts, pour « Geplant ».
//  Chaque ligne demande sa tâche (JosanWahl) ; « In den Tagesbericht » est LE geste de la personne : il appelle
//  `onNehmen`, que TagEditor ajoute au champ (jamais d'écrasement) et enregistre par SA voie habituelle.
//  CETTE CARTE N'A AUCUNE PORTE D'ÉCRITURE : ni dépôt, ni hooks, ni RPC, ni modèle de langue (banc d'import).
//  Elle ne propose jamais un statut, une heure, un autre jour ; aucune ligne de paie (josan.js, liste fermée).
//  S38 : « In den Tagesbericht » fermé (aucune tâche choisie) dit pourquoi (title). FOCUS : après le geste, le
//  bouton cède la place à « Übernommen … », qui prend le focus (tabIndex -1) — il ne retombe pas sur la page.
// ============================================================
import { useEffect, useId, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import { josanVorschlaege } from "../josan.js";

/** Le livre des ordres de Josan, lu sur l'appareil (et le compte, si Josan l'y range) — chargé à la demande. */
async function buchLesen() {
  const [{ geraeteSpeicher }, { auftraegeLesen }] = await Promise.all([
    import("../../smart/speicher.js"),
    import("../../../lib/assistent/auftraege.js"),
  ]);
  return auftraegeLesen(geraeteSpeicher());
}

export default function JosanAbendKarte({ themen = [], onNehmen, lesen = buchLesen, heute }) {
  const eigen = String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const titelId = "tb-josan-" + eigen + "-titel";
  const [offen, setOffen] = useState(false);
  const [daten, setDaten] = useState(null);          // null = pas encore lu ; sinon ce que rend josanVorschlaege
  const [ziel, setZiel] = useState({});              // ligne → tâche choisie par la personne
  const [genommen, setGenommen] = useState(() => new Set());
  const fokusNach = useRef(null);                    // la ligne dont la mention « Übernommen » prend le focus

  useEffect(() => {
    if (!offen || daten) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lesen()).then(
      (liste) => { if (lebt) setDaten(josanVorschlaege(liste, { heute })); },
      () => { if (lebt) setDaten(josanVorschlaege(null, { heute })); },
    );
    return () => { lebt = false; };
  }, [offen]);   // eslint-disable-line react-hooks/exhaustive-deps -- une lecture par ouverture

  const nehmen = (z) => {
    const themaId = ziel[z.id];
    if (!themaId || genommen.has(z.id) || typeof onNehmen !== "function") return;
    onNehmen({ themaId, feld: z.feld, text: z.text });
    fokusNach.current = z.id;
    setGenommen((alt) => new Set([...alt, z.id]));
  };
  /** Ref de rappel : la mention de la ligne qu'on vient de reprendre prend le focus, une fois. */
  const fokusRef = (id) => (el) => {
    if (!el || fokusNach.current !== id) return;
    fokusNach.current = null;
    try { if (typeof el.focus === "function") el.focus(); } catch { /* rien à faire */ }
  };

  const zeile = (z) => {
    const fertig = genommen.has(z.id);
    const wahlId = "tb-josan-" + eigen + "-" + z.id.replace(/[^a-zA-Z0-9_-]/g, "_");
    const grundId = wahlId + "-grund";              // r4 : le motif décrit SON bouton (aria-describedby)
    return (
      <li key={z.id} className="tb-josan-zeile" data-anker="tagesbericht.josan.zeile" data-feld={z.feld}>
        <span className="tb-josan-zeile-text">{z.text}</span>
        {fertig ? <span className="tb-josan-meta" role="status" tabIndex={-1} ref={fokusRef(z.id)}>{tt("Übernommen — wird mit deinem Bericht gespeichert")}</span> : (
          <span className="tb-josan-aktion">
            <JosanWahl id={wahlId} aria-label={tt("Aufgabe für diese Zeile")} value={ziel[z.id] || ""}
              onChange={(e) => { const v = e.target.value; setZiel((alt) => ({ ...alt, [z.id]: v })); }}>
              <option value="">{tt("— Aufgabe wählen —")}</option>
              {themen.map((t) => <option key={t.id} value={t.id}>{t.titel}</option>)}
            </JosanWahl>
            <button type="button" className="tb-knopf" disabled={!ziel[z.id]} title={!ziel[z.id] ? tt("Zuerst die Aufgabe wählen") : undefined}
              aria-describedby={!ziel[z.id] ? grundId : undefined} onClick={() => nehmen(z)}>
              {tt("In den Tagesbericht")}
            </button>
            {!ziel[z.id] ? <span id={grundId} className="tb-hinweis" data-anker="tagesbericht.josan.grund">{tt("Zuerst die Aufgabe wählen")}</span> : null}
          </span>
        )}
      </li>
    );
  };

  const gruppe = (titel, liste, anker) => (liste.length ? (
    <div className="tb-josan-gruppe" data-anker={anker}>
      <h4>{tt(titel)}</h4>
      <ul className="tb-josan-liste">{liste.map(zeile)}</ul>
    </div>
  ) : null);

  return (
    <section className="tb-josan" aria-labelledby={titelId} data-anker="tagesbericht.josan">
      <header className="tb-josan-kopf">
        <h3 id={titelId}>{tt("Josan · Dein Tag")}</h3>
        <span className="tb-josan-meta">{tt("Vorschlag – nicht gespeichert")}</span>
      </header>
      <p className="tb-josan-text">
        {tt("Josan schlägt nur vor: Nichts kommt ohne deinen Klick in den Tagesbericht. Status und Zeiten setzt du selbst.")}
      </p>
      <div className="tb-werkzeug">
        <button type="button" className="tb-knopf" aria-expanded={offen ? "true" : "false"} onClick={() => setOffen((o) => !o)}>
          {offen ? tt("Vorschlag schließen") : tt("Vorschlag ansehen")}
        </button>
      </div>
      {!offen ? null : !daten ? <p className="tb-josan-meta" role="status">{tt("Wird gelesen …")}</p>
        : !daten.gelesen ? <p className="tb-josan-meta" role="status">{tt("Josans Auftragsbuch wurde nicht gelesen.")}</p>
          : !daten.erledigt.length && !daten.offen.length ? <p className="tb-josan-meta" role="status">{tt("Heute hat Josan nichts vorzuschlagen.")}</p>
            : (<>
              {gruppe("Heute erledigt — für „Erledigt“", daten.erledigt, "tagesbericht.josan.erledigt")}
              {gruppe("Noch offen — für „Geplant“", daten.offen, "tagesbericht.josan.offen")}
            </>)}
    </section>
  );
}
