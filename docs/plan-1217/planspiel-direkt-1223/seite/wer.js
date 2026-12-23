/* ---------- Wer sitzt davor? ----------
   ZUSATZ.profil.ich = { k: 'el', darf: ['el'], geld: false, tank: false } kommt aus der App (direkt/ich.js): das angemeldete Profil, die Profile,
   die es ansehen darf (Geschäftsführung und Administrator: alle ; jedes andere: nur sich selbst), ob es Beträge sieht (Recht sonder.gewinn_sehen)
   und ob es die Beträge der Tankanfragen sieht (wer in der App den Bildschirm Kraftstoff hat).
   Fehlt „ich“, bleibt die Fassung wie im Entwurf: Alle Profile sind wählbar. Die App muss „ich“ also legen, bevor sie die Seite einem
   anderen Profil als der Leitung öffnet. Das hier ist die Ansicht: Was ein Profil nicht lesen darf, gehört schon nicht in seine Daten.
   Eine Sperre an EINER Stelle: Suche, Vorschau, Gedächtnis und Tour setzten S.profil sonst selbst still auf die Geschäftsführung
   und zeigten damit Beträge und fremde Einstellungen. */
const WERICH = () => (ZUSATZ.profil && ZUSATZ.profil.ich && ZUSATZ.profil.ich.k === S.profil ? ZUSATZ.profil.ich : null);
function GELDSICHT() { const i = WERICH(); return i && typeof i.geld === 'boolean' ? i.geld : S.profil === 'gf' || S.profil === 'ad'; }
function TANKSICHT() { const i = WERICH(); return i && typeof i.tank === 'boolean' ? i.tank : ['tl', 'lo', 'kr', 'qm'].includes(S.profil); }
const WER = (() => {
  const ich = (ZUSATZ.profil && ZUSATZ.profil.ich) || null; if (!ich || !PN[ich.k]) return { da: false, darf: () => true, ich: null };
  const frei = new Set([ich.k, ...(ich.darf || [])]), darf = p => frei.has(p); let jetzt = ich.k, begonnen = false, frisch = true;
  /* Nur wer das Profil bewusst wählt (Fenster „Profile“), wechselt es ; ein Fall, eine Tour oder ein Verweis nie. Der erste Aufruf ist die Ankunft.
     Tauscht die direkte Seite ihre Daten, gibt e1-direkt.js die Ansicht samt Profil zurück: Das gilt bis zum ersten eigenen Griff und nur für erlaubte Profile. */
  Object.defineProperty(S, 'profil', { enumerable: true, configurable: false, get: () => jetzt, set: p => { if (frisch && begonnen && darf(p)) jetzt = p; } });
  const profilRoh = profil; profil = p => { if (!begonnen) { begonnen = true; jetzt = ich.k; } else if (darf(p)) jetzt = p; return profilRoh(jetzt); };
  if (frei.size < 2) ACT.profile = () => fenster('Dein Profil: ' + PN[ich.k], `<p>${(RE.pr.l[ich.k] || {}).ro || ''}</p><p>Du siehst die Stadt mit deinen Rechten. Andere Profile öffnen nur Geschäftsführung und Administrator.</p>`);
  /* Ein Fall eines anderen Profils: Die Ansicht bleibt deine, und die Seite sagt, wem er gehört */
  const actRoh = act; act = s => { frisch = false; const [a, v] = s.split(':'); if (NURLESEN.haelt(a)) return toast(NURLESEN.satz, null, 'w'); const r = actRoh(s);
    if (a === 'profile' && frei.size > 1) { document.querySelectorAll('#fenster [data-do^="profil:"]').forEach(b => { if (!darf(b.dataset.do.slice(7))) b.remove(); }); const z = document.querySelector('#fenster p'); if (z) z.textContent = z.textContent.replace(/^\d+ Profile/, frei.size + ' Profile'); }
    const f = ['fallId', 'vfall', 'gedFall'].includes(a) ? FALLE(v) : null;
    if (f && !faelle().some(q => q.id === f.id)) toast(jetzt === 'lo' ? 'Dieser Fall gehört nicht zur Lohnbuchhaltung.' : 'Dieser Fall gehört nicht zu ' + (jetzt === ich.k ? 'deinem Profil' : 'diesem Profil') + '. Dran: ' + f.wer + '.'); return r; };
  return { da: true, darf, ich: ich.k };
})();
