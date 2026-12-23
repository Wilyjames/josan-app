// ============================================================
//  ZWILLING NEU · Z1 — « MEIN DIGITALER ZWILLING » : ce qui attend cette personne (cinq au plus), ce que le Zwilling a fait aujourd'hui
//  (« Rückgängig »), ce qui vient. Rendu PUR sur les pièces du socle (kern/Karten.jsx) ; rien n'est lu ni écrit ici.
//  `liste` = kern/useListe.js ; null = on lit encore ; `laedt` = ce qui arrive encore. `vorschlaege`, `getan` = auftraege.js ;
//  undefined = on lit encore, null = nicht gelesen (`weil` dit pourquoi). `getan` = { zeilen, andere, mehr } ; andere null = le serveur ne range
//  pas encore par personne : ce sont les ordres de tout le bureau, et l'écran le dit.
// ============================================================
import { useLayoutEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn, ZnTitel, ZnAbschnitt, ZnKnopf, ZnListe, ZnGruppen, ZnUngelesen, ZnAndere, ZnEintrag, ZnZeit } from "../kern/Karten.jsx";
import Auftraege from "./Auftraege.jsx";
import Unklar from "./Unklar.jsx";
import { Hinweis, Laedt, Reihe } from "./Reihe.jsx";
import { flaecheVon } from "./rollen.js";
import "./mein.css";

const L = (x) => (Array.isArray(x) ? x : []);
const Fehlt = ({ weil }) => (weil ? <Hinweis>{tt("Aufträge des Zwillings")}: {tt(weil)}</Hinweis> : <ZnUngelesen nichtGelesen={["Aufträge des Zwillings"]} />);

