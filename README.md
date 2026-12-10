<div align="center">

# Hannah Huang

Engineer and designer focused on human factors. Manhasset, NY

[![Live site](https://img.shields.io/badge/Live%20site-huanghannah123.github.io%2FSTEMportfolio-000000?style=for-the-badge)](https://huanghannah123.github.io/STEMportfolio/)
[![Research](https://img.shields.io/badge/Capstone-research-000000?style=for-the-badge)](https://huanghannah123.github.io/STEMportfolio/research.html)
[![Play Puffball Drop](https://img.shields.io/badge/Play-Puffball%20Drop-000000?style=for-the-badge)](https://huanghannah123.github.io/STEMportfolio/puffball-drop/)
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

[Read the research page](https://huanghannah123.github.io/STEMportfolio/research.html). Friends Academy capstone, August 2026 to present, presenting at LISEF.

My question is whether more advanced search methods solve the 2x2x2 Rubik's Cube more efficiently. I compare breadth-first search (BFS), A*, IDA* with a 40,320-entry corner pattern database, and Monte Carlo tree search (MCTS) on accuracy, run time, and peak memory, across 178 positions grouped by their true optimal distance. IDA* solved every position optimally with a few kilobytes of memory, while MCTS solved none of the 9-move positions. The code is in [rubiks_cube_solver](https://github.com/huanghannah123/rubiks_cube_solver).

<p align="center">
  <img src="research/fig1_success_rate.png" alt="Success rate of each solver by optimal distance" width="640">
  <br><sub>Success rate by optimal distance, with 95% confidence intervals</sub>
</p>

## Puffball Drop

<img src="puffball-drop-cover.jpg" alt="Puffball Drop cover" width="300" align="right">

**[Play it in your browser](https://huanghannah123.github.io/STEMportfolio/puffball-drop/)**. I built this merge-and-drop puzzle game during Girls Who Code, in plain JavaScript and HTML canvas with no game engine. Drop puffballs into a jar, and when two of the same kind touch they merge into the next one. The goal is to make Poppy, the caped hero. There are 10 original characters, and the physics, scoring, input, particles, and sound each live in their own class. The full source and design notes are in [puffball-drop](https://github.com/huanghannah123/puffball-drop).

<br clear="right">

## 2027 Koenigsegg Brutemera Hyperbike

A personal project in Blender. I modeled the hyperbike from a reference model, then followed a tutorial for the shading and coloring and rendered it myself. The site shows the blockout, clay, frame, and final renders, plus a short clip from Blender.

<p align="center">
  <img src="hyperbike-render.jpg" alt="Final render of the hyperbike, front view" width="640">
  <br><sub>Final render, front view</sub>
</p>

## Programs and projects

| Program or project | Role | Dates |
|---|---|---|
| Georgia Institute of Technology | Pre-College Program, selected from 120 applicants. Built and demoed the first Medi-Pod prototype | Summer 2026 |
| The Cooper Union | Pre-College Engineering and Design Program. Technical drawings with spatial tolerancing, and co-led a 4-person team on a gyroscope-stabilized cup holder | June to August 2025 |
| University of Pennsylvania | Social Innovation Program. Led technical design of a smart pet camera and treat dispenser, plus its app blueprint | October 2024 to February 2025 |
| Girls Who Code | Technical cohort member and peer mentor. Built [Puffball Drop](https://huanghannah123.github.io/STEMportfolio/puffball-drop/), a merge-and-drop puzzle game in JavaScript, and mentored 150+ girls | Summers 2024 and 2025 |
| 2027 Koenigsegg Brutemera Hyperbike | Personal project in Blender, modeled, shaded, and rendered | |

## Art

Oil paintings and mixed media, plus drawings in pencil, ink, and charcoal, including design process boards, charcoal still lifes, a figure study, and product sketches.

<p align="center">
  <img src="stroke-by-stroke.jpg" alt="Painting of a rowing crew passing under bridge arches" width="360">
  <br><sub><i>Stroke by Stroke</i></sub>
</p>

## How the site is built

- Hand-written HTML, CSS, and JavaScript with no frameworks and no build step. The homepage is one self-contained `index.html`, and the capstone research has its own page, `research.html`.
- The homepage opens with a loader that deals project cards into a small ring. The ring then opens into a 3D carousel over a sky backdrop, and visitors can drag or swipe to turn it.
- Project pages use a full-screen image viewer that always fits pictures to the screen. The Art section shows paintings in a moving diagonal stream.
- Puffball Drop runs from the `puffball-drop/` folder, so the game plays on the site itself.
- The layout works on phones. Hosted with GitHub Pages from the `main` branch.
- Search setup includes a canonical link, schema.org Person data, and a `sitemap.xml` submitted to Google Search Console.

```text
STEMportfolio/
├── index.html                  # homepage (STEM and Art)
├── research.html               # capstone research page
├── research/                   # research figures
├── puffball-drop/              # playable copy of the Puffball Drop game
├── puffball-drop-*.jpg         # Puffball Drop screenshots
├── hero-sky.jpg                # sky backdrop for the homepage ring
├── og-image.jpg                # link preview image (Medi-Pod sketch)
├── medipod-drawing-sheet-*.jpg # Medi-Pod engineering drawings
├── stroke-by-stroke.jpg        # featured painting
├── hyperbike-*                 # Blender hyperbike renders and video
├── morningsun-art/             # artwork photographs
├── sitemap.xml                 # sitemap for search engines
├── google89fb4fdf5433f344.html # Search Console verification (keep this file)
└── docs/preview.jpg            # screenshot used in this README
```

To view the site locally, open `index.html` in any browser.

## Contact

Email: [hannahhuang0407@gmail.com](mailto:hannahhuang0407@gmail.com) · LinkedIn: [linkedin.com/in/hannah-h-a89bb93b3](https://www.linkedin.com/in/hannah-h-a89bb93b3)

---

<sub>© 2026 Hannah Huang. Site code is licensed under GPL-3.0 (see [LICENSE](LICENSE)). Artwork, photographs, and drawings are © Hannah Huang, all rights reserved.</sub>
