/* Il biliardo senza disegni: biglie, sponde, buche, regole e testa degli avversari.
   Il campo è 100 x 190. Biglie: 0 bianca, 1-4 di A (rosse), 5-8 di B (blu), 9 nera.
   Sta da solo apposta: prove/biliardo.js lo fa giocare migliaia di volte senza schermo. */
'use strict';

const Fisica = (() => {
  const L = 100, H = 190, R = 2.9, ATT = 23, VMAX = 330, PASSO = 1 / 300;
  const BUCHE = [[-0.6, -0.6, 6.4], [L + 0.6, -0.6, 6.4], [-1.8, H / 2, 5.7], [L + 1.8, H / 2, 5.7], [-0.6, H + 0.6, 6.4], [L + 0.6, H + 0.6, 6.4]];
  const di = (id) => (id === 0 ? 'bianca' : id === 9 ? 'nera' : id < 5 ? 'A' : 'B');
  const altro = (c) => (c === 'A' ? 'B' : 'A');

  class Tavolo {
    constructor(altroTavolo) {
      if (altroTavolo) { this.b = altroTavolo.b.map((x) => ({ ...x })); this.colpo = null; return; }
      const posti = [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-1, 3], [1, 3], [0, 4]], ids = [1, 5, 2, 6, 9, 3, 4, 7, 8];
      this.b = [{ id: 0, x: 50, y: 142, vx: 0, vy: 0, su: true }];
      posti.forEach(([c, r], i) => this.b.push({ id: ids[i], x: 50 + c * (R + 0.06), y: 60 - r * (R * 1.74 + 0.05), vx: 0, vy: 0, su: true }));
      this.b.sort((p, q) => p.id - q.id);
      this.colpo = null;
    }
    get bianca() { return this.b[0]; }
    restano(c) { return this.b.filter((x) => x.su && di(x.id) === c).length; }
    fermo() { return !this.b.some((x) => x.su && (x.vx || x.vy)); }
    tira(ang, forza) {
      const v = 14 + (VMAX - 14) * Math.pow(Math.min(1, Math.max(0, forza)), 1.35);
      this.bianca.vx = Math.cos(ang) * v; this.bianca.vy = Math.sin(ang) * v;
      this.colpo = { imbucate: [], bianca: false, prima: null, suoni: [] };
    }
    passo(dt = PASSO) {
      const b = this.b, k = this.colpo;
      for (const p of b) {
        if (!p.su || !(p.vx || p.vy)) continue;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const v = Math.hypot(p.vx, p.vy), nv = v - (ATT + v * 0.32) * dt;
        if (nv < 0.9) { p.vx = 0; p.vy = 0; } else { p.vx *= nv / v; p.vy *= nv / v; }
      }
      for (let i = 0; i < b.length; i++) {
        const p = b[i]; if (!p.su) continue;
        for (let j = i + 1; j < b.length; j++) {
          const q = b[j]; if (!q.su) continue;
          const dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
          if (d2 >= 4 * R * R || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, sp = (2 * R - d) / 2 + 0.0005;
          p.x -= nx * sp; p.y -= ny * sp; q.x += nx * sp; q.y += ny * sp;
          const vr = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
          if (vr <= 0) continue;
          const im = vr * 0.975; p.vx -= im * nx; p.vy -= im * ny; q.vx += im * nx; q.vy += im * ny;
          if (k) { if (p.id === 0 && k.prima == null) k.prima = q.id; k.suoni.push(['biglie', vr / 200]); }
        }
      }
      for (const p of b) {
        if (!p.su) continue;
        let bocca = false;
        for (const [x, y, r] of BUCHE) {
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < r) { p.su = false; p.vx = p.vy = 0; p.buca = [x, y]; if (k) { if (p.id === 0) k.bianca = true; else k.imbucate.push(p.id); k.suoni.push(['buca', 1]); } break; }
          if (d < r + 2.1) bocca = true;
        }
        if (!p.su || bocca) { if (p.su && (p.x < -5 || p.x > L + 5 || p.y < -5 || p.y > H + 5)) { p.x = Math.min(L - R, Math.max(R, p.x)); p.y = Math.min(H - R, Math.max(R, p.y)); p.vx *= -0.5; p.vy *= -0.5; } continue; }
        let urto = 0;
        if (p.x < R) { p.x = R; urto = -p.vx; p.vx *= -0.8; p.vy *= 0.97; } else if (p.x > L - R) { p.x = L - R; urto = p.vx; p.vx *= -0.8; p.vy *= 0.97; }
        if (p.y < R) { p.y = R; urto = Math.max(urto, -p.vy); p.vy *= -0.8; p.vx *= 0.97; } else if (p.y > H - R) { p.y = H - R; urto = Math.max(urto, p.vy); p.vy *= -0.8; p.vx *= 0.97; }
        if (urto > 4 && k) k.suoni.push(['sponda', urto / 260]);
      }
    }
    finoAllaFine() { let n = 0; while (!this.fermo() && n++ < 6000) this.passo(); return this.colpo; }
    rimettiBianca() {
      const w = this.bianca; w.su = true; w.vx = w.vy = 0; w.buca = null;
      for (let r = 0; r < 60; r += 1.5) for (let a = 0; a < 12; a++) {
        const x = 50 + Math.cos(a / 12 * 6.283) * r, y = 142 + Math.sin(a / 12 * 6.283) * r;
        if (x < R * 2 || x > L - R * 2 || y < R * 2 || y > H - R * 2) continue;
        if (this.b.every((q) => q.id === 0 || !q.su || Math.hypot(q.x - x, q.y - y) > 2 * R + 0.3)) { w.x = x; w.y = y; return; }
      }
    }
    /* Dopo un colpo: chi tira adesso, o chi ha vinto */
    giudica(chi) {
      const k = this.colpo, mie = k.imbucate.filter((x) => di(x) === chi).length;
      if (k.imbucate.includes(9)) return { fine: true, vince: this.restano(chi) === 0 && !k.bianca ? chi : altro(chi), motivo: k.bianca ? 'bianca' : this.restano(chi) ? 'presto' : 'nera' };
      const fallo = k.bianca || k.prima == null;
      if (k.bianca) this.rimettiBianca();
      return { fine: false, fallo, vuoto: k.prima == null, mie, sue: k.imbucate.length - mie, tocca: !fallo && mie ? chi : altro(chi) };
    }
    /* Prima cosa che la bianca incontra tirando dritto */
    linea(ang) {
      const w = this.bianca, cx = Math.cos(ang), cy = Math.sin(ang); let d = Infinity, chi = null;
      for (const q of this.b) {
        if (!q.su || q.id === 0) continue;
        const dx = q.x - w.x, dy = q.y - w.y, t = dx * cx + dy * cy, l2 = dx * dx + dy * dy - t * t;
        if (t <= 0 || l2 >= 4 * R * R) continue;
        const s = t - Math.sqrt(4 * R * R - l2); if (s < d && s > -0.01) { d = s; chi = q; }
      }
      const tx = cx > 0 ? (L - R - w.x) / cx : cx < 0 ? (R - w.x) / cx : Infinity, ty = cy > 0 ? (H - R - w.y) / cy : cy < 0 ? (R - w.y) / cy : Infinity;
      if (Math.min(tx, ty) < d) { d = Math.min(tx, ty); chi = null; }
      const x = w.x + cx * d, y = w.y + cy * d;
      return { x, y, d, chi, vx: chi ? (chi.x - x) / (2 * R) : 0, vy: chi ? (chi.y - y) / (2 * R) : 0 };
    }
  }

  const libero = (t, ax, ay, bx, by, salta) => {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
    return t.b.every((q) => { if (!q.su || salta.includes(q.id)) return true; const s = Math.max(0, Math.min(l, ((q.x - ax) * dx + (q.y - ay) * dy) / l)); return Math.hypot(q.x - ax - dx / l * s, q.y - ay - dy / l * s) > 2 * R * 0.97; });
  };
  const gauss = (caso) => (caso() + caso() + caso() + caso() - 2) * 0.87;

  /* L'avversario guarda i tiri possibili, prova i migliori nella testa e poi sbaglia un po' (errore in radianti) */
  function pensa(t, chi, { errore = 0.03, testa = 2 } = {}, caso = Math.random) {
    const w = t.bianca, mie = t.b.filter((q) => q.su && di(q.id) === chi), bersagli = mie.length ? mie : t.b.filter((q) => q.id === 9 && q.su), tiri = [];
    for (const q of bersagli) for (const [px, py] of BUCHE) {
      const bx = px - q.x, by = py - q.y, bl = Math.hypot(bx, by), gx = q.x - bx / bl * 2 * R, gy = q.y - by / bl * 2 * R;
      const ax = gx - w.x, ay = gy - w.y, al = Math.hypot(ax, ay) || 1, taglio = (ax * bx + ay * by) / (al * bl);
      if (taglio < 0.22 || gx < R || gx > L - R || gy < R || gy > H - R) continue;
      if (!libero(t, w.x, w.y, gx, gy, [0, q.id]) || !libero(t, q.x, q.y, px, py, [0, q.id])) continue;
      const v = Math.sqrt(2 * (ATT + 24) * (bl + 14)) / taglio + Math.sqrt(2 * ATT) * Math.sqrt(al) * 0.7;
      tiri.push({ ang: Math.atan2(ay, ax), forza: Math.min(1, Math.pow(Math.max(0.02, (v - 14) / (VMAX - 14)), 1 / 1.35)), punti: taglio * 60 - al * 0.13 - bl * 0.2, q: q.id });
    }
    tiri.sort((p, q) => q.punti - p.punti);
    let scelto = tiri[0];
    if (testa && tiri.length) {
      let meglio = -Infinity;
      for (const x of tiri.slice(0, testa + 1)) for (const f of [1, 1.18, 0.9]) {
        const prova = new Tavolo(t); prova.tira(x.ang, Math.min(1, x.forza * f)); const k = prova.finoAllaFine();
        let p = x.punti * 0.4 - (k.bianca ? 160 : 0) - (k.imbucate.includes(9) && x.q !== 9 ? 500 : 0) + (k.imbucate.includes(x.q) ? 100 : 0) - k.imbucate.filter((i) => di(i) === altro(chi)).length * 35;
        const w2 = prova.bianca; p -= Math.abs(w2.x - 50) * 0.25 + Math.abs(w2.y - H / 2) * 0.08;
        if (p > meglio) { meglio = p; scelto = { ...x, forza: Math.min(1, x.forza * f) }; }
      }
    }
    if (!scelto) {   // nessun tiro pulito: cerca almeno di toccare una delle sue
      let meglio = -Infinity;
      for (let i = 0; i < 26; i++) {
        const q = bersagli[i % bersagli.length], ang = i < bersagli.length * 2 ? Math.atan2(q.y - w.y, q.x - w.x) + (i % 2 ? 0.03 : -0.02) : caso() * 6.283, forza = 0.35 + caso() * 0.45;
        const prova = new Tavolo(t); prova.tira(ang, forza); const k = prova.finoAllaFine();
        const p = (k.prima != null && bersagli.some((x) => x.id === k.prima) ? 40 : k.prima == null ? -60 : 0) - (k.bianca ? 80 : 0) - (k.imbucate.includes(9) && mie.length ? 300 : 0) + k.imbucate.filter((x) => di(x) === chi).length * 60 + caso() * 6;
        if (p > meglio) { meglio = p; scelto = { ang, forza }; }
      }
    }
    return { ang: scelto.ang + gauss(caso) * errore, forza: Math.min(1, Math.max(0.08, scelto.forza * (1 + gauss(caso) * errore * 3))) };
  }

  return { Tavolo, pensa, di, altro, L, H, R, BUCHE, PASSO };
})();
if (typeof module !== 'undefined') module.exports = Fisica;
