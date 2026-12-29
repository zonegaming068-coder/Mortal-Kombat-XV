CURRENT SETUP

The game is hosted on Cloudflare at https://mortal.vergov.workers.dev
See CLOUDFLARE-START.txt (English) or CLOUDFLARE-START-BG.txt (Bulgarian) for how it works and how to deploy.
To run it locally: npm install, then npm start, then open http://localhost:8000.
The Phaser mode and Vite were removed. Notes below that mention Phaser describe older releases.

RODA-KOMBAT 10.4.2 — MOBILE EDITION
See MOBILE-START-BG.txt for mobile startup, installation, controls and test limitations.

SPRITE ART FORMAT

All shipped sprite sheets are WebP. Lossless PNG masters live in source-art/
and are never published or loaded by the game. Existing JPG/MP4 files and the
two app icons remain PNG.

When adding or changing a sprite sheet:
- Write the lossless PNG master to source-art/assets/ or
  source-art/mobile-assets/ at the same relative path.
- Run npm run build:art. It reads art-quality.json and regenerates the shipped
  WebP from the PNG master.
- New sheets use quality 75. Use quality 85 only when a visual check at game
  size shows banding, halos/fringes, or smeared faces/hands/text. Record any
  85 exception in art-quality.json with a one-line reason.
- Never create a WebP by re-encoding another WebP or edit a WebP directly.
- Keep desktop and mobile versions of the same sheet at the same quality.

The build-art script skips unchanged masters and fails if a shipped sprite is
missing or is not a valid WebP.

RODA-KOMBAT 10.4.1 — OPENING CINEMATIC

On each fresh page load: Dear 10v class... appears first, Mr. Vergov presents... appears beneath it after 2 seconds, then the Mortal Kombat intro video begins after another 2 seconds. The cinematic automatically opens the existing selection menu. Enter, Space, Escape or SKIP INTRO skip the cinematic. No changes to game.js, phaser-mode.js, assets or the original menu.

RODA-KOMBAT 10.4 — FATAL BLOW BETA

Extract the whole archive and open index.html (offline Canvas).
B — Fatal Blow: available at 30% HP or less, grounded, no energy cost. Block, miss or interruption: 10 seconds of active fight cooldown after startup/recovery. Successful hit spends the once-per-match use, retained between rounds. 320 maximum damage in three beats, timer and normal fight paused, camera zoom and cinematic bars, distinct character effects. CPU can use it. Training H toggles low HP and resets practice Fatal Blow, N toggles dummy guard. G and T no longer activate skills. Old Awakening/Last Breath assets preserved on disk but not loaded or used; removed buffs and healing. Existing Ultimate, normal Fatality, and Combat Evolution moves preserved. No Krushing Blow, Stage Fatality, Brutality or Friendship. Six mystery roster cards unchanged.
Cinematic choreography: Royal Flush (Ivan), Heartbreaker (Blagovesta), Final Exam (Toma). These use existing fighter clips, existing VFX and procedural choreography; no newly generated fighter art, no unique new transformation sheet. Seven requested Toma replacement animations and nine dedicated Fatal Blow sheets remain pending. No MacBook M1 or native Phaser performance certification.
Run npm test for mock DOM/Canvas tests. See TEST-10.4.txt for results. Historical notes below refer to earlier releases only; use the current move list in game.

RODA-KOMBAT 10.3 — COMBAT EVOLUTION

Extract the whole ZIP and open index.html (offline Canvas).
Old controls remain unchanged. New controls: S+J low, S+K uppercut (launches both fighters for follow-up), S+L sweep (knockdown), J/K/L in the air (air strike), Shift+S low guard, V enhanced projectile (40 energy), X combo breaker (50 energy, in hit stun from 2+ hits or a launch), C throw escape (220ms before impact), J late in rise for wake-up strike. Flawless Block: fresh guard within 105ms of impact (zero chip).
After a successful strike, press a different attack after 60% of the first move to cancel recovery (max 3 cancels per chain). Consecutive hits during stun or juggle scale by 12 percentage points per hit, floor 40%. Counter damage bonus 20% for striking an opponent during startup. Combo HUD shows hits and total damage. Sweep makes victim temporarily immune while falling/rising; wake-up can interrupt late rise.
New moves temporarily reuse light/heavy/kick/special sheets; art, roster and arenas unchanged. No new AI, cinematic moves or progression in this release. Existing 7 pending Toma animations are unchanged.
Run npm test for all regression and combat tests (mock DOM and Canvas). See TEST-10.3.txt for verification.

RODA-KOMBAT 8.4 — ORIGINAL STANCE

Launch index.html directly after extracting the full archive.
Generated lobby background, original generated arena artwork, animated textured banners and flame sheets; character select uses existing fighter animation sheets.
Arrow keys choose the fighter, Enter starts (when no form control has focus).
All combat, Fall/Rise and final Death behavior preserved from 8.0.

