// ============================================================
//  ZWILLING NEU · Z1 — « MEIN DIGITALER ZWILLING » : ce qui attend cette personne (cinq au plus), ce que le Zwilling a fait aujourd'hui
//  (« Rückgängig »), ce qui vient. Rendu PUR sur les pièces du socle (kern/Karten.jsx) ; rien n'est lu ni écrit ici.
//  `liste` = kern/liste.js#wasLiegtBei ; null = on lit encore. `vorschlaege`, `getan` = auftraege.js ; undefined = on lit encore, null = nicht gelesen.
//  Les ordres du Zwilling sont ceux de tout le bureau (le serveur ne les range pas par personne) : l'écran le dit.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn, ZnTitel, ZnAbschnitt, ZnKnopf, ZnListe, ZnGruppen, ZnUngelesen } from "../kern/Karten.jsx";
import { uhrzeitBerlin } from "../../zwillingRegler/vernetzung/auftragText.js";
import "./mein.css";

const L = (x) => (Array.isArray(x) ? x : []);
const Laedt = () => <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>;
const Hinweis = ({ children, ...p }) => <p className="zn-hinweis" {...p}>{children}</p>;
const Reihe = ({ was, unter = "", knopf = null, ...p }) => <li className="zn-reihe" {...p}><div><strong>{was}</strong>{unter ? <small>{unter}</small> : null}</div>{knopf}</li>;

const STAND = { einspruch_frist: "läuft von selbst", wartet_ja: "wartet auf ein Ja", vorschlag: "Vorschlag" };

/** Les ordres d'un sujet, l'un après l'autre : c'est la liste entière, un clic plus loin. */
function Gruppe({ g, mindestens, laeuft, onJa, onNein }) {
  const anzahl = `${mindestens ? `${tt("mindestens")} ` : ""}${g.anzahl}`;
  return (
    <details className="zn-mehr" data-gruppe={g.id}>
      <summary>{tt(g.thema)}: {anzahl} · {tt(STAND[g.status])}{g.bis ? `, ${tt("ab")} ${uhrzeitBerlin(g.bis)}` : ""}</summary>
      <ul className="zn-reihen">
        {g.auftraege.map((a, i) => (
          <Reihe key={a.id} data-auftrag={a.id} was={`${tt("Auftrag")} ${i + 1}`} unter={Object.entries(a.entwurf || {}).filter(([, v]) => v !== null && v !== "").map(([k, v]) => `${k}: ${v}`).join(" · ")}
            knopf={<span>{a.status === "wartet_ja" ? <ZnKnopf disabled={laeuft} data-geste="zn-ja" onClick={() => onJa(a)}>{tt("Ja, ausführen")}</ZnKnopf> : null} <ZnKnopf disabled={laeuft} data-geste="zn-nein" onClick={() => onNein(a)}>{tt(a.status === "einspruch_frist" ? "Einspruch" : a.status === "wartet_ja" ? "Nein" : "Verwerfen")}</ZnKnopf></span>} />
        ))}
      </ul>
    </details>
  );
}

