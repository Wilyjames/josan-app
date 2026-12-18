// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — LOT 9 : LA VUE D'UN INTÉRIEUR (clé planspiel:innen_ansicht_1218, AUS par défaut).
//  « Chaque élément du Planspiel est un Planspiel en lui-même » : ce composant dessine N'IMPORTE QUEL retour du contrat
//  ../_innen.js (kraftstoff, fuhrpark, material, signale, finanzen, zwilling, baustelle, mitarbeiter, profil/*, …).
//  Il ne lit rien, n'écrit rien, n'a ni hook ni état : tout vient des props.
//   · un lien vers un autre intérieur appelle onZiel(ziel) (« baustelle:<id> », « mitarbeiter:<id> »…) : l'hôte ouvre
//     alors l'intérieur suivant (un Planspiel dans le Planspiel) ;
//   · un geste est un lien profond EXISTANT (<a href>) : aucune écriture ;
//   · un nom de personne vient UNIQUEMENT de innen.namen (règle des noms, _innen.js#namenRegel), sinon « Mitarbeiter ».
//  Montage : RIEN dans la ville. PLANSPIEL (host/**) monte la vue derrière la clé.
//
//  PROPS (interface publiée à PLANSPIEL-3 pour ses vues spéciales) :
//   innen (obligatoire), pfad [{ titel, ziel? }], onZiel(ziel), onZurueck(), thema "hell"|"dunkel"|absent,
//   objektRender(o, ctx) → nœud | null, vorObjekten, nachObjekten, titelZusatz, nacht (palette « nuit » de la porte).
//   Tolérant : objekte non-tableau (Baustelle) → section sautée ; ablaeufe/signale/gesten = chaîne → montrée telle quelle ;
//   objet sans art/titel (Mitarbeiter) → objektRender d'abord, sinon carte « Objekt ».
//   onZiel reçoit l'id liée (« baustelle:<id> », « mitarbeiter:<id> », « fahrzeug:<id> »…), l'étape du fil (pfad[i].ziel),
//   ou « innen:<domaine> » quand l'objet porte son propre intérieur (o.innen, ex. maisons du Zwilling).
// ============================================================
import { innenCss } from "./stil.js";

export const INNEN_ANSICHT_SCHALTER = "planspiel:innen_ansicht_1218";
export const INNEN_SCHLUESSEL = INNEN_ANSICHT_SCHALTER;

const NG = "nicht gelesen";
const NM = "nicht gemessen";
const ISO = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/;

