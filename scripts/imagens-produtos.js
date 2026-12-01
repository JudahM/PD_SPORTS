// A imagem de cada produto vem exclusivamente do campo imagem da MockAPI.
const URL_SITE_IMAGENS = "https://pd-sports-three.vercel.app/";

function buscarImagemProduto(produto) {
  return normalizarCaminhoImagem(produto.imagem);
}

// Converte caminhos antigos em URLs públicas, inclusive ao cadastrar pela máquina local.
function normalizarCaminhoImagem(caminho) {
  const texto = String(caminho || "").trim();
  const local = texto.replace(/^(?:\.\.\/|\.\/|\/)+/, "");
  if (/^assets\/Imagens\//i.test(local) && !/[\\%?#]/.test(local)) {
    const partes = local.split("/");
    if (partes.every(parte => parte && parte !== "." && parte !== "..")) {
      return new URL(local.replace(/^assets\/Imagens\//i, "assets/Imagens/"), URL_SITE_IMAGENS).href;
    }
  }
  // Mantém URLs de outros serviços de imagens. Bloqueia protocolos como javascript:.
  try {
    const url = new URL(texto);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch { /* Não é uma URL válida. */ }
  return "";
}
