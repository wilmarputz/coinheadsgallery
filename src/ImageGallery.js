import React, { useState, useEffect, useCallback, useRef } from 'react';
import 'lazysizes';
import 'lazysizes/plugins/parent-fit/ls.parent-fit';
import { saveAs } from 'file-saver';
import './index.css';

const ImageGallery = ({ filters }) => {
  const [coinheads, setCoinheads] = useState([]);
  const [filteredCoinheads, setFilteredCoinheads] = useState([]);
  const [currentImages, setCurrentImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [downloadError, setDownloadError] = useState(null);
  const imagesPerPage = 100;
  const observer = useRef(null);

  const baseUrl = 'https://cheads.xyz';

  const fetchWithRetry = useCallback(async (url, retries = 3, backoff = 300) => {
    const cache = sessionStorage.getItem(url); // Usando sessionStorage ao invés de localStorage
    if (cache) {
      return JSON.parse(cache);
    }
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        sessionStorage.setItem(url, JSON.stringify(data));
        return data;
      } catch (error) {
        if (i === retries - 1) throw error;
        await new Promise(res => setTimeout(res, backoff * 2 ** i));
      }
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchWithRetry(`${baseUrl}/JSONComb/updated_nft_data_with_new_urls.json`);
      const images = data.map(item => ({
        src: item.meta.image_url,
        alt: item.meta.name,
        attributes: item.meta.attributes || []
      }));
      setCoinheads(images);
      setFilteredCoinheads(images);
      setCurrentImages(images.slice(0, imagesPerPage));
      setHasMore(images.length > imagesPerPage);
    } catch (error) {
      console.error('Failed to fetch image data:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchWithRetry, imagesPerPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const applyFilters = () => {
      let filtered = coinheads;

      if (filters.id) {
        filtered = filtered.filter(coin => 
          coin.alt.toLowerCase().includes(filters.id.toLowerCase())
        );
      }

      Object.keys(filters).forEach((key) => {
        if (key !== 'id' && filters[key].length > 0) {
          filtered = filtered.filter(coin => 
            coin.attributes.some(attr => {
              const traitTypeFormatted = attr.trait_type.toLowerCase().replace(/_/g, ' ');
              return traitTypeFormatted === key.toLowerCase().replace(/_/g, ' ') &&
                     filters[key].map(f => f.toLowerCase()).includes(attr.value.toLowerCase());
            })
          );
        }
      });

      setFilteredCoinheads(filtered);
      setCurrentImages(filtered.slice(0, imagesPerPage));
      setHasMore(filtered.length > imagesPerPage);
    };

    applyFilters();
  }, [filters, coinheads, imagesPerPage]);

  const loadMoreImages = useCallback(() => {
    if (!loading && hasMore) {
      setLoading(true);
      setTimeout(() => {
        setCurrentImages(prevImages => {
          const newImages = filteredCoinheads.slice(prevImages.length, prevImages.length + imagesPerPage);
          setHasMore(prevImages.length + newImages.length < filteredCoinheads.length);
          return [...prevImages, ...newImages];
        });
        setLoading(false);
      }, 500);
    }
  }, [filteredCoinheads, imagesPerPage, hasMore, loading]);

  useEffect(() => {
    const lastImageElement = document.querySelector('.filterImages > img:last-child');
    if (observer.current) observer.current.disconnect();

    if (hasMore) {
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreImages();
        }
      });
      if (lastImageElement) observer.current.observe(lastImageElement);
    }
  }, [currentImages, loadMoreImages, hasMore]);

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  const handleClose = () => {
    setSelectedImage(null);
  };

  const handleDownload = async (url, filename) => {
    setDownloadError(null); // Resetar erro antes de tentar download
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const blob = await response.blob();
      saveAs(blob, filename);  // Usando o file-saver para salvar o arquivo
    } catch (error) {
      console.error('Download error:', error);
      setDownloadError(error.message);
    }
  };

  const Popup = () => (
    <div className="fixed inset-0 flex items-center justify-center popup-background z-50">
      <div className="bg-backgroundGallery flex flex-col items-center w-4/5 max-w-lg overflow-hidden p-5 border-4 border-borderPopup">
        <img src={selectedImage.src} alt={selectedImage.alt} className="w-full h-auto mb-5" />
        <div className="w-full overflow-y-auto text-center">
          <h2 className="text-borderPopup mt-0 first-letter:uppercase font-black">{selectedImage.alt}</h2>
          {selectedImage.attributes.map((attr, index) => (
            <p key={index} className="text-white first-letter:uppercase">
              <strong className="text-borderPopup">{attr.trait_type}:</strong> {attr.value}
            </p>
          ))}
          {downloadError && <p className="text-red-500 text-center">Error: {downloadError}</p>}
          <div className="flex justify-center space-x-4 mt-4">
            <button
              className="popup-button"
              onClick={() => handleDownload(selectedImage.src, `${selectedImage.alt.replace(/ /g, '_')}.png`)}
            >
              DOWNLOAD
            </button>
            <button onClick={handleClose} className="popup-button">
              BACK
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full lg:w-3/4 bg-backgroundGallery p-5 max-h-screen overflow-y-auto filterImg">
      {filteredCoinheads.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 filterImages">
          {currentImages.map((image, index) => (
            <img key={index} src={image.src} alt={image.alt} className="lazyload w-full h-auto border-4 border-yellow-500 cursor-pointer" onClick={() => handleImageClick(image)} />
          ))}
        </div>
      ) : (
<div className="flex justify-center items-center h-full w-full">
  <p className="text-borderPopup text-2xl font-bold">Coinhead not found</p>
</div>
      )}
      {loading && <div className="text-center my-5 text-borderPopup">Loading...</div>}
      {selectedImage && <Popup />}
    </div>
  );
};

export default React.memo(ImageGallery);
