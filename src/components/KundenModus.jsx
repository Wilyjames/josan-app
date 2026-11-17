// ============================================================
//  L5 · 01.10.2026 — LE MODE CLIENT : le téléphone du Sakra dans la main du
//  Bauüberwacher. Concept LN digital (v1) §3.5, §6.2, §6.3, §8 ; Wortlaut 260
//  et 263 ④ ; décisions 23 et 31.
//
//  CE QUE CET ÉCRAN EST. Un VOILE qui prend tout l'écran, posé directement
//  sous <body> (portail) : un voile `position: fixed` posé plus bas dans
//  l'arbre se ferait recadrer par le premier ancêtre qui porte un `transform`
//  (n°301), et le menu ou la cloche resteraient visibles sur un bord. Tant
//  qu'il est ouvert, l'hôte ne rend rien d'autre du document, le bouton
//  « retour » du navigateur est retenu, et un rechargement retombe sur le
//  verrou (`KundenModusSperre`, à monter par l'hôte à la racine).
//
//  CE QUE LE CLIENT PEUT FAIRE, ET RIEN D'AUTRE (§3.5, les cinq étapes) :
//   1. VOIR le document : chantier, période, version, et le PDF entier, page
//      par page, qu'il peut agrandir ;
//   2. S'IDENTIFIER : son nom, en Blockschrift (décision 31 : une consigne
//      écrite à côté du champ, jamais un refus de la machine), et les champs
//      que le MODÈLE demande (l'organisation sur InfraGO) ;
//   3. DÉCIDER : « Unterschreiben », « Korrektur anfordern » ou « Auf Papier
//      unterschreiben » — le papier n'est pas un refus de la prestation ;
//   4. TRACER : il dessine, efface, puis CONFIRME la signature de cette
//      version ;
//   5. RECEVOIR CONFIRMATION : son nom, la zone, l'heure enregistrée — et, si
//      le réseau manquait, « lokal erfasst — nicht bestätigt » (§8, doctrine B).
//
//  CE QU'IL NE PEUT PAS FAIRE. Ouvrir un autre document, une autre zone, un
//  menu, la cloche ; quitter le mode. La sortie appartient au Sakra et se
//  paie par son mot de passe, ou par la déconnexion (qui rend l'écran de
//  connexion, jamais son profil).
//
//  UN BANC N'EST PAS UN NAVIGATEUR : ce que ce fichier promet à l'écran (le
//  voile couvre tout, le retour est retenu, le pad se dessine au doigt) se
//  prouve par une recette sur staging, pas par le banc de rendu.
// ============================================================
import { klartextBreit } from "../lib/klartextBreit.js"; import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt as ttGeraet, ttFor } from "../i18n.js";
import { clean } from "../lib/format.js";
import { feldText, ZU_ERGAENZEN_TEXT, DOKUMENT_REFUS } from "../lib/dokument/objekt.js";
import { unterschriftZeile } from "../lib/dokument/pdf.js";
import { KORREKTUR_ANFRAGE_ART, KORREKTUR_ANFRAGE_LABEL } from "../lib/dokument/vertrauen.js";
import {
  KUNDE_ENTSCHEIDUNG, KUNDEN_ANGABE_LABEL, KUNDENMODUS_AUSGANG,
  ereignisKennungNeu, kundenModusVergessen, geraetHinweis, ausgangRefus,
} from "../lib/dokument/kundenmodus.js";
import { GERAET_DES_SAKRA } from "../lib/dokument/unterschrift.js";
// 02.10.2026 — la signature se pose SUR la feuille, à la place de la case :
// le composant commun, et la table des cases (sans dépendance, voir son en-tête).
import VorlageUnterschrift from "./VorlageUnterschrift.jsx";
// 08.10.2026 · Wortlaut 475 : le client lit la feuille en entier, en grand,
// avant de signer ; le même lecteur que la Mappe de la Sakra et la Dispo.
import DokumentLeser from "./DokumentLeser.jsx";
import { unterschriftFeld, feldSeitenIndex } from "../lib/dokument/original/unterschriftFelder.js";

// ============================================================
//  07.10.2026 · CLAUSE 393 — LE CLIENT LIT L'ALLEMAND, D'OFFICE.
//
//  Décision de Proprietaire (« Allemand d'office ») : le Bauüberwacher tient le
//  téléphone d'une Sakra qui peut travailler en turc ou en polonais ; ce
//  qu'il signe est un document allemand, et l'écran qu'il lit doit l'être
//  aussi. Tout ce que le CLIENT voit passe donc par `tt`, qui rend
//  l'allemand quelle que soit la langue du téléphone.
//  CE QUI RESTE DANS LA LANGUE DE LA SAKRA : la sortie (`KundenModusAusgang`)
//  et le verrou (`KundenModusSperre`), qui sont SES gestes et lui demandent
//  SON mot de passe ; ils passent par `ttGeraet`.
// ============================================================
export const KUNDEN_SPRACHE = "de";
const tt = (s) => ttFor(KUNDEN_SPRACHE, s);

