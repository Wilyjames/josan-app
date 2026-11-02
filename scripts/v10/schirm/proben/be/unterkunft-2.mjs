// ============================================================
//  BLOC BE · unterkunft · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S138  unterkunft-zuordnung-beenden  Baustellen › ⏹ Zuordnung beenden
//   S138  unterkunft-zuordnung-wieder-oeffnen  Baustellen › ↺ Zuordnung wieder öffnen (Beendete Zuordnungen)
//   S138  unterkunft-vertrag-anlegen  Verträge › + Vertrag anlegen
//   S139  unterkunft-vertrag-beenden  Verträge › ⏹ Vertrag beenden
//   S139  unterkunft-vertrag-wieder-oeffnen  Verträge › ↺ Vertrag wieder öffnen
//   S139  unterkunft-zahlung-korrigieren  Verträge › Gezahlten Betrag korrigieren
//   S139  unterkunft-faelligkeit-loeschen  Verträge › 🗑 Fälligkeit löschen
//   S140  unterkunft-regeln  Verträge › Regeln einstellen
//   S140  unterkunft-schwarzes-brett  Mitteilungen › Schwarzes Brett — Veröffentlichen
//   S140  unterkunft-msgs  Mitteilungen › fils « Allgemein » et « Problem »
// ============================================================
//  CE QUE CE LOT TOUCHE DU MONDE, ET POURQUOI IL NE TOUCHE RIEN D AUTRE.
//
//  Les dix fonctions ECRIVENT, et SEPT d entre elles ecrivent de l ARGENT :
//  une part de loyer qui cesse d etre imputee a un chantier puis qui revient,
//  un bail qui commence, un bail qui se termine puis qui reprend, un
//  encaissement corrige, une dette effacee. Aucune ne se joue sur une piece
//  du monde VT2609.
//
//  Le lot fabrique ses propres pieces, a l ecran, avant de s en servir :
//   · (24.09) une MAISON d essai « BE-UK zuordnung-l2 <jour> #n » (0 € par
//     mois, aucun contrat), et SUR ELLE une Zuordnung d essai sur une
//     Baustelle qui n existe pas (« BE-UK L2 Probe-Zuordnung <jour> »), du
//     07.10 au 31.10, ZERO personne prevue. Zero tete veut dire zero poids
//     dans `aufteilungJeBaustelle` (methode « personen », logic.js:1273), et
//     la maison ne coute rien : aucun euro ne bouge. Les deux ancres de
//     Zuordnung DETRUISENT cette maison a la fin de leur geste (🗑, qui
//     emporte ses Zuordnungen en cascade) et relisent son absence apres
//     rechargement : un PASS depend de la relecture de son retrait.
//     AVANT le 24.09, la Zuordnung d essai se posait sur la PREMIERE maison
//     du choix — VT2609-U01 Mannheim, une maison du monde — et n etait
//     jamais retiree : trois lignes « BE-Probe Zuordnung » y vivent (ids
//     159c1835…, 0cc7bf78…, bccf55b9…), dont deux rouvertes par le tour 4 ;
//     `altlastSchliessen` les referme (etat d avant le tour 4), aucune porte
//     ne les supprime.
//   · un Vertrag d essai (« BE-Probe Vermieter … ») sur la premiere maison
//     de la liste, 444,00 € de Miete et 55,00 € de Nebenkosten, du 01.10 AU
//     01.10. Le monde VT2609 ne pose AUCUN contrat (welt.js:218-240 seme les
//     quatre maisons, leurs Zuordnungen et leurs Belegungen, jamais un
//     Vertrag) : le loyer des maisons vient donc du champ legacy
//     `kostenMonat`, et depuis le n°253 c est le CONTRAT qui ferait autorite
//     des qu il en existe un. Ce terme d UN JOUR est la garde : `monatsKostenAm`
//     interroge le mois au 15 (logic.js:1173), n y trouve plus ce contrat
//     actif, et rend le `kostenMonat` de la maison comme avant (le terme du
//     01.10 ne ferme pas non plus le mois d octobre, logic.js:490). Le loyer
//     du monde ne bouge donc pas d un centime, et le contrat d essai reste
//     un vrai contrat, avec son echeancier et ses deux etats.
//   · une echeance d essai, engendree par le « 📅 Zahlungsplan bis heute »
//     de CE contrat, donc portant son id deterministe `uz:<vertragId>:2026-10`.
//
//  LA SEULE EXCEPTION EST LE PANNEAU REGELN, qui est par nature un reglage
//  de la maison entiere : il ne peut pas se jouer sur un objet d essai. Il
//  est donc pousse d une valeur, relu APRES RECHARGEMENT, puis RAMENE a sa
//  valeur de depart dans le meme geste. Les deux sens sont relus a l ecran.
//
//  LES SELECTEURS SONT DES CLASSES ET DES PICTOGRAMMES, PAS DES MOTS. La
//  langue de l ecran est propre a chaque poste (Wortlaut n°208) : « Beenden »,
//  « Aktiv », « offen » ou « Veröffentlichen » peuvent sortir en turc. Tout
//  ce qui TRANCHE ici se lit donc sur une classe (`.uk-karte-dim`, `.wchip
//  green`, `.modal.frage-box`, `.an-form`), sur un attribut
//  (`data-testid="zuordnung-wieder-<id>"`, `data-view`, `list="ukz-baustellen"`,
//  `option[value="fern"]`) ou sur un pictogramme, que tt() ne traduit pas
//  parce qu il vit HORS de l appel (« ⏹ {tt("beenden")} »). Les seuls textes
//  compares sont ceux que NOUS venons d ecrire, les dates que l app rend en
//  ISO dans ces tableaux, et les montants, lus par `hatBetrag` (espace
//  insecable) ou par `zahl`.
//
//  UN REFUS DE PORTE N EST PAS UN FAIL. Le mois clos, la somme des parts
//  manuelles, la collision d ecriture (REZEPTE §6) sont des refus NOMMES par
//  l application : le geste rend BLOCKED avec le texte exact du toast. FAIL
//  est reserve au cas ou l ecran CONTREDIT le fait pose.
//
//  AUCUN `eval` DANS LA PAGE, et aucune fonction passee en chaine : une CSP
//  qui l interdit ferait rougir dix gestes pour une raison etrangere a l app.
//  Le resolveur de formulaire et le poseur de valeur sont donc RECOPIES dans
//  les rares `page.evaluate` qui en ont besoin.
//
//  TROISIEME TOUR (17.09) — LA PORTE MET UNE A TROIS MINUTES A RENDRE LA
//  MAIN sous le balayage, et l ecran ne bouge qu apres sa ligne de Verlauf.
//  Cinq rouges du second tour venaient de la (25 ou 30 s d attente, puis un
//  rechargement qui coupait la file), et la lecture d un <details> FERME en
//  aggravait deux (cellules lues vides). Voir « LA REPONSE DE LA PORTE » plus
//  bas : chaque geste d ecriture attend le toast par son element, relit sans
//  recharger, attend la file a zero (120 s, deux releves), recharge UNE fois,
//  et relit. Un fait qui manque apres ces trois pas est un FAIL nomme.
// ============================================================
import { warten, schreibungenAbwarten, uhrSetzen, berlin, hatBetrag, zahl } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : la maison du formulaire « + Neuer Vertrag » est
// une JosanWahl (UnterkunftVertraege.jsx l.299) : rang 0 « — wählen — »,
// puis « 🏠 <nom> ». La premiere maison est le RANG 1 (la premiere option
// a valeur, comme avant). Rend null quand la forme est native, pour que la
// voie d origine reste la seule a la lire.
// Les sujets du chat, copie de `TOPICS` (src/lib/roles.js l.1007), et la
// liste du sujet : la seule JosanWahl de la rangee d envoi (App.jsx l.13290).
const UK2_TOPICS = { allgemein: "Allgemein", problem: "Problem", lohn: "Lohn", kraftstoff: "Kraftstoff", material: "Material", ln: "LN" };
const UK2_THEMA_WAHL = { innerhalb: ".chat-input .chat-send-row", index: 0 };
const VERTRAG_WAHL = { innerhalb: { sel: ".uk-bereich .fgrid", hat: 'input[step="0.01"]' }, index: 0 };
async function vertragHausLesen(page) {
  const jw = await page.evaluate(() => {
    const f = [...document.querySelectorAll(".uk-bereich .fgrid")]
      .find((x) => x.querySelector('input[type="date"]') && x.querySelector('input[step="0.01"]'));
    return !!(f && !f.querySelector("select.inp") && f.querySelector(".jw-knopf"));
  });
  if (!jw) return null;
  const r = await wahlOptionenLesen(page, VERTRAG_WAHL);
  const t = r.ok ? (r.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim()) : [];
  // `false` et non null : la forme est la maison, mais elle n offre rien.
  return t.length > 1 ? { wert: "#1", text: t[1], anzahl: t.length, rang: 1 } : false;
}
async function vertragHausSetzen(page, rang) {
  const r = await waehlen(page, null, VERTRAG_WAHL, rang, { marke: "uk2-vertrag-haus" });
  return { ok: !!r.ok, wert: r.text || null, grund: r.grund || null };
}
// 24.09 — la maison d essai qui s en va (lot 1) : porte de retour mesuree
// avant de poser, maison marquee, retrait relu apres rechargement.
import { hausTuerMessen, hausProbeAnlegen, hausProbeRueckbau, hausReste, mitRueckbau } from "./unterkunft-1.mjs";

// ---------- le jour du lauf et les chiffres d essai ----------
/** Le jour de la campagne. Le lanceur pose deja l horloge ; chaque geste la
 *  VERIFIE, parce qu une ancre se rejoue seule (`--anker`) et qu un `heute()`
 *  reste en septembre ferait refuser tout ce lot par la Monatssperre. */
const UHR_TAG = "2026-10-07";
const UHR_ZEIT = "10:00";
const VERTRAG_VON = "2026-10-01";
/** Le terme du contrat d essai, pose des la creation : il tient le loyer du
 *  monde a l ecart (voir l en-tete). Il est aussi ce que ↺ doit RESTAURER
 *  apres un ⏹, donc ce que la recette relit pour prouver le retour. */
const VERTRAG_BIS = "2026-10-01";
const MIETE = 444;
const NEBENKOSTEN = 55;
const KAUTION = 100;
const FRIST_TAGE = 30;
const SOLL = MIETE + NEBENKOSTEN;      // 499,00 € — le Soll de l echeance
const ERFASST = 200;                    // un acompte, donc « Teilbezahlt »
const KORRIGIERT = 150;                 // le meme acompte, mal saisi puis repris

// ---------- les noms de nos pieces d essai ----------
/** Le nom des Zuordnungen d essai AVANT le 24.09 : il ne sert plus qu a
 *  retrouver les trois lignes laissees sur VT2609-U01 (`altlastSchliessen`). */
const PROBE_ZUORDNUNG = "BE-Probe Zuordnung";
/** 24.09 — la maison d essai des deux ancres de Zuordnung (lot 1 :
 *  `BE-UK <marke> <jour> #<rang>`), et la Baustelle d essai, MARQUEE dans un
 *  texte visible : la ligne, la boite, les cloches « Unterkunft zugeordnet »
 *  et « … wieder offen » la nomment. Jamais un vrai chantier : la Baustelle
 *  n est dans aucune liste, elle ne couvre aucun besoin. */
const PROBE_HAUS_MARKE = "zuordnung-l2";
const PROBE_HAUS_PRAEFIX = `BE-UK ${PROBE_HAUS_MARKE} ${UHR_TAG}`;
const PROBE_ZUORDNUNG_L2 = `BE-UK L2 Probe-Zuordnung ${UHR_TAG}`;
/** Le terme de la Zuordnung d essai : le ⏹ le remplace par le jour, le ↺
 *  doit le RESTAURER (`beendetVorherBis`) — c est ce qui se relit. */
const PROBE_ZUORDNUNG_BIS = "2026-10-31";
const PROBE_PARTNER = "BE-Probe Vermieter";
const PROBE_AUSHANG = "BE-Probe Bettenplan";
const PROBE_CHAT = "BE-Probe Unterkunft: Bettenplan geprüft (VT2609, Bloc BE)";
/** Les noms reellement retenus au lauf : deux lignes du meme nom ne se
 *  designeraient plus l une de l autre au rejeu (lecon « rejouer ecrase et
 *  duplique »). */
const retenu = { vertrag: null, aushang: null };

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();

// ============================================================
//  LA MARQUE DU LOT DANS LE MOTIF.
//
//  Le champ obligatoire des boites destructrices n est pas une formalite a
//  remplir pour ouvrir le bouton : c est la SEULE trace que la recette laisse
//  derriere elle, dans le Verlauf et sur les cartes. On y ecrit donc la marque
//  du lot, l ANCRE jouee et le JOUR joue. Au tour suivant, une recette
//  reconnait SON propre geste au lieu d en poser un second — c est exactement
//  l idempotence que ces lots viennent de recevoir (lecon « rejouer ecrase et
//  duplique »).
//
//  Le motif est un TEXTE LIBRE, jamais un critere de verdict : aucune lecture
//  d ecran ne le compare. Il est ecrit pour l humain qui relira le Verlauf.
// ============================================================
const SPUR = "BE2609 · Bloc BE · Lot 2";
/** Le motif d un geste destructeur : sa raison, puis la marque du lot. */
const motiv = (anker, was) => `${was} [${SPUR} · ${anker} · ${UHR_TAG}]`;

/** Un nom libre : `basis`, puis « basis 2 », « basis 3 » …
 *
 *  LA COMPARAISON EST UN `includes`, PAS UNE EGALITE. Une carte de contrat
 *  s appelle « 📄 <maison> · <partenaire> » : un nom deja pris ne se verrait
 *  jamais dans une egalite stricte, et le lauf suivant creerait un DEUXIEME
 *  « BE-Probe Vermieter » que plus rien ne distinguerait du premier. */
function freierName(vorhandene, basis) {
  const enthalten = (k) => (vorhandene || []).some((x) => nn(x).toLowerCase().includes(nn(k).toLowerCase()));
  if (!enthalten(basis)) return basis;
  for (let i = 2; i < 60; i++) if (!enthalten(`${basis} ${i}`)) return `${basis} ${i}`;
  return `${basis} ${Date.now()}`;
}

/** Le jour que la PAGE tient pour aujourd hui. C est lui qu ecrit `heute()`
 *  dans le terme d un ⏹, donc c est a lui qu on compare ce terme : comparer a
 *  une constante rendrait rouge un ecran sain le jour ou l horloge de test
 *  n est pas injectee (un rouge d instrument, jamais un defaut de l app). */
const tagDerSeite = async (page) => {
  try { return String(await page.evaluate(() => new Date().toISOString())).slice(0, 10); }
  catch { return null; }
};

/** Relit la page jusqu a ce que `pruefen` accepte ce que `script` rend.
 *  Une navigation en cours ne vaut pas « faux » : elle vaut « pas encore »
 *  (12.09 : « Execution context was destroyed » a tue dix-neuf mesures). */
async function bis(page, script, arg, pruefen, sekunden = 15, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let lu = null;
  for (;;) {
    try { lu = await page.evaluate(script, arg); }
    catch (e) { lu = { __fehler: String((e && e.message) || e).slice(0, 140) }; }
    if (lu && !lu.__fehler) { try { if (pruefen(lu)) return { ok: true, lu }; } catch { /* lecture partielle */ } }
    if (Date.now() > fin) return { ok: false, lu };
    await warten(pas);
  }
}

/** Les toasts de la maison : ils portent le refus d une porte (mois clos,
 *  somme des parts, collision d ecriture) et l accuse de reception. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));

/** Le dernier toast d erreur, s il y en a un : c est la parole de la porte. */
const fehlerText = (toasts) => {
  const f = (toasts || []).filter((t) => /err/i.test(t.typ || ""));
  return f.length ? f[f.length - 1].text : null;
};

// ============================================================
//  LA REPONSE DE LA PORTE — ATTENDUE PAR ELEMENT, ET LONGTEMPS.
//
//  Sous le balayage, huit profils ecrivent en meme temps. Chaque commande de
//  ce module est UN maillon de la file de sa cle — la methode ENTIERE tient
//  dans le maillon (`seriellesRepository`, storage.js:1253-1265) — et elle
//  enchaine : l ecriture du fait, puis une ligne de Verlauf sur
//  `state:eventlog` que toutes les voies se disputent (dix reprises par
//  collision, storage.js:1219-1231), puis `invalidiere()` — c est LA que
//  l ecran se met a jour —, puis des cloches sur `state:notifv2`, et le
//  toast ne parle qu a la fin (UnterkunftZuordnungen.jsx:91-92,
//  UnterkunftVertraege.jsx:63-64, repository.js:1050-1060 et 1239-1250).
//  Une commande met une a trois minutes a rendre la main, et la commande
//  SUIVANTE sur la meme cle attend derriere elle. Le second tour attendait
//  25 ou 30 s, accusait l ecran de silence, et son rechargement, lance
//  pendant ce temps, TUAIT la file : le fait n etait jamais ecrit, et l ecran
//  etait accuse a tort (lecon etablie le meme jour par einsatzleiter-3 et
//  mitarbeiter-4).
//
//  LES TROIS PAS, dans cet ordre, apres chaque geste d ecriture :
//   (1) attendre la REPONSE de la porte : un toast, lu par son ELEMENT
//       (`[data-testid=toast]` et `data-typ`, App.jsx:1920) — « ok » est
//       l accuse de reception, « err » ou « warn » un refus, cite mot pour
//       mot ; un silence qui survit aux ecritures retombees est un defaut
//       nomme (« un refus exige son motif », 09.08) ;
//   (2) relire le fait SANS recharger ;
//   (3) attendre la file a zero (`schreibungenAbwarten(page, 120)`, en deux
//       releves), puis UN rechargement, et seulement alors relire.
//  Un fait qui manque apres ces trois pas est un FAIL nomme, avec le compte
//  des ecritures en vol et les toasts dans `lu`.
//
//  UN TOAST « ok » VIT 2,6 s (TOAST_MS, App.jsx:2292) : lu par sondage il
//  peut tomber entre deux releves. On le RETIENT a la naissance de son
//  element (MutationObserver), par IDENTITE de noeud — deux toasts pareils a
//  deux instants comptent pour deux (lecon mitarbeiter-4). Un rechargement
//  efface la guette : chaque geste la rearme AVANT de cliquer, et lit sa
//  marque (le nombre de toasts deja retenus) pour ne lire que les siens.
// ============================================================
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__ukToastWache) return (window.__ukToasts || []).length;
      window.__ukToasts = [];
      window.__ukToastGesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll("[data-testid=toast]")) {
          if (window.__ukToastGesehen.has(t)) continue;
          const o = { typ: t.getAttribute("data-typ") || "",
            text: String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240), zeit: Date.now() };
          if (!o.text) continue;
          window.__ukToastGesehen.add(t);
          window.__ukToasts.push(o);
        }
      };
      window.__ukToastWache = new MutationObserver(sammeln);
      window.__ukToastWache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__ukToasts.length;
    });
  } catch { return 0; }
}

/** Un refus de porte : le composant passe `e.message` avec le type « err »
 *  (et « warn » pour un champ vide) — le TYPE est le seul fait que tt() ne
 *  traduit pas. */
const istRefus = (t) => !!t && (t.typ === "err" || t.typ === "warn");

/** La reponse de la porte : le premier toast ne apres la marque. On attend
 *  jusqu a `sekunden` ; si rien ne vient, on regarde si la page ECRIT encore
 *  et on attend tant qu elle ecrit (120 s au plus), puis `nachlauf` s de plus
 *  pour le toast qui suit la derniere ecriture. Rend { antwort, toasts, refus,
 *  stumm, nach_s, schreibungen, wache_fehlt }. `wache_fehlt` dit qu aucune
 *  guette n etait armee : un silence lu ainsi est un defaut d INSTRUMENT, et
 *  le `grund` le nomme pour qu on ne l impute pas a l app. */
async function antwortAbwarten(page, marke, { sekunden = 120, nachlauf = 20 } = {}) {
  const t0 = Date.now();
  let wacheFehlt = false;
  const lesen = async () => {
    try {
      const r = await page.evaluate((m) => (window.__ukToasts ? window.__ukToasts.slice(m) : null), marke);
      if (r === null) { wacheFehlt = true; return []; }
      return r;
    } catch { return null; }
  };
  const bisToast = async (s) => {
    const fin = Date.now() + s * 1000;
    for (;;) {
      const l = await lesen();
      if (l && l.length) return l;
      if (Date.now() > fin) return l || [];
      await warten(400);
    }
  };
  let toasts = await bisToast(sekunden);
  let schreibungen = null;
  if (!toasts.length) {
    schreibungen = await schreibungenAbwarten(page, 120);
    toasts = await bisToast(nachlauf);
  }
  const antwort = toasts[0] || null;
  return { antwort, toasts, refus: istRefus(antwort) ? antwort.text : null, stumm: !antwort,
    nach_s: Math.round((Date.now() - t0) / 1000), schreibungen, wache_fehlt: wacheFehlt };
}

/** Le mot d un silence : ce que la recette a attendu, et ce qui volait encore. */
const stummGrund = (geste, a) => `apres « ${geste} », la porte n a rien dit en ${a.nach_s} s : ni accuse (toast data-typ ok) ni refus (err/warn)`
  + (a.wache_fehlt ? " · la guette des toasts n etait pas armee dans la page (defaut d instrument, pas de l app)" : "")
  + (a.schreibungen ? ` · ecritures en vol a la fin de l attente : ${a.schreibungen.ok ? "aucune (retombees a zero)" : `${a.schreibungen.inFlight} apres ${a.schreibungen.sekunden} s`}` : "")
  + ` · toasts lus : ${JSON.stringify(a.toasts).slice(0, 200) || "aucun"}`;

/** Le mot d une reponse, pour un `grund` : l accuse cite, ou le silence. */
const antwortWort = (a) => (!a || a.stumm) ? "la porte n a rien dit" : `la porte a dit « ${a.antwort.text} » (${a.antwort.typ}, apres ${a.nach_s} s)`;

