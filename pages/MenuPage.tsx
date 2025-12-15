import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Dish } from '../types';
import { DishCard } from '../components/DishCard';
import { Plus, Search, ShoppingBag, Camera, Heart, ChefHat, Settings, X, Edit2, Trash2, Check } from 'lucide-react';
import { Button } from '../components/Button';
import { VoiceInput } from '../components/VoiceInput';

interface MenuPageProps {
  onOpenDetail: (dish: Dish) => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({ onOpenDetail }) => {
  const { state, dispatch } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newDishName, setNewDishName] = useState('');
  const [newDishCategory, setNewDishCategory] = useState<string>(state.dishCategories[0]);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  
  // New Dish specific state
  const [newDishImage, setNewDishImage] = useState<string>('');
  const [addToFavorites, setAddToFavorites] = useState(false);
  const [addToCanCook, setAddToCanCook] = useState(false);
  
  // Category Management State
  const [isManagingCats, setIsManagingCats] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [editingCat, setEditingCat] = useState<{ original: string, current: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDishes = state.dishes.filter(dish => {
    // Category Filter
    let matchCat = true;
    if (activeCategory === 'NEW') {
        const isNew = dish.createdAt && (Date.now() - dish.createdAt) < 2 * 24 * 60 * 60 * 1000;
        matchCat = !!isNew;
    } else if (activeCategory !== 'ALL') {
        matchCat = dish.category === activeCategory;
    }

    const matchSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchAvailable = showAvailableOnly ? dish.isAvailable : true;
    return matchCat && matchSearch && matchAvailable;
  });

  // Sort by created at desc to show new ones first
  const sortedDishes = filteredDishes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewDishImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim()) return;
    
    const newId = Date.now().toString();
    const newDish: Dish = {
        id: newId,
        name: newDishName,
        category: newDishCategory,
        executions: {},
        defaultImage: newDishImage || `https://picsum.photos/seed/${newId}/400/400`,
        isAvailable: true, // Default to available when creating
        likes: addToFavorites ? [state.currentUser.id] : [],
        dislikes: [],
        neutrals: [],
        createdAt: Date.now()
    };

    dispatch({ type: 'ADD_DISH', payload: newDish });

    if (addToCanCook) {
        dispatch({
            type: 'TOGGLE_CAN_COOK',
            payload: { userId: state.currentUser.id, dishId: newId }
        });
    }

    // Reset Form
    setNewDishName('');
    setNewDishImage('');
    setAddToFavorites(false);
    setAddToCanCook(false);
    setIsAdding(false);
    
