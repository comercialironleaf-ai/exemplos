# Ironleaf · Exemplos de páginas

Landing pages de demonstração feitas pela [Ironleaf Software](https://ironleaf-76b.pages.dev/) para mostrar a clientes de cada ramo como fica uma página de captação pronta.

**As empresas são fictícias.** As funções são reais e rodam no navegador, sem servidor.

| Pasta | Ramo | Empresa fictícia | Função de destaque |
|---|---|---|---|
| `clinica/` | Clínica e estética | Velá Estética | Agenda online com procedimento, dia e horário |
| `vet/` | Veterinária e pet shop | Quintal Vet | Agendamento de banho e tosa e lembrete de vacina |
| `marcenaria/` | Marcenaria e planejados | Cerne Marcenaria | Galeria por ambiente e orçamento em 3 passos |
| `clima/` | Serviços em casa | Brisa Clima | Calculadora de BTUs e pedido de visita |
| `barbearia/` | Barbearia | Lâmina Volt | Agenda com serviço, barbeiro, dia e horário |
| `hamburgueria/` | Hamburgueria e delivery | Estrondo Burger | Cardápio com sacola, monte o seu e pedido pelo WhatsApp |
| `imobiliaria/` | Imobiliária | Vésper Imóveis | Busca com filtros e simulador de financiamento SAC e Price |
| `oficina/` | Oficina mecânica | Giro Alto | Orçamento por sintoma e tipo de carro, estimativa ao vivo e agendamento |

## Sistemas e automação

Quatro das empresas acima também ganharam um sistema de exemplo, e há mais duas telas de exemplo (Raio-X e acompanhamento), com dados fictícios e tudo funcionando no navegador.

| Pasta | Serviço | Empresa fictícia | O que mostra |
|---|---|---|---|
| `ordens-servico/` | Software sob medida | Giro Alto | Quadro de ordens de serviço com status, mecânico, prazo e aviso ao cliente |
| `painel-anuncios/` | Painel de anúncios | Velá Estética | Investimento, contatos e custo por agendamento no Meta e no Google |
| `estoque/` | Planilha inteligente | Estrondo Burger | Pedido que baixa ingredientes, aviso de estoque mínimo e lista de compras |
| `reativacao/` | Reativação de clientes | Quintal Vet | Lista de clientes parados e prévia da mensagem pelo WhatsApp oficial |
| `raio-x-exemplo/` | Raio-X (diagnóstico) | Padaria Exemplo | Relatório de exemplo para imprimir: onde o tempo se perde, 3 oportunidades priorizadas e próximo passo |
| `acompanhamento/` | Acompanhamento de projeto | Oficina Modelo | Linha do tempo das etapas, entregas, próxima entrega e pedidos de ajuste salvos no navegador |

## Como rodar

Qualquer servidor estático na raiz da pasta. Exemplo: `npx serve .` e abrir `http://localhost:3000`.

## Como publicar

Cloudflare Pages, pasta raiz deste repositório, sem etapa de build.

## Regras dos exemplos

Estão em [`BRIEF.md`](BRIEF.md): faixa de "empresa fictícia" sempre visível, nenhum depoimento ou número inventado, nenhum recurso de terceiros (fontes e imagens ficam na própria pasta), botões de WhatsApp só mostram a mensagem que seria enviada.

## Créditos

- Fontes com licença SIL Open Font License, em `assets/fontes/` de cada pasta.
- Veterinária: fotos do Unsplash (licença Unsplash), com autor e link em [`vet/CREDITOS.md`](vet/CREDITOS.md).
- Marcenaria: fotos de domínio público (CC0), listadas em [`marcenaria/CREDITOS.md`](marcenaria/CREDITOS.md).
- Clínica, climatização, barbearia, hamburgueria, imobiliária e oficina: ilustrações desenhadas em código, sem fotos.
- Nenhuma imagem mostra clientes nem lugares reais.
