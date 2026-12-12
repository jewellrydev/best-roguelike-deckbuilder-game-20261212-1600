// BELLFALL — The Deck That Tolls the Tide.
// A roguelike deckbuilder: climb 15 flooded floors of a drowned cathedral,
// build a deck of hymns, and ring the great bell until the tide answers.
import { CARDS, CARD, STARTER, ENEMIES, ENEMY, RELICS, RELIC, POTIONS, POTION, EVENTS } from './data.js';
import { backdrop, bellSVG, enemyArt, heroArt, cardArt, NODE_ICON, NODE_NAME } from './art.js';
import * as SFX from './audio.js';

const $ = s => document.querySelector(s);
const app = $('#app');
$('#bg').innerHTML = backdrop();

// ---------- RNG (seeded, shareable runs) ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(7);
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

// ---------- run state ----------
let S = null;
const DIFFS = [
  {name: 'Low Water', desc: 'A gentle flood. Enemies −15% HP.', hpMul: .85, playerHp: 80},
  {name: 'High Tide', desc: 'The intended drowning.', hpMul: 1, playerHp: 72},
  {name: 'The Deluge', desc: 'Enemies +20% HP and hit harder.', hpMul: 1.2, playerHp: 68},
];
function newRun(seed, diff = 1) {
  rng = mulberry32(seed);
  S = {
    seed, diff, screen: 'map', hp: DIFFS[diff].playerHp, maxhp: DIFFS[diff].playerHp,
    gold: 99, deck: STARTER.map(id => ({id, up: false})), relics: [], potions: [null, null, null],
    floor: 0, map: genMap(), node: null, visited: [], combat: null, reward: null,
    shop: null, event: null, kills: 0, cardsPlayed: 0, surgesTotal: 0, startTime: Date.now(),
    overlay: null, log: [], banner: '', pickMode: null, targeting: null,
  };
  return S;
}
function genMap() {
  const rows = [];
  for (let f = 1; f <= 15; f++) {
    if (f === 15) { rows.push([{floor: f, x: .5, type: 'boss', next: []}]); break; }
    const n = f === 1 ? 3 : ri(3, 4), row = [];
    for (let i = 0; i < n; i++) {
      let type = 'battle';
      const r = rng();
      if (f <= 2) type = 'battle'; // ease the keeper in: first two floors are fights
      else if (f === 8 && i === 1) type = 'treasure';
      else if (f === 14) type = 'rest';
      else if (f >= 5 && r < .14) type = 'elite';
      else if (r < .30) type = 'event';
      else if (r < .42) type = 'rest';
      else if (r < .54) type = 'shop';
      row.push({floor: f, x: (i + .5) / n + (rng() - .5) * .07, type, next: []});
    }
    rows.push(row);
  }
  for (let f = 0; f < 14; f++) {
    const cur = rows[f], nxt = rows[f + 1];
    cur.forEach(node => {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(nxt.indexOf(sorted[0]));
      if (sorted[1] && rng() < .62) node.next.push(nxt.indexOf(sorted[1]));
      node.next = [...new Set(node.next)];
    });
    nxt.forEach((node, j) => { // every node reachable
      if (!cur.some(c => c.next.includes(j))) {
        const near = [...cur].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))[0];
        near.next.push(j);
      }
    });
  }
  return rows;
}
const hasRelic = id => S.relics.includes(id);
function gainRelic(id) {
  if (!id || hasRelic(id)) return null;
  S.relics.push(id);
  if (id === 'keelwood') { S.maxhp += 8; heal(8); }
  return RELIC[id];
}
function randomRelic() {
  const pool = RELICS.filter(r => !hasRelic(r.id));
  return pool.length ? gainRelic(pick(pool).id) : null;
}
function heal(n) { S.hp = Math.min(S.maxhp, S.hp + n); }
function gainPotion(id) {
  const slot = S.potions.indexOf(null);
  if (slot < 0) return false;
  S.potions[slot] = id || pick(POTIONS).id;
  return true;
}
function cardRewardChoices(n) {
  const pool = CARDS.filter(c => c.rarity !== 'Starter');
  const out = [];
  while (out.length < n) {
    const r = rng();
    const rar = r < .55 ? 'Common' : r < .87 ? 'Uncommon' : 'Rare';
    const c = pick(pool.filter(x => x.rarity === rar));
    if (!out.includes(c.id)) out.push(c.id);
  }
  return out;
}

