export const SITE = {
  latitude: 11.2136728,
  longitude: 125.0068221,
  // Screenshot scale bar: approx. 154 px represents 20 m.
  satellitePixelsPerMeter: 7.7,
  // First-pass envelope inferred from roof pixels; not survey-grade.
  churchEnvelope: { width: 20.0, depth: 24.0, floors: 2, floorHeight: 3.15 },
  orientation: { east: "+X", west: "-X", north: "-Z", south: "+Z" },
  // Roof outline is an L: south wing + west/north return.
  footprint: [
    [-10, 12], [10, 12], [10, 5], [-2.5, 5], [-2.5, -12], [-10, -12]
  ]
};
