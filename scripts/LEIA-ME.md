# Produtos — versão básica

Abra `Index.html` pelo Live Server. É necessário acesso à internet para consultar a MockAPI.

## Ordem de leitura

1. `produtos-api.js`: cinco funções com `fetch`. `async/await` espera a resposta; `resposta.json()` transforma o JSON em dados do JavaScript.
2. `imagens-produtos.js`: liga os IDs de 1 a 20 às imagens locais. Só substitui os valores fictícios como `imagem 1`; uma imagem real cadastrada na API continua sendo usada.
3. `exibir-produtos.js`: consulta a API, copia o `<template>` do HTML e preenche nome, preço e imagem. Os scripts usam `defer` para executar nessa ordem depois da leitura do HTML.

A Home mostra até 20 destaques. Como o JSON anexado tem todos os destaques como `false`, ela mostra até 20 produtos comuns com o título “Produtos”. O Catálogo mostra até 20 produtos. Os dados são da API; não há cópia local do catálogo ou localStorage.

Nesta etapa usamos apenas o recurso `Produtos`, do endereço indicado no PDF. O painel administrativo está integrado, com validações e tratamento de falhas. Filtros de modalidade na loja, carrinho e detalhes dinâmicos continuam fora desta etapa. Os botões e links desses recursos continuam como no protótipo. Os nomes genéricos (`nome 1`, `modalidade 1` etc.) são mantidos, pois vêm do cadastro de teste.

## Usar o CRUD

As funções ficam disponíveis no console do navegador ao abrir a Home ou o Catálogo:

```js
await listarProdutos();
await buscarProduto("1");
```

Exemplo de criação conforme os campos do PDF (executar isto cria um registro real na API):

```js
const novoProduto = {
  createdAt: new Date().toISOString(),
  nome: "Bola de Futebol",
  descricao: "Bola para treinos de futebol de campo.",
  preco: 89.90,
  modalidade: "Futebol",
  categoria: "Bolas",
  imagem: "assets/Imagens/Futebol/bola-de-futebol-profissional.jpg",
  estoque: 25,
  destaque: true
};

const criado = await criarProduto(novoProduto);
await editarProduto(criado.id, { preco: 99.90 });
await excluirProduto(criado.id);
```

Não envie `id` ao criar: a MockAPI gera esse campo. `preco` e `estoque` são números; `destaque` é um booleano. Para atualizar os cards após uma alteração, recarregue a página ou execute `await carregarProdutos()`.

Nenhuma operação de criação, edição ou exclusão é executada automaticamente ao abrir as páginas. A carga dos 135 produtos e o segundo recurso ficaram para outra etapa.


## Painel administrativo

Abra Paginas/area-adm.html pelo Live Server. A lista carrega todos os produtos do recurso Produtos. É possível buscar por nome/ID, filtrar por categoria, cadastrar, editar e excluir (com confirmação). Estoque baixo significa até 5 unidades, incluindo zero.

Nome e descrição não podem conter apenas espaços; preço aceita zero ou valor positivo com até duas casas; estoque precisa ser inteiro e não negativo. Categoria, modalidade, destaque e imagem são obrigatórios. O preço e o estoque são enviados como números, e destaque como booleano. Cancelar limpa os campos, sem escrever na API. Durante uma gravação, os controles ficam bloqueados para evitar duplo envio. Falhas preservam os campos e os itens da lista.

O campo de imagem aceita sugestões locais ou URL HTTP(S). A API armazena apenas a string do endereço: não faz upload de arquivos. O botão de rascunho foi retirado porque o esquema não possui esse estado. Edição preserva createdAt; criação gera a data e deixa o id para a API.

Em falhas de rede ou timeout, atualize a lista antes de repetir uma gravação: o servidor pode ter recebido a primeira solicitação. Erros HTTP, resposta JSON inválida e lista vazia também são tratados. Home e Catálogo possuem mensagem e botão para tentar novamente.

Os testes usam respostas simuladas; não criam nem excluem registros reais. Execute com node --test tests/admin-produtos.test.cjs (Node 20+).