// ---------- shared rendering ----------
function cardHTML(inst, opts = {}) {
  const c = CARD[inst.id], fx = inst.up ? {...c.fx, ...c.upfx} : c.fx;
  const cost = opts.costOverride ?? c.cost;
  const rot = opts.rot ?? 0, lift = opts.lift ?? 0;
  return `<div class="card ${c.rarity.toLowerCase()} ${opts.cls || ''}" data-action="${opts.action || ''}"
      data-idx="${opts.idx ?? ''}" style="transform:rotate(${rot}deg) translateY(${lift}px)">
    <div class="cost">${cost}</div>
    <div class="inner">
      <div class="cname">${esc(c.name)}${inst.up ? '+' : ''}</div>
      <div class="art">${cardArt(c)}</div>
      <div class="ctype">${c.type}</div>
      <div class="ctext">${inst.up ? c.up : c.text}</div>
      <div class="rar">${c.rarity}</div>
    </div></div>`;
}
function hudHTML() {
  if (!S || S.screen === 'title') return '';
  const hpPct = Math.max(0, S.hp / S.maxhp * 100);
  return `<div id="hud">
    <span class="brand">BELLFALL</span>
    <span class="stat">❤️ <b>${S.hp}/${S.maxhp}</b><span class="hpbar"><i style="width:${hpPct}%"></i></span></span>
    <span class="stat">🪙 <b>${S.gold}</b></span>
    <span class="stat">🗼 Floor <b>${Math.max(1, S.floor)}/15</b></span>
    <span id="relicrow">${S.relics.map(id =>
      `<span class="relic" data-tip="<b>${esc(RELIC[id].name)}</b><br>${esc(RELIC[id].text)}">${RELIC[id].icon}</span>`).join('')}</span>
    <span style="display:flex;gap:7px">${S.potions.map((p, i) => p
      ? `<span class="potion" data-action="potion" data-idx="${i}" data-tip="<b>${esc(POTION[p].name)}</b><br>${esc(POTION[p].text)}">${POTION[p].icon}</span>`
      : '<span class="potion empty">·</span>').join('')}</span>
    <span class="spacer"></span>
    <button class="hudbtn" data-action="deck">🂠 Deck (${S.deck.length})</button>
    <button class="hudbtn" data-action="mapview">🗺 Map</button>
    <button class="hudbtn" data-action="mute">${SFX.isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}
function render() {
  const screens = {title: titleHTML, map: mapHTML, combat: combatHTML, reward: rewardHTML,
    shop: shopHTML, rest: restHTML, event: eventHTML, treasure: treasureHTML, end: endHTML,
    eventdone: () => `<div class="screen"><div class="ornament">✦ ✦ ✦</div>
      <h2>The Water Decides</h2><p class="flavor">${esc(S.eventResult || '')}</p>
      <button class="bigbtn" data-action="eventcontinue">Climb On ↑</button></div>`};
  app.innerHTML = hudHTML() + (screens[S.screen] ? screens[S.screen]() : '') + overlayHTML();
  const ms = $('#mapscroll');
  if (ms) ms.scrollTop = ms.scrollHeight; // start at the bottom, climb up
}
function overlayHTML() {
  if (!S || !S.overlay) return '';
  const o = S.overlay;
  if (o.kind === 'deck' || o.kind === 'pile') {
    const cards = o.cards;
    return `<div class="overlay" data-action="closeoverlay"><div class="panel" data-stop="1">
      <h2>${esc(o.title)} (${cards.length})</h2>
      <div class="deckgrid">${cards.map(inst => cardHTML(inst)).join('') || '<p>Empty.</p>'}</div>
      <button class="bigbtn" data-action="closeoverlay">Close</button></div></div>`;
  }
  if (o.kind === 'pickcard') {
    return `<div class="overlay"><div class="panel">
      <h2>${esc(o.title)}</h2><p>${esc(o.sub || '')}</p>
      <div class="deckgrid">${S.deck.map((inst, i) =>
        (o.filter && !o.filter(inst)) ? '' : cardHTML(inst, {action: 'pickcard', idx: i})).join('')}</div>
      ${o.skippable ? '<button class="ghostbtn" data-action="closeoverlay">Cancel</button>' : ''}
      </div></div>`;
  }
  if (o.kind === 'help') {
    return `<div class="overlay" data-action="closeoverlay"><div class="panel" data-stop="1" style="max-width:860px">
      <h2>How to Play</h2>
      <p style="text-align:left">You are the last <b>bell-keeper</b> of a drowned cathedral. Climb
      <b>15 flooded floors</b> and silence the Drowned Abbot.<br><br>
      ⚔️ Each turn you have <b>3 Energy</b> and draw <b>5 cards</b>. Click a card to play it;
      attack cards ask you to click a target. Watch the <b>intent</b> above each enemy.<br><br>
      🔔 <b>THE TIDE:</b> every card you play tolls the great bell and raises the Tide meter.
      At <b>10</b>, the flood <b>surges</b> — heavy damage to all enemies and Block for you —
      but the drowned grow stronger with every surge. Time your tolling.<br><br>
      🟢 <b>Brine</b> corrodes at the start of the enemy turn. <b>Vulnerable</b> takes +50% damage.
      <b>Weak</b> deals −25%. <b>Block</b> absorbs damage and fades each turn.<br><br>
      🗺️ Choose your path: battles, elites for relics, rest sites, shops, strange events —
      and the Abbot waits at the top. Death is permanent; the deck is not.<br><br>
      ⌨️ Keys <b>1–9</b> play cards, <b>E</b>/Space ends the turn, <b>M</b> shows the map, <b>Esc</b> closes panels.</p>
      <br><button class="bigbtn" data-action="closeoverlay">Ring On</button></div></div>`;
  }
  return '';
}

// ---------- title ----------
let titleDiff = 1, titleSeed = Math.floor(Math.random() * 89999) + 10000;
function titleHTML() {
  return `<div id="titlewrap">
    <div id="titlebell">${bellSVG(258)}</div>
    <div class="ornament">✦ ✦ ✦</div>
    <h1 class="title">BELLFALL</h1>
    <div class="subtitle">The Deck That Tolls the Tide</div>
    <p class="flavor" style="font-size:19px;font-style:italic;color:#cfe6e1;max-width:760px">
      Fifteen flooded floors. Forty hymns. One great bell, and the water is listening.</p>
    <div class="diffrow">${DIFFS.map((d, i) =>
      `<button class="diffbtn ${i === titleDiff ? 'sel' : ''}" data-action="diff" data-idx="${i}"
        data-tip="<b>${d.name}</b><br>${d.desc}">${d.name}</button>`).join('')}</div>
    <div style="display:flex;gap:16px">
      <button class="bigbtn" data-action="play">▶ &nbsp;Begin the Climb</button>
      <button class="ghostbtn" data-action="help">How to Play</button>
    </div>
    <div class="seedline">SEED ${titleSeed} · ${CARDS.length} CARDS · ${ENEMIES.length} DROWNED SOULS · ${RELICS.length} RELICS</div>
  </div>`;
}

// ---------- map ----------
function mapHTML() {
  const W = 1000, rowH = 47, H = 15 * rowH + 56;
  const pos = (node) => ({x: 70 + node.x * (W - 140), y: H - 34 - (node.floor - 1) * rowH});
  let lines = '', nodes = '';
  S.map.forEach((row, f) => row.forEach((node, j) => {
    const p = pos(node);
    node.next.forEach(k => {
      const q = pos(S.map[f + 1][k]);
      const taken = S.visited.some(v => v.floor === node.floor && v.idx === j) &&
                    S.visited.some(v => v.floor === node.floor + 1 && v.idx === k);
      lines += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"
        stroke="${taken ? '#5ff2dd' : 'rgba(232,196,118,.42)'}" stroke-width="${taken ? 4.5 : 2.6}"
        stroke-dasharray="${taken ? '' : '7 8'}" stroke-linecap="round"/>`;
    });
    const isDone = S.visited.some(v => v.floor === node.floor && v.idx === j);
    const isAvail = node.floor === S.floor + 1 &&
      (S.floor === 0 || (S.node && S.map[S.floor - 1][S.node.idx].next.includes(j)));
    const cls = node.type === 'boss' ? 'boss' : '';
    nodes += `<div class="node ${cls} ${isDone ? 'done' : isAvail ? 'avail' : 'locked'}"
      style="left:${p.x}px;top:${p.y}px" ${isAvail ? `data-action="node" data-idx="${j}"` : ''}
      data-tip="<b>Floor ${node.floor} — ${NODE_NAME[node.type]}</b>">${NODE_ICON[node.type]}</div>`;
  }));
  return `<div id="mapwrap">
    <h2>${S.floor === 0 ? 'Choose Your First Ascent' : 'The Flooded Ascent'}</h2>
    <div id="mapscroll"><div style="position:relative;width:${W}px;height:${H}px;margin:0 auto">
      <svg width="${W}" height="${H}" style="position:absolute;inset:0">${lines}</svg>${nodes}
    </div></div>
    <div class="maplegend"><span>⚔️ Battle</span><span>👑 Elite (relic)</span><span>🔥 Rest</span>
      <span>🛒 Shop</span><span>❓ Unknown</span><span>💎 Treasure</span><span>🔔 The Drowned Abbot</span></div>
  </div>`;
}
function enterNode(j) {
  const node = S.map[S.floor][j]; // S.floor is count done; next row index = S.floor
  S.floor = node.floor;
  S.node = {floor: node.floor, idx: j, type: node.type};
  S.visited.push(S.node);
  SFX.toll(S.floor % 10);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') { genShop(); S.screen = 'shop'; render(); }
  else if (node.type === 'rest') { S.screen = 'rest'; render(); }
  else if (node.type === 'treasure') { S.screen = 'treasure'; render(); }
  else { S.event = pick(EVENTS); S.screen = 'event'; render(); }
}

