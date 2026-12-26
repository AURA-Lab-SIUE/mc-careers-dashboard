// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATALOGS } from '../src/lib/requirements.ts';
import { addChosen, buildPlan, countsLabel, courseFrom, placeCourses, planLabel, removeChosen, requiredCourses, roleLabel } from '../src/lib/plan.ts';

const NOW = '2026-27 or later';
const LAST = 'Fall 2025 to Spring 2026';
const TRACKS = ['Advertising & Strategic Media', 'Journalism', 'Media Production'];
// What the + button on a recommended course sends.
const pick = (number, name) => courseFrom(`${number} - ${name}`, name);
const pickAll = (numbers) => numbers.reduce((list, n) => addChosen(list, pick(`MC ${n}`, 'Course')), []);
const ids = (plan) => plan.map((c) => c.id);

// The published 2026-27 requirements, read December 24, 2026:
// https://www.siue.edu/academics/undergraduate/degrees-and-programs/mass-communications/degree-requirements.shtml
const mc = (numbers) => numbers.split(' ').map((n) => 'MC' + n).sort();
const PUBLISHED = {
  core: mc('201 202 204 401 403 451 455 481'),
  intermediate: { choose: 2, options: mc('301 327 331 333 334 332 342') },
  'Advertising & Strategic Media': { required: mc('325 389 422'), choose: 2, options: mc('321 326 328 334 342 402 421 440 441 449 472 478') },
  Journalism: { required: mc('322 324'), choose: 3, options: mc('321 328 330 332 341 342 424 447 453 454 472') },
  'Media Production': { required: mc('330'), choose: 4, options: mc('301 328 331 332 333 334 342 402 431 435 433 443 453 454 456') }
};

for (const track of TRACKS) {
  test(`${track}: the 2026-27 lists match the published catalog`, () => {
    const req = CATALOGS[NOW][track], pub = PUBLISHED[track];
    assert.deepEqual(req.core.map((c) => c.id).sort(), PUBLISHED.core);
    assert.deepEqual(req.trackRequired.map((c) => c.id).sort(), pub.required);
    assert.equal(req.electiveCount, pub.choose);
    assert.deepEqual([...req.electiveOptions].sort(), pub.options);
    assert.equal(req.intermediate.choose, PUBLISHED.intermediate.choose);
    assert.deepEqual([...req.intermediate.options].sort(), PUBLISHED.intermediate.options);
    // The sentence a student reads names the same courses the tool counts.
    assert.deepEqual(req.electiveRule.match(/\d{3}/g).map((n) => 'MC' + n).sort(), pub.options);
  });

  for (const year of [NOW, LAST]) {
    test(`${track}, ${year}: every required course is labeled Required`, () => {
      const req = CATALOGS[year][track];
      const plan = buildPlan(req, []);
      assert.equal(plan.length, requiredCourses(req).length);
      const placed = placeCourses(req, plan);
      for (const c of plan) assert.equal(planLabel(c, req, placed), 'Required', c.id);
    });

    test(`${track}, ${year}: adding a required course does not add it twice`, () => {
      const req = CATALOGS[year][track];
      let chosen = [];
      for (const c of requiredCourses(req)) chosen = addChosen(chosen, pick(c.label, c.name));
      const plan = buildPlan(req, chosen);
      assert.equal(new Set(ids(plan)).size, plan.length);
      assert.equal(plan.length, requiredCourses(req).length);
    });
  }
}

test('the same course cannot be chosen twice', () => {
  const once = addChosen([], pick('MC 421', 'Advertising Campaigns'));
  assert.equal(addChosen(once, pick('MC 421', 'Advertising Campaigns')), once);
});

test('a chosen track elective is counted', () => {
  const req = CATALOGS[NOW]['Advertising & Strategic Media'];
  const placed = placeCourses(req, buildPlan(req, pickAll([421, 478])));
  assert.deepEqual([...placed.electives], ['MC421', 'MC478']);
});

