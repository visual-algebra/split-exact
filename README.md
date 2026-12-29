# Split Exact Sequences

A Visual Algebra teaching app for Chapter 6, especially Sections 6.2 and 6.3.
Open [index.html](index.html) in a browser. No server, build step, network access or account is required.
The standalone copy in [dist](dist/) bundles the fonts and scripts for offline teaching.

## Starting points

- `#home` has two starters and additional examples for each kind of splitting. The same 19 examples appear in `#examples`.
- `#explore/D6/thirds/v0/right` opens a right splitting in D₆. The default picker groups conjugate complements. Turn off **One per conjugacy class** to switch among all three copies of the Klein four group.
- `#explore/D6/sides/center/both` shows a normal complement. With the same kernel one can choose a reflection instead. Only the choice of section changes.
- `#explore/C6xC2/h4/h5/left` shows a left splitting in C₆ × C₂. Use **Both** to see the right splitting coming from the kernel of the retraction.
- `#products/D6` compares internal products. Direct products are unordered unless dual views are enabled.
- `#extensions` groups normal subgroups into automorphism orbits. The starting example fixes the kernel and quotient.
- `#equivalence` fixes the two endpoint groups and compares quotient maps for the four possible middle groups of order eight. The equivalence test fixes the endpoint labels.

The snapshot contains all 137 groups from Small Group Explorer. The 124 with a proper nontrivial normal subgroup are available as middle groups. This excludes the trivial group, the prime cyclic groups and A₅. Very crowded lattice rows use dots. Hover or focus a dot to identify the subgroup.

The homepage and Products gallery highlight 21 groups with at least three semidirect decompositions with nontrivial action. Two pairs (N, H) count together if one automorphism of G carries both factors to their counterparts. For example, the first two cards in `#products/C3rtD4` have the same factor types but different conjugacy class sizes for the complements.

## Exporting a splitting

Choose **Export** beside **Animate** for a right splitting, a left splitting, or both. The download includes the entire sequence of steps with captions, even if playback is stopped. Animated GIFs loop at 960 × 540. Browsers with compatible video encoding also offer 1920 × 1080 MP4. Both formats work locally.

## Maintenance

- `model.js` computes the sequences and maps. The finite-group data, arithmetic, math typesetter and initial column placements come from a self-contained snapshot of Small Group Explorer. Run `node sync-layouts.cjs` to refresh that snapshot from a sibling checkout after reviewing changes.
- Run `node catalog-index.cjs` after updating the snapshot or orbit logic. The index lets the galleries filter groups without building all 124 multiplication tables on page load.
- `lattice.js` holds the Chapter 6 placements and renders the SVGs. These coordinates do not change the original apps.
- `node test.cjs` checks every kernel and splitting. `node browser.cjs` exercises the interface with Playwright and Chrome.
- Regenerate the embedded export styles and standalone file with `node portable.cjs`. Test it with `node browser.cjs "dist/Split Exact Sequences.html"`. Run `node export-test.cjs` to download and decode sample movies in Chrome.
- The two bundled KaTeX fonts are covered by [their license](fonts/LICENSE).


## View TikZ

Choose **View TikZ** on a diagram to copy its editable picture or download a standalone TeX document. **Generic TikZ** uses `tikz` and `amssymb`. Choose **visualalgebra.sty** for the book’s notation and colors. Download the package beside the standalone file and put it in the same folder as your document. Both formats work offline.