/** Décision 31 — la consigne de la Blockschrift, mot pour mot celle que la
 *  fenêtre 4 pose à côté du champ de DokumentAnsicht. Elle dit aussi qu'elle
 *  n'est pas vérifiée : aucune porte ne juge la casse. */
export const BLOCKSCHRIFT_HINWEIS =
  "Bitte in Blockschrift schreiben, so verlangt es der Vordruck des Auftraggebers. Die App prüft die Schreibweise nicht.";

/** Le voile se pose sous <body> quand il y a un DOM ; sans DOM (banc de
 *  rendu), il se rend sur place — le banc lit le même arbre. */
function Voile({ children }) {
  const node = (
    <div className="kmo-voile" role="dialog" aria-modal="true" data-anker="kundenmodus"
      aria-label={tt("Kundenmodus")}>
      {children}
    </div>
  );
  return typeof document !== "undefined" && document.body ? createPortal(node, document.body) : node;
}

/** La mention de l'appareil, traduite : « auf dem Gerät des Sakra » + le nom,
 *  qui ne se traduit pas (même règle que DokumentAnsicht). */
const geraetText = (g) => (String(g || "").startsWith(GERAET_DES_SAKRA)
  ? tt(GERAET_DES_SAKRA) + String(g).slice(GERAET_DES_SAKRA.length) : String(g || ""));

/**
 *  LA SORTIE DU MODE. Montée par le mode lui-même (« Gerät an den Sakra
 *  zurückgeben ») et par `KundenModusSperre` après un rechargement.
 *    gastgeber        le nom du Sakra qui a ouvert le mode (affiché)
 *    gastgeberPruefen (passwort) → { ok } | { refus } — la réauthentification
 *    onAbmelden       la déconnexion de l'hôte ; sa sortie de secours
 *    onVerlassen      appelé quand le Sakra a prouvé qu'il est là
 *    onZurueck        revenir au client sans rien changer (absent après un
 *                     rechargement : il n'y a plus de client à qui revenir)
 */
export function KundenModusAusgang({ gastgeber = "", gastgeberPruefen = null, onAbmelden = null, onVerlassen = null, onZurueck = null }) {
  const [pw, setPw] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const pruefen = async () => {
    if (laeuft) return;
    if (!clean(pw)) { setFehler(ausgangRefus("gastgeber_ohne_passwort").text); return; }
    if (typeof gastgeberPruefen !== "function") { setFehler(ausgangRefus("gastgeber_ohne_anmeldung").text); return; }
    setLaeuft(true); setFehler("");
    try {
      const r = await gastgeberPruefen(pw);
      if (r && r.ok) {
        setPw("");
        kundenModusVergessen();
        if (typeof onVerlassen === "function") onVerlassen(KUNDENMODUS_AUSGANG.PASSWORT);
        return;
      }
      setFehler(r && r.refus ? r.refus.text : ausgangRefus("gastgeber_nicht_bestaetigt").text);
    } catch { setFehler(ausgangRefus("gastgeber_ohne_netz").text); } finally { setLaeuft(false); setPw(""); }   // mod-components 4 (= REV-COMPONENTS 1) : la porte se charge à la demande (import) — hors ligne elle rejette, et le refus se dit au lieu de se taire
  };
  const abmelden = () => {
    // Le verrou part AVANT la déconnexion : après elle, l'écran de connexion
    // prend la main, et le prochain qui se connecte n'a pas à prouver une
    // seconde fois qu'il est là.
    kundenModusVergessen();
    if (typeof onAbmelden === "function") onAbmelden(KUNDENMODUS_AUSGANG.ABMELDEN);
  };
  return (
    <section className="kmo-block kmo-ausgang" data-anker="kundenmodus.ausgang">
      <h3>{ttGeraet("Kundenmodus beenden")}</h3>
      <p className="kmo-hinweis">
        {ttGeraet("Nur der Sakra, der den Kundenmodus geöffnet hat, kann ihn beenden.")}
        {clean(gastgeber) ? ` · ${clean(gastgeber)}` : ""}
      </p>
      <label className="kmo-feld">
        <span>{ttGeraet("Passwort des Sakra")}</span>
        <input className="inp" type="password" autoComplete="current-password" value={pw}
          aria-label={ttGeraet("Passwort des Sakra")} data-anker="kundenmodus.passwort"
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") pruefen(); }} />
      </label>
      {fehler && <p className="kmo-fehler" role="alert" data-anker="kundenmodus.ausgang-fehler">{ttGeraet(fehler)}</p>}
      <div className="kmo-akt">
        <button type="button" className="btn-prim" disabled={laeuft || !clean(pw)}
          title={laeuft ? ttGeraet("Wird geprüft …") : !clean(pw) ? ttGeraet("Zuerst das Passwort des Sakra eintragen.") : ttGeraet("Das Passwort prüfen und das Gerät an den Sakra zurückgeben.")}
          data-anker="kundenmodus.entsperren" onClick={pruefen}>{ttGeraet("Entsperren")}</button>
        {typeof onAbmelden === "function" &&
          <button type="button" className="btn-ghost" disabled={laeuft}
            title={laeuft ? ttGeraet("Wird geprüft …") : ttGeraet("Ohne Passwort: abmelden. Die App zeigt danach die Anmeldung, nicht das Profil des Sakra.")}
            data-anker="kundenmodus.abmelden" onClick={abmelden}>{ttGeraet("Abmelden")}</button>}
        {typeof onZurueck === "function" &&
          <button type="button" className="btn-ghost" disabled={laeuft}
            title={laeuft ? ttGeraet("Wird geprüft …") : undefined}
            data-anker="kundenmodus.zurueck-zum-kunden" onClick={onZurueck}>{ttGeraet("Zurück zum Kunden")}</button>}
      </div>
    </section>
  );
}

