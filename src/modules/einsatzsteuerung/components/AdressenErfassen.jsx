// ============================================================
//  SAISIE GROUPÉE DES ADRESSES — le geste qui débloque tout le reste.
//
//  POURQUOI CET ÉCRAN EXISTE.
//
//  44 Mitarbeiter sur 69 n'ont pas d'adresse de départ, et aucun des 14
//  chantiers n'en a une. Sans ces deux bouts : aucune distance, donc pas de
//  Kraftstoff, pas de cas Unterkunft, pas d'optimiseur.
//
//  L'app le disait déjà — « 25 / 69 mit Startadresse ». Mais le remplir
//  demandait 44 allers-retours dans des fiches individuelles, et c'est
//  exactement le genre de tâche qu'on remet à demain pendant deux ans.
//
//  ON N'AFFICHE QUE CE QUI MANQUE. Une liste des 69 obligerait à chercher les
//  44 dedans ; une liste des 44 EST le travail. Même doctrine que
//  `reparaturenListe` : ce qui se répare se nomme, et se compte.
//
//  ET ON NE TOUCHE À AUCUNE ADRESSE EXISTANTE. Les 25 déjà renseignées
//  n'apparaissent pas, donc ne peuvent pas être écrasées par une saisie
//  distraite — ni par un collage qui déborde.
// ============================================================
import { useState, useEffect } from "react";
import { C } from "../../../styles.js";
import { adresseAusText } from "../../../lib/geo.js";

// ============================================================
//  SIM5 · 23.10.2026 — ORDRE DE WILFRID (ses mots) : « si on ecrit par exemple
//  darmstadt hbf (le systeme doit connaitre l adresse en cherchant sur le
//  net).. bref le systeme doit etre capable de tirer l adresse de ce qui est
//  ecrit ». Sous chaque champ d adresse, une fois le champ quitte (jamais a
//  chaque frappe : cadence Nominatim), l adresse postale trouvee se PROPOSE ;
//  elle n entre dans le champ qu au clic « Übernehmen ». Rien trouve, pas de
//  reseau, trop de questions : l ecran le dit, le texte tape reste.
// ============================================================
export const ADRESS_MOTIV_WORT = Object.freeze({
  offline: "Offline — Adresse wird später gesucht",
  netz: "Adressdienst: kein Netz",
  zu_viele_anfragen: "Adressdienst: zu viele Anfragen, später erneut",
  server: "Adressdienst antwortet nicht",
  abgelehnt: "Adressdienst antwortet nicht",
  antwort_unlesbar: "Adressdienst antwortet nicht",
});

/** L etat de la proposition pour un texte, a partir de la reponse du helper :
 *  `motiv` (la source n a pas repondu, le motif se nomme), `nichts` (les sources
 *  ont repondu, aucune ne connait ce lieu en Allemagne), `gefunden`, ou
 *  `gleich` quand l adresse trouvee est deja celle qui est ecrite. */
export function vorschlagLage(text, r) {
  const t = String(text || "").trim();
  if (!r || r.grund) return { fuer: t, status: "motiv", adresse: null, grund: (r && r.grund) || "server" };
  if (!r.adresse || !r.adresse.anzeige) return { fuer: t, status: "nichts", adresse: null, grund: null };
  if (r.adresse.anzeige.trim().toLowerCase() === t.toLowerCase()) return { fuer: t, status: "gleich", adresse: r.adresse, grund: null };
  return { fuer: t, status: "gefunden", adresse: r.adresse, grund: null };
}

/** La proposition sous UN champ. `signal` change quand le champ est quitte :
 *  c est alors, et seulement alors, que la question part (cadence Nominatim). */