test('a course used for the Intermediate Core is not counted again as an elective', () => {
  const req = CATALOGS[NOW]['Advertising & Strategic Media'];
  const placed = placeCourses(req, buildPlan(req, pickAll([334, 342])));
  assert.deepEqual([...placed.intermediate], ['MC334', 'MC342']);
  assert.equal(placed.electives.size, 0);
});

test('courses that fit only the Intermediate Core go there first, whatever the order', () => {
  const req = CATALOGS[NOW]['Advertising & Strategic Media'];
  const placed = placeCourses(req, buildPlan(req, pickAll([334, 342, 301, 327])));
  assert.deepEqual([...placed.intermediate].sort(), ['MC301', 'MC327']);
  assert.deepEqual([...placed.electives].sort(), ['MC334', 'MC342']);
});

test('a course on none of the track lists says so', () => {
  const req = CATALOGS[NOW]['Journalism'];
  const plan = buildPlan(req, pickAll([421]));
  assert.equal(planLabel(plan.at(-1), req, placeCourses(req, plan)), 'Extra');
});

test('2025-26 keeps MC 451 in its own requirement', () => {
  const req = CATALOGS[LAST]['Journalism'];
  const plan = buildPlan(req, pickAll([451]));
  assert.equal(planLabel(plan.at(-1), req, placeCourses(req, plan)), 'Required');
});

test('changing tracks keeps a chosen course that stops being required', () => {
  const chosen = addChosen([], pick('MC 325', 'Fundamentals of Advertising'));
  const there = buildPlan(CATALOGS[NOW]['Advertising & Strategic Media'], chosen);
  assert.equal(there.filter((c) => c.id === 'MC325').length, 1);
  assert.ok(ids(buildPlan(CATALOGS[NOW]['Journalism'], chosen)).includes('MC325'));
});

test('a chosen course can be removed', () => {
  assert.deepEqual(removeChosen(pickAll([421, 478]), 'MC421').map((c) => c.id), ['MC478']);
});

test('before a year is chosen, the plan holds only the chosen courses', () => {
  const plan = buildPlan(null, pickAll([421]));
  assert.deepEqual(ids(plan), ['MC421']);
  assert.equal(planLabel(plan[0], null, placeCourses(null, plan)), null);
});

// Every course the site can recommend, from the same file the page reads.
const ALL = readFileSync(new URL('../static/data/courses_merged.csv', import.meta.url), 'utf8')
  .split('\n').map((line) => line.split(',')[0]).filter((id) => /^MC\d/.test(id));

for (const track of TRACKS) for (const year of [NOW, LAST]) {
  test(`${track}, ${year}: Browse Careers and the plan say the same about every course`, () => {
    assert.ok(ALL.length > 50);
    const req = CATALOGS[year][track];
    for (const id of ALL) {
      const chosen = [{ id, label: id, name: 'Course' }];
      const plan = buildPlan(req, chosen);
      const inPlan = planLabel(plan.find((c) => c.id === id), req, placeCourses(req, plan));
      assert.ok(roleLabel(id, req).split(' or ').includes(inPlan), `${id}: ${roleLabel(id, req)} and ${inPlan}`);
    }
  });
}

test('the track badge follows the requirements of the year', () => {
  assert.equal(countsLabel('MC201', CATALOGS[NOW]), 'Required on every track');
  assert.equal(countsLabel('MC327', CATALOGS[LAST]), 'Required on every track');
  assert.equal(countsLabel('MC327', CATALOGS[NOW]), 'Counts toward every track');
  assert.equal(countsLabel('MC453', CATALOGS[NOW]), 'Counts toward Journalism and Media Production');
  assert.equal(countsLabel('MC427', CATALOGS[NOW]), '');
  assert.equal(roleLabel('MC427', CATALOGS[NOW]['Advertising & Strategic Media']), 'Extra');
  assert.equal(roleLabel('MC342', CATALOGS[NOW]['Journalism']), 'Intermediate Core or Track Elective');
});