RODA-KOMBAT 7.0 — CRIMSON ECLIPSE / REMASTERED MOTION

Extract the entire ZIP and open index.html. Canvas edition works offline without npm.
Controls: A/D walk, W jump, S crouch, J/K/L light/heavy/kick, Shift block, Q special, E dash, R ultimate, F grab/execution, G awakening, T last breath, Esc pause, Enter rematch.

Changes from 5.0:
- 36 fighter sheets: 1,608 frame slots, including 120 generated source frames for five clips (Ivan idle, walk, jump; Blagovesta idle, walk) and 31 clips rebuilt with articulated 2D sprite poses sampled at 48 frames. The rig is not equivalent to hand-drawing every frame. It favors intact character silhouettes over distorted low-resolution concept-atlas crops. Some poses remain rigid and joint seams may be visible. The 24-frame native loops run at 20/24 fps; attack frames are mapped to move duration.
- Old optical-flow blends removed from fighter animation rendering. Guard reaches its final pose in 750 ms and holds until release. Execution follows its 1.5s timing. Independent VFX preserve the character silhouette. The 17 VFX sheets contain 544 frame slots; lightning has transparent padding and fog alpha is stronger.
- Every fighter cell has a transparent outer edge and visible content; the alpha test does not prove anatomy or source framing are perfect. Visual contact-sheet review was performed on sampled frames.
- Shared Canvas simulation; optional Phaser scene renders backgrounds and sprites. Native Phaser runtime has not been verified.

Validation: npm test (or node tests/smoke-test.cjs) runs mock DOM/Canvas tests, including asset loading and frame rectangles, walking, guard, kick damage, projectiles, round transitions, execution, victory, pause and character selection. asset-check.json lists source method and frame counts per clip. Not a claim of zero visual defects.

6.1 animation QA patch:
- Fighter anchor is aligned to the actual foot baseline (244/256) in Canvas and optional Phaser renderers, removing the 15-pixel floor gap. Airborne reflections follow jump height.
- Airborne jump frames use the airborne portion of each sheet, with a 160 ms landing recovery. Walk phase reverses continuously when moving backwards. Repeated hits and same-move attacks restart their animation clock correctly.
- Roulette tiles are resized within their cells with six pixels of padding, without cropping. No fighter pixels were removed or resampled in this patch.
- animation-audit-6.1.json records the complete pixel/alpha inspection for 2,152 frame slots. Transparent lightning and slash frames are effect timing, not missing fighters. All 1,608 fighter slots have visible content and transparent outer edges.
- Remaining limitation: existing rig-based fighter artwork can still have stiff poses and joint seams; checking transparent edges cannot establish that anatomy is intact. No new character drawings were generated in this patch. Native Phaser and live browser rendering have not been tested in this patch.

6.2: locked attack facing, removed residual movement after guard/attack, corrected draw and training-reset animation states, and selected visible lightning frames during a flash. Existing sprite artwork unchanged.

6.3: verified all cells; safe horizontal camera framing, position limits to reduce viewport clipping, 32 FPS kick sampling within 750 ms, guard/crouch hold after 13 distinct poses, corrected facing on buffered attacks, clear stale trails, keyboard repeat and touch-result fixes, runtime sheet-size validation. No fighter artwork redrawn. See QA-6.3.json.

6.4 — LIVING STANCES: Four updated block/crouch sprite sheets, each 48 distinct frames. First 12 are existing entry frames, then 36 new foot-locked procedural deformation frames cycle continuously until release. A short reverse-entry transition plays on neutral release; attacks, movement or a hit interrupt release. No new individual drawings and no further background removal. Training H toggles low health (Last Breath practice), B toggles dummy guard. Added visibility-loss pause, airborne AI guard check and regression tests. QA-6.4.json records every cell; tests/audit-assets.py requires Pillow and NumPy. Chromium navigation blocked by administrator, native Phaser not tested.


6.5 Edge Cleanup:
- cleaned halos / fringe on transparent edges
- preserved full figures; no additional cropping
- rechecked all sprite sheets against transparent-background audit

6.6 COMBAT MOTION: 14 rebuilt layered alpha-art action sheets (Heavy, Grab, Ultimate, Awakening, Execution, Death, Victory for both characters), 48 samples each. No new individually drawn poses: shoulder articulation and body shifts use existing art. Some seams and stylized motion remain. Execution now has charge and timed impact, victory and ultimate add independent effects. Kick now samples normalized time across all 48 source frames; screen refresh may skip some. Original VFX color/alpha restored to preserve soft effects. Block/crouch unchanged. Native Phaser and browser rendering not verified.