    // Switch to NEW category to see the added dish
    setActiveCategory('NEW');
  };

  // --- Category Management Handlers ---

  const handleAddCategory = () => {
      if (newCatName.trim() && !state.dishCategories.includes(newCatName.trim())) {
          dispatch({ type: 'ADD_DISH_CATEGORY', payload: newCatName.trim() });
          setNewCatName('');
      }
  };

  const handleUpdateCategory = () => {
      if (editingCat && editingCat.current.trim()) {
          dispatch({ 
              type: 'UPDATE_DISH_CATEGORY_NAME', 
              payload: { oldName: editingCat.original, newName: editingCat.current.trim() }
          });
          setEditingCat(null);
      }
  };

  const handleDeleteCategory = (cat: string) => {
      dispatch({ type: 'DELETE_DISH_CATEGORY', payload: cat });
      if (activeCategory === cat) setActiveCategory('ALL');
  };

  return (
    <div className="pb-24">
      {/* Header / Search */}
      <div className="sticky top-0 bg-white z-10 px-4 py-3 shadow-sm">
        <div className="relative mb-3 flex gap-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="搜索想吃的菜..." 
                    className="w-full pl-10 pr-10 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
                <div className="absolute right-1 top-1/2 -translate-y-1/2">
                    <VoiceInput onResult={setSearchTerm} size={16} />
                </div>
            </div>
            <button
                onClick={() => setShowAvailableOnly(!showAvailableOnly)}
                className={`px-3 rounded-xl flex items-center justify-center gap-1 transition-colors border ${
                    showAvailableOnly 
                        ? 'bg-green-500 text-white border-green-500' 
                        : 'bg-white text-gray-600 border-gray-200'
                }`}
            >
                <ShoppingBag size={18} />
                <span className="text-xs font-bold whitespace-nowrap">今天能做</span>
            </button>
        </div>
        
        {/* Category Grid (2 Rows) */}
        <div className="grid grid-cols-4 gap-2 mb-1">
            {/* Row 1, Item 1: ALL */}
            <button 
                onClick={() => setActiveCategory('ALL')}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors text-center ${activeCategory === 'ALL' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
                全部
            </button>
            
            {/* Render categories */}
            {state.dishCategories.map((cat, index) => (
                <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap truncate transition-colors text-center ${activeCategory === cat ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                    {cat}
                </button>
            ))}

            {/* Special Item: NEW */}
            <button 
                onClick={() => setActiveCategory('NEW')}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors text-center ${activeCategory === 'NEW' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
                NEW
            </button>

            {/* Special Item: Settings (Edit Categories) */}
            <button 
                onClick={() => setIsManagingCats(true)}
                className="px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center justify-center bg-gray-50 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                title="管理分类"
            >
                <Settings size={14} />
            </button>
        </div>
      </div>

      {/* Category Management Modal */}
      {isManagingCats && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-sm p-4 relative">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-gray-800">管理菜谱分类</h3>
                      <button onClick={() => setIsManagingCats(false)}><X size={20} className="text-gray-400" /></button>
                  </div>
                  
                  <div className="space-y-2 max-h-[60vh] overflow-y-auto mb-4">
                      {state.dishCategories.map(cat => (
                          <div key={cat} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              {editingCat?.original === cat ? (
                                  <>
                                      <input 
                                          value={editingCat.current}
                                          onChange={(e) => setEditingCat({...editingCat, current: e.target.value})}
                                          className="flex-1 border border-primary px-2 py-1 rounded text-sm outline-none"
                                          autoFocus
                                      />
                                      <VoiceInput onResult={(txt) => setEditingCat({...editingCat, current: txt})} size={14} />
                                      <button onClick={handleUpdateCategory} className="text-green-600 p-1"><Check size={16}/></button>
                                  </>
                              ) : (
                                  <>
                                      <span className="flex-1 text-sm font-medium">{cat}</span>
                                      <button onClick={() => setEditingCat({original: cat, current: cat})} className="text-blue-400 p-1"><Edit2 size={14}/></button>
                                      <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteCategory(cat);
                                        }} 
                                        className="text-red-400 p-1"
                                      >
                                        <Trash2 size={14}/>
                                      </button>
                                  </>
                              )}
                          </div>
                      ))}
                  </div>

                  <div className="flex gap-2 border-t pt-4">
                      <div className="flex-1 flex gap-2 bg-gray-100 rounded-lg px-2 items-center">
                          <input 
                              value={newCatName}
                              onChange={(e) => setNewCatName(e.target.value)}
                              placeholder="新分类名称..."
                              className="flex-1 bg-transparent py-2 text-sm focus:outline-none"
                          />
                          <VoiceInput onResult={setNewCatName} size={14} />
                      </div>
                      <Button size="sm" onClick={handleAddCategory} disabled={!newCatName.trim()}>添加</Button>
                  </div>
              </div>
          </div>
      )}

      {/* Add Dish Form */}
      {isAdding ? (
          <div className="m-4 p-4 bg-white rounded-2xl shadow-lg border border-rose-100 animate-fade-in">
              <h3 className="font-bold mb-3 text-gray-800">添加新菜</h3>
              <form onSubmit={handleAddDish}>
                  {/* Image Upload for New Dish */}
                  <div className="mb-4 flex justify-center">
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-32 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-50 overflow-hidden relative"
                    >
                        {newDishImage ? (
                            <img src={newDishImage} className="w-full h-full object-cover" />
                        ) : (
                            <>
                                <Camera size={24} className="mb-2" />
                                <span className="text-xs">点击上传菜品图片</span>
                            </>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleImageUpload} 
                        />
                    </div>
                  </div>

                  <div className="mb-3">
                      <label className="block text-xs text-gray-500 mb-1">菜名</label>
                      <div className="flex gap-2 items-center">
                          <input 
                            type="text" 
                            required
                            value={newDishName}
                            onChange={e => setNewDishName(e.target.value)}
                            className="flex-1 p-2 border border-gray-200 rounded-lg text-sm focus:border-primary focus:outline-none"
                            placeholder="例如：红烧肉"
                           />
                           <VoiceInput onResult={setNewDishName} />
                      </div>
                  </div>
                  <div className="mb-4">
                      <label className="block text-xs text-gray-500 mb-1">分类</label>
                      <div className="grid grid-cols-4 gap-2">
                        {state.dishCategories.map(cat => (
                            <button
                                type="button"
                                key={cat}
                                onClick={() => setNewDishCategory(cat)}
                                className={`text-xs py-2 rounded-lg border ${newDishCategory === cat ? 'bg-primary/10 border-primary text-primary' : 'border-gray-200 text-gray-600'}`}
                            >
                                {cat}
                            </button>
                        ))}
                      </div>
                  </div>

                  <div className="mb-4 grid grid-cols-2 gap-3">
                      <div 
                        onClick={() => setAddToFavorites(!addToFavorites)}
                        className={`p-2 rounded-xl border flex items-center justify-center gap-2 cursor-pointer transition-colors ${addToFavorites ? 'border-rose-200 bg-rose-50 text-primary' : 'border-gray-200 text-gray-500'}`}
                      >
                          <Heart size={16} className={addToFavorites ? "fill-primary" : ""} />
                          <span className="text-xs font-bold">我爱吃</span>
                      </div>
                      <div 
                        onClick={() => setAddToCanCook(!addToCanCook)}
                        className={`p-2 rounded-xl border flex items-center justify-center gap-2 cursor-pointer transition-colors ${addToCanCook ? 'border-orange-200 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-500'}`}
                      >
                          <ChefHat size={16} />
                          <span className="text-xs font-bold">我会烧</span>
                      </div>
                  </div>

                  <div className="flex gap-2">
                      <Button type="button" variant="ghost" onClick={() => setIsAdding(false)} className="flex-1">取消</Button>
                      <Button type="submit" className="flex-1">保存并通知家人</Button>
                  </div>
              </form>
          </div>
      ) : (
        <div className="px-4 py-2">
            <Button variant="secondary" className="w-full border-dashed border-2" onClick={() => setIsAdding(true)}>
                <Plus size={18} /> 添加新菜谱
            </Button>
        </div>
      )}

      {/* List - Changed grid-cols-1 to grid-cols-2 for mobile */}
      <div className="px-4 py-2 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sortedDishes.map(dish => (
            <DishCard key={dish.id} dish={dish} onOpenDetail={onOpenDetail} />
        ))}
        
        {sortedDishes.length === 0 && (
            <div className="col-span-full text-center py-10 text-gray-400">
                {showAvailableOnly ? (
                    <div>
                        <p className="mb-2">今天好像没什么能做的 🛒</p>
                        <p className="text-xs">去菜谱详情里标记一下"今天有食材"吧</p>
                    </div>
                ) : activeCategory === 'NEW' ? (
                    <div>
                        <p className="mb-2">最近没有新菜哦</p>
                        <p className="text-xs">快去添加一些新灵感吧 ✨</p>
                    </div>
                ) : (
                    <p>没有找到相关菜品 🥕</p>
                )}
            </div>
        )}
      </div>

      <style>{`
          /* Helper for inline check icon in edit mode */
          .lucide-check { display: inline-block; vertical-align: middle; }
      `}</style>
    </div>
  );
};