const ART_TEXT = Object.freeze({
  baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", fahrzeug: "Fahrzeug", kunde: "Kunde", auftrag: "Auftrag",
  rechnung: "Rechnung", artikel: "Artikel", einheit: "Inventar", bewegung: "Bewegung", rueckgabe: "Rückgabe",
  anfrage: "Anfrage", beleg: "Beleg", rueckzahlung: "Rückzahlung", papierkorb: "Papierkorb", zuordnung: "Zuordnung",
  versicherung: "Versicherung", kfzkosten: "Kfz-Kosten", dokument: "Fahrzeugpostfach", protokoll: "Protokoll",
  fahrzeuganfrage: "Fahrzeug-Anfrage", panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV",
  objekt: "Objekte", psaartikel: "PSA-Artikel", ausgabe: "Ausgabe", verlust: "Verlust", belegung: "Belegung",
  fahrgemeinschaft: "Fahrgemeinschaft", problem: "Problem", vorschlag: "Vorschlag", antrag: "Antrag", ln: "Leistungsnachweis",
  tagesbericht: "Tagesbericht", nachtrag: "Nachtrag", projekt: "Projekt", audit: "Auditmappe", einweisung: "Einweisung",
  nichtkonformitaet: "Nichtkonformität", schulung: "Schulung", unfall: "Arbeitsunfall", eintritt: "Eintritt", faden: "Faden",
  signaltyp: "Signaltyp", psabestellung: "PSA-Bestellung", nichterhalten: "Nicht erhalten", verbrauch: "Verbrauch",
  signal: "Signal", meldung: "Meldung", element: "Element", haus: "Unterkunft", quartier: "Quartier",
});
const WERT_TEXT = Object.freeze({
  typ: "Typ", tuevBis: "TÜV bis", tuev: "TÜV", fahrer: "Fahrer", adac: "ADAC", adacBis: "ADAC bis", fahrten: "Fahrten",
  von: "von", bis: "bis", datum: "Datum", km: "km", beitrag: "Beitrag", betrag: "Betrag", status: "Status", art: "Art",
  netto: "Netto", brutto: "Brutto", eingegangen: "Eingegangen", offen: "Offen", kunde: "Kunde", faellig: "fällig",
  bestand: "Bestand", mindest: "Mindestbestand", groesse: "Größe", menge: "Menge", ausgaben: "Ausgaben",
  ausgegebeneMenge: "ausgegeben", zurueckgebucht: "zurückgebucht", anzahl: "Anzahl", stunden: "Std.", liter: "Liter",
  betragVorschlag: "Vorschlag", betragFreigegeben: "Freigegeben", schichtTag: "Schicht", beleg: "Beleg", rueckzahlung: "Rückzahlung",
  satz: "Satz", kurz: "Kurz", oeffnen: "Öffnen", link: "Link", lampe: "Lampe", liveZustand: "Live", einheitNr: "Inventar-Nr.",
  einheit: "Einheit", kanal: "Kanal", kategorie: "Kategorie", frist: "Frist", prioritaet: "Priorität", zustand: "Zustand",
  tag: "Tag", leistungszeitraum: "Leistungszeitraum", belegt: "belegt", plaetze: "Plätze", belegtInKw: "belegt in der KW",
  mitfahrer: "Mitfahrer", erstellt: "erstellt", soll: "Soll", erfasst: "erfasst", offenInKw: "offen in der KW", nr: "Nr.", pnr: "Projekt-Nr.",
  schichtenInKw: "Schichten in der KW", nachtraegeOffen: "Nachträge offen", schwere: "Schwere", fristUeberschritten: "Frist überschritten",
  betrifft: "betrifft", faelligAm: "fällig am", pflicht: "Pflicht", ablaufAm: "läuft ab am", am: "am", nachrichtenInKw: "Nachrichten in der KW",
  dringend: "dringend", aufgabenOffen: "Aufgaben offen", umfragen: "Umfragen", wann: "wann", stufen: "Stufen", familie: "Familie",
});
const GELD = /^(betrag\w*|beitrag|netto|brutto|eingegangen|offen|summe|erloes|kosten)$/i;
const ZUSTAND_TON = [
  [/abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler/i, "gefahr"],
  [/bald|offen|niedrig|pruefung|prüfung|leitung|erwartet|wartet|gemeldet|befristet|künftig|unterwegs|werkstatt|bestellt/i, "warn"],
  [/gültig|gueltig|bezahlt|erledigt|akzeptiert|vorhanden|vorrätig|laufend|eingereicht|verfuegbar|verfügbar|geliefert|abgelegt|unterschrieben/i, "ok"],
];