6.7 Arena QA: lightning starts at frame 0 and plays 20 visible frames per strike; clear prior combat state when returning to menu and sync arena selector. Added mock renderer tests for all three arenas, sprite frame progression and pause. No character art changes. Browser blocked by administrator; Phaser runtime not verified.

6.8 regression fixes: camera freezes on pause and resets on menu; deceleration continues walk animation until stopped; arena selection synchronized for campaign and rematch. Fighter and VFX art unchanged. New mock regression tests cover these cases and all three campaign matches. Chromium launch succeeded, but file navigation returned ERR_BLOCKED_BY_ADMINISTRATOR; no live browser or Phaser test.


6.9 DEEP QA: immediate attack velocity cancellation, velocity-based walk cycle, round-end aura/combo cleanup, complete training dummy reset, camera shake bounds, manifest-driven VFX geometry and frame rate, defensive metadata/asset loading, validated stored statistics, hybrid touch support and pause keyboard accessibility. Optional Phaser load-error fallback to Canvas is implemented but not runtime tested. All artwork is unchanged; alpha checks cannot prove natural anatomy. Browser navigation to both file:// and localhost was blocked by administrator. See QA-6.9.json and TEST-6.9.txt for actual test results.

7.0 COMBAT QA: simultaneous impact resolution (no player-1 update priority), independent keyboard and touch input ownership, training dummy energy/combo cleanup, real-time round clock during hit-stop. Art unchanged. Actual Chromium Canvas execution verified using inline HTML/CSS/JS and the original images via data-URI bridge; direct file/HTTP navigation blocked by environment. Native Phaser not tested. See TEST-7.0.txt and QA-7.0.json.


7.1 Stability QA: simultaneous self-effects, robust touch release, simulation substeps (max 250ms catch-up), post-impact spacing and preserved hit-stop. See TEST-7.1.txt.

7.2 Impact QA: snapshot simultaneous melee and projectile collisions before resolving damage/knockback; in-flight projectiles may trade lethal damage; projectile lifetime limits travel; duplicate RAF timestamps retain input; invalid menu choices fall back safely; corrected Vite loopback host. Original art unchanged. All 53 sheets audited; Chromium inline Canvas test passed. Native Phaser and normal local navigation not tested. See QA-7.2.json and TEST-7.2.txt.

7.3 Timing QA: preserve strongest hit stun, start projectile movement on the next simulation step, prevent post-timeout hits, reset music delay and suppress browser scroll shortcuts during battle. Existing graphics unchanged. See TEST-7.3.txt.

7.4: Replaced Ivan light, Blagovesta light and walk with approved generated poses. Two Ivan attack source cells rejected for opaque border contact. No other move or arena assets changed. Light attack remains 380 ms; walk 24 fps. See ANIMATION-7.4.json.

7.5: ten replacement sheets for crouch, block, heavy, kick and special for both fighters. Alpha cleanup reduces haze; original key poses, no synthetic interpolation. Guard loops ping-pong. Eight other requested movements per fighter remain from 7.4.


7.6 FINISHER MOTION
Ten replacement clips (grab, hit, death, victory, execution for both characters) are recomposed from previously generated independent alpha poses, with deliberate holds and rigid rotation for recoil/collapse. No new original illustrations or crossfade. Existing VFX and arenas are preserved. Execution target staggers until impact and collapses at impact; grab adds a magical tether only on successful contact. Asset and mock DOM/Canvas checks are included; no new full browser/Phaser test.

7.8 POWER MOTION
- Eight power-move atlases rechoreographed from existing independently drawn poses: Dash, Ultimate, Last Breath, Awakening for both fighters. No new drawn illustrations or interframe blending.
- Distinct animated effects tied to the skill timeline and persistent character-specific orbit effects during Awakening.
- 24 frames for Dash, 36 for each other power move; some poses intentionally repeat. Existing 17 VFX atlases retained.
- 53 sheets, 989 fighter frames and 544 effect frames. Asset audit and mock DOM/Canvas combat tests passed; actual browser/Phaser playback not reverified.

7.8 — Impact & Fall
Four new generated Hit and Death sheets. Three source poses rejected for edge contact. Death includes 12 procedural fading-spark aftermath frames per fighter. Blagovesta's generated sheets use an alternate violet combat outfit; the rest of her animations retain the original outfit. Three sheets were extracted from a combined atlas with approximately 111px source cells, then resized to 256px. Browser/Phaser visual execution not retested. Hit duration remains tied to stun; GIF previews intentionally use slower playback for review.

7.9 — Jackpot & Heartbreak: Ivan 45 new source poses, Blagovesta 32. 320px cells, 400px displayed size, shared ground anchor, alpha cleanup, separate left-facing Ivan variant to preserve readable 777. Death runs for 2100/2000ms and restart waits for the final pose; compact round/result banner. Other graphics unchanged. See QA-7.9.json and TEST-7.9.txt.

