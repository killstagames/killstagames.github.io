// Tests for the rules of Cucina Pasticcio. Run: node --test scripts/test-cucina.js
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../games/cucina-pasticcio/js/rules.js');

// Always the same "random" numbers, so every run plays the same game.
function fixedRng(seed) {
  let s = seed || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// A game with its first customer already at the counter.
function started(day) {
  const game = R.createGame(day, fixedRng(7));
  R.tick(game, 1);
  assert.equal(game.orders.length, 1);
  return game;
}

const cook = (game, order) => order.recipe.steps.slice(order.done).flatMap((step) => R.tap(game, step));
const wrongFor = (game, order) => game.plan.shelf.find((id) => id !== order.recipe.steps[order.done]);

test('every recipe uses known, non-joke ingredients', () => {
  R.RECIPES.forEach((recipe) => recipe.steps.forEach((step) => {
    assert.ok(R.INGREDIENTS[step], `${recipe.id}: unknown ingredient ${step}`);
    assert.ok(!R.INGREDIENTS[step].joke, `${recipe.id}: joke ingredient ${step}`);
  }));
});

test('every day has all the ingredients of its recipes on the shelf, plus a joke', () => {
  for (let day = 1; day <= R.DAYS; day++) {
    const plan = R.dayPlan(day);
    plan.recipes.forEach((recipe) => recipe.steps.forEach((step) => assert.ok(plan.shelf.includes(step), `day ${day}: ${step} missing`)));
    assert.ok(plan.shelf.some((id) => R.INGREDIENTS[id].joke), `day ${day}: no joke ingredient`);
    assert.ok(plan.shelf.length <= 16, `day ${day}: shelf too long`);
    assert.ok(plan.recipes.includes(R.RECIPES[day - 1]), `day ${day}: its new recipe is missing`);
  }
});

test('days get harder: more customers at once, less patience', () => {
  assert.equal(R.dayPlan(1).maxOrders, 1);
  assert.equal(R.dayPlan(3).maxOrders, 2);
  assert.equal(R.dayPlan(R.DAYS).maxOrders, 3);
  assert.ok(R.dayPlan(R.DAYS).patienceFactor < R.dayPlan(1).patienceFactor);
  assert.ok(R.dayPlan(R.DAYS).patienceFactor > 0.5);
});

test('a day out of range is brought back in range', () => {
  assert.equal(R.dayPlan(0).day, 1);
  assert.equal(R.dayPlan(99).day, R.DAYS);
});

test('the first customer arrives and is selected', () => {
  const game = started(1);
  assert.equal(game.selected, game.orders[0].id);
});

test('the right ingredients in order serve the dish and give points', () => {
  const game = started(1);
  const events = cook(game, game.orders[0]);
  assert.deepEqual(events.map((e) => e.type), ['good', 'good', 'good', 'served']);
  assert.equal(game.served, 1);
  assert.equal(game.orders.length, 0);
  assert.equal(game.selected, null);
  assert.ok(game.score >= 30 && game.score <= 40, `score ${game.score}`);
});

test('a wrong ingredient costs patience but keeps the plate', () => {
  const game = started(1);
  const order = game.orders[0];
  R.tap(game, order.recipe.steps[0]);
  const before = order.patience;
  const events = R.tap(game, wrongFor(game, order));
  assert.equal(events[0].type, 'bad');
  assert.equal(order.done, 1);
  assert.equal(order.patience, before - R.WRONG_PENALTY);
  assert.equal(game.strikes, 0);
});

test('a joke ingredient is reported as a joke', () => {
  const game = started(1);
  const joke = game.plan.shelf.find((id) => R.INGREDIENTS[id].joke);
  assert.equal(R.tap(game, joke)[0].joke, true);
});

test('wrong ingredients alone never make a customer leave', () => {
  const game = started(1);
  const order = game.orders[0];
  for (let i = 0; i < 50; i++) R.tap(game, wrongFor(game, order));
  assert.ok(order.patience > 0);
  assert.equal(game.strikes, 0);
});

test('a customer who waits too long leaves angry', () => {
  const game = started(1);
  const order = game.orders[0];
  const events = R.tick(game, order.maxPatience + 0.1);
  assert.ok(events.some((e) => e.type === 'left' && e.order === order));
  assert.equal(game.strikes, 1);
  assert.ok(!game.orders.includes(order));
});

test('three angry customers end the day with no stars', () => {
  const game = R.createGame(1, fixedRng(3));
  for (let i = 0; i < 3000 && !game.over; i++) R.tick(game, 0.1);
  assert.equal(game.over, 'strikes');
  assert.equal(game.strikes, R.MAX_STRIKES);
  assert.equal(R.starsFor(game), 0);
  assert.deepEqual(R.tap(game, 'dough'), []);
  assert.deepEqual(R.tick(game, 1), []);
});

test('a good cook finishes the day and earns three stars', () => {
  const game = R.createGame(1, fixedRng(11));
  for (let i = 0; i < 3000 && !game.over; i++) {
    R.tick(game, 0.1);
    if (game.orders.length && i % 15 === 0) cook(game, game.orders[0]);
  }
  assert.equal(game.over, 'time');
  assert.equal(game.strikes, 0);
  assert.equal(R.starsFor(game), 3);
});

test('never more customers than the day allows, each a different one', () => {
  const game = R.createGame(R.DAYS, fixedRng(5));
  for (let i = 0; i < 400 && !game.over; i++) {
    R.tick(game, 0.1);
    assert.ok(game.orders.length <= game.plan.maxOrders);
    assert.equal(new Set(game.orders.map((o) => o.customer)).size, game.orders.length);
    if (game.orders.length === game.plan.maxOrders) cook(game, game.orders[0]);
  }
});

test('the player can choose which customer to cook for', () => {
  const game = R.createGame(3, fixedRng(9));
  for (let i = 0; i < 100 && game.orders.length < 2; i++) R.tick(game, 0.1);
  assert.equal(game.orders.length, 2);
  const second = game.orders[1];
  assert.equal(R.select(game, second.id), true);
  R.tap(game, second.recipe.steps[0]);
  assert.equal(second.done, 1);
  assert.equal(game.orders[0].done, 0);
  assert.equal(R.select(game, 999), false);
});

test('after serving, the most impatient customer is selected', () => {
  const game = R.createGame(3, fixedRng(9));
  for (let i = 0; i < 100 && game.orders.length < 2; i++) R.tick(game, 0.1);
  const [first, second] = game.orders;
  R.select(game, second.id);
  cook(game, second);
  assert.equal(game.selected, first.id);
});

test('serving dishes in a row gives a growing bonus', () => {
  const game = R.createGame(1, fixedRng(2));
  const points = [];
  for (let i = 0; i < 600 && points.length < 3; i++) {
    R.tick(game, 0.1);
    if (game.orders.length) points.push(cook(game, game.orders[0]).pop().points);
  }
  assert.ok(points[1] > points[0] - 1 && points[2] > points[1] - 1, points.join(','));
  assert.equal(game.combo, 3);
});
