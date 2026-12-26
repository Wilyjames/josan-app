// ============================================================
//  ZWILLING NEU · Z1 — « MEIN DIGITALER ZWILLING » : ce qui attend cette personne (cinq au plus), ce que le Zwilling a fait aujourd'hui
//  (« Rückgängig »), ce qui vient. Rendu PUR sur les pièces du socle (kern/Karten.jsx) ; rien n'est lu ni écrit ici.
//  `liste` = kern/useListe.js ; null = on lit encore ; `laedt` = ce qui arrive encore. `vorschlaege`, `getan` = auftraege.js ;
//  undefined = on lit encore, null = nicht gelesen (`weil` dit pourquoi). `getan` = { zeilen, andere, mehr } ; andere null = le serveur ne range
//  pas encore par personne : ce sont les ordres de tout le bureau, et l'écran le dit.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zn, ZnTitel, ZnAbschnitt, ZnHin, ZnKnopf, ZnGruppe, ZnUngelesen, ZnEintrag, ZnNeue, ZnZeit } from "../kern/Karten.jsx";
import Auftraege from "./Auftraege.jsx";
import Unklar from "./Unklar.jsx";
import { Antwort, hier, Hinweis, Laedt, mitAntwort, Reihe, wo } from "./Reihe.jsx";
import { zahl } from "./auftraege.js";
import { flaecheVon, hoeheSetzen, obenDanach } from "./rollen.js";
import { lageVon, passtZu, SUCHE_AB } from "./lage.js";
import { useWiederOben } from "../kern/wiederOben.js"; import Geloest from "../../../components/loesen/Geloest.jsx"; import { blattAuf } from "../kern/blattWeg.js"; import { zahlenVon } from "../kern/bestand.js"; import { einfachSatz, mitlesenStand, nurFaelle, spaeterFaelle, zeilenFaelle } from "../../../components/zeilenWorte.js"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
import { gemerkt, merken, vergessen, zurKarte } from "./rueckkehr.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { tonVon } from "../kern/ton.js";
import { ganzeZeilen } from "./ganzeZeilen.js";
import { ruheAn, sichtRuhe, VORN_RUHE, vornRuhe } from "./ruhe1224.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import WilyZeile from "../wily/WilyZeile.jsx";   // JUMEAU-2 (24.12.2026) : Wily dans la page, question ou ordre
import "./mein.css";
import "./ruhe1224.css"; import "./telefon1225.css";

const L = (x) => (Array.isArray(x) ? x : []);
const Fehlt = ({ weil }) => (weil ? <Hinweis>{tt("Aufträge des Zwillings")}: {tt(weil)}</Hinweis> : <ZnUngelesen nichtGelesen={["Aufträge des Zwillings"]} />);

/** « Stand 10:15 » du socle : avec son mot. */
const mitUhr = (s) => (s && /\d\d:\d\d$/.test(s.text || "") ? { ...s, text: `${s.text} ${tt("Uhr")}` } : s);

/** Ordre du Chef, 23.12, 19:40 : la liste est la page ; tout le reste est une ligne fermée dessous, avec son nombre à droite. Le contenu est rendu : rien ne se perd. */
const Kopf = ({ bild, titel, zahl: n = "", wartet = false }) => <summary><i className="zn-symbol" aria-hidden="true"><LinienIcon name={bild} size={18} /></i><span>{titel}</span>{n ? <small data-wartet={wartet ? "" : undefined}>{n}</small> : null}</summary>;
const Zu = ({ bild, titel, zahl: n = "", wartet = false, children, ...p }) => <details className="zn-mehr zn-zu" {...p}><Kopf bild={bild} titel={titel} zahl={n} wartet={wartet} /><div>{children}</div></details>;
const NICHT = "nicht gelesen";
/** Les ordres en un mot : ce qui attend un Ja d'abord, sinon ce qui est encore ouvert. */
function vorschlagZahl(v) {
  if (v === undefined) return ""; if (v === null) return tt(NICHT);
  const n = (f) => v.gruppen.filter((g) => g.meins && f(g)).reduce((x, g) => x + g.anzahl, 0), ja = n((g) => g.status === "wartet_ja"), alle = n(() => true), ab = v.mindestens ? `${tt("mindestens")} ` : "";
  return ja ? `${ab}${ja} ${tt(ja === 1 ? "wartet auf ein Ja" : "warten auf ein Ja")}` : alle ? `${ab}${alle} ${tt("offen")}` : tt("nichts offen");
}

const wartetJa = (v) => !!v && v.gruppen.some((g) => g.meins && g.status === "wartet_ja");

