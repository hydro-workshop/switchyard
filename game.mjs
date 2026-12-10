import { simulate, switchIds, names } from './model.mjs';
import { levels } from './levels.mjs';

const $ = id => document.getElementById(id);
const make = (tag, text = '') => Object.assign(document.createElement(tag), {textContent:text});
const svg = (tag, attrs) => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key,value));
  return element;
};
const trainColor = ['var(--blue)','var(--gold)'];
const progressKey = 'switchyard.progress.v1';
function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    if (Array.isArray(saved)) return saved.filter(n => Number.isInteger(n) && n >= 0 && n < levels.length);
  } catch { /* Storage may be blocked or corrupt. Keep the game playable. */ }
  return [];
}
const visits = new Set(readProgress()), rail = new Map(), buttons = new Map();
function saveProgress() {
  try {
    localStorage.setItem(progressKey, JSON.stringify([...visits]));
  } catch { /* Progress still works for this session. */ }
}
const nav = [];
let index = 0, level, settings, running = false;
const point = id => {
  const {x,y} = level.nodes[id];
  return { x:48 + (544 / (level.columns - 1)) * x, y:51 + 78*y };
};
const edge = (a,b) => a + ':' + b;
const stopName = id => id.startsWith('IN') ? id.replace('IN','In') : id.length > 1
  ? id[0] + id.slice(1).toLowerCase() : id;

function say(text = '', win = false) {
  $('result').textContent = text;
  $('result').dataset.win = win;
}
function showPoints(s = settings) {
  for (const id of switchIds(level)) {
    const selected = s[id] ?? 0;
    level.nodes[id].to.forEach((to, i) => rail.get(edge(id,to)).classList.toggle('selected', i === selected));
    const button = buttons.get(id), to = stopName(level.nodes[id].to[selected]);
    button.lastChild.textContent = to;
    button.setAttribute('aria-label', 'Switch ' + id + ', set to ' + to);
  }
}
function clearRun() {
  $('train').replaceChildren();
  $('blue-trace').replaceChildren();
  $('gold-trace').replaceChildren();
  $('next').hidden = true;
  $('run-log').hidden = true;
  $('log-entries').replaceChildren();
  say();
}
function showRunLog(routes) {
  $('log-entries').replaceChildren(...routes.map(({path,steps},i) => {
    const item = make('li');
    item.style.setProperty('--train',trainColor[i]);
    const journey = make('p');
    journey.append(make('strong',names[i]), ': '+path.map(stopName).join(' → '));
    item.append(journey);
    const changes = steps.filter(step => step.flip !== null).map(({from,flip}) =>
      from+' to '+stopName(level.nodes[from].to[flip]));
    if (changes.length) item.append(make('p','Flipped '+changes.join(', ')+'.'));
    return item;
  }));
  $('run-log').hidden = false;
}
function drawMap() {
  $('rails').replaceChildren();
  $('stations').replaceChildren();
  $('switches').replaceChildren();
  rail.clear(); buttons.clear();
  for (const [id, node] of Object.entries(level.nodes)) {
    const a = point(id);
    for (const to of node.to) {
      const b = point(to), m = (a.x + b.x)/2;
      const path = svg('path',{d:'M'+a.x+' '+a.y+' C'+m+' '+a.y+' '+m+' '+b.y+' '+b.x+' '+b.y, class:'rail'});
      path.classList.toggle('selected', node.to.length === 1);
      $('rails').append(path);
      rail.set(edge(id,to),path);
    }
    const isSwitch = node.to.length === 2;
    const px = a.x, py = a.y;
    $('stations').append(svg('circle',{cx:px,cy:py,r:isSwitch ? 16 : 7,class:isSwitch ? 'map-node switch' : 'map-node'}));
    const label = svg('text',{x:px,y:isSwitch ? py : py+29,class:isSwitch ? 'map-name' : 'station-name'});
    label.textContent = stopName(id);
    $('stations').append(label);
    if (!isSwitch) continue;
    const button = make('button');
    button.type = 'button';
    button.append(make('b',id),make('span'));
    button.addEventListener('click',() => {
      if (running) return;
      clearRun();
      settings[id] = 1 - (settings[id] ?? 0);
      showPoints();
    });
    $('switches').append(button);
    buttons.set(id,button);
  }
  $('map-title').textContent = 'Railway schematic: ' + level.name + '. ' +
    switchIds(level).map(id => 'Switch ' + id + ' to ' + level.nodes[id].to.map(stopName).join(' or ')).join('. ');
  showPoints();
}

