# FormiqLab website backlog

Items collected for a later implementation pass. Preserve the current visual identity and avoid unrelated changes.

## Repeatable Hostinger deployment workflow

The current manual workflow—build the Astro site, ZIP the contents of `dist/`, upload the archive to Hostinger, and clear the hosting cache—is acceptable while updates are occasional. Before deployments become frequent, make the process repeatable and safer.

### Required improvements

- Put the project under proper Git version control with meaningful commits before each deployment.
- Add a small local deployment-preparation script that runs the production build and creates a clearly named, timestamped archive from the contents of `dist/`.
- Ensure the archive contains the contents of `dist/` at its root, not an extra nested `dist` directory.
- Preserve `contact.php` and verify that the production archive includes it.
- Keep a recoverable backup of the currently deployed Hostinger files before replacing a live build.
- Replace the complete generated site rather than merging a new build into unknown or stale files.
- Clear Hostinger's cache after deployment.
- Verify the live English and German home, capabilities, process, contact, imprint, and privacy routes after deployment.
- Check HTTPS, navigation, assets, responsive layout, and the contact form without sending a real inquiry unless explicitly authorized.
- Document the deployed build or commit so the live version can be identified and rolled back.

### Later automation

Once the design and animation system are stable, evaluate deployment through Hostinger Git integration, SFTP, or SSH. Prefer a simple, reviewable workflow with a build step, atomic replacement where practical, post-deployment checks, and an easy rollback. Do not introduce a complex CI/CD system while manual releases remain infrequent.

## Section sizing, focus positions, and incomplete headings

Several sections do not settle into an intentional viewport composition. When the page is at the top, “Where ideas take form.” must already finish its animation completely, but the final “m” currently remains outlined. The same incomplete-letter problem occurs in other sections.

### Root cause to address

The heading animation currently derives completion from the heading’s vertical viewport position. A heading can reach its intended resting position while the calculated animation progress is still below 1. This leaves one or more final letters outlined indefinitely until the user scrolls farther.

### Required behavior

- Every heading animation must always reach a deterministic completed state.
- The homepage hero heading must be completely solid at the end of the intro without requiring any scrolling.
- When a section becomes the active or focused section, its heading must finish completely.
- Do not require a heading to reach an arbitrary position such as 20% from the top before it can complete.
- Never leave the last letter outlined after movement stops.
- Explicitly snap animation progress to 1 after the reveal completes.
- Use `IntersectionObserver` or a small state machine to trigger a time-based reveal once.
- Do not continuously derive letter completion from scroll position.
- Scrolling backward must not turn completed headings back into outlines.
- Reduced-motion mode must render every heading fully complete immediately.

### Improve the section composition

- Give major homepage sections an intentional minimum height based on the viewport, while allowing content to grow naturally.
- Account for the sticky-header height.
- Position each section’s main content around a consistent visual focus area.
- Avoid excessive empty space on large screens.
- Avoid forcing short screens into oversized sections.
- Use responsive values such as `min-height: min(...)`, `clamp(...)`, or a suitable grid rather than rigid pixel heights.
- Ensure each section has enough space for its mark, heading, body text, and transition.
- On mobile, use content-driven heights and comfortable vertical padding rather than forcing every section to fill the viewport.
- Preserve normal native scrolling.

### Recommended animation model

1. A section enters a meaningful visibility threshold.
2. Its reveal starts once.
3. Letters resolve using elapsed time, not exact scroll position.
4. At the end of the duration, explicitly apply a completed class or state.
5. The completed state persists.

### Hero requirements

- Coordinate the headline with the shortened intro animation.
- Begin the headline reveal while the mark is moving.
- Complete and snap the entire headline by the end of the intro.
- Verify that the final letter is solid at scroll position 0.

### Test sizes

- 320 × 568
- 375 × 667
- 390 × 844
- 768 × 1024
- 1440 × 900
- Wide desktop screens

At every size, verify that the active section has an intentional visual focus, no headline remains partially outlined after animation stops, the hero completes without scrolling, completed headings do not regress when scrolling backward, and content is not clipped or hidden behind the sticky header.

## Section logo: fold, transfer, and unfold in place

Do not visibly move the FormiqLab mark between sections. Make it fold or collapse in place at the current section, disappear only after it reaches its compact state, reappear in that same compact state at the target section, and unfold in place there.

### Intended sequence

1. The mark is fully assembled at the active section.
2. When the transition to another section begins, its links and nodes fold inward into a compact, deliberate transport form.
3. The compact mark fades or cuts out cleanly at the current slot.
4. The identical compact mark appears at the next section's target slot.
5. It unfolds in place into the complete FormiqLab mark.
6. The mark finishes in a stable, fully visible state before the section animation is considered complete.

The transition must work in both directions. Scrolling upward should fold at the current section and unfold at the previous target. There is no visible viewport-crossing journey in either direction.

### Visual direction

- Preserve the identity of the six-node FormiqLab mark throughout the transition.
- Treat the links as articulated connections and the nodes as fixed visual anchors.
- Collapse toward a consistent compact arrangement rather than shrinking the entire SVG uniformly.
- The compact form may resemble a folded mechanism, bundled toolpath, or compressed constellation.
- Keep the motion geometric and mechanically plausible.
- Avoid elastic, liquid, bouncy, organic, or logo-morph-generator effects.
- Nodes must not blink out, cross one another chaotically, or detach from their links.
- Use the established white mark and restrained violet signal; do not introduce extra colors.

### Interaction behavior

- Native scrolling must remain untouched.
- Crossing an activation threshold may trigger the fold–transfer–unfold sequence, but scroll position must not leave the mark permanently halfway folded.
- Use a small explicit state machine such as `resting`, `folding`, `transferring`, `unfolding`, and `complete`.
- Queue or safely retarget transitions when the user scrolls quickly across multiple sections.
- If several sections are skipped, transfer directly to the final active target rather than replaying every intermediate transition slowly.
- Rapidly reversing direction must not duplicate the mark, strand it between sections, or make it invisible.
- At the end of every transition, explicitly snap node positions, link endpoints, transform, opacity, and target ownership to the completed state.

### Technical requirements

- Use one authoritative animated mark and geometry-only target slots, or rigorously synchronized source and destination instances if that produces a more reliable accessible fallback.
- Animate the internal SVG node coordinates or grouped transforms for the fold and unfold.
- Do not animate the logo across viewport coordinates.
- Transfer ownership or visibility only after the source has fully reached the compact state.
- The compact geometry at the source and destination must match exactly so the transfer reads as one object changing location rather than two different marks.
- A very short opacity crossfade is permitted, but there must be no visible diagonal or vertical movement between slots.
- Avoid a permanent `requestAnimationFrame` loop; run frames only during an active transition.
- Measure targets after fonts and layout are ready and recalculate on resize or material layout changes.
- Avoid interleaving layout reads and writes on every frame.
- Keep the active animated mark above section decoration and below the sticky header.
- Ensure that clipping, stacking contexts, or an old placeholder's opacity cannot hide the active mark.
- Preserve a visible static mark if JavaScript fails.

### Timing

- Fold/implosion: approximately 260–320 ms.
- Transfer: approximately 80–110 ms; keep it decisive and nearly instantaneous.
- Unfold/expansion: approximately 260–340 ms.
- Precision settle: approximately 90–130 ms.
- Begin unfolding as soon as the compact mark is established at the target so the full transition normally completes in roughly 690–900 ms.
- Do not delay section text until the entire logo transition is finished; coordinate the effects with a modest overlap.

### Reduced motion

With `prefers-reduced-motion: reduce`, do not fold, transfer, or animate the mark. Show a complete static mark at the active target immediately.

### Verification

Test slow scrolling, fast scrolling, trackpad momentum, large scroll jumps, upward scrolling, repeated direction changes, refresh at mid-page, resizing, mobile layouts, and reduced-motion mode. At no point may both the source and destination marks remain visible, the compact transfer flash at the wrong coordinates, the mark remain folded after scrolling stops, or the completed mark settle outside its intended target.

### Collapse character: spatial implosion

The fold should feel like the mark implodes or folds through space-time rather than closing like a flat mechanical linkage. Interpret this through precise geometry, depth, timing, and compression—not through a literal science-fiction portal.

#### Intended visual behavior

- Establish one focal point inside the mark, preferably near the central junction node.
- Outer nodes begin moving inward along controlled curved trajectories rather than straight radial lines.
- Links shorten, bend, and appear to rotate through depth while remaining structurally connected.
- The mark compresses in X, Y, and implied Z, creating the perception that its geometry is folding into a much smaller volume.
- Motion accelerates as elements approach the focal point, like an implosion gathering force.
- The final compact state becomes a dense, precise kernel rather than a uniformly scaled miniature logo.
- At maximum compression, the kernel may produce one very brief registration flash, lens-like distortion, or violet/accent point before transferring.
- The source kernel disappears cleanly and the identical kernel appears at the destination.
- The destination unfolds as spatial expansion: depth resolves first, then links and nodes settle into their authoritative open coordinates.

The animation should suggest geometry passing through a folded spatial state. It should not show the logo physically flying across the page.

#### Depth cues

Use a small combination of these techniques:

- Nonlinear scale differences between nodes.
- Link foreshortening.
- Slight opacity changes for elements rotating “behind” the focal plane.
- Controlled blur only at peak compression.
- A subtle perspective transform on grouped geometry.
- Curved motion paths with different apparent depths.
- Brief local distortion confined to the logo bounds.

Do not apply a full-screen warp, page zoom, background displacement, chromatic aberration, or large lens flare. The surrounding content and scroll position must remain completely stable.

#### Timing character

- Begin with a short moment of structural tension.
- Accelerate into the implosion rather than using a uniform ease.
- Make peak compression extremely brief.
- Transfer immediately while the kernel is compressed.
- Let the first part of the unfolding release quickly, then ease precisely into the final geometry.
- Total fold–transfer–unfold duration should normally remain within approximately 690–900 ms. The current implementation is a little too quick; slow the implosion and expansion enough that their spatial paths can be perceived without making the page wait.

A suitable timing shape may resemble:

1. Tension: 50–80 ms.
2. Implosion: 260–320 ms with increasing acceleration.
3. Compressed transfer: 80–110 ms.
4. Expansion: 260–340 ms.
5. Precision settle: 90–130 ms.

Overlap phases where appropriate rather than adding all maximum durations sequentially.

#### Structural rules

- All six nodes must remain conceptually present until peak compression.
- Links must stay attached to their corresponding nodes.
- Preserve deterministic trajectories; do not use random particle motion.
- Do not break the mark into debris, sparks, smoke, fragments, or dust.
- Do not rotate the entire logo like a coin.
- Do not collapse by simply scaling the complete SVG to zero.
- Do not use an elastic bounce during expansion.
- The destination must finish at the exact authoritative logo geometry.

#### Relation to the accent

Keep the structural implosion focus at the central junction node, but do not use that node as the persistent accent. Other nodes and links may compress toward the structural center, but it must not grow into a large glowing orb.

If the logo remains fully white, one brief accent registration point may appear only at peak compression and disappear as the full mark resolves.

#### Manufacturing connection

Keep the effect connected to FormiqLab by treating the implosion as a compression of construction geometry:

- Toolpaths converge into a datum.
- Separate operations resolve into one compact instruction.
- The compact instruction transfers to the next station.
- Geometry is reconstructed into finished form.

This conceptual connection should guide the motion even though it is not explained literally to the visitor.

#### Fallbacks

- Reduced motion: switch the complete static mark between active slots without implosion, distortion, or cross-viewport motion.
- Low-power devices: use simplified curved node paths and opacity without blur or SVG filters.
- JavaScript failure: show a complete static mark in the section layout.

#### Acceptance criteria

- The collapse reads as inward spatial compression, not ordinary shrinking.
- It feels fast, controlled, and precise rather than dramatic or cinematic.
- The effect stays inside the logo’s local visual area.
- Content does not move, distort, flash, or become harder to read.
- The compact source and destination kernels match exactly.
- The logo never disappears before it has visibly completed the implosion.
- The destination always resolves into a crisp, stable mark.

## Scrolling: native, predictable, and state-driven

Use the most established and reliable interaction model: ordinary native browser scrolling. Do not implement mandatory section snapping, one-section-at-a-time navigation, wheel thresholds, gesture accumulation, or scripted gliding between content positions.

The page should respond exactly like a normal high-quality editorial or product website. Manufacturing animations may react to scrolling, but they must never control the user's scroll position.

### Remove the current interception

- Remove custom `wheel` handlers that call `preventDefault()`.
- Remove touch-swipe handlers that initiate scripted scrolling.
- Remove gesture accumulation, fixed scroll thresholds, custom landing calculations, and the 800 ms `scrollTo` glide.
- Do not replace these with CSS `scroll-snap` on the main page.
- Do not debounce the user's actual scrolling or block input while an animation is busy.
- Preserve expected browser behavior for mouse wheels, trackpads, touchscreens, Page Up/Down, Home/End, spacebar, keyboard navigation, anchor links, and accessibility tools.

### Drive visual state without moving the page

- Use `IntersectionObserver` to start one-time section animations.
- Let each animation proceed by elapsed time after activation rather than mapping every frame directly to scroll progress.
- Completed content animations must remain complete when scrolling backward.
- Use a lightweight active-section calculation only for elements that must change target ownership, such as the folding section logo.
- Active-section changes must update visual state; they must not scroll the document.
- Prefer observer thresholds and root margins over continuous `getBoundingClientRect()` polling.
- If scroll-position sampling is necessary for the section logo, batch it with one passive, `requestAnimationFrame`-throttled scroll listener and stop work when the position is unchanged.

### Section activation model

- Define one consistent activation line below the sticky header, approximately 35–45% down the usable viewport.
- A section becomes active when its meaningful content crosses that line or occupies the largest relevant portion of the viewport.
- Add reasonable hysteresis so tiny movements around a boundary do not rapidly switch the active section.
- Keep activation deterministic on refresh at a mid-page position.
- Handle short sections, tall sections, and the final section without requiring them to reach an impossible viewport position.
- When a user jumps across multiple sections, activate the final visible section immediately and allow decorative transitions to retarget or finish safely.

### Animation relationship to scroll

- Scrolling triggers manufacturing; it does not scrub every manufacturing frame.
- The user can continue scrolling while an animation runs.
- Content must be readable even if its animation is skipped, interrupted, or completed offscreen.
- Do not replay completed text and section-construction effects when scrolling upward.
- The section logo may fold, transfer ownership, and unfold, but it may not hold or alter the page's scroll position.
- If scrolling stops mid-transition, the logo must finish at the current active target rather than remaining between sections.
- If motion cannot keep up with rapid scrolling, prioritize correct final state over showing every transition.

