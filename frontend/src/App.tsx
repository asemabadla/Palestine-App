import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Search, 
  Bell, 
  Mail, 
  User as UserIcon, 
  PlusSquare, 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark,
  Newspaper,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  HeartHandshake,
  LogOut,
  Menu,
  X,
  Send,
  Image as ImageIcon,
  Video,
  Film,
  Users,
  FileText,
  Shield,
  Megaphone,
  Download,
  Smartphone,
  Apple
} from 'lucide-react';
import { useAuth } from './AuthContext';
import { Post, Campaign } from './types';
import { cn } from './lib/utils';
import { formatDistanceToNow } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { PalestineMapIcon } from './components/PalestineMapIcon';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { GoogleGenAI, Type } from "@google/genai";

// --- Components ---

const Navbar = ({ onOpenAuth, currentView, setCurrentView }: { onOpenAuth: () => void, currentView: string, setCurrentView: (v: any) => void }) => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 flex items-center justify-center">
              <PalestineMapIcon className="w-8 h-8" />
            </div>
            <span className="text-2xl font-bold tracking-tighter text-zinc-900 hidden sm:block">فلسطين</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8 space-x-reverse">
            <NavLink icon={<Home size={20} />} label="الرئيسية" active={currentView === 'home'} onClick={() => setCurrentView('home')} />
            <NavLink icon={<Newspaper size={20} />} label="الأخبار" active={currentView === 'explore'} onClick={() => setCurrentView('explore')} />
            <NavLink icon={<HeartHandshake size={20} />} label="تبرع" active={currentView === 'donation'} onClick={() => setCurrentView('donation')} />
            <NavLink icon={<Megaphone size={20} />} label="المناشدات" active={currentView === 'appeals'} onClick={() => setCurrentView('appeals')} />
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <button 
                onClick={logout}
                className="p-2 text-zinc-500 hover:text-red-600 transition-colors"
                title="تسجيل الخروج"
              >
                <LogOut size={20} />
              </button>
            ) : (
              <button 
                onClick={onOpenAuth}
                className="bg-emerald-600 text-white px-4 py-2 rounded-full font-medium hover:bg-emerald-700 transition-colors"
              >
                انضم الآن
              </button>
            )}
            <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) => (
  <a href="#" onClick={(e) => { e.preventDefault(); onClick?.(); }} className={cn(
    "flex items-center gap-2 font-medium transition-colors",
    active ? "text-emerald-600" : "text-zinc-500 hover:text-zinc-900"
  )}>
    {icon}
    <span>{label}</span>
  </a>
);

