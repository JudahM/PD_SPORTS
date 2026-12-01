const formularioAdmin = document.querySelector(".product-form");
const listaAdmin = document.querySelector(".product-list");
const modeloAdmin = document.querySelector("#modelo-admin");
const mensagemLista = document.querySelector("#mensagem-lista");
const mensagemFormulario = document.querySelector("#mensagem-formulario");
const filtroCategoria = document.querySelector("#category-filter");
const buscaAdmin = document.querySelector("#product-search");
const botaoSalvar = document.querySelector(".register-button");
let produtosAdmin = [];
let idEmEdicao = "";
let ocupado = false;
let listaAtualizada = false;

function mostrarMensagem(elemento, texto, erro) {
  elemento.textContent = texto;
  elemento.className = "mensagem-admin";
  elemento.setAttribute("role", "status");
  if (erro) {
    elemento.classList.add("mensagem-erro");
    elemento.setAttribute("role", "alert");
  }
}

function bloquearAdmin(valor) {
  ocupado = valor;
  const campos = document.querySelectorAll("main button, main input, main select, main textarea");
  for (let i = 0; i < campos.length; i++) {
    campos[i].disabled = valor;
  }
  formularioAdmin.setAttribute("aria-busy", String(valor));
  listaAdmin.setAttribute("aria-busy", String(valor));
  botaoSalvar.disabled = valor || !listaAtualizada;
  const acoes = listaAdmin.querySelectorAll(".editar-produto, .excluir-produto");
  for (let i = 0; i < acoes.length; i++) {
    acoes[i].disabled = valor || !listaAtualizada;
  }
}

function adicionarOpcao(select, valor) {
  for (let i = 0; i < select.options.length; i++) {
    if (select.options[i].value === valor) {
      return;
    }
  }
  select.add(new Option(valor, valor));
}

function atualizarCategorias() {
  const selecionada = filtroCategoria.value;
  filtroCategoria.length = 1;
  for (let i = 0; i < produtosAdmin.length; i++) {
    adicionarOpcao(filtroCategoria, produtosAdmin[i].categoria);
  }
  filtroCategoria.value = selecionada;
  if (filtroCategoria.selectedIndex === -1) {
    filtroCategoria.value = "";
  }
}

