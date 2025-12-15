import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Dish, ChefExecution, Comment } from '../types';
import { Button } from '../components/Button';
import { ArrowLeft, Star, Camera, Send, ThumbsUp, ThumbsDown, Trash2, Edit2, Save, X, ShoppingBag, Plus, Check, Sparkles, Loader2, BookOpen, RefreshCcw } from 'lucide-react';
import { generateDishRecipe, RecipeData } from '../services/ai';
import { VoiceInput } from '../components/VoiceInput';

interface DetailPageProps {
  dish: Dish;
  onBack: () => void;
}

export const DetailPage: React.FC<DetailPageProps> = ({ dish: initialDish, onBack }) => {
  const { state, dispatch } = useApp();
  
  // FIX: Always get the latest dish state from the global store to ensure UI updates reactively
  // (e.g. when toggling availability or likes)
  const dish = state.dishes.find(d => d.id === initialDish.id) || initialDish;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dishImageInputRef = useRef<HTMLInputElement>(null);
  const replacePhotoInputRef = useRef<HTMLInputElement>(null);

  const [commentText, setCommentText] = useState('');
  
  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(dish.name);
  const [editCategory, setEditCategory] = useState(dish.category);
  const [editImage, setEditImage] = useState(dish.defaultImage);

  // Photo Replacement State
  const [photoToReplace, setPhotoToReplace] = useState<string | null>(null);

  // Comment Editing State
  const [editingComment, setEditingComment] = useState<{ id: string; text: string } | null>(null);

  // AI Recipe State
  const [showRecipe, setShowRecipe] = useState(false);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  const [recipeData, setRecipeData] = useState<RecipeData | null>(null);

  // Group executions by chef
  const chefIds = Object.keys(dish.executions);

  const isOrdered = state.currentOrder.some(o => o.dishId === dish.id);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Reset input so same file can be selected again
        fileInputRef.current.click();
    }
  };

  const handleDishImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setEditImage(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Dispatch add photo for current user
        dispatch({
            type: 'ADD_PHOTO',
            payload: {
                dishId: dish.id,
                photo: {
                    id: Date.now().toString(),
                    url: base64,
                    chefId: state.currentUser.id,
                    date: new Date().toISOString()
                }
            }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReplaceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && photoToReplace) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64 = reader.result as string;
              dispatch({
                  type: 'UPDATE_PHOTO',
                  payload: {
                      dishId: dish.id,
                      chefId: state.currentUser.id,
                      photoId: photoToReplace,
                      newUrl: base64
                  }
              });
              setPhotoToReplace(null);
          };
          reader.readAsDataURL(file);
      }
  };

  const triggerReplacePhoto = (photoId: string) => {
      setPhotoToReplace(photoId);
      if (replacePhotoInputRef.current) {
          replacePhotoInputRef.current.value = '';
          replacePhotoInputRef.current.click();
      }
  };

  const handleSaveEdit = () => {
      dispatch({
          type: 'UPDATE_DISH',
          payload: {
              ...dish,
              name: editName,
              category: editCategory,
              defaultImage: editImage
          }
      });
      setIsEditing(false);
  };

  const handleComment = (chefId: string) => {
      if(!commentText.trim()) return;
      dispatch({
          type: 'ADD_COMMENT',
          payload: {
              dishId: dish.id,
              chefId,
              comment: {
                  id: Date.now().toString(),
                  userId: state.currentUser.id,
                  text: commentText,
                  date: new Date().toISOString()
              }
          }
      });
      setCommentText('');
  };

  const handleDeleteComment = (chefId: string, commentId: string) => {
      // Removed confirm dialog to fix unresponsiveness and ensure immediate deletion
      dispatch({
          type: 'DELETE_COMMENT',
          payload: { dishId: dish.id, chefId, commentId }
      });
  };

  const handleSaveCommentEdit = (chefId: string) => {
      if (editingComment && editingComment.text.trim()) {
          dispatch({
              type: 'UPDATE_COMMENT',
              payload: { 
                  dishId: dish.id, 
                  chefId, 
                  commentId: editingComment.id, 
                  newText: editingComment.text.trim() 
              }
          });
          setEditingComment(null);
      }
  };

  const handleRating = (chefId: string, rating: number) => {
      dispatch({
          type: 'RATE_DISH',
          payload: { dishId: dish.id, chefId, rating }
      });
  };

  const handleLike = (chefId: string) => {
      dispatch({
        type: 'TOGGLE_LIKE',
        payload: { dishId: dish.id, chefId, userId: state.currentUser.id }
      });
  };

  const handleDeletePhoto = (chefId: string, photoId: string) => {
      if(confirm('确定要删除这张照片吗？')) {
          dispatch({
              type: 'DELETE_PHOTO',
              payload: { dishId: dish.id, chefId, photoId }
          });
      }
  };

  const toggleAvailability = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dispatch({ type: 'TOGGLE_AVAILABILITY', payload: dish.id });
  };

  const toggleOrder = () => {
      dispatch({
          type: 'TOGGLE_ORDER_ITEM',
          payload: {
              dishId: dish.id,
              assignedChefId: state.currentUser.id,
              orderedBy: state.currentUser.id
          }
      });
  };

  const togglePreference = (preference: 'like' | 'dislike' | 'neutral') => {
      dispatch({
          type: 'TOGGLE_DISH_PREFERENCE',
          payload: {
              dishId: dish.id,
              userId: state.currentUser.id,
              preference
          }
      });
  };

  const handleGenerateRecipe = async () => {
      setShowRecipe(true);
      if (!recipeData) {
          setIsGeneratingRecipe(true);
          const data = await generateDishRecipe(dish.name);
          setRecipeData(data);
          setIsGeneratingRecipe(false);
      }
  };

  // Preference Checks
  const isLiked = dish.likes?.includes(state.currentUser.id);
  const isNeutral = dish.neutrals?.includes(state.currentUser.id);
  const isDisliked = dish.dislikes?.includes(state.currentUser.id);

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto animate-fade-in pb-20">
        {/* Navbar */}
        <div className="sticky top-0 bg-white/80 backdrop-blur-md px-4 py-3 flex items-center border-b z-20 justify-between">
            <div className="flex items-center gap-2 overflow-hidden flex-1">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
                    <ArrowLeft size={24} />
                </button>
                {isEditing ? (
                    <div className="flex items-center gap-2 flex-1">
                        <input 
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="font-bold text-lg border-b border-primary outline-none bg-transparent w-full"
                        />
                        <VoiceInput onResult={setEditName} size={16} />
                    </div>
                ) : (
                    <h2 className="font-bold text-lg truncate">{dish.name}</h2>
                )}
            </div>
            
            <div className="flex items-center gap-2">
                {isEditing ? (
                    <>
                        <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                            <X size={18} />
                        </Button>
                        <Button size="sm" onClick={handleSaveEdit}>
                            <Save size={18} />
                        </Button>
                    </>
                ) : (
                    <>
                         <button onClick={() => setIsEditing(true)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
                            <Edit2 size={18} />
                        </button>
                    </>
                )}
            </div>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileChange} 
            />
             <input 
                type="file" 
                ref={dishImageInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleDishImageChange} 
            />
            <input 
                type="file" 
                ref={replacePhotoInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleReplaceFileChange} 
            />
        </div>

        <div className="p-4 space-y-6">
            {/* Dish Header Info (Image + Category) */}
            <div className="relative rounded-2xl overflow-hidden shadow-sm h-64 group">
                <img 
                    src={isEditing ? editImage : dish.defaultImage} 
                    className={`w-full h-full object-cover transition-opacity ${isEditing ? 'opacity-70' : ''}`} 
                    alt={dish.name}
                />
                {isEditing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                         <Button variant="secondary" onClick={() => dishImageInputRef.current?.click()}>
                            <Camera size={18} /> 更换封面
                         </Button>
                    </div>
                )}
                <div className="absolute bottom-2 left-2 flex gap-2">
                     {isEditing ? (
                         <div className="flex gap-2">
                             {state.dishCategories.map(cat => (
                                 <button
                                    key={cat}
                                    onClick={() => setEditCategory(cat)}
                                    className={`px-3 py-1 rounded-full text-xs backdrop-blur-md ${editCategory === cat ? 'bg-primary text-white' : 'bg-white/50 text-gray-800'}`}
                                 >
                                     {cat}
                                 </button>
                             ))}
                         </div>
                     ) : (
                        <>
                            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-bold text-gray-800 shadow-sm">
                                {dish.category}
                            </span>
                        </>
                     )}
                </div>
            </div>
            
            {/* Primary Actions: Order, Availability, AI Recipe */}
            <div className="flex flex-col gap-3">
                 <Button 
                    variant={isOrdered ? "primary" : "outline"} 
                    className="w-full py-3 text-lg" 
                    onClick={toggleOrder}
                >
                    {isOrdered ? <><Check size={20} /> 已点菜</> : <><Plus size={20} /> 我要吃这个</>}
                </Button>

                <div className="flex gap-3">
                     {/* Availability Toggle */}
                    <button 
                        onClick={toggleAvailability}
                        className={`flex-1 p-3 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-2 ${
                            dish.isAvailable 
                                ? 'border-green-500 bg-green-50' 
                                : 'border-gray-100 bg-white hover:border-gray-200'
                        }`}
                    >
                         <div className={`p-2 rounded-full transition-colors ${dish.isAvailable ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            <ShoppingBag size={16} />
                         </div>
                         <div className="flex-1 text-left">
                            <h3 className={`font-bold text-xs ${dish.isAvailable ? 'text-green-700' : 'text-gray-800'}`}>
                                {dish.isAvailable ? '有食材' : '标记食材'}
                            </h3>
                         </div>
                         {/* Toggle Switch Visual */}
                         <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${dish.isAvailable ? 'bg-green-500' : 'bg-gray-200'}`}>
                            <div className={`bg-white w-3 h-3 rounded-full shadow-sm transition-transform ${dish.isAvailable ? 'translate-x-4' : 'translate-x-0'}`} />
                        </div>
                    </button>

                    {/* AI Recipe Button */}
                    <button 
                        onClick={handleGenerateRecipe}
                        className="flex-1 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-100 p-3 rounded-xl flex items-center gap-2 hover:border-indigo-200 transition-all text-indigo-700 shadow-sm"
                    >
                        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-full">
                            <Sparkles size={16} />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold text-xs">AI 怎么做</h3>
                            <p className="text-[10px] text-indigo-400">生成菜谱</p>
                        </div>
                    </button>
                </div>
                
                {/* Dish Preferences (Like/Dislike/Neutral) */}
                <div className="bg-gray-50 rounded-xl p-3 flex flex-col gap-3">
                    <span className="text-sm text-gray-500 font-medium">大家喜不喜欢吃?</span>
                    <div className="flex gap-2 justify-between">
                        {/* Like Button: RED */}
                        <div className="flex-1 flex flex-col items-center gap-1">
                             <button 
                                onClick={() => togglePreference('like')}
                                className={`w-full py-2 rounded-xl transition-all flex justify-center items-center ${
                                    isLiked
                                        ? 'bg-red-500 text-white shadow-md shadow-red-200 ring-2 ring-red-300 ring-offset-1' 
                                        : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'
                                }`}
                             >
                                 <ThumbsUp size={20} className={isLiked ? "fill-white" : ""} />
                             </button>
                             <div className="flex -space-x-1.5 h-4">
                                {(dish.likes || []).map(uid => {
                                    const u = state.users.find(user => user.id === uid);
                                    return u ? <div key={uid} className="w-4 h-4 rounded-full border border-white overflow-hidden"><img src={u.avatar.length > 2 ? u.avatar : ''} className="w-full h-full bg-gray-200" title={u.name} />{u.avatar.length <= 2 && <div className="w-full h-full bg-gray-200 flex items-center justify-center text-[8px]">{u.avatar}</div>}</div> : null;
                                })}
                             </div>
                        </div>

                        {/* Neutral Button: ORANGE/YELLOW */}
                         <div className="flex-1 flex flex-col items-center gap-1">
                             <button 
                                onClick={() => togglePreference('neutral')}
                                className={`w-full py-2 rounded-xl transition-all flex justify-center items-center ${
                                    isNeutral
                                        ? 'bg-orange-400 text-white shadow-md shadow-orange-200 ring-2 ring-orange-300 ring-offset-1' 
                                        : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'
                                }`}
                             >
                                 <span className="text-xl leading-none">✊</span>
                             </button>
                             <div className="flex -space-x-1.5 h-4">
                                {(dish.neutrals || []).map(uid => {
                                    const u = state.users.find(user => user.id === uid);
                                    return u ? <div key={uid} className="w-4 h-4 rounded-full border border-white overflow-hidden"><img src={u.avatar.length > 2 ? u.avatar : ''} className="w-full h-full bg-gray-200" title={u.name} />{u.avatar.length <= 2 && <div className="w-full h-full bg-gray-200 flex items-center justify-center text-[8px]">{u.avatar}</div>}</div> : null;
                                })}
                             </div>
                        </div>

                        {/* Dislike Button: GRAY */}
                        <div className="flex-1 flex flex-col items-center gap-1">
                             <button 
                                onClick={() => togglePreference('dislike')}
                                className={`w-full py-2 rounded-xl transition-all flex justify-center items-center ${
                                    isDisliked
                                        ? 'bg-gray-500 text-white shadow-md shadow-gray-200 ring-2 ring-gray-300 ring-offset-1' 
                                        : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'
                                }`}
                             >
                                 <ThumbsDown size={20} className={isDisliked ? "fill-white" : ""} />
                             </button>
                             <div className="flex -space-x-1.5 h-4">
                                {(dish.dislikes || []).map(uid => {
                                    const u = state.users.find(user => user.id === uid);
                                    return u ? <div key={uid} className="w-4 h-4 rounded-full border border-white overflow-hidden"><img src={u.avatar.length > 2 ? u.avatar : ''} className="w-full h-full bg-gray-200" title={u.name} />{u.avatar.length <= 2 && <div className="w-full h-full bg-gray-200 flex items-center justify-center text-[8px]">{u.avatar}</div>}</div> : null;
                                })}
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-800 text-lg">大厨买家秀</h3>
                    <Button size="sm" onClick={handleUploadClick} className="flex gap-1">
                        <Camera size={16} /> 上传照片
                    </Button>
                </div>

                {/* If no executions/photos yet */}
                {chefIds.length === 0 && (
                    <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                        <p className="text-gray-500 text-sm">还没有人做过这道菜，你是第一个吗？</p>
                    </div>
                )}

                {/* List by Chef */}
                {chefIds.map(chefId => {
                    const execution = dish.executions[chefId];
                    const chef = state.users.find(u => u.id === chefId) || { name: 'Unknown', avatar: '?' };
                    const isCurrentUser = chefId === state.currentUser.id;
                    
                    // Get list of likers for this execution
                    const likers = execution.likes.map(id => state.users.find(u => u.id === id)?.name).filter(Boolean);

                    return (
                        <div key={chefId} className="border-b pb-8 last:border-0 mb-6">
                            {/* Chef Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl border border-primary/20 overflow-hidden">
                                        {chef.avatar.length > 2 ? <img src={chef.avatar} className="w-full h-full object-cover"/> : chef.avatar}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-sm">{chef.name}的作品</h3>
                                        <div className="flex text-amber-400 text-xs mt-0.5">
                                            {[1,2,3,4,5].map(star => (
                                                <button 
                                                    key={star} 
                                                    onClick={() => handleRating(chefId, star)}
                                                    className={`focus:outline-none ${execution.rating >= star ? 'fill-current' : 'text-gray-200'}`}
                                                >
                                                    <Star size={12} fill={execution.rating >= star ? "currentColor" : "none"} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col items-end">
                                    <Button 
                                        variant={execution.likes.includes(state.currentUser.id) ? "primary" : "secondary"}
                                        size="sm"
                                        onClick={() => handleLike(chefId)}
                                        className="rounded-full px-3 h-8"
                                    >
                                        <ThumbsUp size={14} className={execution.likes.includes(state.currentUser.id) ? "fill-white" : ""} />
                                        <span className="ml-1">{execution.likes.length}</span>
                                    </Button>
                                    {likers.length > 0 && (
                                        <span className="text-[10px] text-gray-400 mt-1 text-right max-w-[120px] leading-tight">
                                            {likers.join(', ')} 觉得很赞
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Photos Grid */}
                            {execution.photos.length > 0 ? (
                                <div className="grid grid-cols-2 gap-2 mb-4">
                                    {execution.photos.map(photo => (
                                        <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 group">
                                            <img src={photo.url} className="w-full h-full object-cover" />
                                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-2">
                                                <span className="text-[10px] text-white/90">
                                                    {new Date(photo.date).toLocaleDateString()}
                                                </span>
                                            </div>
                                            
                                            {/* Edit/Delete Actions for Current User */}
                                            {isCurrentUser && (
                                                <div className="absolute top-2 right-2 flex gap-1">
                                                    <button 
                                                        onClick={() => triggerReplacePhoto(photo.id)}
                                                        className="bg-white/90 text-gray-600 p-1.5 rounded-full hover:text-primary transition-colors shadow-sm"
                                                        title="更换照片"
                                                    >
                                                        <RefreshCcw size={12} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeletePhoto(chefId, photo.id)}
                                                        className="bg-white/90 text-red-400 p-1.5 rounded-full hover:text-red-500 transition-colors shadow-sm"
                                                        title="删除"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : null}

                            {/* Comments */}
                            <div className="space-y-3 bg-gray-50 p-3 rounded-xl">
                                {execution.comments.map(c => {
                                    const user = state.users.find(u => u.id === c.userId);
                                    const isMyComment = c.userId === state.currentUser.id;
                                    const isEditingThis = editingComment?.id === c.id;

                                    return (
                                        <div key={c.id} className="group/comment flex gap-2 text-sm items-start">
                                            <span className="font-bold whitespace-nowrap text-gray-800">{user?.name}:</span>
                                            
                                            {isEditingThis ? (
                                                <div className="flex-1 flex gap-2 items-center">
                                                    <input 
                                                        value={editingComment.text}
                                                        onChange={(e) => setEditingComment({ ...editingComment, text: e.target.value })}
                                                        className="flex-1 border-b border-primary bg-transparent outline-none pb-1"
                                                        autoFocus
                                                    />
                                                    <VoiceInput onResult={(txt) => setEditingComment({ ...editingComment, text: txt })} size={12} />
                                                    <button onClick={() => handleSaveCommentEdit(chefId)} className="text-green-600 p-1"><Check size={14}/></button>
                                                    <button onClick={() => setEditingComment(null)} className="text-gray-400 p-1"><X size={14}/></button>
                                                </div>
                                            ) : (
                                                <div className="flex-1 flex justify-between items-start">
                                                    <span className="text-gray-600 break-words">{c.text}</span>
                                                    {isMyComment && (
                                                        <div className="flex gap-1 opacity-0 group-hover/comment:opacity-100 transition-opacity">
                                                            <button 
                                                                onClick={() => setEditingComment({ id: c.id, text: c.text })}
                                                                className="text-gray-400 hover:text-blue-500 p-0.5"
                                                            >
                                                                <Edit2 size={12} />
                                                            </button>
                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteComment(chefId, c.id);
                                                                }}
                                                                className="text-gray-400 hover:text-red-500 p-0.5"
                                                            >
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                
                                {/* Add Comment Input */}
                                <div className="flex gap-2 mt-2 pt-2 border-t border-gray-100 items-center">
                                    <input 
                                        className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                                        placeholder="评价一下..."
                                        value={commentText}
                                        onChange={e => setCommentText(e.target.value)}
                                    />
                                    <VoiceInput onResult={setCommentText} size={14} />
                                    <Button size="sm" onClick={() => handleComment(chefId)}>
                                        <Send size={14} />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* AI Recipe Modal */}
        {showRecipe && (
            <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white rounded-2xl w-full max-w-sm max-h-[85vh] flex flex-col relative overflow-hidden shadow-2xl">
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 text-white flex justify-between items-start">
                        <div>
                             <h3 className="font-bold text-lg flex items-center gap-2">
                                <BookOpen size={20} />
                                {dish.name} 食谱
                             </h3>
                             <p className="text-xs text-indigo-100 opacity-90">AI 智能生成 • 仅供参考</p>
                        </div>
                        <button onClick={() => setShowRecipe(false)} className="text-white/80 hover:text-white bg-white/10 p-1 rounded-full"><X size={20} /></button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                        {isGeneratingRecipe ? (
                            <div className="flex flex-col items-center justify-center h-48 space-y-4">
                                <Loader2 className="animate-spin text-indigo-500" size={32} />
                                <p className="text-gray-500 text-sm">正在询问 AI 大厨...</p>
                            </div>
                        ) : recipeData ? (
                            <div className="space-y-4">
                                {/* Ingredients */}
                                <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                                    <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-2 text-sm">
                                        <span className="w-1.5 h-4 bg-indigo-500 rounded-full"></span>
                                        准备食材
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {recipeData.ingredients.map((ing, i) => (
                                            <span key={i} className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg text-xs font-medium border border-indigo-100">
                                                {ing}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Steps */}
                                <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                                    <h4 className="font-bold text-indigo-900 mb-3 flex items-center gap-2 text-sm">
                                        <span className="w-1.5 h-4 bg-purple-500 rounded-full"></span>
                                        烹饪步骤
                                    </h4>
                                    <div className="space-y-3">
                                        {recipeData.steps.map((step, i) => (
                                            <div key={i} className="flex gap-3 text-sm">
                                                <span className="flex-shrink-0 w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                                                    {i + 1}
                                                </span>
                                                <p className="text-gray-700 leading-relaxed">{step}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Tips */}
                                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                    <h4 className="font-bold text-orange-800 mb-1 flex items-center gap-2 text-sm">
                                        <Sparkles size={14} />
                                        大厨贴士
                                    </h4>
                                    <p className="text-orange-700 text-xs leading-relaxed opacity-90">
                                        {recipeData.tips}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-10 text-gray-400">
                                生成失败，请稍后再试
                            </div>
                        )}
                    </div>
                    
                    <div className="p-3 border-t bg-white">
                        <Button className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200" onClick={() => setShowRecipe(false)}>
                            知道了，开工！
                        </Button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};