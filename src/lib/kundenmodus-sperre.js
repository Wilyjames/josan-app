// ============================================================
//  L5 · 01.10.2026 — LE VERROU DE L'APPAREIL DU MODE CLIENT (concept LN
//  digital v1, §3.5 : « Quitter ce mode pour revenir au profil exige une
//  réauthentification de l'hôte »).
//
//  POURQUOI UN MODULE À PART. L'hôte (`App`) doit savoir AVANT son premier
//  rendu qu'un téléphone a été tendu à un client : un rechargement (tirer
//  pour rafraîchir suffit) ne doit pas rendre le profil du Sakra, même une
//  fraction de seconde. Ce fichier n'importe que la clé : l'hôte peut le
//  charger d'avance sans tirer les portes du document ni le pad.
//
//  Qui lance ces fonctions : MaDokument (`kundenModusMerken`, à l'ouverture),
//  KundenModusAusgang (`kundenModusVergessen`, à la sortie protégée), l'hôte
//  à son premier rendu (`kundenModusGemerkt`, ligne d'hôte au rapport L5).
//  Qui reçoit : l'hôte, qui monte `KundenModusSperre` tant qu'un verrou est
//  posé.
// ============================================================
import { KUNDENMODUS_KEY } from "./geraete-schluessel.js";

const txt = (v) => String(v == null ? "" : v).trim();

/**
 *  LE VERROU DE L'APPAREIL. Trois fonctions, et chacune se tait sur un
 *  stockage refusé (fenêtre privée, quota) — mais elles ne MENTENT pas :
 *  `kundenModusMerken` rend `false` quand rien n'a été posé, pour que l'écran
 *  puisse dire que le verrou ne survivra pas à un rechargement.
 *  `kundenModusGemerkt` rend `null` quand rien n'est posé ou lisible.
 */
export function kundenModusMerken(sitzung) {
  if (!sitzung) return false;
  try {
    localStorage.setItem(KUNDENMODUS_KEY, JSON.stringify({
      dokumentId: sitzung.dokumentId, gastgeber: sitzung.gastgeber, seit: sitzung.geoeffnetAm,
    }));
    return true;
  } catch { return false; }
}

export function kundenModusGemerkt() {
  try {
    const roh = localStorage.getItem(KUNDENMODUS_KEY);
    if (!roh) return null;
    const v = JSON.parse(roh);
    return v && typeof v === "object" && txt(v.dokumentId)
      ? { dokumentId: txt(v.dokumentId), gastgeber: txt(v.gastgeber) || null, seit: txt(v.seit) || null }
      : null;
  } catch { return null; }
}

export function kundenModusVergessen() {
  try { localStorage.removeItem(KUNDENMODUS_KEY); return true; } catch { return false; }
}
