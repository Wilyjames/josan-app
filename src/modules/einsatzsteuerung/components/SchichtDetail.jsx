// ============================================================
//  SchichtDetail — LE PANNEAU PLEIN D UNE CELLULE DU WOCHENPLAN.
//
//  29.09.2026, mission B2 de l'update 2 (concept section 5, ecran 1 ;
//  clause 219 du Wortlaut). C'est le premier des neuf ecrans qui
//  n'existaient pas encore.
//
//  CE QU IL REPARE. Le classeur de Dispo porte, dans ses cellules, des
//  contacts, des consignes, une propriete de mesure et un etat d'Einweisung
//  que le modele de Schicht n'avait nulle part ou mettre : 182 cellules sur
//  4 696 restaient sans destination, dont 112 marques « Maßnahme ist nicht
//  von Josan » (concept, point six du diagnostic). Le contrat du modele
//  (update 2, phase B) leur donne l'objet `z` ; ce panneau leur donne un
//  ecran.
//
//  CE QU IL N EST PAS. Il n'ecrit rien. Aucun repository n'est importe, et
//  c'est volontaire : le composant rend `zNeu` a son appelant par
//  `onAendern`, et c'est App.jsx (mission B4) qui passe la porte a sept
//  etapes. Un ecran ne detient pas le droit d'ecrire.
//
//  LES CINQ REGLES DE LA CHARTE (concept 4B) QU IL APPLIQUE :
//   · chaque statut se lit dans sa PASTILLE, jamais dans la couleur d'un
//     bouton — le faux vert du pictogramme a ete mesure une fois, il ne se
//     remesure pas ;
//   · l'etat vide DIT POURQUOI, il n'affiche pas un tiret ;
//   · sous 430 px le panneau prend toute la largeur, une colonne, cibles de
//     44 px, aucun defilement horizontal ;
//   · un champ inconnu reste a renseigner : la propriete de la mesure
//     s'affiche `unbekannt`, jamais « Josan » par deduction ;
//   · le texte d'origine d'un import reste accessible a cote de ce qui en a
//     ete classe — chaque valeur importee porte son `roh` en repli.
//
//  ET LA REGLE QUI A SA PORTE A ELLE. L'etat d'Einweisung ne se pose que
//  par un geste : `einweisungSetzen` exige une personne et une heure et
//  refuse `quelle: "import"`. Une note ne coche rien (F2).
// ============================================================
import { useState } from "react";
import {
  KONTAKT_ARTEN, HINWEIS_KATEGORIEN, EIGENTUM_FELDER, EIGENTUM_WERTE, EIGENTUM_WERT,
  EINWEISUNG_STATUS_FOLGE, GELTUNGEN, KLASSIFIZIERUNG, QUELLE,
  kontakteSortiert, hinweiseSortiert, einweisungNormalisieren, eigentumNormalisieren,
  bemerkungNormalisieren, zusatzBadges, istTelefon,
  einweisungSetzen, einweisungPflichtSetzen, eigentumSetzen, klassifizierungBestaetigen,
  hinweisSetzen, hinweisEntfernen, kontaktSetzen, kontaktEntfernen, textFeldSetzen,
  bemerkungHinzufuegen, kopiePlan,
} from "../zusatz.js";

const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

// Les libelles allemands des jetons. Ils passent par tt() a l'usage ; cette
// table ne fait que traduire une valeur stockee en une phrase montrable.
const KONTAKT_LABEL = {
  ansprechpartner: "Ansprechpartner", einweisung_sas: "Einweisung SAS",
  einweisung_flapo: "Einweisung Flapo", einweisung_sonstige: "Einweisung sonstige",
};
const KATEGORIE_LABEL = {
  sicherheit: "Sicherheit", dokumente: "Dokumente", material: "Material",
  organisation: "Organisation", sonstiges: "Sonstiges",
};
const EIGENTUM_LABEL = { josan: "Josan", fremd: "Fremdfirma", unbekannt: "unbekannt" };
const EIGENTUM_FELD_LABEL = {
  massnahme: "Maßnahme", personal: "Personal", material: "Material", leistung: "Leistung",
};
const EINWEISUNG_LABEL = {
  zu_tun: "zu tun", geplant: "geplant", erfolgt: "erfolgt",
  unterschrift_ausstehend: "Unterschrift ausstehend", nachweis_erhalten: "Nachweis erhalten",
};
const GELTUNG_LABEL = { schicht: "Nur diese Schicht", baustelle: "Ganze Baustelle" };
const BADGE_LABEL = {
  kritisch: "Kritisch", hinweise: "Hinweise", vorgeschlagen: "Vorgeschlagen",
  kontakte: "Kontakte", einweisung: "Einweisung", eigentum: "Maßnahme",
  bemerkungen: "Bemerkungen",
};

