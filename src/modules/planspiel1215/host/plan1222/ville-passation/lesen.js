// PLANSPIEL 1222 · ville-passation (K5) — les lectures : seulement des portes EXISTANTES, chacune avec sa garde serveur. Une porte
// refusée, éteinte ou tombée vaut null (« nicht gelesen »). Ce que la ville a déjà lu (app._q) n'est pas relu.
import { berlinTagPlus, heuteIso } from "../../../../../lib/dates.js";
import { tor } from "../../../../zwillingRegler/leitstand/laden.js";
import { uebergabeRepository } from "../../../../tagesbericht/uebergabe.js";
import { quittungRepository, rueckgabeRepository } from "../../../../tagesbericht/uebergabeQuittung.js";
import { vertretungRepository } from "../../../../tagesbericht/repository.js";
import { tagesberichtVertretungAn, tagesberichtUebergabeAn, tagesberichtUebergabeQuittungAn, tagesberichtRueckgabeAn } from "../../../../tagesbericht/schalter.js";
import { dispoKontenLesen } from "../../../../dispoteam/kontenLeser.js";
import { dossierLesen } from "../../../../v2/dossier/speicher.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { RUECKBLICK_TAGE } from "./modell.js";

export const VORAUS_TAGE = 28;
const sicher = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler ? r : null), () => null);
const wennAn = (an, f) => (an ? sicher(f) : Promise.resolve(null));
async function ichLesen() {
  const { supabase } = await import("../../../../../supabase.js");
  const { data } = await supabase.auth.getSession();
  return (data && data.session && data.session.user && data.session.user.id) || null;
}

/** Les sources propres au paquet ; `t` = les portes (bancs). */
export async function passationLesen({ profil, heute = heuteIso() }, t = {}) {
  const leitung = rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true;
  const p = { plan: (z) => vertretungRepository.planLesen(z), konten: dispoKontenLesen, uebergabe: uebergabeRepository.lesen, quittungen: quittungRepository.lesen, rueckgabe: rueckgabeRepository.lesen,
    bis: () => tor("zwilling_vertretung_bis_lesen", {}), entscheidungen: () => dossierLesen(null, { rpc: tor }), ich: ichLesen,
    vertretungAn: tagesberichtVertretungAn, uebergabeAn: tagesberichtUebergabeAn, quittungAn: tagesberichtUebergabeQuittungAn, rueckgabeAn: tagesberichtRueckgabeAn, ...t };
  const vA = p.vertretungAn();
  const [plan, konten, uebergabe, quittungen, rueckgabe, bis, ent, ich] = await Promise.all([
    wennAn(vA && leitung, () => p.plan({ von: berlinTagPlus(heute, -RUECKBLICK_TAGE), bis: berlinTagPlus(heute, VORAUS_TAGE) })),
    wennAn(vA && leitung, p.konten), wennAn(p.uebergabeAn(), p.uebergabe), wennAn(p.quittungAn(), p.quittungen), wennAn(p.rueckgabeAn(), p.rueckgabe),
    sicher(p.bis), sicher(p.entscheidungen), sicher(p.ich)]);
  return { plan, konten: konten && Array.isArray(konten.konten) ? konten.konten : null, uebergabe, quittungen, rueckgabe,
    bisListe: Array.isArray(bis) ? bis : null, entscheidungen: ent && ent.lief && Array.isArray(ent.dossiers) ? ent.dossiers : null, ich };
}

/** Ce que la ville a déjà lu, sous les noms du modèle. */
export function ausStadt(q) {
  const mz = q && q.meinZwilling && (q.meinZwilling.antwort || q.meinZwilling);
  return { regler: (q && q.regler) || null, ketten: q && q.dossiers && Array.isArray(q.dossiers.ketten) ? q.dossiers.ketten : null, vertretung: (mz && mz.vertretung) || null };
}
