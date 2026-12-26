// ============================================================
//  Wortlaut 456 ④ (08.10.2026) — UN ORDRE DANS LE FIL DE L'ASSISTANT.
//  (Concept V5 SMART V2 §7.2 : l'aperçu avant le oui, le compte rendu exact,
//   réversible là où la porte le permet ; réponse 10 de Proprietaire : défaire le
//   plan et envoyer un second message.)
//
//  CE COMPOSANT N'OUVRE AUCUNE PORTE. Il montre l'aperçu (`vorschau`) ou ce
//  qui manque (`fehlt`), puis deux gestes : « Ja, ausführen » et « Nein ».
//  Après le oui, il montre le compte rendu étape par étape, mot pour mot ; et
//  quand quelque chose se défait, l'aperçu du retour et son propre oui.
// ============================================================
import { useState } from "react"; import { tt as ttRoh } from "../../../i18n.js"; import { klareKarte, leichteKarte } from "../../../lib/assistent/leicht1224.js";
import { GLEICH_WAHL, VERLAUF } from "../handelnBueroHilfe.js"; import { fehltWort } from "../../../lib/assistent/auftragAusSatz.js";
import { rueckgaengigPlan, SCHRITT_STAND, gefallenerSchritt } from "../../../lib/assistent/auftragLauf.js"; import { kontoHandelnAn } from "../handelnKonto.js";

const leichtTt = (s) => leichteKarte(ttRoh(s));; const klarTt = (s) => klareKarte(ttRoh(s));   // MA-TELEFON 25.12 : `klar`, tout Mitarbeiter : la première carte dit les mêmes mots que les suivantes ; MA-1 24.12 : `leicht`, für jemanden, der wenig Deutsch kann
const STAND_WORT = Object.freeze({
  [SCHRITT_STAND.DURCH]: "durchgeführt",
  [SCHRITT_STAND.GESCHEITERT]: "nicht durchgeführt",
  [SCHRITT_STAND.NICHT_VERSUCHT]: "nicht versucht", [SCHRITT_STAND.UNKLAR]: "nicht bestätigt", [SCHRITT_STAND.WARTET]: "wartet auf Netz",
});