export function AdressVorschlag({ wert, signal = 0, onUebernehmen, tt, suchen = adresseAusText }) {
  const [lage, setLage] = useState({ fuer: "", status: "ruhe", adresse: null, grund: null });
  const text = String(wert || "").trim();
  useEffect(() => {
    if (!signal || !text || text === lage.fuer) return;
    let lebt = true;
    setLage({ fuer: text, status: "sucht", adresse: null, grund: null });
    Promise.resolve().then(() => suchen(text)).then(
      (r) => { if (lebt) setLage(vorschlagLage(text, r)); },
      () => { if (lebt) setLage(vorschlagLage(text, { grund: "server" })); });
    return () => { lebt = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal]);
  // Le champ a change depuis la proposition : elle ne vaut plus pour ce texte.
  const aktuell = lage.fuer === text && lage.status !== "ruhe";
  if (!aktuell || lage.status === "gleich") return null;
  return (
    <span className="adr-vorschlag fns" style={{ flexBasis: "100%", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      {lage.status === "sucht" && <span className="gb-note">{tt("Adresse wird gesucht …")}</span>}
      {lage.status === "gefunden" && (
        <>
          <span className="wchip" title={tt("Quelle: OpenStreetMap")}>{tt("Adresse gefunden:")} {lage.adresse.anzeige}</span>
          <button type="button" className="linkbtn" onClick={() => onUebernehmen(lage.adresse.anzeige)}>{tt("Übernehmen")}</button>
        </>)}
      {lage.status === "nichts" && (
        <span className="wchip amber">{tt("Keine Adresse in Deutschland gefunden für")} „{lage.fuer}“</span>)}
      {lage.status === "motiv" && (
        <span className="wchip amber">{tt(ADRESS_MOTIV_WORT[lage.grund] || ADRESS_MOTIV_WORT.server)}</span>)}
    </span>
  );
}

/** Le collage en masse : une ligne par personne, `Nom;Adresse` ou
 *  `Nom<TAB>Adresse`. C'est le format qui sort d'un tableur, et personne ne
 *  va retaper 44 lignes qu'il a déjà sous la main. */
function zeilenLesen(text) {
  const out = {};
  for (const zeile of String(text || "").split(/\r?\n/)) {
    const t = zeile.trim();
    if (!t) continue;
    // 16.10.2026 · BUGS-947 S121-2 — ON NE COUPE QU'AU PREMIER SEPARATEUR.
    // `split(/\t|;/)` puis `join(",")` recomposait l'adresse : un point-virgule
    // À L'INTERIEUR de l'adresse (« Musterweg 1; Hinterhof », une forme que
    // les tableurs produisent) ressortait en virgule, et c'est l'adresse
    // enregistrée qui changeait de texte. Le nom est avant le premier
    // séparateur, l'adresse est TOUT le reste, telle quelle.
    const i = t.search(/\t|;/);
    if (i < 0) continue;
    const name = t.slice(0, i).trim();
    const adr = t.slice(i + 1).trim();
    if (!name || !adr) continue;
    const k = name.toLowerCase();
    // S121-4 : le même nom collé deux fois avec deux adresses n'est pas une
    // correction, c'est une question. On garde la première ET on compte.
    if (out[k]) { out[k] = { ...out[k], mehrfach: true }; continue; }
    out[k] = { adr, mehrfach: false };
  }
  return out;
}

export default function AdressenErfassen({ mitarbeiter, baustellen, tt,
  onSpeichern, onSchliessen, adresseSuchen = adresseAusText }) {
  const ohneMa = (mitarbeiter || []).filter((m) => m && !(m.start || m.adresse));
  const ohneBau = baustellen || [];
  const [maWerte, setMaWerte] = useState({});
  const [bauWerte, setBauWerte] = useState({});
  const [einfuegen, setEinfuegen] = useState("");
  const [nichtErkannt, setNichtErkannt] = useState([]);
  // Un compteur par champ : il avance quand le champ est quitte, et la
  // proposition d adresse ne cherche qu a ce moment-la.
  const [verlassen, setVerlassen] = useState({});
  const quittiert = (k) => setVerlassen((v) => ({ ...v, [k]: (v[k] || 0) + 1 }));

  const gefuellt = Object.values(maWerte).filter((v) => String(v || "").trim()).length
    + Object.values(bauWerte).filter((v) => String(v || "").trim()).length;

  function collerVerarbeiten(text) {
    setEinfuegen(text);
    const paare = zeilenLesen(text);
    if (!Object.keys(paare).length) { setNichtErkannt([]); return; }
    const neu = { ...maWerte };
    const unbekannt = [];
    for (const [nameKlein, eintrag] of Object.entries(paare)) {
      // 16.10.2026 · BUGS-947 S121-4 — UN NOM QUI DESIGNE DEUX PERSONNES NE
      // DESIGNE PERSONNE. `find()` donnait l'adresse collée à la PREMIERE
      // personne de ce nom, en silence : deux homonymes sans adresse, et
      // l'une recevait le domicile de l'autre — une adresse privée posée sur
      // la mauvaise fiche, d'où partent ensuite les distances et les
      // kilomètres payés. Et le même nom collé deux fois ne gardait que la
      // DERNIÈRE ligne, sans le dire.
      const treffer = ohneMa.filter((x) => String(x.name || "").toLowerCase() === nameKlein);
      // CE QUI N'A PAS ÉTÉ RECONNU SE DIT. Un collage qui « marche » à moitié
      // et se tait sur le reste est le pire des deux : on croit avoir fini.
      // Un nom absent d'ici est soit mal orthographié, soit déjà renseigné,
      // soit — depuis S121-4 — porté par plusieurs personnes ou collé deux
      // fois : quatre causes, et l'utilisateur seul peut trancher. Les champs
      // restent éditables à côté : rien n'est perdu, seulement rien n'est
      // deviné.
      if (treffer.length === 1 && !eintrag.mehrfach) neu[treffer[0].id] = eintrag.adr;
      else unbekannt.push(nameKlein);
    }
    setMaWerte(neu);
    setNichtErkannt(unbekannt.filter(Boolean));
  }

  return (
    <div className="geld-banner no-print reihe gb-fokus gb-blau gb-oben" id="adressen-erfassen"
      >
      <b style={{ flexBasis: "100%" }}>{tt("Adressen erfassen")}</b>
      <span className="fns gb-note" style={{ flexBasis: "100%" }}>
        {tt("Ohne Startadresse und ohne Baustellen-Adresse lässt sich keine Entfernung berechnen")}
      </span>

      {/* LE COLLAGE D'ABORD : c'est la voie rapide, et la saisie ligne à ligne
          reste possible en dessous pour les corrections. */}
      <label className="fns" style={{ flexBasis: "100%", display: "flex", gap: 6, alignItems: "center" }}>
        <span className="gb-note" style={{ whiteSpace: "nowrap" }}>{tt("Aus Tabelle einfügen")}</span>
        <textarea className="inp" rows={3} style={{ flexGrow: 1 }}
          placeholder={"Anna Muster;Hauptstr. 1, 55232 Alzey\nBernd Beispiel\tBahnhofstr. 4, 55116 Mainz"}
          value={einfuegen} onChange={(e) => collerVerarbeiten(e.target.value)}/>
      </label>
      {nichtErkannt.length > 0 && (
        <span className="wchip amber" title={nichtErkannt.join(", ")}>
          {`${nichtErkannt.length}× ${tt("Name nicht zugeordnet")}`}</span>)}

      {ohneBau.length > 0 && (
        <div style={{ flexBasis: "100%" }}>
          <div className="fns" style={{ color: C.blue, fontWeight: 700 }}>
            {`${tt("Baustellen ohne Adresse")} (${ohneBau.length})`}
          </div>
          {ohneBau.map((b) => (
            /* Audit « les textes qui ne tiennent pas dans leur cadre »,
               04.09.2026 — 190 px FIXES sur un nom de chantier libre, dans une
               ligne flex sans repli : un mot composé allemand débordait le span
               et poussait l'`<input>` voisin hors du cadre. La largeur devient
               un plafond (`0 1 190px`), le mot peut se couper, la ligne peut
               passer à la ligne. */
            <label key={b.bi} className="fns"
              style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginTop: 3 }}>
              <span className="gb-note" style={{ flex: "0 1 190px", minWidth: 0, overflowWrap: "anywhere" }}>{b.titel}</span>
              <input className="inp" type="text" style={{ flexGrow: 1 }}
                value={bauWerte[b.bi] || ""}
                onBlur={() => quittiert("b:" + b.bi)}
                onChange={(e) => setBauWerte({ ...bauWerte, [b.bi]: e.target.value })}/>
              <AdressVorschlag wert={bauWerte[b.bi]} signal={verlassen["b:" + b.bi] || 0} tt={tt} suchen={adresseSuchen}
                onUebernehmen={(adr) => setBauWerte({ ...bauWerte, [b.bi]: adr })}/>
            </label>
          ))}
        </div>
      )}

      {/* 04.09.2026, ronde RESPONSIVE — 320 px de hauteur en dur dans le JSX ne
          connaissent pas l'écran d'un téléphone : la lucarne devient la liste
          de la maison (`.kf-liste`, min(60vh,560px)) et `.adr-liste` lui donne
          sa ligne entière. */}
      {ohneMa.length > 0 && (
        <div className="kf-liste adr-liste">
          <div className="fns" style={{ color: C.blue, fontWeight: 700 }}>
            {`${tt("Mitarbeiter ohne Startadresse")} (${ohneMa.length})`}
          </div>
          {ohneMa.map((m) => (
            /* Même faute, même geste : un nom de personne dans un cadre de
               190 px fixes, ligne flex sans repli. */
            <label key={m.id} className="fns"
              style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginTop: 3 }}>
              <span className="gb-note" style={{ flex: "0 1 190px", minWidth: 0, overflowWrap: "anywhere" }}>{m.name}</span>
              <input className="inp" type="text" style={{ flexGrow: 1 }}
                value={maWerte[m.id] || ""}
                onBlur={() => quittiert("m:" + m.id)}
                onChange={(e) => setMaWerte({ ...maWerte, [m.id]: e.target.value })}/>
              <AdressVorschlag wert={maWerte[m.id]} signal={verlassen["m:" + m.id] || 0} tt={tt} suchen={adresseSuchen}
                onUebernehmen={(adr) => setMaWerte({ ...maWerte, [m.id]: adr })}/>
            </label>
          ))}
        </div>
      )}

      <span style={{ flexBasis: "100%", height: 0 }}/>
      <span className="wchip">{`${gefuellt} ${tt("ausgefüllt")}`}</span>
      <span className="grow"/>
      {/* S38 (11.09.2026) — la pastille compte les champs remplis ; à zéro,
          le bouton disait seulement « non ». Il dit maintenant quoi faire. */}
      <button className="linkbtn" disabled={!gefuellt} title={gefuellt ? "" : tt("Noch nichts ausgefüllt")}
        onClick={() => onSpeichern(maWerte, bauWerte)}>{tt("Speichern")}</button>
      <button className="linkbtn" onClick={onSchliessen}>{tt("Schließen")}</button>
    </div>
  );
}
