import assert from 'node:assert/strict';
import { simulate, switchIds } from '../model.mjs';
import { levels } from '../levels.mjs';
const first = simulate(levels[0], { A:1 });
assert.equal(first.solved, true);
assert.deepEqual(first.routes.map(r => r.arrived), ['SOUTH','NORTH']);
assert.deepEqual(first.routes.map(r => r.steps.at(-1).flip), [0,1]);
assert.deepEqual(first.switches, { A:1 });
for (const level of levels) {
  const ids = switchIds(level);
  assert.ok(ids.length > 0 && ids.length <= 10);
  for (const [id, node] of Object.entries(level.nodes)) {
    for (const to of node.to) assert.equal(level.nodes[to].x, node.x + 1, id + ' track advances one column');
  }
  assert.equal(simulate(level, level.set).solved, false, level.name + ' does not begin solved');
  const solutions = [];
  for (let bits = 0; bits < (1 << ids.length); bits++) {
    const config = Object.fromEntries(ids.map((id, i) => [id, (bits >> i) & 1]));
    const before = structuredClone(config);
    const result = simulate(level, config);
    assert.deepEqual(config, before, 'simulation must not change the draft');
    if (result.solved) solutions.push(config);
  }
  assert.ok(solutions.length, level.name + ' is solvable');
  console.log(level.name + ': ' + solutions.length + ' of ' + (1 << ids.length) + ' settings solve it');
}
