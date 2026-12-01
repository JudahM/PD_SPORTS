const imgPrincipal = document.querySelector("#foto-principal-img");
const breadcrumbModalidade = document.querySelector("#breadcrumb-modalidade");
const breadcrumbProduto = document.querySelector("#breadcrumb-produto");
const metaProduto = document.querySelector("#meta-produto");
const tituloProduto = document.querySelector("#titulo-produto");
const subtituloProduto = document.querySelector("#subtitulo-produto");
const precoAtual = document.querySelector("#preco-atual");
const estoqueProduto = document.querySelector("#estoque-produto");
const descricaoProduto = document.querySelector("#descricao-produto");
const btnComprarAgora = document.querySelector("#btn-comprar-agora");
const btnAdicionarCarrinho = document.querySelector("#btn-adicionar-carrinho");
const feedbackCarrinho = document.querySelector("#feedback-carrinho");
const formBuscaDetalhe = document.querySelector(".barra-busca");
const inputBuscaDetalhe = document.querySelector(".barra-busca input[type='search']");

let produtoAtual = null;

function obterIdDaUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function resolverImagemDetalhe(produto) {
  return Carrinho.caminhoImagem(produto, "../");
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function adicionarAoCarrinho(produto, redirecionar = false) {
  try {
    Carrinho.adicionar(produto);
    feedbackCarrinho.textContent = `"${produto.nome}" adicionado ao carrinho!`;
    if (redirecionar) window.location.href = "carrinho.html";
  } catch (erro) {
    feedbackCarrinho.textContent = erro.message || "Não foi possível adicionar o produto.";
  }
}

function alternarBotoesCompra(ativo) {
  if (btnAdicionarCarrinho) btnAdicionarCarrinho.disabled = !ativo;
  if (btnComprarAgora) btnComprarAgora.disabled = !ativo;
}

function renderizarDetalhes(produto) {
  produtoAtual = produto;

  const nome = produto.nome || "Produto sem nome";
  const modalidade = produto.modalidade || "Geral";
  const categoria = produto.categoria || "Artigo Esportivo";
  const preco = Number(produto.preco || 0);
  const estoque = Number(produto.estoque ?? 0);
  const descricao =
    produto.descricao || "Descrição detalhada não informada para este produto.";

  document.title = `${nome} | PD Sports`;

  imgPrincipal.src = resolverImagemDetalhe(produto);
  imgPrincipal.alt = nome;
  imgPrincipal.onerror = () => {
    imgPrincipal.onerror = null;
    imgPrincipal.src = "../assets/Imagens/Banner/banner.jpg";
  };

  breadcrumbModalidade.textContent = modalidade;
  breadcrumbModalidade.href = `catalogo.html?categoria=${encodeURIComponent(modalidade)}`;
  breadcrumbProduto.textContent = nome;

  metaProduto.textContent = `${modalidade.toUpperCase()} • ${categoria.toUpperCase()} • REF. ${produto.id}`;
  tituloProduto.textContent = nome;
  subtituloProduto.textContent = `${categoria} na modalidade ${modalidade}.`;
  precoAtual.textContent = formatarMoeda(preco);
  descricaoProduto.textContent = descricao;

  if (estoque > 0) {
    estoqueProduto.textContent = `Estoque disponível: ${estoque} unidade(s)`;
    alternarBotoesCompra(true);
  } else {
    estoqueProduto.textContent = "Sem estoque disponível";
    alternarBotoesCompra(false);
  }
}

async function inicializarDetalhes() {
  const id = obterIdDaUrl();

  if (!id) {
    tituloProduto.textContent = "Produto não especificado";
    estoqueProduto.textContent = "Selecione um produto no catálogo.";
    descricaoProduto.textContent =
      "Acesse um produto a partir da Home ou do Catálogo para visualizar os detalhes.";
    alternarBotoesCompra(false);
    return;
  }

  try {
    const produto = await buscarProduto(id);

    if (!produto || !produto.id) {
      tituloProduto.textContent = "Produto não encontrado";
      estoqueProduto.textContent = "Indisponível";
      descricaoProduto.textContent =
        "O ID informado não corresponde a um produto cadastrado.";
      alternarBotoesCompra(false);
      return;
    }

    renderizarDetalhes(produto);
  } catch (erro) {
    console.error("Erro ao buscar produto por ID:", erro);
    tituloProduto.textContent = "Erro ao carregar detalhes";
    estoqueProduto.textContent = "Falha na consulta";
    descricaoProduto.textContent =
      "Não foi possível consultar o produto na API. Verifique a conexão e tente novamente.";
    alternarBotoesCompra(false);
  }
}

btnAdicionarCarrinho?.addEventListener("click", () => {
  if (produtoAtual) {
    adicionarAoCarrinho(produtoAtual, false);
  }
});

btnComprarAgora?.addEventListener("click", () => {
  if (produtoAtual) {
    adicionarAoCarrinho(produtoAtual, true);
  }
});

formBuscaDetalhe?.addEventListener("submit", (event) => {
  event.preventDefault();
  const termo = inputBuscaDetalhe ? inputBuscaDetalhe.value.trim() : "";
  window.location.href = termo
    ? `catalogo.html?busca=${encodeURIComponent(termo)}`
    : "catalogo.html";
});

inicializarDetalhes();