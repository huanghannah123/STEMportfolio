<div align="center">

<a href="https://huanghannah123.github.io/STEMportfolio/"><img src="docs/banner.png" alt="Hannah Huang, engineer and designer focused on human factors. Ink drawing of a rowing four in front of mountains." width="900"></a>

# Hannah Huang

Engineer and designer focused on human factors. Manhasset, NY

[![Live site](https://img.shields.io/badge/Live%20site-huanghannah123.github.io%2FSTEMportfolio-000000?style=for-the-badge)](https://huanghannah123.github.io/STEMportfolio/)
[![Research](https://img.shields.io/badge/Capstone-research-000000?style=for-the-badge)](https://huanghannah123.github.io/STEMportfolio/research.html)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Hannah%20Huang-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hannah-h-a89bb93b3)
[![Email](https://img.shields.io/badge/Email-hannahhuang0407%40gmail.com-555555?style=for-the-badge&logo=gmail&logoColor=white)](mailto:hannahhuang0407@gmail.com)

<a href="https://huanghannah123.github.io/STEMportfolio/"><img src="docs/preview.jpg" alt="Preview of the portfolio homepage" width="900"></a>

</div>

---

## About

This repository holds the source of my portfolio site. It has two halves. STEM covers my engineering and product design work, and Art covers my paintings and drawings.

Medi-Pod started with my grandmother, and it's why I start every project with the people who will use it. I've since interviewed 55 elders and caregivers, drawn parts to tolerance in CAD, and written search algorithms for the Rubik's Cube. After college, I want to work in human factors at a consumer hardware company.

Focus areas: CAD modeling, prototyping, human-centered design, and design for manufacturability.

## Featured project: Medi-Pod

<img src="og-image.jpg" alt="Medi-Pod concept sketch" width="420" align="right">

A 4-in-1 medicine dispenser for elderly users with memory loss. Self-led pilot project, Queens, NY (June to November 2026).

- Problem: older adults with memory loss often forget when to take their medication, or whether they already took it.
- Design: one-push Morning, Noon, and Night compartments, an alarm pitched low enough to be heard through hearing aids, and an LCD screen that shows only the date.
- Process: I began at Georgia Tech in summer 2026, where I interviewed older adults and caregivers, built a fully 3D-modeled and animated CAD design in a two-week sprint, and gave a live demo of the working prototype to faculty and peers. I then revised the design in CAD using DFM principles.
- Validation: feedback sessions with 55 elders and caregivers at Allen Senior Home.
- Tools: CAD, design for manufacturability (DFM), 3D modeling and prototyping, and user research.

<br clear="right">

<p align="center">
  <img src="medipod-drawing-sheet-1.jpg" alt="Medi-Pod engineering drawing MP-ASM-001, exploded view and parts list" width="800">
  <br><sub>Engineering drawing MP-ASM-001, sheet 1: exploded view and parts list</sub>
</p>

## Capstone research

[Read the research page](https://huanghannah123.github.io/STEMportfolio/research.html). Friends Academy capstone, August 2026 to present, presenting at LISEF. The paper is a [preprint on Zenodo](https://doi.org/10.5281/zenodo.25607883).

My question is whether more advanced search methods solve the 2x2x2 Rubik's Cube more efficiently. I compare breadth-first search (BFS), A*, IDA* with a 40,320-entry corner pattern database, and Monte Carlo tree search (MCTS) on accuracy, run time, and peak memory, across 178 positions grouped by their true optimal distance. IDA* solved every position optimally with a few kilobytes of memory, while MCTS solved none of the 9-move positions. The code is in [rubiks_cube_solver](https://github.com/huanghannah123/rubiks_cube_solver).

<p align="center">
  <img src="research/fig1_success_rate.png" alt="Success rate of each solver by optimal distance" width="640">
  <br><sub>Success rate by optimal distance, with 95% confidence intervals</sub>
</p>

## Programs and projects

| Program or project | Role | Dates |
|---|---|---|
| Georgia Institute of Technology | Pre-College Program, selected from 120 applicants. Built and demoed the first Medi-Pod prototype | Summer 2026 |
| The Cooper Union | Pre-College Engineering and Design Program. Technical drawings with spatial tolerancing, and co-led a 4-person team on a gyroscope-stabilized cup holder | June to August 2025 |
| University of Pennsylvania | Social Innovation Program. Led technical design of a smart pet camera and treat dispenser, plus its app blueprint | October 2024 to February 2025 |
| Girls Who Code | Technical cohort member and peer mentor. Built [Kirby Game](https://github.com/huanghannah123/puffball-drop), a merge-and-drop puzzle game in JavaScript, and mentored 150+ girls | Summers 2024 and 2025 |
| 2027 Koenigsegg Brutemera Hyperbike | Personal project in Blender, modeled, shaded, and rendered | |

## Art

Oil paintings and mixed media, plus drawings in pencil, ink, and charcoal, including design process boards, charcoal still lifes, a figure study, and product sketches. On the site, the paintings move through a tilted stream and the drawings flip like a split-flap sign.

<p align="center">
  <img src="stroke-by-stroke.jpg" alt="Painting of a rowing crew passing under bridge arches" width="360">
  <br><sub><i>Stroke by Stroke</i></sub>
</p>

## How the site is built

- Hand-written HTML, CSS, and JavaScript with no frameworks and no build step. The homepage is `index.html`, its pictures and clips are in `images/`, and the capstone research has its own page, `research.html`.
- Hosted with GitHub Pages from the `main` branch.
- The homepage opens with a loader that deals my project photos and paintings into a small tilted ring while a counter tracks the pictures loading. At 100 the ring opens into a full-width 3D carousel over a sky backdrop, which visitors can drag or swipe. It is built with CSS 3D transforms and one pose function, no WebGL.
- Each project opens full screen, one picture at a time, with the write-up behind a small "View description" button.
- Paintings move through a tilted diagonal stream, and drawings flip over at the middle like a split-flap sign. Any piece opens full screen with its description behind the same button.
- Tiles and headings rise in as you scroll, and the layout works on phones.
- Search setup includes a canonical link, schema.org Person data, and a `sitemap.xml` submitted to Google Search Console.

```text
STEMportfolio/
├── index.html                  # homepage (STEM and Art)
├── research.html               # capstone research page
├── images/                     # project photos, clips, and artwork used on the homepage
├── research/                   # research figures
├── og-image.jpg                # link preview image (Medi-Pod sketch)
├── hero-sky.jpg                # sky backdrop behind the homepage carousel
├── medipod-drawing-sheet-*.jpg # Medi-Pod engineering drawings
├── stroke-by-stroke.jpg        # featured painting
├── hyperbike-*                 # Blender hyperbike renders and video
├── morningsun-art/             # artwork photographs
├── sitemap.xml                 # sitemap for search engines
├── google89fb4fdf5433f344.html # Search Console verification (keep this file)
├── docs/banner.png             # banner at the top of this README
└── docs/preview.jpg            # screenshot used in this README
```

To view the site locally, open `index.html` in any browser.

## Contact

Email: [hannahhuang0407@gmail.com](mailto:hannahhuang0407@gmail.com) · LinkedIn: [linkedin.com/in/hannah-h-a89bb93b3](https://www.linkedin.com/in/hannah-h-a89bb93b3)

---

<sub>© 2026 Hannah Huang. Site code is licensed under GPL-3.0 (see [LICENSE](LICENSE)). Artwork, photographs, and drawings are © Hannah Huang, all rights reserved.</sub>