function paintNav() {
  nav.forEach((button,n) => {
    button.setAttribute('aria-current',n === index);
    button.textContent = visits.has(n) ? (n+1) + ' ✓' : n+1;
    button.setAttribute('aria-label','Puzzle '+(n+1)+': '+levels[n].name+(visits.has(n)?', solved':''));
  });
  $('progress').textContent = visits.size + ' / ' + levels.length + ' SOLVED';
}
function load(n) {
  index = n;
  level = levels[n];
  settings = {...level.set};
  $('puzzle-name').textContent = level.name;
  $('hint').textContent = level.hint;
  $('orders').replaceChildren(...level.orders.map(({start,destination,via},i) => {
    const item = make('p');
    item.style.setProperty('--train',trainColor[i]);
    item.append(make('strong',(i+1) + ' ' + names[i]),' from '+stopName(start)+' to '+stopName(destination)+(via.length?' via '+via.join(', '):''));
    return item;
  }));
  document.querySelector('details').open = false;
  clearRun(); drawMap(); paintNav();
}
function glide(path, token) {
  const length = path.getTotalLength(), duration = Math.min(420, Math.max(190, length*2.15));
  return new Promise(resolve => {
    let first;
    const step = now => {
      first ??= now;
      const p = Math.min(1,(now-first)/duration);
      const {x,y} = path.getPointAtLength(p*length);
      token.setAttribute('transform','translate('+x+' '+y+')');
      if (p < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}
function lock(on) {
  running = on;
  [...nav, ...buttons.values(), $('reset')].forEach(button => button.disabled = on);
  // Keep keyboard focus on Dispatch while its running guard rejects repeats.
  if (on) $('dispatch').setAttribute('aria-disabled','true');
  else $('dispatch').removeAttribute('aria-disabled');
}
async function dispatch() {
  if (running) return;
  clearRun(); lock(true);
  const draft = {...settings};
  const {routes, solved} = simulate(level,draft);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    for (const [i,route] of routes.entries()) {
      say(names[i]+' is on the way.');
      const start = point(route.path[0]);
      const token = svg('g',{transform:'translate('+start.x+' '+start.y+')'});
      token.append(svg('rect',{x:-13,y:-10,width:26,height:20,rx:5,fill:trainColor[i],stroke:'#071012','stroke-width':2}));
      const badge = svg('text',{x:0,y:0,fill:'#071012','text-anchor':'middle','dominant-baseline':'central','font-size':14,'font-weight':800});
      badge.textContent = i+1; token.append(badge);
      if (!reduced) $('train').replaceChildren(token);
      for (const {from,to,flip} of route.steps) {
        const path = rail.get(edge(from,to));
        const kind = i === 0 ? 'blue' : 'gold';
        $(kind+'-trace').append(svg('path',{d:path.getAttribute('d'),class:'route '+kind+'-route','data-from':from,'data-to':to}));
        if (!reduced) await glide(path,token);
        if (flip !== null) { draft[from] = flip; showPoints(draft); }
      }
    }
    $('train').replaceChildren();
    showRunLog(routes);
    if (solved) {
      visits.add(index); saveProgress(); paintNav();
      say(visits.size === levels.length ? 'All six puzzles cleared.' : 'Both trains made their stops.',true);
      $('next').hidden = index === levels.length-1;
    } else {
      say(routes.map((r,i) => {
        const missed = level.orders[i].via.filter(id => !r.path.includes(id));
        return names[i]+' reached '+stopName(r.arrived)+(missed.length?' but missed '+missed.join(', '):'')+(r.correct?' ✓':'');
      }).join(' · ')+'. Adjust the switches and try again.');
    }
    showPoints();
  } finally {
    lock(false);
  }
}
levels.forEach((_,i) => {
  const button = make('button');
  button.type = 'button';
  button.addEventListener('click',() => load(i));
  $('levels').append(button); nav.push(button);
});
$('dispatch').addEventListener('click',dispatch);
$('reset').addEventListener('click',() => { settings={...level.set}; clearRun(); showPoints(); });
$('next').addEventListener('click',() => { load(index+1); nav[index].focus(); });
const unfinished = levels.findIndex((_, n) => !visits.has(n));
load(unfinished >= 0 ? unfinished : levels.length - 1);