### Browser and accessibility behavior

- Respect `prefers-reduced-motion`: render completed content immediately and show the complete logo at the active target without a visible transfer.
- Respect in-page anchors and the skip link, accounting for the sticky header with `scroll-margin-top` where appropriate.
- Restoring browser history or refreshing at a saved scroll position must produce the correct completed and active states.
- Avoid layout shifts when animations activate.
- Do not use smooth scrolling globally; allow the browser and user preferences to control it.
- Decorative motion must pause when the document is hidden.

### Performance

- All scroll listeners must be passive.
- Do not perform repeated full-document geometry reads on every scroll event.
- Cache section targets and invalidate them on resize, font readiness, and actual layout changes.
- Use transforms and opacity for moving decorative elements.
- Avoid permanent animation loops when the page is idle.
- Ensure scrolling remains responsive while several sections enter or leave the viewport quickly.

### Verification

Test with a mouse wheel, high-resolution trackpad, touchscreen, keyboard, scrollbar dragging, anchor links, skip link, browser back/forward restoration, refresh at mid-page, slow movement across section boundaries, fast flings, and rapid direction changes. Test Safari, Firefox, and Chromium where available. The page must never fight the user, jump unexpectedly, lock input, or leave content in an incomplete state.

## Background point cloud: sampled CAD surface, not a deformed grid

The invisible background revealed by the pointer currently reads as a regular 2D grid with a wave distortion. Replace it with a sparse projection of a genuine three-dimensional surface so it feels related to CAD surface modeling, scanning, toolpath preparation, and manufactured geometry.

NURBS surfaces are shaped by control points in two parametric directions, but the rendered background should show samples on the resulting curved surface rather than expose a uniform control-point grid. The point distribution and perspective must communicate depth, curvature, silhouette, folds, and changing surface orientation.

### Recommended surface family

Use one restrained hero surface at a time. Start with a custom trimmed saddle or swept NURBS-like patch as the primary FormiqLab background:

- An asymmetric saddle with one lifted corner, a shallow central waist, and a controlled twist.
- A lofted or swept ribbon that broadens, bends, and turns away in depth.
- A softly folded shell with a trimmed boundary and one area of tighter curvature.

These shapes are closest to practical surface modeling and should be easier to recognize as designed geometry than a full-screen mathematical lattice.

Secondary variants may be tested, but only one should be active on a page:

- A cropped helicoid ribbon: a precise spiral surface with strong depth cues.
- A small gyroid fragment: useful for additive-manufacturing associations, but crop it heavily so it does not become a busy repeating wallpaper.
- A restrained Enneper-inspired patch: use only if simplified and cropped; avoid a decorative flower-like result.
- A blended double-curvature panel resembling a consumer-product or enclosure surface.

Do not use a torus, sphere, generic terrain, sine-wave sheet, noise field, full periodic lattice, or uniformly warped rectangular grid as the final design.

### Geometry generation

- Generate points in three-dimensional model space and project them into the viewport with a perspective camera.
- Use a parametric surface function, a small sampled spline surface, or a lightweight precomputed point set.
- The surface must have meaningful variation in X, Y, and Z.
- Rotate the surface to a three-quarter view so depth and overlapping curvature are visible.
- Crop or trim the surface boundary into an intentional silhouette rather than exposing a full rectangular UV domain.
- Keep the surface asymmetric enough that it does not read as a screensaver.
- Fit the surface composition to the content rather than centering it mechanically.
- Avoid placing the densest or brightest geometry directly behind body copy.

### Sampling: make it read as a point cloud

- Do not sample every point on a perfectly regular screen-space lattice.
- Use blue-noise, Poisson-like, stratified jitter, curvature-weighted, or scan-like sampling.
- Preserve enough local structure that the viewer perceives a surface, not random dust.
- Increase sampling modestly around high curvature, folds, silhouette edges, and trimmed boundaries.
- Reduce density on broad flat regions.
- Allow subtle depth-dependent point sizes and opacity.
- Use perspective foreshortening so distant regions compress naturally.
- Optionally add a very small number of brighter control or feature points, but do not draw a complete control cage.
- Avoid continuous connecting lines between every point.
- If a few lines are used, limit them to selected isocurve fragments, trimming boundaries, or scan trajectories.

### Pointer illumination

- Keep the surface effectively invisible or barely perceptible until approached by the pointer.
- Treat the pointer as a moving inspection light or scanning aperture, not as a flat circular opacity mask.
- Calculate illumination using the projected pointer distance plus surface depth and, if practical, the surface normal.
- Nearby front-facing points may become brighter than grazing or rear-facing points.
- Reveal enough neighboring structure to perceive the local surface curvature.
- Use a soft elliptical or depth-aware falloff instead of a hard circle.
- Let illumination decay smoothly after pointer movement without leaving a long decorative trail.
- Pointer speed may widen the inspected area slightly, but avoid large flashes.
- Do not replace the system cursor or interfere with pointer interactions.
- The point cloud must remain `pointer-events: none` and `aria-hidden`.

### Visual direction

- Use the existing violet-white palette.
- Keep most points extremely dim; reserve brighter white-violet for the inspection focus.
- Point sizes should remain fine and technical.
- Avoid rainbow depth coloring, neon gradients, heavy glow, fog, particles, stars, or a sci-fi HUD appearance.
- The shape should feel like geometry awaiting manufacture, not an animated galaxy.
- It should support the “trace becomes form” concept without competing with headings or the folding section logo.

### Motion

- The surface itself should be still or nearly still.
- Do not continuously rotate, drift, breathe, or deform it.
- If a tiny parallax response is used, keep it slow, bounded, and derived from pointer position rather than time.
- Scrolling may reveal different cropped regions or switch to a different preconfigured surface only if the transition is quiet and deterministic.
- Do not run motion when the page is hidden.
- With reduced motion, keep the surface static and either use a simple immediate pointer reveal or show a faint finished state.

### Performance

- Use a bounded point count appropriate for a full-screen canvas.
- Cap device pixel ratio as the current implementation does.
- Precompute model-space samples and normals when the surface is created.
- On each active frame, project or shade only what is necessary.
- Use spatial partitioning, projected bounds, or other lightweight culling if required.
- Run animation frames only while the pointer illumination is changing; stop when the surface has faded to rest.
- Rebuild projection data on resize, not on every scroll frame.
- Avoid allocating new objects inside the render loop.
- Provide a low-density mode for small or low-power devices.

### Responsive composition

- Desktop may show a larger three-dimensional fragment with more depth.
- Mobile and coarse-pointer devices should use a static, simplified, or substantially lower-density version.
- Do not rely on hover as the only way mobile users can perceive an important piece of content; this graphic remains decorative.
- Ensure no canvas sizing or projected point creates horizontal overflow.

### Evaluation criteria

The result should pass these visual questions:

- Does the form read as a curved 3D surface rather than a rectangular grid?
- Can the viewer perceive near and far regions?
- Does the silhouette feel intentionally modeled?
- Does local pointer illumination reveal curvature rather than merely reveal dots?
- Does the surface feel connected to CAD and fabrication?
- Does it remain quiet behind the actual content?

Prototype at least three candidate forms—the asymmetric trimmed saddle, cropped helicoid ribbon, and restrained gyroid fragment—and compare them at the same camera angle, point budget, and illumination settings. Select the form that best balances recognizability, restraint, and performance. Keep the surface definition configurable so the selected form can be changed without rewriting the renderer.

## Reference study: Ozge Keles — stronger composition and purposeful motion

Reference: https://www.ozgekeles.com/

Use this site as a benchmark for confidence, composition, motion discipline, and section-to-section variety. Do not copy its identity, layouts, typography, portfolio content, or animations literally. FormiqLab must remain a quiet, precise manufacturing workshop built around “trace becomes form.”

### What the reference does better

#### 1. Typography is part of the composition

The reference does not treat headings as ordinary text placed inside repeated content boxes. Large type establishes scale, direction, cropping, alignment, and visual tension. Secondary text then has a clearly different role and rhythm.

FormiqLab should improve by:

- Giving each main heading a deliberate relationship to the mark, rule, body copy, and viewport edge.
- Using scale contrast more confidently while keeping the existing Geist-based identity.
- Letting occasional words or technical labels serve as structural graphic elements.
- Tightening line breaks intentionally at designed viewport ranges rather than allowing accidental wraps.
- Establishing a clearer type hierarchy between page title, section title, lead, body, metadata, process label, and equipment detail.
- Using oversized type selectively; not every section needs a giant heading.
- Ensuring typography remains readable and never becomes decorative texture at the expense of comprehension.

Do not import the reference’s fashion/editorial type style or use a new display family simply to imitate it.

#### 2. Sections have distinct compositions

The reference varies scale, alignment, image placement, density, and negative space. It avoids making every section feel like the same component with different text.

FormiqLab currently repeats similar left/right section arrangements. Improve this with a controlled set of manufacturing-oriented compositions:

- Hero: mark, promise, and process names in one clear opening composition.
- Capability overview: compact technical index or material/process matrix.
- Individual capability moments: each process gets a composition related to its physical behavior.
- Process page: a readable sequence with clear progression rather than repeated alternating blocks alone.
- Inquiry transition: a concise, confident final composition that connects the manufactured page to an actual request.

Create two to four reusable composition families rather than a unique layout for every section. Variation must remain systematic.

#### 3. Negative space has intent

The reference uses empty space to create anticipation and focus. Its empty areas belong to the composition rather than appearing as unused gaps.

For FormiqLab:

- Place focal content deliberately within each section’s usable viewport.
- Ensure empty space supports the section-logo handoff, manufacturing motion, or a clear reading path.
- Avoid large blank areas caused only by fixed heights or narrow max-width containers.
- Balance content across wide screens without stretching reading lines.
- On small screens, remove theatrical empty space and prioritize efficient content flow.

#### 4. Motion changes with content but shares one rhythm

The reference varies its reveals and transitions, yet the pacing and easing feel related. Motion supports hierarchy: primary elements arrive first, supporting content follows, and completed states remain stable.

FormiqLab should adopt the principle, not the reference’s exact effects:

- Use the planned FDM, SLA, CNC, CO₂, and UV-galvo motion signatures for meaningful variation.
- Keep one shared timing scale and easing family.
- Establish clear animation priority: mark or primary heading, then supporting copy, then decorative detail.
- Stagger only where it clarifies hierarchy.
- Overlap compatible phases so the page feels responsive.
- Finish every transition explicitly.
- Allow users to continue scrolling normally while motion completes.
- Keep settled sections calm; do not leave everything moving.

#### 5. Strong visual anchors bridge long pages

The reference regularly introduces a new dominant anchor—large type, imagery, a project title, or a different text rhythm—so the page does not become visually monotonous.

FormiqLab needs equivalent workshop-specific anchors:

- The folding and transferring node mark.
- The illuminated CAD-like point surface.
- A restrained manufacturing diagram or process sample.
- Anonymous close-up photography of material, glass, tooling, fixtures, or surface finish.
- A technical capability index.
- A large but concise process statement.

Use one dominant anchor per major section. Do not combine the folding mark, strong point cloud, oversized heading, animated toolpath, and large image at equal intensity in the same viewport.

#### 6. Imagery creates proof and texture

The reference gains credibility and visual richness from large, well-cropped project imagery. FormiqLab intentionally avoids publishing client products, but the absence of imagery currently reduces material credibility.

Add an image direction that respects privacy:

- Anonymous macro photographs of filament layers, resin surfaces, machined edges, laser-cut sections, UV marks, K9 glass, fixtures, and tools.
- Self-initiated test pieces rather than client work.
- Tight crops that show material and finish without identifying a product.
- Consistent lighting and neutral grading.
- Hairline frames or masks that connect images to the trace-to-form system.
- Images should reveal or resolve with the relevant manufacturing motion, then remain still.

Do not use generic stock photography or machine-manufacturer marketing images.

#### 7. Micro-interactions communicate quality

The reference gives navigation, links, project entries, and contact actions clear interactive presence. FormiqLab should improve hover and focus feedback without becoming playful.

- Give text links a consistent trace-to-solid or underline behavior.
- Let capability entries respond subtly to focus and hover.
- Keep button feedback immediate and tactile.
- Use the point-cloud inspection effect only in non-interactive background areas.
- Maintain identical quality for keyboard focus and pointer hover.
- Avoid magnetic cursors, cursor replacement, excessive hover displacement, or interactions that obscure labels.

#### 8. Content hierarchy is visible before reading

The reference makes page structure understandable from scale and placement alone. FormiqLab should similarly let users identify the promise, capabilities, process, proof, and action at a glance.

Audit every page in grayscale and without animation. It should still have:

- One obvious primary idea per viewport.
- A clear reading order.
- Strong distinction between heading, explanation, metadata, and action.
- A visible path to the next relevant section or inquiry.
- Enough variation to prevent repetition without losing consistency.

### What not to borrow

Do not copy or introduce:

- The reference’s portfolio/showreel positioning.
- A showreel button or video-first hero.
- Huge repeating marquees.
- A contact modal.
- Maximal editorial typography across every viewport.
- Constant moving text.
- Project-card behavior without real FormiqLab content.
- Decorative parenthetical copy patterns.
- An additional bright color system.
- Motion that exists only to demonstrate animation skill.
- Layouts or phrasing traceable to the reference.

### FormiqLab design refinement task

Create a visual pass that preserves the existing palette, logo, languages, workshop positioning, direct tone, and manufacturing narrative while improving:

1. Typographic hierarchy.
2. Section-to-section compositional variety.
3. Intentional negative space.
4. Visual anchors.
5. Material proof.
6. Motion hierarchy.
7. Hover and focus refinement.
8. Stronger transitions into inquiry actions.

Begin with grayscale wireframes or static compositions before adding motion. A section must be visually successful while frozen. Animation may then explain how the section is manufactured; it must not rescue a weak layout.

### Evaluation

Compare FormiqLab and the reference side by side, without attempting visual similarity. Ask:

- Does every FormiqLab section have a distinct but related composition?
- Is the primary idea obvious before reading the body text?
- Does the page alternate density and breathing room intentionally?
- Does motion reinforce the current content and manufacturing method?
- Are completed states visually strong without motion?
- Is there enough anonymous material evidence to build trust?
- Does the page remain quieter and more precise than the reference?
- Is the inquiry path clearer than before?

The goal is to reach the reference’s level of intentionality and finish while remaining unmistakably FormiqLab.

### Fresh side-by-side audit and implementation direction