/** LE COMPTEUR RETOMBE A ZERO ENTRE DEUX ECRITURES D UNE MEME COMMANDE :
 *  entre deux reprises de collision la file dort 25 a 250 ms sans rien en vol
 *  (storage.js:1219-1231), et entre le `sGet` et le `sSet` d un maillon rien
 *  n est compte non plus (`__josanInFlight` ne compte que les `storage.set`
 *  DEJA partis, gemeinsam.mjs:899-907). Un creux passager ne se lit donc
 *  pas comme « rien en vol » : on exige DEUX releves a zero separes de
 *  700 ms (lecon mitarbeiter-4), apres un temps mort qui laisse la commande
 *  partir. Rend { erster, zweiter, ok, inFlight }. */
async function schreibungenRuhen(page, sekunden = 120) {
  await warten(1200);
  const a = await schreibungenAbwarten(page, sekunden);
  await warten(700);
  const b = await schreibungenAbwarten(page, sekunden);
  return { erster: a, zweiter: b, ok: !!(a && a.ok && b && b.ok), inFlight: b ? b.inFlight : null };
}

/** Le mot des ecritures avant un rechargement, pour un `grund`. */
const schreibungenWort = (r) => !r ? "non mesurees"
  : r.ok ? `aucune (retombees a zero en ${r.erster.sekunden} s puis ${r.zweiter.sekunden} s)`
    : `${r.inFlight} encore en vol apres ${r.zweiter ? r.zweiter.sekunden : "?"} s — le rechargement a pu couper la file`;

// ============================================================
//  L HORLOGE — VERIFIEE, JAMAIS REMONTEE.
//
//  `heute()` decide le terme qu ecrit ⏹ (`beenden(z.id, heute(), …)`), et
//  `monatSperrePruefen` decide si ↺ est possible. Un lauf joue au 07.10.2026 ;
//  une ancre rejouee seule sous l heure reelle tomberait en septembre, mois
//  que la campagne ferme le 04.10 (REZEPTE §7.23), et les dix gestes
//  rendraient « Monat 2026-09 ist geschlossen » pour une raison d instrument.
//  On ne pose l heure que si le jour n est pas deja le bon : une recette ne
//  remonte jamais le temps (REZEPTE §2.4).
// ============================================================
async function uhrSichern(page) {
  let jetzt = null;
  try { jetzt = await page.evaluate(() => new Date().toISOString()); } catch { jetzt = null; }
  const tag = String(jetzt || "").slice(0, 10);
  if (tag === UHR_TAG) return { tag, gesetzt: false };
  const offset = await uhrSetzen(page, berlin(UHR_TAG, UHR_ZEIT));
  await warten(700);
  let nach = null;
  try { nach = await page.evaluate(() => new Date().toISOString()); } catch { nach = null; }
  return { tag: String(nach || "").slice(0, 10), vorher: tag || null, gesetzt: offset != null,
    uhr_vorhanden: offset != null };
}

// ============================================================
//  ATTEINDRE UN ECRAN — par l id de la vue, jamais par son libelle.
//
//  `naviZu` conclut en comparant le texte de l entree active au libelle
//  allemand ; sous un poste laisse en turc ce verdict est faux vingt secondes
//  durant alors que l ecran EST atteint. `data-view` (pose le 06.09) est
//  unique et qu aucune langue ne traduit ; la classe `on` dit l entree
//  courante. `naviZu` reste le repli si le build servi n a pas l attribut.
// ============================================================
async function zurAnsicht(page, o, vue, gruppe, eintrag) {
  // ============================================================
  //  24.09 — LA BARRE SE LISAIT UNE FOIS, SANS ATTENDRE. Le tour 3 a rendu
  //  CINQ verdicts « aucune barre laterale » en moins d une seconde chacun :
  //  deux en tete du lot, puis, apres le rechargement de vertrag-beenden,
  //  trois de suite. La coquille (`nav.side-nav`, App.jsx) n est montee
  //  qu apres l ecran de demarrage (`.boot`, tant que `!loaded`) et
  //  « Lädt … » (`.laedt`, tant que la session s attribue) ; un second jeu
  //  d ecran tournait en parallele (famine memoire) et ces deux ecrans ont
  //  dure plus longtemps que les 1,5 s de `neuLaden`. Le tour 4, joue seul,
  //  a passe la meme porte partout. Le defaut d instrument etait l attente
  //  NULLE : on attend l element, 240 s, et le motif dit ce que l ecran
  //  montrait a la place.
  // ============================================================
  const schale = await bis(page, () => ({
    nav: !!document.querySelector(".side-nav"),
    boot: !!document.querySelector(".boot"),
    laedt: !!document.querySelector(".laedt"),
    anmeldung: !!document.querySelector("input[type=password]"),
  }), null, (x) => x.nav, 240, 500);
  if (!schale.ok) {
    return { ok: false, grund: `aucune barre laterale (.side-nav) en 240 s — l ecran montre : ${JSON.stringify(schale.lu)}`
      + " (boot = demarrage de l app, laedt = session en attribution, anmeldung = formulaire de connexion)" };
  }
  const etat = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { da: !!b, on: !!(b && b.classList.contains("on")), nav: !!document.querySelector(".side-nav") };
  }, vue);
  if (!etat.nav) return { ok: false, grund: "la barre laterale (.side-nav) a disparu entre deux lectures : la page se recharge" };
  if (etat.da && etat.on) return { ok: true, wie: "deja active" };
  if (!etat.da) {
    const r = await naviZu(page, o, gruppe, eintrag);
    return { ok: !!r.ok, wie: "naviZu (repli : aucun data-view dans ce build)", grund: r.grund };
  }
  // Le groupe d abord, comme une main le ferait.
  await page.evaluate(() => {
    for (const h of document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-h")) {
      const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
      if (!items || items.getClientRects().length === 0) h.click();
    }
  });
  await warten(600);
  const clic = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, vue);
  if (!clic) return { ok: false, grund: `aucune entree de menu ne porte data-view="${vue}"` };
  const r = await bis(page, (v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return { on: !!(b && b.classList.contains("on")) };
  }, vue, (x) => x.on, 25);
  return { ok: r.ok, wie: "data-view",
    grund: r.ok ? undefined : `l entree « ${eintrag} » (data-view="${vue}") ne devient pas active en 25 s` };
}

/** L ecran Unterkunft, pret : ses quatre onglets sont rendus. */
async function zumModul(page, o) {
  const u = await uhrSichern(page);
  const nav = await zurAnsicht(page, o, "unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft");
  if (!nav.ok) return { ...nav, uhr: u };
  const pret = await bis(page, () => ({
    reiter: document.querySelectorAll(".uk-bereich .seg2.wide button").length,
  }), null, (x) => x.reiter >= 4, 30);
  return pret.ok ? { ok: true, wie: nav.wie, uhr: u }
    : { ok: false, uhr: u, grund: `l ecran Unterkunft est actif mais ses onglets (.uk-bereich .seg2.wide button) ne sont pas rendus en 30 s (lu : ${JSON.stringify(pret.lu)})` };
}

/** Un onglet du module, choisi par son PICTOGRAMME (hors tt(), donc jamais
 *  traduit), et attendu par la section que cet onglet est seul a rendre. */
async function reiter(page, o, bild, abschnitt) {
  const clic = await page.evaluate((b) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const els = [...document.querySelectorAll(".uk-bereich .seg2.wide button")];
    const el = els.find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, vorhanden: els.map((x) => n(x.innerText)) };
    if (el.classList.contains("on")) return { ok: true, schon: true };
    el.scrollIntoView({ block: "center", behavior: "instant" }); el.click();
    return { ok: true, schon: false };
  }, bild);
  if (!clic.ok) return { ok: false, grund: `aucun onglet « ${bild} » dans .uk-bereich .seg2.wide (rendus : ${JSON.stringify(clic.vorhanden || [])})` };
  const pret = await bis(page, (a) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return {
      skelett: !!document.querySelector(".uk-bereich .skel-karte"),
      abschnitt: [...document.querySelectorAll(".uk-bereich section.sec .sec-n")].some((s) => n(s.innerText) === a),
    };
  }, abschnitt, (x) => !x.skelett && x.abschnitt, 40);
  return pret.ok ? { ok: true }
    : { ok: false, grund: `l onglet « ${bild} » ne rend pas sa section « ${abschnitt} » en 40 s (lu : ${JSON.stringify(pret.lu)})` };
}

const zuBaustellen = async (page, o) => {
  const m = await zumModul(page, o); if (!m.ok) return m;
  const r = await reiter(page, o, "🏗", "🔗");
  return r.ok ? { ok: true, uhr: m.uhr } : { ...r, uhr: m.uhr };
};
const zuVertraege = async (page, o) => {
  const m = await zumModul(page, o); if (!m.ok) return m;
  const r = await reiter(page, o, "📄", "⚙");
  return r.ok ? { ok: true, uhr: m.uhr } : { ...r, uhr: m.uhr };
};

/** Le rechargement : il prouve que l ecriture a QUITTE le navigateur.
 *  On attend d abord que la file soit vide — en deux releves, 120 s au plus
 *  (§7.16 : un rechargement pendant une ecriture la coupe ; 90 s ne
 *  suffisaient pas sous le balayage) —, puis on revient a l onglet vise.
 *  `schreibungen` dit ce qui volait encore : un fait qui manque ensuite se
 *  nomme avec ce chiffre, jamais sans. */
async function neuLaden(page, o, wohin) {
  // 24.09 : 240 s, la regle commune du bloc BE.
  const ruhe = await schreibungenRuhen(page, 240);
  try { await page.reload({ waitUntil: "networkidle2" }); }
  catch (e) { return { ok: false, schreibungen: ruhe, grund: `le rechargement a echoue : ${String((e && e.message) || e).slice(0, 120)}` }; }
  await warten(1500);
  const nav = wohin === "🏗" ? await zuBaustellen(page, o) : await zuVertraege(page, o);
  return { ...nav, schreibungen: ruhe };
}

// ============================================================
//  LE CLIC — SUR LA FEUILLE, ET DANS LA FENETRE.
//
//  Deux faux verts de la maison se ferment ici. Le premier : le clic tombait
//  sur l EMBALLAGE, un div parent au meme texte que son bouton ; on ne vise
//  donc que des BUTTON, pris dans une cellule ou une carte nommee. Le second :
//  un element hors ecran reste « clique » sans effet ; on mesure le rectangle
//  ET ce que `elementFromPoint` trouve au centre, et on le rend dans `lu` —
//  un vert dont le clic n a pas touche sa cible reste tracable.
// ============================================================
async function knopfKlicken(page, { sel = null, wurzel = null, bild = null, nth = 0 }) {
  return page.evaluate(({ sel, wurzel, bild, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    let el = null, alle = [];
    if (sel) {
      el = document.querySelector(sel);
      if (!el) return { ok: false, grund: `aucun element « ${sel} » a l ecran` };
    } else {
      const w = wurzel ? document.querySelector(wurzel) : document.body;
      if (!w) return { ok: false, grund: `aucun element « ${wurzel} » a l ecran` };
      alle = [...w.querySelectorAll("button")].filter((b) => b.getClientRects().length > 0);
      el = (bild ? alle.filter((b) => n(b.innerText).startsWith(bild)) : alle)[nth];
    }
    if (!el) return { ok: false, grund: `aucun bouton « ${bild || "(tous)"} » n°${nth} dans « ${wurzel || "la page"} »`,
      vorhanden: alle.map((b) => n(b.innerText).slice(0, 40)).slice(0, 16) };
    if (el.disabled || el.getAttribute("aria-disabled") === "true")
      return { ok: false, grund: `le bouton « ${n(el.innerText).slice(0, 40)} » est desactive (title : « ${n(el.title)}  »)` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton n a aucune surface a l ecran" };
    const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
    const oben = document.elementFromPoint(cx, cy);
    const getroffen = !!oben && (oben === el || el.contains(oben) || oben.contains(el));
    el.click();
    return { ok: true, label: n(el.innerText).slice(0, 60), getroffen,
      punkt: { x: cx, y: cy, im_fenster: cy >= 0 && cy <= window.innerHeight } };
  }, { sel, wurzel, bild, nth });
}

// ============================================================
//  LA BOITE DE LA MAISON (Bestaetigen.jsx) — un geste arrete sur une
//  question ne rend ni erreur ni compte (10e forme du faux vert). On la LIT,
//  on la REMPLIT, on la CONFIRME, et on verifie qu elle s est REFERMEE.
//
//  ON MESURE AUSSI LE MOTIF OBLIGATOIRE, qui est une clause de six de ces
//  fiches : le bouton principal est-il FERME tant que le champ est vide, et
//  s ouvre-t-il apres ? C est le seul fait qui prouve « Pflicht » a l ecran ;
//  le libelle « (Pflicht) », lui, est traduit.
//
//  DEUX CHAMPS PEUVENT COEXISTER, ET ILS PORTENT LA MEME CLASSE.
//  `Bestaetigen.jsx` rend le champ du MOTIF (`eingabe`, l. 104-112) et le
//  champ du MOT de securite (`wort`, l. 120-124) avec le MEME `inp frage-voll`,
//  chacun dans son `.frage-blk`. Leurs libelles passent tous deux par tt() et
//  sortent en six langues : aucun mot allemand ne peut servir a les separer.
//  Le seul discriminant qui ne depende d aucune langue est la BALISE et un
//  ATTRIBUT :
//    · le MOTIF est un `textarea.frage-voll` (quand `eingabe.mehrzeilig`), ou
//      un `input.frage-voll` SANS `autocapitalize="characters"` ;
//    · le MOT est TOUJOURS un `input.frage-voll` AVEC
//      `autocapitalize="characters"`, et son `placeholder` EST le mot a taper
//      (l. 124) — on n a donc jamais a deviner ce qu il faut y ecrire.
//  Dans le DOM le bloc du motif vient toujours avant celui du mot : on RELEVE
//  cet ordre (`motiv_vor_wort`) pour le compte rendu, mais on ne choisit
//  jamais un champ par son rang — un rang se deplace, un attribut non.
//
//  `frei` exige les DEUX (`wortStimmt(wort, …) && textOk`, l. 46-47) : on
//  remplit donc tout ce que la boite demande AVANT de regarder le bouton. Et
//  si le bouton reste ferme apres cela, c est un FAIT QU ON DIT — on ne force
//  pas un clic sur un bouton desactive, on ne parle pas au magasin
//  par-dessus l ecran : le `grund` nomme le champ reste vide et recopie le
//  `title` du bouton, qui dit lui-meme CE QUI MANQUE (l. 146-149).
// ============================================================

/** Pose une valeur dans UN champ de la boite, par le setter natif du
 *  prototype puis un `input` qui bouillonne : ces champs sont CONTROLES par
 *  React (`value={freitext}` / `value={wortEingabe}`), et une affectation de
 *  `.value` ne passerait jamais par leur `onChange`.
 *
 *  Le resolveur est RECOPIE dans la page (aucun eval, aucune fonction passee
 *  en chaine : une CSP qui l interdit ferait rougir dix gestes pour une raison
 *  etrangere a l app). */
async function frageFeldSetzen(page, rolle, wert) {
  return page.evaluate(({ rolle, wert }) => {
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { ok: false, grund: "la boite s est refermee avant la saisie" };
    const el = rolle === "wort"
      ? m.querySelector('input.frage-voll[autocapitalize="characters"]')
      : (m.querySelector("textarea.frage-voll")
        || [...m.querySelectorAll("input.frage-voll")].find((e) => e.getAttribute("autocapitalize") !== "characters")
        || null);
    if (!el) return { ok: false, grund: `aucun champ « ${rolle} » dans la boite` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, wert: String(el.value), tag: el.tagName };
  }, { rolle, wert });
}

/** REFERMER LA BOITE QUAND ON RENONCE (23.09.2026).
 *
 *  Depuis que les boites de suppression exigent un motif, une boite dont le
 *  champ reste vide NE SE FERME PLUS D ELLE-MEME : son bouton principal est
 *  `disabled` tant que `textOk` est faux (Bestaetigen.jsx, ancre
 *  `const textOk =`). Chaque chemin d abandon de `frageBeantworten` rendait
 *  la main sans rien refermer : la modale restait posee sur la page, son
 *  voile `.modal-bg` couvrait tout, et les gestes SUIVANTS du lot rougissaient
 *  les uns apres les autres pour une raison qui n etait pas la leur — un lot
 *  entier perdu sur un seul abandon.
 *
 *  On referme donc par les DEUX portes que le composant offre, dans l ordre
 *  de sa preference : le bouton non principal de `.m-actions` (c est
 *  « Abbrechen », rendu en premier et jamais `disabled`, Bestaetigen.jsx
 *  ancre `{!geheimnis && (`), sinon la touche Echap, que le composant ecoute
 *  (ancre `e.key === "Escape"`). Aucune des deux n ecrit quoi que ce soit.
 *  On ne vise JAMAIS le libelle : il est traduit en six langues. */
async function frageSchliessen(page) {
  const parKnopf = await page.evaluate(() => {
    const m = document.querySelector(".modal.frage-box");
    if (!m) return "aucune boite";
    const b = [...m.querySelectorAll(".m-actions button")].find((x) => !x.classList.contains("btn-prim") && !x.disabled);
    if (!b) return "aucun bouton d abandon";
    b.click();
    return "ferme par le bouton d abandon";
  });
  if (parKnopf === "aucune boite" || parKnopf === "ferme par le bouton d abandon") {
    await warten(250);
    const reste = await page.evaluate(() => !!document.querySelector(".modal.frage-box"));
    if (!reste) return { ok: true, wie: parKnopf };
  }
  // Repli : la touche que le composant ecoute lui-meme.
  try { await page.keyboard.press("Escape"); } catch { /* le clavier peut manquer : on le dit plus bas */ }
  await warten(250);
  const nochDa = await page.evaluate(() => !!document.querySelector(".modal.frage-box"));
  return nochDa
    ? { ok: false, wie: parKnopf, grund: "la boite reste POSEE apres le bouton d abandon et apres Echap : les gestes suivants de ce lot joueront sous son voile" }
    : { ok: true, wie: "ferme par Echap" };
}

async function frageBeantworten(page, eingabe, { sekunden = 10 } = {}) {
  // Tout abandon referme la boite avant de rendre la main : voir
  // `frageSchliessen`. Sans cela, un seul renoncement condamne le reste du lot.
  const aufgeben = async (r) => ({ ...r, boite_geschlossen: await frageSchliessen(page) });
  const da = await bis(page, () => ({ offen: !!document.querySelector(".modal.frage-box") }), null, (x) => x.offen, sekunden);
  if (!da.ok) return { ok: false, grund: `aucune boite « .modal.frage-box » ne s est ouverte en ${sekunden} s` };
  const vorher = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    if (!m) return { da: false };
    const ok = m.querySelector(".m-actions .btn-prim");
    // LE MOT : l attribut, jamais le libelle ni le rang.
    const wortFeld = m.querySelector('input.frage-voll[autocapitalize="characters"]');
    // LE MOTIF : le textarea, ou le premier input QUI N EST PAS le champ du mot.
    const feld = m.querySelector("textarea.frage-voll")
      || [...m.querySelectorAll("input.frage-voll")].find((e) => e.getAttribute("autocapitalize") !== "characters")
      || null;
    return { da: true,
      titel: n((m.querySelector(".modal-h b") || {}).innerText),
      text: n((m.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
      label: n((m.querySelector(".frage-lbl") || {}).innerText).slice(0, 120),
      labels: [...m.querySelectorAll(".frage-blk .frage-lbl")].map((x) => n(x.innerText).slice(0, 120)),
      bloecke: m.querySelectorAll(".frage-blk").length,
      feldDa: !!feld, mehrzeilig: !!(feld && feld.tagName === "TEXTAREA"),
      vorgabe: feld ? String(feld.value || "") : null,
      // Le champ du mot, et LE MOT LUI-MEME : c est son placeholder.
      wortFeld: !!wortFeld, wort: wortFeld ? String(wortFeld.placeholder || "") : null,
      wort_vorgabe: wortFeld ? String(wortFeld.value || "") : null,
      // L ordre du DOM, releve mais jamais utilise pour choisir.
      motiv_vor_wort: (feld && wortFeld)
        ? !!(feld.compareDocumentPosition(wortFeld) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
      okLabel: ok ? n(ok.innerText) : null,
      ok_gesperrt: !!(ok && ok.disabled),
      ok_titel: ok ? n(ok.title) : null,
      gefahr: n((m.querySelector(".antrag-ic") || {}).innerText) === "🗑",
    };
  });
  if (!vorher.da) return { ok: false, grund: "la boite s est refermee avant d etre lue" };
  // ---- ① le MOTIF (`eingabe`) ----
  if (eingabe != null) {
    if (!vorher.feldDa) {
      return await aufgeben({ ok: false, gelesen: vorher,
        grund: "la boite n offre aucun champ de saisie libre (« textarea.frage-voll », ou « input.frage-voll » sans autocapitalize=\"characters\") alors que la fiche en attend un"
          + (vorher.wortFeld ? ` — le seul champ rendu est celui du MOT a taper (placeholder « ${vorher.wort} »), et on n y ecrit pas un motif` : "") });
    }
    const pose = await frageFeldSetzen(page, "motiv", String(eingabe));
    if (!pose.ok) return await aufgeben({ ok: false, gelesen: vorher, grund: `le champ libre de la boite n a pas pu recevoir sa valeur : ${pose.grund}` });
    await warten(400);   // React rouvre le bouton apres la saisie
  }
  // ---- ② le MOT de securite (`wort`), quand la boite en exige un ----
  //  Il coexiste avec le motif (Notation « Standard », Fuhrpark « Fahrzeug
  //  löschen ») : `frei` exige les deux, donc on remplit les deux.
  let wortPose = null;
  if (vorher.wortFeld) {
    if (!vorher.wort) {
      return await aufgeben({ ok: false, gelesen: vorher,
        grund: "la boite exige un mot de securite, mais son champ ne porte aucun placeholder : le mot a taper n est lisible nulle part a l ecran (Bestaetigen.jsx:124)" });
    }
    wortPose = await frageFeldSetzen(page, "wort", vorher.wort);
    if (!wortPose.ok) return await aufgeben({ ok: false, gelesen: vorher, grund: `le champ du mot « ${vorher.wort} » n a pas pu recevoir sa valeur : ${wortPose.grund}` });
    await warten(400);
  }
  const nachher = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    const ok = m && m.querySelector(".m-actions .btn-prim");
    const wortFeld = m && m.querySelector('input.frage-voll[autocapitalize="characters"]');
    const feld = m && (m.querySelector("textarea.frage-voll")
      || [...m.querySelectorAll("input.frage-voll")].find((e) => e.getAttribute("autocapitalize") !== "characters")
      || null);
    return { ok_gesperrt: !!(ok && ok.disabled), ok_titel: ok ? n(ok.title) : null,
      wert: feld ? String(feld.value || "") : null,
      wort_wert: wortFeld ? String(wortFeld.value || "") : null };
  });
  // ============================================================
  //  LE BOUTON FERME EST UN FAIT, PAS UN OBSTACLE A CONTOURNER.
  //  Tout ce que la boite demandait a ete rempli. S il reste ferme, on ne
  //  clique pas dessus et on n appelle pas la porte du magasin par-dessus
  //  l ecran : on RAPPORTE, en citant le champ reste vide et le `title` du
  //  bouton, qui nomme lui-meme ce qui manque (Bestaetigen.jsx:146-149).
  // ============================================================
  if (nachher.ok_gesperrt) {
    return await aufgeben({ ok: false, gelesen: { ...vorher, nach_eingabe: nachher },
      grund: `le bouton « ${vorher.okLabel} » de la boite « ${vorher.titel} » reste DESACTIVE apres avoir rempli tout ce qu elle demande`
        + ` (champ libre : ${vorher.feldDa ? `« ${nachher.wert} »` : "aucun"}`
        + (vorher.wortFeld ? ` · mot : « ${nachher.wort_wert} » pour le mot demande « ${vorher.wort} »` : " · aucun mot exige")
        + `) · le bouton dit pourquoi : « ${nachher.ok_titel || "(aucun title)"} »` });
  }
  const clic = await knopfKlicken(page, { sel: ".modal.frage-box .m-actions .btn-prim" });
  if (!clic.ok) return await aufgeben({ ok: false, gelesen: { ...vorher, nach_eingabe: nachher }, grund: `le bouton principal de la boite : ${clic.grund}` });
  // ============================================================
  //  « REFERMEE » NE VEUT PAS DIRE « PLUS AUCUNE BOITE ».
  //
  //  La correction d un montant pose DEUX questions a la suite (le montant,
  //  puis le motif) : `korrigieren` rappelle `frage()` des que la premiere
  //  est resolue, et l hote peut monter la seconde dans le meme rendu.
  //  Exiger « plus aucune .modal.frage-box » rendrait alors FAIL une premiere
  //  boite parfaitement validee. Le fait qu on attend est donc : la boite a
  //  disparu, OU ce n est plus la meme (son titre a change).
  // ============================================================
  const weg = await bis(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const m = document.querySelector(".modal.frage-box");
    return { offen: !!m, titel: m ? n((m.querySelector(".modal-h b") || {}).innerText) : null, vorher: t };
  }, vorher.titel, (x) => !x.offen || x.titel !== x.vorher, 15);
  const gelesen = { ...vorher, nach_eingabe: nachher, bestaetigt_mit: clic.label, klick: clic.getroffen,
    weiter_gefragt: !!(weg.ok && weg.lu && weg.lu.offen),
    wort_gesetzt: wortPose ? wortPose.wert : null,
    // « Pflicht » ne se prouve qu ainsi : ferme avant la saisie, ouvert apres.
    // Avec un mot exige, le verrou de depart peut venir des DEUX champs : on
    // rend donc aussi `wort_verlangt`, pour que le lecteur n impute pas au
    // motif seul un bouton que le mot fermait aussi.
    pflicht_erzwungen: vorher.ok_gesperrt === true && nachher.ok_gesperrt === false,
    wort_verlangt: vorher.wortFeld ? vorher.wort : null };
  return { ok: weg.ok, gelesen,
    grund: weg.ok ? undefined : "la boite est restee ouverte, inchangee, apres le clic sur son bouton principal" };
}

