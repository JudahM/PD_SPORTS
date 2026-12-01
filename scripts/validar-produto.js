// Retorna uma mensagem de validação ou uma string vazia quando está tudo certo.
function validarProduto(produto) {
  if (produto.nome.trim().length < 3 || produto.nome.length > 100) {
    return "Informe um nome entre 3 e 100 caracteres.";
  }
  if (produto.descricao.trim().length < 3 || produto.descricao.length > 2000) {
    return "Informe uma descrição entre 3 e 2000 caracteres.";
  }
  if (!Number.isFinite(produto.preco) || produto.preco < 0 || Number(produto.preco.toFixed(2)) !== produto.preco) {
    return "Informe um preço maior ou igual a zero, com até duas casas decimais.";
  }
  if (!Number.isSafeInteger(produto.estoque) || produto.estoque < 0) {
    return "O estoque precisa ser um número inteiro maior ou igual a zero.";
  }
  if (!produto.categoria.trim() || !produto.modalidade.trim()) {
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
  if (/^assets\/Imagens\//i.test(imagem)) {
    const partes = imagem.split("/").slice(2);
    return !/[\\%?#]/.test(imagem) && partes.every(function (parte) {
      return parte !== "" && parte !== "." && parte !== "..";
    });
  }
  try {
    const endereco = new URL(imagem);
    return endereco.protocol === "https:" || endereco.protocol === "http:";
  } catch (erro) {
    return false;
  }
}
