// ============================================================
//  Z1 HOTFIX 5 (13.12.2026) — LE MONDE DU BANC : la répartition AGRÉGÉE de prod relevée par Z1, avec des
//  personnes INVENTÉES (noms fabriqués, adresses au domaine .test réservé ; aucun nom, aucune adresse réels).
//   · 84 comptes Mitarbeiter actifs reliés par l'app — dont 30 par source_key SANS mitarbeiter_uuid
//     (G11 d'hier les signalait à tort) ;
//   · 1 compte Mitarbeiter actif orphelin (mitarbeiter_id sans fiche, aucune fiche par e-mail), jamais connecté ;
//   · 2 comptes doubles : leur fiche a déjà un autre compte, pas de mitarbeiter_uuid ;
//   · 1 compte de test inactif (domaine de test, jamais connecté) ;
//   · 3 comptes Disposition de test sans nom (hors sujet) + 2 comptes Disposition réels ;
//   · 17 fiches actives sans aucun compte (dont 2 sans e-mail) ; 2 fiches sorties sans compte (ne comptent pas).
// ============================================================
const VOR = ["Anton", "Berta", "Cem", "Dora", "Emil", "Frida", "Gero", "Hanna", "Ilja", "Jola", "Kuno", "Lia", "Malte", "Nele", "Ole", "Pia", "Quirin", "Rena", "Sami", "Tilda"];
const NACH = ["Erfundel", "Probstein", "Musterau", "Beispielmann", "Testhof", "Fiktivberg", "Platzhalter", "Ausgedacht", "Nirgendwo", "Erdichtet"];
const name = (i) => `${VOR[i % VOR.length]} ${NACH[Math.floor(i / VOR.length) % NACH.length]}${i >= 200 ? " " + i : ""}`;
const mail = (n) => n.toLowerCase().replace(/\s+/g, ".") + "@josan-bank.test";

export const HEUTE = "2026-12-13";
export const TEST_DOMAENE = "@josan-test.invalid";

export function welt() {
  const mitarbeiter = [];
  const konten = [];
  let i = 0;
  // 84 fiches reliées (54 par id avec uuid, 30 par source_key sans uuid) — 2 d'entre elles portent aussi un double
  for (let k = 0; k < 84; k++, i++) {
    const n = name(i);
    const m = { id: `ma${String(i).padStart(3, "0")}`, name: n, email: mail(n), aktiv: true };
    mitarbeiter.push(m);
    konten.push({ id: `konto-${i}`, email: m.email, role: "mitarbeiter", aktiv: true, confirmed: true, last_sign_in_at: "2026-12-01T07:00:00Z",
      mitarbeiter_id: m.id, mitarbeiter_uuid: k < 54 ? `uuid-${i}` : null, name: null });
  }
  // 2 doubles (fiches 0 et 1) : un second compte, sans uuid
  for (const d of [0, 1]) {
    const m = mitarbeiter[d];
    konten.push({ id: `konto-doppel-${d}`, email: m.email.replace("@", ".zwei@"), role: "mitarbeiter", aktiv: true, confirmed: false, last_sign_in_at: null,
      mitarbeiter_id: m.id, mitarbeiter_uuid: null, name: null });
  }
  // 1 orphelin actif : id sans fiche, adresse sans fiche, jamais connecté
  konten.push({ id: "konto-waise", email: "verwaist.konto@josan-bank.test", role: "mitarbeiter", aktiv: true, confirmed: false, last_sign_in_at: null,
    mitarbeiter_id: "geloescht-4711", mitarbeiter_uuid: null, name: null });
  // 1 compte de test inactif, jamais connecté
  konten.push({ id: "konto-test-ma", email: "p-rolle-ma" + TEST_DOMAENE, role: "mitarbeiter", aktiv: false, confirmed: false, last_sign_in_at: null,
    mitarbeiter_id: "test-ma", mitarbeiter_uuid: null, name: null });
  // comptes Disposition : 3 de test sans nom, 2 réels
  for (const r of ["chefin", "lohn", "material"])
    konten.push({ id: `konto-test-${r}`, email: `p-rolle-${r}${TEST_DOMAENE}`, role: "disposition", drole: r, aktiv: true, confirmed: true, last_sign_in_at: null, mitarbeiter_id: null, name: null });
  konten.push({ id: "konto-dispo-1", email: "buero.eins@josan-bank.test", role: "disposition", drole: "verwaltung", aktiv: true, confirmed: true, last_sign_in_at: "2026-12-12T08:00:00Z", mitarbeiter_id: null, name: "Büro Eins" });
  konten.push({ id: "konto-dispo-2", email: "buero.zwei@josan-bank.test", role: "disposition", drole: "master", aktiv: true, confirmed: true, last_sign_in_at: "2026-12-12T08:00:00Z", mitarbeiter_id: null, name: "Büro Zwei" });
  // 17 fiches actives sans compte (2 sans e-mail)
  for (let k = 0; k < 17; k++, i++) {
    const n = name(i);
    mitarbeiter.push({ id: `ma${String(i).padStart(3, "0")}`, name: n, email: k < 15 ? mail(n) : "", aktiv: true });
  }
  // 2 fiches sorties sans compte
  mitarbeiter.push({ id: "ma-aus-1", name: "Xaver Ehemalig", email: "xaver.ehemalig@josan-bank.test", aktiv: false });
  mitarbeiter.push({ id: "ma-aus-2", name: "Yara Gegangen", email: "yara.gegangen@josan-bank.test", aktiv: true, austritt: "2026-10-31" });
  return { mitarbeiter, konten };
}