A new review of the current reference and FormiqLab confirms that the useful difference is not simply “more animation.” The reference establishes a strong editorial hierarchy before motion begins: its hero is a decisive typographic composition, page regions change density and scale, headings act as visual anchors, and navigation/contact actions have an immediate interactive presence. FormiqLab already has the more coherent conceptual animation system, but its settled layouts remain more repetitive and depend too heavily on animation to create distinction.

The businesses are fundamentally different. Özge Keleş sells the design and construction of digital experiences; FormiqLab designs and manufactures physical parts. Do not make FormiqLab present itself like a creative agency, web studio, designer portfolio, or experimental digital showcase. Borrow only transferable disciplines such as hierarchy, spacing, rhythm, restraint, interaction quality, and compositional confidence. FormiqLab's proof, language, imagery, and motion must remain grounded in physical geometry, materials, tolerances, surfaces, processes, fixtures, prototypes, small batches, and finished parts.

The first reference-derived implementation pass should therefore improve static composition before adding any new effect.

#### Transfer these principles

- Make the hero read as one composed object: plaque, promise, supporting sentence, process labels, and inquiry action should have deliberate alignment and a clear first-to-last reading order.
- Give each major homepage section one dominant typographic anchor with an intentional line break and focal position.
- Replace repeated near-identical section arrangements with two or three reusable composition families: a hero composition, a concise indexed statement composition, and a process/inquiry composition.
- Alternate density deliberately: a concentrated hero, quieter explanatory sections, then a compact and confident inquiry transition.
- Use section numbers, process labels, rules, and datum-like details as restrained structural devices rather than free-floating decoration.
- Make the header inquiry action and final inquiry transition visually unmistakable without increasing the number of calls to action.
- Refine link, button, hover, and keyboard-focus states so interaction quality matches the manufacturing animations.
- Make every section look finished and intentional when animation is disabled or paused on its final frame.

#### Preserve FormiqLab's advantage

- Keep the manufacturing narrative and process-specific motion; it is more relevant to FormiqLab than the reference's general editorial effects.
- Present FormiqLab as a designer and maker of physical parts, not as a designer of websites, brands, or digital experiences.
- Let credibility come from process understanding, material behavior, manufactured detail, practical applications, and eventual demonstration parts—not from portfolio-showreel conventions.
- Keep the direct, concise customer language.
- Keep the dark, restrained workshop atmosphere and one controlled accent.
- Keep the inquiry route visible and conventional rather than hiding it in a modal.
- Preserve semantic text and native scrolling.

#### Specific weaknesses to correct

- The repeated mark-left/text-right pattern makes distinct messages feel like interchangeable slides.
- Some viewport-height sections create waiting space rather than useful negative space.
- Body text, metadata, and calls to action do not always have enough hierarchical separation from the animated headings.
- The homepage explains the offer clearly, but it provides little static material evidence; future self-initiated demonstration pieces or anonymous macro material images should supply this, not stock imagery.
- The current background, logo transition, heading process, and plaque can compete if they are all prominent in one viewport. Apply the one-anchor/one-major-animation budget.

#### Recommended scope for the first visual pass

Limit the initial implementation to the homepage and do not add photography until suitable original material exists.

1. Produce static desktop and mobile compositions first.
2. Refine hero alignment, type scale, maximum line lengths, and CTA placement.
3. Establish two contrasting but related layouts for the three explanatory sections.
4. Improve the transition from the last explanation into the inquiry action.
5. Refine link, button, hover, and focus states.
6. Reattach the existing manufacturing animations to the new compositions without inventing additional effects.
7. Test the final states with motion disabled, then test animation timing and overlap.

Do not combine this pass with the point-cloud rewrite, logo redesign, new color exploration, photography, or an additional animation style. Those should remain separate so the source of any improvement or regression is clear.

#### Acceptance criteria

- A visitor can identify the promise, available methods, intended customer, and inquiry action within five seconds.
- Every homepage section has a recognizably different purpose and composition without appearing to belong to a different site.
- The page feels more confident and finished even in a static screenshot.
- Empty space directs attention rather than delaying information.
- The inquiry action is clearer than on the reference site.
- No viewport contains more than one dominant visual anchor and one major animation.
- Mobile keeps an efficient content flow and does not reproduce desktop theatrical spacing.
- The result is inspired by the reference's discipline, not visually traceable to its layouts or branding.

### Governing constraint: clarity and inquiry conversion

The reference can feel visually cluttered. FormiqLab must not inherit that weakness. Its primary business goal is to help a potential customer understand the offer quickly and start an inquiry with confidence.

Every design and animation decision must support one of these purposes:

1. Explain what FormiqLab can make.
2. Show who the service is for.
3. Explain how an order begins and progresses.
4. Build confidence in the available processes and workmanship.
5. Lead the visitor toward the inquiry action.

If an element does not materially support one of these purposes, remove it or reduce its prominence.

#### Core information must remain immediately accessible

Visitors should be able to determine quickly:

- What FormiqLab does.
- Which manufacturing technologies are available.
- That work is commissioned and produced in small batches.
- What kinds of parts or problems are appropriate.
- What information is needed to begin.
- What happens after the inquiry.
- How to contact FormiqLab.

Do not hide core information behind hover effects, animation completion, modals, carousels, accordions, or ambiguous labels.

#### Inquiry action hierarchy

- Keep one obvious primary inquiry action in the header.
- Include a relevant inquiry action after persuasive decision points, especially the homepage summary, Capabilities, and Process.
- Use consistent wording within each language.
- Do not place multiple equally prominent calls to action in one viewport.
- Secondary actions such as email may remain visible but visually subordinate.
- The inquiry button must not compete with decorative animation.
- The button should remain accessible on mobile without consuming excessive header space.
- On the contact page, replace the self-referencing inquiry button with an appropriate current-page or email treatment.

#### Complexity budget

Use a strict visual budget per viewport:

- One primary message.
- One primary action where relevant.
- One dominant visual anchor.
- At most one major animation.
- Supporting copy and metadata remain quiet.

Do not simultaneously emphasize oversized typography, an animated section logo, an illuminated point cloud, an animated manufacturing path, a large image, and multiple accent elements. Establish a hierarchy and suppress the rest.

#### Progressive depth

Structure the experience in layers:

- First scan: promise, capabilities, small-batch positioning, inquiry action.
- Second scan: example applications, materials, constraints, and process.
- Detailed reading: equipment names, legal information, and technical specifics.

Keep advanced or machine-specific details available without allowing them to dominate the primary journey.

#### Content and layout discipline

- Prefer short, concrete statements over decorative editorial copy.
- Avoid repeated claims across adjacent sections.
- Keep body lines comfortably readable.
- Use section variation to clarify different information types, not merely to create spectacle.
- Preserve generous spacing, but remove empty areas that delay access to useful information.
- Ensure users can reach the inquiry form through ordinary scrolling and clear links.
- The design must remain understandable with animation disabled.

#### Conversion-oriented evaluation

Test the homepage with these tasks:

1. In five seconds, can a new visitor explain what FormiqLab offers?
2. Can they identify whether their small-part project may fit?
3. Can they find the inquiry action immediately?
4. Can they understand what information to provide?
5. Can they reach the form without navigating through unnecessary content?

Also evaluate every proposed decorative element by asking:

- Does it clarify the manufacturing idea?
- Does it increase trust?
- Does it guide attention toward useful content or the inquiry action?
- Does it slow comprehension or compete with the call to action?

Retain an element only when its contribution outweighs its visual and performance cost.

## Logo refinement: preserve the existing identity

Refine the current FormiqLab logo without redesigning it. Preserve the recognizable six-node connected mark, its overall topology, the FormiqLab name, and the existing brand idea. This is an optical and technical quality pass, not a new identity project.

Source assets to inspect:

- `references/incoming/formiqlab-mark.svg`
- `references/incoming/formiqlab-logo.png`
- `references/incoming/formiqlab_logo_300dpi.svg`
- `public/favicon.svg`
- `public/logo-lockup.png`
- `src/components/Mark.astro`
- `src/components/SectionMark.astro`

Do not overwrite or delete the incoming reference assets. Produce refined derivatives separately and keep the originals available for comparison.

### Preserve

- Six nodes.
- The existing link topology unless a connection is proven to be an accidental tracing defect.
- The recognizable overall silhouette and orientation.
- The connected-form concept.
- The FormiqLab name and capitalization.
- The white-on-dark primary presentation.
- Violet as a secondary signal rather than the main logo color.
- Recognition across the header, homepage, footer, favicon, and folding section animation.

Do not simplify the mark into a generic molecule, network icon, hexagon, letter F, ant, circuit, or abstract technology symbol. Do not introduce a new emblem.

### Geometry refinement

- Compare the traced SVG against the original high-resolution lockup.
- Correct only genuine tracing inaccuracies and optical imbalance.
- Normalize node geometry so circles render cleanly and consistently.
- Review node radius relative to link thickness.
- Review link endpoints so connections meet node centers or edges consistently according to the intended construction.
- Eliminate tiny gaps, overshoots, uneven joins, and subpixel artifacts.
- Check whether the mark appears visually centered, not merely mathematically centered.
- Preserve intentional asymmetry; do not force the mark into a symmetrical construction.
- Review the outer silhouette at 16, 20, 24, 28, 32, 48, 96, and 256 pixels.
- Make minimal optical corrections for small sizes only where necessary.

If separate small-size geometry is needed, create an explicit responsive micro-mark variant that preserves the same nodes and topology. Do not silently distort the master mark.

### Stroke and filled-shape consistency

The source PNG is a filled shape while the web implementation reconstructs the mark from stroked links and filled nodes. Ensure the web version matches the perceived weight and joins of the source:

- Avoid links appearing thinner or weaker than the original.
- Avoid doubled visual weight where links meet nodes.
- Use round caps and joins only if they match the source character.
- Verify that antialiasing does not make diagonal links look inconsistent.
- Consider a filled compound SVG master if it reproduces the original more faithfully and still supports animation.
- If animation requires separate links and nodes, keep a geometrically equivalent animation-ready version derived from the refined master.

### Wordmark and lockup

- Review the spacing between the mark and “FormiqLab.”
- Correct the optical vertical alignment between symbol and wordmark.
- Keep the current name and restrained sans-serif character.
- Do not invent a new custom wordmark unless the existing source already contains custom letterforms that need faithful reconstruction.
- Preserve readable spacing at header size.
- Create clear horizontal-lockup sizing rules for header and footer use.
- Define minimum size and clear space.
- Avoid stretching the PNG lockup or relying on raster assets where a clean SVG is possible.

### Digital variants

Prepare and verify only the variants the site actually needs:

- Primary white mark on dark ground.
- Horizontal white lockup on dark ground.
- Single-color dark version for light or print contexts if required.
- Favicon/app-icon treatment that remains recognizable at very small sizes.
- Animation-ready separated-node/link version.

Do not create unnecessary gradients, outlines, badges, shadows, 3D versions, or a large brand-asset system.

### Favicon

- Test the favicon at 16 and 32 CSS pixels.
- Ensure nodes do not merge into an indistinct blob.
- Ensure links do not disappear unpredictably.
- Preserve adequate padding inside the favicon canvas.
- Use a simplified micro rendering only if required, while retaining all six nodes and the same topology.
- Verify appearance in both light and dark browser chrome where possible.

### Animation readiness

The refined mark must support the planned fold–transfer–unfold behavior:

- Give every node and link stable identifiers.
- Define authoritative open-state coordinates.
- Define one compact folded-state geometry separately from the master artwork.
- Keep links attached correctly throughout interpolation.
- Avoid geometry that causes links to cross chaotically during folding.
- Snap exactly back to the authoritative open geometry after unfolding.
- The static logo must never depend on animation code to render correctly.
- Reduced-motion and no-JavaScript states must show the complete refined mark.

Do not alter the master logo merely to make the animation easier. Adapt the animation to the identity.

### Deliverables and comparison

- Preserve the original assets.
- Provide a refined master SVG.
- Provide the animation-ready SVG/component representation.
- Update site usage consistently only after comparison and approval.
- Produce a visual comparison sheet showing original and refined versions at the same sizes.
- Include header, footer, favicon, and large hero contexts.
- Document every geometric adjustment; avoid unexplained subjective changes.

### Acceptance criteria

- Existing users would recognize it as the same FormiqLab logo immediately.
- The six-node silhouette and connected topology remain intact.
- The mark looks cleaner and more balanced at both 28 px and large hero sizes.
- The wordmark relationship feels intentional.
- The favicon is legible.
- Static, reduced-motion, and animated versions resolve to the same authoritative geometry.
- No variant looks like a different brand.

### Optional manufacturing-derived detail

Explore whether the existing mark can gain a subtle manufacturing character without becoming a redesign. Treat this as a controlled refinement study. The six-node topology, silhouette, simplicity, and immediate recognition remain more important than adding detail.

Candidate cues may come from:

- Machined chamfers.
- Internal fillets and cutter-radius constraints.
- Countersunk or spot-faced holes.
- Cleanly trimmed stock edges.
- Toolpath lead-ins and lead-outs.
- Layered deposition or stepped depth.
- Precise registration and datum points.

Do not combine all of these. Select at most one primary cue and, if necessary, one extremely subtle supporting cue.

#### Preferred exploration order

1. **Chamfered node study:** retain the circular perception of each node but test a restrained flat or chamfer treatment that becomes visible at medium and large sizes. The nodes must not turn into obvious hexagons, nuts, gears, or bolts.
2. **Machined-junction study:** refine how links enter nodes using consistent tangent, fillet, or recessed-junction logic. This may communicate machining more effectively than decorating the outer silhouette.
3. **Tool-radius study:** allow selected internal corners or link transitions to express one consistent cutter radius while preserving the current topology.
4. **Depth-step study:** test one restrained inner edge or stepped surface treatment for large lockup use only. Do not use it in the favicon or small header mark if it reduces clarity.

The likely strongest direction is a very small chamfer or machined tangent treatment rather than adding literal manufacturing icons.

#### Simplicity constraints

- The mark must still read clearly as a six-node connected form in solid one-color reproduction.
- It must work without gradients, shading, texture, or animation.
- The core silhouette must remain identifiable at 16–28 px.
- Fine manufacturing detail may disappear gracefully at small sizes; it must not create noise or accidental gaps.
- Do not add gear teeth, drill bits, end mills, printer nozzles, laser rays, layer-line patterns, sparks, measurement ticks, dimension arrows, or machine outlines.
- Do not make every node a different manufacturing process.
- Do not use faux-metal effects, bevel filters, shadows, or 3D rendering in the master logo.
- Avoid making the mark feel automotive, construction-oriented, or like an engineering-software icon.

#### Responsive logo detail

