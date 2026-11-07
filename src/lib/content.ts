export type RouteKey =
  | "home"
  | "about"
  | "courses"
  | "services"
  | "events"
  | "news"
  | "gallery";

export const ROUTES: RouteKey[] = [
  "home",
  "about",
  "courses",
  "services",
  "events",
  "news",
  "gallery",
];

export const NAV_ITEMS: { key: RouteKey; label: string }[] = [
  { key: "home", label: "خانه" },
  { key: "about", label: "درباره مؤسسه" },
  { key: "courses", label: "دوره‌ها" },
  { key: "services", label: "خدمات" },
  { key: "events", label: "رویدادها" },
  { key: "news", label: "اخبار و مقالات" },
  { key: "gallery", label: "گالری" },
];

export const VIEW_TITLES: Record<RouteKey, string> = {
  home: "مؤسسه فرهنگی و هنری ایوان فرود هنر | ایوانی برای رویش هنر",
  about: "درباره مؤسسه | ایوان فرود هنر",
  courses: "دوره‌های آموزشی | ایوان فرود هنر",
  services: "خدمات فرهنگی و هنری | ایوان فرود هنر",
  events: "رویدادها | ایوان فرود هنر",
  news: "اخبار و مقالات | ایوان فرود هنر",
  gallery: "گالری | ایوان فرود هنر",
};

export const INSTITUTE = {
  fullName: "مؤسسه فرهنگی و هنری ایوان فرود هنر",
  shortName: "ایوان فرود هنر",
  slogan: "ایوانی برای رویش هنر",
  heroText:
    "فضایی برای آموزش، آفرینش و گسترش فعالیت‌های فرهنگی و هنری؛ با نگاهی به ریشه‌های فرهنگی و افقی رو به آینده.",
};

export type CourseCategory =
  | "هنرهای سنتی"
  | "موسیقی"
  | "هنرهای تجسمی";

export interface Course {
  slug: string;
  title: string;
  category: CourseCategory;
  level: string;
  description: string;
  image: string;
}

export const COURSE_CATEGORIES: ("همه" | CourseCategory)[] = [
  "همه",
  "هنرهای سنتی",
  "موسیقی",
  "هنرهای تجسمی",
];

export const COURSES: Course[] = [
  {
    slug: "calligraphy",
    title: "خوشنویسی و نگارگری",
    category: "هنرهای سنتی",
    level: "مقدماتی تا پیشرفته",
    description:
      "آموزش اصول خوشنویسی ایرانی؛ از آشنایی با قلم، مرکب و آداب برگ‌آرایی تا نگارش آثار شخصی هنرجو.",
    image: "/images/course-calligraphy.jpg",
  },
  {
    slug: "music",
    title: "موسیقی ایرانی",
    category: "موسیقی",
    level: "مقدماتی و متوسطه",
    description:
      "آموزش نوازندگی سازهای ایرانی و آشنایی با ردیف موسیقی دستگاهی، در کنار تربیت شنیداری و کلاس‌های تمرین گروهی.",
    image: "/images/course-music.jpg",
  },
  {
    slug: "painting",
    title: "نقاشی",
    category: "هنرهای تجسمی",
    level: "همه سطوح",
    description:
      "کار با رنگ، ترکیب‌بندی و بافت؛ از تمرین‌های بنیادین طراحی و رنگ‌شناسی تا خلق آثار شخصی در قالب پروژه.",
    image: "/images/course-painting.jpg",
  },
  {
    slug: "pottery",
    title: "سفال و سرامیک",
    category: "هنرهای سنتی",
    level: "مقدماتی",
    description:
      "تجربه‌ی لمس خاک و چرخ سفالگری؛ آموزش شکل‌دهی، آرایه، لعاب‌کاری و آشنایی با فرایند پخت اثر.",
    image: "/images/course-pottery.jpg",
  },
  {
    slug: "weaving",
    title: "بافت و نساجی سنتی",
    category: "هنرهای سنتی",
    level: "مقدماتی",
    description:
      "آشنایی با الگوها، نقشه‌ها و رنگ‌های سنتی بافت ایرانی و کار عملی گام‌به‌گام روی دار.",
    image: "/images/gallery-weaving.jpg",
  },
  {
    slug: "bookbinding",
    title: "جلدسازی و صحافی هنری",
    category: "هنرهای سنتی",
    level: "متوسطه",
    description:
      "آموزش صحافی سنتی، آستر و روکش جلد و کار با طلاورقی در قالب پروژه‌های عملی و کوچک.",
    image: "/images/gallery-bookbinding.jpg",
  },
];

export interface Service {
  title: string;
  description: string;
  longDescription: string;
}

