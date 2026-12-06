// Statiska byggnader och föremål i 3D: hus, portal, flaggstång, brunn, dass, solur, vedbod, bastu, strand, sopkärl, lyktor och staket.
import * as THREE from 'three';

const PG = window.PG;
const W = PG.World, M = PG.Mesh, Gfx = PG.Gfx, L = PG.Light;
const Objects = (PG.Objects = {});
const updaters = [];

// ---------- Portal state (directly controlled by the player) ----------
const Portal = (PG.Portal = { frac: 0, target: 0, speed: 0.25, blocked: false, shake: 0 });
Portal.open = function () { Portal.target = 1; };
Portal.close = function () { Portal.target = 0; };
Portal.toggle = function () { Portal.target = Portal.target > 0.5 ? 0 : 1; PG.Audio.pop(); };
Portal.isOpen = () => Portal.frac >= 0.95;
Portal.isOpening = () => Portal.target === 1 && Portal.frac < 0.95;
Portal.passable = () => Portal.frac >= 0.35;
Portal.update = function (dt) {
	if (Portal.target > Portal.frac) Portal.frac = Math.min(Portal.target, Portal.frac + Portal.speed * dt);
	else if (Portal.target < Portal.frac && !(Portal.blocked && Portal.frac <= 0.92)) Portal.frac = Math.max(Portal.target, Portal.frac - Portal.speed * dt);
	Portal.shake = Math.max(0, Portal.shake - dt * 2);
};
Portal.reset = function () { Portal.frac = 0; Portal.target = 0; Portal.blocked = false; Portal.shake = 0; };

// ---------- Buildings ----------
const WHITE = '#ebe6da', GLASS = '#26323d', PLINTH = '#55524c', WOOD = '#8a7f6e', STONE = '#8f8c84', GALV = '#9aa0a3';

// White-framed window with a cross bar, on a wall face; u is the center, top the distance from the face's top edge.
function winDecal(f, u, top, w, h) {
	const half = w / 2, bot = top + h;
	M.decal(f, u - half - 0.12, top - 0.1, u + half + 0.12, bot + 0.1, WHITE);
	M.decal(f, u - half, top, u + half, bot, GLASS, 'window');
	M.decal(f, u - 0.04, top, u + 0.04, bot, WHITE);
	M.decal(f, u - half, (top + bot) / 2 - 0.04, u + half, (top + bot) / 2 + 0.04, WHITE);
}

// Wall details; o: door (true | u | false), doorW, doorH, doorC, doors [{u, w, h}] (wide double doors such as garage doors),
// windows [{u, w}], winTop (distance from the eave to the window tops), noWindows, recess [u0, u1] and recessC (a porch's
// back wall), lowDoor {u, w, h, c} (cellar door without a frame), plinthC, plinthH.
function decorateWall(f, wallW, hw, o) {
	const ph = o.plinthH || 0.4;
	M.decal(f, 0, hw - ph, wallW, hw, o.plinthC || PLINTH);
	if (o.recess) M.decal(f, o.recess[0], 0, o.recess[1], hw - ph, o.recessC || '#5e1a12');
	if (o.lowDoor) {
		const d = o.lowDoor;
		M.decal(f, d.u - d.w / 2, hw - d.h, d.u + d.w / 2, hw - 0.02, d.c || '#2a2a2a');
	}
	M.decal(f, 0, 0, 0.24, hw, WHITE);
	M.decal(f, wallW - 0.24, 0, wallW, hw, WHITE);
	let doorU = -99;
	const door = (u, w, h, c) => {
		const dw = w / 2;
		M.decal(f, u - dw - 0.13, hw - h - 0.1, u + dw + 0.13, hw - 0.02, WHITE);
		M.decal(f, u - dw, hw - h, u + dw, hw - 0.02, c);
		if (dw > 0.7) {
			M.decal(f, u - 0.04, hw - h, u + 0.04, hw - 0.02, WHITE);
			// Diagonal-free board doors: a white rail across each leaf.
			M.decal(f, u - dw, hw - h * 0.55, u + dw, hw - h * 0.55 + 0.08, WHITE);
		} else M.decal(f, u + dw - 0.25, hw - h / 2 - 0.05, u + dw - 0.15, hw - h / 2 + 0.05, '#c9b46a');
	};
	if (o.door !== undefined && o.door !== false) {
		doorU = o.door === true ? wallW / 2 : o.door;
		door(doorU, o.doorW || 1.1, o.doorH || 2.1, o.doorC || '#5b3a26');
	}
	for (const d of o.doors || []) door(d.u, d.w, d.h, o.doorC || '#5b3a26');
	if (o.noWindows) return;
	let wins = o.windows;
	if (!wins) {
		const n = Math.max(1, Math.floor(wallW / 3.4));
		wins = [];
		for (let i = 0; i < n; i++) {
			const u = (wallW * (i + 0.5)) / n;
			if (Math.abs(u - doorU) >= 1.4) wins.push({ u });
		}
	}
	const top = o.winTop !== undefined ? o.winTop : Math.min(0.9, hw * 0.25);
	for (const w of wins) winDecal(f, w.u, top, w.w || 1.0, 1.15);
}

// Small framed window sticking out of a wall plane (used on gables, where wall decals don't fit).
function wallWindow(faces, x, z, h, side, w, hh) {
	const t = 0.06, a = w / 2 + 0.1, b = hh / 2 + 0.1;
	const box = side === 's' ? M.box(x - a, z, h - b, x + a, z + t, h + b, WHITE)
		: side === 'n' ? M.box(x - a, z - t, h - b, x + a, z, h + b, WHITE)
		: side === 'e' ? M.box(x, z - a, h - b, x + t, z + a, h + b, WHITE)
		: M.box(x - t, z - a, h - b, x, z + a, h + b, WHITE);
	const face = box.find((f) => f.side === side);
	M.decal(face, 0.1, 0.1, w + 0.1, hh + 0.1, GLASS, 'window');
	M.decal(face, a - 0.03, 0.1, a + 0.03, hh + 0.1, WHITE);
	faces.push(...box);
}

function tilePaint(hex) {
	const c = PG.hex2rgb(hex);
	const dark = PG.rgbStr(c[0] * 0.7, c[1] * 0.7, c[2] * 0.7);
	const light = PG.rgbStr(Math.min(255, c[0] * 1.15), Math.min(255, c[1] * 1.15), Math.min(255, c[2] * 1.15));
	return (ctx, w, h) => {
		for (let y = 0, r = 0; y < h; y += 32, r++) {
			ctx.fillStyle = light;
			ctx.fillRect(0, y, w, 4);
			ctx.fillStyle = dark;
			ctx.fillRect(0, y + 26, w, 6);
			for (let x = (r % 2) * 13; x < w; x += 26) ctx.fillRect(x, y, 2, 28);
		}
	};
}

// Corrugated metal sheets: ridges running down the slope.
function metalPaint(hex) {
	const c = PG.hex2rgb(hex);
	const dark = PG.rgbStr(c[0] * 0.72, c[1] * 0.72, c[2] * 0.72), light = PG.rgbStr(c[0] * 1.25, c[1] * 1.25, c[2] * 1.25);
	return (ctx, w, h) => {
		for (let x = 0; x < w; x += 9) {
			ctx.fillStyle = light;
			ctx.fillRect(x, 0, 2, h);
			ctx.fillStyle = dark;
			ctx.fillRect(x + 5, 0, 2, h);
		}
		ctx.fillStyle = dark;
		for (let y = 110; y < h; y += 110) ctx.fillRect(0, y, w, 2);
	};
}

// Irregular flagstones (Ladan's patio, the paving by Storstugan).
function flagstonePaint(seed) {
	return (ctx, w, h) => {
		const rnd = PG.mulberry32(seed), S = 62;
		const nx = Math.ceil(w / S) + 1, nz = Math.ceil(h / S) + 1;
		const pt = [];
		for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) pt.push([i * S + (rnd() - 0.5) * S * 0.6, j * S + (rnd() - 0.5) * S * 0.6]);
		ctx.fillStyle = 'rgb(96,98,92)';
		ctx.fillRect(0, 0, w, h);
		for (let j = 0; j < nz; j++) {
			for (let i = 0; i < nx; i++) {
				const q = [pt[j * (nx + 1) + i], pt[j * (nx + 1) + i + 1], pt[(j + 1) * (nx + 1) + i + 1], pt[(j + 1) * (nx + 1) + i]];
				const v = 128 + rnd() * 30;
				ctx.fillStyle = `rgb(${v - 4},${v},${v - 6})`;
				ctx.beginPath();
				q.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
				ctx.closePath();
				ctx.fill();
				ctx.strokeStyle = 'rgb(84,90,76)';
				ctx.lineWidth = 4;
				ctx.stroke();
			}
		}
	};
}

function logEnds(ctx, w, h, shade) {
	ctx.fillStyle = shade([120, 90, 60]);
	ctx.fillRect(0, 0, w, h);
	const r = 9;
	for (let y = r; y < h; y += r * 1.8) {
		for (let x = r + ((y / (r * 1.8)) % 2) * r; x < w - r * 0.5; x += r * 2.1) {
			ctx.fillStyle = shade([205, 168, 112]);
			ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
			ctx.strokeStyle = shade([150, 110, 70]);
			ctx.lineWidth = 2;
			ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.stroke();
		}
	}
}

// Barge boards along both rakes at each gable end of a gable roof (same arguments as M.gable).
function bargeBoards(x0, z0, x1, z1, hw, hr, ridge, oh, c) {
	const f = [], t = 0.22, lift = 0.03;
	const half = (ridge === 'x' ? z1 - z0 : x1 - x0) / 2, drop = ((hr - hw) / half) * oh;
	const lo = hw - drop - t + lift, hi = hr - t + lift;
	if (ridge === 'x') {
		const zm = (z0 + z1) / 2;
		for (const [a, b] of [[x0 - oh - 0.02, x0 - oh + 0.05], [x1 + oh - 0.05, x1 + oh + 0.02]]) {
			f.push(...slab(z0 - oh, lo, zm, hi, t, a, b, c, c).map(swapXZ), ...slab(zm, hi, z1 + oh, lo, t, a, b, c, c).map(swapXZ));
		}
	} else {
		const xm = (x0 + x1) / 2;
		for (const [a, b] of [[z0 - oh - 0.02, z0 - oh + 0.05], [z1 + oh - 0.05, z1 + oh + 0.02]]) {
			f.push(...slab(x0 - oh, lo, xm, hi, t, a, b, c, c), ...slab(xm, hi, x1 + oh, lo, t, a, b, c, c));
		}
	}
	return f;
}

