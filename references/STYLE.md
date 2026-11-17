# FormiqLab style

Quiet, precise, dark. A one-person workshop in Haiterbach. The page should read as the work: a thought arrives as a trace, then settles into a solid form. Headlines are large and left-aligned, in one or two lines. Navigation is a short row you can see at once.

Production CSS is written from this file. Nothing in `references/incoming/` is published.

## Drops

- `incoming/formiqlab-logo.png` — the attached lockup, 300×97, RGBA. The drawing lives in the alpha channel; the RGB is black `(0,0,0)`, and the ground is already transparent. There is no black rectangle to knock out. On `#0D0D0F` the raw file would disappear, so the published lockup recolors the ink to `#F4F4F2` and keeps the alpha (`public/logo-lockup.png`).
- `incoming/formiqlab-mark.svg` — the node mark, traced from that PNG (six nodes, the links between them). The PNG is a filled shape, not a stroke, so it cannot draw itself. The site strokes this SVG. Header uses the symbol at about 28px. The full lockup (PNG) appears once on the start page and again in the footer.

## Palette

Signal magenta is the only chromatic color. The white node mark stays the brand. The accent is a signal, not a second logo.

| Role | Value | Use |
| --- | --- | --- |
| Ground | `#0D0D0F` | Page background |
| Surface | `#16161A` | Header after scroll, form fields, footer |
| Text | `#F4F4F2` | Headlines, body, the logo |
| Muted | `#8A8494` | Section numbers, meta labels, inactive language |
| Hairline | `rgba(244, 244, 242, 0.14)` | Rules, field borders |
| Accent | `#FF3EB5` | Inquiry button, focus rings, the upper-right logo node, and small registration marks |
| Accent hover | `#FF68C7` | Button and link hover |
| Button text | Ground `#0D0D0F` | Text on the accent button |

## Type

One family: Geist Sans, self-hosted via Fontsource. No third-party font CDN.

- Headlines: weight 400. Desktop about 64–72px. Left aligned.
- Body: weight 400, 17px, line-height about 1.5.
- Nav and buttons: weight 500.
- Section numbers `01` `02` `03` in Muted.

## Trace and form

- **Trace.** A 1px stroke in the hairline color, unfilled. Muted type. An open frame. The idea, the sketch, the unfinished connection.
- **Form.** Solid text `#F4F4F2`, or the magenta accent when it is the one signal on the page. The part that exists.
- The ground carries a faint, still field of the logo’s nodes, large and at very low opacity. It does not animate. The content is what has taken shape on top of it.
- On the start page the mark draws its links once, about 900ms, and the headline resolves from an outline into solid type. Then it stays still. No drifting marquee.
- Each section opens with a trace rule. When the section enters the viewport, the rule becomes solid. On Process, the five steps use the same pair: earlier steps stay a trace, the step in view is solid.
- A photo, when one exists, sits in a hairline frame and fades into the frame. Public photos are anonymous: material, glass, a machine, a generic fixture. Full color, no duotone. Named client work stays in `incoming/`.
- `prefers-reduced-motion` shows the finished state immediately: solid headline, drawn mark, solid rules.

## Motion

Easing `cubic-bezier(0.22, 1, 0.36, 1)`. Motion only runs in one direction: from trace to form.

- The mark draws once.
- The headline fills in once.
- A section rule firms up once as it enters.
- Links and the button shift to the hover accent in 150ms.
- Process names (FDM, resin, CNC, laser, UV) sit in a still row under the headline, in Muted.
- No marquee, no custom cursor, no preloader, no showreel.

## Navigation

Sticky bar on Ground. Symbol on the left. English links: Capabilities, Process. On the right: EN / DE, then Contact as the accent button. German pages use Leistungen, Ablauf, and Kontakt in those same spots. The current page uses the accent color. On a small screen the same links stack in a plain list under the bar. The path is always visible. Contact goes to the form on the contact page, not into a modal.

No shop, no prices, no account link in this version. The public nav stays Capabilities, Process, and Contact.

## Language

English is the default at `/`. German lives under `/de/`. Same pages in both languages. The switcher is the way between them. This version does not guess a language. The German Impressum and Datenschutz are the binding texts. Each English legal page says so and links to the German page.
