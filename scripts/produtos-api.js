const URL_PRODUTOS = "https://6afc437f892984c4494b42d8.mockapi.io/Pd-Sports/Produtos";

function erroApi(mensagem, requerAtualizacao = false) {
  const erro = new Error(mensagem);
  erro.requerAtualizacao = requerAtualizacao;
  return erro;
}

// O timeout inclui o recebimento do corpo, não apenas dos cabeçalhos.
async function fazerRequisicao(endereco, opcoes = {}, lerJson = true) {
  const controle = new AbortController();
  const limite = setTimeout(function () { controle.abort(); }, 15000);
  const alteracao = ["POST", "PUT", "DELETE"].includes(opcoes.method);
  try {
    const resposta = await fetch(endereco, { ...opcoes, signal: controle.signal });
    if (!resposta.ok) {
      if (resposta.status === 404) {
        throw erroApi("Produto ou endereço da API não encontrado. Atualize a lista.", alteracao);
      }
      if (resposta.status === 429) {
        throw erroApi("Muitas solicitações. Aguarde um pouco e tente novamente.");
      }
      throw erroApi("A API não concluiu a operação (HTTP " + resposta.status + ").", alteracao && resposta.status >= 500);
    }
    if (lerJson) {
      try {
        return await resposta.json();
      } catch (erro) {
        if (erro.name === "AbortError" || controle.signal.aborted || erro instanceof TypeError) throw erro;
        throw erroApi("A API retornou dados inválidos. Atualize a lista antes de repetir uma alteração.", alteracao);
      }
    }
  } catch (erro) {
    if (erro.name === "AbortError" || controle.signal.aborted) {
      throw erroApi("A solicitação demorou demais. Atualize a lista antes de repetir uma alteração.", alteracao);
    }
    if (erro instanceof TypeError) {
      throw erroApi("Não foi possível conectar à API. Confira a internet e atualize a lista antes de repetir uma alteração.", alteracao);
    }
    throw erro;
  } finally {
    clearTimeout(limite);
  }
}

// A mesma estrutura é exigida em GET, POST e PUT.
function conferirProdutoApi(produto, idEsperado, alteracao = false) {
  if (!produto || typeof produto !== "object" || Array.isArray(produto) ||
      !["string", "number"].includes(typeof produto.id) || String(produto.id).trim() === "" ||
      (typeof produto.id === "number" && !Number.isFinite(produto.id)) ||
      (idEsperado !== undefined && String(produto.id) !== String(idEsperado)) ||
      typeof produto.nome !== "string" || typeof produto.descricao !== "string" ||
      typeof produto.imagem !== "string" || typeof produto.categoria !== "string" ||
      typeof produto.modalidade !== "string" || typeof produto.destaque !== "boolean" ||
      !Number.isFinite(produto.preco) || produto.preco < 0 ||
      !Number.isSafeInteger(produto.estoque) || produto.estoque < 0) {
    throw erroApi("A API retornou um produto com campos inválidos. Atualize a lista antes de repetir uma alteração.", alteracao);
  }
  return produto;
}

async function listarProdutos() {
  const produtos = await fazerRequisicao(URL_PRODUTOS);
  if (!Array.isArray(produtos)) {
    throw erroApi("A API não retornou uma lista de produtos.");
  }
  return produtos.map(function (produto) { return conferirProdutoApi(produto); });
}

async function buscarProduto(id) {
  const produto = await fazerRequisicao(URL_PRODUTOS + "/" + encodeURIComponent(id));
  return conferirProdutoApi(produto, id);
}

async function criarProduto(produto) {
  const criado = await fazerRequisicao(URL_PRODUTOS, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto)
  });
  return conferirProdutoApi(criado, undefined, true);
}

async function editarProduto(id, produto) {
  const editado = await fazerRequisicao(URL_PRODUTOS + "/" + encodeURIComponent(id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto)
  });
  return conferirProdutoApi(editado, id, true);
}

async function excluirProduto(id) {
  await fazerRequisicao(URL_PRODUTOS + "/" + encodeURIComponent(id), {
    method: "DELETE"
  }, false);
}
