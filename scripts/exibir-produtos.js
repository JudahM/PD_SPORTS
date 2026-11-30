const listaProdutos = document.querySelector("#lista-produtos");
const modeloProduto = document.querySelector("#modelo-produto");
const tituloProdutos = document.querySelector("#titulo-produtos");
const mensagemProdutos = document.querySelector("#mensagem-produtos");
const repetirProdutos = document.querySelector("#repetir-produtos");
let carregandoProdutos = false;
const pagina = document.body.dataset.pagina;


let caminhoRaiz = "";
if (pagina === "catalogo") {
  caminhoRaiz = "../";
}

function adicionarCard(produto) {
  const card = modeloProduto.content.cloneNode(true);
  const imagem = card.querySelector("img");
  const nome = card.querySelector("h3 a");
  const preco = card.querySelector(".preco");
  let caminhoImagem = buscarImagemProduto(produto);

  if (caminhoImagem.startsWith("assets/")) {
    caminhoImagem = caminhoRaiz + caminhoImagem;
  }

  imagem.src = caminhoImagem;
  imagem.alt = produto.nome;
  imagem.onerror = function () {
    this.alt = "Imagem indisponível: " + produto.nome;
  };
  nome.textContent = produto.nome;
  preco.textContent = Number(produto.preco).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  card.querySelector("article").dataset.id = produto.id;
  listaProdutos.appendChild(card);
}

async function carregarProdutos() {
  if (carregandoProdutos) return;
  carregandoProdutos = true;
  listaProdutos.textContent = "";
  listaProdutos.setAttribute("aria-busy", "true");
  mensagemProdutos.textContent = "Carregando produtos...";
  mensagemProdutos.setAttribute("role", "status");
  repetirProdutos.hidden = true;
  try {
    const produtos = await listarProdutos();
    const destaques = [];

    for (let i = 0; i < produtos.length; i++) {
      if (produtos[i].destaque === true) {
        destaques.push(produtos[i]);
      }
    }

    let produtosExibidos = produtos;
    tituloProdutos.textContent = "Produtos";

    if (pagina === "home" && destaques.length > 0) {
      produtosExibidos = destaques;
      tituloProdutos.textContent = "Produtos em destaque";
    }

    listaProdutos.textContent = "";

    // 20 produtos (teste)
    for (let i = 0; i < produtosExibidos.length && i < 20; i++) {
      adicionarCard(produtosExibidos[i]);
    }
    mensagemProdutos.textContent = "";
    if (produtosExibidos.length === 0) {
      mensagemProdutos.textContent = "Nenhum produto cadastrado.";
    }
  } catch (erro) {
    listaProdutos.textContent = "";
    mensagemProdutos.textContent = erro.message;
    mensagemProdutos.setAttribute("role", "alert");
    repetirProdutos.hidden = false;
  } finally {
    listaProdutos.setAttribute("aria-busy", "false");
    carregandoProdutos = false;
  }
}

repetirProdutos.onclick = carregarProdutos;
carregarProdutos();
