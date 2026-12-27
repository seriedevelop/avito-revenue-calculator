import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRevenue } from '../src/calculator.js';

test('500 ₽, discount 100 ₽, commission 7%', () => {
  const result = calculateRevenue(500, 100, 7);
  assert.equal(result.fee, 35);
  assert.equal(result.deductions, 135);
  assert.equal(result.net, 365);
  assert.equal(result.withoutDiscount, 465);
  assert.equal(result.retainedPercent, 73);
});

test('default values match the original application', () => {
  assert.equal(calculateRevenue(555, 30, 7).net, 486.15);
});

test('disabled delivery discount', () => {
  assert.equal(calculateRevenue(500, 0, 7).net, 465);
});

test('zero commission', () => {
  assert.equal(calculateRevenue(500, 100, 0).net, 400);
});

test('zero price has no retained percentage', () => {
  const result = calculateRevenue(0, 0, 7);
  assert.equal(result.net, 0);
  assert.equal(result.retainedPercent, null);
});

test('fractional commission rounds to kopecks', () => {
  const result = calculateRevenue(199.99, 30, 7.5);
  assert.equal(result.fee, 15);
  assert.equal(result.net, 154.99);
});

test('half kopeck rounds up', () => {
  assert.equal(calculateRevenue(0.1, 0, 5).fee, 0.01);
});

test('deductions exceed price', () => {
  assert.equal(calculateRevenue(100, 350, 7).net, -257);
});

test('invalid inputs are clamped', () => {
  assert.equal(calculateRevenue(-100, -30, -7).net, 0);
  assert.equal(calculateRevenue(NaN, NaN, NaN).net, 0);
  assert.equal(calculateRevenue(500, 999, 150).net, -999);
  assert.equal(calculateRevenue(500, 2_000_000_000, 0).discount, 1_000_000_000);
});

test('largest supported price', () => {
  assert.equal(calculateRevenue(1_000_000_000, 350, 100).net, -350);
});

test('custom delivery discount above 350 ₽', () => {
  const result = calculateRevenue(2000, 750, 7);
  assert.equal(result.discount, 750);
  assert.equal(result.net, 1110);
});

test('fractional custom delivery discount', () => {
  const result = calculateRevenue(1000, 425.55, 7);
  assert.equal(result.discount, 425.55);
  assert.equal(result.net, 504.45);
});

test('custom delivery discount below slider range', () => {
  assert.equal(calculateRevenue(500, 15, 7).net, 450);
});
