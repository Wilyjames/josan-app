// 24.12.2026 — ordre du Chef : le Zwilling propose dès le premier cas mesuré (hier : 5), et le dit autrement quand rien n'est mesuré (9a893b19cc3).
// Les empreintes « AUS = la base » ne sont PAS refaites : on retire d'un rendu ces deux nouveautés nommées, tout le reste doit rester égal à l'octet.
//  · une ligne « data-lern-zeile » qui s'appuie sur moins de 5 cas ;  · la phrase de la liste vide.
const HEUTE = "Noch kein erledigter Schritt gemessen: Der erste ergibt schon einen Vorschlag.";
const GESTERN = "Noch zu wenig gemessen: ein Vorschlag braucht mindestens 5 erledigte Schritte.";
const ZEILE = /<li style="[^"]*" data-lern-zeile="[^"]*">(?:(?!<\/li>).)*<\/li>/g;
const faelle = (li) => { const m = /aus (\d+) erledigten Schritt|\((\d+) mit Frist/.exec(li); return m ? Number(m[1] || m[2]) : Infinity; };
export const ohneErstenFall = (h) => String(h).replace(ZEILE, (li) => (faelle(li) < 5 ? "" : li)).split(HEUTE).join(GESTERN);
