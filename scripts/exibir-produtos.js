
/* =========================================
   ELEMENTOS DO DOM
========================================= */

const listaProdutos = document.querySelector("#lista-produtos");
const modeloProduto = document.querySelector("#modelo-produto");
const tituloProdutos = document.querySelector("#titulo-produtos");
const mensagemProdutos = document.querySelector("#mensagem-produtos");
const repetirProdutos = document.querySelector("#repetir-produtos");

const pagina = document.body.dataset.pagina;

const inputBusca = document.querySelector(".barra-busca input[type='search']");
const formBusca = document.querySelector(".barra-busca");
const filtroModalidade = document.querySelector("#filtro-modalidade");
const ordenarPreco = document.querySelector("#ordenar-preco");
const btnLimparFiltros = document.querySelector("#limpar-filtros");
const contadorResultados = document.querySelector("#contador-resultados");
const linksCategorias = document.querySelectorAll(".categorias-pilulas a");


/* =========================================
   ESTADO E CONFIGURAÇÕES
========================================= */

let carregandoProdutos = false;
let produtosCarregados = false;
let produtosJaConsultados = false;
let todosProdutos = [];

let caminhoRaiz = "";
let caminhoDetalhes = "Paginas/detalhes.html";

if (pagina === "catalogo") {
    caminhoRaiz = "../";
    caminhoDetalhes = "detalhes.html";
}


/* =========================================
   FUNÇÕES AUXILIARES
========================================= */

function normalizarTexto(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/-/g, " ")
        .toLowerCase()
        .trim();
}



function selecionarModalidade(modalidade) {
    if (!filtroModalidade) return false;

    const modalidadeNormalizada = normalizarTexto(modalidade);

    const opcao = Array.from(filtroModalidade.options).find(
        (opt) => normalizarTexto(opt.value) === modalidadeNormalizada
    );

    if (opcao) {
        filtroModalidade.value = opcao.value;
        return true;
    }

    return false;
}


/* =========================================
   RENDERIZAÇÃO DOS PRODUTOS
========================================= */

// Reaparece ao retornar à área visível. Sem animação quando o usuário prefere movimento reduzido.
const observadorCards = typeof IntersectionObserver === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? new IntersectionObserver(entradas => entradas.forEach(entrada => {
        entrada.target.classList.toggle("card-visivel", entrada.isIntersecting);
    }), { threshold: 0.04 }) : null;

function limparCards() {
    if (observadorCards) listaProdutos.querySelectorAll(".card-produto").forEach(card => observadorCards.unobserve(card));
    listaProdutos.textContent = "";
}

function adicionarCard(produto) {
    const card = modeloProduto.content.cloneNode(true);

    const linkImagem = card.querySelector("figure a");
    const imagem = card.querySelector("figure a img");
    const linkTitulo = card.querySelector("h3 a");
    const preco = card.querySelector(".preco");

    const urlDetalhes =
        `${caminhoDetalhes}?id=${encodeURIComponent(produto.id)}`;

    const caminhoImagem = Carrinho.caminhoImagem(produto, caminhoRaiz);

    linkImagem.href = urlDetalhes;
    linkTitulo.href = urlDetalhes;
    const linkDetalhes = card.querySelector(".btn-detalhes");
    if (linkDetalhes) linkDetalhes.href = urlDetalhes;

    imagem.src = caminhoImagem;
    imagem.alt = produto.nome;

    imagem.onerror = function () {
        this.onerror = null;
        this.src = caminhoRaiz + "assets/Imagens/Banner/banner.jpg";
        this.alt = "Imagem indisponível: " + produto.nome;
    };

    linkTitulo.textContent = produto.nome;

    preco.textContent = Number(produto.preco).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    card.querySelector("article").dataset.id = produto.id;

    card.querySelectorAll(".btn-adicionar, .btn-carrinho").forEach((botao) => {
        botao.disabled = produto.estoque <= 0;
        botao.setAttribute("aria-label", `Adicionar ${produto.nome} ao carrinho`);
        if (botao.classList.contains("btn-adicionar") && botao.disabled) botao.textContent = "Esgotado";
        botao.addEventListener("click", () => {
            const feedback = document.querySelector("#feedback-carrinho");
            try {
                Carrinho.adicionar(produto);
                if (feedback) feedback.textContent = `${produto.nome} adicionado ao carrinho!`;
            } catch (erro) {
                if (feedback) feedback.textContent = erro.message || "Não foi possível adicionar o produto.";
            }
        });
    });
    const artigo = card.querySelector("article");
    if (observadorCards) {
        artigo.classList.add("card-animado");
        observadorCards.observe(artigo);
    }
    listaProdutos.appendChild(card);
}