Use an intentional optical-size system if the chosen manufacturing cue cannot survive every scale:

- **Micro:** favicon and very small UI; simplest authoritative silhouette.
- **Standard:** header and footer; manufacturing cue present only if completely clean.
- **Display:** hero and brand applications; full refined chamfer, fillet, or depth detail may be visible.

All optical sizes must clearly be the same logo. Differences should be comparable to typeface optical sizing, not separate variants.

#### Relation to animation

- Folding must use the simple structural geometry of nodes and links.
- Manufacturing details should resolve cleanly during the final unfold rather than complicating the compact transfer state.
- The compact folded mark may suppress display-only details.
- At the target, the mark can finish with one brief fabrication gesture related to the selected cue—for example, a chamfer pass or finishing contour—but it must settle immediately afterward.
- Do not make the logo cycle through FDM, resin, CNC, CO₂, and UV treatments.

#### Evaluation study

Create side-by-side monochrome studies at 16, 28, 64, and 256 px:

1. Refined original with no manufacturing detail.
2. Restrained chamfered-node version.
3. Refined machined-junction or fillet version.
4. One combined version only if the individual studies justify it.

Evaluate each version by asking:

- Is it immediately recognizable as the existing mark?
- Does it remain simple when viewed for one second?
- Does the manufacturing cue feel inherent to the geometry rather than applied decoration?
- Is it cleaner than the original at header size?
- Does it still reproduce as a single-color SVG?
- Would the mark remain legible if embroidered, engraved, printed, or laser marked?

Prefer the refined original if none of the manufacturing treatments improves it unambiguously. Adding a feature is not itself a successful refinement.

### Optional single-accent study

Test whether one element of the refined mark should use the active brand accent in digital contexts. Keep the authoritative master and all required reproduction versions fully monochrome so the identity does not depend on color.

Preferred direction:

- Use the upper-right outer node (`n1` in the authoritative geometry, currently near `88,19`) as the single accent element.
- Treat it as a directional signal or completed endpoint while keeping the central junction structural and white.
- Keep all other nodes and links white on the dark ground.
- Use the accent consistently; do not select a different node per page or animation.

Avoid accenting a link as the primary proposal. A colored link can imply a preferred, active, incomplete, or broken connection and may unbalance the topology. Include one accented-link comparison only if it helps verify that the node direction is stronger.

The accent node may be used in these contexts:

- Large hero mark.
- Completed state after the intro animation.
- Final unfolded state at a section target.
- Selected digital lockups where the accent has enough contrast and visual weight.

Keep the mark entirely monochrome for:

- Favicon sizes where the color distinction becomes unclear.
- Single-color print.
- Engraving, embossing, cutting, embroidery, and stamps.
- Situations where the accent would compete with the inquiry button.

Do not animate the accent continuously. It may appear once as a brief registration or completion signal, then remain stable. Do not make it pulse, blink, travel randomly between nodes, or indicate live network activity.

Compare at minimum:

1. All-white refined mark.
2. Upper-right node in the active accent color.
3. One carefully selected link in the active accent color.

Evaluate at 28, 64, and 256 px and beside the inquiry button. Select the accent version only if it improves recognition and hierarchy without weakening the white mark, confusing the topology, or creating a second competing accent focal point.

## Color-system refinement

Refine the existing color system without changing FormiqLab into a different visual identity. Preserve the quiet dark foundation, light typography, and violet signal. The purpose is to improve depth, hierarchy, material character, readability, and consistency—not to add a broad palette.

Current reference palette:

- Ground: `#0D0D0F`
- Surface: `#16161A`
- Text: `#F4F4F2`
- Muted: `#8A8494`
- Hairline: `rgba(244, 244, 242, 0.14)`
- Accent: `#FF3EB5`
- Accent hover: `#FF68C7`

### Direction

- Keep one chromatic family: signal magenta.
- Keep the main ground near-black rather than pure black.
- Keep primary text slightly softened rather than pure white.
- Build richer hierarchy through carefully related neutrals and opacity levels.
- Let the palette feel precise, material, and workshop-oriented rather than synthetic or neon.
- Ensure the inquiry action remains the strongest persistent color signal.

Do not add a rainbow process palette, assign a different color to every manufacturing technology, or introduce unrelated blue, green, orange, and red brand colors.

### Areas to improve

#### 1. Ground and surface depth

The current ground and surface are close enough that some layered areas can feel flat. Test a more intentional dark hierarchy:

- Page ground.
- Raised navigation or sticky-header surface.
- Form-field and panel surface.
- Hover or selected surface.
- Overlay or modal surface only if one is genuinely needed.

These values should remain close and restrained. Avoid obvious card blocks or alternating section stripes.

Consider a subtle cool-neutral bias that supports the violet, while retaining enough warmth in the text to avoid a sterile software-dashboard appearance.

#### 2. Text hierarchy

Define explicit tokens for:

- Primary text.
- Secondary text.
- Muted metadata.
- Disabled or decorative text.
- Text on the accent button.

Do not use low opacity as the only method for every secondary level. Confirm that important muted copy remains readable on both the ground and raised surfaces.

#### 3. Hairlines and construction traces

Create separate but related tokens for:

- Resting hairline.
- Manufacturing trace.
- Completed rule.
- Focus outline.
- Form-field border.
- Hovered or active border.

The trace state should be visible enough to communicate unfinished geometry without looking like disabled content. Completed lines should feel materially stronger without becoming bright dividers everywhere.

#### 4. Violet accent roles

Use violet according to a strict hierarchy:

1. Primary inquiry button.
2. Keyboard focus and essential interactive state.
3. Selected navigation state.
4. One restrained manufacturing or logo completion signal.
5. Occasional technical highlight.

Do not use violet simultaneously for many large headings, the logo, point cloud, toolpaths, buttons, rules, and links in the same viewport.

Consider separate functional violet tokens derived from one hue family:

- Primary accent.
- Hover accent.
- Subtle accent surface.
- Accent hairline or glow.
- Text-safe accent for links on the dark ground.

The differences should mainly come from lightness, chroma, and alpha—not unrelated hues.

#### 5. Manufacturing animation colors

Keep all process animations within the same brand system:

- White or neutral represents material/form.
- Muted neutral represents trace, stock, or inactive geometry.
- Violet represents active tooling, exposure, registration, or completion.

Differentiate FDM, SLA, CNC, CO₂, and UV galvo through movement and geometry, not separate colors.

Avoid realistic orange sparks, molten-red cuts, resin-blue liquid, green CNC paths, or multicolor CAM visualization unless used only in internal prototypes and removed from production.

### Palette studies

Produce three restrained comparison palettes:

1. **Refined neutral:** very close to the existing palette, correcting hierarchy and contrast only.
2. **Cool workshop:** slightly cooler graphite surfaces that make the violet and warm-white text feel more precise.
3. **Warm material:** subtly warmer dark neutrals inspired by graphite, machined stock, and workshop surfaces, while keeping violet compatible.

Each study must preserve the same number of functional tokens. Do not make one option appear more exciting merely by adding more colors.

Show each palette in real interface contexts:

- Header at rest and after scrolling.
- Hero mark and heading.
- Body text and muted labels.
- Capability section.
- Inquiry button and hover state.
- Form fields, error, success, and focus states.
- Footer.
- Point-cloud illumination.
- Manufacturing trace and completed form.
- Monochrome and single-accent logo.

### Accessibility

- Test text and interactive states against WCAG contrast requirements.
- Target at least WCAG AA for ordinary text.
- Do not rely on color alone for active, error, success, or completed states.
- Ensure focus indicators remain clearly visible against every surface.
- Verify the muted text used for meaningful information, not only decorative labels.
- Test the inquiry button text, hover state, and focus state.
- Test common color-vision deficiencies even though the palette is mostly monochromatic.

Create dedicated error and success colors only if necessary for comprehension. If introduced, keep them functional, muted, and outside the core brand palette. Never reuse the violet accent as an error indication.

### Environmental and display testing

Review the selected palette on:

- Standard and wide-gamut displays.
- High and low brightness.
- Dark rooms and bright environments.
- Mobile OLED screens where near-black values may crush together.
- Screenshots and compressed images.

Avoid differences between dark surfaces that disappear on ordinary displays. Avoid very low-opacity details that become invisible after compression.

### Implementation

- Centralize the final tokens as CSS custom properties.
- Use semantic names rather than names tied to a specific hex value.
- Remove isolated hard-coded colors from components and animation scripts.
- Where canvas or SVG code needs colors, read shared CSS variables or pass a centralized configuration.
- Document the intended role of every token.
- Keep the existing palette available as the baseline for comparison.

### Acceptance criteria

- The site remains immediately recognizable as the same dark FormiqLab identity.
- The hierarchy between ground, raised surfaces, fields, and active states is clearer.
- Body and muted text are comfortably readable.
- Violet remains special and guides attention toward inquiry.
- Manufacturing animations feel related without relying on different process colors.
- The refined logo works in both monochrome and single-accent forms.
- No viewport feels oversaturated with violet.
- The palette performs reliably on ordinary mobile and desktop displays.

### Reconsider the accent hue before committing

The violet accent is not final. Evaluate whether it expresses FormiqLab’s combination of precision, small-scale manufacturing, experimentation, and direct personal service better than other restrained accent families.

Keep the site structurally neutral during this study. The accent must remain replaceable through semantic tokens rather than being embedded into images, component-specific rules, or animation logic.

#### Current violet: strengths and risks

Potential strengths:

- Distinctive against the near-black ground.
- Refined and contemporary.
- Works naturally with white and graphite.
- Supports UV and optical associations.
- Less aggressive than red, orange, or neon green.

Potential risks:

- Can feel soft or cosmetic.
- Can resemble creative-software, AI, Web3, or SaaS branding.
- May not communicate physical fabrication strongly enough.
- Glow effects can quickly make it feel synthetic or futuristic.

Do not retain violet simply because it is already implemented.

#### Accent families to test

Test a small, disciplined set rather than browsing arbitrary colors:

1. **Refined violet:** a less pastel, slightly more mineral or ink-like version of the current hue.
2. **Technical cobalt:** a clear, precise blue with enough warmth to avoid generic corporate blue.
3. **Cold cyan-blue:** a restrained optical or inspection-light accent; avoid bright cyberpunk cyan.
4. **Industrial signal yellow:** a controlled yellow-lime or chartreuse signal used very sparingly; test carefully for legibility and visual aggression.
5. **Machined amber:** a muted amber or warm metal signal; avoid orange spark, construction, or warning-sign associations.

The final comparison may discard options early if they conflict with the brand. Do not force five complete palette implementations if initial contrast and context tests show that some are unsuitable.

#### Likely direction

Prioritize refined violet and technical cobalt first. They are most compatible with the existing white mark, dark ground, UV process, and quiet tone. Use cyan, signal yellow, and amber as challenge options to verify whether the brand needs a colder or more physical signal.

#### Evaluation contexts

Compare every viable accent using the same neutral palette and the same interface states:

- Inquiry button at rest, hover, focus, and pressed states.
- Upper-right accent node in the logo.
- Selected navigation item.
- Text link.
- Keyboard focus ring.
- Manufacturing-active point or toolpath.
- Point-cloud inspection light.
- Form success and error shown separately with functional colors.
- Header and footer.
- Mobile viewport.

Do not compare accents as isolated color swatches. Judge them only in realistic interface contexts.

#### Decision criteria

Score each accent on:

- Immediate visibility of the inquiry action.
- Compatibility with the white logo.
- Precision rather than playfulness.
- Physical workshop credibility.
- Distinction from generic SaaS and AI branding.
- Suitability for both English and German pages.
- Performance in small focus indicators and thin toolpaths.
- Accessibility against ground and surface colors.
- Restraint across a long page.
- Ability to support UV, laser, CNC, resin, and FDM without belonging exclusively to one process.

Also perform a five-second brand-impression test using neutral descriptions such as precise, inventive, physical, premium, approachable, technical, soft, corporate, playful, and futuristic. Select the accent whose impression best matches FormiqLab rather than the most visually exciting swatch.

#### Guardrails

- Keep only one brand accent family.
- Do not color-code the five manufacturing processes.
- Do not use the selected accent on every animated element.
- Do not change the logo master so it depends on the selected hue.
- Preserve a complete monochrome experience.
- Avoid high-saturation neon unless testing proves it remains quiet in context.
- Keep error and success states semantically separate from the brand accent.

The final color decision should be documented with rejected alternatives and reasons. If no alternative improves the brand unambiguously, retain a refined version of the existing violet.

### High-impact direction: a color that slams

Add a deliberate high-impact accent study. The accent should create an immediate visual hit against the dark ground, make the inquiry action unmistakable, and give FormiqLab a more physical and memorable signal than the current soft violet.

Primary candidate: **signal chartreuse / acid yellow-green**.

Starting range for exploration, not final values:

- `#D7FF3F`
- `#C8FF2E`
- `#BFFF00`

Tune the final hue and luminance in context. Avoid drifting into ordinary lime green, fluorescent sports branding, gaming aesthetics, or radioactive/cyberpunk effects.

Why this direction may work:

- Extremely strong contrast against graphite and near-black.
- Makes the inquiry action immediately visible.
- Connects to machine safety, inspection, registration, active tooling, and workshop signal markings.
- Feels more physical and industrial than violet.
- Can make the otherwise quiet monochrome system memorable with very little color.
- Does not belong exclusively to FDM, resin, CNC, CO₂, or UV.

Primary risks:

- Can feel aggressive or inexpensive if overused.
- Can resemble construction, sportswear, gaming, or energy-drink branding.
- Large glowing areas may become visually exhausting.
- It can overpower the white logo and the content hierarchy.

#### Strict usage budget

If chartreuse is selected, use it more sparingly than the current violet:

- Primary inquiry button.
- Keyboard focus ring.
- Selected navigation state.
- One upper-right logo node in selected digital contexts.
- One small active manufacturing point or registration mark.

Normally do not use it for:

- Large heading words.
- Large backgrounds or section fills.
- Long rules and complete frames.
- Entire toolpaths.
- Body links repeated throughout long legal pages.
- Large point-cloud areas.
- Multiple simultaneous animated effects.

In any viewport, the inquiry action should normally remain the largest chartreuse area.

#### Supporting treatment

- Keep primary text warm white.
- Keep the ground and surfaces graphite-black.
- Use chartreuse mostly as a solid signal, not a glow.
- If glow is necessary for a laser or inspection point, keep it tight and brief.
- Use a deeper, slightly dirtier chartreuse for subtle borders or surfaces rather than lowering opacity until it becomes muddy.
- Ensure button text remains near-black and passes contrast requirements.

