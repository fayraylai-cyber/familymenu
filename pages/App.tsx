import React, { useState, useRef, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MenuPage } from './pages/MenuPage';
import { FridgePage } from './pages/FridgePage';
import { OrderSummary } from './pages/OrderSummary';
import { DetailPage } from './pages/DetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { StatsPage } from './pages/StatsPage';
import { UserSelector } from './components/UserSelector';
import { BookOpen, Refrigerator, ClipboardList, UtensilsCrossed, User, Edit3, PieChart, ChevronDown, Plus, Home, X, Check } from 'lucide-react';
import { Dish } from './types';
import { Button } from './components/Button';
import { VoiceInput } from './components/VoiceInput';

// Tab Configuration
type Tab = 'MENU' | 'FRIDGE' | 'ORDER' | 'STATS' | 'PROFILE';

const AppContent: React.FC = () => {
  const { state, dispatch, families, switchFamily, createFamily } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('MENU');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  
  // App Title Editing
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(state.familyName);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Family Switching Modal
  const [showFamilySwitcher, setShowFamilySwitcher] = useState(false);
  const [isCreatingFamily, setIsCreatingFamily] = useState(false);
  const [newFamilyName, setNewFamilyName] = useState('');

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
        titleInputRef.current.focus();
    }
  }, [isEditingTitle]);

  // Sync title when state changes (e.g. switching families)
  useEffect(() => {
      setTempTitle(state.familyName);
  }, [state.familyName]);

  const handleTitleSave = () => {
      if (tempTitle.trim()) {
          dispatch({ type: 'UPDATE_FAMILY_NAME', payload: tempTitle.trim() });
      } else {
          setTempTitle(state.familyName); // Revert if empty
      }
      setIsEditingTitle(false);
  };

  const handleCreateFamily = () => {
      if (newFamilyName.trim()) {
          createFamily(newFamilyName.trim());
          setNewFamilyName('');
          setIsCreatingFamily(false);
          setShowFamilySwitcher(false);
      }
  };

  const handleSwitchFamily = (id: string) => {
      switchFamily(id);
      setShowFamilySwitcher(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'MENU':
        return <MenuPage onOpenDetail={setSelectedDish} />;
      case 'FRIDGE':
        return <FridgePage onOpenDetail={setSelectedDish} />;
      case 'ORDER':
        return <OrderSummary />;
      case 'STATS':
        return <StatsPage />;
      case 'PROFILE':
        return <ProfilePage />;
      default:
        return <MenuPage onOpenDetail={setSelectedDish} />;
    }
  };

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto shadow-2xl relative">
      {/* Top Bar */}
      {activeTab !== 'PROFILE' && (
        <div className="bg-white pt-4 pb-2 px-4 shadow-sm z-50 sticky top-0">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <div 
                        onClick={() => setShowFamilySwitcher(true)}
                        className="bg-primary text-white p-1.5 rounded-lg cursor-pointer"
                    >
                        <UtensilsCrossed size={18} />
                    </div>
                    
                    {/* Family Name Clickable Area */}
                    <div className="flex flex-col">
                        <div 
                            onClick={() => setShowFamilySwitcher(true)}
                            className="flex items-center gap-1 cursor-pointer group"
                        >
                            <h1 className="text-lg font-black text-gray-800 truncate max-w-[150px]">
                                {state.familyName}
                            </h1>
                            <ChevronDown size={14} className="text-gray-400 group-hover:text-primary" />
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">点击切换家庭</span>
                    </div>

                    {isEditingTitle && (
                         <div className="absolute left-12 top-4 z-20 flex bg-white shadow-lg rounded border-2 border-primary w-56 items-center pr-1">
                             <input 
                                ref={titleInputRef}
                                value={tempTitle}
                                onChange={(e) => setTempTitle(e.target.value)}
                                onBlur={(e) => {
                                    // Delay hiding to allow voice input button click if needed, 
                                    // but usually we rely on enter key or outside click.
                                    // For now, simple blur saves.
                                    handleTitleSave();
                                }}
                                onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
                                className="text-lg font-black text-gray-800 outline-none w-full px-2 py-1"
                                autoFocus
                            />
                            <VoiceInput onResult={setTempTitle} size={16} />
                        </div>
                    )}
                </div>
                
                {/* Rename Button (Small edit icon next to selector essentially does same as clicking name, 
                    but here we can use it to edit current name specifically) */}
                <button 
                    onClick={() => setIsEditingTitle(true)}
                    className="p-2 text-gray-300 hover:text-primary transition-colors"
                >
                    <Edit3 size={16} />
                </button>
            </div>
            <UserSelector />
        </div>
      )}

      {/* Main Content */}
      <main className="min-h-[calc(100vh-180px)]">
        {renderContent()}
      </main>

      {/* Detail Overlay */}
      {selectedDish && (
          <DetailPage dish={selectedDish} onBack={() => setSelectedDish(null)} />
      )}

      {/* Family Switcher Modal */}
      {showFamilySwitcher && (
          <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[70vh]">
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-gray-800 flex items-center gap-2">
                          <Home size={18} className="text-primary" />
                          切换我的家庭
                      </h3>
                      <button onClick={() => setShowFamilySwitcher(false)} className="text-gray-400"><X size={20}/></button>
                  </div>
                  
                  <div className="p-4 overflow-y-auto flex-1 space-y-2">
                      {families.map(fam => (
                          <button 
                            key={fam.id}
                            onClick={() => handleSwitchFamily(fam.id)}
                            className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${
                                state.familyId === fam.id 
                                    ? 'bg-primary/5 border-2 border-primary text-primary' 
                                    : 'bg-white border border-gray-100 hover:bg-gray-50'
                            }`}
                          >
                              <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${state.familyId === fam.id ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>
                                      🏠
                                  </div>
                                  <div className="text-left">
                                      <span className="font-bold block">{fam.name}</span>
                                      <span className="text-xs opacity-60">ID: {fam.id}</span>
                                  </div>
                              </div>
                              {state.familyId === fam.id && <Check size={20} />}
                          </button>
                      ))}
                  </div>

                  <div className="p-4 border-t bg-gray-50">
                      {isCreatingFamily ? (
                          <div className="flex gap-2 bg-white rounded-lg border p-1 items-center">
                              <input 
                                value={newFamilyName}
                                onChange={e => setNewFamilyName(e.target.value)}
                                placeholder="新家庭名称..."
                                className="flex-1 px-2 py-1 text-sm outline-none"
                                autoFocus
                              />
                              <VoiceInput onResult={setNewFamilyName} size={14} />
                              <Button size="sm" onClick={handleCreateFamily} disabled={!newFamilyName.trim()}>确定</Button>
                              <Button size="sm" variant="ghost" onClick={() => setIsCreatingFamily(false)}>取消</Button>
                          </div>
                      ) : (
                          <Button variant="secondary" className="w-full border-dashed" onClick={() => setIsCreatingFamily(true)}>
                              <Plus size={18} /> 创建新家庭
                          </Button>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 px-2 py-2 flex justify-around items-center z-40 pb-safe">
        <NavButton active={activeTab === 'MENU'} onClick={() => setActiveTab('MENU')} icon={BookOpen} label="菜单" />
        <NavButton active={activeTab === 'FRIDGE'} onClick={() => setActiveTab('FRIDGE')} icon={Refrigerator} label="冰箱" />
        <NavButton active={activeTab === 'ORDER'} onClick={() => setActiveTab('ORDER')} icon={ClipboardList} label="已选" count={state.currentOrder.length} />
        <NavButton active={activeTab === 'STATS'} onClick={() => setActiveTab('STATS')} icon={PieChart} label="统计" />
        <NavButton active={activeTab === 'PROFILE'} onClick={() => setActiveTab('PROFILE')} icon={User} label="我的" indicator />
      </nav>

      <style>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 10px); }
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

// Helper for Nav Buttons
const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: any; label: string; count?: number; indicator?: boolean }> = ({ active, onClick, icon: Icon, label, count, indicator }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-0.5 transition-colors p-1 w-14 ${active ? 'text-primary' : 'text-gray-400'}`}
    >
        <div className="relative">
            <Icon size={22} strokeWidth={active ? 2.5 : 2} />
            {count !== undefined && count > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-primary text-white text-[9px] font-bold h-3.5 min-w-[14px] px-0.5 rounded-full flex items-center justify-center ring-1 ring-white">
                    {count}
                </span>
            )}
            {indicator && <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border border-white"></span>}
        </div>
        <span className="text-[9px] font-medium transform scale-90">{label}</span>
    </button>
);

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;