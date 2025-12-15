import React from 'react';
import { Dish, User, ChefExecution } from '../types';
import { useApp } from '../context/AppContext';
import { Plus, Check, Trash2, Camera, ChefHat, ShoppingBag, ThumbsUp, ThumbsDown, HandMetal } from 'lucide-react';
import { Button } from './Button';

interface DishCardProps {
  dish: Dish;
  onOpenDetail: (dish: Dish) => void;
  isCompact?: boolean;
}

export const DishCard: React.FC<DishCardProps> = ({ dish, onOpenDetail, isCompact = false }) => {
  const { state, dispatch } = useApp();
  
  const orderItem = state.currentOrder.find(o => o.dishId === dish.id);
  const isSelected = !!orderItem;

  // Find the assigned chef if selected, default to current user
  const assignedChef = orderItem 
    ? state.users.find(u => u.id === orderItem.assignedChefId)
    : state.currentUser;

  const isNew = dish.createdAt && (Date.now() - dish.createdAt) < 2 * 24 * 60 * 60 * 1000; // New if created within 2 days

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    // When adding, set orderedBy to current user.
    dispatch({
      type: 'TOGGLE_ORDER_ITEM',
      payload: { 
          dishId: dish.id, 
          assignedChefId: state.currentUser.id,
          orderedBy: state.currentUser.id 
      }
    });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`确定要删除 "${dish.name}" 吗?`)) {
      dispatch({ type: 'DELETE_DISH', payload: dish.id });
    }
  };

  // FIX: Use defaultImage for the card cover. 
  // User explicitly requested that buyer show photos should NOT replace the cover.
  const displayImage = dish.defaultImage;

  if (isCompact) {
    return (
      <div 
        onClick={() => onOpenDetail(dish)}
        className={`flex items-center p-3 rounded-xl border transition-all ${
        isSelected ? 'bg-rose-50 border-primary' : 'bg-white border-gray-100'
      }`}>
        <img src={displayImage} alt={dish.name} className="w-12 h-12 rounded-lg object-cover bg-gray-200" />
        <div className="ml-3 flex-1">
          <h3 className="font-medium text-gray-800 flex items-center gap-2">
            {dish.name}
            {dish.isAvailable && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">有菜</span>}
            {isNew && <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold">NEW</span>}
          </h3>
        </div>
        <Button 
          variant={isSelected ? "primary" : "secondary"} 
          size="sm"
          onClick={handleToggle}
          className="rounded-full w-8 h-8 p-0"
        >
          {isSelected ? <Check size={16} /> : <Plus size={16} />}
        </Button>
      </div>
    );
  }

  return (
    <div 
      onClick={() => onOpenDetail(dish)}
      className={`relative group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}`}
    >
      <div className="relative h-32 w-full">
        <img 
          src={displayImage} 
          alt={dish.name} 
          className="w-full h-full object-cover" 
          loading="lazy"
        />
        <div className="absolute top-2 right-2 flex gap-2">
            <button 
                onClick={handleDelete}
                className="bg-white/90 p-1.5 rounded-full text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <Trash2 size={14} />
            </button>
        </div>
        {isSelected && (
          <div className="absolute inset-0 bg-primary/20 backdrop-blur-[1px] flex items-center justify-center">
            <div className="bg-white text-primary px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
              <ChefHat size={12} />
              {assignedChef?.name} 主厨
            </div>
          </div>
        )}
        {/* Availability Tag */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
            {dish.isAvailable && (
                <div className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                    <ShoppingBag size={10} />
                    有菜
                </div>
            )}
            {isNew && (
                <div className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm font-bold">
                    NEW
                </div>
            )}
        </div>

        {/* Likes/Dislikes Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/60 to-transparent flex justify-between items-end">
             {/* Left side: Likes */}
             <div className="flex gap-1 items-center">
                 {dish.likes?.length > 0 && (
                     <div className="flex -space-x-1.5">
                         {dish.likes.slice(0, 3).map(uid => {
                             const u = state.users.find(user => user.id === uid);
                             return u ? (
                                 <div key={uid} className="w-5 h-5 rounded-full border border-white bg-gray-100 overflow-hidden flex items-center justify-center text-[8px]" title={`${u.name} 喜欢`}>
                                     {u.avatar.length > 2 ? <img src={u.avatar} className="w-full h-full object-cover"/> : u.avatar}
                                 </div>
                             ) : null;
                         })}
                         <div className="bg-white/90 rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                             <ThumbsUp size={8} className="text-red-500 fill-red-500" />
                         </div>
                     </div>
                 )}
             </div>

             {/* Right side: Dislikes & Neutrals */}
             <div className="flex gap-1 items-center">
                 {/* Neutral */}
                 {dish.neutrals?.length > 0 && (
                     <div className="flex -space-x-1.5">
                         {dish.neutrals.slice(0, 3).map(uid => {
                             const u = state.users.find(user => user.id === uid);
                             return u ? (
                                 <div key={uid} className="w-5 h-5 rounded-full border border-white bg-gray-100 overflow-hidden flex items-center justify-center text-[8px] opacity-90" title={`${u.name} 感觉一般`}>
                                     {u.avatar.length > 2 ? <img src={u.avatar} className="w-full h-full object-cover"/> : u.avatar}
                                 </div>
                             ) : null;
                         })}
                         <div className="bg-white/90 rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                             <span className="text-[8px]">✊</span>
                         </div>
                     </div>
                 )}

                 {/* Dislike */}
                 {dish.dislikes?.length > 0 && (
                     <div className="flex -space-x-1.5 ml-1">
                         {dish.dislikes.slice(0, 3).map(uid => {
                             const u = state.users.find(user => user.id === uid);
                             return u ? (
                                 <div key={uid} className="w-5 h-5 rounded-full border border-white bg-gray-100 overflow-hidden flex items-center justify-center text-[8px] grayscale opacity-80" title={`${u.name} 不喜欢`}>
                                     {u.avatar.length > 2 ? <img src={u.avatar} className="w-full h-full object-cover"/> : u.avatar}
                                 </div>
                             ) : null;
                         })}
                         <div className="bg-white/90 rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                             <ThumbsDown size={8} className="text-gray-500 fill-gray-500" />
                         </div>
                     </div>
                 )}
             </div>
        </div>
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
           <div className="flex justify-between items-start">
             <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">{dish.name}</h3>
           </div>
           <p className="text-xs text-gray-500">{dish.category}</p>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
           <div className="flex -space-x-1.5 overflow-hidden">
             {/* Show small avatars of chefs who have cooked this */}
             {(Object.values(dish.executions) as ChefExecution[]).slice(0, 3).map(ex => {
               const chef = state.users.find(u => u.id === ex.chefId);
               return chef ? (
                 <div key={ex.chefId} title={chef.name} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-[10px] overflow-hidden">
                    {chef.avatar.length > 2 ? <img src={chef.avatar} className="w-full h-full object-cover"/> : chef.avatar}
                 </div>
               ) : null;
             })}
           </div>

           <Button 
            variant={isSelected ? "primary" : "secondary"} 
            size="sm"
            onClick={handleToggle}
           >
             {isSelected ? "已选" : "点菜"}
           </Button>
        </div>
      </div>
    </div>
  );
};
