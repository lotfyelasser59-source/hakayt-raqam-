import {
  ArrowDown,
  ArrowUpLeft,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Headphones,
  Heart,
  ImagePlus,
  Instagram,
  Link2,
  LoaderCircle,
  LockKeyhole,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  Send,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import {
  type ChangeEvent,
  type FormEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ASSET_BUCKET, supabase } from '@/lib/supabase';
import type { Episode, EpisodeComment, EpisodeForm } from '@/types';

const DEFAULT_LOGO = '/WhatsApp_Image_1448-07-02_at_20.30.31.jpeg';
const ADMIN_PASSWORD = 'monakhamis412';
const VISITOR_KEY = 'hikayat-raqam-visitor';

const fallbackEpisodes: Episode[] = [
  {
    id: 'fallback-1',
    episode_number: 1,
    title: 'لماذا تبدأ الأرقام بالحكاية؟',
    description: 'نفتح الدفتر الأول ونسأل: كيف تتحول الأرقام من رموز جامدة إلى قصص نعيشها ونكتشفها؟',
    audio_url: null,
    cover_url: null,
    duration: 'قريباً',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'fallback-2',
    episode_number: 2,
    title: 'سرّ النمط الذي لا نراه',
    description: 'في كل تكرار حكاية مخفية. نقترب من الأنماط الصغيرة التي تصنع قرارات كبيرة.',
    audio_url: null,
    cover_url: null,
    duration: 'قريباً',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'fallback-3',
    episode_number: 3,
    title: 'من المعادلة إلى الخيال',
    description: 'رحلة قصيرة بين السؤال والحل، وبين ما نعرفه وما يدهشنا في الطريق.',
    audio_url: null,
    cover_url: null,
    duration: 'قريباً',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

function getVisitorId(): string {
  const existing = window.localStorage.getItem(VISITOR_KEY);
  if (existing) return existing;
  const visitorId = `${crypto.randomUUID()}-${Date.now()}`;
  window.localStorage.setItem(VISITOR_KEY, visitorId);
  return visitorId;
}

function formatTime(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '00:00';
  const minutes = Math.floor(value / 60).toString().padStart(2, '0');
  const seconds = Math.floor(value % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function getAssetUrl(path: string | null, fallback: string): string {
  if (!path) return fallback;
  if (path.startsWith('http')) return path;
  if (!supabase) return fallback;
  return supabase.storage.from(ASSET_BUCKET).getPublicUrl(path).data.publicUrl;
}

function EpisodeCard({
  episode,
  coverUrl,
  likes,
  liked,
  featured,
  onPlay,
  onLike,
  onDetails,
  onShare,
}: {
  episode: Episode;
  coverUrl: string;
  likes: number;
  liked: boolean;
  featured: boolean;
  onPlay: (episode: Episode) => void;
  onLike: (episode: Episode) => void;
  onDetails: (episode: Episode) => void;
  onShare: (episode: Episode) => void;
}) {
  const handleTilt = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -7;
    const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
    const pointerX = ((event.clientX - rect.left) / rect.width) * 100;
    const pointerY = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty('--tilt-x', `${rotateX}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${rotateY}deg`);
    event.currentTarget.style.setProperty('--pointer-x', `${pointerX}%`);
    event.currentTarget.style.setProperty('--pointer-y', `${pointerY}%`);
  };

  const resetTilt = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
    event.currentTarget.style.setProperty('--pointer-x', '50%');
    event.currentTarget.style.setProperty('--pointer-y', '50%');
  };

  return (
    <article
      className={`episode-card ${featured ? 'episode-card--featured' : ''}`}
      onPointerMove={handleTilt}
      onPointerLeave={resetTilt}
    >
      <div className="episode-card__shine" />
      <div className="episode-artwork">
        <img src={coverUrl} alt={`غلاف الحلقة ${episode.episode_number}`} />
        <div className="episode-artwork__veil" />
        <span className="episode-number">{episode.episode_number.toString().padStart(2, '0')}</span>
        <button className="artwork-play" type="button" onClick={() => onPlay(episode)} aria-label={`تشغيل ${episode.title}`}>
          {episode.audio_url ? <Play size={20} fill="currentColor" /> : <Headphones size={20} />}
        </button>
        <span className="episode-format"><Radio size={12} /> صوت وحكاية</span>
      </div>
      <div className="episode-card__body">
        <div className="episode-card__meta">
          <span><Clock3 size={14} /> {episode.duration}</span>
          <span>الحلقة {episode.episode_number}</span>
        </div>
        <h3>{episode.title}</h3>
        <p>{episode.description}</p>
        <div className="episode-card__actions">
          <button className="primary-action" type="button" onClick={() => onPlay(episode)}>
            {episode.audio_url ? <Play size={16} fill="currentColor" /> : <Headphones size={16} />}
            {episode.audio_url ? 'استمع الآن' : 'استكشف الحلقة'}
          </button>
          <button className={`icon-action ${liked ? 'is-liked' : ''}`} type="button" onClick={() => onLike(episode)} aria-label="إعجاب">
            <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
            <span>{likes}</span>
          </button>
          <button className="icon-action" type="button" onClick={() => onDetails(episode)} aria-label="التعليقات">
            <MessageCircle size={17} />
          </button>
          <button className="icon-action" type="button" onClick={() => onShare(episode)} aria-label="مشاركة الحلقة">
            <Share2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

function App() {
  const [episodes, setEpisodes] = useState<Episode[]>(fallbackEpisodes);
  const [comments, setComments] = useState<Record<string, EpisodeComment[]>>({});
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [likedEpisodes, setLikedEpisodes] = useState<Record<string, boolean>>({});
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [toast, setToast] = useState('');
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [detailsEpisode, setDetailsEpisode] = useState<Episode | null>(null);
  const [commentName, setCommentName] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [commentSending, setCommentSending] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<'audio' | 'cover' | 'logo' | null>(null);
  const [newEpisode, setNewEpisode] = useState<EpisodeForm>({
    episode_number: '',
    title: '',
    description: '',
    duration: 'قريباً',
    audio_url: null,
    cover_url: null,
  });
  const audioRef = useRef<HTMLAudioElement>(null);
  const visitorId = useMemo(() => getVisitorId(), []);

  useEffect(() => {
    let mounted = true;
    const loadContent = async () => {
      if (!supabase) {
        setDataLoading(false);
        setDataError('');
        return;
      }
      const [episodesResult, commentsResult, likesResult, settingsResult] = await Promise.all([
        supabase.from('episodes').select('*').order('episode_number', { ascending: false }),
        supabase.from('episode_comments').select('*').eq('approved', true).order('created_at', { ascending: false }),
        supabase.from('episode_likes').select('episode_id, visitor_id'),
        supabase.from('site_settings').select('logo_url').eq('id', 'main').maybeSingle(),
      ]);
      if (!mounted) return;
      if (episodesResult.error || commentsResult.error || likesResult.error) {
        setDataError('نعرض لك النسخة المحلية الآن، وسيعود الاتصال تلقائياً عند توفره.');
      } else {
        if (episodesResult.data && episodesResult.data.length > 0) setEpisodes(episodesResult.data as Episode[]);
        const groupedComments = (commentsResult.data ?? []).reduce<Record<string, EpisodeComment[]>>((grouped, item) => {
          const comment = item as EpisodeComment;
          grouped[comment.episode_id] = [...(grouped[comment.episode_id] ?? []), comment];
          return grouped;
        }, {});
        const likeCounts: Record<string, number> = {};
        const liked: Record<string, boolean> = {};
        (likesResult.data ?? []).forEach((item) => {
          const episodeId = String(item.episode_id);
          likeCounts[episodeId] = (likeCounts[episodeId] ?? 0) + 1;
          if (item.visitor_id === visitorId) liked[episodeId] = true;
        });
        setComments(groupedComments);
        setLikes(likeCounts);
        setLikedEpisodes(liked);
      }
      if (settingsResult.data?.logo_url) setLogoUrl(getAssetUrl(settingsResult.data.logo_url, DEFAULT_LOGO));
      setDataLoading(false);
    };
    void loadContent();
    return () => {
      mounted = false;
    };
  }, [visitorId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeEpisode) return;
    if (!activeEpisode.audio_url) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    audio.src = getAssetUrl(activeEpisode.audio_url, '');
    audio.load();
    void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, [activeEpisode]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const share = async (title: string, text: string, url = window.location.href) => {
    if (navigator.share) {
      await navigator.share({ title, text, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard?.writeText(url);
    setToast('تم نسخ الرابط للمشاركة');
  };

  const playEpisode = (episode: Episode) => {
    setActiveEpisode(episode);
    if (!episode.audio_url) setToast('هذه الحلقة ستتوفر قريباً بصوتها الكامل');
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!activeEpisode?.audio_url || !audio) {
      setToast('أضف ملفاً صوتياً من لوحة الإدارة لتشغيل الحلقة');
      return;
    }
    if (audio.paused) {
      void audio.play().then(() => setIsPlaying(true)).catch(() => setToast('تعذر تشغيل الملف الصوتي'));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleLike = async (episode: Episode) => {
    if (likedEpisodes[episode.id] || !supabase || episode.id.startsWith('fallback')) return;
    const { error } = await supabase.from('episode_likes').insert({ episode_id: episode.id, visitor_id: visitorId });
    if (!error) {
      setLikes((current) => ({ ...current, [episode.id]: (current[episode.id] ?? 0) + 1 }));
      setLikedEpisodes((current) => ({ ...current, [episode.id]: true }));
    }
  };

  const handleComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!detailsEpisode || !supabase || detailsEpisode.id.startsWith('fallback')) {
      setToast('التعليقات ستظهر بعد الاتصال بمساحة البودكاست');
      return;
    }
    if (commentName.trim().length < 2 || commentBody.trim().length < 2) return;
    setCommentSending(true);
    const { data, error } = await supabase.from('episode_comments').insert({
      episode_id: detailsEpisode.id,
      display_name: commentName.trim(),
      body: commentBody.trim(),
      approved: true,
    }).select().maybeSingle();
    setCommentSending(false);
    if (error || !data) {
      setToast('تعذر إرسال التعليق حالياً');
      return;
    }
    setComments((current) => ({
      ...current,
      [detailsEpisode.id]: [data as EpisodeComment, ...(current[detailsEpisode.id] ?? [])],
    }));
    setCommentName('');
    setCommentBody('');
    setToast('وصل تعليقك إلى الحكاية');
  };

  const uploadFile = async (file: File, folder: 'audio' | 'covers' | 'branding'): Promise<string | null> => {
    if (!supabase) return null;
    const extension = file.name.split('.').pop()?.toLowerCase() ?? 'bin';
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from(ASSET_BUCKET).upload(path, file, { upsert: false, contentType: file.type });
    if (error) return null;
    return supabase.storage.from(ASSET_BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>, kind: 'audio' | 'cover' | 'logo') => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingAsset(kind);
    const folder = kind === 'audio' ? 'audio' : kind === 'logo' ? 'branding' : 'covers';
    const url = await uploadFile(file, folder);
    setUploadingAsset(null);
    if (!url) {
      setAdminMessage('تعذر رفع الملف. تأكد من نوعه وحجمه ثم جرّب مرة أخرى.');
      return;
    }
    if (kind === 'audio') setNewEpisode((current) => ({ ...current, audio_url: url }));
    if (kind === 'cover') setNewEpisode((current) => ({ ...current, cover_url: url }));
    if (kind === 'logo') {
      setLogoUrl(url);
      await supabase?.from('site_settings').update({ logo_url: url }).eq('id', 'main');
    }
    setAdminMessage('تم رفع الملف بنجاح');
  };

  const createEpisode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const episodeNumber = Number(newEpisode.episode_number);
    if (!episodeNumber || !newEpisode.title.trim()) {
      setAdminMessage('أدخل رقم الحلقة وعنوانها أولاً');
      return;
    }
    const { data, error } = await supabase.from('episodes').insert({
      episode_number: episodeNumber,
      title: newEpisode.title.trim(),
      description: newEpisode.description.trim(),
      duration: newEpisode.duration.trim() || 'قريباً',
      audio_url: newEpisode.audio_url,
      cover_url: newEpisode.cover_url,
      published: true,
    }).select().maybeSingle();
    if (error || !data) {
      setAdminMessage('تعذر حفظ الحلقة. ربما رقم الحلقة مستخدم من قبل.');
      return;
    }
    setEpisodes((current) => [data as Episode, ...current].sort((a, b) => b.episode_number - a.episode_number));
    setNewEpisode({ episode_number: '', title: '', description: '', duration: 'قريباً', audio_url: null, cover_url: null });
    setAdminMessage('تم نشر الحلقة في قائمة الحكايات');
  };

  const deleteEpisode = async (episode: Episode) => {
    if (!supabase || !window.confirm(`حذف الحلقة «${episode.title}»؟`)) return;
    const { error } = await supabase.from('episodes').delete().eq('id', episode.id);
    if (error) {
      setAdminMessage('تعذر حذف الحلقة حالياً');
      return;
    }
    setEpisodes((current) => current.filter((item) => item.id !== episode.id));
    setAdminMessage('تم حذف الحلقة');
  };

  const unlockAdmin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (adminPassword === ADMIN_PASSWORD) {
      setAdminUnlocked(true);
      setShowAdminLogin(false);
      setShowAdminPanel(true);
      setAdminPassword('');
      setAdminMessage('');
    } else {
      setAdminMessage('كلمة المرور غير صحيحة');
    }
  };

  const episodeCover = (episode: Episode) => getAssetUrl(episode.cover_url, logoUrl);
  const totalLikes = Object.values(likes).reduce((total, count) => total + count, 0);
  const activeComments = detailsEpisode ? comments[detailsEpisode.id] ?? [] : [];

  return (
    <div className="app-shell" dir="rtl">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="حكاية رقم">
          <span className="brand-mark"><img src={logoUrl} alt="" /></span>
          <span><strong>حكاية رقم</strong><small>بودكاست الاكتشاف</small></span>
        </a>
        <nav className="main-nav" aria-label="التنقل الرئيسي">
          <a href="#episodes">الحلقات</a>
          <a href="#story">عن الحكاية</a>
          <a href="#footer">تواصل</a>
        </nav>
        <button className="header-share" type="button" onClick={() => void share('حكاية رقم', 'وراء كل رقم حكاية تستحق أن تُروى')}>
          <Share2 size={16} /> مشاركة
        </button>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> مدارس علماء الغد <span className="eyebrow-dot" /></div>
            <h1>وراء كل رقم<br /><em>حكاية</em></h1>
            <p className="hero-lede">نحوّل المعادلات إلى أسئلة، والأرقام إلى دهشة، وكل حلقة إلى نافذة جديدة على عالم الاكتشاف.</p>
            <div className="hero-actions">
              <a className="hero-primary" href="#episodes">اكتشف الحلقات <ArrowDown size={18} /></a>
              <button className="hero-secondary" type="button" onClick={() => void share('حكاية رقم', 'وراء كل رقم حكاية تستحق أن تُروى')}><Link2 size={17} /> شارك الحكاية</button>
            </div>
            <div className="hero-credits">
              <span><small>إعداد المعلمة</small><strong>سناء قرموش</strong></span>
              <i />
              <span><small>الطالبة</small><strong>لجين الأعصر</strong></span>
            </div>
          </div>
          <div
            className="hero-visual"
            aria-label="شعار حكاية رقم"
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -5;
              const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
              event.currentTarget.style.setProperty('--hero-tilt-x', `${rotateX}deg`);
              event.currentTarget.style.setProperty('--hero-tilt-y', `${rotateY}deg`);
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty('--hero-tilt-x', '0deg');
              event.currentTarget.style.setProperty('--hero-tilt-y', '0deg');
            }}
          >
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-equation equation-one">f(x) = x² + 4</div>
            <div className="hero-equation equation-two">∑ ∞ π</div>
            <div className="hero-logo-frame">
              <div className="hero-logo-glow" />
              <img src={logoUrl} alt="شعار بودكاست حكاية رقم" />
              <span className="hero-logo-caption">كل اكتشاف يبدأ بسؤال</span>
            </div>
            <div className="floating-number number-one">١</div>
            <div className="floating-number number-two">∞</div>
            <div className="floating-number number-three">π</div>
          </div>
          <div className="scroll-cue"><span>مرّر لاكتشاف الحكاية</span><ArrowDown size={15} /></div>
        </section>

        <section className="signal-strip" aria-label="إحصاءات البودكاست">
          <div><span className="signal-icon"><Radio size={19} /></span><strong>{episodes.length.toString().padStart(2, '0')}</strong><small>حلقات في الطريق</small></div>
          <div><span className="signal-icon"><BarChart3 size={19} /></span><strong>{totalLikes.toString().padStart(2, '0')}</strong><small>نبضة إعجاب</small></div>
          <div><span className="signal-icon"><Sparkles size={19} /></span><strong>∞</strong><small>سؤال قابل للاكتشاف</small></div>
        </section>

        <section className="episodes-section content-section" id="episodes">
          <div className="section-heading">
            <div>
              <span className="section-kicker">المكتبة الصوتية / ٠١</span>
              <h2>حكايات <em>تستحق الإنصات</em></h2>
            </div>
            <p>كل حلقة تجربة صغيرة، نبدأها من رقم وننتهي بسؤال جديد.</p>
          </div>
          {dataError && <div className="data-note"><CheckCircle2 size={16} /> {dataError}</div>}
          <div className="episodes-grid">
            {episodes.map((episode, index) => (
              <EpisodeCard
                key={episode.id}
                episode={episode}
                coverUrl={episodeCover(episode)}
                likes={likes[episode.id] ?? 0}
                liked={Boolean(likedEpisodes[episode.id])}
                featured={index === 0}
                onPlay={playEpisode}
                onLike={handleLike}
                onDetails={setDetailsEpisode}
                onShare={(item) => void share(item.title, `استمع إلى الحلقة ${item.episode_number} من حكاية رقم`)}
              />
            ))}
          </div>
          {dataLoading && <div className="loading-line"><LoaderCircle size={17} className="spin" /> نرتّب الحكايات...</div>}
        </section>

        <section className="story-section content-section" id="story">
          <div className="story-card">
            <div className="story-card__visual"><BookOpen size={32} /><span>سؤال<br />+<br />اكتشاف</span></div>
            <div className="story-card__copy"><span className="section-kicker">فكرة البرنامج / ٠٢</span><h2>الرقم ليس نهاية<br /><em>الحكاية بدايته</em></h2><p>في «حكاية رقم» نقترب من الرياضيات والعلوم بعيون فضولية. نبحث عن القصة خلف الرمز، وعن الفكرة التي تجعل المعرفة أقرب وأجمل.</p><div className="signature"><span className="signature-line" /> مدارس علماء الغد</div></div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="footer">
        <div className="footer-main">
          <div className="footer-brand"><div className="footer-logo"><img src={logoUrl} alt="شعار حكاية رقم" /></div><div><strong>حكاية رقم</strong><p>وراء كل رقم حكاية،<br />ووراء كل حكاية اكتشاف.</p></div></div>
          <div className="footer-meta"><span>إعداد المعلمة</span><strong>سناء قرموش</strong><span>الطالبة</span><strong>لجين الأعصر</strong></div>
          <div className="footer-links"><span>تابع الأثر</span><div><button type="button" aria-label="يوتيوب"><Youtube size={18} /></button><button type="button" aria-label="انستغرام"><Instagram size={18} /></button><button type="button" aria-label="مشاركة الموقع" onClick={() => void share('حكاية رقم', 'بودكاست عربي عن الأرقام والاكتشاف')}><Share2 size={18} /></button></div></div>
        </div>
        <div className="footer-bottom"><span>© ٢٠٢٥ حكاية رقم · مدارس علماء الغد</span><button type="button" className="admin-trigger" onClick={() => adminUnlocked ? setShowAdminPanel(true) : setShowAdminLogin(true)}><Settings2 size={13} /> مساحة الإدارة</button></div>
      </footer>

      <audio ref={audioRef} onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onEnded={() => setIsPlaying(false)} />
      {activeEpisode && <div className="audio-player">
        <div className="player-art"><img src={episodeCover(activeEpisode)} alt="" /><span><Music2 size={15} /></span></div>
        <div className="player-track"><small>يُشغّل الآن</small><strong>{activeEpisode.title}</strong></div>
        <button className="player-toggle" type="button" onClick={togglePlayback} aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}>{isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</button>
        <div className="player-progress"><span>{formatTime(progress)}</span><input type="range" min="0" max={duration || 0} value={Math.min(progress, duration || 0)} onChange={(event) => { const value = Number(event.target.value); if (audioRef.current) audioRef.current.currentTime = value; setProgress(value); }} aria-label="تقدم الصوت" /><span>{activeEpisode.audio_url ? formatTime(duration) : 'قريباً'}</span></div>
        <button className="player-share" type="button" onClick={() => void share(activeEpisode.title, 'استمع إلى هذه الحلقة من حكاية رقم')}><Share2 size={16} /></button>
        <button className="player-close" type="button" onClick={() => { audioRef.current?.pause(); setActiveEpisode(null); setIsPlaying(false); }} aria-label="إغلاق المشغل"><X size={17} /></button>
      </div>}

      {detailsEpisode && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailsEpisode(null); }}>
        <section className="comment-modal" role="dialog" aria-modal="true" aria-labelledby="comments-title">
          <button className="modal-close" type="button" onClick={() => setDetailsEpisode(null)} aria-label="إغلاق"><X size={18} /></button>
          <div className="modal-topline"><span className="section-kicker">الحلقة {detailsEpisode.episode_number}</span><span><MessageCircle size={15} /> {activeComments.length} تعليقات</span></div>
          <h2 id="comments-title">{detailsEpisode.title}</h2>
          <p className="modal-description">{detailsEpisode.description}</p>
          <div className="comments-list">{activeComments.length === 0 ? <div className="empty-comments"><MessageCircle size={23} /><span>كن أول من يترك أثراً في هذه الحكاية.</span></div> : activeComments.map((comment) => <div className="comment-item" key={comment.id}><div className="comment-avatar">{comment.display_name.slice(0, 1)}</div><div><strong>{comment.display_name}</strong><p>{comment.body}</p></div></div>)}</div>
          <form className="comment-form" onSubmit={handleComment}><div className="form-row"><input type="text" placeholder="اسمك" value={commentName} onChange={(event) => setCommentName(event.target.value)} maxLength={60} required /><button type="submit" disabled={commentSending}>{commentSending ? <LoaderCircle size={17} className="spin" /> : <Send size={17} />} أرسل تعليقك</button></div><textarea placeholder="ما السؤال الذي تركته الحلقة في ذهنك؟" value={commentBody} onChange={(event) => setCommentBody(event.target.value)} maxLength={500} required /></form>
        </section>
      </div>}

      {showAdminLogin && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAdminLogin(false); }}><form className="admin-login" onSubmit={unlockAdmin}><button className="modal-close" type="button" onClick={() => setShowAdminLogin(false)} aria-label="إغلاق"><X size={18} /></button><div className="admin-icon"><LockKeyhole size={21} /></div><span className="section-kicker">مساحة خاصة</span><h2>دخول الإدارة</h2><p>أدخل كلمة المرور للوصول إلى إدارة الحلقات والهوية البصرية.</p><input type="password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} placeholder="كلمة المرور" autoFocus /><button className="hero-primary" type="submit">فتح اللوحة <ArrowUpLeft size={18} /></button>{adminMessage && <small className="admin-error">{adminMessage}</small>}</form></div>}

      {showAdminPanel && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAdminPanel(false); }}><section className="admin-panel" role="dialog" aria-modal="true"><div className="admin-panel__header"><div><span className="section-kicker">مساحة الإدارة</span><h2>أضف حكاية جديدة</h2></div><button className="modal-close" type="button" onClick={() => setShowAdminPanel(false)} aria-label="إغلاق"><X size={18} /></button></div><div className="admin-content"><form className="admin-form" onSubmit={createEpisode}><div className="admin-grid"><label>رقم الحلقة<input type="number" min="1" value={newEpisode.episode_number} onChange={(event) => setNewEpisode((current) => ({ ...current, episode_number: event.target.value }))} required /></label><label>المدة<input type="text" value={newEpisode.duration} onChange={(event) => setNewEpisode((current) => ({ ...current, duration: event.target.value }))} placeholder="12:30" /></label></div><label>عنوان الحلقة<input type="text" value={newEpisode.title} onChange={(event) => setNewEpisode((current) => ({ ...current, title: event.target.value }))} required maxLength={160} /></label><label>وصف الحلقة<textarea value={newEpisode.description} onChange={(event) => setNewEpisode((current) => ({ ...current, description: event.target.value }))} maxLength={1200} /></label><div className="upload-row"><label className="upload-box"><input type="file" accept="audio/*" onChange={(event) => void handleFileUpload(event, 'audio')} /><Music2 size={18} /><span>{uploadingAsset === 'audio' ? 'جارٍ الرفع...' : newEpisode.audio_url ? 'تم رفع الصوت' : 'رفع الملف الصوتي'}</span>{newEpisode.audio_url && <Check size={15} />}</label><label className="upload-box"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleFileUpload(event, 'cover')} /><ImagePlus size={18} /><span>{uploadingAsset === 'cover' ? 'جارٍ الرفع...' : newEpisode.cover_url ? 'تم رفع الغلاف' : 'رفع غلاف خاص'}</span>{newEpisode.cover_url && <Check size={15} />}</label></div><button className="hero-primary full-button" type="submit"><Plus size={18} /> نشر الحلقة</button>{adminMessage && <small className="admin-message">{adminMessage}</small>}</form><aside className="admin-aside"><div className="admin-aside__title"><Sparkles size={17} /> الهوية البصرية</div><img src={logoUrl} alt="الشعار الحالي" /><label className="logo-upload"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleFileUpload(event, 'logo')} /><Upload size={15} /> {uploadingAsset === 'logo' ? 'جارٍ تحديث الشعار...' : 'تحديث الشعار'}</label><p>سيظهر الشعار الجديد تلقائياً في الهيرو، وبطاقات الحلقات، والمشغل.</p></aside></div><div className="admin-episodes"><div className="admin-aside__title"><Headphones size={17} /> الحلقات المنشورة</div>{episodes.map((episode) => <div className="admin-episode-row" key={episode.id}><span><b>{episode.episode_number.toString().padStart(2, '0')}</b>{episode.title}</span>{!episode.id.startsWith('fallback') && <button type="button" onClick={() => void deleteEpisode(episode)} aria-label={`حذف ${episode.title}`}><Trash2 size={15} /></button>}</div>)}</div></section></div>}
      {toast && <div className="toast"><CheckCircle2 size={16} /> {toast}</div>}
    </div>
  );
}

export default App;
