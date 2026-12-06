'use strict';
// Kartdata för Härsjösand (meter, tolkat från satellitbilden: 10 px = 1 m) samt vägfinning.
(function (PG) {
	const W = (PG.World = {});

	W.size = { w: 290, h: 190 };

	W.lawn = [
		[41, 58], [64, 55], [77, 62], [87.5, 64], [98, 62], [111, 59], [117, 50], [119, 34], [124, 27], [134, 25.5],
		[146, 27], [157, 30], [165, 39], [180, 41], [192, 45], [194, 62], [193, 77], [190.5, 85], [181, 90],
		[174.5, 93.5], [173.5, 99], [173.5, 104], [168, 106.6], [161, 107.2], [152, 107.6], [146, 108], [134, 107],
		[121, 106], [108, 103], [98, 98], [87.5, 85], [77, 85], [62, 103], [51.5, 100], [41, 95], [38.6, 77],
	];

	// Stora Härsjön. W.lake is the part inside the map; W.lakeFar is the whole lake out to the horizon.
	W.lake = [
		[300, 38], [283, 40], [268, 52], [247, 62], [237, 75], [233, 85], [232, 103], [227, 113], [224, 121],
		[225, 134], [227, 144], [221, 154], [218, 171], [216, 200], [300, 200],
	];
	W.lakeFar = [[900, -300], [330, -300], [300, 38]].concat(W.lake.slice(1, 14), [[232, 600], [900, 600]]);
	// Boktjärn, väster om lägergården (från hsandkarta.png, skala 0,3 m/px med Ladan som fixpunkt).
	// Utanför satellitbildens västkant, där bilden bara visar skog.
	W.boktjarn = [
		[-130, 50], [-100, 44], [-76, 49], [-62, 70], [-53, 88], [-44, 74], [-28, 55], [-13, 49.5], [-8, 51.5],
		[-5, 64], [-6.5, 94], [-8, 112], [-4, 135], [-2, 160], [0, 185], [5, 205], [10, 240], [12, 300],
		[-60, 320], [-100, 220], [-125, 130],
	];
	W.waters = [W.lakeFar, W.boktjarn];

	W.roadOuter = [[163, 195], [161, 165], [158, 148], [155.5, 138], [154.5, 132]];
	W.roadInner = [
		[154.5, 132], [153.5, 127.5], [151, 122], [150, 114], [148, 104], [145, 93], [142.5, 80], [140.5, 71],
		[134, 67.5], [126, 66], [121.5, 61], [121.5, 53], [124, 49],
	];
	W.footpaths = [
		[[192, 81], [197, 92], [203, 103], [206, 108.5], [207.9, 111.6]],
		[[207.9, 111.6], [210.8, 113.6], [217, 114.6], [224.4, 116.6]],
		[[140, 53], [142, 46], [141, 36], [138, 29.5], [133, 28], [131, 25]],
	];
	// Sopbilens tur på gräsmattan när portalen står öppen.
	W.joyride = [
		[154.5, 132], [153.5, 127.5], [151, 122], [150, 114], [148, 104], [145, 93], [152, 86], [164, 82],
		[176, 76], [182, 66], [176, 57], [163, 60], [156, 70], [150, 82], [146, 94], [148, 104], [150, 114],
		[151, 122], [153.5, 127.5], [154.5, 132],
	];

	W.portal = { x: 154.5, z: 132, half: 3.0 };
	W.brunn = { x: 135.5, z: 50.5 };
	W.flag = { x: 168, z: 69 };
	// Bastu/: long side north-south, shed roof falling to the east, a covered porch with the doors in the north-east corner,
	// open towards the lake. No jetty: you walk down to a little beach between some big stones and wade out.
	// size is the model (6 m long, 4.2 m deep) before it is turned by rot; w and d are the footprint in the world.
	// porch is where people go in and out, beach the water's edge, swim where they swim.
	W.bastu = {
		x: 207, z: 116, size: [6, 4.2], rot: Math.PI / 2, w: 4.2, d: 6,
		porch: { x: 208, z: 114 }, beach: { x: 224.4, z: 116.6 }, swim: { x: 228.6, z: 116.6 },
	};
	// Toalett/ and satellitbild 4: small red house with the ridge north-south, two toilet doors on the north gable.
	// door is where people stand to go in, out the outward direction of that wall.
	W.dass = { x: 150.5, z: 38, w: 4, d: 5, door: { x: 150.5, z: 34.3 }, out: [0, -1] };
	// Solur/: armillary sundial on a big flat boulder on the lawn between Ladan and Storstugan (satellitbild 4).
	W.solur = { x: 155.6, z: 79.3, w: 2.8, d: 1.4, rot: -0.25 };
	W.vedbod = { x: 127, z: 21.5, w: 6, d: 13 };
	W.chopBlock = { x: 132.2, z: 22.5 };
	// Parkering/: the bins stand in a row along the fence just east of the portal, outside it.
	W.bins = { x: 160, z: 133.7 };
	// Parkering/ and satellitbild 1: outside the portal the gravel widens to a car park and turning place around an island
	// shaped like a drop, round to the north and pointed to the south, with a street lamp, a pine, a birch and mossy stones.
	// Cars drive on both sides of it. From the north end of the east side a forest track with a yellow barrier goes down
	// to the sauna. cars: x, z, heading (radians, 0 = nose east), kind, color. stones: x, z, radius, height scale.
	W.parking = {
		area: [
			[147, 134], [152, 133], [160, 132.8], [168, 132.6], [174, 132.4], [176.2, 130.8], [178.8, 132.6], [179.2, 137.8],
			[176.4, 140.5], [176.4, 147], [173.6, 152.5], [168, 156.5], [163.5, 161.5], [158.2, 161.5], [153.5, 154],
			[149, 143], [146.5, 137.5],
		],
		island: (() => {
			const pts = [];
			for (let i = 0; i <= 10; i++) { const a = -(i / 10) * Math.PI; pts.push([166 + 2.4 * Math.cos(a), 139.5 + 2.4 * Math.sin(a)]); }
			return pts.concat([[163.8, 142.5], [165, 147], [166.8, 152], [167.9, 147], [168.6, 142.5]]);
		})(),
		lamp: [166.9, 140.9],
		trees: [[166.2, 145.6, 6], [165.1, 141.7, 8]],
		stones: [[167.5, 142.3, 0.55, 0.9], [165.3, 143.9, 1.2, 0.3], [165.9, 148.6, 0.5, 0.6], [174.4, 129.6, 1.25, 0.75], [177.8, 133.9, 0.8, 0.4]],
		cars: [
			[161.2, 139.6, 0, 'estate', '#7d6a55'], [174.5, 141.5, Math.PI / 2, 'suv', '#b9bcbf'],
			[174.5, 146.6, Math.PI / 2, 'estate', '#6d7378'], [177.2, 136.6, Math.PI / 2 + 0.2, 'van', '#e6e4dc'],
		],
		track: [[174.5, 133.4], [178.4, 130.9], [186, 126.6], [194.5, 121.6], [200, 118.4], [202.6, 117]],
		barrier: { x: 177.9, z: 131.2, heading: -0.57 },
		// Centre line of the turn round the island, from the bins by the portal and back out to the road (actors.js).
		loop: [
			[155.6, 134.8], [157.2, 134.5], [160, 134.5], [163, 134.5], [167, 134.6], [170.4, 135.6], [172.2, 138.2],
			[172.4, 142], [172.2, 146.5], [171, 150.5], [168.4, 154.2], [164.8, 157.6], [162.2, 160.8], [161, 165], [163, 195],
		],
	};
	W.canoeRack = { x: 230.5, z: 63 };
	W.mowerHome = { x: 156, z: 39.5 };
	W.lamps = [[158.6, 130.6], [150.5, 67], [202.5, 110], [W.parking.lamp[0], W.parking.lamp[1], 'street']];
	// Stenmurar norr om garaget, på båda sidor om vägen (syns tydligt i satellitbild 1).
	W.stoneWalls = [
		[[102.4, 118.8], [110.8, 116], [118, 114.4], [128, 113.6], [136, 112], [145.6, 110]],
		[[151.6, 108.6], [159.5, 108.9]],
	];
	W.lawnTrees = [[185, 76, 0], [118, 97, 8], [104, 95, 9], [92, 87, 6], [70, 70, 8], [189, 50, 9]];

	// cx, cz, w (x), d (z), wall height, ridge height, ridge axis, wall, roof. Names from hsandkarta.png, footprints from the
	// satellite images, looks from the photos in references/<house>.
	// Optional: parts (several volumes; shed: true gives a lean-to roof falling to the south; hw/hr default to the house's),
	// oneRoof (one gable roof over all parts, for houses with an indented corner), bay (meters of open shed at the north end,
	// under the same roof), walls (per side: door, doors, windows, winTop, recess, recessC, lowDoor, plinthH, noWindows),
	// chimneys [x, z, color, size, extra height], tiles or metal (roof look), barge (gable board color), plinth, plinthH,
	// paving [[x0, z0, x1, z1]] (flagstones, house-local), rot (radians, turns the house around its center),
	// door (where people go in and out). type and info are shown in the detail view when the house is clicked.
	W.buildings = [
		{
			// Ladan/: open porch in the west part of the south side under a lowered roof, flagstone patio in front of it,
			// front door with a dormer above on the north side, outside stairs to a loft balcony on the east gable.
			id: 'ladan', name: 'Ladan', cx: 139, cz: 59, w: 21, d: 10, hw: 3.1, hr: 6.9, ridge: 'x', wall: '#8e2b1f', roof: '#b4532f', tiles: true,
			plinth: '#a19d93', plinthH: 0.4,
			door: { x: 135.25, z: 65.6 },
			chimneys: [[1.0, 0, '#8a3a2a', 0.36], [-9.5, 2.6, '#e8e4da', 0.42, 0.7]],
			walls: {
				s: { door: 6.75, doorW: 0.95, doorC: '#cfd2cd', recess: [3.5, 10], recessC: '#d9dcd8', windows: [{ u: 1.8, w: 1.2 }, { u: 8.6, w: 0.9 }, { u: 15.4, w: 1.3 }] },
				n: { door: 14.1, doorW: 0.9, doorC: '#e8e4da', windows: [{ u: 5.5, w: 1.2 }, { u: 12.1, w: 1.0 }, { u: 15.6, w: 1.0 }, { u: 18.7, w: 1.2 }] },
				e: { windows: [{ u: 2.5, w: 1.2 }, { u: 7.5, w: 1.2 }] },
				w: { windows: [{ u: 4.0, w: 1.1 }] },
			},
			paving: [[-8.6, 6.1, 1.0, 8.4]],
			type: 'Sovhus',
			info: 'Den långa röda ladan med tegeltak mitt på lägergården. I västra delen av södersidan finns en öppen veranda med vita stolpar under ett nedsläppt tak, och framför den en stenlagd uteplats. På norrsidan sitter en takkupa ovanför ytterdörren, och på östra gaveln går en yttertrappa upp till en balkong vid loftet. Trekammarbrunnen ligger strax norr om ladan, och sugbilen ställer sig på vägen väster om den när brunnen ska tömmas. Det här var ladan där kossorna var.',
		},
		{
			// Verktygsboden/: rough red boards, black corrugated metal roof, door with metal steps on the east gable,
			// two small windows on the south side and a woodshed under its own little roof on the north side.
			id: 'verktyg', name: 'Verktygsboden', cx: 132.5, cz: 38.6, w: 8.2, d: 5.6, hw: 2.5, hr: 4.4, ridge: 'x', wall: '#8a2c20', roof: '#3d4044', metal: true,
			plinth: '#8f8c84', plinthH: 0.25,
			walls: {
				e: { door: 2.8, doorW: 0.9, doorH: 2.0, doorC: '#d9dcd9', noWindows: true },
				s: { door: false, winTop: 0.5, windows: [{ u: 1.3, w: 0.45 }, { u: 2.3, w: 0.45 }] },
				n: { noWindows: true },
				w: { noWindows: true },
			},
			type: 'Förråd',
			info: 'Röd bod av grova brädor med svart plåttak, mellan vedboden och ladan. Dörren sitter på östra gaveln, med en liten trappa av metall. På norrsidan finns ett vedskjul under ett eget litet tak. Här förvaras verktygen.',
		},
		{
			// Lillstugan/: dark tiles, white rendered plinth, entrance in an indented corner porch (south-east) with a railing
			// and wide steps. The ground falls to the west, where a black cellar door sits in the white stone foundation.
			id: 'lillstugan', name: 'Lillstugan', cx: 172, cz: 48.5, w: 11, d: 7.4, hw: 3.2, hr: 5.4, ridge: 'x', wall: '#8e2b1f', roof: '#4a3a33', tiles: true,
			plinth: '#e6e2d8', plinthH: 0.7, oneRoof: true, chimneys: [[-0.8, 0, '#6b6b68', 0.18]],
			door: { x: 175.6, z: 53.0 },
			parts: [
				{
					dx: 0, dz: -0.95, w: 11, d: 5.5,
					walls: {
						n: { windows: [{ u: 1.4, w: 0.6 }, { u: 2.9, w: 0.9 }, { u: 5.0, w: 1.6 }] },
						s: { door: 9.1, doorW: 0.9, doorC: '#9a7650', noWindows: true },
						e: { noWindows: true },
						w: { plinthH: 1.5, windows: [{ u: 2.0, w: 0.8 }], lowDoor: { u: 2.9, w: 0.75, h: 1.4, c: '#232323' } },
					},
				},
				{
					dx: -1.55, dz: 2.75, w: 7.9, d: 1.9,
					walls: { s: { windows: [{ u: 3.6, w: 0.7 }, { u: 5.6, w: 1.5 }] }, e: { noWindows: true }, n: { noWindows: true }, w: { plinthH: 1.5, noWindows: true } },
				},
			],
			type: 'Sovhus',
			info: 'Liten röd stuga med mörkt tegeltak och vit sockel i norra delen av gården. Entrén ligger på en indragen veranda med räcke i husets sydöstra hörn och nås via en bred trätrappa. Marken sluttar mot väster, där en svart källardörr sitter i den vitkalkade stenfoten. Huset byggdes på grunden av den gamla lillstugan som förstördes i en brand.',
		},
		{
			// Kanothuset/: weathered red walls, mossy tiles, white barge boards. Two pairs of wide doors on the east side
			// (towards the lake and the canoe rack); the north end is an open shed with canoes behind site fencing.
			id: 'kanot', name: 'Kanotförrådet', cx: 220, cz: 62, w: 11, d: 15.4, hw: 2.9, hr: 6.0, ridge: 'z', wall: '#8a2e22', roof: '#6f5a4b', tiles: true,
			plinth: '#9a968c', plinthH: 0.25, noWindows: true, bay: 4.2,
			walls: {
				e: { doors: [{ u: 3.0, w: 3.2, h: 2.5 }, { u: 7.6, w: 3.2, h: 2.5 }], doorC: '#7e2a1f' },
				s: { door: false },
			},
			type: 'Förråd',
			info: 'Kanotförrådet står nere vid Stora Härsjön, med mossigt tegeltak och vita vindskivor. På östra långsidan finns två par breda portar, och längst i norr är huset öppet som ett skjul där kanoterna ligger bakom byggstängsel. Några kanoter ligger också uppochnedvända på marken vid södra gaveln och på stället utanför.',
		},
		{
			// Storstugan/ and satellitbild 4: main body with the ridge east-west, a lower cross gable to the north-west and a
			// low addition with its own gable roof on the south side. Double doors and deck on the north side, a ramp along
			// the cross gable down to the flagstones, a spiral staircase to a balcony on the east gable.
			id: 'storstugan', name: 'Storstugan', cx: 165.2, cz: 100, w: 14.4, d: 7.6, hw: 4.3, hr: 8.2, ridge: 'x', wall: '#8e2b1f', roof: '#45393a', tiles: true,
			plinth: '#d6d2c8', plinthH: 0.35,
			door: { x: 166.4, z: 95.2 },
			paving: [[-10.5, -8.9, -7.3, -5.0], [-7.3, -6.0, -6.6, -5.0]],
			parts: [
				{
					dx: 0, dz: 0, w: 14.4, d: 7.6, hw: 4.3, hr: 8.2, ridge: 'x',
					walls: {
						n: { doors: [{ u: 6.0, w: 1.7, h: 2.1 }], doorC: '#c49a62', winTop: 2.2, windows: [{ u: 2.8, w: 1.0 }] },
						s: { door: false, winTop: 2.2, windows: [{ u: 2.2 }, { u: 13.0 }] },
						e: { winTop: 2.2, windows: [{ u: 3.8 }] },
						w: { winTop: 2.2, windows: [{ u: 3.9, w: 1.1 }] },
					},
				},
				{
					dx: -4.0, dz: -3.25, w: 5.2, d: 5.5, hw: 4.3, hr: 7.0, ridge: 'z',
					walls: { n: { door: false, winTop: 2.2, windows: [{ u: 2.6 }] }, w: { noWindows: true }, e: { door: 4.4, doorW: 0.9, doorC: '#ece9e2', noWindows: true }, s: { noWindows: true } },
				},
				{
					dx: 1.0, dz: 5.1, w: 6.4, d: 2.6, hw: 2.6, hr: 3.7, ridge: 'z',
					walls: { s: { noWindows: true }, e: { windows: [{ u: 1.3, w: 0.6 }] }, w: { windows: [{ u: 1.3, w: 0.6 }] }, n: { noWindows: true } },
				},
			],
			type: 'Sovhus',
			info: 'Den största stugan, i ett och ett halvt plan, med mörkt tegeltak. Huvudbyggnaden har nocken i öst–västlig riktning och en lägre tvärgavel mot gräsmattan i nordväst. Huvudentrén med dubbeldörrar ligger på norrsidan vid altanen, som har räcke och en ramp ner mot stenläggningen. På östra gaveln går en spiraltrappa upp till en balkong på övervåningen, och mitt på södersidan sitter en låg tillbyggnad med eget sadeltak. Huset är flyttat i bitar från ett hus i Lindome. Den gamla Storstugan i stockvirke är riven.',
		},
		{
			// Satellitbild 1 och 4: rött tegeltak med nock nord–syd, något vridet. Portarna mot vägen i öster.
			id: 'garaget', name: 'Garaget', cx: 142.8, cz: 125.2, w: 7.4, d: 9.6, hw: 3.0, hr: 5.6, ridge: 'z', rot: -0.18, wall: '#8e2b1f', roof: '#b4532f', tiles: true,
			walls: {
				e: { doors: [{ u: 2.55, w: 2.7, h: 2.45 }, { u: 7.05, w: 2.7, h: 2.45 }], doorC: '#7e2419', windows: [] },
				n: { door: 2.0, doorW: 0.9, windows: [{ u: 5.2 }] },
				s: { door: false, windows: [{ u: 3.7 }] },
				w: { windows: [{ u: 2.6 }, { u: 7.0 }] },
			},
			type: 'Garage',
			info: 'Rött garage med tegeltak vid vägen precis innanför portalen. Huset står lite snett mot vägen, med de breda portarna åt öster. Norr om garaget går en stenmur, och på andra sidan vägen fortsätter muren fram mot Storstugan.',
		},
	];
	W.sleepHouses = ['ladan', 'lillstugan', 'storstugan'];

	// Small buildings that are modelled separately (objects.js) but get the same detail view as the houses.
	W.structures = [
		{
			id: 'vedbod', name: 'Vedboden', type: 'Vedbod', size: [6, 13], height: 2.8, task: 'vedbod',
			info: 'Den långa vedboden med vitt tak längst norrut på gården. Utanför står huggkubben där funktionärerna hugger ved. Veden körs med skottkärra hela vägen ner till bastun.',
		},
		{
			id: 'dass', name: 'Utedasset', type: 'Dass', size: [4, 5], height: 3.6, ridge: 'z', task: 'dass',
			info: 'Litet rött dass med tegeltak. På norra gaveln sitter två toalettdörrar med röda hjärtan, och en tredje dörr finns på västra långsidan. När tunnan är full bär en funktionär den till trekammarbrunnen.',
		},
		{
			id: 'bastu', name: 'Bastun', type: 'Bastu', size: W.bastu.size, rot: W.bastu.rot, height: 2.95, task: 'bastu',
			// The porch is the cut-out corner (objects.js makeBastu), before the turn.
			parts: [{ dx: 1, dz: 0, w: 4, d: 4.2 }, { dx: -2, dz: 1.15, w: 2, d: 1.9 }],
			info: 'Vedeldad bastu nere vid Stora Härsjön, i svartbrun panel med mintgröna dörrar och ett lågt, mossigt pulpettak. I nordöstra hörnet är väggarna indragna till en liten uteplats under tak, öppen mot sjön, med trätrall, en vit stolpe, en stock att sitta på, livboj och klädkrokar. Taket lutar ner mot sjön, och skorstenen av rostfritt stål kommer ut genom södra gaveln. Det finns ingen brygga: till kvällsdoppet går man ner till en liten sandstrand mellan några stora stenar och vadar ut. Bastun ska vara minst 65° till kvällsdoppet kl 21.',
		},
		{
			id: 'solur', name: 'Soluret', type: 'Solur', size: [W.solur.w, W.solur.d], height: 1.3, rot: W.solur.rot,
			info: 'Ett armillarsolur i svart järn och koppar på ett stort, lavklätt flyttblock mitt på gräsmattan mellan ladan och Storstugan. Pilen pekar mot himmelens nordpol, och pilens skugga på kopparbandet visar soltiden.',
		},
	];

	// Wall rectangles in world coordinates (axis-aligned bounds; a turned house gets the bounds of the turned footprint).
	function partRects(b) {
		const parts = b.parts || [{ dx: 0, dz: 0, w: b.w, d: b.d }];
		const c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0);
		return parts.map((p) => {
			const xs = [], zs = [];
			for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
				const lx = p.dx + (u * p.w) / 2, lz = p.dz + (v * p.d) / 2;
				xs.push(b.cx + lx * c - lz * s);
				zs.push(b.cz + lx * s + lz * c);
			}
			return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
		});
	}
	// Flagstone areas next to the houses, in world coordinates (no grass grows there).
	W.pavings = [];
	for (const b of W.buildings) {
		b.rects = partRects(b);
		for (const [x0, z0, x1, z1] of b.paving || []) W.pavings.push([b.cx + x0, b.cz + z0, b.cx + x1, b.cz + z1]);
		b.bounds = {
			x0: Math.min(...b.rects.map((r) => r.x0)), x1: Math.max(...b.rects.map((r) => r.x1)),
			z0: Math.min(...b.rects.map((r) => r.z0)), z1: Math.max(...b.rects.map((r) => r.z1)),
		};
	}

	W.doorOf = function (b) {
		if (b.door) return b.door;
		return { x: b.cx, z: b.cz + b.d / 2 + 1.2 };
	};
	W.building = (id) => W.buildings.find((b) => b.id === id);
	W.structure = (id) => W.structures.find((s) => s.id === id);
	for (const s of W.structures) {
		s.cx = W[s.id].x;
		s.cz = W[s.id].z;
	}

	W.inLawn = (x, z) => PG.pointInPoly(x, z, W.lawn);
	W.inLake = (x, z) => PG.pointInPoly(x, z, W.lake);
	W.onParking = (x, z) => PG.pointInPoly(x, z, W.parking.area) && !PG.pointInPoly(x, z, W.parking.island);
	W.trackDist = (x, z) => PG.distToPolyline(x, z, W.parking.track);
	W.inWater = (x, z) => W.waters.some((p) => PG.pointInPoly(x, z, p));
	W.waterDist = (x, z) => Math.min(...W.waters.map((p) => PG.distToPolyEdge(x, z, p)));
	W.wallDist = (x, z) => Math.min(...W.stoneWalls.map((p) => PG.distToPolyline(x, z, p)));
	W.roadDist = (x, z) => Math.min(PG.distToPolyline(x, z, W.roadOuter), PG.distToPolyline(x, z, W.roadInner));
	W.inBuilding = function (x, z, m) {
		m = m || 0;
		for (const b of W.buildings) {
			for (const r of b.rects) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return b;
		}
		return null;
	};
	function inRect(x, z, cx, cz, w, d, m) {
		return Math.abs(x - cx) < w / 2 + m && Math.abs(z - cz) < d / 2 + m;
	}
	W.inStructure = function (x, z, m) {
		if (inRect(x, z, W.bastu.x, W.bastu.z, W.bastu.w, W.bastu.d, m)) return true;
		if (inRect(x, z, W.vedbod.x, W.vedbod.z, W.vedbod.w, W.vedbod.d, m)) return true;
		if (inRect(x, z, W.dass.x, W.dass.z, W.dass.w, W.dass.d, m)) return true;
		if (inRect(x, z, W.solur.x, W.solur.z, W.solur.w, W.solur.d + 0.4, m)) return true;
		return false;
	};
	W.onPaving = (x, z, m) => W.pavings.some((r) => x > r[0] - (m || 0) && x < r[2] + (m || 0) && z > r[1] - (m || 0) && z < r[3] + (m || 0));
	// A spot just outside the dass door; s spreads people along the wall.
	W.dassSpot = function (dist, s) {
		const D = W.dass, o = D.out;
		return [D.door.x + o[0] * dist - o[1] * (s || 0), D.door.z + o[1] * dist + o[0] * (s || 0)];
	};

	// ---------- Trees ----------
	W.trees = [];
	W.generateTrees = function () {
		const rnd = PG.mulberry32(1997);
		const S = 5.2;
		const near = (x, z, px, pz, r) => Math.hypot(x - px, z - pz) < r;
		for (let gz = -20; gz < 205; gz += S) {
			for (let gx = -20; gx < 310; gx += S) {
				const x = gx + (rnd() - 0.5) * S * 0.9;
				const z = gz + (rnd() - 0.5) * S * 0.9;
				// Keep trunks and crowns out of the water: no trees in a lake or right at the shore line.
				if (W.inWater(x, z) || W.waterDist(x, z) < 2.5) continue;
				if (W.wallDist(x, z) < 1.8) continue;
				const lawnEdge = PG.distToPolyEdge(x, z, W.lawn);
				if (W.inLawn(x, z)) continue;
				if (lawnEdge < 2.5 && rnd() < 0.7) continue;
				if (W.roadDist(x, z) < 4.5) continue;
				if (PG.pointInPoly(x, z, W.parking.area) || PG.distToPolyEdge(x, z, W.parking.area) < 2 || W.trackDist(x, z) < 3.2) continue;
				let onPath = false;
				for (const p of W.footpaths) if (PG.distToPolyline(x, z, p) < 2.6) onPath = true;
				if (onPath) continue;
				if (W.inBuilding(x, z, 3.5) || W.inStructure(x, z, 4)) continue;
				if (near(x, z, W.bastu.x, W.bastu.z, 8) || near(x, z, W.portal.x, W.portal.z, 7) || near(x, z, W.bins.x, W.bins.z, 4)) continue;
				if (near(x, z, W.brunn.x, W.brunn.z, 6) || near(x, z, W.chopBlock.x, W.chopBlock.z, 5)) continue;
				if (near(x, z, W.canoeRack.x, W.canoeRack.z, 5.5)) continue;
				// Open slope from the sauna down to the beach.
				if (x > 200 && x < 232 && z > 106 && z < 126) continue;
				let v;
				const r = rnd();
				if (lawnEdge < 12 && r < 0.3) v = 8 + (rnd() < 0.5 ? 0 : 1);
				else if (r < 0.08) v = 6 + (rnd() < 0.5 ? 0 : 1);
				else v = Math.floor(rnd() * 6);
				W.trees.push({ x, z, v, s: 0.8 + rnd() * 0.35 });
			}
		}
		for (const t of W.lawnTrees) W.trees.push({ x: t[0], z: t[1], v: t[2], s: 1.05 });
		for (const t of W.parking.trees) W.trees.push({ x: t[0], z: t[1], v: t[2], s: 0.95 });
	};

	// ---------- Navigation grid ----------
	const C = 2;
	const NAV = (W.nav = { C, gw: Math.ceil(W.size.w / C), gh: Math.ceil(W.size.h / C), cost: null, kind: null });
	// kind: 0 blocked, 1 road/path, 2 lawn, 3 forest
	W.buildNav = function () {
		const n = NAV.gw * NAV.gh;
		NAV.kind = new Uint8Array(n);
		for (let j = 0; j < NAV.gh; j++) {
			for (let i = 0; i < NAV.gw; i++) {
				const x = (i + 0.5) * C, z = (j + 0.5) * C;
				let k = 3;
				if (W.inLake(x, z)) k = 0;
				else if (W.inBuilding(x, z, 0.6) || W.inStructure(x, z, 0.3)) k = 0;
				else if (W.roadDist(x, z) < 2.6 || W.onParking(x, z) || W.trackDist(x, z) < 1.6) k = 1;
				else {
					let fp = false;
					for (const p of W.footpaths) if (PG.distToPolyline(x, z, p) < 1.4) fp = true;
					if (fp) k = 1;
					else if (W.inLawn(x, z)) k = 2;
				}
				if (k !== 1 && W.wallDist(x, z) < 1.0) k = 0;
				NAV.kind[j * NAV.gw + i] = k;
			}
		}
	};

	W.navKind = function (x, z) {
		const i = Math.floor(x / C), j = Math.floor(z / C);
		if (i < 0 || j < 0 || i >= NAV.gw || j >= NAV.gh) return 0;
		return NAV.kind[j * NAV.gw + i];
	};

	// opt.cart: wheelbarrow – forest is blocked and tall grass is expensive.
	// Grass close to the stuck limit counts as tall too, since it keeps growing during the trip.
	const CART_TALL = 60;
	function cartGrassCost(x, z) {
		const L = PG.Ground ? PG.Ground.grassAt(x, z) : 0;
		return L > PG.Ground.CART_LIMIT - 0.1 ? CART_TALL : 1 + L * 1.2;
	}
	function cellCost(idx, x, z, opt) {
		const k = NAV.kind[idx];
		if (k === 0) return -1;
		const cart = opt && opt.cart;
		if (k === 3) return cart ? -1 : 2.6;
		// Path cells can still overlap lawn cells with grass near the path edges.
		if (cart) return cartGrassCost(x, z);
		return k === 1 ? 1 : 1.2;
	}

	function nearestOpen(i, j, opt) {
		for (let r = 0; r < 8; r++) {
			for (let dj = -r; dj <= r; dj++) {
				for (let di = -r; di <= r; di++) {
					const a = i + di, b = j + dj;
					if (a < 0 || b < 0 || a >= NAV.gw || b >= NAV.gh) continue;
					if (cellCost(b * NAV.gw + a, (a + 0.5) * C, (b + 0.5) * C, opt) > 0) return [a, b];
				}
			}
		}
		return [i, j];
	}

	W.findPath = function (sx, sz, tx, tz, opt) {
		const gw = NAV.gw, gh = NAV.gh;
		let [si, sj] = nearestOpen(PG.clamp(Math.floor(sx / C), 0, gw - 1), PG.clamp(Math.floor(sz / C), 0, gh - 1), opt);
		let [ti, tj] = nearestOpen(PG.clamp(Math.floor(tx / C), 0, gw - 1), PG.clamp(Math.floor(tz / C), 0, gh - 1), opt);
		const start = sj * gw + si, goal = tj * gw + ti;
		const g = new Float32Array(gw * gh).fill(Infinity);
		const from = new Int32Array(gw * gh).fill(-1);
		const closed = new Uint8Array(gw * gh);
		const heap = new PG.Heap();
		g[start] = 0;
		heap.push(start, 0);
		const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
		let found = false;
		let iter = 0;
		while (heap.size() > 0 && iter++ < 20000) {
			const cur = heap.pop();
			if (closed[cur]) continue;
			if (cur === goal) { found = true; break; }
			closed[cur] = 1;
			const ci = cur % gw, cj = (cur / gw) | 0;
			for (const d of dirs) {
				const ni = ci + d[0], nj = cj + d[1];
				if (ni < 0 || nj < 0 || ni >= gw || nj >= gh) continue;
				const nidx = nj * gw + ni;
				if (closed[nidx]) continue;
				const cc = cellCost(nidx, (ni + 0.5) * C, (nj + 0.5) * C, opt);
				if (cc < 0) continue;
				if (d[2] > 1) {
					// No corner cutting past blocked cells (or past tall grass for the wheelbarrow).
					const ca = cellCost(cj * gw + ni, (ni + 0.5) * C, (cj + 0.5) * C, opt);
					const cb = cellCost(nj * gw + ci, (ci + 0.5) * C, (nj + 0.5) * C, opt);
					if (ca < 0 || cb < 0) continue;
					if (opt && opt.cart && cc < CART_TALL && (ca >= CART_TALL || cb >= CART_TALL)) continue;
				}
				const ng = g[cur] + cc * d[2] * C;
				if (ng < g[nidx]) {
					g[nidx] = ng;
					from[nidx] = cur;
					const hx = Math.abs(ni - ti), hz = Math.abs(nj - tj);
					heap.push(nidx, ng + (Math.max(hx, hz) + 0.414 * Math.min(hx, hz)) * C);
				}
			}
		}
		if (!found) return [[sx, sz], [tx, tz]];
		const cells = [];
		for (let c = goal; c !== -1; c = from[c]) cells.push(c);
		cells.reverse();
		const pts = cells.map((c) => [((c % gw) + 0.5) * C, (((c / gw) | 0) + 0.5) * C]);
		pts[0] = [sx, sz];
		pts.push([tx, tz]);
		return smoothPath(pts, opt);
	};

	function losOk(a, b, maxCost, opt) {
		const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
		// The wheelbarrow gets stuck on any tall cell it touches, so sample its lines densely.
		const n = Math.ceil(d / (C * (opt && opt.cart ? 0.1 : 0.5)));
		for (let s = 1; s < n; s++) {
			const x = a[0] + ((b[0] - a[0]) * s) / n, z = a[1] + ((b[1] - a[1]) * s) / n;
			const i = Math.floor(x / C), j = Math.floor(z / C);
			if (i < 0 || j < 0 || i >= NAV.gw || j >= NAV.gh) return false;
			const c = cellCost(j * NAV.gw + i, x, z, opt);
			if (c < 0 || c > maxCost) return false;
		}
		return true;
	}

	function smoothPath(pts, opt) {
		if (pts.length <= 2) return pts;
		const out = [pts[0]];
		let i = 0;
		while (i < pts.length - 1) {
			let j = pts.length - 1;
			const costAt = (p) => {
				const ii = Math.floor(p[0] / C), jj = Math.floor(p[1] / C);
				if (ii < 0 || jj < 0 || ii >= NAV.gw || jj >= NAV.gh) return 3;
				return Math.max(1.3, cellCost(jj * NAV.gw + ii, p[0], p[1], opt));
			};
			while (j > i + 1) {
				// Wheelbarrow: shortcuts may cross any grass it can push through, never tall grass.
				const maxCost = opt && opt.cart ? CART_TALL - 1 : Math.max(costAt(pts[i]), costAt(pts[j]));
				if (losOk(pts[i], pts[j], maxCost, opt)) break;
				j--;
			}
			out.push(pts[j]);
			i = j;
		}
		return out;
	}
})(window.PG);
