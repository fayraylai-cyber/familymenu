import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { Camera, Edit2, Save, ChefHat, Heart, Plus, X, Fingerprint, Smartphone, MessageCircle, LogOut, ChevronLeft, Check } from 'lucide-react';
import { Dish, User } from '../types';
import { VoiceInput } from '../components/VoiceInput';

export const ProfilePage: React.FC = () => {
  const { state, dispatch } = useApp();
  
  // If user is guest, show Login UI. Otherwise show Profile UI.
  const isGuest = state.currentUser.isGuest;

  if (isGuest) {
      return <LoginPage />;
  }
  
  return <UserProfile />;
};

// --- Sub-Component: Login Page ---
const LoginPage: React.FC = () => {
    const { state, dispatch } = useApp();
    const [phone, setPhone] = useState('');
    const [code, setCode] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    
    // Logo Error Handling
    const [logoError, setLogoError] = useState(false);
    // A reliable food icon as default
    const DEFAULT_LOGO = "https://cdn-icons-png.flaticon.com/512/3448/3448099.png"; 
    
    // WeChat Mock Auth State
    const [showWeChatAuth, setShowWeChatAuth] = useState(false);

    // Timer logic
    useEffect(() => {
        let interval: number;
        if (countdown > 0) {
            interval = window.setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [countdown]);

    const handleSendCode = () => {
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            alert('请输入正确的11位手机号');
            return;
        }
        setCountdown(60);
        alert('验证码已发送: 1234 (模拟)');
    };

    const handlePhoneLogin = () => {
        if (!phone || !code) {
            alert('请填写完整信息');
            return;
        }
        if (code !== '1234') {
            alert('验证码错误 (测试码: 1234)');
            return;
        }
        
        setIsLoading(true);
        const guestUserId = state.currentUser.id;

        setTimeout(() => {
            // Create a registered user profile
            const registeredUser: User = {
                ...state.currentUser,
                id: `u_${phone.slice(-4)}`, // Generate simple ID
                name: `用户${phone.slice(-4)}`,
                avatar: '🧑‍🍳',
                phoneNumber: phone,
                isGuest: false,
                canCook: []
            };
            
            // Add new user, set as current, remove old guest
            dispatch({ type: 'ADD_USER', payload: registeredUser });
            dispatch({ type: 'SET_CURRENT_USER', payload: registeredUser.id });
            dispatch({ type: 'DELETE_USER', payload: guestUserId });
            
            setIsLoading(false);
        }, 800);
    };

    const handleWeChatLoginClick = () => {
        setIsLoading(true);
        // Simulate network redirect delay
        setTimeout(() => {
            setIsLoading(false);
            setShowWeChatAuth(true);
        }, 600);
    };

    const confirmWeChatLogin = () => {
        setIsLoading(true);
        const guestUserId = state.currentUser.id;

        setTimeout(() => {
            // Randomly pick a mock WeChat user
            const randomId = Math.floor(Math.random() * 10000).toString();
            const wechatUser: User = {
                ...state.currentUser,
                id: `wx_${randomId}`,
                name: `微信用户_${randomId.slice(0,4)}`,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomId}`, 
                wechatId: `wxid_${randomId}`,
                isGuest: false,
                canCook: []
            };

            // Add new user, set as current, remove old guest
            dispatch({ type: 'ADD_USER', payload: wechatUser }); 
            dispatch({ type: 'SET_CURRENT_USER', payload: wechatUser.id });
            dispatch({ type: 'DELETE_USER', payload: guestUserId });

            setIsLoading(false);
            setShowWeChatAuth(false);
        }, 800);
    };

    return (
        <div className="p-6 pb-24 animate-fade-in flex flex-col justify-center min-h-[80vh]">
            <div className="text-center mb-10">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden shadow-lg border-2 border-primary/20">
                    {!logoError ? (
                        <img 
                            src={DEFAULT_LOGO} 
                            alt="家点菜吧 Logo" 
                            className="w-full h-full object-cover p-2" 
                            onError={() => setLogoError(true)}
                        />
                    ) : (
                        <span className="text-4xl">🥘</span>
                    )}
                </div>
                <h1 className="text-2xl font-black text-gray-800">欢迎来到家点菜吧</h1>
                <p className="text-gray-500 text-sm mt-2">家庭协作，快乐烹饪</p>
            </div>

            <div className="space-y-6">
                {/* Phone Input */}
                <div className="space-y-4">
                    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                        <Smartphone className="text-gray-400" size={20} />
                        <input 
                            type="tel" 
                            className="flex-1 outline-none text-gray-800 placeholder:text-gray-400"
                            placeholder="请输入手机号"
                            maxLength={11}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex gap-3">
                        <div className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm focus-within:border-primary">
                             <input 
                                type="number" 
                                className="w-full outline-none text-gray-800 placeholder:text-gray-400 text-center tracking-widest"
                                placeholder="验证码"
                                maxLength={6}
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                            />
                        </div>
                        <button 
                            disabled={countdown > 0 || !phone}
                            onClick={handleSendCode}
                            className={`px-4 rounded-xl font-medium text-sm transition-colors w-32 ${
                                countdown > 0 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                    : 'bg-primary/10 text-primary hover:bg-primary/20'
                            }`}
                        >
                            {countdown > 0 ? `${countdown}s` : '获取验证码'}
                        </button>
                    </div>

                    <Button className="w-full py-3 shadow-xl shadow-primary/30" onClick={handlePhoneLogin} disabled={isLoading}>
                        {isLoading ? '登录中...' : '登录 / 注册'}
                    </Button>
                </div>

                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-gray-200"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">其他方式</span>
                    <div className="flex-grow border-t border-gray-200"></div>
                </div>

                <button 
                    onClick={handleWeChatLoginClick}
                    disabled={isLoading}
                    className="w-full bg-[#07c160] hover:bg-[#06ad56] text-white py-3 rounded-xl flex items-center justify-center gap-2 font-medium shadow-lg shadow-green-500/30 transition-all active:scale-95"
                >
                    <MessageCircle size={20} className="fill-white" />
                    微信一键登录
                </button>
                
                <p className="text-center text-xs text-gray-400 mt-4">
                    登录即代表同意《用户协议》和《隐私政策》
                </p>
            </div>

            {/* Simulated WeChat Auth Screen */}
            {showWeChatAuth && (
                <div className="fixed inset-0 bg-white z-[60] flex flex-col animate-slide-up">
                    {/* Fake WeChat Nav Bar */}
                    <div className="h-12 bg-white flex items-center px-4 border-b border-gray-100">
                        <button onClick={() => setShowWeChatAuth(false)} className="text-gray-800">
                            <X size={24} />
                        </button>
                        <span className="ml-4 font-medium text-lg">微信登录</span>
                    </div>
                    
                    <div className="flex-1 flex flex-col p-8 items-center pt-20">
                        <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center text-4xl shadow-md mb-6 overflow-hidden">
                            {!logoError ? (
                                <img 
                                    src={DEFAULT_LOGO} 
                                    alt="Logo" 
                                    className="w-full h-full object-cover p-2" 
                                    onError={() => setLogoError(true)}
                                />
                            ) : (
                                <span className="text-4xl">🥘</span>
                            )}
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-8">家点菜吧 申请使用</h2>

                        <div className="w-full border-t border-gray-100 pt-6">
                            <h3 className="font-bold text-gray-900 mb-2">获取你的昵称、头像</h3>
                            <p className="text-gray-500 text-sm">用于在“家点菜吧”中展示你的个人信息，方便家人识别。</p>
                        </div>

                        {/* Mock User Info */}
                        <div className="w-full bg-gray-50 mt-6 p-4 rounded-lg flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
                                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <p className="font-bold text-gray-800">微信用户_888</p>
                                <p className="text-xs text-gray-400">微信个人信息</p>
                            </div>
                            <Check className="ml-auto text-[#07c160]" size={20} />
                        </div>

                        <div className="mt-auto w-full space-y-3 pb-8">
                            <button 
                                onClick={confirmWeChatLogin}
                                className="w-full bg-[#07c160] hover:bg-[#06ad56] text-white py-3 rounded-lg font-medium text-base shadow-lg transition-colors"
                            >
                                同意
                            </button>
                            <button 
                                onClick={() => setShowWeChatAuth(false)}
                                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 py-3 rounded-lg font-medium text-base transition-colors"
                            >
                                拒绝
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Sub-Component: Authenticated Profile Page ---
const UserProfile: React.FC = () => {
  const { state, dispatch } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(state.currentUser.name);
  const [isAddingSkill, setIsAddingSkill] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        dispatch({
            type: 'UPDATE_USER',
            payload: {
                ...state.currentUser,
                avatar: base64
            }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (name.trim()) {
        dispatch({
            type: 'UPDATE_USER',
            payload: {
                ...state.currentUser,
                name: name
            }
        });
        setIsEditing(false);
    }
  };

  const toggleSkill = (dishId: string) => {
      dispatch({
          type: 'TOGGLE_CAN_COOK',
          payload: { userId: state.currentUser.id, dishId }
      });
  };
  
  const handleLogout = () => {
      if(confirm('确定要退出登录吗？')) {
          const currentUserId = state.currentUser.id;
          // Create new guest user
          const guestUser: User = { 
              id: `u_guest_${Date.now()}`,
              name: '未登录用户', 
              avatar: '👤', 
              isCurrentUser: true, 
              canCook: [], 
              isGuest: true 
          };
          // Add guest, set as current, remove old user
          dispatch({ type: 'ADD_USER', payload: guestUser });
          dispatch({ type: 'SET_CURRENT_USER', payload: guestUser.id });
          dispatch({ type: 'DELETE_USER', payload: currentUserId });
      }
  };

  // Filter dishes for "Add Skill" modal
  const availableDishesToAdd = state.dishes.filter(d => 
      !state.currentUser.canCook?.includes(d.id) && 
      d.name.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const mySpecialties = state.dishes.filter(d => state.currentUser.canCook?.includes(d.id));
  const myFavorites = state.dishes.filter(d => d.likes?.includes(state.currentUser.id));

  return (
    <div className="p-4 pb-24 animate-fade-in">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">我的信息</h2>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500">
                <LogOut size={20} />
            </button>
        </div>
        
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center mb-6 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-rose-50 to-transparent -z-0"></div>

            <div className="relative group mb-4 z-10">
                <div 
                    onClick={handleAvatarClick}
                    className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg overflow-hidden flex items-center justify-center text-4xl cursor-pointer"
                >
                    {state.currentUser.avatar.length > 2 ? (
                        <img src={state.currentUser.avatar} className="w-full h-full object-cover" />
                    ) : (
                        state.currentUser.avatar
                    )}
                </div>
                <button 
                    onClick={handleAvatarClick}
                    className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-md"
                >
                    <Camera size={16} />
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange} 
                />
            </div>

            <div className="w-full max-w-xs text-center z-10">
                <div className="flex items-center gap-2 justify-center mb-2">
                    {isEditing ? (
                        <div className="flex gap-2 w-full justify-center items-center">
                            <input 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="border-b-2 border-primary text-center text-xl font-bold py-1 outline-none bg-transparent w-32"
                                autoFocus
                            />
                            <VoiceInput onResult={setName} size={16} />
                            <Button size="sm" onClick={handleSave}>
                                <Save size={16} />
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                             <h3 className="text-xl font-bold text-gray-800">{state.currentUser.name}</h3>
                             <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-primary">
                                 <Edit2 size={16} />
                             </button>
                        </div>
                    )}
                </div>
                
                <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center justify-center gap-1 text-gray-400 bg-gray-50 rounded-full px-3 py-1 mx-auto w-fit">
                        <Fingerprint size={12} />
                        <span className="text-xs font-mono">ID: {state.currentUser.id}</span>
                    </div>
                    {state.currentUser.phoneNumber && (
                        <span className="text-xs text-gray-400">手机: {state.currentUser.phoneNumber}</span>
                    )}
                    {state.currentUser.wechatId && (
                        <span className="text-xs text-green-600 flex items-center gap-1"><MessageCircle size={10}/> 已绑定微信</span>
                    )}
                </div>
            </div>
        </div>

        {/* My Favorites */}
        <div className="mb-6">
             <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                 <Heart size={18} className="text-rose-500" />
                 我爱吃的菜 ({myFavorites.length})
             </h3>
             {myFavorites.length > 0 ? (
                 <div className="grid grid-cols-2 gap-3">
                     {myFavorites.map(dish => (
                         <div key={dish.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2">
                             <img src={dish.defaultImage} className="w-10 h-10 rounded-lg object-cover bg-gray-200" />
                             <span className="text-sm font-medium truncate">{dish.name}</span>
                         </div>
                     ))}
                 </div>
             ) : (
                 <p className="text-gray-400 text-sm bg-gray-50 p-4 rounded-xl text-center">快去菜单里给喜欢的菜点个赞吧 👍</p>
             )}
        </div>

        {/* My Specialties */}
        <div>
             <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <ChefHat size={18} className="text-orange-500" />
                    我会烧的菜 ({mySpecialties.length})
                </h3>
                <Button size="sm" variant="secondary" onClick={() => setIsAddingSkill(true)}>
                    <Plus size={14} /> 添加
                </Button>
             </div>
             
             {mySpecialties.length > 0 ? (
                 <div className="grid grid-cols-1 gap-2">
                     {mySpecialties.map(dish => (
                         <div key={dish.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center">
                             <div className="flex items-center gap-3">
                                 <img src={dish.defaultImage} className="w-10 h-10 rounded-lg object-cover bg-gray-200" />
                                 <span className="font-medium text-gray-800">{dish.name}</span>
                             </div>
                             <button onClick={() => toggleSkill(dish.id)} className="text-gray-300 hover:text-red-500 p-2">
                                 <X size={16} />
                             </button>
                         </div>
                     ))}
                 </div>
             ) : (
                 <p className="text-gray-400 text-sm bg-gray-50 p-4 rounded-xl text-center">还没有添加你会做的菜哦</p>
             )}
        </div>

        {/* Add Skill Modal Overlay */}
        {isAddingSkill && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
                <div className="bg-white w-full max-w-sm rounded-2xl p-4 max-h-[80vh] flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg">添加拿手菜</h3>
                        <button onClick={() => setIsAddingSkill(false)} className="p-1 bg-gray-100 rounded-full"><X size={20} /></button>
                    </div>
                    
                    <div className="relative mb-4">
                        <input 
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="搜索菜名..."
                            value={skillSearch}
                            onChange={e => setSkillSearch(e.target.value)}
                            autoFocus
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                            <VoiceInput onResult={setSkillSearch} size={16} />
                        </div>
                    </div>
                    
                    <div className="overflow-y-auto flex-1 space-y-2">
                        {availableDishesToAdd.map(dish => (
                            <div 
                                key={dish.id} 
                                onClick={() => { toggleSkill(dish.id); setIsAddingSkill(false); setSkillSearch(''); }}
                                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl cursor-pointer border border-transparent hover:border-gray-200"
                            >
                                <img src={dish.defaultImage} className="w-10 h-10 rounded-lg object-cover bg-gray-200" />
                                <span className="font-medium text-gray-800">{dish.name}</span>
                                <Plus size={16} className="ml-auto text-gray-400" />
                            </div>
                        ))}
                        {availableDishesToAdd.length === 0 && (
                            <p className="text-center text-gray-400 py-4 text-sm">没有找到匹配的菜品</p>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};