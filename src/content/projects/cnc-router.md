---
title: "Hobbyist 4-Axis CNC Router"
category: hardware
summary: "An entry-level 4-axis CNC router for hobbyists, designed to cut aluminum on a 2 × 4 ft bed for under $5,000, and checked with FEA and SOLIDWORKS Costing."
role: "Lead drafter: CAD assemblies, motion studies, FEA, drawings and BOMs"
team: "4-person course team, MIE243 Mechanical Engineering Design (Team 025)"
date: 2024-12
tools: [SOLIDWORKS, Fusion 360, SOLIDWORKS Simulation, SOLIDWORKS Costing, CES EduPack]
video: https://youtu.be/obxa0CVkVKY
featured: true
---

## Problem & constraints

Hobbyists want a CNC router that gives clean, repeatable cuts without the cost and complexity of an industrial machine. We benchmarked routers on the market and wrote a specification for an entry-level machine:

- **Work area:** 2' × 4' with adjustable height, and a total footprint under 4' × 8'
- **Material:** must cut aluminum, the hardest material hobbyists typically machine
- **Spindle:** at least 2.2 kW, 18,000–24,000 RPM, taking tools 1–13 mm in diameter
- **Accuracy:** ±0.005" tolerance
- **Cost:** under $5,000
- **Home-shop use:** runs on standard 120 V / 60 Hz mains, stays under 60 dB, and has an E-stop reachable within 50 cm of any position

## My role

I was the team's lead drafter. I built the full virtual prototype in SOLIDWORKS and Fusion 360 and ran tolerance stack-ups, kinematic clearance checks and structural validation on the critical sub-assemblies. I also produced the drawings, BOMs and design rationale needed to replicate and fabricate the machine.

<!-- TODO(Leon): confirm this matches what you personally did, and add anything missing (e.g. which sub-assemblies you modelled, the motion studies, the FEA). -->

## Key decisions

We developed three concepts (a simple 3-axis router, a 5-axis router and a 4-axis router) and scored them on a Pugh chart against an existing 3-axis router. The 4-axis design scored **+3**; the other two scored **−1**.

- **Lead screws and linear guides on every axis.** The other concepts lifted the bed with a scissor mechanism. With short travel on a compact 2' × 4' bed, lead screws give finer, more precise movement, less backlash, more rigidity and almost no noise.
- **A 4th axis, not a 5th.** Rotating the spindle lets users cut arcs and contours. A 5th axis would need a water-cooled spindle running above 25,000 RPM and would add cost and complexity. An air-cooled spindle at 18,000 RPM still cuts aluminum, with about a 50% duty cycle.
- **Gear reductions matched to each axis's load.** We used NEMA 23 steppers with a 5:1 reduction on the X axis (spindle only, 4 ft of travel), 10:1 on the Y axis (whole gantry, 2 ft), 20:1 on Z and 50:1 on the rotary axis, which needs torque more than speed.
- **An aluminum frame on steel legs.** We used aluminum T-slot for the gantry and workspace to keep weight and cost down and to keep the frame modular. Steel leg supports add rigidity and vibration damping.
- **Step clamps for holding the work.** Toggle clamps hold about 27 kg. Step clamps have no fixed weight limit and adjust to different stock heights without moving bolts.

## Analysis

- **Structure (SOLIDWORKS FEA):** We assigned material properties from CES EduPack and applied a 50 kg load with a safety factor of 2. That covers the 5–7 kg spindle motor plus machining forces. We tested the gantry, lead screw mounts and Z-axis mount separately. Peak stress stayed far below aluminum's 275 MPa yield strength. The gantry's transverse support deflected less than 0.1 mm.
- **Thermal:** a separate simulation checked that the spindle could run for long periods without overheating.
- **Cost:** we built a BOM for the gantry, the workspace and supports, and the spindle slide. Custom parts were costed with SOLIDWORKS Costing at a volume of 1,000 units. The total came to **$4,890.79**, inside the $5,000 limit.

## Result

The final design met the specification as a fully modelled virtual prototype: a 4-axis router on a 2' × 4' bed that cuts aluminum, costs under $5,000, and passed both the load-bearing and thermal simulations. Motion studies show each axis moving:

- [Movement in the X axis](https://youtu.be/cMUpFtovlwI)
- [Movement in the Y axis](https://youtu.be/bb6ERo32CoA)
- [Movement in the Z axis](https://youtu.be/9LUqkqNa6LE)
- [Rotation in the 4th axis](https://youtu.be/FVJdT-7Yktw)

<!-- TODO(Leon): add a cover image (a render of the full assembly) as src/content/projects/images/cnc-router/cover.jpg and set `cover: ./images/cnc-router/cover.jpg` in the frontmatter. The images in the report and on the old Google Site couldn't be pulled from here. -->
<!-- TODO(Leon): your resume info bank lists "60% weight reduction" and a "99% project grade" for this project. Add them here if you want them, and say what the 60% is measured against. -->

<!-- TODO(Leon): add a "## What I'd change" section with one or two honest lessons. For example, what you'd check differently if it were built for real, or what the simulations left out. Left out for now so the page doesn't show an empty heading. -->
