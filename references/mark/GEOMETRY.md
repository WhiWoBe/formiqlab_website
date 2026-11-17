# FormiqLab mark geometry

The incoming files in `references/incoming/` are unchanged. These numbers were measured from `references/incoming/formiqlab-logo.png` (300×97). The mark ink occupies x 0–97 and y 0–96. Node centers are the peaks of a chamfer distance transform. The vertical arm between the two left nodes is 3 pixels thick. Node radii at those peaks are 7.7–8.0 pixels.

One unit below equals one pixel of that raster. The open-state coordinates live only in `src/data/mark.ts`.

## Nodes

| id | previous trace | measured center | change |
| --- | --- | --- | --- |
| n0 | 57.2, 7.7 | 58, 8 | +0.8, +0.3 |
| n1 | 88.5, 18.7 | 88, 19 | −0.5, +0.3 |
| n2 | 7.9, 33.3 | 8, 34 | +0.1, +0.7 |
| n3 | 49, 52.3 | 49, 52 | 0, −0.3 |
| n4 | 7.9, 80 | 8, 80 | +0.1, 0 |
| n5 | 61.3, 87.8 | 62, 88 | +0.7, +0.2 |

n3 remains the central junction. The two left nodes stay on x = 8. The long diagonal remains n1–n5.

## Links

Unchanged topology: l01 n0–n1, l02 n0–n2, l03 n0–n3, l23 n2–n3, l24 n2–n4, l34 n3–n4, l35 n3–n5, l45 n4–n5, l15 n1–n5.

## Weight

| use | radius | stroke | why |
| --- | --- | --- | --- |
| Display (hero, section handoff) | 8 | 3 | Matches the raster node radius and the 3px arm |
| Standard (header, footer lockup) | 8 | 4 | At 28px a 3-unit stroke is under 1px and breaks up |
| Micro (favicon) | 8.4 | 6.2 | Keeps every link present at 16 and 32 CSS pixels |

Round caps run to the node center and sit inside the radius-8 disk, so the junction does not show a gap, an overshoot, or a doubled edge. The filled compound master in `formiqlab-mark.svg` is the same centers, the same radius, and stadiums of width 3. Same-color overlaps do not darken. The animation draws separate lines and circles and snaps back to these coordinates.

The viewBox `-6 -6 108 108` frames the ink box (0…96) with even padding. The favicon viewBox `-10 -10 116 116` adds canvas padding. Neither moves a node.

## What was not adopted

Chamfered nodes (`chamfer-study.svg`) cut four flats of about 9° on each circle. They read at 256px and disappear at 28px, but they do not make the mark clearer than the circular nodes, so they stay a study.

Machined junctions (`machined-junction-study.svg`) stop each link at the circle boundary with a butt cap. The shoulder is visible and no longer matches the filled original, so it stays a study.

No combined treatment. No accented link in production. The upper-right node, n1, can take `var(--accent)` only as a settled registration on the active section mark. n3 stays the white structural junction the implosion folds toward. Header, footer, and favicon stay white.

## Lockup

The footer no longer scales `public/logo-lockup.png`. The PNG remains in `public/` for comparison. The footer lockup is the standard mark plus the word FormiqLab in the site face, aligned to the bottom of the mark with 0.22rem of gap and 0.28rem of lift, which follows the original word sitting in the lower half of the 97px lockup (word ink y 51–88, gap after the mark about 5px).

The header keeps the mark and the word centered on each other. At 28px the two are a similar height, so the original lockup’s low word alignment would look dropped. Header gap stays 0.55rem so the name does not collide with the mark.