export default function MeinZwillingNeu({ liste, von = null, vorschlaege, getan, getanLuecke = false, onZiel, onRueck, onJa, onNein, laeuft = false, meldung = null, weiteres = null }) {
  const [alle, setAlle] = useState(false), [mehrOffen, setMehrOffen] = useState(false);
  const eintraege = L(liste && liste.eintraege), vorn = L(liste && liste.vorn), danach = L(liste && liste.danach), nicht = L(liste && liste.nichtGelesen), zeig = alle ? eintraege : vorn;
  return (
    <Zn data-schirm="mein" data-anker="mein-zwilling-neu">
      <ZnAbschnitt data-anker="zn.jetzt" titel={<ZnTitel>{tt("Was jetzt bei dir liegt")}</ZnTitel>} neben={eintraege.length > zeig.length ? `${zeig.length} ${tt("von")} ${eintraege.length}` : null}>
        {meldung ? <Hinweis role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</Hinweis> : null}
        {!liste ? <Laedt /> : eintraege.length ? <ZnListe eintraege={zeig} oeffnen={onZiel} />
          : <Hinweis data-anker="zn.nichts">{tt(liste.kommtNoch ? "Deine Abläufe werden noch gelesen …" : nicht.length ? "Nichts offen, soweit gelesen." : "Gerade liegt nichts bei dir.")}</Hinweis>}
        {!alle && eintraege.length > vorn.length ? <ZnKnopf data-geste="zn-alle" onClick={() => setAlle(true)}>{tt("Alle ansehen")} ({eintraege.length})</ZnKnopf> : null}
        {von ? <Hinweis data-anker="zn.alt">{tt("Letzte Lesung")}: {von} {tt("Uhr")}</Hinweis> : null}
        <ZnUngelesen nichtGelesen={nicht} />
        {L(liste && liste.gruppen).length > 1 ? <details className="zn-mehr" data-anker="zn.themen"><summary>{tt("Nach Thema")}</summary><ZnGruppen gruppen={liste.gruppen} oeffnen={onZiel} /></details> : null}
      </ZnAbschnitt>
      <div className="zn-zwei">
        <ZnAbschnitt data-anker="zn.getan" titel={tt("Was der Zwilling heute getan hat")} neben={tt("im ganzen Büro")}>
          {getan === undefined ? <Laedt /> : getan === null ? <ZnUngelesen nichtGelesen={["Aufträge des Zwillings"]} />
            : getan.length ? <ul className="zn-reihen">{getan.map((g) => <Reihe key={g.id} data-getan={g.id} was={tt(g.was)} unter={`${g.um} ${tt("Uhr")}`} knopf={g.rueck ? <ZnKnopf disabled={laeuft} data-geste="zn-rueck" onClick={() => onRueck(g.auftrag)}>{tt("Rückgängig")}</ZnKnopf> : null} />)}</ul>
              : <Hinweis>{tt(getanLuecke ? "Heute nichts gefunden, soweit gelesen." : "Heute hat der Zwilling noch nichts selbst erledigt.")}</Hinweis>}
          {getan && getan.length && getanLuecke ? <Hinweis>{tt("Es wurden nur die neuesten 200 Aufträge gelesen. Es können mehr sein.")}</Hinweis> : null}
        </ZnAbschnitt>
        <ZnAbschnitt data-anker="zn.danach" titel={tt("Was als Nächstes kommt")}>
          {!liste ? <Laedt /> : danach.length ? <ul className="zn-reihen">{danach.slice(0, 5).map((d) => <Reihe key={d.id} data-danach={d.id} was={tt(d.was)} unter={[d.wo, d.wann || (d.bis ? `${tt("bis")} ${d.bis}` : "")].filter(Boolean).join(" · ")} knopf={<ZnKnopf onClick={() => onZiel(d.ziel, d)}>{tt(d.geste)}</ZnKnopf>} />)}</ul>
            : <Hinweis>{tt(nicht.length || liste.kommtNoch ? "Nichts geplant, soweit gelesen." : "Es ist nichts weiter geplant.")}</Hinweis>}
        </ZnAbschnitt>
      </div>
      <ZnAbschnitt data-anker="zn.vorschlaege" titel={tt("Vorschläge des Zwillings")} neben={tt("im ganzen Büro")}>
        {vorschlaege === undefined ? <Laedt /> : vorschlaege === null ? <ZnUngelesen nichtGelesen={["Aufträge des Zwillings"]} />
          : vorschlaege.gruppen.length ? vorschlaege.gruppen.map((g) => <Gruppe key={g.id} g={g} mindestens={vorschlaege.mindestens} laeuft={laeuft} onJa={onJa} onNein={onNein} />)
            : <Hinweis>{tt("Kein Vorschlag offen.")}</Hinweis>}
      </ZnAbschnitt>
      {weiteres ? <details className="zn-mehr" data-anker="zn.weiteres" onToggle={(e) => { if (e.currentTarget.open) setMehrOffen(true); }}><summary>{tt("Alle Funktionen und Abläufe")}</summary><div>{mehrOffen ? weiteres() : null}</div></details> : null}
    </Zn>
  );
}
