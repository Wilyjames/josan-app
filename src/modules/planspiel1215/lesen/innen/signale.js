// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — INTÉRIEUR « SIGNALE / KOORDINATION » (clé planspiel:innen_signale_1218, AUS par défaut).
//  Cliquer un Signal, la Lage, le Cockpit ou l'Entscheidungscenter ouvre : chaque type de signal du jumeau (catalogue V2),
//  à qui il va, sur quel canal, avec quel délai ; et chaque message réellement en attente, son état, son profil
//  destinataire, l'Ablauf et le pas auxquels il appartient, et le geste existant qui le règle.
//  Module PUR (contrat : ./_innen.js). Le catalogue des signaux est du CODE (src/modules/signale1216/signalPlan.js, aucun
//  import, aucune lecture) ; il est importé comme le catalogue des Abläufe.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · karte       = readFromKarte()  (src/lib/schalterKarte.js) : dit quels types sont allumés (signaleV2An / signalAktiv).
//   · meldungen   = notificationsRepository.list(who) après wendeStatusAn (src/modules/notifications/{repository,logic}.js ;
//                   useNotifications de hooks.js) : [{ id, typ, an: "dispo:<profil>" | "ma:<id>", created_at, gelesen_am,
//                   bestaetigt_am, prioritaet }]. LUS : ces champs seulement. JAMAIS : titel, text, details (ils peuvent
//                   porter un nom, une ville, un motif ou un montant).
//   · mitarbeiter = les Mitarbeiter des Stammdaten [{ id, name }] : le nom pour le bureau (règle des noms : _innen.js#namenRegel).
//  Paie : aucun type de signal qui va à « lohn » ni aucun type de paie (PAIE_UNVERAENDERT, lohn, vorschuss) n'est lu, même
//  compté. Absence : un message d'absence est compté, jamais relié à une personne, jamais avec un motif.
// ============================================================
import { SIGNALE as PLAN, FAMILIEN, signaleV2An, signalAktiv, signalVon, neuVon, paliersVon, BUERO as PLAN_BUERO } from "../../../signale1216/signalPlan.js";
import {
  NICHT_GELESEN, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { mitKw, standTag } from "./_kw.js"; export { signalInnenBgAnzeigeFrist, signalInnenPushFehlt, signalInnenKvSpiegelFehler, signalInnenDauerauftrag, signalInnenNachricht, signalInnenStammdatenUnvollstaendig, signalInnenQuelleVeraltet, signalInnenV2PilotAnhalten, signalInnenV2FreigabeNeuPruefen, signalInnenRessourceZurueck, signalInnenLektionRevision } from "./signalOhneAblauf.js";   // la semaine (option kw, ordre COORD 22:52) ; P 19.12 : les 5 signaux sans Ablauf (noms hors /^lesenInnen/ : le lecteur par défaut du domaine reste lesenInnenSignale)

/** Réglé, comme la cloche le dit (notifications/logic.js, istOffen et zaehleUngelesen) : « kritisch » attend l'accusé ; « wichtig » et « info »
 *  sont réglés dès qu'ils sont lus, l'app ne leur offre aucun autre geste. Priorité inconnue : seul l'accusé règle (rien n'est caché). */
export function erledigt(m) {
  if (m.bestaetigt_am) return true;
  const p = txt(m.prioritaet).toLowerCase();
  return !!m.gelesen_am && !!p && p !== "kritisch";
}
export const DOMAENE = "signale";
export const INNEN_SIGNALE_SCHALTER = "planspiel:innen_signale_1218";
export const INNEN_SCHLUESSEL = INNEN_SIGNALE_SCHALTER;
export const ANSICHTEN = Object.freeze(["lage", "cockpit", "gfcockpit", "koord", "entscheidungen", "ueberwachung", "todosall"]);
export const QUELLEN = Object.freeze(["karte", "meldungen", "mitarbeiter"]);
// HOTFIX 20.12. (ordres n°68/71, K-REVUE-7) : la « familie » d'un type de signal s'affichait en CODE brut (kraftstoff_beleg, ln_woche, lv…).
// Clé fix:planspiel_signale_familie_1220 : AN = le libellé allemand de FAMILIEN (signale1216/signalPlan.js), sinon « keine ».
// Absente / illisible / ≠ "an" = AUS = le code d'avant, à l'octet. À allumer AVANT planspiel:innen_signale_1218.
export const SIGNALE_FAMILIE_SCHALTER = "fix:planspiel_signale_familie_1220";
export const signaleFamilieAn = (karte) => !!(karte && typeof karte === "object" && karte[SIGNALE_FAMILIE_SCHALTER] === "an");
export const familieText = (f, an) => (!an ? txt(f) || "keine" : (txt(f) && Object.prototype.hasOwnProperty.call(FAMILIEN, txt(f)) && FAMILIEN[txt(f)]) || "keine");

const PAIE = /lohn|vorschuss|gehalt/i;
const ABWESEND = /abwesen|krank|urlaub/i;
/** Un type du catalogue est-il de la paie ? (nom ou sources de paie, ou destiné à lohn SEUL). Un type qui va à tout le
 *  bureau, lohn compris (ex. tagesbericht_erinnerung), reste lisible : le lien vers « profil:lohn » n'est jamais posé. */
export const istPaie = (s) => !s || PAIE.test(s.typ) || (s.vorher || []).some((v) => PAIE.test(v))
  || ((s.an || []).length > 0 && (s.an || []).every((p) => p === "lohn"));
/** Les types du catalogue que l'intérieur montre : tout sauf la paie. */
export const PLAN_OHNE_PAIE = Object.freeze(PLAN.filter((s) => !istPaie(s)));

/** Le lien profond de l'écran d'origine (« schirm » du catalogue). */
const SCHIRME = [
  [/^src\/modules\/kraftstoff\//, { view: "fuel" }],
  [/^src\/modules\/fuhrpark\//, { view: "fzliste" }],
  [/^src\/modules\/material\/components\/MaterialVerfolgung/, { view: "matverfolgung" }],
  [/^src\/modules\/material\//, { view: "material" }],
  [/^src\/modules\/unterkunft\//, { view: "unterkunft" }],
  [/^src\/modules\/fahrgemeinschaft\//, { view: "fahrgemeinschaft" }],
  [/^src\/modules\/antraege\//, { view: "antr" }],
  [/^src\/modules\/ln\//, { view: "ln" }],
  [/^src\/modules\/maB3\/Tank/, { ma: "tank" }],
  [/^src\/modules\/maB3\/Material/, { ma: "material" }],
  [/^src\/modules\/ma-profil\//, { ma: "profil" }],
  [/^src\/modules\/(lohn|abwesenheit)\//, null],
  [/./, null],
];

const KANAL_TEXT = Object.freeze({ sofort: "sofort (Glocke und Push)", digest: "einmal am Tag gesammelt", still: "still (nur in der App)" });
const fristText = (f) => (!f ? "keine Frist" : f.std != null ? `${f.std} Std.` : f.wt != null ? `${f.wt} Werktage` : NICHT_GELESEN);

/** Le type V2 d'un message de la Glocke : son typ s'il est au catalogue, sinon la source « glocke:<typ> » reprise. */
function planTyp(typ) {
  const t = txt(typ);
  if (!t || PAIE.test(t)) return null;
  const s = signalVon(t) || neuVon(`glocke:${t}`);
  return s && !istPaie(s) ? s : null;
}
/** « dispo:<profil> » → { profil } ; « ma:<id> » → { ma } ; autre → {}. */
function empfaenger(an) {
  const a = txt(an);
  const m = /^(dispo|ma):(.+)$/.exec(a);
  if (!m) return {};
  return m[1] === "dispo" ? { profil: m[2] } : { ma: m[2] };
}

function lesenInnenSignaleOhneKw(quellen = {}, { profil = null, heute = null, rechte = null, selbst = null } = {}) {
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const tag = isoTag(heute) || null;
  const karte = istObj(q.karte) && !istFehler(q.karte) ? q.karte : null;
  const M = Array.isArray(q.meldungen) ? q.meldungen : null;
  const nichtGelesen = [];
  if (!karte) nichtGelesen.push(nichtGelesenEintrag("karte"));
  if (!M) nichtGelesen.push(nichtGelesenEintrag("meldungen"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  const v2 = karte ? signaleV2An(karte) : null;
  const familieAn = signaleFamilieAn(karte);
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });

  const objekte = [], links = [];
  const jeTyp = new Map(PLAN_OHNE_PAIE.map((s) => [s.typ, M ? [] : null]));
  const jeAblauf = new Map(), jeSchritt = new Map();
  const ablaufId = (s) => (txt(s.ablauf) && s.ablauf !== "*" ? txt(s.ablauf).split("#")[0] : null);
  const schrittNr = (s) => (txt(s.ablauf).includes("#") ? Number(txt(s.ablauf).split("#")[1]) : null);
  for (const s of PLAN_OHNE_PAIE) { const a = ablaufId(s); if (a && !jeAblauf.has(a)) jeAblauf.set(a, M ? [] : null); }

  // 1. le catalogue : chaque type de signal, ses destinataires, son canal, son délai, son état (allumé ou non)
  for (const s of PLAN_OHNE_PAIE) {
    const id = `signaltyp:${s.typ}`;
    const aktiv = karte ? (v2 && signalAktiv(s, karte) ? "an" : "aus") : NICHT_GELESEN;
    const p = paliersVon(s);
    objekte.push({ id, art: "signaltyp", titel: txt(s.name) || s.typ, zustand: aktiv,
      zustandText: aktiv === "an" ? "eingeschaltet" : aktiv === "aus" ? "ausgeschaltet" : NICHT_GELESEN, stand: NICHT_GELESEN,
      werte: { kanal: KANAL_TEXT[s.kanal] || txt(s.kanal) || NICHT_GELESEN, wann: txt(s.wann) || NICHT_GELESEN, frist: fristText(s.frist),
        stufen: p ? p.stufen.length : NICHT_GELESEN, familie: familieText(s.familie, familieAn),
        offen: M ? 0 : NICHT_GELESEN },
      innen: null });
    for (const an of s.an || []) if (PLAN_BUERO.includes(an) && an !== "lohn") links.push({ von: id, nach: `profil:${an}`, art: "geht_an" });
    const a = ablaufId(s);
    if (a) links.push({ von: id, nach: `ablauf:${a}`, art: "gehoert_zu" });
  }

  // 2. les messages en attente (Glocke) : état, destinataire, type ; jamais leur texte
  let abwesendOffen = M ? 0 : NICHT_GELESEN;
  for (const m of liste(M)) {
    if (!istObj(m) || !txt(m.id)) continue;
    const s = planTyp(m.typ);
    if (!s) continue;   // paie, ou type hors catalogue (reste tel qu'aujourd'hui, hors de cet intérieur)
    const zustand = m.bestaetigt_am ? "bestaetigt" : m.gelesen_am ? "gelesen" : "offen";
    if (zustand === "bestaetigt" || erledigt(m)) continue;   // réglé, comme la cloche de l'app (C2-BLOCKADEN 23.12)
    if (ABWESEND.test(s.typ) || ABWESEND.test(txt(m.typ))) { abwesendOffen += 1; continue; }   // compté, jamais relié à une personne
    const id = `meldung:${txt(m.id)}`;
    objekte.push({ id, art: "meldung", titel: txt(s.name) || s.typ, zustand, zustandText: zustand === "gelesen" ? "gelesen, nicht erledigt" : "offen",
      stand: txt(m.created_at) || NICHT_GELESEN,
      werte: { typ: s.typ, kanal: KANAL_TEXT[s.kanal] || txt(s.kanal) || NICHT_GELESEN, frist: fristText(s.frist), prioritaet: txt(m.prioritaet) || NICHT_GELESEN },
      innen: null });
    links.push({ von: id, nach: `signaltyp:${s.typ}`, art: "vom_typ" });
    const e = empfaenger(m.an);
    if (e.profil && e.profil !== "lohn") links.push({ von: id, nach: `profil:${e.profil}`, art: "wartet_bei" });
    if (e.ma) { links.push({ von: id, nach: `mitarbeiter:${e.ma}`, art: "wartet_bei" }); N.add(e.ma); }
    jeTyp.get(s.typ).push(id);
    const a = ablaufId(s), nr = schrittNr(s);
    if (a && jeAblauf.get(a)) jeAblauf.get(a).push(id);
    if (a && nr != null) { const k = `${a}#${nr}`; if (!jeSchritt.has(k)) jeSchritt.set(k, []); jeSchritt.get(k).push(id); }
  }
  for (const o of objekte) if (o.art === "signaltyp" && M) o.werte.offen = (jeTyp.get(o.id.slice("signaltyp:".length)) || []).length;

  const kat = katalogAblaeufe([...jeAblauf.keys()], quellen);
  const objVon = (aid) => (jeAblauf.has(aid) ? jeAblauf.get(aid) : null);
  const offen = (aid, nr) => (M ? jeSchritt.get(`${aid}#${nr}`) || [] : null);

  const aus = {
    domaene: DOMAENE, titel: "Signale",
    stand: { ...standBauen(q, QUELLEN, tag), signaleV2: v2 == null ? NICHT_GELESEN : v2 ? "an" : "aus", abwesendOffen },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon, offen),
    signale: PLAN_OHNE_PAIE.map((s) => ({ code: s.typ, titel: txt(s.name) || s.typ,
      anzahl: M ? jeTyp.get(s.typ).length : NICHT_GELESEN, objekte: M ? [...jeTyp.get(s.typ)].sort() : [] })),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}

/** La semaine (option `kw`, contrat de ./_kw.js) : Glocken en attente créées dans la KW (passé) ; le catalogue reste, son état (an/aus, offen) n'est lu qu'au présent. */
export const KW_REGEL = Object.freeze({
  datum: (o) => standTag(o),
  zeitlos: new Set(["signaltyp"]), jetzt: ["offen"], zustandJetzt: true, signaleAusObjekten: true,
});
/** L'intérieur ; `kw` absent → la sortie d'aujourd'hui, même référence. */
export function lesenInnenSignale(quellen = {}, opts = {}) {
  return mitKw(lesenInnenSignaleOhneKw(quellen, opts), opts, KW_REGEL);
}
