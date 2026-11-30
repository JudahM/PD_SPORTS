// Retorna uma mensagem de validação ou uma string vazia quando está tudo certo.
function validarProduto(produto) {
  if (produto.nome.trim().length < 3 || produto.nome.length > 100) {
    return "Informe um nome entre 3 e 100 caracteres.";
  }
  if (produto.descricao.trim().length < 3 || produto.descricao.length > 2000) {
    return "Informe uma descrição entre 3 e 2000 caracteres.";
  }
  if (!Number.isFinite(produto.preco) || produto.preco < 0) {
    return "Informe um preço válido, maior ou igual a zero.";
  }
  if (!Number.isSafeInteger(produto.estoque) || produto.estoque < 0) {
    return "O estoque precisa ser um número inteiro maior ou igual a zero.";
  }
  if (!produto.categoria || !produto.modalidade) {
    return "Selecione a categoria e a modalidade.";
  }
  if (typeof produto.destaque !== "boolean") {
    return "Selecione se o produto será destaque.";
  }
  if (!imagemPermitida(produto.imagem)) {
    return "Use um caminho dentro de assets/Imagens/ ou uma URL HTTP(S) para a imagem.";
  }
  return "";
}

function imagemPermitida(imagem) {
  if (imagem.startsWith("assets/Imagens/") && !imagem.includes("..") && !imagem.includes("\\")) {
    return imagem.length > "assets/Imagens/".length;
  }
  try {
    const endereco = new URL(imagem);
    return endereco.protocol === "https:" || endereco.protocol === "http:";
  } catch (erro) {
    return false;
  }
}
