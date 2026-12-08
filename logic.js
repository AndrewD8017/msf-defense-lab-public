/* MSFDefenseLab logic — pure functions, no DOM. Works in browser (window.L) and node (module.exports). */
(function (root) {
  'use strict';
  const L = {};
  let D = null;
  L.D = () => D;

  // ------------------------------------------------------------------ labels
  const VERB = {
    attack: 'Attack', chain: 'Chain attack', bonus_attack: 'Bonus attack', repeat: 'Repeat attack', damage: 'Flat damage',
    damage_mod: 'Damage modifier', assist: 'Call assist', summon: 'Summon', revive: 'Revive', heal: 'Heal', barrier: 'Barrier',
    speedbar_fill: 'Fill Speed Bar', speedbar_reduce: 'Reduce Speed Bar', energy_gain: 'Gain/give ability energy',
    energy_reduce: 'Drain ability energy', flip: 'Flip', steal: 'Steal', spread: 'Spread', transfer: 'Transfer',
    copy: 'Copy', prolong: 'Prolong', shorten: 'Shorten duration', strip: 'Reduce stacks', clear: 'Clear', apply: 'Apply',
    gain: 'Gain', lose: 'Lose', reposition: 'Reposition', mind_control: 'Mind control', deny: 'Restrict', stat: 'Stat change'
  };
  const TRIG = {
    on_use: 'On ability use', static: 'Always on', match_start: 'Start of match/war', spawn: 'On Spawn',
    spawn_last: 'After all other On Spawn', first_turn: 'First turn', before_turn: 'Before own turn',
    until_first_turn: 'Until first turn', turn_self: 'On own turn', turn_any: 'On any turn', turn_enemy: 'On enemy turn',
    turn_ally: 'On ally turn', turn_end_self: 'End of own turn', turn_end_any: 'End of any turn', kill: 'On kill',
    death_self: 'On own death', death_ally: 'On ally death', death_enemy: 'On enemy death', death_any: 'On any death',
    crit: 'On crit', assist_counter: 'On counter/assist', ally_attacked: 'When an ally is attacked',
    attacked: 'When attacked', enemy_attacked: 'When an enemy is attacked', hp_self: 'Own health threshold',
    hp_ally: 'Ally health threshold', hp_enemy: 'Enemy health threshold', revive: 'On revive', dodge: 'On dodge',
    block: 'On block', ally_ability: 'When ally uses ability', enemy_ability: 'When enemy uses ability',
    forced_attack: 'When forced to attack ally', iso_attack: 'On ISO-8 attack', bleed_tick: 'On Bleed damage',
    first_use: 'First use of ability', before_attack: 'Before attack', enemy_gains: 'When enemy gains effect',
    ally_gains: 'When ally gains effect', summoned: 'On summon'
  };
  const TGT = {
    self: 'self', 'self+allies': 'self + all allies', allies_all: 'all allies', allies_trait: 'trait allies',
    ally_named: 'named ally', ally_pick: 'picked ally', ally_random: 'random ally', allies_adjacent: 'adjacent allies',
    enemy_all: 'all enemies', enemy_adjacent: 'adjacent enemies', enemy_pick: 'picked enemy', enemy_random: 'random enemy',
    enemy_attacker: 'the attacker', enemy_primary: 'primary target', enemy_any: 'enemy', summon: 'summon', all_chars: 'all characters'
  };
  const PROP = {
    unavoidable: 'Unavoidable', unblockable: 'Cannot be blocked', no_counter: 'Cannot be countered', undodgeable: 'Cannot be dodged',
    unresistable: 'Cannot be resisted', cannot_miss: 'Cannot miss', no_revive: 'Kills cannot be revived',
    ignore_deathproof: 'Ignores Deathproof', ignore_taunt: 'Ignores Taunt/Stealth', ignore_hp_passives: 'Ignores health-trigger passives',
    ignore_defense: 'Ignores defenses', piercing: 'Piercing', drain: 'Drain', extra_focus: 'Extra Focus',
    chain_break_counter: 'Counter breaks chain', chain_break_dodge: 'Dodge breaks chain', once_per_match: 'Once per match',
    once_per_war: 'Once per war', always_crit: 'Always/never crit', smart_target: 'Smart targeting',
    bypass_heal_block: 'Bypasses Heal Block', maxhp_damage: 'Max-health damage'
  };
  const COND = {
    threshold: 'Needs N trait allies/enemies', count_generic: 'Needs N allies/enemies', per: 'Scales per ally/enemy',
    if_ally: 'Needs a specific ally', self_state: 'Needs own effect', hp_state: 'Needs own health level',
    target_state: 'Needs target effect', target_trait: 'Vs trait target', chance: 'Chance-based', else_branch: 'Otherwise/instead branch'
  };
  const SIDE = { self: 'self', ally: 'allies', enemy: 'enemies', all: 'everyone' };
  L.labels = { VERB, TRIG, TGT, PROP, COND };
  const eff = e => e === '*positive' ? 'positive effects' : e === '*negative' ? 'negative effects' : e;
  L.eff = eff;

  L.tagLabel = function (t) {
    const p = t.split(':');
    switch (p[0]) {
      case 'act': return p[2] ? (p[2] === 'pos2neg' ? 'Flip enemy positives → negatives' : 'Flip own negatives → positives') : (VERB[p[1]] || p[1]);
      case 'fx': return `${VERB[p[1]] || p[1]} ${eff(p[2])}`;
      case 'fxs': return `${VERB[p[1]] || p[1]} ${eff(p[2])} → ${SIDE[p[3]] || p[3]}`;
      case 'tgt': return `${VERB[p[1]] || p[1]} → ${TGT[p[2]] || p[2]}`;
      case 'trig': return p[1] === 'on_effect' ? `On ${p[2]}` : (TRIG[p[1]] || p[1]);
      case 'prop': return PROP[p[1]] || p[1];
      case 'cond': return p[2] ? `${COND[p[1]] || p[1]}: ${p.slice(2).join(':')}` : (COND[p[1]] || p[1]);
      case 'stat': return `${p[2] === '+' ? '+' : '−'} ${p[1]} (${SIDE[p[3]] || p[3]})`;
      case 'deny': return `${SIDE[p[1]] || p[1]} can't get ${p.slice(2).join(':').replace('speedbar_reduce', 'Speed Bar reduced').replace('speedbar_fill', 'Speed Bar filled').replace('speed_change', 'Speed changed').replace('maxhp_change', 'Max Health changed')}`;
      case 'ref': return `${p[3] === 'req' ? 'Requires' : p[3] === 'per' ? 'Scales with' : p[3] === 'trig' ? 'Triggered by' : p[3] === 'vs' ? 'Vs' : 'Targets'} ${p[2]} trait`;
      case 'slot': return `[${p[1]}] ${L.tagLabel(p.slice(2).join(':'))}`;
      case 'vs': return `${p[1] === 'stat' ? 'Stat bonus' : 'Damage bonus'} with/vs ${eff(p.slice(2).join(':'))}`;
      case 'trait': return (D && D.traits[p[1]] ? D.traits[p[1]].n : p[1]);
      default: return t;
    }
  };
  L.tagGroup = function (t) {
    const k = t.split(':')[0];
    return ({ act: 'Functions', fx: 'Effects', fxs: 'Effects by side', tgt: 'Targets', trig: 'Triggers', prop: 'Attack properties',
      cond: 'Conditions', vs: 'Conditions', stat: 'Stat auras', deny: 'Restrictions', ref: 'Trait links', slot: 'By ability slot', trait: 'Traits' })[k] || 'Other';
  };
  L.GROUPS = ['Functions', 'Effects', 'Effects by side', 'Targets', 'Triggers', 'Conditions', 'Attack properties', 'Stat auras', 'Restrictions', 'Trait links', 'By ability slot'];

  // ------------------------------------------------------------------ init
  L.init = function (data) {
    D = data;
    D.byId = {}; D.chars.forEach(c => { D.byId[c.id] = c; c.trs = new Set([...(c.tr || []), ...(c.itr || [])]); });
    D.npById = {}; (D.nonplayable || []).forEach(n => { D.npById[n.id] = n; });
    D.ab = {}; D.abilities.forEach(a => { (D.ab[a.c] = D.ab[a.c] || []).push(a); });
    const ord = { basic: 0, special: 1, ultimate: 2, passive: 3 };
    Object.values(D.ab).forEach(l => l.sort((a, b) => (a.k === b.k ? 0 : a.k === 'standard' ? -1 : 1) || ord[a.s] - ord[b.s]));
    D.traitByName = {};
    Object.entries(D.traits).forEach(([id, t]) => { D.traitByName[t.n.toUpperCase()] = id; });
    D.tagIx = {}; D.tags.forEach((t, i) => { D.tagIx[t] = i; });
    // tag counts per lens
    D.tagCount = { max: new Array(D.tags.length).fill(0), own: new Array(D.tags.length).fill(0) };
    D.chars.forEach(c => {
      // v59: My roster reads every kit in full ("as owned"); tset.have keeps what your ability ranks actually unlock,
      // so the functions you don't have yet can be shown in red (L.missTags)
      c.tset = { max: new Set(c.tg || []), own: new Set(c.tg || []), have: new Set(c.owned ? (c.tgo || []) : []) };
      (c.tg || []).forEach(i => { D.tagCount.max[i]++; if (c.owned) D.tagCount.own[i]++; });
    });
    return D;
  };

  L.traitIdOf = function (name) {
    let n = String(name || '').trim().toUpperCase().replace(/^NON-/, '');
    if (D.traitByName[n]) return D.traitByName[n];
    if (n === 'VILLIAN') n = 'VILLAIN';
    if (n === 'UNCANNY') n = 'UNCANNY X-MEN';
    for (const suf of ['ES', 'S']) if (n.endsWith(suf) && D.traitByName[n.slice(0, -suf.length)]) return D.traitByName[n.slice(0, -suf.length)];
    if (D.traitByName[n + '.']) return D.traitByName[n + '.'];
    return null;
  };

  L.hasTrait = (id, tid) => { const c = D.byId[id]; if (c) return c.trs.has(tid); const n = D.npById[id]; return !!(n && (n.tr || []).includes(tid)); };
  L.name = id => (D.byId[id] && D.byId[id].n) || (D.npById[id] && D.npById[id].n) || id;
  L.text = i => D.texts[i];

  // ------------------------------------------------------------------ lens
  // lens: 'max' (every kit at max rank) | 'own' (roster ranks; locked abilities removed; unowned chars have nothing)
  const abCache = new Map();
  L.abilities = function (cid, lens, opts) {
    const empowered = !!(opts && opts.empowered);
    const ck = cid + '|' + lens + '|' + empowered;
    if (abCache.has(ck)) return abCache.get(ck);
    const all = D.ab[cid] || [];
    const res = all.filter(a => empowered ? true : a.k === 'standard').map(a => {
      if (lens === 'own') {
        // v59: the full kit is used for every calculation; lines your ranks don't unlock yet carry miss:true
        const c = D.byId[cid], owned = !!(c && c.owned);
        const mk = owned ? markMiss(a) : { steps: a.S, n: 0 };
        return { a, steps: mk.steps, locked: false, ownLocked: owned && a.or == null, rank: a.mr, ownRank: owned ? a.or : null, nMiss: mk.n,
          text: D.texts[a.x], ownText: owned && a.or != null ? D.texts[a.ox != null ? a.ox : a.x] : null };
      }
      return { a, steps: a.S, locked: false, rank: a.mr, text: D.texts[a.x] };
    });
    abCache.set(ck, res);
    return res;
  };
  // max-rank steps your ranks don't have: whole ability when locked, else steps whose functions (tags) the rank-in-use
  // steps don't produce (text-only lines: matched by text with the numbers removed)
  const missCache = new WeakMap();
  function markMiss(a) {
    if (missCache.has(a)) return missCache.get(a);
    let out;
    if (a.or == null) out = { steps: a.S.map(st => Object.assign({}, st, { miss: true, missWhy: 'locked' })), n: a.S.length };
    else if (!a.oS || a.or >= a.mr) out = { steps: a.S, n: 0 };
    else {
      const have = new Set(); const norm = t => String(t || '').replace(/[0-9.,]+%?/g, '#').toLowerCase();
      const haveTxt = new Set(a.oS.map(st => norm(st.t)));
      a.oS.forEach(st => L.stepTags(st, a.s).forEach(t => have.add(t)));
      let n = 0;
      const steps = a.S.map(st => { const tg = [...L.stepTags(st, a.s)].filter(t => !/^slot:/.test(t)); const mt = tg.filter(t => !have.has(t));
        const miss = tg.length ? mt.length > 0 : !haveTxt.has(norm(st.t));
        if (!miss) return st; n++; return Object.assign({}, st, { miss: true, missWhy: 'rank', missTags: mt }); });
      out = { steps, n };
    }
    missCache.set(a, out); return out;
  }
  L.charTags = (c, lens) => c.tset[lens === 'own' ? 'own' : 'max'];
  // v59: functions in the full kit that this (owned) character's ability ranks don't unlock yet — tag indices
  L.missTags = c => { if (!c || !c.owned) return []; return (c.tg || []).filter(i => !c.tset.have.has(i)); };
  L.hasTag = (c, i) => !!(c && c.tset.have.has(i));
  L.stat = (c, k) => (c.ro && c.ro.st && c.ro.st[k] != null) ? c.ro.st[k] : null;

  // ------------------------------------------------------------------ condition evaluation
  function splitNames(s) {
    return String(s).split(/\s*,\s*(?:or\s+|and\s+)?|\s+or\s+|\s+and\s+/).map(x => x.trim()).filter(Boolean);
  }
  // count teammates (excluding owner) that match a trait list (OR); negation = lacking all
  function countAllies(team, owner, tids, neg) {
    let n = 0;
    team.forEach(id => {
      if (!id || id === owner) return;
      const has = tids.some(t => L.hasTrait(id, t));
      if (neg ? !has : has) n++;
    });
    return n;
  }
  L.countAllies = countAllies;

  /** Evaluate one parsed step for a defense team.
   * returns {st:'active'|'dormant'|'enemy'|'off', why:[], per:[]} */
  const OFF_MODES = new Set(['WAR', 'WAR OFFENSE', 'OFFENSE']);
  L.offActive = step => step.sc === 'all' || step.sc.split(',').some(m => OFF_MODES.has(m));
  L.evalStep = function (step, owner, team, enemies, mode) {
    const r = { st: 'active', why: [], per: [], state: [] };
    const on = mode === 'off' ? L.offActive(step) : !!step.def;
    if (!on) { r.st = 'off'; r.why.push(`Not active on war ${mode === 'off' ? 'offense' : 'defense'} (` + step.sc + ')'); return r; }
    const foes = (enemies || []).filter(Boolean);
    let idle = false;
    const enemyHas = tids => foes.filter(id => tids.some(t => L.hasTrait(id, t))).length;
    let enemyDep = false;
    const co = step.co || [];
    const refs = step.rf || [];
    co.forEach(c => {
      const [k, rest] = [c.split(':')[0], c.slice(c.indexOf(':') + 1)];
      if (k === 'threshold') {
        const [nStr, names, side] = rest.split('|');
        const need = +nStr;
        if (/enem/.test(side)) {
          if (foes.length) {
            const tids = splitNames(names.replace(/^non-/i, '')).map(L.traitIdOf).filter(Boolean);
            const have = /^non-/i.test(names) ? foes.length - enemyHas(tids) : enemyHas(tids);
            if (have < need) { idle = true; r.why.push(`Attacker has ${have}/${need} ${names}`); } else r.per.push(`${names} enemies ${have}/${need} ✓`);
          } else { enemyDep = true; r.why.push(`Needs ${need} ${names} enemies`); }
          return;
        }
        const neg = /^non-/i.test(names);
        const tids = splitNames(names.replace(/^non-/i, '')).map(L.traitIdOf).filter(Boolean);
        if (!tids.length) { r.state.push(`Needs ${need} ${names} allies (unresolved)`); return; }
        const have = countAllies(team, owner, tids, neg);
        if (have < need) { r.st = 'dormant'; r.why.push(`Needs ${need} ${names} allies — has ${have}`); }
        else r.per.push(`${names} allies ${have}/${need} ✓`);
      } else if (k === 'count_generic') {
        if (/enem/.test(rest)) { enemyDep = true; r.why.push('Depends on enemy count'); }
      } else if (k === 'per') {
        const [names, unit] = rest.split('|');
        if (/enem/i.test(unit)) { enemyDep = true; r.per.push(`Scales per ${names} enemy`); return; }
        if (/all(y|ies)/i.test(unit)) {
          const neg = /^non-/i.test(names);
          const tids = splitNames(names.replace(/^non-/i, '').replace(/^(?:non-summoned|non-minion)\s+/i, '')).map(L.traitIdOf).filter(Boolean);
          if (tids.length) r.per.push(`×${countAllies(team, owner, tids, neg)} (${names} allies)`);
          else r.per.push(`×${team.filter(x => x && x !== owner).length} (allies)`);
        } else r.state.push(`Scales per ${names}${unit ? ' ' + unit : ''}`);
      } else if (k === 'self_state') r.state.push('While self has ' + rest);
      else if (k === 'hp_state') r.state.push('Health ' + rest.replace('|', ' ') + '%');
      else if (k === 'target_state') { r.state.push('Target has ' + rest); }
      else if (k === 'target_trait') {
        const tids = splitNames(rest.replace(/^non-/i, '')).map(L.traitIdOf).filter(Boolean);
        if (foes.length && tids.length) { const h = enemyHas(tids); if (/^non-/i.test(rest) ? h >= foes.length : !h) { idle = true; r.why.push('Attacker has no ' + rest); } else r.per.push('Vs ' + rest + ' ✓'); }
        else { enemyDep = true; r.why.push('Vs ' + rest + ' target'); }
      }
      else if (k === 'chance') r.state.push(rest + '% chance');
      else if (k === 'else_branch') r.state.push('Otherwise/instead branch');
    });
    // named-ally / single-trait requirements from references (role req, not already covered by a threshold)
    const thresholdNames = co.filter(c => c.startsWith('threshold:')).map(c => c.split('|')[1].toUpperCase());
    refs.forEach(f => {
      if (f.role !== 'req') return;
      if (f.rel === 'enemy') {
        const nm = f.k === 'char' ? L.name(f.id) : (D.traits[f.id] || {}).n;
        if (foes.length) {
          const h = f.k === 'char' ? (foes.includes(f.id) ? 1 : 0) : enemyHas([f.id]);
          const okE = f.neg ? h < foes.length : h > 0;
          if (!okE) { idle = true; r.why.push(`Attacker has no ${f.neg ? 'non-' : ''}${nm}`); } else r.per.push(`${nm} enemy ✓`);
        } else { enemyDep = true; r.why.push(`Needs ${nm} enemy`); }
        return;
      }
      if (f.rel !== 'ally') return;
      if (f.k === 'char') {
        if (!team.includes(f.id)) { r.st = 'dormant'; r.why.push(`Needs ${L.name(f.id)} as ally`); }
        else r.per.push(`${L.name(f.id)} ✓`);
      } else {
        const tn = (D.traits[f.id] || {}).n || f.id;
        if (thresholdNames.some(n => n.includes(tn.toUpperCase()))) return;
        const have = countAllies(team, owner, [f.id], !!f.neg);
        if (have < 1) { r.st = 'dormant'; r.why.push(`Needs a ${f.neg ? 'non-' : ''}${tn} ally`); }
        else r.per.push(`${tn} ally ✓`);
      }
    });
    // enemy-side triggers / per-enemy refs
    refs.forEach(f => { if (f.rel === 'enemy' && f.role !== 'req' && !foes.length) enemyDep = true; });
    if (r.st === 'active' && idle) r.st = 'idle';
    else if (r.st === 'active' && enemyDep) r.st = 'enemy';
    return r;
  };

  // ------------------------------------------------------------------ team lines
  const tlCache = new Map();
  L.teamLines = function (team, lens, enemies, mode) {
    const key = team.join(',') + '|' + lens + '|' + (enemies || []).join(',') + '|' + (mode || '');
    const hit = tlCache.get(key); if (hit) return hit;
    const out = L._teamLines(team, lens, enemies, mode);
    if (tlCache.size > 3000) tlCache.clear();
    tlCache.set(key, out); return out;
  };
  L._teamLines = function (team, lens, enemies, mode) {
    const out = [];
    team.forEach((id, slot) => {
      if (!id) return;
      L.abilities(id, lens).forEach(({ a, steps, locked, rank }) => {
        if (locked) { out.push({ id, slot, a, locked: true, ev: { st: 'off', why: ['Locked in your roster'] } }); return; }
        steps.forEach((s, i) => out.push({ id, slot, a, i, s, rank, ev: L.evalStep(s, id, team, enemies, mode) }));
      });
    });
    return out;
  };
  L.summary = function (lines) {
    const n = { active: 0, dormant: 0, enemy: 0, off: 0, idle: 0 };
    lines.forEach(l => { n[l.ev.st]++; });
    return n;
  };

  // ------------------------------------------------------------------ helpers over actions
  const sideOf = t => t.startsWith('enemy') ? 'enemy' : t === 'self' ? 'self' : t === 'all_chars' ? 'all' : 'ally';
  L.sideOf = sideOf;
  L.liveActions = function (lines) {
    const acts = [];
    lines.forEach(l => {
      if (!l.s || l.ev.st === 'off' || l.ev.st === 'dormant' || l.ev.st === 'idle') return;
      (l.s.a || []).forEach(x => { if (!x.neg) acts.push({ id: l.id, l, x, sides: new Set((x.tg || []).map(sideOf)) }); });
    });
    return acts;
  };

  // which teammates does an ally-targeted action reach?
  L.recipients = function (act, team) {
    const { id, l, x } = act; const out = new Set();
    (x.tg || []).forEach(t => {
      if (t === 'self' || t === 'self+allies') out.add(id);
      if (t === 'allies_all' || t === 'self+allies' || t === 'ally_pick' || t === 'ally_random' || t === 'allies_adjacent') team.forEach(m => { if (m && m !== id) out.add(m); });
      if (t === 'allies_trait') {
        const trs = (l.s.rf || []).filter(f => f.k === 'trait' && f.rel === 'ally' && f.role === 'tgt');
        team.forEach(m => { if (m && m !== id && trs.some(f => f.neg ? !L.hasTrait(m, f.id) : L.hasTrait(m, f.id))) out.add(m); });
      }
      if (t === 'ally_named') {
        (l.s.rf || []).filter(f => f.k === 'char').forEach(f => { if (team.includes(f.id) && f.id !== id) out.add(f.id); });
      }
    });
    return out;
  };

  // ------------------------------------------------------------------ interaction map
  L.interactions = function (team, lens) {
    const lines = L.teamLines(team, lens);
    const acts = L.liveActions(lines);
    const links = [];
    const add = (from, to, kind, label, ref) => { if (from && to) links.push({ from, to, kind, label, ref }); };
    const members = team.filter(Boolean);
    // a) buffs/auras/heals reaching teammates
    acts.forEach(A => {
      const v = A.x.v;
      if (!['apply', 'gain', 'stat', 'heal', 'barrier', 'speedbar_fill', 'energy_gain', 'revive', 'prolong', 'clear', 'flip', 'shorten', 'assist', 'transfer'].includes(v)) return;
      if (v === 'clear' && !(A.x.e || []).some(e => e === '*negative' || (D.effects[e] === 'debuff'))) return;
      if ((v === 'apply' || v === 'gain' || v === 'prolong') && (A.x.e || []).length && (A.x.e || []).every(e => D.effects[e] === 'debuff')) return;
      L.recipients(A, team).forEach(to => {
        if (to === A.id) return;
        let lab = VERB[v] || v;
        if (A.x.e && A.x.e.length) lab += ' ' + A.x.e.map(eff).join(', ');
        if (A.x.stat) lab += ` ${A.x.sign < 0 ? '−' : '+'}${A.x.pct || ''}% ${A.x.stat}`;
        const spec = (A.x.tg || []).some(t => t === 'allies_trait' || t === 'ally_named');
        links.push({ from: A.id, to, kind: v === 'stat' ? 'aura' : 'support', label: lab, ref: A.l, spec });
      });
    });
    // b) unlocks: X's presence satisfies Y's threshold / named requirement
    lines.forEach(l => {
      if (!l.s || !l.s.def) return;
      (l.s.rf || []).forEach(f => {
        if (f.rel !== 'ally' || (f.role !== 'req' && f.role !== 'per')) return;
        members.forEach(m => {
          if (m === l.id) return;
          const hit = f.k === 'char' ? m === f.id : (f.neg ? !L.hasTrait(m, f.id) : L.hasTrait(m, f.id));
          if (hit) add(m, l.id, f.role === 'req' ? 'unlock' : 'scale', `${f.role === 'req' ? 'counts for' : 'scales'} ${f.k === 'char' ? L.name(f.id) : (D.traits[f.id] || {}).n}`, l);
        });
      });
    });
    // c) setups: A puts effect E on enemies, B wants targets with E / reacts to E
    const enemyApplied = {};
    acts.forEach(A => {
      if (!['apply', 'spread', 'transfer', 'flip'].includes(A.x.v) || !A.sides.has('enemy')) return;
      (A.x.e || []).forEach(e => { (enemyApplied[e] = enemyApplied[e] || new Set()).add(A.id); });
      if (A.x.v === 'flip' && A.x.dir === 'pos2neg') (enemyApplied['*negative'] = enemyApplied['*negative'] || new Set()).add(A.id);
    });
    lines.forEach(l => {
      if (!l.s || l.ev.st === 'off') return;
      (l.s.co || []).forEach(c => {
        if (!c.startsWith('target_state:')) return;
        const e = c.split(':')[1];
        (enemyApplied[e] || new Set()).forEach(src => { if (src !== l.id) add(src, l.id, 'setup', `sets up ${e}`, l); });
      });
    });
    // d) feeds: A gives E to allies, B has a self-state need for E
    const allyGiven = {};
    acts.forEach(A => {
      if (!['apply', 'gain', 'prolong'].includes(A.x.v)) return;
      L.recipients(A, team).forEach(to => (A.x.e || []).forEach(e => { ((allyGiven[to] = allyGiven[to] || {})[e] = allyGiven[to][e] || new Set()).add(A.id); }));
    });
    lines.forEach(l => {
      if (!l.s || l.ev.st === 'off') return;
      (l.s.co || []).forEach(c => {
        if (!c.startsWith('self_state:')) return;
        const e = c.split(':')[1];
        ((allyGiven[l.id] || {})[e] || new Set()).forEach(src => { if (src !== l.id) add(src, l.id, 'feed', `feeds ${e}`, l); });
      });
    });
    // e) conflicts: A denies E for allies/self, B grants E to someone A's deny covers
    acts.forEach(A => {
      if (A.x.v !== 'deny') return;
      const denied = new Set(A.x.e || []);
      if (!denied.size) return;
      const covered = L.recipients(A, team);
      acts.forEach(B => {
        if (!['apply', 'gain'].includes(B.x.v)) return;
        const hits = (B.x.e || []).filter(e => denied.has(e));
        if (!hits.length) return;
        const reach = L.recipients(B, team);
        const blocked = [...reach].filter(m => covered.has(m));
        if (blocked.length) add(A.id, B.id, 'conflict', `blocks ${hits.join(', ')} on ${blocked.map(L.name).join(', ')}`, A.l);
      });
    });
    // de-duplicate (from,to,kind,label)
    const seen = new Set();
    return links.filter(k => { const key = [k.from, k.to, k.kind, k.label].join('|'); if (seen.has(key)) return false; seen.add(key); return true; });
  };

  // ------------------------------------------------------------------ sequence
  const PHASES = [
    ['Match start', ['match_start']],
    ['On Spawn', ['spawn']],
    ['After all spawns', ['spawn_last']],
    ['Until first turn', ['until_first_turn']],
    ['First turns', ['first_turn', 'before_turn']],
    ['Every own turn', ['turn_self', 'turn_end_self']],
    ['Every turn', ['turn_any', 'turn_end_any', 'turn_ally']],
    ['Enemy turns', ['turn_enemy', 'enemy_ability']],
    ['When attacked', ['attacked', 'ally_attacked', 'enemy_attacked', 'assist_counter', 'dodge', 'block']],
    ['Health thresholds', ['hp_self', 'hp_ally', 'hp_enemy']],
    ['Deaths & kills', ['death_self', 'death_ally', 'death_enemy', 'death_any', 'kill', 'revive']],
    ['Crits & misc', ['crit', 'forced_attack', 'iso_attack', 'bleed_tick', 'ally_ability', 'enemy_gains', 'ally_gains', 'summoned', 'first_use', 'before_attack']]
  ];
  L.PHASES = PHASES;
  L.sequence = function (team, lens) {
    const lines = L.teamLines(team, lens).filter(l => l.s && l.ev.st !== 'off');
    const phases = PHASES.map(([name, trig]) => ({ name, items: lines.filter(l => l.s.tr.some(t => trig.includes(t.split(':')[0]))) }));
    // turn order: speed + spawn fills (self + received)
    const fill = {}; team.forEach(m => { if (m) fill[m] = 0; });
    L.liveActions(lines).forEach(A => {
      if (A.x.v !== 'speedbar_fill' || !A.l.s.tr.some(t => t === 'spawn' || t === 'spawn_last' || t === 'match_start')) return;
      L.recipients(A, team).forEach(m => { fill[m] = (fill[m] || 0) + (A.x.pct || 0); });
    });
    const order = team.filter(Boolean).map(id => {
      const sp = L.stat(D.byId[id] || {}, 'speed');
      return { id, speed: sp, fill: fill[id] || 0, eff: sp == null ? null : sp * (1 + Math.min(100, fill[id] || 0) / 100) };
    }).sort((a, b) => (b.eff || 0) - (a.eff || 0));
    return { phases, order };
  };

  // ------------------------------------------------------------------ coverage
  const has = (x, v, effs, side) => x.v === v && (!effs || (x.e || []).some(e => effs.includes(e))) && (!side || (x.tg || []).some(t => side.includes(sideOf(t))));
  L.CAPS = [
    ['Taunt', x => has(x, 'gain', ['Taunt']) || has(x, 'apply', ['Taunt'], ['self', 'ally'])],
    ['Stealth', x => has(x, 'gain', ['Stealth']) || has(x, 'apply', ['Stealth'], ['self', 'ally'])],
    ['Heal', x => x.v === 'heal'],
    ['Barrier', x => x.v === 'barrier'],
    ['Revive', x => x.v === 'revive' || has(x, 'apply', ['Revive Once'], ['self', 'ally']) || has(x, 'gain', ['Revive Once'])],
    ['Deathproof', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).includes('Deathproof')],
    ['Cleanse allies', x => (x.v === 'clear' || x.v === 'transfer') && (x.e || []).some(e => e === '*negative' || D.effects[e] === 'debuff') && (x.tg || []).some(t => sideOf(t) !== 'enemy')],
    ['Flip own negatives', x => x.v === 'flip' && x.dir === 'neg2pos'],
    ['Strip enemy buffs', x => (x.v === 'clear' || x.v === 'steal' || x.v === 'copy') && (x.e || []).some(e => e === '*positive' || D.effects[e] === 'buff') && (x.tg || []).some(t => sideOf(t) === 'enemy')],
    ['Flip enemy buffs', x => x.v === 'flip' && x.dir === 'pos2neg'],
    ['Immunity', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).includes('Immunity')],
    ['Safeguard', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).includes('Safeguard')],
    ['Defense Up', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).includes('Defense Up')],
    ['Deflect / Evade', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).some(e => /Deflect|Evade/.test(e))],
    ['Counter', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).includes('Counter') || (x.v === 'stat' && x.stat === 'Counter Chance')],
    ['Assist', x => x.v === 'assist' || (x.e || []).includes('Assist Now')],
    ['Speed Bar fill (team)', x => x.v === 'speedbar_fill'],
    ['Speed Bar control (enemy)', x => x.v === 'speedbar_reduce'],
    ['Speed Up', x => (x.v === 'apply' || x.v === 'gain') && (x.e || []).includes('Speed Up')],
    ['Slow', x => has(x, 'apply', ['Slow'], ['enemy'])],
    ['Energy gain', x => x.v === 'energy_gain'],
    ['Energy drain', x => x.v === 'energy_reduce'],
    ['Ability Block', x => has(x, 'apply', ['Ability Block'], ['enemy'])],
    ['Stun', x => has(x, 'apply', ['Stun'], ['enemy'])],
    ['Heal Block', x => has(x, 'apply', ['Heal Block'], ['enemy'])],
    ['Trauma', x => has(x, 'apply', ['Trauma'], ['enemy'])],
    ['Bleed', x => has(x, 'apply', ['Bleed'], ['enemy'])],
    ['Offense Down', x => has(x, 'apply', ['Offense Down'], ['enemy'])],
    ['Defense Down / Vulnerable', x => has(x, 'apply', ['Defense Down', 'Vulnerable', 'Exposed'], ['enemy'])],
    ['Disrupted / Blind', x => has(x, 'apply', ['Disrupted', 'Blind'], ['enemy'])],
    ['Enemy restrictions', x => x.v === 'deny' && (x.tg || []).some(t => sideOf(t) === 'enemy')],
    ['Own protections (can\'t gain …)', x => x.v === 'deny' && (x.tg || []).some(t => sideOf(t) !== 'enemy')],
    ['Damage reduction aura', x => x.v === 'stat' && /Damage Reduction|Armor|Resistance|Max Health/.test(x.stat || '') && x.sign > 0],
    ['Enemy stat debuffs', x => x.v === 'stat' && x.sign < 0 && (x.tg || []).some(t => sideOf(t) === 'enemy')],
    ['AoE attacks', x => (x.v === 'attack' || x.v === 'chain') && (x.tg || []).some(t => t === 'enemy_all' || t === 'enemy_adjacent')],
    ['Mind control', x => x.v === 'mind_control'],
    ['Summons', x => x.v === 'summon'],
  ];
  // tags whose meaning satisfies a coverage role (for "find characters for this role")
  L.capTags = function (name) {
    const cap = L.CAPS.find(c => c[0] === name); if (!cap) return [];
    const rep = { self: 'self', ally: 'allies_all', enemy: 'enemy_all', all: 'all_chars' };
    const out = [];
    D.tags.forEach((t, i) => {
      const p = t.split(':'); let x = null;
      if (p[0] === 'fxs') x = { v: p[1], e: [p[2]], tg: [rep[p[3]] || p[3]], dir: p[1] === 'flip' ? (p[2] === '*positive' ? 'pos2neg' : 'neg2pos') : undefined };
      else if (p[0] === 'tgt') x = { v: p[1], tg: [p[2]] };
      else if (p[0] === 'act' && p.length === 2) x = { v: p[1], tg: [] };
      else if (p[0] === 'act' && p[1] === 'flip') x = { v: 'flip', dir: p[2] };
      else if (p[0] === 'stat') x = { v: 'stat', stat: p[1], sign: p[2] === '+' ? 1 : -1, tg: [rep[p[3]] || p[3]] };
      else if (p[0] === 'deny') x = { v: 'deny', e: [p.slice(2).join(':')], tg: [rep[p[1]] || p[1]] };
      if (!x) return;
      try { if (cap[1](x)) out.push(i); } catch (e) { /* ignore */ }
    });
    // prefer the most specific tags: drop act:* if fxs tags exist
    let spec = out.filter(i => !/^act:/.test(D.tags[i]));
    if (spec.some(i => !/^tgt:/.test(D.tags[i]))) spec = spec.filter(i => !/^tgt:/.test(D.tags[i]) || /^tgt:(attack|chain)/.test(D.tags[i]));
    return spec.length ? spec : out;
  };
  L.coverage = function (team, lens) {
    const acts = L.liveActions(L.teamLines(team, lens));
    return L.CAPS.map(([name, fn]) => {
      const who = new Set();
      acts.forEach(A => { try { if (fn(A.x)) who.add(A.id); } catch (e) { /* ignore */ } });
      return { name, who: [...who] };
    });
  };

  // ------------------------------------------------------------------ team score + missing piece
  // v34 link weights (one place): unlock / setup / feed / scale per link, targeted buff per source action (+¼ per extra
  // recipient), conflict per conflict. Generic all-ally buffs stay fixed (½ in team score, 0.3 per pair). Defaults = the
  // calibrated team score; custom weights (L.linkW) only feed the Interactions views (Best of pool, matrix, pairs,
  // Next pick / Auto-fill in Interactions mode) so the Team score itself never changes.
  L.LINK_W = { unlock: 4, scale: 2, setup: 3, feed: 3, buff: 2, conflict: -8 };
  L.LINK_W_DEF = Object.freeze(Object.assign({}, L.LINK_W));
  L.LINK_KINDS = [['unlock', 'Unlocks', 'turns on a dormant line'], ['setup', 'Sets up', 'applies what a line needs'], ['feed', 'Feeds', 'gives resources a line uses'],
    ['scale', 'Scales', 'more of a trait = more effect'], ['buff', 'Targeted buff', 'buffs aimed at a trait / ally'], ['conflict', 'Conflict', 'kits work against each other']];
  L.LINK_W_MAX = 10;
  // v72: kit score that counts as ×1 in war strength (was 220 before lines counted by impact; the median team moved 171 → 223)
  L.KIT_REF = 287;
  L.linkW = function (o) {
    const W = Object.assign({}, L.LINK_W_DEF);
    if (o && typeof o === 'object') L.LINK_KINDS.forEach(([k]) => { const v = Number(o[k]); if (o[k] === '' || o[k] == null || !isFinite(v)) return;
      W[k] = k === 'conflict' ? Math.max(-2 * L.LINK_W_MAX, Math.min(0, v)) : Math.max(0, Math.min(L.LINK_W_MAX, v)); });
    return W;
  };
  L.linkWCustom = o => { const W = L.linkW(o); return L.LINK_KINDS.some(([k]) => W[k] !== L.LINK_W_DEF[k]); };
  // v43 search-as-you-type matcher: every typed word must start a word of the label (best), else appear inside it.
  // -> score (lower = better) or -1. "sil sur" → Silver Surfer, "gamma" → Gamma, "mh" never matches mid-word noise.
  L.sMatch = (q, label) => {
    const lab = String(label || '').toLowerCase(), SEP = /[\s\-–(),.:/'’+→·]+/, toks = String(q || '').toLowerCase().split(SEP).filter(Boolean);
    if (!toks.length) return -1;
    const words = lab.split(SEP).filter(Boolean);
    let sc = 0;
    for (const t of toks) {
      const wi = words.findIndex(w => w.startsWith(t));
      if (wi === 0) sc += 0; else if (wi > 0) sc += 1 + wi * 0.1; else if (lab.includes(t)) sc += 4; else return -1;
    }
    return sc + lab.length / 200;
  };
  // v43 suggestion list for a query over [{lab, ...}] items: best matches first, ties by shorter label
  L.suggestRank = (q, items, k) => items.map(x => ({ x, s: L.sMatch(q, x.lab) })).filter(o => o.s >= 0)
    .sort((a, b) => a.s - b.s || a.x.lab.localeCompare(b.x.lab)).slice(0, k || 8).map(o => o.x);
  // v58 roster factor — your roster's builds enter every score at "your roster ranks":
  // f = (members' average power ÷ your war-ready core)^0.5, kept between 0.25 and 1.35. War-ready core = the median power
  // of your 150 strongest characters (war fields up to ~150 per side). Power is the game's own build number: level, gear,
  // stars, diamonds, ISO-8 and ability levels all raise it, so it carries the roster's stats into the score. Empty slots
  // don't count; unowned members count as 0 power. At 20% less power than the core a team keeps ~89% of its kit score,
  // at half ~71%; a team 50% stronger gets ~122%.
  L.ROSTER = { on: true, exp: 0.5, lo: 0.25, hi: 1.35, core: 150 };
  let RREF = null, RREF_D = null;
  L.rosterRef = () => { if (RREF != null && RREF_D === D) return RREF; RREF_D = D; const p = D.chars.filter(c => c.ro).map(c => c.ro.pow || 0).sort((a, b) => b - a).slice(0, L.ROSTER.core);
    RREF = p.length ? p[Math.floor(p.length / 2)] : 0; return RREF; };
  L.charPow = id => ((D.byId[id] || {}).ro || {}).pow || 0;
  L.rosterFactor = team => {
    const ids = (team || []).filter(Boolean), ref = L.rosterRef();
    if (!ids.length || !ref) return { f: 1, pow: 0, mean: 0, ref, n: ids.length };
    const pow = ids.reduce((t, id) => t + L.charPow(id), 0), mean = pow / ids.length;
    const f = Math.max(L.ROSTER.lo, Math.min(L.ROSTER.hi, Math.pow(mean / ref, L.ROSTER.exp)));
    const weakest = ids.slice().sort((a, b) => L.charPow(a) - L.charPow(b))[0];
    return { f: Math.round(f * 1000) / 1000, pow, mean, ref, n: ids.length, weakest };
  };
  // v58 build completeness of one character (for display + upgrade advice): gear (tier + slots), ability levels vs T4,
  // stars + diamonds, ISO-8 class level, level — each 0..1, plus what is still open
  L.buildOf = id => {
    const c = D.byId[id]; if (!c || !c.ro) return null; const ro = c.ro;
    const gear = Math.min(1, ((ro.gear || 1) - 1 + (ro.gear >= 21 ? 0 : (ro.gs || 0) / 6)) / 20);
    const ab = ro.ab || {}; const abl = Math.min(1, ((ab.basic || 0) + (ab.special || 0) + (ab.ultimate || 0) + (ab.passive || 0)) / 26);
    const stars = Math.min(1, ((ro.ys || 0) + (ro.rs || 0) + (ro.dia || 0)) / 19);
    const CI = { green: 0, blue: 5, purple: 10, orange: 15 }; const isoRaw = ro.iso ? (CI[ro.isoc] || 0) + (ro.isol || 0) : 0; const iso = Math.min(1, isoRaw / 18);
    const lvl = Math.min(1, (ro.lvl || 0) / 110);
    const open = [];
    if (ro.gear < 21) open.push('gear ' + ro.gear + (ro.gs ? ` (${ro.gs}/6)` : '') + ' → 21');
    const capT4 = { basic: 7, special: 7, ultimate: 7, passive: 5 }; const low = Object.keys(capT4).filter(k => (ab[k] || 0) < capT4[k]);
    if (low.length) open.push('abilities ' + [ab.basic, ab.special, ab.ultimate, ab.passive].map(x => x || 0).join('/') + ' → 7/7/7/5');
    if ((ro.rs || 0) < 7) open.push((ro.rs || 0) + ' red stars → 7'); else if ((ro.dia || 0) < 5) open.push((ro.dia || 0) + ' diamonds → 5');
    if (isoRaw < 18) open.push('ISO ' + (ro.iso ? (ro.isoc || '') + ' ' + (ro.isol || '') : 'none') + ' → orange 3');
    if ((ro.lvl || 0) < 110) open.push('level ' + ro.lvl + ' → 110');
    const pct = Math.round(100 * (0.3 * gear + 0.25 * abl + 0.15 * stars + 0.15 * iso + 0.15 * lvl));
    return { pct, gear, abl, stars, iso, lvl, open, pow: ro.pow || 0 };
  };
  // v58 what to build next: for each of your teams (5 known members, kit score at your roster ranks), how much the score
  // would rise if one member were brought up to your war-ready core power (members already at or above it gain nothing).
  // -> [{id, gain (sum over its best 3 teams), best, teams:[{i, label, gain}], pow, ref, build}] best first
  // opts.minFrac (default 0.4): only characters already at 40%+ of the core power ("finish these" — the cheap wins);
  // whole teams that are mostly unbuilt are L.teamsToBuild's job
  L.buildNext = (teams, lens, k, opts) => {
    lens = lens || 'own'; const ref = L.rosterRef(); const by = {}; const minP = ((opts && opts.minFrac != null) ? opts.minFrac : 0.4) * ref;
    (teams || []).forEach((t, i) => { const ids = (t.team || t).filter(Boolean); if (ids.length < 5 || !ids.every(id => D.byId[id])) return;
      const sc = L.teamScore(ids, lens); if (sc.kitRaw <= 0) return; const f0 = sc.f;
      ids.forEach(id => { const p = L.charPow(id); if (p >= ref || p < minP) return;
        const pow = sc.rf.pow - p + ref, mean = pow / ids.length;
        const f1 = Math.max(L.ROSTER.lo, Math.min(L.ROSTER.hi, Math.pow(mean / ref, L.ROSTER.exp)));
        const g = sc.kitRaw * (f1 - f0); if (g < 0.5) return;
        (by[id] = by[id] || []).push({ i, label: t.label || null, gain: Math.round(g), team: ids }); }); });
    return Object.entries(by).map(([id, ts]) => { ts.sort((a, b) => b.gain - a.gain);
      return { id, gain: ts.slice(0, 3).reduce((s, x) => s + x.gain, 0), best: ts[0].gain, teams: ts, pow: L.charPow(id), ref, build: L.buildOf(id) }; })
      .sort((a, b) => b.gain - a.gain || b.teams.length - a.teams.length).slice(0, k || 20);
  };
  // v58 teams with a strong kit that are held back by power: gain if every member were at the core power (f → 1).
  // -> [{i, team, label, kit, f, score, pow, gain, unbuilt:[ids below 40% of core]}] biggest gain first
  L.teamsToBuild = (teams, lens, k) => { const ref = L.rosterRef(); const out = [];
    (teams || []).forEach((t, i) => { const ids = (t.team || t).filter(Boolean); if (ids.length < 5 || !ids.every(id => D.byId[id])) return;
      const sc = L.teamScore(ids, lens || 'own'); if (sc.f >= 1 || sc.kitRaw <= 0) return;
      out.push({ i, team: ids, label: t.label || null, kit: sc.kit, f: sc.f, score: sc.score, pow: sc.rf.pow, gain: Math.round(sc.kitRaw * (1 - sc.f)), unbuilt: ids.filter(id => L.charPow(id) < 0.4 * ref) }); });
    return out.sort((a, b) => b.gain - a.gain).slice(0, k || 10); };
  L.teamScore = function (team, lens, opts) {
    const lines = L.teamLines(team, lens);
    const s = L.summary(lines);
    const links = L.interactions(team, lens);
    const cov = L.coverage(team, lens);
    // conflicts: one per (blocker, blocked member) pair; a kit blocking its own grants is its design, not a team conflict
    const cpairs = {}; links.filter(k => k.kind === 'conflict' && k.from !== k.to).forEach(k => { const key = k.from + '|' + k.to;
      // v72: a character that only restricts itself ("this character cannot gain Defense Up") costs a teammate's buff one
      // recipient — half a conflict; a restriction on the whole team is a full one
      const selfOnly = !!(k.ref && k.ref.s && (k.ref.s.a || []).filter(x => x.v === 'deny').every(x => (x.tg || []).every(t => t === 'self')));
      cpairs[key] = Math.max(cpairs[key] || 0, selfOnly ? 0.5 : 1); });
    const conflicts = Object.keys(cpairs).length, conflictW = Object.values(cpairs).reduce((t, v) => t + v, 0);
    const covered = cov.filter(c => c.who.length).length;
    const W = opts && opts.w ? L.linkW(opts.w) : L.LINK_W_DEF;
    // support/aura links count once per source action (plus a little per extra recipient); generic all-ally buffs count less
    // v72: each link also weighs by the size of what it moves (L.linkMag: 1 = typical; a team-wide Revive Once or a big
    // unlocked passive counts more than +10% Health)
    const grp = {}; let linkPts = 0;
    links.forEach(k => {
      if (k.kind === 'conflict') return; const m = L.linkMag(k, team, lens);
      if (k.kind in W && k.kind !== 'buff') { linkPts += W[k.kind] * m; return; }
      const key = k.from + '|' + k.label; const g = grp[key] || (grp[key] = { n: 0, spec: k.spec, m: 0 }); g.n++; g.m += m;
    });
    Object.values(grp).forEach(g => { linkPts += (g.spec ? W.buff * (1 + 0.25 * (g.n - 1)) : 0.5) * g.m / g.n; });
    // cohesion: members sharing team traits (the axis most kits key off)
    const cnt = {}; team.filter(Boolean).forEach(id => (D.byId[id] ? D.byId[id].tr : []).forEach(t => { if ((D.traits[t] || {}).cat === 'Traits') cnt[t] = (cnt[t] || 0) + 1; }));
    const cohesion = Object.values(cnt).reduce((t, n) => t + Math.max(0, n - 1), 0);
    // v72: working lines count by their impact (L.teamImpact: what they do × reach × how often × how reliably), not one each
    const I = L.teamImpact(team, lens);
    const parts = { lines: L.IMP.k * I.total, links: linkPts, roles: 2 * covered, cohesion: 1.5 * cohesion, dormant: -1.5 * s.dormant, conflicts: W.conflict * conflictW };
    const kit = parts.lines + parts.links + parts.roles + parts.cohesion + parts.dormant + parts.conflicts;
    // v58: at your roster ranks the kit score is scaled by how built the members are (L.rosterFactor); max kits = kit only
    const rf = lens === 'own' && L.ROSTER.on && !(opts && opts.kitOnly) ? L.rosterFactor(team) : null;
    const f = rf ? rf.f : 1;
    const r1 = v => Math.round(v * 10) / 10;
    const imp = { total: r1(I.total), open: r1(I.open), passive: r1(I.passive), ally: r1(I.ally), foe: r1(I.foe), self: r1(I.self) };
    return { score: Math.round(kit * f), kit: Math.round(kit), kitRaw: kit, f, rf, s, links: links.length, conflicts, covered, capTotal: cov.length, cohesion, parts, imp };
  };
  L.missingPiece = function (team, lens, opts) {
    const slots = team.slice(); const free = slots.indexOf(null) >= 0 ? slots.indexOf(null) : slots.findIndex(x => !x);
    if (free < 0) return [];
    const used = new Set((opts && opts.exclude) || []); team.forEach(x => x && used.add(x));
    const syn = !!(opts && opts.rank === 'synergy' && team.some(Boolean)); // v34: rank by interactions (first pick of an empty team still by score)
    const so = syn && opts.w ? { w: opts.w } : undefined;
    const base = L.teamScore(team, lens, so), baseSyn = syn ? L.synergyVal(base) : 0;
    const baseLines = L.teamLines(team, lens);
    const baseDormant = baseLines.filter(l => l.ev.st === 'dormant').length;
    const baseCov = new Set(L.coverage(team, lens).filter(c => c.who.length).map(c => c.name));
    // dormant threshold lines on current members: which traits would move them closer
    const wants = [];
    baseLines.forEach(l => {
      if (!l.s || l.ev.st !== 'dormant') return;
      (l.s.co || []).forEach(c => {
        if (!c.startsWith('threshold:')) return;
        const [, names, side] = c.slice(10).split('|').length === 3 ? [null, ...c.slice(10).split('|').slice(1)] : [];
        if (!names || /enem/.test(side)) return;
        const tids = splitNames(names.replace(/^non-/i, '')).map(L.traitIdOf).filter(Boolean);
        if (tids.length) wants.push({ owner: l.id, tids });
      });
      (l.s.rf || []).forEach(f => { if (f.role === 'req' && f.rel === 'ally' && f.k === 'char') wants.push({ owner: l.id, char: f.id }); });
    });
    const teamTraits = {};
    team.filter(Boolean).forEach(id => (D.byId[id] ? D.byId[id].tr : []).forEach(t => { const tt = D.traits[t]; if (tt && tt.cat === 'Traits' && tt.m.length <= 20) teamTraits[t] = (teamTraits[t] || 0) + 1; }));
    const only = opts && opts.only; // v72: Team → picks can be narrowed by the Roster filters
    const pool = D.chars.filter(c => !used.has(c.id) && (lens !== 'own' || c.owned) && (!only || only.has(c.id)));
    const res = pool.map(c => {
      const t2 = slots.slice(); t2[free] = c.id;
      const sc = L.teamScore(t2, lens, so);
      const lines2 = L.teamLines(t2, lens).filter(l => l.id !== c.id);
      const unlocked = baseDormant - lines2.filter(l => l.ev.st === 'dormant').length;
      const progress = wants.filter(w => w.char ? w.char === c.id : w.tids.some(t => L.hasTrait(c.id, t))).length;
      let bias = 0;
      if (opts && opts.traitTeam) (c.tr || []).forEach(t => { if (teamTraits[t]) bias += 4 * teamTraits[t]; });
      const syd = syn ? Math.round(10 * (L.synergyVal(sc) - baseSyn)) / 10 : null;
      return { id: c.id, gain: syn ? Math.round(10 * (syd + 2 * progress)) / 10 : Math.round(sc.score - base.score + 2 * progress + bias), syn: syd, dScore: Math.round(sc.score - base.score), bias, unlocked, progress, score: sc.score, conflicts: sc.conflicts, covered: sc.covered, t2 };
    });
    res.sort((a, b) => b.gain - a.gain || (syn ? b.dScore - a.dScore : 0) || b.unlocked - a.unlocked);
    res.rank = syn ? 'synergy' : 'score';
    // reasons for the top of the list only (cheap enough)
    res.slice(0, (opts && opts.explain) || 40).forEach(r => {
      const links = L.interactions(r.t2, lens).filter(k => k.from === r.id || k.to === r.id);
      r.linksOut = links.filter(k => k.from === r.id && k.kind !== 'conflict').length;
      r.linksIn = links.filter(k => k.to === r.id && k.kind !== 'conflict').length;
      r.conflictWith = [...new Set(links.filter(k => k.kind === 'conflict' && k.from !== k.to).map(k => k.from === r.id ? k.to : k.from))];
      r.newRoles = L.coverage(r.t2, lens).filter(c => c.who.includes(r.id) && !baseCov.has(c.name)).map(c => c.name);
      const kinds = {}; links.forEach(k => { kinds[k.kind] = (kinds[k.kind] || 0) + 1; }); r.kinds = kinds;
    });
    res.forEach(r => { delete r.t2; });
    return res;
  };

  // ------------------------------------------------------------------ matchup (defense vs a specific attacker)
  L.matchup = function (def, att, lens) {
    const dLines = L.teamLines(def, lens, att);
    const aLines = L.teamLines(att, 'max', def, 'off');
    const resolved = dLines.filter(l => l.s && l.s.def && (l.ev.st === 'active' || l.ev.st === 'idle') && (l.s.co || []).concat((l.s.rf || []).map(f => f.rel)).some(x => /enem/.test(String(x)) || String(x).startsWith('target_trait')));
    const dActs = L.liveActions(dLines), aActs = L.liveActions(aLines);
    // effects each side relies on for itself (gain/apply to self/allies)
    const relies = acts => { const m = {}; acts.forEach(A => { if (!['apply', 'gain'].includes(A.x.v)) return; if (![...A.sides].some(x => x !== 'enemy')) return; (A.x.e || []).forEach(e => { (m[e] = m[e] || new Set()).add(A.id); }); }); return m; };
    const dRely = relies(dActs), aRely = relies(aActs);
    const hits = (acts, rely, who) => {
      const out = [];
      acts.forEach(A => {
        if (A.x.v !== 'deny' || !A.sides.has('enemy')) return;
        const affected = new Set(); const what = [];
        (A.x.e || []).forEach(e => { if (rely[e]) { rely[e].forEach(x => affected.add(x)); what.push(e); } });
        (A.x.what || []).forEach(w => what.push(w));
        const label = [...(A.x.e || []).map(eff), ...(A.x.what || []).map(w => ({ speedbar_reduce: 'Speed Bar reduction', speedbar_fill: 'Speed Bar fill', speed_change: 'Speed changes', heal: 'healing', revive: 'revives', maxhp_change: 'Max Health changes' })[w] || w)].join(', ');
        if (!label) return;
        out.push({ by: A.id, label, relied: what.filter(w => rely[w]), affected: [...affected], line: A.l });
      });
      return out;
    };
    const capsOf = (team, lines) => { const acts = L.liveActions(lines); return L.CAPS.map(([n, fn]) => ({ name: n, who: [...new Set(acts.filter(A => { try { return fn(A.x); } catch (e) { return false; } }).map(A => A.id))] })); };
    const aCaps = capsOf(att, aLines), dCaps = capsOf(def, dLines);
    // attacker answers to defensive pillars
    const answers = [
      ['Strip enemy buffs', 'Defense relies on buffs', () => Object.keys(dRely).filter(e => D.effects[e] === 'buff').length],
      ['Flip enemy buffs', 'Defense relies on buffs', () => Object.keys(dRely).filter(e => D.effects[e] === 'buff').length],
      ['Heal Block', 'Defense heals', () => dCaps.find(c => c.name === 'Heal').who.length],
      ['Ability Block', 'Defense uses abilities', () => 1],
      ['Speed Bar control (enemy)', 'Defense wants to act first', () => 1],
      ['Enemy restrictions', 'Restrictions on defenders', () => 1],
    ].map(([cap, why, w]) => ({ cap, why, who: (aCaps.find(c => c.name === cap) || { who: [] }).who, weight: w() })).filter(x => x.who.length && x.weight);
    const aDen = hits(aActs, dRely);
    // per defender: restrictions that hit them, attacker tools aimed at what they rely on, their idle lines
    const reliesOn = id => { const s = new Set(); Object.entries(dRely).forEach(([e, set]) => { if (set.has(id)) s.add(e); }); return s; };
    const threats = def.filter(Boolean).map(id => {
      const mine = reliesOn(id); const items = [];
      aDen.forEach(x => { if (x.affected.includes(id)) items.push(`${L.name(x.by)} stops ${x.label}`); });
      const buffs = [...mine].filter(e => D.effects[e] === 'buff');
      if (buffs.length) {
        const strip = aCaps.find(c => c.name === 'Strip enemy buffs').who, flip = aCaps.find(c => c.name === 'Flip enemy buffs').who;
        if (strip.length) items.push(`${strip.map(L.name).join(', ')} strip ${buffs.slice(0, 3).join(', ')}`);
        if (flip.length) items.push(`${flip.map(L.name).join(', ')} flip ${buffs.slice(0, 3).join(', ')}`);
      }
      const healer = dLines.some(l => l.id === id && l.s && (l.s.a || []).some(x => x.v === 'heal'));
      const hb = aCaps.find(c => c.name === 'Heal Block').who; if (healer && hb.length) items.push(`${hb.map(L.name).join(', ')} Heal Block`);
      const idleN = resolved.filter(l => l.id === id && l.ev.st === 'idle').length; if (idleN) items.push(`${idleN} line${idleN > 1 ? 's' : ''} idle vs this attacker`);
      return { id, items };
    });
    return { def, att, resolved, attackerDenies: aDen, defenseDenies: hits(dActs, aRely), aCaps, dCaps, answers, threats,
      sum: { def: L.summary(dLines), att: L.summary(aLines) } };
  };

  // characters that would satisfy a dormant line's team requirement
  L.unlockers = function (step, owner, team, lens, limit) {
    const need = []; const out = new Set();
    (step.co || []).forEach(c => {
      if (!c.startsWith('threshold:')) return;
      const [, names, side] = c.slice(10).split('|').length === 3 ? [null, ...c.slice(10).split('|').slice(1)] : [];
      if (!names || /enem/.test(side) || /^non-/i.test(names)) return;
      need.push(splitNames(names).map(L.traitIdOf).filter(Boolean));
    });
    (step.rf || []).forEach(f => { if (f.role === 'req' && f.rel === 'ally') need.push(f.k === 'char' ? ['@' + f.id] : [f.id]); });
    need.forEach(tids => {
      tids.forEach(t => {
        if (t[0] === '@') { if (!team.includes(t.slice(1))) out.add(t.slice(1)); return; }
        D.chars.filter(c => c.trs.has(t) && !team.includes(c.id) && c.id !== owner && (lens !== 'own' || c.owned))
          .sort((a, b) => ((b.ro && b.ro.pow) || 0) - ((a.ro && a.ro.pow) || 0)).slice(0, limit || 6).forEach(c => out.add(c.id));
      });
    });
    return [...out].slice(0, limit || 6);
  };

  // ------------------------------------------------------------------ one-line team summary
  L.teamWhy = function (team, lens, opts) {
    const skip = opts && opts.skip; const nTop = (opts && opts.n) || 3;
    const nMem = new Set(team.filter(Boolean)).size;
    const links = L.interactions(team, lens).filter(k => k.kind !== 'conflict' && !(skip && (k.kind === 'unlock' || k.kind === 'scale') && k.label.endsWith(' ' + skip)));
    const W = { unlock: 4, setup: 3, feed: 3, scale: 2 };
    const g = {};
    links.forEach(k => { const w = W[k.kind] || (k.spec ? 2 : 0); if (!w) return; const key = k.from + '|' + k.label; (g[key] = g[key] || { from: k.from, label: k.label, to: new Set(), w: 0 }); g[key].to.add(k.to); g[key].w += w; });
    const seenFrom = new Set();
    const top = Object.values(g).sort((a, b) => b.w - a.w).filter(x => !seenFrom.has(x.from) && seenFrom.add(x.from)).slice(0, nTop).map(x => `${L.name(x.from)} ${x.label} → ${x.to.size >= 3 && x.to.size === nMem - 1 ? 'whole team' : [...x.to].map(L.name).join(', ')}`);
    const gaps = L.coverage(team, lens).filter(c => !c.who.length).map(c => c.name);
    const KEY = ['Taunt', 'Heal', 'Cleanse allies', 'Revive', 'Strip enemy buffs', 'Speed Bar control (enemy)', 'Ability Block', 'Immunity', 'Safeguard', 'Deathproof'];
    return { top, gaps: gaps.filter(n => KEY.includes(n)).slice(0, 4) };
  };

  // ------------------------------------------------------------------ best partners for one character
  L.partners = function (cid, lens, opts) {
    const W = { unlock: 4, scale: 2, setup: 3, feed: 3, conflict: -8 };
    const pool = D.chars.filter(c => c.id !== cid && (lens !== 'own' || c.owned));
    const out = pool.map(c => {
      const links = L.interactions([cid, c.id, null, null, null], lens).filter(k => k.from !== k.to);
      let pts = 0; const labels = [];
      links.forEach(k => { const w = W[k.kind] != null ? W[k.kind] : (k.spec ? 2 : 0.3); pts += w; if (W[k.kind] != null || k.spec) labels.push((k.from === cid ? '→ ' : '← ') + k.label); });
      return { id: c.id, pts: Math.round(pts * 10) / 10, give: links.filter(k => k.from === cid && k.kind !== 'conflict').length, get: links.filter(k => k.to === cid && k.kind !== 'conflict').length, conflict: links.some(k => k.kind === 'conflict'), labels: [...new Set(labels)].slice(0, 4) };
    }).filter(r => r.pts !== 0);
    out.sort((a, b) => b.pts - a.pts);
    return out.slice(0, (opts && opts.top) || 20);
  };
  // v24: verdict = weighted kit features, calibrated (build/calibrate.js) against 1,124 community-rated matchups
  // (counters.json pairs built at max kits). Old weights ordered matchups like the lists 60% of the time, these 66%.
  // Biggest signals: attacker restrictions that hit what you rely on, your restrictions that hit them, and the
  // attacker's team synergy (shared team traits). "Lines that turn on vs this attacker" showed no signal (weight 0).
  L.VERDICT_W_OLD = { ans: 2, den: 3, idle: 1, on: 1, dd: 3, coh: 0, dorm: 0 };
  L.VERDICT_W = { ans: 2, den: 3, idle: 0.5, on: 0, dd: 3, coh: 3, dorm: 0.5 };
  L.VERDICT_CUT = [22, 28];
  L.VERDICT_CUT_OLD = [4, 10];
  L.VERDICT_FIT = { pairs: 1124, agreeOld: 60, agreeNew: 66 };
  // shared team traits inside a lineup: sum over team traits of (members with it - 1), as in teamScore cohesion
  L.cohesion = team => { const cnt = {}; (team || []).filter(Boolean).forEach(id => (D.byId[id] ? D.byId[id].tr : []).forEach(t => { if ((D.traits[t] || {}).cat === 'Traits') cnt[t] = (cnt[t] || 0) + 1; }));
    return Object.values(cnt).reduce((t, n) => t + Math.max(0, n - 1), 0); };
  L.verdictFeatures = function (m) {
    const idle = m.resolved.filter(l => l.ev.st === 'idle').length;
    return { answers: m.answers.length, denies: m.attackerDenies.filter(x => x.affected.length).length, idle, on: m.resolved.length - idle,
      defDenies: m.defenseDenies.filter(x => x.affected.length).length, coh: L.cohesion(m.att), dorm: (m.sum && m.sum.def && m.sum.def.dormant) || 0 };
  };
  const VPARTS = [['ans', 'answers', 1, 'Attacker answers'], ['den', 'denies', 1, 'Attacker restrictions hit you'], ['coh', 'coh', 1, 'Attacker team synergy'],
    ['dorm', 'dorm', 1, 'Your dormant lines'], ['idle', 'idle', 1, 'Your lines idle vs them'], ['on', 'on', -1, 'Your lines on vs them'], ['dd', 'defDenies', -1, 'Your restrictions hit them']];
  L.verdictParts = (f, W) => { W = W || L.VERDICT_W; return VPARTS.map(([w, k, sg, label]) => ({ label, n: f[k] || 0, v: Math.round(sg * (W[w] || 0) * (f[k] || 0) * 10) / 10 })).filter(p => p.v !== 0); };
  L.verdictRisk = (f, W) => (L.verdictParts(f, W)).reduce((t, p) => t + p.v, 0);
  L.verdictLabel = (risk, cut) => { cut = cut || L.VERDICT_CUT; return risk >= cut[1] ? 'Risky' : risk >= cut[0] ? 'Contested' : 'Holds up'; };
  // the label a community punch rating implies for the defense: ▲▲▲ Risky, ▲/▲▲ Contested (power decides), ⊜/▼ Holds up
  L.ratingLabel = r => r >= 3 ? 'Risky' : r >= 1 ? 'Contested' : 'Holds up';
  L.verdict = function (m) {
    const why = [];
    m.answers.forEach(a => { why.push(`${a.cap} (${a.who.map(L.name).join(', ')})`); });
    m.attackerDenies.forEach(x => { if (x.affected.length) why.push(`${L.name(x.by)} stops ${x.label} on ${x.affected.map(L.name).join(', ')}`); });
    const f = L.verdictFeatures(m), parts = L.verdictParts(f); const risk = Math.round(parts.reduce((t, p) => t + p.v, 0) * 10) / 10;
    return { risk, label: L.verdictLabel(risk), why, f, parts };
  };
  // ------------------------------------------------------------------ v38 season read (room rules + War Tech defense mods)
  // Current Alliance War season rules (official, MSF_REFERENCE §2) applied to one defense vs one attacker. It does NOT
  // change the calibrated verdict (fitted without season effects); it lists what the season adds for/against the defense.
  L.SEASON = { name: 'Savage Showdown', ch: 'Chapter 3', from: '2026-11-08' };
  L.SEASON_ROOMS = [
    ['', 'Any room'], ['cargo', 'Cargo Bay'], ['hangar', 'Hangar'], ['security', 'Security'], ['bridge', 'Bridge'], ['engineering', 'Engineering'],
    ['reactor', 'Reactor'], ['armory', 'Armory'], ['medbay', 'Medbay'], ['barracks', 'Barracks']];
  L.SEASON_TECH = [['mt', 'Momentum Theft', 'T4'], ['fs', 'Final Surge', 'T6'], ['og', 'Opening Gambit', 'T7']];
  L.seasonRead = function (def, att, lens, opts) {
    opts = Object.assign({ rules: true, room: '', mt: true, fs: true, og: true }, opts || {});
    const dIds = [...new Set((def || []).filter(id => id && D.byId[id]))], aIds = [...new Set((att || []).filter(id => id && D.byId[id]))];
    const items = []; if (!dIds.length || !aIds.length) return { items, lean: 0, good: 0, bad: 0 };
    // v42: opts._acts = {dActs, aActs} from an earlier call on the same pairing (L.roomFit reads 9 rooms per pairing)
    const PA = opts._acts || { dActs: L.liveActions(L.teamLines(def, lens, att)), aActs: L.liveActions(L.teamLines(att, 'max', def, 'off')) };
    const { dActs, aActs } = PA;
    const SP = ['spawn', 'spawn_last', 'match_start'];
    const onSpawn = A => ((A.l.s && A.l.s.tr) || []).some(t => SP.includes(t));
    const who = (acts, fn) => [...new Set(acts.filter(A => { try { return fn(A.x, A); } catch (e) { return false; } }).map(A => A.id))];
    const eff = (x, effs) => (x.e || []).some(e => effs.includes(e));
    const toE = A => A.sides.has('enemy'), toUs = A => A.sides.has('self') || A.sides.has('ally');
    const giveBuff = (acts, effs) => who(acts, (x, A) => (x.v === 'gain' || (x.v === 'apply' && toUs(A))) && eff(x, effs));
    const capWho = (acts, cap) => { const f = (L.CAPS.find(c => c[0] === cap) || [])[1]; return f ? who(acts, f) : []; };
    const names = ids => ids.map(L.name).join(', ');
    const vb = (ids, pl) => ids.length === 1 ? pl.replace(/^(\w+)/, w => w === 'can' ? w : w + 's') : pl;  // 'Toad strips' / 'Blob, Toad strip'
    const trWho = (ids, t) => ids.filter(id => L.hasTrait(id, t));
    const add = (grp, name, tone, text, ids) => items.push({ grp, name, tone, text, who: ids || [] });
    const aStrip = capWho(aActs, 'Strip enemy buffs'), aFlip = capWho(aActs, 'Flip enemy buffs');
    const aCleanseSpawn = who(aActs.filter(onSpawn), (x, A) => (x.v === 'clear' && toUs(A) && eff(x, ['*negative', ...Object.keys(D.effects).filter(e => D.effects[e] === 'debuff')])) || ((x.v === 'gain' || x.v === 'apply') && eff(x, ['Immunity'])));
    const aFlipOwn = capWho(aActs, 'Flip own negatives');
    if (opts.rules) {
      const buffed = dIds.filter(id => L.hasTrait(id, 'IronRaider') || L.hasTrait(id, 'Eternal'));
      if (buffed.length) add('rule', 'Global defense', 1, `+20% primary stats for defending Iron Raider / Eternal: ${names(buffed)}`, buffed);
      const dW = trWho(dIds, 'WestCoastAvenger'), aW = trWho(aIds, 'WestCoastAvenger');
      if (dW.length) add('rule', 'West Coast Avengers', 1, `${names(dW)} ${vb(dW, 'flip')} Offense Down to Offense Up on their turn`, dW);
      if (aW.length) {
        const od = who(dActs, (x, A) => x.v === 'apply' && toE(A) && eff(x, ['Offense Down', 'Minor Offense Down']));
        add('rule', 'West Coast Avengers', -1, `${aW.length > 1 ? 'Attackers ' : 'Attacker '}${names(aW)} ${vb(aW, 'flip')} Offense Down to Offense Up on their turn${od.length ? ` — Offense Down from ${names(od)} turns into a buff on them` : ''}`, aW);
      }
      if (aIds.includes('SabretoothBreaker')) {
        const men = aIds.filter(id => id !== 'SabretoothBreaker' && L.hasTrait(id, 'Menace'));
        if (men.length >= 3) {
          add('rule', 'Sabretooth (Breaker) + Menace', -1, 'Menace attackers gain Revive Once', ['SabretoothBreaker', ...men]);
          if (dIds.includes('BlueMarvel')) add('rule', 'Sabretooth (Breaker) + Menace', -1, 'Blue Marvel gains 2 Exhausted when he uses his Ultimate (then can\'t reduce negatives or deal Max-Health damage)', ['BlueMarvel']);
          if (dIds.includes('Xavier')) add('rule', 'Sabretooth (Breaker) + Menace', -1, 'Professor Xavier gains 2 Exhausted on his Special and can\'t Mind Control', ['Xavier']);
        } else add('rule', 'Sabretooth (Breaker) + Menace', 0, `Off: needs 3 Menace allies with him (has ${men.length})`, ['SabretoothBreaker']);
      }
    }
    const room = opts.room;
    if (room === 'cargo') {
      const ou = giveBuff(dActs, ['Offense Up', 'Minor Offense Up']);
      add('room', 'Cargo Bay', ou.length ? 1 : 0, ou.length ? `+10% Barrier each turn while they have Offense Up: ${names(ou)}` : 'No defender gains Offense Up — no effect (Barracks or Offense Up kits switch it on)', ou);
      const cs = [...new Set([...aStrip, ...aFlip])];  // v42: the Barrier stops once Offense Up is stripped or flipped
      if (ou.length && cs.length) add('room', 'Cargo Bay', -1, `${names(cs)} can strip or flip the Offense Up that powers it`, cs);
    } else if (room === 'hangar') {
      const br = who(dActs, (x, A) => x.v === 'barrier' && toUs(A));
      add('room', 'Hangar', br.length ? 1 : 0, br.length ? `+15% Max Barrier — more room for Barrier from ${names(br)}` : '+15% Max Barrier — no Barrier in this defense, little effect', br);
    } else if (room === 'security') {
      add('room', 'Security', 1, 'Attackers spawn with Defense Down (+50% damage taken, −50% Resistance)', []);
      if (aCleanseSpawn.length) add('room', 'Security', -1, `Cleared or blocked on spawn by ${names(aCleanseSpawn)}`, aCleanseSpawn);
    } else if (room === 'bridge') {
      add('room', 'Bridge', 1, 'Defenders spawn with 10 random positive effects', []);
      if (aFlip.length) add('room', 'Bridge', -1, `${names(aFlip)} ${vb(aFlip, 'flip buffs')} — 10 buffs become 10 debuffs`, aFlip);
      if (aStrip.length) add('room', 'Bridge', -1, `${names(aStrip)} ${vb(aStrip, 'strip the buffs')}`, aStrip);
    } else if (room === 'engineering') {
      add('room', 'Engineering', 1, 'Defenders spawn with Defense Up', []);
      if (aFlip.length) add('room', 'Engineering', -1, `${names(aFlip)} ${vb(aFlip, 'flip Defense Up into Defense Down')}`, aFlip);
      if (aStrip.length) add('room', 'Engineering', -1, `${names(aStrip)} ${vb(aStrip, 'strip Defense Up')}`, aStrip);
    } else if (room === 'reactor') {
      add('room', 'Reactor', 1, 'Attackers spawn with Bleed', []);
      if (aFlipOwn.length) add('room', 'Reactor', -1, `${names(aFlipOwn)} ${vb(aFlipOwn, 'flip own negatives')} — Bleed becomes Regeneration`, aFlipOwn);
      if (aCleanseSpawn.length) add('room', 'Reactor', -1, `Cleared or blocked on spawn by ${names(aCleanseSpawn)}`, aCleanseSpawn);
    } else if (room === 'armory') {
      const dd = who(dActs, (x, A) => x.v === 'apply' && toE(A) && eff(x, ['Defense Down', 'Minor Defense Down']));
      add('room', 'Armory', dd.length ? 1 : 0, dd.length ? `Attackers with Defense Down flip all their own effects (buffs → debuffs): Defense Down from ${names(dd)} sets it off` : 'No defender applies Defense Down — little effect (pair with Security)', dd);
      const imm = who(aActs, (x, A) => (x.v === 'gain' || x.v === 'apply') && toUs(A) && eff(x, ['Immunity']));
      if (dd.length && imm.length) add('room', 'Armory', -1, `Immunity from ${names(imm)} can keep Defense Down off`, imm);
    } else if (room === 'medbay') {
      add('room', 'Medbay', 1, 'Defenders gain Regeneration on each successful hit', []);
      const hb = capWho(aActs, 'Heal Block');
      if (hb.length) add('room', 'Medbay', -1, `Heal Block from ${names(hb)} shuts the healing off`, hb);
      if (aFlip.length) add('room', 'Medbay', -1, `${names(aFlip)} ${vb(aFlip, 'flip Regeneration into Bleed')}`, aFlip);
    } else if (room === 'barracks') {
      const dF = capWho(dActs, 'Flip enemy buffs');
      add('room', 'Barracks', 0, 'Everyone spawns with Offense Up (both sides)', []);
      if (aFlip.length) add('room', 'Barracks', -1, `${names(aFlip)} ${vb(aFlip, 'flip your Offense Up into Offense Down')}`, aFlip);
      if (dF.length) add('room', 'Barracks', 1, `${names(dF)} ${vb(dF, 'flip their Offense Up into Offense Down')}`, dF);
    }
    if (opts.mt) {
      const fills = []; aActs.filter(onSpawn).forEach(A => { if (A.x.v === 'speedbar_fill' && toUs(A)) fills.push([A.id, A.x.pct || 0]); });
      const fm = {}; fills.forEach(([id, p]) => { fm[id] = (fm[id] || 0) + p; });
      const fl = Object.entries(fm).sort((a, b) => b[1] - a[1]);
      add('tech', 'Momentum Theft', 1, `On spawn: drains the attackers' Speed Bar and fills yours${fl.length ? ` — undercuts opening fills: ${fl.map(([id, p]) => `${L.name(id)}${p ? ' +' + p + '%' : ''}`).join(', ')}` : ''}`, fl.map(x => x[0]));
      const noRed = who(aActs, (x, A) => x.v === 'deny' && toUs(A) && (x.what || []).includes('speedbar_reduce'));
      if (noRed.length) add('tech', 'Momentum Theft', -1, `${names(noRed)} ${vb(noRed, 'stop Speed Bar reduction on their team')} — the drain can fail`, noRed);
      const noFill = who(aActs, (x, A) => x.v === 'deny' && toE(A) && (x.what || []).includes('speedbar_fill'));
      if (noFill.length) add('tech', 'Momentum Theft', -1, `${names(noFill)} ${vb(noFill, 'stop enemy Speed Bar fill')} — your half of it can fail`, noFill);
    }
    if (opts.fs) {
      add('tech', 'Final Surge', 1, 'Defenders spawn with Speed Up (after other on-spawn effects)', []);
      const deny = who(aActs, (x, A) => x.v === 'deny' && toE(A) && eff(x, ['Speed Up', '*positive']));
      const dis = who(aActs.filter(onSpawn), (x, A) => x.v === 'apply' && toE(A) && eff(x, ['Disrupted']));
      const blk = [...new Set([...deny, ...dis])];
      if (blk.length) add('tech', 'Final Surge', -1, `${names(blk)} ${vb(blk, 'keep new buffs off your team')} — Speed Up may not land`, blk);
      if (aFlip.length) add('tech', 'Final Surge', -1, `${names(aFlip)} can flip Speed Up into Slow`, aFlip);
    }
    if (opts.og) {
      const sp = aIds.map(id => ({ id, s: L.stat(D.byId[id], 'speed') })).filter(x => x.s != null).sort((a, b) => b.s - a.s);
      const unk = aIds.filter(id => L.stat(D.byId[id], 'speed') == null);
      if (sp.length) {
        const [f, nx] = sp; const close = nx && f.s - nx.s <= Math.max(3, f.s * 0.03);
        add('tech', 'Opening Gambit', 1, `Fastest attacker takes 90% Max Health as permanent damage: ${L.name(f.id)} (⚡${f.s})${close ? ` — close to ${L.name(nx.id)} (⚡${nx.s}), their speed gear decides` : ''}${unk.length ? ` · no speed for ${names(unk)}` : ''}`, [f.id]);
      } else add('tech', 'Opening Gambit', 1, 'Fastest attacker takes 90% Max Health as permanent damage (no speeds known for this lineup)', []);
    }
    const good = items.filter(x => x.tone > 0).length, bad = items.filter(x => x.tone < 0).length;
    const out = { items, good, bad, lean: good - bad, opts };
    Object.defineProperty(out, '_acts', { value: PA, enumerable: false }); return out;
  };

  // v41 season read from the ATTACKER's side (Assign): the enemy defense is read at max kits; tone flips (for you = against
  // their defense). -> {room: [{tone, text}] (room items only, your view), forYou, against, lean, n} | null without both sides.
  L.attackSeason = (def, att, opts) => {
    const r = L.seasonRead(def, att, 'max', opts); if (!r.items.length) return null;
    const mine = r.items.map(x => Object.assign({}, x, { tone: -x.tone }));
    const forYou = mine.filter(x => x.tone > 0).length, against = mine.filter(x => x.tone < 0).length;
    return { room: mine.filter(x => x.grp === 'room'), forYou, against, lean: forYou - against, n: mine.length };
  };
  // v42 season notes for a defense on its own (no attacker needed): Savage Showdown defense rules that fire for its members
  // -> [{k: 'buff'|'wca', text, who}] (empty when nothing applies)
  L.seasonDef = def => {
    const ids = [...new Set((def || []).filter(id => id && D.byId[id]))], out = [];
    const buffed = ids.filter(id => L.hasTrait(id, 'IronRaider') || L.hasTrait(id, 'Eternal'));
    if (buffed.length) out.push({ k: 'buff', text: `+20% stats ×${buffed.length} (Iron Raider / Eternal)`, who: buffed });
    const w = ids.filter(id => L.hasTrait(id, 'WestCoastAvenger'));
    if (w.length) out.push({ k: 'wca', text: `WCA flip Offense Down ×${w.length}`, who: w });
    return out;
  };
  // v42 room fit: every season room for this defense vs a set of attacks (normally the 10 meta attacks). Room items only —
  // rules and War Tech are the same in every room. net(room, attack) = sum of room item tones (+ helps the defense, − an
  // attacker counters it). kit = the room only does something because THIS defense's kit switches it on (Cargo Bay:
  // Offense Up, Hangar: Barrier, Armory: Defense Down, Barracks: a defender flips buffs).
  // -> null without members or attacks, else {n, rooms: [{key, name, avg, on, cut, kit}] best first, best: [up to 3 tied
  //    rooms with avg > 0], worst: [up to 3 tied lowest rooms, empty when all equal], kit: [names of kit rooms that still help on average]}
  L.ROOM_KIT = { cargo: 1, hangar: 1, armory: 1, barracks: 1 };
  L.roomFit = (def, lens, atts) => {
    const dIds = [...new Set((def || []).filter(id => id && D.byId[id]))];
    atts = (atts || []).map(x => Array.isArray(x) ? x : x && x.lineup).filter(a => a && a.some(id => id && D.byId[id]));
    if (!dIds.length || !atts.length) return null;
    const R = L.SEASON_ROOMS.filter(r => r[0]);
    const acc = R.map(([key, name]) => ({ key, name, sum: 0, on: 0, cut: 0, kit: false }));
    const base = { rules: false, mt: false, fs: false, og: false };
    atts.forEach(a => {
      let acts = null;
      R.forEach(([key], j) => {
        const r = L.seasonRead(def, a, lens, Object.assign({}, base, { room: key, _acts: acts })); acts = r._acts || acts;
        // clamp: a room is at best on (+1) and at worst turned against you (−1, e.g. Bridge buffs flipped); strip + flip don't stack
        const o = acc[j]; o.sum += Math.max(-1, Math.min(1, r.items.reduce((t, i) => t + i.tone, 0)));
        if (r.items.some(i => i.tone > 0)) o.on++;
        if (r.items.some(i => i.tone < 0)) o.cut++;
        if (L.ROOM_KIT[key] && r.items.some(i => i.tone > 0 && i.who.some(id => dIds.includes(id)))) o.kit = true;
      });
    });
    const n = atts.length;
    const rooms = acc.map(o => ({ key: o.key, name: o.name, avg: Math.round(10 * o.sum / n) / 10, on: o.on, cut: o.cut, kit: o.kit }))
      .sort((a, b) => b.avg - a.avg || a.cut - b.cut || (b.kit - a.kit) || a.name.localeCompare(b.name));
    const top = rooms[0].avg, low = rooms[rooms.length - 1].avg;
    return { n, rooms, best: top > 0 ? rooms.filter(r => r.avg === top).slice(0, 3) : [], worst: low < top ? rooms.filter(r => r.avg === low).slice(-3) : [], kit: rooms.filter(r => r.kit && r.avg > 0).map(r => r.name) };
  };
  // plain one-liner (card summary + Copy threats): "best Security +0.8 · worst Bridge −0.4 (countered 7/10) · kit: Cargo Bay"
  L.roomLine = rf => {
    if (!rf) return '';
    const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v);
    const p = [];
    p.push(rf.best.length ? `best ${rf.best.map(r => r.name).join(' / ')} ${sg(rf.best[0].avg)}` : 'no room helps vs meta');
    if (rf.worst.length) { const w = rf.worst, c = Math.max(...w.map(r => r.cut)); p.push(`worst ${w.map(r => r.name).join(' / ')} ${sg(w[0].avg)}${c ? ` (countered ${c}/${rf.n})` : ''}`); }
    if (rf.kit.length) p.push(`kit: ${rf.kit.join(', ')}`);
    return p.join(' · ');
  };
  // best community rating for exactly this attacker vs a fully matched listing of this defense (null if not listed)
  L.listedRating = (def, att, src) => {
    if (!C || !(def || []).some(Boolean) || !(att || []).some(Boolean)) return null;
    let best = null;
    L.knownCounters(def, att, src).filter(x => x.full).forEach(x => x.counters.forEach(c => { if (c.yours && (!best || c.r > best.r)) best = { r: c.r, rs: c.rs, split: c.split, def: x.name, as: c.name }; }));
    return best;
  };

  // ------------------------------------------------------------------ trait-team leaderboard
  L.traitTeamList = function (lens, exclude) {
    const ex = new Set(exclude || []);
    return Object.entries(D.traits).filter(([, t]) => t.cat === 'Traits' && !t.ev).map(([id, t]) => {
      const pool = t.m.filter(x => D.byId[x] && !ex.has(x) && (lens !== 'own' || D.byId[x].owned));
      return { id, n: t.n, pool };
    }).filter(x => x.pool.length >= 5);
  };
  L.buildTraitTeam = function (tt, lens, anchor) {
    // anchor (default: strongest member by power), then fill from the same trait's 12 strongest by best team score
    const pw = id => ((D.byId[id] || {}).ro || {}).pow || 0;
    const pool = tt.pool.slice().sort((a, b) => pw(b) - pw(a));
    if (!anchor || !pool.includes(anchor)) anchor = pool[0];
    const cand = pool.filter(id => id !== anchor).slice(0, 12);
    let team = [anchor, null, null, null, null];
    for (let k = 1; k < 5; k++) {
      let best = null, bs = -1e9;
      cand.forEach(id => { if (team.includes(id)) return; const t2 = team.slice(); t2[k] = id; const sc = L.teamScore(t2, lens).score; if (sc > bs) { bs = sc; best = id; } });
      if (!best) break; team[k] = best;
    }
    const sc = L.teamScore(team, lens);
    const pow = team.reduce((t, id) => t + pw(id), 0);
    return { trait: tt.id, name: tt.n, team, anchor, pool, score: sc.score, s: sc.s, covered: sc.covered, capTotal: sc.capTotal, conflicts: sc.conflicts, parts: sc.parts, pow, poolSize: tt.pool.length };
  };
  // try the k strongest members as anchor, keep the best-scoring build
  L.bestTraitTeam = function (tt, lens, k) {
    const pw = id => ((D.byId[id] || {}).ro || {}).pow || 0;
    const anchors = tt.pool.slice().sort((a, b) => pw(b) - pw(a)).slice(0, k || 3);
    let best = null;
    anchors.forEach(a => { const r = L.buildTraitTeam(tt, lens, a); if (!best || r.score > best.score) best = r; });
    return best;
  };
  // why a trait team scores: score parts, which members' lines key off the trait, other top links, dormant lines, key gaps
  L.boardWhy = function (team, lens, traitId) {
    const tn = (D.traits[traitId] || {}).n || traitId;
    const sc = L.teamScore(team, lens);
    const links = L.interactions(team, lens);
    const tl = links.filter(k => (k.kind === 'unlock' || k.kind === 'scale') && k.label.endsWith(' ' + tn));
    const keyed = [...new Set(tl.map(k => k.to))];
    const w = L.teamWhy(team, lens, { skip: tn, n: 3 });
    const dorm = {}; L.teamLines(team, lens).forEach(l => { if (l.ev.st === 'dormant') dorm[l.id] = (dorm[l.id] || 0) + 1; });
    const parts = Object.entries(sc.parts).map(([k, v]) => ({ k, v: Math.round(v) })).filter(p => p.v !== 0);
    return { trait: tn, members: team.filter(id => id && D.byId[id] && D.byId[id].trs.has(traitId)).length, keyed, traitLinks: tl.length, top: w.top, gaps: w.gaps, dormant: Object.entries(dorm).map(([id, n]) => ({ id, n })), parts, score: sc.score };
  };

  // ------------------------------------------------------------------ defense-set planner
  L.planStats = function (plan, lens) {
    const seen = {}; plan.forEach((t, i) => t.forEach(id => { if (id) (seen[id] = seen[id] || []).push(i); }));
    const dupes = Object.entries(seen).filter(([, v]) => v.length > 1).map(([id, v]) => ({ id, teams: v }));
    const teams = plan.map(t => t.some(Boolean) ? L.teamScore(t, lens) : null);
    return { dupes, used: Object.keys(seen).length, teams };
  };
  L.autoFill = function (team, lens, exclude, traitTeam, opts) {
    const t = team.slice(0, 5); while (t.length < 5) t.push(null);
    for (let k = 0; k < 5; k++) {
      if (t.every(Boolean)) break;
      const r = L.missingPiece(t, lens, { exclude, explain: 1, traitTeam, rank: opts && opts.rank, w: opts && opts.w });
      if (!r.length) break;
      t[t.findIndex(x => !x)] = r[0].id;
    }
    return t;
  };

  // ------------------------------------------------------------------ v32 best team from a limited pool
  // mode 'score' = full team score; 'synergy' = interactions only: link points (unlock 4, setup 3, feed 3, scale 2,
  // targeted buffs 2+, generic buffs 0.5) + shared team traits − dormant lines − conflicts (no credit for raw line count/roles)
  L.POOL_MAX = 30;
  L.synergyVal = sc => Math.round(10 * (sc.parts.links + sc.parts.cohesion + sc.parts.dormant + sc.parts.conflicts) * (sc.f || 1)) / 10;
  const poolVal = (team, lens, mode, w) => { const sc = L.teamScore(team, lens, mode === 'synergy' && w ? { w } : undefined); return { sc, v: mode === 'synergy' ? L.synergyVal(sc) : Math.round(10 * sc.kitRaw * (sc.f || 1)) / 10 }; };
  const pad = t => { const o = t.slice(0, 5); while (o.length < 5) o.push(null); return o; };
  const combos = (arr, k) => { const out = []; const rec = (st, cur) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = st; i <= arr.length - (k - cur.length); i++) { cur.push(arr[i]); rec(i + 1, cur); cur.pop(); } }; rec(0, []); return out; };
  const nCk = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  // pool: ids; opts {must: ids always in, mode, top (3), exhaustiveMax (792 = C(12,5); larger pools use beam search + swaps), beam (10)}
  // -> {teams:[{team, v, sc, contrib:[{id, drop}]}], method, evals, size}; contrib = how much the value falls without that member
  L.bestFromPool = function (pool, lens, opts) {
    opts = opts || {}; const mode = opts.mode === 'synergy' ? 'synergy' : 'score', top = opts.top || 3;
    const P = [...new Set((pool || []).filter(id => D.byId[id]))].slice(0, L.POOL_MAX);
    const must = [...new Set((opts.must || []).filter(id => P.includes(id)))].slice(0, 5);
    const rest = P.filter(id => !must.includes(id)), need = Math.max(0, Math.min(5, P.length) - must.length);
    let evals = 0; const memo = new Map();
    const val = ids => { const k = ids.slice().sort().join(','); if (!memo.has(k)) { evals++; memo.set(k, poolVal(pad(ids), lens, mode, opts.w)); } return memo.get(k); };
    let cands = [], method;
    if (nCk(rest.length, need) <= (opts.exhaustiveMax || 792)) {
      method = 'exhaustive';
      cands = combos(rest, need).map(c => must.concat(c));
    } else {
      method = 'beam'; const W = opts.beam || 10; let beam = [must.slice()];
      for (let d = 0; d < need; d++) {
        const next = new Map();
        beam.forEach(b => rest.forEach(id => { if (b.includes(id)) return; const t = b.concat([id]); const k = t.slice().sort().join(','); if (!next.has(k)) next.set(k, t); }));
        beam = [...next.values()].sort((a, b) => val(b).v - val(a).v).slice(0, W);
      }
      // v72: seed whole-team cores the greedy beam can miss — a team's value shows only with 3–4 members together (Winter
      // Guard's lines need its allies), so every team trait with 3+ in the pool gets a start of its strongest members
      const tts = {}; rest.forEach(id => (D.byId[id].tr || []).forEach(t => { const tr = D.traits[t]; if (tr && tr.cat === 'Traits') (tts[t] = tts[t] || []).push(id); }));
      Object.values(tts).filter(ms => ms.length >= 3).forEach(ms => { let t = must.concat(ms.slice().sort((x, y) => L.charPow(y) - L.charPow(x)).slice(0, need));
        while (t.length < must.length + need) { let bt = null; rest.forEach(id => { if (t.includes(id)) return; const u = t.concat([id]); if (!bt || val(u).v > val(bt).v) bt = u; }); if (!bt) break; t = bt; }
        if (!beam.some(b => L.teamKey(b) === L.teamKey(t))) beam.push(t); });
      // polish: swap any free member for any outsider while it helps (each beam state, max 3 passes)
      beam = beam.map(t => { t = t.slice(); for (let pass = 0; pass < 3; pass++) { let better = false;
        for (let i = must.length; i < t.length; i++) for (const o of rest) { if (t.includes(o)) continue; const u = t.slice(); u[i] = o; if (val(u).v > val(t).v + 1e-9) { t = u; better = true; } }
        if (!better) break; } return t; });
      cands = beam;
    }
    const seen = new Set();
    const ranked = cands.map(t => ({ t, r: val(t) })).sort((a, b) => b.r.v - a.r.v || b.r.sc.score - a.r.sc.score)
      .filter(x => { const k = x.t.slice().sort().join(','); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, top);
    const teams = ranked.map(({ t, r }) => ({ team: pad(t), v: r.v, sc: r.sc,
      contrib: t.map(id => ({ id, drop: Math.round(10 * (r.v - poolVal(pad(t.filter(x => x !== id)), lens, mode, opts.w).v)) / 10 })).sort((a, b) => b.drop - a.drop) }));
    return { teams, method, evals, size: P.length, mode, custom: mode === 'synergy' && L.linkWCustom(opts.w) };
  };
  // pairwise interactions inside a pool (both directions), strongest first: [{a, b, pts, labels, conflict}]
  L.poolPairs = function (pool, lens, top, w) {
    const W = L.linkW(w);
    const P = [...new Set((pool || []).filter(id => D.byId[id]))].slice(0, L.POOL_MAX); const out = [];
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const links = L.interactions([P[i], P[j], null, null, null], lens).filter(k => k.from !== k.to); let pts = 0; const labels = []; // v33: skip self links
      links.forEach(k => { pts += L.linkPts(k, W); if ((k.kind in W && k.kind !== 'buff') || k.spec) labels.push(`${L.name(k.from)} → ${L.name(k.to)}: ${k.label}`); });
      if (links.length) out.push({ a: P[i], b: P[j], pts: Math.round(pts * 10) / 10, labels: [...new Set(labels)].slice(0, 4), conflict: links.some(k => k.kind === 'conflict') });
    }
    return out.sort((x, y) => y.pts - x.pts).slice(0, top || 10);
  };

  // v33 pool x pool interaction matrix, directional: cell[a][b] = what a's kit does for b (row gives -> column gets)
  // points as in partners/poolPairs: unlock 4, setup 3, feed 3, scale 2, targeted buff 2, generic buff/aura 0.3, conflict -8
  // (L.LINK_W / L.linkW live next to teamScore since v34)
  L.linkPts = (k, W) => { W = W || L.LINK_W_DEF; return k.kind in W && k.kind !== 'buff' ? W[k.kind] : (k.spec ? W.buff : 0.3); };
  L.poolMatrix = function (pool, lens, w) {
    const W = L.linkW(w);
    const P = [...new Set((pool || []).filter(id => D.byId[id]))].slice(0, L.POOL_MAX);
    const cell = {}, give = {}, get = {}; P.forEach(id => { cell[id] = {}; give[id] = 0; get[id] = 0; });
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      L.interactions([P[i], P[j], null, null, null], lens).forEach(k => {
        if (k.from === k.to || !cell[k.from] || !(k.to in cell)) return; // self links (own-kit conflicts) are not pair synergy
        const c = cell[k.from][k.to] || (cell[k.from][k.to] = { pts: 0, links: [], conflict: false }), w = L.linkPts(k, W);
        c.pts += w; if (k.kind === 'conflict') c.conflict = true;
        if (!c.links.some(x => x.kind === k.kind && x.label === k.label)) c.links.push({ kind: k.kind, label: k.label, w });
      });
    }
    let max = 0, n = 0;
    P.forEach(a => Object.entries(cell[a]).forEach(([b, c]) => { c.pts = Math.round(c.pts * 10) / 10; c.links.sort((x, y) => Math.abs(y.w) - Math.abs(x.w));
      give[a] += c.pts; get[b] += c.pts; if (c.pts > max) max = c.pts; if (c.pts) n++; }));
    P.forEach(id => { give[id] = Math.round(give[id] * 10) / 10; get[id] = Math.round(get[id] * 10) / 10; });
    const ids = P.slice().sort((a, b) => (give[b] + get[b]) - (give[a] + get[a]) || L.name(a).localeCompare(L.name(b)));
    return { ids, cell, give, get, max, n };
  };

  // ------------------------------------------------------------------ per-step tags (mirror of parse.py tags_for_steps)
  L.stepTags = function (st, slot) {
    if (st._tg && st._tgs === slot) return st._tg;
    const T = new Set();
    (st.tr || []).forEach(t => T.add('trig:' + t));
    (st.p || []).forEach(p => T.add('prop:' + p));
    (st.co || []).forEach(c => {
      const k = c.split(':')[0]; T.add('cond:' + k);
      if (k === 'self_state' || k === 'target_state') T.add('cond:' + k + ':' + c.slice(c.indexOf(':') + 1).split('|')[0]);
    });
    (st.rf || []).forEach(r => { if (r.k === 'trait') T.add('ref:trait:' + r.rel + ':' + r.role); });
    (st.a || []).forEach(a => {
      if (a.neg) return;
      const v = a.v; T.add('act:' + v);
      if (a.mh) T.add('prop:maxhp_damage');
      const sides = new Set((a.tg || []).map(sideOf));
      (a.tg || []).forEach(t => T.add('tgt:' + v + ':' + t));
      if (v === 'flip') T.add('act:flip:' + (a.dir || ''));
      (a.vs || []).forEach(e => T.add('vs:' + v + ':' + e));
      if (v === 'stat' && a.stat) sides.forEach(sd => T.add('stat:' + a.stat + ':' + ((a.sign == null || a.sign > 0) ? '+' : '-') + ':' + sd));
      if (v === 'deny') sides.forEach(sd => { (a.e || []).forEach(e => T.add('deny:' + sd + ':' + e)); (a.what || []).forEach(w => T.add('deny:' + sd + ':' + w)); });
      (a.e || []).forEach(e => { T.add('fx:' + v + ':' + e); sides.forEach(sd => T.add('fxs:' + v + ':' + e + ':' + sd)); });
    });
    if (slot) [...T].forEach(t => { if (t.startsWith('fx:') || t.startsWith('act:')) T.add('slot:' + slot + ':' + t); });
    st._tg = T; st._tgs = slot;
    return T;
  };
  // amount carried by the action behind a tag (pct, else stacks, else duration)
  L.tagAmount = function (st, tag) { const r = L.tagAmountU(st, tag); return r ? r.v : null; };
  // same, with its unit: '%' (pct), 'st' (stacks), 't' (turns) -> {v, u} or null
  L.tagAmountU = function (st, tag) {
    const p = tag.split(':'); const base = p[0] === 'slot' ? p.slice(2) : p;
    let v = null, e = null, statName = null;
    if (base[0] === 'fx' || base[0] === 'fxs') { v = base[1]; e = base[2]; }
    else if (base[0] === 'act' || base[0] === 'tgt') v = base[1];
    else if (base[0] === 'stat') { v = 'stat'; statName = base[1]; }
    else if (base[0] === 'vs') { v = base[1]; e = base[2]; }
    else return null;
    let best = null;
    (st.a || []).forEach(x => {
      if (x.neg || x.v !== v) return;
      if (e && !((x.e || []).includes(e) || (x.vs || []).includes(e))) return;
      if (statName && x.stat !== statName) return;
      const single = (x.e || []).length <= 1;
      const amt = x.pct != null ? { v: Math.abs(x.pct), u: '%' } : (single && x.n != null) ? { v: x.n, u: 'st' } : (single && x.dur != null) ? { v: x.dur, u: 't' } : null;
      if (amt != null && (best == null || amt.v > best.v)) best = amt;
    });
    return best;
  };
  // v43 amounts per function: every distinct amount a function comes with on war defense (+20% / +50% Max Health …),
  // with how many characters have it. -> [{k:'20|%', v:20, u:'%', n}] sorted by unit then size (cached per lens + tag).
  const TAM = new Map();
  L.tagAmounts = (tagIdx, lens) => {
    lens = lens || 'own'; const ck = lens + '|' + tagIdx; if (TAM.has(ck)) return TAM.get(ck);
    const t = D.tags[tagIdx]; const m = new Map();
    if (t) D.chars.forEach(c => { const seen = new Set();
      L.abilities(c.id, lens).forEach(({ a, steps }) => steps.forEach(st => { if (!st.def || !L.stepTags(st, a.s).has(t)) return;
        const r = L.tagAmountU(st, t); if (!r) return; const k = r.v + '|' + r.u; if (!seen.has(k)) { seen.add(k); m.set(k, (m.get(k) || 0) + 1); } })); });
    const U = { '%': 0, st: 1, t: 2 };
    const out = [...m].map(([k, n]) => { const [v, u] = k.split('|'); return { k, v: +v, u, n }; }).sort((a, b) => U[a.u] - U[b.u] || a.v - b.v);
    TAM.set(ck, out); return out;
  };
  // label for one amount of a tag: "+20%", "−30%", "2 stacks", "+2" (flat stat), "2 turns"
  L.amtLabel = (tag, a) => { const p = String(tag).split(':'), b = p[0] === 'slot' ? p.slice(2) : p; const stat = b[0] === 'stat';
    const sg = stat ? (b[2] === '-' ? '−' : '+') : '';
    return a.u === '%' ? sg + a.v + '%' : a.u === 't' ? a.v + (a.v === 1 ? ' turn' : ' turns') : stat ? sg + a.v : a.v + (a.v === 1 ? ' stack' : ' stacks'); };
  // f.amt = {tagIdx: ['20|%', …]}: the character needs a war-defense line with that function at one of the picked amounts
  L.amtOk = (c, lens, amt) => Object.entries(amt || {}).every(([ti, ks]) => { if (!ks || !ks.length) return true; const t = D.tags[+ti]; if (!t) return true; const want = new Set(ks);
    return L.abilities(c.id, lens).some(({ a, steps }) => steps.some(st => { if (!st.def || !L.stepTags(st, a.s).has(t)) return false; const r = L.tagAmountU(st, t); return !!r && want.has(r.v + '|' + r.u); })); });
  // every war-defense step of a character that produces any of the given tags
  L.matches = function (cid, lens, tagIdx) {
    if (!tagIdx || !tagIdx.length) return [];
    const want = tagIdx.map(i => D.tags[i]);
    const out = [];
    L.abilities(cid, lens).forEach(({ a, steps }) => steps.forEach(st => {
      if (!st.def) return;
      const T = L.stepTags(st, a.s);
      const hit = want.filter(t => T.has(t));
      if (!hit.length) return;
      let amt = null; hit.forEach(t => { const m = L.tagAmount(st, t); if (m != null && (amt == null || m > amt)) amt = m; });
      out.push({ a, st, hit, amt });
    }));
    return out;
  };

  // ------------------------------------------------------------------ derived per-character metrics (cached per lens)
  const REACT = ['attacked', 'ally_attacked', 'enemy_attacked', 'hp_self', 'hp_ally', 'death_ally', 'assist_counter', 'turn_enemy', 'dodge', 'block', 'revive'];
  const metCache = new Map();
  L.metrics = function (c, lens) {
    const key = c.id + '|' + lens; if (metCache.has(key)) return metCache.get(key);
    const abl = L.abilities(c.id, lens);
    const steps = abl.flatMap(x => x.steps.filter(s => s.def).map(s => ({ s, a: x.a })));
    let fill = 0;
    steps.forEach(({ s }) => {
      if (!s.tr.some(t => t === 'spawn' || t === 'spawn_last' || t === 'match_start')) return;
      (s.a || []).forEach(x => { if (x.v === 'speedbar_fill' && !x.neg && (x.tg || []).some(t => t === 'self' || t === 'self+allies')) fill += x.pct || 0; });
    });
    const ult = abl.find(x => x.a.s === 'ultimate' && !x.locked);
    const sp = L.stat(c, 'speed');
    const n = D.chars.length;
    let rarity = 0; L.charTags(c, lens).forEach(i => { const cnt = D.tagCount[lens === 'own' ? 'own' : 'max'][i] || 1; if (!/^slot:/.test(D.tags[i])) rarity += Math.log(n / cnt); });
    const m = {
      spawnFill: fill,
      firstTurn: sp == null ? 0 : Math.round(sp * (1 + Math.min(100, fill) / 100)),
      ultCost: ult ? ult.a.en : null,
      startEnergy: ult ? ult.a.se : null,
      reactive: steps.filter(({ s }) => s.tr.some(t => REACT.includes(t.split(':')[0]))).length,
      gated: steps.filter(({ s }) => (s.co || []).some(k => /^threshold:.*\|all/.test(k)) || (s.rf || []).some(f => f.role === 'req' && f.rel === 'ally')).length,
      rarity: Math.round(rarity)
    };
    m.ultFirst = m.ultCost != null && m.startEnergy != null && m.startEnergy >= m.ultCost ? 1 : 0;
    metCache.set(key, m); return m;
  };

  // ------------------------------------------------------------------ defensive role scores (0-5, percentile within lens)
  L.ROLES = ['Tank', 'Reactive', 'Sustain', 'Control', 'Disruptor', 'Burst', 'Speed'];
  // v16 calibration: each distinct capability counts in full once; repeats of the same capability
  // (e.g. Defense Up on three lines) add 1/2, 1/4 ... so big kits that say the same thing often don't max every role.
  const REPEAT = 0.5;
  // v72 role points weigh by what the action really does: opening (On Spawn / start of match) ×1.3, always-on ×1.1,
  // team-wide ×1.25 (all enemies ×1.2 for control), percents by their size (+10% Max Health half of +20%, capped ×2),
  // chance lines by their chance
  const roleF = (s, x) => { let f = 1; const tg = x.tg || [], tr = s.tr || [];
    if (L.isOpening && L.isOpening(s)) f *= 1.3; else if (tr.includes('static')) f *= 1.1;
    if (tg.some(t => t === 'allies_all' || t === 'self+allies' || t === 'allies_trait')) f *= 1.25; else if (tg.includes('enemy_all')) f *= 1.2;
    const p = x.pct != null ? Math.abs(x.pct) : null;
    if (x.v === 'stat' && p != null) f *= Math.max(0.5, Math.min(2, p / 20));
    else if ((x.v === 'heal' || x.v === 'barrier') && p != null) f *= Math.max(0.6, Math.min(1.6, p / 30));
    else if ((x.v === 'speedbar_fill' || x.v === 'speedbar_reduce') && p != null) f *= Math.max(0.5, Math.min(2, p / 40));
    if (x.ch) f *= Math.max(0.2, Math.min(1, x.ch / 100));
    return f; };
  const roleRaw = function (c, lens) {
    const r = { Tank: 0, Reactive: 0, Sustain: 0, Control: 0, Disruptor: 0, Burst: 0, Speed: 0 };
    const why = { Tank: {}, Reactive: {}, Sustain: {}, Control: {}, Disruptor: {}, Burst: {}, Speed: {} };
    const add = (R, label, pts) => {
      const w = why[R][label] || (why[R][label] = { label, n: 0, pts: 0 });
      const v = pts * Math.pow(REPEAT, w.n); w.n++; w.pts += v; r[R] += v;
    };
    const pick = (x, effs) => (x.e || []).filter(e => effs.includes(e));
    const toUs = x => (x.tg || []).some(t => L.sideOf(t) !== 'enemy'), toThem = x => (x.tg || []).some(t => L.sideOf(t) === 'enemy');
    L.abilities(c.id, lens).forEach(({ steps }) => steps.forEach(s => {
      if (!s.def) return;
      const rt = s.tr.find(t => REACT.includes(t.split(':')[0]));
      if (rt) add('Reactive', 'Reactive trigger (' + (TRIG_LBL[rt.split(':')[0]] || rt.split(':')[0]) + ')', 2);
      (s.a || []).forEach(x => { const F = roleF(s, x); const addx = (R, label, pts) => add(R, label, pts * F);
        if (x.neg) return; const v = x.v;
        if ((v === 'gain' || v === 'apply') && toUs(x)) {
          if (pick(x, ['Taunt']).length) addx('Tank', 'Taunt', 3);
          pick(x, ['Deathproof', 'Defense Up', 'Minor Defense Up', 'Safeguard', 'Immunity']).forEach(e => addx('Tank', e, 1));
          if (pick(x, ['Counter']).length) { addx('Reactive', 'Counter', 2); addx('Tank', 'Counter', 1); }
          pick(x, ['Regeneration', 'Revive Once', 'Repair']).forEach(e => addx('Sustain', e, 2));
          if (pick(x, ['Speed Up']).length) addx('Speed', 'Speed Up', 2);
          if (pick(x, ['Assist Now']).length) addx('Reactive', 'Assist Now', 1);
        }
        if (v === 'barrier') { addx('Tank', 'Barrier', 1); addx('Sustain', 'Barrier', 2); }
        if (v === 'heal') addx('Sustain', 'Heal', 2);
        if (v === 'revive') addx('Sustain', 'Revive', 3);
        if ((v === 'clear' || v === 'transfer') && toUs(x) && (x.e || []).some(e => e === '*negative' || D.effects[e] === 'debuff')) addx('Sustain', 'Cleanse allies', 1);
        if (v === 'flip' && x.dir === 'neg2pos') addx('Sustain', 'Flip negatives on allies', 1);
        if (v === 'stat' && x.sign > 0 && /Damage Reduction|Armor|Max Health|Block|Dodge|Deflect/.test(x.stat || '')) addx('Tank', '+' + x.stat, 1);
        if (v === 'stat' && /Counter Chance|Assist Chance/.test(x.stat || '')) addx('Reactive', '+' + x.stat, 1);
        if (v === 'assist') addx('Reactive', 'Call assists', 1);
        if (v === 'apply' && toThem(x)) {
          pick(x, ['Stun', 'Ability Block']).forEach(e => addx('Control', e, 3));
          pick(x, ['Slow', 'Trauma', 'Silence', 'Blind', 'Disrupted']).forEach(e => addx('Control', e, 1));
          if (pick(x, ['Heal Block']).length) addx('Disruptor', 'Heal Block', 1);
        }
        if (v === 'speedbar_reduce') addx('Control', 'Reduce enemy Speed Bar', 2);
        if (v === 'energy_reduce') addx('Control', 'Drain enemy energy', 2);
        if (v === 'mind_control') addx('Control', 'Mind control', 3);
        if ((v === 'clear' || v === 'steal' || v === 'copy') && toThem(x) && (x.e || []).some(e => e === '*positive' || D.effects[e] === 'buff')) addx('Disruptor', v === 'clear' ? 'Strip enemy buffs' : v === 'steal' ? 'Steal enemy buffs' : 'Copy enemy buffs', 2);
        if (v === 'flip' && x.dir === 'pos2neg') addx('Disruptor', 'Flip enemy buffs', 2);
        if (v === 'deny' && toThem(x)) addx('Disruptor', 'Deny enemies' + ((x.e || x.what || []).length ? ' ' + (x.e || x.what).slice(0, 2).join('/') : ''), 2);
        if ((v === 'attack' || v === 'chain') && (x.tg || []).some(t => t === 'enemy_all' || t === 'enemy_adjacent')) addx('Burst', (x.tg || []).includes('enemy_all') ? 'Hit all enemies' : 'Hit adjacent / chain', 2);
        if (v === 'bonus_attack') addx('Burst', 'Bonus attack', 1);
        if (v === 'repeat') addx('Burst', 'Repeat attack', 1);
        if (v === 'damage_mod') addx('Burst', 'Damage boost', 1);
        if (x.mh) addx('Burst', 'Max Health damage', 1);
        if (v === 'speedbar_fill' && toUs(x)) addx('Speed', 'Fill ally/self Speed Bar', 2);
        if (v === 'energy_gain') addx('Speed', 'Energy gain', 1);
      });
    }));
    const m = L.metrics(c, lens);
    const ft = m.firstTurn ? Math.max(0, (m.firstTurn - 110) / 8) : 0;
    if (ft) { why.Speed['First-turn speed ' + m.firstTurn] = { label: 'First-turn speed ' + m.firstTurn, n: 1, pts: ft }; r.Speed += ft; }
    if (m.ultFirst) add('Speed', 'Ultimate ready turn one', 1);
    Object.defineProperty(r, '_why', { value: why, enumerable: false });
    return r;
  };
  const TRIG_LBL = { attacked: 'when attacked', ally_attacked: 'ally attacked', enemy_attacked: 'enemy attacked', hp_self: 'own health', hp_ally: 'ally health', death_ally: 'ally dies', assist_counter: 'assist/counter', turn_enemy: 'enemy turn', dodge: 'dodge', block: 'block', revive: 'revive' };
  // level cut-offs by rank across the whole roster in this lens: 5 = top 10%, 4 = top 25%, 3 = top 45%, 2 = top 70%, 1 = any other non-zero
  L.ROLE_CUTS = [0.10, 0.25, 0.45, 0.70];
  // a role above 3 needs its signature tool: a Tank must Taunt (self-buffs alone make a durable character, not a tank)
  const ROLE_SIG = { Tank: ['Taunt'] };
  L.ROLE_SIG = ROLE_SIG;
  const roleCache = {};
  L.roles = function (c, lens) {
    const k = lens === 'own' ? 'own' : 'max';
    if (!roleCache[k]) {
      const raws = D.chars.map(ch => [ch.id, L.roleRaw(ch, k)]);
      const out = {};
      L.ROLES.forEach(R => {
        const vals = raws.map(([, r]) => r[R]).sort((a, b) => a - b);
        // rank position: share of the roster scoring higher, ties placed at the middle of their block
        const idx = (v, strict) => { let lo = 0, hi = vals.length; while (lo < hi) { const md = (lo + hi) >> 1; if (strict ? vals[md] < v : vals[md] <= v) lo = md + 1; else hi = md; } return lo; };
        const above = v => (vals.length - (idx(v, false) + idx(v, true)) / 2) / vals.length;
        raws.forEach(([id, r]) => {
          const v = r[R]; let lv = 0;
          if (v > 0.001) { const a = above(v); lv = a < L.ROLE_CUTS[0] ? 5 : a < L.ROLE_CUTS[1] ? 4 : a < L.ROLE_CUTS[2] ? 3 : a < L.ROLE_CUTS[3] ? 2 : 1; }
          const sig = ROLE_SIG[R]; if (sig && lv > 3 && !sig.some(x => r._why[R][x])) lv = 3;
          (out[id] = out[id] || {})[R] = lv;
        });
      });
      roleCache[k] = out;
    }
    return roleCache[k][c.id] || {};
  };
  const rawCache = {};
  L.roleRaw = (c, lens) => { const k = c.id + '|' + (lens === 'own' ? 'own' : 'max'); if (!rawCache[k]) rawCache[k] = roleRaw(c, lens === 'own' ? 'own' : 'max'); return rawCache[k]; };
  // what drives each role score: [{label, n (lines), pts}] strongest first
  L.roleWhy = (c, lens, R) => Object.values(L.roleRaw(c, lens)._why[R] || {}).sort((a, b) => b.pts - a.pts);
  // identity: roles ranked by share of this character's own kit (so big kits don't show every badge)
  L.topRoles = (c, lens, n) => {
    const raw = L.roleRaw(c, lens), lv = L.roles(c, lens);
    const tot = Object.values(raw).reduce((t, v) => t + v, 0) || 1;
    return Object.keys(raw).filter(R => lv[R] >= 3 && raw[R] / tot >= 0.15).sort((a, b) => raw[b] - raw[a]).slice(0, n || 2).map(R => [R, lv[R]]);
  };

  // ------------------------------------------------------------------ denial economy
  // relied: effects characters give themselves/allies (max kits, any attacker could bring them)
  // denies: effects a character stops enemies from gaining, on war defense (lens)
  const econCache = {};
  L.economy = function (lens) {
    const k = lens === 'own' ? 'own' : 'max';
    if (econCache[k]) return econCache[k];
    const rely = {}, deny = {}, denyWhat = {};
    D.chars.forEach(c => {
      L.abilities(c.id, 'max').forEach(({ steps }) => steps.forEach(s => {
        if (!L.offActive(s)) return;
        (s.a || []).forEach(x => { if (x.neg || !['gain', 'apply'].includes(x.v)) return; if (!(x.tg || []).some(t => L.sideOf(t) !== 'enemy')) return; (x.e || []).forEach(e => { if (!e.startsWith('*')) (rely[e] = rely[e] || new Set()).add(c.id); }); });
      }));
      if (k === 'own' && !c.owned) return;
      L.abilities(c.id, k).forEach(({ steps }) => steps.forEach(s => {
        if (!s.def) return;
        (s.a || []).forEach(x => {
          if (x.neg || x.v !== 'deny' || !(x.tg || []).some(t => L.sideOf(t) === 'enemy')) return;
          (x.e || []).forEach(e => { (deny[e] = deny[e] || new Set()).add(c.id); });
          (x.what || []).forEach(w => { (denyWhat[w] = denyWhat[w] || new Set()).add(c.id); });
        });
      }));
    });
    const anyBuff = new Set(); Object.entries(rely).forEach(([e, set]) => { if (D.effects[e] === 'buff') set.forEach(x => anyBuff.add(x)); });
    rely['*positive'] = anyBuff; delete deny['*negative'];
    const value = {};
    Object.entries(deny).forEach(([e, set]) => set.forEach(id => { value[id] = (value[id] || 0) + (rely[e] ? rely[e].size : 0); }));
    econCache[k] = { rely, deny, denyWhat, value };
    return econCache[k];
  };
  L.shutdown = (c, lens) => L.economy(lens).value[c.id] || 0;

  // ------------------------------------------------------------------ filtering
  /** filter = {inc:[tagIdx], exc:[tagIdx], any:bool, traits:{inc:[tid], exc:[tid]}, owned:bool, q:string, scope:'def'|'all'} */
  // v59 search: name or team trait, else (3+ letters) the words anywhere in the kit text — whole kit, every mode
  L.nameHit = (c, q) => c.n.toLowerCase().includes(q) || L.sMatch(q, c.n) >= 0 || (c.tr || []).some(t => (D.traits[t] || {}).n && (D.traits[t].n.toLowerCase().includes(q) || L.sMatch(q, D.traits[t].n) >= 0));
  let THC = { k: null, m: new Map() };
  L.textHits = (c, lens, q) => { q = (q || '').trim().toLowerCase(); if (q.length < 3) return [];
    const key = lens + '|' + q + '|' + (D && D.chars.length); if (THC.k !== key) THC = { k: key, m: new Map() };
    if (THC.m.has(c.id)) return THC.m.get(c.id);
    const words = q.split(/\s+/).filter(Boolean), out = [];
    L.abilities(c.id, lens).forEach(r => r.steps.forEach(st => { const t = (st.t || '').toLowerCase(); if (words.every(w => t.includes(w))) out.push({ a: r.a, st }); }));
    THC.m.set(c.id, out); return out; };
  L.filterChars = function (f, lens) {
    const q = (f.q || '').trim().toLowerCase();
    return D.chars.filter(c => {
      if (f.owned && !c.owned) return false;
      if (q && !L.nameHit(c, q) && !(q.length >= 3 && L.textHits(c, lens, q).length)) return false;
      const ts = L.charTags(c, lens);
      const inc = f.inc || [], exc = f.exc || [];
      if (inc.length) {
        if (f.any ? !inc.some(i => ts.has(i)) : !inc.every(i => ts.has(i))) return false;
      }
      if (exc.some(i => ts.has(i))) return false;
      const ti = (f.traits && f.traits.inc) || [], te = (f.traits && f.traits.exc) || [];
      if (ti.length && (f.any ? !ti.some(t => c.trs.has(t)) : !ti.every(t => c.trs.has(t)))) return false;
      if (te.some(t => c.trs.has(t))) return false;
      if (f.minPower && !((c.ro && c.ro.pow) >= f.minPower)) return false;
      if (f.plug === 'plug' && L.metrics(c, lens).gated > 0) return false;
      if (f.plug === 'team' && L.metrics(c, lens).gated < 3) return false;
      if (f.roles && f.roles.length) { const r = L.roles(c, lens); if (f.any ? !f.roles.some(R => r[R] >= 4) : !f.roles.every(R => r[R] >= 4)) return false; }
      if (!L.statsOk(c, f.stats)) return false;
      if (f.amt && !L.amtOk(c, lens, f.amt)) return false;
      if (inc.length > 1 && !f.any && f.within && f.within !== 'char' && !L.withinOk(c, lens, inc, f.within)) return false;
      return true;
    });
  };
  // ------------------------------------------------------------------ v32 criteria finder
  // Stat thresholds come from your roster (unowned characters have no stats, so any stat filter drops them).
  L.STAT_KEYS = [['power', 'Power', 'PWR'], ['speed', 'Speed', 'SPD'], ['health', 'Health', 'HP'], ['damage', 'Damage', 'DMG'], ['armor', 'Armor', 'ARM'],
    ['focus', 'Focus', 'FOC'], ['resist', 'Resistance', 'RES'], ['critChance', 'Crit chance %', 'CRIT']];
  L.statVal = (c, k) => k === 'power' ? ((c && c.ro && c.ro.pow) || null) : L.stat(c || {}, k);
  // stats = {key: {min, max}} (numbers or blank) -> true when every set bound holds
  L.statsOk = (c, stats) => {
    if (!stats) return true;
    return Object.entries(stats).every(([k, b]) => {
      if (!b) return true; const lo = num(b.min), hi = num(b.max); if (lo == null && hi == null) return true;
      const v = L.statVal(c, k); if (v == null) return false;
      return (lo == null || v >= lo) && (hi == null || v <= hi);
    });
  };
  const num = x => (x === '' || x == null || isNaN(+x)) ? null : +x;
  L.statsActive = stats => Object.entries(stats || {}).filter(([, b]) => b && (num(b.min) != null || num(b.max) != null)).map(([k, b]) => ({ k, min: num(b.min), max: num(b.max) }));
  // every required tag inside ONE war-defense ability ('ability') or ONE line/step ('line') -> {ok, where:[{a, st|null}]}
  L.withinHits = (c, lens, inc, scope) => {
    const want = inc.map(i => D.tags[i]); const where = [];
    L.abilities(c.id, lens).forEach(({ a, steps }) => {
      const d = steps.filter(st => st.def); if (!d.length) return;
      if (scope === 'line') { d.forEach(st => { const T = L.stepTags(st, a.s); if (want.every(t => T.has(t))) where.push({ a, st }); }); return; }
      const T = new Set(); d.forEach(st => L.stepTags(st, a.s).forEach(t => T.add(t)));
      if (want.every(t => T.has(t))) where.push({ a, st: null });
    });
    return where;
  };
  L.withinOk = (c, lens, inc, scope) => L.withinHits(c, lens, inc, scope).length > 0;
  // one compare-table row: stat values + per required tag the best amount (or true when present without a number)
  L.compareRow = (c, lens, inc) => {
    const ms = L.matches(c.id, lens, inc || []);
    // per tag: null (absent), true (present, no number) or {v, u} (best amount with unit %, st = stacks, t = turns)
    const fx = (inc || []).map(i => { const t = D.tags[i]; let best = null, hit = false;
      ms.forEach(m => { if (!m.hit.includes(t)) return; hit = true; const a = L.tagAmountU(m.st, t); if (a != null && (best == null || a.v > best.v)) best = a; });
      return hit ? (best == null ? true : best) : null; });
    const st = {}; L.STAT_KEYS.forEach(([k]) => st[k] = L.statVal(c, k));
    return { id: c.id, owned: !!c.owned, st, fx, slots: [...new Set(ms.map(m => m.a.s))] };
  };
  L.SORTS = {
    name: ['Name', c => c.n.toLowerCase(), 1],
    power: ['Power', c => (c.ro && c.ro.pow) || 0, -1],
    impact: ['Kit impact (what the kit does in a war fight)', (c, lens) => L.charImpact(c.id, lens).v, -1],
    impOpen: ['Opening salvo (On Spawn / start of match)', (c, lens) => L.charImpact(c.id, lens).open, -1],
    impPassive: ['Passive impact (always on)', (c, lens) => L.charImpact(c.id, lens).passive, -1],
    impAlly: ['Team support (what it gives allies)', (c, lens) => L.charImpact(c.id, lens).ally, -1],
    speed: ['Speed', c => L.stat(c, 'speed') || 0, -1],
    health: ['Health', c => L.stat(c, 'health') || 0, -1],
    damage: ['Damage', c => L.stat(c, 'damage') || 0, -1],
    armor: ['Armor', c => L.stat(c, 'armor') || 0, -1],
    focus: ['Focus', c => L.stat(c, 'focus') || 0, -1],
    resist: ['Resistance', c => L.stat(c, 'resist') || 0, -1],
    crit: ['Crit chance', c => L.stat(c, 'critChance') || 0, -1],
    level: ['Level', c => (c.ro && c.ro.lvl) || 0, -1],
    gear: ['Gear tier', c => (c.ro && c.ro.gear) || 0, -1],
    stars: ['Red stars + diamonds', c => c.ro ? (c.ro.rs || 0) * 10 + (c.ro.dia || 0) : 0, -1],
    funcs: ['Function count', (c, lens) => L.charTags(c, lens).size, -1],
    fit: ['Fits current team', c => L.fitScore(c.id), -1],
    amount: ['Filter amount (%, stacks, turns)', (c, lens, f) => { const m = L.matches(c.id, lens, (f && f.inc) || []); return m.reduce((t, x) => Math.max(t, x.amt || 0), 0); }, -1],
    firstTurn: ['First-turn speed (speed × spawn fill)', (c, lens) => L.metrics(c, lens).firstTurn, -1],
    spawnFill: ['Spawn Speed Bar fill', (c, lens) => L.metrics(c, lens).spawnFill, -1],
    ultCost: ['Ultimate cost (low first)', (c, lens) => { const v = L.metrics(c, lens).ultCost; return v == null ? 99 : v; }, 1],
    startEnergy: ['Ultimate start energy', (c, lens) => L.metrics(c, lens).startEnergy || 0, -1],
    ultFirst: ['Ultimate ready turn one', (c, lens) => L.metrics(c, lens).ultFirst, -1],
    reactive: ['Reactive lines (when attacked etc.)', (c, lens) => L.metrics(c, lens).reactive, -1],
    gated: ['Team-dependent lines', (c, lens) => L.metrics(c, lens).gated, -1],
    plug: ['Plug-and-play (fewest team-gated)', (c, lens) => L.metrics(c, lens).gated, 1],
    role_Tank: ['Role: Tank', (c, lens) => Math.round(L.roleRaw(c, lens).Tank * 10) / 10, -1],
    role_Reactive: ['Role: Reactive', (c, lens) => Math.round(L.roleRaw(c, lens).Reactive * 10) / 10, -1],
    role_Sustain: ['Role: Sustain', (c, lens) => Math.round(L.roleRaw(c, lens).Sustain * 10) / 10, -1],
    role_Control: ['Role: Control', (c, lens) => Math.round(L.roleRaw(c, lens).Control * 10) / 10, -1],
    role_Disruptor: ['Role: Disruptor', (c, lens) => Math.round(L.roleRaw(c, lens).Disruptor * 10) / 10, -1],
    role_Burst: ['Role: Burst', (c, lens) => Math.round(L.roleRaw(c, lens).Burst * 10) / 10, -1],
    role_Speed: ['Role: Speed', (c, lens) => Math.round(L.roleRaw(c, lens).Speed * 10) / 10, -1],
    shutdown: ['Shutdown value (denies effects others rely on)', (c, lens) => L.shutdown(c, lens), -1],
    rarity: ['Rare kit (unique functions)', (c, lens) => L.metrics(c, lens).rarity, -1],
    shared: ['Shared traits with team', c => { const t = new Set(); L.fitTeam.filter(Boolean).filter(x => x !== c.id).forEach(id => (D.byId[id] ? D.byId[id].tr : []).forEach(x => { if ((D.traits[x] || {}).cat === 'Traits') t.add(x); })); return (c.tr || []).filter(x => t.has(x)).length; }, -1],
    match: ['Filter matches', (c, lens, f) => (f && f.inc ? f.inc.filter(i => L.charTags(c, lens).has(i)).length : 0), -1],
  };
  // pairwise fit of one character with the current team (set L.fitTeam first)
  L.fitTeam = []; L.fitLens = 'own'; const fitCache = new Map();
  L.fitScore = function (cid) {
    const team = L.fitTeam.filter(Boolean).filter(x => x !== cid).slice(0, 4);
    if (!team.length) return 0;
    const key = team.join(',') + '|' + L.fitLens + '|' + cid;
    if (fitCache.has(key)) return fitCache.get(key);
    const W = { unlock: 4, scale: 2, setup: 3, feed: 3, conflict: -8 };
    let pts = 0;
    L.interactions([...team, cid], L.fitLens).forEach(k => { if (k.from !== cid && k.to !== cid) return; pts += W[k.kind] != null ? W[k.kind] : (k.spec ? 2 : 0.3); });
    pts = Math.round(pts * 10) / 10;
    if (fitCache.size > 5000) fitCache.clear();
    fitCache.set(key, pts); return pts;
  };
  L.teamText = function (team, lens, title) {
    const sc = L.teamScore(team, lens), w = L.teamWhy(team, lens);
    const lines = [`${title || 'Defense team'}: ${team.filter(Boolean).map(L.name).join(', ')}`,
      `Score ${sc.score} · ${sc.s.active} active / ${sc.s.dormant} dormant lines · ${sc.covered}/${sc.capTotal} roles${sc.conflicts ? ` · ${sc.conflicts} conflicts` : ''}`];
    if (w.top.length) lines.push('Works because: ' + w.top.join('; '));
    if (w.gaps.length) lines.push('Gaps: ' + w.gaps.join(', '));
    return lines.join('\n');
  };
  L.sortChars = function (list, key, lens, f, dir) {
    const s = L.SORTS[key] || L.SORTS.name;
    const d = (dir || s[2]);
    const val = new Map(list.map(c => [c.id, s[1](c, lens, f)]));
    return list.slice().sort((a, b) => { const x = val.get(a.id), y = val.get(b.id); return (x < y ? -1 : x > y ? 1 : 0) * d || a.n.localeCompare(b.n); });
  };

  // ------------------------------------------------------------------ v19 war results
  // One entry = one recorded fight. type 'def' (my defense: held/fell) or 'att' (my attack: won/lost).
  L.RES_OUT = { def: ['held', 'fell'], att: ['won', 'lost'] };
  L.RES_LABEL = { held: 'Held', fell: 'Fell', won: 'Won', lost: 'Lost', def: 'My defense', att: 'My attack' };
  L.resId = (now, rnd) => `${now == null ? Date.now() : now}-${(rnd == null ? Math.random() : rnd).toString(36).slice(2, 8) || '0'}`;
  L.resGood = r => r.outcome === 'held' || r.outcome === 'won';
  // v52: plain date label ("Today", "Yesterday", "Dec 2", "Dec 2, 2025") and the folded "more details" summary of the log form
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  L.resDateLabel = (d, today) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return '';
    const [y, m, dd] = d.split('-').map(Number);
    if (today && /^\d{4}-\d{2}-\d{2}$/.test(today)) {
      if (d === today) return 'Today';
      const t = new Date(Date.UTC(...today.split('-').map((v, i) => i === 1 ? +v - 1 : +v))), x = new Date(Date.UTC(y, m - 1, dd));
      if ((t - x) === 864e5) return 'Yesterday';
      if (+today.slice(0, 4) === y) return MON[m - 1] + ' ' + dd;
    }
    return MON[m - 1] + ' ' + dd + ', ' + y;
  };
  L.resMoreText = (d, today) => {
    const p = [L.resDateLabel(d.date, today) || 'no date'];
    if (d.label && String(d.label).trim()) p.push(String(d.label).trim());
    const a = d.attempts === '' || d.attempts == null ? null : +d.attempts;
    if (a != null && !isNaN(a)) p.push(a + (a === 1 ? ' try' : ' tries'));
    if (d.notes && String(d.notes).trim()) p.push('notes');
    return p.join(' · ');
  };
  // v52: one plain headline per side for the results card: {pct, text}
  L.resHeadline = s => [s.def ? { k: 'def', pct: s.holdRate, text: 'Defense held ' + s.held + '/' + s.def } : null,
    s.att ? { k: 'att', pct: s.winRate, text: 'Attacks won ' + s.won + '/' + s.att } : null].filter(Boolean);
  L.teamKey = team => (team || []).filter(Boolean).slice().sort().join(',');
  const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
  const cleanTeam = t => { const out = []; (Array.isArray(t) ? t : []).forEach(x => { if (typeof x === 'string' && D && D.byId[x] && !out.includes(x) && out.length < 5) out.push(x); }); while (out.length < 5) out.push(null); return out; };
  const str = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n) : '');
  // validate + sanitise any incoming entry (form, db doc, import). Returns null when unusable.
  L.normResult = function (r) {
    if (!r || typeof r !== 'object') return null;
    const type = r.type === 'att' ? 'att' : r.type === 'def' ? 'def' : null; if (!type) return null;
    if (!L.RES_OUT[type].includes(r.outcome)) return null;
    const mine = cleanTeam(r.mine); if (!mine.some(Boolean)) return null;
    const id = typeof r.id === 'string' && /^[A-Za-z0-9_.~:@+-]{1,80}$/.test(r.id) ? r.id : L.resId();
    const a = r.attempts === '' || r.attempts == null ? null : Math.round(Number(r.attempts));
    const created = Number.isFinite(+r.created) && +r.created > 0 ? +r.created : (parseInt(id, 10) || Date.now());
    return { id, date: isDate(r.date) ? r.date : new Date(created).toISOString().slice(0, 10), label: str(r.label, 60), type, outcome: r.outcome,
      mine, enemy: cleanTeam(r.enemy), attempts: Number.isFinite(a) && a >= 0 && a <= 99 ? a : null, notes: str(r.notes, 500), created };
  };
  // v28 quick log from Matchup: my defense (team) vs the attacker, one tap per outcome. Returns a normalised entry or null.
  // v30: side 'att' = my attack (Matchup attacker) into their defense (Matchup team): type att, won/lost, mine = att, enemy = team.
  // attempts: optional 1..99 (the UI's 3+ stores 3).
  L.quickResult = function (o) {
    o = o || {}; const att = o.side === 'att', ok = att ? ['won', 'lost'] : ['held', 'fell'];
    const outcome = ok.includes(o.outcome) ? o.outcome : null; if (!outcome) return null;
    const now = o.now == null ? Date.now() : o.now;
    return L.normResult({ type: att ? 'att' : 'def', outcome, date: o.date, label: o.label || '', mine: att ? o.att : o.team, enemy: att ? o.team : o.att, attempts: o.attempts, notes: o.notes || '', id: o.id || L.resId(now), created: now });
  };
  // the newest entry with the same type, outcome and both lineups (order-free) logged within ms (default 2 min) — a likely double tap
  L.recentDup = function (list, r, now, ms) {
    if (!r) return null; now = now == null ? Date.now() : now; ms = ms == null ? 120000 : ms;
    const mk = L.teamKey(r.mine), ek = L.teamKey(r.enemy);
    return (list || []).filter(x => x && x.id !== r.id && x.type === r.type && x.outcome === r.outcome && L.teamKey(x.mine) === mk && L.teamKey(x.enemy) === ek && now - x.created >= 0 && now - x.created < ms)
      .sort((a, b) => b.created - a.created)[0] || null;
  };
  // today's logged defenses of this exact lineup vs this exact attacker (order-free): {held, fell}
  // v30 side 'att': today's attacks of this attacker lineup into this defense: {won, lost} (held/fell stay 0)
  L.pairToday = function (list, team, att, date, side) {
    const a = side === 'att', mk = L.teamKey(a ? att : team), ek = L.teamKey(a ? team : att), out = { held: 0, fell: 0, won: 0, lost: 0 }; if (!mk) return out;
    (list || []).forEach(x => { if (x.type === (a ? 'att' : 'def') && x.date === date && L.teamKey(x.mine) === mk && L.teamKey(x.enemy) === ek) out[x.outcome]++; });
    return out;
  };
  // v30 quick-log undo: the entry may be removed only while it is the one just saved (same id, within ms, default 5 s)
  L.undoable = function (u, now, ms) { now = now == null ? Date.now() : now; ms = ms == null ? 5000 : ms; return !!(u && u.id && now - u.at >= 0 && now - u.at < ms); };
  // f: {type, res:'good'|'bad', mine:charId, enemy:charId, from, to, q, lineup:teamKey, side:'mine'|'enemy'} (v26: lineup = exact team, order-free)
  L.filterResults = function (list, f) {
    f = f || {}; const q = (f.q || '').trim().toLowerCase();
    return list.filter(r => (!f.type || r.type === f.type) && (!f.res || (f.res === 'good') === L.resGood(r)) &&
      (!f.mine || r.mine.includes(f.mine)) && (!f.enemy || r.enemy.includes(f.enemy)) &&
      (!f.from || r.date >= f.from) && (!f.to || r.date <= f.to) &&
      (!f.lineup || L.teamKey(f.side === 'enemy' ? r.enemy : r.mine) === f.lineup) &&
      (!q || (r.label + ' ' + r.notes).toLowerCase().includes(q)));
  };
  L.RES_SORTS = {
    new: ['Newest first', (a, b) => (b.date < a.date ? -1 : b.date > a.date ? 1 : b.created - a.created)],
    old: ['Oldest first', (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.created - b.created)],
    attempts: ['Most attempts', (a, b) => (b.attempts == null ? -1 : b.attempts) - (a.attempts == null ? -1 : a.attempts) || b.created - a.created],
    team: ['By my team', (a, b) => L.teamKey(a.mine).localeCompare(L.teamKey(b.mine)) || b.created - a.created],
    label: ['By war / opponent', (a, b) => (a.label || '￿').localeCompare(b.label || '￿') || b.created - a.created],
  };
  L.sortResults = (list, key) => list.slice().sort((L.RES_SORTS[key] || L.RES_SORTS.new)[1]);
  L.resultSummary = function (list) {
    const s = { n: list.length, def: 0, held: 0, att: 0, won: 0 };
    list.forEach(r => { if (r.type === 'def') { s.def++; if (r.outcome === 'held') s.held++; } else { s.att++; if (r.outcome === 'won') s.won++; } });
    s.holdRate = s.def ? Math.round(100 * s.held / s.def) : null; s.winRate = s.att ? Math.round(100 * s.won / s.att) : null;
    return s;
  };
  L.exportResults = list => JSON.stringify({ app: 'msf-defense-lab', kind: 'results', v: 1, exported: new Date().toISOString(), results: list }, null, 1);
  // accepts the export wrapper or a bare array; returns {ok:[normalised], bad:n}
  L.parseResults = function (text) {
    let j; try { j = JSON.parse(text); } catch (e) { return { ok: [], bad: 0, error: 'Not valid JSON' }; }
    const arr = Array.isArray(j) ? j : j && Array.isArray(j.results) ? j.results : null;
    if (!arr) return { ok: [], bad: 0, error: 'No results list found' };
    const ok = [], seen = new Set(); let bad = 0;
    arr.forEach(x => { const r = L.normResult(x); if (!r || seen.has(r.id)) { bad++; return; } seen.add(r.id); ok.push(r); });
    return { ok, bad };
  };

  // ------------------------------------------------------------------ v20 results stats + history
  // Teams are grouped by L.teamKey (sorted member ids), so a 4-man and a 5-man version are separate teams.
  const shared = (a, b) => { const s = new Set(a.filter(Boolean)); return b.filter(x => x && s.has(x)).length; };
  const bump = (m, key, team, date, f) => { if (!key) return null; let g = m.get(key); if (!g) { g = { key, team: team.filter(Boolean), n: 0, good: 0, last: '', vs: new Map() }; m.set(key, g); }
    g.n++; if (f) g.good++; if (date > g.last) { g.last = date; g.team = team.filter(Boolean); } return g; };
  const rate = g => (g.n ? Math.round(100 * g.good / g.n) : null);
  const top = (vs, n) => [...vs.values()].sort((a, b) => b.n - a.n || (b.last > a.last ? 1 : -1)).slice(0, n);
  // list = normalised results (already filtered). Returns {def, beatTeams, beatChars, att}
  L.resultStats = function (list) {
    const def = new Map(), att = new Map(), beat = new Map(), faced = new Map(), chars = new Map();
    let falls = 0;
    (list || []).forEach(r => {
      const mk = L.teamKey(r.mine), ek = L.teamKey(r.enemy), good = L.resGood(r);
      if (r.type === 'def') {
        const g = bump(def, mk, r.mine, r.date, good);
        if (ek) {
          const f = bump(faced, ek, r.enemy, r.date, !good); // good here = attacker won
          if (!good) { const b = bump(beat, ek, r.enemy, r.date, true); b.vs.set(mk, (b.vs.get(mk) || 0) + 1); b.faced = f; }
          if (!good && g) bump(g.vs, ek, r.enemy, r.date, true);
        }
        if (!good) falls++;
        r.enemy.filter(Boolean).forEach(id => { let c = chars.get(id); if (!c) { c = { id, seen: 0, wins: 0 }; chars.set(id, c); } c.seen++; if (!good) c.wins++; });
      } else {
        const g = bump(att, mk, r.mine, r.date, good);
        if (g && ek && !good) bump(g.vs, ek, r.enemy, r.date, true);
      }
    });
    const out = m => [...m.values()].map(g => ({ key: g.key, team: g.team, n: g.n, good: g.good, rate: rate(g), last: g.last, lostTo: top(g.vs, 3).map(x => ({ team: x.team, n: x.n })) }));
    const byRate = (a, b) => b.n - a.n || b.rate - a.rate || (b.last > a.last ? 1 : -1); // most logged first
    return {
      def: out(def).sort(byRate),
      att: out(att).sort(byRate),
      beatTeams: [...beat.values()].map(b => ({ key: b.key, team: b.team, wins: b.n, faced: b.faced.n, teams: b.vs.size, last: b.last })).sort((a, b) => b.wins - a.wins || b.wins / b.faced - a.wins / a.faced || (b.last > a.last ? 1 : -1)),
      beatChars: [...chars.values()].filter(c => c.wins).sort((a, b) => b.wins - a.wins || b.wins / b.seen - a.wins / a.seen).map(c => ({ ...c, falls })),
      falls,
    };
  };
  // hold badge for one team: {good, n} of my defense results with exactly this lineup, or null
  L.holdRecord = function (list, team) {
    const k = L.teamKey(team); if (!k) return null; let n = 0, good = 0;
    (list || []).forEach(r => { if (r.type === 'def' && L.teamKey(r.mine) === k) { n++; if (r.outcome === 'held') good++; } });
    return n ? { n, good, rate: Math.round(100 * good / n) } : null;
  };
  // v26: Discord-friendly text of resultStats over `list` (already filtered). opts: {filter: 'one-line description', n: rows per section}
  L.statsText = function (list, opts) {
    opts = opts || {}; const n = opts.n || 8; list = list || [];
    const nm = t => t.map(L.name).join(', '), sm = (x) => x < 3 ? ' (small sample)' : '';
    const sum = L.resultSummary(list), s = L.resultStats(list);
    const out = [`War results — ${sum.n} logged` + (sum.def ? ` · defense ${sum.held}/${sum.def} held (${sum.holdRate}%)` : '') + (sum.att ? ` · attack ${sum.won}/${sum.att} won (${sum.winRate}%)` : '')];
    if (opts.filter) out.push('Filter: ' + opts.filter);
    if (!sum.n) return out.join('\n');
    if (s.def.length) {
      out.push('', 'DEFENSE HOLD RATE');
      s.def.slice(0, n).forEach(g => { out.push(`• held ${g.good}/${g.n} (${g.rate}%)${sm(g.n)} — ${nm(g.team)}`);
        if (g.lostTo.length) out.push('    fell to: ' + g.lostTo.map(x => (x.n > 1 ? `×${x.n} ` : '') + nm(x.team)).join(' | ')); });
      if (s.def.length > n) out.push(`  +${s.def.length - n} more lineups`);
    }
    if (s.beatTeams.length) {
      out.push('', 'ATTACKERS THAT BEAT US MOST');
      s.beatTeams.slice(0, n).forEach(b => out.push(`• won ${b.wins}/${b.faced} — ${nm(b.team)}${b.teams > 1 ? ` (vs ${b.teams} of our lineups)` : ''}`));
      if (s.beatChars.length) out.push('  most on winning attacks: ' + s.beatChars.slice(0, 6).map(c => `${L.name(c.id)} ${c.wins}/${c.seen}`).join(', '));
    } else if (s.falls) out.push('', `${s.falls} fall${s.falls > 1 ? 's' : ''} logged without the enemy team`);
    if (s.att.length) {
      out.push('', 'OUR ATTACKS');
      s.att.slice(0, n).forEach(g => { out.push(`• won ${g.good}/${g.n} (${g.rate}%)${sm(g.n)} — ${nm(g.team)}`);
        if (g.lostTo.length) out.push('    lost into: ' + g.lostTo.map(x => (x.n > 1 ? `×${x.n} ` : '') + nm(x.team)).join(' | ')); });
      if (s.att.length > n) out.push(`  +${s.att.length - n} more teams`);
    }
    return out.join('\n');
  };
  // Matchup history for defense `def` vs attacker `att`:
  // exact = my defense results with this exact defense and attacker; similar = same defense, attacker shares 3+ (not exact);
  // any = all my defense results with this defense; mirror = my own attacks using this attacker lineup into this defense lineup
  L.matchHistory = function (list, def, att) {
    const dk = L.teamKey(def), ak = L.teamKey(att); const o = { exact: [], similar: [], any: [], mirror: [] };
    const an = (att || []).filter(Boolean).length;
    (dk ? list || [] : []).forEach(r => {
      const mk = L.teamKey(r.mine), ek = L.teamKey(r.enemy);
      if (r.type === 'def' && mk === dk) {
        o.any.push(r);
        if (ak && ek === ak) o.exact.push(r);
        else if (ak && ek && shared(att, r.enemy) >= Math.min(3, an)) o.similar.push(r);
      } else if (r.type === 'att' && ak && mk === ak && ek === dk) o.mirror.push(r);
    });
    const s = l => { const g = l.filter(r => r.outcome === 'held').length; return { n: l.length, held: g, rate: l.length ? Math.round(100 * g / l.length) : null }; };
    Object.keys(o).forEach(k => { o[k] = L.sortResults(o[k], 'new'); });
    o.sum = { exact: s(o.exact), similar: s(o.similar), any: s(o.any), mirror: { n: o.mirror.length, won: o.mirror.filter(r => r.outcome === 'won').length } };
    return o;
  };

  // ------------------------------------------------------------------ v21 community counters (v22: several sources)
  // counters.json: defs[] / atts[] (team specs, shared across sources) + pairs [defIdx, attIdx, rating -3..3, sourceId].
  // A spec needs its named characters, at least n members of each trait (not counting the named characters),
  // none of its "no" characters; unlisted tokens act as free slots. Rating is the source's punch rating for the
  // ATTACK: ▲▲▲ = it wins even ~20% under the defense's power, ⊜ = even power, ▼ = needs a power edge.
  let C = null;
  L.R_SYM = { 3: '▲▲▲', 2: '▲▲', 1: '▲', 0: '⊜', '-1': '▼', '-2': '▼▼', '-3': '▼▼▼' };
  L.R_TXT = { 3: 'wins ~20% under', 2: 'wins ~10% under', 1: 'wins ~5% under', 0: 'needs even power', '-1': 'needs ~10% more power', '-2': 'needs a bigger power edge', '-3': 'needs a big power edge' };
  L.initCounters = obj => {
    if (!obj || !Array.isArray(obj.defs) || !Array.isArray(obj.atts) || !Array.isArray(obj.pairs)) { C = null; return null; }
    const byDef = obj.defs.map(() => []), byAtt = obj.atts.map(() => []);
    obj.pairs.forEach((p, i) => { if (byDef[p[0]] && byAtt[p[1]]) { byDef[p[0]].push(i); byAtt[p[1]].push(i); } });
    C = { ...obj, byDef, byAtt }; return C;
  };
  L.counters = () => C;
  // ---- v71 the app's own database (app/msfdb.json, built by build/db_build.js). Counters keep the shape above (defs / atts /
  // pairs [def, att, rating, source]); on top: Allspark holds, Allspark ideas without a rating, per-pair notes, Marvel Church
  // team breakdowns (placement, ISO-8, T4, diamonds) and the MC offense list. Priority (Andrew, Dec 8): Allspark decides a
  // matchup it has rated, then Marvel Church; other sources only when they come from Diamond 3+ whale / kraken play.
  let DB = null;
  L.initDb = db => {
    if (!db || !db.meta || db.meta.kind !== 'msfdb') { DB = null; L.initCounters(null); L.initWarMeta(null); return null; }
    if (!L.initCounters(db)) { DB = null; return null; }
    DB = { meta: db.meta, holds: db.holds || [], notes: db.notes || [], roles: db.roles || [], teams: db.teams || {}, offense: db.offense || [], pnotes: db.pnotes || {}, held: db.held || [], lab: db.lab || null, war: db.war || null, warx: db.warx || null };
    // v75: Scopely's war stats (top 1,000 defenses / offenses, battles + wins) come with the database again — official holds / wins
    L.initWarMeta(db.war && Array.isArray(db.war.def) ? { def: db.war.def, off: db.war.off, fetched: db.war.fetched, src: db.war.src } : null);
    // Marvel Church team breakdowns are the base for ISO-8: each member's first listed class gets the Marvel Church nudge, the
    // alternatives a smaller one, inside the v69 rules (keep close-enough classes, switch costs, at most 3 switches). A fixed
    // community set (ISO_KNOWN) only comes from a priority source — none yet; the Boilon's Savage Land set has no league stated.
    Object.keys(MC_ISO).forEach(k => delete MC_ISO[k]); Object.assign(MC_ISO, MC_ISO0); Object.keys(MC_ALT).forEach(k => delete MC_ALT[k]);
    Object.values(DB.teams).forEach(t => Object.entries(t.iso || {}).forEach(([id, cl]) => { if (cl && cl.length) { MC_ISO[id] = cl[0]; if (cl.length > 1) MC_ALT[id] = cl.slice(1); MC_TEAM[id] = t.name; } }));
    L.ISO_KNOWN = {};
    return DB; };
  L.db = () => DB;
  L.srcPrio = id => { const s = C && C.meta.sources.find(x => x.id === id); return (s && s.prio) || 3; };
  L.teamGuide = tid => (DB && tid && DB.teams[tid]) || null;
  L.teamRole = tid => (DB && tid && DB.roles.find(r => r.tid === tid)) || null;
  // notes on one listed matchup (Allspark's words, Marvel Church's tips), keyed by source
  L.pairNotes = (di, ai) => { if (!DB || !C || !C.byDef[di]) return []; const out = [];
    C.byDef[di].forEach(pi => { const p = C.pairs[pi]; if (p[1] === ai && DB.pnotes[pi]) out.push({ src: p[3], text: DB.pnotes[pi] }); }); return out; };
  // Allspark hold report for a defense lineup (most specific full match, strongest hold first)
  L.dbHold = lineup => { if (!DB || !C) return null; let best = null, bs = -1;
    DB.holds.forEach(h => { const d = C.defs[h.d]; const m = d && L.matchSpec(d.spec, lineup); if (!m || !m.full) return; const sc = h.hold * 100 + specSize(d.spec);
      if (sc > bs) { bs = sc; best = Object.assign({ def: d.name }, h); } }); return best; };
  L.defHold = di => { if (!C || !C.defs[di]) return null; const lu = L.specLineup(C.defs[di].spec); return lu ? L.dbHold(lu.filter(Boolean)) : null; };
  // Allspark ideas without a confirmed result, for a defense lineup
  L.dbIdeas = lineup => { if (!DB || !C) return []; return DB.notes.filter(n => { const d = C.defs[n.d]; const m = d && L.matchSpec(d.spec, lineup); return m && m.full; })
    .map(n => Object.assign({ def: C.defs[n.d].name, att: C.atts[n.a].name, spec: C.atts[n.a].spec }, n)); };
  const hasTr = (id, t) => { const c = D.byId[id]; return !!(c && c.tr && c.tr.includes(t)); };
  // -> {full, gap, missing:[labels], ok:bool} or null for an empty lineup
  L.matchSpec = (spec, lineup) => {
    const ids = (lineup || []).filter(Boolean); if (!ids.length || !spec) return null;
    const missing = [];
    spec.c.forEach(c => { if (!ids.includes(c)) missing.push(L.name(c)); });
    (spec.no || []).forEach(c => { if (ids.includes(c)) missing.push('without ' + L.name(c)); });
    spec.t.forEach(([t, n]) => { const have = ids.filter(x => !spec.c.includes(x) && hasTr(x, t)).length;
      if (have < n) missing.push((n - have) + ' more ' + ((D.traits[t] || {}).n || t)); });
    const short = spec.t.reduce((a, [t, n]) => a + Math.max(0, n - ids.filter(x => !spec.c.includes(x) && hasTr(x, t)).length), 0);
    const gap = spec.c.filter(c => !ids.includes(c)).length + (spec.no || []).filter(c => ids.includes(c)).length + short;
    // v67 four = one member short of a team entry that already has 4 of its members in (Liberty ×4 + Quasar still fields
    // Liberty's listed attacks): every named character in, nothing excluded, the one missing piece is a team member
    const four = gap === 1 && short === 1 && spec.t.some(([t, n]) => n >= 5 && ids.filter(x => !spec.c.includes(x) && hasTr(x, t)).length === n - 1);
    return { full: gap === 0, gap, missing, four };
  };
  // a lineup can field a listed ATTACK entry when it matches it fully or holds 4 of its team (v67)
  const atkOk = m => !!(m && (m.full || m.four));
  L.atkOk = atkOk;
  const specSize = s => s.c.length * 2 + s.t.reduce((a, x) => a + x[1], 0) + (s.no || []).length;
  // v35: a source can default to off (meta.sources[].off, e.g. MSFWAR) until switched on; src[id] true/false overrides
  L.srcIsOn = (id, src) => { const v = src && src[id]; if (v === false) return false; if (v === true) return true; const m = C && C.meta.sources.find(x => x.id === id); return !(m && m.off); };
  const onSrc = (p, src) => L.srcIsOn(p[3], src);
  // a near match (one piece off) only means something when the entry has more than one required piece:
  // "Odin + 4" is one piece off for every lineup without Odin
  const nearOk = (spec, m) => m.full || spec.t.length > 0 || spec.c.length > 1;
  // v22: several sources can rate the same (defense, attack). One row per attack: rs = {source: rating},
  // r = rounded mean of the enabled sources (used for sorting and badges), split = sources 2+ steps apart.
  // v71: the highest-priority source that rated the matchup decides (Allspark over Marvel Church); same-priority sources average
  const merge = rs => { const ks = Object.keys(rs), v = Object.values(rs); const pr = Math.min(...ks.map(L.srcPrio)), top = ks.filter(k => L.srcPrio(k) === pr);
    const r = Math.round(top.reduce((a, k) => a + rs[k], 0) / top.length);
    return { r: Math.max(-3, Math.min(3, r)), split: v.length > 1 && Math.max(...v) - Math.min(...v) >= 2, n: v.length, by: top.join('+') }; };
  L.srcShort = id => { const s = C && C.meta.sources.find(x => x.id === id); return s ? (s.short || s.name.split(' — ')[0]) : id; };
  // Defense lineup -> matching community defense entries, each with its listed counters (best rating first).
  // Full matches only when any exist (most specific first, up to 3); otherwise near matches (gap <= 1).
  // Only entries with at least one counter from an enabled source are considered.
  L.knownCounters = (def, att, src) => {
    if (!C || !(def || []).some(Boolean)) return [];
    const live = i => C.byDef[i].some(pi => onSrc(C.pairs[pi], src));
    const rows = C.defs.map((d, i) => ({ i, d, m: live(i) ? L.matchSpec(d.spec, def) : null })).filter(x => x.m && x.m.gap <= 1 && nearOk(x.d.spec, x.m));
    const full = rows.filter(x => x.m.full);
    const pick = (full.length ? full : rows).sort((a, b) => a.m.gap - b.m.gap || specSize(b.d.spec) - specSize(a.d.spec)).slice(0, 3);
    const hasAtt = (att || []).some(Boolean);
    return pick.map(x => {
      const by = {};
      C.byDef[x.i].forEach(pi => { const p = C.pairs[pi]; if (!onSrc(p, src)) return;
        const row = by[p[1]] || (by[p[1]] = { ai: p[1], rs: {} }); row.rs[p[3]] = p[2]; });
      const counters = Object.values(by).map(row => { const a = C.atts[row.ai], am = hasAtt ? L.matchSpec(a.spec, att) : null, mg = merge(row.rs);
        return { name: a.name, ai: row.ai, base: L.attBase(row.ai), r: mg.r, rs: row.rs, split: mg.split, nsrc: mg.n, by: mg.by, notes: L.pairNotes(x.i, row.ai), src: Object.keys(row.rs)[0], spec: a.spec, yours: !!(am && am.full), near: !!(am && !am.full && am.gap <= 1) };
      }).sort((a, b) => b.r - a.r || b.nsrc - a.nsrc || b.yours - a.yours || a.name.localeCompare(b.name));
      return { name: x.d.name, sec: x.d.sec, full: x.m.full, missing: x.m.missing, counters };
    }).filter(x => x.counters.length);
  };
  // Attacker lineup -> community defenses it is listed against (full attack-spec matches; near if none).
  // Per defense: each source's best rating among the matching attack entries, merged as above.
  L.whatBeats = (att, src) => {
    if (!C || !(att || []).some(Boolean)) return { full: true, list: [] };
    const live = i => C.byAtt[i].some(pi => onSrc(C.pairs[pi], src));
    const rows = C.atts.map((a, i) => ({ i, a, m: live(i) ? L.matchSpec(a.spec, att) : null })).filter(x => x.m && x.m.gap <= 1 && nearOk(x.a.spec, x.m));
    const full = rows.filter(x => atkOk(x.m)), use = full.length ? full : rows;
    const by = {};
    use.forEach(x => C.byAtt[x.i].forEach(pi => { const p = C.pairs[pi]; if (!onSrc(p, src)) return; const d = C.defs[p[0]];
      const e = by[p[0]] || (by[p[0]] = { di: p[0], def: d.name, sec: d.sec, rs: {}, as: x.a.name, ai: x.i, missing: x.m.missing, best: -9, whole: false });
      if (x.m.full) e.whole = true;
      if (e.rs[p[3]] == null || e.rs[p[3]] < p[2]) e.rs[p[3]] = p[2];
      if (p[2] > e.best) { e.best = p[2]; e.as = x.a.name; e.ai = x.i; e.missing = x.m.missing; } }));
    const list = Object.values(by).map(e => { const mg = merge(e.rs); return { di: e.di, def: e.def, sec: e.sec, r: mg.r, rs: e.rs, split: mg.split, nsrc: mg.n, by: mg.by, notes: L.pairNotes(e.di, e.ai), src: Object.keys(e.rs)[0], as: e.as, missing: e.missing, four: !!full.length && !e.whole }; });
    return { full: !!full.length, list: list.sort((a, b) => b.r - a.r || b.nsrc - a.nsrc || a.def.localeCompare(b.def)) };
  };
  // v35 readable team name: the counter lists' own spelling when they have one ("New Avengers"), else Title Case
  const nk = x => String(x).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/S$/, '');
  const PTC = new Map(); L.prettyTeam = t => { const ck = t + (C ? '#c' : ''); if (PTC.has(ck) && PTC.d === D) return PTC.get(ck); if (PTC.d !== D) { PTC.clear(); PTC.d = D; } const v = prettyTeam0(t); PTC.set(ck, v); return v; };
  const prettyTeam0 = t => { const raw = (D.traits[t] || {}).n || t; if (C) { const hit = C.defs.find(d => nk(d.sec) === nk(raw)) || C.atts.find(a => nk(a.name) === nk(raw)); if (hit) return hit.sec || hit.name; }
    return raw.split(' ').map(w => /\./.test(w) ? w : w.toLowerCase().replace(/(^|-)([a-z])/g, (m, a, b) => a + b.toUpperCase())).join(' '); };
  // v35 base team of a lineup: the team trait most members share (ties: the trait with more members in the game is
  // the narrower one, so fewer wins; then name). Fewer than 2 sharing -> 'Mixed'. label = base + the members outside it.
  const teamTraits = id => ((D.byId[id] || {}).tr || []).filter(t => (D.traits[t] || {}).cat === 'Traits' && !(D.traits[t] || {}).ev && !/PROMOTION/.test(t));
  // v64 umbrella groups: traits that hold several whole teams (Spider-Verse → Symbiote Six, Sinister Six, Spider-Society…;
  // Avenger, X-Men, Symbiote). They are not a team of their own: a lineup's base is the narrow team most of it belongs to.
  let UMB = null;
  L.umbrellas = () => { if (UMB && UMB.d === D) return UMB.s; const tt = Object.keys(D.traits).filter(t => { const x = D.traits[t]; return x.cat === 'Traits' && !x.ev && !/PROMOTION/.test(t); });
    const size = t => (D.traits[t].m || []).length, s = new Set();
    tt.forEach(t => { const m = D.traits[t].m || []; if (m.length < 10) return;
      const narrow = tt.filter(u => u !== t && size(u) >= 4 && size(u) < m.length && (D.traits[u].m || []).filter(id => m.includes(id)).length >= 0.8 * size(u));
      const cov = m.filter(id => narrow.some(u => (D.traits[u].m || []).includes(id))).length / m.length; if (narrow.length >= 2 && cov >= 0.6) s.add(t); });
    UMB = { d: D, s }; return s; };
  L.baseTeam = team => {
    const ids = (team || []).filter(Boolean); const cnt = {}, U = L.umbrellas();
    ids.forEach(id => teamTraits(id).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; }));
    const ord = (a, b) => b[1] - a[1] || ((D.traits[a[0]].m || []).length - (D.traits[b[0]].m || []).length) || a[0].localeCompare(b[0]);
    const ent = Object.entries(cnt), nar = ent.filter(e => !U.has(e[0]) && e[1] >= 2).sort(ord);
    const best = nar[0] || ent.filter(e => e[1] >= 2).sort(ord)[0];
    if (!best) return { base: '_mixed', name: 'Mixed', n: 0, label: ids.length ? 'Mixed' : 'Empty', extra: ids };
    const t = best[0], name = L.prettyTeam(t), extra = ids.filter(id => !teamTraits(id).includes(t)), umb = U.has(t);
    return { base: t, name, n: best[1], umb, extra, label: name + (extra.length ? ' + ' + extra.map(L.name).join(' + ') : '') };
  };
  // base team of a listed defense: its largest trait requirement, else the team most of its named characters share,
  // else the section's anchor character ("Odin + 4" -> Odin cores)
  L.defBase = di => { const d = C && C.defs[di]; return d ? L.specBase(d.spec, d.sec) : null; };
  // v37 same rule for a listed attack entry (Matchup known counters are grouped by it)
  L.attBase = ai => { const a = C && C.atts[ai]; return a ? L.specBase(a.spec, a.sec || a.name) : null; };
  // v62: base = the team most of its members belong to — trait requirements count their number, named characters count
  // for every team they're in (Spider-Society ×3 + Mephisto → Spider-Society; five named characters → their biggest team)
  L.specBase = (sp, sec) => {
    const d = { sec: sec || '' }; const cnt = {};
    sp.t.forEach(([t, n]) => { cnt[t] = (cnt[t] || 0) + n; });
    sp.c.forEach(id => teamTraits(id).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; }));
    const best = Object.entries(cnt).sort((a, b) => b[1] - a[1] || (sp.t.some(x => x[0] === b[0]) - sp.t.some(x => x[0] === a[0])) || a[0].localeCompare(b[0]))[0];
    if (best && best[1] >= 2 && D.traits[best[0]]) return { base: best[0], name: L.prettyTeam(best[0]) };
    if (sp.t.length) { const t = sp.t.slice().sort((a, b) => b[1] - a[1])[0][0]; return { base: t, name: L.prettyTeam(t) }; }
    const m = /^(.+?) \+ \d$/.exec(d.sec); const anchor = m ? m[1] : (sp.c[0] ? L.name(sp.c[0]) : d.sec);
    return { base: 'c:' + anchor, name: anchor + ' cores' };
  };
  // v36 official war meta (getWarMeta): top 1,000 defense / offense lineups with battles + wins (defense wins = holds)
  let WM = null;
  L.initWarMeta = obj => { if (!obj || !Array.isArray(obj.def) || !Array.isArray(obj.off)) { WM = null; return null; }
    const idx = a => { const m = new Map(); a.forEach(([sq, t, w]) => m.set(sq.slice().sort().join(','), { sq, t, w })); return m; };
    WM = { ...obj, dIx: idx(obj.def), oIx: idx(obj.off) }; return WM; };
  L.warMeta = () => WM;
  // lineup -> {rate %, total, wins, exact:true} for that exact 5; else lineups sharing 4 of 5 pooled ({exact:false, n lineups});
  // null when nothing in the top 1,000. kind 'def' (rate = hold %) or 'off' (rate = win %)
  L.officialRate = (team, kind) => {
    if (!WM) return null; const ids = (team || []).filter(Boolean); if (ids.length < 4) return null;
    const ix = kind === 'off' ? WM.oIx : WM.dIx, list = kind === 'off' ? WM.off : WM.def;
    if (ids.length === 5) { const e = ix.get(ids.slice().sort().join(',')); if (e) return { rate: Math.round(1000 * e.w / e.t) / 10, total: e.t, wins: e.w, exact: true, n: 1 }; }
    const set = new Set(ids); let t = 0, w = 0, n = 0;
    list.forEach(([sq, tt, ww]) => { if (sq.filter(x => set.has(x)).length >= 4) { t += tt; w += ww; n++; } });
    return n ? { rate: Math.round(1000 * w / t) / 10, total: t, wins: w, exact: false, n } : null;
  };
  // v37: hold % estimate for a full 5-man lineup at max kits, weighted least squares fitted to the official top-1,000
  // war defenses (build/calibrate_official.js: 517 lineups with 200+ battles, 2.09M battles; held-out R² 0.30–0.35,
  // orders lineups like the official hold rate 74% of pairs). Kit breadth (active lines) and role coverage carry it;
  // link/cohesion terms had no signal. Returns {rate, est:true} or null.
  L.HOLD_FIT = { b0: -0.136, lines: 0.0112, roles: 0.000819, dormant: 0.00372, links: 0.000038, cohesion: -0.00344, conflicts: -0.000391, rows: 517, r2: 0.33, agree: 74 };
  const HE = new Map();
  L.holdEst = team => { const ids = (team || []).filter(Boolean); if (ids.length !== 5 || !ids.every(id => D.byId[id])) return null;
    const k = ids.slice().sort().join(','); if (HE.has(k)) return HE.get(k);
    const p = L.teamScore(ids, 'max').parts, F = L.HOLD_FIT;
    const v = F.b0 + ['lines', 'roles', 'dormant', 'links', 'cohesion', 'conflicts'].reduce((a, f) => a + F[f] * p[f], 0);
    const r = { rate: Math.round(1000 * Math.max(0.01, Math.min(0.6, v))) / 10, est: true }; HE.set(k, r); return r; };
  // official exact/≈ hold when listed, else the estimate
  L.holdRate = team => L.officialRate(team, 'def') || L.holdEst(team);
  // listed defense spec -> official hold % pooled over the top-1,000 defense lineups that fully match it
  const SH = new WeakMap();
  L.specHold = spec => { if (!WM || !spec) return null; if (SH.has(spec) && SH.get(spec).wm === WM) return SH.get(spec).r; let t = 0, w = 0, n = 0;
    WM.def.forEach(([sq, tt, ww]) => { const m = L.matchSpec(spec, sq); if (m && m.full) { t += tt; w += ww; n++; } });
    const r = n ? { rate: Math.round(1000 * w / t) / 10, total: t, n } : null; SH.set(spec, { wm: WM, r }); return r; };
  // v35 attack board: the counter lists read backwards for ALL of your war attack teams at once.
  // teams: lineups. -> {teams:[{i, team, pow, unowned, n (targets), near:{as, missing}|null, defenders:[ids on your defense]}],
  //   targets:[{di, def, sec, best, hits:[{i, r, rs, split, nsrc, as, reach}]}] best first, uncovered:[{di, def, sec, n}]}
  // A team counts for a target only when it fully matches a listed attack entry for that defense (sources on).
  // reach = the strongest defense power that rating beats with this team's roster power (power / L.PUNCH[r]).
  // v39 defense set grouped by base team: [{base, name, idx:[plan indices]}]; teams with < 2 members -> 'Incomplete',
  // no shared trait -> 'Mixed'. Order: most teams first, then name; Mixed, then Incomplete last. idx keeps plan order.
  L.planGroups = plan => {
    const g = new Map();
    (plan || []).forEach((t, i) => {
      const f = (t || []).filter(Boolean).length; const b = f < 2 ? { base: '_part', name: 'Incomplete' } : L.baseTeam(t);
      if (!g.has(b.base)) g.set(b.base, { base: b.base, name: b.name, idx: [] }); g.get(b.base).idx.push(i);
    });
    const rank = x => x.base === '_part' ? 2 : x.base === '_mixed' ? 1 : 0;
    return [...g.values()].sort((a, b) => rank(a) - rank(b) || b.idx.length - a.idx.length || a.name.localeCompare(b.name));
  };
  L.attackBoard = (teams, src, defenders) => {
    const out = { teams: [], targets: [], uncovered: [] }; if (!C) return out;
    const dset = new Set((defenders || []).filter(Boolean));
    const live = i => C.byAtt[i].some(pi => onSrc(C.pairs[pi], src));
    const hitsBy = {};
    (teams || []).forEach((team, ti) => {
      const ids = (team || []).filter(Boolean); const lp = L.lineupPower(ids);
      const row = { i: ti, team: (team || []).slice(), pow: lp.pow, unowned: lp.unowned, n: 0, near: null, defenders: ids.filter(x => dset.has(x)) };
      out.teams.push(row); if (!ids.length) return;
      const ms = C.atts.map((a, i) => ({ i, a, m: live(i) ? L.matchSpec(a.spec, ids) : null })).filter(x => x.m && x.m.gap <= 1 && nearOk(x.a.spec, x.m));
      // v67: 4 members of a listed team count as that team (its targets stay viable, marked four)
      const full = ms.filter(x => atkOk(x.m));
      if (!full.length) { const nr = ms.sort((a, b) => a.m.gap - b.m.gap || specSize(b.a.spec) - specSize(a.a.spec))[0]; if (nr) row.near = { as: nr.a.name, missing: nr.m.missing }; return; }
      const fours = full.filter(x => !x.m.full); if (fours.length) row.four = fours.map(x => ({ as: x.a.name, missing: x.m.missing }));
      const per = {};
      full.forEach(x => C.byAtt[x.i].forEach(pi => { const p = C.pairs[pi]; if (!onSrc(p, src)) return;
        const e = per[p[0]] || (per[p[0]] = { rs: {}, as: x.a.name, best: -9, whole: false });
        if (x.m.full) e.whole = true;
        if (e.rs[p[3]] == null || e.rs[p[3]] < p[2]) e.rs[p[3]] = p[2];
        if (p[2] > e.best) { e.best = p[2]; e.as = x.a.name; } }));
      Object.entries(per).forEach(([di, e]) => { const mg = merge(e.rs);
        (hitsBy[di] || (hitsBy[di] = [])).push({ i: ti, r: mg.r, rs: e.rs, split: mg.split, nsrc: mg.n, as: e.as, four: !e.whole, reach: lp.pow > 0 ? Math.floor(lp.pow / L.PUNCH[mg.r]) : 0 }); });
      row.n = Object.keys(per).length;
    });
    C.defs.forEach((d, di) => {
      if (!C.byDef[di].some(pi => onSrc(C.pairs[pi], src))) return;
      const h = hitsBy[di];
      if (!h) { const by = {}; C.byDef[di].forEach(pi => { const p = C.pairs[pi]; if (!onSrc(p, src)) return; (by[p[1]] || (by[p[1]] = {}))[p[3]] = p[2]; });
        const ls = Object.entries(by).map(([ai, rs]) => ({ name: C.atts[ai].name, r: merge(rs).r })).sort((a, b) => b.r - a.r || a.name.localeCompare(b.name));
        out.uncovered.push({ di, def: d.name, sec: d.sec, base: L.defBase(di).name, n: ls.length, top: ls.slice(0, 3) }); return; }
      h.sort((a, b) => b.r - a.r || b.reach - a.reach || a.i - b.i);
      const bb = L.defBase(di); out.targets.push({ di, def: d.name, sec: d.sec, base: bb.name, best: h[0].r, hits: h, hold: L.specHold(d.spec), ash: L.defHold(di) });
    });
    out.targets.sort((a, b) => b.best - a.best || b.hits[0].reach - a.hits[0].reach || a.def.localeCompare(b.def));
    out.uncovered.sort((a, b) => a.base.localeCompare(b.base) || a.def.length - b.def.length || a.def.localeCompare(b.def));
    return out;
  };
  // ================================================================== v59 Alliance War model (official sources, Dec 2026)
  // Sources (data/ref/official_2026-12/): blog-update-11-05-26 (Savage Showdown rules + War Tech tiers), blog-update-12-01-26
  // (Doom Strike: 2×6 tower from Dec 6 1:00 PM PST, Floor 4 +30%, Floor 5 +40%, renamed rooms, same rules),
  // blog-update-7-21-26 (War Tech: modules per commander per chapter, 10 → 12 squad slots, Reinforcements = hidden 2nd wave,
  // defensive combat mods go on ONE squad each, offensive mods apply to all attacks), blog-update-4-17-26 (2D Helicarrier,
  // floor bonuses, KO point modifiers), Help Center FAQ (2 players per room, one room per player, 10/8/6… attempt bonus,
  // 200 per KO, room clears 10k/15k Reactor/40k Bridge — in-game Dec 4 showed Medbay 25,000).
  L.WAR = {
    season: { name: 'Savage Showdown', since: '2026-11-08', src: 'blog-update-11-05-26' },
    floorBonus: { 0: 0, 1: 5, 2: 15, 3: 25, 4: 30, 5: 40 },
    // power shown in war ≈ roster power × (1 + K × base-stat %): K from Andrew's Medbay (Floor 2, +15%) on Dec 4 —
    // all ten defenders checked read ×1.137–1.141 (Retcon 16.77M → 19.10M)
    powK: 0.926,
    layouts: {
      doom: { name: 'Doom tower', dims: '2 × 6', cols: 2, floors: [0, 1, 2, 3, 4, 5], from: '2026-12-06',
        // known issue (official): Grand Hall (Flight Deck 3) is locked on Floor 2 the first week
        arr: ['FD1', 'FD2', 'Cargo', 'Security', 'FD3', 'Hangar', 'Engineering', 'Medbay', 'Armory', 'Reactor', 'Bridge', 'Barracks'], locked: { FD3: 4 } }
    },
    // rooms: names (Doom takeover names), points, Savage Showdown rule. scope: room = only that room, adj = rooms above/below/
    // left/right (and itself), global = everywhere. side: who it helps. stat: base/primary-stat % for DEFENDING allies.
    rooms: {
      FD1: { n: 'Flight Deck 1', pts: 10000, deck: 1 }, FD2: { n: 'Flight Deck 2', pts: 10000, deck: 1 },
      FD3: { n: 'Flight Deck 3', doom: 'Grand Hall', pts: 10000, deck: 1 },
      Cargo: { n: 'Cargo Bay', doom: 'Conservatory', pts: 10000, rule: [{ sc: 'adj', side: 'both', t: 'On turn, characters with Offense Up gain +10% Barrier.', kw: 'Barrier', km: 'cond', fit: 'kit plays off Barrier' }] },
      Hangar: { n: 'Hangar', pts: 10000, rule: [{ sc: 'adj', side: 'def', t: '+15% Max Barrier to all DEFENDING allies.', kw: 'Barrier', km: 'any', fit: 'kit makes Barrier (higher cap)' }] },
      Security: { n: 'Security', doom: 'Archive', pts: 10000, rule: [{ sc: 'adj', side: 'def', t: 'On Spawn, apply Defense Down to ATTACKING allies.', kw: 'Defense Down', km: 'cond', fit: 'kit punishes enemies with Defense Down' }] },
      Bridge: { n: 'Bridge', doom: 'Throne Room', pts: 40000, rule: [{ sc: 'room', side: 'def', t: 'On Spawn, apply 10 Positive Effects randomly to DEFENDING allies.', kw: 'positive effect', km: 'cond', fit: 'kit plays off positive effects' }] },
      Engineering: { n: 'Engineering', pts: 10000, rule: [{ sc: 'adj', side: 'def', t: 'On Spawn, DEFENDING allies gain Defense Up.', kw: 'Defense Up', km: 'cond', fit: 'kit plays off Defense Up' }] },
      Reactor: { n: 'Reactor', pts: 15000, rule: [{ sc: 'room', side: 'def', t: 'On Spawn, apply Bleed to ATTACKING allies.', kw: 'Bleed', km: 'cond', fit: 'kit plays off Bleed' }] },
      Armory: { n: 'Armory', pts: 10000, rule: [{ sc: 'adj', side: 'def', t: 'On turn, ATTACKING allies with Defense Down flip all active effects on self.', kw: 'Defense Down', km: 'any', fit: 'kit applies Defense Down (Armory then flips attackers)' }] },
      Medbay: { n: 'Medbay', doom: 'Reliquary', pts: 25000, rule: [{ sc: 'adj', side: 'def', t: 'On successful hit, DEFENDING allies gain Regeneration.', kw: 'Regeneration', km: 'cond', fit: 'kit plays off Regeneration' }] },
      Barracks: { n: 'Barracks', pts: 10000, rule: [{ sc: 'global', side: 'both', t: 'On spawn, all characters gain Offense Up.', kw: 'Offense Up', km: 'cond', fit: 'kit plays off Offense Up' }] }
    },
    globalDef: [{ t: '+20% Primary Stats to DEFENDING Iron Raider and Eternal allies.', stat: 20, traits: ['IronRaider', 'Eternal'] },
      { t: 'On turn, West Coast Avenger characters flip Offense Down.', traits: ['WestCoastAvenger'] }],
    globalOff: [{ t: 'On turn, West Coast Avenger characters flip Offense Down.', traits: ['WestCoastAvenger'] },
      { t: 'On WAR OFFENSE, on Spawn, if Sabretooth (Breaker) has 3 Menace allies: an enemy Blue Marvel using its Ultimate or Professor Xavier using his Special gains 2 Exhausted and all Menace allies gain Revive Once; enemy Xavier cannot Mind Control; Exhausted enemies cannot reduce negative effects or deal Max-Health damage.', traits: ['Menace'] }],
    exhausted: 'Defenders gain War Exhausted after each win: −20% Armor/Damage/Focus/Resistance, +20% damage taken per stack, max 4 (community).',
    points: { ko: 200, attempt: [10, 8, 6, 4, 2, 0], note: 'Help Center: 10 / 8 / 6 … down to 0; canceled combat counts. In-game Dec 4 showed +8 after 1 try and +5 after 2.' },
    // War Tech tiers (blog-update-11-05-26). unlock = mods needed before the tier opens. kind: def (one squad each) / off (all
    // attacks) / slot (+1 defensive squad) / reinf (+5 reinforcements). stat: % to Damage/Armor/Resistance/Focus (no Health).
    tech: [
      { tier: 1, unlock: 0, cost: 500, mods: [
        { k: 'def-surge', kind: 'def', n: 'Defensive Surge', t: 'All allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10 },
        { k: 'def-bleed1', kind: 'def', n: 'Bleeding Onslaught', t: 'At the end of each ally’s turn, apply Bleed to a random enemy.' },
        { k: 'off-surge1', kind: 'off', n: 'Offensive Surge', t: 'All allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10 }] },
      { tier: 2, unlock: 2, cost: 500, mods: [
        { k: 'reinf2', kind: 'reinf', n: 'Reinforcements', t: '+5 Reinforcements', n5: 5 },
        { k: 'def-evasive', kind: 'def', n: 'Evasive Counter', t: 'When any ally successfully dodges, that character gains Offense Up.' }] },
      { tier: 3, unlock: 5, cost: 1000, mods: [
        { k: 'slot3', kind: 'slot', n: 'Extra Defense', t: '+1 Team Slot' },
        { k: 'def-bleed3', kind: 'def', n: 'Bleeding Onslaught', t: 'At the end of each ally’s turn, apply Bleed to a random enemy.' },
        { k: 'off-vengeful', kind: 'off', n: 'Vengeful Fallen', t: 'On Death, apply Offense Up to all allies.' }] },
      { tier: 4, unlock: 8, cost: 1000, mods: [
        { k: 'reinf4', kind: 'reinf', n: 'Reinforcements', t: '+5 Reinforcements', n5: 5 },
        { k: 'def-momentum', kind: 'def', n: 'Momentum Theft', t: 'On spawn, drain all enemies’ Speed Bar and fill your own.' },
        { k: 'off-bio', kind: 'off', n: 'Bio Superiority', t: 'Bio allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10, origin: 'Bio' },
        { k: 'off-bloodletter', kind: 'off', n: 'Bloodletter’s Resolve', t: 'When applying Bleed, gain Defense Up.' }] },
      { tier: 5, unlock: 15, cost: 1000, mods: [
        { k: 'reinf5', kind: 'reinf', n: 'Reinforcements', t: '+5 Reinforcements', n5: 5 },
        { k: 'def-raid', kind: 'def', n: 'Raid Rules', t: 'This combat uses Raid rules.' },
        { k: 'off-surge5', kind: 'off', n: 'Offensive Surge', t: 'All allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10 },
        { k: 'off-tech', kind: 'off', n: 'Tech Superiority', t: 'Tech allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10, origin: 'Tech' }] },
      { tier: 6, unlock: 19, cost: 2000, mods: [
        { k: 'reinf6', kind: 'reinf', n: 'Reinforcements', t: '+5 Reinforcements', n5: 5 },
        { k: 'def-final', kind: 'def', n: 'Final Surge', t: 'Spawn with Speed Up. Applies after all other on-spawn effects.' },
        { k: 'off-silence', kind: 'off', n: 'Silencing Strike', t: 'On successful hit, apply Heal Block.' },
        { k: 'off-mystic', kind: 'off', n: 'Mystic Superiority', t: 'Mystic allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10, origin: 'Mystic' }] },
      { tier: 7, unlock: 27, cost: 2500, mods: [
        { k: 'slot7', kind: 'slot', n: 'Extra Defense', t: '+1 Team Slot' },
        { k: 'def-gambit', kind: 'def', n: 'Opening Gambit', t: 'On spawn, the enemy with the highest Speed takes 90% of their Max Health as permanent damage. Only triggers once.' },
        { k: 'off-thrive', kind: 'off', n: 'Thrive on Pain', t: 'On Bleed damage, gain Offense Up.' },
        { k: 'off-mutant', kind: 'off', n: 'Mutant Superiority', t: 'Mutant allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10, origin: 'Mutant' },
        { k: 'off-skill', kind: 'off', n: 'Skill Superiority', t: 'Skill allies gain +10% Damage, Armor, Resistance, and Focus.', stat: 10, origin: 'Skill' }] }
    ]
  };
  L.warMods = () => L.WAR.tech.flatMap(t => t.mods.map(m => Object.assign({ tier: t.tier, unlock: t.unlock, cost: t.cost }, m)));
  // War Tech state from the unlocked mod keys: tiers open, token cost, squad slots (10 + extra), reinforcement capacity,
  // which unlocks are not allowed yet (tier needs more mods)
  // free = War Solo progression Reward/Cosmetic nodes you've unlocked (free, but they count toward tier requirements —
  // the official post lists only combat mods, so Tier 7's 27 can't be reached from those alone). free == null → unknown:
  // every tier shown open and nothing flagged.
  L.warTech = (keys, free) => {
    const K = new Set(keys || []), mods = L.warMods(), on = mods.filter(m => K.has(m.k)), known = free != null && free !== '' && !isNaN(+free), fr = known ? +free : 0;
    const count = on.length, open = L.WAR.tech.filter(t => !known || count + fr >= t.unlock || t.tier === 1).map(t => t.tier);
    // a mod is valid if the unlocks in LOWER tiers (+ free nodes) reach its tier's requirement
    const bad = known ? on.filter(m => on.filter(x => x.tier < m.tier).length + fr < m.unlock).map(m => m.k) : [];
    return { count, free: known ? fr : null, on: on.map(m => m.k), slots: 10 + on.filter(m => m.kind === 'slot').length, reinf: on.filter(m => m.kind === 'reinf').reduce((t, m) => t + (m.n5 || 5), 0),
      defMods: on.filter(m => m.kind === 'def'), offMods: on.filter(m => m.kind === 'off'), tokens: on.reduce((t, m) => t + m.cost, 0), open, bad };
  };
  // grid helpers: cell index -> floor/row/col; adjacency = up/down/left/right
  L.warGrid = kind => { const Lo = L.WAR.layouts[kind] || L.WAR.layouts.doom; const cols = Lo.cols, rows = Lo.floors.length;
    return { cols, rows, floorOf: i => Lo.floors[Math.floor(i / cols)], adj: i => { const r = Math.floor(i / cols), c = i % cols, o = [];
      if (r > 0) o.push(i - cols); if (r < rows - 1) o.push(i + cols); if (c > 0) o.push(i - 1); if (c < cols - 1) o.push(i + 1); return o; } }; };
  // what applies to DEFENDING squads in roomId: floor bonus, [ROOM] rule of that room, [ADJACENT] rules of neighbours (and
  // itself), [GLOBAL] room rules, season global defense rules. destroyed rooms lose their rule.
  L.warRoomRules = (kind, arr, roomId, destroyed) => {
    const G = L.warGrid(kind), i = (arr || []).indexOf(roomId), D0 = new Set(destroyed || []); if (i < 0) return null;
    const floor = G.floorOf(i), out = [];
    (arr || []).forEach((rid, j) => { const R = L.WAR.rooms[rid]; if (!R || !R.rule || D0.has(rid)) return;
      R.rule.forEach(ru => { const hits = ru.sc === 'global' || (ru.sc === 'room' && j === i) || (ru.sc === 'adj' && (j === i || G.adj(j).includes(i)));
        if (hits) out.push(Object.assign({ from: rid, fromName: L.warRoomName(kind, rid) }, ru)); }); });
    return { floor, floorPct: L.WAR.floorBonus[floor] || 0, rules: out, adj: G.adj(i).map(j => arr[j]) };
  };
  // defensive boosts landing on each room from [ROOM]/[ADJACENT] rules (globals reach everyone, so they don't separate rooms)
  L.warBoosts = (kind, arr, destroyed) => (arr || []).map(rid => { const r = L.warRoomRules(kind, arr, rid, destroyed);
    return r ? r.rules.filter(x => x.sc !== 'global' && x.side !== 'off').length : 0; });
  // known rule combos for a room (from the rules that reach it)
  L.warCombos = rules => { const f = new Set((rules || []).map(r => r.from)), o = [];
    if (f.has('Security') && f.has('Armory')) o.push('Security + Armory: attackers spawn with Defense Down, then flip all their effects each turn — positives turn negative (Barracks’ Offense Up becomes Offense Down).');
    if (f.has('Engineering') && f.has('Hangar')) o.push('Engineering + Hangar: your defenders open with Defense Up behind +15% Max Barrier.');
    if (f.has('Cargo') && f.has('Barracks')) o.push('Cargo Bay + Barracks: everyone spawns with Offense Up, so Cargo’s +10% Barrier ticks every turn — for attackers too.');
    if (f.has('Medbay') && f.has('Engineering')) o.push('Medbay + Engineering: Defense Up plus Regeneration on hits — slows burst teams.');
    return o; };
  // community layout patterns (alliance leaders arrange the rooms in peacetime)
  L.WAR.patterns = [
    { n: 'Vise', t: 'Security and Engineering on the outside of one row, your key room (Bridge / Reactor) between them — the middle room gets both boosts plus its own.' },
    { n: 'Firewall', t: 'Security and Engineering side by side on one row, shielding the rooms behind them; boosts double up on that row.' },
    { n: 'Catty-corner', t: 'Security and Engineering touch diagonally, so two rooms each get both — the side without the boosts is the weak spot.' },
    { n: 'Pillar of Power', t: 'Security and Engineering stacked in one column with the Bridge underneath.' },
    { n: 'Basement globals', t: 'The global rooms (Barracks this season) at the back, so attackers have to dig to reach them.' },
    { n: '4 corners', t: 'Valuable rooms spread to the corners, forcing attackers to tunnel down several columns.' }];
  L.warRoomName = (kind, rid) => { const R = L.WAR.rooms[rid] || {}; return R.doom || R.n || rid; };
  // one defending squad in war: per member base-stat % (floor + season trait rule) and Damage/Armor/Resist/Focus % (Defensive
  // Surge if that squad carries it); war power ≈ power × (1 + K × base-stat %). Stats stack additively (assumption).
  L.warDefense = (team, ctx) => {
    ctx = ctx || {}; const floorPct = ctx.floorPct || 0, mods = new Set(ctx.mods || []);
    const surge = mods.has('def-surge') ? 10 : 0; let pow = 0, wpow = 0;
    const members = (team || []).filter(Boolean).map(id => { const c = D.byId[id]; const p = L.charPow(id);
      const seas = L.WAR.globalDef.filter(g => g.stat && g.traits.some(t => L.hasTrait(id, t))).reduce((t, g) => t + g.stat, 0);
      const base = floorPct + seas, st = (c && c.ro && c.ro.st) || {};
      const w = Math.round(p * (1 + L.WAR.powK * base / 100)); pow += p; wpow += w;
      const mul = (k, extra) => st[k] != null ? Math.round(st[k] * (1 + (base + (extra || 0)) / 100)) : null;
      return { id, pow: p, wpow: w, basePct: base, seasonPct: seas, otherPct: surge,
        stats: { health: mul('health'), damage: mul('damage', surge), armor: mul('armor', surge), focus: mul('focus', surge), resist: mul('resist', surge), speed: st.speed != null ? st.speed : null } }; });
    return { members, pow, wpow, mult: pow ? wpow / pow : 1, floorPct, surge };
  };
  // one attacking team with the offensive mods you have: Damage/Armor/Resist/Focus % per member (Offensive Surge stacks,
  // origin Superiority adds for matching members)
  L.warOffense = (team, offKeys) => {
    const K = new Set(offKeys || []), mods = L.warMods().filter(m => K.has(m.k) && m.kind === 'off' && m.stat);
    return (team || []).filter(Boolean).map(id => { const parts = mods.filter(m => !m.origin || L.hasTrait(id, m.origin));
      return { id, pct: parts.reduce((t, m) => t + m.stat, 0), from: parts.map(m => m.n) }; });
  };
  // ---- v60 kit lean: what the kit itself says about war offense vs defense (full kits). off = lines scoped WAR OFFENSE /
  // OFFENSE only; def = lines scoped WAR DEFENSE / DEFENSE. 'offense' = clearly offensive kit (keep for attack).
  const LEANC = new Map();
  L.charLean = id => { if (LEANC.has(id)) return LEANC.get(id); let off = 0, def = 0;
    L.abilities(id, 'max').forEach(r => r.steps.forEach(st => { const m = (st.sc || '').split(',');
      if (!st.def && m.some(x => x === 'WAR OFFENSE' || x === 'OFFENSE')) off++; if (m.some(x => x === 'WAR DEFENSE' || x === 'DEFENSE')) def++; }));
    const o = { off, def }; LEANC.set(id, o); return o; };
  L.teamLean = team => { const ids = (team || []).filter(Boolean); let off = 0, def = 0; const by = [];
    ids.forEach(id => { const c = L.charLean(id); off += c.off; def += c.def; if (c.off) by.push({ id, off: c.off, def: c.def }); });
    const lean = off >= 10 && off >= 3 * (def + 1) ? 'offense' : off >= 5 && off > 2 * def ? 'leans offense' : def >= 10 && def >= 2 * (off + 1) ? 'defense' : 'balanced';
    return { off, def, lean, by: by.sort((a, b) => b.off - a.off) }; };
  // ---- v60 room fit: which room rules a squad's kit uses (see L.squadFit)
  const KWC = new Map();
  // km 'any' = the kit mentions it on war defense; 'cond' = a line depends on it (if / while / with / for each / has … <word>)
  const CONDW = '(?:\\bif\\b|\\bwhile\\b|\\bwhen\\b|for each|\\bper\\b|\\bhas\\b|\\bhave\\b|\\bwith\\b|\\bwithout\\b)[^.;]{0,50}?';
  L.kitMentions = (id, kw, km) => { const k = id + '|' + kw + '|' + (km || 'any'); if (KWC.has(k)) return KWC.get(k); const re = new RegExp((km === 'cond' ? CONDW : '') + kw, 'i');
    const v = L.abilities(id, 'max').some(r => r.steps.some(st => st.def && re.test(st.t || ''))); KWC.set(k, v); return v; };
  // a squad uses a rule when 2+ members have lines that depend on it ('cond') or make it ('any')
  L.squadFit = (team, rules) => (rules || []).filter(ru => ru.kw).map(ru => ({ from: ru.from, fromName: ru.fromName, sc: ru.sc, fit: ru.fit, ids: (team || []).filter(id => id && L.kitMentions(id, ru.kw, ru.km)) }))
    .filter(x => {const ru = (rules || []).find(r => r.from === x.from); return x.ids.length >= 2; });
  // every room of the layout scored for your defense: war power with that floor, plus +3% per room/adjacent rule a squad's kit
  // uses and +1% per other room/adjacent rule helping defenders there (rough guide; the game doesn't publish rule values)
  L.roomCompare = (kind, arr, teams, opts) => { opts = opts || {}; const mods = opts.mods || {}; const sq = (teams || []).map(t => (t || []).filter(Boolean)).filter(t => t.length);
    const rows = (arr || []).map((rid, i) => { const rr = L.warRoomRules(kind, arr, rid, opts.destroyed); const local = rr.rules.filter(r => r.sc !== 'global' && r.side !== 'off');
      let wpow = 0, est = 0; const per = sq.map((t, si) => { const wd = L.warDefense(t, { floorPct: rr.floorPct, mods: mods[si] || [] });
        const fits = L.squadFit(t, local); const e = wd.wpow * (1 + 0.03 * fits.length + 0.01 * (local.length - fits.length)); wpow += wd.wpow; est += e;
        return { si, wpow: wd.wpow, est: Math.round(e), fits }; });
      return { rid, i, floor: rr.floor, floorPct: rr.floorPct, pts: (L.WAR.rooms[rid] || {}).pts || 0, rules: rr.rules, local, boosts: local.length, wpow, est: Math.round(est), per,
        fitN: per.reduce((t, p) => t + p.fits.length, 0), locked: kind === 'doom' && (L.WAR.layouts.doom.locked || {})[rid] != null }; });
    const rk = rows.slice().sort((a, b) => b.est - a.est); rk.forEach((r, k) => { r.rank = k + 1; }); return rows; };
  // ---- v60 split: defense first, but clearly offensive kits stay on attack. pool = candidate teams (5 owned members);
  // offense teams picked first (most offense lines, no shared characters), then the best defense scores fill the slots.
  L.splitTeams = (pool, slots, lens) => { lens = lens || 'own'; const seen = new Set(), cand = [];
    (pool || []).forEach(t => { const ids = (t || []).filter(id => id && D.byId[id] && D.byId[id].owned); if (ids.length !== 5) return; const k = L.teamKey(ids); if (seen.has(k)) return; seen.add(k);
      cand.push({ t: ids, key: k, lean: L.teamLean(ids) }); });
    const used = new Set(), off = [], def = [];
    cand.filter(c => c.lean.lean === 'offense').sort((a, b) => b.lean.off - a.lean.off).forEach(c => { if (c.t.some(id => used.has(id))) return; c.t.forEach(id => used.add(id)); off.push(c); });
    const rest = cand.filter(c => c.lean.lean !== 'offense' && !c.t.some(id => used.has(id)));
    rest.forEach(c => { c.score = L.teamScore(c.t, lens).score; }); rest.sort((a, b) => b.score - a.score);
    rest.forEach(c => { if (def.length >= (slots || 10) || c.t.some(id => used.has(id))) return; c.t.forEach(id => used.add(id)); def.push(c); });
    return { def, off, pool: cand.length }; };
  // characters can attack OR defend: ids in both your defense (squads + reinforcements) and your attack teams
  L.warClash = (defTeams, reinf, atkTeams) => { const d = new Set([...(defTeams || []).flat(), ...Object.values(reinf || {}).flat()].filter(Boolean));
    return [...new Set((atkTeams || []).flat().filter(id => id && d.has(id)))]; };
  // v37 war-day mode: board (L.attackBoard) + used team keys (L.teamKey) -> targets with answers left.
  // Each target gets left (unused hits, best first), usedHits, nLeft; order: targets with answers left (best unused
  // rating, then power reach), then the ones whose every answer is used ("spent"). teamsLeft = unused team indices.
  L.warDay = (board, used) => {
    const U = new Set(used || []); const isUsed = i => { const t = board.teams[i]; return !!t && U.has(L.teamKey(t.team)); };
    const targets = board.targets.map(t => { const left = t.hits.filter(x => !isUsed(x.i)), usedHits = t.hits.filter(x => isUsed(x.i));
      return { ...t, left, usedHits, nLeft: left.length, bestLeft: left.length ? left[0].r : null }; });
    targets.sort((a, b) => (!a.nLeft) - (!b.nLeft) || (b.bestLeft == null ? -9 : b.bestLeft) - (a.bestLeft == null ? -9 : a.bestLeft)
      || ((b.left[0] || {}).reach || 0) - ((a.left[0] || {}).reach || 0) || a.def.localeCompare(b.def));
    const teamsLeft = board.teams.filter(t => t.team.some(Boolean) && !isUsed(t.i)).map(t => t.i);
    return { targets, teamsLeft, nUsed: board.teams.filter(t => isUsed(t.i)).length, spent: targets.filter(t => !t.nLeft).length };
  };
  // v40 war-day auto-assign: enemy defenses you picked -> one attack team each, maximising listed ratings.
  // picks [{di, pow?}] (same di may repeat: the enemy can field a lineup in several rooms). A character attacks once
  // per war, so two teams sharing a member never both get a target, and characters of teams already used are spent.
  // opts {used: team keys, lock: true = skip teams with characters on your defense set}. Value per (team, target) =
  // 100 + 10·rating, −40 when the enemy power you typed is above the team's reach (short), +5 when it is within.
  // Exact branch-and-bound over targets (fewest options first) with a greedy start; node cap keeps it < ~50 ms.
  // -> {rows:[{k, di, def, base, pow, hit|null, powOk, why 'unlisted' (no team of yours listed) | 'out' (its answers are used/locked/spent) | 'taken' (they went to other targets) | null, alts, top}], spare,
  //    skipped:{used, locked, spent}, n, nAssigned, nShort, exact}
  L.parsePow = s => { if (s == null) return null; if (typeof s === 'number') return s > 0 ? Math.round(s) : null;
    const m = /^\s*([\d.,]+)\s*([km]?)\s*$/i.exec(String(s)); if (!m) return null; const raw = m[1].replace(/,/g, '');
    let v = parseFloat(raw); if (!(v > 0)) return null; const u = m[2].toLowerCase();
    if (u === 'm') v *= 1e6; else if (u === 'k') v *= 1e3; else if (v < 100) v *= 1e6; else if (v < 100000) v *= 1e3;
    return Math.round(v); };
  L.assignAttacks = (board, picks, opts) => {
    opts = opts || {}; const lock = opts.lock !== false; const U = new Set(opts.used || []);
    const teams = (board && board.teams) || []; const out = { rows: [], spare: [], skipped: { used: [], locked: [], spent: [] }, n: 0, nAssigned: 0, nShort: 0, exact: true };
    const spentC = new Set(); teams.forEach(t => { if (t.team.some(Boolean) && U.has(L.teamKey(t.team))) t.team.forEach(x => x && spentC.add(x)); });
    const avail = new Map();
    teams.forEach(t => { const ids = t.team.filter(Boolean); if (!ids.length) return;
      if (U.has(L.teamKey(t.team))) { out.skipped.used.push(t.i); return; }
      if (lock && t.defenders.length) { out.skipped.locked.push(t.i); return; }
      if (ids.some(x => spentC.has(x))) { out.skipped.spent.push(t.i); return; }
      avail.set(t.i, ids); });
    const tByDi = new Map(((board && board.targets) || []).map(t => [t.di, t])), uByDi = new Map(((board && board.uncovered) || []).map(u => [u.di, u]));
    const P = (picks || []).map((p, k) => { const t = tByDi.get(p.di), u = uByDi.get(p.di); const pow = L.parsePow(p.pow);
      const all = t ? t.hits : []; const cand = all.filter(h => avail.has(h.i)).map(h => { const powOk = pow ? h.reach >= pow : null;
        return { h, powOk, v: 100 + 10 * h.r + (powOk === false ? -40 : powOk ? 5 : 0) + Math.min(h.reach, 2e7) / 1e9 }; }).sort((a, b) => b.v - a.v);
      return { k, di: p.di, pow, t, u, all, cand, pin: Number.isInteger(p.pin) ? p.pin : null, room: p.room || '' }; }).filter(p => p.t || p.u);
    out.n = P.length;
    const usedC = new Set(), usedT = new Set(); const cur = new Array(P.length).fill(null); let best = null, bestV = -1, nodes = 0; const CAP = 60000;
    const fits = i => !usedT.has(i) && avail.get(i).every(x => !usedC.has(x));
    const take = i => { usedT.add(i); avail.get(i).forEach(x => usedC.add(x)); }, drop = i => { usedT.delete(i); avail.get(i).forEach(x => usedC.delete(x)); };
    // v41 pins: a pick may fix its team (pin = team index). Taken first, in pick order; a pin that can't attack this
    // target is reported (pinBad 'unlisted' | 'used' | 'locked' | 'spent' | 'clash') and that pick is solved normally.
    const pinned = new Array(P.length).fill(null), pinBad = new Array(P.length).fill(null);
    P.forEach((p, j) => { if (p.pin == null) return; const c = p.cand.find(x => x.h.i === p.pin);
      if (!c) { pinBad[j] = !p.all.some(h => h.i === p.pin) ? 'unlisted' : out.skipped.used.includes(p.pin) ? 'used' : out.skipped.locked.includes(p.pin) ? 'locked' : 'spent'; return; }
      if (!fits(p.pin)) { pinBad[j] = 'clash'; return; }
      take(p.pin); pinned[j] = c; });
    const order = P.map((p, j) => j).filter(j => !pinned[j] && P[j].cand.length).sort((a, b) => P[a].cand.length - P[b].cand.length || P[b].cand[0].v - P[a].cand[0].v);
    const maxRest = new Array(order.length + 1).fill(0); for (let j = order.length - 1; j >= 0; j--) maxRest[j] = maxRest[j + 1] + P[order[j]].cand[0].v;
    // greedy start: best-value pairs first
    { const all = []; order.forEach(j => P[j].cand.forEach(c => all.push([j, c]))); all.sort((a, b) => b[1].v - a[1].v); let v = 0; const g = new Array(P.length).fill(null);
      all.forEach(([j, c]) => { if (!g[j] && fits(c.h.i)) { g[j] = c; take(c.h.i); v += c.v; } }); g.forEach(c => c && drop(c.h.i)); best = g; bestV = v; }
    const dfs = (d, v) => { if (++nodes > CAP) { out.exact = false; return; } if (v + maxRest[d] <= bestV + 1e-9) return;
      if (d === order.length) { bestV = v; best = cur.slice(); return; }
      const j = order[d];
      for (const c of P[j].cand) { if (!fits(c.h.i)) continue; take(c.h.i); cur[j] = c; dfs(d + 1, v + c.v); cur[j] = null; drop(c.h.i); if (nodes > CAP) return; }
      dfs(d + 1, v); };
    dfs(0, 0);
    pinned.forEach((c, j) => { if (c) best[j] = c; });
    const chosen = new Set(best.filter(Boolean).map(c => c.h.i));
    P.forEach((p, j) => { const c = best[j]; const base = p.t ? p.t.base : p.u.base; const def = p.t ? p.t.def : p.u.def;
      let why = null; if (!c) why = !p.t ? 'unlisted' : p.cand.length ? 'taken' : 'out';
      const alts = p.cand.filter(x => !c || x.h.i !== c.h.i).slice(0, 2).map(x => ({ i: x.h.i, r: x.h.r, as: x.h.as, reach: x.h.reach, busy: chosen.has(x.h.i) }));
      out.rows.push({ k: p.k, di: p.di, def, base, pow: p.pow, hit: c ? c.h : null, powOk: c ? c.powOk : null, why, alts, top: p.u ? p.u.top : null, pinned: !!pinned[j], pinBad: pinBad[j], roomKey: p.room, room: p.room ? ((L.SEASON_ROOMS.find(x => x[0] === p.room) || [])[1] || '') : '' });
      if (c) { out.nAssigned++; if (c.powOk === false) out.nShort++; } });
    out.spare = [...avail.keys()].filter(i => !chosen.has(i));
    return out;
  };
  L.assignText = (a, tname) => { const L2 = []; L2.push(`War plan: ${a.nAssigned}/${a.n} targets assigned${a.nShort ? ` (${a.nShort} short on power)` : ''}`);
    a.rows.forEach(r => L2.push(`• ${r.def}${r.pow ? ' (' + Math.round(r.pow / 1e4) / 100 + 'M)' : ''} → ${r.hit ? `T${r.hit.i + 1} ${tname(r.hit.i)} [${r.hit.as}] ${L.R_SYM[r.hit.r]}${r.pinned ? ' (pinned)' : ''}${r.powOk === false ? ' ⚠ short' : ''}${r.room ? ' · ' + r.room : ''}` : r.why === 'unlisted' ? 'no listed answer on your teams' : r.why === 'out' ? 'answers used up' : 'answers busy elsewhere'}`));
    if (a.spare.length) L2.push('Spare: ' + a.spare.map(i => 'T' + (i + 1)).join(', ')); return L2.join('\n'); };
  // v37 substitutes: replace cid in an attack lineup with the best owned character not in exclude (e.g. your defense set).
  // Candidates share a team trait with cid or with 2+ other members (fallback: strongest 40 owned). Ranked by: still
  // fully matches a listed attack entry the original lineup matched (keeps), then team score at your kits.
  // -> [{id, score, d (score change vs original), keeps}] top k.
  L.subFor = (team, cid, lens, exclude, k) => {
    lens = lens || 'own'; k = k || 3; const ids = (team || []).filter(Boolean); if (!ids.includes(cid)) return [];
    const ex = new Set([...(exclude || []), ...ids]); const rest = ids.filter(x => x !== cid);
    const tt = id => (D.byId[id] ? D.byId[id].tr : []).filter(t => (D.traits[t] || {}).cat === 'Traits');
    const want = new Set(tt(cid)); const cnt = {}; rest.forEach(id => tt(id).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; })); Object.entries(cnt).forEach(([t, n]) => { if (n >= 2) want.add(t); });
    const owned = D.chars.filter(c => c.owned && !ex.has(c.id));
    let cand = owned.filter(c => tt(c.id).some(t => want.has(t)));
    if (cand.length < 5) cand = cand.concat(owned.filter(c => !cand.includes(c)).sort((a, b) => ((b.ro || {}).pow || 0) - ((a.ro || {}).pow || 0)).slice(0, 40));
    const pc = ((D.byId[cid] || {}).ro || {}).pow || 0; const okP = c => ((c.ro || {}).pow || 0) >= 0.4 * pc; // skip unbuilt subs; top up with the strongest owned
    cand = cand.filter(okP); if (cand.length < 2 * k) cand = cand.concat(owned.filter(c => okP(c) && !cand.includes(c)).sort((a, b) => ((b.ro || {}).pow || 0) - ((a.ro || {}).pow || 0)).slice(0, 40));
    const base = L.teamScore(ids, lens).score;
    const was = C ? C.atts.filter(a => { const m = L.matchSpec(a.spec, ids); return m && m.full; }) : [];
    const out = cand.map(c => { const t2 = rest.concat(c.id); const sc = L.teamScore(t2, lens).score;
      const keeps = was.some(a => { const m = L.matchSpec(a.spec, t2); return m && m.full; });
      return { id: c.id, score: sc, d: sc - base, keeps, pow: (c.ro || {}).pow || 0 }; });
    out.sort((a, b) => (b.keeps - a.keeps) || b.score - a.score || b.pow - a.pow);
    return out.slice(0, k);
  };
  // Plan badge: hard counters (merged rating ▲▲▲) listed for this exact defense shape (full matches only).
  L.counterFlag = (team, src) => {
    const k = L.knownCounters(team, null, src).filter(x => x.full); if (!k.length) return null;
    const top = k[0]; return { name: top.name, hard: top.counters.filter(c => c.r >= 3).length, total: top.counters.length };
  };

  // ------------------------------------------------------------------ v23 counters x roster
  // Attacker power needed (as a share of the defense's power) for each punch rating. ▲ ratings follow the lists'
  // own scale; ▼▼ / ▼▼▼ have no stated number ("bigger edge"), so +20% / +30% are rough estimates.
  // v37 War Exhausted: defenders gain a stack after each win (−20% Armor/Damage/Focus/Resistance, +20% damage taken,
  // max 4 in war; MSF_REFERENCE §1). Rough effective power after k wins = power × 0.8^k (stat hit only; the extra
  // damage taken makes it worse, so treat as an upper bound).
  L.EXH = { f: 0.8, max: 4 };
  L.exhaustedPow = (pow, k) => (pow > 0 ? Math.round(pow * Math.pow(L.EXH.f, Math.max(0, Math.min(L.EXH.max, k)))) : 0);
  L.PUNCH = { 3: 0.8, 2: 0.9, 1: 0.95, 0: 1, '-1': 1.1, '-2': 1.2, '-3': 1.3 };
  L.punchNeed = (r, defPow) => (defPow > 0 && L.PUNCH[r] != null) ? Math.round(defPow * L.PUNCH[r]) : null;
  const rpow = id => ((D.byId[id] || {}).ro || {}).pow || 0;
  // lineup power from roster data; unowned members count 0 and are reported
  L.lineupPower = lineup => { const ids = (lineup || []).filter(Boolean); const un = ids.filter(id => !(D.byId[id] && D.byId[id].owned));
    return { pow: ids.reduce((t, id) => t + (D.byId[id] && D.byId[id].owned ? rpow(id) : 0), 0), n: ids.length, unowned: un }; };
  // Best lineup YOU can field for a community attack spec from owned characters (strongest first), skipping `exclude`
  // (e.g. characters placed on defense, who are locked for the war). Free slots ("+ 2", unlisted names) are filled with
  // the strongest remaining members of the spec's traits, then the strongest remaining character overall.
  // -> {ok, team, pow, flex (free-slot picks), missing:[labels]}
  L.fieldAttack = (spec, exclude) => {
    if (!spec) return null;
    const ex = new Set((exclude || []).filter(Boolean)), no = new Set(spec.no || []), team = [], missing = [];
    const usable = id => { const c = D.byId[id]; return !!(c && c.owned) && !ex.has(id) && !no.has(id) && !team.includes(id); };
    spec.c.forEach(id => { if (usable(id)) team.push(id); else missing.push(L.name(id)); });
    spec.t.forEach(([t, n]) => { const tr = D.traits[t]; const pool = ((tr && tr.m) || []).filter(id => usable(id) && !spec.c.includes(id)).sort((a, b) => rpow(b) - rpow(a));
      const take = pool.slice(0, n); team.push(...take); if (take.length < n) missing.push((n - take.length) + ' more ' + ((tr && tr.n) || t)); });
    const flex = [];
    if (!missing.length) {
      const free = Math.max(0, Math.min(spec.w + spec.u.filter(u => !/^no /.test(u)).length, 5 - team.length));
      const tm = new Set(spec.t.flatMap(([t]) => ((D.traits[t] || {}).m || [])));
      const pick = pool => pool.filter(usable).sort((a, b) => rpow(b) - rpow(a));
      for (let k = 0; k < free; k++) { const id = pick([...tm])[0] || pick(D.chars.map(c => c.id))[0]; if (!id) break; team.push(id); flex.push(id); }
    }
    return { ok: !missing.length && team.length > 0, team, pow: team.reduce((t, id) => t + rpow(id), 0), flex, missing };
  };
  // For a known counter row: can you field it (outside your defenders first), and is its power enough vs defPow?
  L.counterRoster = (spec, r, defPow, defenders) => {
    const free = L.fieldAttack(spec, defenders), any = (defenders || []).some(Boolean) ? L.fieldAttack(spec, []) : free;
    const need = L.punchNeed(r, defPow), use = free && free.ok ? free : null;
    return { free, any, need, usesDefenders: !use && !!(any && any.ok), enough: use && need != null ? use.pow >= need : null };
  };
  // Plan teams an attacker lineup is a listed counter to (full attack match vs a fully matched defense entry).
  // -> [{i, r, rs, split, def}] best rating first
  L.planThreats = (plan, att, src) => {
    if (!C || !(att || []).some(Boolean)) return [];
    const out = [];
    (plan || []).forEach((t, i) => { if (!(t || []).some(Boolean)) return;
      const k = L.knownCounters(t, att, src).filter(x => x.full); let best = null;
      k.forEach(x => x.counters.forEach(c => { if (c.yours && (!best || c.r > best.r)) best = { i, r: c.r, rs: c.rs, split: c.split, def: x.name, as: c.name }; }));
      if (best) out.push(best); });
    return out.sort((a, b) => b.r - a.r || a.i - b.i);
  };

  // ------------------------------------------------------------------ v25 plan threat sheet
  // Stand-in lineup for a community spec at max kits (any character, owned or not): named characters + the strongest
  // members (roster power, then name) of each trait; free slots stay empty. Same shape as build/calibrate.js.
  L.specLineup = spec => {
    if (!spec) return [];
    const team = [], no = new Set(spec.no || []);
    spec.c.forEach(id => { if (D.byId[id] && !team.includes(id)) team.push(id); });
    spec.t.forEach(([t, n]) => {
      const pool = ((D.traits[t] || {}).m || []).filter(id => D.byId[id] && !no.has(id) && !team.includes(id) && !spec.c.includes(id))
        .sort((a, b) => rpow(b) - rpow(a) || a.localeCompare(b));
      team.push(...pool.slice(0, n));
    });
    return team.slice(0, 5);
  };
  const pad5 = t => { const a = (t || []).filter(Boolean).slice(0, 5); while (a.length < 5) a.push(null); return a; };
  // Defense team -> its listed counters merged over every matching listing (one row per attack team, best rating),
  // brief = cheap (no kit reads). Full listings only when any match, otherwise the near ones knownCounters returns.
  // Each of the top `n` gets: wins-from power vs your team's power, whether a roster like yours can field it
  // (nothing excluded — this models the opponent, whose characters aren't locked by your defense), and the calibrated
  // kit read of your team vs that lineup (your field version if you can build it, else the max-kit stand-in).
  // Order: rating, then fieldable, then kit risk. -> null (no counters data / empty team) or
  // {full, listings:[{name, full, missing}], total, hard, pow:{pow,n,unowned}, top:[…], rows (brief only)}
  L.threatSheet = (team, src, lens, opts) => {
    opts = opts || {};
    if (!C || !(team || []).some(Boolean)) return null;
    const ks = L.knownCounters(team, null, src);
    const by = {};
    ks.forEach(x => x.counters.forEach(c => { const e = by[c.name];
      if (!e || c.r > e.r || (c.r === e.r && c.nsrc > e.nsrc)) by[c.name] = { name: c.name, r: c.r, rs: c.rs, split: c.split, nsrc: c.nsrc, spec: c.spec, def: x.name }; }));
    const rows = Object.values(by).sort((a, b) => b.r - a.r || b.nsrc - a.nsrc || a.name.localeCompare(b.name));
    const pow = L.lineupPower(team);
    const out = { full: ks.some(x => x.full), listings: ks.map(x => ({ name: x.name, full: x.full, missing: x.missing })), total: rows.length,
      hard: rows.filter(r => r.r >= 3).length, pow, top: [] };
    if (opts.brief) { out.rows = rows; return out; }
    const n = opts.n || 3, k = Math.max(n, opts.k || 10), def = pad5(team);
    out.top = rows.slice(0, k).map(c => {
      const field = L.fieldAttack(c.spec, []), lineup = field && field.ok ? field.team.slice() : L.specLineup(c.spec);
      const need = L.punchNeed(c.r, pow.pow);
      const v = lineup.length ? L.verdict(L.matchup(def, pad5(lineup), lens)) : null;
      return { ...c, need, field, lineup, stand: !(field && field.ok), enough: field && field.ok && need != null ? field.pow >= need : null,
        kit: v ? { label: v.label, risk: v.risk } : null };
    }).sort((a, b) => b.r - a.r || (b.stand ? 0 : 1) - (a.stand ? 0 : 1) || ((b.kit || {}).risk || 0) - ((a.kit || {}).risk || 0) || a.name.localeCompare(b.name))
      .slice(0, n);
    return out;
  };
  // ------------------------------------------------------------------ v27 meta resistance
  // The n attack teams the community lists rate against the most distinct defenses (enabled sources), as max-kit
  // stand-in lineups (L.specLineup). Only full 5-character shapes; same lineup listed twice counts once.
  // -> [{ai, name, n (defenses listed against), lineup}]
  L.metaAttacks = (src, n) => {
    if (!C) return [];
    const cnt = C.atts.map(() => new Set());
    C.pairs.forEach(p => { if (onSrc(p, src)) cnt[p[1]].add(p[0]); });
    const seen = new Set();
    return C.atts.map((a, ai) => ({ ai, name: a.name, n: cnt[ai].size, spec: a.spec })).filter(x => x.n > 0)
      .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
      .map(x => ({ ...x, lineup: L.specLineup(x.spec) })).filter(x => {
        if (x.lineup.length < 5) return false; const k = L.teamKey(x.lineup); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, n || 10).map(({ ai, name, n: k, lineup }) => ({ ai, name, n: k, lineup }));
  };
  const LAB_IX = { 'Holds up': 0, Contested: 1, Risky: 2 };
  // v31: kit risk pulled into the band of the listed label (lists lead, as everywhere else): Risky >= cut1,
  // Contested cut0..cut1-1, Holds up < cut0; unlisted rows keep their kit risk
  const effRisk = (risk, head) => { if (!head) return risk; const [c0, c1] = L.VERDICT_CUT;
    return head === 'Risky' ? Math.max(risk, c1) : head === 'Contested' ? Math.min(Math.max(risk, c0), c1 - 1) : Math.min(risk, c0 - 1); };
  // Defense team vs each meta attack: the listed rating for that exact pair leads (as in Matchup), else the calibrated
  // kit read. -> null for an empty team, else {rows:[{name, ai, lineup, head, kit, risk, listed}], hold, cont, risky,
  // avg (mean kit risk), worst (non-holds, worst first, up to 3), resist (2 per hold + 1 per contested; higher = better)}
  L.metaRead = (team, lens, src, metas) => {
    if (!(team || []).some(Boolean)) return null;
    metas = metas || L.metaAttacks(src, 10); const def = pad5(team);
    const rows = metas.map(x => {
      const v = L.verdict(L.matchup(def, pad5(x.lineup), lens)), lr = L.listedRating(def, x.lineup, src);
      return { name: x.name, ai: x.ai, lineup: x.lineup.slice(), head: lr ? L.ratingLabel(lr.r) : v.label, kit: v.label, risk: v.risk, listed: lr ? lr.r : null, eff: effRisk(v.risk, lr ? L.ratingLabel(lr.r) : null) };
    });
    const c = k => rows.filter(r => r.head === k).length;
    const hold = c('Holds up'), cont = c('Contested'), risky = c('Risky');
    const avg = rows.length ? Math.round(10 * rows.reduce((t, r) => t + r.risk, 0) / rows.length) / 10 : 0;
    return { rows, hold, cont, risky, avg, resist: 2 * hold + cont, n: rows.length };
  };
  // typical kit risk of each meta attack across a set of reads (e.g. the whole leaderboard) -> {ai: mean risk}.
  // The attacker's own synergy is the same for every defense, so "worse than typical" is what tells teams apart.
  L.metaBaseline = reads => { const t = {}, e = {}, n = {}; (reads || []).filter(Boolean).forEach(r => r.rows.forEach(x => { t[x.ai] = (t[x.ai] || 0) + x.risk; e[x.ai] = (e[x.ai] || 0) + (x.eff == null ? x.risk : x.eff); n[x.ai] = (n[x.ai] || 0) + 1; }));
    const out = {}, eff = {}; Object.keys(t).forEach(k => { out[k] = Math.round(10 * t[k] / n[k]) / 10; eff[k] = e[k] / n[k]; });
    Object.defineProperty(out, 'eff', { value: eff, enumerable: false }); return out; };
  // worst meta matchups (non-holds): worse label first, then listed rating, then kit risk. Each row gets
  // d = risk - that attack's baseline (null without one) so the UI can flag where this team is unusually weak/strong.
  L.metaWorst = (read, base, k) => {
    if (!read) return [];
    const d = x => base && base[x.ai] != null ? Math.round(10 * (x.risk - base[x.ai])) / 10 : null;
    return read.rows.filter(x => x.head !== 'Holds up').map(x => ({ ...x, d: d(x) }))
      .sort((a, b) => LAB_IX[b.head] - LAB_IX[a.head] || (b.listed == null ? -9 : b.listed) - (a.listed == null ? -9 : a.listed) ||
        b.risk - a.risk || a.name.localeCompare(b.name)).slice(0, k || 3);
  };
  // where this team stands out against the typical defense: weak = biggest risk above baseline (>= gap, default 4),
  // strong = biggest below (<= -gap). -> {weak, strong} rows with d, or nulls
  L.metaSpots = (read, base, gap) => {
    gap = gap == null ? 4 : gap; if (!read || !base) return { weak: null, strong: null };
    const rs = read.rows.filter(x => base[x.ai] != null).map(x => ({ ...x, d: Math.round(10 * (x.risk - base[x.ai])) / 10 }));
    const w = rs.slice().sort((a, b) => b.d - a.d)[0], s = rs.slice().sort((a, b) => a.d - b.d)[0];
    return { weak: w && w.d >= gap ? w : null, strong: s && s.d <= -gap ? s : null };
  };
  // sort comparator: better resistance first (resist desc, fewer risky, lower mean kit risk)
  L.metaCmp = (a, b) => (b.resist - a.resist) || (a.risky - b.risky) || (a.avg - b.avg);
  // v31 meta-relative standing. Absolute labels skew Risky against meta attacks (their own synergy term is the same
  // for every defense), so compare with the typical team instead: rel = mean over meta attacks of (effective risk − that
  // attack's baseline); effective risk = kit risk held inside the listed label's band where the lists rate the pair. Cut ±1.2 ≈ the leaderboard's quartiles (2026-11-19, effective risk: q25 −1.2 / q75 +1.2 own, −1.1 / +1.2 max;
  // rel orders teams like hold/contested resistance 87% of the time).
  // -> null without a usable baseline (under half the rows covered), else {rel, tier: tough|avg|soft, label, better,
  // worse (attacks ≥3 below / above typical), n}
  L.META_REL_CUT = 1.2;
  L.META_REL_LABEL = { tough: 'Tougher than most', avg: 'About average', soft: 'Softer than most' };
  L.metaRel = (read, base, cut) => {
    if (!read || !base || !read.rows || !read.rows.length) return null;
    cut = cut == null ? L.META_REL_CUT : cut;
    const B = base.eff || base;
    const ds = read.rows.filter(x => B[x.ai] != null).map(x => (x.eff == null ? x.risk : x.eff) - B[x.ai]);
    if (ds.length * 2 < read.rows.length) return null;
    const rel = Math.round(10 * ds.reduce((t, d) => t + d, 0) / ds.length) / 10;
    const tier = rel <= -cut ? 'tough' : rel >= cut ? 'soft' : 'avg';
    return { rel, tier, label: L.META_REL_LABEL[tier], better: ds.filter(d => d <= -3).length, worse: ds.filter(d => d >= 3).length, n: ds.length };
  };
  // sort: most below typical first (null last)
  L.metaRelCmp = (a, b) => (a ? a.rel : 99) - (b ? b.rel : 99);

  // ------------------------------------------------------------------ v29 plan vs meta
  // One plain line for a meta read (Copy threats, Discord): counts, mean kit risk, up to 2 worst matchups.
  L.metaLine = (read, base) => {
    if (!read || !read.n) return '';
    const w = L.metaWorst(read, base, 2).map(x => `${x.name} ${x.listed != null ? L.R_SYM[x.listed] : x.head === 'Risky' ? 'risky' : 'contested'}`);
    const mr = L.metaRel(read, base);
    return `vs meta ${read.n}: ${read.hold} hold · ${read.cont} contested · ${read.risky} risky · avg risk ${read.avg}` +
      (mr ? ` · ${mr.label.toLowerCase()} (${mr.rel > 0 ? '+' : ''}${mr.rel} vs typical)` : '') + (w.length ? ` · worst: ${w.join(', ')}` : ' · holds vs all');
  };
  // Whole plan vs each meta attack: reads[i] = L.metaRead of plan team i (null = skipped).
  // -> [{ai, name, lineup, n (teams read), hold, cont, risky, holds: [team indices that hold, lowest kit risk first]}]
  // sorted so the attacks that beat most of the plan come first (fewest holds, most risky, higher mean risk).
  L.planMeta = reads => {
    const by = {};
    (reads || []).forEach((r, i) => { if (!r) return; r.rows.forEach(x => {
      const o = by[x.ai] || (by[x.ai] = { ai: x.ai, name: x.name, lineup: x.lineup, n: 0, hold: 0, cont: 0, risky: 0, sum: 0, h: [] });
      o.n++; o.sum += x.risk; if (x.head === 'Holds up') { o.hold++; o.h.push([i, x.risk]); } else if (x.head === 'Contested') o.cont++; else o.risky++; }); });
    return Object.values(by).map(o => ({ ai: o.ai, name: o.name, lineup: o.lineup, n: o.n, hold: o.hold, cont: o.cont, risky: o.risky,
      avg: Math.round(10 * o.sum / o.n) / 10, holds: o.h.sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(x => x[0]) }))
      .sort((a, b) => a.hold - b.hold || b.risky - a.risky || b.avg - a.avg || a.name.localeCompare(b.name));
  };
  // rank of each read among the set by L.metaCmp (1 = most resistant; ties share a rank) -> array aligned with reads (null kept)
  L.metaRanks = reads => {
    const ix = (reads || []).map((r, i) => r ? i : -1).filter(i => i >= 0).sort((a, b) => L.metaCmp(reads[a], reads[b]) || a - b);
    const out = (reads || []).map(() => null);
    ix.forEach((i, k) => { out[i] = k && !L.metaCmp(reads[ix[k - 1]], reads[i]) ? out[ix[k - 1]] : k + 1; });
    return out;
  };

  // Discord-friendly plain text for a set of sheets: [{title, team, sheet, meta?, base?}]
  L.threatText = items => items.map(({ title, team, sheet, meta, base, rooms, sea }) => {
    const ml = meta ? '\n  ' + L.metaLine(meta, base) : '';
    const sl = rooms || (sea && sea.length) ? '\n  season: ' + [rooms ? 'rooms vs meta ' + L.roomLine(rooms) : '', ...(sea || []).map(x => x.text)].filter(Boolean).join(' · ') : '';
    return threatBlock(title, team, sheet) + ml + sl;
  }).join('\n\n');
  const threatBlock = (title, team, sheet) => {
    const head = `${title}: ${(team || []).filter(Boolean).map(L.name).join(', ')}`;
    if (!sheet || !sheet.total) return head + '\n  no community listing';
    const lines = [head + (sheet.full ? '' : `\n  closest listing${sheet.listings.length > 1 ? 's' : ''}: ${sheet.listings.map(x => `${x.name} (needs ${x.missing.join(', ')})`).join('; ')}`)];
    sheet.top.forEach(t => lines.push(`  ${L.R_SYM[t.r]} ${t.name}` + (t.need != null ? ` — wins from ~${(t.need / 1e6).toFixed(2)}M` : '') +
      (t.kit ? ` · kit ${t.kit.label} ${t.kit.risk}` : '') + (t.stand ? '' : ` · ours ${(t.field.pow / 1e6).toFixed(2)}M${t.enough === true ? ' ✓' : t.enough === false ? ' short' : ''}`)));
    if (sheet.total > sheet.top.length) { const more = sheet.hard - sheet.top.filter(t => t.r >= 3).length; lines.push(`  +${sheet.total - sheet.top.length} more listed${more ? ` (${more} more at ▲▲▲)` : ''}`); }
    return lines.join('\n');
  };

  // v53 character page: plain kit facts from L.metrics -> [{s: short summary word, l: plain pill text, cls}]
  L.kitFacts = m => {
    const out = [];
    if (!m) return out;
    if (m.ultFirst) out.push({ s: 'ultimate on turn one', l: 'Ultimate ready on turn one', cls: 'ok' });
    if (m.gated) out.push({ s: `${m.gated} line${m.gated > 1 ? 's' : ''} need a teammate`, l: `${m.gated} line${m.gated > 1 ? 's' : ''} only work with the right teammate`, cls: 'warn' });
    else out.push({ s: 'works with anyone', l: 'Works with anyone — no line needs a teammate', cls: 'ok' });
    if (m.reactive) out.push({ s: `${m.reactive} reactive`, l: `${m.reactive} line${m.reactive > 1 ? 's react' : ' reacts'} to the enemy (counter, assist, on hit…)`, cls: '' });
    if (m.firstTurn) out.push({ s: `speed ${m.firstTurn}`, l: `Speed on turn one: ${m.firstTurn}`, cls: '' });
    if (m.spawnFill) out.push({ s: `+${m.spawnFill}% bar`, l: `Starts with +${m.spawnFill}% speed bar`, cls: '' });
    if (m.ultCost != null) out.push({ s: `ult ${m.ultCost}`, l: `Ultimate costs ${m.ultCost} energy (starts with ${m.startEnergy})`, cls: '' });
    return out;
  };
  L.kitSummary = m => L.kitFacts(m).slice(0, 3).map(f => f.s).join(' · ');
  // v53 (L.bestAt): the roles a character is best at -> 'Disruptor 5 · Reactive 5 · Burst 5' (level 4+; else the top two)
  L.bestAt = r => {
    const ks = L.ROLES.filter(R => (r[R] || 0) > 0).sort((a, b) => (r[b] || 0) - (r[a] || 0) || L.ROLES.indexOf(a) - L.ROLES.indexOf(b));
    const hi = ks.filter(R => r[R] >= 4);
    const sh = hi.length ? hi : ks.slice(0, 2);
    return sh.slice(0, 3).map(R => `${R} ${r[R]}`).join(' · ') + (sh.length > 3 ? ` · +${sh.length - 3}` : '') || 'no clear role';
  };
  // v55 (L.npWhy): a Next-pick candidate's reasons in plain words -> {good:[..], bad:[..]}
  L.npWhy = r => {
    const g = [], pl = (n, a, b) => n === 1 ? a : b;
    if (!r) return { good: g, bad: [] };
    if (r.bias) g.push('same team');
    if (r.unlocked) g.push(`switches on ${r.unlocked} ${pl(r.unlocked, 'line', 'lines')}`);
    if (r.progress) g.push(r.progress === 1 ? 'a team bonus gets closer' : `${r.progress} team bonuses get closer`);
    if (r.linksOut) g.push(`helps the team ${r.linksOut} ${pl(r.linksOut, 'way', 'ways')}`);
    if (r.linksIn) g.push(`gets ${r.linksIn} ${pl(r.linksIn, 'boost', 'boosts')}`);
    const nr = r.newRoles || [];
    if (nr.length) g.push('adds ' + nr.slice(0, 2).join(', ') + (nr.length > 2 ? ` +${nr.length - 2}` : ''));
    const bad = (r.conflictWith || []).map(x => 'clashes with ' + L.name(x));
    return { good: g, bad };
  };

  // ================================================================== v61 focus: my half of the Medbay + my war attacks
  // Assumptions (labelled in the app): attackers see your first 4 squads (placement order); reinforcements are characters,
  // a full second wave of up to 5 behind one squad; one defensive combat mod per squad.
  L.WAR.visible = 4; L.WAR.reinfPerSquad = 5;
  const ownedId = id => !!(id && D.byId[id] && D.byId[id].owned);
  // rules that reach my room: its own [ROOM]/[ADJACENT] rule, the [ADJACENT] rules of the rooms next to it, [GLOBAL] rules
  L.myRoomRules = (room, neighbors, destroyed) => { const X = new Set(destroyed || []), nb = new Set(neighbors || []), out = [];
    Object.entries(L.WAR.rooms).forEach(([rid, R]) => { if (!R.rule || X.has(rid)) return;
      R.rule.forEach(ru => { const hit = ru.sc === 'global' || (rid === room && ru.sc !== 'global') || (ru.sc === 'adj' && nb.has(rid));
        if (hit) out.push(Object.assign({ from: rid }, ru)); }); });
    return out; };
  L.defaultNeighbors = (kind, room) => { const Lo = L.WAR.layouts[kind] || L.WAR.layouts.doom, i = Lo.arr.indexOf(room); return i < 0 ? [] : L.warGrid(kind).adj(i).map(j => Lo.arr[j]); };
  L.defaultFloor = (kind, room) => { const Lo = L.WAR.layouts[kind] || L.WAR.layouts.doom, i = Lo.arr.indexOf(room); return i < 0 ? 0 : L.warGrid(kind).floorOf(i); };
  // where each character is used: defense squads (first `slots`), reinforcements, attack teams
  L.usage = (plan, slots, reinf, atk) => { const m = new Map(), add = (id, u) => { if (!id) return; if (!m.has(id)) m.set(id, []); m.get(id).push(u); };
    (plan || []).slice(0, slots).forEach((t, i) => (t || []).forEach(id => add(id, { k: 'def', i })));
    Object.entries(reinf || {}).forEach(([i, ids]) => { if (+i < slots) (ids || []).forEach(id => add(id, { k: 'rf', i: +i })); });
    (atk || []).forEach((t, i) => (t || []).forEach(id => add(id, { k: 'atk', i })));
    return m; };
  L.defenseIds = (plan, slots, reinf) => { const o = []; (plan || []).slice(0, slots).forEach(t => (t || []).forEach(id => id && o.push(id)));
    Object.entries(reinf || {}).forEach(([i, ids]) => { if (+i < slots) (ids || []).forEach(id => id && o.push(id)); }); return o; };
  // things to fix on my defense: duplicates, empty / short squads, offense kits, unowned, unused mods / reinforcement places
  L.defenseIssues = st => { const { plan, slots, reinf, assign, tech } = st; const T = L.warTech(tech), out = [];
    const seen = new Map(); L.defenseIds(plan, slots, reinf).forEach(id => seen.set(id, (seen.get(id) || 0) + 1));
    const dup = [...seen].filter(([, n]) => n > 1).map(([id]) => id); if (dup.length) out.push({ k: 'dup', sev: 2, ids: dup, t: dup.length + ' character' + (dup.length > 1 ? 's are' : ' is') + ' placed twice' });
    const sq = (plan || []).slice(0, slots); const empty = slots - sq.filter(t => (t || []).some(Boolean)).length;
    if (empty > 0) out.push({ k: 'empty', sev: 1, n: empty, t: empty + ' empty squad slot' + (empty > 1 ? 's' : '') });
    const short = sq.map((t, i) => ({ i, n: (t || []).filter(Boolean).length })).filter(x => x.n && x.n < 5); if (short.length) out.push({ k: 'short', sev: 1, idx: short.map(x => x.i), t: short.length + ' squad' + (short.length > 1 ? 's' : '') + ' under 5 characters' });
    const off = sq.map((t, i) => ({ i, t })).filter(x => (x.t || []).filter(Boolean).length >= 3 && L.teamLean(x.t).lean === 'offense'); if (off.length) out.push({ k: 'offense', sev: 1, idx: off.map(x => x.i), t: off.length + ' offense kit' + (off.length > 1 ? 's' : '') + ' on defense' });
    const oc = [...seen.keys()].filter(id => ownedId(id) && L.isOffenseChar && L.isOffenseChar(id)); if (oc.length) out.push({ k: 'offchar', sev: 1, ids: oc, t: oc.length + ' offense character' + (oc.length > 1 ? 's' : '') + ' on defense' });
    const un = [...seen.keys()].filter(id => !ownedId(id)); if (un.length) out.push({ k: 'unowned', sev: 2, ids: un, t: un.length + ' character' + (un.length > 1 ? 's' : '') + ' you don’t own' });
    const mods = T.defMods.filter(m => !(assign && assign[m.k] != null && assign[m.k] < slots && (plan[assign[m.k]] || []).some(Boolean))); if (mods.length) out.push({ k: 'mods', sev: 0, n: mods.length, t: mods.length + ' combat mod' + (mods.length > 1 ? 's' : '') + ' not on a squad' });
    const rUsed = Object.entries(reinf || {}).filter(([i]) => +i < slots).reduce((t, [, a]) => t + (a || []).filter(Boolean).length, 0); if (T.reinf > rUsed) out.push({ k: 'reinf', sev: 0, n: T.reinf - rUsed, t: (T.reinf - rUsed) + ' reinforcement place' + (T.reinf - rUsed > 1 ? 's' : '') + ' free' });
    return out; };
  // ---- recommendation: defense first. Offensive kits (clearly WAR OFFENSE) are kept for attack; the best defense scores
  // (team score × small season boost for this season's defense traits) fill the squads, then whole reinforcement teams.
  // Candidates: your saved squads + the best build of every team trait (rebuilt without used characters when they collide).
  L.seasonBoost = team => { const ids = (team || []).filter(Boolean); if (!ids.length) return 0; let t = 0;
    ids.forEach(id => { t += L.WAR.globalDef.filter(g => g.stat && g.traits.some(tr => L.hasTrait(id, tr))).reduce((a, g) => a + g.stat, 0); }); return t / ids.length; };
  L.defValue = (team, opts) => L.teamStrength(team, opts).v;   // v62: roster-first (see L.teamStrength)
  L.recommendDefense = opts => {
    opts = opts || {}; const slots = opts.slots || 10, nReinfTeams = Math.floor((opts.reinfCap || 0) / L.WAR.reinfPerSquad), want = slots + nReinfTeams;
    const t0 = Date.now(); const norm = t => (t || []).filter(ownedId); const vo = { floorPct: opts.floorPct != null ? opts.floorPct : 15, src: opts.src || {} };
    const offC = new Set(D.chars.filter(c => c.owned && L.isOffenseChar(c.id)).map(c => c.id));
    const cand = [], seen = new Set(), push = (t, src, trait) => { const ids = norm(t); if (ids.length !== 5) return null; const k = L.teamKey(ids); if (seen.has(k)) return null; seen.add(k);
      const c = { t: ids, key: k, src, trait, lean: L.teamLean(ids) }; cand.push(c); return c; };
    (opts.keep || []).forEach(t => push(t, 'keep'));
    (opts.saved || []).forEach(t => push(t, 'saved')); (opts.atk || []).forEach(t => push(t, 'attack'));
    // real teams only: no promotion pseudo-trait, and the build must have 3+ of one team (not a mixed bag)
    // v64: a real team = 3+ of one NARROW team (umbrella groups like Spider-Verse / Avenger / X-Men don't count)
    const realTeam = ids => { const b = L.baseTeam(ids); if (!b.umb && b.n >= 3) return true; const DRx = refs().defRef || 0; return ids.filter(id => plugTier(id) && L.charPow(id) >= 0.7 * DRx).length >= 4; };
    const U = L.umbrellas(), pw = id => L.charPow(id);
    // per team: the kit-first build plus the highest-power whole teams (top 5 by power, and the 6th/7th swapped in)
    const DR = L.defRef(), strong = D.chars.filter(c => c.owned && !offC.has(c.id)).map(c => c.id).sort((x, y) => pw(y) - pw(x)).slice(0, 40);
    const buildsFor = (tt, used0, noKit) => { const out = []; const pool = (tt.pool || []).filter(id => !offC.has(id) && !(used0 && used0.has(id)));
      const top = pool.slice().sort((x, y) => pw(y) - pw(x)).slice(0, 6);
      if (pool.length >= 5) { const b = noKit ? null : L.bestTraitTeam(Object.assign({}, tt, { pool }), 'own', 2); if (b && b.team.filter(Boolean).length === 5) out.push(b.team.filter(Boolean));
        out.push(top.slice(0, 5)); if (top.length === 6) for (let k = 0; k < 5; k++) out.push(top.filter((x, j) => j !== k)); }
      // 4+1 when the team has four strong members and no strong fifth: the outsider that lifts those four most
      if (top.length >= 4 && top.slice(0, 4).reduce((t, id) => t + pw(id), 0) / 4 >= 0.6 * DR && (top.length === 4 || pw(top[4]) < 0.55 * DR)) {
        const core = top.slice(0, 4); let bo = null; strong.filter(id => !core.includes(id) && !(tt.pool || []).includes(id) && !(used0 && used0.has(id))).slice(0, 15).forEach(id => {
          const st = L.teamStrength([...core, id], vo); if ((!bo || st.v > bo.v) && st.coh.n >= 4) bo = { v: st.v, t: [...core, id] }; }); if (bo) out.push(bo.t); }
      return out.filter(t => t.length === 5 && realTeam(t)); };
    const keepKeys = new Set((opts.keep || []).map(t => L.teamKey(norm(t))));
    // 1) offense kits you actually run (saved squads / attack teams) stay on attack; trait builds with offense kits are only
    //    left out of defense (kept squads are never taken)
    const used = new Set(), offense = [];
    (opts.keep || []).forEach(t => norm(t).forEach(id => used.add(id)));
    // v66 live plan: characters you already placed (partial squads, reinforcements) are never taken
    (opts.exclude || []).forEach(id => used.add(id));
    cand.filter(c => c.lean.lean === 'offense' && !keepKeys.has(c.key) && c.src !== 'trait').sort((a, b) => b.lean.off - a.lean.off).forEach(c => { if (c.t.some(id => used.has(id))) return; c.t.forEach(id => used.add(id)); offense.push(c); });
    const reserved = new Set(used); (opts.keep || []).forEach(t => norm(t).forEach(id => reserved.delete(id)));
    // v64: team builds after the attack reservation, so a team missing one attack-kept member is offered as its 4+1
    const ttl = L.traitTeamList('own', [...offC]).filter(tt => !/PROMOTION/.test(tt.id) && !U.has(tt.id));
    ttl.forEach(tt => { buildsFor(tt).forEach(t => push(t, 'trait', tt.id)); if (tt.pool.some(id => used.has(id))) buildsFor(tt, used, true).forEach(t => push(t, 'trait', tt.id)); });
    // v66 plugs: every team's strongest four + each of your built defensive plugs (Savage Land + Blue Marvel…), and squads of
    // plugs alone (community-listed: Odin + Knull + Super Skrull + …) — the whole-defense search decides where each plug counts most
    // v72 home team first: a plug who is a KEY player of his own team (Knull in Symbiote Six) isn't lent to other teams while
    // that team can field four more built members — the stronger plug scores (impact weighting) otherwise strip the home team
    const homeKey = id => (D.byId[id].tr || []).some(tid => { const tr = D.traits[tid]; if (!tr || tr.cat !== 'Traits' || U.has(tid)) return false; const R = L.teamRoles(tid), r = R && R.rows[id];
      return !!(r && r.role === 'key') && (tr.m || []).filter(m => m !== id && ownedId(m) && !offC.has(m) && !used.has(m) && pw(m) >= 0.55 * DR).length >= 4; });
    const plugIds = D.chars.filter(c => c.owned && plugTier(c.id) && !offC.has(c.id) && !used.has(c.id) && L.charPow(c.id) >= 0.7 * DR && !homeKey(c.id)).map(c => c.id).sort((x, y) => pw(y) - pw(x)).slice(0, 10);
    ttl.forEach(tt => { const pool = (tt.pool || []).filter(id => !offC.has(id) && !used.has(id)); const top5 = pool.slice().sort((x, y) => pw(y) - pw(x)).slice(0, 5);
      // v69: the four kept are the team's best five minus its most replaceable member (flex first, never a key player)
      //      — with a flex member (community / your plans) only flex members make way; otherwise the two least important core
      const K5 = top5.length === 5 ? L.keyPlayers(top5) : null, so = top5.length === 5 ? L.swapOrder(top5) : [];
      const fl = K5 ? K5.rows.filter(x => x.role === 'flex').map(x => x.id) : [], drops = top5.length === 5 ? (fl.length ? fl : so.slice(0, 2)) : [null];
      drops.forEach(drop => { const core = top5.filter(id => id !== drop).slice(0, 4);
        if (core.length < 4 || core.reduce((t, id) => t + pw(id), 0) / 4 < 0.55 * DR) return;
        plugIds.filter(id => !core.includes(id) && !pool.includes(id) && (pool.length < 5 || L.kitBreakF(L.kitBreak([...core, id], 'def')) === 1)).map(id => ({ id, v: L.teamStrength([...core, id], vo).v })).sort((a, b) => b.v - a.v).slice(0, 2).forEach(x => push([...core, x.id], 'trait', tt.id)); }); });
    if (plugIds.length >= 5) { push(plugIds.slice(0, 5), 'plugs'); if (plugIds[5]) for (let k = 0; k < 5; k++) push(plugIds.slice(0, 6).filter((x, j) => j !== k), 'plugs'); }
    // 2) lazy greedy over defense candidates
    const picks = (opts.keep || []).map(t => norm(t)).filter(t => t.length).map(t => ({ t, v: L.defValue(t, vo), src: 'keep', key: L.teamKey(t) }));
    // offense characters never go on defense (v62): saved squads with one are left out; trait builds are made without them
    const q = cand.filter(c => c.lean.lean !== 'offense' && !keepKeys.has(c.key) && !c.t.some(id => offC.has(id)) && realTeam(c.t)).map(c => Object.assign(c, { v: L.defValue(c.t, vo) }));
    let rebuilds = 0; const allQ = q.slice();
    while (picks.length < want && q.length) {
      q.sort((a, b) => b.v - a.v); const c = q.shift();
      if (!c.t.some(id => used.has(id))) { c.t.forEach(id => used.add(id)); picks.push(c); continue; }
      if (c.src === 'trait' && rebuilds < 120 && !c.rb) { rebuilds++; const tr = D.traits[c.trait]; const pool = (tr.m || []).filter(id => ownedId(id) && !used.has(id) && !offC.has(id));
        buildsFor({ id: c.trait, n: tr.n, pool }).forEach(ids => { const k = L.teamKey(ids); if (seen.has(k)) return; seen.add(k); const lean = L.teamLean(ids);
          if (lean.lean !== 'offense') { const nc = { t: ids, key: k, src: 'trait', trait: c.trait, lean, rb: 1, v: L.defValue(ids, vo) }; q.push(nc); allQ.push(nc); } }); }
    }
    // v64 local search: a team that scores a bit higher can still cost more than it adds when it breaks up one or two other
    // whole teams (Spider-Man + four Symbiote Six broke Amazing Avengers AND Symbiote Six). Try each strong candidate in place of
    // the picks it collides with, refill the freed slots, keep it when the whole defense gets stronger.
    allQ.sort((a, b) => b.v - a.v); const tot = ps => ps.reduce((t, p) => t + p.v, 0);
    const fill = base => { const u = new Set([...reserved, ...base.flatMap(p => p.t)]); const out = base.slice();
      for (const c of allQ) { if (out.length >= want) break; if (out.includes(c) || c.t.some(id => u.has(id))) continue; out.push(c); c.t.forEach(id => u.add(id)); } return out; };
    let cur = picks.slice(), curV = tot(cur), swaps = 0;
    for (let it = 0; it < 40; it++) { let imp = false;
      for (const c of allQ.slice(0, 90)) { if (cur.includes(c) || c.t.some(id => reserved.has(id))) continue; const X = cur.filter(p => p.t.some(id => c.t.includes(id)));
        if (!X.length || X.length > 2 || X.some(p => p.src === 'keep')) continue; const nx = fill(cur.filter(p => !X.includes(p)).concat(c)); const v = tot(nx);
        if (nx.length >= Math.min(want, cur.length) && v > curV * 1.003) { cur = nx; curV = v; imp = true; swaps++; break; } }
      if (!imp) break; }
    picks.length = 0; cur.sort((a, b) => (b.src === 'keep') - (a.src === 'keep') || b.v - a.v).forEach(p => picks.push(p));
    used.clear(); reserved.forEach(id => used.add(id)); picks.forEach(p => p.t.forEach(id => used.add(id)));
    // v64 upgrade pass: a member far below the rest (old base-stat tier, under-built, a 0.2M placeholder) is swapped for the free
    // character that lifts the squad most — only if the squad stays a whole team, a 4+1, or a listed lineup
    let ups = 0; const freeIds = () => D.chars.filter(ch => ch.owned && !used.has(ch.id) && !offC.has(ch.id)).map(ch => ch.id).sort((x, y) => pw(y) - pw(x)).slice(0, 30);
    picks.forEach(p => { if (p.src === 'keep') return; for (let round = 0; round < 2; round++) { const st = L.teamStrength(p.t, vo); const wk = st.weak.filter(w => (w.e < 0.6 || w.low) && !L.isKeyIn(p.t, w.id)).sort((x, y) => x.e - y.e)[0]; if (!wk) break;
      let best = null; freeIds().forEach(id => { const t = p.t.map(x => x === wk.id ? id : x); const s2 = L.teamStrength(t, vo); const kit = s2.coh.extras.every(x => x.why === 'kit');
        const same = s2.coh.n > st.coh.n || (s2.coh.kind === 'pure' && st.coh.kind === 'pure');
        if (s2.coh.kit && s2.coh.kit.off && !(st.coh.kit && st.coh.kit.off)) return;
        if (s2.coh.n >= Math.min(4, st.coh.n) && !s2.coh.base.umb && s2.v > st.v * (same || kit ? 1.04 : wk.e < 0.5 ? 1.1 : 9) && (!best || s2.v > best.v)) best = { t, v: s2.v, id }; });
      if (!best) break; used.delete(wk.id); used.add(best.id); p.t = best.t; p.v = best.v; p.key = L.teamKey(best.t); (p.up || (p.up = [])).push({ out: wk.id, in: best.id }); ups++; } });
    // v67/v68 plug pass (Andrew: "work the special characters in where we can as long as it helps more than it hurts"): a built
    // plug left free (S, A or B) takes the place of the member who adds least — a weak link first, else the one who switches on
    // the fewest of the others' abilities (in-game synergy count) — never the squad's only Taunter / healer / reviver, never
    // where the kit's member count breaks. It must add 1.5% (S/A) or 4% (B) to that squad.
    let plugMoves = 0; const uniq = (t, id) => { const f = placeFeat(id); return (f.taunt && t.filter(x => x !== id && placeFeat(x).taunt).length === 0) || (f.protect && t.filter(x => x !== id && placeFeat(x).protect).length === 0); };
    // v69 key-player pass: a squad's key player sitting free comes in — for an outsider first, then a flex member, then core —
    // as long as the kit holds and the squad keeps 90% of its score (the score undervalues what key players carry: Kahhori's
    // War speed-bar lock lost out to Jessica Jones on raw numbers)
    let keyMoves = 0;
    picks.forEach(p => { if (p.src === 'keep') return; for (let r = 0; r < 2; r++) { const K = L.keyPlayers(p.t); if (!K) break; const R = L.teamRoles(K.tid);
      const want0 = Object.values(R.rows).filter(x => x.role === 'key' && !p.t.includes(x.id) && ownedId(x.id) && !used.has(x.id) && !offC.has(x.id) && pw(x.id) >= 0.6 * DR).map(x => x.id).sort((a, b) => pw(b) - pw(a));
      if (!want0.length) break; let best = null;
      want0.forEach(kid => { const outs = K.rows.filter(x => x.role === 'out' || x.role === 'plug').map(x => x.id).concat(K.rows.filter(x => L.canReplace(p.t, x.id, kid) && x.role !== 'out' && x.role !== 'plug').map(x => x.id));
        outs.forEach((out, oi) => { const t = p.t.map(x => x === out ? kid : x); if (!realTeam(t) || L.kitBreakF(L.kitBreak(t, 'def')) < 1) return; const v = L.defValue(t, vo);
          if (v >= 0.9 * p.v && (!best || v > best.v + 1e-9)) best = { t, v, out, kid }; }); });
      if (!best) break; used.delete(best.out); used.add(best.kid); p.t = best.t; p.v = best.v; p.key = L.teamKey(best.t); (p.up || (p.up = [])).push({ out: best.out, in: best.kid, key: true }); keyMoves++; } });
    // best placement of all free plugs at once (a plug per squad per round, max total gain — greedy put Blue Marvel where
    // Super Skrull fit better and left Super Skrull nowhere)
    for (let round = 0; round < 2; round++) {
      const free = D.chars.filter(c => c.owned && plugTier(c.id) && !used.has(c.id) && !offC.has(c.id) && L.charPow(c.id) >= 0.7 * DR).map(c => c.id).sort((x, y) => 'SAB'.indexOf(plugTier(x)) - 'SAB'.indexOf(plugTier(y)) || pw(y) - pw(x)).slice(0, 6);
      if (!free.length) break; const G = free.map(() => ({}));
      picks.forEach((p, pi) => { if (p.src === 'keep') return; const st = L.teamStrength(p.t, vo), sy = L.synCounts(p.t), wk = new Set(st.weak.filter(w => w.low || w.e < 0.8).map(w => w.id));
        // v69: only a flex member (who the community / your plans take out) or, with a higher bar, a core member — never a key
        // player (owns the team's member-count line, named in teammates' kits, the engine, the only Taunt / healer / reviver)
        const K = L.keyPlayers(p.t);
        const outsAll = K ? p.t.filter(id => !plugTier(id)) : p.t.filter(id => !uniq(p.t, id) && !plugTier(id)).sort((x, y) => wk.has(y) - wk.has(x) || (sy[x] || 0) - (sy[y] || 0) || pw(x) - pw(y));
        free.forEach((pid, fi) => { if (p.t.includes(pid)) return;
          const el = outsAll.map(out => ({ out, c: K ? L.canReplace(p.t, out, pid) : { tier: 'any' } })).filter(x => x.c), anyFlex = el.some(x => x.c.tier === 'flex');
          el.filter(x => !anyFlex || x.c.tier === 'flex').forEach(({ out, c }) => { const bar = (plugTier(pid) === 'B' ? 0.04 : 0.015) * (c.tier === 'core' ? 2 : 1); const t = p.t.map(x => x === out ? pid : x); if (!realTeam(t) || L.kitBreakF(L.kitBreak(t, 'def')) < 1) return;
            // a whole team takes one plug (4+1); a 4+1 doesn't become 3+2 unless it is all plugs
            if (L.baseTeam(t).n < 4 && t.filter(x => plugTier(x)).length < 4) return; const v = L.defValue(t, vo), g = v - p.v;
            if (g > bar * p.v && (!G[fi][pi] || g > G[fi][pi].g)) G[fi][pi] = { t, v, g, out, pid }; }); }); });
      const MEMO = new Map(); const solve = (fi, mask) => { if (fi >= free.length) return { s: 0, a: [] }; const k = fi + '|' + mask; if (MEMO.has(k)) return MEMO.get(k);
        let best = solve(fi + 1, mask); Object.entries(G[fi]).forEach(([pi, m]) => { const bit = 1n << BigInt(pi); if (mask & bit) return; const r = solve(fi + 1, mask | bit); if (r.s + m.g > best.s) best = { s: r.s + m.g, a: r.a.concat([[+pi, m]]) }; });
        MEMO.set(k, best); return best; };
      const sol = solve(0, 0n); if (!sol.a.length) break;
      sol.a.forEach(([pi, m]) => { const p = picks[pi]; used.delete(m.out); used.add(m.pid); p.t = m.t; p.v = m.v; p.key = L.teamKey(m.t); (p.up || (p.up = [])).push({ out: m.out, in: m.pid, plug: true }); plugMoves++; }); }
    const squads = picks.slice(0, slots), rteams = picks.slice(slots, want);
    // 3) order: the first 4 (seen first) = your strongest: official hold % (Scopely war stats; kit estimate when unlisted)
    //    blended with value, fewer hard counters breaking ties; the rest by value
    const src = opts.src || {};
    squads.forEach(c => { c.st = L.teamStrength(c.t, vo); c.hard = c.st.hard; c.lean = c.lean || L.teamLean(c.t); c.score = L.teamScore(c.t, 'own').score; c.season = L.seasonBoost(c.t); });
    // v62: seen first = your strongest by your own builds (no all-player hold rates)
    const byFront = squads.slice().sort((a, b) => b.v - a.v || a.hard - b.hard);
    const front = byFront.slice(0, Math.min(L.WAR.visible, squads.length)), rest = squads.filter(c => !front.includes(c)).sort((a, b) => b.v - a.v);
    const order = [...front, ...rest];
    // 4) reinforcement teams behind the squads attackers see first
    const reinf = {}; rteams.forEach((c, k) => { if (k < order.length) reinf[k] = c.t.slice(); });
    // 5) combat mods
    const mods = L.suggestMods(order.map(c => c.t), opts.tech || []);
    return { squads: order, reinfTeams: rteams, reinf, offense, mods, ms: Date.now() - t0, rebuilds, ups, swaps, plugMoves, keyMoves, pool: cand.length };
  };
  // ---- combat mods: one per squad; kit links where they exist (Bleed, dodge, Speed Bar), else the squads seen first
  L.MOD_FIT = { 'def-bleed1': ['(?:Bleed)', 'cond', 'Bleed'], 'def-bleed3': ['(?:Bleed)', 'cond', 'Bleed'], 'def-evasive': ['(?:Evade|dodge)', 'any', 'dodging'], 'def-momentum': ['(?:Speed Bar)', 'any', 'Speed Bar'], 'def-final': ['(?:Speed Up|Speed Bar)', 'any', 'speed'] };
  L.modFit = (mk, team) => { const f = L.MOD_FIT[mk]; if (!f) return 0; return (team || []).filter(id => id && L.kitMentions(id, f[0], f[1])).length; };
  L.suggestMods = (squads, tech) => { const T = L.warTech(tech), mods = T.defMods.map(m => m.k), out = {}, taken = new Set();
    const n = (squads || []).length; if (!n) return out;
    const pw = (squads || []).map(t => (t || []).reduce((a, id) => a + (id ? L.charPow(id) : 0), 0));
    const fixed = ['def-gambit', 'def-surge'];   // strongest general effects → the first squads attackers meet
    const linked = mods.filter(k => L.MOD_FIT[k]).map(k => ({ k, best: squads.map((t, i) => ({ i, f: L.modFit(k, t) })).sort((a, b) => b.f - a.f || a.i - b.i) }));
    fixed.filter(k => mods.includes(k)).forEach(k => { for (let i = 0; i < n; i++) if (!taken.has(i)) { out[k] = i; taken.add(i); break; } });
    linked.sort((a, b) => b.best[0].f - a.best[0].f).forEach(({ k, best }) => { const b = best.find(x => !taken.has(x.i) && x.f >= 2) || null; if (b) { out[k] = b.i; taken.add(b.i); } });
    mods.filter(k => out[k] == null).forEach(k => { const order = pw.map((p, i) => ({ i, p })).sort((a, b) => (a.i < L.WAR.visible ? 0 : 1) - (b.i < L.WAR.visible ? 0 : 1) || b.p - a.p);
      const b = order.find(x => !taken.has(x.i)); if (b) { out[k] = b.i; taken.add(b.i); } });
    return out; };
  // ---- attack teams: ready / blocked / used. A character attacks once per war and can't attack if it defends.
  L.attackStatus = (atk, usedKeys, defIds) => { const U = new Set(usedKeys || []), DEF = new Set(defIds || []);
    const used = (atk || []).map(t => !!(t && t.some(Boolean) && U.has(L.teamKey(t))));
    const spent = new Map(); (atk || []).forEach((t, i) => { if (used[i]) (t || []).forEach(id => { if (id && !spent.has(id)) spent.set(id, i); }); });
    const holders = new Map(); (atk || []).forEach((t, i) => { if (used[i]) return; (t || []).forEach(id => { if (!id) return; if (!holders.has(id)) holders.set(id, []); holders.get(id).push(i); }); });
    return (atk || []).map((t, i) => { const ids = (t || []).filter(Boolean); if (!ids.length) return { i, status: 'empty', ids };
      if (used[i]) return { i, status: 'used', ids };
      const onDef = ids.filter(id => DEF.has(id)), spentBy = ids.filter(id => spent.has(id)).map(id => ({ id, by: spent.get(id) })),
        shared = ids.filter(id => (holders.get(id) || []).length > 1).map(id => ({ id, with: holders.get(id).filter(j => j !== i) })), unowned = ids.filter(id => !ownedId(id));
      return { i, ids, status: onDef.length || spentBy.length || unowned.length ? 'blocked' : 'ready', onDef, spentBy, shared, unowned, short: ids.length < 5 }; }); };
  // swap out characters a team can't use (defending, already attacked, not owned) and untangle characters shared by two
  // unused teams (the team earlier in `order` keeps them). Subs: L.subFor (same traits, best team score), never a
  // character used anywhere else. -> [{i, out, in, why}] plus unresolved [{i, out, why}]
  L.fixAttackConflicts = (atk, usedKeys, defIds, order) => { const st = L.attackStatus(atk, usedKeys, defIds); const taken = new Set(defIds || []);
    st.filter(s => s.status === 'used').forEach(s => s.ids.forEach(id => taken.add(id)));
    const work = (atk || []).map(t => (t || []).slice()), changes = [], unresolved = [];
    const ord = (order && order.length ? order : st.map(s => s.i)).filter(i => st[i] && st[i].status !== 'used' && st[i].status !== 'empty');
    const allAtk = new Set(); work.forEach((t, i) => { if (st[i] && st[i].status !== 'used') t.forEach(id => id && allAtk.add(id)); });
    // a team with 3+ unusable characters isn't patched (it would stop being that team): it's reported as 'mostly' instead
    ord.forEach(i => { const t = work[i];
      const bad = t.map((id, k) => ({ id, k, why: !id ? null : !ownedId(id) ? 'not owned' : taken.has(id) ? (st[i].onDef.includes(id) ? 'defending' : st[i].spentBy.some(x => x.id === id) ? 'already attacked' : 'in another team') : null })).filter(x => x.why);
      if (bad.length >= 3) { unresolved.push({ i, out: null, ids: bad.map(x => x.id), why: bad.every(x => x.why === 'defending') ? 'mostly defending' : 'mostly unavailable' }); return; }
      // auto-sub only like-for-like: the team must still match an attack entry it matched before (or matched none)
      const listed = C ? C.atts.some(a => { const m = L.matchSpec(a.spec, t); return m && m.full; }) : false;
      // and a member of the team's core trait (e.g. Heroes for Hire) is only replaced by another member of it
      const bt = L.baseTeam(t), core = bt && bt.n >= 3 && D.traits[bt.base] ? bt.base : null;
      bad.forEach(({ id, k, why }) => { const ex = [...taken, ...allAtk].filter(x => x !== id); const needCore = core && L.hasTrait(id, core);
        const sub = L.subFor(t, id, 'own', ex, 8).find(x => x.keeps || (!listed && (!needCore || L.hasTrait(x.id, core))));
        if (sub) { t[k] = sub.id; changes.push({ i, out: id, in: sub.id, why, keeps: !!sub.keeps }); allAtk.add(sub.id); } else unresolved.push({ i, out: id, why }); });
      t.forEach(id => id && taken.add(id)); });
    return { changes, unresolved, teams: work }; };
  // ---- new attack teams from characters nobody uses: listed attack entries you can field, chosen so they cover enemy
  // defenses your teams don't already beat (rating-weighted) and never share characters.
  L.suggestAttackTeams = (exclude, src, k, covered0) => { if (!C) return []; const ex = new Set((exclude || []).filter(Boolean)), out = [], covered = new Map(covered0 || []);
    const cands = C.atts.map((a, ai) => { const beats = {}; C.byAtt[ai].forEach(pi => { const p = C.pairs[pi]; if (!onSrc(p, src)) return; if (beats[p[0]] == null || beats[p[0]] < p[2]) beats[p[0]] = p[2]; });
      return Object.keys(beats).length ? { ai, name: a.name, spec: a.spec, beats } : null; }).filter(Boolean);
    const field = c => { const f = L.fieldAttack(c.spec, [...ex]); return f && f.ok && f.team.length === 5 ? f : null; };
    const gain = c => Object.entries(c.beats).reduce((v, [di, r]) => { if (r < 0) return v; const prev = covered.get(+di); return v + (prev == null ? 1 + r : r > prev ? 0.3 * (r - prev) : 0); }, 0);
    for (let n = 0; n < (k || 5); n++) { let best = null, bv = 0.5;
      cands.forEach(c => { const g = gain(c); if (g <= bv) return; const f = field(c); if (!f) return; best = { c, f }; bv = g; });
      if (!best) break; const { c, f } = best; out.push({ ai: c.ai, name: c.name, team: f.team.slice(), pow: f.pow, gain: Math.round(bv * 10) / 10, n: Object.values(c.beats).filter(r => r >= 0).length,
        top: Object.entries(c.beats).filter(([, r]) => r >= 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([di, r]) => ({ def: C.defs[+di].name, r })) });
      f.team.forEach(id => ex.add(id)); Object.entries(c.beats).forEach(([di, r]) => { if (r >= 0) covered.set(+di, Math.max(covered.has(+di) ? covered.get(+di) : -9, r)); }); }
    return out; };
  // what each attack team already beats (for the gap fill above): Map di -> best rating
  L.coverageOf = board => { const m = new Map(); ((board && board.targets) || []).forEach(t => m.set(t.di, t.best)); return m; };
  // ---- counter finder for one enemy defense (counter-list index di): your ready teams that beat it, teams you could
  // field from free characters, listed counters you can't field. enemyPow (as shown in war) + Exhausted stacks -> power check.
  L.counterFinder = (di, atk, status, freeEx, src, enemyPow, exh) => { if (!C || C.defs[di] == null) return null;
    const eff = enemyPow > 0 ? L.exhaustedPow(enemyPow, exh || 0) : null; const rows = {};
    C.byDef[di].forEach(pi => { const p = C.pairs[pi]; if (!onSrc(p, src)) return; const ai = p[1]; if (!rows[ai] || rows[ai].r < p[2]) rows[ai] = { ai, r: p[2] }; });
    const list = Object.values(rows).sort((a, b) => b.r - a.r); const ready = [], build = [], cant = [], seenT = new Set();
    list.forEach(({ ai, r }) => { const a = C.atts[ai];
      (atk || []).forEach((t, i) => { const s = status && status[i]; if (!s || s.status !== 'ready' || seenT.has(i)) return; const m = L.matchSpec(a.spec, t); if (atkOk(m)) { seenT.add(i);
        const pow = L.lineupPower(t).pow, need = eff ? L.punchNeed(r, eff) : null; ready.push({ i, r, as: a.name, pow, need, ok: need == null ? null : pow >= need, four: !m.full }); } });
      const f = L.fieldAttack(a.spec, freeEx || []); if (f && f.ok && f.team.length === 5) { const need = eff ? L.punchNeed(r, eff) : null; build.push({ ai, name: a.name, r, team: f.team.slice(), pow: f.pow, need, ok: need == null ? null : f.pow >= need }); }
      else cant.push({ ai, name: a.name, r, missing: f ? f.missing : [] }); });
    ready.sort((a, b) => b.r - a.r || (b.ok === true) - (a.ok === true) || b.pow - a.pow);
    const bk = new Set(); const build2 = build.filter(b => { const k = L.teamKey(b.team); if (bk.has(k)) return false; bk.add(k); return true; }).slice(0, 6);
    return { di, def: C.defs[di].name, base: L.defBase(di).name, eff, ready, build: build2, cant: cant.slice(0, 6), hold: L.specHold(C.defs[di].spec), ash: L.defHold(di) }; };
  L.defSearch = (q, k) => { if (!C) return []; q = (q || '').trim().toLowerCase(); if (!q) return [];
    const items = C.defs.map((d, di) => ({ di, name: d.name, base: L.defBase(di).name })).filter(x => !/^\s*$/.test(x.name));
    const sc = x => { const n = x.name.toLowerCase(), b = (x.base || '').toLowerCase(); return n.startsWith(q) ? 3 : n.includes(q) ? 2 : b.includes(q) ? 1 : L.sMatch(q, x.name) >= 0 ? 0.5 : -1; };
    // characters: defenses that need this character
    const cm = D.chars.filter(c => c.n.toLowerCase().includes(q)).map(c => c.id).slice(0, 5);
    const byChar = cm.length ? C.defs.map((d, di) => ({ di, name: d.name, base: L.defBase(di).name, byc: true })).filter(x => (C.defs[x.di].spec.c || []).some(id => cm.includes(id))) : [];
    const out = items.map(x => ({ x, s: sc(x) })).filter(y => y.s >= 0).sort((a, b) => b.s - a.s || a.x.name.length - b.x.name.length).map(y => y.x);
    const ids = new Set(out.map(x => x.di)); byChar.forEach(x => { if (!ids.has(x.di)) { out.push(x); ids.add(x.di); } });
    return out.slice(0, k || 12); };

  // best listed defense entry for an enemy lineup you typed (fully matched, most specific)
  L.defMatch = lineup => { if (!C) return null; const ids = (lineup || []).filter(Boolean); if (ids.length < 3) return null; let best = null, bs = -1;
    C.defs.forEach((d, di) => { const m = L.matchSpec(d.spec, ids); if (!m || !m.full) return; const z = specSize(d.spec); if (z > bs) { bs = z; best = di; } }); return best; };
  // kit read for any enemy lineup: each ready team as the attacker (max kits, war-offense lines). risk = defense risk;
  // high = the kit read favors your attack. -> [{i, risk, label}] best first
  L.kitRead = (enemy, atk, status) => { const e = (enemy || []).filter(Boolean); if (e.length < 3) return [];
    return (atk || []).map((t, i) => { const s = status && status[i]; if (!s || s.status !== 'ready') return null; const m = L.matchup(pad5(e), pad5(t), 'max'); const v = L.verdict(m);
      return { i, risk: Math.round(v.risk * 10) / 10, label: v.risk >= L.VERDICT_CUT[1] ? 'kit favors you' : v.risk >= L.VERDICT_CUT[0] ? 'close' : 'kit favors them' }; }).filter(Boolean).sort((a, b) => b.risk - a.risk); };

  // ================================================================== v62 roster-first strength
  // Andrew: all-player hold / win rates mislead (most accounts are underbuilt) — rank by YOUR builds instead.
  // strength = war power in your room (floor + season) × kit (team score ^0.35, ~1 for a good team) × build
  // (gear, abilities, stars, ISO, level) × community counters (−2.5% per hard counter listed, up to 6). kit ^0.7: 263 → ×1.13, 170 → ×0.84.
  // Units ≈ millions of war power, so it reads like power.
  L.isOffenseChar = id => { const l = L.charLean(id); return l.off >= 4 && l.off >= 2 * l.def + 2; };
  // v62b member effectiveness — how much of a character's kit actually works in a top-tier war (Andrew: "not worth
  // placing Peni at level ~100 … focus-based debuffs wouldn't even land"). Weights, by judgement:
  //   level      (lvl / max)^3          100 of 110 → ×0.75 — every stat (focus, resist, damage) scales with level
  //   gear       ×0.96 per tier under 21                     — stats and ability gates
  //   weak link  power under 75% of the team's middle member → ×(share)^0.6 on top of its smaller power
  //   focus      debuffers only: focus vs your built peers (level max, gear 20+), floor 0.6, ^0.7
  //              — debuffs that don't beat the target's resist simply don't land
  // power itself counts linearly (war power), kit synergy ^0.7, community counters −2.5% per hard counter (max 6).
  const DEBC = new Map();
  L.isDebuffer = id => { if (DEBC.has(id)) return DEBC.get(id); const re = /apply[^.;]{0,40}?(Defense Down|Offense Down|Slow|Stun|Ability Block|Heal Block|Bleed|Disrupted|Blind|Trauma|Exposed|Vulnerable|Taunt|Daze)/i;
    const n = L.abilities(id, 'max').reduce((t, r) => t + r.steps.filter(st => st.def && re.test(st.t || '')).length, 0); const v = n >= 2; DEBC.set(id, v); return v; };
  let REFS = null; const refs = () => { if (REFS && REFS.d === D) return REFS; const ow = D.chars.filter(c => c.owned && c.ro);
    const lvlMax = Math.max(110, ...ow.map(c => c.ro.lvl || 0)); const f = ow.filter(c => (c.ro.lvl || 0) >= lvlMax && (c.ro.gear || 0) >= 20 && c.ro.st).map(c => c.ro.st.focus || 0).sort((a, b) => a - b);
    const dp = ow.filter(c => !L.isOffenseChar(c.id)).map(c => c.ro.pow || 0).sort((a, b) => b - a).slice(0, 80);
    REFS = { d: D, lvlMax, focus: f.length ? f[Math.floor(f.length / 2)] : 0, defRef: dp.length ? dp[Math.floor(dp.length / 2)] : 0 }; return REFS; };
  L.defRef = () => refs().defRef;
  L.memberEff = (id, med) => { const ro = ((D.byId[id] || {}).ro) || {}, R = refs(); const lv = Math.pow(Math.min(1, (ro.lvl || 0) / R.lvlMax), 3);
    const gr = (ro.gear || 0) >= 21 ? 1 : Math.pow(0.96, 21 - (ro.gear || 1)); const p = L.charPow(id); const wl = med > 0 && p < 0.75 * med ? Math.pow(Math.max(0.05, p / (0.75 * med)), 0.6) : 1;
    const deb = L.isDebuffer(id); const fr = deb && R.focus ? Math.max(0.6, Math.min(1, ((ro.st || {}).focus || 0) / R.focus)) : 1; const ff = Math.pow(fr, 0.7);
    // v64 low power for YOUR defense: well under the middle of your best 80 defenders (older base-stat tier or under-built)
    const ab = R.defRef && p < 0.55 * R.defRef ? Math.pow(Math.max(0.05, p / (0.55 * R.defRef)), 0.5) : 1;
    // v66 ISO-8: under purple 3 the class bonuses (+100% Damage, +125% Health at orange) are far smaller — flag + weigh it
    const ir = ro.iso ? L.isoRank(id) : 0; const iso = !ro.lvl ? 1 : ir >= 14 ? 1 : ir >= 11 ? 0.96 : ir >= 6 ? 0.9 : 0.85;
    return { e: lv * gr * wl * ff * ab * iso, lv, gr, wl, ff, ab, iso, ir, deb, lvl: ro.lvl || 0, gear: ro.gear || 0, pow: p }; };
  // v67 kit member requirements (Andrew, Dec 6): a member's ability line that needs N allies of the team's own trait
  // ("with 4 TIMELESS ETERNAL allies") switches off when an outsider takes a member's slot. req = the most members any
  // line needs (N + 1); lost = those lines that are off in this lineup. An outsider (plug) only keeps its slot when it brings
  // most of what the lost lines did (cover = share of their effects the outsiders' own kits also produce, ≥ 60%).
  const KB_GENERIC = new Set(['act:attack', 'act:apply', 'act:gain', 'act:stat', 'act:deny', 'act:damage']);
  const fxTags = st => [...L.stepTags(st)].filter(t => /^(fx|deny|stat):/.test(t) || (/^act:/.test(t) && !KB_GENERIC.has(t)));
  const THRC = new Map();
  const kitLines = (id, tid, mode) => { const k = id + '|' + tid + '|' + mode; if (THRC.d !== D) { THRC.clear(); THRC.d = D; } if (THRC.has(k)) return THRC.get(k); const out = [];
    L.abilities(id, 'own').forEach(a => a.steps.forEach(st => { if (st.miss) return; const on = mode === 'off' ? L.offActive(st) : !!st.def; if (!on) return;
      (st.co || []).forEach(c => { if (!c.startsWith('threshold:')) return; const [n, names, side] = c.slice(10).split('|'); if (/enem/.test(side || '') || /^non-/i.test(names)) return;
        const tids = splitNames(names).map(L.traitIdOf).filter(Boolean); if (tids.includes(tid) && +n >= 1 && +n <= 4) out.push({ need: +n, tids, st }); }); }));
    THRC.set(k, out); return out; };
  L.kitBreak = (team, mode) => { mode = mode || 'def'; const ids = (team || []).filter(Boolean); const bt = L.baseTeam(ids);
    if (bt.umb || !D.traits[bt.base] || bt.n < 3) return null; const tid = bt.base; let req = 0; const lost = [];
    ids.forEach(id => { if (!L.hasTrait(id, tid)) return; kitLines(id, tid, mode).forEach(x => { req = Math.max(req, x.need + 1);
      const have = countAllies(ids, id, x.tids, false); if (have < x.need) lost.push({ id, need: x.need, have, st: x.st }); }); });
    const team0 = L.prettyTeam(tid); if (!lost.length) return { req, n: bt.n, team: team0, lost, cover: 1, covered: true, by: bt.extra };
    const want = new Set(); lost.forEach(x => fxTags(x.st).forEach(t => want.add(t)));
    const got = new Set(); bt.extra.forEach(id => L.abilities(id, 'own').forEach(a => a.steps.forEach(st => { if (st.miss) return; if (mode === 'off' ? L.offActive(st) : st.def) fxTags(st).forEach(t => got.add(t)); })));
    const hit = [...want].filter(t => got.has(t)).length, cover = want.size ? hit / want.size : 0;
    return { req, n: bt.n, team: team0, lost, cover: Math.round(cover * 100) / 100, covered: want.size > 0 && cover >= 0.6, by: bt.extra }; };
  // penalty for a broken kit nobody covers: 0.82 for one line off, −0.03 per extra line, floor 0.7 — a full kit with a weaker
  // fifth member beats four + a stronger outsider unless the outsider is far stronger
  L.kitBreakF = kb => kb && kb.lost.length && !kb.covered ? Math.max(0.7, 0.82 - 0.03 * (kb.lost.length - 1)) : 1;
  // v64 cohesion: a whole team (5/5) or a listed lineup plays as designed; a 4+1 is normal when the +1's kit links to the
  // core; anything looser needs to earn its slot. Returns the factor and why each outsider is there.
  L.teamCohesion = (team, cf) => { const ids = (team || []).filter(Boolean); const bt = L.baseTeam(ids); const n = bt.umb ? 0 : bt.n; const rec = !!cf;
    if (ids.length < 5 || n >= 5) return { f: 1, n, kind: ids.length < 5 ? 'short' : 'pure', rec, base: bt, extras: [] };
    // only links that need THESE characters count: set-ups and feeds (one applies what the other exploits), scaling, and
    // unlocks of a team or named condition — generic support (barrier, heal, Defense Up on anyone) and "counts for HERO" don't
    const core = ids.filter(id => !bt.extra.includes(id)); const links = L.interactions(ids, 'own').filter(k => {
      if (k.kind === 'setup' || k.kind === 'feed' || k.kind === 'scale') return true; if (k.kind !== 'unlock') return false;
      const m = /counts for (.+)$/.exec(k.label || ''); if (!m) return true; const tr = Object.values(D.traits).find(x => x.n === m[1]); return !tr || tr.cat === 'Traits'; });
    const cm = core.map(id => L.charPow(id)).sort((a, b) => a - b), cmed = cm.length ? cm[Math.floor(cm.length / 2)] : 0;
    const DR0 = refs().defRef || 0;
    const extras = bt.extra.map(id => { const k = links.filter(l => (l.from === id && core.includes(l.to)) || (l.to === id && core.includes(l.from))).length;
      const pt = plugTier(id), plug = pt && L.charPow(id) >= 0.7 * DR0;
      return { id, links: k, tier: plug ? pt : null, pair: plug && (L.PLUGS[id].pairs || []).includes(bt.base), proven: plug && (L.PLUGS[id].proven || []).includes(bt.base), why: plug ? 'plug' : k >= 2 ? 'kit' : L.charPow(id) >= 1.15 * cmed ? 'power' : '' }; });
    const kitAll = extras.every(x => x.why === 'kit'), okAll = extras.every(x => x.why === 'kit' || x.why === 'plug');
    // v66 plugs: a prized standalone defender (Blue Marvel, Mephisto, Professor X…) is how top defenses are built (Savage Land
    // + Blue Marvel, Sym6 + Professor X) — it earns its slot plus a bonus for what power and kit links don't capture
    // v67: a kit that needs all its members stays whole — an outsider that switches member lines off gets no plug bonus
    //   and the squad loses 18%+ unless it brings most of what those lines did
    const kb = n >= 3 ? L.kitBreak(ids, 'def') : null, kbf = L.kitBreakF(kb);
    const bon = kbf < 1 ? 1 : extras.reduce((t, x) => t * (x.why === 'plug' ? L.PLUG_BONUS[x.tier] * (x.proven ? 1.05 : x.pair ? 1.02 : 1) : 1), 1);
    if (n < 3) { const np = ids.filter(id => plugTier(id) && L.charPow(id) >= 0.7 * DR0).length;
      if (np >= 4) return { f: 0.95, n, kind: 'plugs', rec, base: bt, extras: ids.map(id => ({ id, links: 0, tier: plugTier(id), why: plugTier(id) ? 'plug' : '' })) }; }
    const f = (n === 4 ? (rec || okAll ? 1 : 0.96) : n === 3 ? (okAll ? (rec ? 0.97 : 0.94) : rec && kitAll ? 0.95 : rec || kitAll ? 0.9 : 0.85) : 0.75) * bon * kbf;
    return { f, n, kind: n === 4 ? '4+1' : 'mix', rec, base: bt, extras, kit: kb && kb.req ? { req: kb.req, team: kb.team, lost: kb.lost.length, cover: kb.cover, covered: kb.covered, off: kbf < 1 } : null }; };
  L.teamStrength = (team, opts) => { opts = opts || {}; const ids = (team || []).filter(Boolean); if (!ids.length) return { v: 0, wpow: 0, kitF: 0, buildF: 0, hard: 0, ctrF: 1, offIds: [], built: 0, weak: [] };
    const wd = L.warDefense(ids, { floorPct: opts.floorPct != null ? opts.floorPct : 15 }); const ts = L.teamScore(ids, 'own');
    const kitF = Math.pow(Math.max(20, ts.kit) / L.KIT_REF, 0.7);   // v72 scale: 340 → ×1.13, 220 → ×0.84: a mixed bag of strong characters loses to a real team
    const pw = ids.map(id => L.charPow(id)).sort((a, b) => a - b), med = pw[Math.floor(pw.length / 2)];
    const ef = wd.members.map(m => ({ id: m.id, wpow: m.wpow, ...L.memberEff(m.id, med) }));
    const effPow = ef.reduce((t, m) => t + m.wpow * m.e, 0); const buildF = wd.wpow ? effPow / wd.wpow : 0;
    const bl = ids.map(id => { const b = L.buildOf(id); return b ? b.pct / 100 : 0; }); const built = bl.reduce((a, b) => a + b, 0) / ids.length;
    const cf = opts.src && C && ids.length >= 3 ? L.counterFlag(ids, opts.src) : null; const hard = cf ? cf.hard : 0; const ctrF = 1 - 0.025 * Math.min(hard, 6);
    const coh = L.teamCohesion(ids, cf); const v = effPow / 1e6 * kitF * ctrF * coh.f;
    const weak = ef.filter(m => m.e < 0.8 || m.ab < 1 || m.iso < 1).map(m => ({ id: m.id, e: Math.round(m.e * 100) / 100, low: m.ab < 1, isoLow: m.iso < 1, why: [m.iso < 1 ? 'ISO low (' + L.isoLabel(m.id) + ')' : '', m.lv < 0.97 ? 'level ' + m.lvl : '', m.gr < 1 ? 'gear ' + m.gear : '', m.ab < 1 ? 'low power for your defense (' + (m.pow / 1e6).toFixed(2) + 'M)' : m.wl < 1 ? 'far weaker than the others' : '', m.ff < 0.97 ? 'low focus for a debuffer' : ''].filter(Boolean).join(', ') }));
    return { v: Math.round(v * 100) / 100, wpow: wd.wpow, pow: wd.pow, effPow, kit: ts.kit, kitF: Math.round(kitF * 100) / 100, buildF: Math.round(buildF * 100) / 100, built: Math.round(built * 100), hard, ctrF, coh, cohF: coh.f, offIds: ids.filter(L.isOffenseChar), weak }; };
  // ranked character list for one open slot of a DEFENSE team: strength of the team with each candidate (your power,
  // build, kit fit); offense characters last and flagged. exclude = characters already placed elsewhere on defense.
  L.rankDefSlot = (team, exclude, opts) => { opts = opts || {}; const rest = (team || []).filter(Boolean), ex = new Set([...(exclude || []), ...rest]);
    return D.chars.filter(c => c.owned && !ex.has(c.id)).map(c => { const st = L.teamStrength([...rest, c.id], opts); return { id: c.id, v: st.v, off: L.isOffenseChar(c.id), pow: L.charPow(c.id) }; })
      .sort((a, b) => (a.off - b.off) || b.v - a.v || b.pow - a.pow); };
  // ranked list for an ATTACK team slot: keeps its counter-list match first, then shares the team's base trait, then power
  L.rankAtkSlot = (team, slotId, exclude) => { const rest = (team || []).filter(id => id && id !== slotId), ex = new Set([...(exclude || []), ...rest]);
    const bt = L.baseTeam(team), core = bt && bt.n >= 2 && D.traits[bt.base] ? bt.base : null;
    const was = C ? C.atts.filter(a => { const m = L.matchSpec(a.spec, (team || []).filter(Boolean)); return m && m.full; }) : [];
    const pr = rest.map(id => L.charPow(id)).sort((a, b) => a - b), medA = pr.length ? pr[Math.floor(pr.length / 2)] : 0;
    return D.chars.filter(c => c.owned && !ex.has(c.id)).map(c => { const t2 = [...rest, c.id];
      const keeps = was.some(a => { const m = L.matchSpec(a.spec, t2); return m && m.full; }); const inCore = core ? L.hasTrait(c.id, core) : false;
      const me = L.memberEff(c.id, medA); return { id: c.id, keeps, core: inCore, pow: L.charPow(c.id), eff: me.e, v: L.charPow(c.id) * me.e * (keeps ? 2 : 1) * (inCore ? 1.5 : 1) }; }).sort((a, b) => b.v - a.v); };
  // v62 attack availability: a team still goes with 3+ of its 5 (the rest are named as short); under 3 it can't go
  const _atkStatus = L.attackStatus;
  L.attackStatus = (atk, usedKeys, defIds) => _atkStatus(atk, usedKeys, defIds).map(s => { if (s.status !== 'blocked' && s.status !== 'ready') return s;
    const bad = new Map(); (s.onDef || []).forEach(id => bad.set(id, 'defending')); (s.spentBy || []).forEach(x => bad.set(x.id, 'attacked with T' + (x.by + 1))); (s.unowned || []).forEach(id => bad.set(id, 'not owned'));
    const avail = s.ids.filter(id => !bad.has(id)); const short = [...bad].map(([id, why]) => ({ id, why }));
    return Object.assign({}, s, { avail, short, status: avail.length >= 3 ? 'ready' : 'blocked' }); });
  // consolidated targets for the teams you have left: listed enemy defenses grouped by base team, variants under it,
  // each with the ready teams that beat it (rating, reach = enemy power it should still beat, short members)
  L.targetsLeft = (atk, status, src, defIds) => { if (!C) return null; const ready = (atk || []).map((t, i) => status[i] && status[i].status === 'ready' ? t : [null, null, null, null, null]);
    const b = L.attackBoard(ready, src, defIds); const groups = new Map();
    b.targets.forEach(t => { const hits = t.hits.filter(h => status[h.i] && status[h.i].status === 'ready'); if (!hits.length) return; const bb = L.defBase(t.di);
      if (!groups.has(bb.base)) groups.set(bb.base, { base: bb.base, name: bb.name, vars: [], best: -9, teams: new Set() });
      const g = groups.get(bb.base); g.vars.push({ di: t.di, def: t.def, best: hits[0].r, hits }); g.best = Math.max(g.best, hits[0].r); hits.forEach(h => g.teams.add(h.i)); });
    const unc = new Map(); b.uncovered.forEach(u => { const bb = L.defBase(u.di); if (!unc.has(bb.base)) unc.set(bb.base, { base: bb.base, name: bb.name, vars: [] }); unc.get(bb.base).vars.push(u); });
    // a base whose variants are partly covered keeps its uncovered variants listed under it
    unc.forEach((u, k) => { if (groups.has(k)) groups.get(k).miss = u.vars; });
    const list = [...groups.values()].map(g => { g.vars.sort((a, b) => b.best - a.best || a.def.length - b.def.length); g.nTeams = g.teams.size; return g; })
      .sort((a, b) => b.best - a.best || b.nTeams - a.nTeams || a.name.localeCompare(b.name));
    return { list, uncovered: [...unc.values()].filter(u => !groups.has(u.base)).sort((a, b) => a.name.localeCompare(b.name)), nTargets: list.reduce((t, g) => t + g.vars.length, 0) }; };

  // ======================================================================= v66
  // ---- standalone plugs: characters without a full team who are prized on war defense (plus offense-only ones).
  // Evidence (2026): Allspark/MSF Discord war study Nov 6–Dec 6 (D3 + first D4 war), Scopely getWarMeta top-1000
  // defenses (Nov 19: lineups/battles where the character sits OUTSIDE the base team), Marvel Church + MSFWAR counter
  // lists (defenses that name the plug), PocketGamer tier list (Oct 2026), and each kit's own War/Defense lines.
  // tier S = hardest to beat / most prized, A = strong plug, B = situational. side 'off' = keep for attack.
  L.PLUGS = {
    BlueMarvel: { tier: 'S', role: 'Retargeting burst + self-sustain', why: 'On defense his basic hits the enemy with the highest Max Health and his special the one with the least Speed Bar (both ignore Taunt and Stealth), his ultimate hits every enemy, he attacks any enemy that becomes Empowered, and he spawns with Defense Up, a 30% Barrier and no Stun until his first turn.', pairs: ['SavageLand', 'Brimstone', 'ShadowConclave', 'AbsoluteAForce', 'FantasticFourMCU', 'Astral'], proven: ['SavageLand'], ev: ['Allspark: Savage Land + Blue Marvel held 6+ hours in D3 and was the pairing a top counter-caller had no answer for; seen again on the D4 opponent (Nov 24, Dec 3–4)', 'Most-fought plug in Scopely’s top-1000 war defenses (58 lineups, ~27k battles)', 'PocketGamer S+ (Oct 2026)'], vs: 'Secret Warriors were suggested (Giggles, D4) but not confirmed as a win' },
    Annihilus: { tier: 'S', role: 'Universal plug', why: 'The plug top players put on Savage Land, Timeless Eternals and Symbiote Six; a well-built one needs sacrifices to clear.', pairs: ['SavageLand', 'TimelessEternal', 'SymbioteSix'], proven: ['SavageLand', 'TimelessEternal', 'SymbioteSix'], ev: ['Allspark D4: Savage Land + Annihilus took four sacrifices (Giggles, Dec 4)', 'Marvel Church mod: TE + Annihilus with momentum “might be unbeatable without sacs” (Nov 26)', '“Anni still worth it on defense” (manfettywap, Nov 26)', 'PocketGamer: currently the strongest character (Oct 2026)'], note: 'A small (“baby”) Annihilus is beatable — DESTROYER, Nov 26' },
    Mephisto: { tier: 'S', role: 'No revives + team survival', why: 'While he lives nobody can be revived; allies get +20% Max Health and Stealth + Deathproof when they drop under 20% Health; his special taunts and Defense-Ups the team, his ultimate adds a Barrier on every turn, and Exposed enemies can’t fill Speed Bar.', pairs: ['Gamma', 'HiveMind', 'Cabal', 'AbsoluteAForce', 'Accursed', 'Orchis', 'AlphaFlight', 'Astral'], ev: ['64 lineups / ~24k battles as a plug in Scopely’s top-1000 defenses', '33 community counter-list defenses name him (Gamma + Mephisto, Hive-Mind + Knull + Mephisto, Cabal + Mephisto + Ultimus…)', 'Absolute A-Force beats most defenses except Mephisto/Odin combinations (theriagames)'] },
    Xavier: { tier: 'S', role: 'Lockdown', why: 'Enemies can’t assist or gain Taunt, Speed Up or Defense Up, Speed Bar only fills by normal means, he Mind-Controls an enemy into hitting their own top damage dealer, and Barriers his allies.', pairs: ['SymbioteSix', 'FantasticFourMCU', 'Annihilator', 'AbsoluteAForce', 'AmazingAvenger'], proven: ['SymbioteSix'], ev: ['Allspark: Sym6 + Professor X set as a defense (nandos123, Nov 11)', '32 lineups / ~23k battles as a plug in Scopely’s top-1000', '23 community counter-list defenses', 'PocketGamer S+'] },
    SuperSkrull: { tier: 'S', role: 'Exposed engine + team health', why: 'Allies gain +25% Max Health; he heals and speeds up whenever enemies gain buffs or allies take debuffs; his ultimate flips enemy Defense Up and Heal Blocks everyone, and Exposed stops Safeguard, Deflect and Evade.', pairs: ['AbsoluteAForce', 'AlphaFlight'], ev: ['Most-used plug by lineup count in Scopely’s top-1000 (68 lineups, ~21k battles)', '27 community counter-list defenses', 'theriagames: versatile plug-and-play, strongest with 2+ heroes and 2+ villains'] },
    Odin: { tier: 'S', role: 'Assist engine, can’t be debuffed', why: 'Assists on every ally turn, can’t gain new negative effects except Silence, can’t have Speed Bar reduced; his special heals everyone 50%, gives Immunity and clears Exhausted (not War Exhausted).', pairs: ['AbsoluteAForce', 'Annihilator', 'AlphaFlight', 'Knowhere', 'FantasticFourMCU', 'NewMutant'], ev: ['The most-named plug in the community counter lists (33 defenses)', '26 lineups as a plug in Scopely’s top-1000', 'Absolute A-Force loses to Mephisto/Odin combinations (theriagames)', 'PocketGamer S+'], note: 'Called a cheap counter into incomplete Retcons on attack (DESTROYER, Nov 12)' },
    Knull: { tier: 'S', role: 'Assists + no Empower', why: 'Huge assist chance with villain and Symbiote allies, enemies can’t become Empowered, heals or Barriers per enemy with Darkness, his kills can’t be revived and he can’t be Stunned, Slowed or speed-reduced.', pairs: ['SymbioteSix', 'HiveMind', 'Annihilator', 'AbsoluteAForce'], ev: ['Allspark D4: “biggest Knull sim team I’ve seen” on an ~800M opponent (Dec 3)', '25 community counter-list defenses', 'PocketGamer S+'] },
    Apocalypse: { tier: 'A', role: 'War accuracy + counters', why: 'In War all allies get +100% Accuracy and +20% Max Health, enemies can’t spawn with Safeguard, and he counterattacks more with villain allies.', pairs: ['Knowhere', 'Brimstone', 'NewAvenger', 'SecretDefender', 'FantasticFourMCU'], ev: ['Second most-fought plug in Scopely’s top-1000 (32 lineups, ~26k battles)', 'Marvel Church: Knowhere + Odin + Apocalypse'] },
    Sentry: { tier: 'A', role: 'Speed lock + assists', why: 'Enemies can’t fill any Speed Bar before his first turn, he has +100% assist chance, flips debuffs to buffs at 50% Health and summons the Void on death.', pairs: [], ev: ['46 lineups as a plug in Scopely’s top-1000'] },
    Ares: { tier: 'A', role: 'Strips enemy buffs (War)', why: 'In War he copies and clears every positive effect, Charged and Revive Once from all enemies right after spawn; non-Mythic enemies can’t gain Charged or Immunity.', pairs: ['AlphaFlight', 'HiveMind', 'Orchis', 'Annihilator'], ev: ['26 lineups as a plug in Scopely’s top-1000', '11 community counter-list defenses'] },
    Dormammu: { tier: 'A', role: 'Revive Once for the team', why: 'At full Health he gives every ally Revive Once; his ultimate heals all allies 40% and debuffs every enemy.', pairs: ['AbsoluteAForce', 'TangledWeb'], ev: ['32 lineups as a plug in Scopely’s top-1000', '8 community counter-list defenses'] },
    ThanosEndgame: { tier: 'A', role: 'No Immunity, Heal Block', why: 'Enemies can’t gain Immunity; Heal Block, Bleed and positive-effect shortening on his attacks.', pairs: ['Annihilator', 'Gorr', 'Astral'], ev: ['17 community counter-list defenses'] },
    BlackKnight: { tier: 'A', role: 'Taunt tank, no revives', why: 'Spawns with Taunt and Immunity, punishes attackers and his kills can’t be revived.', pairs: ['AbsoluteAForce', 'Cabal', 'ImmortalXMen'], ev: ['14 community counter-list defenses'] },
    Nightcrawler: { tier: 'B', role: 'Speed + Health for X-Men', why: 'Defense Up for all, Speed Bar for X-Men allies and the top non-X-Men damage dealer.', pairs: ['ImmortalXMen', 'FantasticFourMCU', 'NewMutant'], ev: ['31 lineups as a plug in Scopely’s top-1000', '12 community counter-list defenses'] },
    EmmaFrost: { tier: 'B', role: 'War-defense Defense Up', why: 'On War defense, Defense Up to all mutant villain allies on spawn.', pairs: ['WinterGuard', 'FantasticFourMCU'], ev: ['14 lineups / ~8k battles in Scopely’s top-1000'] },
    ShadowKing: { tier: 'B', role: 'Blind + spread (War)', why: 'In War his basic Blinds and his special spreads debuffs to adjacent enemies; enemies can’t gain Immunity before his turn.', pairs: ['AlphaFlight', 'Astral'], ev: ['8 lineups in Scopely’s top-1000'] },
    Gladiator: { tier: 'B', role: 'Plug', why: '', pairs: [], ev: ['9 community counter-list defenses'] },
    Gorr: { tier: 'B', role: 'Plug', why: '', pairs: [], ev: ['6 community counter-list defenses'] },
    AmericaChavez: { tier: 'B', role: 'Plug', why: '', pairs: ['AlphaFlight', 'TangledWeb', 'Astral'], ev: ['12 lineups in Scopely’s top-1000'] },
    // attack-only: kits written for War OFFENSE
    Quasar: { tier: 'S', side: 'off', role: 'War-offense plug', why: 'On War Offense he flips Disrupted, applies Exposed, Slow and Offense Down to adjacent targets and clears enemy Battlefield Effects; allies can’t gain Exhausted.', ev: ['Allspark: Quasar with Winter Guard into Professor X / Symbiote Six (SeggsyJexy, Nov 27); “need Quasar” in the anti-Knull combo (Ashika, Nov 12)'] },
    SilverSurferBreaker: { tier: 'A', side: 'off', role: 'Offense', why: 'Offense-lean kit.', ev: ['PocketGamer S+'] },
    MagikBreaker: { tier: 'A', side: 'off', role: 'Offense', why: 'Offense-lean kit.', ev: ['Used in the Nightreavers + Magik + Destroyer one-shot into TE + Annihilus (Marvel Church, Nov 26)'] }
  };
  L.plugInfo = id => L.PLUGS[id] || null;
  const plugTier = id => { const p = L.PLUGS[id]; return p && p.side !== 'off' ? p.tier : null; };
  L.plugTier = plugTier;
  L.PLUG_BONUS = { S: 1.07, A: 1.035, B: 1.0 };
  // the plugs you own, ranked: tier, then how built they are against your defense middle
  L.myPlugs = () => Object.keys(L.PLUGS).filter(id => D.byId[id]).map(id => { const c = D.byId[id], p = L.PLUGS[id]; const pw = c.owned ? L.charPow(id) : 0;
    return { id, name: c.n, owned: !!c.owned, pow: pw, tier: p.tier, side: p.side || 'def', built: c.owned ? Math.round(100 * pw / (refs().defRef || 1)) : 0, iso: L.isoLabel(id), p }; })
    .sort((a, b) => (a.side === 'off') - (b.side === 'off') || 'SAB'.indexOf(a.tier) - 'SAB'.indexOf(b.tier) || b.owned - a.owned || b.pow - a.pow);

  // ---- ISO-8: rank + class advice (official Orange ISO-8 notes, Aug 27 2026: Striker +100% Dmg/+125% HP and cashes in
  // Vulnerable; Fortifier Barrier each turn, clears Vulnerable when a Taunter is hit; Healer regen + 50% active healing;
  // Skirmisher +150% Focus and every hit — counters and assists too — applies 2 Vulnerable; Raider +35% crit chance and
  // bonus piercing hits). Allspark/Boilon’s Savage Land set: Sauron + Cyclops Skirmisher, Rogue/X-23/Ka-Zar Striker.
  const ISO_T = { green: 0, blue: 1, purple: 2, orange: 3 };
  L.isoRank = id => { const ro = (D.byId[id] || {}).ro; return ro && ro.iso ? (ISO_T[ro.isoc] || 0) * 5 + (ro.isol || 0) : 0; };
  L.isoLabel = id => { const ro = (D.byId[id] || {}).ro; return ro && ro.iso ? ro.iso[0].toUpperCase() + ro.iso.slice(1) + ' · ' + ro.isoc + ' ' + (ro.isol || '') : 'no ISO-8'; };
  L.ISO_LOW = 13; // below purple 3 = low for a defender at this level
  L.ISO_KNOWN = { SavageLand: { cls: { Sauron: 'skirmisher', CyclopsMighty: 'skirmisher', Rogue: 'striker', X23: 'striker', Kazar: 'striker' }, src: 'SeggsyJexy [SCRB], Boilon’s Gaming Lounge, Nov 28 — raider for Sauron/Cyclops only at higher stars; skirmisher into Symbiote Six because Venom prevents crits' } };
  const KIT = new Map();
  const kitTxt = id => { if (KIT.has(id) && KIT.d === D) return KIT.get(id); if (KIT.d !== D) { KIT.clear(); KIT.d = D; }
    const t = Object.values(D.abilities).filter(a => a.c === id).map(a => (a.S || []).map(x => x.t).join(' | ')).join(' || '); KIT.set(id, t); return t; };
  const DEB = ['Defense Down', 'Offense Down', 'Ability Block', 'Stun', 'Trauma', 'Blind', 'Heal Block', 'Disrupted', 'Slow', 'Bleed', 'Vulnerable', 'Exposed', 'Silence'];
  L.isoScores = id => { const c = D.byId[id] || {}, tr = c.tr || [], t = kitTxt(id);
    const taunt = /\bgain[^|.]*\bTaunt\b/i.test(t) && !/cannot gain[^|.]*Taunt/i.test(t.replace(/Enemies cannot gain[^|.]*/gi, '')) ? 1 : 0;
    const heal = /heal (?:self and )?all allies|most injured ally|heal [^|.]{0,40}allies/i.test(t) ? 1 : 0;
    const deb = DEB.filter(e => new RegExp('apply[^|]*' + e, 'i').test(t)).length;
    const ca = /chance to counterattack|counterattack chance|assist chance|assist now|gain assist/i.test(t) ? 1 : 0, crit = /crit/i.test(t) ? 1 : 0;
    const role = r => tr.includes(r) ? 1 : 0, dmg = role('Blaster') || role('Brawler');
    return { fortifier: 3 * taunt + 2 * role('Protector'), healer: 3 * heal + role('Support'), skirmisher: 2 * role('Controller') + Math.min(3, deb * 0.5) + ca,
      striker: 1 + 2 * dmg, raider: 1.5 * dmg + crit, f: { taunt, heal, deb, ca, crit, dmg } }; };
  const ISO_WHY = { fortifier: 'has Taunt / tank role — Fortifier Barriers every turn and, when a Taunter is hit, clears Vulnerable from the whole team', healer: 'heals allies — Healer adds Regeneration each turn and +50% active healing', skirmisher: 'debuffer / counterattacks or assists — Skirmisher’s +150% Focus lands debuffs and each hit applies 2 Vulnerable for your Strikers to cash in', striker: 'damage dealer — Striker’s +100% Damage and +125% Max Health is the biggest defensive stat line and bonus-attacks Vulnerable targets', raider: 'crit damage — Raider +35% crit chance and bonus piercing hits (weaker into crit-immune teams like Symbiotes)' };
  // v68 ISO by what the character does (Andrew + Marvel Church ISO-8 guide + official Orange ISO-8 notes):
  //  · assists / counterattacks → Skirmisher (its 2 Vulnerable land on assists and counters too)
  //  · debuffers and buff-strippers → Skirmisher, unless their own attacks already carry Focus (+150% Focus helps debuffs land)
  //  · hits all enemies → Raider (crits and its 50% bonus hits each add Vulnerable — several targets at once), unless the AoE
  //    carries key control (Stun / Ability Block): then Skirmisher (Marvel Church)
  //  · high Health → Striker (its bonus hit deals 20% of the Striker's Max Health to targets with 2+ Vulnerable)
  //  · at most 2 Strikers per squad — every Striker hit clears 1 Vulnerable, so more of them eat what the others need
  //  · the squad's Taunter → Fortifier (on hit it clears Vulnerable from the whole team); one Healer at most
  //  · somebody must apply Vulnerable (a Skirmisher or Raider) when the squad has Strikers or a Healer
  // sentence-level: does THIS character counter / assist (not "allies gain +100% Counterattack chance")
  const sents = t => t.split(/\s*(?:\|\|?|\.\s)\s*/).filter(Boolean);
  // v69 round 2: only real counter sources ("+50% Counterattack chance", "gain Counter", "chance to counterattack") — not rule
  // text like "When this character performs an ISO-8 attack, Counterattack, or an Assist…" (Professor Xavier) or
  // "Counterattack breaks this Chain" (Sylvie)
  const selfCounter = t => sents(t).some(x => /(?:gain|\+\d+%)[^|.]{0,30}counter(?:attack)?\b|counterattack chance|chance to counter|apply counter to (?:self|this character)|gain (?:\d+ )?counter\b/i.test(x) && !/lower[^|.]{0,30}counter|cannot counter|breaks this chain|when this character performs|enem/i.test(x) && (!/all(?:y|ies)/i.test(x) || /\bself\b/i.test(x)));
  const selfAssist = t => sents(t).some(x => /gain (?:\d+ )?assist now|this character (?:assists|will assist)|when this character assists|on assist\b|gain [^|.]{0,20}assist chance/i.test(x) && !/enem/i.test(x));
  const isoFeat = id => { const c = D.byId[id] || {}, tr = c.tr || [], t = kitTxt(id), sc = L.isoScores(id);
    const role = r => tr.includes(r) ? 1 : 0;
    const aoe = /attack all enemies|all enemies for \d+%/i.test(t) ? 1 : 0, adj = /primary and adjacent|chain to|adjacent targets/i.test(t) ? 1 : 0;
    const counter = selfCounter(t) ? 1 : 0, assist = selfAssist(t) ? 1 : 0;
    const rem = /clear [^|.]{0,30}positive effects?|flip [^|.]{0,30}positive|copy and clear|steal [^|.]{0,20}positive/i.test(t) ? 1 : 0;
    const focus = /\+\d+% focus|gain [^|.]{0,25}focus|focus for this attack|cannot be resisted|ignores? resistance/i.test(t) ? 1 : 0;
    const ctrl = /apply[^|.]{0,40}\b(stun|ability block)\b/i.test(t) ? 1 : 0;
    const hp = 2 * role('Protector') + role('Brawler') + 0.5 * role('Support') + (/gain \+\d+% max health|for \d+% of this character's max health/i.test(t) ? 0.5 : 0);
    // v69: healing strength = sentences that heal ALLIES (not "Heal Block", not self-only), capped at 3 — a primary healer, not
    // a character with one side heal (Blade (Mighty), High Evolutionary and Venom were coming out as Healers)
    const hs = Math.min(3, sents(t).filter(x => /\bheal(?:s|ed|ing)?\b|regeneration/i.test(x) && /all(?:y|ies)/i.test(x) && !/enem/i.test(x) && !/heal block/i.test(x)).length);
    return { taunt: sc.f.taunt, heal: hs >= 2 ? 1 : 0, hs, deb: sc.f.deb, crit: sc.f.crit, aoe, adj, counter, assist, rem, focus, ctrl, hp, dmg: role('Blaster') || role('Brawler'), prot: role('Protector'), ctrlr: role('Controller'), sup: role('Support') }; };
  // v69 round 2: the scales were lopsided — nearly every kit applies some debuff, so "debuffer" pushed half the roster to
  // Skirmisher (Professor Xavier off Orange 3 Raider). Debuffs now count less, counters / assists / buff-stripping stay strong.
  // Marvel Church's ISO-8 guide names these classes outright (Gamma example team + class examples) — a +2 nudge, any team
  const MC_ISO = { AmadeusCho: 'skirmisher', Hulk: 'raider', SheHulk: 'striker', Abomination: 'raider', RedHulk: 'striker', Kestrel: 'striker', Pyro: 'skirmisher', IronMan: 'raider' };
  L.MC_ISO = MC_ISO; const MC_ISO0 = Object.assign({}, MC_ISO), MC_ALT = {}, MC_TEAM = {}; L.MC_ALT = MC_ALT;
  const isoClassScores = f => ({
    skirmisher: 2.5 * (f.counter || f.assist) + (f.focus ? 0.4 : 1) * Math.min(1.2, f.deb * 0.25 + f.rem * 0.8) + 0.5 * f.ctrlr + (f.aoe && f.ctrl ? 1 : 0),
    raider: 2.5 * f.aoe + 1 * f.adj * (1 - f.aoe) + 0.5 * f.crit - (f.aoe && f.ctrl ? 1.5 : 0),
    striker: 1 + 1.2 * f.hp + f.dmg - f.aoe,
    healer: f.heal ? 1.2 * f.hs + 0.6 * f.sup : 0,
    fortifier: f.taunt ? 3 + 1.5 * f.prot : 0 });
  const isoWhy = (k, f) => f && f.mc === k ? `Marvel Church${f.mcTeam ? '’s ' + f.mcTeam + ' breakdown' : '’s ISO-8 guide'} puts this character on ${k === 'skirmisher' ? 'Skirmisher (strips buffs, applies Vulnerable)' : k[0].toUpperCase() + k.slice(1)}` : k === 'skirmisher' ? (f.counter || f.assist ? `${f.assist ? 'assists' : 'counterattacks'} — Skirmisher’s 2 Vulnerable also land on assists and counters` : f.rem && !f.deb ? 'strips enemy buffs — Skirmisher (Marvel Church’s Brawn example)' : f.aoe && f.ctrl ? 'hits everyone but carries Stun / Ability Block — Skirmisher’s Focus lands them (Marvel Church)' : `applies debuffs${f.focus ? '' : ' and its attacks have no Focus bonus'} — Skirmisher’s +150% Focus helps them land and its hits add 2 Vulnerable`)
    : k === 'raider' ? (f.aoe ? 'hits all enemies — Raider’s crits and bonus hits add Vulnerable to several targets at once' : 'hits several targets — Raider’s crits add Vulnerable')
    : k === 'striker' ? (f.hp >= 2 ? 'high-Health role — Striker’s bonus hit deals 20% of Max Health to targets with 2+ Vulnerable' : 'damage dealer — Striker cashes in the Vulnerable the others apply')
    : k === 'healer' ? 'heals allies — Healer adds Regeneration each turn and +50% active healing'
    : 'the squad’s Taunter — Fortifier Barriers every turn and, when hit, clears Vulnerable from the whole team';
  L.isoLvTxt = lv => !lv ? 'none' : lv >= 16 ? 'Orange ' + (lv - 15) : lv >= 11 ? 'Purple ' + (lv - 10) : lv >= 6 ? 'Blue ' + (lv - 5) : 'Green ' + lv;
  const ISO_CAP = { fortifier: 1, healer: 1, skirmisher: 2, raider: 2, striker: 2 };
  L.ISO_CAP = ISO_CAP;
  L.isoAdvice = team => { const ids = (team || []).filter(Boolean); if (!ids.length) return [];
    const bt = L.baseTeam(ids), known = L.ISO_KNOWN[bt.base]; const K = ['skirmisher', 'raider', 'striker', 'healer', 'fortifier'];
    const rows = ids.map(id => { const f = isoFeat(id), sc = isoClassScores(f), ro = (D.byId[id] || {}).ro || {}, r = L.isoRank(id); if (MC_ISO[id]) { sc[MC_ISO[id]] += 2; f.mc = MC_ISO[id]; f.mcTeam = MC_TEAM[id] || ''; } (MC_ALT[id] || []).forEach(k => { sc[k] += 1; });
      const ord = K.slice().sort((a, b) => sc[b] - sc[a]);
      return { id, f, sc, ord, cur: ro.iso || null, rec: null, why: '', src: '', rank: r, label: L.isoLabel(id), low: !!ro.lvl && r < L.ISO_LOW, owned: !!(D.byId[id] || {}).owned }; });
    if (known) rows.forEach(o => { o.rec = known.cls[o.id] || o.ord[0]; o.src = known.cls[o.id] ? known.src : ''; o.why = known.cls[o.id] ? 'community ' + L.prettyTeam(bt.base) + ' set' : isoWhy(o.rec, o.f); });
    else {
      // v69 round 2 — fewest switches that follow the rules: (1) characters whose current class is right or close enough keep it
      // (smallest loss first) — close enough = within 0.75 when the switch is free, more when it costs levels, always when you
      // switched it yourself in the latest pull; (2) the rest take their best class that still has room (1 Fortifier — Taunters
      // only, 1 Healer — real healers only, 2 of the others), clearest first; (3) at most 3 switches per squad
      const n = {}, room = (o, k) => (n[k] || 0) < ISO_CAP[k] && (k !== 'fortifier' || o.f.taunt) && (k !== 'healer' || o.f.heal);
      const lvOf = o => ((D.byId[o.id] || {}).ro || {}).isoL || {}, mineOf = o => ((D.byId[o.id] || {}).ro || {}).isoChg;
      const tolOf = (o, k) => { const lv = lvOf(o), lost = Math.max(0, (lv[o.cur] || 0) - (lv[k] || 0)); return lost ? 1.25 + lost : 0.75; };
      rows.forEach(o => { const mine = mineOf(o); o.own = !!(mine && mine.to === o.cur); o.loss = o.cur ? o.sc[o.ord[0]] - o.sc[o.cur] : 9; });
      rows.filter(o => o.cur && (o.own || o.loss <= tolOf(o, o.ord[0]))).sort((x, y) => (y.own - x.own) || x.loss - y.loss).forEach(o => { if (room(o, o.cur)) { o.rec = o.cur; o.kept = true; n[o.cur] = (n[o.cur] || 0) + 1; } });
      rows.filter(o => !o.rec).sort((x, y) => (y.sc[y.ord[0]] - y.sc[y.ord[1]]) - (x.sc[x.ord[0]] - x.sc[x.ord[1]])).forEach(o => { const k = o.ord.find(k => room(o, k)) || o.ord[0]; o.rec = k; n[k] = (n[k] || 0) + 1; });
      const sw = rows.filter(o => o.cur && o.rec !== o.cur).sort((x, y) => (x.sc[x.rec] - x.sc[x.cur]) - (y.sc[y.rec] - y.sc[y.cur]));
      while (sw.length > 3) { const o = sw.shift(); if ((n[o.cur] || 0) >= ISO_CAP[o.cur]) continue; n[o.rec]--; o.rec = o.cur; o.kept = true; o.capped = true; n[o.cur] = (n[o.cur] || 0) + 1; }
      rows.forEach(o => { const lv = lvOf(o), lc = lv[o.cur] || 0, lt = lv[o.rec] || 0, lost = Math.max(0, lc - lt); o.cost = o.cur && o.rec !== o.cur ? lost : 0; o.recLv = lt;
        o.why = o.rec === o.cur ? (o.own ? `you switched to ${cap1(o.cur)} yourself (${mineOf(o).on}) — kept` + (o.f.mc === o.cur ? ' · Marvel Church agrees' : '') : o.capped ? `${cap1(o.cur)} kept — this squad already has 3 bigger switches` : o.cur !== o.ord[0] ? `${cap1(o.cur)} fits well enough` + (Math.max(0, lc - (lv[o.ord[0]] || 0)) ? ` — ${cap1(o.ord[0])} would drop you from ${L.isoLvTxt(lc)} to ${L.isoLvTxt(lv[o.ord[0]] || 0)}` : '') : isoWhy(o.rec, o.f))
          : (o.rec !== o.ord[0] ? `${cap1(o.ord[0])} slots are full in this squad (${ISO_CAP[o.ord[0]]} max) — ` : '') + isoWhy(o.rec, o.f) + (o.cur ? (lost ? ` · costs ${lost} level${lost > 1 ? 's' : ''} (${L.isoLvTxt(lc)} → ${L.isoLvTxt(lt)})` : lt ? ` · free switch — your ${cap1(o.rec)} is already ${L.isoLvTxt(lt)}` : '') : ''); });
      if (!rows.some(o => o.rec === 'skirmisher' || o.rec === 'raider') && rows.some(o => o.rec === 'striker' || o.rec === 'healer')) {
        const c = rows.filter(o => o.rec !== 'fortifier').map(o => ({ o, k: o.sc.skirmisher >= o.sc.raider ? 'skirmisher' : 'raider' })).sort((a, b) => (b.o.sc[b.k] - b.o.sc[b.o.rec]) - (a.o.sc[a.k] - a.o.sc[a.o.rec]))[0];
        if (c) { c.o.rec = c.k; c.o.why = 'nobody else applies Vulnerable — ' + isoWhy(c.k, c.o.f); } }
      // the basic Marvel Church set is Skirmisher + Raider + Striker: with 3+ Vulnerable sources and no Striker, the one who
      // loses least cashes it in
      const vs = rows.filter(o => o.rec === 'skirmisher' || o.rec === 'raider');
      if (!rows.some(o => o.rec === 'striker') && vs.length >= 3) { const c = vs.slice().sort((a, b) => (b.sc.striker - b.sc[b.rec]) - (a.sc.striker - a.sc[a.rec]))[0];
        c.rec = 'striker'; c.why = 'three already apply Vulnerable and nobody cashes it in — ' + isoWhy('striker', c.f); } }
    rows.forEach(o => { o.change = !o.cur || o.rec !== o.cur; if (!o.cur) o.why = 'no ISO-8 equipped — ' + o.why; o.keep = !o.change; o.what = ISO_WHY[o.rec]; delete o.sc; delete o.f; delete o.ord; }); return rows; };
  const cap1 = x => x ? x[0].toUpperCase() + x.slice(1) : x;
  L.ISO_WHY = ISO_WHY;
  // ---- v68 placement (Andrew): splash hits the target and its neighbours, so the Taunter goes on an EDGE (one neighbour
  // instead of two); beside it the ally who takes a hit best or gains from being hit (counterattacks, Speed Bar / buffs when
  // hit, Deflect / Evade / Block, Barrier, high-Health role); healers and revivers away from the Taunter; characters with
  // adjacent-ally effects next to the Taunter. Community orders (Winter Guard, Allspark) win.
  let ADJ = null; const adjSet = () => { if (ADJ && ADJ.d === D) return ADJ.s; const s = new Set(); D.tags.forEach((t, i) => { if (/allies_adjacent/.test(t)) s.add(i); }); ADJ = { d: D, s }; return s; };
  const PFC = new Map(); const placeFeat = id => { if (PFC.d !== D) { PFC.clear(); PFC.d = D; } if (PFC.has(id)) return PFC.get(id); const r = placeFeat0(id); PFC.set(id, r); return r; };
  const placeFeat0 = id => { const t = kitTxt(id), tr = (D.byId[id] || {}).tr || [], S0 = adjSet();
    const taunt = /\bgain[^|.]{0,60}\bTaunt\b/i.test(t) && !/cannot gain[^|.]*Taunt/i.test(t.replace(/Enemies cannot gain[^|.]*/gi, '')) ? 1 + (tr.includes('Protector') ? 1 : 0) + (/On Spawn[^|]{0,60}Taunt/i.test(t) ? 1 : 0) : 0;
    const rx = []; let react = 0;
    if (selfCounter(t)) { react += 2; rx.push('counterattacks'); }
    if (/when (?:this character is )?(?:attacked|hit)|on being (?:attacked|hit)|when attacked/i.test(t)) { react += 1.5; rx.push(/when[^|.]{0,40}(?:attacked|hit)[^|.]{0,60}speed bar/i.test(t) ? 'gains Speed Bar when hit' : 'reacts when hit'); }
    if (/gain[^|.]{0,30}\b(deflect|evade|dodge|block)\b/i.test(t)) { react += 1; rx.push('Deflect / Evade / Block'); }
    if (/barrier self/i.test(t)) { react += 0.5; rx.push('Barriers self'); }
    if (tr.includes('Protector')) { react += 1; rx.push('Protector'); } else if (tr.includes('Brawler')) { react += 0.5; rx.push('Brawler'); }
    const heal = /heal[^|.]{0,40}\b(all allies|allies|ally)\b|most injured ally|regeneration to [^|.]{0,30}allies/i.test(t), rev = /\brevive/i.test(t.replace(/cannot be revived|nobody can be revived/gi, ''));
    return { taunt, react, rx, protect: (heal ? 2 : 0) + (rev ? 2.5 : 0), heal, rev, adj: ((D.byId[id] || {}).tgo || (D.byId[id] || {}).tg || []).some(i => S0.has(i)) }; };
  const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p)));
  L.placeAdvice = team => { const ids = (team || []).filter(Boolean); if (ids.length < 3) return null;
    // v69 community orders: Marvel Church's Symbiote Six (Riot in a corner with Taunt, Venom next to him, Knull in the centre,
    // Toxin, then Quicksilver (Symbiote) in the far corner — May 2026 team page, in your Dec 6 bundle notes)
    const SYM6 = ['Riot', 'Venom', 'Knull', 'Toxin', 'SymbioteQuicksilver'];
    if (SYM6.every(x => ids.includes(x))) return { order: SYM6.slice(), center: 'Knull', src: 'Marvel Church Symbiote Six page (May 2026)', note: 'Riot (Taunt) in a corner, Venom beside him, Knull in the centre, Toxin, Quicksilver (Symbiote) in the far corner.', why: ['Riot (Taunt) in the corner — splash reaches only Venom', 'Venom beside Riot', 'Knull in the centre', 'Toxin, then Quicksilver (Symbiote) in the far corner'] };
    if (ids.includes('RedGuardian') && ids.includes('UrsaMajor') && ids.includes('Darkstar')) { const rest = ids.filter(x => !['RedGuardian', 'UrsaMajor', 'Darkstar'].includes(x));
      return { order: ['Darkstar', rest[0] || null, 'RedGuardian', 'UrsaMajor', rest[1] || null], center: 'RedGuardian', src: 'Allspark, Nov 24 (KiD_CC / DESTROYER Winter Guard setup — given for attack)', note: 'Red Guardian in the middle with Ursa Major beside him and Darkstar on the opposite end — “In WAR, apply Defense Up to adjacent allies.”', why: [] }; }
    const F = {}; ids.forEach(id => { F[id] = placeFeat(id); });
    const T = ids.filter(id => F[id].taunt).sort((a, b) => F[b].taunt - F[a].taunt || L.charPow(b) - L.charPow(a))[0] || null;
    const P = ids.filter(id => id !== T && F[id].protect), A = ids.filter(id => id !== T && F[id].adj);
    if (!T && !A.length) return { order: null, note: 'No Taunter and no ability that depends on position — any order works.', why: [] };
    const slots = ids.concat(Array(5 - ids.length).fill(null)); const cur = (team || []).slice(0, 5);
    let best = null; perms(slots).forEach(o => { let sc = 0; const at = id => o.indexOf(id), nb = i => [o[i - 1], o[i + 1]].filter(Boolean);
      if (T) { const ti = at(T); if (ti === 0 || ti === 4) sc += 5; nb(ti).forEach(n => { sc += 1.5 * F[n].react; });
        P.forEach(p => { const d = Math.abs(at(p) - ti); sc += d === 1 ? -4 : d >= 3 ? 1 + (d === 4 ? 0.5 : 0) : 0; });
        A.forEach(a => { if (Math.abs(at(a) - ti) === 1) sc += 1.5; }); }
      A.forEach(a => { sc += 0.8 * nb(at(a)).length; });
      ids.filter(x => x !== T && F[x].taunt).forEach(x => { const i = at(x); if (i === 0 || i === 4) sc += 1; });
      o.forEach((x, i) => { if (x && cur[i] === x) sc += 0.01; });
      if (!best || sc > best.sc + 1e-9) best = { o: o.slice(), sc }; });
    const o = best.o, why = []; const nm = L.name, slot = id => o.indexOf(id) + 1;
    if (T) { const ti = o.indexOf(T), nbs = [o[ti - 1], o[ti + 1]].filter(Boolean);
      why.push(ti === 0 || ti === 4 ? `${nm(T)} (Taunt) on the ${ti === 0 ? 'left' : 'right'} edge — splash from hits on the Taunter reaches only one ally` : `${nm(T)} (Taunt) in slot ${ti + 1}`);
      nbs.forEach(n => why.push(`${nm(n)} beside the Taunter — ${F[n].rx.length ? F[n].rx.join(', ') : 'best of the rest at taking the splash'}`));
      P.forEach(p => why.push(`${nm(p)} (${F[p].rev ? 'revives' : 'heals'}) in slot ${slot(p)}, ${Math.abs(o.indexOf(p) - ti) === 1 ? 'next to the Taunter — no safer spot here' : 'away from the Taunter’s splash'}`)); }
    A.forEach(a => why.push(`${nm(a)} has adjacent-ally effects — slot ${slot(a)}${T && Math.abs(o.indexOf(a) - o.indexOf(T)) === 1 ? ', next to the Taunter who takes the hits' : ''}`));
    return { order: o, center: T, note: why.join(' · '), why }; };

  // ---- v68 in-game synergies ("Synergies Activated"): for character X, the abilities of each ally that X's traits (or name)
  // switch on. Counted per ally ability, like the game's green shield number (checked against an in-game Champion squad:
  // Maestro 4, Ms. Marvel 6, Brawn 6, Miles 10, Nova 8). A line only counts when it acts on / needs the ally — a trigger
  // alone ("On CHAMPION ally dodge") doesn't — and multi-trait phrases ("HERO BRAWLER ally") need every trait.
  const SYNC = new Map();
  const segTraits = phrase => { const w = phrase.trim().split(/\s+/); const out = []; let i = 0;
    while (i < w.length) { let hit = null; for (let j = w.length; j > i; j--) { const id = L.traitIdOf(w.slice(i, j).join(' ')); if (id) { hit = { id, j }; break; } } if (!hit) return null; out.push(hit.id); i = hit.j; } return out; };
  const abilSyn = cid => { if (SYNC.d !== D) { SYNC.clear(); SYNC.d = D; } if (SYNC.has(cid)) return SYNC.get(cid);
    const out = L.abilities(cid, 'own').map(x => { const steps = x.steps || [];
      const refs = steps.flatMap(st => (st.rf || []).filter(f => f.rel === 'ally' && !f.neg && f.role !== 'trig'));
      const phr = []; steps.forEach(st => { const t = st.t || ''; const re = /((?:[A-Z][A-Z0-9'\-\.]*[A-Z0-9](?:\s+[A-Z][A-Z0-9'\-\.]*[A-Z0-9])*)(?:\s*,\s*(?:or\s+|and\s+)?|\s+or\s+|\s+and\s+)?)+(?=\s+all(?:y|ies)\b)/g; let m;
        while ((m = re.exec(t))) { if (/non-$/i.test(t.slice(Math.max(0, m.index - 4), m.index))) continue; splitNames(m[0]).forEach(n => { const seg = segTraits(n.replace(/^(?:OR|AND)\s+/, '')); if (seg) phr.push(seg); }); } });
      const a = x.a || {}; return { name: a.n || '', slot: a.s || '', refs, phr, lines: steps.map(st => st.t || '').filter(Boolean) }; });
    SYNC.set(cid, out); return out; };
  const actBy = (ab, x) => { const ch = ab.refs.some(f => f.k === 'char' && f.id === x); const tr = ab.refs.filter(f => f.k !== 'char' && L.hasTrait(x, f.id));
    const ok = ch || (tr.length && ab.phr.some(seg => seg.every(t => L.hasTrait(x, t))));
    return ok ? [...new Set([...(ch ? [L.name(x)] : []), ...tr.map(f => ((D.traits[f.id] || {}).n || f.id).toUpperCase())])] : null; };
  L.synergies = team => { const ids = (team || []).filter(Boolean);
    return ids.map(x => { const by = []; ids.forEach(y => { if (y === x) return; const abs = [];
        abilSyn(y).forEach(ab => { const tr = actBy(ab, x); if (tr) abs.push({ name: ab.name, slot: ab.slot, traits: tr, lines: ab.lines }); });
        if (abs.length) by.push({ ally: y, abilities: abs }); });
      return { id: x, n: by.reduce((t, b) => t + b.abilities.length, 0), by }; }); };
  L.synCounts = team => { const o = {}; L.synergies(team).forEach(x => { o[x.id] = x.n; }); return o; };

  // ---- v68 a team's full-kit member requirement (Andrew: "make a note of the required members"): the most members any
  // line of the team needs (with N allies of the team → N + 1), and the lines that need it
  L.teamReq = (tid, mode) => { const tr = D.traits[tid]; if (!tr) return null; const ms = (tr.m || []).filter(id => D.byId[id]);
    const lines = []; let req = 0; const modes = mode ? [mode] : ['def', 'off'];
    ms.forEach(id => modes.forEach(md => kitLines(id, tid, md).forEach(x => { if (lines.some(l => l.id === id && l.t === x.st.t)) return; req = Math.max(req, x.need + 1); lines.push({ id, need: x.need, t: x.st.t || '', mode: md }); })));
    lines.sort((a, b) => b.need - a.need); return { tid, team: L.prettyTeam(tid), req, lines, members: ms.length }; };
  L.teamReqOf = team => { const bt = L.baseTeam((team || []).filter(Boolean)); return bt.umb || !D.traits[bt.base] ? null : L.teamReq(bt.base); };

  // ---- v69 key players (Andrew, Dec 7: "when choosing who to replace on a team make sure you understand who the key players
  // are"). Per team: FLEX = who the community and your own plans take out for a plug (counter lists' "(no X)" entries, your
  // Oct 29 war plan, Marvel Church's Arena pick); KEY = owns the line that sets the team's member count ("if this character has
  // 4 or more ABSOLUTE A-FORCE allies…"), named in teammates' kits, the main engine (most buffs / heals / auras for the team),
  // or a community core (Allspark's Winter Guard trio); the rest are CORE. In a lineup the only Taunt / healer / reviver is key
  // too. Swaps take flex first, then core, never a key player.
  const FLEX_PLAN = { SymbioteSix: [['Venom', 'Marvel Church Arena pick (Dec 2): Symbiote Six + Professor Xavier']], ShadowConclave: [['Sylvie', 'your war plan (Oct 29): Shadow Conclave + Mephisto']],
    WinterGuard: [['Yelena', 'your war plan (Oct 29): Winter Guard + Emma Frost']], Brimstone: [['ElsaBloodstone', 'your war plan (Oct 29): Brimstone + Apocalypse']],
    AbsoluteAForce: [['Wasp', 'your war plan (Oct 29): Absolute A-Force + Moon Girl + Dormammu']] };
  const KEY_COMMUNITY = { WinterGuard: [['RedGuardian', 'Allspark’s Winter Guard core (Nov 24)'], ['UrsaMajor', 'Allspark’s Winter Guard core (Nov 24)'], ['Darkstar', 'Allspark’s Winter Guard core (Nov 24)']],
    SymbioteSix: [['Knull', 'Marvel Church Symbiote Six page (May 2026): Knull in the centre; Sym6 + Professor X takes Venom out, not Knull']] };
  let FLEXC = null;
  const flexMap = () => { if (FLEXC && FLEXC.d === D && FLEXC.c === C) return FLEXC.m; const m = {};
    const add = (tid, id, w, src) => { if (!D.byId[id] || !L.hasTrait(id, tid)) return; const t = m[tid] || (m[tid] = {}); const e = t[id] || (t[id] = { w: 0, src: [] }); e.w += w; if (e.src.length < 4 && !e.src.includes(src)) e.src.push(src); };
    if (C) [['defs', 'community defense lists'], ['atts', 'community attack lists']].forEach(([k, lab]) => (C[k] || []).forEach(x => { const sp = x.spec; if (!sp || !(sp.no || []).length) return;
      (sp.t || []).forEach(([tid, n]) => sp.no.forEach(id => add(tid, id, n >= 4 ? 2 : 1, lab + ': ' + x.name))); }));
    Object.entries(FLEX_PLAN).forEach(([tid, xs]) => xs.forEach(([id, src]) => add(tid, id, 1.5, src)));
    FLEXC = { d: D, c: C, m }; return m; };
  const TRC = new Map();
  L.teamRoles = tid => { if (TRC.d !== D || TRC.c !== C) { TRC.clear(); TRC.d = D; TRC.c = C; } if (TRC.has(tid)) return TRC.get(tid);
    const tr = D.traits[tid]; if (!tr) return null; const mem = (tr.m || []).filter(id => D.byId[id] && D.byId[id].owned);
    const fm = flexMap()[tid] || {}, req = L.teamReq(tid, 'def'), maxNeed = req && req.lines.length ? req.lines[0].need : 0;
    const named = {}; mem.forEach(x => abilSyn(x).forEach(ab => ab.refs.forEach(f => { if (f.k === 'char' && f.id !== x && mem.includes(f.id)) (named[f.id] || (named[f.id] = new Set())).add(L.name(x)); })));
    // engine: who gives the team the most (support / aura links to teammates) in its strongest six
    const top = mem.slice().sort((a, b) => L.charPow(b) - L.charPow(a)).slice(0, 6), prov = {};
    if (top.length >= 3) L.interactions(top).forEach(l => { if (l.from !== l.to && top.includes(l.to) && (l.kind === 'support' || l.kind === 'aura')) prov[l.from] = (prov[l.from] || 0) + (l.kind === 'aura' ? 2 : 1); });
    const pv = top.map(id => prov[id] || 0).sort((a, b) => b - a), eng = pv.length >= 3 && pv[0] >= 6 && pv[0] >= 1.4 * pv[1] ? top.find(id => (prov[id] || 0) === pv[0]) : null;
    const kc = Object.fromEntries((KEY_COMMUNITY[tid] || []).map(([id, src]) => [id, src]));
    const rows = {}; mem.forEach(id => { const why = []; let k = 0;
      if (maxNeed >= 3 && req.lines.some(l => l.id === id && l.need === maxNeed)) { k += 2; why.push(`owns the line that needs ${maxNeed} ${L.prettyTeam(tid)} allies`); }
      if (kc[id]) { k += 2; why.push(kc[id]); }
      if (eng === id) { k += 2; why.push(`the team’s engine — ${prov[id]} buffs / heals / auras for teammates`); }
      if (named[id]) { k += 1; why.push('named in ' + [...named[id]].join(', ') + '’s kit'); }
      const fx = fm[id]; const role = fx ? 'flex' : k >= 2 ? 'key' : 'core';
      if (fx) why.unshift(fx.src[0].replace(/^community (defense|attack) lists: /, 'community lists: ') + (fx.src.length > 1 ? ` (+${fx.src.length - 1} more)` : ''));
      rows[id] = { id, role, k, flexW: fx ? fx.w : 0, prov: prov[id] || 0, why }; });
    const res = { tid, team: L.prettyTeam(tid), req: req ? req.req : 0, rows };
    TRC.set(tid, res); return res; };
  // a lineup: team roles + the only Taunt / healer / reviver; outsiders are 'plug' / 'out'
  L.keyPlayers = team => { const ids = (team || []).filter(Boolean); const bt = L.baseTeam(ids); if (bt.umb || !D.traits[bt.base] || bt.n < 3) return null;
    const R = L.teamRoles(bt.base), pf = {}; ids.forEach(id => { pf[id] = placeFeat(id); });
    const rows = ids.map(id => { const r0 = R.rows[id]; if (!r0) return { id, role: plugTier(id) ? 'plug' : 'out', why: [plugTier(id) ? 'prized plug (tier ' + plugTier(id) + ')' : 'not ' + R.team] };
      const r = { id, role: r0.role, base: r0.role, k: r0.k, flexW: r0.flexW, prov: r0.prov, why: r0.why.slice() };
      if (pf[id].taunt && !ids.some(x => x !== id && pf[x].taunt)) { r.why.push('the only Taunt here'); r.uniq = true; r.uT = true; }
      if (pf[id].protect && !ids.some(x => x !== id && pf[x].protect)) { r.why.push(pf[id].rev ? 'the only revive here' : 'the only healer here'); r.uniq = true; r.uP = true; }
      if (r.uniq) r.role = 'key'; return r; });
    return { tid: bt.base, team: R.team, rows }; };
  // may `inId` take `out`'s slot? null = no (a key player); else the tier: 'out' (an outsider), 'flex', 'core'. The only Taunt /
  // healer / reviver can go when the newcomer brings the same (Iron Raider + Ares for Iron Monger — both Taunt)
  L.canReplace = (team, out, inId) => { const K = L.keyPlayers(team); if (!K) return { tier: 'any' }; const r = K.rows.find(x => x.id === out); if (!r) return null;
    if (r.role === 'out' || r.role === 'plug') return { tier: 'out' }; if (r.base === 'key') return null;
    if (r.uniq) { const g = inId ? placeFeat(inId) : null; if (!g || (r.uT && !g.taunt) || (r.uP && !g.protect)) return null; }
    return { tier: r.base }; };
  // who goes first when a slot is needed: flex (most-cited first), then core (least key weight, fewest team links, lowest power)
  L.swapOrder = team => { const K = L.keyPlayers(team); if (!K) return (team || []).filter(Boolean).slice().sort((a, b) => L.charPow(a) - L.charPow(b));
    return K.rows.filter(r => r.role === 'flex' || r.role === 'core').sort((a, b) => (a.role === 'flex' ? 0 : 1) - (b.role === 'flex' ? 0 : 1) || b.flexW - a.flexW || a.k - b.k || a.prov - b.prov || L.charPow(a.id) - L.charPow(b.id)).map(r => r.id); };
  L.isKeyIn = (team, id) => { const K = L.keyPlayers(team); const r = K && K.rows.find(x => x.id === id); return !!(r && r.role === 'key'); };

  // v69 round 2: what to build next for this defense — weak links in the planned squads, key players first (they can't be
  // swapped out, so building them is the only fix), then by how strong the squad is (better squads first)
  L.buildPriorities = (teams, opts) => { const vo = Object.assign({ floorPct: 15 }, opts || {}); const out = [];
    (teams || []).forEach((t, i) => { const ids = (t || []).filter(Boolean); if (ids.length < 3) return; const st = L.teamStrength(ids, vo), K = L.keyPlayers(ids);
      st.weak.forEach(w => { const r = K && K.rows.find(x => x.id === w.id), ro = (D.byId[w.id] || {}).ro || {};
        out.push({ id: w.id, sq: i, team: L.baseTeam(ids).label, role: r ? r.role : 'out', key: !!(r && r.role === 'key'), low: !!w.low, why: w.why, e: w.e, v: st.v,
          now: `${(L.charPow(w.id) / 1e6).toFixed(2)}M · G${ro.gear || '–'}${ro.gear && ro.gear < 21 ? ' ' + (ro.gs || 0) + '/6' : ''} · L${ro.lvl || '–'}${ro.dia ? ' · ' + ro.dia + '◆' : ''}` }); }); });
    // v72: within key players, the ones far under your defense power first (they cost their squad most), then stronger squads
    return out.sort((a, b) => (b.key - a.key) || (b.low - a.low) || (b.v - a.v) || (a.e - b.e)); };

  // ---- whole-roster war plan: defense first (offense kits kept for attack), then attack teams from what is left —
  // no character in two places. Attack = your teams with like-for-like swaps, 3-of-5 still goes, topped up with new
  // teams from free characters until `target` teams.
  L.planAttack = o => { o = o || {}; const target = o.target || 14, src = o.src || {}, used = o.used || [], defIds = (o.defIds || []).slice();
    const fx = L.fixAttackConflicts(o.atk || [], used, defIds); const teams = fx.teams; const st = L.attackStatus(teams, used, defIds);
    const bd = C ? L.attackBoard(teams, src, defIds) : null; const per = {}; if (bd) bd.targets.forEach(t => t.hits.forEach(x => { per[x.i] = (per[x.i] || 0) + 1; }));
    const pw = i => L.lineupPower(teams[i]).pow;
    const taken = new Set(defIds); st.filter(s => s.status === 'used').forEach(s => s.ids.forEach(id => taken.add(id)));
    const ready = st.filter(s => s.status === 'ready').sort((a, b) => (per[b.i] || 0) - (per[a.i] || 0) || pw(b.i) - pw(a.i)); const out = [];
    ready.forEach(s => { if (out.length >= target) return; const avail = teams[s.i].filter(id => id && ownedId(id) && !taken.has(id)); if (avail.length < 3) return;
      avail.forEach(id => taken.add(id)); out.push({ i: s.i, t: teams[s.i].slice(), avail, short: teams[s.i].filter(id => id && !avail.includes(id)), subs: fx.changes.filter(c => c.i === s.i), beats: per[s.i] || 0, kind: 'yours' }); });
    if (out.length < target && C) L.suggestAttackTeams([...taken], src, target - out.length).forEach(g => { g.team.forEach(id => taken.add(id)); out.push({ i: null, t: g.team.slice(), avail: g.team.slice(), short: [], subs: [], beats: g.n, kind: 'new', name: g.name }); });
    // v68 attack plugs (Quasar, Silver Surfer (Breaker), Magik (Breaker)): a free one takes the place of a member when the
    // team then beats more listed defenses — 4 of a team keep that team's targets, so the plug only adds
    if (C) { const ap = Object.keys(L.PLUGS).filter(id => L.PLUGS[id].side === 'off' && ownedId(id) && !taken.has(id) && L.charPow(id) >= 0.7 * (refs().defRef || 0));
      ap.forEach(pid => { let best = null; out.forEach(x => { if (x.t.includes(pid)) return; const n0 = L.attackBoard([x.t], src, defIds).targets.length;
        const named = new Set(x.t.flatMap(y => abilSyn(y).flatMap(ab => ab.refs.filter(f => f.k === 'char').map(f => f.id))));
        const KX = L.keyPlayers(x.t), el = KX ? x.avail.map(id => ({ id, c: L.canReplace(x.t, id, pid) })).filter(e => e.c) : null, anyF = el && el.some(e => e.c.tier === 'flex');
        (el ? el.filter(e => !anyF || e.c.tier === 'flex').map(e => e.id) : x.avail.filter(id => !named.has(id))).filter(id => !L.PLUGS[id]).forEach(o => { const t = x.t.map(y => y === o ? pid : y), n = L.attackBoard([t], src, defIds).targets.length;
          if (n > n0 && (!best || n - n0 > best.d || (n - n0 === best.d && L.charPow(o) < L.charPow(best.o)))) best = { x, o, t, d: n - n0, n }; }); });
        if (!best) return; const x = best.x; taken.add(pid); x.t = best.t; x.avail = x.avail.map(y => y === best.o ? pid : y); x.beats = best.n;
        x.subs.push({ i: x.i, out: best.o, in: pid, why: 'prized attack plug — +' + best.d + ' listed target' + (best.d > 1 ? 's' : ''), plug: true }); }); }
    // v69 open slots: a team going with fewer than five (a member on defense / used elsewhere, or an empty slot) gets the free
    // character that helps it most — listed targets first, then a teammate of the same team, a prized plug, power
    if (C) { const DR = refs().defRef || 0;
      const freeA = () => D.chars.filter(c => c.owned && !taken.has(c.id) && L.charPow(c.id) >= 0.6 * DR).map(c => c.id).sort((a, b) => L.charPow(b) - L.charPow(a)).slice(0, 20);
      out.forEach(x => { for (let k = 0; k < 5; k++) { const cur = x.t[k]; if (cur && x.avail.includes(cur)) continue;
        const base = x.t.filter((y, j) => j !== k && y && x.avail.includes(y)); if (base.length < 3) continue; const bb = L.baseTeam(base).base, n0 = L.attackBoard([base], src, defIds).targets.length;
        let best = null; freeA().forEach(id => { const n = L.attackBoard([base.concat(id)], src, defIds).targets.length; if (n < n0) return;
          const sc = (n - n0) * 10 + (bb && L.hasTrait(id, bb) ? 4 : 0) + (L.PLUGS[id] ? 2 : 0) + L.charPow(id) / 1e6; if (!best || sc > best.sc) best = { id, sc, n }; });
        if (!best) continue; taken.add(best.id); x.subs.push({ i: x.i, out: cur || null, in: best.id, why: cur ? L.name(cur) + ' is busy — best free fill' + (best.n > n0 ? ' (+' + (best.n - n0) + ' targets)' : '') : 'fills the open slot', fill: true });
        x.t[k] = best.id; x.avail.push(best.id); x.short = (x.short || []).filter(y => y !== cur); x.beats = Math.max(x.beats || 0, best.n); } }); }
    const dropped = st.filter(s => (s.status === 'blocked' || s.status === 'ready') && !out.some(x => x.i === s.i)).map(s => ({ i: s.i, why: s.status === 'blocked' ? 'too few of its characters free' : out.length >= target ? 'beyond your ' + target + ' attack teams' : 'its characters are needed elsewhere' }));
    return { teams: out, dropped, target, usedTeams: st.filter(s => s.status === 'used').map(s => s.i) }; };
  L.planWar = o => { o = o || {}; const t0 = Date.now(); const def = L.recommendDefense(o.def || {});
    const defIds = [...(o.def && o.def.exclude || []), ...def.squads.flatMap(c => c.t), ...Object.values(def.reinf).flat()];
    const atk = L.planAttack(Object.assign({}, o.atk || {}, { defIds })); return { def, atk, ms: Date.now() - t0 }; };

  // ==== v70 battle simulator (Andrew, Dec 7: "the enemy is not human controlled … run on an algorithm") ================
  // MSF fights are turn-based on Speed Bars, and the developers keep the AI "intentionally simplistic … choosing the most
  // powerful attack available" (Game Informer, 2020). This replays a fight from your roster stats and the parsed ability
  // lines — attacks (%, piercing, AoE, adjacent, drain), buffs / debuffs with Marvel Church's numbers (Offense / Defense
  // Up & Down ±50%, Minor ±25%, Speed Up / Slow ±50%, Regeneration 10%, Vulnerable +10%, Exhausted +20%, Taunt, Stealth,
  // Evade, Deflect 25%, Counter 60%, Deathproof, Immunity, Stun, Ability Block, Disrupted, Heal Block, Safeguard / Trauma,
  // flips), heals, barriers, Speed Bar, Ability Energy, revives, assists — many times over (Monte Carlo). Numbers the game
  // doesn't publish (armor curve, Focus vs Resist, Bleed size, AI target choice) live in L.SIM and are tuned against the
  // counter lists' ratings (L.simCalibrate). Treat results as a strong estimate, not a replay of the real game.
  const SIM = L.SIM = { runs: 160, maxTurns: 110, armorK: 2.0, focusExp: 2, bleedPct: 0.15, blindMiss: 0.5, aiLow: 0.7,
    counterPct: 0.6, assistPct: 0.6, drain: 0.3, critBase: 0.5, startBar: 12, dmgScale: 1, version: 'v70' };
  // tuned on the counter lists (L.simCalibrate): focus vs resist ~linear; a 10% defender edge makes ⊜ (even) matchups ~50/50
  SIM.focusExp = 1; SIM.defEdge = 0.1;
  SIM.calib = { n: 180, fav: 47, against: 33, rho: 0.33, on: '2026-12-08' };
  const SIM_POS = new Set(['Offense Up', 'Minor Offense Up', 'Defense Up', 'Minor Defense Up', 'Speed Up', 'Taunt', 'Stealth', 'Evade', 'Deflect', 'Minor Deflect', 'Counter',
    'Immunity', 'Safeguard', 'Regeneration', 'Minor Regeneration', 'Deathproof', 'Assist Now', 'Charged', 'Revive Once', 'Empowered']);
  const SIM_NEG = new Set(['Offense Down', 'Minor Offense Down', 'Defense Down', 'Minor Defense Down', 'Slow', 'Stun', 'Ability Block', 'Blind', 'Disrupted', 'Heal Block', 'Trauma',
    'Bleed', 'Minor Bleed', 'Vulnerable', 'Exhausted', 'Exposed', 'Silence', 'Darkness']);
  const SIM_FLIP = { 'Offense Up': 'Offense Down', 'Offense Down': 'Offense Up', 'Defense Up': 'Defense Down', 'Defense Down': 'Defense Up', 'Minor Defense Up': 'Minor Defense Down',
    'Minor Defense Down': 'Minor Defense Up', 'Speed Up': 'Slow', Slow: 'Speed Up', Taunt: 'Bleed', Stealth: 'Bleed', Counter: 'Bleed', Deathproof: 'Bleed', Immunity: 'Disrupted',
    Disrupted: 'Immunity', Safeguard: 'Trauma', Trauma: 'Safeguard', Regeneration: 'Bleed', 'Minor Regeneration': 'Minor Bleed', Bleed: 'Regeneration', 'Minor Bleed': 'Minor Regeneration',
    'Ability Block': 'Evade', Evade: 'Ability Block', Blind: 'Stealth', 'Heal Block': 'Deathproof', Stun: 'Counter', Deflect: 'Vulnerable', 'Minor Deflect': 'Vulnerable' };
  // effects that last until used (or stack), not by turns
  const SIM_USE = new Set(['Evade', 'Deflect', 'Minor Deflect', 'Counter', 'Deathproof', 'Assist Now', 'Charged', 'Exposed', 'Revive Once', 'Empowered', 'Exhausted']);
  const SIM_LOGT = { spawn: 'battle start', spawn_last: 'battle start', match_start: 'battle start', until_first_turn: 'battle start', first_turn: 'first turn', kill: 'after a kill',
    death_ally: 'ally down', death_enemy: 'enemy down', death_self: 'on defeat', revive: 'revived', hp_self: 'low health', hp_ally: 'ally low' };
  const SIM_STACK = new Set(['Evade', 'Deflect', 'Minor Deflect', 'Counter', 'Charged', 'Vulnerable', 'Exhausted', 'Bleed', 'Minor Bleed', 'Assist Now']);
  let SEED = 1; const rnd = () => { SEED = (SEED * 1103515245 + 12345) % 2147483648; return SEED / 2147483648; };
  const STATK = { 'Max Health': 'maxHp', Damage: 'dmg', Armor: 'armor', Focus: 'focus', 'Extra Focus': 'focus', Resistance: 'resist', 'Extra Resistance': 'resist', Speed: 'speed',
    'Crit Chance': 'crit', 'Extra Crit Chance': 'crit', 'Crit Damage': 'critD', 'Dodge Chance': 'dodge', 'Block Chance': 'block', 'Block Amount': 'blockAmt', Drain: 'drain',
    'Damage Reduction': 'dr', 'Counter Chance': 'counterCh', 'Assist Chance': 'assistCh' };
  // stand-in stats for a character you don't own (an enemy's Annihilus): the owned character of the same role nearest in power
  const standIn = id => { const c = D.byId[id] || {}, role = ['Protector', 'Brawler', 'Blaster', 'Controller', 'Support'].find(r => (c.tr || []).includes(r));
    const own = D.chars.filter(x => x.owned && x.ro && x.ro.st && x.ro.st.health && (!role || (x.tr || []).includes(role))).sort((a, b) => b.ro.pow - a.ro.pow);
    return own[Math.min(10, own.length - 1)] || null; };
  const TPL = new Map();
  // a unit template: stats + the ability lines live for that side (attackers: WAR OFFENSE / all-mode lines; defenders: WAR DEFENSE)
  // v74: SIM.maxKits = every unit plays its full kit (validation against the global war stats); stats still from the roster / stand-in
  const simTpl = (id, side) => { const mx = SIM.maxKits === true || SIM.maxKits === side, k = id + '|' + side + (mx ? '|M' : ''); if (TPL.d !== D) { TPL.clear(); TPL.d = D; } if (TPL.has(k)) return TPL.get(k);
    const c = D.byId[id] || {}, ro = c.ro || {}, own = !!(ro.st && ro.st.health), si = own ? null : standIn(id), st = own ? ro.st : ((si && si.ro.st) || {});
    const ab = {}; L.abilities(id, own && !mx ? 'own' : 'max').forEach(x => { const a = x.a || {}; if (own && !mx && x.ownLocked) return;
      const steps = (x.steps || []).filter(s => !s.miss && (side === 'def' ? !!s.def : L.offActive(s)));
      ab[a.s] = { slot: a.s, name: a.n || a.s, cost: a.oen != null ? a.oen : a.en, start: a.ose != null ? a.ose : a.se, steps,
        props: new Set(steps.filter(s => (s.tr || []).includes('on_use') || !(s.tr || []).length).flatMap(s => s.p || [])),
        pct: ((steps.find(s => (s.a || []).some(x => x.v === 'attack')) || { a: [] }).a.find(x => x.v === 'attack') || {}).pct || 0 }; });
    const trs = new Set(); Object.values(ab).forEach(a => a.steps.forEach(s => (s.tr || []).forEach(x => trs.add(x))));
    const t = { id, name: L.name(id), own, st, ab, trs, pow: own ? (L.charPow(id) || 1) : ((si && si.ro.pow) || 1), stand: si ? si.id : null }; TPL.set(k, t); return t; };
  const SID = new WeakMap(); let sidN = 0; const sid = s => SID.get(s) || (SID.set(s, ++sidN), sidN);
  const mkUnit = (id, side, slot, o) => { const T = simTpl(id, side), s = T.st || {}, k = o.scale || 1, room = side === 'def' ? (SIM.defEdge || 0) + (o.room || 0) : 0;
    const u = { id, name: T.name, side, slot, T, alive: true, bar: rnd() * SIM.startBar, fx: {}, barrier: 0, immune: new Set(), vs: [], dmgDone: 0, hpTrig: new Set(),
      maxHp: (s.health || 1e6) * k * (1 + room), dmg: (s.damage || 1e5) * k * (1 + room), armor: (s.armor || 0) * k, focus: (s.focus || 0) * k, resist: (s.resist || 0) * k,
      speed: s.speed || 100, crit: s.critChance || 0, critD: s.critDamageBonus || 0, dodge: s.dodgeChance || 0, block: s.blockChance || 0, blockAmt: s.blockAmount || 25,
      drain: 0, dr: 0, once: new Set(), used: new Set(), turns: 0, tmp: null, en: { special: (T.ab.special || {}).start || 0, ultimate: (T.ab.ultimate || {}).start || 0 } };
    u.hp = u.maxHp; return u; };
  // ---- one battle
  const simRun = (A, B, log) => {
    const all = A.concat(B); let turn = 0; const say = s => { if (log && log.length < 400) log.push(s); };
    const foes = u => (u.side === 'atk' ? B : A).filter(x => x.alive), mates = u => (u.side === 'atk' ? A : B).filter(x => x.alive);
    const has = (u, e) => !!(u.fx[e] && u.fx[e].n > 0), take = (u, e, n) => { const f = u.fx[e]; if (!f) return; f.n -= n || 1; if (f.n <= 0) delete u.fx[e]; };
    const add = (u, e, dur, n, src) => { if (!u.alive) return; const f = u.fx[e] || (u.fx[e] = { n: 0, dur: 0 }); f.n = SIM_STACK.has(e) ? Math.min(f.n + (n || 1), 99) : 1;
      f.dur = SIM_USE.has(e) ? Infinity : Math.max(f.dur, dur || (e === 'Taunt' || e === 'Stun' ? 1 : 2)); if (src) f.src = src.dmg; if (u.T.trs.has('on_effect:' + e)) trig(u, 'on_effect:' + e, {}); };
    const speedOf = u => u.speed * (has(u, 'Speed Up') ? 1.5 : 1) * (has(u, 'Slow') ? 0.5 : 1);
    const offM = u => (has(u, 'Offense Up') ? 1.5 : 1) * (has(u, 'Minor Offense Up') ? 1.25 : 1) * (has(u, 'Offense Down') ? 0.5 : 1) * (has(u, 'Minor Offense Down') ? 0.75 : 1) * Math.pow(0.8, (u.fx.Exhausted || { n: 0 }).n);
    const adj = x => { const side = (x.side === 'atk' ? A : B).filter(y => y.alive && y !== x).sort((a, b) => a.slot - b.slot); const l = side.filter(y => y.slot < x.slot).pop(), r = side.find(y => y.slot > x.slot); return [l, r].filter(Boolean); };
    const heal = (t, amt) => { if (!t.alive || has(t, 'Heal Block') || amt <= 0) return; t.hp = Math.min(t.maxHp, t.hp + amt); };
    const die = (t, by) => { t.alive = false; t.hp = 0; say(`   ✖ ${t.name} is defeated`); all.forEach(x => { if (x.alive) trig(x, 'death_any', { dead: t }); });
      trig(t, 'death_self', { attacker: by }); mates(t).forEach(m => trig(m, 'death_ally', { dead: t })); foes(t).forEach(f => trig(f, 'death_enemy', { dead: t })); if (by && by.alive) trig(by, 'kill', { dead: t }); };
    const hurt = (t, d, by, p) => { if (!t.alive || d <= 0) return 0; let rest = d; if (t.barrier > 0) { const b = Math.min(t.barrier, rest); t.barrier -= b; rest -= b; }
      t.hp -= rest; if (by) by.dmgDone += d;
      if (t.hp <= 0) { if (has(t, 'Deathproof') && !(p && p.has('ignore_deathproof'))) { t.hp = 1; take(t, 'Deathproof'); say(`   ${t.name} survives on Deathproof`); }
        else if (has(t, 'Revive Once')) { take(t, 'Revive Once'); t.hp = t.maxHp * 0.5; say(`   ${t.name} revives`); trig(t, 'revive', {}); } else die(t, by); }
      else { const pc = 100 * t.hp / t.maxHp; [75, 50, 40, 30, 25, 20, 10].forEach(h => { if (pc < h && !t.hpTrig.has(h)) { t.hpTrig.add(h); trig(t, 'hp_self', { below: h, attacker: by, hpUnit: t });
        mates(t).filter(m => m !== t).forEach(m => trig(m, 'hp_ally', { below: h, hpUnit: t, attacker: by })); foes(t).forEach(f => trig(f, 'hp_enemy', { below: h, hpUnit: t, tgt: t })); } }); }
      return d; };
    const debuff = (u, t, e, dur, n, p) => { if (!t.alive || t.immune.has(e)) return false;
      if (!(p && p.has('unresistable'))) { if (has(t, 'Immunity')) { take(t, 'Immunity'); return false; }
        const f = u.focus * (has(u, 'Offense Up') ? 1.5 : 1) * (has(u, 'Offense Down') ? 0.5 : 1) * (p && p.has('extra_focus') ? 1.5 : 1) * (1 + ((u.tmp ? u.tmp.focus : 0) + vsSum(u, t, 'focus')) / 100),
          r = t.resist * (has(t, 'Defense Up') ? 1.5 : 1) * (has(t, 'Defense Down') ? 0.5 : 1);
        if (f < r && rnd() > Math.pow(f / Math.max(1, r), SIM.focusExp)) return false; }
      add(t, e, dur, n, u); return true; };
    const buff = (t, e, dur, n) => { if (!t.alive || has(t, 'Disrupted') || t.immune.has('+' + e)) return; if (e === 'Barrier') return; add(t, e, dur, n); };
    // v74: clears and flips pick their N effects at random (the kits say "clear 2 random positive effects"), so a wide spread of
    // different buffs protects the important ones — the buff-diversity effect
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const z = a[i]; a[i] = a[j]; a[j] = z; } return a; };
    const clearFx = (t, which, n, src) => { const pos = which === 'pos'; if (pos && has(t, 'Safeguard')) return; if (!pos && has(t, 'Trauma')) return;
      const ks = Object.keys(t.fx).filter(e => (pos ? SIM_POS : SIM_NEG).has(e)); (n && n < ks.length ? shuf(ks) : ks).slice(0, n || 99).forEach(e => delete t.fx[e]); };
    const flipFx = (t, which, n, src) => { const pos = which === 'pos'; if (pos && has(t, 'Safeguard')) return; if (!pos && has(t, 'Trauma')) return;
      const ks = Object.keys(t.fx).filter(e => (pos ? SIM_POS : SIM_NEG).has(e) && SIM_FLIP[e]); (n && n < ks.length ? shuf(ks) : ks).slice(0, n || 99).forEach(e => { const f = t.fx[e]; delete t.fx[e]; add(t, SIM_FLIP[e], f.dur === Infinity ? 2 : f.dur, 1, src); }); };
    const vsSum = (u, t, k) => u.vs.reduce((s, v) => s + (v.stat === k && v.on.some(e => has(t, e)) ? v.pct : 0), 0);
    // 'per' lines: per:GAMMA|ally (allies with the trait), per:MYSTIC|enemy, per:Defense|Up (stacks of an effect on self)
    const perN = (u, s) => { const c = (s.co || []).find(x => x.startsWith('per:')); if (!c) return 1; const [nm, sd] = c.slice(4).split('|');
      if (/^(ally|allies|enemy|enemies|all)$/.test(sd || '')) { const tids = splitNames(nm || '').map(L.traitIdOf).filter(Boolean); if (!tids.length) return 1;
        const pool = /^enem/.test(sd) ? foes(u) : mates(u).filter(x => x !== u); return pool.filter(x => tids.some(t => L.hasTrait(x.id, t))).length; }
      const e = ((nm || '') + ' ' + (sd || '')).trim(); return u.fx[e] ? u.fx[e].n : 0; };
    // this attack's own stat lines ("+100% Crit Chance against targets with Defense Down", "+50% Extra Focus for each MYSTIC enemy")
    const useMods = (u, ab, ctx) => { const m = { dmg: 0, focus: 0, crit: 0, critD: 0 }; let any = false;
      ab.steps.forEach(s => { const tr = s.tr || []; if (tr.length && !tr.includes('on_use')) return; const st = (s.a || []).filter(x => x.v === 'stat'); if (!st.length) return;
        if (!cond(u, s, Object.assign({}, ctx))) return; const k = perN(u, s);
        st.forEach(x => { if ((x.tg || []).length && !x.tg.includes('self')) return; const key = STATK[x.stat]; if (!(key in m)) return; if (x.vs && !(ctx.tgt && x.vs.some(e => has(ctx.tgt, e)))) return;
          m[key] += (x.sign == null ? 1 : x.sign) * Math.abs(x.pct || 0) * k; any = true; }); });
      return any ? m : null; };
    // transfer / copy / spread of effects
    const moveFx = (u, x, step, ctx) => { const es = x.e || [], ex = new Set(x.ex || []), n = x.n || 1, pos = es.includes('*positive'), neg = es.includes('*negative');
      const pickE = t => Object.keys(t.fx).filter(e => !ex.has(e) && ((pos && SIM_POS.has(e)) || (neg && SIM_NEG.has(e)) || es.includes(e)));
      const T = tgts(u, x.tg, step, ctx), friends = T.filter(t => t.side === u.side), enemies = T.filter(t => t.side !== u.side), dd = f => f.dur === Infinity ? 2 : f.dur;
      if (x.v === 'spread') { const src = pos ? u : (ctx.tgt && ctx.tgt.alive ? ctx.tgt : null); if (!src) return; const e2 = pickE(src).slice(0, n);
        (pos ? friends.filter(t => t !== u) : foes(u).filter(t => t !== src)).forEach(t => e2.forEach(e => { const f = src.fx[e]; if (!f) return; if (pos) buff(t, e, dd(f), f.n); else debuff(u, t, e, dd(f), f.n, null); })); return; }
      if (pos && enemies.length) { const rcv = friends.length ? friends : [u]; enemies.forEach(t => { if (has(t, 'Safeguard')) return; pickE(t).slice(0, n).forEach(e => { const f = t.fx[e]; delete t.fx[e]; rcv.forEach(r => buff(r, e, dd(f), f.n)); }); }); }
      if (neg) { if (x.v === 'copy' && !enemies.length) { friends.filter(g => g !== u).forEach(g => pickE(g).slice(0, n).forEach(e => { const f = g.fx[e]; delete g.fx[e]; add(u, e, dd(f), f.n); })); return; }
        const rcv = enemies.length ? enemies : (ctx.attacker && ctx.attacker.alive && ctx.attacker.side !== u.side ? [ctx.attacker] : (ctx.tgt && ctx.tgt.alive && ctx.tgt.side !== u.side ? [ctx.tgt] : []));
        (friends.length ? friends : [u]).forEach(g => pickE(g).slice(0, n).forEach(e => { const f = g.fx[e]; delete g.fx[e]; rcv.forEach(r => add(r, e, dd(f), f.n, u)); })); } };
    // ---- targets of an action line
    const tgts = (u, list, step, ctx) => { const out = []; (list || []).forEach(g => {
      if (g === 'self') out.push(u); else if (g === 'enemy_primary') { if (ctx.tgt && ctx.tgt.alive) out.push(ctx.tgt); }
      else if (g === 'enemy_adjacent') { if (ctx.tgt && ctx.tgt.alive) out.push(ctx.tgt, ...adj(ctx.tgt)); }
      else if (g === 'enemy_all') out.push(...foes(u)); else if (g === 'enemy_attacker') { if (ctx.attacker && ctx.attacker.alive) out.push(ctx.attacker); }
      else if (g === 'enemy_any' || g === 'enemy_pick' || g === 'enemy_random') { const c = foes(u); if (c.length) out.push(c[Math.floor(rnd() * c.length)]); }
      else if (g === 'allies_trait') { const tids = (step.rf || []).filter(f => f.rel === 'ally' && f.k === 'trait' && !f.neg).map(f => f.id); out.push(...mates(u).filter(m => m !== u && (!tids.length || tids.some(t => L.hasTrait(m.id, t))))); }
      else if (g === 'allies_all') out.push(...mates(u).filter(m => m !== u)); else if (g === 'self+allies') out.push(...mates(u));
      else if (g === 'ally_named') { const ids = (step.rf || []).filter(f => f.k === 'char').map(f => f.id); out.push(...mates(u).filter(m => ids.includes(m.id))); }
      else if (g === 'ally_pick') { const c = mates(u).filter(m => m !== u); if (c.length) out.push(c.reduce((a, b) => a.hp / a.maxHp <= b.hp / b.maxHp ? a : b)); }
      else if (g === 'ally_random') { const c = mates(u).filter(m => m !== u); if (c.length) out.push(c[Math.floor(rnd() * c.length)]); }
      else if (g === 'allies_adjacent') out.push(...adj(u)); }); return [...new Set(out)]; };
    // ---- conditions on a line
    const cond = (u, step, ctx) => { const co = step.co || []; if (!co.length) { ctx.prevFail = false; return true; } let ok = true;
      for (const c of co) { const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), rest = i < 0 ? '' : c.slice(i + 1);
        if (k === 'else_branch') { ok = ok && !!ctx.prevFail; continue; }
        if (k === 'threshold') { const [n, names, side] = rest.split('|'); const tids = splitNames(names || '').map(L.traitIdOf).filter(Boolean);
          const pool = /enem/.test(side || '') ? foes(u) : mates(u).filter(x => x !== u); ok = ok && pool.filter(x => tids.some(t => L.hasTrait(x.id, t))).length >= +n; continue; }
        if (k === 'self_state') { ok = ok && has(u, rest); continue; } if (k === 'target_state') { ok = ok && !!ctx.tgt && has(ctx.tgt, rest); continue; }
        if (k === 'chance') { ok = ok && rnd() * 100 < +rest; continue; }
        if (k === 'hp_state') { const [dir, v] = rest.split('|'), pc = 100 * u.hp / u.maxHp; ok = ok && (dir === 'above' ? pc > +v : pc < +v); continue; }
        if (k === 'target_trait') { const t = L.traitIdOf(rest); ok = ok && !!ctx.tgt && !!t && L.hasTrait(ctx.tgt.id, t); continue; }
        if (k === 'if_ally') { const ids = (step.rf || []).filter(f => f.k === 'char' && f.rel === 'ally').map(f => f.id); ok = ok && (!ids.length || ids.some(id => mates(u).some(m => m.id === id))); continue; }
        if (k === 'per' || k === 'count_generic') continue; ok = false; }
      if (!co.includes('else_branch')) ctx.prevFail = !ok; return ok; };
    // ---- one hit
    const hit = (u, t, pct, p, ctx, mh) => { if (!t || !t.alive || !u.alive) return 0; const unav = p.has('unavoidable'), undg = unav || p.has('undodgeable');
      if (!unav && has(t, 'Evade')) { take(t, 'Evade'); say(`   ${t.name} evades`); return 0; }
      if (has(u, 'Blind') && !p.has('cannot_miss') && rnd() < SIM.blindMiss) { say(`   ${u.name} misses (Blind)`); return 0; }
      if (!undg && !has(t, 'Stun') && rnd() * 100 < t.dodge) { say(`   ${t.name} dodges`); trig(t, 'dodge', { attacker: u }); return 0; }
      const tm = u.tmp || {}; let d = (mh ? t.maxHp * pct / 100 : u.dmg * pct / 100 * offM(u) * Math.max(0.1, 1 + ((tm.dmg || 0) + vsSum(u, t, 'dmg')) / 100)) * SIM.dmgScale; let crit = false;
      const cc = u.crit + (tm.crit || 0) + vsSum(u, t, 'crit');
      if (!mh && (p.has('always_crit') || rnd() * 100 < cc)) { d *= 1 + SIM.critBase + (u.critD + (tm.critD || 0)) / 100; crit = true; }
      if (!mh && !p.has('piercing') && !p.has('ignore_defense')) d *= 1 - t.armor / (t.armor + SIM.armorK * u.dmg);
      if (!p.has('ignore_defense')) d *= (has(t, 'Defense Up') ? 0.5 : 1) * (has(t, 'Minor Defense Up') ? 0.75 : 1) * (has(t, 'Defense Down') ? 1.5 : 1) * (has(t, 'Minor Defense Down') ? 1.25 : 1);
      d *= (1 + 0.1 * ((t.fx.Vulnerable || { n: 0 }).n)) * Math.pow(1.2, (t.fx.Exhausted || { n: 0 }).n) * (1 - Math.min(0.9, t.dr / 100));
      if (!p.has('unblockable') && !has(t, 'Stun') && rnd() * 100 < t.block) { d *= 1 - t.blockAmt / 100; trig(t, 'block', { attacker: u }); }
      if (has(t, 'Deflect')) { take(t, 'Deflect'); d *= 0.75; } else if (has(t, 'Minor Deflect')) { take(t, 'Minor Deflect'); d *= 0.875; }
      const dealt = hurt(t, d, u, p); if (dealt > 0) say(`   → ${t.name} −${fmtM(dealt)}${crit ? ' (crit)' : ''}`);
      if (p.has('drain') || u.drain) heal(u, dealt * (u.drain ? u.drain / 100 : SIM.drain));
      if (crit) trig(u, 'crit', { tgt: t });
      if (t.alive && ctx.primary === t && !ctx.isCounter && !p.has('no_counter') && has(t, 'Counter') && u.alive) { take(t, 'Counter'); say(`   ${t.name} counterattacks`);
        const bp = (t.T.ab.basic || {}).pct || 200; hit(t, u, bp * SIM.counterPct, new Set(), { primary: u, isCounter: true }); trig(t, 'assist_counter', { tgt: u }); }
      if (t.alive) { trig(t, 'attacked', { attacker: u }); mates(t).filter(m => m !== t).forEach(m => trig(m, 'ally_attacked', { attacker: u, tgt: t })); mates(u).filter(m => m !== u).forEach(m => trig(m, 'enemy_attacked', { tgt: t })); }
      return dealt; };
    // ---- do one action line
    const act = (u, x, step, ctx, p) => { const T = tgts(u, x.tg, step, ctx); const n = x.n || 0;
      switch (x.v) {
        case 'attack': case 'bonus_attack': T.forEach(t => { if (t.side !== u.side) hit(u, t, x.pct || 0, p, ctx, !!x.mh); }); break;
        case 'damage': T.forEach(t => { if (t.side !== u.side) hurt(t, (x.mh ? t.maxHp : u.dmg) * (x.pct || 0) / 100, u, p); }); break;
        case 'apply': case 'gain': T.forEach(t => (x.e || []).forEach(e => { if (e === 'Barrier') { if (t.side === u.side) t.barrier += u.maxHp * (x.pct || 10) / 100; return; }
          if (t.side !== u.side) { if (!SIM_POS.has(e)) debuff(u, t, e, x.dur, n || 1, p); } else if (!SIM_NEG.has(e)) buff(t, e, x.dur, n || 1); })); break;
        case 'heal': T.forEach(t => { if (t.side === u.side) heal(t, (x.mh ? t.maxHp : u.maxHp) * (x.pct || 0) / 100); }); break;
        case 'barrier': T.forEach(t => { if (t.side === u.side && t.alive) t.barrier += u.maxHp * (x.pct || 0) / 100; }); break;
        case 'clear': T.forEach(t => { const foe = t.side !== u.side; const es = x.e || []; if (es.includes('*positive') || es.includes('*negative')) clearFx(t, foe ? 'pos' : 'neg', n, u);
          else es.forEach(e => { if (foe ? !has(t, 'Safeguard') : !has(t, 'Trauma')) delete t.fx[e]; if (e === 'Barrier' && foe) t.barrier = 0; }); }); break;
        case 'flip': T.forEach(t => flipFx(t, t.side !== u.side ? 'pos' : 'neg', n, u)); break;
        case 'speedbar_fill': T.forEach(t => { if (t.side === u.side) t.bar = Math.min(100, t.bar + (x.pct || 0)); }); break;
        case 'speedbar_reduce': T.forEach(t => { if (t.side !== u.side) t.bar = Math.max(0, t.bar - (x.pct || 0)); }); break;
        case 'energy_gain': T.forEach(t => { if (t.side === u.side) ['special', 'ultimate'].forEach(s => { if (t.T.ab[s]) t.en[s] = Math.min(t.T.ab[s].cost || 9, t.en[s] + (n || 1)); }); }); break;
        case 'energy_reduce': T.forEach(t => { if (t.side !== u.side) ['special', 'ultimate'].forEach(s => { t.en[s] = Math.max(0, t.en[s] - (n || 1)); }); }); break;
        case 'revive': { const dead = (u.side === 'atk' ? A : B).filter(m => !m.alive); if (dead.length && (x.tg || []).some(g => g !== 'self')) { const r = dead[Math.floor(rnd() * dead.length)]; r.alive = true; r.hp = r.maxHp * (x.pct || 30) / 100; r.fx = {}; say(`   ${u.name} revives ${r.name}`); trig(r, 'revive', {}); } break; }
        case 'assist': { const c = mates(u).filter(m => m !== u); if (c.length && ctx.tgt && ctx.tgt.alive) { const m = c[Math.floor(rnd() * c.length)]; const bp = (m.T.ab.basic || {}).pct || 200; say(`   ${m.name} assists`); hit(m, ctx.tgt, bp * SIM.assistPct, new Set(), { primary: ctx.tgt }); } break; }
        case 'steal': { const t = ctx.tgt; if (t && t.alive && !has(t, 'Safeguard')) Object.keys(t.fx).filter(e => SIM_POS.has(e)).slice(0, n || 1).forEach(e => { const f = t.fx[e]; delete t.fx[e]; buff(u, e, f.dur === Infinity ? 2 : f.dur, f.n); }); break; }
        case 'shorten': case 'prolong': T.forEach(t => Object.keys(t.fx).forEach(e => { const f = t.fx[e]; if (f.dur === Infinity) return; const neg = SIM_NEG.has(e); if ((x.v === 'shorten') === (t.side === u.side ? neg : !neg)) f.dur = x.v === 'shorten' ? f.dur - (n || 1) : f.dur + (n || 1); if (f.dur <= 0) delete t.fx[e]; })); break;
        case 'deny': T.forEach(t => (x.e || []).forEach(e => { if (t.side === u.side) t.immune.add(e); else t.immune.add('+' + e); })); break;
        case 'lose': (x.e || []).forEach(e => take(u, e, n || 99)); break;
        case 'chain': { if (!x.pct) break; const pr = ctx.tgt, c = foes(u).filter(t => t !== pr); if (!c.length) break; const near = pr ? adj(pr) : [], pool = near.length ? near : c;
          const t = pool[Math.floor(rnd() * pool.length)]; hit(u, t, x.pct, p, Object.assign({}, ctx, { primary: null }), false); break; }
        case 'repeat': ctx.rep = Math.max(ctx.rep || 0, x.max ? Math.min(x.max, Math.max(1, (u.fx.Charged || { n: 1 }).n)) : 1); break;
        case 'transfer': case 'copy': case 'spread': moveFx(u, x, step, ctx); break;
        case 'summon': { if (!(x.tg || []).includes('enemy_primary') || !ctx.tgt || !ctx.tgt.alive) break; const tids = (step.rf || []).filter(f => f.rel === 'ally' && f.k === 'trait' && !f.neg).map(f => f.id);
          const c = mates(u).filter(m => m !== u && (!tids.length || tids.some(t => L.hasTrait(m.id, t)))); if (!c.length) break; const m = c[Math.floor(rnd() * c.length)]; say(`   ${m.name} is called to attack`);
          hit(m, ctx.tgt, (m.T.ab.basic || {}).pct || 200, (m.T.ab.basic || {}).props || new Set(), { primary: ctx.tgt }); break; }
        case 'mind_control': { if (!ctx.tgt || !ctx.tgt.alive || !(x.tg || []).includes('enemy_primary')) break; const pool = ((x.tg || []).includes('enemy_adjacent') ? adj(ctx.tgt) : foes(u).filter(t => t !== ctx.tgt)).filter(t => !has(t, 'Stun'));
          pool.slice(0, x.n || 2).forEach(m => { if (!ctx.tgt.alive) return; say(`   ${m.name} is mind-controlled`); hit(m, ctx.tgt, (m.T.ab.basic || {}).pct || 200, new Set(), { primary: ctx.tgt, isCounter: true }); }); break; }
        default: break; } };
    const lines = (u, ab, ctx, trigName) => { const p = ab.props; ctx.prevFail = false; const first = !trigName && !u.used.has(ab.slot);
      ab.steps.forEach(s => { const tr = s.tr || []; if (trigName ? !tr.includes(trigName) || (trigName === 'spawn' && tr.includes('spawn_last')) : !(tr.includes('on_use') || !tr.length || (first && tr.includes('first_use')))) return;
        if (trigName && trigName.startsWith('hp_')) { const th = +((s.t || '').match(/below\s+(\d+)%/i) || [])[1]; if (th && ctx.below > th) return; }
        if (!cond(u, s, ctx)) return;
        if (trigName && trigName.startsWith('hp_')) { const key = sid(s) + ':' + (ctx.hpUnit ? ctx.hpUnit.side + ctx.hpUnit.slot : ''); if (u.once.has(key)) return; u.once.add(key); }
        const m = perN(u, s); if (m <= 0) return;
        if (trigName && SIM_LOGT[trigName] && !ctx.logged && (s.a || []).some(x => x.v !== 'stat' && x.v !== 'deny')) { ctx.logged = 1; say(`${u.side === 'atk' ? '⚔' : '🛡'} ${u.name} (${SIM_LOGT[trigName]})`); }
        (s.a || []).forEach(x => { if (x.v === 'stat') return; if (m > 1 && (x.v === 'heal' || x.v === 'barrier' || ((x.v === 'apply' || x.v === 'gain') && SIM_STACK.has((x.e || [])[0])) || x.v === 'energy_gain' || x.v === 'speedbar_fill'))
          x = Object.assign({}, x, x.v === 'apply' || x.v === 'gain' || x.v === 'energy_gain' ? { n: (x.n || 1) * m } : { pct: (x.pct || 0) * m }); act(u, x, s, ctx, p); }); });
      if (!trigName) u.used.add(ab.slot); };
    let depth = 0;
    const trig = (u, name, ctx) => { if ((!u.alive && name !== 'death_self') || !u.T.trs.has(name) || depth > 5) return; depth++;
      ctx = Object.assign({ tgt: ctx && ctx.tgt, primary: null }, ctx || {}); if (!ctx.tgt) ctx.tgt = (ctx.attacker && ctx.attacker.alive && ctx.attacker.side !== u.side ? ctx.attacker : foes(u)[0]) || null;
      Object.values(u.T.ab).forEach(ab => { if (ab.steps.some(s => (s.tr || []).includes(name))) lines(u, ab, ctx, name); }); depth--; };
    // static lines: stat changes (self / team allies), stats "against targets with X", and denies that are always on
    const statics = u => Object.values(u.T.ab).forEach(ab => ab.steps.forEach(s => { if (!(s.tr || []).includes('static')) return; const ctx = { tgt: null }; if (!cond(u, s, ctx)) return;
      (s.a || []).forEach(x => { if (x.v === 'deny') { act(u, x, s, ctx, ab.props); return; } if (x.v !== 'stat') return; const key = STATK[x.stat]; if (!key) return;
        const T = tgts(u, x.tg, s, ctx), sg = (x.sign == null ? 1 : x.sign) * Math.abs(x.pct || 0) * perN(u, s);
        T.forEach(t => { if (x.vs) { t.vs.push({ stat: key, on: x.vs, pct: sg }); return; } if (['crit', 'dodge', 'block', 'drain', 'dr', 'critD'].includes(key)) t[key] += sg; else { t[key] *= 1 + sg / 100; if (key === 'maxHp') t.hp = t.maxHp; } }); }); }));
    const pick = (u, ab) => { let c = foes(u); if (!c.length) return null; const p = ab ? ab.props : new Set();
      if (!p.has('ignore_taunt')) { const t = c.filter(x => has(x, 'Taunt')); if (t.length) c = t; } const ns = c.filter(x => !has(x, 'Stealth')); if (ns.length) c = ns;
      if (p.has('smart_target') || rnd() < (u.side === 'atk' ? (SIM.atkLow != null ? SIM.atkLow : SIM.aiLow) : SIM.aiLow)) return c.reduce((a, b) => (a.hp + a.barrier) <= (b.hp + b.barrier) ? a : b); return c[Math.floor(rnd() * c.length)]; };
    const tick = u => Object.keys(u.fx).forEach(e => { const f = u.fx[e]; if (f.dur === Infinity) return; f.dur -= 1; if (f.dur <= 0) delete u.fx[e]; });
    const turnOf = u => {
      all.forEach(x => { if (x.alive) trig(x, 'turn_any', { attacker: x.side !== u.side ? u : null }); }); trig(u, 'before_turn', {}); if (!u.alive) return;
      if (has(u, 'Regeneration')) heal(u, u.maxHp * 0.1); if (has(u, 'Minor Regeneration')) heal(u, u.maxHp * 0.05);
      ['Bleed', 'Minor Bleed'].forEach(b => { const f = u.fx[b]; if (f) { hurt(u, f.n * SIM.bleedPct * (f.src || 1e5) * (b === 'Bleed' ? 1 : 0.5), null, null); trig(u, 'bleed_tick', {}); } });
      if (!u.alive) return; ['special', 'ultimate'].forEach(s => { const a = u.T.ab[s]; if (a) u.en[s] = Math.min(a.cost || 9, u.en[s] + 1); });
      if (!u.turns++) trig(u, 'first_turn', {}); trig(u, 'turn_self', {}); foes(u).forEach(f => trig(f, 'turn_enemy', { attacker: u })); mates(u).filter(m => m !== u).forEach(m => trig(m, 'turn_ally', {}));
      if (!u.alive) return; if (has(u, 'Stun')) { take(u, 'Stun'); say(`T${turn} ${u.name} is stunned`); tick(u); return; }
      const ab = u.T.ab; const can = s => ab[s] && !has(u, 'Ability Block') && u.en[s] >= (ab[s].cost || 99);
      const use = can('ultimate') ? ab.ultimate : can('special') ? ab.special : ab.basic; if (!use) { tick(u); return; }
      const tgt = pick(u, use); if (!tgt) return; const ctx = { tgt, primary: tgt }; say(`T${turn} ${u.side === 'atk' ? '⚔' : '🛡'} ${u.name}: ${use.name} → ${tgt.name}`);
      trig(u, 'before_attack', { tgt }); if (!u.alive) return; if (!tgt.alive) { tick(u); return; }
      u.tmp = useMods(u, use, ctx); lines(u, use, ctx);
      for (let i = 0; i < (ctx.rep || 0) && tgt.alive && u.alive; i++) use.steps.forEach(s => { const tr = s.tr || []; if (tr.length && !tr.includes('on_use')) return; (s.a || []).forEach(a => { if (a.v === 'attack') act(u, a, s, ctx, use.props); }); });
      u.tmp = null; if (use.slot === 'special' || use.slot === 'ultimate') u.en[use.slot] = 0;
      mates(u).filter(m => m !== u && has(m, 'Assist Now')).forEach(m => { if (!tgt.alive) return; take(m, 'Assist Now'); say(`   ${m.name} assists`); hit(m, tgt, ((m.T.ab.basic || {}).pct || 200) * SIM.assistPct, new Set(), { primary: tgt }); });
      trig(u, 'turn_end_self', {}); all.forEach(x => { if (x.alive) trig(x, 'turn_end_any', {}); }); tick(u); };
    all.forEach(statics); all.forEach(u => { ['spawn', 'match_start', 'until_first_turn'].forEach(n => trig(u, n, {})); }); all.forEach(u => trig(u, 'spawn_last', {}));
    while (turn < SIM.maxTurns) {
      if (!A.some(x => x.alive)) return { win: 'def', turns: turn }; if (!B.some(x => x.alive)) return { win: 'atk', turns: turn };
      let best = null, bt = Infinity; all.forEach(u => { if (!u.alive) return; const t = Math.max(0, 100 - u.bar) / Math.max(1, speedOf(u)); if (t < bt) { bt = t; best = u; } });
      all.forEach(u => { if (u.alive) u.bar += speedOf(u) * bt; }); best.bar = 0; turn++; turnOf(best); }
    return { win: 'def', turns: turn, timeout: true }; };
  const fmtM = v => v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.round(v / 1e3) + 'K';
  // ---- many battles. atk / def: arrays of character ids in slot order (placement matters for adjacent hits).
  // opts: atkPow / defPow (total power to scale each side to; default: their power in your roster), room (defense room bonus,
  // e.g. 0.25 for Reliquary floor 3), runs, seed, log (keep one battle's log)
  L.simBattle = (atk, def, o) => { o = o || {}; const a = (atk || []).filter(Boolean), d = (def || []).filter(Boolean); if (!a.length || !d.length) return null;
    const pw = ids => ids.reduce((t, id) => t + (simTpl(id, 'atk').pow || 1e6), 0);
    const ka = o.atkPow ? o.atkPow / pw(a) : 1, kd = o.defPow ? o.defPow / pw(d) : 1, runs = o.runs || SIM.runs; SEED = o.seed || 12345;
    let w = 0, turns = 0, aAlive = 0, dAlive = 0, to = 0; const dmg = {}; let sample = null;
    for (let r = 0; r < runs; r++) { const A = a.map((id, i) => mkUnit(id, 'atk', i, { scale: ka })), B = d.map((id, i) => mkUnit(id, 'def', i, { scale: kd, room: o.room || 0 }));
      const log = r === 0 && o.log !== false ? [] : null; const res = simRun(A, B, log); if (res.win === 'atk') w++; if (res.timeout) to++; turns += res.turns;
      aAlive += A.filter(x => x.alive).length; dAlive += B.filter(x => x.alive).length; A.concat(B).forEach(u => { dmg[u.id] = (dmg[u.id] || 0) + u.dmgDone; });
      if (log) sample = { log, win: res.win, turns: res.turns, timeout: !!res.timeout }; }
    const mvp = side => (side === 'atk' ? a : d).map(id => ({ id, dmg: dmg[id] / runs })).sort((x, y) => y.dmg - x.dmg);
    return { runs, win: w / runs, hold: 1 - w / runs, turns: turns / runs, aAlive: aAlive / runs, dAlive: dAlive / runs, timeout: to / runs, atkMvp: mvp('atk'), defMvp: mvp('def'),
      atkPow: Math.round(pw(a) * ka), defPow: Math.round(pw(d) * kd), sample, rules: SIM.version }; };
  // what the simulator can't replay yet (shown with results): lines whose action it skips
  const SIM_DO = new Set(['apply', 'stat', 'attack', 'gain', 'clear', 'deny', 'heal', 'flip', 'speedbar_fill', 'energy_gain', 'chain', 'barrier', 'speedbar_reduce', 'assist', 'bonus_attack', 'lose', 'shorten',
    'prolong', 'copy', 'summon', 'steal', 'revive', 'repeat', 'transfer', 'spread', 'mind_control', 'damage', 'energy_reduce']);
  const SIM_TR_NO = new Set(['iso_attack', 'enemy_gains', 'ally_ability', 'enemy_ability', 'summoned']);
  L.simGaps = ids => { const out = [];
    (ids || []).filter(Boolean).forEach(id => { const n = L.abilities(id, 'own').reduce((t, x) => t + (x.steps || []).filter(s => !(s.tr || []).includes('forced_attack') &&
      ((s.a || []).some(a => !SIM_DO.has(a.v)) || (s.tr || []).some(t => SIM_TR_NO.has(t)))).length, 0); if (n) out.push({ id, n }); }); return out; };
  // the owned character whose stats stand in for one you don't own (null when you own it)
  L.simStand = id => { const T = simTpl(id, 'atk'); return T.own ? null : (T.stand || null); };
  // calibration against the counter lists: rated attack lineups vs rated defenses at equal power — a good fit wins more as the
  // rating rises (▲▲▲ beats it ~20% under power, ⊜ needs even power, ▼▼▼ needs a big edge)
  L.simCalibrate = (o) => { o = o || {}; if (!C) return null; const rows = []; const lim = o.pairs || 60, runs = o.runs || 40; let k = 0;
    const pairs = C.pairs.filter((p, i) => (i * 7919) % 13 === (o.slice || 0) % 13);
    for (const p of pairs) { if (rows.length >= lim) break; const dl = L.specLineup(C.defs[p[0]].spec), al = L.specLineup(C.atts[p[1]].spec);
      if (!dl || !al || dl.filter(Boolean).length < 5 || al.filter(Boolean).length < 5 || dl.some(id => al.includes(id))) continue;
      // only lineups you have built (no extrapolating a level-1 character's stats ×20)
      if (o.built !== false && dl.concat(al).some(id => (L.charPow(id) || 0) < 0.5 * (refs().defRef || 0))) continue;
      const P = 18e6; const r = L.simBattle(al, dl, { atkPow: P, defPow: P, runs, seed: 7 + k++, log: false, room: o.room || 0 }); if (!r) continue; rows.push({ rating: p[2], win: r.win }); }
    const by = {}; rows.forEach(x => { (by[x.rating] || (by[x.rating] = [])).push(x.win); });
    const mean = a => a.reduce((t, v) => t + v, 0) / a.length; const rk = Object.keys(by).map(Number).sort((a, b) => a - b);
    // rank correlation between rating and win rate
    const n = rows.length, rx = rows.map(x => x.rating), ry = rows.map(x => x.win), rank = v => { const s = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = Array(v.length); s.forEach(([, i], j) => r[i] = j); return r; };
    const ax = rank(rx), ay = rank(ry), mx = mean(ax), my = mean(ay); const cov = ax.reduce((t, v, i) => t + (v - mx) * (ay[i] - my), 0), sx = Math.sqrt(ax.reduce((t, v) => t + (v - mx) ** 2, 0)), sy = Math.sqrt(ay.reduce((t, v) => t + (v - my) ** 2, 0));
    return { n, rho: sx && sy ? cov / (sx * sy) : 0, byRating: rk.map(r => ({ r, n: by[r].length, win: Math.round(100 * mean(by[r])) })), favoured: Math.round(100 * mean(rows.filter(x => x.rating >= 1).map(x => x.win))), against: Math.round(100 * mean(rows.filter(x => x.rating <= -1).map(x => x.win))) }; };

  // ================================================================== v72 IMPACT WEIGHTING (Andrew, Dec 8)
  // "Abilities that change percents like Health +10% must weigh less than +20%"; the opening salvo (Ares copying and
  // clearing every enemy buff, Charged and Revive Once after all spawns), the whole team starting with Revive Once
  // (Dormammu) and passives must count for what they really do in a war fight. Every war line gets a value:
  //   Σ actions [what it does to one target × how many it reaches] × how often it happens × how reliably it works
  // • what it does: per effect from the official glossary (Stun skips a turn 5, Ability Block 4, Defense Up/Down ±50% 2.5,
  //   Revive Once = an extra life, 6 + 5 × its health %…); percent actions scale with their number (+10% Max Health 0.7,
  //   +20% 1.4, +50% 3.5; heal 40% 1.4 a target; Speed Bar +100% ≈ a whole turn 4.5); extra turns and stacks add with
  //   diminishing returns.
  // • how often: a war defender gets ~3 turns but may not live to see them (0.85 / 0.6 / 0.4). Basic / special / ultimate
  //   use follows the AI rule (ultimate when full, else special, else basic) from the kit's start energy. On Spawn and
  //   start-of-match lines happen with everyone up, plus an opening bonus (×1.25): they land before the attacker moves
  //   and Stun, Ability Block or energy can't stop them. Always-on passives count all fight; reactions by how often their
  //   trigger fires (an ally attacked 2.5, own death 0.7 …).
  // • how reliably: Stun / Ability Block stop specials and ultimates (×0.85), never passives; debuffs land ~75% of the
  //   time (resist, Immunity, cleanses) unless unresistable; chance lines × their chance; lines needing an effect on the
  //   target or self ×0.6 (×0.9 when the team supplies it); lines that need the attacker to act ×0.55; switched off 0.
  const IMP = L.IMP = { surv: [0.85, 0.6, 0.4], open: 1.25, land: 0.75, landF: 0.85, block: { basic: 0.92, special: 0.85, ultimate: 0.85, passive: 1 },
    dmg: { def: 0.3, off: 0.8 }, buffsOpen: 2.2, buffsTurn: 1.4, rely: 0.35, cover: 3.2, k: 0.25, refLine: 4.2, refTo: 2.1 };
  const FXV = L.FXV = {
    'Revive Once': 10, Deathproof: 3, Taunt: 3.5, Immunity: 3, Safeguard: 2.5, 'Defense Up': 2.5, 'Minor Defense Up': 1.3, 'Offense Up': 2.2,
    'Minor Offense Up': 1.1, 'Speed Up': 2.5, Counter: 2.2, Evade: 2, Deflect: 1.8, 'Minor Deflect': 0.9, Regeneration: 2, 'Minor Regeneration': 1,
    Stealth: 2, 'Assist Now': 2.5, Repair: 3, Barrier: 2, Charged: 0.6, Empowered: 1.5,
    Stun: 5, 'Ability Block': 4, Blind: 3, Silence: 2.5, Disrupted: 2.2, Trauma: 2, 'Defense Down': 2.5, 'Minor Defense Down': 1.3, 'Offense Down': 2.5,
    'Minor Offense Down': 1.3, Slow: 2.2, 'Heal Block': 1.6, Bleed: 1.4, 'Minor Bleed': 0.7, Vulnerable: 1, Exposed: 0.7, Exhausted: 2.5,
    'War Exhausted': 2.5, Contagion: 2, Darkness: 1.2, Possessed: 3, 'Unstable Singularity': 1.5 };
  // value of +100% of a stat on one character for a whole fight (linear: +10% = a tenth); caps where more stops mattering
  const STATV = L.STATV = { 'Max Health': 7, Health: 7, Damage: 4.5, Armor: 3.5, Resistance: 3.5, 'Extra Resistance': 3.5, Focus: 3.5, 'Extra Focus': 3.5,
    Speed: 8, 'Crit Chance': 2.5, 'Extra Crit Chance': 2.5, 'Crit Damage': 1.5, Drain: 2.5, 'Damage Reduction': 9, 'Block Chance': 3, 'Block Amount': 2,
    'Dodge Chance': 5, 'Counter Chance': 4, 'Assist Chance': 4, Accuracy: 1.5, 'Max Barrier': 3, 'Revive Chance': 6 };
  const STATCAP = { Speed: 50, 'Damage Reduction': 60, Damage: 150, Armor: 150, Resistance: 150, 'Extra Resistance': 150, Focus: 150, 'Extra Focus': 150, 'Crit Damage': 150 };
  const fxv = e => e in FXV ? FXV[e] : D.effects[e] === 'special' ? 0.8 : D.effects[e] === 'exhaust' ? 2.5 : 1.2;
  L.fxv = fxv;
  const STACKY = new Set(['Bleed', 'Minor Bleed', 'Vulnerable', 'Charged', 'Deflect', 'Minor Deflect', 'Exhausted', 'War Exhausted', 'Evade', 'Counter', 'Deathproof', 'Regeneration', 'Defense Up', 'Offense Up']);
  const durF = d => d > 1 ? Math.pow(Math.min(d, 3), 0.7) : 1;
  const stackF = (e, n) => n > 1 && STACKY.has(e) ? Math.pow(Math.min(n, 5), 0.6) : 1;
  // several effects in one action overlap (Defense Up + Deflect + Deathproof all keep the same ally alive): 1, 0.8, 0.65, 0.55…
  const DIM = [1, 0.8, 0.65, 0.55, 0.5, 0.45]; const dimSum = ws => ws.sort((a, b) => b - a).reduce((t, w, i) => t + w * DIM[Math.min(i, DIM.length - 1)], 0);
  // one ally, not all of them: "that ally", "the highest Health X ally", "a random ally" (the parser keeps the trait target)
  const ONE_ALLY_RE = { test: t => /\b(?:that|the|this) ally\b|\b(?:highest|lowest|most|least)\s+[a-z ]{0,20}?(?:health|injured|speed|damage)[^.;,]{0,40}?\bally\b|\b(?:a|1|one)\s+random\s+[^.;,]{0,30}?\bally\b/i.test(t) || /\b(?:a|1|one)\s+(?:[A-Z][A-Z\-'. ]+\s+)?ally\b(?!\s+(?:or|and)\b)/.test(t) };
  // lines gated by a resource the character spends ("if Charged … lose 1 Charged") happen about as often as it has that resource
  const GATED_RE = /\blose \d+ Charged\b|\bif (?:this character has |it has )?Charged\b|\bif Charged\b/i;
  const isFoe = t => String(t).startsWith('enemy');
  const isDeb = e => D.effects[e] === 'debuff' || D.effects[e] === 'exhaust';
  const OPEN_TR = new Set(['match_start', 'spawn', 'spawn_last', 'until_first_turn']);
  const OPEN_RE = /(?:start of (?:a|any|the|each|every)\s+(?:match|battle|war)|\bon spawn\b)/i, NOT_OPEN_RE = /first time|drops? below|dropping below|whenever|when (?:this|an?|any)\b/i;
  // triggers: expected times per war fight (already discounted for the defender being down)
  const TRIG_OCC = L.TRIG_OCC = { turn_self: 1.85, turn_end_self: 1.85, before_turn: 1.85, before_attack: 1.85, turn_any: 2.5, turn_end_any: 2.5, turn_enemy: 2.5, turn_ally: 2.5,
    kill: 0.8, death_self: 0.7, death_ally: 1, death_enemy: 1, death_any: 1.6, crit: 1, assist_counter: 1.2, ally_attacked: 2.5, attacked: 1.8, enemy_attacked: 2,
    hp_self: 0.6, hp_ally: 0.8, hp_enemy: 0.8, revive: 0.4, dodge: 0.7, block: 0.7, ally_ability: 2, enemy_ability: 2, forced_attack: 0.15, iso_attack: 0.8,
    bleed_tick: 1.5, first_use: 0.7, enemy_gains: 1.2, ally_gains: 1.2, summoned: 0.6, on_effect: 0.6, first_turn: 0.85 };
  // opening: On Spawn / start of match / until first turn; plus always-on lines that say "at the start of a match" (Dormammu)
  const staticOpen = st => (st.tr || []).includes('static') && OPEN_RE.test(st.t || '') && !NOT_OPEN_RE.test(st.t || '');
  L.isOpening = st => !!st && ((st.tr || []).some(t => OPEN_TR.has(t.split(':')[0])) || staticOpen(st));
  // AI use per slot over a defender's ~3 turns: ultimate when its energy is full, else special, else basic (+ counters/assists)
  const USES = new Map();
  L.slotUses = cid => { if (USES.d !== D) { USES.clear(); USES.d = D; } if (USES.has(cid)) return USES.get(cid);
    const ab = (D.ab[cid] || []).filter(a => a.k === 'standard'), sp = ab.find(a => a.s === 'special'), ul = ab.find(a => a.s === 'ultimate');
    const cS = sp ? (sp.en != null ? sp.en : 4) : 99, cU = ul ? (ul.en != null ? ul.en : 6) : 99; let eS = sp ? (sp.se != null ? sp.se : 0) : 0, eU = ul ? (ul.se != null ? ul.se : 0) : 0;
    const u = { basic: 0.3, special: 0, ultimate: 0, passive: 0 };
    IMP.surv.forEach(w => { if (ul && eU >= cU) { u.ultimate += w; eU = 0; } else if (sp && eS >= cS) { u.special += w; eS = 0; } else u.basic += w; eS++; eU++; });
    USES.set(cid, u); return u; };
  // how often a line happens: {occ (incl. the opening bonus), open, cont (always on)}
  const OCC = new WeakMap();
  const lineOcc = (st, a) => { const ck = OCC.get(st); if (ck && ck.a === a && ck.d === D) return ck.r;
    let occ = 0, open = false, cont = false; const tr = st.tr || [], once = (st.p || []).some(p => p === 'once_per_match' || p === 'once_per_war');
    tr.forEach(t => { const k = t.split(':')[0];
      if (OPEN_TR.has(k)) open = true;
      else if (k === 'on_use') occ += (L.slotUses(a.c)[a.s] || 0);
      else if (k === 'static') { if (staticOpen(st)) open = true; else cont = true; }
      else occ += TRIG_OCC[k] != null ? TRIG_OCC[k] : 0.8; });
    if (once) occ = Math.min(occ, 0.85); if (GATED_RE.test(st.t || '') || (st.co || []).includes('self_state:Charged')) occ = Math.min(occ, 1.5);
    const r = { occ: occ + (open ? IMP.open : 0), open, cont: cont && !open && !occ }; OCC.set(st, { a, d: D, r }); return r; };
  // effects an enemy usually holds when a clear / steal / flip hits it
  const foeBuffs = (n, open) => { const avg = open ? IMP.buffsOpen : IMP.buffsTurn; return n == null ? 1 : n >= 99 ? avg : Math.min(n, avg + 0.6); };
  const ownNegs = n => n == null ? 1 : n >= 99 ? 2 : Math.min(n, 2.4);
  // value of one action on ONE target, per occurrence (sign: + good for the owner's side)
  const actPer = (x, o) => { const v = x.v, es = x.e || [], n = x.n, foe = (x.tg || []).some(isFoe), pct = x.pct != null ? Math.abs(x.pct) : null;
    switch (v) {
      case 'apply': case 'gain': { const ws = [], bs = []; es.forEach(e => { if (e === '*positive' || e === '*negative') return; const deb = isDeb(e);
          if (foe && !deb && D.effects[e] !== 'special') return; if (!foe && deb) return;
          let w = e === 'Revive Once' ? 6 + 10 * Math.min(100, pct || 40) / 100 : fxv(e) * Math.max(durF(x.dur), stackF(e, n || 1));
          if (foe && deb) w *= o.land; ws.push(w); bs.push(fxv(e) * (foe && deb ? o.land : 1)); }); o.base = dimSum(bs); return dimSum(ws); }
      case 'clear': { let s = 0;
        if (foe) es.forEach(e => { if (e === '*positive') s += 1.5 * foeBuffs(n, o.open); else if (e === 'Revive Once') s += fxv(e) * (o.open ? 0.3 : 0.1); else if (!isDeb(e)) s += fxv(e) * 0.45; });
        else es.forEach(e => { if (e === '*negative') s += 1.1 * ownNegs(n); else if (isDeb(e)) s += fxv(e) * 0.45; });
        return s; }
      case 'steal': case 'copy': { if (!foe) return 0; let s = 0; es.forEach(e => { if (e === '*positive') s += 1.5 * foeBuffs(n, o.open); else if (e === 'Revive Once') s += fxv(e) * (o.open ? 0.3 : 0.1); else if (!isDeb(e)) s += fxv(e) * 0.45; });
        return s * (v === 'steal' ? 1.6 : 0.6); }
      case 'flip': if (foe) return 2.2 * (x.dir === 'pos2neg' || es.includes('*positive') ? foeBuffs(n, o.open) : Math.max(1, es.length) * 0.5) * o.land;
        return x.dir === 'neg2pos' || es.includes('*negative') ? 1.8 * ownNegs(n) : 0;
      case 'transfer': return 2 * ownNegs(n);
      case 'spread': return foe ? 1.4 * Math.min(n || 1, 3) * o.land : 0;
      case 'prolong': case 'shorten': return 0.9 * Math.min(n || 1, 3);
      case 'strip': return 0.6 * Math.min(n || 1, 3);
      case 'heal': return foe ? 0 : Math.min(pct || 20, 100) / 100 * 6 * 0.6;
      case 'barrier': return foe ? 0 : Math.min(pct || 20, 100) / 100 * 7;
      case 'revive': return foe ? 0 : (6 + 10 * Math.min(pct || 30, 100) / 100) * 0.7;
      case 'speedbar_fill': return foe ? 0 : Math.min(pct || 20, 100) / 100 * 4.5;
      case 'speedbar_reduce': return foe ? Math.min(pct || 20, 100) / 100 * 4.5 : 0;
      case 'energy_gain': return foe ? 0 : Math.min(n || 1, 4) * 1.5;
      case 'energy_reduce': return foe ? Math.min(n || 1, 4) * 1.5 : 0;
      case 'assist': return Math.min(n || 1, 4) * 2.5;
      case 'bonus_attack': case 'repeat': return 2;
      case 'damage_mod': return x.sign < 0 ? 0 : Math.min(pct || 25, 200) / 100 * 1.2;
      case 'attack': case 'chain': return Math.min(pct || 100, 600) / 100 * IMP.dmg[o.mode] + (x.mh ? 1.5 : 0);
      case 'damage': return 1;
      case 'summon': return 4;
      case 'mind_control': return 7 * o.land;
      case 'reposition': return 0.5;
      case 'stat': { if (x.neg) return 0; const sv = STATV[x.stat] != null ? STATV[x.stat] : 2; const p = Math.min((pct || 0) * (o.per || 1), STATCAP[x.stat] || 100) / 100;
        const good = (x.sign == null || x.sign > 0) !== foe; return (good ? 1 : -0.5) * sv * p * ((x.vs || []).length ? 0.5 : 1); }
      case 'deny': { let s = 0; const w = x.what || [];
        if (foe) { es.forEach(e => { if (!isDeb(e)) s += fxv(e) * IMP.rely * 2; }); w.forEach(k => { s += ({ speedbar_fill: 3, revive: 3, heal: 1.5, speed_change: 1, maxhp_change: 0.5 })[k] || 0; }); return s; }
        es.forEach(e => { s += isDeb(e) ? fxv(e) * 0.5 : -fxv(e) * 0.3; }); w.forEach(k => { s += ({ speedbar_reduce: 2, speed_change: 1, maxhp_change: 0.5, revive: -2, speedbar_fill: -1 })[k] || 0; });
        return s; }
      default: return 0;
    } };
  L.actPer = actPer;
  // enemies an enemy-side action reaches
  const foeReach = x => { const tg = x.tg || []; if (tg.includes('enemy_all')) return 5; if (x.max) return 1 + Math.min(x.max, 4); if (tg.includes('enemy_adjacent')) return 2; return 1; };
  // teammates an own-side action reaches when the team isn't known (kit read): a team-wide buff reaches 4, a trait buff 3
  const ownReachGuess = (x, owner) => { let n = 0; const tg = x.tg || [];
    if (tg.includes('self') || tg.includes('self+allies')) n += 1;
    if (tg.includes('allies_all') || tg.includes('self+allies') || tg.includes('all_chars')) n += 4;
    else if (tg.includes('allies_trait')) n += 3; else if (tg.includes('allies_adjacent')) n += 1.6; else if (tg.some(t => t === 'ally_named' || t === 'ally_pick' || t === 'ally_random')) n += 1;
    if (tg.includes('summon')) n += 1; return n; };
  // per-ally / per-character scaling of a line in this team
  const perMult = (st, owner, team) => { let m = 1; (st.co || []).forEach(c => { if (!c.startsWith('per:')) return; const [names, unit] = c.slice(4).split('|');
      if (/enem/i.test(unit || '')) { m *= 1.5; return; } const neg = /^non-/i.test(names);
      const tids = splitNames(String(names).replace(/^non-/i, '').replace(/^(?:non-summoned|non-minion)\s+/i, '')).map(L.traitIdOf).filter(Boolean);
      const allies = team ? (tids.length ? countAllies(team, owner, tids, neg) : team.filter(x => x && x !== owner).length) : 3;
      m *= Math.max(0.5, /all(y|ies)/i.test(unit || '') ? allies : allies + (tids.some(t => L.hasTrait(owner, t)) ? 1 : 0)); }); return m; };
  // effects the team puts on enemies / gives each member (for "needs Defense Down on the target", "while this character has Charged")
  const SUPC = new Map();
  const support = (team, lines) => { const key = (team || []).join(','); if (SUPC.d !== D) { SUPC.clear(); SUPC.d = D; } if (SUPC.has(key) && SUPC.get(key).lines === lines) return SUPC.get(key);
    const foe = new Set(), own = {}; L.liveActions(lines).forEach(A => { const x = A.x;
      if (['apply', 'spread', 'transfer'].includes(x.v) && A.sides.has('enemy')) (x.e || []).forEach(e => foe.add(e));
      if (x.v === 'flip' && x.dir === 'pos2neg') foe.add('*negative');
      if (['apply', 'gain', 'prolong'].includes(x.v) && (A.sides.has('self') || A.sides.has('ally'))) L.recipients(A, team).forEach(m => (x.e || []).forEach(e => { (own[m] = own[m] || new Set()).add(e); })); });
    const r = { lines, foe, own }; if (SUPC.size > 4000) SUPC.clear(); SUPC.set(key, r); return r; };
  // reliability of a line in this team (0 when switched off)
  const lineRel = (l, sup) => { const st = l.s, ev = l.ev; let r = ev.st === 'active' ? 1 : ev.st === 'enemy' ? 0.55 : 0; if (!r) return 0;
    (st.co || []).forEach(c => { const k = c.split(':')[0], rest = c.slice(c.indexOf(':') + 1).split('|')[0];
      if (k === 'chance') r *= Math.min(100, +rest || 50) / 100;
      else if (k === 'target_state') r *= sup && (sup.foe.has(rest) || (rest === 'Defense Down' && sup.foe.has('*negative'))) ? 0.9 : 0.6;
      else if (k === 'self_state') r *= sup && sup.own[l.id] && sup.own[l.id].has(rest) ? 0.9 : 0.6;
      else if (k === 'hp_state') r *= 0.55; else if (k === 'else_branch') r *= 0.6; else if (k === 'count_generic') r *= 0.85; else if (k === 'target_trait') r *= 0.45; });
    return r; };
  const LANDC = new WeakMap();
  const landOf = a => { let v = LANDC.get(a); if (v != null) return v; const P = new Set(a.S.flatMap(s => s.p || [])); v = P.has('unresistable') ? 1 : P.has('extra_focus') ? IMP.landF : IMP.land; LANDC.set(a, v); return v; };
  const ONEC = new WeakMap(); const oneAlly = st => { let v = ONEC.get(st); if (v == null) { v = ONE_ALLY_RE.test(st.t || ''); ONEC.set(st, v); } return v; };
  /** value of one evaluated line (from L.teamLines) in its team: {v, self, ally, foe, to:{id: v}, open, cont, slot} — null when nothing */
  L.lineValue = (l, team, mode, sup, log) => { if (!l || !l.s || l.locked) return null; const st = l.s, a = l.a; mode = mode === 'off' ? 'off' : 'def';
    const on = mode === 'off' ? L.offActive(st) : !!st.def; if (!on) return null;
    const rel = lineRel(l, sup); const O = lineOcc(st, a); const out = { v: 0, self: 0, ally: 0, foe: 0, to: {}, open: O.open, cont: O.cont, slot: a.s, rel };
    if (!rel || (!O.occ && !O.cont)) return out;
    const blk = IMP.block[a.s] != null ? IMP.block[a.s] : 1, per = (st.co || []).some(c => c.startsWith('per:')) ? perMult(st, l.id, team) : 1, o = { mode, open: O.open, land: landOf(a), per };
    (st.a || []).forEach(x => { if (x.neg) return; const isStat = x.v === 'stat' || x.v === 'deny';
      let pv = actPer(x, o); if (!pv) return; if (x.v !== 'stat') pv *= per; if (x.ch) pv *= Math.min(100, x.ch) / 100;
      const occ = O.cont ? (isStat ? 1 : 0.8) : (isStat && O.occ ? Math.min(1, 0.4 * O.occ) : O.occ);
      let eachV = pv * occ * rel * blk;
      let capped = false; if ((x.v === 'apply' || x.v === 'gain') && eachV > 0 && o.base) { const cap = o.base * (x.v !== 'stat' ? per : 1) * IMP.cover * rel * blk; if (eachV > cap) { eachV = cap; capped = true; } }
      const tg = x.tg || []; const lg = (side, n, to) => { if (log) log.push({ x, pv, occ, rel, blk, per, eachV, side, n, to, capped }); };
      if (x.v === 'summon') { out.self += eachV; out.v += eachV; lg('summon', 1); return; } // a summon is one more body, wherever it lands
      if (tg.some(isFoe)) { const n = foeReach(x); out.foe += eachV * n; out.v += eachV * n; lg('foe', n); return; }
      const one = oneAlly(st) && tg.some(t => /^ally|^allies/.test(t));
      if (team && team.filter(Boolean).length > 1) { let rec = L.recipients({ id: l.id, l, x }, team); if (tg.includes('summon')) out.self += eachV;
        if (one) { const oth = [...rec].filter(m => m !== l.id); if (oth.length > 1) { const sh = eachV / oth.length; rec = new Set([...rec].filter(m => m === l.id)); out.v += eachV; out.ally += eachV; oth.forEach(m => { out.to[m] = (out.to[m] || 0) + sh; }); lg('one', 1, oth); } }
        rec.forEach(m => { if (m === l.id) out.self += eachV; else { out.ally += eachV; out.to[m] = (out.to[m] || 0) + eachV; } });
        out.v += eachV * (rec.size + (tg.includes('summon') ? 1 : 0)); if (rec.size) lg('own', rec.size + (tg.includes('summon') ? 1 : 0), [...rec]); return; }
      const n = one ? (tg.includes('self') ? 2 : 1) : ownReachGuess(x, l.id); out.self += eachV * Math.min(1, n); out.ally += eachV * Math.max(0, n - 1); out.v += eachV * n; lg('own', n); });
    return out; };
  /** the whole team's impact: {total, self, ally, foe, open, passive, by:{id: v}, gives:{id: v}, gets:{id: v}, lines:[{l, r}]} (cached) */
  L.teamImpact = (team, lens, mode) => { const t = (team || []).slice(0, 5); const lines = L.teamLines(t, lens || 'own', null, mode === 'off' ? 'off' : undefined); const sup = support(t, lines);
    const out = { total: 0, self: 0, ally: 0, foe: 0, open: 0, passive: 0, by: {}, gives: {}, gets: {}, lines: [] };
    lines.forEach(l => { const r = L.lineValue(l, t, mode, sup); if (!r || !r.v) return; out.lines.push({ l, r }); out.total += r.v; out.self += r.self; out.ally += r.ally; out.foe += r.foe;
      if (r.open) out.open += r.v; if (r.slot === 'passive') out.passive += r.v; out.by[l.id] = (out.by[l.id] || 0) + r.v; out.gives[l.id] = (out.gives[l.id] || 0) + r.ally;
      Object.entries(r.to).forEach(([m, v]) => { out.gets[m] = (out.gets[m] || 0) + v; }); });
    return out; };
  // a member's own lines in a team, by line — for "what this teammate switches on / boosts for X"
  const ownVal = (t, lens, id) => { const I = L.teamImpact(t, lens); const m = new Map(); I.lines.forEach(({ l, r }) => { if (l.id === id) m.set(l.a.n + '#' + l.i, { l, r }); }); return m; };
  /** what affects X in this team, biggest first: direct effects that land on X (buffs, heals, stats, revives, Speed Bar,
   *  energy…) and X's own lines each teammate switches on (unlock), sets up / feeds (setup) or scales (scale) — the part that
   *  makes X itself stronger, not what X hands on to others. onlyFrom: just that teammate. -> [{from, kind, v, l, label}] */
  // v73: who makes each of X's conditional lines work. A team bonus ("with 3+ BRIMSTONE allies", "if Hulk is an ally") is
  // shared by the teammates who meet it (each gets value ÷ how many), a per-ally line by the allies it counts, and a line that
  // needs an effect on the target / on X by whoever supplies it (a third of the value, split). Stable: a fifth Brimstone
  // member doesn't make the bonus vanish from the map just because no single member is needed any more.
  const traitsOk = (m, tids) => tids.some(t => L.hasTrait(m, t));
  const suppliers = (E, k, X, t, lens) => { const lines = L.teamLines(t, lens); const out = new Set();
    lines.forEach(l => { if (!l.s || l.locked || l.id === X || !(l.ev.st === 'active' || l.ev.st === 'enemy')) return; (l.s.a || []).forEach(x => { if (x.neg) return; const foe = (x.tg || []).some(isFoe);
      if (k === 'target_state') { if (foe && ((['apply', 'spread', 'transfer'].includes(x.v) && (x.e || []).includes(E)) || (x.v === 'flip' && x.dir === 'pos2neg'))) out.add(l.id); }
      else if (!foe && ['apply', 'gain', 'prolong'].includes(x.v) && (x.e || []).includes(E) && L.recipients({ id: l.id, l, x }, t).has(X)) out.add(l.id); }); });
    return [...out]; };
  const condContrib = (l, t, lens) => { const X = l.id, mates = t.filter(m => m && m !== X); const out = [];
    (l.s.co || []).forEach(c => { const k = c.split(':')[0], rest = c.indexOf(':') >= 0 ? c.slice(c.indexOf(':') + 1) : '';
      if (k === 'threshold' || k === 'per') { const parts = rest.split('|'); const names = k === 'threshold' ? parts[1] : parts[0], unit = k === 'threshold' ? parts[2] : parts[1];
        if (k === 'per' && !/all(y|ies)/i.test(unit || '')) return; const neg = /^non-/i.test(names || '');
        const tids = splitNames(String(names || '').replace(/^non-/i, '').replace(/^(?:non-summoned|non-minion)\s+/i, '')).map(L.traitIdOf).filter(Boolean);
        const ids = mates.filter(m => !tids.length || (neg ? !traitsOk(m, tids) : traitsOk(m, tids))); if (ids.length) out.push({ ids, kind: k === 'threshold' ? 'unlock' : 'scale', f: 1 }); }
      else if (k === 'if_ally') { const ref = (l.s.rf || []).filter(f => f.k === 'char' && f.rel === 'ally').map(f => f.id); const tids = rest ? splitNames(rest.replace(/\s+is an?$/i, '')).map(L.traitIdOf).filter(Boolean) : [];
        const ids = mates.filter(m => ref.includes(m) || (tids.length && traitsOk(m, tids))); if (ids.length) out.push({ ids, kind: 'unlock', f: 1 }); }
      else if (k === 'target_state' || k === 'self_state') { const E = rest.split('|')[0]; const ids = suppliers(E, k, X, t, lens); if (ids.length) out.push({ ids, kind: 'setup', f: 1 / 3 }); } });
    const tot = out.reduce((a, g) => a + g.f, 0); if (tot > 1) out.forEach(g => { g.f /= tot; }); return out; };
  /** what affects X in this team, biggest first: direct effects that land on X (buffs, heals, stats, revives, Speed Bar,
   *  energy…), X's own lines a teammate makes work — team bonuses (unlock), per-ally scaling (scale), effects X's lines need
   *  (setup) — and conflicts. onlyFrom: just that teammate. -> [{from, kind, v, l, label}] */
  L.impactOn = (team, X, lens, onlyFrom) => { lens = lens || 'own'; const t = (team || []).slice(0, 5); if (!X || !t.includes(X)) return []; const I = L.teamImpact(t, lens); const out = [];
    I.lines.forEach(({ l, r }) => { if (l.id === X || !r.to[X] || (onlyFrom && l.id !== onlyFrom)) return; out.push({ from: l.id, kind: 'direct', v: r.to[X], l, label: L.lineGist(l.s) }); });
    I.lines.forEach(({ l, r }) => { if (l.id !== X || r.v <= 0.05) return; condContrib(l, t, lens).forEach(g => { const v = g.f * r.v / g.ids.length; if (v < 0.05) return;
      g.ids.forEach(Y => { if (onlyFrom && Y !== onlyFrom) return; out.push({ from: Y, kind: g.kind, v, l, label: (g.kind === 'unlock' ? 'switches on: ' : g.kind === 'setup' ? 'sets up: ' : 'scales: ') + L.lineGist(l.s) }); }); }); });
    L.interactions(t, lens).forEach(k => { if (k.kind === 'conflict' && k.to === X && k.from !== X && (!onlyFrom || k.from === onlyFrom)) out.push({ from: k.from, kind: 'conflict', v: -3, l: k.ref, label: k.label }); });
    return out.sort((a, b) => b.v - a.v); };
  /** what X does for each teammate (mirror of impactOn) -> [{to, kind, v, l, label}] */
  L.impactBy = (team, X, lens) => { const t = (team || []).slice(0, 5); const out = []; t.forEach(Y => { if (!Y || Y === X) return; L.impactOn(t, Y, lens).forEach(e => { if (e.from === X) out.push(Object.assign({ to: Y }, e)); }); }); return out.sort((a, b) => b.v - a.v); };
  // short plain-words gist of a line: its first clause, trimmed
  L.lineGist = st => { const t = String((st && st.t) || '').replace(/\s+/g, ' ').trim(); return t.length > 110 ? t.slice(0, 107).replace(/\s+\S*$/, '') + '…' : t; };
  // ---- a character's kit impact, read with its own team around it (the strongest members of its most specific team)
  const CTEAM = new Map();
  L.charTeam = (id, lens) => { lens = lens === 'max' ? 'max' : 'own'; const k = id + '|' + lens; if (CTEAM.d !== D) { CTEAM.clear(); CTEAM.d = D; } if (CTEAM.has(k)) return CTEAM.get(k);
    const c = D.byId[id]; let t = [id];
    if (c) { const tts = (c.tr || []).filter(tid => { const tr = D.traits[tid]; return tr && tr.cat === 'Traits' && (tr.m || []).filter(m => D.byId[m]).length >= 3 && (tr.m || []).length <= 16; })
        .sort((a, b) => D.traits[a].m.length - D.traits[b].m.length);
      if (tts.length) { const ms = D.traits[tts[0]].m.filter(m => m !== id && D.byId[m] && (lens === 'max' || D.byId[m].owned)).sort((a, b) => L.charPow(b) - L.charPow(a)).slice(0, 4); t = [id, ...ms]; } }
    while (t.length < 5) t.push(null); CTEAM.set(k, t); return t; };
  const CIMP = new Map();
  /** -> {v, open, passive, ally, foe, self, lines:[{l, r}] (own lines, biggest first), team} */
  L.charImpact = (id, lens) => { lens = lens === 'max' ? 'max' : 'own'; const k = id + '|' + lens; if (CIMP.d !== D) { CIMP.clear(); CIMP.d = D; } if (CIMP.has(k)) return CIMP.get(k);
    const t = L.charTeam(id, lens), solo = t.filter(Boolean).length < 2; const I = solo ? null : L.teamImpact(t, lens);
    let ls; if (I) ls = I.lines.filter(x => x.l.id === id); else { const lines = L.teamLines([id], lens); const sup = support([id], lines); ls = lines.map(l => ({ l, r: L.lineValue(l, null, 'def', sup) })).filter(x => x.r && x.r.v); }
    const o = { v: 0, open: 0, passive: 0, ally: 0, foe: 0, self: 0, team: t, lines: ls.slice().sort((a, b) => b.r.v - a.r.v) };
    ls.forEach(({ r }) => { o.v += r.v; if (r.open) o.open += r.v; if (r.slot === 'passive') o.passive += r.v; o.ally += r.ally; o.foe += r.foe; o.self += r.self; });
    ['v', 'open', 'passive', 'ally', 'foe', 'self'].forEach(q => { o[q] = Math.round(o[q] * 10) / 10; }); CIMP.set(k, o); return o; };
  /** who affects X — every character ranked by what their kit would do for X: direct effects on X (with that character's own
   *  team around them, as if X were in it) + X's own lines they switch on / scale. opts.team: read inside this team instead
   *  (the candidate takes opts.slot or the first free slot). -> [{id, v, top:[{v, label, kind, l}]}] biggest first, only v > 0 */
  L.impactFind = (X, lens, opts) => { opts = opts || {}; lens = lens || 'own'; const out = []; const xc = D.byId[X]; if (!xc) return out;
    const pool = opts.pool ? opts.pool.filter(id => D.byId[id]) : D.chars.filter(c => lens !== 'own' || c.owned || opts.all).map(c => c.id);
    const team = opts.team ? opts.team.slice(0, 5) : null; while (team && team.length < 5) team.push(null);
    const slot = team ? (opts.slot != null ? opts.slot : team.findIndex(x => !x)) : -1;
    pool.forEach(id => { if (id === X || (team && team.includes(id))) return; let t;
      if (team) { if (slot < 0) return; t = team.slice(); t[slot] = id; }
      else { t = L.charTeam(id, lens).slice(); const j = t.indexOf(X); if (j < 0) { const k = t.findIndex((m, i) => i > 0 && !m); t[k >= 0 ? k : 4] = X; } }
      const e = L.impactOn(t, X, lens, id).filter(z => z.v > 0); const v = e.reduce((s, z) => s + z.v, 0); if (v < (opts.min != null ? opts.min : 0.5)) return;
      out.push({ id, v: Math.round(v * 10) / 10, top: e.slice(0, 4) }); });
    return out.sort((a, b) => b.v - a.v); };
  // ---- what a line is, for the Team view's filters: when it fires and what kind of thing it does
  // when: open (On Spawn / start of match) · always (always-on passive) · use (basic / special / ultimate) · turn (on a turn) · react (reactions)
  // kinds: protect · heal · control · strip · speed · damage · stats · deny
  const TURN_TR = new Set(['turn_self', 'turn_end_self', 'before_turn', 'turn_any', 'turn_end_any', 'turn_enemy', 'turn_ally', 'first_turn']);
  L.lineTags = st => { if (!st) return { when: 'react', kinds: [] }; const tr = (st.tr || []).map(t => t.split(':')[0]);
    const when = L.isOpening(st) ? 'open' : tr.includes('on_use') ? 'use' : tr.some(t => TURN_TR.has(t)) ? 'turn' : tr.includes('static') ? 'always' : 'react';
    const K = new Set(); (st.a || []).forEach(x => { if (x.neg) return; const foe = (x.tg || []).some(isFoe), v = x.v, es = x.e || [];
      if (v === 'attack' || v === 'chain' || v === 'bonus_attack' || v === 'repeat' || v === 'damage' || v === 'damage_mod') K.add('damage');
      else if (v === 'stat') K.add('stats');
      else if (v === 'deny') K.add(foe ? 'deny' : 'protect');
      else if (v === 'heal' || v === 'revive' || (!foe && v === 'flip') || (!foe && v === 'clear') || v === 'transfer') K.add('heal');
      else if (v === 'barrier') K.add('protect');
      else if (foe && (v === 'clear' || v === 'steal' || v === 'copy' || v === 'flip')) K.add('strip');
      else if (v === 'speedbar_fill' || v === 'energy_gain' || v === 'assist') K.add('speed');
      else if (v === 'speedbar_reduce' || v === 'energy_reduce' || v === 'mind_control' || v === 'spread' || (foe && es.length && (v === 'apply' || v === 'prolong'))) K.add('control');
      else if ((v === 'apply' || v === 'gain' || v === 'prolong') && es.length) { es.forEach(e => { if (e === 'Revive Once' || e === 'Regeneration' || e === 'Minor Regeneration' || e === 'Repair') K.add('heal');
          else if (e === 'Speed Up' || e === 'Assist Now' || e === 'Counter') K.add('speed'); else K.add('protect'); }); } });
    return { when, kinds: [...K] }; };
  L.WHEN = [['open', 'Opening', 'On Spawn / start of match — before the attacker moves'], ['always', 'Always on', 'passive auras and restrictions'], ['use', 'Abilities', 'basic, special, ultimate'], ['turn', 'On a turn', 'own / any / enemy turn'], ['react', 'Reactions', 'when attacked, on death, health…']];
  L.KINDS = [['protect', 'Protect & buff'], ['heal', 'Heal, revive, cleanse'], ['control', 'Control & debuff'], ['strip', 'Strip enemy buffs'], ['speed', 'Speed, energy, assists'], ['deny', 'Restrict enemies'], ['stats', 'Stats'], ['damage', 'Damage']];
  // weight of one interaction link by the size of what it moves (1 = a typical link)
  const BYL = new WeakMap();
  L.linkMag = (k, team, lens) => { if (!k || !k.ref || !k.ref.s) return 1; const I = L.teamImpact(team, lens), f = k.ref; let M = BYL.get(I); if (!M) { M = new Map(); I.lines.forEach(x => { M.set(x.l, x); M.set(x.l.id + '|' + x.l.a.n + '|' + x.l.i, x); }); BYL.set(I, M); }
    const hit = M.get(f) || M.get(f.id + '|' + (f.a && f.a.n) + '|' + f.i);
    if (!hit) return 0.35; const r = hit.r; const v = (k.kind === 'support' || k.kind === 'aura') ? (r.to[k.to] || 0) / IMP.refTo : r.v / IMP.refLine;
    return Math.max(0.35, Math.min(2.5, v)); };

  // ================================================================== v73 TEAM WORKSHOP (Andrew, Dec 8 07:16)
  // "The design of each individual team to be tricky to the attacker and get maximum wins by the best use of kits with the
  // built characters you have … surprise factor … non-traditional combinations … We need a section for you to explain why the
  // characters go together — what calculations make them seem good." Everything here reads one lineup and answers:
  //   who does what for whom (L.matrix), why it works with the math (L.lineMath, L.stacks, L.lasting, L.teamRules, L.gamePlan),
  //   what changes when one member changes (L.teamDiff), and what to try next (L.ideasSlot / L.ideasRank: stand-ins for team
  //   bonuses, stackers, scaler protection, kit over power, standalones, opening, off-the-list lineups), plus how the lineup
  //   holds against its listed counters in the battle sim (L.counterList / L.stdLineup + L.simBattle).
  const f2 = v => (Math.round(v * 100) / 100).toString(), f1x = v => Math.abs(v) >= 10 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toString();
  const pad5w = t => { const a = (t || []).slice(0, 5); while (a.length < 5) a.push(null); return a; };
  const TRIG_TXT = { turn_self: 'on its turn', turn_end_self: 'at its turn end', before_turn: 'before its turn', before_attack: 'before it attacks', turn_any: 'on any turn',
    turn_end_any: 'at the end of any turn', turn_enemy: 'on enemy turns', turn_ally: 'on ally turns', kill: 'on a kill', death_self: 'when it dies', death_ally: 'when an ally dies',
    death_enemy: 'when an enemy dies', death_any: 'on any death', crit: 'on a crit', assist_counter: 'on assist / counter', ally_attacked: 'when an ally is attacked', attacked: 'when attacked',
    enemy_attacked: 'when an enemy is attacked', hp_self: 'at a health threshold', hp_ally: 'when an ally drops low', hp_enemy: 'when an enemy drops low', revive: 'on revive', dodge: 'on dodge',
    block: 'on block', ally_ability: 'when an ally uses an ability', enemy_ability: 'when an enemy uses an ability', forced_attack: 'when forced to attack', iso_attack: 'ISO-8 attack',
    bleed_tick: 'when Bleed ticks', first_use: 'the first use', enemy_gains: 'when enemies gain buffs', ally_gains: 'when allies gain effects', summoned: 'when summoned', on_effect: 'on an effect', first_turn: 'on its first turn' };
  // when a basic / special / ultimate fires: the energy schedule behind L.slotUses
  const useTxt = a => { if (a.s === 'basic') return 'whenever special / ultimate are not ready, plus counters and assists'; const en = a.en != null ? a.en : (a.s === 'special' ? 4 : 6), se = a.se != null ? a.se : 0;
    return `costs ${en}, starts with ${se} → ready turn ${Math.max(1, en - se)}`; };
  /** how often a line happens, in words: {occ, open, cont, parts:[[why, number]]} */
  L.occParts = (st, a) => { const O = lineOcc(st, a); const parts = []; const tr = st.tr || [];
    if (O.open) parts.push(['opening — happens before the attacker moves, everyone still up (×' + IMP.open + ')', IMP.open]);
    tr.forEach(t => { const k = t.split(':')[0]; if (OPEN_TR.has(k) || k === 'static') return;
      if (k === 'on_use') { const u = L.slotUses(a.c)[a.s] || 0; parts.push([`${a.s} used ~${f2(u)}× a fight (${useTxt(a)})`, u]); }
      else { const n = TRIG_OCC[k] != null ? TRIG_OCC[k] : 0.8; parts.push([`${TRIG_TXT[k] || k.replace(/_/g, ' ')} ~${f2(n)}× a fight`, n]); } });
    if (O.cont) parts.push(['always on, all fight', 1]);
    if ((st.p || []).some(p => p === 'once_per_match' || p === 'once_per_war')) parts.push(['once per match', 0.85]);
    if (GATED_RE.test(st.t || '') || (st.co || []).includes('self_state:Charged')) parts.push(['spends Charged — about as often as it has it (≤1.5)', 1.5]);
    return { occ: O.occ, open: O.open, cont: O.cont, parts }; };
  /** how reliably, in words: [[why, factor]] (same rules as the value) */
  L.relParts = (l, sup) => { const out = []; const st = l.s, ev = l.ev || {};
    if (ev.st === 'enemy') out.push(['needs the attacker to do something', 0.55]); else if (ev.st && ev.st !== 'active') out.push(['switched off — ' + (ev.why || ev.st), 0]);
    (st.co || []).forEach(c => { const k = c.split(':')[0], rest = c.slice(c.indexOf(':') + 1).split('|')[0];
      if (k === 'chance') out.push([`${Math.min(100, +rest || 50)}% chance`, Math.min(100, +rest || 50) / 100]);
      else if (k === 'target_state') { const ok = sup && (sup.foe.has(rest) || (rest === 'Defense Down' && sup.foe.has('*negative'))); out.push([`needs ${rest} on the target${ok ? ' — the team applies it' : ''}`, ok ? 0.9 : 0.6]); }
      else if (k === 'self_state') { const ok = sup && sup.own[l.id] && sup.own[l.id].has(rest); out.push([`needs ${rest} on itself${ok ? ' — it gets it here' : ''}`, ok ? 0.9 : 0.6]); }
      else if (k === 'hp_state') out.push(['needs a health condition', 0.55]); else if (k === 'else_branch') out.push(['one of two branches', 0.6]);
      else if (k === 'count_generic') out.push(['needs a count of something', 0.85]); else if (k === 'target_trait') out.push([`only vs ${rest} targets`, 0.45]); });
    const b = IMP.block[l.a.s]; if (b != null && b < 1) out.push([l.a.s === 'basic' ? 'Stun can stop it' : 'Stun or Ability Block can stop it', b]);
    return out; };
  // one action in plain words: "Revive Once (40% health)", "+20% Max Health", "clear all positive effects"…
  const actLabel = x => { const es = (x.e || []).filter(e => !e.startsWith('*')), n = x.n, p = x.pct != null ? Math.abs(x.pct) : null, all = n != null && n >= 99;
    switch (x.v) {
      case 'apply': case 'gain': return (n > 1 && !all ? n + ' ' : '') + es.join(', ') + (x.dur > 1 ? ` (${x.dur} turns)` : '') + (es.includes('Revive Once') && p ? ` (${p}% health)` : '');
      case 'stat': return `${x.sign < 0 ? '−' : '+'}${p || 0}% ${x.stat}${(x.vs || []).length ? ' (vs ' + x.vs.join(', ') + ')' : ''}`;
      case 'clear': case 'steal': case 'copy': return `${x.v} ${all ? 'all' : n || 1} ${(x.e || []).map(e => e === '*positive' ? 'positive effects' : e === '*negative' ? 'negative effects' : e).join(', ')}`;
      case 'flip': return `flip ${all ? 'all' : n || ''} ${x.dir === 'neg2pos' ? 'negative → positive' : 'positive → negative'}`.replace(/\s+/g, ' ');
      case 'heal': return `heal ${p || 20}%`; case 'barrier': return `Barrier ${p || 20}%`; case 'revive': return `revive (${p || 30}% health)`;
      case 'speedbar_fill': return `Speed Bar +${p || 20}%`; case 'speedbar_reduce': return `Speed Bar −${p || 20}%`;
      case 'energy_gain': return `+${n || 1} energy`; case 'energy_reduce': return `−${n || 1} energy`; case 'assist': return `call ${n || 1} assist`;
      case 'attack': case 'chain': return `${x.v} ${p || 100}%`; case 'deny': return `can't gain ${[...(x.e || []), ...(x.what || []).map(w => w.replace(/_/g, ' '))].join(', ')}`;
      case 'summon': return 'summon'; case 'mind_control': return 'mind control'; default: return x.v.replace(/_/g, ' ');
    } };
  L.actLabel = actLabel;
  /** the math behind one line's value in this team: {v, r, occ:{parts}, rel:[[why, f]], acts:[{what, per, n, side, each, total, capped}]} */
  L.lineMath = (l, team, lens) => { const t = pad5w(team); const lines = L.teamLines(t, lens || 'own'); const sup = support(t, lines); const log = [];
    const r = L.lineValue(l, t, 'def', sup, log); if (!r) return null;
    return { v: r.v, r, occ: L.occParts(l.s, l.a), rel: L.relParts(l, sup), land: landOf(l.a),
      acts: log.map(e => ({ what: actLabel(e.x), per: e.pv, n: e.n, side: e.side, each: e.eachV, total: e.eachV * e.n, capped: e.capped, x: e.x, to: e.to })) }; };
  /** one-line formula for an action: "Revive Once (40% health) 10 each × 4 allies × 1.25 opening × 1 = 50" */
  L.mathTxt = (m, a) => { const side = a.side === 'foe' ? (a.n === 1 ? 'enemy' : 'enemies') : a.side === 'summon' ? 'summon' : (a.n === 1 ? 'ally' : 'allies');
    const occ = m.occ.open && !m.occ.parts.some(p => !/^opening/.test(p[0])) ? IMP.open : (m.occ.cont ? 1 : m.occ.occ);
    return `${a.what}: ${f2(a.per)} each × ${f2(a.n)} ${side} × ${f2(occ)} how often × ${f2(m.r.rel * (IMP.block[m.r.slot] != null ? IMP.block[m.r.slot] : 1))} how reliably${a.capped ? ' (capped: the same buff can’t stack forever)' : ''} = ${f1x(a.total)}`; };
  // ---- what a line does, as keys (for "does this character replace what the 4th member gave?")
  const sigKeys = (x, side) => { const s = side === 'foe' ? 'foe' : 'own', es = (x.e || []);
    switch (x.v) {
      case 'deny': return [...es.map(e => `deny:${s}:${e}`), ...(x.what || []).map(w => `deny:${s}:${w}`)];
      case 'apply': case 'gain': return es.filter(e => !e.startsWith('*')).map(e => `${s === 'foe' ? 'debuff' : 'buff'}:${e}`);
      case 'stat': return [`stat:${s}:${x.stat}`];
      case 'clear': case 'steal': case 'copy': case 'flip': return [s === 'foe' ? 'strip:enemy buffs' : 'cleanse'];
      case 'attack': case 'chain': case 'bonus_attack': case 'repeat': case 'damage': case 'damage_mod': return ['damage'];
      default: return [`${x.v}:${s}`];
    } };
  const SIG_WORD = k => { const [a, b, c] = k.split(':');
    if (a === 'deny') return b === 'foe' ? `enemies can't gain ${String(c).replace(/_/g, ' ')}` : `immune to ${String(c).replace(/_/g, ' ')}`;
    if (a === 'buff') return b; if (a === 'debuff') return b + ' on enemies'; if (a === 'stat') return (b === 'foe' ? 'enemy ' : '') + c;
    return { 'strip:enemy buffs': 'strips enemy buffs', cleanse: 'cleanses', damage: 'damage' }[k] || k.replace(/_/g, ' ').replace(':own', '').replace(':foe', ' (enemies)'); };
  L.sigWord = SIG_WORD;
  /** signature of a set of evaluated lines {key: value} (value = impact) */
  L.lineSig = (ls, team, lens) => { const t = pad5w(team); const lines = L.teamLines(t, lens || 'own'); const sup = support(t, lines); const sig = {};
    (ls || []).forEach(l => { const log = []; L.lineValue(l, t, 'def', sup, log); log.forEach(e => { const ks = sigKeys(e.x, e.side); ks.forEach(k => { sig[k] = (sig[k] || 0) + e.eachV * e.n / ks.length; }); }); });
    return sig; };
  /** how much of `lost` the signature `got` covers: exact keys fully, same family (all denies, all buffs, all stats) at half */
  L.sigCover = (lost, got) => { const tot = Object.values(lost).reduce((a, b) => a + Math.max(0, b), 0); if (!tot) return { f: 0, hit: [] };
    let c = 0; const hit = [], restL = {}, restG = {}; const fam = k => k.split(':').slice(0, 2).join(':');
    Object.entries(lost).forEach(([k, v]) => { if (v <= 0) return; const g = got[k] || 0, m = Math.min(v, g); c += m; if (m > 0.05) hit.push(k); if (v - m > 0) restL[fam(k)] = (restL[fam(k)] || 0) + v - m; });
    Object.entries(got).forEach(([k, v]) => { const used = Math.min(v, lost[k] || 0); if (v - used > 0) restG[fam(k)] = (restG[fam(k)] || 0) + v - used; });
    Object.entries(restL).forEach(([f, v]) => { c += 0.5 * Math.min(v, restG[f] || 0); });
    return { f: Math.min(1, c / tot), hit }; };
  // ---- what every member receives, by kind (stats as %, protective effects, heals) — for stacks and lasting power
  const RECV_FX = new Set(['Revive Once', 'Deathproof', 'Defense Up', 'Minor Defense Up', 'Regeneration', 'Immunity', 'Safeguard', 'Deflect', 'Evade', 'Counter', 'Taunt', 'Stealth', 'Barrier']);
  const received = (team, lens) => { const t = pad5w(team); const I = L.teamImpact(t, lens); const R = {};
    const put = (m, k, e) => { ((R[m] = R[m] || {})[k] = R[m][k] || []).push(e); };
    I.lines.forEach(({ l, r }) => { const st = l.s; const always = r.cont || r.open; const per = (st.co || []).some(c => c.startsWith('per:')) ? perMult(st, l.id, t) : 1;
      (st.a || []).forEach(x => { if (x.neg || (x.tg || []).some(isFoe)) return; const rec = t.filter(Boolean).length > 1 ? L.recipients({ id: l.id, l, x }, t) : new Set([l.id]);
        const one = oneAlly(st) && (x.tg || []).some(q => /^ally|^allies/.test(q));
        rec.forEach(m => { const share = one && m !== l.id ? 1 / Math.max(1, [...rec].filter(z => z !== l.id).length) : 1;
          if (x.v === 'stat' && (x.sign == null || x.sign > 0)) put(m, 'stat:' + x.stat, { from: l.id, pct: (x.pct || 0) * per * share, always: always && !(st.co || []).some(c => /state|hp_|else|chance/.test(c)), l });
          else if (x.v === 'heal' || x.v === 'barrier' || x.v === 'revive') put(m, x.v, { from: l.id, pct: (x.pct || 20) * share, always, l });
          else if ((x.v === 'gain' || x.v === 'apply') && (x.e || []).length) (x.e || []).forEach(e => { if (RECV_FX.has(e)) put(m, 'fx:' + e, { from: l.id, n: x.n || 1, pct: x.pct, always, l, share }); }); }); }); });
    return R; };
  /** stats that stack: [{stat, members:{id:{total, always, src:[{from, pct, always}]}}, sources, best}] — Apocalypse's and Super Skrull's
   *  Max Health on the same ally add up (+20% + +25% = +45%) */
  L.stacks = (team, lens) => { const R = received(team, lens); const S = {};
    Object.entries(R).forEach(([m, kinds]) => Object.entries(kinds).forEach(([k, arr]) => { if (!k.startsWith('stat:')) return; const stat = k.slice(5);
      const o = (S[stat] = S[stat] || { stat, members: {}, from: new Set() }); const tot = arr.reduce((a, z) => a + z.pct, 0), alw = arr.filter(z => z.always).reduce((a, z) => a + z.pct, 0);
      o.members[m] = { total: tot, always: alw, src: arr }; arr.forEach(z => o.from.add(z.from)); }));
    return Object.values(S).map(o => { const vals = Object.values(o.members).map(z => z.total); return { stat: o.stat, members: o.members, sources: o.from.size, best: Math.max(...vals), reach: vals.length,
      stacked: Object.values(o.members).filter(z => new Set(z.src.map(q => q.from)).size > 1).length }; })
      .sort((a, b) => (b.stacked - a.stacked) || (b.best * b.reach * (STATV[b.stat] || 2) - a.best * a.reach * (STATV[a.stat] || 2))); };
  // ---- kits that get better over time (Hulk: gains Charged when attacked, +10% Damage and Armor per Charged)
  const RAMPC = new Map(); const RECUR = new Set(['attacked', 'turn_self', 'turn_any', 'turn_end_any', 'turn_end_self', 'ally_attacked', 'turn_enemy', 'turn_ally', 'death_ally', 'death_enemy', 'death_any', 'kill', 'crit', 'enemy_attacked', 'hp_self', 'assist_counter', 'dodge', 'block', 'enemy_ability', 'ally_ability']);
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  L.ramp = id => { if (RAMPC.d !== D) { RAMPC.clear(); RAMPC.d = D; } if (RAMPC.has(id)) return RAMPC.get(id);
    const steps = []; (D.ab[id] || []).filter(a => a.k === 'standard').forEach(a => a.S.forEach(s => { if (s.def) steps.push({ s, a }); }));
    const res = new Map(); let perm = null;
    steps.forEach(({ s }) => { const tr = (s.tr || []).map(t => t.split(':')[0]); if (!tr.some(k => RECUR.has(k))) return;
      (s.a || []).forEach(x => { if ((x.v === 'gain' || x.v === 'apply') && !(x.tg || []).some(isFoe)) (x.e || []).forEach(e => { if (!e.startsWith('*') && (STACKY.has(e) || /up to a maximum/i.test(s.t || ''))) if (!res.has(e)) res.set(e, s); }); });
      if (!perm && /for the rest of the (?:match|battle)|permanently/i.test(s.t || '') && (s.a || []).some(x => x.v === 'stat' || x.v === 'gain')) perm = s; });
    const scal = steps.filter(({ s }) => [...res.keys()].some(e => new RegExp('(?:per|for each) ' + reEsc(e), 'i').test(s.t || '') || (s.co || []).some(c => c.startsWith('per:') && c.includes(e))));
    const on = !!(scal.length || perm); const gain = scal.length ? [...res.entries()].find(([e]) => scal.some(({ s }) => new RegExp('(?:per|for each) ' + reEsc(e), 'i').test(s.t || '') || (s.co || []).some(c => c.includes(e)))) : null;
    const o = { on, res: gain ? gain[0] : null, how: gain ? L.lineGist(gain[1]) : perm ? L.lineGist(perm) : '', pay: scal.slice(0, 2).map(({ s }) => L.lineGist(s)) };
    RAMPC.set(id, o); return o; };
  /** lasting power per member: Max Health / Damage Reduction / Armor stacked, effective-health ×, revive / Deathproof / heal sources,
   *  and whether it is a scaler that needs time */
  L.lasting = (team, lens) => { const t = pad5w(team), R = received(t, lens); const out = {};
    t.filter(Boolean).forEach(m => { const k = R[m] || {}; const sum = key => (k[key] || []).filter(z => z.always).reduce((a, z) => a + z.pct, 0);
      const hp = sum('stat:Max Health') + sum('stat:Health'), dr = Math.min(80, sum('stat:Damage Reduction')), ar = sum('stat:Armor');
      const src = key => [...new Set((k[key] || []).map(z => z.from))];
      out[m] = { hp, dr, armor: ar, ehp: (1 + hp / 100) / (1 - dr / 100), revive: src('fx:Revive Once').concat(src('revive')), deathproof: src('fx:Deathproof'), heal: src('heal'), barrier: src('barrier').concat(src('fx:Barrier')),
        defUp: src('fx:Defense Up'), ramp: L.ramp(m) }; });
    return out; };
  /** team rules: for each team with 2+ members here, the lines that need a member count (on / off) and what dropping one costs */
  L.teamRules = (team, lens) => { lens = lens || 'own'; const t = pad5w(team), ids = t.filter(Boolean), lines = L.teamLines(t, lens); const out = [];
    const cnt = {}; ids.forEach(id => (D.byId[id].tr || []).forEach(tid => { const tr = D.traits[tid]; if (tr && tr.cat === 'Traits') cnt[tid] = (cnt[tid] || 0) + 1; }));
    const I = L.teamImpact(t, lens); const val = new Map(I.lines.map(x => [x.l, x.r.v]));
    Object.entries(cnt).filter(([, n]) => n >= 2).forEach(([tid, n]) => { const req = [], per = [];
      lines.forEach(l => { if (!l.s || l.locked || !l.s.def) return; (l.s.co || []).forEach(c => {
        if (c.startsWith('per:')) { const [names, unit] = c.slice(4).split('|'); if (/all(y|ies)/i.test(unit || '') && !/^non-/i.test(names || '') && splitNames(names || '').map(L.traitIdOf).includes(tid) && !per.some(q => q.l === l)) per.push({ l, v: val.get(l) || 0 }); return; }
        if (!c.startsWith('threshold:')) return; const [need, names, unit] = c.slice(10).split('|');
        const tids = splitNames(names || '').map(L.traitIdOf).filter(Boolean); if (!tids.includes(tid)) return; const al = /all(y|ies)/i.test(unit || '');
        req.push({ l, members: (+need || 0) + (al ? 1 : 0), on: l.ev.st === 'active' || l.ev.st === 'enemy', v: val.get(l) || 0 }); }); });
      if (!req.length && !per.length) return;
      const lv = {}; req.forEach(q => { const g = (lv[q.members] = lv[q.members] || { members: q.members, lines: [], v: 0, on: q.on }); g.lines.push(q); g.v += q.v; g.on = g.on && q.on; });
      const mem = ids.filter(id => L.hasTrait(id, tid)).sort((a, b) => L.charPow(a) - L.charPow(b)); const drop = mem[0];
      let lost = null; if (drop) { const t2 = t.slice(); t2[t.indexOf(drop)] = null; const I2 = L.teamImpact(t2, lens); const v2 = new Map(I2.lines.map(x => [x.l.id + '|' + x.l.a.n + '|' + x.l.i, x.r.v]));
        const offL = I.lines.filter(x => x.l.id !== drop && (v2.get(x.l.id + '|' + x.l.a.n + '|' + x.l.i) || 0) < x.r.v - 0.05).map(x => ({ l: x.l, d: x.r.v - (v2.get(x.l.id + '|' + x.l.a.n + '|' + x.l.i) || 0) })).sort((a, b) => b.d - a.d);
        lost = { id: drop, others: offL.reduce((a, z) => a + z.d, 0), own: I.by[drop] || 0, lines: offL, sig: L.lineSig(offL.map(z => z.l), t, lens) }; }
      out.push({ tid, name: L.prettyTeam(tid), n, levels: Object.values(lv).sort((a, b) => a.members - b.members), per: per.sort((a, b) => b.v - a.v), drop: lost }); });
    return out.sort((a, b) => b.n - a.n); };
  /** who gives what to whom: cell[from>to] = {v, es:[impactOn entries]}, own (self part of own lines), foe (on the attackers) */
  L.matrix = (team, lens, filt) => { lens = lens || 'own'; const t = pad5w(team), ids = t.filter(Boolean); const cell = {}; const I = L.teamImpact(t, lens); let max = 0;
    ids.forEach(X => { L.impactOn(t, X, lens).forEach(e => { if (filt && e.l && e.l.s && !filt(e.l.s, e.l.a ? e.l.a.s : '')) return; const k = e.from + '>' + X;
      const c = (cell[k] = cell[k] || { v: 0, es: [] }); c.v += e.v; c.es.push(e); }); });
    Object.values(cell).forEach(c => { if (c.v > max) max = c.v; });
    const own = {}, foe = {}; I.lines.forEach(({ l, r }) => { if (filt && !filt(l.s, l.a.s)) return; own[l.id] = (own[l.id] || 0) + r.self; foe[l.id] = (foe[l.id] || 0) + r.foe; });
    return { ids, cell, own, foe, max }; };
  /** what changed between two lineups (a → b): score / impact deltas, interactions gained / lost, lines switched on / off, jobs */
  L.teamDiff = (a, b, lens) => { lens = lens || 'own'; const A = pad5w(a), B = pad5w(b); const sa = L.teamScore(A, lens), sb = L.teamScore(B, lens);
    const ma = L.matrix(A, lens), mb = L.matrix(B, lens); const keys = new Set([...Object.keys(ma.cell), ...Object.keys(mb.cell)]); const ch = [];
    keys.forEach(k => { const va = ma.cell[k] ? ma.cell[k].v : 0, vb = mb.cell[k] ? mb.cell[k].v : 0; if (Math.abs(vb - va) < 0.3) return; const [f, to] = k.split('>');
      const cc = vb > va ? (mb.cell[k] || ma.cell[k]) : (ma.cell[k] || mb.cell[k]); const top = cc ? cc.es.slice().sort((x, y) => Math.abs(y.v) - Math.abs(x.v))[0] : null; ch.push({ from: f, to, d: vb - va, was: va, now: vb, label: top ? top.label : '' }); });
    ch.sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
    const cov = t => new Set(L.coverage(t, lens).filter(c => c.who.length).map(c => c.name)); const ca = cov(A), cb = cov(B);
    return { score: sb.score - sa.score, kit: sb.kit - sa.kit, imp: sb.imp.total - sa.imp.total, open: sb.imp.open - sa.imp.open, passive: sb.imp.passive - sa.imp.passive,
      off: sb.s.dormant - sa.s.dormant, links: ch, jobsGot: [...cb].filter(x => !ca.has(x)), jobsLost: [...ca].filter(x => !cb.has(x)),
      in: B.filter(x => x && !A.includes(x)), out: A.filter(x => x && !B.includes(x)), a: sa, b: sb }; };
  // ---- ideas: per slot, candidates screened cheaply then scored for real, then sorted into the kinds of idea Andrew described
  const sharedTeams = (id, rest) => (D.byId[id].tr || []).filter(t => { const tr = D.traits[t]; return tr && tr.cat === 'Traits' && rest.some(m => m && L.hasTrait(m, t)); }).length;
  const LOSTC = new Map(), SOLOC = new Map(); const tkw = t => (t || []).slice(0, 5).map(x => x || '').join(',');
  /** what leaving slot i empty switches off in the OTHER members' lines (team bonuses, ally-needing lines): {v, sig, lines, rule} */
  L.lostBy = (team, i, lens) => { lens = lens || 'own'; const t = pad5w(team), out = t[i]; if (!out) return null; if (LOSTC.d !== D || LOSTC.c !== C) { LOSTC.clear(); SOLOC.clear(); LOSTC.d = D; LOSTC.c = C; }
    const k = tkw(t) + '|' + i + '|' + lens; if (LOSTC.has(k)) return LOSTC.get(k); const t3 = t.slice(); t3[i] = null;
    const I = L.teamImpact(t, lens), I3 = L.teamImpact(t3, lens), v3 = new Map(I3.lines.map(x => [x.l.id + '|' + x.l.a.n + '|' + x.l.i, x.r.v]));
    const offL = I.lines.filter(x => x.l.id !== out && (v3.get(x.l.id + '|' + x.l.a.n + '|' + x.l.i) || 0) < x.r.v - 0.05).map(x => ({ l: x.l, d: x.r.v - (v3.get(x.l.id + '|' + x.l.a.n + '|' + x.l.i) || 0) })).sort((a, b) => b.d - a.d);
    const rule = L.teamRules(t, lens).find(r => L.hasTrait(out, r.tid)) || null;
    const o = { v: offL.reduce((a, z) => a + z.d, 0), sig: offL.length ? L.lineSig(offL.map(z => z.l), t, lens) : {}, lines: offL, rule }; if (LOSTC.size > 2000) LOSTC.clear(); LOSTC.set(k, o); return o; };
  /** a character's own signature, alone (cheap screen for stand-ins) */
  L.soloSig = (id, lens) => { lens = lens || 'own'; if (LOSTC.d !== D || LOSTC.c !== C) { LOSTC.clear(); SOLOC.clear(); LOSTC.d = D; LOSTC.c = C; } const k = id + '|' + lens; if (SOLOC.has(k)) return SOLOC.get(k);
    const t = pad5w([id]); const o = L.lineSig(L.teamImpact(t, lens).lines.map(x => x.l), t, lens); SOLOC.set(k, o); return o; };
  /** candidate pool for a lineup (ids): built characters (own lens) not in the team and not excluded, offense kits only when asked */
  L.ideaPool = (team, lens, opts) => { opts = opts || {}; const ex = new Set([...(opts.exclude || []), ...pad5w(team).filter(Boolean)]);
    return D.chars.filter(c => !ex.has(c.id) && (lens === 'max' || c.owned) && (opts.offense || !L.isOffenseChar(c.id)) && (!opts.only || opts.only.has(c.id))).map(c => c.id); };
  /** score every good candidate for slot i (empty or replacing its member): [{id, i, out, score, d, kit, sc}] best first */
  L.ideasSlot = (team, i, lens, opts) => { opts = opts || {}; lens = lens || 'own'; const t = pad5w(team), out = t[i], rest = t.filter((m, j) => m && j !== i);
    const base = L.teamScore(t, lens); const pool = opts.pool || L.ideaPool(t, lens, opts); const avgP = rest.length ? rest.reduce((a, m) => a + L.charPow(m), 0) / rest.length : L.defRef();
    const quick = id => { const ci = L.charImpact(id, lens); const pf = lens === 'max' ? 1 : Math.pow(Math.max(0.15, Math.min(1.2, L.charPow(id) / Math.max(1, avgP))), 0.6);
      return Math.sqrt(Math.max(1, ci.v)) * pf * (1 + 0.25 * sharedTeams(id, rest)) + (L.plugTier(id) ? 3 : 0); };
    const kp = id => { const ci = L.charImpact(id, lens); return ci.ally + ci.open; };
    const ranked = pool.map(id => ({ id, q: quick(id) })).sort((a, b) => b.q - a.q); const pick = new Set(ranked.slice(0, opts.k || 26).map(z => z.id));
    const keep = new Set(); pool.filter(id => lens !== 'max' && L.charPow(id) < 0.6 * avgP).sort((a, b) => kp(b) - kp(a)).slice(0, 6).forEach(id => { pick.add(id); keep.add(id); });
    pool.filter(id => L.plugTier(id) && (lens === 'max' || L.charPow(id) >= 0.5 * avgP)).forEach(id => pick.add(id));
    const lost = out && opts.standin !== false ? L.lostBy(t, i, lens) : null;
    if (lost && lost.v >= 3) pool.filter(id => lens === 'max' || L.charPow(id) >= 0.45 * avgP).map(id => ({ id, f: L.sigCover(lost.sig, L.soloSig(id, lens)).f })).filter(z => z.f >= 0.2).sort((a, b) => b.f - a.f).slice(0, 8).forEach(z => { pick.add(z.id); keep.add(z.id); });
    const res = []; pick.forEach(id => { const t2 = t.slice(); t2[i] = id; const sc = L.teamScore(t2, lens); res.push({ id, i, out, score: sc.score, d: sc.score - base.score, kit: sc.kitRaw - base.kitRaw, sc, keep: keep.has(id) }); });
    return res.sort((a, b) => b.d - a.d); };
  /** sort evaluated swaps into ideas with reasons: {best, standin, stack, scaler, kitpow, standalone, opening} each [{…, tags, why}] */
  L.ideasRank = (team, evals, lens) => { lens = lens || 'own'; const t = pad5w(team), ids = t.filter(Boolean); const base = L.teamScore(t, lens);
    const rules = L.teamRules(t, lens), lastI = L.lasting(t, lens), st0 = L.stacks(t, lens); const stSrc = {}; st0.forEach(s => { Object.entries(s.members).forEach(([m, z]) => { (stSrc[s.stat] = stSrc[s.stat] || {})[m] = z.total; }); });
    const avgP = ids.length ? ids.reduce((a, m) => a + L.charPow(m), 0) / ids.length : L.defRef(); const listed = L.counters && L.counters() ? (lineup => L.knownCounters(lineup, null, {}).some(k => k.full)) : (() => false);
    const out = { best: [], standin: [], stack: [], scaler: [], kitpow: [], standalone: [], opening: [], surprise: [] };
    (evals || []).forEach(e => { if (!e || e.d < -40) return; const t2 = t.slice(); t2[e.i] = e.id; const tags = [], why = []; const I2 = L.teamImpact(t2, lens);
      const mine = I2.lines.filter(x => x.l.id === e.id); const myV = mine.reduce((a, x) => a + x.r.v, 0), myOpen = mine.filter(x => x.r.open).reduce((a, x) => a + x.r.v, 0);
      // stand-in: the member out takes team-bonus lines with it — how much of those same effects does the newcomer bring back?
      const lost = e.out ? L.lostBy(t, e.i, lens) : null;
      if (lost && lost.v >= 3) { const cv = L.sigCover(lost.sig, L.lineSig(mine.map(x => x.l), t2, lens)); e.cover = cv.f; e.lostV = lost.v; e.rule = lost.rule ? lost.rule.name : '';
        if (cv.f >= 0.25) { tags.push('stand-in'); const rn = lost.rule ? `${lost.rule.name} drops to ${lost.rule.n - 1}` : `without ${L.name(e.out)}`;
          why.push(`${rn}: ${f1x(lost.v)} of the others' lines switch off; ${L.name(e.id)} brings ${Math.round(cv.f * 100)}% of the same effects back (${cv.hit.slice(0, 3).map(SIG_WORD).join(', ') || 'similar effects'})`); } }
      // stacking: % stats the newcomer adds on top of what others already give the same allies
      const R2 = received(t2, lens); const add = [];
      Object.entries(R2).forEach(([m, kinds]) => Object.entries(kinds).forEach(([k, arr]) => { if (!k.startsWith('stat:')) return; const stat = k.slice(5); const mineP = arr.filter(z => z.from === e.id).reduce((a, z) => a + z.pct, 0);
        if (mineP > 0 && arr.some(z => z.from !== e.id) && (STATV[stat] || 0) >= 3) add.push({ m, stat, p: mineP, tot: arr.reduce((a, z) => a + z.pct, 0) }); }));
      const by = {}; add.forEach(z => { const o = (by[z.stat] = by[z.stat] || { stat: z.stat, p: z.p, n: 0, top: 0 }); o.n++; o.top = Math.max(o.top, z.tot); });
      const sv = o => o.n * Math.min(o.p, STATCAP[o.stat] || 100) * (STATV[o.stat] || 2) / 100; const bs = Object.values(by).filter(o => o.n >= 2).sort((a, b) => sv(b) - sv(a));
      if (bs.length) { const best = bs[0]; tags.push('stacks'); e.stackV = bs.reduce((a, o) => a + sv(o), 0);
        why.push(`stacks +${f1x(best.p)}% ${best.stat} on ${best.n} allies (up to +${f1x(best.top)}% with the others)${bs[1] ? `, and +${f1x(bs[1].p)}% ${bs[1].stat}` : ''}`); }
      // scalers: durability for members whose kit grows over time (Hulk: Charged when attacked → more Damage and Armor)
      const sc = []; ids.forEach(m => { if (m === e.out || !lastI[m] || !lastI[m].ramp.on) return; const k = R2[m] || {}; const dur = [];
        ['stat:Max Health', 'stat:Damage Reduction', 'stat:Armor'].forEach(q => { const p = (k[q] || []).filter(z => z.from === e.id).reduce((a, z) => a + z.pct, 0); if (p) dur.push(`+${f1x(p)}% ${q.slice(5)}`); });
        ['heal', 'barrier', 'fx:Revive Once', 'fx:Deathproof', 'fx:Defense Up', 'fx:Regeneration'].forEach(q => { if ((k[q] || []).some(z => z.from === e.id)) dur.push(q.replace('fx:', '')); });
        if (dur.length) sc.push({ m, dur }); });
      if (sc.length) { tags.push('scaler'); e.scalerFor = sc.map(z => z.m); const nm = sc.map(z => L.name(z.m)).join(' and '); const res = [...new Set(sc.map(z => lastI[z.m].ramp.res).filter(Boolean))];
        why.push(`keeps ${nm} alive longer (${[...new Set(sc.flatMap(z => z.dur))].slice(0, 4).join(', ')}) — ${sc.length > 1 ? 'they build' : 'it builds'} ${res.join(' / ') || 'up'} and ${sc.length > 1 ? 'get' : 'gets'} stronger the longer ${sc.length > 1 ? 'they last' : 'it lasts'}`); }
      // kit over power: under-built, but what it does for the team doesn't need stats (opening / always-on buffs, denies, revives)
      const free = mine.filter(x => (x.r.open || x.r.cont) && x.r.ally + 0.5 * x.r.foe > 0).reduce((a, x) => a + x.r.ally + 0.5 * x.r.foe, 0);
      if (lens !== 'max' && L.charPow(e.id) < 0.6 * avgP && free >= 8) { tags.push('kit over power'); e.freeV = free;
        why.push(`${Math.round(100 * L.charPow(e.id) / avgP)}% of the team's power, but ${f1x(free)} of what it gives works from the start whatever its stats (debuffs and damage won't land well)`); }
      // standalone: its lines work without teammates of its own team
      const ownL = mine.filter(x => !(x.l.s.co || []).some(c => c.startsWith('threshold:') || c.startsWith('per:') || c.startsWith('if_ally'))); const solo = ownL.reduce((a, x) => a + x.r.v, 0);
      if (myV > 0 && solo / myV >= 0.85 && myV >= 60 && sharedTeams(e.id, t.filter((m, j) => m && j !== e.i)) === 0) { tags.push('standalone'); why.push(`near-standalone: ${Math.round(100 * solo / myV)}% of its ${f1x(myV)} needs no teammates`); }
      if (myOpen >= 8) { tags.push('opening'); e.openV = myOpen; why.push(`opening salvo ${f1x(myOpen)} (lands before the attacker moves)`); }
      if (!listed(t2)) tags.push('off the lists');
      const z = Object.assign({}, e, { tags, why, myV, myOpen });
      if (e.d > 0) out.best.push(z); if (tags.includes('stand-in')) out.standin.push(z); if (tags.includes('stacks')) out.stack.push(z); if (tags.includes('scaler')) out.scaler.push(z);
      if (tags.includes('kit over power')) out.kitpow.push(z); if (tags.includes('standalone')) out.standalone.push(z); if (tags.includes('opening')) out.opening.push(z);
      if (tags.includes('off the lists') && e.d > -5 && tags.length > 1) out.surprise.push(z); });
    const by = (k, f) => { out[k] = out[k].sort(f).filter((z, j, arr) => arr.findIndex(y => y.id === z.id) === j).slice(0, 6); };
    by('best', (a, b) => b.d - a.d); by('standin', (a, b) => ((b.cover || 0) * (b.lostV || 0) + 0.5 * b.d) - ((a.cover || 0) * (a.lostV || 0) + 0.5 * a.d)); by('stack', (a, b) => (b.stackV || 0) - (a.stackV || 0) || b.d - a.d);
    by('scaler', (a, b) => b.d - a.d); by('kitpow', (a, b) => (b.freeV || 0) - (a.freeV || 0)); by('standalone', (a, b) => b.d - a.d); by('opening', (a, b) => (b.openV || 0) - (a.openV || 0) || b.d - a.d); by('surprise', (a, b) => b.d - a.d);
    out.base = base; return out; };
  // ---- the attacker's view: listed counters for this lineup's team, and the standard lineup of that team (for "is my mix trickier?")
  L.counterList = (team, src) => { if (!L.counters || !L.counters()) return []; const rows = [];
    L.knownCounters(pad5w(team), null, src || {}).forEach(k => k.counters.forEach(c => { if (c.r < 1 || rows.some(r => r.name === c.name)) return; rows.push({ name: c.name, r: c.r, from: k.name, full: k.full, att: L.specLineup(c.spec) }); }));
    return rows.sort((a, b) => b.r - a.r).slice(0, 8); };
  L.stdLineup = team => { const b = L.baseTeam(pad5w(team)); if (!b || !b.base || b.base === '_mixed') return null; const g = L.teamGuide && L.teamGuide(b.base);
    const ms = g && g.members ? g.members.filter(id => D.byId[id]) : L.specLineup({ t: [[b.base, 5]], c: [], no: [] }); return ms.length >= 4 ? pad5w(ms) : null; };
  /** the game plan in plain words, from the analysis: [sentence…] */
  L.gamePlan = (team, lens) => { lens = lens || 'own'; const t = pad5w(team), ids = t.filter(Boolean); if (!ids.length) return [];
    const I = L.teamImpact(t, lens), sc = L.teamScore(t, lens), st = L.stacks(t, lens), la = L.lasting(t, lens), rules = L.teamRules(t, lens); const out = [];
    const op = I.lines.filter(x => x.r.open).sort((a, b) => b.r.v - a.r.v).slice(0, 3);
    if (op.length) out.push('Opening: ' + op.map(x => `${L.name(x.l.id)} — ${L.lineGist(x.l.s).replace(/\.$/, '')} (${f1x(x.r.v)})`).join('; ') + '.');
    const eng = ids.map(id => ({ id, g: I.gives[id] || 0 })).sort((a, b) => b.g - a.g).filter(z => z.g >= 10).slice(0, 2);
    if (eng.length) out.push('Engine' + (eng.length > 1 ? 's' : '') + ': ' + eng.map(z => `${L.name(z.id)} gives the others ${f1x(z.g)}`).join(', ') + '.');
    const stk = st.filter(s => s.stacked >= 2 && (STATV[s.stat] || 0) >= 3).slice(0, 2);
    if (stk.length) out.push('Stacks: ' + stk.map(s => `${s.stat} up to +${f1x(s.best)}% (${s.sources} sources on ${s.reach})`).join('; ') + '.');
    const tank = ids.map(id => ({ id, e: la[id].ehp })).sort((a, b) => b.e - a.e)[0]; if (tank && tank.e > 1.3) out.push(`Toughest: ${L.name(tank.id)} at ×${f2(tank.e)} effective health from team stats.`);
    ids.filter(id => la[id].ramp.on).forEach(id => { const l = la[id]; out.push(`${L.name(id)} scales over time${l.ramp.res ? ' (' + l.ramp.res + ')' : ''} — ${l.hp || l.dr ? `has +${f1x(l.hp)}% Max Health / ${f1x(l.dr)}% Damage Reduction from the team` : 'gets no extra health or damage reduction here'}${l.revive.length ? ', revives' : ''}.`); });
    rules.forEach(r => r.levels.forEach(g => { if (!g.on && g.v > 0) out.push(`${r.name} at ${r.n}: lines needing ${g.members} ${r.name} are off.`); }));
    const cov = L.coverage(t, lens), miss = ['Taunt', 'Heal', 'Cleanse allies', 'Revive', 'Immunity'].filter(n => { const c = cov.find(z => z.name === n); return c && !c.who.length; });
    if (miss.length) out.push('Missing: ' + miss.join(', ') + '.'); if (sc.s.dormant) out.push(`${sc.s.dormant} line${sc.s.dormant > 1 ? 's' : ''} switched off.`); if (sc.conflicts) out.push(`${sc.conflicts} conflict${sc.conflicts > 1 ? 's' : ''} between kits.`);
    return out; };
  // ================================================================== v75 REAL WARS (Scopely war stats in msfdb.war + build/war_analyze.js in msfdb.warx)
  L.warx = () => (DB && DB.warx) || null;
  L.warFetched = () => (DB && DB.war && DB.war.fetched) || null;
  /** Wilson lower bound of a rate (95%): a hold rate you can lean on given how many battles back it */
  L.wilson = (w, n, z) => { z = z || 1.96; if (!n) return 0; const p = w / n, d = 1 + z * z / n; return (p + z * z / (2 * n) - z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d; };
  /** official lineups sharing `min`+ members with this one (kind 'def' holds / 'off' wins): who comes in / goes out, rate, battles,
   *  whether every member is in Andrew's roster. Best first by the lower bound. */
  L.realNear = (team, kind, min) => { if (!WM) return []; kind = kind || 'def'; min = min || 3; const ids = (team || []).filter(Boolean); if (ids.length < min) return []; const set = new Set(ids), key = ids.slice().sort().join(',');
    const list = kind === 'off' ? WM.off : WM.def; const out = [];
    list.forEach(([sq, t, w]) => { const sh = sq.filter(x => set.has(x)).length; if (sh < min || t < 300) return; const ex = sq.slice().sort().join(',') === key;
      out.push({ sq, t, w, rate: Math.round(1000 * w / t) / 10, lb: Math.round(1000 * L.wilson(w, t)) / 10, shared: sh, exact: ex, in: sq.filter(x => !set.has(x)), out: ids.filter(x => !sq.includes(x)), can: sq.every(x => D.byId[x] && D.byId[x].owned) }); });
    return out.sort((a, b) => b.lb - a.lb); };
  /** this exact lineup's rank among the official top 1,000 (by battles) — null when it isn't there */
  L.realRank = (team, kind) => { if (!WM) return null; const ids = (team || []).filter(Boolean); if (ids.length !== 5) return null; const key = ids.slice().sort().join(','); const list = kind === 'off' ? WM.off : WM.def;
    const i = list.findIndex(([sq]) => sq.slice().sort().join(',') === key); if (i < 0) return null; const [sq, t, w] = list[i]; const better = list.filter(([, tt, ww]) => tt >= 300 && ww / tt > w / t).length;
    return { usage: i + 1, n: list.length, t, w, rate: Math.round(1000 * w / t) / 10, lb: Math.round(1000 * L.wilson(w, t)) / 10, better }; };
  // ================================================================== v74 BATTLE-SIM LAB + TURN PLAN
  // Lab (msfdb.lab, build/lab_*.js): the sim checked against Scopely's war stats, the community's hybrids re-run, and every
  // workshop idea for Andrew's squads tested vs the 12 most-used war offenses + each squad's listed counters.
  L.lab = () => (DB && DB.lab) || null;
  /** the lab squad sharing 4+ members with this lineup, with its tested picks: {team, meta, ctr, picks, exact, shared} */
  L.labFor = team => { const lab = L.lab(); const ids = (team || []).filter(Boolean); if (!lab || ids.length < 4) return null; let best = null;
    (lab.squads || []).forEach(q => { const sh = q.team.filter(x => ids.includes(x)).length; if (sh >= 4 && (!best || sh > best.sh)) best = { q, sh }; });
    return best ? Object.assign({ exact: best.sh === 5 && ids.length === 5, shared: best.sh }, best.q) : null; };
  /** how far the sim's ranking of lineups with this character strays from the official war results (percentile; + = sim rates it higher) */
  L.labBias = id => { const lab = L.lab(); return lab ? (lab.bias || []).find(b => b.id === id) || null : null; };
  L.labPlug = id => { const lab = L.lab(); return lab ? (lab.plugs || []).find(b => b.id === id) || null : null; };
  /** turn plan: speed (base, team Speed %, Speed Up at the start, spawn bar fills) → who acts in what order and which ability each
   *  turn uses (energy: +1 per turn, ultimate when full, else special, else basic — the battle sim's rule). n = actions shown */
  L.turnPlan = (team, lens, n) => { lens = lens || 'own'; const t = pad5w(team), ids = t.filter(Boolean); if (!ids.length) return { units: [], turns: [] };
    const sq = L.sequence(t, lens), lines = L.teamLines(t, lens), su = new Map(), perm = {}, first = {}, src = {};
    const SPAWN = /^(spawn|spawn_last|match_start|until_first_turn)/;
    L.liveActions(lines).forEach(A => { const x = A.x, st = A.l.s, tr = st.tr || [], co = st.co || []; if ((x.tg || []).some(isFoe)) return;
      if (['gain', 'apply'].includes(x.v) && (x.e || []).includes('Speed Up') && tr.some(q => SPAWN.test(q))) L.recipients(A, t).forEach(m => { if (!su.has(m)) su.set(m, A.l.id); });
      if (x.v === 'stat' && x.stat === 'Speed' && (x.sign == null || x.sign > 0) && x.pct && tr.some(q => q === 'static' || SPAWN.test(q)) && !co.some(c => /state|hp_|else|chance|per:|count/.test(c))) {
        const fo = /until (?:this character's|their|its) first turn/i.test(st.t || ''); L.recipients(A, t).forEach(m => { const o = fo ? first : perm; o[m] = (o[m] || 0) + x.pct; (src[m] = src[m] || []).push({ from: A.l.id, pct: x.pct, first: fo }); }); } });
    const abOf = id => { const o = {}; (D.ab[id] || []).filter(a => a.k === 'standard').forEach(a => { if (a.s === 'special' || a.s === 'ultimate') { const en = lens === 'own' && a.oen != null ? a.oen : a.en, se = lens === 'own' && a.ose != null ? a.ose : a.se;
      o[a.s] = { en: en != null ? en : (a.s === 'special' ? 4 : 6), se: se || 0, name: a.n || a.s }; } else if (a.s === 'basic') o.basic = { name: a.n || 'Basic' }; }); return o; };
    const U = sq.order.map(o => { const base = o.speed || 100, p = Math.min(200, perm[o.id] || 0), f1 = first[o.id] || 0, up = su.has(o.id) ? 1.5 : 1, ab = abOf(o.id);
      return { id: o.id, speed: base, perm: p, first: f1, src: src[o.id] || [], speedUp: su.get(o.id) || null, eff1: base * (1 + (p + f1) / 100) * up, eff: base * (1 + p / 100) * up, effLate: base * (1 + p / 100),
        fill: Math.min(100, o.fill || 0), ab, en: { special: ab.special ? ab.special.se : 0, ultimate: ab.ultimate ? ab.ultimate.se : 0 }, turns: 0 }; });
    // Speed Up from the start lasts ~2 of the unit's turns; "until its first turn" bonuses only speed up the first one
    const ev = []; U.forEach(u => { let time = (100 - u.fill) / u.eff1; for (let k = 0; k < 6; k++) { ev.push({ u, time, sp: k === 0 ? u.eff1 : k < 2 ? u.eff : u.effLate }); time += 100 / (k + 1 < 2 ? u.eff : u.effLate); } });
    ev.sort((a, b) => a.time - b.time || b.sp - a.sp);
    const turns = ev.slice(0, n || 10).map(e => { const u = e.u; u.turns++; ['special', 'ultimate'].forEach(sl => { if (u.ab[sl]) u.en[sl] = Math.min(u.ab[sl].en, u.en[sl] + 1); });
      const can = sl => u.ab[sl] && u.en[sl] >= u.ab[sl].en, slot = can('ultimate') ? 'ultimate' : can('special') ? 'special' : 'basic'; if (slot !== 'basic') u.en[slot] = 0;
      return { id: u.id, turn: u.turns, slot, name: (u.ab[slot] || {}).name || slot, time: Math.round(e.time * 100) / 100, speed: Math.round(e.sp) }; });
    return { units: U.map(u => ({ id: u.id, speed: u.speed, perm: u.perm, first: u.first, src: u.src, speedUp: u.speedUp, eff1: Math.round(u.eff1), eff: Math.round(u.eff), fill: u.fill,
      ready: Object.fromEntries(['special', 'ultimate'].filter(sl => u.ab[sl]).map(sl => [sl, Math.max(1, u.ab[sl].en - u.ab[sl].se)])) })), turns }; };
  // v66 speed: the war plan scores the same lineups many times — memoize the pure scorers per data/counters load
  const memo = (fn, keyf) => { const m = new Map(); return function () { if (m.d !== D || m.c !== C) { m.clear(); m.d = D; m.c = C; }
    const k = keyf.apply(null, arguments); if (k == null) return fn.apply(this, arguments); if (m.has(k)) return m.get(k); const v = fn.apply(this, arguments); if (m.size > 40000) m.clear(); m.set(k, v); return v; }; };
  const tkey = t => (t || []).filter(Boolean).slice().sort().join(',');
  L.teamScore = memo(L.teamScore, (t, lens, o) => tkey(t) + '|' + lens + '|' + (o ? JSON.stringify(o) : '') + '|' + !!(L.ROSTER && L.ROSTER.on));
  L.interactions = memo(L.interactions, (t, lens) => tkey(t) + '|' + lens);
  L.teamImpact = memo(L.teamImpact, (t, lens, mode) => (t || []).slice(0, 5).join(',') + '|' + (lens || 'own') + '|' + (mode || ''));
  L.impactOn = memo(L.impactOn, (t, X, lens, f) => (t || []).slice(0, 5).join(',') + '|' + X + '|' + (lens || 'own') + '|' + (f || ''));
  L.charImpact = memo(L.charImpact, (id, lens) => id + '|' + (lens === 'max' ? 'max' : 'own'));
  { const tk = t => (t || []).slice(0, 5).join(','); const mx = memo(L.matrix, (t, lens) => tk(t) + '|' + (lens || 'own')); const raw = L.matrix; L.matrix = (t, lens, filt) => filt ? raw(t, lens, filt) : mx(t, lens); }
  L.teamRules = memo(L.teamRules, (t, lens) => (t || []).slice(0, 5).join(',') + '|' + (lens || 'own'));
  L.stacks = memo(L.stacks, (t, lens) => (t || []).slice(0, 5).join(',') + '|' + (lens || 'own'));
  L.lasting = memo(L.lasting, (t, lens) => (t || []).slice(0, 5).join(',') + '|' + (lens || 'own'));
  L.gamePlan = memo(L.gamePlan, (t, lens) => (t || []).slice(0, 5).join(',') + '|' + (lens || 'own'));
  L.teamStrength = memo(L.teamStrength, (t, o) => tkey(t) + '|' + ((o || {}).floorPct) + '|' + JSON.stringify((o || {}).src || {}) + '|' + !!(L.ROSTER && L.ROSTER.on));
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.L = L;
})(typeof window !== 'undefined' ? window : globalThis);