/**
 *  LE VERROU APRÈS UN RECHARGEMENT. L'hôte le monte à la racine de l'app
 *  quand `kundenModusGemerkt()` rend un verrou : le téléphone retombe ici, et
 *  non sur le profil du Sakra. Seule la sortie protégée le lève.
 */
export function KundenModusSperre({ gemerkt = null, gastgeberPruefen = null, onAbmelden = null, onVerlassen = null }) {
  if (!gemerkt) return null;
  return (
    <Voile>
      <div className="kmo-rahmen" data-anker="kundenmodus.sperre">
        <header className="kmo-kopf">
          <strong>{ttGeraet("Kundenmodus")}</strong>
          <span className="wchip amber">{ttGeraet("gesperrt")}</span>
        </header>
        <p className="kmo-hinweis">{ttGeraet("Auf diesem Gerät war der Kundenmodus offen. Die App bleibt gesperrt, bis der Sakra sich bestätigt.")}</p>
        <KundenModusAusgang gastgeber={gemerkt.gastgeber || ""} gastgeberPruefen={gastgeberPruefen}
          onAbmelden={onAbmelden} onVerlassen={onVerlassen} />
      </div>
    </Voile>
  );
}

/**
 *  LE MODE.
 *    sitzung          `kundenModusSitzung` : document, zone, hôte — figés
 *    dokument         la version présentée (pour le résumé et le titre)
 *    zone             la zone du client, telle que `kundenModusPruefen` l'a rendue
 *    felder           les champs que le modèle demande en plus du nom (`[]` ou liste)
 *    onAnsehen        () → { seiten } | { refus } — le PDF de CETTE version
 *    onUnterschreiben ({ bild, kundenName, angaben, ereignisId, zeit }) → résultat de la porte
 *    onKorrektur      ({ art, grund, von }) → résultat de la porte
 *    gastgeberPruefen, onAbmelden, onVerlassen — la sortie, voir plus haut
 */