#### Challenge candidates

Compare signal chartreuse against two other accents that also “slam”:

1. **Hot industrial orange-red**, approximately `#FF4F1F` to `#FF5C35`: physical, energetic, and fabrication-related, but at risk of feeling like heat, warning, or construction.
2. **Electric ultramarine**, approximately `#4D5CFF` to `#635BFF`: intense and precise, but at risk of returning to software/SaaS associations.

Do not expand the production palette to include all three. They are mutually exclusive brand-accent candidates.

#### Required comparison

Create otherwise identical homepage and contact-page mockups using:

1. Refined violet.
2. Signal chartreuse.
3. Hot industrial orange-red.
4. Electric ultramarine.

Compare them at normal viewing size, in grayscale, and after five seconds of exposure. Test which option makes the inquiry action easiest to find without making the site feel loud overall.

The target balance is: **quiet site, forceful signal**.

The selected accent should “slam” because it is rare, sharply contrasted, and strategically placed—not because the whole website is saturated with it.

### High-impact candidate: industrial magenta

Add a saturated pink or magenta as a serious accent candidate. Explore a sharp, technical, ink-like magenta rather than pastel, rose, bubblegum, or soft luxury pink.

Starting range for exploration, not final values:

- `#FF3EB5`
- `#FF2FA8`
- `#FF4FC8`
- A slightly cooler option near `#F43CFF` only if it does not return to the existing violet character.

Why it may work:

- Strong immediate contrast against near-black and graphite.
- More unexpected and ownable in a small-scale manufacturing context than blue or orange.
- Can connect to UV energy, optical inspection, registration ink, marking, and active process signals.
- Keeps the brand inventive and personal rather than corporate-industrial.
- Makes the inquiry action highly visible.
- Pairs naturally with warm white and monochrome manufacturing imagery.

Primary risks:

- Can feel cosmetic, fashion-oriented, playful, or nightclub-like.
- Can resemble creative-software branding if paired with gradients and glow.
- Can become visually tiring when used over large areas.
- A pink-to-purple treatment would weaken the desired decisive signal.

#### Direction and guardrails

- Prefer a single flat industrial magenta.
- Avoid pink-purple gradients.
- Avoid pastel backgrounds.
- Avoid soft bloom, glossy treatment, iridescence, and vaporwave styling.
- Pair it with hard graphite, warm white, precise typography, and manufacturing geometry.
- Use near-black text on filled magenta buttons if contrast testing supports it.
- Keep white as the primary logo color.
- If one logo node uses the active accent, use the upper-right node and ensure it appears as a registration or completion point rather than decoration.
- Do not make the entire point cloud pink; use magenta only at the inspection focus or nearest points.

#### Usage budget

Use industrial magenta for the same restricted roles as the other accent candidates:

- Inquiry button.
- Focus ring.
- Selected navigation state.
- Upper-right logo node in selected digital contexts.
- Active tool, registration, or completion point.

Avoid using it across large headings, section backgrounds, full frames, multiple simultaneous animations, or repeated decorative copy.

#### Comparison update

Include industrial magenta in the identical-context accent comparison:

1. Refined violet.
2. Signal chartreuse.
3. Industrial magenta.
4. Hot industrial orange-red.
5. Electric ultramarine.

Evaluate whether magenta feels:

- Decisive rather than soft.
- Technical rather than cosmetic.
- Inventive rather than playful.
- Memorable without dominating the page.
- Compatible with physical workshop imagery.
- Distinct from generic AI and creative-software branding.

If selected, refer to it internally as `signal-magenta` or `process-magenta`, not simply `pink`, to keep implementation and design decisions tied to its functional role.

## Correct the UV-galvo engraving behavior

The current heading animation still reads as a conventional point laser because one visible glowing dot moves slowly through the letters. A galvo system also focuses energy to a small spot, but its recognizable motion comes from extremely fast mirror-directed scanning, rapid non-marking jumps, dense hatch fills, and the absence of a physically traveling toolhead.

Refactor the effect so it reads as galvo marking rather than “a laser pointer drawing text.”

This is a visual metaphor, not an engineering simulation. It only needs to look convincingly galvo-like at normal viewing speed. Prefer a clear, elegant illusion over physically exact beam planning, mirror kinematics, hatch intersection calculations, or unnecessary technical complexity.

### Universal galvo sequence

Use the same basic visual sequence everywhere a UV-galvo engraving treatment appears:

1. The complete target geometry is visible as a quiet outline.
2. The outline may receive one brief registration or activation highlight.
3. The galvo scan begins.
4. Top-down scan regions replace the outline with solid form.
5. The finished geometry becomes completely solid and static.

This applies to:

- Homepage hero headings.
- Section headings assigned to UV galvo.
- Small technical labels when they use the galvo treatment.
- Logo or node-mark finishing details if galvo marking is used there.

Do not start a galvo animation from a completely blank target unless a specific composition explicitly requires it. The outline represents the prepared vector geometry or marking boundary; the scan represents the manufacturing operation that turns it into finished form.

The outline must show the entire intended target, including every letter and final character. It must not itself animate character by character. It appears as one prepared geometry state before the marking pass begins.

The transition from outline to solid must be additive and deterministic:

- Unprocessed regions retain the quiet outline.
- Active scan regions receive the brief marking treatment.
- Completed regions become solid.
- Completed regions do not return to outline.
- At the end, remove temporary scan effects and snap the entire target to its authoritative solid state.

### Preferred simplified illusion

Reveal headings through a compact galvo work field that advances through the line. Never reveal or engrave the entire line-width band at once. At any instant, only a narrow local window of the heading should be actively accumulating fill.

The work-field boundaries are independent of letters, spaces, and words. A pass may stop halfway through a glyph, and a neighboring field may begin marking the next word before the earlier field has completely finished. This controlled overlap is desirable: it should feel like adjacent scan tiles being scheduled rapidly, not a typewriter or a CSS wipe.

Example behavior:

1. A shallow horizontal scan band enters at the top of the heading.
2. It rapidly resolves the upper portion of a small, irregular-width fragment—normally around one to three letters, never the whole line.
3. The band advances downward through those glyph fragments while an adjacent field begins on the following fragment or word before the first field is fully complete.
4. Group boundaries may cut through a letter so the reveal does not look like a character-by-character text animation.
5. Several adjacent groups overlap briefly in time.
6. These local fields cascade across and down the heading until it resolves into clean solid text.

The use of partial letters at field boundaries is mandatory. Revealing exact character groups still reads as a text effect. A field can engrave half of one letter, two complete letters, and part of the next; the following field can continue that split letter while also beginning the next word. No visible seam may remain after the fields merge.

Suggested region widths:

- Approximately 1.25–3.25 average glyph widths, with occasional slightly wider fields only on very large headings.
- Vary widths deterministically according to the heading width.
- Avoid random widths on every load.
- Let neighboring regions overlap spatially by approximately 8–20% so no vertical seam remains.
- Overlap neighboring fields in time by approximately 15–35%; do not wait for one field to finish before starting the next.
- Cap the active aperture so a single pass cannot expose most or all of a short line. For short headings, reduce the field width proportionally.

Suggested vertical behavior:

- Use 4–10 horizontal bands depending on heading size.
- Process bands from top to bottom.
- Slightly overlap adjacent bands.
- A subtle alternating horizontal direction may be visible inside the active band, but it is optional.
- The dominant perception should be top-down field marking.

This simplified mask-based approach is preferred if it produces a clearer, smoother, and more reliable result than rendering literal hatch paths.

### Remove the current visual behavior

- Do not move one bright dot slowly from character to character.
- Do not reveal headings as a single continuous handwriting path.
- Do not let the beam visibly traverse spaces between letters.
- Do not treat each complete letter as one sequential stage before starting the next.
- Do not use smooth gantry-like acceleration between distant parts of the heading.
- Do not leave a large glowing point resting on the current character.
- Do not make the final letters wait for the pointer to reach them.

That behavior resembles a plotted vector path or mechanically moved laser head, not a galvo scan field.

### Galvo motion signature

The revised effect should communicate:

- Near-instant beam redirection through scanning mirrors.
- Fast marking inside a fixed field.
- Extremely short active strokes.
- Invisible or nearly invisible jump moves.
- Alternating bidirectional hatch passes.
- Rapid completion of multiple nearby regions.
- A clean, low-thermal UV result.

The user should perceive a surface being scanned and marked, not a dot traveling across the page.

### Heading construction

Choose the simplest technique that creates the intended perception. A top-down clipped reveal using overlapping scan regions is sufficient. Literal per-glyph hatch geometry is optional, not required.

For filled heading glyphs:

1. Preserve the real semantic text underneath or as the authoritative accessible layer.
2. Create a temporary visual marking layer using SVG masks, clipped pseudo-elements, or another lightweight technique.
3. Divide the glyph area into broad scan regions and horizontal bands; add fine hatch texture only if it remains lightweight.
4. Mark several adjacent bands or partial-letter groups rapidly.
5. Optionally alternate left-to-right and right-to-left passes inside the active band.
6. Use invisible jump moves between disconnected glyph regions.
7. Allow several letters within the local scan field to progress during the same time interval.
8. Merge the marked result into the final solid text.
9. Explicitly snap the complete heading to its finished state.

The final production text must remain normal semantic HTML. Do not leave thousands of SVG hatch lines in the settled DOM if a mask or composited layer can be removed after completion.

### Visible beam treatment

The focused point may appear, but only as a secondary trace of the scan:

- Make it very small and sharp.
- Show it only during active hatch strokes.
- Hide it during jump moves.
- Move it fast enough that individual long-distance travel is not followed visually.
- Use a short afterimage or two-to-four-sample persistence trail to imply scan velocity.
- Keep bloom tight and local.
- Avoid a large orb, long comet tail, or continuous glowing cursor.

At normal speed, the dominant perception should be rapidly accumulating hatch marks, not the point itself.

### Scan-field behavior

- Treat the heading as a sequence of compact, overlapping galvo fields—not one line-wide field.
- Process compact regions in quick bursts rather than crawling across the entire text baseline.
- It is acceptable for marking to progress broadly left-to-right for reading clarity, but field scheduling must cross letter and word boundaries.
- Never align every field start or stop to a glyph boundary.
- Permit the next word region to begin while an unfinished fragment of the previous word is still being filled.
- Keep only a small number of neighboring fields active simultaneously so the effect remains legible rather than becoming a whole-line wipe.
- Optional field boundaries may be implied by brief registration corners or a faint scan aperture, but do not draw a persistent box around the heading.
- Do not simulate a heavy toolhead or gantry.

### Hatch behavior

Detailed hatch rendering is a secondary enhancement. The effect succeeds if the viewer reads it as a fast galvo field even when the implementation is primarily a clipped top-down reveal.

- Use fine parallel hatch lines clipped to glyph shapes.
- Test horizontal, slightly angled, and cross-hatch approaches.
- Start with a shallow angle such as 0–15 degrees rather than a decorative steep diagonal.
- Keep line spacing consistent and fine enough to merge visually into solid type.
- Bidirectional passes should alternate direction.
- Allow a second fast finishing contour only if it improves edge clarity.
- The finished glyph must become completely solid; hatch texture must not reduce final readability.

### Timing

The UV-galvo effect should be the fastest manufacturing signature on the site.

Suggested timing for a major heading:

- Registration: 40–80 ms.
- Primary hatch marking: 300–550 ms.
- Optional contour/edge finish: 80–160 ms.
- Solid-state resolution: 80–140 ms.
- Total: approximately 500–850 ms for a normal section heading.

The homepage hero may coordinate this effect with the intro, but its heading must still finish within the overall 1.8–2.2 second hero sequence.

Small labels should finish in approximately 180–350 ms.

Do not slow the galvo effect merely to make every scan line individually observable. Suggest speed through grouped bands, persistence, and rapid accumulation.

### Distinguish it from CO₂ animation

The site must communicate a clear difference:

**UV galvo**

- Fixed processing field.
- Rapid mirror-steered beam.
- Fast hatch bursts.
- Invisible jumps.
- Minimal inertia.
- Tight, clean, cool-looking mark.

**CO₂ gantry**

- Physical head movement.
- Visible X/Y travel.
- More gradual acceleration and direction changes.
- Vector contours or long raster sweeps.
- Greater sense of mechanical inertia.

Do not reuse the same animation controller parameters and merely change the color or speed. The path planning and visual grammar must differ.

### Color and heat character

- Use the current semantic accent token, whatever hue is eventually selected.
- Keep the active point white-hot or accent-tinted with a tight bloom.
- Avoid orange heat, smoke, sparks, scorched edges, and molten material.
- The result should feel like precise UV marking or bond disruption, not thermal burning.
- Final text returns to the normal primary text color unless the design specifically assigns one accent word.

### Performance

- Precompute hatch geometry or use masks rather than recalculating glyph intersections every frame.
- Avoid one DOM element per visible scan sample.
- Use a bounded number of bands or tiles.
- Remove or deactivate the temporary marking layer after completion.
- Do not run an idle animation loop.
- Pause or finalize safely when the document is hidden.
- On low-power devices, use a clipped sweeping hatch mask without a visible beam point.

### Reduced motion and failure behavior

- Reduced motion: show fully completed solid text immediately.
- JavaScript failure: semantic headings remain visible and solid.
- Interrupted or skipped animation: snap the full heading to its completed state.
- Reverse scrolling must not unengrave completed text.

### Acceptance criteria

- The effect no longer reads as a slow point laser.
- Several glyph regions are visibly processed within overlapping time windows.
- Jump moves between letters are not visibly traced.
- Top-down scan-field accumulation across irregular partial-letter groups is perceptible; bidirectional hatch detail is optional.
- The active point is secondary to the scan result.
- The result feels substantially faster than the CO₂ animation.
- The complete heading always resolves to solid text.
- The final letter never remains outlined.
- The effect remains restrained enough for a conversion-focused workshop website.

## CNC animation: remove stock to reveal finished form

Add a distinct CNC-milling animation language. It must feel subtractive: the finished content emerges because material is removed from an initial stock state. Do not reveal CNC content with a glowing line, galvo scan, simple wipe, or generic outline-to-fill effect.

### Core visual sequence

1. Show a quiet stock region containing or covering the target geometry.
2. Register the work area with one or two restrained datum or origin marks.
3. Enter the stock with a short helical or ramping move.
4. Clear the main pocket using smooth offset or adaptive-looking paths.
5. Indicate one or two depth stepdowns where appropriate.
6. Make a clean finishing contour around the target boundary.
7. Retract the implied tool.
8. Remove temporary toolpaths and leave the finished content crisp and static.