// ============================================================
//  LES LECTURES D ECRAN — ce que la page REDIT, cellule par cellule.
// ============================================================

/** L onglet Baustellen : les Zuordnungen vivantes par maison, et la liste
 *  « Beendete Zuordnungen » avec l id que porte son ↺.
 *
 *  LE PIEGE DE LA PREMIERE CELLULE : elle porte le nom du chantier PUIS, le
 *  cas echeant, la pastille « bevorstehend » / « abgelaufen ». Un `innerText`
 *  entier ramasserait les deux et aucune ligne ne se retrouverait par son
 *  nom. On lit le premier NOEUD DE TEXTE, qui est le chantier seul. */
const zuordnungenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ersterText = (td) => {
    if (!td) return "";
    for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
    return n(td.innerText);
  };
  const w = document.querySelector(".uk-bereich");
  if (!w) return null;
  const aktiv = [];
  for (const k of w.querySelectorAll(".uk-karte")) {
    if (!k.querySelector("table tbody tr")) continue;          // la carte « + Neue Zuordnung » n a pas de table
    const haus = n((k.querySelector(".uk-name") || {}).innerText);
    const bilanz = [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: n(c.className) }));
    for (const tr of k.querySelectorAll("table tbody tr")) {
      const tds = [...tr.querySelectorAll("td")];
      const felder = [...tr.querySelectorAll("input")].map((i) => String(i.value));
      aktiv.push({ haus, bilanz: bilanz.map((b) => b.text),
        baustelle: ersterText(tds[0]),
        marken: [...tr.querySelectorAll(".wchip")].map((c) => n(c.innerText)),
        von: n(tds[1] && tds[1].innerText), bis: n(tds[2] && tds[2].innerText),
        geplant: felder[0] != null ? felder[0] : null,
        tatsaechlich: felder[1] != null ? felder[1] : null,
        hatBeenden: !!(tds[5] && tds[5].querySelector("button")) });
    }
  }
  // ============================================================
  //  UN <details> FERME NE REND PAS SON CONTENU. Chrome saute la mise en
  //  page de ce qui est sous le resume, et `innerText` — qui lit la MISE EN
  //  PAGE — rend « » pour chaque cellule. Le second tour lisait ainsi deux
  //  lignes closes bien reelles comme `{baustelle:"", bis:""}`, n y trouvait
  //  jamais la sienne et accusait l ecran ; puis, ne reconnaissant pas sa
  //  Zuordnung d essai close, en fabriquait une deuxieme (« BE-Probe
  //  Zuordnung 2 »). Les colonnes, elles, sont bien Unterkunft · Baustelle ·
  //  von · beendet zum · geplant · gestes (UnterkunftZuordnungen.jsx:244-264).
  //  On lit ces cellules par `textContent`, qui ne depend pas du rendu ; le
  //  ↺ et son `data-testid` se trouvent de la meme facon, ouvert ou ferme.
  // ============================================================
  const det = w.querySelector("details.uk-beendete");
  const beendete = det ? [...det.querySelectorAll("table tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const b = tr.querySelector('button[data-testid^="zuordnung-wieder-"]');
    return { haus: n(tds[0] && tds[0].textContent), baustelle: n(tds[1] && tds[1].textContent),
      von: n(tds[2] && tds[2].textContent), beendetZum: n(tds[3] && tds[3].textContent),
      geplant: n(tds[4] && tds[4].textContent),
      id: b ? String(b.getAttribute("data-testid")).replace("zuordnung-wieder-", "") : null,
      hatZurueck: !!b };
  }) : [];
  return { aktiv, beendete, beendeteDa: !!det, beendeteOffen: !!(det && det.open),
    anzahlAktiv: aktiv.length, anzahlBeendet: beendete.length,
    formularDa: !!w.querySelector('input[list="ukz-baustellen"]') };
});

/** L onglet Verträge : les cartes de contrat et, sous chacune, son echeancier.
 *  Une carte de contrat porte « 📄 » dans son `.uk-name` ; la carte du
 *  formulaire porte « + », et ne se confond donc pas. */
const vertraegeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const w = document.querySelector(".uk-bereich");
  if (!w) return null;
  const karten = [...w.querySelectorAll(".uk-karte")]
    .filter((k) => n((k.querySelector(".uk-name") || {}).innerText).startsWith("📄"));
  return {
    formularDa: [...w.querySelectorAll(".fgrid")]
      .some((f) => f.querySelector('input[type="date"]') && f.querySelector('input[step="0.01"]')),
    vertraege: karten.map((k) => ({
      name: n((k.querySelector(".uk-name") || {}).innerText),
      dim: k.classList.contains("uk-karte-dim"),
      chips: [...k.querySelectorAll(".uk-kopf .wchip")].map((c) => ({ text: n(c.innerText), klasse: n(c.className) })),
      fakten: n((k.querySelector(".uk-fakten") || {}).innerText).slice(0, 240),
      akt: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
      nurLesen: !!k.querySelector(".uk-akt .hint"),
      zahlungen: [...k.querySelectorAll("table tbody tr")].map((tr) => {
        const tds = [...tr.querySelectorAll("td")];
        const chip = tds[4] && tds[4].querySelector(".wchip");
        return { monat: n(tds[0] && tds[0].innerText), soll: n(tds[1] && tds[1].innerText),
          ist: n(tds[2] && tds[2].innerText), differenz: n(tds[3] && tds[3].innerText),
          stand: chip ? n(chip.innerText) : null, standKlasse: chip ? n(chip.className) : null,
          gesten: [...(tds[5] ? tds[5].querySelectorAll("button") : [])].map((b) => n(b.innerText)) };
      }),
    })),
  };
});

/** Le panneau Regeln (section « ⚙ ») : ses trois valeurs, lues sous leur
 *  pictogramme — les libelles, eux, sont traduits. */
const regelnLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll(".uk-bereich section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
  if (!sec) return null;
  const werte = {};
  for (const sp of sec.querySelectorAll(".uk-fakten > span")) {
    const t = n(sp.innerText);
    const b = n((sp.querySelector("b") || {}).innerText);
    if (t.startsWith("📏")) werte.bedarfAbStufe = b;
    else if (t.startsWith("📉")) werte.warnAuslastung = b;
    else if (t.startsWith("⏰")) werte.vertragWarnTage = b;
  }
  return { da: true, werte, zeile: n((sec.querySelector(".uk-fakten") || {}).innerText).slice(0, 220),
    formOffen: !!sec.querySelector(".fgrid"),
    hatAendern: [...sec.querySelectorAll(".uk-fakten button")].some((b) => n(b.innerText).startsWith("✏")) };
});

// ============================================================
//  LES FABRIQUES DE PRECONDITIONS, A L ECRAN.
//
//  Chaque ancre se rejoue SEULE (be-lauf --anker) : aucune ne peut supposer
//  qu une autre est passee avant elle. Celles qui ferment, rouvrent ou
//  corrigent fabriquent donc elles-memes la piece qu elles vont toucher, par
//  le geste meme de l ecran, jamais par la base.
// ============================================================

/** Pose une valeur dans UN champ d un formulaire du module.
 *
 *  UN CHAMP PAR APPEL, ET C EST LA REGLE. Les formulaires de cet ecran sont
 *  controles par un seul `useState` et chaque `onChange` fait
 *  `setForm({ ...form, x })` en fermant sur le `form` du RENDU COURANT :
 *  six champs poses dans le meme bloc synchrone se referment tous sur le
 *  meme etat, et seul le dernier survit au re-rendu. Un appel par champ
 *  laisse React rendre entre deux, comme un doigt le ferait.
 *
 *  09.10.2026, audit lot 1 : le formulaire « regeln » se reconnaissait a
 *  son `option[value="fern"]` ; « Bedarf ab Entfernung » est devenu une
 *  JosanWahl (UnterkunftVertraege.jsx l.349) dont les valeurs ne sont plus
 *  dans le DOM, et le panneau passait pour jamais ouvert. Il se reconnait
 *  desormais a son champ « Warnung unterbelegt » (`min="0.05"`, l.355), le
 *  seul de l ecran. */
async function feldSetzen(page, rolle, feldSel, nth, wert) {
  const r = await page.evaluate(({ rolle, feldSel, nth, wert }) => {
    // resolveur RECOPIE (aucun eval dans la page)
    const formVon = (x) => {
      if (x === "zuordnung") { const a = document.querySelector('input[list="ukz-baustellen"]'); return a && a.closest(".fgrid"); }
      if (x === "vertrag") return [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((f) => f.querySelector('input[type="date"]') && f.querySelector('input[step="0.01"]')) || null;
      if (x === "regeln") { const o = document.querySelector('.uk-bereich .fgrid input[type="number"][min="0.05"]'); return o && o.closest(".fgrid"); }
      if (x === "brett") return document.querySelector("section.anschlaege .an-form");
      if (x === "chat") return document.querySelector(".chat-input");
      return null;
    };
    const form = formVon(rolle);
    if (!form) return { ok: false, grund: `le formulaire « ${rolle} » n est pas rendu a l ecran` };
    const els = [...form.querySelectorAll(feldSel)].filter((e) => e.getClientRects().length > 0);
    const el = els[nth];
    if (!el) return { ok: false, grund: `aucun champ « ${feldSel} » n°${nth} dans le formulaire « ${rolle} » (${els.length} rendu(s))` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, wert: String(el.value), optionen: el.tagName === "SELECT" ? [...el.options].map((o) => o.value).slice(0, 12) : null };
  }, { rolle, feldSel, nth, wert });
  await warten(160);   // le re-rendu de React, avant le champ suivant
  return r;
}

/** Le bouton d envoi d un formulaire du module (`.fakt .btn-prim`). */
async function formularSenden(page, rolle) {
  return page.evaluate((rolle) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const formVon = (x) => {
      if (x === "zuordnung") { const a = document.querySelector('input[list="ukz-baustellen"]'); return a && a.closest(".fgrid"); }
      if (x === "vertrag") return [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((f) => f.querySelector('input[type="date"]') && f.querySelector('input[step="0.01"]')) || null;
      if (x === "regeln") { const o = document.querySelector('.uk-bereich .fgrid input[type="number"][min="0.05"]'); return o && o.closest(".fgrid"); }
      if (x === "brett") return document.querySelector("section.anschlaege .an-form");
      if (x === "chat") return document.querySelector(".chat-input");
      return null;
    };
    const form = formVon(rolle);
    if (!form) return { ok: false, grund: `le formulaire « ${rolle} » n est pas rendu a l ecran` };
    const b = form.querySelector("button.btn-prim");
    if (!b) return { ok: false, grund: `le formulaire « ${rolle} » n a pas de bouton principal (button.btn-prim)` };
    if (b.disabled) return { ok: false, grund: `le bouton du formulaire « ${rolle} » est desactive` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton du formulaire n a aucune surface a l ecran" };
    const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    b.click();
    return { ok: true, label: n(b.innerText), getroffen: !!oben && (oben === b || b.contains(oben) || oben.contains(b)) };
  }, rolle);
}

// ============================================================
//  24.09 — LA ZUORDNUNG D ESSAI, SUR UNE MAISON D ESSAI, ET SON RETRAIT.
//
//  CE QUE LE TOUR 4 A MESURE (registre BEWEIS-BE-unterkunft, 23.09 20 h 21) :
//   · `zuordnung-wieder-oeffnen` FAIL — la porte a dit « Zuordnung wieder
//     geöffnet — die Baustelle trägt ihren Anteil wieder » (ok, 11 s), et la
//     table active portait bien la ligne rouverte (`nochAktiv: true`) ; mais
//     « Beendete Zuordnungen » portait ENCORE une ligne du meme nom
//     (`beendetDa: true`) : TROIS Zuordnungen « BE-Probe Zuordnung » vivaient
//     sur VT2609-U01 Mannheim (159c1835…, 0cc7bf78…, bccf55b9…), nees des
//     tours precedents, quand les closes se lisaient vides sous un <details>
//     ferme et que `freierName` rendait trois fois le meme nom. La recette
//     jugeait PAR LE NOM : l app avait rouvert la bonne ligne, l instrument
//     ne pouvait pas le voir.
//   · `zuordnung-beenden` BLOCKED — meme cause en amont : la precondition a
//     rouvert 159c1835 (reponse ok), a attendu « plus aucune close de ce
//     nom » (impossible, il en restait deux), puis a voulu en fabriquer une
//     quatrieme et n a pas trouve d option de maison dans le formulaire, lu
//     UNE fois, sans attente, apres 45 s d ecran mouvant.
//   · Et les deux posaient sur une maison DU MONDE (la premiere option du
//     choix), sans jamais rien retirer.
//
//  LA CONCEPTION, DESORMAIS :
//   ① la porte de retour finale (le 🗑 d une maison) est MESUREE avant de
//     poser (`hausTuerMessen`, lot 1) ; sans elle, rien n est pose ;
//   ② les restes d un tour coupe (maisons « BE-UK zuordnung-l2 <jour> »)
//     sont detruits d abord ;
//   ③ une maison d essai neuve, puis SUR ELLE une Zuordnung d essai (0 tete,
//     07.10 → 31.10, Baustelle marquee) ; la ligne se designe par SA maison
//     et SA Baustelle — uniques par construction — et, close, par l id que
//     porte son ↺ ;
//   ④ le geste mesure, relu sans recharger (par element, 240 s), puis la
//     file a zero, UN rechargement, relu ;
//   ⑤ le retrait : le 🗑 de la maison (cascade des Zuordnungen), relu sur
//     l onglet Unterkünfte apres rechargement, puis sur l onglet Baustellen
//     (ni ligne active ni ligne close de cette maison).
// ============================================================

/** La lecture d UNE Zuordnung d essai : les lignes actives de la carte de
 *  SA maison qui portent SA Baustelle, et les lignes closes (lues par
 *  `textContent`, <details> ferme ou non) de cette maison et de cette
 *  Baustelle, avec l id de leur ↺. Script de page, sans eval. */
const probeLageScript = ({ haus, name }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ersterText = (td) => {
    if (!td) return "";
    for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
    return n(td.innerText);
  };
  const w = document.querySelector(".uk-bereich");
  if (!w) return { bereich: false };
  const karte = [...w.querySelectorAll(".uk-karte")]
    .find((k) => k.querySelector("table tbody tr") && n((k.querySelector(".uk-name") || {}).innerText).includes(haus)) || null;
  const aktiv = karte ? [...karte.querySelectorAll("table tbody tr")]
    .filter((tr) => ersterText(tr.querySelector("td")) === name)
    .map((tr) => {
      const tds = [...tr.querySelectorAll("td")];
      const felder = [...tr.querySelectorAll("input")].map((i) => String(i.value));
      return { von: n(tds[1] && tds[1].innerText), bis: n(tds[2] && tds[2].innerText),
        geplant: felder[0] != null ? felder[0] : null, tatsaechlich: felder[1] != null ? felder[1] : null,
        marken: [...tr.querySelectorAll(".wchip")].map((c) => n(c.innerText)),
        hatBeenden: !!(tds[5] && tds[5].querySelector("button")) };
    }) : [];
  const det = w.querySelector("details.uk-beendete");
  const beendet = det ? [...det.querySelectorAll("table tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const b = tr.querySelector('button[data-testid^="zuordnung-wieder-"]');
    return { haus: n(tds[0] && tds[0].textContent), baustelle: n(tds[1] && tds[1].textContent),
      von: n(tds[2] && tds[2].textContent), beendetZum: n(tds[3] && tds[3].textContent),
      id: b ? String(b.getAttribute("data-testid")).replace("zuordnung-wieder-", "") : null, hatZurueck: !!b };
  }).filter((z) => z.haus.includes(haus) && z.baustelle === name) : [];
  return { bereich: true, karteDa: !!karte, aktiv, beendet,
    formularDa: !!w.querySelector('input[list="ukz-baustellen"]'),
    inFlight: typeof window.__josanInFlight === "number" ? window.__josanInFlight : null };
};
const probeLage = (page, haus, name) => page.evaluate(probeLageScript, { haus, name });

/** LA MAISON D ESSAI ET SA ZUORDNUNG, dans l etat voulu (« aktiv » ou
 *  « beendet »). Rend { ok, haus, name, id?, tuer, vorab, grund } ; `haus`
 *  est rendu des que la maison existe, pour que l ancre la retire meme
 *  quand la suite echoue. */
async function zuordnungProbeBauen(page, o, { verlangt = "aktiv" } = {}) {
  const name = PROBE_ZUORDNUNG_L2;
  // ① la porte de retour finale, AVANT de poser.
  const tuer = await hausTuerMessen(page, o);
  if (!tuer.ok) return { ok: false, tuer, grund: `porte de retour absente, rien n a ete pose : ${tuer.grund}` };
  // ② les restes d un tour coupe.
  const vorab = await hausProbeRueckbau(page, o, PROBE_HAUS_PRAEFIX,
    motiv("vorbedingung", "BE-Probe: Rest eines unterbrochenen Laufs, vor der neuen Probe-Zuordnung entfernt"));
  if (!vorab.ok) return { ok: false, tuer: tuer.lu, vorab, grund: `une maison d essai d un tour precedent ne se laisse pas retirer, rien de neuf n est pose : ${vorab.grund}` };
  // ③ la maison d essai.
  const h = await hausProbeAnlegen(page, o, PROBE_HAUS_MARKE, UHR_TAG, {
    adresse: "Probeweg 2, 67655 Kaiserslautern", kontakt: "0631 777777", km: 1, plaetze: 2, kostenMonat: 0,
    notiz: `${SPUR} · Haus der Probe-Zuordnung, wird im selben Geste wieder entfernt`,
  });
  if (!h.ok) return { ok: false, tuer: tuer.lu, vorab: vorab.geloescht, grund: `la maison d essai n a pas pu etre creee : ${h.grund}` };
  const haus = h.name;
  const basis = { tuer: tuer.lu, vorab: vorab.geloescht, haus };

  // ④ la Zuordnung d essai, par le formulaire « + Neue Zuordnung ».
  const nav = await zuBaustellen(page, o);
  if (!nav.ok) return { ok: false, ...basis, grund: `onglet Baustellen non atteint : ${nav.grund}` };
  // La maison se choisit par la VALEUR de son option (son id), trouvee par
  // son NOM — jamais « la premiere option », qui etait une maison du monde.
  // Attendue par element (240 s) : la carte vient d etre ecrite sur l autre
  // onglet, et l ecran ne se repeint qu apres `invalidiere()`.
  // 09.10.2026, audit lot 1 : la maison est une JosanWahl
  // (UnterkunftZuordnungen.jsx l.277). Ses options ne sont dans le DOM que
  // feuille ouverte : sous cette forme, l attente relit la feuille toutes
  // les trois secondes (meme plafond de 240 s), et la maison se pose par
  // son RANG, hors de feldSetzen.
  const ZUO = { innerhalb: { sel: ".fgrid", hat: 'input[list="ukz-baustellen"]' }, index: 0 };
  const zuoJw = await page.evaluate(() => {
    const a = document.querySelector('input[list="ukz-baustellen"]');
    const f = a && a.closest(".fgrid");
    return !!(f && !f.querySelector("select.inp") && f.querySelector(".jw-knopf"));
  });
  const wahl = zuoJw ? await (async () => {
    const t0 = Date.now();
    let lu = null;
    for (;;) {
      const r = await wahlOptionenLesen(page, ZUO);
      const texte = r.ok ? (r.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim()) : [];
      const i = texte.findIndex((x, k) => k > 0 && x.includes(haus));
      lu = { formular: r.ok, auswahl: r.ok, rang: i >= 0 ? i : null, text: i >= 0 ? texte[i] : null, optionen: texte.length, wert: i >= 0 ? `#${i}` : null };
      if (i >= 0) return { ok: true, lu };
      if (Date.now() - t0 > 240000) return { ok: false, lu };
      await warten(3000);
    }
  })() : await bis(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const a = document.querySelector('input[list="ukz-baustellen"]');
    const f = a && a.closest(".fgrid");
    const sel = f && f.querySelector("select.inp");
    if (!sel) return { formular: !!a, auswahl: false };
    const opt = [...sel.options].find((x) => x.value && n(x.text).includes(t));
    return { formular: true, auswahl: true, wert: opt ? opt.value : null, text: opt ? n(opt.text) : null,
      optionen: sel.options.length };
  }, haus, (x) => !!x.wert, 240, 500);
  if (!wahl.ok) {
    return { ok: false, ...basis, lu: wahl.lu,
      grund: `le choix « Unterkunft » du formulaire « + Neue Zuordnung » ne propose pas la maison d essai « ${haus} » en 240 s (lu : ${JSON.stringify(wahl.lu)})` };
  }
  const poses = {
    unterkunft: zuoJw
      ? await waehlen(page, null, ZUO, wahl.lu.rang, { marke: "uk2-zuordnung-haus" }).then((r) => ({ ok: !!r.ok, wert: r.text || null, grund: r.grund || null }))
      : await feldSetzen(page, "zuordnung", "select.inp", 0, wahl.lu.wert),
    baustelle: await feldSetzen(page, "zuordnung", 'input[list="ukz-baustellen"]', 0, name),
    von: await feldSetzen(page, "zuordnung", 'input[type="date"]', 0, UHR_TAG),
    bis: await feldSetzen(page, "zuordnung", 'input[type="date"]', 1, PROBE_ZUORDNUNG_BIS),
    geplant: await feldSetzen(page, "zuordnung", 'input[type="number"]', 0, "0"),
    tatsaechlich: await feldSetzen(page, "zuordnung", 'input[type="number"]', 1, "0"),
  };
  const fehlt = Object.entries(poses).find(([, v]) => !v.ok);
  if (fehlt) return { ok: false, ...basis, poses, grund: `le formulaire « + Neue Zuordnung » : ${fehlt[1].grund}` };
  const marke = await toastWache(page);
  const senden = await formularSenden(page, "zuordnung");
  if (!senden.ok) return { ok: false, ...basis, poses, grund: `« Anlegen » : ${senden.grund}` };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) return { ok: false, ...basis, poses, toasts: antwort.toasts, grund: `« Anlegen » : la porte dit « ${antwort.refus} »` };
  const kam = await bis(page, probeLageScript, { haus, name }, (x) => x.aktiv.length === 1, 240);
  if (!kam.ok) {
    return { ok: false, ...basis, toasts: antwort.toasts, apres: kam.lu,
      grund: `la Zuordnung d essai « ${name} » n apparait pas sous « ${haus} » ${antwort.nach_s + 240} s apres « Anlegen » · `
        + (antwort.stumm ? stummGrund("Anlegen", antwort) : antwortWort(antwort)) };
  }
  if (verlangt === "aktiv") return { ok: true, ...basis, name, angelegt: antwort.antwort, wie: "fabriquee" };

  // « beendet » : la precondition de ↺ se pose par le ⏹ de la maison, motif
  // marque, reponse de la porte attendue.
  const zu = await zuordnungBeenden(page, name,
    motiv("vorbedingung/unterkunft-zuordnung-wieder-oeffnen", "BE-Probe: Vorbedingung fuer « wieder oeffnen »"), haus);
  if (!zu.ok) return { ok: false, ...basis, toasts: zu.toasts || null, grund: `la Zuordnung d essai est nee mais ne se laisse pas clore : ${zu.grund}` };
  const da = await bis(page, probeLageScript, { haus, name }, (x) => x.aktiv.length === 0 && x.beendet.length === 1 && !!x.beendet[0].id, 240);
  if (!da.ok) {
    return { ok: false, ...basis, toasts: zu.toasts, apres: da.lu,
      grund: `« ${name} » : ${antwortWort(zu.antwort)}, mais la ligne n est pas passee dans « Beendete Zuordnungen » en 240 s (lu : ${JSON.stringify(da.lu)})` };
  }
  return { ok: true, ...basis, name, id: da.lu.beendet[0].id, beendetZum: da.lu.beendet[0].beendetZum, wie: "fabriquee puis close" };
}

