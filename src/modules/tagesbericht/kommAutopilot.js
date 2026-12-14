// ============================================================
//  AUTO-KOMM (14.12.2026) — la carte « Kommunikation » : ce qui s'est fait seul aujourd'hui, et ce qui attend vraiment.
//  Lecture : public.komm_autopilot_1214_heute() (20261214190000). Clés AUS : {an:false} → la carte ne rend rien.
//  Pur pour la partie texte ; l'appel passe par le client Supabase de la maison.
// ============================================================
export const KOMM_ARTEN = Object.freeze({
  vertretung_glocke: "Vertretung benachrichtigt",
  glocke_erloschen: "Glocken des Netzes ausgeschaltet",
  weitergabe_angenommen: "Weitergaben übernommen",
  weitergabe_abgelehnt: "Weitergaben abgelehnt", weitergabe_erinnerung: "An offene Weitergaben erinnert",
  weitergabe_glocke_erloschen: "Glocken von Weitergaben ausgeschaltet",
  quittung_erinnerung: "An Übergabe-Notiz erinnert",
  rueckgabe_erinnerung: "An Rückgabe-Notiz erinnert",
  erinnerung_erloschen: "Erinnerungen ausgeschaltet", aufgabe_geschlossen: "Aufgaben erledigt (Punkt nicht mehr aufgetreten)",
  chat_problem_fakt: "Problem-Meldungen an die Einsatzleitung gegeben", chat_problem_fakt_geschlossen: "Problem-Meldungen erledigt",
});

const zahl = (x) => (Number.isFinite(+x) && +x > 0 ? Math.round(+x) : 0);

/** La vue de la carte ; null si la clé est AUS ou la lecture illisible. */
export function kommKarteSicht(d) {
  if (!d || typeof d !== "object" || d.an !== true) return null;
  const arten = d.arten && typeof d.arten === "object" ? d.arten : {};
  const zeilen = Object.keys(KOMM_ARTEN).filter((k) => zahl(arten[k]) > 0).map((k) => ({ art: k, text: KOMM_ARTEN[k], n: zahl(arten[k]) }));
  const wg = zahl(d.wartet && d.wartet.weitergaben);
  const h = zahl(d.einspruch_stunden) || 24;
  return {
    titel: "Kommunikation",
    erledigt: `Heute automatisch erledigt: ${zahl(d.automatisch_heute)}`,
    zeilen,
    wartet: wg ? [`${wg} ${wg === 1 ? "Weitergabe wartet" : "Weitergaben warten"} auf dich (sonst nach ${h} Std. automatisch übernommen)`] : [],
    leer: "Nichts wartet auf dich.",
  };
}

export async function kommHeuteLesen(client = null) {
  try {
    const supabase = client || (await import("../../supabase.js")).supabase;
    const { data, error } = await supabase.rpc("komm_autopilot_1214_heute", {});
    return error ? null : data;
  } catch { return null; }
}