const PostCard = ({ post }: { post: Post }) => {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count);

  const handleLike = () => {
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-zinc-200 rounded-2xl p-4 mb-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-3">
        <img src={post.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.username}`} className="w-12 h-12 rounded-full bg-zinc-100" />
        <div className="flex-1">
          <div className="flex items-center gap-1">
            <span className="font-bold text-zinc-900">{post.display_name}</span>
            {post.is_verified && <ShieldCheck size={14} className="text-blue-500 fill-blue-500/10" />}
            <span className="text-zinc-500 text-sm">@{post.username}</span>
            <span className="text-zinc-300">·</span>
            <span className="text-zinc-500 text-sm">منذ {formatDistanceToNow(new Date(post.created_at))}</span>
          </div>
          <p className="mt-2 text-zinc-800 whitespace-pre-wrap">{post.content}</p>
          {post.media_url && (
            <div className="mt-3 rounded-xl overflow-hidden border border-zinc-100">
              <img src={post.media_url} className="w-full h-auto object-cover max-h-96" referrerPolicy="no-referrer" />
            </div>
          )}
          <div className="mt-4 flex items-center justify-between text-zinc-500">
            <button 
              onClick={handleLike}
              className={cn("flex items-center gap-2 transition-colors", liked ? "text-red-500" : "hover:text-red-500")}
            >
              <Heart size={18} className={liked ? "fill-red-500" : ""} />
              <span className="text-sm font-medium">{likesCount}</span>
            </button>
            <button className="flex items-center gap-2 hover:text-blue-500 transition-colors">
              <MessageCircle size={18} />
              <span className="text-sm font-medium">{post.comments_count}</span>
            </button>
            <button className="flex items-center gap-2 hover:text-emerald-500 transition-colors">
              <Share2 size={18} />
            </button>
            <button className="flex items-center gap-2 hover:text-zinc-900 transition-colors">
              <Bookmark size={18} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const NewsWidget = () => {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          throw new Error('API Key missing');
        }

        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: "Get the latest 5 trending news headlines about Palestine (Gaza, West Bank, Jerusalem) from the last 24 hours. Return them as a JSON array of objects with: id (number), title (string in Arabic), source (string in Arabic), time (string in Arabic like 'منذ ساعة'), trending (boolean), alert (boolean).",
          config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  source: { type: Type.STRING },
                  time: { type: Type.STRING },
                  trending: { type: Type.BOOLEAN },
                  alert: { type: Type.BOOLEAN }
                },
                required: ["id", "title", "source", "time"]
              }
            }
          },
        });
        
        const data = JSON.parse(response.text || "[]");
        setNews(data);
      } catch (err) {
        console.error("Failed to fetch news", err);
        // Fallback to mock data if AI fails
        setNews([
          { id: 1, title: "دخول المساعدات الإنسانية إلى غزة عبر معبر رفح", source: "الجزيرة", time: "منذ ساعتين", trending: true },
          { id: 2, title: "تطورات ميدانية في الضفة الغربية والقدس", source: "وكالة وفا", time: "منذ 5 ساعات" },
          { id: 3, title: "تنبيه طارئ: أمطار غزيرة متوقعة في غزة", source: "الأرصاد الجوية", time: "منذ ساعة", alert: true },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-zinc-900 flex items-center gap-2">
          <TrendingUp size={18} className="text-emerald-600" />
          الأخبار الشائعة
        </h3>
      </div>
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse flex gap-2">
                <div className="w-full h-4 bg-zinc-100 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          news.map(item => (
            <div key={item.id} className="group cursor-pointer">
              <div className="flex items-start gap-2">
                {item.alert && <AlertTriangle size={16} className="text-amber-500 mt-1 flex-shrink-0" />}
                <div>
                  <p className="text-sm font-semibold text-zinc-800 group-hover:text-emerald-600 transition-colors leading-snug">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-zinc-500">{item.source}</span>
                    <span className="text-xs text-zinc-300">·</span>
                    <span className="text-xs text-zinc-500">{item.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <button className="w-full mt-4 py-2 text-sm font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
        عرض كل الأخبار
      </button>
    </div>
  );
};

const DownloadApp = () => {
  const [os, setOs] = useState<'android' | 'ios' | 'other'>('other');

  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    if (/android/i.test(userAgent)) {
      setOs('android');
    } else if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
      setOs('ios');
    }
  }, []);

  const handleDownload = () => {
    if (os === 'android') {
      // Mock link for android
      window.open('https://play.google.com/store/apps/details?id=com.palestine.platform', '_blank');
    } else if (os === 'ios') {
      // Mock link for ios
      window.open('https://apps.apple.com/app/palestine-platform/id123456789', '_blank');
    } else {
      alert('يرجى فتح الموقع من هاتفك لتحميل التطبيق.');
    }
  };

  return (
    <div className="fixed left-6 bottom-24 lg:bottom-10 z-40">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleDownload}
        className="bg-zinc-900 text-white p-4 rounded-full shadow-2xl flex items-center gap-2 group"
      >
        <Download size={24} />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 whitespace-nowrap font-bold">
          تحميل التطبيق
        </span>
      </motion.button>
    </div>
  );
};

const DonationWidget = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleApprove = async (details: any) => {
    setLoading(true);
    try {
      const res = await fetch('/api/donations/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: 'gaza-relief',
          donorId: user?.id || 'anonymous',
          amount: Number(amount),
          currency: 'USD',
          transactionId: details.id
        })
      });
      if (res.ok) {
        alert('تم التبرع بنجاح! شكراً لك.');
        setIsModalOpen(false);
        setAmount('');
      } else {
        alert('حدث خطأ أثناء تسجيل التبرع.');
      }
    } catch (err) {
      alert('حدث خطأ في الاتصال.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-emerald-900 text-white border border-emerald-800 rounded-2xl p-4 shadow-lg overflow-hidden relative">
        <div className="relative z-10">
          <h3 className="font-bold flex items-center gap-2 mb-2">
            <HeartHandshake size={20} />
            دعم إغاثة غزة
          </h3>
          <p className="text-emerald-100 text-sm mb-4">ساعد في توفير الإمدادات الطبية والغذاء للعائلات المحتاجة.</p>
          <div className="w-full bg-emerald-800 h-2 rounded-full mb-2">
            <div className="bg-emerald-400 h-full rounded-full w-3/4"></div>
          </div>
          <div className="flex justify-between text-xs font-medium mb-4">
            <span>تم جمع $75,400</span>
            <span>75% من الهدف $100k</span>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-white text-emerald-900 py-2 rounded-xl font-bold hover:bg-emerald-50 transition-colors"
          >
            تبرع الآن
          </button>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10">
          <HeartHandshake size={120} />
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-zinc-900">التبرع لإغاثة غزة</h2>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 text-zinc-400 hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-zinc-600">اختر مبلغ التبرع:</p>
                  <div className="grid grid-cols-3 gap-3">
                    {['$10', '$50', '$100'].map(val => (
                      <button 
                        key={val} 
                        onClick={() => setAmount(val.replace('$', ''))}
                        className={cn(
                          "py-2 border rounded-xl font-bold transition-colors",
                          amount === val.replace('$', '') 
                            ? "bg-emerald-600 text-white border-emerald-600" 
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        )}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1">مبلغ مخصص</label>
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="أدخل المبلغ" 
                      className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" 
                    />
                  </div>
                  
                  <div className="mt-4">
                    {loading && <p className="text-center text-emerald-600 mb-4 font-bold">جاري المعالجة...</p>}
                    {amount ? (
                      <div className="relative z-0">
                        <PayPalButtons 
                          style={{ layout: "vertical", shape: "rect" }}
                          createOrder={(data, actions) => {
                            return actions.order.create({
                              intent: "CAPTURE",
                              purchase_units: [
                                {
                                  amount: {
                                    currency_code: "USD",
                                    value: amount,
                                  },
                                },
                              ],
                            });
                          }}
                          onApprove={async (data, actions) => {
                            if (actions.order) {
                              const details = await actions.order.capture();
                              await handleApprove(details);
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <button 
                        disabled
                        className="w-full bg-emerald-600/50 text-white py-3 rounded-xl font-bold cursor-not-allowed"
                      >
                        يرجى إدخال مبلغ التبرع أولاً
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

const CreatePost = ({ onPostCreated }: { onPostCreated: () => void }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<{ url: string, type: string } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMedia({
          url: reader.result as string,
          type: file.type.startsWith('video/') ? 'video' : 'image'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if (!content.trim() && !media) return;
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          content,
          mediaUrl: media?.url,
          mediaType: media?.type
        })
      });
      setContent('');
      setMedia(null);
      onPostCreated();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-4 mb-6 shadow-sm">
      <div className="flex gap-3">
        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} className="w-10 h-10 rounded-full bg-zinc-100" />
        <div className="flex-1">
          <textarea 
            placeholder="ماذا يحدث في فلسطين؟"
            className="w-full border-none focus:ring-0 text-lg resize-none placeholder:text-zinc-400"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          
          {media && (
            <div className="relative mt-2 rounded-xl overflow-hidden border border-zinc-100">
              <button 
                onClick={() => setMedia(null)}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
              >
                <X size={16} />
              </button>
              {media.type === 'video' ? (
                <video src={media.url} controls className="w-full max-h-64 object-cover" />
              ) : (
                <img src={media.url} className="w-full max-h-64 object-cover" />
              )}
            </div>
          )}

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-100">
            <div className="flex gap-2">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*,video/*" 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors flex items-center gap-1" 
                title="إضافة صورة"
              >
                <ImageIcon size={20} />
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors flex items-center gap-1" 
                title="إضافة فيديو"
              >
                <Video size={20} />
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors flex items-center gap-1" 
                title="إضافة ريلز"
              >
                <Film size={20} />
              </button>
            </div>
            <button 
              onClick={handlePost}
              disabled={!content.trim() && !media}
              className="bg-emerald-600 text-white px-6 py-2 rounded-full font-bold disabled:opacity-50 hover:bg-emerald-700 transition-colors"
            >
              نشر
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const FriendsView = () => {
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setFriends(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  if (loading) return <div className="text-center py-8 text-zinc-500">جاري التحميل...</div>;

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Users className="text-emerald-600" />
        الأصدقاء والمجتمع
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {friends.map(friend => (
          <div key={friend.user_id} className="flex items-center justify-between p-4 border border-zinc-100 rounded-xl hover:border-emerald-100 transition-colors">
            <div className="flex items-center gap-3">
              <img src={friend.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.username}`} className="w-12 h-12 rounded-full bg-zinc-100" />
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-zinc-900">{friend.display_name}</span>
                  {friend.is_verified === 1 && <ShieldCheck size={14} className="text-blue-500 fill-blue-500/10" />}
                </div>
                <span className="text-zinc-500 text-sm">@{friend.username}</span>
              </div>
            </div>
            <button className="px-4 py-1.5 bg-emerald-50 text-emerald-600 font-medium rounded-full hover:bg-emerald-600 hover:text-white transition-colors">
              متابعة
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: 'مرحباً! أنا مساعد أخبار فلسطين الذكي. يمكنني تلخيص الأخبار، التحقق من الادعاءات، أو مساعدتك في العثور على المعلومات. كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userMsg })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.summary || "عذراً، لم أتمكن من معالجة هذا الطلب الآن." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "خطأ في الاتصال بخدمة الذكاء الاصطناعي." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white border border-zinc-200 rounded-3xl shadow-2xl w-80 sm:w-96 mb-4 overflow-hidden flex flex-col h-[400px] sm:h-[500px]"
          >
            <div className="bg-emerald-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} />
                <span className="font-bold">مساعد الأخبار الذكي</span>
              </div>
              <button onClick={() => setIsOpen(false)}><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50">
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  "max-w-[80%] p-3 rounded-2xl text-sm",
                  m.role === 'user' ? "bg-emerald-600 text-white mr-auto rounded-tl-none" : "bg-white text-zinc-800 border border-zinc-200 ml-auto rounded-tr-none"
                )}>
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                </div>
              ))}
              {isTyping && (
                <div className="bg-white text-zinc-800 border border-zinc-200 ml-auto rounded-2xl rounded-tr-none p-3 max-w-[80%] text-sm italic">
                  المساعد يفكر...
                </div>
              )}
            </div>
            <div className="p-4 bg-white border-t border-zinc-100 flex gap-2">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="اسأل عن الأخبار..."
                className="flex-1 bg-zinc-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
              />
              <button 
                onClick={handleSend}
                className="bg-emerald-600 text-white p-2 rounded-full hover:bg-emerald-700 transition-colors"
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-emerald-600 text-white p-4 rounded-full shadow-lg hover:bg-emerald-700 transition-all hover:scale-110 active:scale-95"
      >
        <ShieldCheck size={28} />
      </button>
    </div>
  );
};

