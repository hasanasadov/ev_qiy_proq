# Ames interfeysi

Mobil və planşet görünüşündə (900 piksel və aşağı) bölmələr ekranın hər iki kənarına qədər uzanır. Mətnlə idarəetmə elementlərinin daxili boşluğu qalır. Menyu düyməsi tam ekran panelini açır. 850 piksel və daha dar ekranlarda “Modellər” səhifəsində müqayisə meyarını siyahıdan seçmək olur. Desktop-da eyni cədvəl bütün sütunları göstərir.

İlk girişdə sayt əməliyyat sisteminin rəng mövzusunu izləyir. Günəş və ya ay düyməsi ilə etdiyiniz seçim `ames-theme` açarı altında brauzerdə saxlanır. Brauzer saxlamaya icazə verməsə, keçid yenə işləyir. Rəng seçimi proqnoza təsir etmir.

## AwardsPack komponentləri

`Desktop/awardsPack/Komponentlər` kolleksiyasından seçilmiş nümunələrin hərəkətini React komponentləri, CSS, Canvas, SVG və brauzer animasiyaları ilə uyğunlaşdırdıq. Saytın işləməsi üçün orijinal kataloq, əlavə animasiya kitabxanaları və şəbəkə bağlantısı lazım deyil. Burada sadalanan effektlər eyni anda işləmir. Əksəriyyəti konkret hərəkətə cavab verir.

| Nümunə qovluğu | Necə görmək olar | Kod |
|---|---|---|
| `navigation-menus/bouncy-jelly-menu` | Desktop-da səhifə dəyişdikdə aktiv bölmənin yaşıl fonu hərəkət edir. | navigation.jsx, design.css |
| `hover-effects/3d-letters-menu-hover` | Kursoru menyu mətninin üzərindən keçirəndə hərflər növbə ilə çevrilir. | navigation.jsx, design.css |
| `page-transitions/layered-clip-path-transition` | Ay və günəş düymələri yeni mövzunu düymənin mərkəzindən açır. | navigation.jsx, design.css |
| `page-transitions/native-view-transition-text-reveal` | Bölməni dəyişəndə başlığın hərfləri ardıcıl görünür. | effects.jsx, design.css |
| `background-animations/reactive-dot-grid` | Başlığın sağındakı nöqtələr kursorun hərəkətinə cavab verir. | effects.jsx |
| `hero-animations/nordic-furniture-reveal` | Proqnoz səhifəsini açanda ev şəkli böyüdülmüş vəziyyətdən tam görünüşə keçir. | full.css |
| `mouse-effects/cursor-hover-mask` | Evin üzərində kursoru hərəkət etdirəndə dairəvi sahədə həmin evin digər işıqlandırma variantı görünür. | effects.jsx, design.css |
| `hero-animations/canon-counter-reveal` | Evin xüsusiyyətini dəyişəndə qiymət sayğacı yeni məbləğə keçir. | motion.jsx |
| `physics-effects/magnetic-button` | “Nümunə seç” və “Hesabata bax” düymələrinin içində kursoru hərəkət etdirin. | motion.jsx |
| `hover-effects/magnetic-project-cards` | “Nümunə seç” pəncərəsində kartlar kursorun mövqeyinə görə yüngül əyilir. | effects.jsx, design.css |
| `physics-effects/interactive-svg-bezier-curve` | “Eyni ev üzrə proqnozlar” başlığının altındakı xətti kursorla keçin. | effects.jsx |
| `grid-animations/grid-layout-transition` | “Modellər” səhifəsində başqa metrik seçin. Sətirlər yeni sıralamaya uyğun yer dəyişir. | effects.jsx, pages.jsx |
| `text-animations/cursor-proximity-text-scramble` | Komanda səhifəsində kursoru adın baş hərflərinə yaxınlaşdırın. Tam ad sabit qalır. | effects.jsx |
| `scroll-animations/spotlight-card-scroll` | Səhifəni sürüşdürdükcə naviqasiyanın altındakı SVG xətti dolur. | effects.jsx, design.css |
| `navigation-menus/sliding-stairs-menu` | Mobil “Menyu” düyməsi beş zolaqla tam ekran naviqasiyasını açır. | navigation.jsx, design.css |

**Əlçatanlıq.** Cihazın hərəkəti azaltma seçimi aktivdirsə, animasiyalar dayanır. Kursor effektləri toxunma ekranlarında məcburi deyil. View Transition API dəstəklənməyən brauzerdə açıq və tünd mövzu dərhal dəyişir. Mobil menyunu bağlama düyməsi, Escape və ya bölmə seçimi ilə bağlamaq olur.

**Şəkillər.** `ames-day.jpg` və `ames-night.jpg` bu layihə üçün ImageGen ilə yaradılmış illüstrasiyalardır. Ev profillərinin faktiki fotoları təqdim edilmir.

