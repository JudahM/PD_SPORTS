const listaProdutos = document.querySelector("#lista-produtos");
const modeloProduto = document.querySelector("#modelo-produto");
const tituloProdutos = document.querySelector("#titulo-produtos");
const pagina = document.body.dataset.pagina;

const inputBusca = document.querySelector(".barra-busca input[type='search']");
const formBusca = document.querySelector(".barra-busca");
const filtroModalidade = document.querySelector("#filtro-modalidade");
const ordenarPreco = document.querySelector("#ordenar-preco");
const btnLimparFiltros = document.querySelector("#limpar-filtros");
const contadorResultados = document.querySelector("#contador-resultados");
const linksCategorias = document.querySelectorAll(".categorias-pilulas a");

let caminhoRaiz = "";
let caminhoDetalhes = "Paginas/detalhes.html";

if (pagina === "catalogo") {
  caminhoRaiz = "../";
  caminhoDetalhes = "detalhes.html";
}

let todosProdutos = [];

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/-/g, " ")
    .toLowerCase()
    .trim();
}

function ajustarCaminhoImagem(caminhoImagem) {
  if (!caminhoImagem) {
    return `${caminhoRaiz}assets/Imagens/Banner/banner.jpg`;
  }
  if (caminhoImagem.startsWith("http://") || caminhoImagem.startsWith("https://")) {
    return caminhoImagem;
  }
  if (caminhoImagem.startsWith("assets/") || caminhoImagem.startsWith("Assets/")) {
    return caminhoRaiz + caminhoImagem;
  }
  return caminhoImagem;
}

function adicionarCard(produto) {
  const card = modeloProduto.content.cloneNode(true);
  const linkImagem = card.querySelector("figure a");
  const imagem = card.querySelector("img");
  const linkTitulo = card.querySelector("h3 a");
  const preco = card.querySelector(".preco");
  const urlDetalhes = `${caminhoDetalhes}?id=${encodeURIComponent(produto.id)}`;

  let caminhoImagem = buscarImagemProduto(produto);
  caminhoImagem = ajustarCaminhoImagem(caminhoImagem);

  linkImagem.href = urlDetalhes;
  linkTitulo.href = urlDetalhes;

  imagem.src = caminhoImagem;
  imagem.alt = produto.nome;
  linkTitulo.textContent = produto.nome;
  preco.textContent = Number(produto.preco).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  card.querySelector("article").dataset.id = produto.id;
  listaProdutos.appendChild(card);
}

function marcarCategoriaAtiva(modalidadeAtiva) {
  const alvo = normalizarTexto(modalidadeAtiva);
  linksCategorias.forEach((link) => {
    const url = new URL(link.href, window.location.href);
    const catLink = normalizarTexto(url.searchParams.get("categoria"));
    link.classList.toggle("ativo", Boolean(alvo) && catLink === alvo);
  });
}

function aplicarFiltrosEOrdenacao() {
  if (pagina !== "catalogo") return;

  const termoBusca = normalizarTexto(inputBusca ? inputBusca.value : "");
  const modalidadeSelecionada = normalizarTexto(
    filtroModalidade ? filtroModalidade.value : ""
  );
  const criterioOrdenacao = ordenarPreco ? ordenarPreco.value : "padrao";

  const filtrados = todosProdutos.filter((produto) => {
    const correspondeNome =
      !termoBusca || normalizarTexto(produto.nome).includes(termoBusca);

    const correspondeModalidade =
      !modalidadeSelecionada ||
      normalizarTexto(produto.modalidade) === modalidadeSelecionada;

    return correspondeNome && correspondeModalidade;
  });

  if (criterioOrdenacao === "menor-preco") {
    filtrados.sort((a, b) => Number(a.preco) - Number(b.preco));
  } else if (criterioOrdenacao === "maior-preco") {
    filtrados.sort((a, b) => Number(b.preco) - Number(a.preco));
  }

  marcarCategoriaAtiva(modalidadeSelecionada);

  if (modalidadeSelecionada && filtroModalidade) {
    const opcaoSelecionada = filtroModalidade.selectedOptions[0];
    tituloProdutos.textContent = opcaoSelecionada
      ? `Produtos — ${opcaoSelecionada.textContent}`
      : "Catálogo de Produtos";
  } else {
    tituloProdutos.textContent = "Catálogo de Produtos";
  }

  listaProdutos.textContent = "";

  if (filtrados.length === 0) {
    listaProdutos.innerHTML =
      "<p>Nenhum produto encontrado com os filtros selecionados.</p>";
    if (contadorResultados) {
      contadorResultados.textContent = "0 produtos encontrados";
    }
    return;
  }

  filtrados.forEach((produto) => adicionarCard(produto));

  if (contadorResultados) {
    contadorResultados.textContent = `${filtrados.length} produto(s) encontrado(s)`;
  }
}

