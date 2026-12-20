# Ev qiymətlərinin proqnozu · Qrup 2

Həsənəli Asadov, Riad Qurbanov, Vaqif Pashayev, Ayxan Aliyev və Baloglan Ahmadov

[Canlı React tətbiqi](https://ev.asadov.tech) · [Müdafiə mətni və suallar](Mudafie.md) · [Notebook](Ames.ipynb) · [Kaggle faylı](outputs/submission.csv)

**İnternetsiz nümayiş üçün** `Ames-offline.html` faylını brauzerdə açın. Şəkil, şrift, tətbiq və modellər həmin faylın içindədir. `Ames.html` isə icra olunmuş notebook-un oxunaqlı hesabatıdır. [13 slaydlıq təqdimatı açın](https://ev.asadov.tech/teqdimat.html). Çıxış planında slaydların ardıcıllığı göstərilir.

**İlk işə salma.** Xam CSV fayllarını ayrıca yükləyirik. `python download_data.py` əmri istinad edilən nüsxəni endirir və yoxlayır. Kaggle-dan əl ilə əldə etdiyiniz faylları da `data/` qovluğuna qoya bilərsiniz. Notebook-u işlətməzdən əvvəl məlumatları hazırlayın.

## Əsas nəticə

Ames şəhərində 2006–2010-cu illərdə satılmış evlərin xüsusiyyətlərindən satış qiymətini ABŞ dolları ilə hesablayırıq. Qiyməti məlum olan 1 460 evi 80/20 nisbətində ayırdıq. Təsadüfi toxum 42-dir. Təlim hissəsində 1 168 ev, ayrıca yoxlamada 292 ev var. Təlimin içində 5 qat və 22 konfiqurasiya üzrə 110 yoxlama apardıq. Əvvəlcədən seçilmiş əsas meyar orta log-RMSE-dir.

| Model | 5 qatda orta log-RMSE | Yoxlamada log-RMSE | RMSE ($) | MAE ($) | R² |
|---|---:|---:|---:|---:|---:|
| Gradient Boosting | 0,12426 | 0,13210 | 27 318 | 16 009 | 0,90271 |
| Lasso | 0,12501 | 0,13230 | 27 256 | 15 319 | 0,90315 |
| Ridge | 0,12542 | 0,13107 | 26 451 | 15 528 | 0,90878 |
| Linear | 0,15670 | 0,22036 | 24 581 | 15 070 | 0,92122 |
| Median | 0,39048 | 0,43229 | 88 667 | 59 568 | −0,02497 |

Gradient Boosting təlimdə ən kiçik orta log-RMSE verdi. Lasso ilə fərq yalnız 0,00075-dir. Ayrılmış sınaq qrupunda nisbi xətaya həssas log-RMSE üzrə Ridge, dollarla MAE və RMSE üzrə Linear öndədir. Seçim zamanı bu qrupa baxılmayıb. Sınaq nəticəsi Kaggle reytinqi deyil. 1 459 gizli test qiyməti olmadan Kaggle balı hesablamaq mümkün deyil. Faylı platformaya göndərməmişik.

### Tətbiqdəki rəqəmləri necə şərh edək?

- Hər modelə 79 ilkin əlamət və onlardan hesablanan 8 yeni əlamət daxil olur. `Id` girişdən çıxarılıb. Kateqoriyalar ikili sütunlara ayrılır. Təlimdə standartlaşdırma və boş dəyərlərin statistik əvəzlənməsi hər qatın daxilində öyrənilir.
- Sayt 2010-cu ildə satılmış dörd test profilindən başlayır. Dəyişə biləcəyiniz yeddi parametr məhəllə, yerüstü yaşayış sahəsi, tikilmə ili, otaq, tam hamam və qaraj yerlərinin sayı, keyfiyyət balıdır. Qalan dəyərləri seçilmiş nümunə təmin edir. Bir m² üçün qiyməti çevrilmiş sahəyə görə hesablayırıq. Göstərilən sahəni tam m²-yə yuvarlaqlaşdırırıq.
- Qaraj sahəsi tutuma mütənasib dəyişir. Tikinti ili təmir və qaraj illərinin aşağı həddidir. Mərtəbələrin ayrıca sahələri və digər gizli əlamətlər nümunədəki kimi qalır. Kəskin dəyişikliklər bir-birinə uyğun gəlməyən ssenarilər yarada bilər. Bu, tədris simulyasiyasıdır. Şəkil nümunəvi illüstrasiyadır.
- Əsas model üçün aralıq mütləq log-xətaların təlim qatlarından kənar 80-ci persentilinə əsaslanır. Sınaqda 232/292 ev həmin aralığa düşüb. Model seçimi və aralığın təxmini hesablanması eyni qatlara əsaslanır. Bu aralıq fərdi evə zəmanət vermir.
- Sınaqdan sonra saytdakı modelləri bütün 1 460 evdə yenidən öyrətdik. Düymələrdə və cədvəldə görünən RMSE, MAE, R² 292 evlik ilkin yoxlamaya aiddir.

## İşə salma

Python 3.13 və Node.js 22.21 ilə yoxlanılıb. Əmrləri layihənin kökündən icra edin. Yalnız sayta baxmaq üçün bu addımların heç biri lazım deyil.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python download_data.py
python ames.py
node verify.mjs
```

`requirements-macos-lock.txt` sınaq mühitinin bütün dəqiq versiyalarını saxlayır. Windows-da aktivləşdirmə əmri `.venv\Scripts\Activate.ps1` olur. Notebook-u VS Code və ya Jupyter-də həmin nüvə ilə aça bilərsiniz. Komanda sətrində yenidən icra üçün aşağıdakı əmrlər kifayətdir.

```sh
jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=600 Ames.ipynb
jupyter nbconvert --to html --HTMLExporter.embed_images=True Ames.ipynb
```

`ames.py` və notebook eyni axını işlədir. İkisini də icra etməyə ehtiyac yoxdur. Hər ikisi `outputs/` cədvəllərini və `data.js` model parametrlərini yeniləyir. Yenidən təlimdən sonra statik nüsxəni də yenidən yığın.

```sh
npm ci
npm run build
cp dist/index.html Ames-offline.html
npm run dev
```

`node verify.mjs` 4 ev × 4 model üzrə brauzer funksiyasını Python çıxışı ilə bir sent həddində tutuşdurur. Bundan əlavə 900 parametr kombinasiyasında müsbət və sonlu qiymətləri, qrafiklərin və testin sətir sayını yoxlayır.

## Vercel və Cloudflare

[Canlı sayt](https://ev.asadov.tech) · [Animasiyalı təqdimat](https://ev.asadov.tech/teqdimat.html) · [GitHub](https://github.com/hasanasadov/ev_qiy_proq)

Vercel üçün kök qovluq repozitoriyanın özüdür. `vercel.json` Vite, `npm ci`, `npm run build` və `dist` seçir. Domeni Cloudflare üzərindən qoşduq. Proqnoz üçün server, DB və ya API açarı lazım deyil. Model parametrləri açıqdır. `public/teqdimat.html` müstəqil HTML təqdimatıdır. Faylı endirib internetsiz də açmaq olar. Oxlar və boşluq düyməsi ilə keçin, F ilə tam ekranı açın. 10-cu slaydda keyfiyyət balını dəyişin.

## Qiymətləndirmə xəritəsi

| Meyar | Bal | Harada yoxlamaq olar |
|---|---:|---|
| EDA və vizuallaşdırma | 8 | Notebook 1–3, saytda Analiz, qiymət və log-qiymət, korrelyasiya, məhəllə, boşluqlar |
| Təmizləmə və yeni əlamətlər | 10 | Notebook 3, `features`, `preprocessing`, OneHotEncoder, StandardScaler |
| Model və parametr seçimi | 10 | Notebook 4, `outputs/grid.csv`, 5 qatda bütün 22 variant |
| Metrikalar və şərh | 7 | Notebook 5, `outputs/metrics.csv`, `outputs/holdout.csv`, qalıq qrafiki |
| Kodun keyfiyyəti | 5 | İcra edilmiş notebook, `ames.py`, `verify.mjs`, `checksums.sha256` |
| Təqdimat və suallar | 7 | Ayrı təqdimat, müdafiə mətni, nümayiş və cavablar |
| Komanda işi | 3 | Təklif olunan çıxış bölgüsü, saytda Komanda bölməsi |

## Mənbələr

- [Kaggle House Prices və məlumat lüğəti](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/data) və [qiymətləndirmə](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/overview/evaluation). [Müsabiqə qaydaları](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques/rules) məlumatların istifadəsinə aiddir.
- [Dean De Cock, 2011, Ames, Iowa](https://anthology-of-data.science/resources/decock2011ames.pdf) ilkin məlumat dəstinin mənşəyini izah edir. Burada Kaggle bölgüsünü istifadə etdik.
- [CSV və lüğətin götürüldüyü açıq nüsxə](https://github.com/zeyongj/House-Prices-Advanced-Regression-Techniques). Faylları layihənin kökündə `shasum -a 256 -c checksums.sha256` ilə yoxlamaq olar.
- [Məlumat sızmasının qarşısı](https://scikit-learn.org/stable/common_pitfalls.html), [OneHotEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html), [GridSearchCV](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html), [GradientBoostingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html).
- [Vercel konfiqurasiyası](https://vercel.com/docs/project-configuration/vercel-json). Şəkil ImageGen ilə layihə üçün yaradılıb. [İnterfeys, açıq və tünd mövzu və AwardsPack komponentləri](Interfeys.md).


## İnteraktiv təqdimat

[public/teqdimat.html](public/teqdimat.html) faylını endirib brauzerdə açın. Ox düymələri ilə slaydları dəyişin, tam ekran üçün F düyməsini basın. 10-cu slaydda keyfiyyət balını dəyişərək qiyməti yenidən hesablayın. Bu nümayiş internet olmadan da işləyir.

Slaydların mətnini və animasiyalarını `slides/deck.html` faylında dəyişin. Modeli və ya slaydları yenilədikdən sonra `npm run slides`, sonra `npm run build` əmrlərini icra edin. Hesabatdakı rəqəmlər və ekran görüntüləri əl ilə yenilənir.
