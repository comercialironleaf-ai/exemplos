# Exemplos Ironleaf: regras para cada demonstração

Objetivo: landing pages de demonstração que a Ironleaf mostra a clientes de cada ramo. Cada página é a "Landing Page de Captação em 7 dias" (R$ 1.990) pronta, de um negócio **fictício**, com uma função extra do catálogo funcionando de verdade no navegador.

## Regras fixas
- Negócio fictício. Faixa fina no topo, sempre visível: "Exemplo criado pela Ironleaf · empresa fictícia" com link "Quero uma assim" para `https://ironleaf-76b.pages.dev/#comecar`.
- Sem depoimentos, notas, avaliações, "X clientes atendidos", anos de mercado, selos ou prêmios. Sem endereço completo, CNPJ, telefone ou CRM/CRMV reais. Cidade: Chapecó, SC.
- Botões de WhatsApp não abrem número nenhum: abrem um aviso curto que mostra a mensagem pronta que iria para a empresa ("Na página real, isto abre o WhatsApp da empresa com esta mensagem:").
- Preços do negócio fictício podem aparecer só como "a partir de", e a faixa do topo já deixa claro que é exemplo.
- Sem bibliotecas, CDNs ou fontes externas. Fontes OFL baixadas para `assets/fontes/` da própria pasta, com `OFL.txt`. Imagens em `.webp` dentro da pasta.
- Português do Brasil claro, sem jargão, frases curtas.
- Identidade visual própria por ramo (cores e fontes diferentes da Ironleaf e entre si). Visual forte, nada genérico: composição ousada na primeira dobra, tipografia grande, movimento leve com propósito.
- Responsivo: 390 px sem rolagem lateral; botões fáceis de tocar. `prefers-reduced-motion` respeitado.
- `<meta name="robots" content="noindex">` em cada página (são demos).
- Arquivos: `<pasta>/index.html`, `<pasta>/estilo.css`, `<pasta>/app.js`, `<pasta>/assets/...`. Caminhos relativos.
- Rodapé: "Página de exemplo feita pela Ironleaf Software." e link de volta para a vitrine (`../`).

## Verificação antes de entregar
Servir a pasta raiz com qualquer servidor estático e abrir cada exemplo.
Capturas de página inteira em 1440 e 390 de largura, depois de rolar a página toda (os blocos aparecem com a rolagem). Conferir: sem erro no console, sem rolagem lateral, a função extra funciona do começo ao fim.
