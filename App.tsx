
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { GameStats, ZenItem, ZEN_SHOP_ITEMS, RECHARGE_PACKS, NPCS, NPC } from './types';
import { generateLevelContent, generateSceneImage, generateNPCDialogue, generateQuizTask } from './services/geminiService';
import { TypingArea } from './components/TypingArea';
import { StatsCard } from './components/StatsCard';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'typing' | 'market' | 'plaza'>('home');
  const [level, setLevel] = useState<number>(1);
  const [maxLevel, setMaxLevel] = useState<number>(1);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'finished' | 'failed' | 'quiz'>('idle');
  const [targetText, setTargetText] = useState<string>("");
  const [contentType, setContentType] = useState<string>("");
  
  // Background images for dynamic scene loading
  const [tabBackgrounds, setTabBackgrounds] = useState<Record<string, string>>({});
  const [selectedNPC, setSelectedNPC] = useState<NPC | null>(null);
  const [npcPortrait, setNpcPortrait] = useState<string | null>(null);
  const [npcDialogue, setNpcDialogue] = useState<string>("");
  const [worldChat, setWorldChat] = useState<string[]>(["Hệ thống: Chào mừng bạn đến với ZenType RPG!"]);

  const [userInput, setUserInput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  
  const [currentStars, setCurrentStars] = useState<number>(5);
  const [levelStars, setLevelStars] = useState<Record<number, number>>({});
  const [zenCoins, setZenCoins] = useState<number>(0);
  const [inventory, setInventory] = useState<string[]>([]);
  const [equippedSkin, setEquippedSkin] = useState<string>('skin_monk');
  const [showRecharge, setShowRecharge] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = {
      level: localStorage.getItem('zt-v2-level') || '1',
      maxLevel: localStorage.getItem('zt-v2-max') || '1',
      coins: localStorage.getItem('zt-v2-coins') || '1500',
      inv: localStorage.getItem('zt-v2-inv') || '["skin_monk"]',
      skin: localStorage.getItem('zt-v2-skin') || 'skin_monk',
      stars: localStorage.getItem('zt-v2-stars') || '{}'
    };
    setLevel(parseInt(saved.level));
    setMaxLevel(parseInt(saved.maxLevel));
    setZenCoins(parseInt(saved.coins));
    setInventory(JSON.parse(saved.inv));
    setEquippedSkin(saved.skin);
    setLevelStars(JSON.parse(saved.stars));
  }, []);

  // AI Background Generator for each scene
  useEffect(() => {
    const scenePrompts: Record<string, string> = {
      home: "A vertical world map of floating islands with stone steps and glowing runes.",
      typing: "A futuristic data sanctuary with glowing holographic matrices and zen lighting.",
      plaza: "A vibrant RPG town square with ancient architecture, market stalls, and magical portals.",
      market: "A cozy secret item shop inside a hollowed giant crystal, filled with legendary artifacts."
    };

    if (!tabBackgrounds[activeTab]) {
      generateSceneImage(scenePrompts[activeTab]).then(img => {
        if (img) setTabBackgrounds(prev => ({ ...prev, [activeTab]: img }));
      });
    }
  }, [activeTab]);

  // World Chat Simulation - NPCs talking to each other
  useEffect(() => {
    const interval = setInterval(() => {
      const randomNPC = NPCS[Math.floor(Math.random() * NPCS.length)];
      const randomMsg = [
        `Hôm nay trời đẹp để luyện gõ bài ${randomNPC.topic} quá!`,
        `Có ai đã vượt qua Level ${maxLevel} chưa?`,
        `Ta vừa tìm thấy một thuật toán mới cực hay.`,
        `Gõ phím chính là chìa khóa của sự tập trung.`,
        `Cửa hàng hôm nay có skin mới đấy!`
      ];
      setWorldChat(prev => [
        `${randomNPC.name}: ${randomMsg[Math.floor(Math.random() * randomMsg.length)]}`,
        ...prev.slice(0, 4)
      ]);
    }, 15000);
    return () => clearInterval(interval);
  }, [maxLevel]);

  const startWorkout = useCallback(async (lvl: number, topic?: string) => {
    setIsGenerating(true);
    setGameState('idle');
    const content = await generateLevelContent(lvl, topic);
    setTargetText(content.text);
    setContentType(content.type);
    setUserInput("");
    setTimeElapsed(0);
    setCurrentStars(5);
    setTimeLeft(Math.ceil(content.text.split(' ').length * 2) + 10);
    setIsGenerating(false);
  }, []);

  useEffect(() => { if (activeTab === 'typing') startWorkout(level); }, [level, activeTab]);

  const stats = useMemo((): GameStats => {
    if (userInput.length === 0) return { wpm: 0, accuracy: 100, correctChars: 0, incorrectChars: 0, timeElapsed };
    let correct = 0;
    for (let i = 0; i < userInput.length; i++) if (userInput[i] === targetText[i]) correct++;
    return { 
      wpm: Math.round((correct / 5) / (timeElapsed / 60 || 1/60)), 
      accuracy: Math.round((correct / userInput.length) * 100), 
      correctChars: correct, 
      incorrectChars: userInput.length - correct, 
      timeElapsed 
    };
  }, [userInput, targetText, timeElapsed]);

  useEffect(() => {
    if (gameState === 'playing') {
      const interval = setInterval(() => {
        setTimeElapsed(p => p + 1);
        setTimeLeft(p => {
          if (p <= 1) { setGameState('failed'); return 0; }
          return p - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  const interactWithNPC = async (npc: NPC) => {
    setSelectedNPC(npc);
    setNpcDialogue("Đang trò chuyện...");
    setNpcPortrait(null);
    
    generateSceneImage(npc.imagePrompt).then(img => setNpcPortrait(img));
    const msg = await generateNPCDialogue(npc, level);
    setNpcDialogue(msg);
  };

  const takeNPCChallenge = useCallback(async (npc: NPC) => {
    setIsGenerating(true);
    const quiz = await generateQuizTask(npc, level);
    setTargetText(quiz.question);
    setContentType(`Thử Thách: ${npc.name} (${npc.topic})`);
    setGameState('quiz');
    setUserInput("");
    setTimeLeft(60);
    setTimeElapsed(0);
    setIsGenerating(false);
  }, [level]);

  const updateCoins = (amt: number) => {
    setZenCoins(p => {
      const n = p + amt;
      localStorage.setItem('zt-v2-coins', n.toString());
      return n;
    });
  };

  const currentSkin = useMemo(() => ZEN_SHOP_ITEMS.find(i => i.id === equippedSkin) || ZEN_SHOP_ITEMS[4], [equippedSkin]);

  return (
    <div className="flex flex-col h-screen max-w-full overflow-hidden relative text-slate-100">
      {/* FULLSCREEN AI BACKGROUND */}
      <div 
        className="bg-scene" 
        style={{ backgroundImage: `url(${tabBackgrounds[activeTab] || ''})` }}
      ></div>
      <div className="absolute inset-0 bg-slate-950/40 pointer-events-none"></div>
      
      {/* UI HEADER */}
      <nav className="flex justify-between items-center px-8 py-4 bg-slate-900/40 backdrop-blur-2xl border-b border-white/5 z-50">
        <div className="flex items-center gap-12">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setActiveTab('home')}>
             <div className="w-14 h-14 rounded-2xl glass-panel flex items-center justify-center text-4xl animate-float shadow-[0_0_30px_rgba(99,102,241,0.3)] border border-indigo-500/20">
                {currentSkin.icon}
             </div>
             <div>
                <p className="text-[10px] font-black text-indigo-400 tracking-[0.4em] uppercase">NHÂN VẬT</p>
                <p className="font-black text-2xl group-hover:text-indigo-400 transition-all tracking-tighter">LV.{level}</p>
             </div>
          </div>
          <div className="flex gap-2">
            {['home', 'typing', 'plaza', 'market'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-3 rounded-2xl text-[11px] font-black tracking-widest transition-all ${activeTab === tab ? 'bg-indigo-600 shadow-xl border border-indigo-400' : 'text-slate-400 hover:bg-white/5'}`}
              >
                {tab === 'home' ? 'HÀNH TRÌNH' : tab === 'typing' ? 'LUYỆN TẬP' : tab === 'plaza' ? 'QUẢNG TRƯỜNG' : 'CỬA HÀNG'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-6">
           <div onClick={() => setShowRecharge(true)} className="cursor-pointer glass-panel px-6 py-2.5 rounded-2xl border border-amber-500/40 flex items-center gap-3 hover:scale-105 transition-all">
             <span className="text-2xl">🪙</span>
             <span className="text-xl font-black text-amber-400 mono">{zenCoins.toLocaleString()}</span>
           </div>
        </div>
      </nav>

      <main className="flex-1 overflow-hidden relative z-10">
        
        {/* TAB: HOME - Path map */}
        {activeTab === 'home' && (
          <div className="h-full overflow-y-auto custom-scrollbar px-10 pt-[15vh] pb-[40vh]">
             <div className="flex flex-col items-center gap-24">
               {Array.from({ length: maxLevel + 5 }).reverse().map((_, i) => {
                 const lNum = maxLevel + 5 - i;
                 const isLocked = lNum > maxLevel;
                 const isCurrent = lNum === level;
                 const stars = levelStars[lNum] || 0;
                 return (
                   <div key={lNum} className={`relative flex flex-col items-center ${isLocked ? 'opacity-30 grayscale' : 'hover:scale-110 transition-transform'}`}>
                      {lNum > 1 && <div className="absolute top-full h-24 w-1 bg-gradient-to-b from-indigo-500/40 to-transparent"></div>}
                      <button
                        disabled={isLocked}
                        onClick={() => { setLevel(lNum); setActiveTab('typing'); }}
                        className={`group w-28 h-28 rounded-[3rem] border-4 transition-all flex flex-col items-center justify-center relative ${isCurrent ? 'bg-indigo-600 border-indigo-400 shadow-[0_0_50px_rgba(99,102,241,0.5)] scale-125 z-10' : 'glass-panel border-white/10'}`}
                      >
                        <span className="text-4xl mb-1">{isLocked ? '🔒' : stars > 0 ? '✨' : '⭐'}</span>
                        <span className="text-sm font-black mono">{lNum}</span>
                        {stars > 0 && <div className="absolute -bottom-6 flex gap-1">{[...Array(stars)].map((_,s)=> <span key={s} className="text-amber-400 text-xs">⭐</span>)}</div>}
                      </button>
                   </div>
                 );
               })}
             </div>
          </div>
        )}

        {/* TAB: PLAZA - RPG Interactions */}
        {activeTab === 'plaza' && (
          <div className="h-full flex gap-10 p-12 items-start max-w-7xl mx-auto">
             <div className="w-96 flex flex-col gap-4 animate-in slide-in-from-left duration-700">
                <h2 className="text-2xl font-black italic tracking-tighter mb-4 flex items-center gap-3">
                   <span className="w-2 h-8 bg-indigo-500 rounded-full"></span> CÁC NHÀ THÔNG THÁI
                </h2>
                {NPCS.map(npc => (
                  <button 
                    key={npc.id}
                    onClick={() => interactWithNPC(npc)}
                    className={`w-full p-6 rounded-[2.5rem] border-2 transition-all flex items-center gap-5 group relative overflow-hidden ${selectedNPC?.id === npc.id ? 'bg-indigo-600/30 border-indigo-400 shadow-2xl' : 'glass-panel border-white/5 hover:border-white/20'}`}
                  >
                    <div className="text-5xl group-hover:scale-110 transition-transform z-10">{npc.avatar}</div>
                    <div className="text-left z-10">
                       <p className="font-black text-xl leading-tight">{npc.name}</p>
                       <p className="text-[10px] uppercase text-white/50 tracking-widest font-bold">{npc.role}</p>
                    </div>
                    {/* Animated Walking/Idle NPC background effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </button>
                ))}
                
                {/* World Chat Log */}
                <div className="mt-6 glass-panel p-6 rounded-3xl border border-white/5 space-y-3">
                   <p className="text-[10px] font-black text-indigo-400 tracking-widest mb-2">TIN THẾ GIỚI</p>
                   <div className="space-y-2 h-40 overflow-y-auto no-scrollbar">
                      {worldChat.map((chat, idx) => (
                        <p key={idx} className="text-xs font-medium text-white/60 animate-in fade-in slide-in-from-bottom-2">{chat}</p>
                      ))}
                   </div>
                </div>
             </div>
             
             <div className="flex-1 h-full glass-panel rounded-[5rem] p-16 flex flex-col relative overflow-hidden border border-white/10">
                {selectedNPC ? (
                   <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-500">
                      <div className="flex-1 flex gap-16 items-center">
                         <div className="w-1/2 aspect-[4/5] rounded-[4rem] overflow-hidden border-4 border-white/10 shadow-2xl relative animate-float">
                            {npcPortrait ? (
                               <img src={npcPortrait} className="w-full h-full object-cover" alt={selectedNPC.name} />
                            ) : (
                               <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                                  <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent animate-spin rounded-full"></div>
                               </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                            <div className="absolute bottom-10 left-10">
                               <h3 className={`text-6xl font-black italic mb-2 ${selectedNPC.color}`}>{selectedNPC.name}</h3>
                               <p className="text-2xl font-bold text-white/60 tracking-tight">{selectedNPC.role}</p>
                            </div>
                         </div>
                         <div className="flex-1 flex flex-col justify-center space-y-12">
                            <div className="relative">
                               <div className="absolute -left-12 -top-12 text-[14rem] text-white/5 pointer-events-none select-none">"</div>
                               <p className="text-4xl font-medium italic text-white/90 leading-snug">
                                  {npcDialogue}
                                </p>
                            </div>
                            <div className="flex flex-col gap-4">
                               <button 
                                 onClick={() => takeNPCChallenge(selectedNPC)}
                                 className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 rounded-3xl text-2xl font-black shadow-2xl shadow-indigo-600/30 transition-all active:scale-95"
                               >
                                  THỬ THÁCH {selectedNPC.topic.toUpperCase()} ⚔️
                               </button>
                               <button 
                                 onClick={() => interactWithNPC(selectedNPC)}
                                 className="w-full py-4 glass-panel hover:bg-white/10 rounded-3xl text-sm font-bold border border-white/10 transition-all"
                               >
                                  HỎI VỀ TRI THỨC MỚI 💬
                               </button>
                            </div>
                         </div>
                      </div>
                   </div>
                ) : (
                   <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
                      <div className="w-40 h-40 rounded-full glass-panel flex items-center justify-center text-8xl animate-float shadow-2xl border-2 border-white/10">🏘️</div>
                      <div>
                        <h2 className="text-6xl font-black italic tracking-tighter mb-4">QUẢNG TRƯỜNG ZEN</h2>
                        <p className="text-white/40 text-2xl max-w-2xl leading-relaxed font-medium mx-auto">
                           Nơi hội tụ của các bậc thầy. Hãy trò chuyện với họ để nhận các thử thách gõ phím đặc biệt về Toán học, Khoa học, Công nghệ và Tiếng Anh.
                        </p>
                      </div>
                   </div>
                )}
             </div>
          </div>
        )}

        {/* TAB: TYPING - Workout Area */}
        {(activeTab === 'typing' || gameState === 'quiz') && (
          <div className="h-full max-w-5xl mx-auto flex flex-col justify-center px-10 space-y-12 pb-20">
             <div className="flex justify-between items-end animate-in fade-in duration-1000">
                <div className="space-y-2">
                   <p className="text-indigo-400 text-sm font-black tracking-[0.5em] uppercase">{gameState === 'quiz' ? 'THỬ THÁCH ĐẶC BIỆT' : `LEVEL ${level}`}</p>
                   <h2 className="text-5xl font-black italic tracking-tighter">{contentType}</h2>
                </div>
                <div className="flex gap-6">
                   <StatsCard label="WPM" value={stats.wpm} />
                   <StatsCard label="ĐỘ CHÍNH XÁC" value={`${stats.accuracy}%`} />
                   <div className="glass-panel px-8 py-4 rounded-3xl flex flex-col items-center justify-center border border-white/10 shadow-2xl">
                      <span className="text-[11px] font-black text-white/40 uppercase tracking-widest">THỜI GIAN</span>
                      <span className={`text-3xl font-black mono ${timeLeft < 10 ? 'text-red-500 animate-pulse' : ''}`}>{timeLeft}s</span>
                   </div>
                </div>
             </div>

             <div className="relative">
                {isGenerating ? (
                   <div className="h-80 flex flex-col items-center justify-center gap-8 glass-panel rounded-[5rem] border-2 border-white/5">
                      <div className="w-20 h-20 border-8 border-indigo-500 border-t-transparent animate-spin rounded-full shadow-[0_0_30px_rgba(99,102,241,0.5)]"></div>
                      <p className="text-indigo-400 text-2xl font-black tracking-[0.2em] animate-pulse uppercase">AI Đang Biên Soạn Tri Thức...</p>
                   </div>
                ) : (
                   <TypingArea
                     targetText={targetText}
                     userInput={userInput}
                     isActive={true}
                     activePowerups={inventory.includes('perfect_ego') ? ['perfect_ego'] : []}
                     onInputChange={(val) => {
                        if (gameState === 'idle') setGameState('playing');
                        setUserInput(val);
                        if (val === targetText) {
                           setGameState('finished');
                           const bonus = gameState === 'quiz' ? 1200 : 300 + (currentStars * 150);
                           updateCoins(bonus);
                           if (gameState !== 'quiz') {
                              setLevelStars(p => ({ ...p, [level]: currentStars }));
                              localStorage.setItem('zt-v2-stars', JSON.stringify({ ...levelStars, [level]: currentStars }));
                              if (level + 1 > maxLevel) {
                                setMaxLevel(level + 1);
                                localStorage.setItem('zt-v2-max', (level + 1).toString());
                              }
                           }
                        }
                     }}
                     onFinish={() => {}}
                   />
                )}
             </div>
             
             {gameState === 'finished' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-3xl animate-in zoom-in duration-500">
                   <div className="glass-panel w-full max-w-2xl rounded-[5rem] p-16 text-center border-4 border-indigo-500/30 shadow-[0_0_100px_rgba(99,102,241,0.2)]">
                      <div className="flex justify-center gap-3 mb-10">
                         {[...Array(5)].map((_, i) => (
                           <span key={i} className={`text-7xl ${i < currentStars ? 'text-amber-400 animate-bounce' : 'text-slate-800'}`} style={{animationDelay: `${i*150}ms`}}>⭐</span>
                         ))}
                      </div>
                      <h2 className="text-7xl font-black italic mb-12 tracking-tighter">CẢNH GIỚI MỚI!</h2>
                      <div className="grid grid-cols-2 gap-6 mb-12">
                         <div className="p-8 rounded-[3.5rem] bg-white/5 border border-white/10">
                            <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2">TỐC ĐỘ</p>
                            <p className="text-5xl font-black">{stats.wpm} <small className="text-lg">WPM</small></p>
                         </div>
                         <div className="p-8 rounded-[3.5rem] bg-white/5 border border-white/10">
                            <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2">NHẬN ZEN</p>
                            <p className="text-5xl font-black text-amber-400">+{gameState === 'quiz' ? 1200 : 300 + (currentStars * 150)}</p>
                         </div>
                      </div>
                      <div className="flex flex-col gap-4">
                         <button 
                            onClick={() => { setGameState('idle'); if(gameState!=='quiz') setLevel(level+1); else setActiveTab('plaza'); }}
                            className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 rounded-[2.5rem] text-3xl font-black shadow-2xl shadow-indigo-600/40 transition-all"
                         >
                            {gameState === 'quiz' ? 'TIẾP TỤC HÀNH TRÌNH' : 'MÀN TIẾP THEO'}
                         </button>
                         <button onClick={() => { setGameState('idle'); setActiveTab('home'); }} className="w-full py-5 glass-panel rounded-[2.5rem] text-lg font-black border border-white/10 transition-all hover:bg-white/5">TRỞ LẠI BẢN ĐỒ</button>
                      </div>
                   </div>
                </div>
             )}

             {gameState === 'failed' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-3xl animate-in zoom-in duration-500">
                   <div className="glass-panel w-full max-w-2xl rounded-[5rem] p-16 text-center border-4 border-red-500/30">
                      <span className="text-[12rem] mb-12 inline-block animate-pulse">🕯️</span>
                      <h2 className="text-7xl font-black text-red-500 italic mb-8 tracking-tighter uppercase">Tâm Chưa Định</h2>
                      <p className="text-white/40 text-2xl mb-12 font-medium">Bạn đã mất tập trung trong giây lát. Hãy hít thở sâu và gõ lại một lần nữa.</p>
                      <button onClick={() => startWorkout(level)} className="w-full py-6 bg-red-600 hover:bg-red-500 rounded-[2.5rem] text-3xl font-black shadow-2xl shadow-red-600/30 transition-all">THỬ LẠI</button>
                   </div>
                </div>
             )}
          </div>
        )}

        {/* TAB: MARKET - Secret RPG Shop */}
        {activeTab === 'market' && (
          <div className="h-full overflow-y-auto custom-scrollbar p-16 space-y-16">
             <div className="flex justify-between items-end border-b border-white/10 pb-12">
                <div>
                   <h2 className="text-6xl font-black italic tracking-tighter flex items-center gap-5">
                      <span className="w-3 h-14 bg-amber-500 rounded-full"></span> TIỆM RÈN LINH HỒN
                   </h2>
                   <p className="text-white/40 text-xl font-medium mt-2">Nâng cấp bản thân bằng những trang phục huyền thoại và sức mạnh thần bí.</p>
                </div>
                <div className="flex gap-4">
                   {['Tất cả', 'Trang phục', 'Vật phẩm'].map(cat => <button key={cat} className="px-10 py-4 glass-panel rounded-2xl text-[12px] font-black uppercase border border-white/5 hover:border-indigo-500/30 transition-all tracking-widest">{cat}</button>)}
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-40">
                {ZEN_SHOP_ITEMS.map(item => (
                  <div key={item.id} className={`glass-panel p-10 rounded-[4rem] flex flex-col justify-between transition-all hover:scale-[1.05] border-2 shadow-2xl relative ${equippedSkin === item.id ? 'border-indigo-500 bg-indigo-500/5' : 'border-white/5 hover:border-indigo-500/20'}`}>
                     {item.rarity === 'Legendary' && <div className="absolute -top-4 -right-4 text-3xl animate-bounce">💎</div>}
                     <div>
                        <div className={`w-32 h-32 rounded-[3rem] flex items-center justify-center text-8xl mb-10 shadow-inner ${item.rarity === 'Legendary' ? 'rarity-legendary' : 'bg-white/5 animate-float'}`}>
                           {item.icon}
                        </div>
                        <div className="flex justify-between items-center mb-6">
                           <span className={`text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest ${item.rarity === 'Legendary' ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)]' : 'bg-white/10 text-white/50'}`}>{item.rarity}</span>
                           <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{item.type}</span>
                        </div>
                        <h4 className="text-3xl font-black text-white mb-4 tracking-tight leading-tight">{item.name}</h4>
                        <p className="text-sm text-white/40 leading-relaxed font-medium min-h-[80px]">{item.description}</p>
                     </div>
                     
                     <div className="mt-12">
                        {item.type === 'skin' && inventory.includes(item.id) ? (
                           <button 
                             onClick={() => { setEquippedSkin(item.id); localStorage.setItem('zt-v2-skin', item.id); }}
                             className={`w-full py-5 rounded-[2rem] font-black text-sm transition-all ${equippedSkin === item.id ? 'bg-indigo-600 shadow-[0_0_30px_rgba(99,102,241,0.5)] border border-indigo-400' : 'glass-panel hover:bg-white/10'}`}
                           >
                             {equippedSkin === item.id ? 'ĐANG TRANG BỊ' : 'SỬ DỤNG'}
                           </button>
                        ) : (
                           <button 
                             disabled={inventory.includes(item.id) || zenCoins < item.price}
                             onClick={() => {
                                if (zenCoins >= item.price) {
                                  updateCoins(-item.price);
                                  const newInv = [...inventory, item.id];
                                  setInventory(newInv);
                                  localStorage.setItem('zt-v2-inv', JSON.stringify(newInv));
                                }
                             }}
                             className={`w-full py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 transition-all ${inventory.includes(item.id) ? 'bg-white/5 text-white/20' : 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_40px_rgba(245,158,11,0.3)]'}`}
                           >
                             {inventory.includes(item.id) ? 'ĐÃ SỞ HỮU' : <><span className="text-3xl">🪙</span> {item.price.toLocaleString()}</>}
                           </button>
                        )}
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </main>

      {/* RECHARGE MODAL */}
      {showRecharge && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-3xl animate-in fade-in">
          <div className="glass-panel w-full max-w-lg rounded-[5rem] p-16 shadow-[0_0_100px_rgba(0,0,0,0.8)] space-y-12 border border-white/10">
            <div className="flex justify-between items-center border-b border-white/10 pb-8">
               <div>
                <h2 className="text-5xl font-black italic tracking-tighter uppercase">Nhận Zen</h2>
                <p className="text-white/30 text-lg font-medium">Hoàn thành các thành tựu để nhận thưởng.</p>
               </div>
               <button onClick={() => setShowRecharge(false)} className="text-white/20 hover:text-white text-6xl transition-all">&times;</button>
            </div>
            <div className="space-y-6">
              {RECHARGE_PACKS.map(pack => (
                <button
                  key={pack.id}
                  onClick={() => { updateCoins(pack.coins); setShowRecharge(false); }}
                  className="w-full glass-panel border border-white/5 p-8 rounded-[3.5rem] hover:border-amber-500/50 hover:bg-white/5 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-6">
                    <span className="text-6xl group-hover:scale-125 transition-transform duration-500">{pack.icon}</span>
                    <div className="text-left">
                       <p className="font-black text-3xl leading-tight">{pack.name}</p>
                       <p className="text-lg text-amber-500/80 font-bold">+{pack.coins.toLocaleString()} ZEN</p>
                    </div>
                  </div>
                  <span className="text-[12px] font-black bg-white/5 px-6 py-3 rounded-2xl text-white/40 group-hover:text-amber-400 group-hover:bg-amber-400/10 transition-all uppercase tracking-widest">{pack.price}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