The visitor should perceive “material is being removed to produce this form,” even if the implementation is an abstract mask rather than a literal machining simulation.

### Preferred applications

Use the CNC treatment selectively:

- The CNC or machined-parts capability block.
- One suitable homepage section boundary or number.
- A process-page transition associated with design, prototype, or finishing.
- Small technical frames, recesses, or labels where stock removal makes semantic sense.

### Approved placement

Use the full CNC animation primarily on the **“Machined small parts”** capability block and its German equivalent **“Gefräste Kleinteile.”** This is the canonical CNC moment on the site.

Recommended composition:

- Use the actual heading as the CNC workpiece instead of adding an unrelated stock plate or decorative machined object.
- Begin with the heading readable, but render the enclosed or strongly rounded letterforms as solid stock. The counters in letters such as lowercase `a`, `d`, `o`, and `p` are initially filled, so an `o` temporarily reads as one large solid disc. For an open rounded letter such as `c`, begin with a near-solid round mass and machine the inner opening and mouth.
- Start the implied cutter inside one filled counter with a small plunge, helix, or ramp.
- Pocket away the interior using one or two concise concentric or offset clearing passes. The removed region reveals the correct counter and restores the real letterform.
- Continue across only the relevant round letters in the title. Do not animate every glyph and do not alter straight letters merely to increase activity.
- End with a quick finishing contour around the newly cut inner edges, then retract and remove the temporary path overlay.
- Keep the external letter silhouettes stable throughout. The effect should read as machining apertures out of solid letter stock, not drawing the text with a router.
- The explanatory body copy appears normally and remains easy to read.

The clearest signature moment is a solid lowercase `o` becoming a proper `o` as its center is pocketed away. This simple transformation should carry the CNC idea more directly than a separate illustration.

Preserve typographic accuracy: derive the stock and clearing masks from the actual rendered heading geometry. Do not substitute approximate circles that drift away from the font. Ensure the intermediate filled forms remain intentional and do not resemble broken font loading.

An optional secondary echo may appear on the Process page at **“Prototype”** / **“Prototyp.”** Keep this version much quieter: one brief pocket or frame-clearing pass only. A prototype is not necessarily CNC-machined, so this secondary treatment must not imply that every prototype uses CNC.

Do not use the CNC animation on:

- The homepage hero, because that would imply CNC is the primary service.
- The inquiry form, because it would compete with conversion.
- Every capability or process step.
- Long body paragraphs.
- Legal pages.

If implementation scope requires choosing only one location, implement “Machined small parts” / “Gefräste Kleinteile” and omit the Process-page echo.

Do not mill every heading or paragraph. Body text should normally appear after the main machined shape or frame establishes the section.

### Stock state

Represent stock with a restrained, solid visual mass:

- A muted filled panel.
- A dense neutral hatch.
- A shallow plate surrounding the target.
- A mask that initially obscures the finished region.

The stock should feel more substantial than a hairline but must not become a large bright card. Use the neutral palette so the active tool remains the only signal.

The stock boundary may be rectangular, softly irregular, or derived from the section geometry. Avoid making every CNC animation a generic rectangular loader.

### Tool representation

Use an abstract milling-tool indicator rather than drawing a realistic spindle:

- A small circular cutter footprint.
- A short vertical axis marker.
- A compact tool-center point with a visible cutter radius.
- A subtle rotational cue confined to the cutter itself.

The cutter must have visible diameter. A dimensionless glowing point will read as a laser.

Use the active semantic accent for the tool center or active cut edge. Keep the cutter body and finished form neutral or white.

Do not use a long light beam, laser glow, sparks, flames, or a luminous trail.

### Entry move

Begin the operation with one short mechanically plausible entry:

- A compact helical descent.
- A shallow ramp into the stock.
- A pre-drilled entry point followed by a short lead-in.

The entry should communicate change in depth. Use scale, nested rings, opacity, or a small Z-axis marker rather than attempting a literal 3D machine view.

Do not begin by plunging a point instantly into the middle of a finished contour.

### Pocket-clearing paths

The primary clearing motion should use one of these strategies:

- Offset contours that progressively work inward or outward.
- A morphed spiral with smooth continuous motion.
- An adaptive-looking path with rounded engagement arcs.

Favor smooth arcs and tangent transitions. Avoid sharp direction changes that would imply impossible cutter motion or bury the tool in a corner.

The cleared area should visibly change state behind the cutter:

- Stock disappears.
- A recessed neutral surface appears.
- The underlying text or geometry becomes visible.
- A subtle change in shade indicates the newly machined level.

Do not leave the full toolpath permanently visible after completion.

### Stepdowns and depth

Show depth without building a heavy 3D scene:

- Use two or three nested clearing passes.
- Slightly darken or lighten successive depth levels.
- Offset an inner edge by one or two pixels.
- Use a brief Z indicator during the transition between levels.
- Let the cutter retract, reposition, and re-enter only when necessary.

Limit the effect to two or three readable levels. Many fine depth passes will look like decorative line noise.

### Finishing contour

After rough clearing, perform one clean boundary pass:

- Follow the final contour with a visible cutter-radius offset.
- Use a short lead-in and lead-out where possible.
- Improve the target edge as the finishing path passes.
- Remove roughing traces and settle into the final crisp geometry.

This finishing contour is the CNC equivalent of the galvo animation’s solid-state resolution. It should clearly communicate precision and completion.

### Cutter-radius logic

- Internal corners must retain a believable radius.
- Do not animate a circular cutter into perfectly sharp internal corners unless the geometry represents a separate finishing method.
- Use rounded pocket corners, dogbone relief only where visually and semantically appropriate, or a simplified contour that respects the tool diameter.
- Keep this subtle; the website does not need to teach CAM constraints.

### Optional chips

A very small number of short-lived neutral flecks may appear near the active cutter, but chips are optional and should normally be omitted.

If used:

- Keep them tiny.
- Keep them local.
- Fade them immediately.
- Use no more than a few at a time.
- Do not create a general particle system.

The animation should communicate CNC through removal paths and cutter radius, not debris.

### Timing

The CNC effect should feel more mechanically deliberate than UV galvo but remain concise:

- Registration: 60–120 ms.
- Entry: 100–180 ms.
- Rough clearing: 450–800 ms.
- Optional second depth: 180–320 ms.
- Finishing contour: 180–300 ms.
- Settle: 80–140 ms.

Target total duration for a normal section effect: approximately 900–1,400 ms. Overlap compatible phases and simplify the number of passes for small elements.

The content should become readable during clearing rather than waiting for the entire machining sequence to finish.

### Distinction from the other processes

**CNC**

- Subtractive stock removal.
- Visible cutter diameter.
- Ramped or helical entry.
- Offset, spiral, or adaptive clearing.
- Stepdowns.
- Final contour pass.

**CO₂ laser**

- Physical head follows vector contours or raster sweeps.
- No cutter radius or pocket-clearing depth.

**UV galvo**

- Fast top-down scan fields and partial-letter groups.
- No mechanical inertia or stock removal.

**FDM**

- Material is deposited behind a nozzle in layers.

**SLA resin**

- Cross-section is exposed, cured, lifted, and settled.

Do not derive the CNC effect by merely slowing down or recoloring another process animation.

### Implementation approach

Prefer a lightweight SVG or CSS-mask abstraction:

- Use a clipped stock layer above the finished content.
- Animate removal masks along precomputed clearing paths.
- Keep the semantic content in normal HTML beneath or beside the decorative layer.
- Use SVG paths with bounded complexity.
- Use `stroke-dashoffset`, masks, clip paths, and transforms where appropriate.
- Avoid calculating CAM geometry at runtime.
- Store a small set of reusable path templates for different section shapes.
- Remove or deactivate temporary machining layers after completion.

Do not import a CAM library, physics engine, WebGL framework, or large animation dependency.

### Reduced motion and failure behavior

- Reduced motion: show the completed geometry immediately, optionally with one static stock/finished contrast that disappears without animated tool motion.
- JavaScript failure: all semantic content remains visible.
- Interrupted animation: finish or snap to the completed state.
- Reverse scrolling: do not restore removed stock or replay a completed operation.
- Low-power mode: use one spiral/offset clearing mask followed by a simple contour finish.

### Acceptance criteria

- The effect clearly reads as subtractive rather than additive.
- The active element has a visible cutter radius and does not resemble a laser point.
- Stock visibly disappears behind the cutter path.
- Entry, clearing, and finishing have distinguishable roles.
- Internal corners remain mechanically plausible.
- The effect settles into a clean static state.
- Content becomes readable promptly.
- No large particle system, glow, or sci-fi treatment is present.
- The animation remains subordinate to the inquiry journey.

## Plastic-parts animation: printable part with support structure

Add a distinct support-structure animation to the **“Plastic parts”** capability block and its German equivalent **“Kunststoffteile.”** The visual should reference the temporary supports used in FDM and resin printing: auxiliary geometry enables the part to be manufactured, then separates from the finished form.

This becomes the primary additive-manufacturing moment for the Plastic parts section. It must remain abstract, clean, and readable rather than becoming a literal slicer preview.

### Approved placement

Use the full effect only on:

- Capabilities: “Plastic parts.”
- Leistungen: “Kunststoffteile.”

Do not add support structures to every page section. An optional much smaller support motif may appear in a future prototype animation, but it is not part of the initial implementation.

### Core sequence

1. Show a faint build plate or datum line.
2. Register a quiet outline of the intended plastic part.
3. Grow temporary supports upward from the build plate toward selected overhang/contact points.
4. Build or cure the supported part.
5. Complete the final part geometry.
6. Break, retract, fade, or peel the support structure away from its contact points.
7. Leave only the clean finished part and readable section content.

The support structure should visibly serve the part. It must not appear as unrelated decorative branches.

### Part geometry

Use a simple abstract manufactured part rather than a real client product:

- Small housing fragment.
- Bracket with an overhang.
- Shallow shell.
- Fixture-like bridge.
- Compact part with one cavity and one unsupported ledge.

The silhouette must contain at least one obvious overhang so the support geometry has a reason to exist.

Keep the part visually simple enough to read at normal section size. Avoid a complex mechanical assembly, recognizable commercial product, figurine, or organic sculpture.

The final part may act as a frame or visual companion to the “Plastic parts” title. Do not place the entire animation across body copy.

### FDM support character

Represent FDM support with one restrained structural language:

- Vertical or slightly angled pillars.
- Sparse branching near overhangs.
- Thin interface lines beneath the supported surface.
- Layer-by-layer growth from the build plate upward.
- Continuous deposited paths where visible.

Do not create a dense slicer lattice or hundreds of lines. Use approximately three to seven primary support stems with a limited number of branches.

The FDM portion should feel deposited and load-bearing rather than botanical.

### Resin support character

Reference resin printing with:

- A slightly tilted part orientation.
- Fine angled support rods.
- Small contact tips touching selected islands or overhangs.
- A raft or base connection if compositionally useful.
- A short cure/lift impression while the part resolves.

Resin supports may be finer and more diagonal than FDM supports, but do not render a forest of spikes.

### Combine without clutter

Do not show two separate printers or divide the section into competing FDM and resin demonstrations.

Preferred approach:

- Build one shared abstract part.
- Use a hybrid support composition with a few stronger FDM-like stems and finer resin-like angled contacts.
- Let the animation sequence subtly distinguish deposition from cure/lift behavior.
- Keep the final result technology-neutral enough to represent plastic prototyping broadly.

Alternative approach if the hybrid looks visually confused:

- Use one compact FDM-supported form first.
- Transition quietly to one resin-supported orientation.
- Keep each demonstration brief and use the same final part silhouette.

Choose the hybrid only if it remains clear at normal viewing speed.

### Support growth

- Supports begin at the build plate or raft.
- Primary stems establish first.
- Secondary branches reach toward defined contact points.
- Contact tips connect last.
- The part formation may begin before every support finishes, but unsupported overhangs must not appear fully formed before their supports arrive.
- Use deterministic geometry; do not generate random tree branches on each load.
- Keep motion upward and structurally purposeful.

### Part formation

Use an additive visual language rather than stock removal or laser marking:

- FDM-like regions may appear in a few deposited layers.
- Resin-like regions may resolve as a cross-section, brief cure, and slight lift.
- Do not use the galvo heading scan for the part.
- Do not use the CNC clearing mask.
- Do not use a CO₂ vector-cut contour as the primary reveal.

The technology can be abstracted, but the key perception must be “the part is being built while temporary supports carry it.”

### Support removal

Support removal is the completion gesture:

- Contact tips release first.
- Branches retract, fold, or fade toward the build plate.
- Primary stems disappear last.
- The finished part remains perfectly still.
- Contact points may receive one tiny finishing flash or cleanup pass, then settle.

Do not explode supports into particles or scatter fragments across the section. Do not simulate violent snapping.

The removal should feel clean and satisfying, with a duration short enough that the visitor is not waiting to read the section.

### Color and hierarchy

- Finished part: primary text/white neutral.
- Support structure: muted neutral or hairline tone.
- Active contact, nozzle, or cure point: semantic accent.
- Build plate: low-contrast neutral.

Do not give FDM and resin separate brand colors. Distinguish them through geometry and motion.

The inquiry button remains a stronger and larger accent signal than the support animation.

### Timing

Suggested total duration: approximately 1,100–1,700 ms.

- Build-plate registration: 60–100 ms.
- Primary support growth: 250–420 ms.
- Secondary branches and contact tips: 180–300 ms.
- Part formation: 450–750 ms, overlapping support completion.
- Support release/removal: 220–380 ms.
- Final settle: 80–140 ms.

Overlap support growth and part formation so the effect remains responsive. The title and body copy should become readable before the entire support-removal sequence finishes.

### Implementation

Prefer a lightweight SVG construction:

- Predefined part outline or mask.
- Small fixed set of support paths.
- Stable contact-point coordinates.
- `stroke-dashoffset`, masks, clip paths, and transforms.
- Limited number of SVG elements.
- No runtime slicing algorithm.
- No 3D engine.
- No physics simulation.
- No random geometry generation.

Add a stable semantic process identifier to the capability data, such as:

```ts
{
  id: "plastic-parts",
  process: "additive-support",
  // localized title and body
}
```

Render the same identifier for English and German rather than detecting translated text.

Keep semantic title and body content as normal HTML. The decorative animation must be `aria-hidden` and must not block pointer interaction.

### Interaction with other section effects

- This support animation replaces generic toolpath decoration within the Plastic parts section.
- Do not also run a major galvo heading animation, large point-cloud focal effect, and support-removal sequence at equal intensity in the same viewport.
- The section heading may use a quiet standard reveal while the support structure acts as the dominant visual anchor.
- Completed support animation must remain completed when scrolling backward.
- Rapidly skipped sections should snap to the clean finished-part state.