// Railing on a deck: posts every ~1.2 m, a top rail and a middle rail, from (ax, az) to (bx, bz) at deck height H.
function railing(f, ax, az, bx, bz, H, c) {
	const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 1.2));
	for (let i = 0; i <= n; i++) {
		const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n;
		f.push(...M.box(x - 0.05, z - 0.05, H, x + 0.05, z + 0.05, H + 0.95, c));
	}
	f.push(...M.box(Math.min(ax, bx) - 0.05, Math.min(az, bz) - 0.05, H + 0.9, Math.max(ax, bx) + 0.05, Math.max(az, bz) + 0.05, H + 1.0, c));
	f.push(...M.box(Math.min(ax, bx) - 0.03, Math.min(az, bz) - 0.03, H + 0.45, Math.max(ax, bx) + 0.03, Math.max(az, bz) + 0.03, H + 0.52, c));
}

// Building-specific details from the photos, in building-local coordinates (x east, z south).
const EXTRAS = {
	ladan(f, b) {
		const R = PG.hex2rgb(b.roof), half = b.d / 2, k = (b.hr - b.hw) / half;
		const roofAt = (z) => b.hr - k * Math.abs(z);
		// Open porch in the west part of the south side: the roof is let down over it with a flatter pitch, white posts
		// and a white beam, low red board parapets on both sides of the opening, light grey back wall (recess decal).
		const px0 = -7.0, px1 = -0.5, pz = 6.0, eZ = half + 0.55, eH = roofAt(eZ), lZ = 6.3, lH = 2.45;
		f.push({ p: [[px0 - 0.3, eZ, eH], [px1 + 0.3, eZ, eH], [px1 + 0.3, lZ, lH], [px0 - 0.3, lZ, lH]], c: R, n: M.norm([0, eH - lH, lZ - eZ]), roof: true });
		for (const x of [px0 - 0.3, px1 + 0.3]) f.push(...slab(half + 0.2, roofAt(half + 0.2) - 0.2, lZ, lH - 0.2, 0.22, x - 0.04, x + 0.03, WHITE, WHITE).map(swapXZ));
		f.push(...M.box(px0 - 0.3, lZ - 0.06, lH - 0.22, px1 + 0.3, lZ, lH, WHITE));
		f.push(...M.box(px0, pz - 0.07, 2.2, px1, pz + 0.07, 2.38, WHITE));
		for (const x of [px0 + 0.07, -4.5, -3.0, px1 - 0.07]) f.push(...M.box(x - 0.07, pz - 0.07, 0, x + 0.07, pz + 0.07, 2.2, WHITE));
		const parapet = (x0, z0, x1, z1) => f.push(...M.box(x0, z0, 0, x1, z1, 0.95, b.wall), ...M.box(x0 - 0.03, z0 - 0.03, 0.95, x1 + 0.03, z1 + 0.03, 1.03, WHITE));
		parapet(px0, pz - 0.08, -4.57, pz + 0.06);
		parapet(-2.93, pz - 0.08, px1, pz + 0.06);
		parapet(px0, half, px0 + 0.14, pz - 0.08);
		parapet(px1 - 0.14, half, px1, pz - 0.08);
		f.push(...M.box(px0, half, 0, px1, pz + 0.1, 0.1, '#9a968c'));
		// Picnic table on the patio and the black heat pump on the east part of the south wall.
		const T = '#8a7a62';
		f.push(...M.box(-8.2, 7.05, 0.72, -6.3, 7.65, 0.78, T), ...M.box(-8.2, 6.55, 0.42, -6.3, 6.8, 0.46, T), ...M.box(-8.2, 7.9, 0.42, -6.3, 8.15, 0.46, T));
		for (const x of [-8.0, -6.5]) f.push(...M.box(x - 0.04, 6.6, 0, x + 0.04, 8.1, 0.72, '#6d6d6a'));
		f.push(...M.box(7.6, half, 1.25, 8.7, half + 0.32, 1.9, '#2b2b2b'));
		// North side: stone steps at the front door and a dormer above it.
		f.push(...M.box(-4.3, -half - 0.85, 0, -2.9, -half, 0.24, STONE), ...M.box(-4.3, -half - 1.25, 0, -2.9, -half - 0.85, 0.12, STONE));
		const dx0 = -5.0, dx1 = -2.2, dz0 = -3.4, top = 5.4;
		const dorm = M.box(dx0, dz0, roofAt(dz0) - 0.3, dx1, -1.0, top, b.wall, { noTop: true });
		const front = dorm.find((d) => d.side === 'n');
		const fh = top - (roofAt(dz0) - 0.3);
		M.decal(front, 0, 0, 0.12, fh, WHITE);
		M.decal(front, dx1 - dx0 - 0.12, 0, dx1 - dx0, fh, WHITE);
		winDecal(front, (dx1 - dx0) / 2, 0.3, 1.0, 0.7);
		f.push(...dorm);
		const dHi = 5.86, dLo = 5.38;
		f.push({ p: [[dx0 - 0.2, -0.9, dHi], [dx1 + 0.2, -0.9, dHi], [dx1 + 0.2, dz0 - 0.25, dLo], [dx0 - 0.2, dz0 - 0.25, dLo]], c: R, n: M.norm([0, -(dHi - dLo), -0.9 - (dz0 - 0.25)]), roof: true });
		// Loft window and outside staircase on the east gable.
		wallWindow(f, 10.5, 0, 4.4, 'e', 1.1, 0.9);
		f.push(...M.box(10.5, -1.4, 3.1, 12.4, 1.4, 3.25, WOOD));
		for (const z of [-1.3, 1.3]) f.push(...M.box(12.25, z - 0.08, 0, 12.41, z + 0.08, 3.1, WOOD));
		for (const z of [-1.4, 1.34]) {
			f.push(...M.box(10.5, z, 4.1, 12.4, z + 0.06, 4.18, WOOD), ...M.box(10.5, z, 3.65, 12.4, z + 0.06, 3.71, WOOD));
			f.push(...M.box(12.33, z, 3.25, 12.41, z + 0.06, 4.18, WOOD));
		}
		for (let i = 0; i < 10; i++) {
			const x = 12.4 + i * 0.38, top2 = 3.25 - (i + 1) * 0.325;
			f.push(...M.box(x, -0.6, top2 - 0.05, x + 0.38, 0.6, top2, WOOD));
		}
		for (const s of [-1, 1]) {
			const z0 = s < 0 ? -0.66 : 0.58, z1 = s < 0 ? -0.58 : 0.66;
			f.push(...slab(12.4, 3.25, 16.2, 0, 0.22, z0, z1, WOOD, WOOD));
			f.push(...slab(12.4, 4.15, 16.2, 0.95, 0.07, z0, z1, WOOD, WOOD));
			for (let i = 1; i < 3; i++) {
				const x = 12.4 + i * 1.27, hBase = 3.25 - (i * 1.27 * 3.25) / 3.8;
				f.push(...M.box(x - 0.04, z0, hBase, x + 0.04, z1, hBase + 0.9, WOOD));
			}
		}
	},
	lillstugan(f, b) {
		// Corner porch (south-east): wooden floor at plinth height, close-boarded railing to the east and south, white
		// corner post, wide steps down to the south-west.
		const RAIL = '#7d6f5c', x0 = 2.4, x1 = 5.5, z0 = 1.8, z1 = 3.7, H = b.plinthH;
		f.push(...M.box(x0, z0, 0, x1, z1, H, b.plinth, { top: '#9b8b70' }));
		f.push(...M.box(1.3, z1, 0, 4.3, z1 + 0.35, 0.52, WOOD), ...M.box(1.3, z1 + 0.35, 0, 4.3, z1 + 0.7, 0.35, WOOD), ...M.box(1.3, z1 + 0.7, 0, 4.3, z1 + 1.05, 0.17, WOOD));
		f.push(...M.box(x1 - 0.08, z0, H, x1, z1, H + 0.9, RAIL), ...M.box(x1 - 0.12, z0, H + 0.9, x1 + 0.04, z1 + 0.04, H + 0.97, RAIL));
		f.push(...M.box(4.3, z1 - 0.08, H, x1, z1, H + 0.9, RAIL), ...M.box(4.3, z1 - 0.12, H + 0.9, x1 + 0.04, z1 + 0.04, H + 0.97, RAIL));
		f.push(...M.box(x1 - 0.12, z1 - 0.12, H, x1, z1, b.hw, WHITE));
		// Heat pump on the north side and a loft window in the west gable.
		f.push(...M.box(1.47, -3.95, 0.85, 2.0, -3.7, 1.35, '#e8e8e4'));
		wallWindow(f, -5.5, 0.3, 4.2, 'w', 0.8, 0.8);
	},
	storstugan(f, b) {
		// Upper-floor windows in the gables: a wide window to the west; to the east a window and the balcony door.
		wallWindow(f, -7.2, 0.4, 5.6, 'w', 2.1, 1.05);
		wallWindow(f, 7.2, -0.5, 4.95, 'e', 1.5, 1.05);
		wallWindow(f, 7.2, 1.4, 4.55, 'e', 0.75, 1.9);
		// Galvanized balcony and spiral staircase on the east gable.
		const BH = 3.55;
		f.push(...M.box(7.2, 0.5, BH - 0.12, 8.35, 2.05, BH, GALV));
		for (const [x, z] of [[8.3, 0.55], [8.3, 2.0], [7.75, 0.55]]) f.push(...M.box(x - 0.03, z - 0.03, BH, x + 0.03, z + 0.03, BH + 0.95, GALV));
		for (const h of [BH + 0.45, BH + 0.9]) f.push(...M.box(7.2, 0.5, h, 8.35, 0.56, h + 0.05, GALV), ...M.box(8.29, 0.5, h, 8.35, 2.05, h + 0.05, GALV));
		const G = PG.hex2rgb(GALV), cx = 8.2, cz = 2.95, Rr = 0.82, r0 = 0.07, N = 14, da = (1.7 * Math.PI) / N, aTop = -Math.PI / 2;
		const P = (r, a, h) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r, h];
		f.push(...M.cylinder(cx, cz, 0, BH + 1.0, 0.06, 6, GALV));
		for (let i = 1; i <= N; i++) {
			const a = aTop - (N - i) * da, h = (BH * i) / N, a0 = a - da * 0.55, a1 = a + da * 0.55;
			f.push({ p: [P(r0, a0, h), P(Rr, a0, h), P(Rr, a1, h), P(r0, a1, h)], c: G, n: [0, 0, 1] });
			f.push({ p: [P(r0, a1, h - 0.04), P(Rr, a1, h - 0.04), P(Rr, a0, h - 0.04), P(r0, a0, h - 0.04)], c: G, n: [0, 0, -1] });
			const q = P(Rr - 0.03, a, h);
			f.push(...M.box(q[0] - 0.015, q[1] - 0.015, h, q[0] + 0.015, q[1] + 0.015, h + 0.9, GALV));
		}
		for (let s = 0; s < 2 * N - 2; s++) {
			const t0 = aTop - (N - 1) * da + (s * da) / 2, t1 = t0 + da / 2;
			const h0 = (BH * (1 + s / 2)) / N + 0.9, h1 = (BH * (1.5 + s / 2)) / N + 0.9, tm = (t0 + t1) / 2;
			const A = P(Rr - 0.03, t0, h0), B = P(Rr - 0.03, t1, h1);
			const ring = [[A[0], A[1], h0], [B[0], B[1], h1], [B[0], B[1], h1 - 0.06], [A[0], A[1], h0 - 0.06]];
			f.push({ p: ring, c: G, n: [Math.cos(tm), Math.sin(tm), 0] }, { p: ring.slice().reverse(), c: G, n: [-Math.cos(tm), -Math.sin(tm), 0] });
		}
		// Little canopies over the double doors and over the white door in the cross gable's east wall.
		f.push(...M.box(0.2, -4.5, 2.5, 2.25, -3.8, 2.56, '#c5cbcf'), ...M.box(-1.4, -5.5, 2.45, -0.85, -4.3, 2.5, '#c5cbcf'));
		// Deck with railing in front of the entrance, steps to the east and a ramp along the cross gable down to the
		// flagstones by the north-west corner.
		const DECK = '#9a8a70', H = 0.45, x0 = -1.4, x1 = 2.8, z0 = -7.3, z1 = -3.8;
		f.push(...M.box(x0, z0, 0, x1, z1, H, DECK, { top: '#a8977a' }));
		railing(f, x0 + 0.05, z0 + 0.05, x1 - 0.05, z0 + 0.05, H, WOOD);
		railing(f, x1 - 0.05, z0 + 0.05, x1 - 0.05, -6.0, H, WOOD);
		f.push(...M.box(x1, -5.9, 0, x1 + 0.4, -3.9, 0.3, DECK), ...M.box(x1 + 0.4, -5.9, 0, x1 + 0.8, -3.9, 0.15, DECK));
		const rx0 = -6.6;
		f.push(...slab(x0, H - 0.08, rx0, 0, 0.08, z0, -6.0, DECK, WOOD));
		for (let i = 0; i <= 4; i++) {
			const x = x0 - ((x0 - rx0) * i) / 4, hs = H - ((H - 0.08) * i) / 4;
			f.push(...M.box(x - 0.05, z0, hs, x + 0.05, z0 + 0.1, hs + 0.95, WOOD));
		}
		f.push(...slab(x0, H + 0.88, rx0, 0.96, 0.09, z0, z0 + 0.1, WOOD, WOOD));
		// Electricity cabinet on the cross gable's west wall.
		f.push(...M.box(-6.68, -3.2, 1.0, -6.6, -2.6, 1.7, '#d9d9d4'));
	},
	kanot(f, b) {
		// Open shed at the north end: corner posts, wall plates and a dirt floor, construction fencing in front.
		const POST = '#6f5240', FENCE = '#b8bcbf', x0 = -b.w / 2, x1 = b.w / 2, z0 = -b.d / 2, zb = z0 + b.bay;
		for (const x of [x0 + 0.08, 0, x1 - 0.08]) f.push(...M.box(x - 0.08, z0, 0, x + 0.08, z0 + 0.16, b.hw, POST));
		for (const x of [x0 + 0.08, x1 - 0.08]) f.push(...M.box(x - 0.08, z0 + 2.0, 0, x + 0.08, z0 + 2.16, b.hw, POST));
		f.push(...M.box(x0, z0, b.hw - 0.2, x0 + 0.16, zb, b.hw, POST), ...M.box(x1 - 0.16, z0, b.hw - 0.2, x1, zb, b.hw, POST), ...M.box(x0, z0, b.hw - 0.2, x1, z0 + 0.16, b.hw, POST));
		f.push(...M.box(x0, z0, 0, x1, zb, 0.04, '#6b6257'));
		const fence = (ax, az, bx, bz) => {
			const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 1.2));
			for (const h of [0.12, 1.1, 2.0]) f.push(...M.box(Math.min(ax, bx) - 0.025, Math.min(az, bz) - 0.025, h, Math.max(ax, bx) + 0.025, Math.max(az, bz) + 0.025, h + 0.04, FENCE));
			for (let i = 0; i <= n; i++) {
				const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n;
				f.push(...M.box(x - 0.025, z - 0.025, 0, x + 0.025, z + 0.025, 2.04, FENCE));
			}
		};
		fence(x1 + 0.15, z0 + 0.3, x1 + 0.15, zb - 0.2);
		fence(x0 + 0.6, z0 - 0.15, x1 - 0.6, z0 - 0.15);
	},
	verktyg(f, b) {
		// Metal steps at the door on the east gable.
		f.push(...M.box(4.1, -0.5, 0, 4.5, 0.5, 0.36, '#8d9094'), ...M.box(4.5, -0.5, 0, 4.9, 0.5, 0.18, '#8d9094'));
		// Woodshed under its own mossy little roof on the north side, with a log stack, a pallet and a green tarp.
		f.push({ p: [[-4.0, -2.8, 2.15], [-1.2, -2.8, 2.15], [-1.2, -4.05, 1.65], [-4.0, -4.05, 1.65]], c: PG.hex2rgb('#8a9070'), n: M.norm([0, -0.5, 1.25]) });
		f.push(...M.box(-1.35, -4.0, 0, -1.25, -2.8, 1.65, '#6e5338'));
		const logs = M.box(-3.85, -3.85, 0.1, -1.4, -2.85, 1.35, '#8b6a45', { top: '#7a5a3a' });
		logs.find((l) => l.side === 'n').paint = logEnds;
		f.push(...logs, ...M.box(-1.2, -4.2, 0, 0.2, -3.1, 0.14, '#9c8460'), ...M.box(-1.0, -4.3, 0.14, 0.5, -3.2, 0.3, '#5d7454'));
	},
};

