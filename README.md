# TKMC 3D Map

Interactive Three.js reconstruction concept for Tacloban Korean Methodist Church, Tacloban, Leyte, Philippines.

## Run locally
```bash
npm install
npm run dev
```
Open the local Vite URL. Production build: `npm run build`.

## Controls
- **Aerial map**: isometric site overview.
- **Courtyard view**: eye-level view toward the two-storey L-shaped church.
- **North-up**: returns to a north-aligned aerial camera.
- Mouse drag: orbit; wheel: zoom; right drag: pan.

## Coordinate and evidence conventions
- Local world coordinates: **+X east, -Z north, +Z south, -X west**.
- The supplied satellite screenshot is the orientation authority (top = true north).
- The supplied exterior photographs are used for visible architectural attributes: cream walls, red roof, two floors, balcony/metal railings, roof cross, TKMC canopy, gate/fence, potted plants, chairs and tables.
- The map screenshot's 20 m scale bar is approximately 154 px wide in the uploaded raster (about 7.7 px/m). This is a screenshot-derived calibration, not a cadastral survey.
- The roof/building envelope is represented as an **initial approximate footprint**, not a verified measured plan. Camera perspective, map labels and roof overhangs prevent defensible centimetre-level dimensions or exact camera azimuth from these three images alone.
- No unobserved building wings, rooms, roads or site structures are intentionally added. Low-detail neighbouring masses/vegetation are only schematic context and are visually separated from the church.

## Visual pipeline
Three.js physically based materials, generated micro-normal textures, soft shadow mapping, a procedural environment-lighting setup, warm color grading, and restrained volumetric-style sun shafts.

## Accuracy status
This is a first interactive reconstruction pass. The church massing and visible details are modeled from the supplied references; dimensions and the oblique photo-to-map camera alignment remain approximate. For survey-grade geometry, provide a dimensioned site plan or additional orthogonal facade/side photographs with a known reference length.
