// ============================================================
//  04.09.2026, ronde ABC (liste A n°4) — CE QUE LA PERSONALAKTE LIT DES
//  CONFIRMATIONS. Logique PURE, sans React : deux lectures des magasins de
//  la confirmation (`state:conf2`, `state:warueck`), filtrées sur UN homme.
//
//  Elle vit à part de l'écran pour deux raisons : un fichier de composant
//  n'exporte que des composants (règle de la maison, `react-refresh`), et
//  ces deux fonctions se jouent au banc sans monter quoi que ce soit.
// ============================================================
import { schluesselGehoertZu, a22LesenAn } from "../../lib/wochenEintrag.js";
import { namensSchluessel, schluesselKarteNormalisieren } from "../../lib/format.js"; import { dayDate, isoDay } from "../../lib/dates.js";
// 22.10.2026 · A16 — LE JUGE DE L'ETAT, ET LUI SEUL. Cette lecture prenait
// l'etat BRUT du magasin (`e.st`), donc SANS la verification de version : une
// Schicht confirmee PUIS DEPLACEE se lisait encore « bestätigt » dans le
// dossier de l'homme — dans le document meme qu'on vient consulter six mois
// plus tard quand la Schicht est contestee, et que l'en-tete de ce fichier
// revendique. `wochenStatus` / `statusFuer` (bestaetigung/logic.js) rendent
// `geaendert` pour ce cas : on les LIT au lieu de refaire leur calcul.
import { wochenStatus, sKey } from "../bestaetigung/logic.js"; import { gehoertPerson } from "../bestaetigung/rueckMaId.js";
import { weekEinsaetze } from "../../lib/woche.js";

/** L'etat JUGE de chaque Schicht d'une semaine, par la cle de Schicht que
 *  porte la ligne du dossier (`sKey`). Une Schicht sortie du plan depuis la
 *  reponse n'y figure pas : elle sera dite NON VERIFIEE, jamais supposee. */
function karteDerWoche(week, conf2) {
  const statusMap = wochenStatus(week, {}, conf2);
  const nach = new Map();
  for (const e of weekEinsaetze(week)) {
    const st = statusMap.get(e.id);
    if (st && st.st) nach.set(sKey(e), { st: st.st, baustelle: e.baustelle && e.baustelle !== "—" ? e.baustelle : "", datum: (() => { try { const d = dayDate(week.monday, e.tag); return d ? isoDay(d) : ""; } catch { return ""; } })() });   // P042-4 : le jour et la Baustelle de la Schicht, lus du plan
  }
  return nach;
}

/** Les entrées de `state:conf2` qui concernent CE Mitarbeiter, à plat : une
 *  ligne par vacation répondue. La clé porte le jour et le nom
 *  (`${tag}_${namensSchluessel(name)}`, bestaetigung/logic.js `wKey`) — on ne
 *  devine pas le nom, on le compare par la clé de nom de la maison (n°321 :
 *  deux orthographes d'un même homme sont le même homme). */
export function bestaetigungenVon(conf2, name, { weeks = null, maId = null } = {}) {
  const schluessel = namensSchluessel(name || ""); conf2 = schluesselKarteNormalisieren(conf2 || {}) || {};   // P042-1 : les clés d'ancienne graphie (« <tag>_Nom Brut ») se lisent comme à l'App (R3.4)
  if (!schluessel) return [];
  // Une carte par semaine, calculee a la demande : un dossier porte des mois
  // de vacations, et la plupart des semaines n'y sont pour rien.
  const karten = new Map();
  const karte = (tag) => {
    if (karten.has(tag)) return karten.get(tag);
    const w = Array.isArray(weeks) ? weeks.find((x) => x && x.tag === tag) : null;
    const k = w ? karteDerWoche(w, conf2) : null;
    karten.set(tag, k);
    return k;
  };
  const zeilen = []; const a22 = a22LesenAn();
  for (const [k, eintrag] of Object.entries(conf2 || {})) {
    const trenner = String(k).indexOf("_");
    if (trenner < 0) continue;
    if (!schluesselGehoertZu(k, eintrag, name, maId, a22)) continue;   // HF 19.11 (homonym-lesen) : AUS, la partie nom de la clé seule (comme hier) ; A22 AN, aussi « <tag>_<maId> »
    const tag = String(k).slice(0, trenner);
    for (const [schichtKey, e] of Object.entries((eintrag && eintrag.schichten) || {})) {
      if (!e || typeof e !== "object") continue;
      // LE PLAN TRANCHE QUAND ON L'A ; SANS LUI, LA LIGNE LE DIT. `geprueft`
      // vaut faux tant que la semaine n'est pas la (ou que la Schicht n'y est
      // plus) : l'ecran montre alors la reponse TELLE QU'ELLE A ETE DONNEE et
      // annonce qu'elle n'est pas verifiee, au lieu d'affirmer un etat.
      const kw = karte(tag);
      const plan = kw ? kw.get(schichtKey) : null; const geurteilt = plan ? plan.st : null;
      zeilen.push({ tag, schichtKey, st: geurteilt || e.st || "offen",
        geprueft: !!geurteilt, rohStand: e.st || "offen",
        ts: e.ts || eintrag.ts || null,
        quelle: e.quelle || "app", stellvertretend: !!e.stellvertretend,
        erfasstVon: e.erfasst_von || "", grund: e.grund || "",
        baustelle: (e.snap && (e.snap.b || e.snap.baustelle)) || (plan && plan.baustelle) || "", datum: plan ? plan.datum : "" });
    }
  }
  return zeilen.sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}

/** Les retours transcrits pour CE Mitarbeiter (WhatsApp, téléphone), y
 *  compris ceux que personne n'a encore validés — c'est justement ceux-là
 *  qu'aucun autre écran ne montre au dossier. */
export function rueckmeldungenVon(rueck, name, maId = null) {
  return (Array.isArray(rueck) ? rueck : [])
    .filter((r) => r && gehoertPerson(r, { name, maId }))
    .sort((a, b) => String(b.empfangen_am || b.ts || "").localeCompare(String(a.empfangen_am || a.ts || "")));
}
