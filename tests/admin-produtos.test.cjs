const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const api = fs.readFileSync("scripts/produtos-api.js", "utf8");
const validacao = fs.readFileSync("scripts/validar-produto.js", "utf8");
const admin = fs.readFileSync("scripts/admin-produtos.js", "utf8").replace(/carregarAdmin\(\);\s*$/, "");
const exemplo = {
  id: "1", nome: "Bola de Futebol", descricao: "Bola para treinos.", preco: 89.90,
  estoque: 5, modalidade: "Futebol", categoria: "Bolas",
  imagem: "assets/Imagens/Futebol/bola-de-futebol-profissional.jpg",
  destaque: true, createdAt: "2026-11-27T12:00:00.000Z"
};

function contexto(fetch) {
  return vm.createContext({ fetch, AbortController, setTimeout, clearTimeout, URL, TypeError });
}

test("serviço: GET, POST, PUT, DELETE e falhas HTTP/JSON/rede", async function () {
  const chamadas = [];
  const ctx = contexto(async function (url, options) {
    chamadas.push({url, options});
    return Response.json([exemplo]);
  });
  vm.runInContext(api, ctx);
  assert.equal((await vm.runInContext("listarProdutos()", ctx)).length, 1);
  await vm.runInContext('criarProduto({nome:"Teste"})', ctx);
  await vm.runInContext('editarProduto("1", {preco:10})', ctx);
  await vm.runInContext('excluirProduto("1")', ctx);
  assert.equal(chamadas[1].options.method, "POST");
  assert.equal(JSON.parse(chamadas[2].options.body).preco, 10);
  assert.equal(chamadas[3].options.method, "DELETE");
  for (const status of [400, 404, 429, 500]) {
    ctx.fetch = async function () { return new Response("erro", {status}); };
    await assert.rejects(vm.runInContext("listarProdutos()", ctx));
    await assert.rejects(vm.runInContext('excluirProduto("1")', ctx));
  }
  ctx.fetch = async function () { return new Response("não é JSON"); };
  await assert.rejects(vm.runInContext("listarProdutos()", ctx), /dados inválidos/);
  ctx.fetch = async function () { return Response.json({}); };
  await assert.rejects(vm.runInContext("listarProdutos()", ctx), /lista de produtos/);
  ctx.fetch = async function () { throw new TypeError("Network"); };
  await assert.rejects(vm.runInContext("listarProdutos()", ctx), /conectar/);
  ctx.fetch = async function () { const erro = new Error(); erro.name = "AbortError"; throw erro; };
  await assert.rejects(vm.runInContext("listarProdutos()", ctx), /demorou/);
});

test("validação: campos, números, estoque inteiro e endereços de imagem", function () {
  const ctx = contexto();
  vm.runInContext(validacao, ctx);
  ctx.produto = {...exemplo};
  assert.equal(vm.runInContext("validarProduto(produto)", ctx), "");
  for (const alteracao of [
    {nome:"   "}, {descricao:"  "}, {preco:-1}, {preco:NaN}, {estoque:1.5},
    {estoque:-1}, {categoria:""}, {modalidade:""}, {destaque:"true"},
    {imagem:"javascript:alert(1)"}, {imagem:"assets/Imagens/../arquivo"}
  ]) {
    ctx.produto = {...exemplo, ...alteracao};
    assert.notEqual(vm.runInContext("validarProduto(produto)", ctx), "");
  }
  ctx.produto = {...exemplo, preco:0, estoque:0, imagem:"https://example.com/bola.jpg"};
  assert.equal(vm.runInContext("validarProduto(produto)", ctx), "");
});

// DOM mínimo para testar os eventos do painel sem enviar dados à MockAPI.
function elemento() {
  return {
    value:"", options:[{value:""}], children:[], disabled:false, dataset:{},
    classList:{add() {}}, setAttribute() {}, addEventListener() {}, focus() {},
    appendChild(item) { this.children.push(item); },
    add(item) { this.options.push(item); },
    set textContent(value) { this.texto=value; this.children=[]; },
    get textContent() { return this.texto || ""; }
  };
}