8.0 Cinematic Arenas & Round Recovery
- Three new raster stage paintings, 12-frame lighting atlas per stage, separate 12-frame rain atlas; existing roulette, fire, smoke and lightning sprite layers. Base artwork is a centered crop from a generated panorama.
- Animated character select uses dedicated selection.png atlases copied from existing idle poses.
- Ordinary lost round: fall.png plays once, holds the grounded pose; during the next ROUND announcement rise.png plays and combat begins afterward. Standard round reset positions retained. Fall uses previous non-transforming collapse artwork; Rise reverses it. Both losses at once produce nonfatal falls on a double KO. Only a match-ending defeat triggers special Death (777 / Heartbreak), following the finish window or execution impact.
- Native Phaser loader updated for new atlases; native Phaser not tested. Offline mode starts from index.html.


8.2 Original Fighters: original human sprite art preserved. New victory sequences with signature effects; Blagovesta nonfatal fall/rise retimed from existing art; special retreat after first round loss, Ivan card/fire smoke, Blagovesta black rabbit hop. Starting distance 620px, preserved for next round. If needed the fallen fighter slides during knockdown to make space within arena limits. Final death remains unchanged.

8.3: Blagovesta new combat-ready idle and selection, 72-frame seamless local motion from approved original pose; animated heart VFX in combat; victory has one entry and a continuous middle loop with extra signature effects; retreat begins after nonfatal fall. Death scenes unchanged.

8.4: Replaced Blagovesta idle and selection with 24 distinct pre-existing drawn poses at 20 FPS; no body warping. Other combat resources unchanged.

8.5: new Ivan victory card-fan sequence; Blagovesta original-atlas victory with heart animation, real kneeling collapse and separate recovery. Older original source poses are lower resolution. No new Death or Retreat changes.

8.6: new Victory sequences for both fighters and new Blagovesta Fall/Rise. Source figures isolated from background; fixed scale and shared grounded endpoint. Fall/Rise have 8 and 9 distinct poses and small costume details differ. Full browser test not run.

8.7: new Blagovesta Victory/Fall/Rise, Ivan Victory restored from 8.4, generated character selection portrait panels and logo; actual two selectable fighters.

8.8: HOUSE FATALITIES
- Automatic FINISH HIM/HER after a second round loss, for both player and CPU. Press F after the prompt begins to start early if you win; otherwise the sequence starts automatically after 1.5 seconds.
- Blagovesta's heart projectile transforms Ivan into a purple heart that breaks into shards.
- Ivan's card projectile transforms Blagovesta into a spiral of flame and cards; skeletal fragments land on the floor.
- Two new 60-frame victim transformation sheets and two 32-frame signature projectile sheets. Original normal death, first-round fall/rise, arenas and character selection remain in the assets/project. New execution sequences use original fighter poses and composited artwork.
- Ivan victory now uses a fan of cards, throw, orbit and new flame/roulette layers. The original character design is retained.
- Cinematic holds, pause/resume and persistent remains are covered by the updated smoke tests. Standard Canvas entry point: index.html.

8.9: CINEMATIC FINISH MOTION
- During FINISH HIM/HER, winner approaches if there is room, and the victim staggers using original fall poses.
- Cast is timed to the projectile; impact starts the victim transformation. Winner takes a short backward step and celebrates during the remaining effect.
- Both matchups and CPU/player roles use the same cinematic choreography. Normal fall/rise, arena and selection art are unchanged.
- New daze sheets and updated cast/fatality sheets use existing artwork, not new character illustrations.
- Run tests/smoke-test.cjs and tests/audit-assets.py for verification.

9.0 Pink Heartbreak: only Ivan's victim fatality atlas is replaced. Blagovesta's cast, Ivan's Infernal Wager, victory and other clips remain unchanged. 72 frames at 24 fps: transformation, pink charge, shatter, remains. The atlas uses existing fighter/heart artwork with new raster effects. Run npm test for the regression suite.

9.1 Royal Projectiles: four dedicated 192x192 projectile sprite sheets, 32 frames each at 32 FPS. Improved normal card/heart and distinct finish card/heart. Visual sizing, trails and cast launch anchoring updated; combat damage, timing, menu and character sheets unchanged.


9.2 INFERNAL SPIN
- Normal Ivan card rotates 360 degrees with a fixed directional trail, using elapsed flight time.
- Fatal card now a 32-frame textured fire-and-card tornado, charging before launch.
- Blagovesta performs a 2D simulated turn using existing poses, while the pink heart grows to a large 440px effect canvas and flies toward the victim.
- Existing fatality transformations, costumes, menu and arenas remain unchanged.
- Mock Canvas simulation and asset audit passed. Real browser and native Phaser not retested.
