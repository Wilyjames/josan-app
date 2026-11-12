// ============================================================
//  DÉCISION n° 15 (anforderungen D2, ENTSCHEIDUNGEN-1111.md §3) — reprise
//  par M1.c-kraft (M1.r25 ne l'a pas écrite ; ordre de M2, 11.11 12:46Z).
//  Après un dépôt de Tankbeleg RÉUSSI (pas un rejeu « schon »), l'Anforderung
//  « Tankbeleg senden » ouverte du Mitarbeiter, Frist la plus ancienne, est
//  répondue avec { beleg: <transaktionId> } (la seule réponse qui la ferme,
//  D2). Best-effort : un échec ne bloque jamais le dépôt, rien ne remonte.
//  INTERRUPTEUR `read_from["kraftstoff:anforderung_schliessen"] = "an"`,
//  AUS par défaut (absent ou toute autre valeur) : éteint, rien n'est lu ni
//  écrit. Retour en arrière : retirer la valeur. Pour le propriétaire.
// ============================================================
export const ANFORDERUNG_SCHALTER = "kraftstoff:anforderung_schliessen";
export const TANKBELEG_ANFORDERUNG_TYP = "tankbeleg_anfordern";

const fristVon = (a) => String((a && (a.frist || (a.faelligkeit && a.faelligkeit.frist))) || "");

/** L'Anforderung à fermer parmi les ouvertes, ou `null`. */
export function zuSchliessendeAnforderung(offen) {
  const k = (Array.isArray(offen) ? offen : []).filter((a) => a && a.id && a.typ === TANKBELEG_ANFORDERUNG_TYP);
  if (!k.length) return null;
  return [...k].sort((x, y) => {
    const a = fristVon(x), b = fristVon(y);
    if (!a !== !b) return a ? -1 : 1;   // sans Frist : en dernier
    return a.localeCompare(b) || String(x.id).localeCompare(String(y.id));
  })[0];
}

async function standardWege() {
  const [{ schalterAn }, { anforderungenRepository }] = await Promise.all([
    import("../../data/backendFlag.js"), import("../anforderungen/anforderungen.js")]);
  return { schalterAn, lesen: () => anforderungenRepository.fuerDich(), antworten: anforderungenRepository.antworten };
}

/** Le geste. Rend l'id répondue, sinon `null`. Ne jette jamais. */
export async function tankbelegAnforderungSchliessen({ ergebnis, transaktionId } = {}, wege = null) {
  try {
    if (!transaktionId || (ergebnis && ergebnis.schon)) return null;
    const w = wege || await standardWege();
    if (!w.schalterAn(ANFORDERUNG_SCHALTER)) return null;
    const fd = await w.lesen();
    const a = zuSchliessendeAnforderung(fd && fd.offen);
    if (!a) return null;
    await w.antworten(a.id, { beleg: transaktionId });
    return a.id;
  } catch (err) {
    console.warn("[kraftstoff] Anforderung nicht geschlossen", err);
    return null;
  }
}
