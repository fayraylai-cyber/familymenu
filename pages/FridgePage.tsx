import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getRecipeSuggestions } from '../services/ai';
import { Button } from '../components/Button';
import { Sparkles, Refrigerator, Loader2, Plus, X, Trash2, CheckCircle, Circle, Settings, Edit2, Check, GripVertical } from 'lucide-react';
import { DishCard } from '../components/DishCard';
import { Dish, Ingredient } from '../types';
import { VoiceInput } from '../components/VoiceInput';

interface FridgePageProps {
  onOpenDetail: (dish: Dish) => void;
}

export const FridgePage: React.FC<FridgePageProps> = ({ onOpenDetail }) => {
  const { state, dispatch } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{ matches: Dish[]; newIdeas: any[] } | null>(null);
  
  // New Ingredient Input State
  const [newIngName, setNewIngName] = useState('');
  const [newIngCategory, setNewIngCategory] = useState<string>(state.ingredientCategories[0] || '其他');
  
  // Selection state for AI Generation (Set of Ingredient IDs)
  const [selectedIngredientIds, setSelectedIngredientIds] = useState<Set<string>>(new Set());

  // Category Management State
  const [isManagingCats, setIsManagingCats] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [editingCat, setEditingCat] = useState<{ original: string, current: string } | null>(null);
  
  // Drag and Drop State
  const [draggedCatIndex, setDraggedCatIndex] = useState<number | null>(null);

  const handleAddIngredient = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newIngName.trim()) return;
      const ingredient: Ingredient = {
          id: Date.now().toString(),
          name: newIngName,
          category: newIngCategory
      };
      dispatch({ type: 'ADD_INGREDIENT', payload: ingredient });
      setNewIngName('');
      // Auto-select newly added ingredient
      setSelectedIngredientIds(prev => new Set(prev).add(ingredient.id));
  };

  const handleDeleteIngredient = (id: string) => {
      // Direct delete without confirm for better UX responsiveness and to avoid browser blocking
      dispatch({ type: 'DELETE_INGREDIENT', payload: id });
      setSelectedIngredientIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
      });
  };

  const toggleSelection = (id: string) => {
      setSelectedIngredientIds(prev => {
          const next = new Set(prev);
          if (next.has(id)) {
              next.delete(id);
          } else {
              next.add(id);
          }
          return next;
      });
  };

  const toggleSelectAll = () => {
      if (selectedIngredientIds.size === state.fridgeIngredients.length) {
          setSelectedIngredientIds(new Set());
      } else {
          setSelectedIngredientIds(new Set(state.fridgeIngredients.map(i => i.id)));
      }
  };

  const handleSuggest = async () => {
    if (selectedIngredientIds.size === 0) return;
    
    setIsLoading(true);
    setResults(null);
    
    const ingredientsList = state.fridgeIngredients
        .filter(i => selectedIngredientIds.has(i.id))
        .map(i => i.name)
        .join(', ');

    try {
      const data = await getRecipeSuggestions(ingredientsList, state.dishes);
      
      const matchedDishes = state.dishes.filter(d => 
        data.matches.some(m => m.toLowerCase().includes(d.name.toLowerCase()) || d.name.toLowerCase().includes(m.toLowerCase()))
      );

      setResults({
        matches: matchedDishes,
        newIdeas: data.newIdeas
      });
    } catch (e) {
      console.error(e);
      alert('AI 好像在偷懒，请稍后再试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNewIdea = (idea: any) => {
      const newDish: Dish = {
          id: Date.now().toString(),
          name: idea.name,
          category: idea.category,
          executions: {},
          defaultImage: `https://picsum.photos/seed/${Math.random()}/400/400`,
          description: idea.reason,
          likes: [],
          dislikes: [],
          neutrals: [],
          createdAt: Date.now()
      };
      dispatch({ type: 'ADD_DISH', payload: newDish });
      alert(`已将 "${idea.name}" 添加到菜单！`);
  };

  // Robustly group ingredients
  // Initialize with known categories to preserve order
  const groupedIngredients: Record<string, Ingredient[]> = {};
  state.ingredientCategories.forEach(cat => {
      groupedIngredients[cat] = [];
  });
  
  // Distribute ingredients
  state.fridgeIngredients.forEach(ing => {
      if (groupedIngredients[ing.category]) {
          groupedIngredients[ing.category].push(ing);
      } else {
          const fallback = '其他';
          if (!groupedIngredients[fallback]) {
              groupedIngredients[fallback] = [];
          }
          groupedIngredients[fallback].push(ing);
      }
  });

  // --- Category Management Handlers ---

  const handleAddCategory = () => {
      if (newCatName.trim() && !state.ingredientCategories.includes(newCatName.trim())) {
          dispatch({ type: 'ADD_INGREDIENT_CATEGORY', payload: newCatName.trim() });
          setNewCatName('');
      }
  };

  const handleUpdateCategory = () => {
      if (editingCat && editingCat.current.trim()) {
          dispatch({ 
              type: 'UPDATE_INGREDIENT_CATEGORY_NAME', 
              payload: { oldName: editingCat.original, newName: editingCat.current.trim() }
          });
          setEditingCat(null);
      }
  };

  const handleDeleteCategory = (cat: string) => {
      // Removed confirm dialog to fix unresponsive delete on some devices
      dispatch({ type: 'DELETE_INGREDIENT_CATEGORY', payload: cat });
      if (newIngCategory === cat) setNewIngCategory(state.ingredientCategories.filter(c => c !== cat)[0] || '其他');
  };

  // Drag Handlers
  const onDragStart = (index: number) => {
      setDraggedCatIndex(index);
  };

  const onDragEnter = (index: number) => {
      if (draggedCatIndex === null || draggedCatIndex === index) return;
      
      // Perform live swap in the reducer
      dispatch({ 
          type: 'REORDER_INGREDIENT_CATEGORY', 
          payload: { fromIndex: draggedCatIndex, toIndex: index } 
      });
      
      // Update local tracking index to match new position
      setDraggedCatIndex(index);
  };

  const onDragEnd = () => {
      setDraggedCatIndex(null);
  };

  return (
    <div className="p-4 pb-24">
      {/* Input Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Refrigerator className="text-primary" size={20} />
                冰箱库存
            </h3>
            <button 
                onClick={() => setIsManagingCats(true)} 
                className="text-xs flex items-center gap-1 text-gray-400 hover:text-primary bg-gray-50 px-2 py-1 rounded-lg"
            >
                <Settings size={12} /> 管理分类
            </button>
        </div>
        
        <form onSubmit={handleAddIngredient} className="flex gap-2 mb-4">
            <select 
                value={newIngCategory}
                onChange={(e) => setNewIngCategory(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-2 text-xs focus:outline-none focus:border-primary max-w-[80px]"
            >
                {state.ingredientCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                ))}
            </select>
            <div className="flex-1 flex gap-1 bg-gray-50 border border-gray-200 rounded-xl px-2 items-center focus-within:border-primary">
                <input 
                    type="text"
                    value={newIngName}
                    onChange={(e) => setNewIngName(e.target.value)}
                    placeholder="添加食材 (如: 鸡蛋)"
                    className="flex-1 bg-transparent py-2 text-sm focus:outline-none"
                />
                <VoiceInput onResult={setNewIngName} size={16} />
            </div>
            <Button type="submit" size="sm" disabled={!newIngName.trim()}>
                <Plus size={18} />
            </Button>
        </form>

        {/* Ingredients List */}
        <div className="space-y-4">
            {Object.entries(groupedIngredients).map(([category, items]) => (
                items.length > 0 && (
                    <div key={category}>
                        <h4 className="text-xs font-bold text-gray-400 mb-2">{category}</h4>
                        <div className="flex flex-wrap gap-2">
                            {items.map(ing => (
                                <div 
                                    key={ing.id} 
                                    className={`group flex items-center rounded-full text-sm border transition-all select-none ${
                                        selectedIngredientIds.has(ing.id) 
                                            ? 'bg-primary/10 border-primary text-primary font-medium' 
                                            : 'bg-white border-gray-200 text-gray-700'
                                    }`}
                                >
                                    {/* Name Area: Toggles selection */}
                                    <div 
                                        onClick={() => toggleSelection(ing.id)}
                                        className="pl-3 py-1.5 pr-2 cursor-pointer"
                                    >
                                        {ing.name}
                                    </div>

                                    {/* Delete Button: Separated click target with robust event handling */}
                                    <button 
                                        type="button" 
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleDeleteIngredient(ing.id);
                                        }}
                                        className="w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:bg-red-100 hover:text-red-500 transition-colors cursor-pointer z-10"
                                        aria-label="删除"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            ))}
            {state.fridgeIngredients.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-4">冰箱空空如也，快去进货吧！</p>
            )}
        </div>
      </div>

       {/* Category Management Modal */}
       {isManagingCats && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-sm p-4 relative">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-gray-800">管理食材分类</h3>
                      <button onClick={() => setIsManagingCats(false)}><X size={20} className="text-gray-400" /></button>
                  </div>
                  
                  <div className="space-y-2 max-h-[60vh] overflow-y-auto mb-4">
                      {state.ingredientCategories.map((cat, index) => (
                          <div 
                            key={cat} 
                            draggable
                            onDragStart={() => onDragStart(index)}
                            onDragEnter={() => onDragEnter(index)}
                            onDragEnd={onDragEnd}
                            onDragOver={(e) => e.preventDefault()}
                            className={`flex items-center gap-2 p-2 bg-gray-50 rounded-lg transition-all ${
                                draggedCatIndex === index ? 'opacity-50 scale-95 border-2 border-primary/20 bg-primary/5' : ''
                            }`}
                          >
                              {/* Drag Handle */}
                              <div className="text-gray-400 cursor-grab active:cursor-grabbing p-1 hover:text-primary">
                                  <GripVertical size={20} />
                              </div>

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
                                      <span className="flex-1 text-sm font-medium select-none">{cat}</span>
                                      <button onClick={() => setEditingCat({original: cat, current: cat})} className="text-blue-400 p-2 hover:bg-blue-50 rounded-full transition-colors"><Edit2 size={14}/></button>
                                      <button 
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleDeleteCategory(cat);
                                        }}
                                        className="text-red-400 p-2 hover:bg-red-50 rounded-full transition-colors"
                                      >
                                        <Trash2 size={16}/>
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

      {/* Action Section */}
      <div className="sticky bottom-20 z-10">
           <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-primary/20 flex gap-2">
                <Button 
                    variant="ghost" 
                    onClick={toggleSelectAll}
                    className="whitespace-nowrap px-3"
                >
                    {selectedIngredientIds.size === state.fridgeIngredients.length ? '取消全选' : '全选'}
                </Button>
                <Button 
                    className="flex-1 shadow-primary/30" 
                    onClick={handleSuggest}
                    disabled={isLoading || selectedIngredientIds.size === 0}
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                    {selectedIngredientIds.size > 0 ? `用选中的 ${selectedIngredientIds.size} 样食材生成` : '请选择食材'}
                </Button>
           </div>
      </div>

      {/* Results Section */}
      {results && (
          <div className="space-y-8 animate-slide-up mt-6">
              {/* Existing Matches */}
              <section>
                  <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <span className="w-2 h-6 bg-primary rounded-full"></span>
                      菜单里已有的菜
                  </h3>
                  {results.matches.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3">
                          {results.matches.map(dish => (
                              <DishCard key={dish.id} dish={dish} onOpenDetail={onOpenDetail} isCompact />
                          ))}
                      </div>
                  ) : (
                      <p className="text-gray-500 text-sm bg-gray-50 p-4 rounded-xl text-center">没发现菜单里有完全匹配的，看看下面的新点子吧！</p>
                  )}
              </section>

              {/* New Ideas */}
              <section>
                  <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <span className="w-2 h-6 bg-accent rounded-full"></span>
                      AI 推荐的新菜
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {results.newIdeas.map((idea, idx) => (
                          <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-amber-100">
                              <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-bold text-lg text-gray-800">{idea.name}</h4>
                                  <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">{idea.category}</span>
                              </div>
                              <p className="text-xs text-gray-500 mb-4">{idea.reason}</p>
                              <Button 
                                variant="secondary" 
                                size="sm" 
                                className="w-full text-xs"
                                onClick={() => handleAddNewIdea(idea)}
                              >
                                <Plus size={14} /> 添加到菜单
                              </Button>
                          </div>
                      ))}
                  </div>
              </section>
          </div>
      )}
    </div>
  );
};