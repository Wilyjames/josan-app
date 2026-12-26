// ============================================================
//  ZIEL → PLAN · zielPlan1224/nachweise1226.js (ZWILLING-SMART-4, 26.12.2026) — LES TROIS PLANS TIENNENT COMPTE DES NACHWEISE.
//  Clé zwilling:ziel_nachweise_1226, livrée AUS (rien de lu, rien de demandé, le même résultat qu'hier).
//  Le défaut (trouvé par ZWILLING-SMART-2) : une personne dont un Nachweis exigé est échu était placée quand même. Sans titre au registre, sa fonction
//  venait du plan (« offen ») et son dossier n'était jamais consulté. « Der beste Plan », lui, la laissait dehors.
//  OHNE SPERRE KEIN BLOCKIEREN (ordre du Chef, 23.12.) : seule une Sperre activée ferme (la case « sperrt » de la fonction, ou « Pflicht » ; l'interrupteur
//  général de la Plansperre est lu par le même juge). Un papier échu SANS Sperre, au dossier ou au registre (state:qualis n'a jamais de Sperre), laisse la
//  personne possible, et le plan l'écrit : « Nachweis abgelaufen ». Avec fix:krise_reserve_echt_1222 (production), un titre échu au registre n'écartait déjà plus ; ici aussi sans elle.
//  AUCUNE règle neuve : le verdict est celui de la maison (`maPlanbar`, avec ses réglages), la liste du serveur (plan.sperre_serveur) aussi.
//  Qui ne lit pas la part médicale : le oui / non du serveur s'il a le droit de le demander, sinon elle reste dehors et l'écran le dit
//  (einsatzsteuerung/besterPlan/nachweise1226.js, la même porte que le meilleur plan). Un nombre seulement : ni nom, ni pièce, ni motif.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { RICHTER_OHNE_LOHN, hfAbdeckungAn, serverSperreAn } from "../v2/anschluss/juges/richter.js";
import { personSchluessel } from "../v2/personal/lesen/planLesen.js";
import { tagSegment } from "../v2/kern/index.js";
import { funktionsCode } from "../../lib/funktionen.js";
import { slug } from "../../lib/format.js";
import { qualisGelesen } from "../../lib/qualisStand.js";

export const ZIEL_NACHWEISE_SCHALTER = "zwilling:ziel_nachweise_1226";
export const zielNachweiseAn = (an = schalterAn) => { try { return an(ZIEL_NACHWEISE_SCHALTER) === true; } catch { return false; } };
const L = (v) => (Array.isArray(v) ? v : null);
export const mittagAm = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const medizinSchluessel = (maId, iso, f) => `${maId}|${iso}|${funktionsCode(f) || f}`;

const tagIso = (v) => String(v || "").slice(0, 10), titel = (q) => String(q.name || "").trim().toLowerCase();
/** Un papier de cette personne est-il échu ce jour-là, sans exemplaire plus récent ? Dossier (par type) et registre (par titre, comme `expiredCerts` du Wochenplan).
 *  Registre pas lu (`null`) : seul le dossier répond, et le plan le dit à côté (`register` de mitNachweisen) — pas lu n'est pas vide. PUR. */
export function abgelaufenAm(ma, eigene, typIds, qualis, iso) {
  const zu = (l, art, ende) => { const da = new Set(l.filter((x) => !ende(x) || ende(x) >= iso).map(art)); return l.some((x) => ende(x) && ende(x) < iso && !da.has(art(x))); };
  if (zu(eigene.filter((d) => typIds.has(d.typId)), (d) => d.typId, (d) => tagIso(d.ablaufAm))) return true;
  if (!qualis) return false;   // Register nicht gelesen : kein Hinweis « abgelaufen » daraus, das Dossier oben gilt
  const id = String(ma.id || ""), name = slug(ma.name);
  return qualisGelesen(qualis) && zu(qualis.filter((q) => q && ((id && q.maId === id) || (name && q.maId === name))), titel, (q) => tagIso(q.ablauf));
}

/**
 * Les personnes du but, chacune fermée (`gesperrt`) les jours et pour les fonctions où l'app la dit fermée. PUR.
 * @returns {{ personen, zu: number, gelesen: boolean, register: boolean, erinnern: Map }} `zu` : combien de personnes sont fermées au moins un jour demandé ; `erinnern` : id → les jours où un papier est échu ; `register` : state:qualis est lu.
 */
