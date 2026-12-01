/* Interface do carrinho: usa as classes existentes da página. */
(() => {
    const lista = document.querySelector("#lista-carrinho");
    const salvos = document.querySelector("#lista-salvos");
    const modelo = document.querySelector("#modelo-item-carrinho");
    const mensagem = document.querySelector("#mensagem-carrinho");
    const estadoApi = document.querySelector("#estado-api-carrinho");
    const finalizar = document.querySelector("#finalizar-carrinho");
    let itens = [];
    let consultando = false;
    let apiConfirmada = false;
    let produtosRecomendados = [];

    function avisar(texto) { mensagem.textContent = texto; }

    function renderizarItem(item, indice) {
        const card = modelo.content.cloneNode(true);
        const artigo = card.querySelector("article");
        artigo.dataset.id = item.id;
        const titulo = card.querySelector("h3");
        titulo.id = `item-carrinho-${indice}`;
        artigo.setAttribute("aria-labelledby", titulo.id);
        titulo.querySelector("a").textContent = item.nome;
        titulo.querySelector("a").href = `detalhes.html?id=${encodeURIComponent(item.id)}`;
        const selecao = card.querySelector(".selecao-produto");
        selecao.checked = item.selecionado && !item.salvo && item.estoque >= item.quantidade;
        selecao.disabled = item.salvo || item.estoque < item.quantidade;
        selecao.setAttribute("aria-labelledby", titulo.id);
        const foto = card.querySelector("img");
        foto.src = Carrinho.caminhoImagem(item, "../", true);
        foto.alt = item.nome;
        foto.onerror = () => { foto.onerror = null; foto.src = "../assets/Imagens/Banner/banner.jpg"; };
        card.querySelector(".estoque-item").textContent = item.estoque > 0 ? `Estoque: ${item.estoque}` : "Produto indisponível";
        card.querySelector(".preco").textContent = Carrinho.moeda(Math.round(item.preco * 100) * item.quantidade / 100);
        card.querySelector(".preco-unitario").textContent = `${Carrinho.moeda(item.preco)} / un.`;
        const campo = card.querySelector("[data-acao='quantidade']");
        campo.value = item.quantidade;
        campo.max = item.estoque;
        campo.disabled = item.salvo || item.estoque === 0;
        campo.setAttribute("aria-label", `Quantidade de ${item.nome}`);
        card.querySelector("[data-acao='menos']").disabled = campo.disabled || item.quantidade <= 1;
        card.querySelector("[data-acao='mais']").disabled = campo.disabled || item.quantidade >= item.estoque;
        const guardar = card.querySelector("[data-acao='guardar']");
        guardar.textContent = item.salvo ? "Mover para carrinho" : "Salvar para depois";
        guardar.disabled = item.salvo && item.estoque < item.quantidade;
        card.querySelector("[data-acao='remover']").setAttribute("aria-label", `Excluir ${item.nome} do carrinho`);
        guardar.setAttribute("aria-label", `${guardar.textContent}: ${item.nome}`);
        return card;
    }

    function renderizar() {
        const foco = document.activeElement;
        const idFoco = foco?.closest("[data-id]")?.dataset.id;
        const acaoFoco = foco?.dataset.acao;
        lista.replaceChildren();
        salvos.replaceChildren();
        itens.forEach((item, i) => (item.salvo ? salvos : lista).append(renderizarItem(item, i)));
        document.querySelector("#carrinho-vazio").hidden = itens.some((item) => !item.salvo);
        document.querySelector("#secao-salvos").hidden = !itens.some((item) => item.salvo);
        const { quantidade, subtotal } = Carrinho.calcular(itens);
        document.querySelector("#itens-selecionados").textContent = `${quantidade} item(ns) selecionado(s)`;
        document.querySelector("#quantidade-resumo").textContent = `${quantidade} produto(s)`;
        document.querySelector("#subtotal-carrinho").textContent = Carrinho.moeda(subtotal);
        document.querySelector("#total-carrinho").textContent = Carrinho.moeda(subtotal);
        finalizar.disabled = consultando || !apiConfirmada || quantidade === 0;
        if (idFoco && acaoFoco) {
            const artigo = [...document.querySelectorAll(".item-carrinho[data-id]")].find((el) => el.dataset.id === idFoco);
            artigo?.querySelector(`[data-acao='${acaoFoco}']:not(:disabled)`)?.focus({ preventScroll: true });
        }
    }

    function executar(evento) {
        const controle = evento.target.closest("[data-acao]");
        const id = controle?.closest("[data-id]")?.dataset.id;
        if (!controle || !id || controle.disabled) return;
        const acao = controle.dataset.acao;
        if (evento.type === "change" && !["quantidade", "selecionar"].includes(acao)) return;
        if (evento.type === "click" && ["quantidade", "selecionar"].includes(acao)) return;
        try {
            const item = Carrinho.ler().find((registro) => registro.id === id);
            if (!item) throw new Error("Produto não encontrado no carrinho.");
            switch (acao) {
                case "mais": itens = Carrinho.quantidade(id, item.quantidade + 1); break;
                case "menos": itens = Carrinho.quantidade(id, item.quantidade - 1); break;
                case "quantidade": itens = Carrinho.quantidade(id, controle.valueAsNumber); break;
                case "remover": itens = Carrinho.remover(id); break;
                case "selecionar": itens = Carrinho.selecionar(id, controle.checked); break;
                case "guardar": itens = Carrinho.guardar(id, !item.salvo); break;
            }
            avisar(acao === "remover" ? "Produto removido." : "Carrinho atualizado.");
        } catch (erro) { avisar(erro.message || "Não foi possível salvar o carrinho."); }
        renderizar();
        renderizarRecomendacoes();
    }

    function renderizarRecomendacoes() {
        const grade = document.querySelector("#lista-recomendacoes");
        const template = document.querySelector("#modelo-recomendacao");
        grade.replaceChildren();
        const ids = new Set(itens.map((item) => item.id));
        produtosRecomendados.filter((p) => p.estoque > 0 && !ids.has(String(p.id))).slice(0, 4).forEach((p) => {
            const card = template.content.cloneNode(true);
            card.querySelector("img").src = Carrinho.caminhoImagem(p, "../");
            card.querySelector("img").alt = p.nome;
            card.querySelector("img").onerror = function () { this.onerror = null; this.src = "../assets/Imagens/Banner/banner.jpg"; };
            card.querySelector("h3").textContent = p.nome;
            card.querySelector(".marca").textContent = p.modalidade;
            card.querySelector(".preco").textContent = Carrinho.moeda(p.preco);
            card.querySelector("a").href = `detalhes.html?id=${encodeURIComponent(p.id)}`;
            grade.append(card);
        });
        document.querySelector("#recomendados").hidden = !grade.children.length;
    }

    async function carregar() {
        if (consultando) return;
        consultando = true;
        apiConfirmada = false;
        estadoApi.textContent = "Conferindo dados no MockAPI...";
        try {
            itens = Carrinho.ler();
            renderizar();
            avisar("Conferindo preços e estoque...");
            const produtos = await listarProdutos();
            itens = Carrinho.atualizarProdutos(produtos);
            produtosRecomendados = produtos;
            apiConfirmada = true;
            estadoApi.textContent = "";
            avisar("");
        } catch (erro) {
            estadoApi.textContent = "Modo provisório: preços e estoque não confirmados.";
            avisar("Não foi possível atualizar pela API. Os valores salvos são provisórios. " + (erro.message || ""));
        } finally {
            consultando = false;
            renderizar();
            renderizarRecomendacoes();
        }
    }

    [lista, salvos].forEach((el) => {
        el.addEventListener("click", executar);
        el.addEventListener("change", executar);
    });
    finalizar.addEventListener("click", () => {
        if (consultando || !apiConfirmada) return;
        try {
            itens = Carrinho.finalizar();
            avisar("");
            renderizar();
            renderizarRecomendacoes();
            document.querySelector("#modal-compra").showModal();
        } catch (erro) { avisar(erro.message || "Não foi possível finalizar a compra."); }
    });
    window.addEventListener("storage", (event) => {
        if (event.key === "pd_sports_carrinho" || event.key === null) carregar();
    });
    window.addEventListener("pageshow", (event) => { if (event.persisted) carregar(); });
    carregar();
})();
