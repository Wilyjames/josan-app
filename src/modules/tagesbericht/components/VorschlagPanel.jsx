// ============================================================
//  TAGESBERICHT · VorschlagPanel — « Aus dem Cockpit », le brouillon proposé d'un jour (F2, concept v7 §4 F2+ ;
//  axe T5 §2.1–§2.2 ; décisions du propriétaire Q7 et P2 NON).
//
//  <VorschlagPanel datum="YYYY-MM-DD" bericht={Bericht} bloecke={themenAmTag(…)} entwurf={brouillon du TagEditor}
//                  onUebernehmen={(thema_id, feld, text, art) => …} ohneLetzten={F1 allumé : la section « Seit
//                  deinem letzten Bericht » est déjà couverte par le GeplantBlock} />
//  Monté par TagEditor SEULEMENT quand `tagesberichtVorschlagAn()` est vrai, pour SON jour (jamais en lecture, jamais
//  un jour futur, ni au-delà de 7 jours, ni un jour Urlaub / Krank / Frei). Clé AUS : jamais monté, aucune requête.
//
//  LES SEPT RÈGLES (T5 §2.1), ici :
//   1. Proposer ≠ écrire : rien n'entre dans le brouillon sans un geste nommé (« Übernehmen » / « Anhängen »,
//      « Erledigt », « Noch offen ») ; le TagEditor enregistre ensuite comme une frappe (même version, même conflit PT409
//      depuis FIX6).
//   2. Jamais posés par la machine : statut, Von/Bis, un jour, un autre jour — ce panneau n'en touche aucun.
//   3. Jamais un champ non vide écrasé : sur un champ rempli, le geste s'appelle « Anhängen » (nouvelle ligne).
//   4. Le proposé se voit : étiquette « Vorschlag – nicht gespeichert » ; après reprise, « aus Vorschlag » (ThemaKarte).
//   5. Les sources sont les siennes, nommées ; une source illisible se dit « nicht gelesen », jamais « 0 ».
//   6. Ce qui décrit, pas ce qui juge : « Einsatzplanung: 14 Vorgänge im Cockpit », jamais « abgeschlossen ».
//   7. Rien ne sort : aucun texte du rapport vers un modèle de langue ; le serveur ne rend que des COMPTES.
//  Le panneau est replié au départ (« Vorschlag ansehen ») ; il ne lit le serveur qu'une fois ouvert.
//  Opposition (Art. 21) : « Vorschlag abschalten » ; abgeschaltet, une ligne et « Wieder einschalten ».
//  Paie : aucun lien (F2b supprimé) ; aucun import de lohn/, abwesenheit/, zeitbefund/, du Stundenzettel.
//  Kompakt (clé tagesbericht:kompakt, prop `kompakt` posée par TagEditor) : le « dernier jour avec Geplant » compte AUSSI
//  le Geplant du jour (tagesbericht_tage.geplant, que le comptage du serveur ignore) — lu dans SON rapport déjà chargé,
//  retenu s'il est plus récent que celui du serveur ; sa ligne offre la tâche à choisir (« Übernehmen » → Erledigt),
//  « Noch offen » (→ le Geplant du jour) et « Weg ». Prop absente : le panneau d'hier.
// ============================================================
import { useEffect, useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { useVorschlag, useHerkunft } from "../hooks.js";
import { kurzDatum, verlaufZeile } from "../vorschlag.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import TextAnzeige from "./TextAnzeige.jsx";
import { frage } from "../../../lib/frage.js";
import { tagesberichtDesignAn } from "../schalter.js";

/** La provenance de SES champs ce jour-là, remontée au TagEditor ({ herkunft, setzen }). Montée seulement clé AN. */
export function HerkunftQuelle({ datum, onStand }) {
  const { herkunft, setzen } = useHerkunft(datum, { an: true });
  useEffect(() => { if (typeof onStand === "function") onStand({ herkunft, setzen }); }, [herkunft, setzen, onStand]);
  return null;
}

/** Kompakt : le dernier jour d < datum (14 jours au plus) avec un Geplant — d'une tâche OU du jour — lu dans le rapport
 *  chargé ; retenu s'il est au moins aussi récent que celui du serveur (qui ne compte pas le Geplant du jour). */
function letzterKompakt(bericht, datum, server) {
  const ab = (() => { const d = new Date(String(datum) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 14); return d.toISOString().slice(0, 10); })();
  const voll = (x) => x != null && String(x).trim() !== "";
  const tag = ((bericht && bericht.tage) || []).filter((g) => g && g.datum < datum && g.datum >= ab)
    .sort((a, b) => (a.datum < b.datum ? 1 : -1))
    .find((g) => voll(g.geplant) || (g.eintraege || []).some((e) => e && voll(e.geplant)));
  if (!tag || (server && server.datum > tag.datum)) return server;
  return { datum: tag.datum, geplant: (tag.eintraege || []).filter((e) => e && voll(e.geplant)).length + (voll(tag.geplant) ? 1 : 0) };
}

const feldLeer = (entwurf, themaId, feld) => !String((((entwurf && entwurf.eintraege) || {})[themaId] || {})[feld] || "").trim();

export default function VorschlagPanel({ datum, bericht, bloecke = [], entwurf = null, onUebernehmen, ohneLetzten = false, kompakt = false }) {
  const eigen = useId();
  const basis = "tb-vorschlag-" + String(eigen).replace(/[^a-zA-Z0-9_-]/g, "") + "-" + String(datum || "");
  const [offen, setOffen] = useState(false);
  const [weg, setWeg] = useState(() => new Set());           // les lignes écartées (« Weg »), ce jour-là
  const [ziel, setZiel] = useState({});                       // ligne → tâche choisie (quand le serveur n'en relie pas)
  const { vorschlag, laedt, fehler } = useVorschlag(datum, { an: offen });
  const { abwaehlen, laeuft } = useHerkunft(datum, { an: false });

  const themen = useMemo(() => (bloecke || []).flatMap((b) => ((b && b.themen) || []).map((t) => ({ ...t, funktion: (b.funktion || {}).name || "" }))), [bloecke]);
  const themaIds = useMemo(() => new Set(themen.map((t) => t.id)), [themen]);
  const titelVon = (id) => (themen.find((t) => t.id === id) || {}).titel || "";

  // le texte du « Geplant » du dernier jour : lu dans SON rapport déjà chargé (jamais au serveur du Vorschlag)
  const letzterServer = vorschlag && vorschlag.letzter_tag ? vorschlag.letzter_tag : null;
  const letzter = kompakt ? letzterKompakt(bericht, datum, letzterServer) : letzterServer;
  const letzterTag = letzter ? ((bericht && bericht.tage) || []).find((g) => g && g.datum === letzter.datum) || null : null;
  const geplantZeilen = letzterTag ? (letzterTag.eintraege || [])
    .filter((e) => e && e.geplant && String(e.geplant).trim() && themaIds.has(e.thema_id))
    .map((e) => ({ key: "g:" + e.thema_id, thema_id: e.thema_id, text: String(e.geplant) })) : [];
  // Kompakt : le Geplant du jour du dernier rapport (sans tâche)
  const tagText = kompakt && letzterTag && letzterTag.geplant != null && String(letzterTag.geplant).trim() ? String(letzterTag.geplant) : "";

  const nehmen = (key, themaId, feld, text, art) => {
    if (!themaId || typeof onUebernehmen !== "function") return;
    onUebernehmen(themaId, feld, text, art);
    setWeg((alt) => new Set([...alt, key]));
  };
  const zielFuer = (key, vorgegeben) => (vorgegeben && themaIds.has(vorgegeben) ? vorgegeben : ziel[key] || "");

  const abschalten = async () => {
    const ja = await frage({
      titel: tt("Vorschlag abschalten?"),
      text: tt("Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. Du kannst ihn jederzeit wieder einschalten."),
      okLabel: tt("Abschalten"), abbrechenLabel: tt("Abbrechen"),
      // bus aq4q (planche Bestätigungen) : couper la proposition se rallume d'un geste — ce n'est pas un acte grave.
      // Sous la clé design seule : bouton de l'accent, point d'interrogation ; AUS, la boîte d'hier (rouge).
      ...(tagesberichtDesignAn() ? { gefahr: false } : {}),
    });
    if (ja) await abwaehlen(true);
  };

  /** Une ligne proposée avec sa tâche cible (choisie si le serveur n'en relie pas) et ses deux gestes. */
  const zeile = (key, text, vorgegeben, art, extra) => {
    if (!text || weg.has(key)) return null;
    const t = zielFuer(key, vorgegeben);
    const anhaengen = t && !feldLeer(entwurf, t, "erledigt");
    const wahlId = basis + "-" + key.replace(/[^a-zA-Z0-9_-]/g, "") + "-ziel";
    // TB-3 (décision TB.2 n° 3) : le motif du bouton fermé se lit aussi au doigt — ligne visible, même texte que le
    // title, nommée par le bouton fermé seulement (aria-describedby), comme JosanAbendKarte.
    const grundId = basis + "-" + key.replace(/[^a-zA-Z0-9_-]/g, "") + "-grund";
    const motiv = !t ? tt("Bitte zuerst eine Aufgabe wählen") : undefined;
    return (
      <li key={key} className="tb-vorschlag-zeile" data-anker="tagesbericht.vorschlag">
        <span className="tb-vorschlag-text">{text}</span>
        {vorgegeben && themaIds.has(vorgegeben) ? (
          <span className="tb-hinweis">{tt("für")}: {titelVon(vorgegeben)}</span>
        ) : (
          <span className="tb-vorschlag-ziel">
            <label className="tb-feld-label" htmlFor={wahlId}>{tt("Aufgabe")}</label>{" "}
            <JosanWahl id={wahlId} value={ziel[key] || ""} onChange={(e) => { const v = e.target.value; setZiel((alt) => ({ ...alt, [key]: v })); }}>
              <option value="">{tt("— Aufgabe wählen —")}</option>
              {themen.map((x) => <option key={x.id} value={x.id}>{x.titel}</option>)}
            </JosanWahl>
          </span>
        )}
        <span className="tb-vorschlag-aktion">
          <button type="button" className="tb-knopf" disabled={!t}
            title={motiv} aria-describedby={motiv ? grundId : undefined}
            onClick={() => nehmen(key, t, "erledigt", text, art)}>
            {anhaengen ? tt("Anhängen") : tt("Übernehmen")}
          </button>
          {extra}
          <button type="button" className="tb-knopf" onClick={() => setWeg((alt) => new Set([...alt, key]))}>{tt("Weg")}</button>
          {motiv ? <span id={grundId} className="tb-hinweis" data-anker="tagesbericht.vorschlag.grund">{motiv}</span> : null}
        </span>
      </li>
    );
  };

  const kopfId = basis + "-kopf";
  const inhalt = () => {
    if (laedt) return <p className="tb-hinweis" role="status">{tt("Vorschlag wird geladen …")}</p>;
    if (fehler) return <p className="tb-fehler" role="alert">{fehler.code === "42501" ? tt("Kein Vorschlag für dieses Konto.") : fehler.fehler}</p>;
    if (!vorschlag) return null;
    if (vorschlag.abgewaehlt) {
      return (
        <p className="tb-hinweis" data-anker="tagesbericht.vorschlag.abgewaehlt">
          {tt("Du hast den Vorschlag abgeschaltet.")}{" "}
          <button type="button" className="tb-knopf" disabled={laeuft}
            title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={() => abwaehlen(false)}>{tt("Wieder einschalten")}</button>
        </p>
      );
    }
    if (vorschlag.gesperrt) return <p className="tb-hinweis">{tt("An diesem Tag gibt es keinen Vorschlag.")}</p>;
    const v = vorschlag.verlauf;
    const b = vorschlag.auftragsbuch;
    // seules les lignes que l'admission client sait nommer (VORSCHLAG_DOMAENEN / _ROLLEN / _AKTIONEN)
    const vZeilen = v ? (v.gruppen || []).map((g, i) => ({ key: "v:" + i + ":" + g.rolle + ":" + g.domaene, g, text: verlaufZeile(g) }))
      .filter((z) => z.text) : [];
    const verlaufLeer = v && (Number(v.anzahl) === 0 || !vZeilen.length);
    return (
      <>
        {ohneLetzten ? null : <div className="tb-vorschlag-quelle">
          <h4>{letzter ? `${tt("Seit deinem letzten Bericht")} (${kurzDatum(letzter.datum)})` : tt("Seit deinem letzten Bericht")}</h4>
          {!letzter ? <p className="tb-hinweis">{tt("Kein geplanter Punkt in den letzten 14 Tagen.")}</p> : (
            <>
              <p className="tb-hinweis">{letzter.geplant} {letzter.geplant === 1 ? tt("geplanter Punkt") : tt("geplante Punkte")}</p>
              {geplantZeilen.length || tagText ? (
                <ul className="tb-vorschlag-liste">
                  {geplantZeilen.filter((z) => !weg.has(z.key)).map((z) => (
                    <li key={z.key} className="tb-vorschlag-zeile" data-anker="tagesbericht.vorschlag">
                      <span className="tb-hinweis">{titelVon(z.thema_id)} · {tt("Geplant")}:</span>
                      <TextAnzeige text={z.text} />
                      <span className="tb-vorschlag-aktion">
                        <button type="button" className="tb-knopf" onClick={() => nehmen(z.key, z.thema_id, "erledigt", z.text, "geplant_uebernommen")}>
                          {feldLeer(entwurf, z.thema_id, "erledigt") ? tt("Erledigt") : tt("An „Erledigt“ anhängen")}
                        </button>
                        <button type="button" className="tb-knopf" onClick={() => nehmen(z.key, z.thema_id, "geplant", z.text, "geplant_uebernommen")}>
                          {tt("Noch offen")}
                        </button>
                        <button type="button" className="tb-knopf" onClick={() => setWeg((alt) => new Set([...alt, z.key]))}>{tt("Entfällt")}</button>
                      </span>
                    </li>
                  ))}
                  {tagText ? zeile("tg", tagText, null, "geplant_uebernommen",
                    <button type="button" className="tb-knopf" onClick={() => { if (typeof onUebernehmen === "function") onUebernehmen(null, "geplant", tagText, "geplant_uebernommen"); setWeg((alt) => new Set([...alt, "tg"])); }}>
                      {tt("Noch offen")}
                    </button>) : null}
                </ul>
              ) : null}
            </>
          )}
        </div>}
        <div className="tb-vorschlag-quelle">
          <h4>{tt("Aus dem Cockpit-Verlauf")}</h4>
          {v == null ? <p className="tb-hinweis" data-anker="tagesbericht.vorschlag.nicht-gelesen">{tt("Cockpit-Verlauf: nicht gelesen")}</p>
            : verlaufLeer ? <p className="tb-hinweis">{tt("An diesem Tag keine Vorgänge im Cockpit erfasst")}</p>
              : <ul className="tb-vorschlag-liste">{vZeilen.map((z) => zeile(z.key, z.text, z.g.thema_id, "vorschlag"))}</ul>}
        </div>
        <div className="tb-vorschlag-quelle">
          <h4>{tt("Josan")}</h4>
          {b == null ? <p className="tb-hinweis" data-anker="tagesbericht.vorschlag.nicht-gelesen">{tt("Aufträge an Josan: nicht gelesen")}</p>
            : Number(b.erledigt) === 0 ? <p className="tb-hinweis">{tt("An diesem Tag keine erledigten Aufträge an Josan")}</p>
              : <ul className="tb-vorschlag-liste">{zeile("josan", `${tt("Aufträge an Josan erledigt")}: ${Number(b.erledigt)}`, null, "vorschlag")}</ul>}
        </div>
        <p className="tb-hinweis">
          {tt("Nur deine eigenen Vorgänge, nur Zahlen. Niemand sonst sieht diesen Vorschlag.")}{" "}
          <button type="button" className="tb-knopf" disabled={laeuft}
            title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={abschalten}>{tt("Vorschlag abschalten")}</button>
        </p>
      </>
    );
  };

  return (
    <section className="tb-vorschlag" aria-labelledby={kopfId} data-anker="tagesbericht.vorschlag.panel">
      <header className="tb-vorschlag-kopf">
        <h3 id={kopfId}>{tt("Aus dem Cockpit")}</h3>
        <span className="tb-vorschlag-marke">{tt("Vorschlag – nicht gespeichert")}</span>
        <button type="button" className="tb-knopf" aria-expanded={offen ? "true" : "false"} onClick={() => setOffen((x) => !x)}>
          {offen ? tt("Vorschlag ausblenden") : tt("Vorschlag ansehen")}
        </button>
      </header>
      {offen ? inhalt() : null}
    </section>
  );
}
