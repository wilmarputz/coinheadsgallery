import React, { useState, useEffect } from 'react';
import FilterBar from './FilterBar';
import ImageGallery from './ImageGallery';
import './index.css';

function App() {
  const [filters, setFilters] = useState({});
  const [isBugged, setIsBugged] = useState(false);
  const [showPrankMessage, setShowPrankMessage] = useState(false);
  const [gravityActive, setGravityActive] = useState(false);
  const [showMatrixMessage, setShowMatrixMessage] = useState(false);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleButtonClick = (color) => {
    if (color === 'red') {
      simulateBug(); // Simula o bug
    } else if (color === 'yellow') {
      activateGravity(); // Ativa o efeito de gravidade
    } else if (color === 'green') {
      activateMatrixEffect(); // Ativa o efeito Matrix
    }
  };

  const simulateBug = () => {
    setIsBugged(true); // Ativa a simulação de bug
    setTimeout(() => {
      setIsBugged(false);
      setShowPrankMessage(true); // Exibe a mensagem de pegadinha
      setTimeout(() => setShowPrankMessage(false), 2000); // Remove a mensagem após 2 segundos
    }, 3000); // Simula o bug por 3 segundos
  };

  const activateGravity = () => {
    setGravityActive(true); // Ativa o efeito de gravidade
    setTimeout(() => {
      setGravityActive(false); // Desativa a gravidade e retorna os elementos
    }, 2000); // Gravidade ativa por 2 segundos
  };

  const activateMatrixEffect = () => {
    setShowMatrixMessage(true); // Exibe a mensagem e o efeito Matrix juntos
    setTimeout(() => {
      setShowMatrixMessage(false); // Remove o efeito Matrix após 6 segundos
    }, 4000); // Ajuste o tempo conforme necessário
  };

  return (
    <div className={`flex justify-center items-center min-h-screen p-2 ${isBugged ? 'bugged' : ''}`}>
      {showPrankMessage && (
        <div className="prank-message">
          Pegadinha! 😂
        </div>
      )}
      <div className={`window w-full lg:w-3/4 xl:w-2/3 ${gravityActive ? 'gravity' : ''}`}>
        <div className='window-header'>
          <div className='title'>COINHEADS GALLERY</div>
          <div className='buttons'>
            <div 
              className='button' 
              style={{ backgroundColor: '#ff5e5e' }} 
              onClick={() => handleButtonClick('red')}
            ></div>
            <div 
              className='button' 
              style={{ backgroundColor: '#ffbd2e' }} 
              onClick={() => handleButtonClick('yellow')}
            ></div>
            <div 
              className='button' 
              style={{ backgroundColor: '#00ca4e' }} 
              onClick={() => handleButtonClick('green')}
            ></div>
          </div>
        </div>
        <div className='window-content flex flex-col lg:flex-row'>
          <FilterBar onFilterChange={handleFilterChange} />
          <ImageGallery filters={filters} />
        </div>
      </div>

      {showMatrixMessage && (
        <div className="matrix-message-container">
          <div className="matrix-code"></div>
          <div className="matrix-message">
            Welcome to the real world. 🌐
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