### Reduced motion and fallback

- Reduced motion: show the finished part with a faint static support diagram or show the completed part alone.
- JavaScript failure: title and body remain fully visible; decorative SVG may show a stable completed part.
- Low-power mode: grow three simple support stems, reveal the part with one mask, and fade supports without branch animation.
- Interrupted animation: snap to the finished part with supports removed.

### Acceptance criteria

- The animation immediately suggests additive plastic manufacturing.
- Supports visibly connect the build plate to plausible overhang/contact points.
- The support geometry feels temporary and structurally purposeful.
- FDM and resin references are present without creating two cluttered demonstrations.
- The final part is simple, anonymous, and workshop-appropriate.
- Supports remove cleanly without particles or violent motion.
- Text becomes readable promptly.
- The effect is clearly different from CNC, CO₂, and UV-galvo animations.
- The section settles into a clean static state.
- The effect does not compete with the inquiry action.

## Public copy: methods and outcomes, not machines or software

Remove customer-facing references to specific machine models, equipment brands, and software applications. FormiqLab should communicate what it can do, what materials and processes are appropriate, and what customers can expect—not which branded tools or applications are used internally.

### Remove from public content

Remove or rewrite references such as:

- xTool F2 Ultra.
- Makera Z1.
- Bambu Lab H2D.
- EufyMake E1.
- K40.
- Formlabs Form 1.
- Blender.
- Inkscape.
- Other named CAD, CAM, slicing, graphics, modeling, or machine-control applications.
- Future machine-model or software-brand names added during implementation.

Apply this consistently to English and German copy.

### Current areas to update

At minimum, review:

- The Capabilities / Leistungen equipment note.
- The Design / Entwurf capability description.
- Metadata and descriptions derived from the same copy.
- Footer or legal copy if any equipment or software names have been introduced there.
- Decorative labels, accessibility text, image captions, structured data, and hidden SEO text.

Do not leave machine or software names hidden from sight while retaining them for SEO. The public message should genuinely focus on methods.

### Replacement direction

Replace software-focused phrasing with method and deliverable language.

For example, instead of:

> CAD, Blender, Inkscape, or whatever the part needs.

Use language closer to:

> A model, technical drawing, vector file, sample, or description can be the starting point. The design method follows the part and its intended use.

German direction:

> Ein Modell, eine technische Zeichnung, eine Vektordatei, ein Muster oder eine Beschreibung können der Ausgangspunkt sein. Die Entwurfsmethode richtet sich nach dem Teil und seiner Aufgabe.

These are directional examples, not mandatory final wording. Preserve the site’s concise and direct voice.

Replace the equipment list with method- and capability-oriented information such as:

- Material extrusion and resin printing.
- Small-part CNC machining.
- CO₂ laser cutting and engraving.
- UV-galvo marking and glass inner engraving.
- UV printing where applicable.
- Prototype-first small-batch production.

Avoid repeating the same list already visible in the hero. Use the freed space to clarify useful constraints, suitable inputs, materials, example outcomes, or how an inquiry begins.

### Content principles

- Lead with customer problems and outcomes.
- Describe processes in plain language.
- Mention materials, size ranges, batch character, tolerances, and input requirements only when accurate and useful.
- Avoid unsupported precision claims.
- Do not imply that a named machine is the source of quality.
- Do not present software fluency as a customer benefit by itself.
- Keep the workshop credible through process understanding, visual proof, and clear expectations.
- Retain technical specificity where it concerns the method rather than a product brand.

Acceptable examples:

- FDM or material extrusion.
- Resin printing or SLA where technically accurate.
- CNC milling or small-part machining.
- CO₂ laser cutting.
- UV-galvo marking.
- K9 glass inner engraving.
- Vector preparation, 3D modeling, technical drawing, and toolpath preparation as generic activities.

### Internal references

Machine and application names may remain in:

- Private documentation.
- Deployment notes.
- Maintenance instructions.
- Internal technical comments where genuinely useful.
- Source-asset provenance that is not rendered publicly.

Do not expose those internal references through rendered HTML, metadata, client-side data payloads, alt text, or comments copied into production output.

### Animation language

Keep manufacturing animations method-specific rather than product-specific:

- FDM animation represents material extrusion generally.
- Resin animation represents supported vat photopolymer printing generally.
- CNC animation represents subtractive milling generally.
- CO₂ animation represents gantry laser processing generally.
- UV-galvo animation represents fast scan-field marking generally.

Do not recreate the physical housing, interface, branding, signature motion, or recognizable industrial design of a particular machine.

### Verification

- Search the public source and built HTML for known machine and software names.
- Check English and German pages.
- Check page titles, descriptions, structured data, accessibility labels, captions, and hidden content.
- Confirm the Capabilities page remains informative after removing the equipment list.
- Confirm the Design capability explains valid starting inputs without naming applications.
- Confirm animations remain method-based and visually generic.
- Confirm the production build succeeds.

## Bidirectional section behavior

The current experience favors downward scrolling: manufacturing and section-activation behavior appears when progressing from top to bottom, but upward movement can feel inactive or inconsistent. Make active-section transitions work reliably when entering sections from either direction.

The site must feel equally intentional when the visitor:

- Scrolls downward normally.
- Scrolls upward normally.
- Reverses direction near a section boundary.
- Jumps several sections with a trackpad fling.
- Uses Page Up, Page Down, Home, End, or the scrollbar.
- Returns through browser history to a restored scroll position.

### Separate content completion from directional activation

Do not make readable content disappear or become unfinished again merely because the user scrolls upward.

Use two related states:

1. **Manufactured state:** the section’s content has completed its first meaningful reveal and remains readable.
2. **Active state:** the section currently occupies the visual focus and may receive a short directional transition or reactivation cue.

Headings, body text, controls, and essential information remain in their completed state once manufactured. Directional behavior belongs to decorative layers, active indicators, local finishing gestures, and the folding section logo.

### First entry from either direction

- A section that has never been manufactured must run its primary animation when it first becomes active, regardless of whether it was entered from above or below.
- Do not assume the first visit always occurs through downward scrolling.
- Refreshing at a mid-page position must correctly initialize the visible section and preceding content.
- If a section is first encountered while scrolling upward after a history restoration or anchor jump, it must still reach a valid completed state.

### Re-entry behavior

When a completed section becomes active again:

- Keep its semantic content solid and readable.
- Do not replay the entire long manufacturing sequence by default.
- Use a short process-specific reactivation cue only where it improves continuity.
- Keep the cue approximately 180–450 ms.
- Stop the cue in a stable completed state.
- Do not block further scrolling.

Possible reactivation cues:

- UV galvo: one fast registration sweep across the already solid heading, without returning it to outline.
- CNC: a brief finishing-contour pass around the completed pocket, without restoring stock.
- FDM: one short final-layer or seam pass, without rebuilding the entire part.
- Resin: one restrained cure highlight or lift-settle cue, without dissolving the completed part.
- CO₂: one quick contour confirmation or short raster sweep, without recutting the full section.
- Plastic supports: a brief contact-point or finished-part registration cue, without regrowing all supports.

Do not force a reactivation animation onto every section. Quiet text-heavy and legal sections may simply update their active state.

### Direction awareness

Track the last stable scroll position or active-section index to determine whether the user is moving upward or downward.

Use direction only where it improves spatial continuity:

- The section logo folds at the departing section and unfolds at the newly active target in both directions.
- The destination target is based on the current active section, not an assumption about the next lower section.
- A registration sweep may reverse its local direction when entering from below if this remains visually natural.
- Section indicators may update in the direction of travel.

Do not reverse physical manufacturing logic merely to mirror the screen direction. For example:

- CNC should not add stock back when scrolling upward.
- Supports should not reattach to the finished part.
- Solid galvo-marked text should not return to outline.
- FDM layers should not be removed.

The experience should be directionally responsive while preserving the conceptual progression from trace to finished form.

### Boundary stability

- Use the shared active-section system for both upward and downward movement.
- Apply hysteresis around activation boundaries.
- Do not toggle rapidly when the user makes tiny movements near the threshold.
- Do not trigger both departing and arriving major animations simultaneously.
- If direction changes during a transition, retarget to the latest active section.
- Prioritize the correct final active state over completing obsolete animation phases.
- Never leave two sections visually active at equal intensity after scrolling stops.

### Logo coordination

- Fold the logo at whichever section is actually being departed.
- Transfer the compact kernel to whichever section becomes active, above or below.
- Unfold at the correct target.
- Do not assume `currentIndex + 1`.
- Preserve the slower approved fold/transfer/unfold timing.
- Rapid reversals must not duplicate, hide, or strand the mark.

### Initial state and skipped sections

- At the top of a fresh homepage load, run the approved hero choreography.
- At a restored mid-page position, initialize offscreen earlier sections as completed where necessary and focus the visible section.
- When a fast jump skips several sections, do not queue every skipped animation.
- Snap skipped essential content to its completed state.
- Animate or reactivate only the final relevant section.
- When jumping back upward, use the same rule.

### Reduced motion

- Content appears completed immediately.
- Active-section state still updates in both directions.
- Logo switches to the correct target without visible implosion or transfer.
- Do not run reactivation sweeps, finishing passes, or support cues.

### Verification

Test every major page using:

1. Slow downward scrolling.
2. Slow upward scrolling.
3. Repeated direction changes at every section boundary.
4. Fast downward trackpad flings.
5. Fast upward trackpad flings.
6. Scrollbar dragging in both directions.
7. Page Up and Page Down.
8. Home and End.
9. Refresh at multiple mid-page positions.
10. Browser back/forward scroll restoration.
11. Reduced-motion mode.

Confirm:

- First-time animations work regardless of entry direction.
- Completed text never becomes unreadable again.
- Upward scrolling does not feel visually dead.
- Reactivation cues remain short and process-specific.
- The section logo reaches the correct target in both directions.
- Rapid reversals do not cause flicker, duplication, or stale active states.
- Native scrolling is never intercepted.

## Startup choreography: logo first, then engraving

Adjust the homepage startup animation so the sequence reads clearly in two stages:

1. The FormiqLab mark performs its startup motion and reaches its intended hero position.
2. Only after the mark is settled does the hero text become visibly engraved.

The heading should not be completely absent before engraving begins. Show it immediately as a quiet, complete outline so the hero composition is visible during loading and logo movement. Do not show partially filled final text before the engraving pass.

### Sequence

1. Page background and stable layout appear immediately.
2. The logo animation begins.
3. The complete hero heading is visible as a restrained outline while supporting copy remains quiet or hidden.
4. The logo reaches its final hero slot and snaps to its authoritative geometry.
5. Allow a very short registration pause.
6. A brief outline highlight or registration sweep confirms that the heading field is active.
7. Engrave the hero heading using the simplified top-down galvo-field effect, replacing outline with solid form.
8. Reveal the supporting copy and method labels with a quieter, faster follow-up transition.
9. Finish in a completely static, readable state.

### Timing

The previous shortened intro may now be slowed slightly, but it must not return to the original multi-second wait.

Suggested timing:

- Logo construction and placement: approximately 900–1,250 ms.
- Registration pause after placement: approximately 80–140 ms.
- Outline highlight or registration sweep: approximately 80–160 ms and allowed to overlap the start of engraving.
- Hero heading galvo reveal: approximately 550–800 ms.
- Supporting copy and process labels: begin near the final third of the heading reveal and complete within approximately 250–450 ms.
- Target total startup duration: approximately 2.0–2.6 seconds.

Tune by perception rather than maximizing each duration. The sequence should feel deliberate and slightly slower than the current version, not slow or ceremonial.

### Text visibility and outline state

- Reserve the final text dimensions from the first layout frame to prevent layout shift.
- Keep semantic heading text available to assistive technology throughout.
- Render the initial visual state as transparent fill with a fine, low-contrast outline.
- Do not use `display: none` for the semantic heading during startup.
- Keep the entire word sequence visible as an outline while the logo moves; no final letters should be missing from the outline.
- The outline must remain subordinate to the moving logo and must not look like completed text.
- After the logo settles, briefly increase the outline intensity or pass a restrained registration highlight through it.
- The highlight should activate the field, not crawl through every character like the old point laser.
- The galvo reveal replaces the outlined regions with solid text from top to bottom across irregular partial-letter groups.
- The engraving layer must resolve exactly into the normal final text.
- Remove temporary visual layers after completion where practical.

### Dependency and event model

- Trigger the heading engraving from an explicit `logo-settled` or equivalent event/state.
- Do not start it from a loosely estimated timeout that can drift away from the logo animation.
- The logo must report completion only after its geometry and position have been snapped to the final state.
- If the logo animation is skipped, interrupted, or fails, complete the outlined heading immediately or after a short safe fallback timeout.
- Avoid a state where the heading remains outline-only indefinitely because an expected event was missed.

### Reload and navigation behavior

- Run the full startup choreography on a normal fresh homepage load.
- Do not replay it when returning through browser history if that would delay restored content unnecessarily; restore the completed state where appropriate.
- On refresh at a mid-page scroll position, show content in a correct completed state rather than playing the hero intro offscreen.
- Do not run the homepage startup choreography on internal pages.

### Reduced motion and failure behavior

- Reduced motion: show the complete logo, heading, supporting copy, and labels immediately.
- JavaScript failure: all hero content remains visible and readable.
- Background-tab load: finalize safely rather than playing a long delayed sequence when the tab becomes visible.
- Low-power mode may simplify the logo motion and heading mask, but must preserve the logo-first ordering.

### Acceptance criteria

- The complete hero heading is visibly present as a quiet outline from the initial composed state.
- The hero never presents a compositionally blank text area while the logo moves.
- Engraving begins only after the logo reaches and settles at its hero position.
- A brief outline highlight bridges logo settlement and engraving.
- The startup feels only slightly slower than the current version.
- The total wait remains approximately 2.0–2.6 seconds.
- There is no layout shift when text appears.
- The final heading is fully solid, including its last letter.
- Supporting copy becomes readable promptly after the heading starts resolving.
- Missing animation events cannot leave the hero blank.

## Four word-manufacturing animation styles

Build a controlled system of four distinct ways for headings or selected words to be manufactured. Assign a process deliberately according to the section rather than choosing randomly. A heading uses one primary style only; do not stack several major manufacturing effects on the same words.

The four styles are:

1. UV-galvo marking.
2. Top-view FDM deposition.
3. CNC counter milling.
4. Mechanical word assembly.

All styles must end in the same authoritative, normal semantic text. Manufacturing layers are temporary visual treatments and must not compromise selection, accessibility, responsiveness, or final legibility.

