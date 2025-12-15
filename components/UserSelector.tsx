import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, UserPlus, Share2, X } from 'lucide-react';
import { Button } from './Button';
import { User } from '../types';
import { VoiceInput } from './VoiceInput';

export const UserSelector: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserAvatar, setNewUserAvatar] = useState('🧑‍🍳');

  const avatars = ['👨🏻', '👩🏻', '👴🏻', '👵🏻', '👦🏻', '👧🏻', '👶🏻', '🧑‍🦱', '👩‍🦰', '🐱', '🐶'];

  const handleAddUser = () => {
      if(!newUserId.trim() || !newUserName.trim()) {
          alert("请输入ID和昵称");
          return;
      }
      // Check ID uniqueness
      if (state.users.some(u => u.id === newUserId)) {
          alert("ID 已存在，请输入唯一的 ID (例如: DAD01)");
          return;
      }

      const newUser: User = {
          id: newUserId.trim(),
          name: newUserName.trim(),
          avatar: newUserAvatar,
          canCook: []
      };
      
      dispatch({ type: 'ADD_USER', payload: newUser });
      dispatch({ type: 'SET_CURRENT_USER', payload: newUser.id });
      setIsAdding(false);
      setNewUserId('');
      setNewUserName('');
  };

  const handleShare = () => {
      const inviteText = `邀请你加入【${state.familyName}】!\n点击链接注册 (模拟): http://jiadiancai.app/invite?family=${encodeURIComponent(state.familyName)}`;
      navigator.clipboard.writeText(inviteText).then(() => {
          alert("邀请链接已复制！请发送给家人。");
          window.location.href = "weixin://";
      });
  };

  return (
    <>
    <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar px-4 items-center">
      {state.users.map((user) => (
        <button
          key={user.id}
          onClick={() => dispatch({ type: 'SET_CURRENT_USER', payload: user.id })}
          className={`flex-shrink-0 flex flex-col items-center gap-1 min-w-[60px] p-2 rounded-2xl transition-all ${
            state.currentUser.id === user.id
              ? 'bg-primary/10 border-2 border-primary'
              : 'bg-white border border-gray-100 opacity-70'
          }`}
        >
          <span className="text-2xl">{user.avatar}</span>
          <span className={`text-xs font-medium truncate w-full text-center ${state.currentUser.id === user.id ? 'text-primary' : 'text-gray-500'}`}>
            {user.name}
          </span>
        </button>
      ))}

      {/* Add Member Button (Dashed Circle) */}
      <button 
        onClick={() => setIsAdding(true)}
        className="flex-shrink-0 flex flex-col items-center justify-center gap-1 w-[60px] h-[60px] rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-primary hover:text-primary transition-all bg-white/50"
      >
          <Plus size={24} />
      </button>
    </div>

    {/* Add Member Modal */}
    {isAdding && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 relative">
                <button 
                    onClick={() => setIsAdding(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <X size={20} />
                </button>
                
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <UserPlus size={24} className="text-primary" />
                    添加家庭成员
                </h3>

                <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-xl text-center">
                        <p className="text-sm text-gray-600 mb-3">邀请家人加入一起点菜</p>
                        <Button variant="outline" className="w-full" onClick={handleShare}>
                            <Share2 size={16} /> 微信邀请
                        </Button>
                    </div>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-gray-200"></div>
                        <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">或者手动添加</span>
                        <div className="flex-grow border-t border-gray-200"></div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 block mb-1">选择头像</label>
                        <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                            {avatars.map(av => (
                                <button 
                                    key={av} 
                                    onClick={() => setNewUserAvatar(av)}
                                    className={`text-2xl p-2 rounded-lg border ${newUserAvatar === av ? 'bg-primary/10 border-primary' : 'border-transparent hover:bg-gray-50'}`}
                                >
                                    {av}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                         <label className="text-xs text-gray-500 block mb-1">唯一 ID (必填，不可重复)</label>
                         <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl focus-within:border-primary">
                             <input 
                                value={newUserId}
                                onChange={(e) => setNewUserId(e.target.value)}
                                placeholder="例如: DAD888, MOM01"
                                className="flex-1 bg-transparent px-4 py-2 text-sm focus:outline-none"
                             />
                             <div className="pr-1">
                                <VoiceInput onResult={setNewUserId} size={14} />
                             </div>
                         </div>
                    </div>

                    <div>
                         <label className="text-xs text-gray-500 block mb-1">昵称</label>
                         <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl focus-within:border-primary">
                             <input 
                                value={newUserName}
                                onChange={(e) => setNewUserName(e.target.value)}
                                placeholder="例如: 爸爸"
                                className="flex-1 bg-transparent px-4 py-2 text-sm focus:outline-none"
                             />
                             <div className="pr-1">
                                <VoiceInput onResult={setNewUserName} size={14} />
                             </div>
                         </div>
                    </div>

                    <Button className="w-full" onClick={handleAddUser}>确认添加</Button>
                </div>
            </div>
        </div>
    )}
    </>
  );
};