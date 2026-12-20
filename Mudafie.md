# Qrup 2 · 10 dəqiqəlik müdafiə

Təklif olunan bölgüdə hər üzvə iki dəqiqə düşür. Mətn danışıq üçün dayaqdır. Qrafikləri göstərməyə, misalları izah etməyə və canlı sınağa vaxt saxlayın. [Saytı](https://ev.asadov.tech) və `Ames-offline.html` faylını əvvəlcədən açın. Şəbəkə olmasa belə, ikinci faylda bütün proqnozlar işləyəcək.

## 00:00–02:00 · Həsənəli Asadov

**Slayd 1 · İlk 40 saniyə**

Salam. Biz ikinci qrupuq. Təsəvvür edin ki, eyni şəhərdə iki ev satılır. Hər ikisinin yaşayış sahəsi 157 kvadratmetrdir. Birində tikinti materialları daha keyfiyyətlidir, digəri isə daha çox tələb olan məhəllədədir. Sizcə, qiymətləri eyni olmalıdırmı?

[Bir neçə saniyə cavab gözlə.] Bu sualı məlumatla araşdırdıq. Məqsədimiz ev haqqında bildiklərimizdən istifadə edib onun satış qiymətini dollarla hesablamaqdır. Sonda eyni evin keyfiyyət balını dəyişəcəyik və modelin qiymətə necə reaksiya verdiyini canlı göstərəcəyik.

**Slayd 2 · Növbəti 80 saniyə**

Mənbəyimiz Kaggle-ın House Prices yarışmasıdır. Məlumatlar ABŞ-ın Ayova ştatındakı Ames şəhərində 2006–2010-cu illəri əhatə edir. Satış qiyməti ədədi, kəsilməz dəyişəndir. Buna görə qarşımızda reqressiya məsələsi var.

[Cədvəldə üç sətri göstər.] Təlim faylında 81 sütun görürük. Id sətir nömrəsidir. SalePrice tapmağa çalışdığımız qiymətdir. Bunları çıxanda 79 əlamət qalır. Buraya tikilmə ili, yerüstü sahə, otaq sayı, məhəllə və başqa xüsusiyyətlər daxildir.

Kaggle testində 1 459 ev var, qiymətlərini görmürük. Ona görə qiyməti məlum olan 1 460 evi özümüz də böldük. 1 168 evdə modeli öyrətdik və parametrləri seçdik. 292 evin proqnoz xətasını yalnız seçim bitəndən sonra ölçdük. Beləliklə, modelin əvvəllər görmədiyi evlərdə işləməsini yoxladıq.

İndi Riad qiymətlə ən sıx əlaqəli əlamətləri göstərəcək.

## 02:00–04:00 · Riad Qurbanov

**Slayd 3 · 60 saniyə**

Əvvəlcə rəqəmlə ifadə olunan əlamətləri satış qiyməti ilə müqayisə etdik. Pearson əmsalı mənfi birdən müsbət birə qədər dəyişir. Müsbət qiymət iki dəyişənin eyni istiqamətdə dəyişməyə meyilli olduğunu göstərir.

[İlk iki sütunu göstər.] Ümumi keyfiyyət üçün əmsal 0,791, yerüstü yaşayış sahəsi üçün 0,709-dur. Sahə vacibdir, amma keyfiyyətin əlaqəsi daha güclüdür. Bu, keyfiyyət bir bal qalxanda evin 79 faiz bahalaşması demək deyil. Məhəllə, evin yaşı və başqa xüsusiyyətlər də birlikdə dəyişə bilər.

Qarajın sahəsi ilə tutumu oxşar məlumat verir. Bir-birinə güclü bağlı əlamətlər xətti modelin əmsallarını qeyri-sabit edə bilər. Buna görə Ridge və Lasso kimi modelləri də yoxladıq.

**Slayd 4 · 60 saniyə**

Satış qiymətlərinin medianı 163 min, ortası isə təxminən 181 min dollardır. Sağ tərəfdəki azsaylı bahalı evlər ortanı yuxarı çəkir. Ən yüksək satış qiyməti 755 min dollardır. Bu müşahidələri qiymətlərinə görə silmədik.

100 minlik ev üçün 110 min, 200 minlik ev üçün 220 min desək, hər iki halda 10 faiz artıq qiymət demişik. Dollarla səhvlər fərqlənir. Loqarifmlərin fərqi isə hər ikisində eynidir. Kaggle da bu müqayisə prinsipindən istifadə edir.

Qiymətlər müsbət olduğu üçün natural loqarifm götürdük. Asimmetriya 1,883-dən 0,121-ə endi. Proqnozu yenidən dollarla göstərmək üçün eksponent funksiyasını tətbiq etdik. İndi Vaqif boş xanaların emalını izah edəcək.

## 04:00–06:00 · Vaqif Pashayev

**Slayd 5 · 60 saniyə**

Məlumatı təmizləyərkən ən vacib qərarlardan biri boş xanaların mənasını anlamaq oldu. Məsələn, hovuz keyfiyyəti sütununda 1 453 xana boşdur. Bu sütuna orta keyfiyyət yazsaq, hovuzu olmayan evlərə də hovuz keyfiyyəti vermiş olarıq. Lüğətə baxdıq və belə halları ayrıca kateqoriya kimi saxladıq.

Digər tərəfdən, 259 evdə küçəyə baxan hissənin uzunluğu məlum deyil. Həmin ədədi dəyərləri medianla əvəz etdik. Elektrik sistemində bir boş qeyd var. Buna ən çox rast gəlinən kateqoriyanı verdik.

Bu statistikaları hər çarpaz yoxlama addımında ayrıca öyrənirik. Əgər bütün məlumatdan əvvəlcədən median hesablasaq, yoxlanılan evlər də modelin hazırlığına təsir edər. Pipeline bu ardıcıllığı qoruyur.

**Slayd 6 · 60 saniyə**

[Əvvəlcə yaş sətrini göstər.] Ev 1997-ci ildə tikilib, 2010-cu ildə satılıbsa, satış zamanı yaşı 13-dür. Modelin bu əlaqəni özü tapmasını gözləmədən ona ayrıca əlamət kimi veririk. Eyni qayda ilə ümumi sahə, təmirdən keçən müddət, hamamların çəkili sayı, eyvanların sahəsi, qaraj və zirzəminin mövcudluğu, keyfiyyətlə sahənin qarşılıqlı təsirini yaratdıq.

Məhəllə adlarını bir, iki, üç kimi sıralamaq düzgün olmazdı. Bu, süni üstünlük sırası yarada bilərdi. OneHotEncoder hər kateqoriya üçün ayrıca sıfır və bir sütunu yaradır.

Ədədi sütunları standartlaşdırdıq ki, fərqli ölçü vahidləri Ridge və Lasso cərimələrinə həddindən artıq təsir etməsin. Ayxan həmin modellərin nəticələrini müqayisə edəcək.

## 06:00–08:00 · Ayxan Aliyev

**Slayd 7 · 60 saniyə**

Əvvəl özümüzə sadə müqayisə nöqtəsi qoyduq. Hər evə eyni median qiyməti versək, hansı xəta yaranar? Sonra dörd öyrənən modeli sınadıq. Linear əlamətlərin çəkili cəmini qurur. Ridge böyük əmsalların kvadratını cərimələyir. Lasso mütləq qiymətə cərimə tətbiq edir və bəzi əmsalları sıfıra endirə bilir. Gradient Boosting isə əvvəlki ağacların səhvlərini ardıcıl düzəldir.

GridSearchCV ilə 22 variantı beş qatda müqayisə etdik. Hər addımda dörd qat təlimə, bir qat yoxlamaya getdi. Ən kiçik orta log-RMSE 0,12426 oldu. Bu nəticəni dərinliyi üç olan 450 ağaclı Gradient Boosting verdi. Lasso çox yaxındır. Aradakı fərq cəmi 0,00075-dir.

**Slayd 8 · 60 saniyə**

[Cədvəldə üfüqi olaraq birinci sətri izlə.] Yekun 292 evdə seçdiyimiz modelin orta mütləq xətası 16 009 dollar oldu. RMSE 27 318 dollardır. Fərqin səbəbi odur ki, RMSE böyük səhvləri kvadrata yüksəldərək onlara daha çox çəki verir.

R² təxminən 0,903-dür. Yəni model sınaq qrupundakı qiymət dəyişkənliyinin təxminən 90,3 faizini izah edir. Bu rəqəm bir evin qiymətini nə qədər dəqiq bildiyimizi göstərmir.

Sınaqda dollar xətalarına görə Linear, log-RMSE-yə görə Ridge önə çıxdı. Seçim qaydamızı sonradan dəyişsəydik, 292 ev artıq müstəqil yoxlama rolunu itirərdi. Baloglan indi böyük səhvlərdən birini və işlək tətbiqi göstərəcək.

## 08:00–10:00 · Baloglan Ahmadov

**Slayd 9 · 45 saniyə**

Modelin harada səhv etdiyini də araşdırdıq. 692 nömrəli ev 755 min dollara satılıb, model isə təxminən 548 min proqnoz verib. Ən böyük üç dollar səhvində də model bahalı evi aşağı qiymətləndirib. Bu, xüsusilə bahalı evlərdə ehtiyatlı olmağımız üçün əsasdır.

Digər tərəfdən, Linear 171 min dollarlıq bir ev üçün təxminən 7 756 dollar proqnozlaşdırıb. Bu qədər böyük nisbi xəta onun log-RMSE göstəricisini pisləşdirir. Buna görə bir metrikaya baxmaqla bütün mənzərəni görə bilmirik.

**Slayd 10 və canlı nümayiş · 30 saniyə**

[Proqnoz səhifəsini aç, “Sıfırla” düyməsini bas. Nəticəni oxumaq üçün qısa fasilə ver.]

College Creek məhəlləsindəki bu ev 1997-ci ildə tikilib. Yaşayış sahəsi təxminən 157 kvadratmetrdir. Dörd nümunədən birini əsas götürürük. Ekranda dəyişmədiyimiz digər xüsusiyyətlər həmin nümunədən gəlir. Hazırda keyfiyyət 7-dir. Model 188 867 dollar qiymət göstərir.

[Keyfiyyəti 8 et.] İndi qiymət 209 615 dollar oldu. Fərq 20 748 dollardır. Bu, bir əlaməti dəyişdikdə modelin reaksiyasıdır. Real təmirin məhz bu qədər gəlir gətirəcəyinə zəmanət vermir.

**Slayd 11–13 · Son 45 saniyə**

Python təlim zamanı hər qatın məlumatını ayrıca hazırlayır. GridSearchCV beş qatda variantları müqayisə edir. Seçilən modellərin əmsallarını və ağaclarını data.js faylına yazırıq. React bu parametrlərə əsasən hesablayır. Dörd nümunədə nəticələri Python ilə müqayisə etdik. Vite tətbiqi statik fayla çevirir. Kodu GitHub-da saxlayırıq. Cloudflare üzərindən ev.asadov.tech domenini qoşduq.

[Slayd 13-də sayt və GitHub linklərini göstər.] Hesablama istifadəçinin brauzerində baş verir. İnternet olmadan da işləyir. Son modeli bütün 1 460 evdə öyrədib 1 459 test evi üçün Kaggle faylını hazırladıq. Bu nəticələr həmin illərin Ames bazarına aiddir. Bakı üçün yerli və daha yeni satışlarla modeli yenidən öyrətməliyik. Təşəkkür edirik, suallarınızı cavablandırmağa hazırıq.

---

## Müəllimin verə biləcəyi suallar

1. **Niyə klassifikasiya yox, reqressiya?** Məqsəd konkret məbləğ tapmaqdır. “Ucuz, orta, bahalı” sinifləri istənsəydi, klassifikasiya qurardıq.
2. **Niyə 81 sütundan 79-u əlamətdir?** Id yalnız identifikatordur, SalePrice hədəfdir. 8 yeni əlamətdən sonra kodlaşdırmadan əvvəl 87 sütun var. One-hot kodlaşdırmadan sonra say daha da artır.
3. **Kaggle neçə bal verdi?** Hesaba fayl göndərilməyib. 0,12426 orta CV, 0,13210 isə 292 evlik yerli sınaq nəticəsidir. Gizli test balı məlum deyil.
4. **Məlumat sızmasının qarşısını necə aldınız?** Hər qatda imputasiya, kodlaşdırma və miqyaslamanı təlim hissəsində uyğunlaşdırdıq. Sətirdaxili çevirmələr digər sətirlərin qiymətlərini görmür. Bütün 1 460 evə aid qrafiklər təsvir üçündür.
5. **Niyə median?** Kəskin böyük və kiçik qiymətlər medianı ortadan daha az dəyişir. Median həm də mütləq xətanı minimumlaşdıran sabit proqnozdur.
6. **Niyə ln, log1p yox?** Hədəf qiymətlər müsbətdir. ln(y) müsabiqənin log-xətasına uyğundur. Sıfır ola bilən bəzi giriş əlamətləri üçün log1p(x) istifadə etdik.
7. **Eksponent götürəndə orta qiymət alınır?** Ümumiyyətlə yox. Orta log-qiymətin eksponenti həndəsi ortadır. Dollarla şərti orta hədəflənsəydi, çevirmə qərəzinə ayrıca baxardıq.
8. **R² mənfi ola bilər?** Bəli. 292 evin öz ortasını sabit proqnoz kimi götürməkdən daha böyük kvadratik xəta alınanda mənfi olur. Təlim medianı üçün burada −0,025-dir.
9. **Niyə çarpaz yoxlama 5 qatdır?** Kiçik məlumatda bir təsadüfi bölgüdən asılılığı azaltmaq və hesablama vaxtını idarə etmək üçün. Hər təlim evi bir dəfə yoxlama qatında olur.
10. **GridSearchCV neçə dəfə modeli uyğunlaşdırdı?** 1 median, 1 Linear, 6 Ridge, 6 Lasso, 8 Gradient Boosting variantı var. 22 × 5 = 110 qat üzrə uyğunlaşdırma. Ən yaxşı konfiqurasiyaların yenidən öyrədilməsi, aralıq və yekun təlim ayrıca aparılır.
11. **Ridge və Lasso arasında əsas fərq nədir?** Ridge L2 ilə çəkiləri kiçildir. Lasso L1 ilə bəzilərini tam sıfırlaya bilər. α cərimənin gücüdür.
12. **Gradient Boosting ilə Random Forest necə fərqlənir?** Birincidə ağaclar ardıcıl qurulur. Random Forest ayrı nümunələrdə qurulan ağacların proqnozlarını orta hesablayır.
13. **Niyə ağac modelini də miqyasladınız?** Ağacların bölünməsi əsasən qiymətlərin sırasından asılıdır. Vahid Pipeline müqayisəni və brauzer ixracını sadələşdirir. Miqyas xüsusilə xətti modellərin cərimələrinə təsir edir.
14. **Əsas modelin üstünlüyü qətidirmi?** Xeyr. Gradient Boosting üçün qatlar üzrə standart kənarlaşma təxminən 0,0145-dir. Lasso ilə 0,00075 fərq kiçikdir. Təkrar və iç-içə çarpaz yoxlama seçimin sabitliyini daha yaxşı ölçər.
15. **80 faiz aralıq haradan gəlir?** Hər təlim evi üçün onu görməmiş qat modelinin mütləq log-xətasını tapırıq. Bu xətaların 80-ci persentili təxminən 0,126-dır. Qiyməti exp(−0,126) və exp(0,126) ilə vururuq. Yoxlama qrupunda 232 ev aralığa düşdü. Bu empirik ölçüdür.
16. **Yeni məhəllə gəlsə nə baş verər?** OneHotEncoder naməlum kateqoriya üçün həmin sütun blokunu sıfır saxlayır. Saytda yalnız verilənlərdə olan 25 məhəlləni seçmək olur.
17. **Sayt həqiqətən modeli işlədir?** Bəli. Python miqyasları, kateqoriyaları, əmsalları və ağac düyünlərini ixrac edir. React təlim keçmiş parametrlərdən nəticəni hesablayır. Dörd evdə dörd modelin hər birini Python ilə tutuşdurduq.
18. **Niyə otaq sayını dəyişəndə bəzən qiymət dəyişmir?** Ağac yalnız öyrəndiyi hədd keçiləndə başqa budağa keçir. Üstəlik, otaq sayı dəyişsə də sahə eyni qala bilər. Bütün dəyişikliklər üçün qiymət artımı vəd edilmir.
19. **Niyə Bakı üçün işlətmirik?** Şəhər, valyuta, satış dövrü və mənzil fondu fərqlidir. Yeni tətbiqdə ərazini və vaxtı nəzərə alan ayrıca yoxlama vacibdir.
20. **Layihəni necə inkişaf etdirərdiniz?** Son satış ilini tam ayırıb zaman üzrə sınaq aparardıq. Bahalı evləri ayrıca təhlil edər, nadir kateqoriyaların birləşdirilməsini və əlavə modelləri obyektiv müqayisə edərdik.

