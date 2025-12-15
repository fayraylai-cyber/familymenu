import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Dish } from '../types';
import { Heart, ThumbsDown, ChefHat, Filter } from 'lucide-react';

export const StatsPage: React.FC = () => {
  const { state } = useApp();
  const [selectedUserId, setSelectedUserId] = useState<string>('ALL');

  const filteredUsers = selectedUserId === 'ALL' 
    ? state.users 
    : state.users.filter(u => u.id === selectedUserId);

  const getStats = (user: User) => {
      return {
          likes: state.dishes.filter(d => d.likes?.includes(user.id)),
          dislikes: state.dishes.filter(d => d.dislikes?.includes(user.id)),
          canCook: state.dishes.filter(d => user.canCook?.includes(d.id))
      };
  };

  return (
    <div className="p-4 pb-24 min-h-screen bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 px-2">家庭喜好统计</h2>

        {/* User Filter Tab Bar */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-2 hide-scrollbar px-2">
            <button
                onClick={() => setSelectedUserId('ALL')}
                className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${
                    selectedUserId === 'ALL'
                        ? 'bg-gray-800 text-white border-gray-800 shadow-md'
                        : 'bg-white text-gray-500 border-gray-200'
                }`}
            >
                全家总览
            </button>
            {state.users.map(user => (
                <button
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                        selectedUserId === user.id
                            ? 'bg-white border-primary text-primary shadow-md ring-1 ring-primary'
                            : 'bg-white text-gray-600 border-gray-200'
                    }`}
                >
                    <span className="text-lg">{user.avatar}</span>
                    {user.name}
                </button>
            ))}
        </div>

        {/* Stats Content */}
        <div className="space-y-6">
            {filteredUsers.map(user => {
                const stats = getStats(user);
                // If single user mode, show expanded view. If all mode, show compact cards.
                const isSingleMode = selectedUserId !== 'ALL';

                return (
                    <div key={user.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-fade-in">
                        <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-3">
                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl border border-white shadow-sm">
                                {user.avatar.length > 2 ? <img src={user.avatar} className="w-full h-full object-cover rounded-full"/> : user.avatar}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">{user.name}</h3>
                                {user.isCurrentUser && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">我</span>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Likes */}
                            <div className="bg-rose-50 rounded-xl p-3">
                                <h4 className="font-bold text-rose-600 mb-2 flex items-center gap-2 text-sm">
                                    <Heart size={16} className="fill-rose-500" />
                                    爱吃 ({stats.likes.length})
                                </h4>
                                {stats.likes.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {stats.likes.map(d => (
                                            <span key={d.id} className="bg-white text-gray-700 text-xs px-2 py-1 rounded-md shadow-sm border border-rose-100">
                                                {d.name}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-rose-300 italic">还没标记爱吃的菜</p>
                                )}
                            </div>

                            {/* Dislikes */}
                            <div className="bg-gray-50 rounded-xl p-3">
                                <h4 className="font-bold text-gray-600 mb-2 flex items-center gap-2 text-sm">
                                    <ThumbsDown size={16} />
                                    不爱吃 ({stats.dislikes.length})
                                </h4>
                                {stats.dislikes.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {stats.dislikes.map(d => (
                                            <span key={d.id} className="bg-white text-gray-500 text-xs px-2 py-1 rounded-md shadow-sm border border-gray-200 line-through decoration-gray-400">
                                                {d.name}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-400 italic">不挑食</p>
                                )}
                            </div>

                            {/* Can Cook */}
                            <div className="bg-orange-50 rounded-xl p-3">
                                <h4 className="font-bold text-orange-600 mb-2 flex items-center gap-2 text-sm">
                                    <ChefHat size={16} />
                                    会做 ({stats.canCook.length})
                                </h4>
                                {stats.canCook.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {stats.canCook.map(d => (
                                            <span key={d.id} className="bg-white text-gray-700 text-xs px-2 py-1 rounded-md shadow-sm border border-orange-100">
                                                {d.name}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-orange-300 italic">还没展示厨艺</p>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
            
            {filteredUsers.length === 0 && (
                <p className="text-center text-gray-400 py-10">未找到家庭成员</p>
            )}
        </div>
    </div>
  );
};