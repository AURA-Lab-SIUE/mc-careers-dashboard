// What is in My Course Plan, and what each course in it counts as.
//
// The page keeps only the courses a student chose. The required ones come from the
// requirements each time, so a course can be in the plan once at most, and changing the
// track or the year never leaves a stale requirement behind.

import type { TrackRequirements } from './requirements';

export type PlanCourse = {
  id: string;        // MC421
  label: string;     // MC 421
  name: string;      // Advertising Campaigns
  required?: boolean;
};

export type Placement = { intermediate: Set<string>; electives: Set<string> };

// Course keys in the ratings file look like "MC 421 - Advertising Campaigns".
export function courseFrom(courseKey: string, name: string): PlanCourse {
  const label = courseKey.split(' - ')[0].trim();
  return { id: label.replace(/\s/g, ''), label, name };
}

export function requiredCourses(req: TrackRequirements): PlanCourse[] {
  return [...req.core, ...req.trackRequired].map((r) => ({ ...r, required: true }));
}

export function addChosen(chosen: PlanCourse[], course: PlanCourse): PlanCourse[] {
  return chosen.some((c) => c.id === course.id) ? chosen : [...chosen, course];
}

export function removeChosen(chosen: PlanCourse[], id: string): PlanCourse[] {
  return chosen.filter((c) => c.id !== id);
}

export function buildPlan(req: TrackRequirements | null, chosen: PlanCourse[]): PlanCourse[] {
  if (!req) return chosen;
  const required = requiredCourses(req);
  const ids = new Set(required.map((c) => c.id));
  return [...required, ...chosen.filter((c) => !ids.has(c.id))];
}

// Decides where each chosen course counts. The catalog says a course used for the Intermediate
// Core may not also count as a track elective, so each course gets one place. Courses that fit
// only the Intermediate Core go there first, which leaves the most electives filled.
export function placeCourses(req: TrackRequirements | null, plan: PlanCourse[]): Placement {
  const placed: Placement = { intermediate: new Set(), electives: new Set() };
  if (!req) return placed;
  const elective = new Set(req.electiveOptions);
  const intermediate = new Set(req.intermediate?.options ?? []);
  const slots = req.intermediate?.choose ?? 0;
  const ids = plan.filter((c) => !c.required).map((c) => c.id);
  const either = (id: string) => intermediate.has(id) && elective.has(id);
  for (const id of [...ids.filter((i) => intermediate.has(i) && !either(i)), ...ids.filter(either)]) {
    if (placed.intermediate.size < slots) placed.intermediate.add(id);
  }
  for (const id of ids) {
    if (elective.has(id) && !placed.intermediate.has(id)) placed.electives.add(id);
  }
  return placed;
}

// Credit hours of the courses in the plan. A few courses carry a range, such as "1 to 4".
export function planHours(plan: PlanCourse[], credits: Record<string, string>): string {
  const ranges = plan.map((c) => credits[c.id].split(' to ').map(Number));
  const low = ranges.reduce((sum, r) => sum + r[0], 0);
  const high = ranges.reduce((sum, r) => sum + r[r.length - 1], 0);
  return low === high ? `${low}` : `${low} to ${high}`;
}

// The badge beside a course in the plan. Null before a track and year are chosen: until then
// the tool cannot know what the course counts as.
export function planLabel(course: PlanCourse, req: TrackRequirements | null, placed: Placement): string | null {
  if (!req) return null;
  if (isRequired(course.id, req)) return 'Required';
  if (placed.intermediate.has(course.id)) return 'Intermediate Core';
  if (placed.electives.has(course.id)) return 'Track Elective';
  return 'Extra';
}

function isRequired(id: string, req: TrackRequirements): boolean {
  return (!!req.methodsSlot && id === 'MC451') || requiredCourses(req).some((c) => c.id === id);
}

// The badge beside a recommended course: the places it can fill on this track. It reads the
// same lists as the plan, so the two tabs cannot disagree about a course.
export function roleLabel(id: string, req: TrackRequirements): string {
  if (isRequired(id, req)) return 'Required';
  const places = [];
  if (req.intermediate?.options.includes(id)) places.push('Intermediate Core');
  if (req.electiveOptions.includes(id)) places.push('Track Elective');
  return places.join(' or ') || 'Extra';
}

// The second badge beside a recommended course: every track it counts on that year.
export function countsLabel(id: string, catalog: Record<string, TrackRequirements>): string {
  const tracks = Object.keys(catalog).sort();
  if (tracks.every((t) => isRequired(id, catalog[t]))) return 'Required on every track';
  const names = tracks.filter((t) => roleLabel(id, catalog[t]) !== 'Extra');
  if (!names.length) return '';
  if (names.length === tracks.length) return 'Counts toward every track';
  return 'Counts toward ' + names.join(' and ');
}
