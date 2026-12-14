# Brand spec · Cumbreal · read 2026-12-14
source: local files only, no fetch
  - project/app/globals.css (`:root` RGB triplets, lines 7-38)
  - cumbreal-video/src/design.tsx:8 (the `C` palette)
  - project/public/brand/cumbi/cumbi-model-sheet-v2.1.svg:1 (§06 PALETTE; the SVG is a single line, so cite by the label text)
primary: #28697A        accent: links, focus, structure. globals.css:14 `--teal-deep: 40 105 122`; design.tsx:8 `teal:'#28697A'`
accent-fill: #F2AA2E    the one primary button fill, ink text on it. globals.css:16 `--amber: 242 170 46`; design.tsx:8 `amber`; sheet "AMBER #F2AA2E"
surface: #F7F4EC / #E8EDE9   canvas / field. globals.css:7 `--canvas: 247 244 236`, :8 `--canvas-subtle: 232 237 233`; design.tsx:8 `cream`, `field`; sheet "CREAM #F7F4EC"
ink:     #22313A        globals.css:9 `--ink: 34 49 58`; design.tsx:8 `ink`; sheet "INK #22313A"
ink-muted: #5A6B75      globals.css:10 `--ink-muted: 90 107 117`; design.tsx:8 `muted`
error:   #AD391F        globals.css:35 `--destructive: 11 70% 40%` (HSL, converted by script)
disabled: #8B9CA6       globals.css:11 `--ink-faint: 139 156 166`
rule:    #9AA9B1        globals.css:37 `--border: 202 13% 65%` (HSL, converted by script)
brand-only fills (never UI text at body size):
  teal   #3B8078        globals.css:12 `--teal: 59 128 120`; sheet "TEAL #3B8078". Large text and fills only (4.20:1 on cream).
  ember  #F35524        design.tsx:8 `ember`; sheet "EMBER #F35524". Cumbi's backpack only.
  white  #FFFFFF        sheet "WHITE #FFFFFF". Cumbi's eyes only.
naming clash: design.tsx calls #28697A `teal`; globals.css calls #3B8078 `--teal`. Tokens here use `accent` for #28697A.
rejected: globals.css:20 `--alert: 217 72 40` (#D94828) as error: 3.89:1 on cream, and OKLab distance 0.059 from ember.
fonts:   Besley 500 (display, decided in PLAN §7.4), Figtree 400/600 (body, labels, UI, all figures). Self-host with next/font.
         Measured: Besley's tabular zero is narrower than its 1-9, so figures go in Figtree.
logo:    project-rebuild/public/brand/cumbreal-logo-64.webp (359×64) and cumbreal-logo-128.webp (718×128), matted from
         the JPEG inside public/brand/cumbreal-logo.svg (viewBox 738 910 2630 478). Never redraw the mark or re-set the wordmark.
icon:    app/icon.svg = public/brand/cumbi/avatar.svg (pure vector)
contrast and oklch values: rebuild/brand.md (measured by script)
attestation: every value above was read from the listed local files or measured from them by script; none comes from memory or the web.
