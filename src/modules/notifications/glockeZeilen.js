// ============================================================
//  26.10.2026 · W2 P14 — LA CLOCHE NE RELIT PLUS TOUTE SA TABLE À CHAQUE SIGNAL.
//
//  MESURÉ (MESSUNG.md, Admin, 240 s de repos) : 250 lectures complètes de la
//  liste, chacune trois pages de 1 000 (~1 700 lignes, ~140 kB), déclenchées par
//  les invalidations. Désormais, par compte :
//   · la PREMIÈRE lecture est complète (pages jusqu'à une page VIDE — l’arrêt sur
//     une page COURTE est interdit : un plafond serveur plus bas tronquerait
//     la liste en silence, audit P14) ;
//   · les suivantes ne demandent que les lignes NÉES ou CHANGÉES depuis le
//     dernier état (`created_at` / `updated_at` > curseur − recouvrement), et les
//     fusionnent par id ; une ligne retirée (`zurueckgezogen_am`) sort ;
//   · une lecture COMPLÈTE repart toutes les 10 min, à l'ouverture de la cloche
//     (`glockeVollFaellig`), et — tant que la colonne `updated_at` manque
//     (migration 20261026210500 pas encore posée) — après chaque écriture de CE
//     poste, car sans elle un changement de statut ne se voit pas par le curseur.
//   · tout échec de la lecture partielle retombe sur la lecture complète : au
//     pire, le comportement d'avant.
// ============================================================

export const VOLL_ALLE_MS = 10 * 60_000;
export const UEBERLAPP_MS = 2 * 60_000;   // une transaction lente peut valider après notre curseur
export const SEITE = 1000;
// 06.11.2026 (relecture P2C, mn4) : + sichtbar_ab (Migration 20261106140000 — VOR diesem Client einspielen).
export const SPALTEN = "id,quelle_id,an,typ,prioritaet,titel,text,ziel,deadline,daten,created_at,gelesen_am,bestaetigt_am,abgelehnt_am,ablehnung_grund,sichtbar_ab";

const zeit = (iso) => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? t : NaN; };
/** L'ordre du serveur : created_at décroissant, puis id croissant. */
export function ordnen(a, b) {
  const ca = String(a.created_at || ""), cb = String(b.created_at || "");
  if (ca !== cb) return ca < cb ? 1 : -1;
  const ia = String(a.id || ""), ib = String(b.id || "");
  return ia < ib ? -1 : ia > ib ? 1 : 0;
}
const fehltSpalte = (error) => !!error && (String(error.code || "") === "42703"
  || /updated_at/.test(String(error.message || "")));

/**
 * La mémoire des lignes, par compte. `lesen(uid, { voll, seit, stand })` :
 *  · `voll()` → toutes les lignes ouvertes (la lecture d'avant, inchangée) ;
 *  · `seit(isoAb, mitUpdatedAt)` → `{ zeilen, ohneSpalte }` les lignes nées ou
 *    changées depuis `isoAb` (retirées comprises) ;
 *  · `stand` : le compteur d'écritures de ce poste (`tabellenStand`).
 */
