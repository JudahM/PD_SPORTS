const listaProdutos = document.querySelector("#lista-produtos");
const modeloProduto = document.querySelector("#modelo-produto");
const tituloProdutos = document.querySelector("#titulo-produtos");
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
  nome.textContent = produto.nome;
  preco.textContent = Number(produto.preco).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  card.querySelector("article").dataset.id = produto.id;
  listaProdutos.appendChild(card);
}

async function carregarProdutos() {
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
}

carregarProdutos();