test("painel: cadastro, edição, filtros, exclusão e preservação em falhas", async function () {
  let banco = [{...exemplo}];
  let falhar = false;
  let posts = 0;
  const elementos = {};
  const campos = {};
  for (const nome of ["nome","descricao","preco","estoque","categoria","modalidade","imagem","destaque"]) {
    campos[nome] = elemento();
  }
  const form = elemento();
  form.elements = campos;
  form.reportValidity = function () { return true; };
  form.reset = function () { for (const nome in campos) campos[nome].value=""; };
  elementos[".product-form"] = form;
  elementos["#modelo-admin"] = {content:{cloneNode() {
    const nodes = {};
    return {querySelector(selector) { return nodes[selector] || (nodes[selector]=elemento()); }};
  }}};
  const document = {
    querySelector(selector) { return elementos[selector] || (elementos[selector]=elemento()); },
    querySelectorAll() { return Object.values(campos); },
    createElement() { return elemento(); }
  };
  const ctx = contexto(async function (url, options) {
    if (falhar) return new Response("", {status:500});
    const metodo = options.method;
    if (metodo === "POST") {
      posts++;
      const produto = {id:"2", ...JSON.parse(options.body)};
      banco.push(produto);
      return Response.json(produto);
    }
    if (metodo === "PUT") {
      banco[1] = {...banco[1], ...JSON.parse(options.body)};
      return Response.json(banco[1]);
    }
    if (metodo === "DELETE") {
      banco = banco.filter(function (p) {return !url.endsWith("/"+p.id);});
      return new Response(null, {status:204});
    }
    return Response.json(banco);
  });
  ctx.document = document;
  ctx.window = {confirm() { return true; }};
  ctx.Option = function (texto, valor) { this.value=valor; };
  ctx.imagensProdutos = {};
  ctx.buscarImagemProduto = function (p) { return p.imagem; };
  vm.runInContext(api+"\n"+validacao+"\n"+admin, ctx);
  await vm.runInContext("carregarAdmin()", ctx);
  assert.equal(elementos[".product-list"].children.length, 1);
  assert.equal(elementos["#estoque-baixo"].textContent, 1);

  function preencher() {
    for (const nome in campos) campos[nome].value=String(exemplo[nome]);
    campos.destaque.value="sim";
  }
  const submit = 'salvarProdutoAdmin({preventDefault:function(){}})';
  preencher();
  falhar = true;
  await vm.runInContext(submit, ctx);
  assert.equal(campos.nome.value, exemplo.nome);
  assert.equal(posts, 0);
  assert.equal(campos.nome.disabled, false);
  falhar = false;
  await Promise.all([vm.runInContext(submit, ctx), vm.runInContext(submit, ctx)]);
  assert.equal(posts, 1);
  assert.equal(banco.length, 2);
  assert.equal(typeof banco[1].preco, "number");
  assert.equal(banco[1].destaque, true);
  assert.equal(campos.nome.value, "");

  ctx.alvo=banco[1];
  vm.runInContext("preencherFormulario(alvo)",ctx);
  campos.preco.value="120";
  const dataOriginal=banco[1].createdAt;
  await vm.runInContext(submit,ctx);
  assert.equal(banco[1].preco,120);
  assert.equal(banco[1].createdAt,dataOriginal);
  falhar=true;
  await vm.runInContext("removerProdutoAdmin(alvo)",ctx);
  assert.equal(elementos[".product-list"].children.length,2);
  falhar=false;
  ctx.window.confirm=function(){return false;};
  await vm.runInContext("removerProdutoAdmin(alvo)",ctx);
  assert.equal(banco.length,2);
  ctx.window.confirm=function(){return true;};
  await vm.runInContext("removerProdutoAdmin(alvo)",ctx);
  assert.equal(banco.length,1);

  elementos["#product-search"].value="inexistente";
  vm.runInContext("mostrarListaAdmin()",ctx);
  assert.equal(elementos[".product-list"].children.length,0);
  assert.match(elementos["#mensagem-lista"].textContent,/Nenhum produto/);
});

test("loja: erro de consulta, nova tentativa e lista vazia", async function () {
  const nodes = {};
  const ctx = contexto();
  ctx.document = {
    body: {dataset:{pagina:"home"}},
    querySelector(selector) {return nodes[selector] || (nodes[selector]=elemento());}
  };
  ctx.listarProdutos = async function () {throw new Error("Sem conexão");};
  const codigo = fs.readFileSync("scripts/exibir-produtos.js", "utf8").replace(/carregarProdutos\(\);\s*$/, "");
  vm.runInContext(codigo, ctx);
  await vm.runInContext("carregarProdutos()", ctx);
  assert.equal(nodes["#mensagem-produtos"].textContent,"Sem conexão");
  assert.equal(nodes["#repetir-produtos"].hidden,false);
  ctx.listarProdutos = async function () {return [];};
  await vm.runInContext("carregarProdutos()", ctx);
  assert.equal(nodes["#repetir-produtos"].hidden,true);
  assert.match(nodes["#mensagem-produtos"].textContent,/Nenhum produto/);
});

