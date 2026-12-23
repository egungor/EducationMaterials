/* Dizilimler. Konumlar yarım taş birimindedir: r(x, y, genişlik, yükseklik) taş cinsinden bir dikdörtgen serer. */
(function (root) {
'use strict';
function build(def) {
  const pos = [], seen = {};
  def.layers.forEach((rects, z) => rects.forEach(([x, y, w, h]) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const p = [Math.round((x + i) * 2), Math.round((y + j) * 2), z], k = p.join();
      if (seen[k]) throw new Error(def.id + ' çakışma ' + k);
      seen[k] = 1; pos.push(p);
    }
  }));
  let w = 0, h = 0; for (const p of pos) { w = Math.max(w, p[0] + 2); h = Math.max(h, p[1] + 2); }
  return { id: def.id, name: def.name, note: def.note, wide: !!def.wide, only: def.only || null, pos: pos, w: w, h: h, depth: def.layers.length };
}
const DEFS = [
  { id: 'kosk', name: 'Köşk', layers: [
    [[0, 0, 8, 9]], [[1, 1, 6, 7]], [[2, 2, 4, 5]], [[3, 2.5, 2, 4]], [[3.5, 3.5, 1, 2]] ] },
  { id: 'avlu', name: 'Avlu', layers: [
    [[0, 0, 8, 3], [0, 3, 3, 4], [5, 3, 3, 4], [0, 7, 8, 3]],
    [[0, 0, 8, 2], [0, 2, 2, 6], [6, 2, 2, 6], [0, 8, 8, 2]],
    [[0, 0, 2, 2], [6, 0, 2, 2], [0, 8, 2, 2], [6, 8, 2, 2]] ] },
  { id: 'firildak', name: 'Fırıldak', layers: [
    [[0, 0, 3, 5], [3, 0, 5, 3], [5, 3, 3, 5], [0, 5, 5, 3], [3, 3, 2, 2], [0, 8, 3, 2], [5, 8, 3, 2]],
    [[0, 0, 2, 5], [3, 0, 5, 2], [6, 3, 2, 5], [0, 6, 5, 2], [3, 3, 2, 2]],
    [[0, 1, 2, 3], [4, 0, 3, 2], [6, 4, 2, 3], [1, 6, 3, 2]] ] },
  { id: 'merdiven', name: 'Merdiven', layers: [
    [[0, 0, 8, 9]], [[0, 4, 8, 5]], [[0, 6, 8, 3]], [[0, 8, 8, 1]] ] },
  { id: 'kaplumbaga', name: 'Kaplumbağa', wide: true, layers: [
    [[1, 0, 12, 1], [3, 1, 8, 1], [2, 2, 10, 1], [1, 3, 12, 1], [1, 4, 12, 1], [2, 5, 10, 1], [3, 6, 8, 1], [1, 7, 12, 1], [0, 3.5, 1, 1], [13, 3.5, 2, 1]],
    [[4, 1, 6, 6]], [[5, 2, 4, 4]], [[6, 3, 2, 2]], [[6.5, 3.5, 1, 1]] ] },
  // Kısa dizilimler yalnızca Rüzgâr modunda: taş sayısı az, taşlar daha iri
  { id: 'ada', name: 'Ada', only: 'wind', layers: [
    [[0, 0, 6, 8]], [[0.5, 1, 5, 6]], [[1, 2, 4, 4]], [[2, 3.5, 2, 1]] ] },
  { id: 'yelken', name: 'Yelken', only: 'wind', layers: [
    [[2.5, 0, 1, 1], [2, 1, 2, 1], [1.5, 2, 3, 1], [1, 3, 4, 1], [0.5, 4, 5, 1], [0, 5, 6, 1], [0, 6, 6, 1], [0.5, 7, 5, 1]],
    [[2, 1, 2, 1], [1.5, 2, 3, 1], [1, 3, 4, 1], [0.5, 4, 5, 1], [0, 5, 6, 1], [1, 7, 4, 1]],
    [[2, 2, 2, 1], [1.5, 3, 3, 1], [1, 4, 4, 1], [0.5, 5, 5, 1]],
    [[2, 3, 2, 1], [1.5, 4, 3, 1], [1.5, 5, 3, 1]] ] }
];
root.Layouts = { build, DEFS, list: DEFS.map(build) };
})(typeof window !== 'undefined' ? window : globalThis);
