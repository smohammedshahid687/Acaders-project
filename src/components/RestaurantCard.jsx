import React, { useState } from 'react';
import { Star, Clock, ArrowRight, Heart } from 'lucide-react';

export default function RestaurantCard({ 
  name, 
  cuisine, 
  image, 
  rating, 
  deliveryTime, 
  averagePrice = "$$ (Moderate)", 
  onViewMenu 
}) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-gray-100/80 shadow-xs hover:shadow-xl hover:shadow-brand-secondary/5 transition-all duration-300 flex flex-col h-full relative">
      
      {/* Image & Overlay Badges */}
      <div className="relative aspect-[16/10] overflow-hidden w-full bg-gray-100 flex-shrink-0">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        {/* Soft shadow gradients over the image */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-60 pointer-events-none" />

        {/* Floating Favorite Heart Button */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
          className={`absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 cursor-pointer ${
            isFavorite 
              ? 'bg-red-500 border-red-500 text-white scale-110 shadow-lg shadow-red-500/20' 
              : 'bg-white/90 border-white/20 text-gray-700 hover:text-red-500 hover:scale-110'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>

        {/* Cuisine Badge */}
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-extrabold text-brand-secondary border border-white/25 shadow-xs uppercase tracking-wider">
          {cuisine}
        </div>
      </div>

      {/* Content details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Restaurant Name */}
          <h3 className="font-extrabold text-base text-brand-secondary group-hover:text-brand-primary transition-colors line-clamp-1 leading-snug">
            {name}
          </h3>

          {/* Stats details (Rating, Delivery Time, Avg Price) */}
          <div className="flex items-center gap-3 text-xs font-semibold text-gray-500">
            {/* Rating */}
            <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-lg font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{rating.toFixed(1)}</span>
            </div>

            {/* Deliv Time */}
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>{deliveryTime}</span>
            </div>

            {/* Divider Dot */}
            <span className="w-1 h-1 bg-gray-300 rounded-full" />

            {/* Price range */}
            <span>{averagePrice}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-5 pt-4 border-t border-gray-100/80">
          <button 
            onClick={onViewMenu}
            className="w-full py-3 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white font-extrabold rounded-2xl transition-all duration-300 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 text-xs group/btn"
          >
            <span>View Menu</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

    </div>
  );
}