function houseFaces(b) {
	const parts = b.parts || [{ dx: 0, dz: 0, w: b.w, d: b.d, hw: b.hw, hr: b.hr, ridge: b.ridge, walls: b.walls }];
	const faces = [];
	const barge = b.barge || WHITE;
	const gableRoof = (x0, z0, x1, z1, hw, hr, ridge, oh) => {
		faces.push(...M.gable(x0, z0, x1, z1, hw, hr, ridge, b.roof, b.wall, oh));
		faces.push(...bargeBoards(x0, z0, x1, z1, hw, hr, ridge, oh, barge));
	};
	parts.forEach((p, i) => {
		const hw = p.hw || b.hw, hr = p.hr || b.hr;
		const x0 = p.dx - p.w / 2, x1 = p.dx + p.w / 2, z0 = p.dz - p.d / 2, z1 = p.dz + p.d / 2;
		// An open shed at the north end has no walls of its own, only the roof.
		const wz0 = z0 + (i === 0 && b.bay ? b.bay : 0);
		const walls = M.box(x0, wz0, 0, x1, z1, hw, b.wall, { noTop: true });
		for (const f of walls) {
			const width = f.side === 's' || f.side === 'n' ? p.w : z1 - wz0;
			const o = Object.assign({ plinthC: b.plinth, plinthH: b.plinthH, noWindows: b.noWindows }, (p.walls || {})[f.side]);
			if (o.door === undefined && i === 0 && f.side === 's') o.door = true;
			decorateWall(f, width, hw, o);
		}
		faces.push(...walls);
		if (b.oneRoof) return;
		if (p.shed) {
			// Lean-to against a taller wall in the north: high edge at z0, falling to the south.
			const W0 = PG.hex2rgb(b.wall), oh = 0.35, k = (hr - hw) / p.d;
			faces.push({ p: [[x1, z0, hr], [x1, z0, hw], [x1, z1, hw]], c: W0, n: [1, 0, 0] });
			faces.push({ p: [[x0, z1, hw], [x0, z0, hw], [x0, z0, hr]], c: W0, n: [-1, 0, 0] });
			faces.push(...M.shedRoof(x0, z0, x1, z1, hw - k * oh, hr + k * oh, b.roof, oh));
		} else gableRoof(x0, z0, x1, z1, hw, hr, p.ridge || b.ridge, 0.55);
	});
	// One roof over all parts (a house with an indented corner porch).
	if (b.oneRoof) {
		const xs = parts.flatMap((p) => [p.dx - p.w / 2, p.dx + p.w / 2]), zs = parts.flatMap((p) => [p.dz - p.d / 2, p.dz + p.d / 2]);
		gableRoof(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), b.hw, b.hr, b.ridge, 0.55);
	}
	const chimneys = b.chimneys || (b.chimney ? [[b.ridge === 'x' ? -b.w * 0.2 : 0, b.ridge === 'x' ? 0 : -b.d * 0.2, '#7d3a2c']] : []);
	// [x, z, color, size, extra height]; the chimney starts just under the roof surface where it stands.
	for (const [cx, cz, c, s, extra] of chimneys) {
		const r = s || 0.4;
		const off = b.ridge === 'x' ? Math.abs(cz) / (b.d / 2) : Math.abs(cx) / (b.w / 2);
		const roofH = b.hr - (b.hr - b.hw) * Math.min(1, off);
		faces.push(...M.box(cx - r, cz - r, roofH - 0.6, cx + r, cz + r, roofH + 1.0 + (extra || 0), c, { top: '#2b2b2b' }));
	}
	if (EXTRAS[b.id]) EXTRAS[b.id](faces, b);
	if (b.tiles || b.metal) {
		const paint = b.metal ? metalPaint(b.roof) : tilePaint(b.roof);
		for (const f of faces) if (f.roof) f.paint = paint;
	}
	(b.paving || []).forEach(([x0, z0, x1, z1], i) => {
		const pv = M.box(x0, z0, 0, x1, z1, 0.05, STONE);
		pv.find((f) => f.side === 't').paint = flagstonePaint(17 + i * 31 + b.id.length);
		faces.push(...pv);
	});
	return faces;
}

