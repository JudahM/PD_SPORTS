const URL_PRODUTOS = "https://6afc437f892984c4494b42d8.mockapi.io/Pd-Sports/Produtos";

// Verificações compartilhadas por todas as operações do CRUD.
async function fazerRequisicao(endereco, opcoes) {
  const controle = new AbortController();
  const limite = setTimeout(function () { controle.abort(); }, 15000);
  if (!opcoes) {
    opcoes = {};
  }
  opcoes.signal = controle.signal;
  try {
    const resposta = await fetch(endereco, opcoes);
    if (!resposta.ok) {
      if (resposta.status === 404) {
        throw new Error("Produto ou endereço da API não encontrado. Atualize a lista.");
      }
      if (resposta.status === 429) {
        throw new Error("Muitas solicitações. Aguarde um pouco e tente novamente.");
      }
      throw new Error("A API não concluiu a operação (HTTP " + resposta.status + ").");
    }
    return resposta;
  } catch (erro) {
    if (erro.name === "AbortError") {
      throw new Error("A solicitação demorou demais. Atualize a lista antes de repetir uma alteração.");
    }
    if (erro instanceof TypeError) {
      throw new Error("Não foi possível conectar à API. Confira a internet e atualize a lista antes de repetir uma alteração.");
    }
    throw erro;
  } finally {
    clearTimeout(limite);
  }
}

async function lerResposta(resposta) {
  try {
    return await resposta.json();
  } catch (erro) {
    throw new Error("A API retornou dados inválidos. Atualize a lista antes de repetir uma alteração.");
  }
}

async function listarProdutos() {
  const resposta = await fazerRequisicao(URL_PRODUTOS);
  const produtos = await lerResposta(resposta);
  if (!Array.isArray(produtos)) {
    throw new Error("A API não retornou uma lista de produtos.");
  }
  for (let i = 0; i < produtos.length; i++) {
    const produto = produtos[i];
    if (!produto || typeof produto.nome !== "string" || typeof produto.imagem !== "string" ||
        typeof produto.categoria !== "string" || typeof produto.modalidade !== "string" ||
        !Number.isFinite(produto.preco) || !Number.isFinite(produto.estoque) || !produto.id) {
      throw new Error("A API retornou um produto com campos inválidos.");
    }
  }
  return produtos;
}

async function buscarProduto(id) {
  const resposta = await fazerRequisicao(URL_PRODUTOS + "/" + encodeURIComponent(id));
  const produto = await lerResposta(resposta);
  return produto;
}

async function criarProduto(produto) {
  const resposta = await fazerRequisicao(URL_PRODUTOS, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto)
  });
  const produtoCriado = await lerResposta(resposta);
  return produtoCriado;
}

async function editarProduto(id, produto) {
  const resposta = await fazerRequisicao(URL_PRODUTOS + "/" + encodeURIComponent(id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto)
  });
  const produtoEditado = await lerResposta(resposta);
  return produtoEditado;
}

async function excluirProduto(id) {
  await fazerRequisicao(URL_PRODUTOS + "/" + encodeURIComponent(id), {
    method: "DELETE"
  });
}
