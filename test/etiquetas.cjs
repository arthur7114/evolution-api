// Roda dentro do container: provider REAL do Evolution + Redis real + Baileys da imagem. Sem WhatsApp.
const { randomBytes, randomUUID } = require('crypto')
const assert = require('assert/strict')
;(async () => {
  const b = await import('/evolution/node_modules/baileys/lib/index.js')
  const app = await import('/evolution/node_modules/baileys/lib/Utils/app-state.js')
  const { CacheEngine } = require('/evolution/dist/cache/cacheengine.js')
  const { CacheService } = require('/evolution/dist/api/services/cache.service.js')
  const { configService } = require('/evolution/dist/config/env.config.js')
  const useStore = require('/evolution/dist/utils/use-multi-file-auth-state-prisma.js').default
  const cache = new CacheService(new CacheEngine(configService, 'teste').getEngine())
  await new Promise(r => setTimeout(r, 1500))
  const { proto, encodeSyncdPatch, newLTHashState } = b
  const K = proto.Message.AppStateSyncKeyData
  const mk = () => K.decode(K.encode({ keyData: randomBytes(32), timestamp: 1 }).finish())
  const session = randomUUID(), id = randomBytes(6).toString('base64')
  const { state } = await useStore(session, cache)
  const old = mk(), cur = mk()
  const get = ids => useStore(session, cache).then(s => s.state.keys.get('app-state-sync-key', ids)) // leitura fria, sem cache em memoria
  let n = 0; const ok = m => console.log(`ok ${++n} - ${m}`)
  await state.keys.set({ 'app-state-sync-key': { [id]: old } })
  let k = (await get([id]))[id]
  assert.ok(k.keyData instanceof Uint8Array, 'keyData veio como ' + typeof k.keyData); assert.deepEqual(Buffer.from(k.keyData), Buffer.from(old.keyData)); ok('chave volta do Redis como 32 bytes')
  const patch = async (key, labeled) => ({ ...(await encodeSyncdPatch({ type: 'regular', index: ['label_jid', '16', 'x@s.whatsapp.net'], syncAction: { labelAssociationAction: { labeled } }, apiVersion: 3, operation: 0 }, id, newLTHashState(), async () => key)).patch, version: { version: 1 } })
  const read = (p, getKeys) => app.applyAppStatePage('regular', { patches: [p] }, newLTHashState(), getKeys, {}, undefined, { patch: true, snapshot: true }).then(r => Object.values(r.mutations)[0].syncAction.value.labelAssociationAction.labeled)
  assert.equal(await read(await patch(old, true), get), true); ok('etiqueta feita no celular chega na API')
  assert.equal(await read(await patch(k, true), async () => ({ [id]: old })), true); ok('etiqueta feita na API e lida pelo celular (adicionar)')
  assert.equal(await read(await patch(k, false), async () => ({ [id]: old })), false); ok('etiqueta feita na API e lida pelo celular (remover)')
  if (app.storeAppStateSyncKey) {
    assert.equal(await app.storeAppStateSyncKey((await useStore(session, cache)).state.keys, id, cur), true)
    assert.equal(await read(await patch(cur, true), get), true); assert.equal(await read(await patch(old, true), get), true); ok('duas chaves com o mesmo id: as duas continuam lendo')
    assert.deepEqual((await Array.fromAsync((await useStore(session, cache)).state.keys.listIds('app-state-sync-key'))).sort(), [id, id + '.1'].sort()); ok('listIds lista as duas')
  } else console.log('-- esta imagem nao guarda chave repetida')
  await cache.delete(session); process.exit(0)
})().catch(e => { console.error('FALHOU:', e.message); process.exit(1) })
