import React, { useState } from "react";
import { CARD_MAPPING } from "../utils/cardMapping.js";
import "./CartasFibonacci.css";

// Componente para representar uma carta Fibonacci
const Carta = ({ valor, selecionada, onClick, desabilitada }) => {
  const imagemPath = CARD_MAPPING[valor];
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className={`carta-wrapper ${selecionada ? "selecionada" : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={desabilitada ? -1 : 0}
      aria-pressed={selecionada}
      aria-label={`Carta ${valor}`}
    >
      <button
        className={`carta ${selecionada ? "carta-selecionada" : ""}`}
        disabled={desabilitada}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <img
          src={`/${imagemPath}`}
          alt={`Carta ${valor}`}
          className="carta-imagem"
          onError={() => setImageError(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            borderRadius: "8px",
            opacity: imageError ? 0.3 : 1,
          }}
        />
      </button>
    </div>
  );
};

// Componente principal das Cartas Fibonacci
const CartasFibonacci = ({ deck, meuVoto, onVote, statusSessao }) => {
  const [cartaSelecionada, setCartaSelecionada] = useState(meuVoto);
  const desabilitada = statusSessao !== "voting";

  const handleVote = (valor) => {
    if (!desabilitada) {
      setCartaSelecionada(valor);
      onVote(valor);
    }
  };

  return (
    <div className="cartas-fibonacci-container">
      <div className="cartas-leque">
        {deck.map((valor) => (
          <Carta
            key={valor}
            valor={valor}
            selecionada={cartaSelecionada === valor}
            onClick={() => handleVote(valor)}
            desabilitada={desabilitada}
          />
        ))}
      </div>
    </div>
  );
};

export default CartasFibonacci;