/** LE RETRAIT : le 🗑 de la maison d essai (lot 1 : relu absent sur
 *  l onglet Unterkünfte apres rechargement), puis la relecture de la
 *  CASCADE sur l onglet Baustellen : ni ligne active ni ligne close de la
 *  maison. */
async function zuordnungProbeRueckbau(page, o, name, anker) {
  const r = await hausProbeRueckbau(page, o, PROBE_HAUS_PRAEFIX,
    motiv(anker, "BE-Probe: Probe-Zuordnung beendet, Probe-Haus mit seinen Zuordnungen entfernt"));
  if (!r.ok) return r;
  const nav = await zuBaustellen(page, o);
  if (!nav.ok) return { ...r, ok: false, grund: `la maison d essai est retiree, mais l onglet Baustellen n est pas atteint pour relire la cascade : ${nav.grund}` };
  const l = await bis(page, probeLageScript, { haus: PROBE_HAUS_PRAEFIX, name }, (x) => x.bereich, 30);
  const rest = l.lu || {};
  if (!l.ok || rest.karteDa || (rest.aktiv || []).length || (rest.beendet || []).length) {
    return { ...r, ok: false, kaskade: rest,
      grund: `la maison d essai est retiree, mais l onglet Baustellen porte encore sa Zuordnung (lu : ${JSON.stringify(rest)}) : la cascade de loeschen n a pas emporte la ligne` };
  }
  return { ...r, kaskade: { karteDa: false, aktiv: 0, beendet: 0 } };
}

/** LES RESTES D AVANT LE 24.09 SUR UNE MAISON DU MONDE. Trois Zuordnungen
 *  « BE-Probe Zuordnung » (0 tete, 07.10 → 07.10) vivent sur VT2609-U01
 *  Mannheim ; le tour 4 en a rouvert deux. Aucune porte ne supprime une
 *  Zuordnung : on REFERME les actives (etat d avant le tour 4), motif
 *  marque. Porte de retour mesuree avant : le ↺ des closes (meme matrice).
 *  Ne decide d aucun verdict : le compte rendu va dans `lu.altlast`. */
async function altlastSchliessen(page, o) {
  const nav = await zuBaustellen(page, o);
  if (!nav.ok) return { gemacht: false, grund: `onglet Baustellen non atteint : ${nav.grund}` };
  const zaehlen = () => page.evaluate((nom) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ersterText = (td) => {
      if (!td) return "";
      for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
      return n(td.innerText);
    };
    let aktiv = 0;
    for (const k of document.querySelectorAll(".uk-bereich .uk-karte"))
      for (const tr of k.querySelectorAll("table tbody tr")) if (ersterText(tr.querySelector("td")) === nom) aktiv++;
    const rueck = !!document.querySelector('.uk-bereich details.uk-beendete button[data-testid^="zuordnung-wieder-"]');
    return { aktiv, rueckwegDa: rueck };
  }, PROBE_ZUORDNUNG);
  const vorher = await zaehlen();
  if (!vorher.aktiv) return { gemacht: false, vorher };
  if (!vorher.rueckwegDa) return { gemacht: false, vorher, grund: "aucun ↺ rendu sur les closes : la porte de retour d un ⏹ n est pas mesurable, on ne ferme rien" };
  const schritte = [];
  for (let i = 0; i < 4; i++) {
    const jetzt = await zaehlen();
    if (!jetzt.aktiv) break;
    const zu = await zuordnungBeenden(page, PROBE_ZUORDNUNG,
      motiv("altlast/unterkunft-zuordnung-beenden", "BE-Probe: Altlast der Rezeptur (17.09 bis 23.09) wieder geschlossen, Stand vor dem vierten Lauf"));
    const weniger = zu.ok ? await bis(page, (nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      let a = 0;
      for (const tr of document.querySelectorAll(".uk-bereich .uk-karte table tbody tr")) {
        const td = tr.querySelector("td");
        const t = td ? [...td.childNodes].filter((c) => c.nodeType === 3).map((c) => n(c.nodeValue)).find(Boolean) || n(td.innerText) : "";
        if (t === nom) a++;
      }
      return { aktiv: a };
    }, PROBE_ZUORDNUNG, (x) => x.aktiv < jetzt.aktiv, 240) : { ok: false };
    schritte.push({ ok: !!zu.ok && weniger.ok, antwort: zu.antwort ? zu.antwort.antwort : null, grund: zu.ok ? null : zu.grund });
    if (!zu.ok || !weniger.ok) break;
  }
  const nachher = await zaehlen();
  return { gemacht: true, vorher, nachher, schritte };
}

/** LE ⏹ MESURE sur la Zuordnung d essai de `bau` (active). (1) le geste et
 *  la reponse de la porte ; (2) relu SANS recharger, par element, 240 s ;
 *  (3) la file a zero, UN rechargement, relu. Ne retire rien : le retrait
 *  est l affaire de l ancre. */