/** Le dossier d'une étape : celui du Teil DRAN, ou celui que la file nomme « netz:<dossier>#<étape> ». */
const ablaufVon = (e) => { if (!e || e.art !== "ablauf") return null; if (e.regel === "ablauf") return e.id; const m = /^netz:(.+)#[^#]*$/.exec(L(e.ids)[0] || e.id); return m ? m[1] : null; };

/** D'abord ce que cette personne porte ; ce qu'elle ne fait que voir vient dessous, sous son propre titre. */
function Jetzt({ eintraege, oeffnen }) {
  const mein = eintraege.filter((e) => e.meins !== false), sicht = eintraege.filter((e) => e.meins === false);
  return <>{mein.length ? <ZnListe eintraege={mein} oeffnen={oeffnen} /> : null}
    {sicht.length ? <><p className="zn-zwischen">{tt(mein.length ? "Das siehst du mit, zuständig sind andere" : "Dir selbst ist nichts zugeteilt. Das siehst du mit, zuständig sind andere")}</p><ul className="zn-liste">{sicht.map((e, i) => <ZnEintrag key={e.id} eintrag={e} erste={!mein.length && i === 0} oeffnen={oeffnen} />)}</ul></> : null}</>;
}

function Getan({ getan, laeuft, onRueck }) {
  const zeile = (g) => <Reihe key={g.id} data-getan={g.id} was={tt(g.was)} unter={`${g.um} ${tt("Uhr")}${g.geklaert ? ` · ${tt("von Hand als erledigt bestätigt")}` : ""}`} knopf={g.rueck ? <ZnKnopf disabled={laeuft} data-geste="zn-rueck" onClick={() => onRueck(g.auftrag)}>{tt("Rückgängig")}</ZnKnopf> : null} />;
  const andere = L(getan.andere);
  return <>
    {getan.zeilen.length ? <ul className="zn-reihen">{getan.zeilen.map(zeile)}</ul>
      : <Hinweis>{tt(getan.luecke ? "Heute nichts gefunden, soweit gelesen." : andere.length || getan.mehr ? "Für dich heute noch nichts." : "Heute hat der Zwilling noch nichts selbst erledigt.")}</Hinweis>}
    {andere.length ? <details className="zn-mehr" data-anker="zn.getan.andere"><summary>{tt("Für andere im Büro")}: {andere.length}</summary><ul className="zn-reihen">{andere.map(zeile)}</ul></details> : null}
    {getan.mehr ? <Hinweis>{getan.mehr} {tt("weitere von heute sind hier nicht aufgeführt.")}</Hinweis> : null}
    {getan.luecke && getan.zeilen.length ? <Hinweis>{tt("Es wurden nur die neuesten 200 Aufträge gelesen. Es können mehr sein.")}</Hinweis> : null}
  </>;
}

export default function MeinZwillingNeu({ liste, von = null, vorschlaege, getan, weil = null, jeProfil = false, leitung = false, onZiel, onRueck, onEiner, onAlle, gruppeLaden, laeuft = false, meldung = null, ablauf = null, entscheidungen = null, unklar = undefined, onKlaeren = null, weiteres = null }) {
  const [einzeln, setEinzeln] = useState(null), [entAuf, setEntAuf] = useState(false);
  // une étape d'un Ablauf s'ouvre ici même, dans son Ablauf ; tout le reste à son endroit dans l'app
  const oeffnen = (ziel, e) => { const id = ablauf && ablaufVon(e); if (!id) { onZiel(ziel, e); return; } const f = flaecheVon(wurzel.current); zurueck.current = f ? f.scrollTop : 0; setEinzeln(id); };
  // le détail prend la place de l'écran, depuis le haut ; « Zurück » ramène à la carte d'où l'on vient
  const wurzel = useRef(null), zurueck = useRef(null);
  useLayoutEffect(() => { if (zurueck.current === null) return; const f = flaecheVon(wurzel.current); if (f) f.scrollTop = einzeln ? 0 : zurueck.current; if (!einzeln) zurueck.current = null; }, [einzeln]);
  const [alle, setAlle] = useState(false), [mehrOffen, setMehrOffen] = useState(false);
  const eintraege = L(liste && liste.eintraege), vorn = L(liste && liste.vorn), danach = L(liste && liste.danach), nicht = L(liste && liste.nichtGelesen), laedt = L(liste && liste.laedt), zeig = alle ? eintraege : vorn, neben = tt(jeProfil && !leitung ? "für dich" : "im ganzen Büro");
  return (
    <div ref={wurzel} className="zn-wurzel">
    {einzeln ? <div data-anker="zn.ablauf">{ablauf(einzeln, () => setEinzeln(null))}</div> : null}
    <Zn data-schirm="mein" data-anker="mein-zwilling-neu" hidden={!!einzeln}>
      <ZnAbschnitt data-anker="zn.jetzt" titel={<ZnTitel>{tt("Was jetzt bei dir liegt")}</ZnTitel>} neben={eintraege.length > zeig.length ? `${zeig.length} ${tt("von")} ${eintraege.length}` : null}>
        {meldung ? <Hinweis role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</Hinweis> : null}
        {liste && liste.hinweis ? <Hinweis data-anker="zn.vertretung">{tt(liste.hinweis)}</Hinweis> : null}
        {unklar && unklar.zeilen.length ? <Unklar unklar={unklar} laeuft={laeuft} onKlaeren={onKlaeren} onZiel={onZiel} /> : null}
        {unklar === null ? <ZnUngelesen nichtGelesen={["Unklare Aufträge"]} /> : null}
        {!liste ? <Laedt /> : eintraege.length ? <Jetzt eintraege={zeig} oeffnen={oeffnen} />
          : <Hinweis data-anker="zn.nichts">{tt(laedt.length > 0 ? "Bisher liegt nichts bei dir. Weitere Fälle werden noch gelesen …" : nicht.length ? "Nichts offen, soweit gelesen." : unklar && unklar.zeilen.length ? "Sonst liegt gerade nichts bei dir." : "Gerade liegt nichts bei dir.")}</Hinweis>}
        {!alle && eintraege.length > vorn.length ? <ZnKnopf data-geste="zn-alle" onClick={() => setAlle(true)}>{tt("Alle ansehen")} ({eintraege.length})</ZnKnopf> : null}
        {von ? <Hinweis data-anker="zn.alt">{tt("Letzte Lesung")}: {von} {tt("Uhr")}</Hinweis> : <ZnZeit stand={liste && liste.stand} />}
        <ZnUngelesen nichtGelesen={nicht} laedt={laedt} />
        {L(liste && liste.gruppen).length > 1 ? <details className="zn-mehr" data-anker="zn.themen"><summary>{tt("Nach Thema")}</summary><ZnGruppen gruppen={liste.gruppen} oeffnen={onZiel} /></details> : null}
      </ZnAbschnitt>
      <ZnAndere andere={liste && liste.andere} oeffnen={onZiel} />
      <div className="zn-zwei">
        <ZnAbschnitt data-anker="zn.getan" titel={tt("Was der Zwilling heute getan hat")} neben={neben}>
          {getan === undefined ? <Laedt /> : getan === null ? <Fehlt weil={weil && weil.getan} /> : <Getan getan={getan} laeuft={laeuft} onRueck={onRueck} />}
        </ZnAbschnitt>
        <ZnAbschnitt data-anker="zn.danach" titel={tt("Was als Nächstes kommt")}>
          {!liste ? <Laedt /> : danach.length ? <ul className="zn-reihen">{danach.slice(0, 5).map((d) => <Reihe key={d.id} data-danach={d.id} was={tt(d.was)} unter={[d.wo, d.wann || (d.bis ? `${tt("bis")} ${d.bis}` : "")].filter(Boolean).join(" · ")} knopf={<ZnKnopf onClick={() => oeffnen(d.ziel, d)}>{tt(d.geste)}</ZnKnopf>} />)}</ul>
            : <Hinweis>{tt(nicht.length || laedt.length > 0 ? "Nichts geplant, soweit gelesen." : "Es ist nichts weiter geplant.")}</Hinweis>}
        </ZnAbschnitt>
      </div>
      <ZnAbschnitt data-anker="zn.vorschlaege" titel={tt("Vorschläge des Zwillings")} neben={neben}>
        {vorschlaege === undefined ? <Laedt /> : vorschlaege === null ? <Fehlt weil={weil && weil.auftraege} /> : <Auftraege vorschlaege={vorschlaege} laeuft={laeuft} laden={gruppeLaden} alle={onAlle} einer={onEiner} />}
      </ZnAbschnitt>
      {entscheidungen ? <details className="zn-mehr" data-anker="zn.entscheidungen" onToggle={(e) => { if (e.currentTarget.open) setEntAuf(true); }}><summary>{tt("Entscheidungen")}{entscheidungen.offen ? `: ${entscheidungen.offen} ${tt("offen")}` : ""}</summary><div>{entAuf ? entscheidungen.zeigen() : null}</div></details> : null}
      {weiteres ? <details className="zn-mehr" data-anker="zn.weiteres" onToggle={(e) => { if (e.currentTarget.open) setMehrOffen(true); }}><summary>{tt("Alle Funktionen und Abläufe")}</summary><div>{mehrOffen ? weiteres() : null}</div></details> : null}
    </Zn>
    </div>
  );
}

/** La carte dans la Lage : ce que le Zwilling a fait aujourd'hui, le nombre d'ordres qui attendent, et la porte de la page. */
export function MeinZwillingKarte({ vorschlaege, getan, weil = null, jeProfil = false, leitung = false, laeuft = false, meldung = null, onRueck, onSeite }) {
  const mein = vorschlaege ? vorschlaege.gruppen.filter((g) => g.meins) : [], n = (st) => mein.filter((g) => st.includes(g.status)).reduce((x, g) => x + g.anzahl, 0), ja = n(["wartet_ja"]), rest = n(["vorschlag"]), ab = vorschlaege && vorschlaege.mindestens ? `${tt("mindestens")} ` : "";
  return (
    <Zn data-schirm="mein-karte" data-anker="mein-zwilling-karte">
      <ZnAbschnitt data-anker="zn.getan" titel={tt("Was der Zwilling heute getan hat")} neben={tt(jeProfil && !leitung ? "für dich" : "im ganzen Büro")}>
        {meldung ? <Hinweis role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</Hinweis> : null}
        {getan === undefined ? <Laedt /> : getan === null ? <Fehlt weil={weil && weil.getan} /> : <Getan getan={getan} laeuft={laeuft} onRueck={onRueck} />}
        {vorschlaege === null && getan !== null ? <Fehlt weil={weil && weil.auftraege} /> : null}
        {ja || rest ? <Hinweis data-anker="zn.karte.offen">{[ja ? `${ab}${ja} ${tt(ja === 1 ? "Auftrag wartet auf ein Ja" : "Aufträge warten auf ein Ja")}` : "", rest ? `${ab}${rest} ${tt(rest === 1 ? "Vorschlag" : "Vorschläge")}` : ""].filter(Boolean).join(" · ")}</Hinweis> : null}
        <ZnKnopf data-geste="zn-seite" onClick={onSeite}>{tt("Mein Zwilling öffnen")}</ZnKnopf>
      </ZnAbschnitt>
    </Zn>
  );
}
