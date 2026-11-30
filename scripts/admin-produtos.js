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
  } catch (erro) {
    mostrarMensagem(mensagemLista, erro.message + " Use Atualizar lista para tentar novamente.", true);
  } finally {
    bloquearAdmin(false);
  }
}

function limparFormularioAdmin() {
  formularioAdmin.reset();
  idEmEdicao = "";
  document.querySelector("#registration-title").textContent = "Cadastrar Produto";
  botaoSalvar.textContent = "Cadastrar Produto";
}

function preencherFormulario(produto) {
  if (ocupado) return;
  limparFormularioAdmin();
  idEmEdicao = produto.id;
  // Os registros de teste têm categorias e modalidades genéricas.
  adicionarOpcao(formularioAdmin.elements.categoria, produto.categoria);
  adicionarOpcao(formularioAdmin.elements.modalidade, produto.modalidade);
  formularioAdmin.elements.nome.value = produto.nome;
  formularioAdmin.elements.descricao.value = produto.descricao;
  formularioAdmin.elements.preco.value = produto.preco;
  formularioAdmin.elements.estoque.value = produto.estoque;
  formularioAdmin.elements.categoria.value = produto.categoria;
  formularioAdmin.elements.modalidade.value = produto.modalidade;
  formularioAdmin.elements.imagem.value = buscarImagemProduto(produto);
  formularioAdmin.elements.destaque.value = "nao";
  if (produto.destaque === true) {
    formularioAdmin.elements.destaque.value = "sim";
  }
  document.querySelector("#registration-title").textContent = "Editar Produto";
  botaoSalvar.textContent = "Salvar alterações";
  mostrarMensagem(mensagemFormulario, "Editando produto " + produto.id + ".", false);
  formularioAdmin.elements.nome.focus();
}

async function salvarProdutoAdmin(evento) {
  evento.preventDefault();
  if (ocupado) return;
  if (!formularioAdmin.reportValidity()) return;

  const produto = {
    nome: formularioAdmin.elements.nome.value.trim(),
    descricao: formularioAdmin.elements.descricao.value.trim(),
    preco: Number(formularioAdmin.elements.preco.value),
    estoque: Number(formularioAdmin.elements.estoque.value),
    categoria: formularioAdmin.elements.categoria.value,
    modalidade: formularioAdmin.elements.modalidade.value,
    imagem: formularioAdmin.elements.imagem.value.trim(),
    destaque: formularioAdmin.elements.destaque.value === "sim"
  };
  const aviso = validarProduto(produto);
  if (aviso) {
    mostrarMensagem(mensagemFormulario, aviso, true);
    return;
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
        if (produtosAdmin[i].id === idEmEdicao) {
          produtosAdmin[i] = salvo;
        }
      }
    } else {
      produtosAdmin.push(salvo);
    }
    limparFormularioAdmin();
    atualizarCategorias();
    mostrarListaAdmin();
    mostrarMensagem(mensagemFormulario, "Produto salvo com sucesso na MockAPI.", false);
  } catch (erro) {
    // Mantém os campos preenchidos quando o salvamento falha.
    mostrarMensagem(mensagemFormulario, erro.message, true);
  } finally {
    bloquearAdmin(false);
  }
}

async function removerProdutoAdmin(produto) {
  if (ocupado) return;
  if (!window.confirm("Excluir " + produto.nome + "?")) return;
  bloquearAdmin(true);
  try {
    await excluirProduto(produto.id);
    for (let i = 0; i < produtosAdmin.length; i++) {
      if (produtosAdmin[i].id === produto.id) {
        produtosAdmin.splice(i, 1);
        break;
      }
    }
    if (idEmEdicao === produto.id) limparFormularioAdmin();
    atualizarCategorias();
    mostrarListaAdmin();
    mostrarMensagem(mensagemLista, "Produto excluído com sucesso.", false);
  } catch (erro) {
    mostrarMensagem(mensagemLista, erro.message, true);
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
document.querySelector("#atualizar-lista").onclick = carregarAdmin;
document.querySelector(".catalog-filters").onsubmit = function (evento) {
  evento.preventDefault();
  mostrarListaAdmin();
};
buscaAdmin.oninput = mostrarListaAdmin;
filtroCategoria.onchange = mostrarListaAdmin;

const sugestoes = document.querySelector("#imagens-locais");
for (const id in imagensProdutos) {
  const opcao = document.createElement("option");
  opcao.value = imagensProdutos[id];
  sugestoes.appendChild(opcao);
}
carregarAdmin();