export const SERVICES: Service[] = [
  {
    title: "آموزش هنری",
    description: "دوره‌های منظم و کارگاه‌های تخصصی در حوزه‌های گوناگون هنر.",
    longDescription:
      "برنامه‌های آموزشی منظم و کارگاه‌های تخصصی در حوزه‌های گوناگون هنر، برای گروه‌های سنی و سطوح مختلف؛ با چیدمانی گام‌به‌گام و همراه‌محور.",
  },
  {
    title: "برگزاری رویدادهای فرهنگی",
    description: "طراحی و اجرای نشست‌ها، کارگاه‌ها و برنامه‌های فرهنگی.",
    longDescription:
      "طراحی و اجرای نشست‌ها، کارگاه‌ها و برنامه‌های فرهنگی و هنری، با همکاری هنرمندان، اساتید و گروه‌های فعال فرهنگی.",
  },
  {
    title: "نمایشگاه آثار",
    description: "برگزاری نمایشگاه برای معرفی آثار هنرجویان و هنرمندان.",
    longDescription:
      "برگزاری نمایشگاه‌های آثار هنرجویان و هنرمندان برای معرفی، بهاشتن و نقد آثار اصیل در فضایی آرام و حرفه‌ای.",
  },
  {
    title: "حمایت از آفرینش هنری",
    description: "همراهی هنرمندان جوان در مسیر خلق آثار، از ایده تا ارائه.",
    longDescription:
      "همراهی هنرمندان جوان در مسیر خلق آثار؛ از پرورش ایده و مشاوره فنی تا آماده‌سازی اثر برای ارائه به مخاطب.",
  },
  {
    title: "مشاوره فرهنگی و هنری",
    description: "مشاوره برای برنامه‌های فرهنگی مدرسه‌ها و گروه‌های هنری.",
    longDescription:
      "مشاوره برای طراحی برنامه‌های فرهنگی و هنری مدرسه‌ها، سازمان‌ها و گروه‌های هنری؛ متناسب با هدف و مخاطب هر مجموعه.",
  },
  {
    title: "همکاری با هنرمندان",
    description: "ایجاد شبکه‌ای از هنرمندان و اساتید برای پروژه‌های مشترک.",
    longDescription:
      "ایجاد شبکه‌ای از هنرمندان و اساتید برای تبادل تجربه، اجرای پروژه‌های مشترک و برگزاری برنامه‌های آموزشی و هنری.",
  },
];

export type NewsType = "اخبار" | "مقاله";

export interface NewsItem {
  type: NewsType;
  title: string;
  excerpt: string;
  image: string;
}

export const NEWS: NewsItem[] = [
  {
    type: "اخبار",
    title: "وب‌سایت مؤسسه در نسخه نخست رونمایی شد",
    excerpt:
      "این وب‌سایت با هدف معرفی دوره‌ها، خدمات و رویدادهای مؤسسه راه‌اندازی شده است و بخش‌های آن به‌تدریج کامل‌تر خواهد شد.",
    image: "/images/gallery-arches.jpg",
  },
  {
    type: "مقاله",
    title: "ایوان؛ کهن‌الگوی فضای هنری ایران",
    excerpt:
      "نگاهی به نماد ایوان در معماری ایرانی؛ فضایی میان درون و بیرون که قرن‌ها میزبان هنر، اندیشه و زندگی بوده است.",
    image: "/images/hero.jpg",
  },
  {
    type: "مقاله",
    title: "آموزش هنر؛ از آموختن مهارت تا پرورش نگاه",
    excerpt:
      "چرا آموزش هنر بیش از تمرین فنی است؟ یادداشتی درباره نقش نگاه، ذوق و آرامش در پرورش هنرجو.",
    image: "/images/about.jpg",
  },
  {
    type: "اخبار",
    title: "برنامه دوره‌های پیش رو به‌زودی اعلام می‌شود",
    excerpt:
      "جزئیات زمان‌بندی و ثبت‌نام دوره‌های آموزشی، پس از نهایی‌شدن برنامه فصلی در همین بخش منتشر خواهد شد.",
    image: "/images/news-workshop.jpg",
  },
];

export type EventType = "نمایشگاه" | "کارگاه" | "موسیقی";

export interface EventItem {
  type: EventType;
  title: string;
  description: string;
}

export const EVENTS: EventItem[] = [
  {
    type: "نمایشگاه",
    title: "نمایشگاه گروهی آثار هنری",
    description:
      "نمایش آثار برگزیده هنرجویان و هنرمندان مهمان در فضای مؤسسه؛ با حال‌وهوایی آرام برای تماشا و گفت‌وگو.",
  },
  {
    type: "کارگاه",
    title: "کارگاه‌های تخصصی هنرهای سنتی",
    description:
      "کارگاه‌های یک‌روزه و دوره‌ای در حوزه خوشنویسی، سفال و دیگر هنرهای سنتی؛ برای آشنایی عمیق‌تر با سنت‌های هنری.",
  },
  {
    type: "موسیقی",
    title: "نشست‌ها و برنامه‌های موسیقی ایرانی",
    description:
      "شنیدن و گفت‌وگو درباره موسیقی ایرانی؛ همراه با اجرای قطعاتی از سوی نوازندگان مهمان و اساتید.",
  },
];

export interface GalleryItem {
  image: string;
  label: string;
  category: string;
}

export const GALLERY: GalleryItem[] = [
  { image: "/images/gallery-arches.jpg", label: "ایوان‌های تکرارشونده", category: "معماری و فضا" },
  { image: "/images/hero.jpg", label: "سایه‌روشن طاق‌ها", category: "معماری و فضا" },
  { image: "/images/gallery-ceramics.jpg", label: "سفال‌های لعاب‌دار", category: "آثار و صنایع دستی" },
  { image: "/images/gallery-weaving.jpg", label: "کار روی دار قالی", category: "آثار و صنایع دستی" },
  { image: "/images/gallery-bookbinding.jpg", label: "طلاورقی و جلد", category: "آثار و صنایع دستی" },
  { image: "/images/gallery-exhibition.jpg", label: "نمایشگاه آثار", category: "کارگاه و رویداد" },
  { image: "/images/gallery-stage.jpg", label: "اجرای موسیقی", category: "کارگاه و رویداد" },
  { image: "/images/news-workshop.jpg", label: "کارگاه نقاشی", category: "کارگاه و رویداد" },
];

export const PILLARS: { word: string; line: string }[] = [
  { word: "هنر", line: "زیستن با زیبایی و معنا" },
  { word: "آموزش", line: "روشن‌کردن مسیر آموختن" },
  { word: "فرهنگ", line: "پیوند نسل‌ها با ریشه‌های خویش" },
];