const AppealsView = () => {
  const [appeals, setAppeals] = useState([
    { id: 1, title: "عائلة بلا مأوى في خانيونس", description: "تحتاج عائلة مكونة من 6 أفراد إلى خيمة ومستلزمات شتوية عاجلة.", target: 500, raised: 150 },
    { id: 2, title: "توفير أدوية لمرضى السرطان", description: "نقص حاد في الأدوية الأساسية لمرضى السرطان في مستشفيات غزة.", target: 2000, raised: 1200 },
    { id: 3, title: "كفالة أيتام", description: "كفالة 10 أطفال فقدوا ذويهم في الأحداث الأخيرة.", target: 1000, raised: 800 },
  ]);
  const [selectedAppeal, setSelectedAppeal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleApprove = async (id: number, details: any) => {
    setLoading(true);
    try {
      const res = await fetch('/api/donations/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: `appeal-${id}`,
          donorId: user?.id || 'anonymous',
          amount: 50, // Default fixed amount for quick appeal response
          currency: 'USD',
          transactionId: details.id
        })
      });
      if (res.ok) {
        setAppeals(prev => prev.map(a => a.id === id ? { ...a, raised: a.raised + 50 } : a));
        alert('تم التبرع بنجاح! شكراً لاستجابتك للمناشدة.');
        setSelectedAppeal(null);
      } else {
        alert('حدث خطأ أثناء تسجيل التبرع.');
      }
    } catch (err) {
      alert('حدث خطأ في الاتصال.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Megaphone className="text-emerald-600" />
          المناشدات العاجلة
        </h2>
        <div className="space-y-6">
          {appeals.map(appeal => (
            <div key={appeal.id} className="border border-zinc-100 rounded-xl p-4 hover:border-emerald-100 transition-colors">
              <h3 className="font-bold text-lg text-zinc-900 mb-2">{appeal.title}</h3>
              <p className="text-zinc-600 mb-4">{appeal.description}</p>
              <div className="w-full bg-zinc-100 h-2 rounded-full mb-2">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min((appeal.raised / appeal.target) * 100, 100)}%` }}></div>
              </div>
              <div className="flex justify-between text-sm font-medium text-zinc-500 mb-4">
                <span>تم جمع ${appeal.raised}</span>
                <span>الهدف ${appeal.target}</span>
              </div>
              <button 
                onClick={() => setSelectedAppeal(appeal.id)}
                className="w-full bg-emerald-50 text-emerald-600 py-2 rounded-xl font-bold hover:bg-emerald-600 hover:text-white transition-colors"
              >
                استجب للمناشدة ($50)
              </button>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedAppeal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-zinc-900">تبرع للمناشدة</h2>
                  <button onClick={() => setSelectedAppeal(null)} className="p-2 text-zinc-400 hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-zinc-600 text-center mb-4">أنت على وشك التبرع بمبلغ <strong>$50</strong> لهذه المناشدة العاجلة.</p>
                  
                  <div className="mt-4">
                    {loading && <p className="text-center text-emerald-600 mb-4 font-bold">جاري المعالجة...</p>}
                    <div className="relative z-0">
                      <PayPalButtons 
                        style={{ layout: "vertical", shape: "rect" }}
                        createOrder={(data, actions) => {
                          return actions.order.create({
                            intent: "CAPTURE",
                            purchase_units: [
                              {
                                amount: {
                                  currency_code: "USD",
                                  value: "50.00",
                                },
                              },
                            ],
                          });
                        }}
                        onApprove={async (data, actions) => {
                          if (actions.order) {
                            const details = await actions.order.capture();
                            await handleApprove(selectedAppeal, details);
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

const PrivacyPolicyView = () => (
  <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm prose prose-emerald max-w-none">
    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
      <Shield className="text-emerald-600" />
      سياسة الخصوصية
    </h2>
    <div className="space-y-4 text-zinc-700">
      <p>نحن في منصة فلسطين نولي اهتماماً كبيراً لخصوصية مستخدمينا. توضح هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا لمعلوماتك الشخصية.</p>
      <h3 className="text-lg font-bold text-zinc-900 mt-6">1. جمع المعلومات</h3>
      <p>نقوم بجمع المعلومات التي تقدمها لنا مباشرة عند إنشاء حساب، مثل الاسم والبريد الإلكتروني، بالإضافة إلى المعلومات التي يتم جمعها تلقائياً أثناء استخدامك للمنصة.</p>
      <h3 className="text-lg font-bold text-zinc-900 mt-6">2. استخدام المعلومات</h3>
      <p>نستخدم معلوماتك لتوفير خدماتنا وتحسينها، وتخصيص تجربتك، والتواصل معك بشأن التحديثات والميزات الجديدة.</p>
      <h3 className="text-lg font-bold text-zinc-900 mt-6">3. حماية البيانات</h3>
      <p>نتخذ إجراءات أمنية صارمة لحماية معلوماتك من الوصول غير المصرح به أو التعديل أو الإفصاح أو الإتلاف.</p>
    </div>
  </div>
);

const TermsAndConditionsView = () => (
  <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm prose prose-emerald max-w-none">
    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
      <FileText className="text-emerald-600" />
      الأحكام والشروط
    </h2>
    <div className="space-y-4 text-zinc-700">
      <p>مرحباً بك في منصة فلسطين. باستخدامك لمنصتنا، فإنك توافق على الالتزام بهذه الأحكام والشروط.</p>
      <h3 className="text-lg font-bold text-zinc-900 mt-6">1. شروط الاستخدام</h3>
      <p>يجب أن تستخدم المنصة لأغراض قانونية فقط وبطريقة لا تنتهك حقوق الآخرين أو تقيد استخدامهم للمنصة.</p>
      <h3 className="text-lg font-bold text-zinc-900 mt-6">2. المحتوى</h3>
      <p>أنت مسؤول عن أي محتوى تقوم بنشره على المنصة. نحتفظ بالحق في إزالة أي محتوى ينتهك سياساتنا أو يعتبر غير لائق.</p>
      <h3 className="text-lg font-bold text-zinc-900 mt-6">3. التبرعات</h3>
      <p>جميع التبرعات التي تتم عبر المنصة نهائية وغير قابلة للاسترداد. نضمن وصول التبرعات إلى الجهات الموثوقة والمستحقة.</p>
    </div>
  </div>
);

const DonationView = () => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();
  
  const handleApprove = async (details: any) => {
    setLoading(true);
    try {
      const res = await fetch('/api/donations/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: 'general-fund',
          donorId: user?.id || 'anonymous',
          amount: Number(amount),
          currency: 'USD',
          transactionId: details.id
        })
      });
      if (res.ok) {
        setSuccess(true);
        setAmount('');
      } else {
        alert('حدث خطأ أثناء تسجيل التبرع.');
      }
    } catch (err) {
      alert('حدث خطأ في الاتصال.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-3xl font-bold text-zinc-900 mb-4">شكراً لتبرعك!</h2>
        <p className="text-zinc-600 mb-8">لقد تم استلام تبرعك بنجاح. مساهمتك ستحدث فرقاً حقيقياً.</p>
        <button 
          onClick={() => setSuccess(false)}
          className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors"
        >
          تبرع مرة أخرى
        </button>
      </div>
    );
  }
  
  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <HeartHandshake className="text-emerald-600" />
        التبرع لدعم فلسطين
      </h2>
      <div className="max-w-xl mx-auto">
        <div className="bg-emerald-50 rounded-2xl p-6 mb-8 text-center">
          <Heart className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-emerald-900 mb-2">كل تبرع يصنع فرقاً</h3>
          <p className="text-emerald-700">مساهمتك تساعد في توفير الغذاء والدواء والمأوى للعائلات المحتاجة في فلسطين.</p>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-3">اختر مبلغ التبرع</label>
            <div className="grid grid-cols-3 gap-4">
              {['$10', '$50', '$100'].map(val => (
                <button 
                  key={val}
                  onClick={() => setAmount(val.replace('$', ''))}
                  className={cn(
                    "py-3 rounded-xl font-bold transition-colors border",
                    amount === val.replace('$', '') 
                      ? "bg-emerald-600 text-white border-emerald-600" 
                      : "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                  )}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">أو أدخل مبلغاً مخصصاً</label>
            <div className="relative">
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">$</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="المبلغ" 
                className="w-full pl-4 pr-8 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" 
              />
            </div>
          </div>
          
          <div className="mt-4">
            {loading && <p className="text-center text-emerald-600 mb-4 font-bold">جاري المعالجة...</p>}
            {amount ? (
              <div className="relative z-0">
                <PayPalButtons 
                  style={{ layout: "vertical", shape: "rect" }}
                  createOrder={(data, actions) => {
                    return actions.order.create({
                      intent: "CAPTURE",
                      purchase_units: [
                        {
                          amount: {
                            currency_code: "USD",
                            value: amount,
                          },
                        },
                      ],
                    });
                  }}
                  onApprove={async (data, actions) => {
                    if (actions.order) {
                      const details = await actions.order.capture();
                      await handleApprove(details);
                    }
                  }}
                />
              </div>
            ) : (
              <button 
                disabled
                className="w-full bg-emerald-600/50 text-white py-4 rounded-xl font-bold text-lg cursor-not-allowed"
              >
                يرجى إدخال مبلغ التبرع أولاً
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardView = () => {
  const [stats, setStats] = useState({ totalDonated: 0, activeCampaigns: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/donations/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  if (loading) return <div className="text-center py-8 text-zinc-500">جاري التحميل...</div>;

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <ShieldCheck className="text-emerald-600" />
        لوحة التحكم والإحصائيات
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-center">
          <HeartHandshake className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-emerald-900 mb-1">إجمالي التبرعات</h3>
          <p className="text-4xl font-bold text-emerald-700">${stats.totalDonated.toLocaleString()}</p>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center">
          <Megaphone className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-blue-900 mb-1">المناشدات النشطة</h3>
          <p className="text-4xl font-bold text-blue-700">{stats.activeCampaigns}</p>
        </div>
      </div>
    </div>
  );
};

const ProfileView = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetch(`/api/posts/user/${user.id}`)
        .then(res => res.json())
        .then(data => {
          setPosts(data);
          setLoading(false);
        })
        .catch(console.error);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-sm">
        <UserIcon className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">الملف الشخصي</h2>
        <p className="text-zinc-500">يرجى تسجيل الدخول لعرض ملفك الشخصي.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-32 bg-emerald-600"></div>
        <div className="relative z-10 mt-12 flex flex-col sm:flex-row items-center sm:items-end gap-6">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} className="w-32 h-32 rounded-full border-4 border-white bg-zinc-100 shadow-md" />
          <div className="text-center sm:text-right flex-1 pb-2">
            <h2 className="text-3xl font-bold text-zinc-900">{user.email.split('@')[0]}</h2>
            <p className="text-zinc-500" dir="ltr">@{user.email.split('@')[0]}</p>
          </div>
          <button className="px-6 py-2 bg-zinc-100 text-zinc-700 font-medium rounded-xl hover:bg-zinc-200 transition-colors">
            تعديل الملف
          </button>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <FileText className="text-emerald-600" />
          منشوراتي
        </h3>
        {loading ? (
          <div className="text-center py-8 text-zinc-500">جاري التحميل...</div>
        ) : posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map(post => <PostCard key={post.id} post={post} />)}
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-500">لا توجد منشورات بعد.</div>
        )}
      </div>
    </div>
  );
};

// --- Main App ---

const MobileBottomNav = ({ currentView, setCurrentView }: { currentView: string, setCurrentView: (v: any) => void }) => {
  const navItems = [
    { id: 'home', icon: <Home size={24} />, label: 'الرئيسية' },
    { id: 'friends', icon: <Users size={24} />, label: 'الأصدقاء' },
    { id: 'explore', icon: <Search size={24} />, label: 'استكشف' },
    { id: 'notifications', icon: <Bell size={24} />, label: 'الإشعارات' },
    { id: 'profile', icon: <UserIcon size={24} />, label: 'الملف الشخصي' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 z-40 lg:hidden pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id as any)}
            className={cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
              currentView === item.id ? "text-emerald-600" : "text-zinc-500 hover:text-zinc-900"
            )}
          >
            {item.icon}
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const AuthModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'حدث خطأ ما');
      }
      
      if (isLogin) {
        login(data.token, data.user);
        onClose();
      } else {
        setIsLogin(true);
        setError('تم التسجيل بنجاح! يرجى تسجيل الدخول.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">{isLogin ? 'تسجيل الدخول' : 'إنشاء حساب'}</h2>
            <button onClick={onClose} className="p-2 text-zinc-400 hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition-colors">
              <X size={20} />
            </button>
          </div>
          
          {error && (
            <div className={`p-3 rounded-xl mb-4 text-sm ${error.includes('بنجاح') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">البريد الإلكتروني</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">كلمة المرور</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                dir="ltr"
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'جاري المعالجة...' : (isLogin ? 'دخول' : 'تسجيل')}
            </button>
          </form>
          
          <div className="mt-6 text-center text-sm text-zinc-500">
            {isLogin ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل؟'}
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-emerald-600 font-bold mr-2 hover:underline"
            >
              {isLogin ? 'سجل الآن' : 'سجل الدخول'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const { user, isLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentView, setCurrentView] = useState<'home' | 'friends' | 'explore' | 'notifications' | 'messages' | 'bookmarks' | 'profile' | 'privacy' | 'terms' | 'donation' | 'appeals' | 'dashboard'>('home');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts/feed');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360]
          }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="w-20 h-20 flex items-center justify-center drop-shadow-2xl"
        >
          <PalestineMapIcon className="w-full h-full" />
        </motion.div>
        <p className="text-zinc-400 font-medium animate-pulse">جاري تحميل منصة فلسطين...</p>
      </div>
    </div>
  );

  return (
    <PayPalScriptProvider options={{ clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || "Ad2iLjEqumYk_8SH20QJvkzhRWIOn4zbp3x8PV5Tv3JAa0BNhdHjD16UN5j2S8FuUCKRa2kGZf0LRQFg", currency: "USD" }}>
      <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
        <Navbar onOpenAuth={() => setIsAuthModalOpen(true)} currentView={currentView} setCurrentView={setCurrentView} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar - Navigation & Profile */}
          <aside className="hidden lg:block lg:col-span-3 space-y-6">
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              {user ? (
                <div className="text-center">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} className="w-20 h-20 rounded-full mx-auto mb-4 bg-zinc-100" />
                  <h2 className="font-bold text-lg">{user.email.split('@')[0]}</h2>
                  <p className="text-zinc-500 text-sm mb-4" dir="ltr">@{user.email.split('@')[0]}</p>
                  <div className="flex justify-around border-t border-zinc-100 pt-4">
                    <div>
                      <p className="font-bold">1.2k</p>
                      <p className="text-xs text-zinc-500">متابع</p>
                    </div>
                    <div>
                      <p className="font-bold">450</p>
                      <p className="text-xs text-zinc-500">يتابع</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-zinc-500 text-sm mb-4">سجل الدخول لمشاركة صوتك ودعم المجتمع.</p>
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    className="w-full bg-emerald-600 text-white py-2 rounded-xl font-bold hover:bg-emerald-700 transition-colors"
                  >
                    ابدأ الآن
                  </button>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <SidebarLink icon={<Home />} label="الرئيسية" active={currentView === 'home'} onClick={() => setCurrentView('home')} />
              <SidebarLink icon={<Users />} label="الأصدقاء" active={currentView === 'friends'} onClick={() => setCurrentView('friends')} />
              <SidebarLink icon={<Search />} label="استكشف" active={currentView === 'explore'} onClick={() => setCurrentView('explore')} />
              <SidebarLink icon={<Megaphone />} label="المناشدات" active={currentView === 'appeals'} onClick={() => setCurrentView('appeals')} />
              <SidebarLink icon={<HeartHandshake />} label="التبرع" active={currentView === 'donation'} onClick={() => setCurrentView('donation')} />
              <SidebarLink icon={<Bell />} label="الإشعارات" active={currentView === 'notifications'} onClick={() => setCurrentView('notifications')} />
              <SidebarLink icon={<Mail />} label="الرسائل" active={currentView === 'messages'} onClick={() => setCurrentView('messages')} />
              <SidebarLink icon={<Bookmark />} label="العلامات المرجعية" active={currentView === 'bookmarks'} onClick={() => setCurrentView('bookmarks')} />
              <SidebarLink icon={<ShieldCheck />} label="لوحة التحكم" active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
              <SidebarLink icon={<UserIcon />} label="الملف الشخصي" active={currentView === 'profile'} onClick={() => setCurrentView('profile')} />
            </div>
          </aside>

          {/* Main Content */}
          <section className="col-span-1 lg:col-span-6">
            {currentView === 'home' && (
              <>
                <CreatePost onPostCreated={fetchPosts} />
                
                <div className="space-y-4">
                  {posts.length > 0 ? (
                    posts.map(post => <PostCard key={post.id} post={post} />)
                  ) : (
                    // Empty state / Skeleton
                    [1, 2, 3].map(i => (
                      <div key={i} className="bg-white border border-zinc-200 rounded-2xl p-4 h-48 animate-pulse">
                        <div className="flex gap-3">
                          <div className="w-12 h-12 bg-zinc-100 rounded-full" />
                          <div className="flex-1 space-y-3">
                            <div className="h-4 bg-zinc-100 rounded w-1/4" />
                            <div className="h-4 bg-zinc-100 rounded w-full" />
                            <div className="h-4 bg-zinc-100 rounded w-3/4" />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
            
            {currentView === 'friends' && <FriendsView />}
            
            {currentView === 'explore' && (
              <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-sm">
                <Search className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">استكشف</h2>
                <p className="text-zinc-500">اكتشف أحدث الأخبار والمواضيع الشائعة.</p>
              </div>
            )}

            {currentView === 'notifications' && (
              <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-sm">
                <Bell className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">الإشعارات</h2>
                <p className="text-zinc-500">لا توجد إشعارات جديدة حالياً.</p>
              </div>
            )}

            {currentView === 'messages' && (
              <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-sm">
                <Mail className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">الرسائل</h2>
                <p className="text-zinc-500">تواصل مع أصدقائك ومجتمعك هنا.</p>
              </div>
            )}

            {currentView === 'bookmarks' && (
              <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-sm">
                <Bookmark className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">العلامات المرجعية</h2>
                <p className="text-zinc-500">المنشورات التي حفظتها ستظهر هنا.</p>
              </div>
            )}

            {currentView === 'profile' && <ProfileView />}
            {currentView === 'dashboard' && <DashboardView />}

            {currentView === 'privacy' && <PrivacyPolicyView />}
            {currentView === 'terms' && <TermsAndConditionsView />}
            {currentView === 'donation' && <DonationView />}
            {currentView === 'appeals' && <AppealsView />}

          </section>

          {/* Right Sidebar - Widgets */}
          <aside className="hidden lg:block lg:col-span-3 space-y-6">
            <DonationWidget />
            <NewsWidget />
            <div className="text-xs text-zinc-400 px-4">
              <p>© 2026 منصة فلسطين. جميع الحقوق محفوظة.</p>
              <div className="flex gap-2 mt-1">
                <a href="#" onClick={(e) => { e.preventDefault(); setCurrentView('privacy'); }} className="hover:underline">الخصوصية</a>
                <a href="#" onClick={(e) => { e.preventDefault(); setCurrentView('terms'); }} className="hover:underline">الشروط</a>
                <a href="#" className="hover:underline">ملفات تعريف الارتباط</a>
              </div>
            </div>
          </aside>

        </div>
      </main>

      <AIAssistant />
      <DownloadApp />
      <MobileBottomNav currentView={currentView} setCurrentView={setCurrentView} />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
    </PayPalScriptProvider>
  );
}

const SidebarLink = ({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) => (
  <a href="#" onClick={(e) => { e.preventDefault(); onClick?.(); }} className={cn(
    "flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all",
    active ? "bg-emerald-50 text-emerald-600" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
  )}>
    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 24 }) : icon}
    <span className="text-lg">{label}</span>
  </a>
);
