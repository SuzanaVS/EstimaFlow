# Imagens das Cartas - Planning Poker

## Estrutura de Arquivos

Adicione as seguintes imagens na pasta `public/cartas/`:

### Cartas Numéricas

- `carta_0.png` - Carta com valor 0
- `carta_1.png` - Carta com valor 1
- `carta_2.png` - Carta com valor 2
- `carta_3.png` - Carta com valor 3
- `carta_5.png` - Carta com valor 5
- `carta_8.png` - Carta com valor 8
- `carta_13.png` - Carta com valor 13
- `carta_21.png` - Carta com valor 21

### Cartas Especiais

- `carta_interrogacao.png` - Carta com "?" (valor numérico: 0)
- `carta_cafe.png` - Carta com símbolo de café ☕ (valor numérico: 0)

## Valores Numéricos para Cálculo da Média

Quando a média das estimativas é calculada, os valores são:

- **0, 1, 2, 3, 5, 8, 13, 21**: Usam seus valores numéricos
- **? (interrogação)**: Valor 0
- **Coffee (café)**: Valor 0

Exemplo:

- Votos: `[3, 5, 8, ?, Coffee]`
- Valores numéricos: `[3, 5, 8, 0, 0]`
- Média: `(3 + 5 + 8 + 0 + 0) / 5 = 3.2 pontos`

## Formato das Imagens

- **Formato**: PNG com fundo transparente (recomendado)
- **Dimensões**: Proporção 2:3 (exemplo: 200x300px)
- **Qualidade**: Alta resolução para boa visualização
- **Design**: Estilo Planning Poker tradicional

## Fallback

Se alguma imagem não for encontrada ou não carregar, o sistema exibe automaticamente o valor em texto como fallback.
