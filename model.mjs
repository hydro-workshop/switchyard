export const names = ['Blue', 'Gold'];

export function simulate(level, settings) {
  const switches = { ...settings };
  const routes = level.orders.map(({ start, destination, via = [] }) => {
    const path = [start], steps = [];
    let node = level.nodes[start];
    while (node.to.length) {
      const from = path.at(-1);
      const branch = node.to.length === 2 ? (switches[from] ?? 0) : 0;
      const to = node.to[branch];
      if (node.to.length === 2) switches[from] = 1 - branch;
      steps.push({ from, to, flip: node.to.length === 2 ? switches[from] : null });
      path.push(to);
      node = level.nodes[to];
    }
    const arrived = path.at(-1);
    return { path, steps, arrived, correct: arrived === destination && via.every(id => path.includes(id)) };
  });
  return { routes, solved: routes.every(route => route.correct), switches };
}

export function switchIds(level) {
  return Object.keys(level.nodes).filter(id => level.nodes[id].to.length === 2);
}
