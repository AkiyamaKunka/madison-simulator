// node tests/motorcycle-cruiser.mjs
// What makes the chrome cruiser recognisable, beside what motorcycle.mjs asks of
// every motorcycle. It still borrows its shapes, so there is nothing of its own to check yet.
import assert from 'node:assert/strict';
import {bikeOf} from '../src/motorcycle-garage.js';

assert.equal(bikeOf('cruiser').id,'cruiser');
console.log('The chrome cruiser: still a stand-in')