/* =========================================
   CATEGORIA ATIVA
========================================= */

function marcarCategoriaAtiva(modalidadeAtiva) {
    const alvo = normalizarTexto(modalidadeAtiva);

    linksCategorias.forEach((link) => {
        const url = new URL(link.href, window.location.href);

        const catLink = normalizarTexto(
            url.searchParams.get("categoria")
        );

        link.classList.toggle(
            "ativo",
            Boolean(alvo) && catLink === alvo
        );
    });
}


/* =========================================
   FILTROS E ORDENAÇÃO
========================================= */

function aplicarFiltrosEOrdenacao() {
    if (
        pagina !== "catalogo" ||
        carregandoProdutos ||
        !produtosCarregados
    ) {
        return;
    }

    const termoBusca = normalizarTexto(
        inputBusca ? inputBusca.value : ""
    );

    const modalidadeSelecionada = normalizarTexto(
        filtroModalidade ? filtroModalidade.value : ""
    );

    const criterioOrdenacao = ordenarPreco
        ? ordenarPreco.value
        : "padrao";

    const filtrados = todosProdutos.filter((produto) => {
        const correspondeNome =
            !termoBusca ||
            normalizarTexto(produto.nome).includes(termoBusca);

        const correspondeModalidade =
            !modalidadeSelecionada ||
            normalizarTexto(produto.modalidade) === modalidadeSelecionada;

        return correspondeNome && correspondeModalidade;
    });

    // Ordenação por preço

    if (criterioOrdenacao === "menor-preco") {
        filtrados.sort(
            (a, b) => Number(a.preco) - Number(b.preco)
        );
    } else if (criterioOrdenacao === "maior-preco") {
        filtrados.sort(
            (a, b) => Number(b.preco) - Number(a.preco)
        );
    }

    // Atualização da categoria ativa

    marcarCategoriaAtiva(modalidadeSelecionada);

    if (tituloProdutos) {
        if (modalidadeSelecionada && filtroModalidade) {
            const opcaoSelecionada = filtroModalidade.selectedOptions[0];

            tituloProdutos.textContent = opcaoSelecionada
                ? `Produtos — ${opcaoSelecionada.textContent}`
                : "Catálogo de Produtos";
        } else {
            tituloProdutos.textContent = "Catálogo de Produtos";
        }
    }

    // Limpeza da listagem anterior

    limparCards();

    if (mensagemProdutos) {
        mensagemProdutos.textContent = "";
        mensagemProdutos.setAttribute("role", "status");
    }

    // Nenhum resultado encontrado

    if (filtrados.length === 0) {
        const mensagem =
            "Nenhum produto encontrado com os filtros selecionados.";

        if (mensagemProdutos) {
            mensagemProdutos.textContent = mensagem;
        } else {
            listaProdutos.textContent = mensagem;
        }
    } else {
        filtrados.forEach((produto) => adicionarCard(produto));
    }

    // Atualização do contador

    if (contadorResultados) {
        contadorResultados.textContent =
            `${filtrados.length} produto(s) encontrado(s)`;
    }
}


/* =========================================
   PARÂMETROS DA URL
========================================= */

function lerParametrosUrlCatalogo() {
    const params = new URLSearchParams(window.location.search);

    const categoriaUrl = params.get("categoria");
    const buscaUrl = params.get("busca");

    if (categoriaUrl) {
        selecionarModalidade(categoriaUrl);
    }

    if (buscaUrl && inputBusca) {
        inputBusca.value = buscaUrl;
    }
}


/* =========================================
   EVENTOS DE BUSCA E FILTROS
========================================= */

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
        filtroModalidade?.addEventListener(
            "change",
            aplicarFiltrosEOrdenacao
        );

        ordenarPreco?.addEventListener(
            "change",
            aplicarFiltrosEOrdenacao
        );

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

                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                if (categoria && selecionarModalidade(categoria)) {
                    event.preventDefault();
                    aplicarFiltrosEOrdenacao();
                }
            });
        });
    }
}


