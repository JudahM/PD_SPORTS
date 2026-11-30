const URL_PRODUTOS = "https://6afc437f892984c4494b42d8.mockapi.io/Pd-Sports/Produtos";

async function listarProdutos() {
  const resposta = await fetch(URL_PRODUTOS);
  const produtos = await resposta.json();
  return produtos;
}

async function buscarProduto(id) {
  const resposta = await fetch(URL_PRODUTOS + "/" + id);
  const produto = await resposta.json();
  return produto;
}

async function criarProduto(produto) {
  const resposta = await fetch(URL_PRODUTOS, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto)
  });
  const produtoCriado = await resposta.json();
  return produtoCriado;
}

async function editarProduto(id, produto) {
  const resposta = await fetch(URL_PRODUTOS + "/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto)
  });
  const produtoEditado = await resposta.json();
  return produtoEditado;
}

async function excluirProduto(id) {
  await fetch(URL_PRODUTOS + "/" + id, {
    method: "DELETE"
  });
}
