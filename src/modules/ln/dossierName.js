// ============================================================
//  30.10.2026 · COCKPIT-TEST K10.3s (Auftrag #20 6524717732).
//
//  AM SCHIRM gemessen (Staging, LN-Management › Leistungsnachweise) : le
//  Kompass annonçait trois « Leistungsnachweis ohne Zuordnung », nommés par
//  leur clé interne (`kl:05.10-11.10.26|0#0`), pendant que l'onglet Postfach,
//  à côté, en comptait zéro. La file du menu (`useLnMenueQuellen`) ne lit que
//  la SEMAINE OUVERTE : un dépôt classique d'une autre semaine n'y trouvait
//  pas son Kasten, donc pas ses jours, et passait pour « non rangé ».
//
//  Deux règles, lues par `postfach.js` (postfachLesen, postfachQuellen) :
//   · un dépôt classique dont la semaine n'a PAS été lue n'est pas « ohne
//     Zuordnung » : il n'est pas mesuré ici (« null = nicht gemessen, jamais
//     zéro », §6). Sa semaine lue, il se juge comme avant — un Kasten
//     disparu du plan reste signalé ;
//   · un LN se nomme par son chantier, son A-Nummer, sinon par ce qu'un
//     humain reconnaît (la semaine, la date de réception, le fichier) —
//     jamais par sa clé interne.
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim();

/** Pose sur le dossier classique sa semaine et si le plan lu la contient :
 *  `true`/`false`, ou `null` quand aucun plan n'a été lu.
 *
 *  K3-PRÜFER-L (#36 6527471772) — LA SEMAINE LUE SE LIT DES SEMAINES, PAS DES
 *  KÄSTEN. Une semaine lue dont le seul Kasten a été retiré du plan n'a plus
 *  aucun Kasten : déduite des Kästen, elle passait pour « non lue », et le
 *  dépôt orphelin disparaissait de la file sans un mot. `weeks` (ce que
 *  `postfachLesen` reçoit déjà) fait foi ; les Kästen ne servent qu'à défaut. */
export function klassischPlanWoche(dossier, e, kaesten, weeks = null) {
  const woche = txt(e && e.weekTag) || null;
  const gelesen = !woche ? null
    : Array.isArray(weeks) ? weeks.some((w) => w && txt(w.tag) === woche)
      : Array.isArray(kaesten) ? kaesten.some((k) => k && txt(k.weekTag) === woche)
        : null;
  return { ...dossier, weekTag: woche, planWocheGelesen: gelesen };
}

const datumKurz = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
};

/** Le nom qu'un humain reconnaît : chantier, A-Nummer, sinon la semaine ou
 *  la réception, avec le fichier. Jamais l'identifiant interne. */
export function dossierName(d) {
  if (!d) return "Leistungsnachweis";
  if (txt(d.baustelle)) return txt(d.baustelle);
  if (txt(d.anr)) return txt(d.anr);
  const wann = txt(d.weekTag) ? `Woche ${txt(d.weekTag)}`
    : (datumKurz(d.empfangAm) ? `eingegangen am ${datumKurz(d.empfangAm)}` : "");
  const rueck = d.nachweise && d.nachweise.rueckgabe ? txt(d.nachweise.rueckgabe.name) : "";
  const datei = (Array.isArray(d.dateien) && d.dateien[0] && txt(d.dateien[0].fname)) || rueck;
  return ["Leistungsnachweis", wann, datei].filter(Boolean).join(" · ");
}