function canoeFaces(color) {
	const C = PG.hex2rgb(color), L = 2.4, R = 0.42, segs = 10, sides = 8;
	const ring = (x) => {
		const r = R * Math.sqrt(Math.max(0.03, 1 - (x / L) ** 2));
		const pts = [];
		for (let k = 0; k <= sides; k++) {
			const a = (k / sides) * Math.PI;
			pts.push([x, Math.cos(a) * r, Math.sin(a) * r * 0.75]);
		}
		return pts;
	};
	const f = [];
	for (let i = 0; i < segs; i++) {
		const A = ring(-L + (2 * L * i) / segs), B = ring(-L + (2 * L * (i + 1)) / segs);
		for (let k = 0; k < sides; k++) {
			const am = ((k + 0.5) / sides) * Math.PI;
			f.push({ p: [A[k], B[k], B[k + 1], A[k + 1]], c: C, n: [0, Math.cos(am), Math.sin(am)] });
		}
	}
	return f;
}

// Canoes, upside down: three on the rack east of Kanotförrådet, a stack inside its open shed and two on the ground
// by the south gable (Kanothuset/).
function makeCanoes(b) {
	const r = W.canoeRack;
	const list = [
		['#c0392b', r.x - 1.5, r.z - 0.4, 0.02, Math.PI / 2 - 0.08],
		['#2e7d32', r.x, r.z, 0.02, Math.PI / 2],
		['#d4a017', r.x + 1.5, r.z + 0.4, 0.02, Math.PI / 2 + 0.08],
		['#d9a520', b.cx, b.cz - b.d / 2 + 1.1, 0.02, 0],
		['#e0b020', b.cx + 0.2, b.cz - b.d / 2 + 2.7, 0.02, 0.03],
		['#d4a017', b.cx - 0.3, b.cz - b.d / 2 + 1.9, 0.33, -0.02],
		['#3f8f3a', b.cx - 1.5, b.cz + b.d / 2 + 1.3, 0.02, 0.05],
		['#2456c4', b.cx - 1.1, b.cz + b.d / 2 + 2.2, 0.02, -0.08],
	];
	for (const [c, x, z, h, heading] of list) {
		const g = Gfx.makeObject(canoeFaces(c));
		Gfx.place(g, x, z, h, heading);
		Gfx.add(g);
	}
}

function makeBuildings() {
	for (const b of W.buildings) {
		const g = Gfx.makeObject(houseFaces(b));
		Gfx.place(g, b.cx, b.cz, 0, b.rot || 0);
		Gfx.add(g);
		if (b.rot) {
			const pk = Gfx.addPick('house', b.cx, b.cz, 0, b.w + 0.6, b.hr, b.d + 0.6, b);
			pk.rotation.y = -b.rot;
		} else {
			const r = b.bounds;
			Gfx.addPick('house', (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 0, r.x1 - r.x0 + 0.6, b.hr, r.z1 - r.z0 + 0.6, b);
		}
		if (b.id === 'kanot') makeCanoes(b);
	}
}

// ---------- Stenmurar ----------
function makeStoneWalls() {
	const rnd = PG.mulberry32(4242);
	const stones = [];
	for (const line of W.stoneWalls) {
		const path = new PG.Path(line);
		for (let s = 0; s < path.length; s += 0.55) {
			const q = path.at(s);
			const nx = -Math.sin(q.heading), nz = Math.cos(q.heading);
			// Bottom layer of big stones, smaller ones on top.
			const off = (rnd() - 0.5) * 0.5;
			stones.push({ x: q.x + nx * off, z: q.z + nz * off, h: 0.2, r: 0.42 + rnd() * 0.25, sy: 0.6 + rnd() * 0.25 });
			if (rnd() < 0.75) {
				const o2 = (rnd() - 0.5) * 0.4;
				stones.push({ x: q.x + nx * o2 + (rnd() - 0.5) * 0.3, z: q.z + nz * o2, h: 0.62, r: 0.28 + rnd() * 0.18, sy: 0.65 + rnd() * 0.2 });
			}
		}
	}
	const geo = new THREE.IcosahedronGeometry(1, 0);
	const mat = new THREE.MeshLambertMaterial({ flatShading: true });
	const im = new THREE.InstancedMesh(geo, mat, stones.length);
	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
	stones.forEach((st, i) => {
		q.setFromEuler(e.set(rnd() * 0.6, rnd() * 6.28, rnd() * 0.6));
		m4.compose(p.set(st.x, st.h, st.z), q, s.set(st.r * (1 + rnd() * 0.3), st.r * st.sy, st.r));
		im.setMatrixAt(i, m4);
		const v = 0.42 + rnd() * 0.25, moss = rnd() < 0.3 ? 0.06 : 0;
		im.setColorAt(i, c.setRGB(v * 0.95, v + moss, v * 0.9 - moss, THREE.SRGBColorSpace));
	});
	im.castShadow = true;
	im.receiveShadow = true;
	Gfx.add(im);
}

// ---------- Portal (as in hsandvinter.jpg): red plank pillars, gable roof hinged on top of the east pillar ----------
const PORTAL_RED = '#9a2a1e';
const ROOF_OPEN = 1.6; // radians when fully open
function planks(ctx, w, h, shade) {
	ctx.strokeStyle = shade([70, 14, 8]);
	ctx.lineWidth = 2;
	for (let x = 26; x < w - 20; x += 15) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
}
// Board along the line a->b (x,h) with thickness t on its upper side, spanning z0..z1.
function slab(xa, ha, xb, hb, t, z0, z1, topC, edgeC) {
	const len = Math.hypot(xb - xa, hb - ha);
	const dx = (xb - xa) / len, dh = (hb - ha) / len;
	let nx = -dh, nh = dx;
	if (nh < 0) { nx = -nx; nh = -nh; }
	const T = PG.hex2rgb(topC), E = PG.hex2rgb(edgeC);
	const a0 = [xa, ha], b0 = [xb, hb], a1 = [xa + nx * t, ha + nh * t], b1 = [xb + nx * t, hb + nh * t];
	const P3 = (p, z) => [p[0], z, p[1]];
	return [
		{ p: [P3(a1, z0), P3(b1, z0), P3(b1, z1), P3(a1, z1)], c: T, n: [nx, 0, nh] },
		{ p: [P3(a0, z1), P3(b0, z1), P3(b0, z0), P3(a0, z0)], c: E, n: [-nx, 0, -nh] },
		{ p: [P3(a1, z1), P3(b1, z1), P3(b0, z1), P3(a0, z1)], c: E, n: [0, 1, 0] },
		{ p: [P3(b1, z0), P3(a1, z0), P3(a0, z0), P3(b0, z0)], c: E, n: [0, -1, 0] },
		{ p: [P3(a1, z0), P3(a1, z1), P3(a0, z1), P3(a0, z0)], c: E, n: [-dx, 0, -dh] },
		{ p: [P3(b1, z1), P3(b1, z0), P3(b0, z0), P3(b0, z1)], c: E, n: [dx, 0, dh] },
	];
}

// Mirror a face across the x = z diagonal (lets slab() build boards that run north-south).
function swapXZ(f) {
	return { p: f.p.map((p) => [p[1], p[0], p[2]]), c: f.c, n: [f.n[1], f.n[0], f.n[2]] };
}

function makePortal() {
	const P = W.portal;
	const G = 2.6, PW = 1.0, PD = 0.8, PH = 2.4;
	const root = new THREE.Group();
	Gfx.place(root, P.x, P.z, 0);
	Gfx.add(root);
	// Pillars
	const pf = [];
	for (const side of [-1, 1]) {
		const cx = side * (G + PW / 2);
		const box = M.box(cx - PW / 2, -PD / 2, 0, cx + PW / 2, PD / 2, PH, PORTAL_RED, { top: '#6e2016' });
		for (const f of box) {
			if (f.side === 't') continue;
			const w = f.side === 's' || f.side === 'n' ? PW : PD;
			M.decal(f, 0, 0, 0.13, PH, WHITE);
			M.decal(f, w - 0.13, 0, w, PH, WHITE);
			f.paint = planks;
		}
		pf.push(...box);
	}
	root.add(Gfx.makeObject(pf));
	// Roof assembly, built in portal coordinates and moved so the hinge is the origin.
	const E = PH + 0.05, R = 4.15, S = 4.25, T = 3.05, ZD = 0.55;
	const hingeX = G + PW, hingeH = E;
	const rf = [];
	rf.push(...slab(-S, E, 0, R, 0.22, -ZD, ZD, '#3d3a38', WHITE));
	rf.push(...slab(0, R, S, E, 0.22, -ZD, ZD, '#3d3a38', WHITE));
	const xT = -S + ((T - E) * S) / (R - E);
	const RED = PG.hex2rgb(PORTAL_RED);
	rf.push({ p: [[xT, 0.32, T], [-xT, 0.32, T], [0, 0.32, R]], c: RED, n: [0, 1, 0] });
	rf.push({ p: [[-xT, -0.32, T], [xT, -0.32, T], [0, -0.32, R]], c: RED, n: [0, -1, 0] });
	rf.push(...M.box(-2.95, -0.38, T - 0.18, 2.95, 0.38, T, WHITE));
	const sign = M.box(-0.85, -0.04, T - 0.62, 0.85, 0.04, T - 0.28, '#d98a2b', { top: '#c07020' });
	const paintSign = (ctx, w, h, shade) => {
		ctx.fillStyle = shade([70, 35, 10]);
		ctx.font = 'italic bold 22px Georgia, serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('Härsjösand', w / 2, h / 2 + 1);
	};
	for (const f of sign) if (f.side === 's' || f.side === 'n') f.paint = paintSign;
	rf.push(...sign);
	rf.push(...M.box(-0.6, -0.015, T - 0.3, -0.57, 0.015, T - 0.18, '#333'), ...M.box(0.57, -0.015, T - 0.3, 0.6, 0.015, T - 0.18, '#333'));
	M.translate(rf, -hingeX, 0, -hingeH);
	const pivot = new THREE.Group();
	pivot.position.set(hingeX, hingeH, 0);
	pivot.add(Gfx.makeObject(rf));
	root.add(pivot);
	// White gates, standing open against the pillars as in the photo.
	const gateMat = Gfx.mat([236, 234, 226]);
	const L = 2.3, h0 = 0.3, h1 = 1.45;
	const bar = (len, x, y, rot) => {
		const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.06), gateMat);
		m.position.set(x, y, 0);
		m.rotation.z = rot || 0;
		m.castShadow = true;
		return m;
	};
	const diag = Math.hypot(L, h1 - h0), ang = Math.atan2(h1 - h0, L);
	for (const side of [-1, 1]) {
		const g = new THREE.Group();
		g.add(bar(L, L / 2, h0), bar(L, L / 2, h1), bar(diag, L / 2, (h0 + h1) / 2, ang), bar(diag, L / 2, (h0 + h1) / 2, -ang));
		const stile = new THREE.Mesh(new THREE.BoxGeometry(0.09, h1 - h0 + 0.09, 0.07), gateMat);
		stile.position.set(L, (h0 + h1) / 2, 0);
		stile.castShadow = true;
		g.add(stile);
		g.position.set(side * (G - 0.05), 0, -PD / 2);
		g.rotation.y = side < 0 ? 1.5 : Math.PI - 1.5;
		root.add(g);
	}
	Gfx.addPick('portal', P.x, P.z, 0, (G + PW) * 2 + 1.5, 4.6, 3);
	updaters.push(() => {
		pivot.rotation.z = -PG.smooth(Portal.frac) * ROOF_OPEN;
		const j = Portal.shake > 0 ? Math.sin(performance.now() * 0.08) * Portal.shake * 0.12 : 0;
		root.position.x = P.x + j;
	});
}

