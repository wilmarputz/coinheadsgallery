import React, { useState, useCallback, useEffect } from 'react';
import './index.css';
import { faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const FilterBar = ({ onFilterChange }) => {
  const initialFilters = {
    id: '',
    one_of_one: [],
    body: [],
    eye: [],
    clothes: [],
    mouth: [],
    headwear: [],
    accessories: [],
    beard: []
  };

  const [filters, setFilters] = useState(initialFilters);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [menuActive, setMenuActive] = useState(false);

  const attributes = {
    'one_of_one': ['morpheus', 'death', 'monalisa', 'ledger', 'satoshistatue', 'cypher', 'neo', 'time', 'chu', 'kong', 'btcbandit', 'jasp', 'shitcoiner', 'steamboatwillie', 'notcat', 'fox', 'blanka', 'sprotogremlin', 'quantumcat', 'felix', 'wizard', 'testdummy', 'monke', 'pepe', 'runestone', 'astronaut', 'satoshi', 'cocks', 'sailor', 'bluescreen', 'weed', 'pyramid', 'vanghog', 'bowling', 'vendetta', 'dino', 'taproot', 'pug', 'thescream', 'trezor', 'crystalball', 'boo', 'puppet', 'dog', 'goat', 'halfinney', 'runestonemaxi', 'leo', 'gm', 'rsic', 'caramel', 'rock', 'fire', 'runes', 'priest'],
    'body': ['fiat', 'normie', 'boto', 'coinhead btc hand', 'moon', 'skull'],
    'eye': ['red laser', 'anime', 'satoshi', 'orange laser', 'gold eyebrow'],
    'clothes': ['satoshi', 'mc food', 'open hoodie hand', 'pug', 'yhp stripes'],
    'mouth': ['golden teeth', 'satoshi', 'white moustashe', 'red lipstick', 'vendetta'],
    'headwear': ['cowboy', 'white small hair', 'black small hair', 'channel', 'blanka'],
    'accessories': ['duck pool', 'uni pool', 'no accessorie', 'bowling pin'],
    'beard': ['white beard', 'brown beard', 'no beard', 'white small beard', 'brown small beard', 'black beard', 'black small beard']
  };

  const handleCheckboxChange = useCallback((e) => {
    const { name, value, checked } = e.target;
    setFilters((prevFilters) => {
      const updatedFilterValues = checked 
        ? [...prevFilters[name], value] 
        : prevFilters[name].filter((v) => v !== value);
      return { ...prevFilters, [name]: updatedFilterValues };
    });
  }, []);

  const handleTextChange = useCallback((e) => {
    let { name, value } = e.target;

    // Limita o valor a 4 caracteres
    if (value.length > 4) {
      value = value.slice(0, 4);
    }

    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value
    }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Filters being passed to parent component:', filters);
    }
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const toggleCategory = useCallback((category) => {
    setExpandedCategories((prevState) => ({
      ...prevState,
      [category]: !prevState[category]
    }));
  }, []);

  const toggleMenu = () => {
    setMenuActive(!menuActive);
  };

  return (
    <div className='bg-backgroundGallery p-5 w-full md:w-1/4 lg:w-1/4 filterBar'>
      <div className="filter-bar">
        <div className="svg-container">
          <img src="/LOGOHEADSCAN.png" alt="Head Scan" className="headscan-icon" />
        </div>
        <div className="filter-option mb-4 flex items-center">
          <input
            type="text"
            id="id"
            name="id"
            placeholder="Image No."
            value={filters.id}
            onChange={handleTextChange}
            className="filter-input p-2 w-3/4"
            maxLength={4} // Limita a 4 caracteres
          />
          <button
            onClick={handleResetFilters}
            className="bg-borderPopup text-white p-2 ml-2 w-1/4"
          >
            <FontAwesomeIcon icon={faRotateLeft} />
          </button>
        </div>
        <div className="hamburger" onClick={toggleMenu}>
          <div></div>
          <div></div>
          <div></div>
        </div>
        <div className={`filter-categories bg-borderPopup mt-4 p-4 ${menuActive ? 'active' : ''}`}>
          {Object.keys(attributes).map((category, index) => (
            <div key={`${category}-${index}`}>
              <div
                className="category bg-green-500 p-2 rounded cursor-pointer text-blue-700 mb-2 font-black"
                onClick={() => toggleCategory(category)}
              >
                {category}
              </div>
              {expandedCategories[category] && (
                <ul className="category-list list-none overflow-y-scroll max-h-32 transition-max-height duration-300 ease">
                  {attributes[category].map((option, i) => (
                    <li key={`${option}-${i}`} className="mb-2">
                      <label>
                        <input
                          type="checkbox"
                          name={category}
                          value={option}
                          checked={filters[category].includes(option)}
                          onChange={handleCheckboxChange}
                        /> {option}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <hr className="my-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(FilterBar);