export default function KundenModus({
  sitzung = null, dokument = null, zone = null, felder = [],
  onAnsehen = null, onUnterschreiben = null, onKorrektur = null,
  gastgeberPruefen = null, onAbmelden = null, onVerlassen = null,
}) {
  const [schritt, setSchritt] = useState("ansehen");
  const [seiten, setSeiten] = useState(null);       // null = pas encore demandé
  // 08.10.2026 · Wortlaut 475 — la pièce elle-même, pour que le lecteur la
  // repeigne nette à l'échelle où il la montre ; et le lecteur ouvert ou non.
  const [datei, setDatei] = useState(null);
  const [lesen, setLesen] = useState(false);
  // Où aller quand le lecteur se ferme sur le pad : le nom s'il manque, sinon
  // le pad. Les deux vivent plus bas dans le voile.
  const springen = useRef(null);
  const nameRef = useRef(null);
  const padRef = useRef(null);
  const [name, setName] = useState("");
  const [angaben, setAngaben] = useState({});
  const [bild, setBild] = useState(null);
  // L'identifiant et l'heure du geste sont tirés UNE fois par trait, au
  // premier « bestätigen », et gardés tant que ce trait n'est pas enregistré :
  // un nouvel essai renvoie les MÊMES, la porte rend le même événement.
  const geste = useRef(null);
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const [ergebnis, setErgebnis] = useState(null);
  const [ausgang, setAusgang] = useState(false);
  const [netz, setNetz] = useState(() => (typeof navigator !== "undefined" && navigator ? navigator.onLine !== false : true));

  // LE RETOUR DU NAVIGATEUR EST RETENU. L'app ne route pas par l'historique :
  // une entrée neuve, reposée à chaque « retour », n'emporte donc rien d'autre.
  useEffect(() => {
    if (typeof window === "undefined" || !window.history || typeof window.history.pushState !== "function") return undefined;
    const halte = () => { try { window.history.pushState({ kundenmodus: true }, ""); } catch { /* historique refusé */ } };
    halte();
    window.addEventListener("popstate", halte);
    return () => window.removeEventListener("popstate", halte);
  }, []);
  // §8 — « le défaut de réseau est visible avant le geste ».
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const an = () => setNetz(true);
    const aus = () => setNetz(false);
    window.addEventListener("online", an);
    window.addEventListener("offline", aus);
    return () => { window.removeEventListener("online", an); window.removeEventListener("offline", aus); };
  }, []);
  // Wortlaut 475 — le lecteur fermé sur « Hier unterschreiben » mène au pad,
  // ou au nom quand il manque encore (la confirmation l'exige).
  useEffect(() => {
    const wohin = springen.current;
    if (!wohin || lesen) return;
    springen.current = null;
    const ziel = wohin === "name" ? nameRef.current : padRef.current;
    if (ziel && typeof ziel.scrollIntoView === "function") ziel.scrollIntoView({ block: "center" });
    if (wohin === "name" && ziel && typeof ziel.focus === "function") ziel.focus();
  }, [lesen, schritt]);

  if (!sitzung || !dokument || !zone) return null;
  const nameDa = !!clean(name);
  const version = dokument.version;
  const zoneLabel = clean(zone.label) || clean(zone.id);
  // 02.10.2026 — LA CASE DE CE SIGNATAIRE SUR LA FEUILLE, et la feuille où
  // la montrer. La table est celle que le PDF lit. Sans case connue (un modèle
  // dont les emplacements ne sont pas encore relevés), `VorlageUnterschrift`
  // rend le pad seul : rien ne régresse.
  const feld = unterschriftFeld(dokument.vorlage, zone.id);
  // La page qui PORTE la case : la Baustellenkontrolle signe sur sa page 2.
  const seite = Array.isArray(seiten) && seiten.length ? (seiten[feldSeitenIndex(feld)] || null) : null;

  const ansehen = async ({ oeffnen = false } = {}) => {
    if (laeuft || typeof onAnsehen !== "function") return;
    setLaeuft(true); setFehler("");
    try {
      const r = await onAnsehen();
      if (r && r.refus) { setFehler(r.refus.text); return; }
      // `null` reste « pas encore demandé » ; une réponse sans pages se dit.
      setSeiten(r && Array.isArray(r.seiten) ? r.seiten : []);
      setDatei(r && r.datei ? r.datei : null);
      // Wortlaut 475 : « Alle Seiten ansehen » ouvre la feuille en grand.
      if (oeffnen) setLesen(true);
    } catch (e) {
      setFehler(klartextBreit(String((e && e.message) || e)));
    } finally { setLaeuft(false); }
  };

  const neuerStrich = (b) => {
    setBild(b);
    // Un trait effacé ou redessiné est un AUTRE geste : identifiant neuf.
    geste.current = null;
  };

  const bestaetigen = async () => {
    if (laeuft || !bild || !nameDa || typeof onUnterschreiben !== "function") return;
    if (!geste.current) geste.current = { ereignisId: ereignisKennungNeu(), zeit: new Date().toISOString() };
    setLaeuft(true); setFehler("");
    try {
      const r = await onUnterschreiben({
        bild, kundenName: clean(name), angaben: felderWerte(felder, angaben),
        ereignisId: geste.current.ereignisId, zeit: geste.current.zeit,
      });
      if (!r || r.refus) {
        // Le trait RESTE : « le trait reste récupérable si l'enregistrement
        // échoue » (§3.5). Rien n'est effacé, l'identifiant non plus.
        setFehler(r && r.refus ? r.refus.text : DOKUMENT_REFUS.ohne_strich);
        return;
      }
      const u = (r.dokument && Array.isArray(r.dokument.unterschriften)
        ? r.dokument.unterschriften.find((x) => x.zone === sitzung.zone) : null) || r.unterschrift || null;
      setErgebnis({
        art: KUNDE_ENTSCHEIDUNG.UNTERSCHREIBEN,
        name: u ? u.name : clean(name), zeit: u ? u.zeit : geste.current.zeit,
        geraet: u ? u.geraet : geraetHinweis(sitzung),
        // `false` seul vaut « parti » ; `true` attend, `null` n'a pas été
        // mesuré — et un inconnu ne se montre pas comme une confirmation.
        bestaetigt: r.ausstehend === false, wiederholung: r.wiederholung === true,
      });
      setSchritt("fertig");
    } catch (e) {
      // Une porte qui JETTE (stockage refusé, binaire hors ligne) : le trait
      // reste, et le message de la panne se montre tel quel.
      setFehler(klartextBreit(String((e && e.message) || e)));
    } finally { setLaeuft(false); }
  };

  const anfrage = async (art) => {
    if (laeuft || !nameDa || typeof onKorrektur !== "function") return;
    const text = clean(grund) || (art === KORREKTUR_ANFRAGE_ART.PAPIER ? KORREKTUR_ANFRAGE_LABEL[art] : "");
    if (!text) { setFehler(DOKUMENT_REFUS.ohne_genannten_mangel); return; }
    setLaeuft(true); setFehler("");
    try {
      const r = await onKorrektur({ art, grund: text, von: clean(name) });
      if (!r || r.refus) { setFehler(r && r.refus ? r.refus.text : DOKUMENT_REFUS.ohne_person); return; }
      setErgebnis({ art: art === KORREKTUR_ANFRAGE_ART.PAPIER ? KUNDE_ENTSCHEIDUNG.PAPIER : KUNDE_ENTSCHEIDUNG.KORREKTUR, name: clean(name) });
      setSchritt("fertig");
    } catch (e) {
      // BUGS-947 · S009-1 — CETTE PORTE-CI N'AVAIT PAS DE FILET, SA VOISINE
      // OUI. `bestaetigen`, juste au-dessus, attrape la panne et la montre
      // telle quelle ; `anfrage` n'avait qu'un `finally`. Une porte qui JETTE
      // (stockage refusé, hors ligne, serveur muet) laissait donc le client
      // devant un écran qui rend la main SANS un mot : le rejet partait en
      // « unhandled rejection », la demande de correction n'était jamais
      // envoyée, et personne ne le savait. Même règle, même lieu que sa
      // voisine — une panne se dit, elle ne se perd pas.
      setFehler(klartextBreit(String((e && e.message) || e)));
    } finally { setLaeuft(false); }
  };

  if (ausgang) {
    return (
      <Voile>
        <div className="kmo-rahmen">
          <KundenModusAusgang gastgeber={sitzung.gastgeber} gastgeberPruefen={gastgeberPruefen}
            onAbmelden={onAbmelden} onVerlassen={onVerlassen}
            onZurueck={schritt === "fertig" ? null : () => setAusgang(false)} />
        </div>
      </Voile>
    );
  }

  return (
    <Voile>
      <div className="kmo-rahmen" lang={KUNDEN_SPRACHE} data-dokument={sitzung.dokumentId}>
        <header className="kmo-kopf" data-anker="kundenmodus.kopf">
          <strong>{tt("Kundenmodus")}</strong>
          <span className="kmo-geraet">{geraetText(geraetHinweis(sitzung))}</span>
          <button type="button" className="btn-ghost kmo-sakra" data-anker="kundenmodus.an-sakra"
            title={tt("Das Gerät an den Sakra zurückgeben. Er bestätigt sich mit seinem Passwort.")}
            onClick={() => setAusgang(true)}>{tt("Gerät an den Sakra zurückgeben")}</button>
        </header>
        {!netz &&
          <p className="kmo-netz" role="status" data-anker="kundenmodus.ohne-netz">
            {tt("Kein Netz: die Unterschrift wird auf dem Gerät erfasst und gesendet, sobald Netz da ist. Bis dahin ist sie nicht bestätigt.")}
          </p>}

        {/* 1 — VOIR. Toujours là, à chaque étape : le client relit quand il veut. */}
        <section className="kmo-block" data-anker="kundenmodus.dokument">
          <h3>{tt("Das Dokument")}</h3>
          <dl className="kmo-daten">
            <dt>{tt("Baustelle")}</dt><dd>{feldWert(dokument, "baustelle")}</dd>
            <dt>{tt("Zeitraum")}</dt><dd>{feldWert(dokument, "zeitraum")}</dd>
            <dt>{tt("Version")}</dt><dd>{version}</dd>
            <dt>{tt("Ihre Zone")}</dt><dd>{tt(zoneLabel)}</dd>
          </dl>
          {seiten === null
            ? <button type="button" className="btn-ghost" disabled={laeuft || typeof onAnsehen !== "function"}
              title={typeof onAnsehen !== "function" ? tt("Für dieses Dokument ist keine Ansicht angeschlossen.") : tt("Alle Seiten des PDF ansehen.")}
              data-anker="kundenmodus.ansehen" onClick={() => ansehen({ oeffnen: true })}>{tt("Alle Seiten ansehen")}</button>
            : <div className="kmo-seiten" data-anker="kundenmodus.seiten">
              {/* 08.10.2026 · Wortlaut 475 — « Vergrößern » ouvre le lecteur
                  plein écran : la feuille pinçable, nette, page par page, la
                  zone dessinée dessus. Il passait l'image à 200 % dans un
                  bandeau défilant, floue et sans la zone. */}
              <button type="button" className="btn-prim kmo-lesen" data-anker="kundenmodus.zoom"
                disabled={seiten.length === 0}
                title={seiten.length === 0 ? tt("Das PDF hat keine Seite geliefert.") : tt("Das Dokument in voller Größe lesen.")}
                onClick={() => setLesen(true)}>{tt("Vergrößern")}</button>
              {seiten.length === 0 && <p className="kmo-hinweis">{tt("Das PDF hat keine Seite geliefert.")}</p>}
              {seiten.map((s) => (
                <img key={s.nr} src={s.bild} alt={`${tt("Seite")} ${s.nr}`} className="kmo-seite" />
              ))}
            </div>}
        </section>

        {schritt !== "fertig" &&
          <section className="kmo-block" data-anker="kundenmodus.name">
            {/* 2 — S'IDENTIFIER. */}
            <h3>{tt("Ihr Name")}</h3>
            <label className="kmo-feld">
              <span>{tt("Name des Unterzeichners beim Kunden")}</span>
              <input ref={nameRef} className="inp" value={name} autoCapitalize="characters" autoComplete="off"
                aria-label={tt("Name des Unterzeichners beim Kunden")} data-anker="kundenmodus.kundenname"
                onChange={(e) => setName(e.target.value)} />
              {/* Décision 31 : une consigne à l'humain, jamais un refus. La
                  MÊME phrase que DokumentAnsicht (fenêtre 4) : une consigne,
                  un texte, six langues tenues une fois. */}
              <small className="kmo-hinweis" data-anker="kundenmodus.blockschrift-hinweis">{tt(BLOCKSCHRIFT_HINWEIS)}</small>
            </label>
            {(Array.isArray(felder) ? felder : []).map((f) => (
              <label className="kmo-feld" key={f}>
                <span>{tt(KUNDEN_ANGABE_LABEL[f] || f)}</span>
                <input className="inp" value={angaben[f] || ""} autoComplete="off"
                  aria-label={tt(KUNDEN_ANGABE_LABEL[f] || f)} data-anker="kundenmodus.angabe" data-feld={f}
                  onChange={(e) => { const v = e.target.value; setAngaben((a) => ({ ...a, [f]: v })); }} />
              </label>
            ))}
            <p className="kmo-hinweis">{tt("Der Name wird so gespeichert, wie Sie ihn eintragen. Er ist keine Anmeldung.")}</p>
          </section>}

        {schritt === "ansehen" &&
          <section className="kmo-block" data-anker="kundenmodus.entscheidung">
            {/* 3 — DÉCIDER. Trois choix, et le papier n'est pas un refus. */}
            <div className="kmo-akt">
              <button type="button" className="btn-prim" disabled={!nameDa}
                title={!nameDa ? tt("Zuerst den Namen des Unterzeichners beim Kunden eintragen.") : tt("Im Feld unterschreiben und die Unterschrift bestätigen.")}
                data-anker="kundenmodus.unterschreiben" onClick={() => {
                  // La feuille se charge ICI : au tracé, elle doit être là pour
                  // que la case s'y voie. Déjà chargée, on ne la redemande pas.
                  setFehler(""); if (seiten === null) ansehen(); setSchritt("zeichnen"); }}>
                {tt("Unterschreiben")}</button>
              <button type="button" className="btn-ghost" disabled={!nameDa}
                title={!nameDa ? tt("Zuerst den Namen des Unterzeichners beim Kunden eintragen.") : tt("Eine Korrektur beim Leistungsnachweis-Manager anfordern.")}
                data-anker="kundenmodus.korrektur" onClick={() => { setFehler(""); setGrund(""); setSchritt("korrektur"); }}>
                {tt("Korrektur anfordern")}</button>
              <button type="button" className="btn-ghost" disabled={!nameDa}
                title={!nameDa ? tt("Zuerst den Namen des Unterzeichners beim Kunden eintragen.") : tt("Auf dem Papier unterschreiben. Das ist keine Ablehnung der Leistung.")}
                data-anker="kundenmodus.papier" onClick={() => { setFehler(""); setGrund(""); setSchritt("papier"); }}>
                {tt("Auf Papier unterschreiben")}</button>
            </div>
          </section>}

        {schritt === "zeichnen" &&
          <section className="kmo-block" data-anker="kundenmodus.pad" ref={padRef}>
            {/* 4 — TRACER, effacer, confirmer CETTE version. */}
            <h3>{tt("Ihre Unterschrift")}</h3>
            {/* Wortlaut 475 : relire la feuille entière, en grand, juste avant le trait. */}
            {Array.isArray(seiten) && seiten.length > 0 &&
              <button type="button" className="btn-ghost kmo-lesen" data-anker="kundenmodus.lesen-vor-unterschrift"
                title={tt("Das Dokument in voller Größe lesen.")}
                onClick={() => setLesen(true)}>{tt("Vor dem Unterschreiben ganz lesen")}</button>}
            {/* 02.10.2026 — Proprietaire : « le Bauüberwacher signe à l'endroit
                indiqué… sur le template », avec le pad du Übergabeprotokoll.
                La feuille porte la case mise en évidence, et le trait du pad
                s'y pose pendant qu'il signe. */}
            {seite === null && feld && laeuft &&
              <p className="kmo-hinweis" role="status">{tt("Das Formular wird geladen …")}</p>}
            <VorlageUnterschrift seite={seite} feld={feld} label={zoneLabel}
              bild={bild} onChange={neuerStrich} padHoehe={180} t={tt} />
            <div className="kmo-akt">
              <button type="button" className="btn-prim btn-prim-breit" disabled={laeuft || !bild || !nameDa}
                title={laeuft ? tt("Wird gespeichert …")
                  : !bild ? tt("Zuerst im Feld darüber unterschreiben.")
                    : !nameDa ? tt("Zuerst den Namen des Unterzeichners beim Kunden eintragen.")
                      : tt("Die Unterschrift für diese Version bestätigen.")}
                data-anker="kundenmodus.bestaetigen" onClick={bestaetigen}>
                {tt("Unterschrift bestätigen")} · {tt("Version")} {version}</button>
              <button type="button" className="btn-ghost" disabled={laeuft}
                title={laeuft ? tt("Wird gespeichert …") : undefined}
                data-anker="kundenmodus.zurueck" onClick={() => { setSchritt("ansehen"); setFehler(""); }}>{tt("Zurück")}</button>
            </div>
          </section>}

        {(schritt === "korrektur" || schritt === "papier") &&
          <section className="kmo-block" data-anker="kundenmodus.anfrage">
            <h3>{schritt === "korrektur" ? tt("Korrektur anfordern") : tt("Auf Papier unterschreiben")}</h3>
            <p className="kmo-hinweis">
              {schritt === "korrektur"
                ? tt("Bitte nennen, was nicht stimmt. Der Leistungsnachweis-Manager entscheidet über die Korrektur.")
                : tt("Kein Leistungsabbruch — nur der Weg ändert sich. Ein Grund ist freiwillig.")}
            </p>
            <textarea className="inp" rows={3} value={grund} aria-label={tt("Grund")} data-anker="kundenmodus.grund"
              onChange={(e) => setGrund(e.target.value)} />
            <div className="kmo-akt">
              <button type="button" className="btn-prim"
                disabled={laeuft || !nameDa || (schritt === "korrektur" && !clean(grund))}
                title={laeuft ? tt("Wird gespeichert …") : !nameDa ? tt("Zuerst den Namen des Unterzeichners beim Kunden eintragen.")
                  : schritt === "korrektur" && !clean(grund) ? tt("Zuerst nennen, was nicht stimmt.")
                    : tt("An den Leistungsnachweis-Manager senden.")}
                data-anker="kundenmodus.anfrage-senden"
                onClick={() => anfrage(schritt === "korrektur" ? KORREKTUR_ANFRAGE_ART.KUNDE : KORREKTUR_ANFRAGE_ART.PAPIER)}>
                {tt("Senden")}</button>
              <button type="button" className="btn-ghost" disabled={laeuft}
                title={laeuft ? tt("Wird gespeichert …") : undefined}
                data-anker="kundenmodus.anfrage-zurueck" onClick={() => { setSchritt("ansehen"); setFehler(""); }}>{tt("Zurück")}</button>
            </div>
          </section>}

        {fehler && <p className="kmo-fehler" role="alert" data-anker="kundenmodus.fehler">{tt(fehler)}</p>}

        {/* Wortlaut 475 — LE LECTEUR, par dessus le voile. Le pad s'ouvre
            depuis lui tant que le client n'a pas décidé autrement. */}
        {lesen && Array.isArray(seiten) &&
          <DokumentLeser seiten={seiten} datei={datei} feld={feld} zoneLabel={zoneLabel}
            titel="Das Dokument" t={tt} fehltText="Das PDF hat keine Seite geliefert."
            onSchliessen={() => setLesen(false)}
            onUnterschreiben={schritt === "ansehen" || schritt === "zeichnen" ? () => {
              setFehler("");
              setSchritt("zeichnen");
              springen.current = nameDa ? "pad" : "name";
            } : null} />}

        {schritt === "fertig" && ergebnis &&
          <section className="kmo-block kmo-fertig" data-anker="kundenmodus.fertig">
            {/* 5 — RECEVOIR CONFIRMATION, et ne jamais dire « bestätigt » pour
                ce que le serveur n'a pas encore vu (§8). */}
            {ergebnis.art === KUNDE_ENTSCHEIDUNG.UNTERSCHREIBEN && <>
              {ergebnis.bestaetigt
                ? <span className="wchip green" data-anker="kundenmodus.gespeichert">{tt("gespeichert")}</span>
                : <span className="wchip amber" data-anker="kundenmodus.ausstehend">{tt("lokal erfasst — nicht bestätigt")}</span>}
              <p className="kmo-quittung">
                {tt(zoneLabel)} · {unterschriftZeile({ name: ergebnis.name, zeit: ergebnis.zeit })}
                {ergebnis.geraet ? ` · ${geraetText(ergebnis.geraet)}` : ""}
              </p>
              {!ergebnis.bestaetigt &&
                <p className="kmo-hinweis">{tt("Vom Server noch nicht bestätigt: die Unterschrift liegt auf diesem Gerät und wird automatisch gesendet. Die Uhrzeit ist die Ihrer Unterschrift.")}</p>}
              {ergebnis.wiederholung &&
                <p className="kmo-hinweis">{tt("Diese Unterschrift war schon gespeichert — es entsteht keine zweite.")}</p>}
            </>}
            {ergebnis.art === KUNDE_ENTSCHEIDUNG.KORREKTUR &&
              <p className="kmo-quittung">{tt("Korrektur angefordert. Der Leistungsnachweis-Manager entscheidet.")}</p>}
            {ergebnis.art === KUNDE_ENTSCHEIDUNG.PAPIER &&
              <p className="kmo-quittung">{tt("Festgehalten: Sie unterschreiben auf Papier. Das ist keine Ablehnung der Leistung.")}</p>}
            <div className="kmo-akt">
              <button type="button" className="btn-prim" data-anker="kundenmodus.rueckgabe"
                onClick={() => setAusgang(true)}>{tt("Gerät an den Sakra zurückgeben")}</button>
            </div>
          </section>}
      </div>
    </Voile>
  );
}

/** La valeur d'un champ de tête telle que le document la porte. Une valeur
 *  absente dit « zu ergänzen », traduit ; une valeur connue (un nom de
 *  chantier) ne passe PAS par le traducteur : ce n'est pas une phrase. */
function feldWert(dokument, feld) {
  const w = feldText(dokument, feld);
  return w === ZU_ERGAENZEN_TEXT ? tt(ZU_ERGAENZEN_TEXT) : w;
}

/** Les champs déclarés, seulement ceux que le modèle demande, et sans valeur
 *  vide : `null` quand le client n'a rien écrit (la case reste papier, §4). */
function felderWerte(felder, angaben) {
  const liste = Array.isArray(felder) ? felder : [];
  const out = {};
  for (const f of liste) { const v = clean(angaben && angaben[f]); if (v) out[f] = v; }
  return Object.keys(out).length ? out : null;
}