// ---------- Flag pole ----------
const FLAG_W = 2.4, FLAG_H = 1.5, POLE_H = 10;
function flagTexture() {
	const c = document.createElement('canvas');
	c.width = 160; c.height = 100;
	const g = c.getContext('2d');
	g.fillStyle = '#005baa';
	g.fillRect(0, 0, 160, 100);
	g.fillStyle = '#fecb00';
	g.fillRect(50, 0, 20, 100);
	g.fillRect(0, 40, 160, 20);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}
function makeFlag() {
	const F = W.flag;
	const pole = Gfx.makeObject([].concat(
		M.cylinder(0, 0, 0, 0.35, 0.35, 10, '#8f8f88', { top: '#a5a59d' }),
		M.cylinder(0, 0, 0.35, POLE_H, 0.08, 8, '#f2f2ee'),
		M.cylinder(0, 0, POLE_H, POLE_H + 0.25, 0.14, 8, '#d9b23a')
	));
	Gfx.place(pole, F.x, F.z, 0);
	Gfx.add(pole);
	const geo = new THREE.PlaneGeometry(FLAG_W, FLAG_H, 14, 6);
	geo.translate(FLAG_W / 2, -FLAG_H / 2, 0);
	const base = geo.attributes.position.array.slice();
	const cloth = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: flagTexture(), side: THREE.DoubleSide }));
	cloth.castShadow = true;
	const holder = new THREE.Group();
	holder.add(cloth);
	holder.position.set(F.x + 0.1, 0, F.z);
	Gfx.add(holder);
	const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, POLE_H - 0.9, 4), Gfx.mat([220, 220, 210]));
	rope.position.set(F.x + 0.1, (POLE_H + 0.9) / 2, F.z);
	Gfx.add(rope);
	Gfx.addPick('flag', F.x, F.z, 0, 2.4, POLE_H + 0.5, 2.4);
	updaters.push((dt, t) => {
		const st = PG.state;
		const fr = st ? st.flagFrac : 0;
		holder.visible = fr > 0.01;
		if (!holder.visible) return;
		holder.position.y = 1.8 + fr * (POLE_H - 0.2 - 1.8);
		const wind = 0.35 + 0.25 * Math.sin(t * 0.13);
		holder.rotation.y = 0.25 * Math.sin(t * 0.07);
		const pos = geo.attributes.position.array;
		for (let i = 0; i < pos.length; i += 3) {
			const u = base[i] / FLAG_W;
			const v = -base[i + 1] / FLAG_H;
			pos[i] = base[i] * (0.8 + wind * 0.2);
			pos[i + 2] = Math.sin(t * 6.5 - u * 6) * 0.28 * u + Math.sin(t * 2.1 - u * 3) * 0.1 * u;
			pos[i + 1] = base[i + 1] - (1 - wind) * u * 0.5 * (1 - v * 0.3);
		}
		geo.attributes.position.needsUpdate = true;
		geo.computeVertexNormals();
	});
}

// ---------- Trekammarbrunnen ----------
function makeBrunn() {
	const B = W.brunn;
	const f = [];
	for (let i = -1; i <= 1; i++) {
		f.push(...M.cylinder(i * 2, 0, 0, 0.4, 0.9, 14, '#9c9a92', { top: '#a9a79f' }));
		f.push(...M.cylinder(i * 2, 0, 0.4, 0.46, 0.6, 12, '#4d4d4a', { top: '#5b5b57' }));
		f.push(...M.box(i * 2 - 0.25, -0.05, 0.46, i * 2 + 0.25, 0.05, 0.52, '#2e2e2c'));
	}
	f.push(...M.box(-3.2, -0.15, 0.1, 3.2, 0.15, 0.3, '#86847d'));
	f.push(...M.box(3.1, -0.1, 0, 3.3, 0.1, 1.2, '#d0d0c8'));
	const g = Gfx.makeObject(f);
	Gfx.place(g, B.x, B.z, 0);
	Gfx.add(g);
	const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: Gfx.color([105, 70, 30]) }));
	puddle.position.set(B.x, 0.09, B.z);
	puddle.receiveShadow = true;
	Gfx.add(puddle);
	Gfx.addPick('brunn', B.x, B.z, 0, 7.5, 2, 3);
	updaters.push((dt, t) => {
		const st = PG.state;
		const lvl = st ? PG.clamp((st.brunn - 88) / 12, 0, 1) : 0;
		puddle.visible = lvl > 0.01;
		const r = 1 + lvl * 3.5 + Math.sin(t * 2) * 0.1 * lvl;
		puddle.scale.set(r * 1.4, 1, r);
	});
}

// ---------- Utedasset (Toalett/) ----------
// Small red house with the ridge north-south and a tiled roof: two grey toilet doors with red hearts on the north gable,
// a light blue door near the south end of the west side and a small window in the south gable.
function makeDass() {
	const D = W.dass;
	const hw = D.w / 2, hd = D.d / 2, HW = 2.3, HR = 3.6, WALL = '#8e2b1f', TRIM = '#c9c5bb', ROOF = '#4a3a33';
	const body = M.box(-hw, -hd, 0, hw, hd, HW, WALL, { noTop: true });
	const doorsU = [D.w / 2 - 0.85, D.w / 2 + 0.85];
	for (const f of body) {
		const width = f.side === 's' || f.side === 'n' ? D.w : D.d;
		M.decal(f, 0, HW - 0.2, width, HW, '#a19d93');
		M.decal(f, 0, 0, 0.2, HW, TRIM);
		M.decal(f, width - 0.2, 0, width, HW, TRIM);
		if (f.side === 'n') {
			for (const u of doorsU) {
				M.decal(f, u - 0.55, 0.2, u + 0.55, HW - 0.05, TRIM);
				M.decal(f, u - 0.43, 0.32, u + 0.43, HW - 0.05, '#9c9d9a');
			}
			for (const u of doorsU) M.decal(f, u + 0.25, 1.15, u + 0.31, 1.3, '#2a2a2a');
		}
		if (f.side === 'w') {
			const u = D.d - 1.0;
			M.decal(f, u - 0.52, 0.25, u + 0.52, HW - 0.05, WHITE);
			M.decal(f, u - 0.4, 0.37, u + 0.4, HW - 0.05, '#aebfcc');
		}
		if (f.side === 's') winDecal(f, 1.2, 0.35, 0.55, 0.4);
	}
	// Red wooden hearts on the toilet doors (a fan from the bottom tip, slightly in front of the door).
	const heart = [];
	for (let i = 8; i < 24; i++) {
		const t = (i / 16) * Math.PI * 2, hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
		heart.push([hx / 115, hy / 115]);
	}
	for (const u of doorsU) {
		const x = hw - u, h = HW - 0.6;
		const P = heart.map(([a, b]) => [x - a, -hd - 0.13, h + b]);
		for (let i = 1; i < P.length - 1; i++) body.push({ p: [P[0], P[i], P[i + 1]], c: PG.hex2rgb('#e0453a'), n: [0, -1, 0] });
	}
	const roof = M.gable(-hw, -hd, hw, hd, HW, HR, 'z', ROOF, WALL, 0.4);
	const paint = tilePaint(ROOF);
	for (const f of roof) if (f.roof) f.paint = paint;
	roof.push(...bargeBoards(-hw, -hd, hw, hd, HW, HR, 'z', 0.4, '#bdb9ae'));
	// Concrete slabs in front of the doors.
	const ground = [].concat(M.box(-hw, -hd - 1.0, 0, hw, -hd, 0.05, '#86847d'), M.box(-hw - 0.7, D.d / 2 - 1.5, 0, -hw, D.d / 2 - 0.5, 0.08, STONE));
	const g = Gfx.makeObject(body.concat(roof, ground));
	Gfx.place(g, D.x, D.z, 0);
	Gfx.add(g);
	Gfx.addPick('house', D.x, D.z, 0, D.w + 1.2, HR + 0.3, D.d + 1.4, W.structure('dass'));
}

