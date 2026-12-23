// ============================================================
//  S5-LAGE · 23.12.2026 — HILFT JOSAN ? (V5 §12, ch. 5 ; migration 20261223361000)
//  On compte des GESTES, jamais des personnes : ni compte, ni profil, ni nom, ni sujet ne partent au serveur.
//    gezeigt    une phrase vraiment vue à l'écran, une fois par jour ;     geoeffnet  son bouton a été appuyé ;
//    geloest    ouverte depuis Josan, puis partie de la liste ;            spaeter / abgelehnt  remise, refusée ;
//    sprach / still   un écran où Josan avait, ou n'avait pas, quelque chose à dire, une fois par jour.
//  Un paquet toutes les cinq minutes et quand l'app passe derrière ; jamais une écriture par phrase.
//  Ce qui a été vu aujourd'hui reste sur l'appareil (numéros des faits, comme « Später »), et part le lendemain ; ce qui a été ouvert, après 14 jours.
//  Clé josan:zwilling_eins_1223 ; éteinte : rien n'est compté.
// ============================================================
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

export const BAND_MESSUNG_KEY = "josan:band:heute", PAKET_MS = 5 * 60 * 1000, PAKET_MAX = 200, AUF_TAGE = 14;
const ORT = /^[a-z0-9_]{1,40}$/, FEHLT = new Set(["PGRST202", "42883", "42501", "55000"]);
const L = (x) => (Array.isArray(x) ? x : []);

export function bandMessungNeu({ rpc, speicher, an = zwillingEinsAn, uhr = () => Date.now() }) {
  let paket = new Map(), zu = false, laeuft = false;
  const key = (profil) => `${BAND_MESSUNG_KEY}:${profil}`;
  const lesen = (profil) => {
    const tag = berlinTag(new Date(uhr())), neu = { tag, da: {}, orte: [], auf: {} };
    try {
      const v = JSON.parse(speicher()?.getItem(key(profil)) || "null");
      if (!v || !v.da || !v.auf || !Array.isArray(v.orte)) return neu;
      return v.tag === tag ? v : { ...neu, auf: Object.fromEntries(Object.entries(v.auf).filter(([, x]) => x.t > berlinTagPlus(tag, -AUF_TAGE))) };
    } catch { return neu; }
  };
  const merken = (profil, v) => { try { speicher()?.setItem(key(profil), JSON.stringify(v)); } catch { /* stockage plein ou refusé : on recompte au pire */ } };
  const plus = (ort, dimension, geste, n = 1) => { const k = `${ort}|${dimension}|${geste}`; paket.set(k, (paket.get(k) || 0) + n); };
  const geht = (ort) => !zu && an() === true && ORT.test(ort || "");
  return {
    /** Les phrases vues sur cet écran. */
    gesehen(profil, ort, saetze) {
      if (!geht(ort)) return;
      const v = lesen(profil); let neu = false;
      for (const x of L(saetze)) if (x && x.id && !v.da[x.id]) { v.da[x.id] = {}; plus(ort, x.dimension, "gezeigt"); neu = true; }
      if (neu) merken(profil, v);
    },
    /** Un geste sur une phrase : une fois par jour et par phrase ; une phrase touchée a été vue. */
    geste(profil, ort, satz, geste) {
      if (!geht(ort) || !satz || !satz.id) return;
      this.gesehen(profil, ort, [satz]);
      const v = lesen(profil), x = v.da[satz.id], e = satz.eintrag; if (!x || x[geste]) return;
      x[geste] = 1; plus(ort, satz.dimension, geste);
      if (geste === "geoeffnet" && e && e.art !== "fall") v.auf[satz.id] = { d: satz.dimension, o: ort, t: v.tag, bis: e.tag || null };
      merken(profil, v);
    },
    /** La bande de cet écran avait-elle quelque chose à dire ? Pas lue : on ne compte pas. */
    schirm(profil, ort, band) {
      if (!geht(ort) || !band || !band.gelesen || band.grund === "kompass_hier") return;
      const v = lesen(profil); if (v.orte.includes(ort)) return;
      v.orte.push(ort); plus(ort, "-", L(band.saetze).length ? "sprach" : "still"); merken(profil, v);
    },
    /** Ouverte depuis Josan, puis partie de la liste : réglée. Remise à plus tard, elle y est encore (`vertagt`). Une chose dont
     *  le jour est passé entre-temps part toute seule : elle ne compte pas. Un cas du Planspiel (`fall`) n'est pas suivi : ses cas ne sont pas toujours lus. */
    abgleichen(profil, liste) {
      if (zu || an() !== true || !liste || !liste.gelesen) return;
      const v = lesen(profil), ids = Object.keys(v.auf); if (!ids.length) return;
      const offen = new Set([...L(liste.eintraege), ...L(liste.danach), ...L(liste.vertagt)].flatMap((e) => [e.id, ...L(e.ids)])), weg = ids.filter((id) => !offen.has(id));
      for (const id of weg) { const x = v.auf[id]; if (!(x.bis && x.bis >= x.t && x.bis < v.tag)) plus(x.o, x.d, "geloest"); delete v.auf[id]; }
      if (weg.length) merken(profil, v);
    },
    async senden() {
      if (zu || laeuft || !paket.size || an() !== true) return false;
      const alle = [...paket], weg = alle.slice(0, PAKET_MAX); paket = new Map(alle.slice(PAKET_MAX)); laeuft = true;
      try {
        await rpc("josan_band_zaehlen", { p_liste: weg.map(([k, n]) => { const [ort, dimension, geste] = k.split("|"); return { ort, dimension, geste, n: Math.min(n, 999) }; }) });
        return true;
      } catch (e) {
        if (e && FEHLT.has(e.code)) { zu = true; paket = new Map(); }        // pas posée, éteinte, pas le droit : on se tait
        else if (e && e.code === "22023") { /* paquet refusé : le renvoyer ne servirait à rien */ }
        else for (const [k, n] of weg) paket.set(k, (paket.get(k) || 0) + n);   // réseau : au prochain passage
        return false;
      } finally { laeuft = false; }
    },
    _paket: () => Object.fromEntries(paket),
  };
}

/** Le résumé du serveur, prêt à dire. null = pas lu. */
export function messungSaetze(m) {
  if (!m || typeof m !== "object" || !m.summe) return null;
  const z = (k) => Number(m.summe[k]) || 0, schirme = z("sprach") + z("still");
  return { tage: Number(m.tage) || 28, seit: m.seit || null, gezeigt: z("gezeigt"), geoeffnet: z("geoeffnet"), geloest: z("geloest"), spaeter: z("spaeter"), abgelehnt: z("abgelehnt"),
    schirme, still: z("still"), stillProzent: schirme ? Math.round((z("still") / schirme) * 100) : null, geholfenProzent: z("gezeigt") ? Math.round((z("geloest") / z("gezeigt")) * 100) : null };
}
