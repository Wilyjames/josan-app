// ============================================================
//  DÉMO (dev) — trois Schichten pour le compte démo MA (Mitarbeiter 115) :
//  UNE À VENIR (vor), UNE EN COURS (während), UNE FINIE (nach).
//
//  Elles sont calées sur l'INSTANT courant, jamais sur une date en dur, et
//  calculées en instants ABSOLUS : le début fixe le jour Berlin où la Schicht
//  est posée (jour −1 ou +1 = semaine voisine, `woche` −1 / 0 / +1), la plage
//  « HH:MM-HH:MM » est lue en heure de Berlin (la fin peut passer minuit :
//  Nachtschicht). Marge : 30 minutes de chaque côté de « maintenant ».
//
//  OÙ ÇA VIT. Ces lignes sont dans `demoData()`. En dev (?dev=ma, ?demo=ma) la démo
//  reste locale : rien n'est écrit côté serveur. En PRODUCTION, le bouton « Demo laden »
//  de l'écran de connexion (App.jsx, `useDemo` → `persistAll`) est un chemin MORT : une
//  session authentifiée entre directement dans son monde (App.jsx l.1217 et l.1240,
//  `setScreen("dispo")` / `setScreen("ma")`), l'écran `landing` n'est donc pas atteint
//  (verdict C.rel-cets xdqk). Noms et contacts fictifs, aucune donnée réelle.
// ============================================================
export const DEMO_SCHICHT_ZUSTAND = Object.freeze({ VOR: "vor", WAEHREND: "waehrend", NACH: "nach" });

const MIN = 60000, STD = 3600000, VIERTEL = 15 * MIN;

function berlinTeile(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { tag: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` };
}
const tageZwischen = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);
const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function demoSchichtenDev(monday, jetzt = new Date()) {
  const now = jetzt.getTime();
  const mo = isoLokal(monday);
  const pers = [["100 SI", "Enno Sandmark", 1], ["150 SA", "Arvid Brachfeld"]];
  const aufViertel = (ms, richtung) => (richtung < 0 ? Math.floor(ms / VIERTEL) : Math.ceil(ms / VIERTEL)) * VIERTEL;
  // Début arrondi AU QUART D'HEURE du bon côté : la marge de 30 minutes tient toujours.
  const nachBis = aufViertel(now - 30 * MIN, -1), nachVon = nachBis - 8 * STD;
  const waehrendVon = aufViertel(now - 2 * STD, -1), waehrendBis = waehrendVon + 8 * STD;
  const vorVon = aufViertel(now + 30 * MIN + STD / 2, +1), vorBis = vorVon + 8 * STD;
  const mk = (name, addr, zustand, von, bis, ap) => {
    const a = berlinTeile(von), e = berlinTeile(bis);
    const diff = tageZwischen(mo, a.tag);
    const woche = Math.floor(diff / 7), tag = diff - woche * 7;
    return { name, addr, zustand, woche, von: new Date(von).toISOString(), bis: new Date(bis).toISOString(),
      acts: { [tag]: { u: `${a.hm}-${e.hm}`, k: "InfraGo", a: "A-9001", tp: "Treffpunkt Parkplatz (Demo)", ap, p: pers.map((r) => r.slice()) } } };
  };
  return [
    mk("Demo · Pirmasens Bf (kommt noch)", "Demo-Bahnhof Pirmasens", DEMO_SCHICHT_ZUSTAND.VOR, vorVon, vorBis, "Hr. Beispiel · 0170 0000000 · beispiel@infrago.de"),
    mk("Demo · Zweibrücken Hbf (läuft)", "Demo-Bahnhof Zweibrücken", DEMO_SCHICHT_ZUSTAND.WAEHREND, waehrendVon, waehrendBis, "Fr. Muster · 0170 0000001 · muster@infrago.de"),
    mk("Demo · Kusel Bf (fertig)", "Demo-Bahnhof Kusel", DEMO_SCHICHT_ZUSTAND.NACH, nachVon, nachBis, "Hr. Probe · 0170 0000002 · probe@infrago.de"),
  ];
}
