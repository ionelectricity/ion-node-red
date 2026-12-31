'use strict';
// The iON Circuits nodes need @ionelectricity/lan 0.3 or newer, which names channels and groups by id.
// With an older package they refuse to load, and say why, rather than fail later on a group number.

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');

test('the iON Circuits nodes refuse to load with @ionelectricity/lan 0.2', () => {
    const lanPath = require.resolve('@ionelectricity/lan');
    const nodePath = path.join(__dirname, '..', 'nodes', 'ion-circuits.js');
    const real = require.cache[lanPath];
    // What 0.2 exported: the same, without the Channel and Group ids.
    const { Channel, Group, ...older } = require('@ionelectricity/lan');
    assert.ok(Channel && Group, 'the installed package is 0.3 or newer');
    try {
        require.cache[lanPath] = { id: lanPath, filename: lanPath, loaded: true, exports: { ...older, version: '0.2.0' } };
        delete require.cache[nodePath];
        const registered = [];
        const register = require(nodePath);
        assert.throws(
            () => register({ nodes: { registerType: (type) => registered.push(type) } }),
            /^Error: The iON Circuits nodes need @ionelectricity\/lan 0\.3 or newer, which names channels and groups by id, not 0\.2\.0\.$/,
        );
        assert.deepEqual(registered, []);
    } finally {
        if (real) require.cache[lanPath] = real;
        else delete require.cache[lanPath];
        delete require.cache[nodePath];
    }
});
