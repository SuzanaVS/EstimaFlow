import React, { useState } from "react";
import { CARD_MAPPING, getNumericValue } from "../utils/cardMapping.js";
import "./MesaDeReunioes.css";

// Componente de Carta na Mesa (simulando carta física virada ou revelada)
const CartaNaMesa = ({ nome, voto, statusSessao, meuVoto, isMinValue, isMaxValue }) => {
  const isVoted = !!voto;
  const isRevealed = statusSessao === "revealed" || statusSessao === "closed";
  const isMe = meuVoto === nome;
  const [imageError, setImageError] = useState(false);

  const imagemPath = voto ? CARD_MAPPING[voto] : null;

  // Determinar classe de destaque
  const highlightClass = isRevealed && isVoted 
    ? (isMinValue ? "card-min-value" : isMaxValue ? "card-max-value" : "")
    : "";

  return (
    <div className={`player-card ${isMe ? "player-me" : ""} ${highlightClass}`}>
      <div className="player-name">{nome}</div>
      <div className={`card-container ${isRevealed ? "card-revealed" : ""}`}>
        <div className={`card-back ${isVoted ? "card-placed" : "card-empty"}`}>
          {!isVoted && <span className="waiting-text">Aguardando...</span>}
          {isVoted && !isRevealed && <span className="card-pattern">?</span>}
        </div>
        {isRevealed && imagemPath && (
          <div className="card-front">
            <img
              src={`/${imagemPath}`}
              alt={`Carta ${voto}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                borderRadius: "8px",
                opacity: imageError ? 0.3 : 1,
              }}
              onError={() => setImageError(true)}
            />
            {isMinValue && (
              <div className="value-badge min-badge">Mín</div>
            )}
            {isMaxValue && (
              <div className="value-badge max-badge">Máx</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Componente principal da Mesa de Planning Poker
const MesaDeReunioes = ({ participantes, votos, statusSessao, meuNome }) => {
  // Calcular valores mínimo e máximo quando revelado
  const isRevealed = statusSessao === "revealed" || statusSessao === "closed";
  let minValue = null;
  let maxValue = null;

  if (isRevealed) {
    const numericVotes = Object.values(votos)
      .map(voto => getNumericValue(voto))
      .filter(val => val !== null && val !== 0); // Ignorar ?, Café e valores nulos

    if (numericVotes.length > 0) {
      minValue = Math.min(...numericVotes);
      maxValue = Math.max(...numericVotes);
      
      // Se min e max são iguais (todos votaram igual), não destacar
      if (minValue === maxValue) {
        minValue = null;
        maxValue = null;
      }
    }
  }

  return (
    <div className="poker-table">
      <div className="table-surface">
        <div className="table-center">
          <div className="table-logo">Estima Flow</div>
        </div>
        <div className="players-grid">
          {participantes.map((nome) => {
            const voto = votos[nome];
            const numericValue = getNumericValue(voto);
            const isMinValue = isRevealed && numericValue !== null && numericValue !== 0 && numericValue === minValue;
            const isMaxValue = isRevealed && numericValue !== null && numericValue !== 0 && numericValue === maxValue;

            return (
              <CartaNaMesa
                key={nome}
                nome={nome}
                voto={voto}
                statusSessao={statusSessao}
                meuVoto={meuNome}
                isMinValue={isMinValue}
                isMaxValue={isMaxValue}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MesaDeReunioes;
