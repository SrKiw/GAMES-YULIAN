// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-26
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (js/base.js); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)

  // --- Every hero
  hit_grace: { value: 0.28, min: 0, max: 1, step: 0.02 },        // s untouchable after a hit
  crowd_slow: { value: 0.4, min: 0, max: 0.9, step: 0.05 },      // share of speed lost inside the crowd
  aa_heal: { value: 0.4, min: 0, max: 5, step: 0.1 },            // life won back per enemy cut
  kill_refund: { value: 0.12, min: 0, max: 1, step: 0.01 },      // s off Q W E R D per kill (and off the beer)
  d_cd: { value: 5, min: 0.2, max: 60, step: 0.5 },              // Swordsman's dash; the others have theirs below
  d_dist: { value: 5.5, min: 2, max: 12, step: 0.5 },
  f_cd: { value: 26, min: 1, max: 120, step: 1 },                // the cure of everyone but the Swordsman
  f_heal: { value: 40, min: 5, max: 200, step: 5 },
  // --- Where a blow counts. Wider than the body for the enemies, narrower for the hero
  z_hit: { value: 0.76, min: 0.2, max: 2, step: 0.02 },          // cane cutter; its body is 0.5
  c_hit: { value: 0.78, min: 0.2, max: 2, step: 0.02 },          // ciguapa; 0.52
  b_hit: { value: 1.6, min: 0.4, max: 3, step: 0.05 },           // bacá; 1.2
  hero_hit: { value: 0.3, min: 0.1, max: 1, step: 0.02 },        // the hero; 0.4
  pick_slack: { value: 0.14, min: 0, max: 1, step: 0.02 },       // units round a figure where the mouse still points at it
  pick_stick: { value: 0.3, min: 0, max: 1, step: 0.02 },        // more, once it is the one pointed at
  // --- The blow
  melee_windup: { value: 0.07, min: 0.02, max: 0.5, step: 0.01 }, // s before the blade leaves
  sweep_time: { value: 0.12, min: 0.03, max: 0.5, step: 0.01 },  // s it takes to cross its arc
  combo_time: { value: 0.9, min: 0.2, max: 3, step: 0.05 },      // s without a blow and the chain starts over
  lunge: { value: 0.9, min: 0, max: 3, step: 0.1 },              // units he steps in so as not to fall short
  knock: { value: 7.5, min: 0, max: 40, step: 0.5 },               // units/s a plain blow pushes
  fin_damage: { value: 1.8, min: 1, max: 5, step: 0.1 },         // the third blow of the chain, times the first
  fin_knock: { value: 2.2, min: 1, max: 5, step: 0.1 },
  stagger: { value: 0.15, min: 0, max: 1, step: 0.01 },          // s an enemy loses to a plain blow
  baca_poise: { value: 7, min: 1, max: 40, step: 1 },            // plain blows in a row before the bacá gives
  shock_pass: { value: 0.55, min: 0, max: 1, step: 0.05 },       // share of the push an enemy hands on to the one behind

  // --- Swordsman, Aguesto Rodríguez
  sw_hp: { value: 110, min: 20, max: 400, step: 5 }, // life
  sw_speed: { value: 6.6, min: 3, max: 12, step: 0.1 }, // units/s
  sw_melee_range: { value: 3.0, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  sw_melee_damage: { value: 14, min: 1, max: 100, step: 1 },
  sw_melee_period: { value: 0.42, min: 0.15, max: 2, step: 0.02 }, // s between blows
  sw_melee_arc: { value: 95, min: 20, max: 180, step: 5 }, // degrees to each side
  sw_shot_range: { value: 5.5, min: 2, max: 18, step: 0.5 }, // units
  sw_shot_damage: { value: 13, min: 1, max: 100, step: 1 }, // what one body takes at mid range: a third in each pellet
  sw_shot_period: { value: 0.95, min: 0.1, max: 3, step: 0.02 }, // s between shots
  sw_pellets: { value: 7, min: 1, max: 24, step: 1 },
  sw_spread: { value: 17, min: 1, max: 60, step: 1 },            // degrees to each side
  // El jumo: the beer
  sw_beer_cd: { value: 14, min: 1, max: 60, step: 1 },
  sw_beer_heal: { value: 28, min: 0, max: 200, step: 2 },
  sw_jumo_time: { value: 14, min: 2, max: 60, step: 1 },         // s it lasts; another beer starts it over
  sw_jumo_damage: { value: 0.12, min: 0, max: 1, step: 0.01 },   // melee damage each beer adds
  sw_jumo_arc: { value: 0.08, min: 0, max: 0.5, step: 0.01 },    // arc and reach each beer adds
  sw_cold_time: { value: 4, min: 0, max: 20, step: 0.5 },        // s the cold bottle slows whoever touches him
  sw_cold_slow: { value: 0.55, min: 0, max: 0.95, step: 0.05 },
  // Q: Tajo de San Miguel (piercing wave)
  q_cd: { value: 3, min: 0.2, max: 15, step: 0.1 },
  q_damage: { value: 30, min: 1, max: 200, step: 1 },
  q_range: { value: 12, min: 3, max: 25, step: 0.5 },
  q_width: { value: 1.7, min: 0.5, max: 5, step: 0.1 },          // half width
  q_speed: { value: 24, min: 5, max: 60, step: 1 },
  // W: Los dos cañones (cone, knockback)
  w_cd: { value: 5.5, min: 0.2, max: 20, step: 0.1 },
  w_damage: { value: 26, min: 1, max: 200, step: 1 },
  w_range: { value: 7.5, min: 2, max: 16, step: 0.5 },
  w_arc: { value: 32, min: 10, max: 90, step: 1 },               // degrees to each side
  w_knock: { value: 23, min: 0, max: 60, step: 1 },
  // E: Quema de caña (fire ring; a shot sets it off)
  e_cd: { value: 9, min: 0.5, max: 30, step: 0.5 },
  e_dps: { value: 22, min: 1, max: 200, step: 1 },
  e_radius: { value: 3.2, min: 1, max: 8, step: 0.1 },
  e_time: { value: 4.5, min: 1, max: 12, step: 0.5 },            // s burning
  e_range: { value: 9, min: 2, max: 20, step: 0.5 },
  e_blast: { value: 60, min: 0, max: 300, step: 5 },             // damage when it is set off
  // R: Diluvio de machetes
  r_cd: { value: 38, min: 1, max: 120, step: 1 },
  r_damage: { value: 70, min: 1, max: 400, step: 5 },
  r_radius: { value: 6.5, min: 2, max: 14, step: 0.5 },
  r_blades: { value: 18, min: 3, max: 24, step: 1 },
  r_range: { value: 11, min: 2, max: 20, step: 0.5 },

  // --- Archer, Rudecindo Caldeiro
  ar_hp: { value: 95, min: 20, max: 400, step: 5 }, // life
  ar_speed: { value: 7.8, min: 3, max: 12, step: 0.1 }, // units/s
  ar_melee_range: { value: 2.3, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  ar_melee_damage: { value: 14, min: 1, max: 100, step: 1 },
  ar_melee_period: { value: 0.4, min: 0.15, max: 2, step: 0.02 }, // s between blows
  ar_melee_arc: { value: 75, min: 20, max: 180, step: 5 }, // degrees to each side
  ar_shot_range: { value: 12.5, min: 2, max: 18, step: 0.5 }, // units
  ar_shot_damage: { value: 29, min: 1, max: 100, step: 1 },
  ar_shot_period: { value: 0.34, min: 0.1, max: 3, step: 0.02 }, // s between shots
  ar_pierce: { value: 1, min: 0, max: 10, step: 1 },             // bodies a bolt goes through before it stops
  // The reload
  ar_mag: { value: 6, min: 1, max: 30, step: 1 },                // bolts
  ar_reload: { value: 1.5, min: 0.3, max: 5, step: 0.1 },        // s
  ar_mark: { value: 0.17, min: 0.02, max: 0.6, step: 0.01 },     // share of the bar that is golden
  ar_jam: { value: 0.6, min: 0, max: 3, step: 0.1 },             // s more when it is missed
  ar_light: { value: 0.14, min: 0, max: 1, step: 0.01 },         // speed each perfect reload adds, up to three
  ar_light_time: { value: 5, min: 1, max: 30, step: 0.5 },       // s
  ar_quick: { value: 0.25, min: 0, max: 2, step: 0.05 },         // faster fire of the next magazine
  // Q: Tesis de grado (goes through the whole line)
  ar_q_cd: { value: 3.5, min: 0.2, max: 15, step: 0.1 },
  ar_q_damage: { value: 38, min: 1, max: 200, step: 1 },
  ar_q_range: { value: 17, min: 3, max: 30, step: 0.5 },
  ar_q_width: { value: 0.55, min: 0.1, max: 3, step: 0.05 },     // half width
  // W: Espantá (back, and a fan of seven)
  ar_w_cd: { value: 6, min: 0.2, max: 20, step: 0.1 },
  ar_w_damage: { value: 20, min: 1, max: 200, step: 1 },         // each bolt
  ar_w_back: { value: 4.8, min: 0, max: 12, step: 0.2 },         // units
  ar_w_arc: { value: 27, min: 5, max: 90, step: 1 },             // degrees to each side
  // E: Barricada (a wall of tyres: nothing dead gets through)
  ar_e_cd: { value: 8, min: 0.5, max: 30, step: 0.5 },            
  ar_e_time: { value: 7, min: 1, max: 20, step: 0.5 },            
  ar_e_long: { value: 8, min: 2, max: 16, step: 0.5 },             // units
  ar_e_deep: { value: 1.1, min: 0.5, max: 6, step: 0.1 },         
  ar_e_life: { value: 400, min: 10, max: 3000, step: 10 },         // what it stands before it comes down
  ar_e_drop: { value: 24, min: 0, max: 200, step: 1 },           // to whoever is under it when it lands
  ar_e_range: { value: 8, min: 2, max: 20, step: 0.5 },           
  ar_e_dps: { value: 26, min: 1, max: 200, step: 1 },              // to whoever is against it once it burns
  ar_e_heat: { value: 1.6, min: 0, max: 6, step: 0.1 },            // units the fire reaches
  // R: Paro indefinido (the buses of a friend). D: La corrida
  ar_r_cd: { value: 38, min: 1, max: 120, step: 1 },              
  ar_r_time: { value: 5, min: 1, max: 20, step: 0.5 },             // s without reloading
  ar_r_rate: { value: 1.7, min: 1, max: 5, step: 0.1 },            // times the rate of fire
  ar_r_warn: { value: 0.85, min: 0.1, max: 4, step: 0.05 },        // s of horn before the first
  ar_r_buses: { value: 4, min: 1, max: 12, step: 1 },             
  ar_r_gap: { value: 0.55, min: 0.1, max: 3, step: 0.05 },         // s from one to the next
  ar_r_speed: { value: 26, min: 5, max: 60, step: 1 },            
  ar_r_wide: { value: 1.5, min: 0.5, max: 5, step: 0.1 },          // half width of what they run over
  ar_r_damage: { value: 70, min: 1, max: 600, step: 5 },           // each bus
  ar_d_cd: { value: 3, min: 0.2, max: 60, step: 0.5 },
  ar_d_dist: { value: 7.5, min: 2, max: 14, step: 0.5 },

  // --- Heavy, La Masa Pérez
  he_hp: { value: 170, min: 20, max: 400, step: 5 }, // life
  he_guard: { value: 0.5, min: 0, max: 0.9, step: 0.05 }, // share of each blow he shrugs off
  he_speed: { value: 5.4, min: 3, max: 12, step: 0.1 }, // units/s
  he_melee_range: { value: 2.8, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  he_melee_damage: { value: 26, min: 1, max: 100, step: 1 },
  he_melee_period: { value: 0.8, min: 0.15, max: 2, step: 0.02 }, // s between blows
  he_melee_arc: { value: 110, min: 20, max: 180, step: 5 }, // degrees to each side
  he_shot_range: { value: 7.0, min: 2, max: 18, step: 0.5 }, // units
  he_shot_damage: { value: 26, min: 1, max: 100, step: 1 },
  he_shot_period: { value: 1.15, min: 0.1, max: 3, step: 0.02 }, // s between shots
  he_shot_blast: { value: 2.1, min: 0.5, max: 6, step: 0.1 },    // units the canister bursts
  // The ovation: 0 to 100
  he_cheer_hit: { value: 2.4, min: 0, max: 20, step: 0.1 },      // per enemy hit
  he_cheer_hurt: { value: 1.3, min: 0, max: 20, step: 0.1 },     // per point of life lost
  he_cheer_shout: { value: 90, min: 1, max: 100, step: 1 },        // the mark where he shouts
  he_cheer_damage: { value: 45, min: 1, max: 300, step: 5 },
  he_cheer_radius: { value: 3.6, min: 1, max: 10, step: 0.1 },
  // Q: Martinete (cone, lifts and stuns)
  he_q_cd: { value: 4.5, min: 0.2, max: 20, step: 0.1 },
  he_q_damage: { value: 34, min: 1, max: 200, step: 1 },
  he_q_range: { value: 6.5, min: 2, max: 16, step: 0.5 },
  he_q_arc: { value: 36, min: 10, max: 180, step: 1 },           // degrees to each side
  he_q_stun: { value: 0.8, min: 0, max: 4, step: 0.1 },
  // W: Gas lacrimógeno (held stream)
  he_w_cd: { value: 7, min: 0.2, max: 20, step: 0.1 },
  he_w_time: { value: 1.2, min: 0.2, max: 5, step: 0.1 },
  he_w_dps: { value: 55, min: 1, max: 300, step: 5 },
  he_w_range: { value: 6.5, min: 2, max: 16, step: 0.5 },
  he_w_arc: { value: 24, min: 5, max: 90, step: 1 },             // degrees to each side
  he_w_push: { value: 7, min: 0, max: 30, step: 0.5 },           // units/s
  he_w_walk: { value: 0.45, min: 0, max: 1, step: 0.05 },        // share of his speed while he holds it
  // E: Tope suicida (through them all, untouchable)
  he_e_cd: { value: 8, min: 0.5, max: 30, step: 0.5 },
  he_e_dist: { value: 10, min: 2, max: 20, step: 0.5 },
  he_e_speed: { value: 22, min: 5, max: 60, step: 1 },
  he_e_damage: { value: 40, min: 1, max: 300, step: 5 },
  he_e_width: { value: 0.9, min: 0.2, max: 3, step: 0.1 },       // half width
  // R: Desde la tercera cuerda (he jumps, and lands on everyone). D: Paso pesado
  he_r_cd: { value: 40, min: 1, max: 120, step: 1 },
  he_r_wait: { value: 0.5, min: 0.1, max: 2, step: 0.05 },       // s in the air
  he_r_radius: { value: 7, min: 2, max: 14, step: 0.5 },
  he_r_damage: { value: 130, min: 1, max: 600, step: 5 },
  he_d_cd: { value: 5, min: 0.2, max: 60, step: 0.5 },
  he_d_dist: { value: 3.6, min: 1, max: 12, step: 0.2 },

  // --- Mago, El Gurú Pedrito
  ma_hp: { value: 115, min: 20, max: 400, step: 5 }, // life
  ma_speed: { value: 6.3, min: 3, max: 12, step: 0.1 }, // units/s
  ma_melee_range: { value: 2.3, min: 1, max: 6, step: 0.1 }, // units, from the middle of the body
  ma_melee_damage: { value: 15, min: 1, max: 100, step: 1 },
  ma_melee_period: { value: 0.66, min: 0.15, max: 2, step: 0.02 }, // s between blows
  ma_melee_arc: { value: 180, min: 20, max: 180, step: 5 }, // degrees to each side
  ma_shot_range: { value: 9.0, min: 2, max: 18, step: 0.5 }, // units
  ma_shot_damage: { value: 18, min: 1, max: 100, step: 1 },
  ma_shot_period: { value: 0.62, min: 0.1, max: 3, step: 0.02 }, // s between shots
  ma_shot_splash: { value: 1.7, min: 0, max: 5, step: 0.1 },     // units the flare lights: half damage round the one it hits
  ma_novena: { value: 9, min: 1, max: 60, step: 1 },             // souls for a free key
  // Q: Cadena de oración (jumps from one to the next)
  ma_q_cd: { value: 3.2, min: 0.2, max: 15, step: 0.1 },
  ma_q_damage: { value: 30, min: 1, max: 200, step: 1 },
  ma_q_jumps: { value: 7, min: 1, max: 40, step: 1 },
  ma_q_range: { value: 9.5, min: 3, max: 20, step: 0.5 },
  ma_q_jump: { value: 4.6, min: 1, max: 12, step: 0.2 },         // units from one to the next
  // W: Limpia con sal (blow all round, then a circle that slows and burns)
  ma_w_cd: { value: 9, min: 0.2, max: 20, step: 0.1 },
  ma_w_damage: { value: 24, min: 1, max: 200, step: 1 },
  ma_w_radius: { value: 3.5, min: 1, max: 10, step: 0.1 },
  ma_w_time: { value: 4, min: 0.5, max: 15, step: 0.5 },
  ma_w_dps: { value: 16, min: 1, max: 200, step: 1 },
  ma_w_slow: { value: 0.6, min: 0, max: 0.95, step: 0.05 },
  // E: Altar en vivo (shoots on its own)
  ma_e_cd: { value: 12, min: 0.5, max: 40, step: 0.5 },
  ma_e_time: { value: 8, min: 1, max: 30, step: 0.5 },
  ma_e_period: { value: 0.36, min: 0.05, max: 3, step: 0.02 },
  ma_e_damage: { value: 18, min: 1, max: 200, step: 1 },
  ma_e_reach: { value: 9, min: 2, max: 20, step: 0.5 },          // units it shoots
  ma_e_range: { value: 7, min: 1, max: 20, step: 0.5 },          // units he can set it at
  // R: Despertar colectivo (draws them in, then bursts). D: Viaje astral
  ma_r_cd: { value: 40, min: 1, max: 120, step: 1 },
  ma_r_time: { value: 1.8, min: 0.3, max: 6, step: 0.1 },
  ma_r_pull: { value: 6.5, min: 0, max: 30, step: 0.5 },         // units/s
  ma_r_radius: { value: 7.5, min: 2, max: 16, step: 0.5 },
  ma_r_blast: { value: 4.6, min: 1, max: 14, step: 0.2 },        // radius of the burst
  ma_r_damage: { value: 110, min: 1, max: 600, step: 5 },
  ma_r_range: { value: 10, min: 1, max: 20, step: 0.5 },
  ma_d_cd: { value: 5.5, min: 0.2, max: 60, step: 0.5 },
  ma_d_dist: { value: 6.5, min: 2, max: 14, step: 0.5 },

  // --- The horde
  run_length: { value: 210, min: 30, max: 900, step: 10 },       // s until the rooster crows
  horde_start: { value: 9, min: 0, max: 80, step: 1 },           // alive at once at 0:00
  horde_end: { value: 170, min: 10, max: 260, step: 5 },         // alive at once at the end
  spawn_start: { value: 3, min: 0.5, max: 30, step: 0.5 },       // per s
  spawn_end: { value: 13, min: 1, max: 60, step: 0.5 },
  surge_every: { value: 32, min: 8, max: 120, step: 1 },         // s between bell surges
  surge_size: { value: 22, min: 0, max: 80, step: 1 },
  zombie_hp: { value: 24, min: 1, max: 200, step: 1 },
  zombie_speed: { value: 3.4, min: 0.5, max: 8, step: 0.1 },
  zombie_speed_gain: { value: 2.0, min: 0, max: 5, step: 0.1 },  // added by the end
  zombie_damage: { value: 12, min: 0, max: 50, step: 1 },
  zombie_warn: { value: 0.26, min: 0.05, max: 2, step: 0.02 },     // s with the arm up before it lands
  zombie_start: { value: 1.2, min: 0.2, max: 3, step: 0.02 },   // units past its own body where it raises the arm
  zombie_reach: { value: 1.2, min: 0.2, max: 3, step: 0.05 },   // units past its own body
  // --- The three sizes: the sweet potato did not feed them all the same
  small_size: { value: 0.72, min: 0.3, max: 1, step: 0.02 },      
  small_speed: { value: 1.5, min: 1, max: 4, step: 0.05 },         // times the plain one, like the rest
  small_life: { value: 0.5, min: 0.1, max: 2, step: 0.05 },       
  small_damage: { value: 0.6, min: 0.1, max: 2, step: 0.05 },     
  big_size: { value: 1.5, min: 1, max: 3, step: 0.05 },           
  big_speed: { value: 0.7, min: 0.2, max: 2, step: 0.05 },        
  big_life: { value: 4, min: 1, max: 20, step: 0.5 },             
  big_damage: { value: 2, min: 1, max: 6, step: 0.1 },            
  big_warn: { value: 0.62, min: 0.1, max: 2, step: 0.02 },         // s with the arm up
  big_poise: { value: 1.7, min: 0, max: 6, step: 0.1 },            // weight of blow it takes to stagger one
  big_xp: { value: 5, min: 1, max: 40, step: 1 },                  // f.xp: what one is worth, in plain ones
  size_vary: { value: 0.08, min: 0, max: 0.4, step: 0.01 },        // share the plain ones differ in size and pace
  small_first: { value: 35, min: 0, max: 300, step: 5 },           // s
  small_share: { value: 0.2, min: 0, max: 1, step: 0.01 },         // of those who come, halfway through the night
  big_first: { value: 65, min: 0, max: 300, step: 5 },            
  big_share: { value: 0.05, min: 0, max: 1, step: 0.01 },         
  // --- The three that kill from afar: honda (sling), escupe (spits sap), fusil (rifle)
  far_first: { value: 45, min: 0, max: 300, step: 5 },             // s; the sling, then the spitter, then the rifle
  far_share: { value: 0.1, min: 0, max: 1, step: 0.01 },          
  far_life: { value: 0.6, min: 0.1, max: 4, step: 0.05 },          // times the plain one
  far_xp: { value: 2, min: 1, max: 40, step: 1 },                 
  far_at_once: { value: 3, min: 1, max: 20, step: 1 },             // aiming or in the air, all of them together
  honda_warn: { value: 0.5, min: 0.1, max: 3, step: 0.05 },       
  honda_every: { value: 3.2, min: 0.5, max: 12, step: 0.1 },      
  honda_air: { value: 1.05, min: 0.3, max: 3, step: 0.05 },        // s in the air
  honda_blast: { value: 1.5, min: 0.5, max: 5, step: 0.1 },       
  honda_damage: { value: 12, min: 0, max: 80, step: 1 },          
  escupe_warn: { value: 0.5, min: 0.1, max: 3, step: 0.05 },      
  escupe_every: { value: 3.6, min: 0.5, max: 12, step: 0.1 },     
  escupe_speed: { value: 5.2, min: 1, max: 30, step: 0.2 },        // a little slower than the slowest hero
  escupe_damage: { value: 9, min: 0, max: 80, step: 1 },          
  savia_radius: { value: 1.6, min: 0.5, max: 5, step: 0.1 },      
  savia_time: { value: 4, min: 0.5, max: 20, step: 0.5 },         
  savia_slow: { value: 0.45, min: 0, max: 0.95, step: 0.05 },     
  fusil_warn: { value: 0.9, min: 0.2, max: 4, step: 0.05 },       
  fusil_lock: { value: 0.3, min: 0, max: 2, step: 0.05 },          // s before the shot that the line stops following
  fusil_every: { value: 4.2, min: 0.5, max: 12, step: 0.1 },      
  fusil_damage: { value: 18, min: 0, max: 80, step: 1 },          
  // bachatero: his bitterness is a ring. Inside it the hero drags his feet and the dead hurry
  bachatero_life: { value: 0.5, min: 0.1, max: 4, step: 0.05 },    // times the plain one
  bachatero_from: { value: 3, min: 1, max: 12, step: 1 },          // round, counting all: the third of the first level
  bachatero_share: { value: 0.35, min: 0, max: 1, step: 0.05 },    // of the groups
  bachatero_most: { value: 2, min: 0, max: 10, step: 1 },          // alive at once
  bachata_radius: { value: 5.5, min: 1, max: 14, step: 0.5 },     
  bachata_beat: { value: 0.46, min: 0.1, max: 2, step: 0.02 },     // s
  bachata_slow: { value: 0.2, min: 0, max: 0.9, step: 0.05 },      // share of speed the hero loses
  bachata_haste: { value: 1.25, min: 1, max: 3, step: 0.05 },      // times the speed of the dead
  // dembow: a pistol, three at a time, and sideways to the beat in between
  dembow_life: { value: 0.55, min: 0.1, max: 4, step: 0.05 },     
  dembow_from: { value: 5, min: 1, max: 12, step: 1 },             // round: the second level
  dembow_share: { value: 0.5, min: 0, max: 1, step: 0.05 },       
  dembow_speed: { value: 1.3, min: 0.5, max: 4, step: 0.05 },     
  dembow_warn: { value: 0.6, min: 0.1, max: 3, step: 0.05 },      
  dembow_lock: { value: 0.2, min: 0, max: 2, step: 0.05 },        
  dembow_every: { value: 3.6, min: 0.5, max: 12, step: 0.1 },     
  dembow_shots: { value: 3, min: 1, max: 12, step: 1 },           
  dembow_gap: { value: 0.14, min: 0.03, max: 1, step: 0.01 },     
  dembow_bullet: { value: 17, min: 3, max: 60, step: 1 },          // units/s: it can be seen, and cut
  dembow_damage: { value: 6, min: 0, max: 80, step: 1 },           // each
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

  // --- Trujillo (js/trujillo.js)
  tr_hp: { value: 4600, min: 50, max: 20000, step: 50 },          
  tr_size: { value: 2.1, min: 1, max: 4, step: 0.05 },             // times a plain one
  tr_xp: { value: 20, min: 0, max: 200, step: 1 },                
  tr_titles: { value: 4.5, min: 0, max: 20, step: 0.5 },           // s of titles if nobody interrupts
  tr_speed: { value: 2.2, min: 0, max: 8, step: 0.1 },            
  tr_turn: { value: 1.1, min: 0.1, max: 6, step: 0.1 },            // radians/s: he can be walked round
  tr_grudge: { value: 1.18, min: 1, max: 3, step: 0.01 },          // harder and quicker when it is Aguesto
  tr_cover: { value: 0.2, min: 0, max: 1, step: 0.05 },            // share of a blow that reaches him behind his rank
  tr_open: { value: 6, min: 0.5, max: 20, step: 0.5 },             // s uncovered once the rank breaks
  tr_applause: { value: 3.6, min: 0.5, max: 15, step: 0.1 },       // s waiting for the applause
  tr_open_takes: { value: 1.5, min: 1, max: 5, step: 0.1 },        // times the blow, in either window
  tr_guard: { value: 6, min: 1, max: 16, step: 1 },                // soldiers in the rank; the second phase brings the next number
  tr_guard2: { value: 8, min: 1, max: 16, step: 1 },              
  tr_guard_hp: { value: 120, min: 1, max: 1000, step: 5 },         
  tr_lost: { value: 3, min: 0, max: 10, step: 0.5 },             // s the rest stand about once the rank breaks
  tr_guard_speed: { value: 4.6, min: 1, max: 14, step: 0.1 },     
  tr_gap: { value: 1.55, min: 0.8, max: 4, step: 0.05 },           // units from one to the next
  tr_front: { value: 3.2, min: 1, max: 8, step: 0.1 },             // units ahead of him
  tr_rank_every: { value: 2.1, min: 0.3, max: 12, step: 0.1 },    
  tr_thrust: { value: 3.2, min: 1, max: 8, step: 0.1 },            // units the bayonets reach
  tr_thrust_warn: { value: 0.65, min: 0.1, max: 3, step: 0.05 },  
  tr_thrust_damage: { value: 15, min: 0, max: 100, step: 1 },     
  tr_volley_long: { value: 17, min: 4, max: 30, step: 1 },        
  tr_volley_warn: { value: 1.0, min: 0.1, max: 4, step: 0.05 },    // s: the way out is between two lines
  tr_volley_damage: { value: 14, min: 0, max: 100, step: 1 },     
  tr_sabre_reach: { value: 4.4, min: 1, max: 10, step: 0.1 },     
  tr_sabre_arc: { value: 70, min: 10, max: 180, step: 5 },         // degrees to each side
  tr_sabre_warn: { value: 0.65, min: 0.1, max: 3, step: 0.05 },   
  tr_sabre_every: { value: 2.6, min: 0.5, max: 15, step: 0.1 },   
  tr_sabre_damage: { value: 22, min: 0, max: 100, step: 1 },      
  // Río Rojo
  tr_river_every: { value: 12, min: 2, max: 60, step: 0.5 },      
  tr_river_warn: { value: 1.35, min: 0.3, max: 5, step: 0.05 },    // s with the whole cone on the ground
  tr_river_time: { value: 2.2, min: 0.3, max: 8, step: 0.1 },     
  tr_river_long: { value: 16, min: 4, max: 30, step: 0.5 },       
  tr_river_arc: { value: 25, min: 5, max: 80, step: 1 },           // degrees to each side
  tr_river_drag: { value: 7.5, min: 0, max: 30, step: 0.5 },       // units/s it carries him back
  tr_river_damage: { value: 8, min: 0, max: 60, step: 1 },         // each 0.4 s inside

  // --- Look, feel, sound
  view_height: { value: 17, min: 10, max: 40, step: 0.5 },       // units seen top to bottom
  dither: { value: 1, min: 0, max: 1, step: 0.05 },              // 0 flat bands, 1 full pattern
  exposure: { value: 1, min: 0.3, max: 3, step: 0.05 },          // before the ACES curve
  fx_color: { value: 1, min: 0.4, max: 1.8, step: 0.05 },        // strength of the colour
  fx_normal: { value: 1, min: 0, max: 3, step: 0.1 },            // normal mapping on the earth
  fx_ao: { value: 1, min: 0, max: 3, step: 0.1 },                // ambient occlusion
  fx_fog: { value: 1, min: 0, max: 3, step: 0.1 },               // volumetric fog near the ground
  fx_bloom: { value: 1, min: 0, max: 3, step: 0.1 },             // emissive bloom: fire, eyes, gold
  aro: { value: 1, min: 0, max: 1, step: 0.05 },                 // strength of the coloured ring where each enemy is hit
  shake: { value: 1, min: 0, max: 3, step: 0.1 },
  hitstop: { value: 0.045, min: 0, max: 0.2, step: 0.005 },      // s the world freezes on a solid blow; 0.09 at most
  hitstop_share: { value: 0.05, min: 0, max: 0.4, step: 0.01 },  // share of the time it may stay frozen when the blows never stop
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  voice_volume: { value: 1, min: 0, max: 1, step: 0.05 },         // the four of them, over the rest
  voice_every: { value: 22, min: 8, max: 90, step: 1 },           // seconds between what the hero says on his own in a fight

  // Story mode
  his_gente: { value: 0.8, min: 0.2, max: 3, step: 0.05 },          // how many come out in the first room, against what its data says
  his_gente_mas: { value: 0.1, min: 0, max: 0.6, step: 0.01 },      // added by each room further down
  his_vida: { value: 1, min: 0.2, max: 5, step: 0.05 },             // life of the dead in the first room
  his_vida_mas: { value: 0.22, min: 0, max: 1, step: 0.01 },
  his_dano: { value: 1, min: 0.2, max: 4, step: 0.05 },             // what their blows take in the first room
  his_dano_mas: { value: 0.09, min: 0, max: 0.6, step: 0.01 },
  his_oleada_resto: { value: 3, min: 0, max: 20, step: 1 },         // bodies left standing when the next wave comes out
  his_oleada_espera: { value: 16, min: 4, max: 60, step: 1 },       // s: or it comes out anyway
  his_rezagados: { value: 18, min: 4, max: 90, step: 1 },           // s: without a kill, the last two come up out of the ground beside him
  his_fichas_sala: { value: 3, min: 0, max: 30, step: 1 },          // tokens for clearing a room
  his_fichas_puerta: { value: 12, min: 1, max: 80, step: 1 },       // tokens behind a door that shows them
  his_fichas_jefe: { value: 30, min: 0, max: 200, step: 5 },
  his_cura_puerta: { value: 0.4, min: 0.05, max: 1, step: 0.05 },   // share of his life behind a healing door
  his_nivel_vida: { value: 5, min: 0, max: 40, step: 1 },           // most life gained by each level, for this run
  his_nivel_cura: { value: 14, min: 0, max: 100, step: 1 },         // life given back by each level
  his_mechi_vida: { value: 10, min: 1, max: 60, step: 1 },          // the notebook: most life, for good, each time it is paid
  his_mechi_cura: { value: 6, min: 1, max: 60, step: 1 },           // the notebook: life on walking into a room, each time it is paid
  // The weapons of the story mode (js/armas.js)
  arma_estocada: { value: 2.3, min: 1, max: 4, step: 0.1 },         // the parade sabre's thrust, times his reach
  arma_canones: { value: 4, min: 1, max: 20, step: 1 },             // bodies hit with the machete to load both barrels
  arma_botella: { value: 14, min: 0, max: 100, step: 1 },
  arma_charco: { value: 2.6, min: 1, max: 6, step: 0.1 },           // units
  arma_charco_t: { value: 5, min: 1, max: 15, step: 0.5 },          // s
  arma_frena: { value: 0.5, min: 0, max: 0.9, step: 0.05 },         // share of speed lost on the ice and in the smoke
  arma_rebotes: { value: 4, min: 1, max: 12, step: 1 },
  arma_silla_t: { value: 12, min: 3, max: 40, step: 1 },            // s before the crowd hands the chair back
  arma_tapa: { value: 65, min: 20, max: 120, step: 5 },             // degrees to each side the shield covers
  arma_tapa_cd: { value: 0.45, min: 0, max: 3, step: 0.05 },        // s between one block and the next
  arma_tapa_ovacion: { value: 7, min: 0, max: 40, step: 1 },
  arma_lanza_v: { value: 24, min: 8, max: 50, step: 1 },            // units a second, the one he throws
  arma_lanza_t: { value: 0.4, min: 0.1, max: 1, step: 0.05 },       // s in the air
  arma_humo: { value: 2, min: 0.5, max: 5, step: 0.1 },
  arma_humo_t: { value: 2.5, min: 0.5, max: 8, step: 0.1 },
  arma_marca: { value: 0.3, min: 0, max: 2, step: 0.05 },           // more harm from Q and the altar to whoever carries the flare
  arma_marca_t: { value: 9, min: 1, max: 30, step: 1 },
  arma_nota: { value: 2.6, min: 1, max: 6, step: 0.1 },             // reach of each note of the bowl
  arma_nota_dano: { value: 0.8, min: 0, max: 3, step: 0.05 },
  arma_nota_t: { value: 4, min: 1, max: 10, step: 0.5 },
  arma_atrae: { value: 11, min: 0, max: 30, step: 1 },
};
