import test from 'node:test'
import assert from 'node:assert'
import { createUser } from '../src/domain/User.js'

const familyNote = { id_personne_accompagnee: 1, visibilite: 'Famille' }
const privateNote = { id_personne_accompagnee: 1, visibilite: 'Professionnel' }

test('professional can manage an assigned person only', () => {
    const user = createUser('Professionnel', [1])
    assert.strictEqual(user.canManage(1), true)
    assert.strictEqual(user.canManage('1'), true)
    assert.strictEqual(user.canManage(2), false)
})

test('family can read only family notes of their relative', () => {
    const user = createUser('Famille', [1])
    assert.strictEqual(user.canRead(familyNote), true)
    assert.strictEqual(user.canRead(privateNote), false)
    assert.strictEqual(createUser('Famille', [2]).canRead(familyNote), false)
})

test('family cannot create, update or delete', () => {
    assert.strictEqual(createUser('Famille', [1]).canManage(1), false)
})

test('admin can manage everyone', () => {
    assert.strictEqual(createUser('Administrateur', []).canManage(5), true)
})

test('unknown role has no access', () => {
    const user = createUser('Unknown', [1])
    assert.strictEqual(user.canRead(familyNote), false)
    assert.strictEqual(user.canManage(1), false)
})