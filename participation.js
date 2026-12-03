/* participation.js : note de participation en cours (3e), saisie à la fin de chaque séance.
   Donnée : particip-<année> = { <itemKey>: { <n° séance>: { <prénom>: 0..4 | 'NN' } } }
   (itemKey = année_période_classe_n°_apsa, comme les autres données de séances).
   Le barème final de la 3e compte la moyenne des séances notées (NN ignorés) sur 4 ; le reste est ramené sur 16. */
const PART = {
  MAX: 4,
  cle(y) { return 'particip-' + y; },
  lire(y) { try { return JSON.parse(localStorage.getItem(PART.cle(y)) || '{}'); } catch (e) { return {}; } },
  sync() {
    try {
      if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
      else if (window.parent && window.parent !== window && typeof window.parent.scheduleCloudSync === 'function') window.parent.scheduleCloudSync();
    } catch (e) {}
  },
  /* val : 0..4, 'NN', ou null pour effacer */
  noter(y, itemKey, num, prenom, val) {
    const d = PART.lire(y);
    d[itemKey] = d[itemKey] || {};
    d[itemKey][num] = d[itemKey][num] || {};
    if (val === null || val === undefined) delete d[itemKey][num][prenom]; else d[itemKey][num][prenom] = val;
    localStorage.setItem(PART.cle(y), JSON.stringify(d));
    PART.sync();
  },
  /* notes d'un élève pour une APSA de 3e : tableau de {itemKey, num, v} */
  notes(y, sid, prenom) {
    const d = PART.lire(y), out = [];
    Object.keys(d).forEach((k) => {
      if (k.indexOf('_3e_') < 0 || !k.endsWith('_' + sid)) return;
      Object.keys(d[k]).map(Number).sort((a, b) => a - b).forEach((n) => {
        const v = d[k][n][prenom]; if (v !== undefined) out.push({ itemKey: k, num: n, v });
      });
    });
    return out;
  },
  /* moyenne sur 4 des séances notées ; null s'il n'y a aucune note (tout NN ou rien) */
  moyenne(y, sid, prenom) {
    const num = PART.notes(y, sid, prenom).filter((x) => typeof x.v === 'number');
    if (!num.length) return null;
    return num.reduce((a, x) => a + x.v, 0) / num.length;
  },
  resume(y, sid, prenom) {
    const ns = PART.notes(y, sid, prenom);
    const m = PART.moyenne(y, sid, prenom);
    return { moy: m, detail: ns.map((x) => x.v).join(' · '), n: ns.length };
  },
  fmt(m) { return m === null || m === undefined ? '—' : (Math.round(m * 10) / 10).toString().replace('.', ','); },
  /* Total d'un élève de 3e : critères (hors « engagement », remplacé par la participation) ramenés sur 16 + participation sur 4.
     Sans aucune note de participation : le reste est ramené sur 20 (participation non notée). */
  total3e(computeTotal, criteres, scores, moy) {
    const crits = criteres.filter((c) => c.id !== 'engage');
    const T = crits.reduce((s, c) => s + c.max, 0);
    const base = computeTotal(crits, scores);
    const t = moy === null || moy === undefined ? base / T * 20 : base * (20 - PART.MAX) / T + moy;
    return { total: Math.round(t * 2) / 2, max: 20 };
  }
};
