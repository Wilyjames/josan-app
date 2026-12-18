// V2-TERRAIN · fiktiv.js — la copie du Mitarbeiter (concept 17.3, données inventées, datées à partir d'aujourd'hui pour
// rester « à venir »). Aucun nom réel : « Baustelle A », « Baustelle B ». PUR.
import { plusTage, berlinMinuten, istIsoTag } from "../../kern/index.js";

const ms = (iso, uhr) => berlinMinuten(iso, uhr) * 60000;

/** Trois Schichten de la copie : une modifiée depuis la confirmation, une à confirmer, une confirmée dont l'heure a bougé. */
export function maFiktiv(heute) {
  if (!istIsoTag(heute)) return [];
  const t1 = plusTage(heute, 1), t2 = plusTage(heute, 2), t3 = plusTage(heute, 4);
  return [
    { id: "k-1", datum: t1, uhrzeit: "22:00-06:00", baustelle: "Baustelle A", status: "geaendert", beginnMs: ms(t1, "22:00"),
      aenderungen: [{ feld: "Treffpunkt", alt: "Tor 2", neu: "Tor 5" }] },
    { id: "k-2", datum: t2, uhrzeit: "07:00-15:00", baustelle: "Baustelle B", status: "offen", beginnMs: ms(t2, "07:00") },
    { id: "k-3", datum: t3, uhrzeit: "08:00-16:00", baustelle: "Baustelle A", status: "bestaetigt", uhrzeitAlt: "07:00", uhrzeitNeu: "08:00", beginnMs: ms(t3, "08:00") },
  ];
}
