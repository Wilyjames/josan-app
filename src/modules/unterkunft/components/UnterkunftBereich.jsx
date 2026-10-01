// ============================================================
//  UNTERKUNFT-BEREICH — le cockpit du Konzept 07.08 (§9), quatre vues :
//    ① Übersicht   — capacité, coûts du mois, Leerstand, fristes
//    ② Unterkünfte — les maisons, Belegungen, Zahlungsstand (Wortlaut 45)
//    ③ Baustellen  — le besoin par chantier et les Zuordnungen (§5B/§6)
//    ④ Verträge    — contrats, échéancier de Zahlungen, Regeln (§5C/§5D/§17)
//  Les loyers remontent au Statistiker (sammler) — éclatés par Baustelle
//  quand des Zuordnungen existent, Leerstand toujours VISIBLE. La colonne
//  🏠 vit dans l'Einsatztabelle (App.jsx), le bloc « Meine Unterkunft »
//  chez le Mitarbeiter (sans finances).
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { unterkunftRepository, unterkunftZuordnungRepository,
  unterkunftVertragRepository, unterkunftZahlungRepository,
  unterkunftRegelnRepository, unterkunftEntscheidungRepository, UNTERKUNFT_QK } from "../repository.js";
// 01.10.2026 — `bettFuerBaustelle` remplace `maUnterkunftAm` NU : un lit
// rattaché à un AUTRE chantier n'est pas un lit ici, et cet écran le prenait
// pour tel (le dossier sortait en « Unterkunft vorhanden » sans comparaison).
import { REGELN_STANDARD, bettFuerBaustelle, kapazitaetsBilanz, unterkunftStatus } from "../logic.js";
import { niemandVorOrt } from "../../../lib/woche.js";
import { clean, gleicherName } from "../../../lib/format.js";
import { dayDate, isoDay, heuteIso } from "../../../lib/dates.js";
import { naehe, distanceKm } from "../../../lib/geo.js";
// F2 (update 13, Wortlaut 219) : la Schicht de nuit se lit dans l'horaire du
// plan, et pas ailleurs. La règle est pure, donc le banc la joue telle quelle.
import { istNachtschicht, tageZwischen } from "../entscheidung.js";
// WORTLAUT 269 — « le module unterkunft doit être également lié au
// carburant ». Les demandes de Tank sont lues par la MÊME clé que le
// Leitstand : une seule lecture, un seul cache, aucun second magasin.
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { tankProTagAusVerlauf, kmEinfachAusAnfragen } from "../tankgeld.js";
// REVUE DU 30.09 : « celui-ci habite où ? La Baustelle est où ? » La
// matrice de distances du Wochenplan le sait souvent déjà ; l'onglet
// Entscheidung ne la lisait pas, et 17 dossiers de la démo sur 21 restaient
// « Entfernung unbekannt ». Même porte de lecture que le Wochenplan.
import { distanzRepository, DISTANZ_QK } from "../../einsatzsteuerung/repository.js";
// 01.10.2026 : le rôle du jour dans la voiture — un passager ne paie pas le
// carburant de celui qui conduit (concept Unterkunft et Tankgeld, §8). La
// SOURCE est celle de la pastille F / M du Wochenplan : les Fahrgemeinschaften
// VALIDÉES, plus les propositions pour les distinguer d'un covoiturage
// confirmé. Pas de second magasin, pas de second avis.
import { fahrgemeinschaftenRepository, fgVorschlagRepository } from "../../fahrgemeinschaft/repository.js";
import { rolleAufTagen } from "../../fahrgemeinschaft/logic.js";
// Concept §8 : plusieurs Baustellen proches appartenant au même séjour.
import { verbundeBilden, verbundVon, verbundTank } from "../verbund.js";
import { planungsDistanz, MATRIX_ART } from "../../einsatzsteuerung/logic.js";
// WORTLAUT 273 ② : la consommation programmée du Fuhrpark, la même que
// lit la demande de carburant (KraftstoffAnfrage).
import { useVerbrauchEinstellungen } from "../../fuhrpark/hooks.js";
import UnterkunftUebersicht from "./UnterkunftUebersicht.jsx";
import UnterkunftHaeuser from "./UnterkunftHaeuser.jsx";
import UnterkunftZuordnungen from "./UnterkunftZuordnungen.jsx";
import UnterkunftVertraege from "./UnterkunftVertraege.jsx";
import UnterkunftEntscheidung from "./UnterkunftEntscheidung.jsx";

