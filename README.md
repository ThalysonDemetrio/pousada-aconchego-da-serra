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

Na VPS, o site fica em `/srv/pousada` e roda com `compose.prod.yaml`, sem porta no host: só o Caddy compartilhado, pela rede `pousada_edge`, chega até ele. A versão é o hash curto do commit, em `POUSADA_TAG` no `.env` de lá.

- Atualizar: copie o conteúdo do commit para `/srv/pousada`, mude `POUSADA_TAG` e rode `sudo docker compose -f compose.prod.yaml up -d --build --wait`.
- Voltar versão: retorne `POUSADA_TAG` ao valor anterior e rode o mesmo comando sem `--build`.
- Ligar o domínio: com o DNS já apontado para a VPS, copie `pousada.caddy` para `/srv/proxy/caddy/sites/`, valide e recarregue o Caddy conforme `/srv/docs/README.md`.

## Testes

`bun test` cobre o cálculo de noites, as validações e a mensagem do WhatsApp.

## Domínio e Google

O domínio aparece em `public/index.html` (canonical, Open Graph e JSON-LD), `public/robots.txt`, `public/sitemap.xml` e `pousada.caddy`. Se ele mudar, troque nos quatro. O JSON-LD só traz dados confirmados pela pousada. Ao mudar o conteúdo ou as fotos, atualize também `lastmod` e a lista de imagens em `public/sitemap.xml`. As imagens ficam 7 dias no cache do navegador: ao trocar uma foto, use um nome de arquivo novo.

## Segurança

O `nginx.conf` envia os cabeçalhos de segurança e esconde a versão do servidor. O Content-Security-Policy só libera o próprio site, Tag Manager, Analytics, Instagram e Google Maps: ao incluir outro serviço externo, script ou estilo dentro do HTML, libere-o ali ou o navegador vai bloquear. O GitHub Pages não usa esse arquivo.

## Medição de visitas

O Tag Manager (`GTM-K4HWBVRW`) só carrega no domínio de produção e depois do aceite no aviso de cookies; o Google Analytics (`G-16M6QC3EQX`) já vem dentro dele. O site envia dois eventos, sem dados do hóspede: `clique_whatsapp` e `pedido_reserva`. No Analytics, mantenha desligados “Cliques de saída”, “Interações com formulários” e a coleta automática de dados fornecidos pelo usuário. Se a coleta mudar, atualize `public/privacidade.html`.

## Fotos

Os originais ficam em `fotos/cidade` e `fotos/pousada`, fora do Git. O site usa versões WebP reduzidas e sem metadados, em `public/img`.

## Peso

Em 30/12/2026, sem contar Instagram, mapa e medição: no celular, 385 KB para abrir e 1,7 MB rolando até o fim; no computador, 443 KB e 2,4 MB. Tente não passar disso: foto nova com mais de 90 KB precisa de uma versão `-800` para o celular, no `srcset`.

## Movimento

Os efeitos ficam em `public/css/motion.css`, e a cena da igreja é conduzida por `public/js/church.js`. Quem desliga as animações no aparelho vê tudo parado: no Windows, a opção fica em Configurações → Acessibilidade → Efeitos visuais. A porta da cena tem posição medida sobre a foto: ao trocar a imagem da igreja, meça de novo e gere de novo as duas versões embaçadas (`igreja-suave-480.webp` e `igreja-nevoa-240.webp`) e o recorte do celular (`igreja-celular-960.webp`).

## Conteúdo e pendências

- A fachada da capa e a Igreja Matriz são imagens geradas com IA, enviadas pelo dono do projeto. A fachada real está em `img/fachada-real-1160.webp`, na seção Como chegar. As demais fotos devem ser sempre recentes.
- As avaliações, com nome e foto, são cópias das publicadas no perfil do Google. Flavio autorizou o uso da foto (informado em 30/12/2026). Ao trocar, copie o texto exato e retire as que forem apagadas lá.
- As fotos da cidade são da Prefeitura de Bananeiras (2025 e 2026). O dono do projeto informou em 30/12/2026 que obteve a autorização dela; guarde o comprovante fora do repositório, que é público.
- A seção Festas não traz datas futuras. Atualize quando a prefeitura divulgar a programação.
- O símbolo do cabeçalho e o ícone da aba foram redesenhados em vetor a partir do logo original (`fotos/pousada/icone.jpeg`). O da aba é simplificado para ser legível em tamanho pequeno.