/** 24.12 : l'en-tête ne dit « ausgeführt » qu'après la réponse du serveur ; sans réponse, il ne dit pas non plus « nicht ausgeführt ». */
const OFFEN_KOPF = Object.freeze({ [SCHRITT_STAND.UNKLAR]: "Nicht bestätigt. Was geschehen ist:", [SCHRITT_STAND.WARTET]: "Noch nicht auf dem Server. Was geschehen ist:" });
const offenKopf = (l) => { const g = gefallenerSchritt(l && l.bericht); return (g && OFFEN_KOPF[g.stand]) || null; };
/** S2 (23.12) : le voile de fin de liste effaçait à moitié le résultat (« durchgeführt »), une ligne presque toujours seule. Clé AUS : la liste d'hier. */
const GANZ = { maxHeight: "none", overflow: "visible", paddingBottom: 0, WebkitMaskImage: "none", maskImage: "none" };
/** S2 (23.12) : un long mot à gauche (« Beispielhausen Bf, 14.12. bis 18.12. ») prenait toute la largeur du téléphone, le nom s'écrivait lettre par lettre. */
const SPALTEN = { gridTemplateColumns: "min(37%, 12rem) minmax(0, 1fr)" };
/** S1 26.12 : ein Zurück für 22 Personen zeigte 22-mal dieselbe Zeile ; gleiche Zeilen mit gleichem Ergebnis stehen einmal da, mit der Zahl. */
const gleiche = (l) => [...l.reduce((m, b) => { const k = JSON.stringify([b.text, b.stand, (b.refus || {}).text || "", (b.ergebnis || {}).hinweis || ""]), x = m.get(k); return m.set(k, x ? { ...x, n: x.n + 1 } : { b, n: 1 }); }, new Map()).values()];
function Bericht({ bericht, anker, tt = ttRoh }) {
  return (
    <ol className="jab-bericht" data-anker={anker} style={kontoHandelnAn() ? GANZ : undefined}>
      {gleiche(bericht).map(({ b, n }, i) => (
        <li key={i} className={"jab-schritt jab-" + b.stand}>
          <span>{tt(b.text)}{n > 1 ? ` (${n}×)` : ""}</span>
          <b className="jab-stand">{tt(STAND_WORT[b.stand] || b.stand)}</b>
          {b.refus && b.refus.text ? <span className="jab-grund">{tt(b.refus.text)}</span> : null}
          {b.ergebnis && typeof b.ergebnis === "object" && b.ergebnis.hinweis ? <span className="jab-grund">{b.ergebnis.hinweis}</span> : null}
        </li>
      ))}
    </ol>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.befehl   `{ auftrag, fehlt, titel }` (auftragAusSatz)
 * @param {object}   [p.lauf]   ce que le livre a rendu après le oui
 * @param {object}   [p.zurueck] ce que le retour a rendu
 * @param {string}   [p.stand]  "offen" | "nein" | "lauf" | "zurueck"
 * @param {boolean}  [p.busy]
 * @param {Function} [p.onJa] / [p.onNein] / [p.onZurueck]
 */
/** G1 (12.11.2026) — le nombre et les motifs d'un contrôle qui en porte (le
 *  Zwilling) ; rien pour les autres, donc rendu identique quand AUS. */
function pruefungZahl(p, tt = ttRoh) {
  if (!p || typeof p.zahl !== "number") return null;
  const g = Array.isArray(p.gruende) ? p.gruende : [];
  const u = Array.isArray(p.unsicher) ? p.unsicher : [];
  const v = Array.isArray(p.vorbehalt) ? p.vorbehalt : [];
  return (<>
    {": "}<b data-anker="assistent.befehl.zwilling.zahl">{p.zahl}</b> {tt("Konflikte")}
    {g.length ? <> — <span data-anker="assistent.befehl.zwilling.gruende">{g.map((x) => tt(x)).join(" · ")}</span></> : null}
    {u.length ? <> · {tt("zu bestätigen")}: {u.map((x) => tt(x)).join(" · ")}</> : null}
    {v.length ? <> · {tt("nicht gelesen")}: {v.map((x) => tt(x)).join(", ")}</> : null}
  </>);
}

/** A5 25.12 : « so nicht möglich » nur, wenn es wirklich nicht geht. Fehlt ein Name, ein Tag oder eine Baustelle, sagt die Karte genau das. */
const ANGABE = /\?|\bWily braucht\b|\bZum Beispiel:|\bNenn (?:bitte|eine?n?|die|den|das)\b|\bEs fehl(?:t|en)\b|^Empfänger unbekannt|\bbitte (?:nur|den ganzen|die ganze)\b/u;
const NICHTS = /^(?:Es gibt keine?\s[^.]*\boffen|Es liegt kein\s|Keine?\s[^.]*\b(?:wartet|ist (?:gerade )?(?:offen|überfällig))\b|Ab heute steht kein unbekannter|In dieser Woche wartet keine|Niemand hat [^.]*\boffene|Im Plan steht kein Auftrag, der noch ohne Projekt|Alle vergangenen Wochen sind schon)/u;
const nichtsDa = (b) => kontoHandelnAn() && !!b.blockiert && (b.pruefungen || []).some((p) => p && !p.laeuft && NICHTS.test(p.text || ""));
/** SMART-1 26.12 : nach dem Ja steht auf der Karte, was wirklich hinausging (der Name des Fotos), nicht « wählst du gleich aus ». */
const zeilenJetzt = (l, stand, lauf) => { if (stand === "offen") return l; const echt = Object.assign({}, ...((lauf && lauf.bericht) || []).map((b) => (b && b.ergebnis && b.ergebnis.zeilen) || {})); return l.map(([k, w]) => [k, echt[k] || w]).filter(([, w]) => w !== GLEICH_WAHL); };
/** CSS-BUERO 26.12 : geht es so nicht, gibt es nichts abzulehnen ; fehlt nur eine Angabe, bleibt « Nein ». */
const ohneNein = (b) => kontoHandelnAn() && !!b.blockiert && !(b.wahl || []).length && !(b.pruefungen || []).some((p) => p && (p.laeuft || ANGABE.test(p.text || "")));
const nurAngabe = (l) => (l || []).length > 0 && l.every((f) => ["person", "zeit", "ort", "verb", "wache_text"].includes(f));

export default function AuftragKarte({ befehl, lauf = null, zurueck = null, stand = "offen", busy = false,
  onJa = null, onNein = null, onWahl = null, onZurueck = null, gegen = null, onGegen = null, leicht = false, klar = false, fort = null }) {
  const tt = leicht ? leichtTt : klar ? klarTt : ttRoh, [gedrueckt, setGedrueckt] = useState(false);   // A1 26.12 : nach dem « Ja » sagt die Karte sofort, dass sie arbeitet ; « ausgeführt » erst, wenn geschrieben ist
  const ja = () => { setGedrueckt(true); Promise.resolve(onJa()).then(() => setGedrueckt(false), () => setGedrueckt(false)); };
  if (!befehl) return null;
  const a = befehl.auftrag;
  const retour = lauf && lauf.ok !== undefined ? rueckgaengigPlan(lauf) : [];
  const widerrufbar = retour.some((r) => r.art === "widerruf" || r.art === "gegenmeldung");
  return (
    <section className="card jab" data-anker="assistent.befehl" data-auftrag={a ? a.id : (befehl.titel || "")}>
      <h4 className="jab-t">{tt(befehl.titel || "Auftrag")}</h4>
      {!a ? (
        <div data-anker="assistent.befehl.fehlt">
          <p className="ja-hinweis">{tt(kontoHandelnAn() && nurAngabe(befehl.fehlt) ? "Es fehlt noch etwas" : "Wily kann diesen Auftrag so noch nicht ausführen.")}</p>
          <ul className="jab-fehlt">{(befehl.fehlt || []).map((f) => <li key={f}>{tt(fehltWort(f))}</li>)}</ul>
          {stand === "offen" && typeof onWahl === "function" && (befehl.wahl || []).length ? <div className="ja-gesten" data-anker="assistent.befehl.wahl">{befehl.wahl.map((v) => <button key={v.frage} type="button" className="ja-btn ja-btn-stark" disabled={busy} onClick={() => onWahl(v)}>{tt(v.text)}</button>)}</div> : null}
        </div>
      ) : (
        <>
          {befehl.wartetAufJa ? (
            <div data-anker="assistent.befehl.entwurf" data-art={befehl.entwurf ? befehl.entwurf.art : ""}>
              <p className="jab-sub">{tt(stand !== "offen" && kontoHandelnAn() ? "Dein Auftrag" : befehl.blockiert && kontoHandelnAn() && (befehl.pruefungen || []).some((p) => p && p.laeuft) ? "Entwurf — wird geprüft" : befehl.blockiert && (befehl.pruefungen || []).some((p) => p && p.fertig) ? "Schon erledigt, nichts mehr zu tun" : nichtsDa(befehl) ? "Gerade nichts zu tun" : befehl.blockiert && kontoHandelnAn() && (befehl.pruefungen || []).some((p) => p && !p.laeuft && ANGABE.test(p.text || "")) ? "Es fehlt noch etwas" : befehl.blockiert ? "Entwurf — so nicht möglich" : "Entwurf — wartet auf dein Ja")}</p>
              {befehl.entwurf && befehl.entwurf.zeilen.length ? (
                <dl>{zeilenJetzt(befehl.entwurf.zeilen, stand, lauf).map(([k, w], i) => <div key={`${i}:${k}`} style={kontoHandelnAn() ? SPALTEN : undefined}><dt>{tt(k)}</dt><dd>{leicht && /^(?:An|Kommt an)$/u.test(k) && /Disposition|Verwaltung|Einsatzleitung|Geschäftsführung|Büro/u.test(String(w)) ? "das Büro" : w}</dd></div>)}</dl>
              ) : null}
              <ul data-anker="assistent.befehl.pruefungen">
                {(befehl.pruefungen || []).filter((p) => stand === "offen" || !/erst nach deinem Ja/.test(p.text)).map((p, i) => <li key={`${i}:${p.art}`} data-pruefung={p.art} data-stand={p.stand}>{tt(stand === "offen" && (befehl.wahl || []).length ? String(p.text || "").replace(/\s*Zum Beispiel:.*$/su, "") : p.text)}{pruefungZahl(p, tt)}</li>)}
              </ul>
            </div>
          ) : null}
          {stand === "offen" && befehl.blockiert && typeof onWahl === "function" && (befehl.wahl || []).length ? (
            <div className="ja-gesten" data-anker="assistent.befehl.wahl">{befehl.wahl.map((v) => <button key={v.frage} type="button" className="ja-btn ja-btn-stark" disabled={busy} onClick={() => onWahl(v)}>{tt(v.text)}</button>)}</div>
          ) : null}
          {(stand !== "offen" && kontoHandelnAn()) || (befehl.blockiert && (befehl.buero || (befehl.gruppe && befehl.gruppe.art === "tausch") || (befehl.pruefungen || []).some((p) => p && p.art === "konto" && p.stand === "verweigert"))) ? null : <>
            <p className="jab-sub">{tt("Das passiert nach deinem Ja:")}</p>
            <ol className="jab-vorschau" data-anker="assistent.befehl.vorschau">
              {a.vorschau.filter((v) => a.vorschau.length < 2 || v !== VERLAUF).map((v, i) => <li key={i}>{tt(v)}</li>)}
            </ol>
          </>}
          {stand === "offen" && !(befehl.blockiert && (befehl.pruefungen || []).some((p) => p && p.fertig)) ? (
            <div className="ja-gesten">
              {typeof onJa === "function" && !befehl.blockiert
                ? <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.befehl.ja" disabled={busy} onClick={ja}>{tt("Ja, ausführen")}</button>
                : null}
              {typeof onNein === "function" && !ohneNein(befehl)
                ? <button type="button" className="ja-btn" data-anker="assistent.befehl.nein" disabled={busy} onClick={onNein}>{tt("Nein")}</button>
                : null}
            </div>
          ) : null}
          {stand === "offen" && busy && gedrueckt ? <p className="ja-hinweis" role="status" data-anker="assistent.befehl.arbeitet">{tt("Wily führt es gerade aus …")}{fort && fort.fertig ? ` ${fort.fertig} / ${fort.alle}` : ""}</p> : null}
          {stand === "nein" ? <p className="ja-stumm" data-anker="assistent.befehl.verworfen">{tt("Nicht ausgeführt: du hast Nein gesagt.")}</p> : null}
        </>
      )}
      {lauf ? (
        <>
          <p className="jab-sub">{tt(offenKopf(lauf) || (lauf.ok ? "Ausgeführt. Was geschehen ist:" : kontoHandelnAn() && !(lauf.bericht || []).length ? "Nicht ausgeführt." : "Nicht vollständig ausgeführt. Was geschehen ist:"))}</p>
          <Bericht tt={tt} bericht={lauf.bericht || []} anker="assistent.befehl.bericht" />
          {lauf.refus && lauf.refus.text ? <p className="ja-hinweis">{tt(lauf.refus.text)}</p> : lauf.spur === false ? <p className="ja-hinweis">{tt("Die Spur im Verlauf konnte nicht geschrieben werden.")}</p> : null}
        </>
      ) : null}
      {lauf && widerrufbar && stand === "lauf" ? (
        <div className="jab-zurueck" data-anker="assistent.befehl.zurueck-vorschau">
          <p className="jab-sub">{tt("Rückgängig machen hieße:")}</p>
          <ol className="jab-vorschau">{[...retour.reduce((m, r) => m.set(r.text, (m.get(r.text) || 0) + 1), new Map())].map(([text, n]) => <li key={text}>{tt(text)}{n > 1 ? ` (${n}×)` : ""}</li>)}</ol>
          {typeof onZurueck === "function"
            ? <button type="button" className="ja-btn" data-anker="assistent.befehl.zurueck" disabled={busy} onClick={onZurueck}>{tt("Ja, rückgängig machen")}</button>
            : null}
        </div>
      ) : null}
      {zurueck ? (
        <>
          <p className="jab-sub">{tt(offenKopf(zurueck) || (kontoHandelnAn() && zurueck.ok && !(zurueck.bericht || []).length ? "Zurückgenommen." : zurueck.ok ? "Zurückgenommen. Was geschehen ist:" : "Nicht vollständig zurückgenommen. Was geschehen ist:"))}</p>
          <Bericht tt={tt} bericht={zurueck.bericht || []} anker="assistent.befehl.zurueck-bericht" />
          {(zurueck.vorschlaege || []).length
            ? <p className="ja-hinweis">{tt("Eine Nachricht ist schon unterwegs; sie wird nicht gelöscht.")}</p>
            : null}
          {gegen ? (
            <div className="jab-zurueck" data-anker="assistent.befehl.gegen">
              <p className="jab-sub">{tt("Zweite Nachricht, wenn du Ja sagst:")}</p>
              <ol className="jab-vorschau">{gegen.schritte.map((s, i) => <li key={i}>{s.args.text}</li>)}</ol>
              {gegen.gesendet ? <p className="ja-stumm" data-anker="assistent.befehl.gegen-stand">{tt(gegen.gesendet.ok ? "Die zweite Nachricht ist gesendet." : gegen.gesendet.offen ? "Die zweite Nachricht ist nicht bestätigt." : "Die zweite Nachricht ist nicht gesendet.")}{gegen.gesendet.grund ? " " + tt(gegen.gesendet.grund) : ""}</p>
                : <>{gegen.refus ? <p className="ja-hinweis" role="alert">{tt(gegen.refus.text)}</p> : null}
                  <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.befehl.gegen-ja" disabled={busy} onClick={onGegen}>{tt("Ja, zweite Nachricht senden")}</button></>}
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
