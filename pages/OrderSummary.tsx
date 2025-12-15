import React from 'react';
import { useApp } from '../context/AppContext';
import { Dish, User } from '../types';
import { Button } from '../components/Button';
import { Trash2, Share2, ChefHat, Copy, MessageCircle } from 'lucide-react';

export const OrderSummary: React.FC = () => {
  const { state, dispatch } = useApp();

  const orderedItems = state.currentOrder.map(item => {
    const dish = state.dishes.find(d => d.id === item.dishId);
    const chef = state.users.find(u => u.id === item.assignedChefId);
    const orderer = state.users.find(u => u.id === item.orderedBy);
    return { ...item, dish, chef, orderer };
  }).filter(i => i.dish); // Safety check

  const handleRemove = (dishId: string) => {
    dispatch({
        type: 'TOGGLE_ORDER_ITEM',
        payload: { dishId, assignedChefId: '', orderedBy: '' } 
    });
  };

  const handleShare = () => {
    const lines = orderedItems.map((i, idx) => {
        return `${idx+1}. ${i.dish?.name} (点菜:${i.orderer?.name}, 主厨:${i.chef?.name})`;
    });
    
    const text = `🍽️ 家点菜吧今日菜单 🍽️\n\n${lines.join('\n')}\n\n大家准备开动吧！`;
    
    navigator.clipboard.writeText(text).then(() => {
        alert('菜单已复制！请打开微信粘贴发送给家人。');
        // Try to open WeChat if on mobile (best effort)
        window.location.href = "weixin://"; 
    }).catch(() => {
        alert('复制失败，请手动截图。');
    });
  };

  if (orderedItems.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 p-4">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <ChefHat size={40} className="opacity-20" />
              </div>
              <p>还没有点菜哦</p>
              <p className="text-sm">快去菜单或者冰箱里找找灵感吧</p>
          </div>
      );
  }

  return (
    <div className="p-4 pb-24">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-rose-50 p-4 border-b border-rose-100 flex justify-between items-center">
                <h2 className="font-bold text-rose-800">已选菜单 ({orderedItems.length}道)</h2>
                <button onClick={handleShare} className="text-rose-600 hover:bg-rose-100 p-2 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold">
                    <Copy size={16} /> 复制
                </button>
            </div>
            
            <div className="divide-y">
                {orderedItems.map((item, idx) => (
                    <div key={item.dishId} className="p-4 flex items-center justify-between group">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <span className="text-gray-400 font-mono text-sm w-4 flex-shrink-0">{idx + 1}.</span>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-gray-800 truncate">{item.dish?.name}</h3>
                                <div className="flex flex-wrap gap-2 text-xs text-gray-500 mt-1">
                                    <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 whitespace-nowrap">
                                        {item.dish?.category}
                                    </span>
                                    <span className="flex items-center gap-1 whitespace-nowrap bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                                        <span className="text-[10px]">点:</span>
                                        {item.orderer?.name}
                                    </span>
                                    <span className="flex items-center gap-1 whitespace-nowrap bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded">
                                        <ChefHat size={10} />
                                        {item.chef?.name}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={() => handleRemove(item.dishId)}
                            className="text-gray-300 hover:text-red-500 p-2 transition-colors flex-shrink-0"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100">
                <Button className="w-full shadow-xl shadow-primary/20 bg-[#07c160] hover:bg-[#06ad56] text-white border-none" onClick={handleShare}>
                    <MessageCircle size={18} /> 微信通知家人开饭
                </Button>
            </div>
        </div>
    </div>
  );
};