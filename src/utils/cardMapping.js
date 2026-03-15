// Mapeamento dos valores do deck Fibonacci para os nomes dos arquivos de imagem
// Formato: carta_valor.png (ex: carta_0.png, carta_1.png, etc.)
export const CARD_MAPPING = {
  0: "cartas/carta_0.png",
  0.5: "cartas/carta_meia.png",
  1: "cartas/carta_1.png",
  2: "cartas/carta_2.png",
  3: "cartas/carta_3.png",
  5: "cartas/carta_5.png",
  8: "cartas/carta_8.png",
  13: "cartas/carta_13.png",
  20: "cartas/carta_20.png",
  40: "cartas/carta_40.png",
  100: "cartas/carta_100.png",
  "?": "cartas/carta_interrogacao.png",
  Café: "cartas/carta_cafe.png",
};

// Mapeamento para obter o valor numérico da carta
// ? e Coffee têm valor 0 na votação
export const NUMERIC_VALUES = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  5: 5,
  8: 8,
  13: 13,
  20: 20,
  40: 40,
  100: 100,
  "?": 0,
  Café: 0,
};

// Função auxiliar para obter o valor numérico de uma carta
export const getNumericValue = (cardValue) => {
  return NUMERIC_VALUES[cardValue] ?? null;
};
