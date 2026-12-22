// handleLabel REAL do Evolution com o mapa de LID e o montador de patch REAIS do Baileys. Sem WhatsApp.
const assert = require('assert/strict')
const R = process.env.RAIZ || '/evolution'
;(async () => {
  const b = await import(R + '/node_modules/baileys/lib/index.js')
  const { LIDMappingStore } = await import(R + '/node_modules/baileys/lib/Signal/lid-mapping.js')
  const { BaileysStartupService } = require(R + '/dist/api/integrations/channel/whatsapp/whatsapp.baileys.service.js')
  const quiet = { trace() {}, debug() {}, info() {}, warn() {}, error() {} }
  const PN = '5511900000001@s.whatsapp.net', LID = '100000000000001@lid', SEM = '5511900000002@s.whatsapp.net', GRUPO = '120363000000000001@g.us'
  const NOVO = '5511900000003@s.whatsapp.net', NOVOLID = '100000000000003@lid'
  const mem = {}
  const keys = {
    get: async (t, ids) => Object.fromEntries(ids.map(i => [i, mem[i]]).filter(([, v]) => v)),
    set: async d => { Object.assign(mem, d['lid-mapping']) },
    transaction: async f => f(),
  }
  const lidMapping = new LIDMappingStore(keys, quiet, async pns => pns.filter(p => p === NOVO).map(pn => ({ pn, lid: NOVOLID })))
  await lidMapping.storeLIDPNMappings([{ pn: PN, lid: LID }])
  const sent = [], db = []
  const s = Object.create(BaileysStartupService.prototype)
  const def = (k, value) => Object.defineProperty(s, k, { value, configurable: true, writable: true })
  def('logger', quiet); def('instanceId', 'teste')
  def('whatsappNumber', async ({ numbers }) => [{ jid: numbers[0], exists: true }])
  def('addLabel', async (l, i, jid) => db.push(['add', l, jid])); def('removeLabel', async (l, i, jid) => db.push(['remove', l, jid]))
  const mod = name => async (jid, labelId) => { sent.push(b.chatModificationToAppPatch({ [name]: { labelId } }, jid)) }
  def('client', { signalRepository: { lidMapping }, addChatLabel: mod('addChatLabel'), removeChatLabel: mod('removeChatLabel') })
  let n = 0
  const check = async (nome, number, action, esperado) => {
    const r = await s.handleLabel({ number, labelId: '4', action })
    const p = sent.at(-1)
    assert.deepEqual(p.index, ['label_jid', '4', esperado]); assert.equal(p.syncAction.labelAssociationAction.labeled, action === 'add')
    assert.deepEqual(db.at(-1), [action, '4', esperado]); assert.equal(r.chatJid, esperado); assert.equal(r.numberJid, number); assert.equal(r[action], true)
    console.log(`ok ${++n} - ${nome}`)
  }
  await check('por a etiqueta pelo telefone sai pelo LID', PN, 'add', LID)
  await check('tirar a etiqueta pelo telefone sai pelo LID', PN, 'remove', LID)
  await check('numero sem LID guardado: pergunta ao WhatsApp e sai pelo LID', NOVO, 'add', NOVOLID)
  await check('LID informado continua igual', LID, 'add', LID)
  await check('grupo continua igual', GRUPO, 'add', GRUPO)
  await check('numero sem LID nenhum: sai pelo telefone', SEM, 'add', SEM)
  process.exit(0)
})().catch(e => { console.error('FALHOU:', e.message); process.exit(1) })