export default function UnterkunftBereich({ mitarbeiter = [], baustellen = [],
  baustellenAdr = {}, weeks = [], toast, akteur = "Verwaltung", drole = "verwaltung",
  kraftstoffStamm = null }) {
  // DÉCISION 51 du 01.10.2026 — L'ATTERRISSAGE SE FAIT SUR LA DÉCISION.
  // C'est le premier onglet, c'est l'objet du module, et l'Übersicht se
  // rejoint d'un clic. Une ligne, et le retour en arrière est la même ligne.
  const [seg, setSeg] = useState("entscheidung");
  // L'ordre de KraftstoffAnfrage : réglages Fuhrpark, sinon Stammdaten. Le
  // prix du litre vient des Stammdaten seuls ; absent, il reste absent.
  const einst = useVerbrauchEinstellungen();
  const kraftstoffWerte = {
    verbrauchL100: einst && einst.verbrauchAuto != null ? +einst.verbrauchAuto
      : (kraftstoffStamm && kraftstoffStamm.verbrauchL100) || null,
    preisEurL: (kraftstoffStamm && kraftstoffStamm.preisEurL) || null,
  };
  // ============================================================
  //  04.09.2026 · RÈGLE (2) DE WILFRID, audit C-10 — LA PORTE DES ALERTES.
  //  L'Übersicht nomme des maisons et des montants ; le cockpit est le seul
  //  qui sache où elles vivent. Il ouvre l'onglet « Unterkünfte » ET dit
  //  LAQUELLE — sans le second, on retombe sur une liste à parcourir.
  // ============================================================
  const [fokusHaus, setFokusHaus] = useState(null);
  const oeffneHaus = (id) => { setFokusHaus(id); setSeg("haeuser"); };

  // Les cinq clés du module — invalidées ensemble par le préfixe "unterkunft".
  const qU = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const qZ = useQuery({ queryKey: ["unterkunft", "zuordnungen"], queryFn: () => unterkunftZuordnungRepository.liste() });
  const qV = useQuery({ queryKey: ["unterkunft", "vertraege"], queryFn: () => unterkunftVertragRepository.liste() });
  const qZa = useQuery({ queryKey: ["unterkunft", "zahlungen"], queryFn: () => unterkunftZahlungRepository.liste() });
  const qR = useQuery({ queryKey: ["unterkunft", "regeln"], queryFn: () => unterkunftRegelnRepository.lesen() });
  const unterkuenfte = useMemo(() => qU.data || [], [qU.data]);
  const zuordnungen = useMemo(() => qZ.data || [], [qZ.data]);
  const vertraege = useMemo(() => qV.data || [], [qV.data]);
  const zahlungen = useMemo(() => qZa.data || [], [qZa.data]);
  const regeln = qR.data || REGELN_STANDARD;
  // `null` tant que la lecture n'a pas abouti : « pas encore lu » n'est pas
  // « aucun Tank », et la ligne Tankgeld le dira au lieu d'afficher un vide.
  const qK = useQuery({ queryKey: ["kraftstoff", "leitstand"], queryFn: () => kraftstoffRepository.leitstand() });
  const tankAnfragen = qK.isSuccess && qK.data && Array.isArray(qK.data.anfragen) ? qK.data.anfragen : null;
  const qD = useQuery({ queryKey: DISTANZ_QK, queryFn: () => distanzRepository.lesen() });
  const distanzMatrix = qD.data || null;
  // 01.10.2026 — LES VOITURES DU COVOITURAGE (concept §8 : « carburant par
  // véhicule et trajet, hébergement selon les personnes »). Les MÊMES clés que
  // la pastille F / M du Wochenplan, pour qu'un seul avis existe sur « qui
  // conduit ». `null` tant que la lecture n'a pas abouti : sans elle on ne
  // conclut pas qu'un homme conduit lui-même, et `rolleAufTagen` rend alors
  // `gemessen: false`.
  const qFG = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"],
    queryFn: () => fahrgemeinschaftenRepository.liste() });
  const qFGV = useQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege"],
    queryFn: () => fgVorschlagRepository.liste() });
  const fgListe = qFG.isSuccess && Array.isArray(qFG.data) ? qFG.data : null;
  const fgVorschlaege = useMemo(() => (qFGV.data || []), [qFGV.data]);
  // Concept du 30.09, §3 : « Ajouter manuellement un candidat ». Ils vivent
  // dans la clé des décisions, et rejoignent les cas tirés du plan.
  const qKand = useQuery({ queryKey: ["unterkunft", "entscheidung-kandidaten"],
    queryFn: () => unterkunftEntscheidungRepository.kandidatenListe() });
  const kandidaten = useMemo(() => (qKand.data || []).filter((k) => k && !k.entfernt), [qKand.data]);

  // ============================================================
  //  05.09.2026, ronde PREMIUM — LE VIDE QUI RESSEMBLAIT À UN FAIT.
  //  Tant que les cinq clés n'ont pas abouti, les quatre vues se peignaient
  //  quand même : « 0 Plätze », « 0,00 € », « keine Unterkünfte » — des
  //  affirmations, pas une attente. Le squelette du socle (`.skel-karte`) dit
  //  « ça arrive » sans rien affirmer. AUCUNE donnée ne change : c'est le même
  //  calcul, seulement montré quand il est vrai.
  //  (Ce drapeau est distinct de la prop `geladen` de l'Übersicht, qui garde
  //   l'ÉMISSION des avis — n°316 — et compte cinq sources différentes.)
  // ============================================================
  const alleGeladen = qU.isSuccess && qZ.isSuccess && qV.isSuccess && qZa.isSuccess && qR.isSuccess;

  // §6 — qui est planifié où : l'Einsatzplanung nourrit le calcul du besoin.
  // {baustelle: [{name, start}]} à partir des semaines du plan, sans doublon.
  const planEintraege = useMemo(() => {
    const je = {};
    // n°319 — balayage de famille. Le nom vient du PLAN (`pd.abgerechnet ||
    // pd.gemeldet`), donc d'une saisie humaine ; l'égalité stricte rendait
    // `start = ""` pour un homme parfaitement connu dont le nom porte un
    // espace en trop, et `maBedarfStufe` répond alors « pruefen » faute
    // d'adresse. Même question, même autorité que partout ailleurs.
    const startVon = (n) => {
      const m = mitarbeiter.find((x) => gleicherName(x.name, n));
      return (m && m.start) || "";
    };
    for (const w of weeks || [])
      for (const b of w.blocks || [])
        for (let d = 0; d < 7; d++) {
          const titel = (b.titles && b.titles[d]) || "";
          if (!titel) continue;
          // n°185 — un lit ne se reserve pas pour un jour ou personne n ira.
          // Cette boucle lisait le plan sans jamais regarder le statut du
          // jour : une Schicht STORNIERT comptait encore ses gens dans
          // « BEDARF JE BAUSTELLE ». Mesure : 2 personnes annoncees comme
          // ayant besoin d un lit sur une journee annulee.
          if (niemandVorOrt((b.days && b.days[d] && b.days[d].status) || "")) continue;
          for (const p of b.pers || []) {
            const pd = p.perDay && p.perDay[d];
            const name = pd && (pd.abgerechnet || pd.gemeldet);
            if (!name) continue;
            (je[titel] = je[titel] || new Map()).set(name, { name, start: startVon(name) });
          }
        }
    return Object.fromEntries(Object.entries(je).map(([k, m]) => [k, [...m.values()]]));
  }, [weeks, mitarbeiter]);

  // ============================================================
  //  F2 (update 13 du concept, Wortlaut 219) — LES CAS À DÉCIDER.
  //
  //  Le même balayage du plan que `planEintraege` juste au-dessus, avec deux
  //  faits de plus que la décision réclame et que le besoin nah/mittel/fern
  //  n'a jamais lus : LES JOURS (pour savoir combien se suivent) et
  //  L'HORAIRE (pour savoir si l'on dort le jour ou la nuit).
  //
  //  LA DISTANCE N'EST PAS DEVINÉE ICI. Le plan ne la porte pas, et
  //  l'heuristique PLZ de `lib/geo.js` n'est pas une route : elle entre comme
  //  `plzStufe`, que l'écran nomme « geschätzt ». La distance `berechnet`
  //  vient du bouton de mesure, un itinéraire à la fois, sur demande.
  // ============================================================
  const [gemessen, setGemessen] = useState({});
  const faelle = useMemo(() => {
    const je = new Map();
    for (const w of weeks || [])
      for (const b of w.blocks || [])
        for (let d = 0; d < 7; d++) {
          const titel = (b.titles && b.titles[d]) || "";
          if (!titel) continue;
          const tagInfo = (b.days && b.days[d]) || null;
          if (niemandVorOrt((tagInfo && tagInfo.status) || "")) continue;
          const datum = dayDate(w.monday, d);
          const iso = datum ? isoDay(datum) : "";
          if (!iso) continue;
          for (const p of b.pers || []) {
            const pd = p.perDay && p.perDay[d];
            const name = pd && (pd.abgerechnet || pd.gemeldet);
            if (!name) continue;
            const schluessel = `${titel}\u0000${name}`;
            const eintrag = je.get(schluessel) || { baustelle: titel, name, tage: new Set(), nacht: null };
            eintrag.tage.add(iso);
            // `null` n'est pas `false` : un horaire illisible ne fait pas
            // d'une équipe de nuit une équipe de jour.
            const nacht = istNachtschicht(tagInfo && tagInfo.uhrzeit);
            if (nacht === true) eintrag.nacht = true;
            else if (nacht === false && eintrag.nacht == null) eintrag.nacht = false;
            je.set(schluessel, eintrag);
          }
        }
    const heute = heuteIso();
    // La capacité encore libre, toutes maisons vivantes confondues. Sans
    // aucune maison, c'est `null` : « non mesuré » n'est pas « zéro place ».
    const freie = unterkuenfte.length
      ? unterkuenfte
        .filter((u) => ["Aktiv", "Voll"].includes(unterkunftStatus(u, zuordnungen, new Date())))
        .reduce((s, u) => s + kapazitaetsBilanz(u, zuordnungen, new Date()).frei, 0)
      : null;
    // LES CANDIDATS À LA MAIN. Un candidat qui recouvre un cas du plan (même
    // homme, même Baustelle) ne crée pas un second dossier : il MARQUE le
    // premier. Sinon il devient un cas à part entière, sur ses jours.
    for (const k of kandidaten) {
      const schluessel = `${k.baustelle}\u0000${k.mitarbeiterName}`;
      const da = [...je.entries()].find(([kk]) => {
        const [bs, nm] = kk.split("\u0000");
        return gleicherName(bs, k.baustelle) && gleicherName(nm, k.mitarbeiterName);
      });
      if (da) { da[1].manuell = k; continue; }
      je.set(schluessel, { baustelle: k.baustelle, name: k.mitarbeiterName,
        tage: new Set(tageZwischen(k.von, k.bis)), nacht: null, manuell: k });
    }
    return [...je.values()].map((e) => {
      const ma = mitarbeiter.find((x) => gleicherName(x.name, e.name)) || null;
      const adr = baustellenAdr[e.baustelle] || "";
      const tage = [...e.tage].sort();
      // 01.10.2026 — LE LIT SE LIT AVEC SA BAUSTELLE. `maUnterkunftAm` nu
      // rendait un lit rattaché à un AUTRE chantier, et le dossier sortait en
      // « Unterkunft vorhanden » sans qu'aucune comparaison ait lieu : le cas
      // que la clause 269 vise, précisément. `bettFuerBaustelle` sépare les
      // deux faits (logic.js) et la colonne 🏠 du Wochenplan les sépare déjà
      // depuis le n°149.
      const bett = bettFuerBaustelle(unterkuenfte, (ma && ma.id) || e.name, tage[0] || heute, e.baustelle);
      // LE POINT DE DÉPART SUIT L'HOMME, PAS SA FICHE. S'il dort déjà dans un
      // logement (pour un autre chantier), sa route quotidienne part de là —
      // mesurer depuis son domicile comparerait deux routes dont aucune n'est
      // la sienne. C'est le cas « départ depuis une Unterkunft actuelle » que
      // le concept du 30.09 laissait ouvert en §8, et c'est la même règle que
      // la Fahrgemeinschaft applique déjà (`startpunktVon`).
      const startQuelle = bett.andere && clean(bett.andere.adresse) ? "unterkunft" : "wohnort";
      const start = startQuelle === "unterkunft" ? clean(bett.andere.adresse) : ((ma && ma.start) || "");
      const mess = gemessen[`${e.baustelle}\u0000${e.name}`] || null;
      // LA DISTANCE, sans bouton quand elle existe déjà : la mesure faite ici
      // d'abord, puis la matrice du Wochenplan si elle est RELEVÉE (une
      // distance devinée n'a pas le droit de décider, `rankfaehig`), puis la
      // route que Kraftstoff a calculée pour une demande de cet homme vers ce
      // chantier. Sinon rien : le bouton « Entfernung berechnen » reste.
      const ausMatrix = distanzMatrix && start && adr
        ? planungsDistanz(distanzMatrix, { art: MATRIX_ART.MA_BAU, von: start, nach: adr }) : null;
      const ausAnfrage = tankAnfragen ? kmEinfachAusAnfragen({ anfragen: tankAnfragen,
        maId: (ma && ma.id) || "", maName: e.name, baustelle: e.baustelle }) : null;
      const routeKm = mess ? mess.km
        : (ausMatrix && ausMatrix.rankfaehig && ausMatrix.km != null ? ausMatrix.km : ausAnfrage);
      const verlauf = tankAnfragen
        ? tankProTagAusVerlauf({ anfragen: tankAnfragen, weeks, maId: (ma && ma.id) || "",
          maName: e.name, baustelle: e.baustelle })
        : { proTag: null, tage: 0 };
      return {
        mitarbeiterId: (ma && ma.id) || "", mitarbeiterName: e.name,
        baustelle: e.baustelle, tage, nachtSchicht: e.nacht === true,
        routeKm, routeMinuten: null,
        plzStufe: (start && adr) ? (naehe(start, adr).stufe || "") : "",
        vorhandeneUnterkunft: bett.hier,
        andereUnterkunft: bett.andere,
        freiePlaetze: freie, heute,
        tankProTag: verlauf.proTag, tankTage: verlauf.tage,
        // 01.10.2026 — SON RÔLE DANS LA VOITURE, sur SES jours planifiés.
        // `gemessen: false` quand la lecture n'a pas abouti : l'écran ne
        // conclura pas qu'il conduit lui-même faute d'avoir lu les voitures.
        fgRolle: rolleAufTagen({ fahrgemeinschaften: fgListe, vorschlaege: fgVorschlaege,
          maIdOderName: (ma && ma.id) || e.name, tage, baustelle: e.baustelle }),
        manuell: e.manuell || null,
        // L'adresse de départ NE SORT PAS d'ici : elle sert à mesurer, et la
        // mesure rend un nombre de kilomètres, jamais une adresse. La SOURCE
        // du départ, elle, se dit — « depuis le logement » n'est pas une
        // adresse, c'est le fait qui explique le chiffre.
        _start: start, _ziel: adr, startQuelle,
      };
    });
  }, [weeks, mitarbeiter, baustellenAdr, unterkuenfte, zuordnungen, gemessen, tankAnfragen, kandidaten, distanzMatrix, fgListe, fgVorschlaege]);

  // ============================================================
  //  01.10.2026 — PLUSIEURS BAUSTELLEN PROCHES, UN SEUL SÉJOUR (concept §8).
  //
  //  Le groupement se fait APRÈS la construction des dossiers, parce qu'il a
  //  besoin de les voir TOUS pour un même homme. Il n'en fusionne aucun :
  //  chaque dossier garde sa Baustelle, sa décision et sa Zuordnung, et reçoit
  //  en plus le FAIT du séjour. Mesuré avant d'être écrit : deux et trois jours
  //  sur deux chantiers du même code postal n'atteignaient ni le seuil de
  //  repos (cinq jours) ni celui de l'urgence (400 € dans la semaine) ; vus
  //  d'un bloc, cinq jours et 500 €.
  // ============================================================
  const faelleMitVerbund = useMemo(() => {
    const verbunde = verbundeBilden({ faelle, baustellenAdr });
    if (!verbunde.length) return faelle;
    return faelle.map((f) => {
      const v = verbundVon(verbunde, f);
      if (!v) return f;
      // Le Tank de TOUT le séjour : `null` tant que les demandes n'ont pas
      // été lues, et `null` n'est pas « zéro euro ».
      const t = verbundTank({ verbund: v, anfragen: tankAnfragen, weeks,
        maId: f.mitarbeiterId, maName: f.mitarbeiterName });
      return { ...f, verbund: v, verbundTank: t ? t.summe : null };
    });
  }, [faelle, baustellenAdr, tankAnfragen, weeks]);

  /** La mesure d'UN itinéraire, sur demande. Un échec ne fabrique pas un
   *  chiffre : il laisse `unbekannt` et le dit. */
  const messen = async (fall) => {
    const k = `${fall.baustelle}\u0000${fall.mitarbeiterName}`;
    if (!fall._start || !fall._ziel) {
      if (toast) toast(tt("Start- oder Baustellenadresse fehlt — Entfernung bleibt unbekannt."));
      return;
    }
    try {
      const km = await distanceKm(fall._start, fall._ziel);
      if (km == null) { if (toast) toast(tt("Entfernung konnte nicht berechnet werden.")); return; }
      setGemessen((g) => ({ ...g, [k]: { km } }));
    } catch { if (toast) toast(tt("Entfernung konnte nicht berechnet werden.")); }
  };

  return (
    /* 05.09.2026, ronde PREMIUM — `uk-bereich` n'est pas un renommage : c'est
       la POIGNEE du territoire. `.uk-karte`, `.uk-akt`, `.uk-fakten` vivent
       aussi chez Lohn, Projekte et Statistik ; sans cette poignee, la matiere
       posee ici pour l'Unterkunft repeindrait leurs ecrans. Aucune classe
       existante ne bouge, aucune sonde ne perd sa prise. */
    <div className="kf-lt stk uk-bereich">
      <div className="seg2 wide no-print" style={{ marginBottom: 12 }}>
        {/* F2 (update 13, Wortlaut 219) : « Unterkunft-Entscheidung entre dans
            Unterkunft comme premier onglet ». Il est PREMIER ; l'écran
            d'arrivée reste l'Übersicht tant que Wilfrid n'a pas tranché où
            l'on atterrit, parce que déplacer un atterrissage sans le dire
            ferait passer un choix pour une conséquence. */}
        <button className={seg === "entscheidung" ? "on" : ""} data-anker="unterkunft.seg-entscheidung" onClick={() => setSeg("entscheidung")}>🧭 {tt("Entscheidung")}</button>
        <button className={seg === "uebersicht" ? "on" : ""} data-anker="unterkunft.seg-uebersicht" onClick={() => setSeg("uebersicht")}>📊 {tt("Übersicht")}</button>
        <button className={seg === "haeuser" ? "on" : ""} data-anker="unterkunft.seg-haeuser" onClick={() => { setFokusHaus(null); setSeg("haeuser"); }}>🏠 {tt("Unterkünfte")}</button>
        <button className={seg === "zuordnungen" ? "on" : ""} data-anker="unterkunft.seg-zuordnungen" onClick={() => setSeg("zuordnungen")}>🏗 {tt("Baustellen")}</button>
        <button className={seg === "vertraege" ? "on" : ""} data-anker="unterkunft.seg-vertraege" onClick={() => setSeg("vertraege")}>📄 {tt("Verträge & Zahlungen")}</button>
      </div>

      {!alleGeladen &&
        <div className="skel-karte" role="status" aria-busy="true" aria-label={tt("Lädt …")}>
          <div className="skel skel-z lang" />
          <div className="skel skel-z mittel" />
          <div className="skel skel-z kurz" />
        </div>}

      {alleGeladen && seg === "entscheidung" &&
        <UnterkunftEntscheidung faelle={faelleMitVerbund} unterkuenfte={unterkuenfte}
          messen={messen} toast={toast} akteur={akteur} geladen={alleGeladen}
          mitarbeiterNamen={(mitarbeiter || []).map((m) => m && m.name).filter(Boolean)}
          baustellenNamen={(baustellen || []).map((b) => (typeof b === "string" ? b : b && (b.name || b.titel))).filter(Boolean)}
          /* Wortlaut 271 : les adresses de BAUSTELLE (jamais un domicile) pour
             dire « près de », le Tank engagé et le plan pour le bilan. */
          baustellenAdr={baustellenAdr} tankAnfragen={tankAnfragen} weeks={weeks}
          kraftstoffWerte={kraftstoffWerte} />}
      {alleGeladen && seg === "uebersicht" &&
        <UnterkunftUebersicht unterkuenfte={unterkuenfte} zuordnungen={zuordnungen}
          vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen}
          // n°316 — le garde du n°266 est chez l'APPELANT : lui seul sait si
          // ses sources ont abouti. `isSuccess` et non `!isLoading` : une
          // requête en erreur ne charge plus non plus, et rendrait un balayage
          // sur du vide. `regeln` en fait partie — `vertragWarnTage` décide la
          // fenêtre d'alarme, donc la liste même que le retrait compare.
          geladen={qU.isSuccess && qV.isSuccess && qZa.isSuccess && qR.isSuccess}
          /* 05.09.2026 · S98 — l'Übersicht ne faisait que LIRE ; la relance
             168 h s'y répond (`nachfassBestaetigen`). Le geste a besoin de
             qui parle (Verlauf) et sous quel rôle (garde de la porte), et
             le toast dit ce qui vient de se passer — les trois mêmes props
             que les trois autres vues reçoivent déjà. */
          toast={toast} akteur={akteur} drole={drole}
          oeffneHaus={oeffneHaus} />}
      {alleGeladen && seg === "haeuser" &&
        <UnterkunftHaeuser unterkuenfte={unterkuenfte} zuordnungen={zuordnungen} vertraege={vertraege}
          zahlungen={zahlungen}
          mitarbeiter={mitarbeiter} baustellen={baustellen} baustellenAdr={baustellenAdr}
          toast={toast} akteur={akteur} drole={drole}
          fokusHaus={fokusHaus} fokusLoeschen={() => setFokusHaus(null)} />}
      {alleGeladen && seg === "zuordnungen" &&
        <UnterkunftZuordnungen unterkuenfte={unterkuenfte} zuordnungen={zuordnungen}
          baustellen={baustellen} baustellenAdr={baustellenAdr} planEintraege={planEintraege}
          /* 04.09.2026, ronde ABC : la vue « beendete » et sa réouverture
             lisent la même matrice que les deux autres écrans. */
          regeln={regeln} toast={toast} akteur={akteur} drole={drole} />}
      {alleGeladen && seg === "vertraege" &&
        <UnterkunftVertraege unterkuenfte={unterkuenfte} vertraege={vertraege}
          zahlungen={zahlungen} regeln={regeln} toast={toast} akteur={akteur}
          /* 04.09.2026, R7 : les gestes d'argent de cet écran (correction du
             versé, suppression d'une échéance, réouverture d'un contrat)
             consultent la même matrice que l'écran des maisons. */
          drole={drole} />}
    </div>
  );
}