// ---------- combat ----------
function encounterFor(type) {
  if (type === 'boss') return ['abbot'];
  if (type === 'elite') return [pick(ENEMIES.filter(e => e.elite)).id];
  const tier = S.floor <= 4 ? 1 : S.floor <= 9 ? 2 : 3;
  const pool = ENEMIES.filter(e => e.tier >= 1 && e.tier <= tier && !e.elite && !e.boss);
  const count = S.floor === 1 ? 1 : ri(1, 3) === 3 ? 3 : ri(1, 2);
  return Array.from({length: count}, () => pick(pool).id);
}
function startCombat(type) {
  const hpMul = DIFFS[S.diff].hpMul * (type === 'boss' ? 1 : 1 + (S.floor - 1) * 0.035);
  const enemies = encounterFor(type).map(id => {
    const def = ENEMY[id], hp = Math.round(ri(def.hp[0], def.hp[1]) * hpMul);
    return {id, def, hp, maxhp: hp, block: 0, str: 0, vuln: 0, weak: 0,
      brine: hasRelic('brinevial') ? 2 : 0, intent: null, dead: false, phase: 1};
  });
  S.combat = {
    type, enemies, draw: shuffle(S.deck.map(c => ({...c}))), hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: hasRelic('ironrosary') ? 6 : 0, str: 0, vuln: 0, weak: 0,
    tide: hasRelic('clapper') ? 3 : 0, surges: 0, turn: 0, playedThisTurn: 0,
    powers: {block: 0, tide: 0, draw: 0, str: 0, surge: 0, retain: false},
    firstCardFree: hasRelic('stormglass'), over: false,
  };
  S.screen = 'combat'; S.log = [];
  log(type === 'boss' ? 'The Drowned Abbot rises from the flood.' :
      type === 'elite' ? 'An elite soul bars the stair!' : 'The drowned stir…');
  enemies.forEach(e => chooseIntent(e));
  startPlayerTurn(true);
  render();
}
function log(msg) { S.log.unshift(msg); S.log = S.log.slice(0, 6); }
function banner(text) {
  S.banner = text;
  const b = $('#banner'); if (b) { b.textContent = text; b.classList.add('show'); }
  setTimeout(() => { S.banner = ''; const el = $('#banner'); if (el) el.classList.remove('show'); }, 1400);
}
function chooseIntent(e) {
  const total = e.def.moves.reduce((s, m) => s + m.w, 0);
  let r = rng() * total;
  for (const m of e.def.moves) { r -= m.w; if (r <= 0) { e.intent = m; return; } }
  e.intent = e.def.moves[0];
}
function intentText(e) {
  const m = e.intent; if (!m) return '';
  const dmg = Math.max(0, Math.floor((m.v + e.str) * (e.weak > 0 ? .75 : 1)));
  switch (m.k) {
    case 'atk': return `⚔️ ${dmg}${m.hits ? '×' + m.hits : ''}`;
    case 'atkdebuff': return `⚔️ ${dmg} + 🌀`;
    case 'def': return `🛡️ ${m.v}`;
    case 'buff': return `⬆️ Strength +${m.v}`;
    case 'debuff': return `🌀 Curse ${m.v}`;
  }
  return '';
}
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { c.draw = shuffle(c.discard); c.discard = []; }
    if (!c.draw.length || c.hand.length >= 10) return;
    c.hand.push(c.draw.pop());
  }
  SFX.drawSfx();
}
function startPlayerTurn(first = false) {
  const c = S.combat;
  c.turn++; c.playedThisTurn = 0;
  if (!first && !c.powers.retain) c.block = 0;
  c.energy = c.maxEnergy;
  if (c.powers.block) c.block += c.powers.block;
  if (c.powers.str) c.str += c.powers.str;
  drawCards(5 + c.powers.draw + (first && hasRelic('gullfeather') ? 1 : 0));
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
}
function raiseTide(n) {
  const c = S.combat;
  c.tide += n;
  while (c.tide >= 10 && !c.over) {
    c.tide -= 10; c.surges++; S.surgesTotal++;
    const dmg = 8 + c.surges * 4 + c.powers.surge + (hasRelic('anchorheart') ? 5 : 0);
    const blk = 8 + Math.floor(c.powers.surge * .66) + (hasRelic('tidechart') ? 4 : 0);
    c.block += blk;
    banner('🌊 THE TIDE SURGES 🌊');
    log(`The flood surges! ${dmg} damage to all, +${blk} Block. The drowned grow stronger…`);
    SFX.surge();
    const w = $('#wave'); if (w) { w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
    c.enemies.filter(e => !e.dead).forEach(e => { e.str += 1; damageEnemy(e, dmg, true); });
  }
}
function damageEnemy(e, amount, pierce = false) {
  if (e.dead) return;
  let dmg = amount;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (!pierce && e.block > 0) { const absorbed = Math.min(e.block, dmg); e.block -= absorbed; dmg -= absorbed; }
  e.hp -= dmg;
  floatNum(e, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? '' : 'blockd');
  const el = document.querySelector(`[data-enemy="${c_enemyIdx(e)}"]`);
  if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; S.kills++;
    log(`${e.def.name} dissolves into the flood.`);
    SFX.death();
  }
  checkCombatEnd();
}
function c_enemyIdx(e) { return S.combat.enemies.indexOf(e); }
function floatNum(target, text, cls = '') {
  // target: enemy object or 'hero'
  const sel = target === 'hero' ? '#hero' : `[data-enemy="${c_enemyIdx(target)}"]`;
  const host = document.querySelector(sel);
  if (!host) return;
  const d = document.createElement('div');
  d.className = 'dmgnum ' + cls; d.textContent = text;
  d.style.left = (30 + Math.random() * 40) + '%'; d.style.top = '6%';
  host.appendChild(d);
  setTimeout(() => d.remove(), 1100);
}
function damagePlayer(amount) {
  const c = S.combat;
  let dmg = amount;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (c.block > 0) { const a = Math.min(c.block, dmg); c.block -= a; dmg -= a; }
  S.hp -= dmg;
  floatNum('hero', dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? 'hurt' : 'blockd');
  if (dmg > 0) SFX.hurt(); else SFX.blockSfx();
  const hero = $('#hero');
  if (hero) { hero.classList.remove('hit'); void hero.offsetWidth; hero.classList.add('hit'); }
  if (S.hp <= 0) { S.hp = 0; endRun(false); }
}
function cardCost(inst) {
  const c = S.combat;
  if (c && c.firstCardFree && c.playedThisTurn === 0 && c.turn === 1) return 0;
  return CARD[inst.id].cost;
}
function needsTarget(inst) {
  const fx = CARD[inst.id].fx;
  return (fx.dmg && !fx.aoe) || ((fx.vuln || fx.weak || fx.brine) && !fx.aoe && !fx.dmg);
}
function tryPlayCard(idx) {
  const c = S.combat; if (!c || c.over) return;
  const inst = c.hand[idx]; if (!inst) return;
  if (cardCost(inst) > c.energy) { log('Not enough Energy.'); render(); return; }
  const living = c.enemies.filter(e => !e.dead);
  if (needsTarget(inst) && living.length > 1 && S.targeting !== idx) {
    S.targeting = idx; log('Choose a target…'); render(); return;
  }
  playCard(idx, living[0]);
}
function playCard(idx, target) {
  const c = S.combat, inst = c.hand[idx], def = CARD[inst.id];
  const fx = inst.up ? {...def.fx, ...def.upfx} : def.fx;
  c.energy -= cardCost(inst);
  c.hand.splice(idx, 1);
  S.targeting = null;
  c.playedThisTurn++; S.cardsPlayed++;
  SFX.toll(c.tide);
  const targets = fx.aoe ? c.enemies.filter(e => !e.dead) : (target ? [target] : []);
  if (fx.dmg) {
    let base = fx.dmg + c.str + (fx.surgeDmg ? fx.surgeDmg * c.surges : 0) +
               (fx.tideBonus && c.tide >= 5 ? fx.tideBonus : 0);
    if (c.weak > 0) base = Math.floor(base * .75);
    targets.forEach(e => { for (let h = 0; h < (fx.hits || 1); h++) damageEnemy(e, base); });
    SFX.hit();
  }
  targets.forEach(e => {
    if (fx.vuln) e.vuln += fx.vuln;
    if (fx.weak) e.weak += fx.weak;
    if (fx.brine) e.brine += fx.brine;
  });
  if (fx.block) { c.block += fx.block; SFX.blockSfx(); }
  if (fx.str) c.str += fx.str;
  if (fx.heal) { heal(fx.heal); floatNum('hero', '+' + fx.heal, 'heal'); }
  if (fx.gold) { S.gold += fx.gold; SFX.coin(); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.powerBlock) c.powers.block += fx.powerBlock;
  if (fx.powerTide) c.powers.tide += fx.powerTide;
  if (fx.powerDraw) c.powers.draw += fx.powerDraw;
  if (fx.powerStr) c.powers.str += fx.powerStr;
  if (fx.powerSurge) c.powers.surge += fx.powerSurge;
  if (fx.retainBlock) c.powers.retain = true;
  if (def.type !== 'Power') (fx.exhaust ? c.exhaust : c.discard).push(inst);
  if (fx.draw) drawCards(fx.draw);
  if (hasRelic('echohorn') && c.playedThisTurn % 3 === 0) drawCards(1);
  log(`You toll ${def.name}${inst.up ? '+' : ''}.`);
  raiseTide(1 + (fx.tide || 0) + c.powers.tide);
  if (!c.over) render();
}
function endTurn() {
  const c = S.combat; if (!c || c.over) return;
  S.targeting = null;
  c.discard.push(...c.hand); c.hand = [];
  render();
  let delay = 350;
  c.enemies.filter(e => !e.dead).forEach(e => {
    setTimeout(() => { if (!c.over && S.screen === 'combat') enemyAct(e); }, delay);
    delay += 620;
  });
  setTimeout(() => {
    if (c.over || S.screen !== 'combat') return;
    c.enemies.forEach(e => { if (e.vuln > 0) e.vuln--; if (e.weak > 0) e.weak--; if (!e.dead) chooseIntent(e); });
    startPlayerTurn();
    banner('Your Turn');
    render();
  }, delay + 150);
}
function enemyAct(e) {
  const c = S.combat, m = e.intent;
  if (e.brine > 0) {
    e.hp -= e.brine;
    floatNum(e, `-${e.brine} 🟢`, 'heal');
    log(`${e.def.name} corrodes for ${e.brine} Brine.`);
    e.brine = Math.max(0, e.brine - 1);
    if (e.hp <= 0 && !e.dead) { e.dead = true; S.kills++; log(`${e.def.name} dissolves.`); checkCombatEnd(); render(); return; }
  }
  e.block = 0;
  const dmg = Math.max(0, Math.floor((m.v + e.str) * (e.weak > 0 ? .75 : 1)));
  if (m.k === 'atk' || m.k === 'atkdebuff') {
    for (let h = 0; h < (m.hits || 1); h++) damagePlayer(dmg);
    log(`${e.def.name} uses ${m.name}.`);
    if (m.k === 'atkdebuff') { c.weak += 1; log('You are Weakened.'); }
  } else if (m.k === 'def') { e.block += m.v; log(`${e.def.name} braces (${m.name}).`); }
  else if (m.k === 'buff') { e.str += m.v; log(`${e.def.name} grows stronger (${m.name}).`); }
  else if (m.k === 'debuff') { c.vuln += 1; c.weak += 1; log(`${e.def.name} curses you (${m.name}).`); }
  if (e.def.boss && e.phase === 1 && e.hp <= e.maxhp / 2) {
    e.phase = 2; e.str += 3; banner('THE ABBOT REMEMBERS');
    log('The Abbot’s eyes open. +3 Strength!');
    SFX.surge();
  }
  render();
}
function checkCombatEnd() {
  const c = S.combat;
  if (!c || c.over) return;
  if (c.enemies.every(e => e.dead)) {
    c.over = true;
    setTimeout(() => combatVictory(), 700);
  }
}
function combatVictory() {
  const c = S.combat;
  if (hasRelic('saltcandle')) heal(2);
  if (c.type === 'boss') { endRun(true); return; }
  let gold = c.type === 'elite' ? ri(55, 80) : ri(18, 34);
  if (hasRelic('pearl')) gold = Math.round(gold * 1.25);
  S.gold += gold;
  const relic = c.type === 'elite' ? randomRelic() : null;
  const potion = rng() < .4 ? pick(POTIONS).id : null;
  S.reward = {gold, relic, potion, choices: cardRewardChoices(hasRelic('choirbook') ? 4 : 3), taken: false};
  S.screen = 'reward';
  SFX.victory();
  render();
}
function statusChips(o, isPlayer) {
  const chips = [];
  if (o.str) chips.push(`<span class="chip good">💪 Strength ${o.str}</span>`);
  if (o.vuln) chips.push(`<span class="chip bad">💔 Vulnerable ${o.vuln}</span>`);
  if (o.weak) chips.push(`<span class="chip bad">🌀 Weak ${o.weak}</span>`);
  if (!isPlayer && o.brine) chips.push(`<span class="chip" style="border-color:#7dd87d;color:#c9ffc9">🟢 Brine ${o.brine}</span>`);
  return chips.join('');
}
function combatHTML() {
  const c = S.combat;
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const mid = (n - 1) / 2, rot = (i - mid) * 5.5, lift = Math.abs(i - mid) * 9;
    const cost = cardCost(inst);
    return cardHTML(inst, {action: 'card', idx: i, rot, lift, costOverride: cost,
      cls: (cost > c.energy ? 'unplayable ' : '') + (S.targeting === i ? 'sel' : '')});
  }).join('');
  const enemies = c.enemies.map((e, i) => `
    <div class="fighter ${e.dead ? 'dead' : ''} ${S.targeting !== null && !e.dead ? 'targetable' : ''}"
         data-enemy="${i}" data-action="enemy" data-idx="${i}">
      ${e.dead ? '' : `<div class="intent ${e.intent.k === 'buff' ? 'buff' : e.intent.k === 'def' ? 'def' : e.intent.k.includes('debuff') ? 'debuff' : ''}"
        data-tip="<b>${esc(e.intent.name)}</b>">${intentText(e)}</div>`}
      <div class="art">${enemyArt(e.def.kind, e.def.boss ? 330 : e.def.elite ? 290 : 248)}</div>
      ${e.block ? `<div class="blockbadge">🛡️${e.block}</div>` : ''}
      <div class="nameplate">${esc(e.def.name)}</div>
      <div class="hpbar"><i style="width:${Math.max(0, e.hp / e.maxhp * 100)}%"></i><span>${Math.max(0, e.hp)}/${e.maxhp}</span></div>
      <div class="statusrow">${statusChips(e)}</div>
    </div>`).join('');
  return `<div id="combat">
    <div id="arena">
      <div id="tidebar"><div class="lbl">🔔 THE TIDE · ${c.tide}/10 ${c.surges ? '· SURGES ' + c.surges : ''}</div>
        <div class="track"><i style="width:${c.tide * 10}%"></i></div></div>
      <div id="combatlog">${S.log.map(l => `<div>${esc(l)}</div>`).join('')}</div>
      <div id="banner" class="${S.banner ? 'show' : ''}">${esc(S.banner)}</div>
      <div id="hero" class="fighter">
        <div class="art">${heroArt(252)}</div>
        ${c.block ? `<div class="blockbadge">🛡️${c.block}</div>` : ''}
        <div class="nameplate">The Bell-Keeper</div>
        <div class="hpbar"><i style="width:${Math.max(0, S.hp / S.maxhp * 100)}%"></i><span>${S.hp}/${S.maxhp}</span></div>
        <div class="statusrow">${statusChips(c, true)}</div>
      </div>
      <div id="enemies">${enemies}</div>
      <div id="wave"></div>
    </div>
    <div id="combatbar">
      <div id="energy"><div><b>${c.energy}/${c.maxEnergy}</b><small>ENERGY</small></div></div>
      <div class="pile" id="drawpile" data-action="pile" data-idx="draw"><div>🂠<b>${c.draw.length}</b>Draw</div></div>
      <div class="pile" id="discardpile" data-action="pile" data-idx="discard"><div>🂡<b>${c.discard.length}</b>Discard</div></div>
      <div id="hand">${hand}</div>
      <button class="bigbtn" id="endturn" data-action="endturn">End Turn ⏭</button>
    </div>
  </div>`;
}