// ---------- Soluret (Solur/) ----------
// Armillary sundial in black iron with a copper equator band, on a big flat boulder. The arrow (the gnomon) points at
// the celestial pole: north and 57.5° up, the latitude of Härsjösand.
function makeSolur() {
	const S = W.solur;
	const rnd = PG.mulberry32(57);
	const geo = new THREE.IcosahedronGeometry(1, 2);
	const pos = geo.attributes.position;
	const cols = [];
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
		const n = 1 + 0.06 * Math.sin(x * 5.1 + z * 3.3) + 0.05 * Math.cos(z * 6.7 - x * 2.1);
		// Flat top and a buried bottom, like the real block.
		pos.setXYZ(i, x * n * S.w * 0.5, Math.min(y, 0.55) * 0.62, z * n * S.d * 0.5);
	}
	const ng = geo;
	ng.computeVertexNormals();
	const c = new THREE.Color();
	for (let i = 0; i < ng.attributes.position.count; i += 3) {
		const v = 0.5 + rnd() * 0.14, lichen = rnd() < 0.35 ? 0.08 : 0;
		c.setRGB(v + lichen * 0.6, v + lichen, v - 0.02 - lichen * 0.3, THREE.SRGBColorSpace);
		for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);
	}
	ng.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
	const stone = new THREE.Mesh(ng, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
	stone.position.set(S.x, -0.02, S.z);
	stone.rotation.y = -S.rot;
	stone.castShadow = true;
	stone.receiveShadow = true;
	Gfx.add(stone);
	const iron = Gfx.mat([28, 28, 30]), copper = new THREE.MeshLambertMaterial({ color: Gfx.color([196, 122, 78]), side: THREE.DoubleSide });
	const top = 0.55 * 0.62 - 0.02;
	const dial = new THREE.Group();
	dial.position.set(S.x + 0.25, top, S.z - 0.05);
	Gfx.add(dial);
	const part = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
	dial.add(part(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 12), iron, 0, 0.015, 0));
	dial.add(part(new THREE.CylinderGeometry(0.025, 0.04, 0.26, 8), iron, 0, 0.15, 0));
	const R = 0.3, lat = (57.5 * Math.PI) / 180;
	const sphere = new THREE.Group();
	sphere.position.set(0, 0.28 + R, 0);
	sphere.rotation.x = -(Math.PI / 2 - lat);
	dial.add(sphere);
	const ring = new THREE.TorusGeometry(R, 0.009, 4, 44);
	const eastWest = part(ring, iron, 0, 0, 0);
	const meridian = part(ring, iron, 0, 0, 0);
	meridian.rotation.y = Math.PI / 2;
	const band = part(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.05, 40, 1, true), copper, 0, 0, 0);
	sphere.add(eastWest, meridian, band);
	sphere.add(part(new THREE.CylinderGeometry(0.007, 0.007, R * 3.1, 6), iron, 0, 0, 0));
	sphere.add(part(new THREE.ConeGeometry(0.035, 0.11, 8), iron, 0, R * 1.55 + 0.05, 0));
	const feather = part(new THREE.BoxGeometry(0.08, 0.13, 0.006), iron, 0, -R * 1.5, 0);
	sphere.add(feather);
	Gfx.addPick('house', S.x, S.z, 0, S.w + 0.6, 1.3, S.d + 0.8, W.structure('solur'));
}

// ---------- Vedboden ----------
function makeVedbod() {
	const V = W.vedbod;
	const hw = V.w / 2, hd = V.d / 2;
	const WALL = '#6d4a2e';
	const shell = [].concat(
		M.box(-hw, -hd, 0, -hw + 0.15, hd, 2.6, WALL),
		M.box(-hw, -hd, 0, hw, -hd + 0.15, 2.6, WALL),
		M.box(-hw, hd - 0.15, 0, hw, hd, 2.6, WALL),
		M.box(hw - 0.2, -hd, 0, hw, -hd + 0.2, 2.3, WALL),
		M.box(hw - 0.2, hd - 0.2, 0, hw, hd, 2.3, WALL),
		M.box(hw - 0.2, -0.1, 0, hw, 0.1, 2.3, WALL)
	);
	shell.push({ p: [[-hw - 0.4, -hd - 0.4, 2.8], [-hw - 0.4, hd + 0.4, 2.8], [hw + 0.5, hd + 0.4, 2.25], [hw + 0.5, -hd - 0.4, 2.25]], c: PG.hex2rgb('#d8d8d2'), n: M.norm([0.55, 0, 6.9]) });
	const g = Gfx.makeObject(shell);
	Gfx.place(g, V.x, V.z, 0);
	Gfx.add(g);
	let stack = null, stackLevel = -1;
	const C = W.chopBlock;
	const block = Gfx.makeObject(M.cylinder(0, 0, 0, 0.55, 0.38, 10, '#7a5a3c', { top: '#c7a27a' }));
	Gfx.place(block, C.x, C.z, 0);
	Gfx.add(block);
	const axe = Gfx.makeObject([].concat(M.box(-0.03, -0.03, 0.5, 0.03, 0.03, 1.2, '#a07a50'), M.box(-0.04, -0.15, 0.45, 0.04, 0.12, 0.6, '#777')));
	Gfx.place(axe, C.x + 0.1, C.z, 0);
	axe.rotation.z = 0.4;
	Gfx.add(axe);
	Gfx.addPick('house', V.x, V.z, 0, V.w + 1, 3, V.d + 1, W.structure('vedbod'));
	Gfx.addPick('vedbod', C.x, C.z, 0, 2.5, 2, 2.5);
	updaters.push(() => {
		const st = PG.state;
		const level = Math.round(st ? st.ved : 10);
		axe.visible = !(st && st.chopping);
		if (level === stackLevel) return;
		stackLevel = level;
		if (stack) Gfx.remove(stack);
		const h = 0.15 + Math.min(1, level / 30) * 2.0;
		const sf = M.box(-hw + 0.3, -hd + 0.4, 0, hw - 1.2, hd - 0.4, h, '#8b6a45', { top: '#7a5a3a' });
		for (const f of sf) if (f.side === 'e') f.paint = logEnds;
		stack = Gfx.makeObject(sf);
		Gfx.place(stack, V.x, V.z, 0);
		Gfx.add(stack);
	});
}

