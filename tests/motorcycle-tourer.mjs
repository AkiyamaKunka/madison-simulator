// node tests/motorcycle-tourer.mjs
// What makes the touring motorcycle recognisable, beside what motorcycle.mjs asks of
// every motorcycle. It still borrows its shapes, so there is nothing of its own to check yet.
import assert from 'node:assert/strict';
import {bikeOf} from '../src/motorcycle-garage.js';

assert.equal(bikeOf('tourer').id,'tourer');
console.log('The touring motorcycle: still a stand-in')
