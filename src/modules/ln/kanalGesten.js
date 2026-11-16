// REV-LN 1111 · D7 — les gestes du Sakra-Kanal qui partaient sans filet :
// « als gelesen » à l'ouverture et l'épinglage. Une porte qui jette (hors
// ligne, droit) ne finit plus en `unhandledrejection` : la lecture se tait
// (elle se refera à la prochaine ouverture), l'épinglage DIT son refus.
export function alsGelesenLeise(kanal) {
  try {
    return Promise.resolve(kanal && kanal.alsGelesen && kanal.alsGelesen())
      .catch((e) => { console.warn("[kanal] als gelesen", e); return null; });
  } catch (e) { console.warn("[kanal] als gelesen", e); return Promise.resolve(null); }
}

export async function pinUmschalten(kanal, m, toast, tt = (s) => s) {
  try { await kanal.pinnen(m.id, !m.gepinnt); }
  catch (err) { toast && toast(String((err && err.message) || err || tt("Aktion fehlgeschlagen")), "err"); return false; }
  toast && toast(m.gepinnt ? tt("Anpinnung entfernt") : tt("Ans Schwarze Brett des Kanals gepinnt"));
  return true;
}