const istZahl = (v) => typeof v === "number" && Number.isFinite(v);
const zahlText = (n, stellen) => n.toLocaleString("de-DE", stellen == null ? { maximumFractionDigits: 2 } : { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

/** Une date ISO → « 18.12.2026 » ; tout autre texte tel quel. */
export function datumText(v) {
  const m = typeof v === "string" ? ISO.exec(v) : null;
  return m ? `${m[3]}.${m[2]}.${m[1]}` : v;
}
/** « 2026-W51 » → « KW 51 · 2026 ». */
export function kwText(kw) {
  const m = typeof kw === "string" ? /^(\d{4})-W(\d{2})$/.exec(kw) : null;
  return m ? `KW ${Number(m[2])} · ${m[1]}` : NG;
}
/** Une valeur du contrat → texte allemand. Absent = « nicht gemessen » ; « nicht gelesen » reste tel quel. */
export function wertText(k, v) {
  if (v === undefined || v === null || v === "") return NM;
  if (v === NG) return NG;
  if (istZahl(v)) {
    if (GELD.test(k)) return `${zahlText(v, 2)} €`;
    if (k === "km") return `${zahlText(v)} km`;
    if (k === "stunden") return `${zahlText(v)} Std.`;
    return zahlText(v);
  }
  if (typeof v === "boolean") return v ? "ja" : "nein";
  if (Array.isArray(v)) return v.length ? v.map((x) => wertText(k, x)).join(", ") : "—";
  if (typeof v === "object") return Object.entries(v).map(([kk, vv]) => `${WERT_TEXT[kk] || kk} ${wertText(kk, vv)}`).join(" · ");
  return String(datumText(v));
}
const DOMAENE_TEXT = Object.freeze({ kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Material", signale: "Signale",
  finanzen: "Finanzen", zwilling: "Zwilling", baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", profil: "Profil", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", antraege: "Anträge", wochenplan: "Wochenplan", berichte: "Berichte", projekte: "Projekte",
  qm: "QM", verwaltung: "Verwaltung", kommunikation: "Kommunikation" });
const artVon = (id) => (typeof id === "string" && id.includes(":") ? id.slice(0, id.indexOf(":")) : "");
const tonVon = (z) => { for (const [rx, t] of ZUSTAND_TON) if (rx.test(z || "")) return t; return "neutral"; };
const TON_FARBE = Object.freeze({ gefahr: "var(--pi-gefahr)", warn: "var(--pi-warn)", ok: "var(--pi-ok)", neutral: "var(--pi-leise)" });
const TON_ICON = Object.freeze({ gefahr: "!", warn: "◷", ok: "✓", neutral: "·" });
const farbe = (z) => TON_FARBE[tonVon(z)];
/** État = icône + mot + couleur (jamais la couleur seule). */
function Zustand({ z, text }) {
  const t = tonVon(z);
  return <span className="pi-zustand" data-ton={t}><span aria-hidden="true">{TON_ICON[t]} </span>{text || z || NG}</span>;
}

/** Le nom à montrer pour un objet lié : titre de l'objet s'il est dans l'intérieur, sinon le nom de la règle des noms. */
export function zielName(innen, id) {
  const o = (innen.objekte || []).find((x) => x.id === id);
  if (o && o.titel) return o.titel;
  const n = innen.namen && innen.namen[id];
  if (n) return n;
  const art = artVon(id);
  if (art === "mitarbeiter") return "Mitarbeiter";
  if (art === "element") return id.slice(8);
  if (art === "profil") return `Profil ${DOMAENE_TEXT[id.slice(7)] || id.slice(7)}`;
  if (art === "innen") return `${DOMAENE_TEXT[id.slice(6)] || id.slice(6)} (Innen)`;
  if (art === "kunde" || art === "auftrag") return `${ART_TEXT[art]} ${id.slice(art.length + 1)}`;
  return ART_TEXT[art] || id;
}

function Teil({ titel, anzahl, offen = true, kinder, leer }) {
  return (
    <details className="pi-teil" open={offen}>
      <summary>{titel}<span className="pi-anz">{anzahl}</span></summary>
      <div className="pi-inhalt">{kinder || <p className="pi-leer">{leer || "Keine Einträge."}</p>}</div>
    </details>
  );
}

function LinkKnopf({ innen, nach, art, onZiel }) {
  const name = zielName(innen, nach);
  if (typeof onZiel !== "function") return <span className="pi-link" aria-disabled="true">{name}</span>;
  return (
    <button type="button" className="pi-link" onClick={() => onZiel(nach)} title={`${ART_TEXT[artVon(nach)] || "Innen"} öffnen`} data-art={art}>
      {name}<span aria-hidden="true"> ↗</span>
    </button>
  );
}

/** Un objet qui porte son propre intérieur (o.innen = domaine) : lien « innen:<domaine> ». */
const mitInnen = (o, links) => (typeof o.innen === "string" && o.innen ? [{ von: o.id, nach: `innen:${o.innen}`, art: "innen" }, ...links] : links);

function ObjektKarte({ innen, o, onZiel, links: roh }) {
  const links = mitInnen(o, roh);
  const werte = o.werte && typeof o.werte === "object" ? Object.entries(o.werte) : [];
  return (
    <article className="pi-karte" style={{ "--pi-z": farbe(o.zustand) }}>
      {o.art && <span className="pi-art">{ART_TEXT[o.art] || o.art}</span>}
      <h3>{o.titel || o.anzeige || ART_TEXT[o.art] || o.id || "Objekt"}</h3>
      <Zustand z={o.zustand} text={o.zustandText} />
      {werte.length > 0 && (
        <dl className="pi-werte">
          {werte.map(([k, v]) => [<dt key={`t${k}`}>{WERT_TEXT[k] || k}</dt>, <dd key={`d${k}`}>{wertText(k, v)}</dd>])}
        </dl>
      )}
      {links.length > 0 && (
        <div className="pi-links">
          {links.slice(0, LINKS_MAX).map((l) => <LinkKnopf key={`${l.nach}${l.art}`} innen={innen} nach={l.nach} art={l.art} onZiel={onZiel} />)}
          {links.length > LINKS_MAX && <span className="pi-k" style={{ alignSelf: "center" }}>+{zahlText(links.length - LINKS_MAX)} weitere</span>}
        </div>
      )}
    </article>
  );
}

function ObjektZeile({ innen, o, onZiel, links: roh }) {
  const links = mitInnen(o, roh);
  return (
    <li className="pi-zeile" style={{ "--pi-z": farbe(o.zustand) }}>
      <span className="pi-t">{o.titel || o.anzeige || o.id || "Objekt"}</span>
      <Zustand z={o.zustand} text={o.zustandText} />
      {o.stand && o.stand !== NG && <span className="pi-k">{wertText("stand", o.stand)}</span>}
      {links.slice(0, 3).map((l) => <LinkKnopf key={`${l.nach}${l.art}`} innen={innen} nach={l.nach} art={l.art} onZiel={onZiel} />)}
    </li>
  );
}

function AblaufListe({ liste }) {
  return (
    <ul className="pi-liste">{liste.map((a) => (
      <li key={a.ablaufId} className="pi-zeile" style={{ display: "block" }}>
        <span className="pi-t">{a.name || a.ablaufId}</span>{" "}
        <span className="pi-k">{istZahl(a.laufend) ? `${zahlText(a.laufend)} laufend` : NG}</span>
        {Array.isArray(a.schritte) && a.schritte.length > 0 && (
          <ol className="pi-schritte">{a.schritte.map((s) => (
            <li key={s.nr} className="pi-schritt" data-offen={istZahl(s.offen) && s.offen > 0 ? "" : undefined}>
              {s.nr}. {s.titel}{istZahl(s.offen) && s.offen > 0 ? <> · <b>{zahlText(s.offen)} offen</b></> : null}
            </li>
          ))}</ol>
        )}
      </li>
    ))}</ul>
  );
}

function SignalListe({ liste, innen, onZiel }) {
  return (
    <ul className="pi-liste">{liste.map((s) => (
      <li key={s.code} className="pi-zeile" style={{ "--pi-z": istZahl(s.anzahl) && s.anzahl > 0 ? "var(--pi-warn)" : "var(--pi-leise)" }}>
        <span className="pi-t">{s.titel || s.code}</span>
        <span className="pi-zustand" data-ton={istZahl(s.anzahl) && s.anzahl > 0 ? "warn" : "neutral"}><span aria-hidden="true">{istZahl(s.anzahl) && s.anzahl > 0 ? "◷ " : "· "}</span>{istZahl(s.anzahl) ? zahlText(s.anzahl) : NG}</span>
        {(s.objekte || []).slice(0, 3).map((id) => <LinkKnopf key={id} innen={innen} nach={id} art="signal" onZiel={onZiel} />)}
      </li>
    ))}</ul>
  );
}

/** Au-delà de KARTEN_MAX objets d'une même sorte, la vue passe des cartes à la liste. */
export const KARTEN_MAX = 12;
/** Au plus LINKS_MAX liens par carte ; le reste est compté (« +n weitere »). */
export const LINKS_MAX = 6;
/** Au-delà de OFFEN_MAX objets en tout, seule la première sorte est dépliée (un grand intérieur reste lisible). */
export const OFFEN_MAX = 24;

export default function InnenAnsicht({ innen, pfad = [], onZiel, onZurueck, thema, nacht = false, objektRender, vorObjekten, nachObjekten, titelZusatz }) {
  const I = innen && typeof innen === "object" ? innen : { verweigert: true };
  const stand = I.stand && typeof I.stand === "object" ? I.stand : {};
  const titel = I.titel || (pfad.length ? pfad[pfad.length - 1].titel : "Innen");
  const objekteListe = Array.isArray(I.objekte);   // lesenInnenBaustelle rend un objet : la vue spéciale le dessine
  const objekte = objekteListe ? I.objekte.filter((o) => o && typeof o === "object") : [];
  const alleLinks = Array.isArray(I.links) ? I.links : [];
  const linksVon = (id) => alleLinks.filter((l) => l.von === id);
  const gruppen = [];
  for (const o of objekte) {
    const art = typeof o.art === "string" && o.art ? o.art : "objekt";
    let g = gruppen.find((x) => x.art === art);
    if (!g) { g = { art, liste: [] }; gruppen.push(g); }
    g.liste.push(o);
  }
  const ctx = { name: (id) => zielName(I, id), wert: wertText };
  // un lecteur peut rendre la chaîne « nicht gelesen » à la place d'un tableau : elle est montrée telle quelle
  const alsText = (v) => (typeof v === "string" && v ? v : Array.isArray(v) ? null : NG);
  const ablaufText = alsText(I.ablaeufe), signalText = alsText(I.signale), gestenText = alsText(I.gesten);
  const ablaeufe = Array.isArray(I.ablaeufe) ? I.ablaeufe.filter(Boolean) : [];
  const signale = Array.isArray(I.signale) ? I.signale.filter(Boolean) : [];
  const gesten = Array.isArray(I.gesten) ? I.gesten.filter(Boolean) : [];
  const nicht = Array.isArray(I.nichtGelesen) ? I.nichtGelesen : [];
  const laufend = ablaeufe.filter((a) => istZahl(a.laufend) && a.laufend > 0);
  const ruhend = ablaeufe.filter((a) => !laufend.includes(a));
  const aktiv = signale.filter((x) => istZahl(x.anzahl) && x.anzahl > 0);
  const still = signale.filter((x) => !aktiv.includes(x));
  const signalSumme = signalText ? signalText : signale.every((s) => istZahl(s.anzahl)) ? signale.reduce((s, x) => s + x.anzahl, 0) : NG;
  const pfadVoll = pfad.length ? pfad : [{ titel: "Stadt" }, { titel }];

  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label={`Innen: ${titel}`}>
      <style>{innenCss()}</style>
      <div className="pi-rahmen">
        <nav className="pi-leiste" aria-label="Pfad">
          {typeof onZurueck === "function" && <button type="button" className="pi-knopf" onClick={() => onZurueck()}><span aria-hidden="true">←</span> Zurück</button>}
          <ol className="pi-pfad" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {pfadVoll.map((p, i) => {
              const letzt = i === pfadVoll.length - 1;
              return (
                <li key={`${i}${p.titel}`} style={{ display: "contents" }}>
                  {i > 0 && <span className="pi-sep" aria-hidden="true">›</span>}
                  <button type="button" className="pi-krumel" aria-current={letzt ? "page" : undefined}
                    onClick={!letzt && p.ziel && typeof onZiel === "function" ? () => onZiel(p.ziel) : undefined}>{p.titel}</button>
                </li>
              );
            })}
          </ol>
          <span className="pi-kw" title="Kalenderwoche der Lesung">{kwText(stand.kw)}</span>
        </nav>

        {I.verweigert ? (
          <div className="pi-verweigert" role="status">Kein Recht auf dieses Innere.</div>
        ) : (
          <>
            <header className="pi-kopf">
              <h1>{titel}{titelZusatz}</h1>
              <p className="pi-stand">Stand: gelesen am {stand.heute && stand.heute !== NG ? datumText(stand.heute) : NG} · {kwText(stand.kw)}</p>
              <div className="pi-zahlen">
                {objekteListe && <div className="pi-zahl"><b>{zahlText(objekte.length)}</b><span>Objekte</span></div>}
                <div className="pi-zahl"><b>{ablaufText || zahlText(laufend.length)}</b><span>Abläufe laufen</span></div>
                <div className="pi-zahl"><b>{istZahl(signalSumme) ? zahlText(signalSumme) : signalText || NG}</b><span>Signale</span></div>
                <div className="pi-zahl"><b>{gestenText || zahlText(gesten.length)}</b><span>Gesten</span></div>
              </div>
            </header>

            {vorObjekten}

            {objekteListe && <Teil titel="Objekte" anzahl={objekte.length} leer="Keine Objekte gelesen." kinder={gruppen.length ? gruppen.map((g, gi) => (
              <Teil key={g.art} titel={ART_TEXT[g.art] || g.art} anzahl={g.liste.length}
                offen={g.liste.length <= KARTEN_MAX && (objekte.length <= OFFEN_MAX || gi === 0)} kinder={
                g.liste.length <= KARTEN_MAX ? (
                  <div className="pi-karten">{g.liste.map((o, oi) => {
                    const eigen = typeof objektRender === "function" ? objektRender(o, ctx) : null;
                    return eigen ? <div key={o.id || oi} style={{ display: "contents" }}>{eigen}</div> : <ObjektKarte key={o.id || oi} innen={I} o={o} onZiel={onZiel} links={linksVon(o.id)} />;
                  })}</div>
                ) : (
                  <ul className="pi-liste">{g.liste.map((o, oi) => {
                    const eigen = typeof objektRender === "function" ? objektRender(o, ctx) : null;
                    return eigen ? <li key={o.id || oi} className="pi-zeile">{eigen}</li> : <ObjektZeile key={o.id || oi} innen={I} o={o} onZiel={onZiel} links={linksVon(o.id)} />;
                  })}</ul>
                )} />
            )) : null} />}

            {nachObjekten}

            <Teil titel="Abläufe" anzahl={ablaufText || ablaeufe.length} offen={laufend.length > 0} leer={ablaufText || "Keine Abläufe."} kinder={ablaeufe.length ? (
              <>
                {laufend.length > 0 ? <AblaufListe liste={laufend} /> : <p className="pi-leer">Kein Ablauf läuft.</p>}
                {ruhend.length > 0 && <Teil titel="Ruhend oder nicht gelesen" anzahl={ruhend.length} offen={false} kinder={<AblaufListe liste={ruhend} />} />}
              </>
            ) : null} />

            <Teil titel="Signale" anzahl={istZahl(signalSumme) ? signalSumme : NG} offen={aktiv.length > 0} leer={signalText || "Keine Signale."} kinder={signale.length ? (
              <>
                {aktiv.length > 0 ? <SignalListe liste={aktiv} innen={I} onZiel={onZiel} /> : <p className="pi-leer">Kein Signal steht an.</p>}
                {still.length > 0 && <Teil titel="Ohne Signal oder nicht gelesen" anzahl={still.length} offen={false} kinder={<SignalListe liste={still} innen={I} onZiel={onZiel} />} />}
              </>
            ) : null} />

            <Teil titel="Gesten" anzahl={gestenText || gesten.length} offen={false} leer={gestenText || "Keine Gesten."} kinder={gesten.length ? (
              <ul className="pi-liste">{gesten.map((g) => (
                <li key={g.gesteId} className="pi-zeile">
                  <span className="pi-t">{g.titel || g.gesteId}</span>
                  {Array.isArray(g.fuer) && g.fuer.length > 0 && <span className="pi-k">für {zahlText(g.fuer.length)}</span>}
                  {typeof g.link === "string" && g.link.startsWith("/") ? <a className="pi-knopf" href={g.link}>Öffnen <span aria-hidden="true">→</span></a> : <span className="pi-k">kein Link</span>}
                </li>
              ))}</ul>
            ) : null} />

            {nicht.length > 0 && <div aria-label="Nicht gelesen">{nicht.map((n) => <p key={n.id} className="pi-nicht">{n.text || `${n.id}: ${NG}.`}</p>)}</div>}
          </>
        )}
      </div>
    </section>
  );
}
