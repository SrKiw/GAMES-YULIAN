// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)

  // --- Every hero
  hit_grace: { value: 0.28, min: 0, max: 1, step: 0.02 },        // s untouchable after a hit
  crowd_slow: { value: 0.4, min: 0, max: 0.9, step: 0.05 },      // share of speed lost inside the crowd
  aa_heal: { value: 0.4, min: 0, max: 5, step: 0.1 },            // life won back per enemy cut
  melee_windup: { value: 0.09, min: 0.02, max: 0.5, step: 0.01 }, // s standing still before a blow lands
  // --- Swordsman, El Machetero
  sw_hp: { value: 110, min: 20, max: 400, step: 5 }, // life
  sw_speed: { value: 6.6, min: 3, max: 12, step: 0.1 }, // units/s
  sw_melee_range: { value: 3.0, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  sw_melee_damage: { value: 14, min: 1, max: 100, step: 1 },
  sw_melee_period: { value: 0.42, min: 0.15, max: 2, step: 0.02 }, // s between blows
  sw_melee_arc: { value: 95, min: 20, max: 180, step: 5 }, // degrees to each side
  sw_shot_range: { value: 5.5, min: 2, max: 18, step: 0.5 }, // units
  sw_shot_damage: { value: 13, min: 1, max: 100, step: 1 },
  sw_shot_period: { value: 0.95, min: 0.1, max: 3, step: 0.02 }, // s between shots
  // --- Archer, La Gavillera
  ar_hp: { value: 80, min: 20, max: 400, step: 5 }, // life
  ar_speed: { value: 7.8, min: 3, max: 12, step: 0.1 }, // units/s
  ar_melee_range: { value: 2.3, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  ar_melee_damage: { value: 11, min: 1, max: 100, step: 1 },
  ar_melee_period: { value: 0.4, min: 0.15, max: 2, step: 0.02 }, // s between blows
  ar_melee_arc: { value: 75, min: 20, max: 180, step: 5 }, // degrees to each side
  ar_shot_range: { value: 12.5, min: 2, max: 18, step: 0.5 }, // units
  ar_shot_damage: { value: 20, min: 1, max: 100, step: 1 },
  ar_shot_period: { value: 0.34, min: 0.1, max: 3, step: 0.02 }, // s between shots
  // --- Heavy, El Calderero
  he_hp: { value: 170, min: 20, max: 400, step: 5 }, // life
  he_speed: { value: 5.4, min: 3, max: 12, step: 0.1 }, // units/s
  he_melee_range: { value: 2.8, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  he_melee_damage: { value: 26, min: 1, max: 100, step: 1 },
  he_melee_period: { value: 0.8, min: 0.15, max: 2, step: 0.02 }, // s between blows
  he_melee_arc: { value: 110, min: 20, max: 180, step: 5 }, // degrees to each side
  he_shot_range: { value: 7.0, min: 2, max: 18, step: 0.5 }, // units
  he_shot_damage: { value: 26, min: 1, max: 100, step: 1 },
  he_shot_period: { value: 1.15, min: 0.1, max: 3, step: 0.02 }, // s between shots
  // --- Mago, La Rezadora
  ma_hp: { value: 85, min: 20, max: 400, step: 5 }, // life
  ma_speed: { value: 6.3, min: 3, max: 12, step: 0.1 }, // units/s
  ma_melee_range: { value: 2.6, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  ma_melee_damage: { value: 10, min: 1, max: 100, step: 1 },
  ma_melee_period: { value: 0.6, min: 0.15, max: 2, step: 0.02 }, // s between blows
  ma_melee_arc: { value: 180, min: 20, max: 180, step: 5 }, // degrees to each side
  ma_shot_range: { value: 9.0, min: 2, max: 18, step: 0.5 }, // units
  ma_shot_damage: { value: 16, min: 1, max: 100, step: 1 },
  ma_shot_period: { value: 0.62, min: 0.1, max: 3, step: 0.02 }, // s between shots
  // --- The keys (Swordsman until each class has its own)
  // --- Q: Tajo de San Miguel (piercing wave)
  q_cd: { value: 3, min: 0.2, max: 15, step: 0.1 },
  q_damage: { value: 30, min: 1, max: 200, step: 1 },
  q_range: { value: 12, min: 3, max: 25, step: 0.5 },
  q_width: { value: 1.7, min: 0.5, max: 5, step: 0.1 },          // half width
  q_speed: { value: 24, min: 5, max: 60, step: 1 },
  // --- W: Recortada bendita (cone, knockback)
  w_cd: { value: 5.5, min: 0.2, max: 20, step: 0.1 },
  w_damage: { value: 26, min: 1, max: 200, step: 1 },
  w_range: { value: 7.5, min: 2, max: 16, step: 0.5 },
  w_arc: { value: 32, min: 10, max: 90, step: 1 },               // degrees to each side
  w_knock: { value: 17, min: 0, max: 40, step: 1 },
  // --- E: Zafra en llamas (fire ring; the W detonates it)
  e_cd: { value: 9, min: 0.5, max: 30, step: 0.5 },
  e_dps: { value: 22, min: 1, max: 200, step: 1 },
  e_radius: { value: 3.2, min: 1, max: 8, step: 0.1 },
  e_time: { value: 4.5, min: 1, max: 12, step: 0.5 },            // s burning
  e_range: { value: 9, min: 2, max: 20, step: 0.5 },
  e_blast: { value: 60, min: 0, max: 300, step: 5 },             // damage when the W sets it off
  // --- R: Diluvio de machetes
  r_cd: { value: 38, min: 1, max: 120, step: 1 },
  r_damage: { value: 70, min: 1, max: 400, step: 5 },
  r_radius: { value: 6.5, min: 2, max: 14, step: 0.5 },
  r_blades: { value: 18, min: 3, max: 24, step: 1 },
  r_range: { value: 11, min: 2, max: 20, step: 0.5 },
  // --- D: Paso de galipote (dash) and F: Trago de mamajuana (heal)
  d_cd: { value: 5, min: 0.2, max: 60, step: 0.5 },
  d_dist: { value: 5.5, min: 2, max: 12, step: 0.5 },
  f_cd: { value: 26, min: 1, max: 120, step: 1 },
  f_heal: { value: 40, min: 5, max: 200, step: 5 },
  kill_refund: { value: 0.12, min: 0, max: 1, step: 0.01 },      // s off Q W E R D per kill

  // --- The horde
  run_length: { value: 210, min: 30, max: 900, step: 10 },       // s until the rooster crows
  horde_start: { value: 9, min: 0, max: 80, step: 1 },           // alive at once at 0:00
  horde_end: { value: 170, min: 10, max: 260, step: 5 },         // alive at once at the end
  spawn_start: { value: 3, min: 0.5, max: 30, step: 0.5 },       // per s
  spawn_end: { value: 13, min: 1, max: 60, step: 0.5 },
  surge_every: { value: 32, min: 8, max: 120, step: 1 },         // s between bell surges
  surge_size: { value: 22, min: 0, max: 80, step: 1 },
  zombie_hp: { value: 24, min: 1, max: 200, step: 1 },
  zombie_speed: { value: 2.7, min: 0.5, max: 8, step: 0.1 },
  zombie_speed_gain: { value: 1.3, min: 0, max: 5, step: 0.1 },  // added by the end
  zombie_damage: { value: 6, min: 0, max: 50, step: 1 },
  // --- Ciguapa
  cig_first: { value: 32, min: 0, max: 200, step: 1 },           // s
  cig_every: { value: 15, min: 3, max: 90, step: 1 },
  cig_hp: { value: 55, min: 5, max: 400, step: 5 },
  cig_damage: { value: 16, min: 0, max: 80, step: 1 },
  cig_warn: { value: 0.55, min: 0.1, max: 2, step: 0.05 },       // s of shriek before the leap
  // --- Bacá
  baca_first: { value: 65, min: 0, max: 200, step: 1 },          // s
  baca_every: { value: 28, min: 5, max: 120, step: 1 },
  baca_hp: { value: 300, min: 20, max: 2000, step: 10 },
  baca_damage: { value: 28, min: 0, max: 100, step: 1 },
  baca_warn: { value: 0.9, min: 0.2, max: 3, step: 0.05 },       // s pawing the ground before the charge
  baca_speed: { value: 18, min: 5, max: 40, step: 1 },           // charge, units/s

  // --- Look, feel, sound
  view_height: { value: 17, min: 10, max: 40, step: 0.5 },       // units seen top to bottom
  dither: { value: 1, min: 0, max: 1, step: 0.05 },              // 0 flat bands, 1 full pattern
  exposure: { value: 1, min: 0.3, max: 3, step: 0.05 },          // before the ACES curve
  fx_normal: { value: 1, min: 0, max: 3, step: 0.1 },            // normal mapping on the earth
  fx_ao: { value: 1, min: 0, max: 3, step: 0.1 },                // ambient occlusion
  fx_fog: { value: 1, min: 0, max: 3, step: 0.1 },               // volumetric fog near the ground
  fx_bloom: { value: 1, min: 0, max: 3, step: 0.1 },             // emissive bloom: fire, eyes, gold
  shake: { value: 1, min: 0, max: 3, step: 0.1 },
  hitstop: { value: 0.045, min: 0, max: 0.2, step: 0.005 },      // s the world freezes on a big hit
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
};