export function glockeZeilenSpeicher({ jetzt = () => Date.now(), vollAlleMs = VOLL_ALLE_MS, ueberlappMs = UEBERLAPP_MS } = {}) {
  const konten = new Map();
  let vollGewuenscht = false;
  const merkeCursor = (k, z) => {
    for (const s of [z.created_at, z.updated_at]) {
      const t = zeit(s);
      if (Number.isFinite(t) && (k.cursor == null || t > k.cursor)) k.cursor = Math.min(t, jetzt());
    }
  };
  const liste = (k) => [...k.zeilen.values()].sort(ordnen);
  const vollLesen = async (uid, voll, stand, alt) => {
    const zeilen = await voll();
    const k = { zeilen: new Map(), cursor: null, vollAm: jetzt(), stand, mitUpdatedAt: alt ? alt.mitUpdatedAt : true };
    for (const z of zeilen) { if (z && z.id != null) k.zeilen.set(String(z.id), z); merkeCursor(k, z); }
    konten.set(uid, k);
    return zeilen;   // l'ordre exact du serveur
  };
  return {
    async lesen(uid, { voll, seit, stand = 0 }) {
      const k = konten.get(uid);
      const faellig = !k || vollGewuenscht || jetzt() - k.vollAm >= vollAlleMs
        || (!k.mitUpdatedAt && k.stand !== stand) || k.cursor == null;
      if (faellig) { vollGewuenscht = false; return vollLesen(uid, voll, stand, k); }
      let antwort;
      try { antwort = await seit(new Date(k.cursor - ueberlappMs).toISOString(), k.mitUpdatedAt); }
      catch { return vollLesen(uid, voll, stand, k); }
      if (antwort && antwort.ohneSpalte) {
        // La colonne n'existe pas encore : on le retient, et la lecture
        // complète fait foi pour cette fois.
        k.mitUpdatedAt = false;
        return vollLesen(uid, voll, stand, k);
      }
      for (const z of (antwort && antwort.zeilen) || []) {
        if (!z || z.id == null) continue;
        merkeCursor(k, z);
        if (z.zurueckgezogen_am || z.typ === "push_probe") k.zeilen.delete(String(z.id));
        else k.zeilen.set(String(z.id), z);
      }
      k.stand = stand;
      return liste(k);
    },
    /** La prochaine lecture sera complète (ouverture de la cloche). */
    vollFaellig() { vollGewuenscht = true; },
    vergessen(uid) { if (uid == null) konten.clear(); else konten.delete(uid); },
    _konto: (uid) => konten.get(uid), /* audit 11.11 (D1, tranché) : ce que le COMPTE a encore de non lu, tous profils confondus — la barre du téléphone ne ferme pas l'avis d'un autre profil */ offeneIds() { const aus = []; for (const k of konten.values()) for (const z of k.zeilen.values()) if (z && !z.gelesen_am && !z.zurueckgezogen_am) aus.push(String(z.quelle_id || z.id)); return aus; }, fremdOffen(id) { return this.offeneIds().includes(String(id)); },
  };
}

/** La lecture partielle sur la table (client Supabase `supabase`). Pages
 *  jusqu'à une page VIDE, comme la lecture complète. */
// r33 : der Lesestand je Profil (notification_gelesen, Migration 20261029130200).
export const LESESTAND_EINBETTUNG = ",notification_gelesen(profil,gelesen_am)";
export async function zeilenSeit(supabase, uid, isoAb, mitUpdatedAt = true, mitLesestand = false) {
  const aus = [];
  for (let von = 0; ;) {
    let q = supabase.from("notifications")
      .select(SPALTEN + (mitUpdatedAt ? ",updated_at,zurueckgezogen_am" : ",zurueckgezogen_am") + (mitLesestand ? LESESTAND_EINBETTUNG : ""))
      .eq("empfaenger_id", uid);
    q = mitUpdatedAt
      ? q.or(`created_at.gt.${isoAb},updated_at.gt.${isoAb}`)
      : q.gt("created_at", isoAb).is("zurueckgezogen_am", null);
    const { data, error } = await q.order("created_at", { ascending: false }).order("id", { ascending: true })
      .range(von, von + SEITE - 1);
    if (error) {
      if (mitUpdatedAt && fehltSpalte(error)) return { zeilen: [], ohneSpalte: true };
      throw new Error("notifications (seit): " + error.message);
    }
    if (!data || !data.length) break;
    aus.push(...data);
    von += data.length;
  }
  return { zeilen: aus, ohneSpalte: false };
}

/** La mémoire de CET onglet (une seule cloche par session). */
export const glockeZeilen = glockeZeilenSpeicher();
/** À l'ouverture de la cloche : la prochaine lecture repart complète. */
export function glockeVollFaellig() { glockeZeilen.vollFaellig(); }
