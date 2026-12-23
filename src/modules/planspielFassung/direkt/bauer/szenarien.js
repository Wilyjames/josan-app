// K1 · bauer/szen-neu.mjs : le morceau de D2 pour « Ganze Ereignisse ». Le Bauer `rest` le pose : m.halt.h.s ← s ; m.halt.h.sUhr ← sUhr.
import { szenenPacken } from '../kommt/rechnen.js'
export const teil = { name: 'szenarien_bau', braucht: ['SZENARIEN'], liefert: ['SZENBAU'], tabellen: [], async rechne(K) { return { SZENBAU: szenenPacken(K.SZENARIEN) } } }