/* =========================================
   CARREGAMENTO DOS PRODUTOS
========================================= */

async function carregarProdutos() {
    if (
        carregandoProdutos ||
        !listaProdutos ||
        !modeloProduto
    ) {
        return;
    }

    carregandoProdutos = true;
    produtosCarregados = false;

    limparCards();
    listaProdutos.setAttribute("aria-busy", "true");

    if (mensagemProdutos) {
        mensagemProdutos.textContent = "Carregando produtos...";
        mensagemProdutos.setAttribute("role", "status");
    } else {
        listaProdutos.textContent = "Carregando produtos...";
    }

    if (repetirProdutos) {
        repetirProdutos.hidden = true;
    }

    if (contadorResultados) {
        contadorResultados.textContent = "";
    }

    try {
        const produtos = await listarProdutos();

        if (!Array.isArray(produtos)) {
            throw new Error("Resposta inválida da API de produtos.");
        }

        todosProdutos = produtos;

        if (mensagemProdutos) {
            mensagemProdutos.textContent = "";
        }

        limparCards();

        // CATÁLOGO

        if (pagina === "catalogo") {
            if (filtroModalidade) {
                const valores = new Set(Array.from(filtroModalidade.options, o => normalizarTexto(o.value)));
                for (const produto of todosProdutos) {
                    const modalidade = normalizarTexto(produto.modalidade);
                    if (modalidade && !valores.has(modalidade)) {
                        filtroModalidade.add(new Option(produto.modalidade, produto.modalidade));
                        valores.add(modalidade);
                    }
                }
                const categoriaUrl = new URLSearchParams(window.location.search).get("categoria");
                if (!filtroModalidade.value && categoriaUrl && !produtosJaConsultados) selecionarModalidade(categoriaUrl);
            }
            produtosJaConsultados = true;
            produtosCarregados = true;
        }

        // HOME

        else {
            const destaques = todosProdutos.filter(
                (produto) => produto.destaque === true
            );

            let produtosExibidos = todosProdutos;

            if (tituloProdutos) {
                tituloProdutos.textContent = "Produtos";
            }

            if (pagina === "home" && destaques.length > 0) {
                produtosExibidos = destaques;

                if (tituloProdutos) {
                    tituloProdutos.textContent = "Produtos em destaque";
                }
            }

            // Limite provisório mantido na Home

            for (
                let i = 0;
                i < produtosExibidos.length && i < 20;
                i++
            ) {
                adicionarCard(produtosExibidos[i]);
            }

            if (produtosExibidos.length === 0) {
                if (mensagemProdutos) {
                    mensagemProdutos.textContent =
                        "Nenhum produto cadastrado.";
                } else {
                    listaProdutos.textContent =
                        "Nenhum produto cadastrado.";
                }
            }

            produtosCarregados = true;
        }

    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);

        todosProdutos = [];
        produtosCarregados = false;
        limparCards();

        const mensagem = erro.message ||
            "Não foi possível carregar os produtos no momento.";

        if (mensagemProdutos) {
            mensagemProdutos.textContent = mensagem;
            mensagemProdutos.setAttribute("role", "alert");
        } else {
            listaProdutos.textContent = mensagem;
        }

        if (repetirProdutos) {
            repetirProdutos.hidden = false;
        }

    } finally {
        listaProdutos.setAttribute("aria-busy", "false");
        carregandoProdutos = false;
    }

    // Aplica os filtros após finalizar o carregamento

    if (pagina === "catalogo" && produtosCarregados) {
        try { aplicarFiltrosEOrdenacao(); }
        catch (erro) {
            produtosCarregados = false;
            limparCards();
            if (mensagemProdutos) { mensagemProdutos.textContent = erro.message; mensagemProdutos.setAttribute("role", "alert"); }
            if (repetirProdutos) repetirProdutos.hidden = false;
        }
    }
}


/* =========================================
   INICIALIZAÇÃO
========================================= */

if (pagina === "catalogo") {
    lerParametrosUrlCatalogo();
}

configurarEventosBusca();

repetirProdutos?.addEventListener("click", carregarProdutos);

carregarProdutos();