async function zuordnungBeendenMessen(page, o, bau) {
  const { haus, name } = bau;
  const vorher = await probeLage(page, haus, name);
  const zeile = (vorher.aktiv || [])[0] || null;
  if (!zeile) return { statut: "FAIL", lu: { vorher }, grund: `la Zuordnung d essai « ${name} » n est pas dans la table active de « ${haus} »` };
  if (!zeile.hatBeenden) return { statut: "BLOCKED", lu: { zeile }, grund: "la ligne ne porte aucun bouton ⏹ dans sa derniere cellule (td.uk-zplan-akt button)" };

  const zu = await zuordnungBeenden(page, name, motiv("unterkunft-zuordnung-beenden", "BE-Probe: Einsatz beendet, das Haus traegt diesen Anteil nicht mehr"), haus);
  if (!zu.ok) {
    return { statut: zu.art === "refus" ? "BLOCKED" : "FAIL", lu: { zeile, boite: zu.boite || null, toasts: zu.toasts || null }, grund: zu.grund };
  }
  const weg = await bis(page, probeLageScript, { haus, name }, (x) => x.aktiv.length === 0 && x.beendet.length === 1, 240);
  if (!weg.ok) {
    return { statut: "FAIL", lu: { zeile, boite: zu.boite, apres: weg.lu, toasts: zu.toasts, antwort: zu.antwort },
      grund: `${antwortWort(zu.antwort)}, et 240 s plus tard la Zuordnung d essai n a pas quitte la table active de « ${haus} » ou n est pas arrivee dans « Beendete Zuordnungen » (lu : ${JSON.stringify(weg.lu)})` };
  }
  const retour = await neuLaden(page, o, "🏗");
  if (!retour.ok) return { statut: "FAIL", lu: { haus, name, boite: zu.boite, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Baustellen n est pas revenu : ${retour.grund}` };
  const nach = await bis(page, probeLageScript, { haus, name }, (x) => x.bereich && x.formularDa, 60);
  const l = nach.lu || {};
  const beendet = (l.beendet || [])[0] || null;
  if ((l.aktiv || []).length || !beendet) {
    return { statut: "FAIL",
      lu: { nach_neuladen: l, vor_neuladen: weg.lu, schreibungen: retour.schreibungen, toasts: zu.toasts, antwort: zu.antwort },
      grund: `apres rechargement, la Zuordnung d essai ${(l.aktiv || []).length ? "est de nouveau dans la table active" : "n est plus dans « Beendete Zuordnungen »"} alors que l ecran la montrait close avant : la cloture n a pas ete ecrite · ${antwortWort(zu.antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
  }
  const heuteDerSeite = await tagDerSeite(page);
  if (heuteDerSeite && beendet.beendetZum !== heuteDerSeite) {
    return { statut: "FAIL", lu: { beendet, tag_der_seite: heuteDerSeite },
      grund: `le terme ecrit est « ${beendet.beendetZum} », alors que ⏹ ecrit heute() et que la page tient le ${heuteDerSeite} pour aujourd hui` };
  }
  if (!beendet.hatZurueck) {
    return { statut: "FAIL", lu: { beendet }, grund: "la ligne close ne porte pas son ↺ : la fiche promet « se voit dans la liste Beendete Zuordnungen, avec son ↺ »" };
  }
  if (zu.stumm) {
    return { statut: "FAIL", lu: { beendet, boite: zu.boite, toasts: zu.toasts, antwort: zu.antwort, schreibungen: retour.schreibungen },
      grund: `la cloture est ecrite et relue apres rechargement, mais ${stummGrund("⏹ Zuordnung beenden", zu.antwort)} — l ecran doit accuser reception (« Zuordnung beendet ✓ », UnterkunftZuordnungen.jsx:92)` };
  }
  return { statut: "PASS", lu: {
    haus, baustelle: name, zeile_vorher: zeile, boite: zu.boite, klick: zu.klick,
    antwort_der_tuer: zu.antwort.antwort, antwort_nach_s: zu.antwort.nach_s,
    motif_obligatoire: zu.boite && zu.boite.pflicht_erzwungen,
    beendet_zeile: beendet, tag_der_seite: heuteDerSeite, terme_vorher: zeile.bis,
    nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr, tuer: bau.tuer,
  } };
}

/** LE ↺ MESURE sur la Zuordnung d essai close de `bau` (id connu). Meme
 *  grammaire que le ⏹ ; en plus, le terme restaure (31.10) se relit. */
async function zuordnungWiederOeffnenMessen(page, o, bau) {
  const { haus, name, id } = bau;
  const vorher = await probeLage(page, haus, name);
  const zeile = (vorher.beendet || []).find((z) => z.id === id) || null;
  if (!zeile) return { statut: "FAIL", lu: { vorher, id }, grund: `la Zuordnung d essai close ${id} n est pas dans « Beendete Zuordnungen »` };
  if (!zeile.hatZurueck) {
    return { statut: "BLOCKED", lu: { zeile },
      grund: "la ligne close ne porte aucun ↺ (button[data-testid^=\"zuordnung-wieder-\"]) : `darfSchreiben(\"unterkunft\", drole)` refuse le retour a ce compte" };
  }
  const auf = await zuordnungWiederOeffnen(page, id, motiv("unterkunft-zuordnung-wieder-oeffnen", "BE-Probe: irrtuemlich beendet, die Baustelle traegt ihren Anteil wieder"));
  if (!auf.ok) {
    const statut = auf.art === "refus" || auf.art === "details" ? "BLOCKED"
      : auf.art === "boite" ? (auf.boite ? "FAIL" : "BLOCKED") : "FAIL";
    return { statut, lu: { zeile, boite: auf.boite || null, toasts: auf.toasts || null }, grund: auf.grund };
  }
  const zurueck = await bis(page, probeLageScript, { haus, name }, (x) => x.aktiv.length === 1 && x.beendet.length === 0, 240);
  if (!zurueck.ok) {
    return { statut: "FAIL", lu: { zeile, boite: auf.boite, apres: zurueck.lu, toasts: auf.toasts, antwort: auf.antwort },
      grund: `${antwortWort(auf.antwort)}, et 240 s plus tard la Zuordnung d essai ${id} n est pas revenue dans la table active de « ${haus} » ou reste dans « Beendete Zuordnungen » (lu : ${JSON.stringify(zurueck.lu)})` };
  }
  const retour = await neuLaden(page, o, "🏗");
  if (!retour.ok) return { statut: "FAIL", lu: { haus, name, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Baustellen n est pas revenu : ${retour.grund}` };
  const nach = await bis(page, probeLageScript, { haus, name }, (x) => x.bereich && x.formularDa, 60);
  const l = nach.lu || {};
  const wieder = (l.aktiv || [])[0] || null;
  if (!wieder || (l.beendet || []).length) {
    return { statut: "FAIL",
      lu: { nach_neuladen: l, vor_neuladen: zurueck.lu, schreibungen: retour.schreibungen, toasts: auf.toasts, antwort: auf.antwort },
      grund: `apres rechargement, la Zuordnung d essai ${wieder ? "est encore dans « Beendete Zuordnungen »" : "n est pas revenue dans la table active"} alors que l ecran la montrait rouverte avant : la reouverture n a pas ete ecrite · ${antwortWort(auf.antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
  }
  // « Restaure le bis exact d avant la cloture (beendetVorherBis) — ne
  // reecrit pas l histoire » : la ligne rouverte doit relire le 31.10.
  if (wieder.bis !== PROBE_ZUORDNUNG_BIS) {
    return { statut: "FAIL", lu: { wieder, beendet_vorher: zeile },
      grund: `la ligne rouverte relit le terme « ${wieder.bis} » au lieu du ${PROBE_ZUORDNUNG_BIS} qu elle portait avant la cloture : wiederOeffnen doit restaurer beendetVorherBis` };
  }
  if (auf.stumm) {
    return { statut: "FAIL", lu: { wieder, boite: auf.boite, toasts: auf.toasts, antwort: auf.antwort, schreibungen: retour.schreibungen },
      grund: `la reouverture est ecrite et relue apres rechargement, mais ${stummGrund("↺ Zuordnung wieder öffnen", auf.antwort)} — la fiche promet un message de succes qui nomme l effet (« die Baustelle trägt ihren Anteil wieder », UnterkunftZuordnungen.jsx:108)` };
  }
  return { statut: "PASS", lu: {
    haus, baustelle: name, id, boite: auf.boite,
    antwort_der_tuer: auf.antwort.antwort, antwort_nach_s: auf.antwort.nach_s, vorbedingung: bau.wie,
    motif_obligatoire: auf.boite && auf.boite.pflicht_erzwungen, mehrzeilig: auf.boite && auf.boite.mehrzeilig,
    beendet_vorher: { bis: zeile.beendetZum, von: zeile.von },
    aktiv_nachher: { von: wieder.von, bis: wieder.bis, marken: wieder.marken },
    terme_restaure: wieder.bis === PROBE_ZUORDNUNG_BIS, nach_neuladen: true,
    schreibungen: retour.schreibungen, uhr: retour.uhr, tuer: bau.tuer,
  } };
}

/** Le ⏹ d une ligne de Zuordnung, boite comprise, REPONSE DE LA PORTE
 *  attendue. Rend { ok, art, boite, klick, toasts, antwort, refus, stumm } :
 *  `art` dit ce qui a arrete le geste (« klick », « boite », « refus ») ; un
 *  silence de la porte n arrete pas le geste (`ok` reste vrai, `stumm` le
 *  dit), c est l ancre qui relit le fait puis tranche. */
async function zuordnungBeenden(page, name, grund, haus = null) {
  const marke = await toastWache(page);
  // 24.09 : `haus` borne la recherche a la carte de CETTE maison — une
  // Baustelle du meme nom sur une autre maison ne recoit jamais le clic.
  const clic = await page.evaluate(({ nom, haus }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ersterText = (td) => {
      if (!td) return "";
      for (const c of td.childNodes) if (c.nodeType === 3 && n(c.nodeValue)) return n(c.nodeValue);
      return n(td.innerText);
    };
    for (const k of document.querySelectorAll(".uk-bereich .uk-karte")) {
      if (haus && !n((k.querySelector(".uk-name") || {}).innerText).includes(haus)) continue;
      for (const tr of k.querySelectorAll("table tbody tr")) {
        if (ersterText(tr.querySelector("td")) !== nom) continue;
        const b = tr.querySelector("td.uk-zplan-akt button") || [...tr.querySelectorAll("button")].pop();
        if (!b) return { ok: false, grund: "la ligne ne porte aucun bouton ⏹ (td.uk-zplan-akt button)" };
        if (b.disabled) return { ok: false, grund: "le ⏹ de la ligne est desactive" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        const r = b.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le ⏹ de la ligne n a aucune surface a l ecran" };
        const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
        b.click();
        return { ok: true, label: n(b.innerText), getroffen: !!oben && (oben === b || b.contains(oben) || oben.contains(b)) };
      }
    }
    return { ok: false, grund: `aucune ligne active ne porte la Baustelle « ${nom} »${haus ? ` sur la carte « ${haus} »` : ""}` };
  }, { nom: name, haus });
  if (!clic.ok) return { ...clic, art: "klick" };
  const boite = await frageBeantworten(page, grund);
  if (!boite.ok) return { ok: false, art: "boite", boite: boite.gelesen || null, grund: `la boite « Zuordnung beenden? » : ${boite.grund}` };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) {
    return { ok: false, art: "refus", boite: boite.gelesen, klick: clic, toasts: antwort.toasts, refus: antwort.refus,
      grund: `la porte refuse : « ${antwort.refus} »` };
  }
  return { ok: true, boite: boite.gelesen, klick: clic, toasts: antwort.toasts, antwort, stumm: antwort.stumm };
}

/** Le ↺ d une ligne close, boite comprise, reponse de la porte attendue.
 *  Meme contrat de retour que `zuordnungBeenden` (`art` : « details »,
 *  « klick », « boite », « refus »). La liste est un <details> : on l ouvre
 *  par son resume, comme un doigt, parce qu un clic sur un element sans
 *  mise en page ne touche rien (7e forme du faux vert). */
async function zuordnungWiederOeffnen(page, id, grund) {
  const auf = await page.evaluate(() => {
    const d = document.querySelector(".uk-bereich details.uk-beendete");
    if (!d) return { ok: false, grund: "aucune section « Beendete Zuordnungen » (details.uk-beendete) a l ecran" };
    if (!d.open) { const s = d.querySelector("summary"); if (s) { s.scrollIntoView({ block: "center", behavior: "instant" }); s.click(); } }
    return { ok: true, offen: d.open };
  });
  if (!auf.ok) return { ...auf, art: "details" };
  await warten(500);
  const marke = await toastWache(page);
  // Le ↺ porte l id de SA Zuordnung (`data-testid="zuordnung-wieder-<id>"`,
  // UnterkunftZuordnungen.jsx:259) : on vise cet attribut, pas un rang dans
  // le tableau ni un libelle traduit.
  const clic = await knopfKlicken(page, { sel: `button[data-testid="zuordnung-wieder-${id}"]` });
  if (!clic.ok) return { ok: false, art: "klick", grund: `le ↺ de la ligne : ${clic.grund}` };
  const boite = await frageBeantworten(page, grund);
  if (!boite.ok) return { ok: false, art: "boite", boite: boite.gelesen || null, grund: `la boite « Zuordnung wieder öffnen » : ${boite.grund}` };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) {
    return { ok: false, art: "refus", boite: boite.gelesen, klick: clic, toasts: antwort.toasts, refus: antwort.refus,
      grund: `la porte refuse la reouverture : « ${antwort.refus} » (le verrou du mois du terme efface, ou la somme des parts manuelles)` };
  }
  return { ok: true, boite: boite.gelesen, klick: clic, toasts: antwort.toasts, antwort, stumm: antwort.stumm };
}

/** UN VERTRAG D ESSAI. `zustand` vaut « aktiv » ou « beendet ». */
async function vertragProbeSicherstellen(page, o, { zustand = "aktiv" } = {}) {
  const nav = await zuVertraege(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let lu = await vertraegeLesen(page);
  if (!lu) return { ok: false, grund: "l onglet Verträge ne rend aucun .uk-bereich" };
  const meiner = (l) => l.vertraege.find((v) => v.name.includes(retenu.vertrag || PROBE_PARTNER));
  let v = meiner(lu);

  if (!v) {
    if (!lu.formularDa) {
      return { ok: false, lu, grund: "le formulaire « + Neuer Vertrag » n est pas rendu : `darfSchreiben(\"unterkunft\", drole)` refuse l ecriture a ce compte" };
    }
    const partner = freierName(lu.vertraege.map((x) => x.name), PROBE_PARTNER);
    const wahl = (await vertragHausLesen(page)) || await page.evaluate(() => {
      const f = [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((x) => x.querySelector('input[type="date"]') && x.querySelector('input[step="0.01"]'));
      const sel = f && f.querySelector("select.inp");
      const opt = sel ? [...sel.options].find((x) => x.value) : null;
      return opt ? { wert: opt.value, text: (opt.text || "").replace(/\s+/g, " ").trim() } : null;
    });
    if (!wahl) return { ok: false, lu, grund: "le choix « Unterkunft » du formulaire de contrat n offre aucune maison" };
    const poses = {
      unterkunft: wahl.rang != null ? await vertragHausSetzen(page, wahl.rang) : await feldSetzen(page, "vertrag", "select.inp", 0, wahl.wert),
      partner: await feldSetzen(page, "vertrag", "input.inp:not([type=number]):not([type=date])", 0, partner),
      von: await feldSetzen(page, "vertrag", 'input[type="date"]', 0, VERTRAG_VON),
      bis: await feldSetzen(page, "vertrag", 'input[type="date"]', 1, VERTRAG_BIS),
      miete: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 0, String(MIETE)),
      nebenkosten: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 1, String(NEBENKOSTEN)),
      kaution: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 2, String(KAUTION)),
      frist: await feldSetzen(page, "vertrag", 'input[type="number"][min="0"]', 0, String(FRIST_TAGE)),
    };
    const fehlt = Object.entries(poses).find(([, x]) => !x.ok);
    if (fehlt) return { ok: false, lu, poses, grund: `le formulaire « + Neuer Vertrag » : ${fehlt[1].grund}` };
    // (1) la reponse de la porte, guette armee avant le clic ; (2) la carte.
    const marke = await toastWache(page);
    const senden = await formularSenden(page, "vertrag");
    if (!senden.ok) return { ok: false, lu, poses, grund: `« Anlegen » : ${senden.grund}` };
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) return { ok: false, lu, poses, toasts: antwort.toasts, grund: `« Anlegen » : la porte dit « ${antwort.refus} »` };
    const kam = await bis(page, (p) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { da: [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")].some((x) => n(x.innerText).includes(p)) };
    }, partner, (x) => x.da, 45);
    if (!kam.ok) {
      return { ok: false, lu, toasts: antwort.toasts, poses, senden,
        grund: `le contrat d essai « ${partner} » n apparait pas ${antwort.nach_s + 45} s apres « Anlegen » · `
          + (antwort.stumm ? stummGrund("Anlegen", antwort) : antwortWort(antwort)) };
    }
    retenu.vertrag = partner;
    lu = await vertraegeLesen(page);
    v = meiner(lu);
    if (!v) return { ok: false, lu, grund: `le contrat « ${partner} » a paru puis n est plus lisible` };
  }
  if (!retenu.vertrag) retenu.vertrag = PROBE_PARTNER;

  const istBeendet = (x) => x.dim || (x.chips[0] && /slate/.test(x.chips[0].klasse));
  if (zustand === "aktiv" && istBeendet(v)) {
    const r = await vertragUmschalten(page, v.name, "↺", motiv("vorbedingung/unterkunft-vertrag-beenden", "BE-Probe: Vorbedingung, der Vertrag muss aktiv sein"));
    if (!r.ok) return { ok: false, lu, toasts: r.toasts || null, grund: `le contrat d essai est clos et ne se rouvre pas : ${r.grund}` };
    const da = await vertragZustandAbwarten(page, v.name, false);
    if (!da.ok) return { ok: false, lu: da.lu, toasts: r.toasts, grund: `le contrat d essai : ${antwortWort(r.antwort)}, mais sa carte reste rangee 45 s plus tard (lu : ${JSON.stringify(da.lu)})` };
  } else if (zustand === "beendet" && !istBeendet(v)) {
    const r = await vertragUmschalten(page, v.name, "⏹", motiv("vorbedingung/unterkunft-vertrag-wieder-oeffnen", "BE-Probe: Vorbedingung, der Vertrag muss beendet sein"));
    if (!r.ok) return { ok: false, lu, toasts: r.toasts || null, grund: `le contrat d essai est actif et ne se ferme pas : ${r.grund}` };
    const da = await vertragZustandAbwarten(page, v.name, true);
    if (!da.ok) return { ok: false, lu: da.lu, toasts: r.toasts, grund: `le contrat d essai : ${antwortWort(r.antwort)}, mais sa carte n est pas rangee 45 s plus tard (lu : ${JSON.stringify(da.lu)})` };
  }
  lu = await vertraegeLesen(page);
  v = meiner(lu);
  if (!v) return { ok: false, lu, grund: "le contrat d essai n est plus lisible apres la mise en etat" };
  return { ok: true, name: v.name, vertrag: v, lu };
}

/** La carte d un contrat, telle qu elle est a cet instant : rangee ou non,
 *  pastille, gestes, faits. Script de page, sans eval. */
const karteScript = (nom) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
    .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
  if (!k) return { da: false };
  const chip = k.querySelector(".uk-kopf .wchip");
  return { da: true, dim: k.classList.contains("uk-karte-dim"),
    chipKlasse: chip ? n(chip.className) : null, chipText: chip ? n(chip.innerText) : null,
    akt: [...k.querySelectorAll(".uk-akt button")].map((b) => n(b.innerText)),
    fakten: n((k.querySelector(".uk-fakten") || {}).innerText).slice(0, 200),
    inFlight: typeof window.__josanInFlight === "number" ? window.__josanInFlight : null };
};
/** (2) relire SANS recharger : la carte rangee (`.uk-karte-dim` + pastille
 *  `.slate`) ou vivante (ni l un ni l autre, pastille `.green`). */
const vertragZustandAbwarten = (page, name, beendet, sekunden = 45) => bis(page, karteScript, name,
  (x) => x.da && (beendet ? (x.dim && /slate/.test(x.chipKlasse || "")) : (!x.dim && /green/.test(x.chipKlasse || ""))), sekunden);

/** ⏹ ou ↺ sur la carte d un contrat, boite comprise, REPONSE DE LA PORTE
 *  attendue. Meme contrat de retour que `zuordnungBeenden`. */
async function vertragUmschalten(page, name, bild, grund) {
  const marke = await toastWache(page);
  const clic = await page.evaluate(({ nom, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
    if (!k) return { ok: false, grund: `aucune carte de contrat ne porte « ${nom} »` };
    const el = [...k.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, grund: `la carte ne porte aucun bouton « ${b} »`,
      vorhanden: [...k.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText)) };
    if (el.disabled) return { ok: false, grund: `le bouton « ${b} » est desactive` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${b} » n a aucune surface a l ecran` };
    const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    el.click();
    return { ok: true, label: n(el.innerText), getroffen: !!oben && (oben === el || el.contains(oben) || oben.contains(el)) };
  }, { nom: name, b: bild });
  if (!clic.ok) return { ...clic, art: "klick" };
  const boite = await frageBeantworten(page, grund);
  if (!boite.ok) return { ok: false, art: "boite", boite: boite.gelesen || null, grund: `la boite de « ${bild} » : ${boite.grund}` };
  const antwort = await antwortAbwarten(page, marke);
  if (antwort.refus) {
    return { ok: false, art: "refus", boite: boite.gelesen, klick: clic, toasts: antwort.toasts, refus: antwort.refus,
      grund: `la porte refuse : « ${antwort.refus} »` };
  }
  return { ok: true, boite: boite.gelesen, klick: clic, toasts: antwort.toasts, antwort, stumm: antwort.stumm };
}

/** L echeancier du contrat d essai, avec au moins le mois d octobre.
 *  Le plan se fabrique par le « 📅 Zahlungsplan bis heute » de la carte —
 *  ids deterministes `uz:<vertragId>:<monat>`, donc jamais de doublon. */
async function zahlungProbeSicherstellen(page, o, { mitIst = false } = {}) {
  const v = await vertragProbeSicherstellen(page, o, { zustand: "aktiv" });
  if (!v.ok) return v;
  const monat = UHR_TAG.slice(0, 7);
  const zeile = (x) => (x.vertrag ? x.vertrag.zahlungen.find((z) => z.monat.startsWith(monat)) : null);
  let z = zeile(v);
  let lu = v.lu;
  if (!z) {
    // (1) guette armee, clic, reponse de la porte ; (2) la ligne du mois.
    const marke = await toastWache(page);
    const plan = await vertragUmschaltenOhneFrage(page, v.name, "📅");
    if (!plan.ok) return { ok: false, lu, grund: `« 📅 Zahlungsplan bis heute » : ${plan.grund}` };
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) return { ok: false, lu, toasts: antwort.toasts, grund: `« 📅 Zahlungsplan bis heute » : la porte dit « ${antwort.refus} »` };
    const kam = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const zeilen = k ? [...k.querySelectorAll("table tbody tr")].map((tr) => n((tr.querySelector("td") || {}).innerText)) : [];
      return { da: zeilen.some((t) => t.startsWith(m)), zeilen };
    }, { nom: v.name, m: monat }, (x) => x.da, 45);
    if (!kam.ok) {
      return { ok: false, lu, toasts: antwort.toasts,
        grund: `aucune echeance « ${monat} » n apparait ${antwort.nach_s + 45} s apres « 📅 Zahlungsplan bis heute » (lu : ${JSON.stringify(kam.lu)}) · `
          + (antwort.stumm ? stummGrund("📅 Zahlungsplan bis heute", antwort) : antwortWort(antwort)) };
    }
    lu = await vertraegeLesen(page);
    z = zeile({ vertrag: lu.vertraege.find((x) => x.name === v.name) });
  }
  if (!z) return { ok: false, lu, grund: `l echeance « ${monat} » du contrat d essai reste introuvable` };

  if (mitIst && !(zahl(z.ist) > 0)) {
    const marke = await toastWache(page);
    const erf = await zahlungKnopf(page, v.name, monat, "💶");
    if (!erf.ok) return { ok: false, lu, zeile: z, grund: `« 💶 erfassen » : ${erf.grund}` };
    const boite = await frageBeantworten(page, String(ERFASST));
    if (!boite.ok) return { ok: false, lu, zeile: z, grund: `la boite d encaissement : ${boite.grund}` };
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) return { ok: false, lu, zeile: z, toasts: antwort.toasts, grund: `la porte refuse l encaissement d essai : « ${antwort.refus} »` };
    const kam = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const tr = k ? [...k.querySelectorAll("table tbody tr")].find((x) => n((x.querySelector("td") || {}).innerText).startsWith(m)) : null;
      const tds = tr ? [...tr.querySelectorAll("td")] : [];
      return { ist: tds[2] ? n(tds[2].innerText) : null };
    }, { nom: v.name, m: monat }, (x) => x.ist && x.ist !== "—", 45);
    if (!kam.ok) {
      return { ok: false, lu, zeile: z, toasts: antwort.toasts,
        grund: `l acompte d essai de ${ERFASST} € ne se relit pas dans la colonne Ist ${antwort.nach_s + 45} s apres la boite (lu : ${JSON.stringify(kam.lu)}) · `
          + (antwort.stumm ? stummGrund("💶 erfassen", antwort) : antwortWort(antwort)) };
    }
    lu = await vertraegeLesen(page);
    z = zeile({ vertrag: lu.vertraege.find((x) => x.name === v.name) });
  }
  return { ok: true, name: v.name, monat, zeile: z, lu };
}

/** Un bouton de la carte du contrat qui n ouvre AUCUNE boite (« 📅 »). */
async function vertragUmschaltenOhneFrage(page, name, bild) {
  return page.evaluate(({ nom, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
    if (!k) return { ok: false, grund: `aucune carte de contrat ne porte « ${nom} »` };
    const el = [...k.querySelectorAll(".uk-akt button")].find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, grund: `la carte ne porte aucun bouton « ${b} »`,
      vorhanden: [...k.querySelectorAll(".uk-akt button")].map((x) => n(x.innerText)) };
    if (el.disabled) return { ok: false, grund: `le bouton « ${b} » est desactive` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return { ok: true, label: n(el.innerText) };
  }, { nom: name, b: bild });
}

/** Un bouton de la LIGNE d une echeance (💶, ❓, ✎, 🗑). */
async function zahlungKnopf(page, name, monat, bild) {
  return page.evaluate(({ nom, m, b }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
    if (!k) return { ok: false, grund: `aucune carte de contrat ne porte « ${nom} »` };
    const tr = [...k.querySelectorAll("table tbody tr")]
      .find((x) => n((x.querySelector("td") || {}).innerText).startsWith(m));
    if (!tr) return { ok: false, grund: `aucune echeance « ${m} » dans l echeancier de ce contrat`,
      zeilen: [...k.querySelectorAll("table tbody tr")].map((x) => n((x.querySelector("td") || {}).innerText)) };
    const el = [...tr.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(b));
    if (!el) return { ok: false, grund: `la ligne « ${m} » ne porte aucun bouton « ${b} »`,
      vorhanden: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
    if (el.disabled) return { ok: false, grund: `le bouton « ${b} » de la ligne est desactive` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `le bouton « ${b} » n a aucune surface a l ecran` };
    const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    el.click();
    return { ok: true, label: n(el.innerText), getroffen: !!oben && (oben === el || el.contains(oben) || oben.contains(el)),
      zeile: n(tr.innerText).slice(0, 200) };
  }, { nom: name, m: monat, b: bild });
}

/** L ecran Mitteilungen (vue `msgs`), pret. */
async function zuMitteilungen(page, o) {
  const u = await uhrSichern(page);
  const nav = await zurAnsicht(page, o, "msgs", "KOMMUNIKATION", "Mitteilungen");
  if (!nav.ok) return { ...nav, uhr: u };
  const pret = await bis(page, () => ({
    brett: !!document.querySelector("section.anschlaege"),
    leiste: !!document.querySelector(".msg-toolbar"),
  }), null, (x) => x.brett || x.leiste, 30);
  return pret.ok ? { ok: true, uhr: u, wie: nav.wie }
    : { ok: false, uhr: u, grund: `l ecran Mitteilungen est actif mais ni « section.anschlaege » ni « .msg-toolbar » ne sont rendus en 30 s (lu : ${JSON.stringify(pret.lu)})` };
}

export const GESTE = {

  // ------------------------------------------------------------
  //  S138 · Baustellen › ⏹ Zuordnung beenden.
  //
  //  Fiche : ligne de la Zuordnung, ⏹, boite `frage()` « Zuordnung beenden? »
  //  (UnterkunftZuordnungen.jsx:83) qui DIT l effet financier et exige un
  //  motif ; porte `unterkunftZuordnungRepository.beenden(id, bis, akteur,
  //  grund)` (repository.js:901-931), meme garde que `zuordnungFehler` (fin
  //  ≥ debut) ; « Et ensuite : se voit dans la liste Beendete Zuordnungen,
  //  avec son ↺ ».
  //
  //  CE QUI FAIT LE VERT (24.09) : sur la maison d essai, la ligne d essai
  //  QUITTE la table active et paraît dans « Beendete Zuordnungen » avec le
  //  terme du jour et son ↺, sans recharger PUIS apres rechargement ; ET le
  //  retrait (le 🗑 de la maison d essai) relu absent apres rechargement, sur
  //  les deux onglets. Le toast ne prouve rien seul : il parle avant
  //  l ecriture.
  // ------------------------------------------------------------
  "unterkunft-zuordnung-beenden": async (page, o) => {
    const anker = "unterkunft-zuordnung-beenden";
    const altlast = await altlastSchliessen(page, o);
    const bau = await zuordnungProbeBauen(page, o, { verlangt: "aktiv" });
    if (!bau.ok && !bau.haus && !bau.vorab) {
      // la porte de retour manquait : rien n a ete pose, rien a retirer.
      return { statut: "BLOCKED", lu: { tuer: bau.tuer || null, altlast }, grund: bau.grund };
    }
    const urteil = bau.ok ? await zuordnungBeendenMessen(page, o, bau)
      : { statut: "BLOCKED", lu: { bau }, grund: `impossible de poser la Zuordnung d essai du lot (jamais sur une Zuordnung du monde VT2609, qui porte une part de loyer) : ${bau.grund}` };
    const rueck = await zuordnungProbeRueckbau(page, o, PROBE_ZUORDNUNG_L2, anker);
    return mitRueckbau(urteil, rueck, { altlast });
  },

  // ------------------------------------------------------------
  //  S138 · Baustellen › ↺ Zuordnung wieder öffnen.
  //
  //  Fiche : section « Beendete Zuordnungen », boite « Zuordnung wieder
  //  öffnen — warum? (Pflicht) » (UnterkunftZuordnungen.jsx:100), porte
  //  `wiederOeffnen(id, grund, akteur)` (repository.js:955-990) ; elle
  //  RESTAURE le `bis` d avant la cloture (`beendetVorherBis`) et refuse si
  //  le mois du terme efface est clos.
  //
  //  CE QUI FAIT LE VERT (24.09) : sur la maison d essai, la ligne close
  //  (designee par l id de SON ↺, jamais par un nom que trois lignes du
  //  monde portaient) quitte « Beendete Zuordnungen » et revient dans la
  //  table active avec le terme d AVANT la cloture (31.10), sans recharger
  //  PUIS apres rechargement ; ET le retrait de la maison d essai relu.
  // ------------------------------------------------------------
  "unterkunft-zuordnung-wieder-oeffnen": async (page, o) => {
    const anker = "unterkunft-zuordnung-wieder-oeffnen";
    const bau = await zuordnungProbeBauen(page, o, { verlangt: "beendet" });
    if (!bau.ok && !bau.haus && !bau.vorab) {
      return { statut: "BLOCKED", lu: { tuer: bau.tuer || null }, grund: bau.grund };
    }
    const urteil = bau.ok ? await zuordnungWiederOeffnenMessen(page, o, bau)
      : { statut: "BLOCKED", lu: { bau }, grund: `impossible de poser la Zuordnung d essai close a rouvrir : ${bau.grund}` };
    const rueck = await zuordnungProbeRueckbau(page, o, PROBE_ZUORDNUNG_L2, anker);
    return mitRueckbau(urteil, rueck);
  },

  // ------------------------------------------------------------
  //  S138 · Verträge › + Vertrag anlegen.
  //
  //  Fiche : formulaire (partenaire, von/bis, betrag, nebenkosten, kaution,
  //  zyklus, Kündigungsfrist) ; porte `unterkunftVertragRepository.anlegen`
  //  (repository.js:1005-1024) ; `vertragFehler` : debut Pflicht, fin ≥
  //  debut, montant ≥ 0 ; « le loyer affiche sur la carte de la maison
  //  devient celui du CONTRAT » (n°100/n°253).
  //
  //  CE QUI FAIT LE VERT : une carte neuve qui porte le partenaire ecrit, sa
  //  pastille de statut VERTE, son montant mensuel 499,00 € (Miete +
  //  Nebenkosten, releve par `hatBetrag` a cause de l espace insecable), sa
  //  date de debut, APRES RECHARGEMENT.
  // ------------------------------------------------------------
  "unterkunft-vertrag-anlegen": async (page, o) => {
    const nav = await zuVertraege(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const vorher = await vertraegeLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "l onglet Verträge ne rend aucun .uk-bereich" };
    if (!vorher.formularDa) {
      return { statut: "BLOCKED", lu: { vertraege: vorher.vertraege.length },
        grund: "le formulaire « + Neuer Vertrag » n est pas rendu (aucun .fgrid portant a la fois un input[type=date] et un input[step=\"0.01\"]) : `darfSchreiben(\"unterkunft\", drole)` refuse l ecriture a ce compte" };
    }

    // On CREE toujours : retrouver un contrat d un lauf precedent ne
    // prouverait rien de ce geste-ci.
    const partner = freierName(vorher.vertraege.map((v) => v.name), PROBE_PARTNER);
    const wahl = (await vertragHausLesen(page)) || await page.evaluate(() => {
      const f = [...document.querySelectorAll(".uk-bereich .fgrid")]
        .find((x) => x.querySelector('input[type="date"]') && x.querySelector('input[step="0.01"]'));
      const sel = f && f.querySelector("select.inp");
      const opt = sel ? [...sel.options].find((x) => x.value) : null;
      return opt ? { wert: opt.value, text: (opt.text || "").replace(/\s+/g, " ").trim(),
        anzahl: sel ? sel.options.length : 0 } : null;
    });
    if (!wahl) return { statut: "BLOCKED", lu: null, grund: "le choix « Unterkunft » du formulaire n offre aucune maison : aucun logement n est enregistre" };
    const poses = {
      unterkunft: wahl.rang != null ? await vertragHausSetzen(page, wahl.rang) : await feldSetzen(page, "vertrag", "select.inp", 0, wahl.wert),
      partner: await feldSetzen(page, "vertrag", "input.inp:not([type=number]):not([type=date])", 0, partner),
      von: await feldSetzen(page, "vertrag", 'input[type="date"]', 0, VERTRAG_VON),
      bis: await feldSetzen(page, "vertrag", 'input[type="date"]', 1, VERTRAG_BIS),
      miete: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 0, String(MIETE)),
      nebenkosten: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 1, String(NEBENKOSTEN)),
      kaution: await feldSetzen(page, "vertrag", 'input[step="0.01"]', 2, String(KAUTION)),
      frist: await feldSetzen(page, "vertrag", 'input[type="number"][min="0"]', 0, String(FRIST_TAGE)),
    };
    const fehlt = Object.entries(poses).find(([, x]) => !x.ok);
    if (fehlt) return { statut: "BLOCKED", lu: { poses }, grund: `le formulaire « + Neuer Vertrag » : ${fehlt[1].grund}` };
    // (1) guette armee avant le clic, reponse de la porte attendue longtemps.
    const marke = await toastWache(page);
    const senden = await formularSenden(page, "vertrag");
    if (!senden.ok) return { statut: "BLOCKED", lu: { poses }, grund: `« Anlegen » : ${senden.grund}` };
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) return { statut: "BLOCKED", lu: { poses, senden, toasts: antwort.toasts }, grund: `la porte refuse la creation : « ${antwort.refus} »` };
    // (2) relire SANS recharger.
    const kam = await bis(page, (p) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { da: [...document.querySelectorAll(".uk-bereich .uk-karte .uk-name")].some((x) => n(x.innerText).includes(p)),
        karten: document.querySelectorAll(".uk-bereich .uk-karte").length };
    }, partner, (x) => x.da, 45);
    if (!kam.ok) {
      return { statut: "FAIL", lu: { poses, senden, toasts: antwort.toasts, apres: kam.lu, antwort },
        grund: `aucune carte ne porte « ${partner} » ${antwort.nach_s + 45} s apres « Anlegen » · `
          + (antwort.stumm ? stummGrund("Anlegen", antwort) : antwortWort(antwort)) };
    }
    // (3) la file a zero, UN rechargement, relire.
    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { partner, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(partner));
    if (!v) {
      return { statut: "FAIL",
        lu: { vertraege_vorher: vorher.vertraege.length, vertraege_nachher: nach.vertraege.length, gesucht: partner,
          schreibungen: retour.schreibungen, toasts: antwort.toasts, antwort },
        grund: `le contrat « ${partner} » a disparu apres rechargement alors que sa carte etait a l ecran : l ecriture n est pas partie · ${antwortWort(antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    if (antwort.stumm) {
      return { statut: "FAIL", lu: { karte: v, toasts: antwort.toasts, antwort, schreibungen: retour.schreibungen },
        grund: `le contrat est ecrit et relu apres rechargement, mais ${stummGrund("Anlegen", antwort)} — l ecran doit accuser reception (« Vertrag angelegt ✓ », UnterkunftVertraege.jsx:49)` };
    }
    const betragChip = (v.chips.find((c) => hatBetrag(c.text, SOLL)) || {}).text || null;
    const statusChip = v.chips[0] || null;
    if (!betragChip) {
      return { statut: "FAIL", lu: { karte: v },
        grund: `la carte du contrat ne porte pas le montant mensuel attendu (${MIETE} + ${NEBENKOSTEN} = ${SOLL},00 €) ; pastilles lues : ${JSON.stringify(v.chips.map((c) => c.text))}` };
    }
    if (!v.fakten.includes(VERTRAG_VON)) {
      return { statut: "FAIL", lu: { karte: v }, grund: `la ligne de faits de la carte ne porte pas la date de debut « ${VERTRAG_VON} » : « ${v.fakten} »` };
    }
    if (v.dim || (statusChip && /slate/.test(statusChip.klasse))) {
      return { statut: "FAIL", lu: { karte: v }, grund: "le contrat nait deja « range » (carte .uk-karte-dim ou pastille .slate) alors qu il vient d etre signe" };
    }
    retenu.vertrag = partner;
    return { statut: "PASS", lu: {
      partner, haus: wahl.text, haeuser_im_wahlfeld: wahl.anzahl,
      antwort_der_tuer: antwort.antwort, antwort_nach_s: antwort.nach_s,
      karte: v.name, status_pastille: statusChip, betrag_pastille: betragChip,
      fakten: v.fakten, gesten_der_karte: v.akt,
      vertraege_vorher: vorher.vertraege.length, vertraege_nachher: nach.vertraege.length,
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › ⏹ Vertrag beenden.
  //
  //  Fiche : boite « Vertrag beenden? » (UnterkunftVertraege.jsx:56), porte
  //  `beenden(id, bis, akteur, grund)` (repository.js:1091-1119),
  //  `status:"Beendet"`, `beendetVorherBis` garde ; « Un Vertrag n est jamais
  //  supprime, il est beendet et reste lisible » (regle 13).
  //
  //  CE QUI FAIT LE VERT : la MEME carte est toujours la (rien n a disparu),
  //  mais elle est rangee (`uk-karte-dim`), sa pastille de statut passe en
  //  `.slate`, son terme est celui du jour, et ses gestes deviennent le seul
  //  ↺ — le tout APRES RECHARGEMENT. On lit la CLASSE de la pastille, jamais
  //  le mot « Beendet », qui passe par tt().
  // ------------------------------------------------------------
  "unterkunft-vertrag-beenden": async (page, o) => {
    const bereit = await vertragProbeSicherstellen(page, o, { zustand: "aktiv" });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer le contrat d essai a clore (le ⏹ ne se joue jamais sur un contrat du monde) : ${bereit.grund}` };
    }
    const name = bereit.name;
    const vorher = bereit.vertrag;
    if (!vorher.akt.some((t) => t.startsWith("⏹"))) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `la carte du contrat d essai n offre aucun « ⏹ » (gestes rendus : ${JSON.stringify(vorher.akt)})`
          + (vorher.nurLesen ? " · l ecran dit « Nur lesen » : le droit d ecrire dans le domaine unterkunft est refuse" : "") };
    }

    // (1) le geste, et la reponse de la porte, attendue longtemps : le
    // second tour lisait le toast 600 ms apres la boite et rechargeait 90 s
    // plus tard, par-dessus la commande encore en file.
    const zu = await vertragUmschalten(page, name, "⏹", motiv("unterkunft-vertrag-beenden", "BE-Probe: Mietende, Wohnung zurueckgegeben"));
    if (!zu.ok) {
      return { statut: zu.art === "refus" ? "BLOCKED" : "FAIL", lu: { karte: vorher, boite: zu.boite || null, toasts: zu.toasts || null }, grund: zu.grund };
    }
    // (2) relire SANS recharger.
    const umgestellt = await vertragZustandAbwarten(page, name, true);
    if (!umgestellt.ok) {
      return { statut: "FAIL", lu: { karte: vorher, boite: zu.boite, apres: umgestellt.lu, toasts: zu.toasts, antwort: zu.antwort },
        grund: `${antwortWort(zu.antwort)}, et 45 s plus tard la carte du contrat ne se range pas (attendu : .uk-karte-dim et une pastille .slate ; lu : ${JSON.stringify(umgestellt.lu)})` };
    }
    // (3) la file a zero, UN rechargement, relire.
    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) {
      return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name), schreibungen: retour.schreibungen, toasts: zu.toasts },
        grund: `le contrat « ${name} » a DISPARU de l ecran apres sa cloture : la regle 13 promet qu il reste lisible · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    const statusChip = v.chips[0] || null;
    if (!v.dim || !(statusChip && /slate/.test(statusChip.klasse))) {
      return { statut: "FAIL", lu: { karte: v, vor_neuladen: umgestellt.lu, schreibungen: retour.schreibungen, toasts: zu.toasts, antwort: zu.antwort },
        grund: `apres rechargement le contrat est de nouveau actif alors que sa carte etait rangee avant : la cloture n a pas ete ecrite · ${antwortWort(zu.antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    const heuteDerSeite = await tagDerSeite(page);
    if (heuteDerSeite && !v.fakten.includes(heuteDerSeite)) {
      return { statut: "FAIL", lu: { karte: v, tag_der_seite: heuteDerSeite },
        grund: `le terme lu sur la carte ne porte pas le jour de la cloture (${heuteDerSeite}) : « ${v.fakten} »` };
    }
    if (zu.stumm) {
      return { statut: "FAIL", lu: { karte: v, boite: zu.boite, toasts: zu.toasts, antwort: zu.antwort, schreibungen: retour.schreibungen },
        grund: `la cloture est ecrite et relue apres rechargement, mais ${stummGrund("⏹ Vertrag beenden", zu.antwort)} — l ecran doit accuser reception (« Vertrag beendet — bleibt dokumentiert. », UnterkunftVertraege.jsx:64)` };
    }
    return { statut: "PASS", lu: {
      partner: name, tag_der_seite: heuteDerSeite,
      antwort_der_tuer: zu.antwort.antwort, antwort_nach_s: zu.antwort.nach_s,
      boite: zu.boite, motif_obligatoire: zu.boite.pflicht_erzwungen,
      karte_geraeumt: v.dim, status_pastille: statusChip,
      fakten: v.fakten, gesten_der_karte: v.akt,
      hat_rueckweg: v.akt.some((t) => t.startsWith("↺")),
      bleibt_lesbar: true, nach_neuladen: true,
      schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › ↺ Vertrag wieder öffnen.
  //
  //  Fiche : boite « Vertrag wieder öffnen — warum? (Pflicht) »
  //  (UnterkunftVertraege.jsx:157), porte `wiederOeffnen(id, grund, akteur)`
  //  (repository.js:1060-1089) ; `status` redevient « Aktiv », `bis` restaure
  //  depuis `beendetVorherBis` ; refus si le mois du `bis` efface est clos.
  //
  //  CE QUI FAIT LE VERT : la carte cesse d etre rangee, sa pastille repasse
  //  en `.green`, le terme du jour QUITTE sa ligne de faits (le contrat avait
  //  ete cree sans fin : il la retrouve vide), et le ⏹ revient. Apres
  //  rechargement.
  // ------------------------------------------------------------
  "unterkunft-vertrag-wieder-oeffnen": async (page, o) => {
    const bereit = await vertragProbeSicherstellen(page, o, { zustand: "beendet" });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer le contrat d essai clos a rouvrir : ${bereit.grund}` };
    }
    const name = bereit.name;
    const vorher = bereit.vertrag;
    if (!vorher.akt.some((t) => t.startsWith("↺"))) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `la carte du contrat clos n offre aucun « ↺ » (gestes rendus : ${JSON.stringify(vorher.akt)}) : le retour n existe que pour `
          + "`darfSchreiben(\"unterkunft\", drole)`" };
    }

    // (1) le geste et la reponse de la porte ; (2) relire sans recharger ;
    // (3) file a zero, UN rechargement, relire.
    const auf = await vertragUmschalten(page, name, "↺", motiv("unterkunft-vertrag-wieder-oeffnen", "BE-Probe: irrtuemlich beendet, die Miete laeuft weiter"));
    if (!auf.ok) {
      return { statut: auf.art === "refus" ? "BLOCKED" : "FAIL", lu: { karte: vorher, boite: auf.boite || null, toasts: auf.toasts || null },
        grund: auf.grund };
    }
    const umgestellt = await vertragZustandAbwarten(page, name, false);
    if (!umgestellt.ok) {
      return { statut: "FAIL", lu: { karte: vorher, boite: auf.boite, apres: umgestellt.lu, toasts: auf.toasts, antwort: auf.antwort },
        grund: `${antwortWort(auf.antwort)}, et 45 s plus tard la carte reste rangee (attendu : plus de .uk-karte-dim et une pastille .green ; lu : ${JSON.stringify(umgestellt.lu)})` };
    }
    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name), schreibungen: retour.schreibungen }, grund: `le contrat « ${name} » n est plus lisible apres sa reouverture · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    const statusChip = v.chips[0] || null;
    if (v.dim || !(statusChip && /green/.test(statusChip.klasse))) {
      return { statut: "FAIL", lu: { karte: v, vor_neuladen: umgestellt.lu, schreibungen: retour.schreibungen, toasts: auf.toasts, antwort: auf.antwort },
        grund: `apres rechargement le contrat est de nouveau clos alors que sa carte etait vivante avant : la reouverture n a pas ete ecrite · ${antwortWort(auf.antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    if (auf.stumm) {
      return { statut: "FAIL", lu: { karte: v, boite: auf.boite, toasts: auf.toasts, antwort: auf.antwort, schreibungen: retour.schreibungen },
        grund: `la reouverture est ecrite et relue apres rechargement, mais ${stummGrund("↺ Vertrag wieder öffnen", auf.antwort)}` };
    }
    const heuteDerSeite = await tagDerSeite(page);
    return { statut: "PASS", lu: {
      partner: name, boite: auf.boite, motif_obligatoire: auf.boite.pflicht_erzwungen,
      antwort_der_tuer: auf.antwort.antwort, antwort_nach_s: auf.antwort.nach_s,
      status_pastille: statusChip, karte_geraeumt: v.dim, tag_der_seite: heuteDerSeite,
      fakten_vorher: vorher.fakten, fakten_nachher: v.fakten,
      terme_efface: !!heuteDerSeite && !v.fakten.includes(heuteDerSeite),
      // « Restaure le bis d avant la cloture » (beendetVorherBis) : la carte
      // doit reafficher le terme que le contrat portait a sa naissance.
      terme_wiederhergestellt: v.fakten.includes(VERTRAG_BIS),
      gesten_der_karte: v.akt, hat_wieder_beenden: v.akt.some((t) => t.startsWith("⏹")),
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › Gezahlten Betrag korrigieren.
  //
  //  Fiche : DEUX boites a la suite — « Gezahlten Betrag korrigieren »
  //  (UnterkunftVertraege.jsx:123) puis « Warum wird der Betrag korrigiert?
  //  (Pflicht) » (:133) ; porte `korrigieren(id, patch, grund, akteur)`
  //  (repository.js:1217-1246) ; elle corrige UNIQUEMENT `betragIst`,
  //  `bezahltAm`, `monat` — JAMAIS le Soll, qui vient du contrat ; verrou du
  //  mois clos sur l ancien ET le nouveau mois.
  //
  //  PRECONDITION FABRIQUEE ICI : le ✎ n existe que si un euro est deja
  //  entre (`+z.betragIst > 0`, UnterkunftVertraege.jsx:259). On encaisse
  //  donc d abord un acompte de 200,00 € par le 💶 de la meme ligne.
  //
  //  CE QUI FAIT LE VERT : la colonne Ist passe de 200,00 € a 150,00 €, la
  //  Differenz suit (349,00 €), et le SOLL NE BOUGE PAS (499,00 €). Apres
  //  rechargement.
  // ------------------------------------------------------------
  "unterkunft-zahlung-korrigieren": async (page, o) => {
    const bereit = await zahlungProbeSicherstellen(page, o, { mitIst: true });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer l echeance d essai deja encaissee (l argent d une echeance du monde ne se corrige pas pour une recette) : ${bereit.grund}` };
    }
    const { name, monat } = bereit;
    const vorher = bereit.zeile;
    const istVorher = zahl(vorher.ist);
    const sollVorher = zahl(vorher.soll);
    if (!(istVorher > 0)) {
      return { statut: "BLOCKED", lu: vorher, grund: `la ligne « ${monat} » ne porte aucun Ist positif (lu : « ${vorher.ist} ») : le ✎ ne se rend qu a partir d un euro encaisse` };
    }
    if (!vorher.gesten.some((t) => t.startsWith("✎"))) {
      return { statut: "BLOCKED", lu: vorher, grund: `la ligne ne porte aucun bouton « ✎ » (gestes rendus : ${JSON.stringify(vorher.gesten)})` };
    }
    // ============================================================
    //  UNE CORRECTION QUI NE CHANGE RIEN EST UN NON-GESTE, ET LA PORTE LE
    //  DIT SANS BRUIT : « if (betragIst === z.betragIst …) return z » — aucune
    //  ecriture, aucune trace (repository.js:1352). Au rejeu, l echeance
    //  d essai porte deja 150,00 € : reposer 150 rendrait donc FAIL sur une
    //  porte parfaitement saine. On vise toujours une valeur DIFFERENTE de
    //  celle qui est a l ecran.
    // ============================================================
    const zielIst = Math.abs(istVorher - KORRIGIERT) < 0.005 ? KORRIGIERT + 25 : KORRIGIERT;

    // (1) guette armee AVANT le ✎ ; la reponse de la porte n arrive qu apres
    // les deux boites ET la commande entiere (une a trois minutes en file).
    const marke = await toastWache(page);
    const clic = await zahlungKnopf(page, name, monat, "✎");
    if (!clic.ok) return { statut: "FAIL", lu: vorher, grund: `le ✎ de la ligne : ${clic.grund}` };
    // ① le MONTANT. La boite propose l Ist en place (`vorgabe`), on le remplace.
    const boite1 = await frageBeantworten(page, String(zielIst));
    if (!boite1.ok) return { statut: boite1.gelesen ? "FAIL" : "BLOCKED", lu: { zeile: vorher, boite1: boite1.gelesen || null }, grund: `la premiere boite (le montant) : ${boite1.grund}` };
    // ② le MOTIF, question a part entiere : la boite de la maison n a qu un champ.
    const boite2 = await frageBeantworten(page,
      motiv("unterkunft-zahlung-korrigieren", `BE-Probe: Anzahlung falsch eingetippt, ${vorher.ist} statt ${zielIst} €`));
    if (!boite2.ok) {
      return { statut: boite2.gelesen ? "FAIL" : "BLOCKED", lu: { zeile: vorher, boite1: boite1.gelesen, boite2: boite2.gelesen || null },
        grund: `la seconde boite (le motif obligatoire) : ${boite2.grund}` };
    }
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) {
      return { statut: "BLOCKED", lu: { zeile: vorher, boite1: boite1.gelesen, boite2: boite2.gelesen, toasts: antwort.toasts },
        grund: `la porte refuse la correction : « ${antwort.refus} » (verrou du mois clos, ou montant refuse)` };
    }
    // (2) relire SANS recharger.
    const nachher = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const tr = k ? [...k.querySelectorAll("table tbody tr")].find((x) => n((x.querySelector("td") || {}).innerText).startsWith(m)) : null;
      if (!tr) return { da: false };
      const tds = [...tr.querySelectorAll("td")];
      const chip = tds[4] && tds[4].querySelector(".wchip");
      return { da: true, monat: n(tds[0].innerText), soll: n(tds[1].innerText), ist: n(tds[2].innerText),
        differenz: n(tds[3].innerText), stand: chip ? n(chip.innerText) : null,
        standKlasse: chip ? n(chip.className) : null };
    }, { nom: name, m: monat }, (x) => x.da && x.ist && x.ist !== vorher.ist, 45);
    if (!nachher.ok) {
      return { statut: "FAIL", lu: { vorher, apres: nachher.lu, boite1: boite1.gelesen, boite2: boite2.gelesen, toasts: antwort.toasts, antwort },
        grund: `${antwortWort(antwort)}, et 45 s plus tard la colonne Ist de « ${monat} » n a pas bouge (elle porte encore « ${vorher.ist} »)` };
    }
    // (3) la file a zero, UN rechargement, relire. La carte et la ligne sont
    // nommees SEPAREMENT : le second tour rendait le meme mot pour un contrat
    // disparu et pour une echeance disparue. Le format du mois a ete verifie
    // dans le composant : la cellule rend `z.monat` tel quel, soit « 2026-10 »
    // (UnterkunftVertraege.jsx:229 ; `monat` vient de `monthKey`,
    // repository.js:1296-1298) — jamais « 10/2026 » ni « Okt. 2026 » — donc
    // une ligne absente est une ecriture absente, pas un format ; les mois
    // lus sont rendus dans le grund pour que le lecteur puisse en juger.
    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name, monat, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) {
      return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name), vor_neuladen: nachher.lu, schreibungen: retour.schreibungen, toasts: antwort.toasts, antwort },
        grund: `la carte du contrat « ${name} » n est plus a l ecran apres rechargement (cartes lues : ${JSON.stringify(nach.vertraege.map((x) => x.name))}) · ${antwortWort(antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    const z = v.zahlungen.find((x) => x.monat.startsWith(monat));
    if (!z) {
      return { statut: "FAIL", lu: { karte: v, monate_gelesen: v.zahlungen.map((x) => x.monat), vor_neuladen: nachher.lu, schreibungen: retour.schreibungen, toasts: antwort.toasts, antwort },
        grund: `l echeance « ${monat} » n est plus dans l echeancier de « ${name} » apres rechargement (mois lus : ${JSON.stringify(v.zahlungen.map((x) => x.monat))}) · ${antwortWort(antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    if (!hatBetrag(z.ist, zielIst)) {
      return { statut: "FAIL", lu: { zeile: z, vor_neuladen: nachher.lu, schreibungen: retour.schreibungen, toasts: antwort.toasts, antwort },
        grund: `apres rechargement, la colonne Ist porte « ${z.ist} » et non ${zielIst},00 € alors que l ecran la montrait corrigee avant : la correction n a pas ete ecrite · ${antwortWort(antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    if (antwort.stumm) {
      return { statut: "FAIL", lu: { zeile: z, toasts: antwort.toasts, antwort, schreibungen: retour.schreibungen },
        grund: `la correction est ecrite et relue apres rechargement, mais ${stummGrund("✎ korrigieren", antwort)}` };
    }
    if (z.soll !== vorher.soll) {
      return { statut: "FAIL", lu: { zeile: z, soll_vorher: vorher.soll },
        grund: `le SOLL a bouge : il porte « ${z.soll} » au lieu de « ${vorher.soll} », alors que la correction ne touche que le montant VERSE (le Soll vient du contrat, n°253)` };
    }
    return { statut: "PASS", lu: {
      partner: name, monat,
      antwort_der_tuer: antwort.antwort, antwort_nach_s: antwort.nach_s,
      boite_betrag: boite1.gelesen, boite_grund: boite2.gelesen,
      motif_obligatoire: boite2.gelesen.pflicht_erzwungen,
      vorgabe_war_der_ist: boite1.gelesen.vorgabe,
      vorher: { soll: vorher.soll, ist: vorher.ist, differenz: vorher.differenz, stand: vorher.stand },
      nachher: { soll: z.soll, ist: z.ist, differenz: z.differenz, stand: z.stand, standKlasse: z.standKlasse },
      gesetzter_ist: zielIst, soll_unberuehrt: z.soll === vorher.soll, soll_gelesen: sollVorher,
      differenz_stimmt: sollVorher != null ? hatBetrag(z.differenz, sollVorher - zielIst) : null,
      nach_neuladen: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S139 · Verträge › 🗑 Fälligkeit löschen.
  //
  //  Fiche : boite « Fälligkeit löschen — warum? (Pflicht) »
  //  (UnterkunftVertraege.jsx:145), porte `loeschen(id, akteur, grund)`
  //  (repository.js:1255-1269), verrou du mois clos, trace
  //  `zahlung_geloescht` ; « l echeance disparait de l echeancier, une dette
  //  qui disparait ».
  //
  //  CE QUI FAIT LE VERT : la ligne du mois QUITTE l echeancier de ce
  //  contrat, et n y revient pas apres rechargement. L id etant deterministe
  //  (`uz:<vertragId>:<monat>`), un rejeu la refabrique proprement par le
  //  « 📅 » avant de la reprendre.
  // ------------------------------------------------------------
  "unterkunft-faelligkeit-loeschen": async (page, o) => {
    const bereit = await zahlungProbeSicherstellen(page, o, { mitIst: false });
    if (!bereit.ok) {
      return { statut: "BLOCKED", lu: bereit.lu || null,
        grund: `impossible de fabriquer l echeance d essai a supprimer (une dette du monde ne s efface pas pour une recette) : ${bereit.grund}` };
    }
    const { name, monat } = bereit;
    const vorher = bereit.zeile;
    if (!vorher.gesten.some((t) => t.startsWith("🗑"))) {
      return { statut: "BLOCKED", lu: vorher,
        grund: `la ligne « ${monat} » ne porte aucun bouton « 🗑 » (gestes rendus : ${JSON.stringify(vorher.gesten)}) : la porte ⑨ de la garde G8 n est pas offerte a ce compte` };
    }
    const anzahlVorher = (bereit.lu.vertraege.find((x) => x.name === name) || { zahlungen: [] }).zahlungen.length;

    // (1) guette armee avant le 🗑, reponse de la porte attendue longtemps.
    const marke = await toastWache(page);
    const clic = await zahlungKnopf(page, name, monat, "🗑");
    if (!clic.ok) return { statut: "FAIL", lu: vorher, grund: `le 🗑 de la ligne : ${clic.grund}` };
    const boite = await frageBeantworten(page,
      motiv("unterkunft-faelligkeit-loeschen", "BE-Probe: Faelligkeit versehentlich angelegt"));
    if (!boite.ok) return { statut: boite.gelesen ? "FAIL" : "BLOCKED", lu: { zeile: vorher, boite: boite.gelesen || null }, grund: `la boite « Fälligkeit löschen » : ${boite.grund}` };
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) {
      return { statut: "BLOCKED", lu: { zeile: vorher, boite: boite.gelesen, toasts: antwort.toasts },
        grund: `la porte refuse la suppression : « ${antwort.refus} » (le verrou du mois clos nomme le mois)` };
    }
    // (2) relire SANS recharger.
    const weg = await bis(page, ({ nom, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".uk-bereich .uk-karte")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(nom));
      const zeilen = k ? [...k.querySelectorAll("table tbody tr")].map((x) => n((x.querySelector("td") || {}).innerText)) : [];
      return { kartenDa: !!k, zeilen, nochDa: zeilen.some((t) => t.startsWith(m)) };
    }, { nom: name, m: monat }, (x) => x.kartenDa && !x.nochDa, 45);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { zeile: vorher, boite: boite.gelesen, apres: weg.lu, toasts: antwort.toasts, antwort },
        grund: `${antwortWort(antwort)}, et 45 s plus tard l echeance « ${monat} » est toujours dans l echeancier (lu : ${JSON.stringify(weg.lu)})` };
    }
    // (3) la file a zero, UN rechargement, relire.
    const retour = await neuLaden(page, o, "📄");
    if (!retour.ok) return { statut: "FAIL", lu: { name, monat, schreibungen: retour.schreibungen }, grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    const nach = await vertraegeLesen(page);
    const v = nach.vertraege.find((x) => x.name.includes(name) || name.includes(x.name));
    if (!v) return { statut: "FAIL", lu: { vertraege: nach.vertraege.map((x) => x.name), schreibungen: retour.schreibungen }, grund: `le contrat « ${name} » n est plus lisible apres rechargement · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    const z = v.zahlungen.find((x) => x.monat.startsWith(monat));
    if (z) {
      return { statut: "FAIL", lu: { zeile: z, vor_neuladen: weg.lu, schreibungen: retour.schreibungen, toasts: antwort.toasts, antwort },
        grund: `l echeance « ${monat} » revient apres rechargement alors que l ecran ne la montrait plus : la suppression n a pas ete ecrite · ${antwortWort(antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(retour.schreibungen)}` };
    }
    if (antwort.stumm) {
      return { statut: "FAIL", lu: { boite: boite.gelesen, toasts: antwort.toasts, antwort, schreibungen: retour.schreibungen },
        grund: `la suppression est ecrite et relue apres rechargement, mais ${stummGrund("🗑 Fälligkeit löschen", antwort)}` };
    }
    return { statut: "PASS", lu: {
      partner: name, monat, boite: boite.gelesen,
      antwort_der_tuer: antwort.antwort, antwort_nach_s: antwort.nach_s,
      motif_obligatoire: boite.gelesen.pflicht_erzwungen, boite_gefahr: boite.gelesen.gefahr,
      betrag_in_der_frage: boite.gelesen.text, soll_vorher: vorher.soll,
      zeilen_vorher: anzahlVorher, zeilen_nachher: v.zahlungen.length,
      nach_neuladen_abwesend: true, schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S140 · Verträge › Regeln einstellen.
  //
  //  Fiche : panneau Regeln de l ecran Verträge ; porte
  //  `unterkunftRegelnRepository.setzen(patch, akteur)` (repository.js:
  //  1277-1296) ; `bedarfAbStufe` ∈ {fern, mittel}, `warnAuslastung` ∈ ]0,1],
  //  `vertragWarnTage` > 0 ; trace « Regeln geändert », JSON avant/apres ;
  //  « tout le module recalcule instantanement ».
  //
  //  UN REGLAGE DE LA MAISON ENTIERE NE SE JOUE PAS SUR UN OBJET D ESSAI. On
  //  pousse donc `vertragWarnTage` d une valeur, on la relit APRES
  //  RECHARGEMENT (c est la preuve que l ecriture est partie), puis on la
  //  RAMENE a sa valeur de depart et on relit encore. Le monde finit
  //  exactement comme il a commence, et les deux sens sont relus a l ecran.
  //  `warnAuslastung` et `bedarfAbStufe` sont LUS, jamais touches : changer
  //  le seuil de sous-occupation ou la distance du besoin repeindrait
  //  l Ubersicht et le tableau des besoins de toute la campagne.
  // ------------------------------------------------------------
  "unterkunft-regeln": async (page, o) => {
    const nav = await zuVertraege(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const vorher = await regelnLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: null, grund: "aucune section « ⚙ » (REGELN) sur l onglet Verträge" };
    if (!vorher.hatAendern) {
      return { statut: "BLOCKED", lu: vorher,
        grund: "le panneau Regeln n offre aucun bouton « ✏ » : `darfSchreiben(\"unterkunft\", drole)` refuse le reglage des seuils a ce compte" };
    }
    const tageVorher = Number(String(vorher.werte.vertragWarnTage || "").replace(/[^\d]/g, ""));
    if (!(tageVorher > 0)) {
      return { statut: "FAIL", lu: vorher, grund: `la valeur « Vertragswarnung Tage vorher » ne se lit pas comme un nombre (« ${vorher.werte.vertragWarnTage} »)` };
    }
    const tageNeu = tageVorher === 75 ? 45 : 75;

    /** Ouvre le panneau, pose la valeur, enregistre, et relit la ligne. */
    const setzen = async (wert) => {
      const auf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll(".uk-bereich section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚙");
        if (!sec) return { ok: false, grund: "la section « ⚙ » a disparu" };
        if (sec.querySelector(".fgrid")) return { ok: true, schon: true };
        const b = [...sec.querySelectorAll(".uk-fakten button")].find((x) => n(x.innerText).startsWith("✏"));
        if (!b) return { ok: false, grund: "aucun bouton « ✏ » dans le panneau Regeln" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, schon: false };
      });
      if (!auf.ok) return auf;
      const da = await bis(page, () => ({ form: !!document.querySelector('.uk-bereich .fgrid input[type="number"][min="0.05"]') }), null, (x) => x.form, 10);
      if (!da.ok) return { ok: false, grund: "le panneau Regeln ne s ouvre pas en formulaire (aucun champ input[type=number][min=0.05], « Warnung unterbelegt ») en 10 s" };
      const pose = await feldSetzen(page, "regeln", 'input[type="number"][min="1"]', 0, String(wert));
      if (!pose.ok) return { ok: false, grund: `le champ « Vertragswarnung Tage vorher » : ${pose.grund}` };
      // Le formulaire ne se referme qu APRES le retour de la commande
      // (`regelnSpeichern`, UnterkunftVertraege.jsx:168-172 : await, puis
      // setRegelForm(null), puis le toast) : on attend la reponse de la
      // porte, longtemps, puis la fermeture.
      const marke = await toastWache(page);
      const senden = await formularSenden(page, "regeln");
      if (!senden.ok) return { ok: false, grund: `« Speichern » : ${senden.grund}` };
      const antwort = await antwortAbwarten(page, marke);
      if (antwort.refus) return { ok: false, grund: `la porte refuse le reglage : « ${antwort.refus} »`, toasts: antwort.toasts };
      const zu = await bis(page, () => ({ form: !!document.querySelector('.uk-bereich .fgrid input[type="number"][min="0.05"]') }), null, (x) => !x.form, 20);
      if (!zu.ok) return { ok: false, grund: `le formulaire des Regeln ne se referme pas apres « Speichern » : ${antwortWort(antwort)}, et la porte n a pas rendu la main`, toasts: antwort.toasts };
      if (antwort.stumm) return { ok: false, grund: `le formulaire s est referme, mais ${stummGrund("Speichern", antwort)} — l ecran doit accuser (« Regeln gespeichert ✓ », UnterkunftVertraege.jsx:172)`, toasts: antwort.toasts };
      return { ok: true, toasts: antwort.toasts, antwort };
    };

    const hin = await setzen(tageNeu);
    if (!hin.ok) return { statut: "BLOCKED", lu: { vorher: vorher.werte }, grund: hin.grund };
    const nachSetzen = await regelnLesen(page);

    const retour = await neuLaden(page, o, "📄");
    const gelesen = retour.ok ? await regelnLesen(page) : null;
    const tageGelesen = gelesen ? Number(String(gelesen.werte.vertragWarnTage || "").replace(/[^\d]/g, "")) : null;

    // Le retour a la valeur de depart, quoi qu il soit arrive au-dessus :
    // un seuil laisse de travers repeindrait toutes les alertes de contrat.
    const zurueck = await setzen(tageVorher);
    const endstand = await regelnLesen(page);
    const tageEnde = endstand ? Number(String(endstand.werte.vertragWarnTage || "").replace(/[^\d]/g, "")) : null;

    if (!retour.ok) {
      return { statut: "FAIL", lu: { vorher: vorher.werte, nach_setzen: nachSetzen && nachSetzen.werte, zurueckgesetzt: zurueck.ok, endstand: endstand && endstand.werte },
        grund: `apres rechargement, l onglet Verträge n est pas revenu : ${retour.grund}` };
    }
    if (tageGelesen !== tageNeu) {
      return { statut: "FAIL", lu: { vorher: vorher.werte, gewollt: tageNeu, gelesen: gelesen && gelesen.werte, zurueckgesetzt: zurueck.ok },
        grund: `apres rechargement le panneau porte « ${gelesen ? gelesen.werte.vertragWarnTage : "rien"} » au lieu de ${tageNeu} : le reglage n a pas ete ecrit` };
    }
    if (!zurueck.ok || tageEnde !== tageVorher) {
      return { statut: "FAIL", lu: { vorher: vorher.werte, nach_neuladen: gelesen.werte, endstand: endstand && endstand.werte },
        grund: `la valeur de depart (${tageVorher}) n a pas pu etre RAMENEE : le module reste regle a « ${endstand ? endstand.werte.vertragWarnTage : "?"} »`
          + (zurueck.grund ? ` · ${zurueck.grund}` : "") };
    }
    return { statut: "PASS", lu: {
      vorher: vorher.werte, gesetzt: tageNeu,
      nach_setzen: nachSetzen && nachSetzen.werte,
      nach_neuladen: gelesen.werte, zurueckgesetzt_auf: tageVorher, endstand: endstand.werte,
      unberuehrt: { bedarfAbStufe: vorher.werte.bedarfAbStufe, warnAuslastung: vorher.werte.warnAuslastung },
      welt_unveraendert: tageEnde === tageVorher,
      schreibungen: retour.schreibungen, uhr: retour.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S140 · Mitteilungen › Schwarzes Brett, Veröffentlichen.
  //
  //  Fiche : ecran Mitteilungen (vue `msgs`), section Schwarzes Brett, champ
  //  Titel + bouton Veröffentlichen ; le droit est verifie par
  //  `darfSchreiben("anschlaege", drole)` (roles.js:813-846), et `unterkunft`
  //  EST dans la liste standard (« S72 : Hanna y ajoute le plan des lits ») —
  //  depuis la correction du 05.09, publier n est plus un effet de bord de
  //  `allTopics`.
  //
  //  CE QUI FAIT LE VERT : le formulaire EXISTE (c est la moitie de la
  //  fiche : avant le 05.09 il n etait pas rendu pour ce genre de profil), et
  //  l Aushang publie paraît dans la liste sous son titre, APRES
  //  RECHARGEMENT. Zielgruppe « dispo » : l avis ne va qu aux bureaux, et sa
  //  validite s arrete le lendemain, pour ne pas laisser un papier d essai
  //  sur le mur de la maison.
  // ------------------------------------------------------------
  "unterkunft-schwarzes-brett": async (page, o) => {
    const nav = await zuMitteilungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    // ============================================================
    //  LA SECTION ARRIVE APRES LA BARRE. `SchwarzesBrett` est un ecran charge
    //  a la demande (`faul(() => import(".../SchwarzesBrett.jsx"))`,
    //  App.jsx:312) monte par MsgsView pour TOUT profil de bureau, sans
    //  condition de droit ni d Aushang visible (App.jsx:8714-8727 ; le droit
    //  ne decide que du formulaire, `darfVerwalten`, SchwarzesBrett.jsx:247).
    //  Tant que son morceau se telecharge, sa place est tenue par un
    //  squelette `.skel-karte.skel-lade` (FaulerBildschirm.jsx:110-116), et
    //  `zuMitteilungen` rend la main des que la barre des sujets est la. Le
    //  second tour lisait la section UNE fois, tout de suite, et concluait a
    //  son absence : on l attend, 40 s, comme on attend un onglet.
    // ============================================================
    const sek = await bis(page, () => ({
      da: !!document.querySelector("section.anschlaege"),
      skelett: !!document.querySelector(".skel-lade"),
      leiste: !!document.querySelector(".msg-toolbar"),
      fehler: !!document.querySelector(".hint .btn-prim"),
    }), null, (x) => x.da, 40);
    if (!sek.ok) {
      return { statut: "BLOCKED", lu: sek.lu,
        grund: `aucune section « section.anschlaege » (SCHWARZES BRETT) sur l ecran Mitteilungen en 40 s (lu : ${JSON.stringify(sek.lu)}) — elle se monte pour ce profil sans condition (MsgsView, App.jsx:8714) ; `
          + (sek.lu && sek.lu.skelett ? "son squelette de chargement est encore la : le morceau `SchwarzesBrett.jsx` (faul, App.jsx:312) n est pas arrive"
            : sek.lu && sek.lu.fehler ? "un bandeau d erreur avec « Neu laden » est rendu : le morceau n a pas pu etre charge (Grenze, FaulerBildschirm.jsx)"
              : "ni squelette ni bandeau d erreur : le composant n a pas ete monte") };
    }
    const vorher = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      if (!sec) return null;
      return { titel: n((sec.querySelector(".sec-t") || {}).innerText),
        formDa: !!sec.querySelector(".an-form"),
        felder: sec.querySelector(".an-form")
          ? { texte: sec.querySelectorAll(".an-form input.inp, .an-form textarea.inp").length,
            zielgruppen: [...(sec.querySelector(".an-form select") || { options: [] }).options].map((x) => x.value) }
          : null,
        aushaenge: [...sec.querySelectorAll(".an-item .an-item-titel")].map((x) => n(x.innerText).replace(/^📌\s*/, "")) };
    });
    if (!vorher) return { statut: "BLOCKED", lu: sek.lu, grund: "la section « section.anschlaege » (SCHWARZES BRETT) etait rendue puis a disparu avant d etre lue" };
    if (!vorher.formDa) {
      return { statut: "BLOCKED", lu: vorher,
        grund: "la section SCHWARZES BRETT se monte mais ne rend NI champ Titel NI bouton Veröffentlichen (.an-form absent) : `darfSchreiben(\"anschlaege\", drole)` refuse la publication a ce compte, alors que `SCHREIB_BEREICHE.anschlaege.standard` nomme « unterkunft » (roles.js:845-846)" };
    }

    const titel = freierName(vorher.aushaenge, PROBE_AUSHANG);
    const poses = {
      titel: await feldSetzen(page, "brett", "input.inp", 0, titel),
      text: await feldSetzen(page, "brett", "textarea.inp", 0,
        "BE-Probe (VT2609, Bloc BE, Lot 2): Bettenplan der Unterkunft zur Ansicht. Dieser Aushang gehoert zur Bildschirmpruefung und laeuft morgen ab."),
      // 09.10.2026, audit lot 1 : la Zielgruppe est une JosanWahl
      // (SchwarzesBrett.jsx l.254) ; « dispo » est son RANG 3 dans
      // ZIELGRUPPEN (anschlaege/logic.js l.26 a l.31 : alle, mitarbeiter,
      // sakra, dispo). Sans ce geste, `feldSetzen(select.inp)` ne trouvait
      // aucun champ et l Aushang ne partait jamais.
      zielgruppe: (await page.evaluate(() => !document.querySelector("section.anschlaege .an-form:not(.an-bearb) select.inp")))
        ? await waehlen(page, null, { innerhalb: "section.anschlaege .an-form:not(.an-bearb)", index: 0 }, 3, { marke: "uk2-zielgruppe" })
          .then((r) => ({ ok: !!r.ok, wert: r.text || null, grund: r.grund || null }))
        : await feldSetzen(page, "brett", "select.inp", 0, "dispo"),
      gueltig: await feldSetzen(page, "brett", 'input[type="date"]', 0, "2026-10-08"),
    };
    const fehlt = Object.entries(poses).find(([, x]) => !x.ok);
    if (fehlt) return { statut: "BLOCKED", lu: { poses }, grund: `le formulaire du Schwarzes Brett : ${fehlt[1].grund}` };
    // (1) guette armee avant le clic, reponse de la porte attendue longtemps
    // (« Anschlag am Schwarzen Brett veröffentlicht », SchwarzesBrett.jsx:128,
    // ou `e.message` en err) ; (2) l Aushang dans la liste, sans recharger.
    const marke = await toastWache(page);
    const senden = await formularSenden(page, "brett");
    if (!senden.ok) return { statut: "BLOCKED", lu: { poses }, grund: `« Veröffentlichen » : ${senden.grund}` };
    const antwort = await antwortAbwarten(page, marke);
    if (antwort.refus) return { statut: "BLOCKED", lu: { titel, poses, toasts: antwort.toasts }, grund: `la porte refuse la publication : « ${antwort.refus} »` };
    const kam = await bis(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      const titres = sec ? [...sec.querySelectorAll(".an-item .an-item-titel")].map((x) => n(x.innerText).replace(/^📌\s*/, "")) : [];
      return { da: titres.includes(t), titres: titres.slice(0, 20) };
    }, titel, (x) => x.da, 45);
    if (!kam.ok) {
      return { statut: "FAIL", lu: { titel, apres: kam.lu, toasts: antwort.toasts, antwort },
        grund: `l Aushang « ${titel} » ne paraît pas dans la liste ${antwort.nach_s + 45} s apres « Veröffentlichen » (lu : ${JSON.stringify(kam.lu)}) · `
          + (antwort.stumm ? stummGrund("Veröffentlichen", antwort) : antwortWort(antwort)) };
    }
    // (3) la file a zero (deux releves, 120 s), UN rechargement, relire — la
    // section se recharge a la demande, on l attend comme a l aller.
    const ruhe = await schreibungenRuhen(page, 120);
    try { await page.reload({ waitUntil: "networkidle2" }); }
    catch (e) { return { statut: "FAIL", lu: { titel, schreibungen: ruhe }, grund: `le rechargement a echoue : ${String((e && e.message) || e).slice(0, 120)}` }; }
    await warten(1500);
    const zurueck = await zuMitteilungen(page, o);
    if (!zurueck.ok) return { statut: "FAIL", lu: { titel, schreibungen: ruhe }, grund: `apres rechargement, l ecran Mitteilungen n est pas revenu : ${zurueck.grund}` };
    const nach = await bis(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      if (!sec) return { da: false, sec: false, skelett: !!document.querySelector(".skel-lade") };
      const item = [...sec.querySelectorAll(".an-item")]
        .find((x) => n((x.querySelector(".an-item-titel") || {}).innerText).replace(/^📌\s*/, "") === t);
      return { sec: true, da: !!item, zeile: item ? n(item.innerText).slice(0, 320) : null,
        anzahl: sec.querySelectorAll(".an-item").length };
    }, titel, (x) => x.da, 45);
    if (!nach.ok) {
      return { statut: "FAIL", lu: { titel, apres_neuladen: nach.lu, vor_neuladen: kam.lu, schreibungen: ruhe, toasts: antwort.toasts, antwort },
        grund: (nach.lu && !nach.lu.sec
          ? `apres rechargement, la section SCHWARZES BRETT n est pas revenue en 45 s (lu : ${JSON.stringify(nach.lu)})`
          : `apres rechargement, l Aushang « ${titel} » n est plus au mur alors que la liste le portait avant : la publication n a pas ete ecrite`)
          + ` · ${antwortWort(antwort)} · ecritures en vol avant le rechargement : ${schreibungenWort(ruhe)}` };
    }
    if (antwort.stumm) {
      return { statut: "FAIL", lu: { titel, zeile: nach.lu.zeile, toasts: antwort.toasts, antwort, schreibungen: ruhe },
        grund: `l Aushang est publie et relu apres rechargement, mais ${stummGrund("Veröffentlichen", antwort)} — l ecran doit accuser (SchwarzesBrett.jsx:128)` };
    }
    retenu.aushang = titel;
    return { statut: "PASS", lu: {
      titel, abschnitt: vorher.titel, zielgruppen_im_wahlfeld: vorher.felder && vorher.felder.zielgruppen,
      gewaehlte_zielgruppe: "dispo", gueltig_bis: "2026-10-08",
      antwort_der_tuer: antwort.antwort, antwort_nach_s: antwort.nach_s,
      abschnitt_gewartet: sek.lu, aushaenge_vorher: vorher.aushaenge.length, aushaenge_nachher: nach.lu.anzahl,
      zeile: nach.lu.zeile, nach_neuladen: true, schreibungen: ruhe, uhr: zurueck.uhr,
    } };
  },

  // ------------------------------------------------------------
  //  S140 · Mitteilungen › les fils « Allgemein » et « Problem ».
  //
  //  Fiche : `ROLE_TOPICS.unterkunft = ["allgemein","problem"]` (roles.js:644)
  //  — DEUX fils seulement, JAMAIS « lohn », « kraftstoff », « material » ni
  //  « ln » ; « Etapes : selection du fil, saisie, envoi ». Bords : avant le
  //  03.09 ce profil lisait par erreur les SIX fils, dont la paie de chaque
  //  salarie.
  //
  //  CE QUI FAIT LE VERT : les DEUX faits de la fiche, releves a l ecran.
  //  ① la barre des sujets ne porte que deux fils, et le choix du fil de
  //     saisie n en offre que deux, par leur VALEUR (`allgemein`, `problem`),
  //     qu aucune langue ne traduit ; aucun des quatre fils interdits n est
  //     rendu.
  //  ② un message ecrit dans le fil « problem » revient dans la conversation
  //     avec sa pastille de sujet.
  //  La bulle porte le texte que NOUS venons d ecrire : c est le seul texte
  //  compare ici.
  // ------------------------------------------------------------
  "unterkunft-msgs": async (page, o) => {
    const nav = await zuMitteilungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    const leiste = await bis(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const bar = document.querySelector(".msg-toolbar");
      if (!bar) return { da: false };
      const chips = [...bar.querySelectorAll("button.tchip")].map((b) => {
        const i = b.querySelector("i");
        return { text: n(b.innerText), farbe: i ? String(i.style.background || "") : null };
      });
      const sel = document.querySelector("select.tsel");
      return { da: true, chips,
        themen: chips.slice(1).map((c) => c.text),
        auswahl: sel ? [...sel.options].map((oo) => ({ wert: oo.value, text: n(oo.text) })) : null,
        anAlle: [...bar.querySelectorAll("button")].some((b) => n(b.innerText).startsWith("📢")),
        hinweis: n((document.querySelector(".hint") || {}).innerText).slice(0, 160),
        leute: document.querySelectorAll(".msgs-list .msgs-item").length };
    }, null, (x) => x.da, 25);
    if (!leiste.ok) return { statut: "BLOCKED", lu: leiste.lu, grund: "aucune barre de sujets (.msg-toolbar) sur l ecran Mitteilungen en 25 s" };
    const bar = leiste.lu;
    // 09.10.2026, audit lot 1 : le choix du sujet est une JosanWahl
    // (App.jsx l.13290, `inp tsel`) ; `select.tsel` n existait plus et la
    // lecture rendait `auswahl: null`, donc « 0 sujet » et un FAIL sur un
    // ecran sain. Les options ecrivent `TOPICS[t]` (roles.js l.1007), un mot
    // allemand brut que tt() ne touche pas : la valeur se retrouve par la
    // table. Il faut d abord ouvrir un fil, la rangee d envoi n existant
    // qu avec lui.
    if (!bar.auswahl) {
      await page.evaluate(() => {
        const b = document.querySelector(".msgs-list .msgs-item");
        if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      });
      await warten(900);
      const r = await wahlOptionenLesen(page, UK2_THEMA_WAHL);
      if (r.ok) {
        bar.auswahl = (r.optionen || []).map((x) => {
          const t = String(x.text || "").replace(/\s+/g, " ").trim();
          return { wert: Object.keys(UK2_TOPICS).find((k) => UK2_TOPICS[k] === t) || t, text: t };
        });
      }
    }
    const werte = (bar.auswahl || []).map((x) => x.wert);
    const verboten = ["lohn", "kraftstoff", "material", "ln"].filter((t) => werte.includes(t));
    if (verboten.length) {
      return { statut: "FAIL", lu: bar,
        grund: `le choix du fil offre des sujets interdits a ce profil : ${JSON.stringify(verboten)} — ROLE_TOPICS.unterkunft ne nomme que « allgemein » et « problem » (roles.js:644)` };
    }
    if (!(werte.includes("allgemein") && werte.includes("problem")) || werte.length !== 2) {
      return { statut: "FAIL", lu: bar,
        grund: `le choix du fil porte ${JSON.stringify(werte)} au lieu des deux sujets exacts de ce profil (allgemein, problem)` };
    }
    if (!bar.leute) {
      return { statut: "BLOCKED", lu: bar, grund: "la liste des Mitarbeiter (.msgs-list .msgs-item) est vide : aucun fil ne peut etre ouvert" };
    }

    // ② la saisie et l envoi, dans le fil « problem ».
    const wahl = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".msgs-list .msgs-item");
      if (!b) return null;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { gewaehlt: n(b.innerText).slice(0, 60) };
    });
    await warten(900);
    const wer = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return { name: n((document.querySelector(".th-name") || {}).innerText),
        bubbles: document.querySelectorAll(".bubbles .bub").length };
    });
    const themaJw = await page.evaluate(() => !document.querySelector("select.tsel") && !!document.querySelector(".chat-input .chat-send-row .jw-knopf"));
    const thema = themaJw
      ? await waehlen(page, null, UK2_THEMA_WAHL, UK2_TOPICS.problem, { genau: true, marke: "uk2-thema" }).then((r) => ({ ok: !!r.ok, grund: r.grund || null }))
      : await feldSetzen(page, "chat", "select.tsel", 0, "problem");
    if (!thema.ok) return { statut: "BLOCKED", lu: { bar, wer }, grund: `le choix du sujet de saisie : ${thema.grund}` };
    const text = `${PROBE_CHAT} ${UHR_TAG}`;
    const saisie = await feldSetzen(page, "chat", "textarea.chat-ta", 0, text);
    if (!saisie.ok) return { statut: "BLOCKED", lu: { bar, wer }, grund: `la zone de saisie du fil : ${saisie.grund}` };
    // 09.10.2026 : le bouton d envoi se vise par sa CLASSE (`sendbtn`,
    // App.jsx l.13293). « Le seul button de .chat-input » ne tient plus : la
    // JosanWahl du sujet est un bouton elle aussi, et elle passe AVANT lui ;
    // le clic n° 0 ouvrait la liste au lieu d envoyer.
    const senden = await knopfKlicken(page, { sel: ".chat-input .chat-send-row button.sendbtn" });
    if (!senden.ok) return { statut: "BLOCKED", lu: { bar, wer }, grund: `le bouton d envoi du fil : ${senden.grund}` };

    const kam = await bis(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const meine = [...document.querySelectorAll(".bubbles .bub.me")];
      const b = meine.find((x) => n((x.querySelector(".bub-t") || {}).innerText).includes(t));
      return { da: !!b, anzahl: meine.length,
        text: b ? n((b.querySelector(".bub-t") || {}).innerText).slice(0, 200) : null,
        thema: b ? n((b.querySelector(".topic-chip") || {}).innerText) : null,
        wer: b ? n((b.querySelector(".bub-who") || {}).innerText) : null,
        stunde: b ? n((b.querySelector(".bub-m") || {}).innerText).slice(0, 60) : null };
    }, text, (x) => x.da, 25);
    if (!kam.ok) {
      const toasts = await toastsLesen(page);
      return { statut: "FAIL", lu: { bar, wer, apres: kam.lu, toasts },
        grund: `le message ecrit dans le fil « problem » ne revient pas dans la conversation 25 s apres l envoi (lu : ${JSON.stringify(kam.lu)})` };
    }
    return { statut: "PASS", lu: {
      themen_der_leiste: bar.themen, auswahl: bar.auswahl, verbotene_themen_gefunden: verboten,
      an_alle_knopf: bar.anAlle, hinweis: bar.hinweis, leute_in_der_liste: bar.leute,
      gewaehlter_faden: wahl && wahl.gewaehlt, gegenueber: wer.name,
      gesendet: text, blase: kam.lu, thema_der_blase: kam.lu.thema,
      blasen_vorher: wer.bubbles, blasen_nachher: kam.lu.anzahl, uhr: nav.uhr,
    } };
  },
};

// ============================================================
//  24.09.2026 — LE SEMOIR DE MENAGE « uk-reste-abbau » : HORS DES ANCRES,
//  JOUE PAR LE CONDUCTEUR (BE-SEMOIRE.json, cle « saat », fuer: ["unterkunft"]).
//
//  CE QU IL RETIRE, ET POURQUOI CE SONT DEUX PORTES DIFFERENTES.
//   · la maison d essai « BE-UK belegung 2026-10-07 #1 » (quatre sejours de
//     M01 poses par un tour avant que ce lot ait son propre retrait, un PASS
//     anterieur a la regle « chaque lot retire ce qu il pose ») : AUCUNE
//     porte ne retire UN sejour seul (`einquartieren` n a pas de porte
//     inverse par lit) ; le 🗑 de LA MAISON emporte tout en cascade
//     (`hausProbeRueckbau`, lot 1 — deja la porte de ce module pour ses
//     propres maisons d essai), et la maison EST du lot : son nom porte la
//     marque BE-UK, jamais une maison du monde ;
//   · l Aushang « BE-Probe Bettenplan » du Schwarzes Brett (S140,
//     `unterkunft-schwarzes-brett` plus haut) : `SchwarzesBrett.jsx` rend un
//     bouton `.edp-del` (« × », title « Löschen ») sur CHAQUE carte, visible
//     des que `darfVerwalten` est vrai pour ce compte (grep « edp-del » dans
//     src/modules/anschlaege/components/SchwarzesBrett.jsx) ; son clic ouvre
//     la MEME boite que les autres gestes destructeurs de ce fichier
//     (« .modal.frage-box », motif Pflicht, `frageBeantworten`), et
//     `anschlaegeRepository.loeschen` retire l annonce POUR DE BON — elle ne
//     revient pas au tableau du monde (« verschwindet endgültig »,
//     04.09.2026 ; les Lesebestätigungen deja donnees restent, mais rien de
//     ce menage n en depend).
//
//  CE QU IL NE TOUCHE JAMAIS. Les trois « BE-Probe Zuordnung » de
//  VT2609-U01 Mannheim (maison DU MONDE) sont deja refermees a chaque rejeu
//  de « unterkunft-zuordnung-beenden » par `altlastSchliessen` (plus haut) :
//  aucune porte ne les SUPPRIME (U01 n a pas de 🗑, et lui en poser un
//  emporterait une maison du monde). Le contrat « BE-Probe Vermieter »
//  beendet sur U01 n a pas davantage de porte de suppression (seul ⏹/↺
//  existe, et le retrait de ce lot le laisse au repos, « beendet », jamais
//  absent). Les deux restent A LA FENETRE FINALE (schluss-reste.json) : la
//  seule porte qui les emporterait est le 🗑 d une maison du monde, exclu
//  ici (REZEPTE §4.1/§4.2, « ne pas effacer les donnees de test »).
//
//  IDEMPOTENT. Chaque sous-geste RELIT l absence avant d agir : une maison
//  deja partie ou un Aushang deja retire ne redeclenchent rien, et le
//  semoir rend PASS des que les deux relectures sont vides.
// ============================================================
export const SAAT = {
  "uk-reste-abbau": async (page, o, g) => {
    const anker = "uk-reste-abbau";
    const HAUS_PRAEFIX = "BE-UK belegung 2026-10-07";
    const AUSHANG_PRAEFIX = "BE-Probe Bettenplan";

    // ---- ① la maison d essai et ses quatre sejours : le 🗑 de la maison ----
    const avantHaus = await hausReste(page, o, HAUS_PRAEFIX);
    const haus = await hausProbeRueckbau(page, o, HAUS_PRAEFIX,
      motiv(anker, "BE-Probe: Haus vor dem eigenen Rueckbau dieses Lots angelegt, jetzt mit seinen Aufenthalten entfernt"));
    if (!haus.ok) {
      return { statut: "FAIL", lu: { avant: avantHaus.namen || [], haus },
        grund: `la maison d essai « ${HAUS_PRAEFIX}* » ne se laisse pas retirer : ${haus.grund}` };
    }

    // ---- ② l Aushang « BE-Probe Bettenplan » du Schwarzes Brett : son × ----
    const nav = await zuMitteilungen(page, o);
    if (!nav.ok) {
      return { statut: "BLOCKED", lu: { haus_geloescht: haus.geloescht, haus_rien_a_faire: haus.nichts },
        grund: `la maison d essai est retiree, mais l ecran Mitteilungen n est pas atteint pour le Schwarzes Brett : ${nav.grund}` };
    }
    const sek = await bis(page, () => !!document.querySelector("section.anschlaege"), null, (x) => x, 40);
    if (!sek.ok) {
      return { statut: "BLOCKED", lu: { haus_geloescht: haus.geloescht },
        grund: "la section « section.anschlaege » (SCHWARZES BRETT) ne se rend pas en 40 s : impossible de constater l absence ou la presence de l Aushang" };
    }
    const lireAushaenge = () => page.evaluate((p) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      if (!sec) return null;
      return [...sec.querySelectorAll(".an-item")]
        .map((x) => n((x.querySelector(".an-item-titel") || {}).innerText).replace(/^📌\s*/, ""))
        .filter((t) => t.startsWith(p));
    }, AUSHANG_PRAEFIX);
    const aushangLoeschenKlick = (titel) => page.evaluate((t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = document.querySelector("section.anschlaege");
      if (!sec) return { ok: false, grund: "section.anschlaege absente" };
      const item = [...sec.querySelectorAll(".an-item")]
        .find((x) => n((x.querySelector(".an-item-titel") || {}).innerText).replace(/^📌\s*/, "") === t);
      if (!item) return { ok: false, grund: `aucun Aushang « ${t} » a l ecran` };
      const b = item.querySelector("button.edp-del");
      if (!b) return { ok: false, grund: "le bouton « × » (edp-del) n est pas rendu sur cette carte : darfVerwalten refuse peut-etre a ce compte" };
      if (b.disabled) return { ok: false, grund: "le bouton « × » est desactive" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
      b.click();
      return { ok: true, getroffen: !!oben && (oben === b || b.contains(oben) || oben.contains(b)) };
    }, titel);

    const geloeschte = [];
    for (let tour = 0; tour < 6; tour++) {
      const reste = await lireAushaenge();
      if (!reste || !reste.length) break;
      const titel = reste[0];
      const klick = await aushangLoeschenKlick(titel);
      if (!klick.ok) {
        return { statut: "FAIL", lu: { haus_geloescht: haus.geloescht, aushaenge_avant: reste, geloeschte },
          grund: `« × » sur l Aushang « ${titel} » : ${klick.grund}` };
      }
      const boite = await frageBeantworten(page,
        motiv(anker, "BE-Probe: Aushang der Rezeptur entfernt, die Tuer des × existiert fuer dieses Konto"), { sekunden: 12 });
      if (!boite.ok) {
        return { statut: "FAIL", lu: { haus_geloescht: haus.geloescht, aushaenge_avant: reste, geloeschte, boite },
          grund: `la boite « Diesen Anschlag löschen? » de « ${titel} » : ${boite.grund}` };
      }
      const parti = await bis(page, (t) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = document.querySelector("section.anschlaege");
        const titres = sec ? [...sec.querySelectorAll(".an-item .an-item-titel")].map((x) => n(x.innerText).replace(/^📌\s*/, "")) : [];
        return { da: titres.includes(t), titres };
      }, titel, (x) => !x.da, 60);
      geloeschte.push({ titel, ok: parti.ok, boite_titel: boite.gelesen && boite.gelesen.titel });
      if (!parti.ok) {
        return { statut: "FAIL", lu: { haus_geloescht: haus.geloescht, geloeschte },
          grund: `« ${titel} » est toujours au tableau 60 s apres le « OK, löschen » de la boite` };
      }
    }

    // ---- ③ UN rechargement, relecture finale des deux portes ----
    const schreibungen = await schreibungenAbwarten(page, 120);
    try { await page.reload({ waitUntil: "networkidle2" }); }
    catch (e) { return { statut: "FAIL", lu: { haus_geloescht: haus.geloescht, geloeschte, schreibungen },
      grund: `le rechargement final a echoue : ${String((e && e.message) || e).slice(0, 120)}` }; }
    await warten(1500);
    const zurueck = await zuMitteilungen(page, o);
    const apresAushaenge = zurueck.ok ? await lireAushaenge() : null;
    const apresHaus = await hausReste(page, o, HAUS_PRAEFIX);
    if (apresAushaenge && apresAushaenge.length) {
      return { statut: "FAIL", lu: { geloeschte, apres_neuladen: apresAushaenge, haus_apres: apresHaus.namen },
        grund: `apres rechargement, « ${apresAushaenge.join(", ")} » est de retour au Schwarzes Brett : le retrait n a pas tenu` };
    }
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { geloeschte, haus_apres: apresHaus.namen },
        grund: `apres rechargement, l ecran Mitteilungen n est pas revenu pour relire l absence de l Aushang : ${zurueck.grund}` };
    }
    if (!apresHaus.ok || apresHaus.namen.length) {
      return { statut: "FAIL", lu: { geloeschte, haus_apres: apresHaus.namen },
        grund: `apres rechargement, l onglet Unterkünfte porte encore une maison « ${HAUS_PRAEFIX}* » : ${apresHaus.namen ? JSON.stringify(apresHaus.namen) : apresHaus.grund}` };
    }
    return { statut: "PASS", lu: {
      maison: { praefix: HAUS_PRAEFIX, avant: avantHaus.namen || [], geloescht: haus.geloescht, rien_a_faire: haus.nichts },
      aushang: { praefix: AUSHANG_PRAEFIX, retires: geloeschte },
      fenetre_finale: [
        "3x BE-Probe Zuordnung sur VT2609-U01 Mannheim (refermees par altlastSchliessen a chaque rejeu, jamais supprimees : aucune porte)",
        "contrat BE-Probe Vermieter beendet sur VT2609-U01 Mannheim (aucune porte de suppression, seul ⏹/↺ existe)",
      ],
      apres_neuladen: { aushaenge: apresAushaenge, maisons: apresHaus.namen },
    } };
  },
};
