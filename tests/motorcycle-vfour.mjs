// node tests/motorcycle-vfour.mjs
// What makes the red sport motorcycle recognisable, beside what motorcycle.mjs asks of
// every motorcycle. It still borrows its shapes, so there is nothing of its own to check yet.
import assert from 'node:assert/strict';
import {bikeOf} from '../src/motorcycle-garage.js';

assert.equal(bikeOf('vfour').id,'vfour');
console.log('The red sport motorcycle: still a stand-in')
