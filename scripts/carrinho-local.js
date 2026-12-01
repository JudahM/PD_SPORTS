/* Persistência compartilhada pela Home, Catálogo, Detalhes e Carrinho. */
const Carrinho = (() => {
    const CHAVE = "pd_sports_carrinho";
    const moeda = (valor) => Number(valor).toLocaleString("pt-BR", {
        style: "currency", currency: "BRL"
    });

    // Guarda o caminho relativo à raiz, não à página que fez a inclusão.
    function caminhoCanonico(caminho) {
        const texto = String(caminho || "").trim();
        if (/^https?:\/\//i.test(texto)) return texto;
        const local = texto.replace(/^(?:\.\.\/|\.\/|\/)+/, "");
        return /^assets\/Imagens\//i.test(local) && !local.split("/").includes("..")
            ? local.replace(/^assets\/Imagens\//i, "assets/Imagens/") : "";
    }

    function caminhoImagem(produto, prefixo = "", imagemJaResolvida = false) {
        const origem = imagemJaResolvida ? produto.imagem : buscarImagemProduto(produto);
        const caminho = caminhoCanonico(origem);
        if (/^https?:\/\//i.test(caminho)) return caminho;
        return prefixo + (caminho || "assets/Imagens/Banner/banner.jpg");
    }

    function normalizar(item) {
        if (!item || item.id == null || !String(item.id).trim() ||
            typeof item.nome !== "string" || item.preco == null ||
            !Number.isFinite(Number(item.preco)) || Number(item.preco) < 0 ||
            !Number.isSafeInteger(Number(item.quantidade)) || Number(item.quantidade) < 1 ||
            !Number.isSafeInteger(Number(item.estoque)) || Number(item.estoque) < 0) return null;
        return {
            id: String(item.id), nome: item.nome, preco: Number(item.preco),
            imagem: caminhoCanonico(item.imagem), estoque: Number(item.estoque),
            quantidade: Number(item.quantidade), selecionado: item.selecionado !== false,
            salvo: item.salvo === true
        };
    }

    function ler() {
        const dados = localStorage.getItem(CHAVE);
        if (!dados) return [];
        let lista;
        try { lista = JSON.parse(dados); } catch { return []; }
        if (!Array.isArray(lista)) return [];
        const porId = new Map();
        for (const registro of lista) {
            const item = normalizar(registro);
            if (item && !porId.has(item.id)) porId.set(item.id, item);
        }
        return [...porId.values()];
    }

    function salvar(itens) {
        // Se o navegador bloquear a gravação, a exceção chega à interface.
        localStorage.setItem(CHAVE, JSON.stringify(itens));
    }

    function adicionar(produto) {
        const item = normalizar({ ...produto, quantidade: 1,
            imagem: caminhoImagem(produto), selecionado: true, salvo: false });
        if (!item || item.estoque === 0) throw new Error("Produto sem estoque disponível.");
        const itens = ler();
        const anterior = itens.find((registro) => registro.id === item.id);
        if (anterior) {
            const quantidade = anterior.salvo ? anterior.quantidade : anterior.quantidade + 1;
            if (quantidade > item.estoque) throw new Error(`Limite de estoque atingido (${item.estoque}).`);
            Object.assign(anterior, item, { quantidade });
        } else itens.push(item);
        salvar(itens);
        return itens;
    }

    function alterar(id, atualizar) {
        const itens = ler();
        const item = itens.find((registro) => registro.id === String(id));
        if (!item) throw new Error("Produto não encontrado no carrinho.");
        atualizar(item);
        salvar(itens);
        return itens;
    }

    function quantidade(id, valor) {
        return alterar(id, (item) => {
            if (!Number.isSafeInteger(valor) || valor < 1 || valor > item.estoque) {
                throw new Error(`Informe uma quantidade entre 1 e ${item.estoque}.`);
            }
            item.quantidade = valor;
        });
    }

    function remover(id) {
        const itens = ler().filter((item) => item.id !== String(id));
        salvar(itens);
        return itens;
    }

    function selecionar(id, selecionado) {
        return alterar(id, (item) => { item.selecionado = Boolean(selecionado); });
    }

    function guardar(id, salvo) {
        return alterar(id, (item) => {
            if (!salvo && item.estoque < item.quantidade) throw new Error("Quantidade indisponível em estoque.");
            item.salvo = Boolean(salvo);
            item.selecionado = !salvo;
        });
    }

    // Atualiza os snapshots com os produtos do MockAPI. Mantém itens removidos
    // da API no carrinho para que possam ser excluídos pelo usuário.
    function atualizarProdutos(produtos) {
        const porId = new Map(produtos.map((produto) => [String(produto.id), produto]));
        const itens = ler().map((item) => {
            const produto = porId.get(item.id);
            if (!produto) return { ...item, estoque: 0, selecionado: false };
            const atualizado = normalizar({ ...item, ...produto, quantidade: item.quantidade,
                imagem: caminhoImagem(produto), selecionado: item.selecionado, salvo: item.salvo });
            if (!atualizado) return { ...item, estoque: 0, selecionado: false };
            if (atualizado.estoque > 0) atualizado.quantidade = Math.min(atualizado.quantidade, atualizado.estoque);
            else atualizado.selecionado = false;
            return atualizado;
        });
        salvar(itens);
        return itens;
    }

    // Finaliza apenas os itens selecionados e disponíveis; preserva salvos e não selecionados.
    function finalizar() {
        const itens = ler();
        if (!calcular(itens).quantidade) throw new Error("Selecione produtos disponíveis para finalizar.");
        const restantes = itens.filter(item => item.salvo || !item.selecionado || item.estoque < item.quantidade);
        salvar(restantes);
        return restantes;
    }

    function calcular(itens) {
        // Trabalha em centavos para evitar erros de ponto flutuante.
        const selecionados = itens.filter((item) => !item.salvo && item.selecionado && item.estoque >= item.quantidade);
        const centavos = selecionados.reduce((total, item) => total + Math.round(item.preco * 100) * item.quantidade, 0);
        return { quantidade: selecionados.reduce((total, item) => total + item.quantidade, 0), subtotal: centavos / 100 };
    }

    return { ler, salvar, adicionar, quantidade, remover, selecionar, guardar, atualizarProdutos, finalizar, calcular, moeda, caminhoImagem };
})();
