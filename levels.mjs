const L = (name, hint, columns, routes, orders, set = {}) => {
  const nodes = {};
  columns.forEach((column, x) => Object.entries(column).forEach(([id, y]) => {
    nodes[id] = { x, y, to: routes[id] ?? [] };
  }));
  return { name, hint, columns: columns.length, nodes, orders: orders.map(([start, destination, ...via]) => ({ start, destination, via })), set };
};

export const levels = [
  L('First departure', 'Blue always goes first. Which way should A point before it leaves?',
    [{ IN:1 }, { A:1 }, { NORTH:0, SOUTH:2 }],
    { IN:['A'], A:['NORTH','SOUTH'] },
    [['IN','SOUTH'], ['IN','NORTH']]),
  L('Two branches', 'The first switch decides which junction each train reaches.',
    [{ IN:1 }, { A:1 }, { B:0,C:2 }, { NORTH:0,SOUTH:2 }],
    { IN:['A'], A:['B','C'], B:['NORTH','SOUTH'], C:['NORTH','SOUTH'] },
    [['IN','SOUTH','C'], ['IN','NORTH','B']], { B:1 }),
  L('Same junction twice', 'Both trains must reach E. It changes direction between them.',
    [{ IN:1 }, { A:1 }, { B:0,C:2 }, { D:0,E:2 }, { NORTH:0,SOUTH:2 }],
    { IN:['A'], A:['B','C'], B:['D','E'], C:['D','E'], D:['NORTH','SOUTH'], E:['NORTH','SOUTH'] },
    [['IN','SOUTH','C','E'], ['IN','NORTH','E']]),
  L('Two entrances', 'Think backwards from each platform, then work out what flips in the middle.',
    [{ IN1:0,IN2:2 }, { A:0,B:2 }, { C:0,D:2 }, { E:0,F:2 }, { NORTH:0,SOUTH:2 }],
    { IN1:['A'], IN2:['B'], A:['C','D'], B:['C','D'], C:['E','F'], D:['E','F'], E:['NORTH','SOUTH'], F:['NORTH','SOUTH'] },
    [['IN1','NORTH','D'], ['IN2','SOUTH','D']], { D:1,E:1 }),
  L('Three platforms', 'Blue needs the middle platform. Gold has to revisit one of Blue’s junctions.',
    [{ IN:1 }, { A:1 }, { B:0,C:2 }, { D:0,E:1,F:2 }, { NORTH:0,CENTRE:1,SOUTH:2 }],
    { IN:['A'], A:['B','C'], B:['D','E'], C:['E','F'], D:['NORTH','CENTRE'], E:['CENTRE','SOUTH'], F:['CENTRE','SOUTH'] },
    [['IN','CENTRE','E'], ['IN','SOUTH','E']], { C:1,E:1 }),
  L('Last trains out', 'Both trains need F, but they have different stops earlier in the yard.',
    [{ IN1:0,IN2:2 }, { A:0,B:2 }, { C:0,D:2 }, { E:0,F:1,G:2 }, { H:0,I:2 }, { NORTH:0,CENTRE:1,SOUTH:2 }],
    { IN1:['A'], IN2:['B'], A:['C','D'], B:['C','D'], C:['E','F'], D:['F','G'], E:['H'], F:['H','I'], G:['I'], H:['NORTH','CENTRE'], I:['CENTRE','SOUTH'] },
    [['IN1','CENTRE','D','F'], ['IN2','SOUTH','C','F']], { F:1,H:0,I:0 })
];
