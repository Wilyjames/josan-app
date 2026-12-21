// ============================================================
//  T41 (12.11.2026) — LN SIGNÉ : LE SIGNATAIRE EST RECONNU PAR SON COMPTE.
//
//  LE FAIT (lu sur la prod @bcf6e6d236, unterschrift.js:305). Le mode client
//  jugeait « est-ce bien la Sakra qui tient l'appareil ? » en comparant des
//  NOMS (`gleicherName`). Deux comptes du même nom passaient l'un pour
//  l'autre ; et le serveur ne contrôlait pas qui écrit une signature, seule la
//  garde du compte Mitarbeiter (trg_15) regardait `maId`.
//
//  CE QUE CE MODULE FAIT, derrière `read_from["ln:signatur_konto"] = "an"`,
//  STANDARD AUS (AUS = l'app d'aujourd'hui, octet pour octet) :
//   ① `gastgeberGleich` — l'hôte de la session du mode client est reconnu
//     par l'id du compte (`konto`, sinon l'id de fiche `maId`), plus par le
//     nom. Le nom reste affiché ; il ne prouve plus rien.
//   ② `kontoStempel` — chaque signature porte `konto`, l'id du compte
//     connecté (auth.uid). Le serveur (migration 20261112402150) refuse une
//     signature AJOUTÉE dont `konto` n'est pas l'appelant, ou dont `maId`
//     n'est pas la fiche de l'appelant.
//   ③ `mitKonto` — la porte asynchrone (ablage.js) remplit `person.konto`
//     depuis la session ; l'écran n'a rien à changer.
//
//  POURQUOI L'ID ET PAS LE NOM (Wortlaut : la signature est celle d'une
//  personne ; deux personnes peuvent porter le même nom). Sans id d'un côté
//  ET de l'autre, ① retombe sur le nom : le serveur juge alors seul, par
//  `konto` = auth.uid.
// ============================================================
import { gleicherName } from "../format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const SIGNATUR_KONTO_SCHALTER = "ln:signatur_konto";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Le Schalter d'équipe (app_config.read_from), lu sans jamais jeter : AUS au moindre doute. */
export function signaturKontoAn() {
  try { return schalterAn(SIGNATUR_KONTO_SCHALTER) === true; } catch { return false; }
}

/** ① L'hôte de la session est-il la personne connectée ? AUS : le nom, comme hier. */
export function gastgeberGleich(person, sitzung, an = signaturKontoAn()) {
  const name = txt(person && person.name);
  const gast = txt(sitzung && sitzung.gastgeber);
  if (!an) return gleicherName(name, gast);
  const pk = txt(person && person.konto);
  const sk = txt(sitzung && sitzung.gastgeberKonto);
  if (pk && sk) return pk === sk;
  const pm = txt(person && (person.maId || person.id));
  const sm = txt(sitzung && sitzung.gastgeberMaId);
  // Un id d'un seul côté : on ne sait pas que c'est la même personne → non.
  if (pm || sm) return !!pm && pm === sm;
  return gleicherName(name, gast);
}

/** ② Le champ `konto` d'une signature. AUS : rien (l'entrée garde ses clés d'hier). */
export function kontoStempel(person, an = signaturKontoAn()) {
  if (!an) return {};
  return { konto: txt(person && person.konto) || null };
}

/** L'id du compte de la session supabase, ou "" (hors session, banc, démo). */
export async function kontoAusSitzung() {
  try {
    const { supabase } = await import("../../supabase.js");
    const r = await supabase.auth.getSession();
    return txt(r && r.data && r.data.session && r.data.session.user && r.data.session.user.id);
  } catch { return ""; }
}

/** ③ La personne avec son compte. AUS : la MÊME référence, rien n'est lu. */
export async function mitKonto(person, { an = signaturKontoAn(), lesen = kontoAusSitzung } = {}) {
  if (!an || !person || typeof person !== "object") return person;
  if (txt(person.konto)) return person;
  const konto = await lesen();
  return konto ? { ...person, konto } : person;
}
