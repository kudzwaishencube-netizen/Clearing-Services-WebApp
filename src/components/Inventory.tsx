import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Car, Filter, MessageCircle, Loader2 } from 'lucide-react';
import { inventoryService, categories, type Vehicle } from '../lib/inventoryService';


const VEHICLE_TYPES = ['All', ...categories];

export default function Inventory() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('All');

  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const data = await inventoryService.getVehicles();
        if (active) { setVehicles(data); setUnavailable(false); }
      } catch {
        if (active) setUnavailable(true);
      } finally {
        pending = false;
        if (active) setLoading(false);
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const filteredCars = vehicles.filter((car) => {
    return selectedType === 'All' || car.type === selectedType;
  });

  const generateWhatsAppLink = (carName: string) => {
    const text = `I am interested in the ${carName} listed on your website. Please provide the price and clearing details.`;
    return `https://wa.me/263712510721?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="inventory" className="py-20 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mb-8">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-accent mb-4"
          >
            Vehicles for import
          </motion.h2>
          <p className="text-gray-600 max-w-2xl text-base md:text-lg">
            Choose a vehicle to ask about pricing, availability and import duty on WhatsApp.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex gap-4 mb-8 justify-start items-center">
          <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-xs border border-gray-100">
            <Filter className="w-5 h-5 text-primary ml-2 hidden sm:block" />
            <div className="flex gap-1 flex-wrap justify-center">
              {VEHICLE_TYPES.map((type) => (
                <button
                  key={type} aria-pressed={selectedType === type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-2 rounded-md text-sm font-semibold transition-all ${
                    selectedType === type
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Vehicles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-gray-500">Loading catalog...</p>
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence>
              {filteredCars.map((car) => (
                <motion.div
                  layout
                  key={car.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-lg shadow-xs overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100 group flex flex-col justify-between"
                >
                  <div>
                    {/* Vehicle Image with Type Badge */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      <Gallery car={car}/>
                      <div className="absolute top-3 right-3 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                        {car.type}
                      </div>
                    </div>


                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                        {car.make} {car.model}
                      </h3>
                      <p className="text-gray-500 text-sm font-medium mt-1">{car.year} • {car.type}</p>
                      {car.specs && <p className="whitespace-pre-wrap break-words mt-3 text-sm">{car.specs}</p>}
                      {car.price > 0 && <p className="mt-3 font-bold">US${car.price.toLocaleString('en-US')}</p>}
                    </div>
                  </div>

                  {/* Public Inquiry Button */}
                  <div className="p-6 pt-0">
                    <a
                      href={generateWhatsAppLink(`${car.year} ${car.make} ${car.model}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-full gap-2 bg-accent hover:bg-[#12634c] text-white font-bold py-3.5 px-4 rounded-md transition-colors duration-300 shadow-sm"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {!loading && filteredCars.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8">
            <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 text-lg font-medium">{unavailable ? 'Inventory is temporarily unavailable.' : vehicles.length ? 'No matches for this category.' : 'No vehicles listed yet.'}</p>
            <p className="text-gray-400 text-sm mt-1">Contact us for current availability.</p>
            {vehicles.length > 0 && <button
              onClick={() => setSelectedType('All')}
              className="mt-4 px-3 py-2 rounded-md bg-orange-50 text-primary font-bold text-sm hover:bg-orange-100 transition-colors"
            >
              Show All Vehicles
            </button>}
          </div>
        )}
      </div>
    </section>
  );
}

function Gallery({ car }: { car: Vehicle }) {
  const [index, setIndex] = useState(0);
  return <>
    <img loading="lazy" src={car.images[index]} alt={car.make + ' ' + car.model + ', photo ' + (index+1)}
      className="w-full h-full object-cover"/>
    {car.images.length > 1 && <div className="absolute bottom-3 right-3 flex items-center bg-black/70 text-white rounded-lg">
      <button aria-label="Previous photo" className="w-11 h-11 text-xl"
        onClick={() => setIndex((index + car.images.length - 1) % car.images.length)}>‹</button>
      <span className="text-xs" aria-live="polite">{index+1} / {car.images.length}</span>
      <button aria-label="Next photo" className="w-11 h-11 text-xl"
        onClick={() => setIndex((index + 1) % car.images.length)}>›</button>
    </div>}
  </>;
}