/** Le dossier d'une étape : celui du Teil DRAN, ou celui que la file nomme « netz:<dossier>#<étape> ». */
const ablaufVon = (e) => { if (!e || e.art !== "ablauf") return null; if (e.regel === "ablauf") return e.id; const m = /^netz:(.+)#[^#]*$/.exec(L(e.ids)[0] || e.id); return m ? m[1] : null; };

/** D'abord ce que cette personne porte ; puis, chez la direction, ce qui presse chez un autre (`zwischen`) ; ce qu'elle ne fait que voir vient dessous, sous son propre titre. */
function Jetzt({ eintraege, oeffnen, meldung, zwischen = null, erst = false }) {
  const mein = eintraege.filter((e) => e.meins !== false), sicht = eintraege.filter((e) => e.meins === false), karten = (name, l, vorn) => mitAntwort(name, l, (e, i) => <ZnEintrag key={e.id} eintrag={e} erste={vorn && i === 0} oeffnen={(z, x) => oeffnen(z, x, wo(name, e.id, i))} />, meldung);
  // `erst` : le premier calcul court ; « nichts zugeteilt » serait faux, et la place du propre travail est tenue au-dessus de ce qu'on ne fait que voir
  return <>{mein.length ? <ol className="zn-liste">{karten("jetzt", mein, true)}</ol> : erst ? <Hinweis role="status" data-anker="zn.wartet">{tt("Deine Fälle werden geladen …")}</Hinweis> : null}
    {zwischen}
    {sicht.length ? <><p className="zn-zwischen">{tt(mein.length || erst ? "Das siehst du mit, zuständig sind andere" : "Dir selbst ist nichts zugeteilt. Das siehst du mit, zuständig sind andere")}</p><ul className="zn-liste">{karten("sicht", sicht, !mein.length)}</ul></> : null}</>;
}

/** Calme : les trois choses qui arrivent en premier, dans cet ordre, chacune avec son bouton ; ce qui est à un autre dit chez qui (JUMEAU-2, 24.12.2026). */
function RuheVorn({ eintraege, oeffnen, meldung, gesagt = false }) {
  const mit = (e) => (e.beiAnderen ? { ...e, wer: [e.wer, `${tt("zuständig")}: ${tt(DROLE_LABEL[e.dran || e.bei] || "jemand anderes")}`].filter(Boolean).join(" · ") } : e);
  return <>{eintraege.every((e) => e.beiAnderen) ? <p className="zn-zwischen" data-anker="zn.nichts">{tt(gesagt ? "Das eilt bei anderen, und niemand hat es übernommen" : "Dir selbst ist nichts zugeteilt. Das eilt bei anderen, und niemand hat es übernommen")}</p> : null}
    <ol className="zn-liste" data-anker="zn.ruhe-vorn">{mitAntwort("jetzt", eintraege, (e, i) => <ZnEintrag key={e.id} eintrag={mit(e)} erste={i === 0} oeffnen={(z, x) => oeffnen(z, x, wo("jetzt", e.id, i))} />, meldung)}</ol></>;
}

/** JUMEAU-2 (24.12.2026) : « Heute getan » disait le geste et l'heure, pas sur quoi : on ne savait pas ce que « Rückgängig » reprend. Lu quand la case s'ouvre. */
function useWorauf(getan, nennen) {
  const [w, setW] = useState({}), feld = useRef(null), ids = [...getan.zeilen, ...L(getan.andere)].map((g) => g.id).join("|"), stand = useRef(getan);
  useEffect(() => { stand.current = getan; });
  useEffect(() => {
    if (!nennen || !ids) return undefined; let da = true; const zu = feld.current && feld.current.closest("details.zn-zu");
    const lesen = () => { if (zu && !zu.open) return; if (zu) zu.removeEventListener("toggle", lesen); Promise.resolve(nennen([...stand.current.zeilen, ...L(stand.current.andere)].map((g) => g.auftrag))).then((x) => { if (da && x) setW(x); }, () => {}); };
    if (zu) zu.addEventListener("toggle", lesen); lesen();
    return () => { da = false; if (zu) zu.removeEventListener("toggle", lesen); };
  }, [ids, nennen]);
  return [w, feld];
}
function Getan({ getan, laeuft, meldung, onRueck, nennen }) {
  const [worauf, feld] = useWorauf(getan, nennen);
  const zeilen = (name, l) => mitAntwort(name, l, (g, i) => <Reihe key={g.id} data-getan={g.id} was={tt(g.was)} unter={`${worauf[g.id] ? `${worauf[g.id]} · ` : ""}${g.um} ${tt("Uhr")}${g.geklaert ? ` · ${tt("von Hand als erledigt bestätigt")}` : ""}${g.entscheidet ? ` · ${tt(g.entscheidet)}` : ""}`} knopf={g.rueck ? <ZnKnopf disabled={laeuft} data-geste="zn-rueck" onClick={() => onRueck(g.auftrag, wo(name, g.id, i))}>{tt("Rückgängig")}</ZnKnopf> : null} />, meldung);
  const andere = L(getan.andere);
  return <>
    <span ref={feld} hidden />
    {getan.zeilen.length || hier(meldung, "getan") ? <ul className="zn-reihen">{zeilen("getan", getan.zeilen)}</ul> : null}
    {getan.zeilen.length ? null : <Hinweis>{tt(getan.luecke ? "Heute nichts gefunden, soweit gelesen." : andere.length || getan.mehr ? "Für dich heute noch nichts." : "Heute hat der Zwilling noch nichts selbst erledigt.")}</Hinweis>}
    {andere.length ? <details className="zn-mehr" data-anker="zn.getan.andere"><summary>{tt("Heute für andere im Büro erledigt")}: {zahl(andere.length, "Schritt", "Schritte")}</summary><ul className="zn-reihen">{zeilen("getan-andere", andere)}</ul></details> : hier(meldung, "getan-andere") ? <Antwort meldung={meldung} /> : null}
    {getan.mehr ? <Hinweis>{zahl(getan.mehr, "weiterer Schritt", "weitere Schritte")} {tt("von heute sind hier nicht aufgeführt.")}</Hinweis> : null}
    {getan.luecke && getan.zeilen.length ? <Hinweis>{tt("Es wurden nur die neuesten 200 Aufträge gelesen. Es können mehr sein.")}</Hinweis> : null}
  </>;
}

/** Les cartes du haut. Pendant que des cas arrivent encore, leur place est tenue : rien ne saute sous les yeux (C4 : 0,22 à 768). */
const VORN = 5, GRENZE = 80;
/** Un nombre par urgence : le toucher ouvre exactement ces lignes, dans le cadre de la liste. Rangé dans une ligne fermée, « Nach Dringlichkeit », avec la phrase de la situation. */
function Situation({ lage, stufe, waehlen }) {
  return lage.stufen.length ? <div className="zn-lage" data-anker="zn.lage"><div className="zn-stufen">{lage.stufen.map((x) => <button key={x.id} type="button" className="zn-stufe" data-stufe={x.id} aria-pressed={stufe === x.id} onClick={() => waehlen(stufe === x.id ? null : x.id)}><b>{x.eintraege.length}</b> <span>{tt(x.name)}</span></button>)}</div></div> : null;
}
/** La liste entière : un titre et un compte par urgence ; longue, avec une recherche en haut. */
function Alle({ lage, karten, stufe, oeffnen, meldung, zu }) {
  const [frage, setFrage] = useState(""), da = lage.stufen.filter((x) => !stufe || x.id === stufe).map((x) => ({ ...x, eintraege: x.eintraege.filter((e) => passtZu(e, frage)) })).filter((x) => x.eintraege.length);
  return <>
    {karten.length > SUCHE_AB ? <label className="zn-suche"><span>{tt("In dieser Liste suchen")}</span><input type="search" value={frage} onChange={(e) => setFrage(e.target.value)} placeholder={tt("Baustelle, Name oder Datum")} /></label> : null}
    {da.map((x, i) => <section key={x.id} className="zn-gruppe-zeit" data-zeit={x.id}><h4>{tt(x.name)} <small>{x.eintraege.length}</small></h4><ul className="zn-liste">{mitAntwort(`zeit-${x.id}`, x.eintraege, (e, n) => <ZnEintrag key={e.id} eintrag={e} erste={i === 0 && n === 0} oeffnen={(z, y) => oeffnen(z, y, wo(`zeit-${x.id}`, e.id, n))} />, meldung)}</ul></section>)}
    {da.length ? null : <Hinweis role="status">{tt("Dazu ist hier nichts offen.")}</Hinweis>}
    <ZnKnopf data-geste="zn-weniger" onClick={zu}>{tt("Nur das Wichtigste zeigen")}</ZnKnopf>
  </>;
}
/** Le Lohn a son propre compte, à part : le mois contrôlé dans cette session, sinon « noch nicht geprüft ». Un nombre, jamais un nom ni un montant. */
const LohnReihe = ({ lohn, hin }) => <ul className="zn-reihen"><Reihe data-lohn={lohn.punkte ?? "ungeprueft"} was={tt(lohn.was)} unter={tt(lohn.unter)} knopf={lohn.ziel ? <ZnKnopf onClick={() => hin(lohn.ziel)}>{tt(lohn.geste)}</ZnKnopf> : null} /></ul>;

export default function MeinZwillingNeu({ liste: roh, von = null, vorschlaege, getan, angekuendigt = null, weil = null, jeProfil = false, leitung = false, onZiel, onRueck, nennen = null, onEiner, onAlle, gruppeLaden, laeuft = false, meldung = null, ablauf = null, dossier = null, entscheidungen = null, unklar = undefined, onKlaeren = null, weiteres = null, heute = null, lohn = null, lohnMonat = null /* { z, profil, Karte, Blatt } : le mois de paie, chez qui il est au travail */, vorne = null /* QM : ses cas à la place de « Was jetzt bei dir liegt » */ }) {
  const liste = useWiederOben(roh);   // ce qui est de nouveau ouvert passe en tête (V10)
  const wurzel = useRef(null), zurueck = useRef(null), [kam] = useState(gemerkt), [alle, setAlle] = useState(!!(kam && kam.alle)), [stufe, setStufe] = useState((kam && kam.stufe) || null);
  // un autre écran s'ouvre par le haut ; « Zurück » revient à la carte touchée (rueckkehr.js) ; refusé : rien n'est noté
  const merke = (x) => merken({ id: x && (x.id || x.regel), ids: x && x.id ? L(x.ids).slice(0, 8) : [], alle, stufe }), hin = (z, x, ort) => { merke(x); const grund = obenDanach(wurzel.current, () => onZiel(z, x, ort)); if (grund) vergessen(); return grund; };
  useEffect(() => { if (!kam) return undefined; vergessen(); return zurKarte(wurzel.current, kam); }, [kam]);
  // le menu garde la hauteur de l'écran quitté : la page s'ouvrirait en son milieu
  useLayoutEffect(() => { if (!kam) hoeheSetzen(flaecheVon(wurzel.current), 0); }, [kam]);
  const rolle = useRef(null), ruhe = !vorne && ruheAn(), rahmen = !vorne && (!ruhe || alle);   // ruhe (zwilling:ruhe_1224) : drei Zeilen, der Rest zu ; die ganze Liste bleibt in ihrem Rahmen (Chef, 24.12.)
  useLayoutEffect(() => (rahmen ? ganzeZeilen(rolle.current) : undefined), [rahmen]);
  const [einzeln, setEinzeln] = useState(null), [entAuf, setEntAuf] = useState(false);
  // une étape d'un Ablauf s'ouvre ici même, dans son Ablauf ; tout le reste à son endroit dans l'app
  const hinein = (art, id, e) => { merke(e); const f = flaecheVon(wurzel.current); zurueck.current = f ? f.scrollTop : 0; setEinzeln({ art, id, karte: { id: e && (e.id || e.regel), ids: L(e && e.ids) } }); };
  const oeffnen = (ziel, e, ort) => {
    const id = ablauf && ablaufVon(e); if (id) { hinein("ablauf", id, e); return undefined; }
    if (!dossier || !e || e.art === "ablauf") return hin(ziel, e, ort);
    // un choix entre plusieurs Wege s'ouvre ici, avec son dossier ; tout autre cas, ou un dossier pas chargé : son endroit dans l'app
    return Promise.resolve(dossier.hat(e)).then((ja) => (ja && wurzel.current ? hinein("dossier", e.id, e) : hin(ziel, e, ort)), () => hin(ziel, e, ort));
  };
  // « Zurück » du téléphone ferme le détail, il ne quitte plus la page. AVANT de remonter en haut : le navigateur retient la hauteur de la liste à cet instant, et la remet
  useLayoutEffect(() => (einzeln ? blattAuf(() => setEinzeln(null)) : undefined), [einzeln]);
  const vonKarte = useRef(null);   // la liste a pu bouger pendant ce temps : la carte touchée est reposée si elle n'est pas à l'écran
  useEffect(() => { if (einzeln) { vonKarte.current = einzeln.karte; return undefined; } const k = vonKarte.current; vonKarte.current = null; return k && k.id ? zurKarte(wurzel.current, k) : undefined; }, [einzeln]);
  // le détail prend la place de l'écran, depuis le haut ; « Zurück » ramène à la carte d'où l'on vient
  useLayoutEffect(() => { if (zurueck.current === null) return; hoeheSetzen(flaecheVon(wurzel.current), einzeln ? 0 : zurueck.current); if (!einzeln) zurueck.current = null; }, [einzeln]);
  const [mehrOffen, setMehrOffen] = useState(false);
  // `karten` : la même liste, ce qui est à un autre et se répète en une ligne ; `vorlaeufig` sans carte : le premier calcul court, rien n'est encore sûr
  const eintraege = L(liste && liste.eintraege), karten = (liste && liste.karten) || eintraege, vorn = L(liste && liste.vorn), danach = L(liste && liste.danach), nicht = L(liste && liste.nichtGelesen), laedt = L(liste && liste.laedt), eilig = L(liste && liste.andere), basis = alle && !heute ? karten : vorn, wartet = !!liste && !karten.length && eintraege.length > 0, ganz = !wartet && (liste && liste.ganz !== undefined ? liste.ganz : !laedt.length && !(liste && liste.vorlaeufig)),   // `ganz` : tout est arrivé ; avant, un total bougerait sous les yeux (7, puis 103) : pas de total
    // la phrase et ses nombres seulement quand tout est arrivé ; `heute` : le jour de Berlin, donné par le branchement
    lage = heute && ganz && liste && eintraege.length ? lageVon(karten, heute, { sonst: !!(lohnMonat || (lohn && lohn.eigen)) }) : null, offen = alle && !!lage, ansAnfang = () => { const w = wurzel.current, r = w && w.querySelector(".zn-rolle"); hoeheSetzen(flaecheVon(w), 0); hoeheSetzen(r, 0); }, waehlen = (x) => { setStufe(x); setAlle(!!x); ansAnfang(); },
    neben = tt(jeProfil && !leitung ? "für dich" : "im ganzen Büro");
  const lohnInhalt = lohn ? <><LohnReihe lohn={lohn} hin={(z) => hin(z, null, wo("lohn", "lohn", 0))} />{hier(meldung, "lohn") ? <Antwort meldung={meldung} /> : null}</> : null;   // chez la Lohnbuchhaltung c'est son propre travail : en haut
  // Chef, 23.12, 22:31 : la liste entière roule dans son cadre. Les premières gardent leur place, celles que le calcul apportera ont la leur (kern/ruhig.js) ; tout ce qui est déjà lu vient dessous tout de suite (Prod, 23:31 : quatorze secondes sans lui). Les nombres attendent que tout soit lu (kern/bestand.js)
  const voll = (!wartet && !alle ? [...vorn, ...karten.filter((k) => !vorn.some((v) => v.id === k.id))] : basis).slice(0, alle ? undefined : GRENZE), zeig = ruhe && !alle ? vornRuhe(voll, wartet || !ganz ? null : eilig, heute) : voll, nurMit = ganz && karten.length > 0 && karten.every((e) => e.meins === false), sicht = ruhe && !alle ? sichtRuhe(voll) : [], bestand = liste && liste.bestand !== undefined ? liste.bestand : ganz ? zahlenVon({ ...liste, eintraege, karten }, (e) => tonVon(e) === "rot") : null; const satzDa = !!(bestand && zwillingEinsAn() && einfachSatz(bestand, mitlesenStand(karten, ganz))), faelleDa = !satzDa || (bestand.faelle && bestand.faelle !== bestand.offen) || bestand.spaeter;
  const fehlt = [...(unklar === null ? ["Unklare Aufträge"] : []), ...nicht.filter((x) => !laedt.includes(x))];
  // COORD4, 24.12 : un sujet pas lu a sa ligne dans « Nach Thema », et la ligne fermée le dit ; pendant la lecture, rien (ce serait vrai une seconde). Une seule chose manque : la ligne du bas la nomme
  const themenOffen = laedt.length ? [] : L(liste && liste.themenOffen), fehltWort = () => (fehlt.length > 1 ? `${fehlt.length} ${tt("Teile")} ${tt(NICHT)}` : fehlt[0].includes(NICHT) ? tt(fehlt[0]) : `${tt(fehlt[0])}: ${tt(NICHT)}`);
  // COORD4, 23.12 : ce qui presse chez un autre passe avant ce qu'on ne fait que voir ; sans rien à voir, il reste sous la liste
  const eiligVorn = !ruhe && !offen && eilig.length > 0 && !wartet && zeig.some((e) => e.meins === false), eiligListe = <><ul className="zn-liste">{mitAntwort("eilig", eilig.slice(0, 5), (e, i) => <ZnEintrag key={e.id} eintrag={e} oeffnen={(z, x) => oeffnen(z, x, wo("eilig", e.id, i))} />, meldung)}</ul>{eilig.length > 5 ? <Hinweis>{zahl(eilig.length - 5, "weiterer Fall", "weitere Fälle")}</Hinweis> : null}</>;
  // die Teile unter der Liste, jeder eine geschlossene Zeile ; ruhig stehen nur die ersten da, der Rest unter « Mehr »
  const getanZu = (
      <Zu data-anker="zn.getan" bild="check" titel={tt(ruhe ? "Heute getan" : "Was der Zwilling heute getan hat")} zahl={getan === undefined ? "" : getan === null ? tt(NICHT) : getan.zeilen.length ? zahl(getan.zeilen.length, "Schritt", "Schritte") : tt("noch nichts")}>
        <Hinweis>{neben}</Hinweis>
        {getan === undefined ? <Laedt /> : getan === null ? <Fehlt weil={weil && weil.getan} /> : <Getan getan={getan} laeuft={laeuft} meldung={meldung} onRueck={onRueck} nennen={nennen} />}
        {getan ? null : ["getan", "getan-andere"].some((x) => hier(meldung, x)) ? <Antwort meldung={meldung} /> : null}
      </Zu>
  );
  const danachZu = (
      <Zu data-anker="zn.danach" bild="clock" titel={tt("Was als Nächstes kommt")} zahl={!liste ? "" : danach.length ? zahl(Math.min(danach.length, 5), "Punkt", "Punkte") : tt(nicht.length || laedt.length ? "nichts, soweit gelesen" : "nichts geplant")}>
        {!liste ? <Laedt /> : danach.length ? <ul className="zn-reihen">{mitAntwort("danach", danach.slice(0, 5), (d, i) => <Reihe key={d.id} data-danach={d.id} was={tt(d.was)} unter={[d.wo, d.wann || (d.bis ? `${tt("bis")} ${d.bis}` : "")].filter(Boolean).join(" · ")} knopf={<ZnHin ding={d} oeffnen={(z, x) => oeffnen(z, x, wo("danach", d.id, i))} />} />, meldung)}</ul>
          : <Hinweis>{tt(nicht.length || laedt.length > 0 ? "Nichts geplant, soweit gelesen." : "Es ist nichts weiter geplant.")}</Hinweis>}
      </Zu>
  );
  const vorschlaegeZu = (
      <Zu data-anker="zn.vorschlaege" bild="stern" titel={tt(ruhe ? "Vorschläge" : "Vorschläge des Zwillings")} zahl={vorschlagZahl(vorschlaege)} wartet={wartetJa(vorschlaege)}>
        <Hinweis>{neben}</Hinweis>
        {vorschlaege === undefined ? <Laedt /> : vorschlaege === null ? <Fehlt weil={weil && weil.auftraege} /> : <Auftraege vorschlaege={vorschlaege} meldung={meldung} laeuft={laeuft} laden={gruppeLaden} alle={onAlle} einer={onEiner} onZiel={hin} />}
        {vorschlaege ? null : ["mein", "andere"].some((x) => hier(meldung, x)) ? <Antwort meldung={meldung} /> : null}
      </Zu>
  );
  const dringlichkeitZu = lage && !vorne && !offen && lage.stufen.length ? <Zu data-anker="zn.dringlichkeit" bild="alert" titel={tt("Nach Dringlichkeit")} zahl={zahl(lage.stufen.length, "Gruppe", "Gruppen")}><p className="zn-lage-satz">{tt(lage.satz)}</p><Situation lage={lage} stufe={null} waehlen={waehlen} /><ZnKnopf data-geste="zn-suchen" onClick={() => { setAlle(true); ansAnfang(); }}>{tt(karten.length > SUCHE_AB ? "Alle zeigen und suchen" : "Alle nach Dringlichkeit zeigen")} ({karten.length})</ZnKnopf></Zu> : null;
  const themenZu = L(liste && liste.gruppen).length > 1 || themenOffen.length ? <Zu data-anker="zn.themen" bild="liste" titel={tt("Nach Thema")} zahl={ganz ? [L(liste.gruppen).length ? zahl(liste.gruppen.length, "Thema", "Themen") : "", themenOffen.length ? `${themenOffen.length} ${tt(NICHT)}` : ""].filter(Boolean).join(" · ") : ""}><ul className="zn-liste">{mitAntwort("themen", L(liste.gruppen), (g, i) => <ZnGruppe key={g.regel} gruppe={g} eintraege={L(liste.eintraege)} oeffnen={(z, x) => hin(z, x, wo("themen", g.regel, i))} />, meldung)}{themenOffen.map((g) => <li key={g.regel} className="zn-gruppe" data-thema={g.regel} data-ungelesen=""><b>–</b><span>{tt(g.thema)}<small>{tt(NICHT)}</small></span></li>)}</ul></Zu> : null;
  const lohnZu = lohn && !lohn.eigen ? <Zu data-anker="zn.lohn" bild="wallet" titel={tt("Lohn")} zahl={lohn.punkte ? zahl(lohn.punkte, "Punkt", "Punkte") : ""}>{lohnInhalt}</Zu> : null;
  const entscheidungenZu = entscheidungen ? <details className="zn-mehr zn-zu" data-anker="zn.entscheidungen" onToggle={(e) => { if (e.currentTarget.open) setEntAuf(true); }}><Kopf bild="waage" titel={tt("Entscheidungen")} zahl={entscheidungen.offen ? `${entscheidungen.offen} ${tt("noch offen")}` : ""} /><div>{entAuf ? entscheidungen.zeigen() : null}</div></details> : null;
  const weiteresZu = weiteres ? <details className="zn-mehr zn-zu" data-anker="zn.weiteres" onToggle={(e) => { if (e.currentTarget.open) setMehrOffen(true); }}><Kopf bild="cockpit" titel={tt("Alle Funktionen und Abläufe")} /><div>{mehrOffen ? weiteres() : null}</div></details> : null;
  const seiteZu = (
      <Zu data-anker="zn.seite" bild="info" titel={tt("Mehr zu dieser Seite")} zahl={!liste ? "" : laedt.length ? tt("wird geladen …") : fehlt.length ? fehltWort() : von ? tt("ältere Lesung") : ""}>
        {liste && liste.hinweis ? <Hinweis data-anker="zn.vertretung">{tt(liste.hinweis)}</Hinweis> : null}
        {liste && liste.verdeckt ? <Hinweis data-anker="zn.verdeckt">{tt(liste.verdeckt)}</Hinweis> : null}
        {liste && liste.zuwachs ? <Hinweis role="status" data-anker="zn.zuwachs">{tt(liste.zuwachs.text)}</Hinweis> : null}
        {von ? <Hinweis data-anker="zn.alt">{tt("Letzte Lesung")}: {von} {tt("Uhr")}</Hinweis> : <ZnZeit stand={mitUhr(liste && liste.stand)} />}
        <ZnUngelesen nichtGelesen={fehlt} laedt={laedt} />
      </Zu>
  );
  return (
    <div ref={wurzel} className="zn-wurzel">
    {einzeln ? <div data-anker={einzeln.art === "dossier" ? "zn.dossier" : "zn.ablauf"}>{(einzeln.art === "dossier" ? dossier.zeigen : einzeln.art === "lohn" ? (_, zu) => (lohnMonat ? <lohnMonat.Blatt z={lohnMonat.z} profil={lohnMonat.profil} onZurueck={zu} /> : null) : ablauf)(einzeln.id, () => setEinzeln(null))}</div> : null}
    <Zn data-schirm="mein" data-anker="mein-zwilling-neu" data-ruhe={ruhe ? (alle ? "alle" : "") : undefined} hidden={!!einzeln}>
      {lohn && lohn.eigen ? <ZnAbschnitt data-anker="zn.lohn" titel={tt("Lohn")}>{lohnInhalt}</ZnAbschnitt> : null}
      {lohnMonat ? <lohnMonat.Karte z={lohnMonat.z} onOeffnen={() => hinein("lohn", "monat", null)} /> : null}
      {vorne ? <>{vorne}{unklar && unklar.zeilen.length ? <Unklar unklar={unklar} meldung={meldung} laeuft={laeuft} onKlaeren={onKlaeren} onZiel={hin} /> : null}</> : <div className="zn-abschnitt zn-tafel" data-anker="zn.jetzt">
        <header className="zn-tafel-kopf"><ZnTitel>{tt("Was jetzt bei dir liegt")}</ZnTitel>{satzDa ? <p className="zn-tafel-satz" data-anker="zn.satz">{einfachSatz(bestand, { ...mitlesenStand(karten, ganz), weitereDaneben: true })}</p> : null}{bestand && ((bestand.offen && faelleDa) || bestand.weitere) ? <p className="zn-tafel-zahl">{bestand.offen && faelleDa && !(satzDa && !bestand.faelle) ? <span>{bestand.faelle ? ((satzDa ? nurFaelle(bestand.faelle) : zeilenFaelle(bestand.offen, bestand.faelle, bestand.rot)) + spaeterFaelle(bestand.spaeter)).split(/(, \d+ [^·]+|\d+)/).map((x, i) => (i % 2 === 0 ? x : x[0] === "," ? <span key={i} data-ton="rot">{x}</span> : <b key={i}>{x}</b>)) : <><b>{bestand.offen}</b> {tt("offen")}</>}</span> : null}{bestand.weitere ? <span data-punkt={satzDa && bestand.offen && faelleDa && bestand.faelle ? "" : undefined}><b>{bestand.weitere}</b> {tt(bestand.weitere === 1 ? "weiterer Punkt" : "weitere Punkte")}</span> : null}{bestand.rot && !bestand.faelle && !satzDa ? <span data-ton="rot"><b>{bestand.rot}</b> {tt("dringend")}</span> : null}</p> : !bestand && eintraege.length ? <p className="zn-tafel-zahl" role="status">{tt("wird gelesen …")}</p> : null}</header>
        <div ref={rolle} className="zn-rolle" role="region" tabIndex={0} aria-label={tt("Was jetzt bei dir liegt")}>
        {unklar && (unklar.zeilen.length || hier(meldung, "unklar")) ? <Unklar unklar={unklar} meldung={meldung} laeuft={laeuft} onKlaeren={onKlaeren} onZiel={hin} /> : null}
        {!unklar && hier(meldung, "unklar") ? <Antwort meldung={meldung} /> : null}
        {offen ? <><Situation lage={lage} stufe={stufe} waehlen={waehlen} /><Alle lage={lage} karten={karten} stufe={lage.stufen.some((x) => x.id === stufe) ? stufe : null} oeffnen={oeffnen} meldung={meldung} zu={() => { setAlle(false); setStufe(null); }} /></> : !liste ? <Laedt /> : wartet ? <Hinweis role="status" data-anker="zn.wartet">{tt("Deine Fälle werden geladen …")}</Hinweis> : ruhe && !zeig.length && sicht.length && !liste.vorlaeufig ? (nurMit && zwillingEinsAn() && bestand ? null : <Hinweis data-anker="zn.nichts">{tt("Dir selbst ist nichts zugeteilt.")}</Hinweis>) : ruhe && !alle && zeig.some((e) => e.beiAnderen) ? <RuheVorn eintraege={zeig} oeffnen={oeffnen} meldung={meldung} gesagt={nurMit && zwillingEinsAn() && !!bestand} /> : eintraege.length ? <Jetzt eintraege={zeig} oeffnen={oeffnen} meldung={meldung} erst={!!liste.vorlaeufig} zwischen={eiligVorn ? <div data-andere={eilig.length}><p className="zn-zwischen">{tt("Eilig bei anderen")}</p>{eiligListe}</div> : null} />
          : <Hinweis data-anker="zn.nichts">{tt(laedt.length > 0 ? "Bisher liegt nichts bei dir. Weitere Fälle werden noch gelesen …" : nicht.length ? "Nichts offen, soweit gelesen." : unklar && unklar.zeilen.length ? "Sonst liegt gerade nichts bei dir." : "Gerade liegt nichts bei dir.")}</Hinweis>}
        {!offen && laedt.length > 0 && zeig.length > 0 && zeig.length < (ruhe ? VORN_RUHE : VORN) ? <ul className="zn-liste" aria-hidden="true" data-anker="zn.platz">{Array.from({ length: (ruhe ? VORN_RUHE : VORN) - zeig.length }, (_, i) => <li key={i} className="zn-zeile zn-platz" />)}</ul> : null}
        {eilig.length && !ruhe && !eiligVorn && !offen ? <div data-andere={eilig.length}><p className="zn-zwischen">{tt("Eilig bei anderen")}</p>{eiligListe}</div> : null}
        {!offen && !wartet && karten.length > zeig.length ? <ZnKnopf data-geste="zn-alle" onClick={() => setAlle(true)}>{tt("Alle zeigen")}{ganz && !(satzDa && bestand && bestand.offen !== karten.length) ? ` (${karten.length})` : ""}</ZnKnopf> : null}
        </div>
        {!alle && !wartet && liste ? <ZnNeue neue={liste.neue} zeigen={liste.neueZeigen} /> : null}
      </div>}
      <Geloest />
      {angekuendigt}
      {vorne && eilig.length && !eiligVorn ? <ZnAbschnitt titel={tt("Eilig bei anderen")} data-andere={eilig.length}>{eiligListe}</ZnAbschnitt> : null}
      <div className="zn-fach">
      {ruhe ? <>{vorschlaegeZu}{getanZu}
        {eilig.length ? <Zu data-anker="zn.eilig" data-andere={eilig.length} bild="alert" titel={tt("Eilig bei anderen")} zahl={zahl(eilig.length, "Fall", "Fälle")}>{eiligListe}</Zu> : null}
        <WilyZeile kachel seite="mein" vorn={zeig[0] || null} />
        <Zu data-anker="zn.mehr" bild="liste" titel={tt("Mehr")} zahl={laedt.length ? "" : fehlt.length ? fehltWort() : ""}><div className="zn-fach">{sicht.length ? <Zu data-anker="zn.sicht" bild="users" titel={tt("Nur zum Mitlesen")} zahl={ganz ? zahl(sicht.length, "Fall", "Fälle") : ""}><Hinweis>{tt("Zuständig sind andere.")}</Hinweis><ul className="zn-liste">{mitAntwort("sicht", sicht, (e, i) => <ZnEintrag key={e.id} eintrag={e} oeffnen={(z, x) => oeffnen(z, x, wo("sicht", e.id, i))} />, meldung)}</ul></Zu> : null}{danachZu}{dringlichkeitZu}{themenZu}{lohnZu}{entscheidungenZu}{weiteresZu}{seiteZu}</div></Zu></>
        : <>{getanZu}{danachZu}{vorschlaegeZu}<WilyZeile kachel seite="mein" vorn={zeig[0] || null} />{dringlichkeitZu}{themenZu}{lohnZu}{entscheidungenZu}{weiteresZu}{seiteZu}</>}
      </div>
    </Zn>
    </div>
  );
}

/** La carte dans la Lage : ce que le Zwilling a fait aujourd'hui, le nombre d'ordres qui attendent, et la porte de la page. */
export function MeinZwillingKarte({ vorschlaege, getan, weil = null, jeProfil = false, leitung = false, laeuft = false, meldung = null, onRueck, nennen = null, onSeite }) {
  const mein = vorschlaege ? vorschlaege.gruppen.filter((g) => g.meins) : [], n = (st) => mein.filter((g) => st.includes(g.status)).reduce((x, g) => x + g.anzahl, 0), ja = n(["wartet_ja"]), rest = n(["vorschlag"]), ab = vorschlaege && vorschlaege.mindestens ? `${tt("mindestens")} ` : "";
  return (
    <Zn data-schirm="mein-karte" data-anker="mein-zwilling-karte">
      <ZnAbschnitt data-anker="zn.getan" titel={tt("Was der Zwilling heute getan hat")} neben={tt(jeProfil && !leitung ? "für dich" : "im ganzen Büro")}>
        {getan === undefined ? <Laedt /> : getan === null ? <Fehlt weil={weil && weil.getan} /> : <Getan getan={getan} laeuft={laeuft} meldung={meldung} onRueck={onRueck} nennen={nennen} />}
        {getan ? null : hier(meldung, "getan") ? <Antwort meldung={meldung} /> : null}
        {vorschlaege === null && getan !== null ? <Fehlt weil={weil && weil.auftraege} /> : null}
        {ja || rest ? <Hinweis data-anker="zn.karte.offen">{[ja ? `${ab}${ja} ${tt(ja === 1 ? "Auftrag wartet auf ein Ja" : "Aufträge warten auf ein Ja")}` : "", rest ? `${ab}${rest} ${tt(rest === 1 ? "Vorschlag ist noch offen" : "Vorschläge sind noch offen")}` : ""].filter(Boolean).join(" · ")}</Hinweis> : null}
        <ZnKnopf data-geste="zn-seite" onClick={(e) => obenDanach(e.currentTarget, onSeite)}>{tt("Mein Zwilling öffnen")}</ZnKnopf>
      </ZnAbschnitt>
    </Zn>
  );
}