/** La largeur est LUE, pas supposee — la maison a deja paye un clic hors
 *  ecran pour avoir suppose. Hors navigateur (bancs, rendu serveur) elle
 *  vaut 0 et la mise en page reste celle du bureau. */
function fensterBreite() {
  try {
    return (typeof window !== "undefined" && window && Number(window.innerWidth)) || 0;
  } catch { return 0; }
}

/** Le texte d'origine, en repli. Il ne remplace jamais le texte classe : il
 *  se pose A COTE, ferme, et s'ouvre d'un geste. */
function Roh({ wert, tt }) {
  const roh = wert && wert.roh ? String(wert.roh) : "";
  if (!roh) return null;
  return (
    <details className="sd-roh">
      <summary>{tt("Originaltext")}</summary>
      <div className="sd-roh-t">{roh}</div>
    </details>
  );
}

function QuellePastille({ wert, tt }) {
  const q = wert && wert.quelle;
  if (q !== QUELLE.IMPORT && q !== QUELLE.HAND) return null;
  return (
    <span className="wchip sd-quelle" title={tt("Quelle")}>
      {q === QUELLE.IMPORT ? tt("Importiert") : tt("Von Hand")}
    </span>
  );
}

export default function SchichtDetail({
  z, tag = 0, kasten = null, nurLesen = false,
  onAendern, onSchliessen,
  // La copie sur plusieurs jours ne rentre PAS dans `onAendern(zNeu)` : elle
  // touche d'autres cellules que celle-ci. Elle a donc sa propre sortie, et
  // l'appelant (B4) reste seul a decider ce qu'il en fait.
  onKopieren,
  tt = (s) => s, akteur = "", jetzt = () => new Date().toISOString(),
}) {
  const [neuerKontakt, setNeuerKontakt] = useState({ art: KONTAKT_ARTEN[0], name: "", tel: "" });
  const [neuerHinweis, setNeuerHinweis] = useState({ text: "", kategorie: HINWEIS_KATEGORIEN[0], kritisch: false });
  const [neueBemerkung, setNeueBemerkung] = useState("");
  const [kopie, setKopie] = useState(null); // { hinweisId, auswahl: number[] } — jamais preselectionne
  const [kopieFehler, setKopieFehler] = useState("");

  const breite = fensterBreite();
  const telefon = istTelefon(breite);
  const lesen = nurLesen === true;
  const zed = z && typeof z === "object" ? z : {};

  const kontakte = kontakteSortiert(zed.kontakte);
  const hinweise = hinweiseSortiert(zed.hinweise);
  const einweisung = einweisungNormalisieren(zed.einweisung);
  const eigentum = eigentumNormalisieren(zed.eigentum);
  const bemerkungen = (Array.isArray(zed.bemerkungen) ? zed.bemerkungen : [])
    .map(bemerkungNormalisieren).filter(Boolean);
  const badges = zusatzBadges(zed);

  // Le geste sort d'ici sous forme de `zNeu` ; rien d'autre ne quitte ce
  // fichier. Une porte qui refuse (statut sans personne, copie sans portee)
  // leve — le message est montre, pas avale.
  const aendern = (fn) => {
    if (lesen || typeof onAendern !== "function") return;
    try { onAendern(fn()); } catch (e) { setKopieFehler(tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  };

  const kopieStarten = (id) => { setKopieFehler(""); setKopie({ hinweisId: id, auswahl: [] }); };
  const kopieUmschalten = (d) => setKopie((k) => {
    if (!k) return k;
    const an = k.auswahl.includes(d);
    return { ...k, auswahl: an ? k.auswahl.filter((x) => x !== d) : [...k.auswahl, d] };
  });
  const kopieBestaetigen = () => {
    if (!kopie) return;
    const h = hinweise.find((x) => x.id === kopie.hinweisId);
    if (!h) { setKopieFehler(tt("Hinweis nicht gefunden")); return; }
    try {
      const plan = kopiePlan(h, { vonTag: Number(tag), auswahl: kopie.auswahl });
      if (typeof onKopieren === "function") onKopieren(plan);
      setKopie(null); setKopieFehler("");
    } catch (e) { setKopieFehler(tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  };

  return (
    <section className={"sd" + (telefon ? " sd-telefon" : "")} aria-label={tt("Schicht-Detail")}>
      <header className="sd-kopf">
        <div className="sd-kopf-t">
          <h3>{tt("Schicht-Detail")}</h3>
          <div className="sd-kopf-sub">
            {tt(TAGE[Number(tag) % 7] || TAGE[0])}
            {kasten && kasten.name ? " · " + String(kasten.name) : ""}
            {lesen ? " · " + tt("Nur lesen") : ""}
          </div>
        </div>
        <button className="sd-x" aria-label={tt("Schließen")} title={tt("Schließen")}
          onClick={() => typeof onSchliessen === "function" && onSchliessen()}>✕</button>
      </header>

      {badges.length > 0 && (
        <div className="sd-badges">
          {badges.map((b) => (
            <span key={b.id} className={"wchip" + (b.ton ? " " + b.ton : "")}>
              {tt(BADGE_LABEL[b.id] || b.id)}
              {b.zahl != null ? " " + b.zahl : ""}
              {b.wert ? " · " + tt(EINWEISUNG_LABEL[b.wert] || EIGENTUM_LABEL[b.wert] || b.wert) : ""}
            </span>
          ))}
        </div>
      )}
      {kopieFehler && <div className="sd-fehler" role="alert">{kopieFehler}</div>}

      {/* ---------------- KONTAKTE ---------------- */}
      <div className="sd-sek">
        <h4 className="sd-sek-h">{tt("Kontakte")}</h4>
        {kontakte.length === 0 && (
          <div className="empty sd-leer">
            {tt("Noch kein Kontakt hinterlegt — weder die Dispo-Mappe noch eine Hand hat hier einen eingetragen.")}
          </div>
        )}
        {kontakte.map((k, i) => (
          <div key={k.art + "-" + i} className="sd-zeile sd-kontakt">
            <span className="wchip">{tt(KONTAKT_LABEL[k.art] || k.art)}</span>
            <span className="sd-wert">{k.name || tt("noch einzutragen")}</span>
            <span className="sd-wert sd-tel">{k.tel || ""}</span>
            <span className="sd-wert">{k.ort || ""}</span>
            <span className="sd-wert">{k.zeit || ""}</span>
            <span className="wchip sd-geltung">{tt(GELTUNG_LABEL[k.geltung] || k.geltung)}</span>
            <QuellePastille wert={k} tt={tt} />
            <Roh wert={k} tt={tt} />
            {!lesen && (
              <button className="btn-ghost sm sd-weg" onClick={() => aendern(() => kontaktEntfernen(zed, i))}>
                {tt("Entfernen")}
              </button>
            )}
          </div>
        ))}
        {!lesen && (
          <div className="sd-neu">
            <select className="inp sd-kat" aria-label={tt("Art")} value={neuerKontakt.art}
              onChange={(e) => setNeuerKontakt({ ...neuerKontakt, art: e.target.value })}>
              {KONTAKT_ARTEN.map((art) => <option key={art} value={art}>{tt(KONTAKT_LABEL[art])}</option>)}
            </select>
            <input className="inp" aria-label={tt("Name")} placeholder={tt("Name")} value={neuerKontakt.name}
              onChange={(e) => setNeuerKontakt({ ...neuerKontakt, name: e.target.value })} />
            <input className="inp" aria-label={tt("Telefon")} placeholder={tt("Telefon")} value={neuerKontakt.tel}
              onChange={(e) => setNeuerKontakt({ ...neuerKontakt, tel: e.target.value })} />
            {/* Un contact vide n'est pas un contact : la porte reste fermee
                tant que ni nom ni telephone n'est entre (zusatz.js le
                refuserait de toute facon, autant le dire a l'ecran). */}
            <button className="btn-prim"
              disabled={!String(neuerKontakt.name).trim() && !String(neuerKontakt.tel).trim()}
              onClick={() => {
                aendern(() => kontaktSetzen(zed, null, {
                  ...neuerKontakt, quelle: QUELLE.HAND, geltung: GELTUNGEN[0],
                }));
                setNeuerKontakt({ art: KONTAKT_ARTEN[0], name: "", tel: "" });
              }}>{tt("Hinzufügen")}</button>
          </div>
        )}
      </div>

      {/* ---------------- HINWEISE ---------------- */}
      <div className="sd-sek">
        <h4 className="sd-sek-h">{tt("Hinweise")}</h4>
        {hinweise.length === 0 && (
          <div className="empty sd-leer">
            {tt("Keine Hinweise — was hier fehlt, stand auch nicht in der Dispo-Mappe.")}
          </div>
        )}
        {hinweise.map((h, i) => (
          <div key={(h.id || "h") + "-" + i} className={"sd-zeile sd-hinweis" + (h.kritisch ? " kritisch" : "")}>
            <span className={"wchip" + (h.kritisch ? " red" : "")}>
              {tt(KATEGORIE_LABEL[h.kategorie] || h.kategorie)}
            </span>
            {h.kritisch && <span className="wchip red">{tt("Kritisch")}</span>}
            <span className="sd-wert sd-hinweis-t">{h.text}</span>
            <span className="wchip sd-geltung">{tt(GELTUNG_LABEL[h.geltung] || h.geltung)}</span>
            {h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN && (
              <span className="wchip amber">{tt("Vorgeschlagen")}</span>
            )}
            {h.klassifizierung === KLASSIFIZIERUNG.BESTAETIGT && (
              <span className="wchip">{tt("Bestätigt")}{h.bestaetigtAm ? " · " + h.bestaetigtAm : ""}</span>
            )}
            <QuellePastille wert={h} tt={tt} />
            <Roh wert={h} tt={tt} />
            {!lesen && h.klassifizierung === KLASSIFIZIERUNG.VORGESCHLAGEN && (
              <button className="btn-prim sm"
                onClick={() => aendern(() => klassifizierungBestaetigen(zed, h.id, { akteur, zeit: jetzt() }))}>
                {tt("Vorschlag bestätigen")}
              </button>
            )}
            {!lesen && (
              <>
                <button className="btn-ghost sm" onClick={() => kopieStarten(h.id)}>{tt("Hinweis kopieren")}</button>
                <button className="btn-ghost sm sd-weg" onClick={() => aendern(() => hinweisEntfernen(zed, h.id))}>
                  {tt("Entfernen")}
                </button>
              </>
            )}
            {kopie && kopie.hinweisId === h.id && (
              <div className="sd-kopie">
                <div className="hint">{tt("Auf welche Tage? Bitte auswählen — es gibt keine Vorauswahl.")}</div>
                <div className="sd-kopie-tage">
                  {TAGE.map((name, d) => d === Number(tag) ? null : (
                    <button key={name} className={"chip-pick" + (kopie.auswahl.includes(d) ? " an" : "")}
                      aria-pressed={kopie.auswahl.includes(d) ? "true" : "false"}
                      onClick={() => kopieUmschalten(d)}>{tt(name)}</button>
                  ))}
                </div>
                <button className="btn-prim" disabled={kopie.auswahl.length === 0}
                  onClick={kopieBestaetigen}>{tt("Kopieren")}</button>
                <button className="btn-ghost" onClick={() => { setKopie(null); setKopieFehler(""); }}>
                  {tt("Abbrechen")}
                </button>
              </div>
            )}
          </div>
        ))}
        {!lesen && (
          <div className="sd-neu">
            <input className="inp" value={neuerHinweis.text} aria-label={tt("Neuer Hinweis")}
              placeholder={tt("Neuer Hinweis")}
              onChange={(e) => setNeuerHinweis({ ...neuerHinweis, text: e.target.value })} />
            <select className="inp sd-kat" aria-label={tt("Kategorie")} value={neuerHinweis.kategorie}
              onChange={(e) => setNeuerHinweis({ ...neuerHinweis, kategorie: e.target.value })}>
              {HINWEIS_KATEGORIEN.map((k) => <option key={k} value={k}>{tt(KATEGORIE_LABEL[k])}</option>)}
            </select>
            <button className="btn-prim" disabled={!String(neuerHinweis.text).trim()}
              onClick={() => {
                aendern(() => hinweisSetzen(zed, {
                  id: "h" + Date.now(), text: neuerHinweis.text, kategorie: neuerHinweis.kategorie,
                  kritisch: neuerHinweis.kritisch, autor: akteur, zeit: jetzt(),
                  quelle: QUELLE.HAND, geltung: GELTUNGEN[0],
                }));
                setNeuerHinweis({ text: "", kategorie: HINWEIS_KATEGORIEN[0], kritisch: false });
              }}>{tt("Hinzufügen")}</button>
          </div>
        )}
      </div>

      {/* ---------------- EIGENTUM DER MASSNAHME ---------------- */}
      <div className="sd-sek">
        <h4 className="sd-sek-h">{tt("Eigentum der Maßnahme")}</h4>
        <div className="hint">
          {tt("Wer die Maßnahme trägt und wer Personal, Material und Leistung stellt. Unbekannt bleibt unbekannt — nie „Josan“ aus Gewohnheit.")}
        </div>
        {EIGENTUM_FELDER.map((feld) => {
          const wert = (eigentum && eigentum[feld]) || EIGENTUM_WERT.UNBEKANNT;
          return (
            <div key={feld} className="sd-zeile sd-eigentum">
              <span className="sd-wert sd-eigentum-f">{tt(EIGENTUM_FELD_LABEL[feld])}</span>
              <span className={"wchip" + (wert === EIGENTUM_WERT.UNBEKANNT ? " amber" : "")}>
                {tt(EIGENTUM_LABEL[wert])}
              </span>
              {!lesen && EIGENTUM_WERTE.map((w) => (
                <button key={w} className="chip-pick" aria-pressed={wert === w ? "true" : "false"}
                  onClick={() => aendern(() => eigentumSetzen(zed, feld, w))}>{tt(EIGENTUM_LABEL[w])}</button>
              ))}
            </div>
          );
        })}
        <div className="sd-zeile">
          <span className="sd-wert sd-eigentum-f">{tt("Firma")}</span>
          {lesen
            ? <span className="sd-wert">{(eigentum && eigentum.firma) || tt("noch einzutragen")}</span>
            : <input className="inp" aria-label={tt("Firma")} value={(eigentum && eigentum.firma) || ""}
              placeholder={tt("noch einzutragen")}
              onChange={(e) => aendern(() => eigentumSetzen(zed, "firma", e.target.value))} />}
          <Roh wert={eigentum} tt={tt} />
        </div>
      </div>

      {/* ---------------- EINWEISUNG ---------------- */}
      <div className="sd-sek">
        <h4 className="sd-sek-h">{tt("Einweisung")}</h4>
        <div className="hint">{tt("Ein Status wird gesetzt, nie aus einer Notiz gelesen.")}</div>
        <div className="sd-zeile">
          <span className="sd-wert">{tt("Einweisung ist Pflicht")}</span>
          <span className={"wchip" + (einweisung && einweisung.pflicht ? " amber" : "")}>
            {einweisung && einweisung.pflicht ? tt("Ja") : tt("Nein")}
          </span>
          {!lesen && (
            <button className="chip-pick"
              aria-pressed={einweisung && einweisung.pflicht ? "true" : "false"}
              onClick={() => aendern(() => einweisungPflichtSetzen(zed, !(einweisung && einweisung.pflicht)))}>
              {tt("Umschalten")}
            </button>
          )}
        </div>
        <div className="sd-zeile sd-einweisung">
          <span className={"wchip" + (einweisung && einweisung.status === "nachweis_erhalten" ? "" : " amber")}>
            {tt(EINWEISUNG_LABEL[(einweisung && einweisung.status) || "zu_tun"])}
          </span>
          {einweisung && einweisung.zeit && <span className="sd-wert">{einweisung.zeit}</span>}
          {einweisung && einweisung.akteur && <span className="sd-wert">{einweisung.akteur}</span>}
        </div>
        {!lesen && (
          <div className="sd-neu">
            {EINWEISUNG_STATUS_FOLGE.map((st) => (
              <button key={st} className="chip-pick"
                aria-pressed={einweisung && einweisung.status === st ? "true" : "false"}
                onClick={() => aendern(() => einweisungSetzen(zed, { status: st, akteur, zeit: jetzt() }))}>
                {tt(EINWEISUNG_LABEL[st])}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---------------- ART DER ARBEIT · SIPLA · UNTERLAGEN ---------------- */}
      <div className="sd-sek">
        <h4 className="sd-sek-h">{tt("Art der Arbeit")}</h4>
        {[["artDerArbeit", "Art der Arbeit"], ["sipla", "SiPla"], ["unterlagen", "Unterlagen zum Mitnehmen"]].map(([feld, label]) => (
          <div key={feld} className="sd-zeile">
            <span className="sd-wert sd-eigentum-f">{tt(label)}</span>
            {lesen
              ? <span className="sd-wert">{zed[feld] || tt("noch einzutragen")}</span>
              : <input className="inp" aria-label={tt(label)} value={zed[feld] || ""}
                placeholder={tt("noch einzutragen")}
                onChange={(e) => aendern(() => textFeldSetzen(zed, feld, e.target.value))} />}
          </div>
        ))}
      </div>

      {/* ---------------- BEMERKUNGEN ---------------- */}
      <div className="sd-sek">
        <h4 className="sd-sek-h">{tt("Bemerkungen")}</h4>
        {bemerkungen.length === 0 && (
          <div className="empty sd-leer">{tt("Keine Bemerkung für diesen Tag.")}</div>
        )}
        {bemerkungen.map((b, i) => (
          <div key={(b.id || "b") + "-" + i} className="sd-zeile sd-bemerkung">
            <span className="sd-wert sd-bemerkung-t">{b.text}</span>
            <span className="sd-wert sd-mini">{[b.autor, b.zeit].filter(Boolean).join(" · ")}</span>
            <span className="wchip sd-geltung">{tt(GELTUNG_LABEL[b.geltung] || b.geltung)}</span>
            <QuellePastille wert={b} tt={tt} />
            <Roh wert={b} tt={tt} />
          </div>
        ))}
        {!lesen && (
          <div className="sd-neu">
            <input className="inp" value={neueBemerkung} aria-label={tt("Neue Bemerkung")}
              placeholder={tt("Neue Bemerkung")} onChange={(e) => setNeueBemerkung(e.target.value)} />
            <button className="btn-prim" disabled={!String(neueBemerkung).trim()}
              onClick={() => {
                aendern(() => bemerkungHinzufuegen(zed, {
                  id: "b" + Date.now(), text: neueBemerkung, autor: akteur, zeit: jetzt(),
                  quelle: QUELLE.HAND, geltung: GELTUNGEN[0],
                }));
                setNeueBemerkung("");
              }}>{tt("Hinzufügen")}</button>
          </div>
        )}
      </div>
    </section>
  );
}