function lerParametrosUrlCatalogo() {
  const params = new URLSearchParams(window.location.search);
  const categoriaUrl = params.get("categoria");
  const buscaUrl = params.get("busca");

  if (categoriaUrl && filtroModalidade) {
    const normalizada = normalizarTexto(categoriaUrl);
    const encontrouOpcao = Array.from(filtroModalidade.options).some(
      (opt) => normalizarTexto(opt.value) === normalizada
    );
    if (encontrouOpcao) {
      filtroModalidade.value = normalizada;
    }
  }

  if (buscaUrl && inputBusca) {
    inputBusca.value = buscaUrl;
  }
}

function configurarEventosBusca() {
  if (formBusca && inputBusca) {
    formBusca.addEventListener("submit", (event) => {
      event.preventDefault();
      const termo = inputBusca.value.trim();

      if (pagina === "catalogo") {
        aplicarFiltrosEOrdenacao();
      } else {
        const destino = termo
          ? `Paginas/catalogo.html?busca=${encodeURIComponent(termo)}`
          : "Paginas/catalogo.html";
        window.location.href = destino;
      }
    });

    inputBusca.addEventListener("input", () => {
      if (pagina === "catalogo") {
        aplicarFiltrosEOrdenacao();
      }
    });
  }

  if (pagina === "catalogo") {
    filtroModalidade?.addEventListener("change", aplicarFiltrosEOrdenacao);
    ordenarPreco?.addEventListener("change", aplicarFiltrosEOrdenacao);

    btnLimparFiltros?.addEventListener("click", () => {
      if (inputBusca) inputBusca.value = "";
      if (filtroModalidade) filtroModalidade.value = "";
      if (ordenarPreco) ordenarPreco.value = "padrao";
      aplicarFiltrosEOrdenacao();
    });

    linksCategorias.forEach((link) => {
      link.addEventListener("click", (event) => {
        const url = new URL(link.href, window.location.href);
        const categoria = url.searchParams.get("categoria");
        if (categoria && filtroModalidade) {
          event.preventDefault();
          filtroModalidade.value = normalizarTexto(categoria);
          aplicarFiltrosEOrdenacao();
        }
      });
    });
  }
}

async function carregarProdutos() {
  try {
    listaProdutos.textContent = "Carregando produtos...";
    const produtos = await listarProdutos();
    todosProdutos = Array.isArray(produtos) ? produtos : [];

    if (pagina === "catalogo") {
      lerParametrosUrlCatalogo();
      aplicarFiltrosEOrdenacao();
      return;
    }

    const destaques = todosProdutos.filter((item) => item.destaque === true);
    let produtosExibidos = todosProdutos;
    tituloProdutos.textContent = "Produtos";

    if (pagina === "home" && destaques.length > 0) {
      produtosExibidos = destaques;
      tituloProdutos.textContent = "Produtos em destaque";
    }

    listaProdutos.textContent = "";

    for (let i = 0; i < produtosExibidos.length && i < 20; i++) {
      adicionarCard(produtosExibidos[i]);
    }
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    listaProdutos.innerHTML =
      "<p>Não foi possível carregar os produtos no momento. Tente novamente.</p>";
  }
}

configurarEventosBusca();
carregarProdutos();