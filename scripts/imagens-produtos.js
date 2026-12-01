const imagensProdutos = {
  "1": "assets/Imagens/Tenis/raquete-de-tenis-profissional.jpg",
  "2": "assets/Imagens/Tenis/tenis-de-piso-rapido-masculino.jpg",
  "3": "assets/Imagens/Tenis/tenis-de-saibro-feminino.jpg",
  "4": "assets/Imagens/Tenis/tubo-bolas-de-tenis.jpg",
  "5": "assets/Imagens/Futebol/bola-de-futebol-profissional.jpg",
  "6": "assets/Imagens/Futebol/camisa-de-futebol-masculina.jpg",
  "7": "assets/Imagens/Futebol/camisa-de-futebol-feminina.jpg",
  "8": "assets/Imagens/Futebol/chuteira-de-campo-unissex.jpg",
  "9": "assets/Imagens/Futebol/luvas-de-goleiro-profissionais.jpg",
  "10": "assets/Imagens/Futebol/shorts-de-futebol-masculino.jpg",
  "11": "assets/Imagens/Corrida/tenis-de-corrida-feminino.jpg",
  "12": "assets/Imagens/Corrida/tenis-de-corrida-masculino.jpg",
  "13": "assets/Imagens/Corrida/camiseta-de-compressao-masculina.jpg",
  "14": "assets/Imagens/Corrida/shorts-de-corrida-feminino.jpg",
  "15": "assets/Imagens/Corrida/top-esportivo-feminino.jpg",
  "16": "assets/Imagens/Basquete/bola-de-basquete-oficial.jpg",
  "17": "assets/Imagens/Basquete/regata-de-basquete-masculina.jpg",
  "18": "assets/Imagens/Pilates/colchonete-de-pilates.jpg",
  "19": "assets/Imagens/Natacao/oculos-de-natacao.jpg",
  "20": "assets/Imagens/Ciclismo/capacete-de-ciclismo.jpg"
};

function buscarImagemProduto(produto) {
  if (!String(produto.id).startsWith("Produtos-02:") && produto.imagem === "imagem " + produto.id) {
    if (imagensProdutos[produto.id]) {
      return imagensProdutos[produto.id];
    }
    return "assets/Imagens/Banner/banner.jpg";
  }

  return normalizarCaminhoImagem(produto.imagem);
}

// Aceita caminhos antigos com assets/ e mantém a grafia registrada no Git.
function normalizarCaminhoImagem(caminho) {
  return String(caminho || "").trim().replace(/^assets\/Imagens\//i, "assets/Imagens/");
}
