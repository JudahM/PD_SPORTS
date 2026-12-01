# Produtos — versão básica

Abra `Index.html` pelo Live Server. É necessário acesso à internet para consultar a MockAPI.

## Ordem de leitura

1. `produtos-api.js`: cinco funções com `fetch`. `async/await` espera a resposta; `resposta.json()` transforma o JSON em dados do JavaScript.
2. `imagens-produtos.js`: liga os IDs de 1 a 20 às imagens locais. Só substitui os valores fictícios como `imagem 1`; uma imagem real cadastrada na API continua sendo usada.
3. `exibir-produtos.js`: consulta a API, copia o `<template>` do HTML e preenche nome, preço e imagem. Os scripts usam `defer` para executar nessa ordem depois da leitura do HTML.

A Home mostra até 20 destaques. Como o JSON anexado tem todos os destaques como `false`, ela mostra até 20 produtos comuns com o título “Produtos”. O Catálogo mostra até 20 produtos. Os dados são da API; não há cópia local do catálogo ou localStorage.

Nesta etapa usamos apenas o recurso `Produtos`, do endereço indicado no PDF. Não há tratamento de erros, filtros de modalidade, integração do formulário administrativo, carrinho ou detalhes dinâmicos. Os botões e links desses recursos continuam como no protótipo. Os nomes genéricos (`nome 1`, `modalidade 1` etc.) são mantidos, pois vêm do cadastro de teste.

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


## Integração final (Develop, após PR #21)

Abra `Index.html` pelo Live Server na raiz. O MockAPI continua sendo a única fonte de produtos; o carrinho usa `pd_sports_carrinho`. As pastas seguem os nomes registrados no Git: `assets/Imagens`, `assets/icones`, `styles`. Não mantenha duplicatas em maiúsculas.

O catálogo possui filtros de modalidade e preço, pesquisa e contador. A área ADM aceita uma URL ou caminho de imagem, com prévia e rascunho local, mas não realiza upload. O botão Atualizar lista permite recuperar falhas. A Home e o catálogo animam os cards ao rolar, respeitando movimento reduzido.

Teste manual: Home → catálogo → detalhes → adicionar → carrinho → alterar quantidade/remover/recarregar. Na ADM, crie, edite e exclua apenas um produto de teste. Não há baixa de estoque, frete, pagamento ou autenticação. Não exponha dados reais: o CRUD está aberto.
