const URL_PRODUTOS = "https://6afc437f892984c4494b42d8.mockapi.io/Pd-Sports/Produtos";

const URL_PRODUTOS_02 = URL_PRODUTOS + "-02";
const LIMITE_RECURSO_PRODUTOS = 100;

// IDs do MockAPI são locais a cada recurso. Mantém os IDs antigos do primeiro.
function referenciaProduto(id) {
  const chave = String(id);
  const segundo = chave.startsWith("Produtos-02:");
  const idApi = segundo ? chave.slice("Produtos-02:".length) : chave;
  if (!idApi || idApi.includes(":")) throw erroApi("Identificador de produto inválido.");
  return { url: segundo ? URL_PRODUTOS_02 : URL_PRODUTOS, idApi };
}
function identificarProduto(produto, url) {
  return { ...produto, id: url === URL_PRODUTOS_02 ? `Produtos-02:${produto.id}` : String(produto.id) };
}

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

async function listarRecursoProdutos(url) {
  const produtos = await fazerRequisicao(url);
  if (!Array.isArray(produtos)) throw erroApi("A API não retornou uma lista de produtos.");
  return produtos.map(produto => identificarProduto(conferirProdutoApi(produto), url));
}

async function listarProdutos() {
  // Não retorna catálogo parcial: uma falha não pode marcar itens válidos como excluídos.
  const [primeiro, segundo] = await Promise.all([
    listarRecursoProdutos(URL_PRODUTOS), listarRecursoProdutos(URL_PRODUTOS_02)
  ]);
  return [...primeiro, ...segundo];
}

async function buscarProduto(id) {
  const { url, idApi } = referenciaProduto(id);
  const produto = await fazerRequisicao(url + "/" + encodeURIComponent(idApi));
  return identificarProduto(conferirProdutoApi(produto, idApi), url);
}

async function criarProduto(produto) {
  // Consulta a ocupação real antes de criar. Não repete POST em caso de falha.
  const [primeiro, segundo] = await Promise.all([
    listarRecursoProdutos(URL_PRODUTOS), listarRecursoProdutos(URL_PRODUTOS_02)
  ]);
  const url = primeiro.length < LIMITE_RECURSO_PRODUTOS ? URL_PRODUTOS
    : segundo.length < LIMITE_RECURSO_PRODUTOS ? URL_PRODUTOS_02 : null;
  if (!url) throw erroApi("Os dois recursos de produtos atingiram o limite de 100 registros.");
  const criado = await fazerRequisicao(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(produto)
  });
  return identificarProduto(conferirProdutoApi(criado, undefined, true), url);
}

async function editarProduto(id, produto) {
  const { url, idApi } = referenciaProduto(id);
  const editado = await fazerRequisicao(url + "/" + encodeURIComponent(idApi), {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(produto)
  });
  return identificarProduto(conferirProdutoApi(editado, idApi, true), url);
}

async function excluirProduto(id) {
  const { url, idApi } = referenciaProduto(id);
  await fazerRequisicao(url + "/" + encodeURIComponent(idApi), { method: "DELETE" }, false);
}
