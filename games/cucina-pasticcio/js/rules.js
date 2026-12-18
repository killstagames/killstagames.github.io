// Rules of Cucina Pasticcio, with no screen and no sound: the page (game.js) and the tests
// (scripts/test-cucina.js) both use this file. Every function that changes a game returns the list
// of things that just happened ("events"), so the page knows what to show and which sound to play.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CucinaRules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const INGREDIENTS = {
    dough: { it: 'Impasto', en: 'Dough' },
    tomato: { it: 'Pomodoro', en: 'Tomato' },
    cheese: { it: 'Formaggio', en: 'Cheese' },
    bread: { it: 'Pane', en: 'Bread' },
    lettuce: { it: 'Insalata', en: 'Lettuce' },
    milk: { it: 'Latte', en: 'Milk' },
    banana: { it: 'Banana', en: 'Banana' },
    strawberry: { it: 'Fragola', en: 'Strawberry' },
    meat: { it: 'Carne', en: 'Meat' },
    egg: { it: 'Uovo', en: 'Egg' },
    mushroom: { it: 'Fungo', en: 'Mushroom' },
    chocolate: { it: 'Cioccolato', en: 'Chocolate' },
    carrot: { it: 'Carota', en: 'Carrot' },
    // Joke ingredients: never part of a recipe.
    sock: { it: 'Calzino', en: 'Sock', joke: true },
    soap: { it: 'Sapone', en: 'Soap', joke: true },
    shoe: { it: 'Scarpa', en: 'Shoe', joke: true },
  };

  // In the order they are unlocked: day 1 has the first recipe, day 2 the first two, and so on.
  const RECIPES = [
    { id: 'pizza', it: 'Pizza', en: 'Pizza', steps: ['dough', 'tomato', 'cheese'] },
    { id: 'sandwich', it: 'Panino', en: 'Sandwich', steps: ['bread', 'cheese', 'lettuce'] },
    { id: 'smoothie', it: 'Frullato', en: 'Smoothie', steps: ['milk', 'banana', 'strawberry'] },
    { id: 'burger', it: 'Hamburger', en: 'Burger', steps: ['bread', 'meat', 'cheese', 'lettuce'] },
    { id: 'omelette', it: 'Frittata', en: 'Omelette', steps: ['egg', 'cheese', 'mushroom'] },
    { id: 'cake', it: 'Torta', en: 'Cake', steps: ['egg', 'milk', 'chocolate', 'strawberry'] },
    { id: 'salad', it: 'Insalatona', en: 'Big salad', steps: ['lettuce', 'tomato', 'carrot'] },
    { id: 'taco', it: 'Taco', en: 'Taco', steps: ['dough', 'meat', 'lettuce', 'tomato', 'cheese'] },
    { id: 'icecream', it: 'Gelato', en: 'Ice cream', steps: ['milk', 'chocolate', 'strawberry', 'banana'] },
    { id: 'soup', it: 'Minestrone', en: 'Veggie soup', steps: ['carrot', 'mushroom', 'tomato', 'lettuce', 'cheese'] },
  ];

  const CUSTOMERS = ['frog', 'pig', 'octo', 'dino', 'penguin', 'unicorn', 'robot', 'alien', 'bear', 'fox', 'monkey', 'chick'];
  const JOKES = ['sock', 'soap', 'shoe'];

  const DAYS = RECIPES.length;
  const DAY_SECONDS = 90;
  const MAX_STRIKES = 3;
  const ACTIVE_RECIPES = 4; // a day uses its newest recipes only, so the shelf stays small
  const WRONG_PENALTY = 3; // seconds of patience lost for a wrong ingredient
  const MAX_COMBO = 10;

  // What a day looks like. day: 1..DAYS.
  function dayPlan(day) {
    const d = Math.min(Math.max(1, Math.floor(day)), DAYS);
    const recipes = RECIPES.slice(Math.max(0, d - ACTIVE_RECIPES), d);
    const jokes = JOKES.slice(0, d < 5 ? 1 : d < 9 ? 2 : 3);
    const used = new Set();
    recipes.forEach((r) => r.steps.forEach((s) => used.add(s)));
    // Shelf in the fixed order of INGREDIENTS, so each ingredient keeps its place from day to day.
    const shelf = Object.keys(INGREDIENTS).filter((id) => used.has(id) || jokes.includes(id));
    const bonus = Math.floor(d / 3);
    return {
      day: d,
      recipes,
      shelf,
      maxOrders: d < 3 ? 1 : d < 6 ? 2 : 3,
      patienceFactor: 1 - (d - 1) * 0.04, // customers wait a little less every day
      spawnDelay: d < 3 ? 1.5 : d < 6 ? 4 : 3, // seconds between one customer and the next
      stars: [0, 6 + bonus, 9 + bonus], // dishes to serve for 1, 2 and 3 stars
    };
  }

  // rng: a function returning a number from 0 (included) to 1 (excluded); Math.random when missing.
  function createGame(day, rng) {
    const plan = dayPlan(day);
    return {
      plan,
      rng: rng || Math.random,
      timeLeft: DAY_SECONDS,
      score: 0,
      served: 0,
      strikes: 0,
      combo: 0,
      orders: [],
      selected: null, // id of the order the next ingredient goes to
      nextSpawn: 0.6,
      nextId: 1,
      over: null, // null while playing, then 'time' (day finished) or 'strikes' (too many angry customers)
    };
  }

  const pick = (state, list) => list[Math.floor(state.rng() * list.length)];
  const findOrder = (state, id) => state.orders.find((o) => o.id === id) || null;

  function spawn(state) {
    const busy = state.orders.map((o) => o.customer);
    const free = CUSTOMERS.filter((c) => !busy.includes(c));
    const recipe = pick(state, state.plan.recipes);
    // Catching a flying ingredient and carrying it takes a couple of seconds: customers wait accordingly.
    const patience = (14 + 4 * recipe.steps.length) * state.plan.patienceFactor;
    const order = { id: state.nextId++, customer: pick(state, free), recipe, done: 0, patience, maxPatience: patience };
    state.orders.push(order);
    if (state.selected === null) state.selected = order.id;
    return order;
  }

  // After an order goes away, the next ingredient goes to the customer who has waited the longest.
  function reselect(state) {
    let worst = null;
    state.orders.forEach((o) => { if (!worst || o.patience < worst.patience) worst = o; });
    state.selected = worst ? worst.id : null;
  }

  function removeOrder(state, order) {
    state.orders = state.orders.filter((o) => o !== order);
    if (state.selected === order.id) reselect(state);
  }

  // Moves time forward by dt seconds.
  function tick(state, dt) {
    const events = [];
    if (state.over || !(dt > 0)) return events;

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = 'time';
      events.push({ type: 'over', reason: 'time' });
      return events;
    }

    state.orders.slice().forEach((order) => {
      order.patience -= dt;
      if (order.patience > 0) return;
      removeOrder(state, order);
      state.strikes += 1;
      state.combo = 0;
      events.push({ type: 'left', order });
    });
    if (state.strikes >= MAX_STRIKES) {
      state.over = 'strikes';
      events.push({ type: 'over', reason: 'strikes' });
      return events;
    }

    if (state.orders.length < state.plan.maxOrders) {
      state.nextSpawn -= dt;
      if (state.nextSpawn <= 0) {
        events.push({ type: 'spawn', order: spawn(state) });
        state.nextSpawn = state.plan.spawnDelay;
      }
    }
    return events;
  }

  // The player chooses which customer to cook for.
  function select(state, orderId) {
    if (state.over || !findOrder(state, orderId)) return false;
    state.selected = orderId;
    return true;
  }

  // The player taps an ingredient: it goes on the plate of the selected customer.
  function tap(state, ingredientId) {
    const events = [];
    if (state.over || !INGREDIENTS[ingredientId]) return events;
    const order = findOrder(state, state.selected);
    if (!order) return events;

    if (order.recipe.steps[order.done] !== ingredientId) {
      order.patience = Math.max(0.5, order.patience - WRONG_PENALTY);
      state.combo = 0;
      events.push({ type: 'bad', order, ingredient: ingredientId, joke: !!INGREDIENTS[ingredientId].joke });
      return events;
    }

    order.done += 1;
    events.push({ type: 'good', order, ingredient: ingredientId });
    if (order.done < order.recipe.steps.length) return events;

    const steps = order.recipe.steps.length;
    const speedBonus = Math.round(10 * (order.patience / order.maxPatience));
    const points = 10 * steps + speedBonus + 2 * state.combo;
    state.score += points;
    state.served += 1;
    state.combo = Math.min(MAX_COMBO, state.combo + 1);
    removeOrder(state, order);
    if (state.nextSpawn > 1) state.nextSpawn = 1; // a free seat fills quickly
    events.push({ type: 'served', order, points });
    return events;
  }

  // Stars earned by a finished game: 0 when the day ended early with three angry customers.
  function starsFor(state) {
    if (state.over !== 'time') return 0;
    const [, two, three] = state.plan.stars;
    return state.served >= three ? 3 : state.served >= two ? 2 : 1;
  }

  return { INGREDIENTS, RECIPES, CUSTOMERS, DAYS, DAY_SECONDS, MAX_STRIKES, WRONG_PENALTY, dayPlan, createGame, tick, select, tap, starsFor };
});