// ---------- Bastun och stranden ----------
// Bastu/: black-brown vertical boards, mint green doors and a low shed roof with moss. Built along the local x axis, with
// the roof falling to local north (gutter and downpipe on that long wall) and the porch in the local north-west corner:
// wooden deck with a step, a white post at the outer corner, a log to sit on, a lifebuoy and one door on each inner wall.
// A stainless stove pipe comes out of the local east gable. W.bastu.rot turns it so that the porch opens to the lake.
// No jetty: a few big stones and a little sandy beach at the shore.
function makeBastu() {
	const B = W.bastu;
	const hw = B.size[0] / 2, hd = B.size[1] / 2, HW = 2.3, K = 0.45 / B.size[1];
	const cr = Math.cos(B.rot), sr = Math.sin(B.rot);
	// Local model coordinates to world coordinates.
	const at = (lx, lz) => [B.x + lx * cr - lz * sr, B.z + lx * sr + lz * cr];
	const hu = (z) => HW + (z + hd) * K;
	// Porch: the cut-out corner reaches from the west wall to px and from the north wall to pz.
	const px = -hw + 2.0, pz = -hd + 2.3;
	const WALL = '#3a312b', DOOR = '#9fcbb9', FRAME = '#4a3a2e', PINE = '#e0b878', CONCRETE = '#8d8a84';
	const boards = (ctx, w, h, shade) => {
		ctx.strokeStyle = shade([22, 18, 15]);
		ctx.lineWidth = 2.5;
		for (let x = 12; x < w; x += 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
	};
	const door = (f, u, w) => {
		M.decal(f, u - 0.07, 0.18, u + w + 0.07, HW - 0.12, FRAME);
		M.decal(f, u, 0.25, u + w, HW - 0.14, DOOR);
		M.decal(f, u + 0.17, 0.42, u + w - 0.17, 0.95, GLASS, 'window');
		M.decal(f, u + w - 0.16, 1.25, u + w - 0.06, 1.3, GALV);
	};
	const hooks = (f, u0, u1, v) => {
		M.decal(f, u0, v, u1, v + 0.09, PINE);
		for (let u = u0 + 0.1; u < u1 - 0.05; u += 0.16) M.decal(f, u, v + 0.07, u + 0.03, v + 0.15, GALV);
	};
	const main = M.box(px, -hd, 0, hw, hd, HW, WALL, { noTop: true });
	const block = M.box(-hw, pz, 0, px, hd, HW, WALL, { noTop: true }).filter((f) => f.side !== 'e');
	const walls = main.concat(block);
	for (const f of walls) {
		f.paint = boards;
		const width = M.faceSize(f)[0];
		// Concrete plinth; on the porch side of the main west wall only where it is outside.
		M.decal(f, 0, HW - 0.18, f === main.find((g) => g.side === 'w') ? pz + hd : width, HW, CONCRETE);
	}
	const side = (list, s) => list.find((f) => f.side === s);
	const mn = side(main, 'n'), me = side(main, 'e'), mw = side(main, 'w'), bn = side(block, 'n'), bw = side(block, 'w');
	// Long north wall: coat hooks, a vent low down.
	hooks(mn, 1.5, 2.7, 0.7);
	M.decal(mn, 3.55, 1.85, 3.8, 1.97, '#c8c8c2');
	// East gable towards the lake: the small window of the sauna room glows when the stove burns, the stove pipe
	// comes out through a white plate.
	M.decal(me, 1.35, 0.55, 2.25, 1.15, WHITE);
	M.decal(me, 1.43, 0.63, 2.17, 1.07, '#2a1a10', 'emit');
	M.decal(me, 3.15, 0.1, 3.75, 0.75, '#e4e2dc');
	// Porch walls: a door on each, the lifebuoy next to the door into the sauna, hooks by the other door.
	door(mw, 1.25, 0.8);
	door(bn, 0.6, 0.8);
	hooks(bn, 1.55, 1.95, 0.75);
	// The west gable of the block: red sign and a globe lamp at the corner.
	M.decal(bw, 0.3, 0.38, 1.15, 0.62, '#b3401f');
	M.decal(bw, 0.42, 0.47, 1.03, 0.52, '#e8c9a0');
	const fill = (pts, n) => ({ p: pts, c: PG.hex2rgb(WALL), n });
	const gables = [
		fill([[-hw, hd, hu(hd)], [hw, hd, hu(hd)], [hw, hd, HW], [-hw, hd, HW]], [0, 1, 0]),
		fill([[hw, hd, hu(hd)], [hw, -hd, HW], [hw, hd, HW]], [1, 0, 0]),
		fill([[px, -hd, HW], [px, pz, hu(pz)], [px, pz, HW]], [-1, 0, 0]),
		fill([[px, pz, hu(pz)], [-hw, pz, hu(pz)], [-hw, pz, HW], [px, pz, HW]], [0, -1, 0]),
		fill([[-hw, pz, hu(pz)], [-hw, hd, hu(hd)], [-hw, hd, HW], [-hw, pz, HW]], [-1, 0, 0]),
	];
	// Lifebuoy: red with white bands at the top and bottom.
	const buoy = [];
	const bz = -hd + 0.55, bh = 1.45, bx = px - 0.05;
	for (let i = 0; i < 16; i++) {
		const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 1) / 16) * Math.PI * 2, am = (a0 + a1) / 2;
		const P = (a, r) => [bx, bz + Math.cos(a) * r, bh + Math.sin(a) * r];
		buoy.push({ p: [P(a0, 0.34), P(a1, 0.34), P(a1, 0.21), P(a0, 0.21)], c: PG.hex2rgb(Math.abs(Math.sin(am)) > 0.72 ? '#f2f0ea' : '#e2492f'), n: [-1, 0, 0] });
	}
	// Shed roof with moss, brown fascia, white soffit under the porch.
	const X0 = -hw - 0.45, X1 = hw + 0.25, Z0 = -hd - 0.45, Z1 = hd + 0.35, T = 0.2;
	const R = PG.hex2rgb('#64665f'), F = PG.hex2rgb('#4a3428');
	const roof = [
		{ p: [[X0, Z0, hu(Z0) + T], [X1, Z0, hu(Z0) + T], [X1, Z1, hu(Z1) + T], [X0, Z1, hu(Z1) + T]], c: R, n: M.norm([0, -K, 1]), roof: true },
		{ p: [[X0, Z1, hu(Z1)], [X1, Z1, hu(Z1)], [X1, Z0, hu(Z0)], [X0, Z0, hu(Z0)]], c: PG.hex2rgb('#d8d1c0'), n: M.norm([0, K, -1]) },
		{ p: [[X1, Z0, hu(Z0) + T], [X0, Z0, hu(Z0) + T], [X0, Z0, hu(Z0)], [X1, Z0, hu(Z0)]], c: F, n: [0, -1, 0] },
		{ p: [[X0, Z1, hu(Z1) + T], [X1, Z1, hu(Z1) + T], [X1, Z1, hu(Z1)], [X0, Z1, hu(Z1)]], c: F, n: [0, 1, 0] },
		{ p: [[X1, Z1, hu(Z1) + T], [X1, Z0, hu(Z0) + T], [X1, Z0, hu(Z0)], [X1, Z1, hu(Z1)]], c: F, n: [1, 0, 0] },
		{ p: [[X0, Z0, hu(Z0) + T], [X0, Z1, hu(Z1) + T], [X0, Z1, hu(Z1)], [X0, Z0, hu(Z0)]], c: F, n: [-1, 0, 0] },
	];
	roof[0].paint = (ctx, w, h, shade) => {
		const rnd = PG.mulberry32(812);
		for (let i = 0; i < 70; i++) {
			// Moss grows mostly along the low north edge (the bottom of the canvas) and in the corners.
			const x = rnd() * w, y = h - Math.pow(rnd(), 2) * h;
			ctx.fillStyle = rnd() < 0.6 ? 'rgba(92,110,58,0.45)' : 'rgba(120,128,80,0.35)';
			ctx.beginPath();
			ctx.ellipse(x, y, 10 + rnd() * 35, 5 + rnd() * 14, 0, 0, Math.PI * 2);
			ctx.fill();
		}
	};
	// Gutter and downpipe on the north side.
	const COPPER = '#a06c58';
	const rain = [].concat(
		M.hcylinder(X0 + 0.05, X1 - 0.05, Z0 - 0.07, hu(Z0) + 0.04, 0.07, 6, COPPER),
		M.cylinder(hw + 0.08, -hd - 0.16, 0.1, hu(Z0) + 0.04, 0.045, 6, COPPER),
	);
	// Stove pipe: out of the east gable, an elbow and up past the eave.
	const pipeZ = -hd + 0.75, STEEL = '#b9bcbd';
	const pipe = [].concat(
		M.hcylinder(hw, hw + 0.42, pipeZ, 1.9, 0.11, 8, STEEL),
		M.cylinder(hw + 0.42, pipeZ, 1.79, hu(pipeZ) + 1.25, 0.11, 8, STEEL),
		M.cylinder(hw + 0.42, pipeZ, hu(pipeZ) + 1.25, hu(pipeZ) + 1.32, 0.17, 8, '#8e9192'),
	);
	// Porch: plank deck with a step on the open sides, white corner post, a log to sit on, lamps.
	const DECK = '#8a7a62';
	const deck = M.box(-hw - 0.35, -hd - 0.35, 0, px, pz, 0.3, DECK, { top: '#9a8a70' });
	deck[0].paint = (ctx, w, h, shade) => {
		ctx.strokeStyle = shade([96, 84, 66]);
		ctx.lineWidth = 2;
		for (let y = 14; y < h; y += 14) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
	};
	const porch = [].concat(
		deck,
		M.box(-hw - 0.7, -hd - 0.7, 0, px, -hd - 0.35, 0.15, DECK, { top: '#968669' }),
		M.box(-hw - 0.7, -hd - 0.35, 0, -hw - 0.35, pz + 0.4, 0.15, DECK, { top: '#968669' }),
		M.box(-hw - 0.27, -hd - 0.27, 0.3, -hw - 0.13, -hd - 0.13, hu(-hd - 0.2), WHITE),
		M.hcylinder(-hd + 0.1, -hd + 1.05, px - 0.2, 0.44, 0.14, 7, '#8a6a48', '#c9a878').map(swapXZ),
		M.cylinder(-hw - 0.13, hd - 0.25, 1.95, 2.17, 0.1, 8, '#f3f0e6'),
		M.cylinder((px - hw) / 2, -hd + 1.1, hu(-hd + 1.1) - 0.18, hu(-hd + 1.1) - 0.01, 0.1, 8, '#f3f0e6'),
		M.cylinder(-hw - 0.5, hd + 0.35, 0, 0.45, 0.22, 8, '#8a6a48', { top: '#c9a878' }),
	);
	const slabs = M.box(-hw - 1.6, pz + 0.3, 0, -hw - 0.05, hd + 0.1, 0.04, STONE);
	slabs[0].paint = flagstonePaint(97);
	const g = Gfx.makeObject(walls.concat(gables, buoy, roof, rain, pipe, porch, slabs));
	Gfx.place(g, B.x, B.z, 0, B.rot);
	Gfx.add(g);
	// Firewood stacked against the south wall while there is fuel.
	const pile = Gfx.makeObject(M.box(-0.6, hd + 0.05, 0, 1.9, hd + 0.75, 0.9, '#8b6a45', { top: '#7a5a3a' }));
	Gfx.place(pile, B.x, B.z, 0, B.rot);
	Gfx.add(pile);
	const light = Gfx.addPointLight(...at(hw + 1.2, -0.2), 1.2, 0xff8a3a, 14);
	const glow = Gfx.makeGlow(0xff8a3a, 4);
	const gp = at(hw + 0.3, -0.2);
	glow.position.set(gp[0], 1.5, gp[1]);
	Gfx.add(glow);
	const lamp = Gfx.makeGlow(0xffe2b0, 1.6);
	const lp = at((px - hw) / 2, -hd + 1.1);
	lamp.position.set(lp[0], hu(-hd + 1.1) - 0.15, lp[1]);
	Gfx.add(lamp);
	const pc = at(-0.3, 0);
	Gfx.addPick('house', pc[0], pc[1], 0, B.w + 1.2, 3.6, B.d + 1.6, W.structure('bastu'));
	makeShore();
	updaters.push(() => {
		const st = PG.state;
		const burning = st && st.bastuFuel > 0;
		const now = performance.now();
		const flick = 0.75 + 0.25 * Math.sin(now * 0.02) * Math.sin(now * 0.013);
		if (g.userData.emitMat) g.userData.emitMat.emissiveIntensity = burning ? 2.5 * flick : 0;
		light.intensity = burning ? 18 * flick * (1.3 - L.day) : 0;
		glow.material.opacity = burning ? 0.5 * flick * (1.2 - L.day * 0.9) : 0;
		lamp.material.opacity = burning ? 0.7 * (1 - L.day) : 0;
		pile.visible = !!(st && st.bastuFuel > 0.05);
	});
}

// Rounded boulders and slabs: [x, z, radius, height scale, flatness (1 round, 0.4 a slab)]. moss is how many have moss.
function addStones(stones, rnd, moss) {
	const geo = new THREE.IcosahedronGeometry(1, 1);
	const im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ flatShading: true }), stones.length);
	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
	stones.forEach(([x, z, r, sy, round], i) => {
		round = round === undefined ? 1 : round;
		q.setFromEuler(e.set((rnd() - 0.5) * 0.3, rnd() * 6.28, (rnd() - 0.5) * 0.3));
		const sx = r * (1 + (1 - round) * 0.6), sz = r * (0.8 + rnd() * 0.3);
		m4.compose(p.set(x, r * sy * 0.25, z), q, s.set(sx, r * sy, sz));
		im.setMatrixAt(i, m4);
		const v = 0.5 + rnd() * 0.16, m = rnd() < moss ? 0.035 + rnd() * 0.05 : 0;
		im.setColorAt(i, c.setRGB(v * 0.97 - m * 0.3, v * 0.98 + m, v * 0.94 - m, THREE.SRGBColorSpace));
	});
	im.castShadow = true;
	im.receiveShadow = true;
	Gfx.add(im);
	return im;
}