export function mitNachweisen(personen, stand, { funktionen, tage, medizin = null, richter = RICHTER_OHNE_LOHN } = {}) {
  const docs = L(stand.maDokumente), typen = L(stand.dokumentTypen), gelesen = !!(docs && typen), server = serverSperreAn(), offen = hfAbdeckungAn(), med = new Set(medizin || []);
  const leute = new Map((L(stand.sd && stand.sd.mitarbeiter) || []).filter(Boolean).map((m) => [personSchluessel(m.id, m.name), m])), je = new Map();
  for (const d of docs || []) if (d && !d.deletedAt && d.mitarbeiterId) { const k = String(d.mitarbeiterId); (je.get(k) || je.set(k, []).get(k)).push(d); }
  const typIds = new Set((typen || []).filter((t) => t && !t.deletedAt).map((t) => t.id)), qualis = L(stand.qualis), erinnern = new Map(); let zu = 0;
  const neu = personen.map((r) => {
    const ma = leute.get(r.id), fk = r.eigenschaften.funktionen; if (!ma) return r;
    const maId = ma.id ? String(ma.id) : "", eigene = je.get(maId) || [], weg = {}; let zuHier = false;
    const alt = tage.filter((iso) => abgelaufenAm(ma, eigene, typIds, qualis, iso)); if (alt.length) erinnern.set(r.id, new Set(alt));
    for (const f of funktionen) {
      if (!fk[f]) continue;
      const amTag = (iso) => { if (server && richter.serverGesperrt(ma, f)) return true; if (med.has(medizinSchluessel(maId, iso, f))) return true; if (!gelesen) return false; const u = richter.maPlanbar(eigene, typen, [f], mittagAm(iso), stand.sd || null, { maId }); return !(u && u.planbar) && !(offen && richter.nurNichtGeprueft(u)); };
      const seg = (iso) => { const s = tagSegment(iso); return { von: s.von, bis: s.bis }; }, dicht = new Set(tage.filter(amTag)), l = [...dicht].map(seg);
      //  un titre échu au registre n'est pas une Sperre : la fonction reste « offen » (à confirmer), les jours où le juge ne ferme pas
      const auf = (fk[f].abgelaufen || []).length ? tage.filter((iso) => !dicht.has(iso)).map(seg).filter((s) => fk[f].abgelaufen.some((x) => x.von < s.bis && x.bis > s.von)) : [];
      if (l.length) zuHier = true;
      if (l.length || auf.length) weg[f] = { ...fk[f], gesperrt: [...(fk[f].gesperrt || []), ...l], offen: [...(fk[f].offen || []), ...auf] };
    }
    if (!Object.keys(weg).length) return r;
    if (zuHier) zu += 1; return { ...r, eigenschaften: { ...r.eigenschaften, funktionen: { ...fk, ...weg } } };
  });
  return { personen: neu, zu, gelesen, register: qualisGelesen(qualis), erinnern };
}

/** Ce que la page et Wily en disent, une phrase. */
export function nachweisSatz({ zu, gelesen, register = true }, ungeprueft = []) {
  if (!gelesen) return "Ohne Nachweise gerechnet: die Unterlagen der Mitarbeiter sind hier nicht gelesen.";
  const liste = register ? "" : " Die Liste der Nachweise ist nicht gelesen: abgelaufene daraus fehlen hier.";
  const a = zu ? `Nachweise geprüft: ${zu === 1 ? "Eine Person ist" : `${zu} Personen sind`} wegen einer eingeschalteten Sperre an mindestens einem Tag nicht eingeplant.` : "Nachweise geprüft: keine eingeschaltete Sperre nimmt jemanden heraus.";
  return `${a}${liste}${ungeprueft && ungeprueft.length ? " Medizinische Nachweise sind nicht geprüft." : ""}`;
}
/** Par plan : combien de ses personnes ont un papier échu un jour où elles travaillent. Aucune : rien n'est ajouté au plan. Dossier ou registre pas lu : le plan le dit, il ne se tait pas. */
export function abgelaufenIm(tage, { gelesen = true, register = true } = {}) {
  const n = new Set(tage.flatMap((t) => (t.besetzt ? t.personen.filter((p) => p.abgelaufen).map((p) => p.id) : []))).size;
  const alt = n ? { nachweisAbgelaufen: { personen: n, text: `${n} ${n === 1 ? "Person" : "Personen"} mit abgelaufenem Nachweis, keine Sperre` } } : {}, offen = gelesen && register ? {} : { nachweisUngelesen: { text: "Nachweise nicht gelesen" } };
  return { ...alt, ...offen };
}