### 1. UV-galvo marking

- Begin with the complete target visible as a quiet outline.
- Mark it with short mask-clipped hatch segments inside compact, overlapping two-dimensional scan fields.
- Fields may begin and end through partial letters and may overlap adjacent words in time.
- Do not use character-by-character timing, whole-word timing, or a rectangular left-to-right reveal.
- Completed regions accumulate into solid text and never regress to outline.
- Reserve the high-fidelity metal reaction, interaction point, sparse sparks, plume, and cooling treatment for the first homepage `h1` only.
- Later galvo headings use a lighter version of the same scan language without the cinematic material simulation.

### 2. Top-view FDM deposition

Make the viewer feel as though the heading is being printed flat on a build plate and observed directly from above.

- Start with a faint bed registration or first-layer boundary, not fully visible solid letters.
- Generate continuous extrusion paths derived from the actual glyph geometry.
- Lay down an outer perimeter, an inner perimeter where applicable, and a simplified infill or neighboring bead pattern.
- Let the implied nozzle follow connected paths, lift or travel invisibly between disconnected islands, and continue on the next region.
- Newly deposited beads should retain a subtle line structure before visually settling into the final clean letterform.
- Respect believable extrusion width, rounded turns, seams, and path continuity.
- Do not reveal letters with vertical stacking, because the viewpoint is from above and the word lies flat on the bed.
- Do not imitate the galvo with glow, sparks, or rapid raster scanning.
- Keep the nozzle or active extrusion point small and subordinate to the accumulating print lines.

The animation does not need to be a complete slicer simulation, but the visible path order must plausibly resemble flat FDM toolpaths rather than arbitrary scribbles.

### 3. CNC counter milling

Use the text itself as stock and mill out its hollow internal structures.

- Preserve the exterior silhouettes of the heading from the start.
- Initially fill closed counters in letters such as `a`, `b`, `d`, `e`, `g`, `o`, `p`, and `q` where the actual typeface contains them.
- A lowercase `o`, for example, begins as a solid disc-like form.
- Enter the filled counter with a small plunge, helix, or ramp.
- Remove the interior with concise concentric, offset, or adaptive-looking pocket paths.
- Finish the newly cut inner edge with one restrained contour pass.
- For open rounded forms such as `c`, use the treatment only if an accurate mask can create a convincing inner opening and mouth without corrupting the typeface.
- Derive all stock and cutting masks from the real rendered glyph geometry; do not place approximate circles over letters.
- Do not draw the words sequentially with a router and do not mill straight letters merely to add activity.

The transformation from a solid `o` to a proper `o` should remain the clearest CNC signature.

### 4. Mechanical word assembly

Construct selected words from already manufactured letterforms or meaningful typographic parts.

- Begin with a small, orderly set of components positioned near their final locations, not letters flying in from arbitrary screen edges.
- Components may slide along short constrained axes, rotate through small angles, hinge, slot, nest, or lock into place.
- Use precise assembly cues such as datum marks, alignment pins, mating edges, restrained snapping, or a final registration click.
- Preserve the hierarchy of the word: assembly may overlap in time, but the visitor must understand the final reading order quickly.
- Avoid playful bouncing, magnetic chaos, explosive fragments, generic motion-graphics letter scattering, or puzzle-piece styling.
- Use subtle mass and easing so parts feel physical without making the heading slow.
- Once assembled, remove temporary seams and guides and leave the normal crisp text.

Assembly can operate at the level of complete letters, selected strokes, or a few larger word modules. Do not fragment every glyph into many pieces; the result should remain precise and restrained.

### Assignment and hierarchy

- Assign each major animated heading a process in data or markup, for example `data-word-process="galvo|fdm|cnc|assembly"`, rather than inferring it from the text at runtime.
- Use the process that supports the section’s meaning. Do not cycle through the four styles merely for variety.
- Keep ordinary body copy and utility text static.
- Do not animate every heading on a page.
- Ensure only one dominant word-manufacturing animation occupies the viewport at a time.
- Maintain consistent assignments between English and German equivalents even when line wrapping differs.
- On fast navigation or skipped sections, snap essential text to its final state rather than queueing every operation.
- Once manufactured, content stays complete during reverse scrolling. Re-entry may use only a short process-specific finishing cue.

### Shared engineering requirements

- Preserve real semantic headings as the accessible source of truth.
- Temporary canvas, SVG, mask, or overlay layers are `aria-hidden` and do not duplicate accessible text.
- Wait for fonts before deriving glyph geometry.
- Recalculate safely when layout or wrapping changes; if that happens mid-animation, finish immediately rather than leaving a misaligned effect.
- If an effect cannot initialize, show the complete heading immediately.
- Stop animation loops and remove expensive temporary layers after completion.
- Provide reduced-motion behavior that shows final text immediately.
- Keep mobile versions lighter while preserving the identity of the assigned process.
- Verify both languages, multiline headings, resizing, background-tab loading, and browser history restoration.

## Authoritative galvo engraving visualization

Use the antialiased, mask-clipped hatch renderer as the general visual language for galvo engraving across the site.

- Preserve the rendered font's grayscale alpha coverage; never reduce glyph geometry to a binary pixel mask for visible output.
- Draw progressive hatch portions as antialiased canvas or vector strokes, not collections of square `1 × 1` pixel blocks.
- Use compact overlapping scan fields, fractional segment progress, partial glyphs, cross-word overlap, invisible jump moves, and a tiny active focal point.
- Use dense primary and interlaced hatch passes so completed regions appear continuous without obvious horizontal gaps.
- Round or slightly overlap adjacent segment endpoints so no pinholes remain.
- Clamp overlapping field coverage so rectangular field boundaries do not become brighter or darker than neighboring regions.
- Completed canvas text should already resemble smooth typography before consolidation into semantic text.
- Preserve the real semantic heading as the authoritative final state.

This renderer defines the motion and typography of galvo marking. The homepage hero may add a separate high-fidelity metal-response layer—surface texture, white-hot interaction, restrained micro-sparks, plume, cooling, and engraved finish—but must reuse this same underlying scan engine. Do not build a second scheduler or revert the hero to letter-, word-, gradient-, or wipe-based revelation.

## Animation timing regression audit

Several previously approved animations have become noticeably quicker during later implementation passes. Audit the complete motion system before further visual polish. Do not assume that a shorter duration is automatically more responsive; the manufacturing actions and logo transitions need enough time to remain intelligible.

### Establish an authoritative timing inventory

Create one documented timing map for:

- Initial loading/setup.
- Logo startup movement and settlement.
- Logo fold or spatial implosion.
- Compact transfer.
- Logo expansion or unfolding.
- Final logo settle.
- Hero registration cue.
- Hero galvo scan.
- Hero consolidation into semantic text.
- Ordinary heading manufacturing animations.
- CNC pocketing and finishing contour.
- FDM deposition.
- Resin and support behavior.
- Mechanical word assembly.
- Short re-entry or completion cues.

Identify durations currently defined in JavaScript, CSS custom properties, keyframes, transitions, and fallback timeouts. Remove accidental conflicts where multiple independent clocks cause one phase to be cut short by another.

### Preserve the approved logo pacing

The full section-logo relocation should remain intentionally readable:

- Fold/implosion: approximately 260–320 ms.
- Compact transfer: approximately 80–110 ms.
- Unfold/expansion: approximately 260–340 ms.
- Settle: approximately 90–130 ms.
- Expected total: approximately 690–900 ms.

Do not shorten the fold or unfold merely because a new active section has already been detected. The latest target may retarget the transition, but the geometry must still resolve coherently.

### Startup pacing

- Preserve the logo-first startup sequence.
- Do not let font preparation or canvas-mask creation consume the visible animation duration.
- Start each visible phase clock only when that phase is actually ready to render.
- The hero galvo should remain fast in local beam movement but readable in overall accumulation.
- Do not compensate for slow setup by compressing the scan into the remaining time.
- Keep the final consolidation phase visible rather than snapping directly to solid text.

### Process-specific speed

Different processes must retain different perceived speeds:

- UV galvo: fastest local motion, rapid short scan strokes, readable overall accumulation.
- CNC: more deliberate entry, pocket clearing, and finishing contour.
- FDM: continuous deposition with legible path following; slower than galvo.
- Resin/support sequence: measured emergence, cure/lift, and support logic.
- Assembly: controlled part movement with enough time to perceive alignment and locking.

Do not normalize every animation to one short generic duration. Speed is part of the manufacturing identity.

### Avoid accidental acceleration

Check for:

- Timelines whose start timestamp is assigned before fonts, masks, layout, or assets are ready.
- CSS transitions interrupted by class replacement.
- Fallback timeouts firing before the intended event.
- Animation phases sharing one total duration and stealing time from later phases.
- `requestAnimationFrame` catch-up that applies a large elapsed delta after tab restoration.
- Scroll observers immediately completing an animation because the active index changes during startup.
- Resize handlers snapping animations unnecessarily during normal browser chrome or mobile viewport changes.
- Reduced field or segment counts making an unchanged duration appear unnaturally fast.
- Re-entry cues accidentally replacing the slower first-run animation.

### Evaluation

Review timing by perception, not duration alone. At normal speed, a visitor should be able to identify:

- The logo folding.
- The compact state transferring.
- The logo unfolding and settling.
- The active manufacturing method.
- The transition from unfinished to finished text.

The site must still feel responsive. Avoid long inactive pauses, but do not remove the readable middle of an animation to achieve responsiveness.

Test fresh load, slow scrolling, fast flings, reverse scrolling, repeated section entry, mid-page refresh, background-tab restoration, mobile viewport changes, and reduced motion. Compare English and German because different text lengths must not make one language feel dramatically faster.

## Logo node as the galvo positioning laser

Connect the FormiqLab logo directly to the galvo engraving language by turning its highlighted node into the source of the laser-alignment cue.

- Remove the current magenta/purple fill from the logo's upper-right node.
- Give that structural node the same brushed-aluminium material as the rest of the logo so the base mark remains visually coherent.
- Add a second, substantially smaller magenta accent dot centered on that aluminium node.
- Treat only this smaller dot as the positioning or laser-alignment point; it must not replace or distort the structural logo node.
- When a galvo text animation begins, move the small accent dot from the logo node to the active engraving area.
- Use it as the leading alignment point for the laser, arriving at or just ahead of the first active scan field and then tracking the active engraving position.
- The movement should communicate a precise positioning system rather than a decorative flying dot. Use a controlled path, restrained acceleration, and clear registration at the destination.
- Keep the actual beam or guide line subtle. The dot should lead the engraving without drawing an oversized line across the interface.
- Preserve the illusion that the logo remains structurally complete while its active positioning light is temporarily deployed.
- After engraving completes, return or hand off the small accent dot coherently so it is once again registered on the logo's upper-right aluminium node.
- Support engraving triggered while scrolling in either direction, rapid section changes, cancellation, retargeting, resize, and reduced motion.
- Build this as a reusable coordination layer between the logo and any galvo text process, not as hardcoded coordinates for the hero alone.

The final behavior should read as one manufacturing system: the aluminium logo houses the magenta alignment emitter, the emitter positions itself at the work area, and the existing galvo renderer performs the engraving.

## Homepage headline: reuse the standard section-heading reveal

Change only the homepage H1, “Where ideas take form.” / “Ideen werden Form.”, so it uses exactly the existing standard heading animation currently used by capability and process section H2s such as “Design.” This reference is the short outline/highlight followed by the clean reveal—not the Capabilities or Process page-level H1 treatment.

- Route the homepage H1 through the same ordinary heading job, classes, timing, easing, lifecycle, completion, and cleanup as the “Design” H2.
- Remove or narrow the current special-case exclusion for `[data-station] h1`; do not create a hero-specific imitation or duplicate implementation.
- Return the completed homepage H1 to plain `var(--text)` white.
- Remove the brushed-aluminium texture, metallic highlight, background clipping, and material shadow from this H1 only.
- Preserve the aluminium treatment on the FormiqLab logo.
- Preserve the hero supporting-copy galvo animation exactly as implemented, including its mask, scheduling, timing, partial-letter behavior, material rendering, engraved finish, and methods-list coordination.
- Do not disable or modify `HERO_ALUMINIUM`, `aluminiumSurface()`, or the hero-copy scan engine as part of changing the H1.
- On startup, let the H1 perform its short standard reveal while the supporting sentence remains the longer featured manufacturing process.
- Support English, German, reverse scrolling, rapid scrolling, resize, and reduced motion without regressions.

Acceptance: the homepage H1 should look and behave like the “Design” section H2, finish as clean white semantic text, and leave the supporting sentence and logo visually unchanged.

## Keep the completed hero plaque static

Once the main hero plaque and its machined logo have completed their initial manufacturing sequence, they must not restart that CNC/reveal animation.

- Treat the completed hero plaque as a persistent, finished part for the remainder of the page session.
- The plaque itself must remain stationary in the hero. It must never collapse, transfer, unfold, reparent into another section, or replay its machining animation.
- The main logo mounted on the hero plaque is part of that static finished object. It must never implode, fold, collapse, distort, change shape, fade out, transfer, or unfold in response to scrolling.
- Keep the plaque-mounted logo at its exact completed CNC geometry and material state whenever the user scrolls down, scrolls up, reverses direction, or returns to the hero.
- Do not reuse or reparent the plaque-mounted logo as the travelling section mark. If a transition needs a moving logo, use a separate section-mark instance and hand off visibility without altering the plaque logo.
- When scrolling away from the hero, freeze the completed plaque and logo presentation at the exact finished frame before the section-logo collapse/transfer begins.
- A separate travelling section mark may begin from matching geometry, but the physical hero plaque and its mounted logo stay behind and remain visually unchanged.
- Do not restart the plaque CNC animation when returning to the top, reversing scroll direction, re-entering the hero, or rapidly moving between sections.
- Preserve the existing collapse/transfer/unfold animation for the smaller logos used by “What you make,” “Who it is for,” and “How a job starts.” Those smaller marks must continue animating in both scroll directions.
- Keep the laser emitter lifecycle coherent: after the hero engraving is complete it may transfer with the active mark as currently designed, but it must not cause the plaque machining sequence to reset.
- Handle resize by rebuilding the completed static plaque presentation if necessary, without replaying CNC machining.
- For reduced motion, show the same completed static plaque immediately while leaving the smaller section logos in their appropriate completed states.

Acceptance: the hero plaque and the main logo mounted on it are manufactured once and then remain completely static. The plaque logo never collapses or changes shape on scroll. Only separate smaller section marks retain the recurring fold/unfold animation during navigation through the page.