function mostrarListaAdmin() {
  listaAdmin.textContent = "";
  let encontrados = 0;
  let estoqueBaixo = 0;
  const busca = buscaAdmin.value.trim().toLowerCase();
  produtosAdmin.sort(function (a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  for (let i = 0; i < produtosAdmin.length; i++) {
    const produto = produtosAdmin[i];
    if (Number(produto.estoque) <= 5) {
      estoqueBaixo++;
    }
    if (filtroCategoria.value && produto.categoria !== filtroCategoria.value) {
      continue;
    }
    if (busca && !produto.nome.toLowerCase().includes(busca) && !String(produto.id).includes(busca)) {
      continue;
    }

    const card = modeloAdmin.content.cloneNode(true);
    const imagem = card.querySelector("img");
    let caminho = buscarImagemProduto(produto);
    if (caminho.startsWith("assets/")) {
      caminho = "../" + caminho;
    }
    imagem.loading = "lazy";
    imagem.src = caminho;
    imagem.alt = produto.nome;
    imagem.onerror = function () {
      this.hidden = true;
      const aviso = document.createElement("p");
      aviso.textContent = "Imagem indisponível";
      this.after(aviso);
    };
    card.querySelector("h3").textContent = produto.nome;
    card.querySelector(".product-card__price").textContent = Number(produto.preco).toLocaleString("pt-BR", {
      style: "currency", currency: "BRL"
    });
    card.querySelector(".product-card__stock").textContent = "Estoque: " + produto.estoque + " unidades";
    card.querySelector(".editar-produto").onclick = function () { preencherFormulario(produto); };
    card.querySelector(".excluir-produto").onclick = function () { removerProdutoAdmin(produto); };
    listaAdmin.appendChild(card);
    encontrados++;
  }

  document.querySelector("#total-produtos").textContent = produtosAdmin.length;
  document.querySelector("#estoque-baixo").textContent = estoqueBaixo;
  document.querySelector("#quantidade-produtos").textContent = encontrados + " produtos";
  if (encontrados === 0) {
    mostrarMensagem(mensagemLista, "Nenhum produto encontrado.", false);
  } else {
    mostrarMensagem(mensagemLista, "", false);
  }
}

async function carregarAdmin() {
  if (ocupado) return;
  bloquearAdmin(true);
  mostrarMensagem(mensagemLista, "Carregando produtos...", false);
  try {
    produtosAdmin = await listarProdutos();
    atualizarCategorias();
    mostrarListaAdmin();
    listaAtualizada = true;
  } catch (erro) {
    listaAtualizada = false;
    mostrarMensagem(mensagemLista, erro.message + " Recarregue a página para tentar novamente.", true);
  } finally {
    bloquearAdmin(false);
  }
}

// Após erro de gravação, consulta os dois recursos sem repetir a operação.
async function reconciliarAdmin() {
  try {
    produtosAdmin = await listarProdutos();
    atualizarCategorias();
    mostrarListaAdmin();
    // Não libere nova gravação após resultado incerto até o usuário conferir e recarregar.
    listaAtualizada = false;
    if (idEmEdicao && !produtosAdmin.some(p => p.id === idEmEdicao)) limparFormularioAdmin();
    mostrarMensagem(mensagemLista, "Lista conferida. Verifique se a alteração já ocorreu e recarregue a página antes de repetir.", true);
  } catch (erro) {
    listaAtualizada = false;
    mostrarMensagem(mensagemLista, "Não foi possível conferir a alteração. Recarregue a página antes de tentar novamente.", true);
  }
}

function limparFormularioAdmin() {
  formularioAdmin.reset();
  atualizarPreviaAdmin();
  idEmEdicao = "";
  document.querySelector("#registration-title").textContent = "Cadastrar Produto";
  botaoSalvar.textContent = "Cadastrar Produto";
}

function preencherFormulario(produto) {
  if (ocupado || !listaAtualizada) return;
  limparFormularioAdmin();
  idEmEdicao = produto.id;
  adicionarOpcao(formularioAdmin.elements.categoria, produto.categoria);
  adicionarOpcao(formularioAdmin.elements.modalidade, produto.modalidade);
  formularioAdmin.elements.nome.value = produto.nome;
  formularioAdmin.elements.descricao.value = produto.descricao;
  formularioAdmin.elements.preco.value = produto.preco;
  formularioAdmin.elements.estoque.value = produto.estoque;
  formularioAdmin.elements.categoria.value = produto.categoria;
  formularioAdmin.elements.modalidade.value = produto.modalidade;
  formularioAdmin.elements.imagem.value = buscarImagemProduto(produto);
  atualizarPreviaAdmin();
  formularioAdmin.elements.destaque.value = "nao";
  if (produto.destaque === true) {
    formularioAdmin.elements.destaque.value = "sim";
  }
  document.querySelector("#registration-title").textContent = "Editar Produto";
  botaoSalvar.textContent = "Salvar alterações";
  mostrarMensagem(mensagemFormulario, "Editando produto " + produto.id + ".", false);
  formularioAdmin.elements.nome.focus();
  document.querySelector("#cadastro-produto").scrollIntoView({ block: "start" });
}

async function salvarProdutoAdmin(evento) {
  evento.preventDefault();
  if (ocupado) return;
  if (!listaAtualizada) {
    mostrarMensagem(mensagemFormulario, "Recarregue a página antes de salvar.", true);
    return;
  }
  if (!formularioAdmin.reportValidity()) return;

  const produto = {
    nome: formularioAdmin.elements.nome.value.trim(),
    descricao: formularioAdmin.elements.descricao.value.trim(),
    preco: Number(formularioAdmin.elements.preco.value),
    estoque: Number(formularioAdmin.elements.estoque.value),
    categoria: formularioAdmin.elements.categoria.value,
    modalidade: formularioAdmin.elements.modalidade.value,
    imagem: normalizarCaminhoImagem(formularioAdmin.elements.imagem.value.trim()),
    destaque: formularioAdmin.elements.destaque.value === "sim"
  };
  const aviso = validarProduto(produto);
  if (aviso) {
    mostrarMensagem(mensagemFormulario, aviso, true);
    return;
  }

  if (idEmEdicao) {
    const confirmouEdicao = window.confirm(
      "Confirmar alterações no produto \"" + produto.nome + "\" (ID: " + idEmEdicao + ")?"
    );
    if (!confirmouEdicao) {
      mostrarMensagem(mensagemFormulario, "Edição cancelada.", false);
      return;
    }
  }

  bloquearAdmin(true);
  mostrarMensagem(mensagemFormulario, "Salvando produto...", false);
  try {
    let salvo;
    if (idEmEdicao) {
      salvo = await editarProduto(idEmEdicao, produto);
    } else {
      produto.createdAt = new Date().toISOString();
      salvo = await criarProduto(produto);
    }
    if (!salvo || !salvo.id) {
      throw new Error("Não foi possível confirmar o salvamento. Atualize a lista antes de tentar novamente.");
    }
    if (idEmEdicao) {
      for (let i = 0; i < produtosAdmin.length; i++) {
        if (String(produtosAdmin[i].id) === String(idEmEdicao)) {
          produtosAdmin[i] = salvo;
        }
      }
    } else {
      produtosAdmin.push(salvo);
    }
    limparFormularioAdmin();
    apagarRascunhoAdmin();
    atualizarCategorias();
    mostrarListaAdmin();
    mostrarMensagem(mensagemFormulario, "Produto salvo com sucesso na MockAPI.", false);
  } catch (erro) {
    if (erro.requerAtualizacao) {
      listaAtualizada = false;
      await reconciliarAdmin();
    }
    mostrarMensagem(mensagemFormulario, erro.requerAtualizacao
      ? "Não foi possível confirmar a gravação. Confira a lista abaixo e recarregue a página antes de repetir."
      : erro.message, true);
  } finally {
    bloquearAdmin(false);
  }
}

async function removerProdutoAdmin(produto) {
  if (ocupado || !listaAtualizada) return;
  if (!window.confirm("Excluir " + produto.nome + "?")) return;
  bloquearAdmin(true);
  try {
    await excluirProduto(produto.id);
    for (let i = 0; i < produtosAdmin.length; i++) {
      if (String(produtosAdmin[i].id) === String(produto.id)) {
        produtosAdmin.splice(i, 1);
        break;
      }
    }
    if (String(idEmEdicao) === String(produto.id)) limparFormularioAdmin();
    atualizarCategorias();
    mostrarListaAdmin();
    mostrarMensagem(mensagemLista, "Produto excluído com sucesso.", false);
  } catch (erro) {
    if (erro.requerAtualizacao) {
      listaAtualizada = false;
      await reconciliarAdmin();
    } else mostrarMensagem(mensagemLista, erro.message, true);
  } finally {
    bloquearAdmin(false);
  }
}

formularioAdmin.addEventListener("submit", salvarProdutoAdmin);
formularioAdmin.addEventListener("invalid", function () {
  mostrarMensagem(mensagemFormulario, "Confira os campos obrigatórios e os valores informados.", true);
}, true);
document.querySelector("#cancelar-produto").onclick = function () {
  limparFormularioAdmin();
  mostrarMensagem(mensagemFormulario, "", false);
};
document.querySelector(".new-product-link").onclick = function (evento) {
  if (ocupado) { evento.preventDefault(); return; }
  limparFormularioAdmin();
  mostrarMensagem(mensagemFormulario, "", false);
};
document.querySelector(".catalog-filters").onsubmit = function (evento) {
  evento.preventDefault();
  filtrarListaAdmin();
};
function filtrarListaAdmin() {
  if (!ocupado && listaAtualizada) mostrarListaAdmin();
}
buscaAdmin.oninput = filtrarListaAdmin;
filtroCategoria.onchange = filtrarListaAdmin;

/* Prévia de URL ou caminho existente. Nenhum upload é realizado. */
function atualizarPreviaAdmin() {
  const imagem = document.querySelector("#previa-imagem");
  const estado = document.querySelector("#estado-imagem");
  const valor = normalizarCaminhoImagem(formularioAdmin.elements.imagem.value.trim());
  imagem.hidden = true;
  imagem.removeAttribute("src");
  estado.hidden = false;
  estado.textContent = valor ? "Imagem indisponível" : "Prévia";
  if (!valor || !imagemPermitida(valor)) return;
  imagem.onload = () => { imagem.hidden = false; estado.hidden = true; };
  imagem.onerror = () => { imagem.hidden = true; estado.hidden = false; };
  imagem.src = valor.startsWith("assets/") ? "../" + valor : valor;
}
formularioAdmin.elements.imagem.addEventListener("input", atualizarPreviaAdmin);

/* Rascunho local, não grava produtos no MockAPI. */
const CHAVE_RASCUNHO_ADMIN = "pd_sports_rascunho_admin";
const camposRascunho = ["nome", "descricao", "preco", "estoque", "categoria", "modalidade", "imagem", "destaque"];
function apagarRascunhoAdmin() {
  try { localStorage.removeItem(CHAVE_RASCUNHO_ADMIN); } catch { /* armazenamento indisponível */ }
}
function salvarRascunhoAdmin() {
  try {
    const campos = Object.fromEntries(camposRascunho.map(campo => [campo, formularioAdmin.elements[campo].value]));
    localStorage.setItem(CHAVE_RASCUNHO_ADMIN, JSON.stringify({ campos, id: idEmEdicao }));
    mostrarMensagem(mensagemFormulario, "Rascunho salvo neste navegador.", false);
  } catch { mostrarMensagem(mensagemFormulario, "Não foi possível salvar o rascunho.", true); }
}
function recuperarRascunhoAdmin() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO_ADMIN) || "null");
    if (!dados || !dados.campos) return;
    if (dados.id && !produtosAdmin.some(p => String(p.id) === String(dados.id))) {
      mostrarMensagem(mensagemFormulario, "O produto do rascunho não está mais cadastrado.", true);
      return;
    }
    idEmEdicao = dados.id ? String(dados.id) : "";
    for (const campo of camposRascunho) {
      const valor = dados.campos[campo];
      if (typeof valor !== "string") continue;
      if (["categoria", "modalidade"].includes(campo) && valor) adicionarOpcao(formularioAdmin.elements[campo], valor);
      formularioAdmin.elements[campo].value = valor;
    }
    document.querySelector("#registration-title").textContent = idEmEdicao ? "Editar Produto" : "Cadastrar Produto";
    botaoSalvar.textContent = idEmEdicao ? "Salvar alterações" : "Cadastrar Produto";
    atualizarPreviaAdmin();
    mostrarMensagem(mensagemFormulario, "Rascunho recuperado.", false);
  } catch { mostrarMensagem(mensagemFormulario, "Não foi possível recuperar o rascunho.", true); }
}
document.querySelector("#salvar-rascunho").addEventListener("click", salvarRascunhoAdmin);
document.querySelector("#cancelar-produto").addEventListener("click", apagarRascunhoAdmin);
carregarAdmin().then(() => { if (listaAtualizada) recuperarRascunhoAdmin(); });
