// node tests/motorcycle-racer.mjs
// What makes the white sport motorcycle recognisable, beside what motorcycle.mjs asks of
// every motorcycle. It still borrows its shapes, so there is nothing of its own to check yet.
import assert from 'node:assert/strict';
import {bikeOf} from '../src/motorcycle-garage.js';

assert.equal(bikeOf('racer').id,'racer');
console.log('The white sport motorcycle: still a stand-in')
