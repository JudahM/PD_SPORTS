# PD SPORTS — integração dos dois recursos de produtos

Abra `Index.html` pelo Live Server, na raiz do projeto. As pastas seguem o Git: `assets/Imagens`, `assets/icones`, `styles`. Não mantenha duplicatas em maiúsculas.

## MockAPI

- `Produtos`: https://6afc437f892984c4494b42d8.mockapi.io/Pd-Sports/Produtos
- `Produtos-02`: https://6afc437f892984c4494b42d8.mockapi.io/Pd-Sports/Produtos-02

`listarProdutos()` consulta os dois recursos em paralelo e reúne os resultados. Se um recurso falhar, a consulta inteira falha: evita interpretar registros ausentes de uma base indisponível como excluídos. Se houver 100 + 35 registros, o catálogo sem filtros deve exibir 135. A Home mantém o limite de 20 destaques (ou produtos comuns se não houver destaque).

Os IDs do primeiro recurso continuam iguais. Os do segundo têm o prefixo `Produtos-02:` exclusivamente no front-end, para evitar colisões nos detalhes, carrinho, edição e exclusão. Ex.: `buscarProduto("1")` consulta o primeiro recurso; `buscarProduto("Produtos-02:1")` consulta o segundo. Os IDs originais na API não são modificados. Novos produtos são cadastrados no primeiro recurso com espaço disponível, até 100 por recurso, consultando a ocupação antes de enviar POST. Nenhum POST é repetido automaticamente.

## Catálogo e carrinho

Os links de esportes do header continuam usando `?categoria=...` por compatibilidade com a navegação anterior (esse parâmetro seleciona a modalidade). O select Categoria filtra o campo `categoria` do produto, e pode ser combinado com modalidade, pesquisa por nome e preço. Limpar filtros restaura o catálogo completo.

O carrinho utiliza `pd_sports_carrinho` no localStorage e sincroniza preços e estoques automaticamente ao abrir a página. Finalizar Compra remove os itens selecionados e disponíveis, atualiza os totais e abre um modal. Itens não selecionados e salvos para depois são preservados. É uma simulação sem cobrança, frete, pedido real ou baixa de estoque na API.

## Área ADM

O formulário vem primeiro, seguido dos filtros, indicadores e grade de produtos (2 colunas no mobile, 3 no tablet e 4 no desktop). Editar leva ao formulário; Excluir pede confirmação. O formulário aceita caminho de imagem existente ou URL pública, com prévia e rascunho local. Não realiza upload. Não existe botão Atualizar lista: a consulta inicial e as alterações confirmadas atualizam a interface. Em falhas de gravação incertas, o painel tenta conferir a lista automaticamente e exige recarregar a página antes de repetir, para reduzir o risco de duplicidade.

## Teste manual

1. Abra o catálogo e confira os 135 produtos, se os dois recursos estiverem preenchidos.
2. Selecione um esporte no header e uma categoria no filtro; ordene por preço e limpe os filtros.
3. Adicione produtos das duas bases, abra detalhes, altere quantidades, remova e finalize a compra demonstrativa. Recarregue o carrinho.
4. Na ADM, cadastre, edite e exclua apenas um produto de teste. Confira o recurso correto.
5. Teste a interface mobile e desktop.

Testes das imagens sem acesso à API real: `node --test tests/imagens-produtos.test.cjs`.

A área administrativa continua aberta, sem autenticação. Use dados fictícios. Não publique como loja real com pagamentos.


## Imagens publicadas no Vercel

Os produtos continuam vindo dos recursos Produtos e Produtos-02. A imagem exibida vem
exclusivamente do campo `imagem` de cada registro, sem substituir produtos por ID.
O navegador baixa o arquivo no endereço retornado pela API; a MockAPI armazena a URL,
não o arquivo de imagem. Banners e imagens de navegação continuam sendo conteúdo do site.

Exemplo do campo imagem:
`https://pd-sports-three.vercel.app/assets/Imagens/Futebol/bola-de-futebol-profissional.jpg`

O painel converte caminhos em `assets/Imagens/` para URLs públicas antes de salvar,
inclusive quando aberto no Live Server. URLs HTTP(S) já completas são preservadas.
Os nomes das pastas e arquivos precisam respeitar maiúsculas e minúsculas.
Para mudar o domínio no futuro, ajuste URL_SITE_IMAGENS e os endereços salvos na API.
Uma imagem inválida não é substituída pela imagem de outro produto; a loja apresenta
seu aviso/fallback de imagem indisponível.

