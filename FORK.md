# O que este fork muda

Fork da [Evolution API](https://github.com/evolution-foundation/evolution-api) (Apache 2.0 com condições adicionais, ver `LICENSE`). A branch `etiquetas-2.3.8` parte da tag oficial `2.3.8` e faz a etiqueta do WhatsApp funcionar pela API.

| Mudança | Origem |
|---|---|
| A chave de sincronização volta do banco como bytes (`fromObject` no lugar de `create`), nos 3 stores | [PR 2685](https://github.com/evolution-foundation/evolution-api/pull/2685), ainda aberto |
| Baileys 7.0.0-rc.9 → 7.3.0, que guarda as duas chaves quando o WhatsApp repete o id | [Baileys 3227](https://github.com/WhiskeySockets/Baileys/pull/3227) |
| `listIds` nos stores, `getMessage` e código de pareamento adaptados ao Baileys novo | [PR 2859](https://github.com/evolution-foundation/evolution-api/pull/2859) |
| Patch do ack de `<status>` removido: o Baileys 7.3.0 já faz | |
| `handleLabel` manda a etiqueta pelo LID da conversa, e não pelo telefone. A resposta traz o `chatJid` usado | [Baileys 2418](https://github.com/WhiskeySockets/Baileys/issues/2418) |

Sem migração de banco em relação à 2.3.7 e à 2.3.8.

## Imagem

`ghcr.io/arthur7114/evolution-api:2.3.8-etiquetas.2` (linux/amd64)

Um push na branch constrói, testa (`test/etiquetas.cjs` e `test/etiqueta-lid.cjs`, sem WhatsApp) e publica. Para uma versão nova, suba `VERSAO` em `.github/workflows/publicar-etiquetas.yml`. Não existe `latest` neste fork.

## Quando largar o fork

Quando o PR 2685 entrar numa versão oficial com Baileys 7.3.0 ou mais novo. A linha 2.4 exige ativar licença e migra o banco.