// Bastu/ (the last two photos): grass down to the water, big rounded boulders and flat slabs of rock at the edge and a
// little sandy beach between them where you walk out for the evening dip.
function makeShore() {
	const S = W.bastu.beach;
	const rnd = PG.mulberry32(616);
	// x, z, radius, height scale, flatness (1 round, 0.4 a slab)
	const stones = [
		[S.x + 1.9, S.z - 3.4, 1.05, 0.7, 1], [S.x + 1.4, S.z - 4.8, 0.75, 0.75, 1], [S.x + 0.6, S.z - 2.3, 0.7, 0.35, 0.5],
		[S.x + 2.4, S.z - 2.1, 0.5, 0.45, 0.8], [S.x + 3.0, S.z - 3.0, 0.45, 0.5, 1], [S.x - 0.4, S.z - 3.4, 0.4, 0.6, 1],
		[S.x + 0.2, S.z + 2.6, 0.9, 0.7, 1], [S.x - 0.6, S.z + 3.6, 0.6, 0.65, 1], [S.x + 1.2, S.z + 3.3, 0.55, 0.3, 0.5],
		[S.x + 1.7, S.z + 2.2, 0.4, 0.4, 0.8], [S.x - 0.9, S.z + 2.2, 0.35, 0.5, 1], [S.x + 3.6, S.z + 1.2, 0.35, 0.45, 1],
	];
	addStones(stones, rnd, 0.3);
	// Sand that fades out on land and shows through the shallow water.
	const cv = document.createElement('canvas');
	cv.width = cv.height = 64;
	const ctx = cv.getContext('2d');
	const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
	grd.addColorStop(0, 'rgba(196,176,128,0.95)');
	grd.addColorStop(0.55, 'rgba(190,170,122,0.8)');
	grd.addColorStop(1, 'rgba(180,160,115,0)');
	ctx.fillStyle = grd;
	ctx.fillRect(0, 0, 64, 64);
	const tex = new THREE.CanvasTexture(cv);
	tex.colorSpace = THREE.SRGBColorSpace;
	const sand = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
	sand.position.set(S.x + 0.8, 0.06, S.z);
	sand.scale.set(6, 1, 7);
	sand.receiveShadow = true;
	Gfx.add(sand);
}

// ---------- Sopkärl ----------
function makeBins() {
	const B = W.bins;
	const proto = Gfx.makeObject([].concat(M.cylinder(0, 0, 0, 1.1, 0.42, 10, '#2f6e3b', { top: '#245a2f' }), M.box(-0.45, -0.45, 1.1, 0.45, 0.45, 1.18, '#1f4a28')));
	const bins = [0, 1, 2].map((i) => {
		const g = proto.clone();
		Gfx.place(g, B.x - 1.3 + i * 1.3, B.z, 0);
		Gfx.add(g);
		return g;
	});
	updaters.push(() => {
		const lift = PG.state && PG.state.binLift ? PG.state.binLift : 0;
		bins.forEach((g, i) => {
			g.position.z = B.z + lift * 0.9;
			g.position.y = lift * 1.6;
			g.rotation.x = lift * 1.2;
		});
	});
}

// ---------- Parkeringen utanför portalen ----------
// A parked car along local x (nose at +x): estate, suv or van.
function carFaces(kind, color) {
	const L = kind === 'van' ? 4.4 : 4.7, Wd = 1.86, h0 = 0.32;
	const roofH = kind === 'van' ? 1.85 : kind === 'suv' ? 1.72 : 1.48, beltH = kind === 'van' ? 1.05 : 0.95;
	const hl = L / 2, hw = Wd / 2;
	const f = [];
	const body = M.box(-hl, -hw, h0, hl, hw, beltH, color);
	f.push(...body);
	// Cabin: from behind the bonnet to the tail (the van is a box all the way).
	const c0 = -hl + (kind === 'van' ? 0.05 : 0.25), c1 = hl - (kind === 'van' ? 0.9 : 1.45);
	const cab = M.box(c0, -hw + 0.08, beltH, c1, hw - 0.08, roofH, color);
	const GL = '#27313a';
	for (const face of cab) {
		const [fw, fh] = M.faceSize(face);
		if (face.side === 'n' || face.side === 's') {
			if (kind === 'van') M.decal(face, face.side === 's' ? fw - 1.25 : 0.15, 0.12, face.side === 's' ? fw - 0.15 : 1.1, fh - 0.12, GL, 'window');
			else M.decal(face, 0.12, 0.1, fw - 0.12, fh - 0.1, GL, 'window');
		}
		if (face.side === 'e') M.decal(face, 0.1, 0.06, fw - 0.1, fh - 0.08, GL, 'window');
		if (face.side === 'w' && kind !== 'van') M.decal(face, 0.2, 0.1, fw - 0.2, fh * 0.65, GL, 'window');
	}
	f.push(...cab);
	// Windscreen slope from the bonnet up to the roof.
	f.push({ p: [[c1, -hw + 0.08, roofH], [c1, hw - 0.08, roofH], [c1 + 0.55, hw - 0.08, beltH], [c1 + 0.55, -hw + 0.08, beltH]], c: PG.hex2rgb(GL), n: M.norm([0.42, 0, 0.55]) });
	const front = body.find((x) => x.side === 'e'), back = body.find((x) => x.side === 'w');
	M.decal(front, 0.12, 0.08, 0.42, 0.24, '#e8e6dc');
	M.decal(front, Wd - 0.42, 0.08, Wd - 0.12, 0.24, '#e8e6dc');
	M.decal(front, 0.55, 0.3, Wd - 0.55, 0.5, '#2a2a2a');
	M.decal(back, 0.1, 0.1, 0.36, 0.3, '#b02a20');
	M.decal(back, Wd - 0.36, 0.1, Wd - 0.1, 0.3, '#b02a20');
	if (kind === 'van') M.decal(body.find((x) => x.side === 'n'), 1.0, 0.12, 3.0, 0.35, '#c0392b');
	for (const wx of [-hl + 0.8, hl - 0.85]) for (const wz of [-hw + 0.05, hw - 0.05]) {
		f.push(...M.hcylinder(wz - 0.12, wz + 0.12, wx, 0.33, 0.33, 9, '#1c1c1c', '#7b7d7e').map(swapXZ));
	}
	return f;
}

function makeParking() {
	const P = W.parking;
	for (const [x, z, h, kind, color] of P.cars) {
		const car = Gfx.makeObject(carFaces(kind, color));
		Gfx.place(car, x, z, 0, h);
		Gfx.add(car);
	}
	addStones(P.stones.map((s) => [s[0], s[1], s[2], s[3], s[2] > 1 ? 0.6 : 1]), PG.mulberry32(733), 0.7);
	// Yellow barrier across the track to the sauna (Bastu/ and Parkering/), with the round sign that forbids motor
	// vehicles hanging in the middle. Built across local z, the track runs along local x.
	const B = P.barrier, Y = '#f0c419';
	const f = [].concat(
		M.box(-0.07, -2.55, 0, 0.07, -2.41, 1.0, Y), M.box(-0.08, 2.35, 0, 0.08, 2.51, 1.15, Y),
		M.box(-0.3, 2.35, 1.0, 0.3, 2.51, 1.13, Y),
		M.box(-0.05, -2.62, 0.92, 0.05, 2.43, 1.02, Y),
	);
	// Sign: red ring, yellow middle, red bar, both sides.
	const disc = (r, c, o, ang0) => {
		const pts = [];
		for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + (ang0 || 0); pts.push([o, -0.3 + Math.cos(a) * r, 0.97 + Math.sin(a) * r]); }
		return pts;
	};
	for (const sgn of [1, -1]) {
		const n = [sgn, 0, 0];
		f.push({ p: disc(0.27, '', sgn * 0.06), c: PG.hex2rgb('#c8281e'), n });
		f.push({ p: disc(0.2, '', sgn * 0.075), c: PG.hex2rgb('#f2cf2a'), n });
		f.push({ p: [[sgn * 0.085, -0.43, 1.02], [sgn * 0.085, -0.38, 0.97], [sgn * 0.085, -0.22, 1.08], [sgn * 0.085, -0.27, 1.13]].map((q) => [q[0], q[1], q[2] - 0.05]), c: PG.hex2rgb('#2a2a2a'), n });
		f.push({ p: [[sgn * 0.09, -0.46, 1.1], [sgn * 0.09, -0.42, 1.14], [sgn * 0.09, -0.14, 0.84], [sgn * 0.09, -0.18, 0.8]], c: PG.hex2rgb('#c8281e'), n });
	}
	const bar = Gfx.makeObject(f);
	Gfx.place(bar, B.x, B.z, 0, B.heading);
	Gfx.add(bar);
}

// ---------- Lyktstolpar ----------
function makeLamps() {
	const pole = Gfx.makeObject([].concat(M.cylinder(0, 0, 0, 3.6, 0.07, 6, '#2b2b2b'), M.box(-0.22, -0.22, 3.6, 0.22, 0.22, 3.95, '#2b2b2b', { top: '#1b1b1b' })));
	const glassMat = new THREE.MeshLambertMaterial({ color: Gfx.color([230, 220, 170]), emissive: new THREE.Color(1, 0.8, 0.5), emissiveIntensity: 0 });
	// Parkering/: a tall grey street lamp with a flat round shade on the island in the car park.
	const street = Gfx.makeObject([].concat(
		M.cylinder(0, 0, 0, 0.55, 0.15, 8, '#9a9890'), M.cylinder(0, 0, 0.55, 5.3, 0.065, 8, '#a9adae'),
		M.cylinder(0, 0, 5.3, 5.55, 0.05, 6, '#a9adae'), M.cylinder(0, 0, 5.55, 5.68, 0.46, 14, '#c3c6c4'),
	));
	const lamps = W.lamps.map(([x, z, kind]) => {
		const tall = kind === 'street';
		const g = (tall ? street : pole).clone();
		Gfx.place(g, x, z, 0);
		Gfx.add(g);
		const gh = tall ? 5.5 : 3.76;
		const glass = new THREE.Mesh(tall ? new THREE.CylinderGeometry(0.36, 0.36, 0.06, 14) : new THREE.BoxGeometry(0.34, 0.28, 0.34), glassMat);
		glass.position.set(x, gh, z);
		Gfx.add(glass);
		const light = Gfx.addPointLight(x, z, tall ? 5.0 : 3.5, 0xffd9a0, tall ? 24 : 18);
		const glow = Gfx.makeGlow(0xffd9a0, 3);
		glow.position.set(x, gh, z);
		Gfx.add(glow);
		return { light, glow };
	});
	updaters.push(() => {
		const on = PG.clamp((0.45 - L.day) * 3, 0, 1);
		glassMat.emissiveIntensity = on * 2;
		for (const l of lamps) { l.light.intensity = on * 30; l.glow.material.opacity = on * 0.8; }
	});
}

Objects.init = function () {
	makeBuildings();
	makeStoneWalls();
	makePortal();
	makeFlag();
	makeBrunn();
	makeDass();
	makeSolur();
	makeVedbod();
	makeBastu();
	makeBins();
	makeParking();
	makeLamps();
};

Objects.update = function (dt, t) {
	for (const u of updaters) u(dt, t);
};
