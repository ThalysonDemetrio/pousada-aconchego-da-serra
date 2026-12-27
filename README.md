# Site da Pousada Aconchego da Serra – Bananeiras/PB

Página única, estática, que apresenta a pousada e leva o pedido de reserva para o WhatsApp. Não há back-end, banco nem etapa de build.

## Requisitos

- Docker com Compose
- Bun, somente para os testes

Nenhuma variável de ambiente é necessária.

## Rodar localmente

`docker compose up -d --build` e abra http://localhost:8088. A pasta `public` é montada no contêiner: basta salvar o arquivo e recarregar a página. Para parar, `docker compose down`.

## Produção

No ar em https://thalysondemetrio.github.io/pousada-aconchego-da-serra/. Cada push na `main` roda os testes e publica a pasta `public` no GitHub Pages (`.github/workflows/pages.yml`).

A imagem gerada por `docker build -t pousada .` já contém o site e serve na porta 80. A publicação na VPS ainda não foi preparada.

## Testes

`bun test` cobre o cálculo de noites, as validações e a mensagem do WhatsApp.

## Fotos

Os originais ficam em `fotos/cidade` e `fotos/pousada`, fora do Git. O site usa versões WebP reduzidas e sem metadados, em `public/img`.

## Conteúdo provisório

- A fachada da capa e a Igreja Matriz são imagens geradas com IA, enviadas pelo dono do projeto. Troque a fachada por uma foto real assim que houver. As demais fotos devem ser sempre recentes.
- As fotos da cidade são da Prefeitura de Bananeiras (2025 e 2026). Falta a autorização dela por escrito para uso comercial.
- A seção Festas não traz datas futuras. Atualize quando a prefeitura divulgar a programação.
- O símbolo ao lado do nome é provisório, até chegar o logo original.