// ---------- reward / shop / rest / event / treasure / end ----------
function rewardHTML() {
  const r = S.reward;
  return `<div class="screen">
    <div class="ornament">✦ ✦ ✦</div>
    <h2>Victory</h2>
    <p class="flavor">The water settles. It leaves gifts: <b style="color:#ffd76b">🪙 ${r.gold} gold</b>
      ${r.relic ? `· ${r.relic.icon} <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}
      ${r.potion ? `· ${POTION[r.potion].icon} <b>${esc(POTION[r.potion].name)}</b>` : ''}</p>
    ${r.taken ? '' : `<p style="font-size:20px;letter-spacing:.2em">CHOOSE A HYMN FOR YOUR DECK</p>
    <div class="cardrow">${r.choices.map((id, i) => cardHTML({id, up: false}, {action: 'rewardcard', idx: i})).join('')}</div>`}
    <button class="bigbtn" data-action="continuemap">${r.taken ? 'Climb On ↑' : 'Skip — Climb On ↑'}</button>
  </div>`;
}
function genShop() {
  const discount = hasRelic('mooncoin') ? .8 : 1;
  const price = base => Math.round(base * discount);
  S.shop = {
    cards: cardRewardChoices(3).map(id => ({id, price: price(CARD[id].rarity === 'Rare' ? 150 : CARD[id].rarity === 'Uncommon' ? 95 : 55), sold: false})),
    relic: (() => { const pool = RELICS.filter(r => !hasRelic(r.id)); return pool.length ? {id: pick(pool).id, price: price(160), sold: false} : null; })(),
    potion: {id: pick(POTIONS).id, price: price(50), sold: false},
    removePrice: price(75), removed: false,
  };
}
function shopHTML() {
  const sh = S.shop;
  return `<div class="screen" style="justify-content:flex-start;overflow-y:auto">
    <h2>🛒 The Ferryman’s Stall</h2>
    <p class="flavor">“Coins for the crossing, hymns for the climb. No refunds from the drowned.”</p>
    <div class="shopgrid">
      ${sh.cards.map((it, i) => `<div class="shopitem">${it.sold ? '<div class="card" style="display:grid;place-items:center;font-size:22px">SOLD</div>' : cardHTML({id: it.id, up: false})}
        <div class="price">🪙 ${it.price}<button class="hudbtn" data-action="buycard" data-idx="${i}" ${it.sold || S.gold < it.price ? 'disabled' : ''}>Buy</button></div></div>`).join('')}
    </div>
    <div style="display:flex;gap:22px;flex-wrap:wrap;justify-content:center">
      ${sh.relic ? `<div class="panel" style="padding:18px 24px">${RELIC[sh.relic.id].icon} <b>${esc(RELIC[sh.relic.id].name)}</b><br>
        <span style="color:#a9c9c3">${esc(RELIC[sh.relic.id].text)}</span><br>
        <span class="price">🪙 ${sh.relic.price}</span>
        <button class="hudbtn" data-action="buyrelic" ${sh.relic.sold || S.gold < sh.relic.price ? 'disabled' : ''}>${sh.relic.sold ? 'Sold' : 'Buy'}</button></div>` : ''}
      <div class="panel" style="padding:18px 24px">${POTION[sh.potion.id].icon} <b>${esc(POTION[sh.potion.id].name)}</b><br>
        <span style="color:#a9c9c3">${esc(POTION[sh.potion.id].text)}</span><br>
        <span class="price">🪙 ${sh.potion.price}</span>
        <button class="hudbtn" data-action="buypotion" ${sh.potion.sold || S.gold < sh.potion.price ? 'disabled' : ''}>${sh.potion.sold ? 'Sold' : 'Buy'}</button></div>
      <div class="panel" style="padding:18px 24px">✂️ <b>Forget a Hymn</b><br>
        <span style="color:#a9c9c3">Remove one card from your deck.</span><br>
        <span class="price">🪙 ${sh.removePrice}</span>
        <button class="hudbtn" data-action="buyremove" ${sh.removed || S.gold < sh.removePrice ? 'disabled' : ''}>${sh.removed ? 'Done' : 'Remove'}</button></div>
    </div>
    <button class="bigbtn" data-action="continuemap">Leave the Stall ↑</button>
  </div>`;
}
function restHTML() {
  const healAmt = Math.round(S.maxhp * .3 * (hasRelic('lantern') ? 1.5 : 1));
  return `<div class="screen">
    <div style="font-size:84px;filter:drop-shadow(0 0 26px rgba(255,160,60,.8))">🔥</div>
    <h2>A Dry Alcove</h2>
    <p class="flavor">For once, the water does not reach. A brazier, a whetstone, and silence that is almost kind.</p>
    <div class="choicecol">
      <button class="choice" data-action="restheal"><b>🛌 Rest</b><small>Heal ${healAmt} HP (30% of max).</small></button>
      <button class="choice" data-action="restupgrade"><b>🔨 Re-tune a Hymn</b><small>Upgrade a card in your deck permanently.</small></button>
    </div>
  </div>`;
}
function eventHTML() {
  const ev = S.event;
  return `<div class="screen">
    <div style="font-size:84px;filter:drop-shadow(0 0 26px rgba(57,211,192,.7))">${ev.icon}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="flavor">${esc(ev.body)}</p>
    <div class="choicecol">${ev.choices.map((ch, i) =>
      `<button class="choice" data-action="eventchoice" data-idx="${i}"
        ${ch.needGold && S.gold < ch.needGold ? 'disabled style="opacity:.45"' : ''}>
        <b>${esc(ch.t)}</b><small>${esc(ch.s)}</small></button>`).join('')}</div>
  </div>`;
}
function applyEventFx(fx) {
  const notes = [];
  if (fx.hp) { if (fx.hp > 0) heal(fx.hp); else S.hp += fx.hp; notes.push(`${fx.hp > 0 ? '+' : ''}${fx.hp} HP`); }
  if (fx.maxhp) { S.maxhp += fx.maxhp; S.hp = Math.min(S.hp, S.maxhp); notes.push(`${fx.maxhp} Max HP`); }
  if (fx.fullheal) { S.hp = S.maxhp; notes.push('fully healed'); }
  if (fx.gold) { S.gold = Math.max(0, S.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.rare) { const id = pick(CARDS.filter(c => c.rarity === 'Rare')).id; S.deck.push({id, up: false}); notes.push(`gained ${CARD[id].name}`); }
  if (fx.card) { const id = cardRewardChoices(1)[0]; S.deck.push({id, up: false}); notes.push(`gained ${CARD[id].name}`); }
  if (fx.relic) { const r = randomRelic(); if (r) notes.push(`gained ${r.icon} ${r.name}`); }
  if (fx.potion) { for (let i = 0; i < fx.potion; i++) gainPotion(); notes.push('gained a potion'); }
  if (fx.upgrade) {
    const pool = S.deck.filter(c => !c.up);
    for (let i = 0; i < fx.upgrade && pool.length; i++) { const c = pick(pool); c.up = true; notes.push(`upgraded ${CARD[c.id].name}`); }
  }
  if (S.hp <= 0) { S.hp = 0; endRun(false); return; }
  if (fx.remove) {
    S.overlay = {kind: 'pickcard', title: 'Forget a Hymn', sub: 'Choose a card to remove from your deck.',
      onPick: i => { S.deck.splice(i, 1); S.overlay = null; S.screen = 'map'; render(); }};
    render(); return;
  }
  S.eventResult = notes.join(' · ') || 'The water keeps its counsel.';
  S.screen = 'eventdone'; render();
}
function treasureHTML() {
  return `<div class="screen">
    <div style="font-size:96px;filter:drop-shadow(0 0 30px rgba(232,196,118,.85))">💎</div>
    <h2>The Offering Vault</h2>
    <p class="flavor">Centuries of coins, pearls and patient gold, stacked above the waterline by hands long drowned.</p>
    <button class="bigbtn" data-action="taketreasure">Take the Offering</button>
  </div>`;
}
function endRun(won) {
  S.won = won; S.screen = 'end'; S.overlay = null;
  if (won) SFX.victory(); else SFX.death();
  render();
}
function endHTML() {
  const mins = Math.max(1, Math.round((Date.now() - S.startTime) / 60000));
  const score = S.floor * 120 + S.kills * 45 + S.surgesTotal * 30 + S.deck.length * 12 +
    (S.won ? 1500 + S.hp * 10 : 0);
  return `<div class="screen">
    <div>${bellSVG(S.won ? 240 : 170)}</div>
    <h2>${S.won ? '☀️ The Bell Rings at Dawn' : '🌊 The Water Takes Another Keeper'}</h2>
    <p class="flavor">${S.won
      ? 'The Abbot bows, and the flood — politely, almost gratefully — begins to leave. Somewhere below, forty singers close their books.'
      : 'Your hymns sink in good order. The next keeper will find them, and toll a little wiser.'}</p>
    <div class="panel" style="padding:20px 40px"><div class="statgrid">
      <span>Floors climbed</span><b>${S.floor}/15</b>
      <span>Drowned souls silenced</span><b>${S.kills}</b>
      <span>Cards in deck</span><b>${S.deck.length}</b>
      <span>Cards tolled</span><b>${S.cardsPlayed}</b>
      <span>Tide surges called</span><b>${S.surgesTotal}</b>
      <span>Relics carried</span><b>${S.relics.length}</b>
      <span>Time</span><b>${mins} min</b>
      <span>Score</span><b>${score}</b>
    </div></div>
    <div style="display:flex;gap:16px">
      <button class="bigbtn" data-action="again">🔔 New Run</button>
      <button class="ghostbtn" data-action="totitle">Title</button>
    </div>
  </div>`;
}

// ---------- potions ----------
function usePotion(i) {
  const id = S.potions[i]; if (!id) return;
  if (S.screen !== 'combat' && id !== 'heal') { log('Save it for battle.'); return; }
  S.potions[i] = null;
  const c = S.combat;
  if (id === 'heal') heal(12);
  else if (id === 'energy') c.energy += 2;
  else if (id === 'block') c.block += 14;
  else if (id === 'strength') c.str += 2;
  else if (id === 'tide') raiseTide(5);
  else if (id === 'fire') {
    const living = c.enemies.filter(e => !e.dead);
    if (living.length) { damageEnemy(pick(living), 18); SFX.hit(); }
  }
  SFX.pickup();
  render();
}

// ---------- actions ----------
document.addEventListener('click', ev => {
  const tipHost = ev.target.closest('[data-tip]');
  const el = ev.target.closest('[data-action]');
  if (ev.target.closest('[data-stop]') && el && el.dataset.action === 'closeoverlay' &&
      !ev.target.closest('button')) return;
  if (!el) return;
  const a = el.dataset.action, idx = el.dataset.idx;
  if (a === 'diff') { titleDiff = +idx; render(); }
  else if (a === 'help') { if (!S) newRun(titleSeed, titleDiff); S.overlay = {kind: 'help'}; if (S.screen !== 'title') S.screen = 'title'; render(); }
  else if (a === 'play') { newRun(titleSeed, titleDiff); S.screen = 'map'; SFX.toll(0, true); render(); }
  else if (a === 'again') { titleSeed = Math.floor(Math.random() * 89999) + 10000; newRun(titleSeed, S.diff); S.screen = 'map'; render(); }
  else if (a === 'totitle') { titleSeed = Math.floor(Math.random() * 89999) + 10000; S.screen = 'title'; render(); }
  else if (a === 'node') enterNode(+idx);
  else if (a === 'card') tryPlayCard(+idx);
  else if (a === 'enemy') {
    if (S.targeting !== null && S.combat) {
      const e = S.combat.enemies[+idx];
      if (e && !e.dead) playCard(S.targeting, e);
    }
  }
  else if (a === 'endturn') endTurn();
  else if (a === 'potion') usePotion(+idx);
  else if (a === 'mute') { SFX.setMuted(!SFX.isMuted()); render(); }
  else if (a === 'deck') { S.overlay = {kind: 'deck', title: 'Your Deck of Hymns', cards: [...S.deck].sort((x, y) => CARD[x.id].cost - CARD[y.id].cost)}; render(); }
  else if (a === 'mapview') { if (S.screen !== 'combat') { S.screen = 'map'; render(); } }
  else if (a === 'pile') {
    const c = S.combat; if (!c) return;
    S.overlay = {kind: 'pile', title: idx === 'draw' ? 'Draw Pile' : 'Discard Pile',
      cards: idx === 'draw' ? [...c.draw] : [...c.discard]};
    render();
  }
  else if (a === 'closeoverlay') { S.overlay = null; render(); }
  else if (a === 'pickcard') { const o = S.overlay; if (o && o.onPick) o.onPick(+idx); }
  else if (a === 'rewardcard') {
    S.deck.push({id: S.reward.choices[+idx], up: false});
    if (S.reward.potion) gainPotion(S.reward.potion);
    S.reward.taken = true; SFX.pickup(); render();
  }
  else if (a === 'continuemap') {
    if (S.screen === 'reward' && S.reward && !S.reward.taken && S.reward.potion) gainPotion(S.reward.potion);
    S.screen = 'map'; render();
  }
  else if (a === 'buycard') {
    const it = S.shop.cards[+idx];
    if (!it.sold && S.gold >= it.price) { S.gold -= it.price; it.sold = true; S.deck.push({id: it.id, up: false}); SFX.coin(); render(); }
  }
  else if (a === 'buyrelic') {
    const it = S.shop.relic;
    if (it && !it.sold && S.gold >= it.price) { S.gold -= it.price; it.sold = true; gainRelic(it.id); SFX.pickup(); render(); }
  }
  else if (a === 'buypotion') {
    const it = S.shop.potion;
    if (!it.sold && S.gold >= it.price && gainPotion(it.id)) { S.gold -= it.price; it.sold = true; SFX.coin(); render(); }
  }
  else if (a === 'buyremove') {
    if (!S.shop.removed && S.gold >= S.shop.removePrice) {
      S.gold -= S.shop.removePrice; S.shop.removed = true;
      S.overlay = {kind: 'pickcard', title: 'Forget a Hymn', sub: 'The ferryman pockets the page.',
        onPick: i => { S.deck.splice(i, 1); S.overlay = null; render(); }};
      render();
    }
  }
  else if (a === 'restheal') {
    heal(Math.round(S.maxhp * .3 * (hasRelic('lantern') ? 1.5 : 1)));
    SFX.pickup(); S.screen = 'map'; render();
  }
  else if (a === 'restupgrade') {
    S.overlay = {kind: 'pickcard', title: 'Re-tune a Hymn', sub: 'Choose a card to upgrade.',
      filter: inst => !inst.up,
      onPick: i => { S.deck[i].up = true; S.overlay = null; S.screen = 'map'; SFX.toll(5); render(); }};
    render();
  }
  else if (a === 'eventchoice') applyEventFx(S.event.choices[+idx].fx);
  else if (a === 'taketreasure') {
    const gold = ri(60, 110), relic = randomRelic();
    S.gold += gold; gainPotion();
    S.eventResult = `+${gold} gold${relic ? ` · ${relic.icon} ${relic.name}` : ''} · a potion`;
    S.screen = 'eventdone'; SFX.coin(); render();
  }
  else if (a === 'eventcontinue') { S.screen = 'map'; render(); }
});
document.addEventListener('keydown', ev => {
  if (!S) return;
  if (ev.key === 'Escape') { S.overlay = null; S.targeting = null; render(); return; }
  if (S.overlay) return;
  if (S.screen === 'combat') {
    if (/^[1-9]$/.test(ev.key)) {
      const i = +ev.key - 1;
      if (S.targeting !== null) {
        const e = S.combat.enemies[i];
        if (e && !e.dead) playCard(S.targeting, e);
      } else tryPlayCard(i);
    }
    else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); endTurn(); }
  }
  if (ev.key === 'm' || ev.key === 'M') { if (S.screen !== 'combat') { S.screen = 'map'; render(); } }
});
// tooltips
document.addEventListener('mouseover', ev => {
  const host = ev.target.closest('[data-tip]');
  const tip = $('#tooltip');
  if (!host) { tip.style.display = 'none'; return; }
  tip.innerHTML = host.dataset.tip;
  tip.style.display = 'block';
  const r = host.getBoundingClientRect();
  tip.style.left = Math.min(innerWidth - 320, Math.max(8, r.left)) + 'px';
  tip.style.top = (r.bottom + 10 > innerHeight - 120 ? r.top - 110 : r.bottom + 10) + 'px';
});

// ---------- staged screenshots (?shot=start|combat|map|boss&seed=7) ----------
function stageShot(kind, seed) {
  newRun(seed, 1);
  titleSeed = seed;
  if (kind === 'start') { S.screen = 'title'; render(); return; }
  // a mid-run keeper: richer deck, relics, potions
  ['clapper', 'saltcandle', 'tidechart', 'gullfeather', 'anchorheart'].forEach(id => gainRelic(id));
  S.potions = ['heal', 'tide', 'fire'];
  S.gold = 214; S.hp = 58; S.maxhp = 72;
  S.deck.push(...['stormpsalm', 'triplepeal', 'tidecall', 'echochamber', 'greatbell', 'brineblade']
    .map(id => ({id, up: id === 'stormpsalm'})));
  if (kind === 'map') {
    S.floor = 7;
    let idx = 0;
    for (let f = 1; f <= 7; f++) {
      S.visited.push({floor: f, idx, type: S.map[f - 1][idx].type});
      idx = S.map[f - 1][idx].next[0];
    }
    S.node = S.visited[S.visited.length - 1];
    S.screen = 'map'; render();
    
    return;
  }
  if (kind === 'boss') {
    S.floor = 15;
    startCombat('boss');
    const c = S.combat, boss = c.enemies[0];
    boss.hp = 168; boss.str = 2; boss.vuln = 2; boss.brine = 4; boss.block = 12;
    boss.intent = boss.def.moves[1];
    c.tide = 7; c.surges = 2; c.block = 14; c.str = 2; c.energy = 3;
    c.hand = [{id: 'greatbell', up: false}, {id: 'toll', up: true}, {id: 'tidecall', up: false},
              {id: 'ironvestment', up: false}, {id: 'leviathan', up: false}];
    log('The Abbot raises both arms. The bells answer.');
    log('You toll Tidecall. The water climbs the pillars.');
    render(); return;
  }
  // combat: mid-fight vs three drowned souls
  S.floor = 9;
  startCombat('battle');
  const c = S.combat;
  const mk = (id, hp, intentIdx, extra = {}) => {
    const def = ENEMY[id];
    return {id, def, hp, maxhp: def.hp[1], block: 0, str: 0, vuln: 0, weak: 0, brine: 0,
      intent: def.moves[intentIdx], dead: false, phase: 1, ...extra};
  };
  c.enemies = [
    mk('widow', 34, 0, {vuln: 2, brine: 3}),
    mk('gargoyle', 47, 0, {block: 10}),
    mk('siren', 41, 2, {str: 2}),
  ];
  c.tide = 6; c.surges = 1; c.block = 11; c.str = 1; c.energy = 3; c.turn = 4;
  c.hand = [{id: 'stormpsalm', up: true}, {id: 'brineblade', up: false}, {id: 'ward', up: true},
            {id: 'triplepeal', up: false}, {id: 'hymn', up: false}];
  c.draw = S.deck.slice(0, 8); c.discard = S.deck.slice(8, 13);
  log('Widow of the Ninth Pew lashes with her veil.');
  log('You toll Storm Psalm+ — the nave rings.');
  log('The Tide is rising… 6/10.');
  render();
}

// ---------- self-test (?selftest=1): engine invariants, prints PASS/FAIL ----------
function selfTest() {
  const out = [];
  const ok = (name, cond) => out.push((cond ? 'PASS ' : 'FAIL ') + name);
  ok('40 cards', CARDS.length === 40);
  ok('16 enemies (12+3 elites+boss)', ENEMIES.length === 16 &&
     ENEMIES.filter(e => e.elite).length === 3 && ENEMIES.filter(e => e.boss).length === 1);
  ok('14 relics', RELICS.length === 14);
  ok('8 events', EVENTS.length === 8);
  newRun(42, 1);
  ok('starter deck 10', S.deck.length === 10);
  ok('map 15 floors, boss on top', S.map.length === 15 && S.map[14][0].type === 'boss');
  ok('every map node reachable', S.map.slice(1).every((row, f) =>
     row.every((n, j) => S.map[f].some(c => c.next.includes(j)))));
  S.floor = 3; startCombat('battle');
  const c = S.combat;
  ok('opening hand 5, energy 3', c.hand.length === 5 && c.energy === 3);
  const tideBefore = c.tide, enemyHp = c.enemies.reduce((s, e) => s + e.hp, 0);
  c.hand = [{id: 'floodgate', up: false}]; c.energy = 3; // +6 tide, draw 2
  playCard(0, null);
  ok('tide rises by card + toll', c.tide === tideBefore + 7 || c.surges > 0);
  raiseTide(10);
  ok('surge fired and tide wrapped', c.surges >= 1 && c.tide < 10);
  ok('surge damaged enemies', c.enemies.reduce((s, e) => s + Math.max(0, e.hp), 0) < enemyHp);
  c.hand = [{id: 'lasttoll', up: true}]; c.energy = 3;
  const target = c.enemies.find(e => !e.dead);
  if (target) { const hp = target.hp; playCard(0, target); ok('attack damages target', target.hp < hp || target.dead); }
  document.body.innerHTML = '<pre id="selftest">' + out.join('\n') + '</pre>';
}

// ---------- init ----------
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (params.get('selftest')) selfTest();
else
if (shot) stageShot(shot, parseInt(params.get('seed') || '7', 10));
else { newRun(titleSeed, titleDiff); S.screen = 'title'; render(); }
