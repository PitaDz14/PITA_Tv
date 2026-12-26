/* PITA TV i18n v1.9 — AR (default) / FR / EN, saved in localStorage.
   Dictionary keyed by the Arabic UI string; channel/team names stay as-is. */
(function () {
  'use strict';
  var KEY = 'pita_language';
  var D = {
    'تخطَّ إلى المحتوى': ['Aller au contenu', 'Skip to content'],
    'بث مباشر': ['En direct', 'Live'],
    'PITA DZ TV — الرئيسية': ['PITA DZ TV — Accueil', 'PITA DZ TV — Home'],
    'ابحث عن قناة': ['Rechercher une chaîne', 'Search for a channel'],
    'ابحث عن قناة…': ['Rechercher une chaîne…', 'Search for a channel…'],
    'اختصار البحث: /': ['Raccourci recherche : /', 'Search shortcut: /'],
    'اكتب اسم القناة بالعربية أو اللاتينية': ['Écrivez le nom en arabe ou en latin', 'Type the channel name in Arabic or Latin'],
    'مسح البحث': ['Effacer la recherche', 'Clear search'],
    'فتح البحث': ['Ouvrir la recherche', 'Open search'],
    'إغلاق البحث': ['Fermer la recherche', 'Close search'],
    'تنبيهات المباريات': ['Alertes matchs', 'Match alerts'],
    'فعّل تنبيهات المباريات': ['Activer les alertes matchs', 'Enable match alerts'],
    '🔔 تنبيهات المباريات': ['🔔 Alertes matchs', '🔔 Match alerts'],
    'تثبيت التطبيق': ["Installer l'application", 'Install the app'],
    'تثبيت تطبيق PITA TV': ["Installer l'application PITA TV", 'Install the PITA TV app'],
    'المباريات': ['Matchs', 'Matches'],
    'المفضلة': ['Favoris', 'Favorites'],
    'أقسام الموقع': ['Sections du site', 'Site sections'],
    'إغلاق': ['Fermer', 'Close'],
    'فعّل التنبيهات ليصلك إشعار بمباريات اليوم والقناة الناقلة لها، وتنبيه قبل بداية المباراة، والنتائج — دون أن تفتح الموقع.': ["Activez les alertes pour recevoir les matchs du jour et leur chaîne, un rappel avant le match et les résultats — sans ouvrir le site.", "Enable alerts to get today's matches and their channel, a pre-match reminder and results — without opening the site."],
    'مباريات اليوم والقنوات الناقلة': ["Matchs du jour et chaînes", "Today's matches and channels"],
    'تنبيه قبل المباراة بنحو 30 دقيقة': ['Rappel environ 30 minutes avant le match', 'Reminder about 30 minutes before the match'],
    'نتائج المباريات': ['Résultats des matchs', 'Match results'],
    'إيقاف التنبيهات': ['Désactiver les alertes', 'Turn off alerts'],
    'التنقل الرئيسي': ['Navigation principale', 'Main navigation'],
    'تصفّح': ['Parcourir', 'Browse'],
    '— قناة': ['— chaînes', '— channels'],
    'اختر قناة وابدأ المشاهدة مباشرة.': ['Choisissez une chaîne et regardez en direct.', 'Pick a channel and start watching live.'],
    'على الهواء الآن': ["À l'antenne", 'On air now'],
    'ماذا تشاهد الآن؟': ['Que regardez-vous ?', 'What are you watching?'],
    'قنوات عربية ورياضية وإخبارية في مكان واحد — ابحث، احفظ مفضلتك، وتابع من حيث توقفت.': ['Chaînes arabes, sport et info au même endroit — cherchez, gardez vos favoris et reprenez où vous étiez.', 'Arabic, sports and news channels in one place — search, save favorites, and resume where you left off.'],
    'تشغيل الآن': ['Regarder', 'Watch now'],
    'جدول المباريات': ['Programme des matchs', 'Match schedule'],
    'إحصاءات الموقع': ['Statistiques du site', 'Site statistics'],
    'قناة': ['Chaînes', 'Channels'],
    'قسمًا': ['Sections', 'Sections'],
    'سيرفرات بديلة': ['Serveurs alternatifs', 'Backup servers'],
    'القناة المقترحة': ['Chaîne suggérée', 'Featured channel'],
    'إضافة القناة المقترحة إلى المفضلة': ['Ajouter la chaîne suggérée aux favoris', 'Add featured channel to favorites'],
    'اختيار PITA TV': ['Choix PITA TV', 'PITA TV pick'],
    'بث مباشر للقنوات العربية': ['Chaînes arabes en direct', 'Arabic channels live'],
    'جارٍ تجهيز القنوات…': ['Préparation des chaînes…', 'Preparing channels…'],
    'الرئيسية': ['Accueil', 'Home'],
    'رئيسية': ['Accueil', 'Home'],
    'عامة': ['Général', 'General'],
    'أخبار': ['Info', 'News'],
    'رياضة': ['Sport', 'Sports'],
    'إسلامية': ['Islam', 'Islamic'],
    'وثائقية': ['Documentaires', 'Documentary'],
    'أفلام ومسلسلات': ['Films et séries', 'Movies & series'],
    'أفلام': ['Films', 'Movies'],
    'أطفال': ['Enfants', 'Kids'],
    'مفضلة': ['Favoris', 'Favorites'],
    'سجل المشاهدة': ['Historique', 'Watch history'],
    'سجل': ['Historique', 'History'],
    'جزائرية': ['Algériennes', 'Algerian'],
    'مغربية': ['Marocaines', 'Moroccan'],
    'مصرية': ['Égyptiennes', 'Egyptian'],
    'فلسطينية': ['Palestiniennes', 'Palestinian'],
    'تونسية': ['Tunisiennes', 'Tunisian'],
    'فرنسية': ['Françaises', 'French'],
    'سعودية': ['Saoudiennes', 'Saudi'],
    'عراقية': ['Irakiennes', 'Iraqi'],
    'رياضة فرنسية': ['Sport français', 'French sports'],
    'رياضة أخرى': ['Autres sports', 'Other sports'],
    'قنوات جزائرية': ['Chaînes algériennes', 'Algerian channels'],
    'قنوات مصرية': ['Chaînes égyptiennes', 'Egyptian channels'],
    'قنوات سعودية': ['Chaînes saoudiennes', 'Saudi channels'],
    'قنوات عراقية': ['Chaînes irakiennes', 'Iraqi channels'],
    'قنوات فرنسية': ['Chaînes françaises', 'French channels'],
    'قنوات الرياضة': ['Chaînes sport', 'Sports channels'],
    'قنوات الأخبار': ["Chaînes d'info", 'News channels'],
    'قنوات إسلامية': ['Chaînes islamiques', 'Islamic channels'],
    'قنوات وثائقية': ['Chaînes documentaires', 'Documentary channels'],
    'قنوات الأطفال': ['Chaînes enfants', 'Kids channels'],
    'قنوات القسم': ['Chaînes de la section', 'Section channels'],
    'حسب البلد': ['Par pays', 'By country'],
    'القنوات العامة': ['Chaînes générales', 'General channels'],
    'آخر المستجدات': ['Dernières nouvelles', 'Latest updates'],
    'مباريات وبطولات': ['Matchs et tournois', 'Matches & tournaments'],
    'قنوات رياضية فرنسية': ['Chaînes sport françaises', 'French sports channels'],
    'قنوات رياضية أخرى': ['Autres chaînes sport', 'Other sports channels'],
    'قرآن وسنة': ['Coran et Sunna', 'Quran & Sunnah'],
    'معرفة وطبيعة': ['Savoir et nature', 'Knowledge & nature'],
    'سينما ودراما': ['Cinéma et drama', 'Cinema & drama'],
    'للصغار': ['Pour les petits', 'For kids'],
    'قريبًا': ['Bientôt', 'Coming soon'],
    'قسم الأفلام والمسلسلات قيد الإعداد، وستظهر قنواته هنا قريبًا.': ['La section films et séries est en préparation, ses chaînes apparaîtront ici bientôt.', 'The movies & series section is being prepared; its channels will appear here soon.'],
    'اختياراتك': ['Vos choix', 'Your picks'],
    'لا توجد قنوات مفضلة بعد': ['Aucun favori pour le moment', 'No favorites yet'],
    'اضغط قلب أي قناة لتظهر هنا في كل زيارة.': ["Touchez le cœur d'une chaîne pour la retrouver ici à chaque visite.", 'Tap the heart on any channel to find it here on every visit.'],
    'اكتشف القنوات': ['Découvrir les chaînes', 'Discover channels'],
    'على هذا الجهاز فقط': ['Sur cet appareil uniquement', 'On this device only'],
    'مسح السجل': ["Effacer l'historique", 'Clear history'],
    'لا يوجد سجل مشاهدة بعد': ['Aucun historique pour le moment', 'No watch history yet'],
    'عند تشغيل قناة ستظهر هنا لتعود إليها بسرعة.': ['Quand vous regardez une chaîne, elle apparaît ici pour y revenir vite.', 'When you watch a channel it appears here so you can return quickly.'],
    'آخر ما شاهدت': ['Récemment regardé', 'Recently watched'],
    'مفضلتك': ['Vos favoris', 'Your favorites'],
    'تابع المشاهدة': ['Continuer à regarder', 'Continue watching'],
    'تابع من حيث توقفت، أو اكتشف قنوات قريبة من اختيارك الأخير.': ['Reprenez où vous étiez, ou découvrez des chaînes proches de votre dernier choix.', 'Resume where you left off, or discover channels close to your last pick.'],
    'بحث فوري': ['Recherche instantanée', 'Instant search'],
    'نتائج البحث': ['Résultats de recherche', 'Search results'],
    'اكتب اسم قناة لبدء البحث.': ["Écrivez un nom de chaîne pour chercher.", 'Type a channel name to start searching.'],
    'لا توجد قناة بهذا الاسم': ['Aucune chaîne de ce nom', 'No channel with that name'],
    'جرّب كلمة أقصر، أو اكتب الاسم بالعربية أو اللاتينية.': ['Essayez un mot plus court, en arabe ou en latin.', 'Try a shorter word, in Arabic or Latin.'],
    'عمليات بحث أخيرة': ['Recherches récentes', 'Recent searches'],
    'عرض الكل': ['Tout afficher', 'Show all'],
    'تشغيل': ['Regarder', 'Play'],
    'إضافة': ['Ajouter', 'Add'],
    'إلى المفضلة': ['aux favoris', 'to favorites'],
    'إضافة القناة إلى المفضلة': ['Ajouter la chaîne aux favoris', 'Add channel to favorites'],
    'إزالة القناة من المفضلة': ['Retirer la chaîne des favoris', 'Remove channel from favorites'],
    'من المفضلة': ['des favoris', 'from favorites'],
    'إزالة': ['Retirer', 'Remove'],
    'مشغّل': ['Lecteur', 'Player'],
    'مشاركة القناة': ['Partager la chaîne', 'Share channel'],
    'مشاركة': ['Partager', 'Share'],
    'إرسال البث إلى Web Video Caster': ['Envoyer le flux à Web Video Caster', 'Send stream to Web Video Caster'],
    'تشغيل في نافذة مصغرة': ['Lecture en fenêtre réduite', 'Play in mini window'],
    'نافذة مصغرة': ['Fenêtre réduite', 'Mini window'],
    'ملء الشاشة': ['Plein écran', 'Fullscreen'],
    'تكبير العرض': ['Agrandir', 'Expand view'],
    'تصغير العرض': ['Réduire', 'Shrink view'],
    'إغلاق المشغل': ['Fermer le lecteur', 'Close player'],
    'السيرفرات المتاحة': ['Serveurs disponibles', 'Available servers'],
    'السيرفرات': ['Serveurs', 'Servers'],
    'سيرفرات': ['Serveurs', 'Servers'],
    'جارٍ تحميل البث': ['Chargement du flux', 'Loading stream'],
    'إخفاء قائمة قنوات القسم': ['Masquer les chaînes de la section', 'Hide section channel list'],
    'القناة السابقة': ['Chaîne précédente', 'Previous channel'],
    'القناة التالية': ['Chaîne suivante', 'Next channel'],
    'ابحث…': ['Rechercher…', 'Search…'],
    'اختر قناة من القسم نفسه': ['Choisissez une chaîne de la même section', 'Pick a channel from the same section'],
    'ابحث داخل قنوات القسم': ['Chercher dans la section', 'Search within section'],
    'قناة في القسم نفسه': ['chaînes dans la même section', 'channels in the same section'],
    'قنوات': ['chaînes', 'channels'],
    'لا قناة بهذا الاسم داخل القسم.': ['Aucune chaîne de ce nom dans la section.', 'No channel with that name in this section.'],
    'لا قنوات مقترحة لهذا القسم.': ['Aucune chaîne suggérée pour cette section.', 'No suggested channels for this section.'],
    'أدوات العرض الكامل': ['Outils plein écran', 'Fullscreen tools'],
    'نافذة خارجية': ['Fenêtre externe', 'External window'],
    'نافذة مستقلة': ['Fenêtre séparée', 'Separate window'],
    'تصنيفات القنوات العامة': ['Catégories générales', 'General channel categories'],
    'روابط التواصل': ['Liens sociaux', 'Social links'],
    'تنقل سريع بين الأقسام': ['Navigation rapide entre sections', 'Quick section navigation'],
    'تنقّل سريع': ['Navigation rapide', 'Quick navigation'],
    'جميع الحقوق محفوظة © 2026 — المالك: خالد دراغة': ['Tous droits réservés © 2026 — Propriétaire : Khaled Deragha', 'All rights reserved © 2026 — Owner: Khaled Deragha'],
    'تثبيت التطبيق على الجهاز': ["Installer l'application sur l'appareil", 'Install the app on this device'],
    'البريد': ['E-mail', 'Email'],
    'اسم القناة': ['Nom de la chaîne', 'Channel name'],
    'اختصارات:': ['Raccourcis :', 'Shortcuts:'],
    'ملء الشاشة ·': ['Plein écran ·', 'Fullscreen ·'],
    'نافذة مصغرة ·': ['Fenêtre réduite ·', 'Mini window ·'],
    'كتم الصوت ·': ['Muet ·', 'Mute ·'],
    'مرّر لتركيز القناة في المنتصف · الأسهم للتنقل ·': ['Faites défiler pour centrer la chaîne · Flèches pour naviguer ·', 'Scroll to center the channel · Arrows to navigate ·'],
    'للتبديل السريع': ['pour basculer vite', 'for quick switching'],
    'يحتاج PITA DZ TV إلى تفعيل JavaScript لعرض القنوات وتشغيل البث.': ['PITA DZ TV a besoin de JavaScript pour afficher les chaînes et lire le flux.', 'PITA DZ TV needs JavaScript enabled to show channels and play streams.'],
    'جدول مباريات اليوم': ["Matchs d'aujourd'hui", "Today's matches"],
    'أقسام جدول المباريات': ['Sections des matchs', 'Match sections'],
    'مباريات اليوم': ["Matchs du jour", "Today's matches"],
    'هذه القناة متوقفة حاليًا في الموقع': ['Cette chaîne est actuellement arrêtée sur le site', 'This channel is currently unavailable on the site'],
    'دليل السات والنتائج': ['Guide satellite et résultats', 'Satellite guide & results'],
    'جدول البث الاحتياطي': ['Programme de secours', 'Backup broadcast schedule'],
    'نتائج مباريات اليوم حية: الجارية أولًا مع الدقيقة، واضغط أي مباراة لإحصائياتها.': ["Résultats du jour en direct : matchs en cours d'abord avec la minute, touchez un match pour ses statistiques.", "Today's live scores: ongoing matches first with the minute; tap any match for its stats."],
    'جدول البث الاحتياطي: حل احتياطي في وقت الذروة، لأنه يضم سيرفرات متعددة لأي مقابلة مهمة.': ['Programme de secours : solution de repli aux heures de pointe, avec plusieurs serveurs pour chaque grand match.', 'Backup schedule: a fallback at peak time, with multiple servers for any big match.'],
    'لتجربة أفضل دون إعلانات، يجب فتح المصدر في متصفح Brave.': ['Pour une meilleure expérience sans publicités, ouvrez la source dans le navigateur Brave.', 'For a better ad-free experience, open the source in the Brave browser.'],
    'حل احتياطي في وقت الذروة، لأنه يضم سيرفرات متعددة لأي مقابلة مهمة. لتجربة أفضل دون إعلانات، يجب فتح المصدر في متصفح Brave — مرّر داخل النافذة لأعلى/أسفل لتصفحه كاملًا.': ['Solution de repli aux heures de pointe, avec plusieurs serveurs pour chaque grand match. Pour éviter les publicités, ouvrez la source dans Brave — faites défiler dans la fenêtre pour tout voir.', 'A peak-time fallback with multiple servers for any big match. For an ad-free experience, open the source in Brave — scroll inside the window to browse it fully.'],
    'دليل القنوات الناقلة عبر السات مع النتائج والإحصائيات — مرّر داخل النافذة لأعلى/أسفل لتصفح الدليل كاملًا.': ['Guide des chaînes satellite avec résultats et statistiques — faites défiler dans la fenêtre pour tout voir.', 'Satellite channel guide with results and stats — scroll inside the window to browse it fully.'],
    'العودة': ['Retour', 'Back'],
    'إلى جدول المباريات': ['au programme des matchs', 'to the match schedule'],
    'اليوم': ["Aujourd'hui", 'Today'],
    'ابحث عن فريق أو دوري…': ['Chercher une équipe ou un championnat…', 'Search for a team or league…'],
    'ابحث عن فريق أو دوري': ['Chercher une équipe ou un championnat', 'Search for a team or league'],
    'ترشيح المباريات': ['Filtrer les matchs', 'Filter matches'],
    'كل المباريات': ['Tous les matchs', 'All matches'],
    'الجارية الآن': ['En cours', 'Live now'],
    'القادمة': ['À venir', 'Upcoming'],
    'المنتهية': ['Terminés', 'Finished'],
    'جاري تحميل جدول البث الاحتياطي…': ['Chargement du programme de secours…', 'Loading backup schedule…'],
    'جاري تحميل دليل السات والنتائج…': ['Chargement du guide satellite…', 'Loading satellite guide…'],
    'نافذة جدول البث الاحتياطي': ['Fenêtre du programme de secours', 'Backup schedule window'],
    'نافذة دليل السات والنتائج': ['Fenêtre du guide satellite', 'Satellite guide window'],
    'ضد': ['vs', 'vs'],
    'الإحصائيات': ['Statistiques', 'Statistics'],
    'الإحصائيات غير متاحة لهذه المباراة بعد.': ['Statistiques pas encore disponibles pour ce match.', 'Statistics are not available for this match yet.'],
    'جارٍ جلب الإحصائيات…': ['Chargement des statistiques…', 'Loading statistics…'],
    'تعذّر جلب الإحصائيات الآن، حاول بعد قليل.': ['Impossible de charger les statistiques, réessayez bientôt.', 'Could not load statistics now; try again shortly.'],
    'شاهد على': ['Regarder sur', 'Watch on'],
    'مباشرة': ['en direct', 'live'],
    'انتهت': ['Terminé', 'Finished'],
    'لا مباراة مطابقة': ['Aucun match correspondant', 'No matching match'],
    'مباريات أخرى اليوم': ["Autres matchs du jour", "Other matches today"],
    'الدوري المصري': ["Championnat d'Égypte", "Egyptian Premier League"],
    'الدوري التونسي': ["Championnat de Tunisie", "Tunisian Ligue 1"],
    'دوري نجوم قطر': ["Championnat du Qatar", "Qatar Stars League"],
    'الرابطة المحترفة الجزائرية': ["Championnat d'Algérie", "Algerian Ligue 1"],
    'لا مباريات اليوم في الدوريات المتابعة': ["Aucun match aujourd'hui dans les championnats suivis", 'No matches today in the followed leagues'],
    'جرّب كلمة أخرى أو غيّر الترشيح.': ['Essayez un autre mot ou changez le filtre.', 'Try another word or change the filter.'],
    'تظهر المباريات هنا فور إعلانها، وتُحدّث النتائج كل دقيقة.': ['Les matchs apparaissent ici dès leur annonce, résultats mis à jour chaque minute.', 'Matches appear here as soon as announced; scores update every minute.'],
    'الأهداف': ['Buts', 'Goals'],
    'هدف عكسي': ['but contre son camp', 'own goal'],
    'ركلة جزاء': ['penalty', 'penalty'],
    '— هدف عكسي': ['— but contre son camp', '— own goal'],
    'آخر تحديث': ['Dernière mise à jour', 'Last updated'],
    'بتوقيت الجزائر · تُحدّث كل دقيقة': ["Heure d'Alger · mis à jour chaque minute", 'Algeria time · updated every minute'],
    'جارٍ جلب مباريات اليوم…': ['Chargement des matchs du jour…', "Loading today's matches…"],
    'تعذّر جلب مباريات اليوم الآن': ["Impossible de charger les matchs du jour", "Could not load today's matches now"],
    'سنحاول مجددًا تلقائيًا بعد قليل.': ['Nouvel essai automatique dans un instant.', 'Retrying automatically in a moment.'],
    'تعذّر جلب النتائج الآن، سنحاول مجددًا بعد دقيقة.': ['Impossible de charger les résultats, nouvel essai dans une minute.', 'Could not load scores now; retrying in a minute.'],
    'تمرير الصف إلى القنوات التالية': ['Faire défiler vers les chaînes suivantes', 'Scroll row to next channels'],
    'تمرير الصف إلى القنوات السابقة': ['Faire défiler vers les chaînes précédentes', 'Scroll row to previous channels'],
    'العودة للصفحة السابقة': ['Retour à la page précédente', 'Back to previous page'],
    'تكبير عرض الصفحة': ['Agrandir la page', 'Expand page view'],
    'فتح صفحة المصدر في تبويب جديد ↗': ['Ouvrir la source dans un nouvel onglet ↗', 'Open source page in a new tab ↗'],
    'هذه القناة غير مفعّلة بعد: لا يوجد رابط بث مُعدّ لها.': ["Cette chaîne n'est pas encore active : aucun flux configuré.", 'This channel is not active yet: no stream link is set up.'],
    'إعادة المحاولة': ['Réessayer', 'Retry'],
    '— يمكنك إعادة المحاولة أو اختيار سيرفر آخر إن توفر.': ['— réessayez ou choisissez un autre serveur si disponible.', '— retry or choose another server if available.'],
    'قناة مُشاركة معك': ['Chaîne partagée avec vous', 'Channel shared with you'],
    'اضغط «تشغيل الآن» لمشاهدة القناة التي وصلتك عبر الرابط.': ['Appuyez sur « Regarder » pour voir la chaîne reçue par le lien.', 'Press “Watch now” to view the channel from the link.'],
    'القناة المُشاركة جاهزة في أعلى الصفحة.': ['La chaîne partagée est prête en haut de la page.', 'The shared channel is ready at the top of the page.'],
    'ملف channels.js لم يُحمَّل أو فيه خطأ في الكتابة (قوس أو فاصلة ناقصة).': ["Le fichier channels.js n'a pas chargé ou contient une erreur d'écriture (parenthèse ou virgule manquante).", 'channels.js did not load or has a writing error (missing bracket or comma).'],
    'إخفاء': ['Masquer', 'Hide'],
    'وجدنا': ['Trouvé', 'Found'],
    'لا توجد نتائج عن «': ['Aucun résultat pour «', 'No results for “'],
    'نتيجة عن «': ['résultat(s) pour «', 'result(s) for “'],
    'السيرفر يرفض Cloudflare (403) — أجرّب الوسيط الثاني تلقائيًا…': ['Le serveur refuse Cloudflare (403) — essai du second relais…', 'Server refuses Cloudflare (403) — trying the second relay…'],
    'السيرفر ردّ بخطأ HTTP': ['Le serveur a répondu par une erreur HTTP', 'Server replied with HTTP error'],
    '. (403/404/458/884 غالبًا: السيرفر يرفض عناوين Cloudflare أو الاشتراك منتهٍ أو الاتصالات ممتلئة)': ['. (403/404/458/884 souvent : refus des adresses Cloudflare, abonnement expiré ou connexions pleines)', '. (403/404/458/884 usually: Cloudflare addresses refused, subscription expired, or connections full)'],
    'الرابط قائمة HLS وليس TS — أبدّل المشغّل تلقائيًا…': ["Le lien est une playlist HLS, pas TS — changement de lecteur…", 'Link is an HLS playlist, not TS — switching player…'],
    'البثّ يصل سليمًا لكن المتصفح لا يستطيع فك ترميزه': ['Le flux arrive bien mais le navigateur ne peut pas le décoder', 'The stream arrives fine but the browser cannot decode it'],
    '. السبب الغالب: ترميز صوت غير مدعوم في المتصفح (MP2 أو AC3/EAC3) أو فيديو HEVC — جرّب نسخة أخرى من القناة.': ['. Cause probable : audio non pris en charge (MP2 ou AC3/EAC3) ou vidéo HEVC — essayez une autre version de la chaîne.', '. Likely cause: unsupported audio (MP2 or AC3/EAC3) or HEVC video — try another version of the channel.'],
    'الرد ليس بثًّا صالحًا:': ["La réponse n'est pas un flux valide :", 'The response is not a valid stream:'],
    '(فارغ)': ['(vide)', '(empty)'],
    'بدون نوع': ['sans type', 'no type'],
    'لم يصل أي ردّ من الوسيط/السيرفر خلال 12 ثانية — قد يكون الاتصال محجوزًا بتشغيل آخر لنفس القناة، أو السيرفر بطيء.': ['Aucune réponse du relais/serveur en 12 secondes — connexion peut-être occupée par une autre lecture, ou serveur lent.', 'No response from relay/server within 12 seconds — connection may be held by another playback, or the server is slow.'],
    'تعذّر الاتصال بالوسيط/السيرفر (': ['Impossible de joindre le relais/serveur (', 'Could not reach relay/server ('],
    '🔇 بدأ البث بلا صوت (سياسة المتصفح) — اضغط زر الصوت في المشغّل.': ['🔇 Lecture sans son (règle du navigateur) — appuyez sur le bouton son.', '🔇 Playback started muted (browser policy) — press the sound button.'],
    'جاري التقاط رابط البث…': ['Capture du lien du flux…', 'Capturing stream link…'],
    'تعذّر التقاط رابط بث من الصفحة؛ عرض الصفحة في إطار': ['Impossible de capturer le flux ; affichage de la page en cadre', 'Could not capture a stream link; showing the page in a frame'],
    'الرابط': ['Lien', 'Link'],
    'النوع': ['Type', 'Type'],
    'إطار': ['Cadre', 'Frame'],
    'السيرفرات المتاحة (': ['Serveurs disponibles (', 'Available servers ('],
    'تحويل تلقائي: مفعّل': ['Bascule automatique : activée', 'Auto-switch: on'],
    'تحويل تلقائي: متوقف': ['Bascule automatique : arrêtée', 'Auto-switch: off'],
    'فشل': ['Échec', 'Failed'],
    'جارٍ التحميل…': ['Chargement…', 'Loading…'],
    'محمّل': ['Chargé', 'Loaded'],
    'يعمل': ['Fonctionne', 'Working'],
    'اختيار يدوي': ['Choix manuel', 'Manual choice'],
    'اختيار تلقائي': ['Choix automatique', 'Automatic choice'],
    'يدوي': ['Manuel', 'Manual'],
    'تلقائي': ['Automatique', 'Automatic'],
    'إعادة المحاولة من أول سيرفر': ['Réessayer depuis le premier serveur', 'Retry from the first server'],
    'ملاحظة: فشل روابط «إطار» الخارجية لا يمكن اكتشافه تلقائياً بسبب قيود المتصفح؛ التحويل لها يتم فقط عند تعذّر تحميل الإطار.': ['Note : les échecs des cadres externes ne se détectent pas automatiquement (limites du navigateur) ; la bascule ne se fait que si le cadre ne charge pas.', 'Note: external frame failures cannot be detected automatically (browser limits); switching happens only when the frame fails to load.'],
    'لم يبدأ التشغيل خلال': ["La lecture n'a pas démarré en", 'Playback did not start within'],
    'ثانية': ['secondes', 'seconds'],
    'يعمل الآن:': ['En cours :', 'Now playing:'],
    'تعذّر تشغيل «': ['Impossible de lire «', 'Could not play “'],
    '». اختر سيرفراً آخر من زر «السيرفرات» أو فعّل التحويل التلقائي.': ['». Choisissez un autre serveur via « Serveurs » ou activez la bascule automatique.', '”. Choose another server from “Servers” or enable auto-switch.'],
    'تعذّر تشغيل القناة على جميع السيرفرات (': ['Impossible de lire la chaîne sur tous les serveurs (', 'Could not play the channel on any server ('],
    'آخر خطأ:': ['Dernière erreur :', 'Last error:'],
    'تعذّر «': ['Échec de «', 'Failed “'],
    '» — جارٍ التحويل إلى «': ['» — bascule vers «', '” — switching to “'],
    'جارٍ تشغيل «': ['Lecture de «', 'Playing “'],
    'إعادة المحاولة من «': ['Nouvel essai depuis «', 'Retrying from “'],
    'لا يوجد رابط بث مُعدّ لهذه القناة.': ['Aucun lien de flux configuré pour cette chaîne.', 'No stream link is set up for this channel.'],
    'الصوت غير مدعوم في المتصفح — أحوّله إلى AAC على الخادم…': ['Audio non pris en charge — conversion en AAC sur le serveur…', 'Audio not supported in browser — converting to AAC on the server…'],
    'انقطع البث (': ['Flux interrompu (', 'Stream interrupted ('],
    ') — إعادة المحاولة': [') — nouvel essai', ') — retrying'],
    'تعذّر تحميل مشغّل TS': ['Impossible de charger le lecteur TS', 'Could not load TS player'],
    '⚠ تعذّر تحميل مشغّل TS.': ['⚠ Impossible de charger le lecteur TS.', '⚠ Could not load TS player.'],
    'متصفحك لا يدعم تشغيل MPD/DASH (يلزم MSE) — جرّب Chrome أو Edge أو سيرفرًا آخر.': ['Votre navigateur ne lit pas MPD/DASH (MSE requis) — essayez Chrome, Edge ou un autre serveur.', 'Your browser cannot play MPD/DASH (MSE required) — try Chrome, Edge, or another server.'],
    'هذا البث محمي DRM ولا يعمل دون ترخيص من صاحب الحق.': ['Ce flux est protégé DRM et ne fonctionne pas sans licence du titulaire.', 'This stream is DRM-protected and will not play without a licence from the rights holder.'],
    'المتصفح لا يدعم ترميز هذا البث (قد يكون HEVC) — جرّب سيرفرًا آخر.': ['Le navigateur ne prend pas en charge ce codec (peut-être HEVC) — essayez un autre serveur.', 'The browser does not support this stream codec (may be HEVC) — try another server.'],
    'تعذّر تشغيل MPD': ['Impossible de lire le MPD', 'Could not play MPD'],
    'تعذّر تحميل مشغّل MPD/DASH.': ['Impossible de charger le lecteur MPD/DASH.', 'Could not load MPD/DASH player.'],
    '⚠ تعذّر تشغيل HLS:': ['⚠ Impossible de lire HLS :', '⚠ Could not play HLS:'],
    'المتصفح لا يدعم ترميز هذا البث (': ['Le navigateur ne prend pas en charge ce codec (', 'The browser does not support this codec ('],
    'انقطع البث لحظيًا — إعادة الاتصال…': ['Flux coupé un instant — reconnexion…', 'Stream dropped briefly — reconnecting…'],
    'خطأ في التشغيل الأصلي': ['Erreur de lecture native', 'Native playback error'],
    'المتصفح لا يدعم تشغيل HLS': ['Le navigateur ne lit pas HLS', 'The browser does not support HLS'],
    'تعذّر تحميل مشغّل HLS': ['Impossible de charger le lecteur HLS', 'Could not load HLS player'],
    'فتح رابط البث الرسمي في تبويب جديد': ['Ouvrir le flux officiel dans un nouvel onglet', 'Open official stream in a new tab'],
    'البث الرسمي ↗': ['Flux officiel ↗', 'Official stream ↗'],
    'تم تثبيت تطبيق PITA TV بنجاح.': ['Application PITA TV installée avec succès.', 'PITA TV app installed successfully.'],
    'لم يتم التثبيت. يمكنك المحاولة لاحقًا من زر التثبيت أو قائمة المتصفح.': ["Installation non faite. Réessayez plus tard via le bouton ou le menu du navigateur.", 'Not installed. You can try later from the install button or browser menu.'],
    'تعذّر فتح نافذة التثبيت الآن. جرّب قائمة المتصفح ثم «تثبيت التطبيق».': ["Impossible d'ouvrir l'installation. Essayez le menu du navigateur puis « Installer l'application ».", 'Could not open install now. Try the browser menu then “Install app”.'],
    'للتثبيت على آيفون: اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».': ["Sur iPhone : bouton Partager de Safari puis « Sur l'écran d'accueil ».", 'On iPhone: tap Safari Share then “Add to Home Screen”.'],
    'للتثبيت: افتح قائمة Chrome ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».': ["Pour installer : menu Chrome ⋮ puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».", 'To install: open Chrome menu ⋮ then “Install app” or “Add to Home Screen”.'],
    'للتثبيت: اختر أيقونة التثبيت في شريط العنوان أو «تثبيت PITA TV» من قائمة المتصفح.': ["Pour installer : icône d'installation dans la barre d'adresse ou « Installer PITA TV » dans le menu.", 'To install: use the install icon in the address bar or “Install PITA TV” in the browser menu.'],
    'أُزيلت «': ['«', '“'],
    '» من المفضلة.': ['» retirée des favoris.', '” removed from favorites.'],
    'أُضيفت «': ['«', '“'],
    '» إلى المفضلة.': ['» ajoutée aux favoris.', '” added to favorites.'],
    '· بث مباشر': ['· En direct', '· Live'],
    'تم مسح سجل المشاهدة من هذا الجهاز.': ['Historique effacé de cet appareil.', 'Watch history cleared from this device.'],
    'شاهد': ['Regarder', 'Watch'],
    'مباشرة على PITA DZ TV': ['en direct sur PITA DZ TV', 'live on PITA DZ TV'],
    'نُسخ رابط القناة.': ['Lien de la chaîne copié.', 'Channel link copied.'],
    'انسخ رابط الصفحة من شريط العنوان لمشاركة القناة.': ["Copiez l'adresse de la page pour partager la chaîne.", 'Copy the page address to share the channel.'],
    'تعذّرت المشاركة الآن.': ['Partage impossible pour le moment.', 'Sharing failed right now.'],
    'جارٍ فتح Web Video Caster…': ['Ouverture de Web Video Caster…', 'Opening Web Video Caster…'],
    'إرسال البث إلى Web Video Caster يعمل من الهاتف بعد تثبيت التطبيق.': ["L'envoi à Web Video Caster fonctionne depuis le téléphone après installation de l'application.", 'Sending to Web Video Caster works from the phone after installing the app.'],
    'لا يوجد رابط بث جاهز للإرسال في هذه القناة.': ['Aucun lien de flux prêt à envoyer pour cette chaîne.', 'No stream link ready to send for this channel.'],
    'ملء الشاشة غير متاح في هذا المتصفح.': ['Plein écran indisponible dans ce navigateur.', 'Fullscreen is not available in this browser.'],
    'النافذة المصغرة غير متاحة لهذا البث.': ['Fenêtre réduite indisponible pour ce flux.', 'Mini window is not available for this stream.'],
    'تنبيهات المباريات مفعّلة': ['Alertes matchs activées', 'Match alerts enabled'],
    'التنبيهات مفعّلة': ['Alertes activées', 'Alerts enabled'],
    'على آيفون: ثبّت تطبيق PITA TV أولًا من زر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»، ثم افتحه وفعّل التنبيهات من داخله.': ["Sur iPhone : installez d'abord PITA TV via « Installer l'application » ou « Sur l'écran d'accueil », puis activez les alertes dedans.", 'On iPhone: install PITA TV first via “Install app” or “Add to Home Screen”, then enable alerts inside it.'],
    'متصفحك لا يدعم تنبيهات المباريات. جرّب متصفحًا حديثًا مثل Chrome.': ['Votre navigateur ne prend pas en charge les alertes. Essayez Chrome.', 'Your browser does not support match alerts. Try a modern browser like Chrome.'],
    'جارٍ التفعيل…': ['Activation…', 'Enabling…'],
    'لم تسمح بالإشعارات، فلن تصلك تنبيهات المباريات. يمكنك التفعيل لاحقًا من إعدادات المتصفح لهذا الموقع.': ["Notifications refusées, aucune alerte ne vous parviendra. Vous pourrez les activer dans les réglages du navigateur pour ce site.", 'Notifications not allowed, so no match alerts will reach you. You can enable them later in browser settings for this site.'],
    'التنبيهات غير مهيأة بعد على الخادم، حاول لاحقًا.': ['Alertes pas encore configurées sur le serveur, réessayez plus tard.', 'Alerts are not set up on the server yet; try later.'],
    'تعذّر حفظ الاشتراك، حاول مرة أخرى.': ["Impossible d'enregistrer l'abonnement, réessayez.", 'Could not save subscription; try again.'],
    'تم التفعيل ✅ ستصلك تنبيهات المباريات والقنوات الناقلة حسب اختياراتك.': ['Activé ✅ Vous recevrez les alertes matchs et chaînes selon vos choix.', 'Enabled ✅ You will receive match and channel alerts per your choices.'],
    'حدث خطأ أثناء التفعيل، حاول مرة أخرى.': ["Erreur pendant l'activation, réessayez.", 'An error occurred while enabling; try again.'],
    'أُوقفت تنبيهات المباريات. يمكنك إعادة تفعيلها متى شئت.': ['Alertes matchs arrêtées. Vous pouvez les réactiver quand vous voulez.', 'Match alerts stopped. You can re-enable them anytime.'],
    'تعذّر الإيقاف، حاول مرة أخرى.': ["Impossible d'arrêter, réessayez.", 'Could not stop; try again.'],
    'على آيفون: ثبّت تطبيق PITA TV أولًا، ثم فعّل التنبيهات من داخله.': ["Sur iPhone : installez d'abord PITA TV, puis activez les alertes dedans.", 'On iPhone: install PITA TV first, then enable alerts inside it.'],
    'حُفظت اختياراتك ✅': ['Choix enregistrés ✅', 'Your choices are saved ✅'],
    'PITA DZ TV — بث مباشر للقنوات العربية والرياضية': ['PITA DZ TV — Chaînes arabes et sport en direct', 'PITA DZ TV — Arabic & sports channels live'],
    'شاهد القنوات العربية والرياضية والإخبارية المباشرة عبر PITA DZ TV، مع بحث سريع ومفضلة وسجل مشاهدة.': ['Regardez les chaînes arabes, sport et info en direct sur PITA DZ TV, recherche rapide, favoris et historique.', 'Watch Arabic, sports and news channels live on PITA DZ TV, with quick search, favorites and history.']
  };
  /* Dynamic patterns: [regex, fr, en] with $1.. captures kept as-is. */
  var P = [
    [/^(\d+) قناة$/, '$1 chaînes', '$1 channels'],
    [/^(\d+) قنوات$/, '$1 chaînes', '$1 channels'],
    [/^قناة (\d+)$/, 'Chaîne $1', 'Channel $1'],
    [/^السيرفرات المتاحة \((\d+)\)$/, 'Serveurs disponibles ($1)', 'Available servers ($1)'],
    [/^شاهد على (.+)$/, 'Regarder sur $1', 'Watch on $1'],
    [/^(.+) متوقفة حاليًا$/, '$1 est actuellement arrêtée', '$1 is currently unavailable'],
    [/^إضافة (.+) إلى المفضلة$/, 'Ajouter $1 aux favoris', 'Add $1 to favorites'],
    [/^إزالة (.+) من المفضلة$/, 'Retirer $1 des favoris', 'Remove $1 from favorites'],
    [/^أُضيفت «(.+)» إلى المفضلة\.$/, '« $1 » ajoutée aux favoris.', '“$1” added to favorites.'],
    [/^أُزيلت «(.+)» من المفضلة\.$/, '« $1 » retirée des favoris.', '“$1” removed from favorites.'],
    [/^تعذّر تشغيل «(.+)»\. اختر سيرفراً آخر من زر «السيرفرات» أو فعّل التحويل التلقائي\.$/, 'Impossible de lire « $1 ». Choisissez un autre serveur via « Serveurs » ou activez la bascule automatique.', 'Could not play “$1”. Choose another server from “Servers” or enable auto-switch.'],
    [/^جارٍ تشغيل «(.+)»$/, 'Lecture de « $1 »', 'Playing “$1”'],
    [/^يعمل الآن: (.+)$/, 'En cours : $1', 'Now playing: $1'],
    [/^آخر تحديث (.+) بتوقيت الجزائر · تُحدّث كل دقيقة$/, "Dernière mise à jour $1, heure d'Alger · chaque minute", 'Last updated $1, Algeria time · every minute'],
    [/^وجدنا (\d+) نتيجة عن «(.+)»$/, '$1 résultat(s) pour « $2 »', '$1 result(s) for “$2”'],
    [/^لا توجد نتائج عن «(.+)»$/, 'Aucun résultat pour « $1 »', 'No results for “$1”'],
    [/^تفاصيل (\d+) من الأهداف غير موثقة عند المصدر بعد\.$/, 'Détails de $1 but(s) pas encore documentés par la source.', 'Details of $1 goal(s) are not documented by the source yet.']
  ];
  var lang = 'ar';
  try { var saved = localStorage.getItem(KEY); if (saved === 'fr' || saved === 'en' || saved === 'ar') lang = saved; } catch (e) {}
  var originals = new WeakMap();
  function tr(text) {
    if (lang === 'ar' || !text) return text;
    var idx = lang === 'fr' ? 0 : 1;
    var trimmed = text.trim();
    if (!trimmed) return text;
    var lead = text.slice(0, text.indexOf(trimmed));
    var tail = text.slice(text.indexOf(trimmed) + trimmed.length);
    if (D[trimmed]) return lead + D[trimmed][idx] + tail;
    for (var i = 0; i < P.length; i++) {
      if (P[i][0].test(trimmed)) return lead + trimmed.replace(P[i][0], P[i][idx + 1]) + tail;
    }
    return text;
  }
  function translateNode(node) {
    if (node.nodeType === 3) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var orig = originals.get(node);
      var known = [orig];
      var t = orig.trim();
      if (D[t]) { known.push(orig.replace(t, D[t][0]), orig.replace(t, D[t][1])); }
      P.forEach(function (p) { if (p[0].test(t)) { known.push(orig.replace(t, t.replace(p[0], p[1]))); known.push(orig.replace(t, t.replace(p[0], p[2]))); } });
      if (known.indexOf(node.nodeValue) === -1) { orig = node.nodeValue; originals.set(node, orig); }
      var next = tr(orig);
      if (node.nodeValue !== next) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME') return;
    if (node.classList && node.classList.contains('lang-switch')) return;
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attr) {
      if (node.hasAttribute && node.hasAttribute(attr)) {
        var store = originals.get(node) || {};
        if (!(attr in store)) { store[attr] = node.getAttribute(attr); originals.set(node, store); }
        var v = tr(store[attr]);
        if (node.getAttribute(attr) !== v) node.setAttribute(attr, v);
      }
    });
    for (var c = node.firstChild; c; c = c.nextSibling) translateNode(c);
  }
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = tr('PITA DZ TV — بث مباشر للقنوات العربية والرياضية');
    translateNode(document.body);
    var code = document.querySelector('.lang-code'); if (code) code.textContent = lang.toUpperCase();
    document.querySelectorAll('.lang-menu button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }
  function setLang(next) {
    if (next !== 'ar' && next !== 'fr' && next !== 'en') return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
  }
  function buildSwitcher() {
    if (document.querySelector('.lang-switch')) return;
    var host = document.querySelector('.topbar-inner');
    if (!host) return;
    var wrap = document.createElement('div');
    wrap.className = 'lang-switch';
    var globe = document.createElement('button');
    globe.type = 'button';
    globe.className = 'lang-globe';
    globe.setAttribute('aria-haspopup', 'true');
    globe.setAttribute('aria-expanded', 'false');
    globe.setAttribute('aria-label', 'Language / اللغة');
    globe.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-globe"/></svg><span class="lang-code">' + lang.toUpperCase() + '</span>';
    var menu = document.createElement('div');
    menu.className = 'lang-menu';
    menu.hidden = true;
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Language / اللغة');
    [['ar', 'العربية'], ['fr', 'Français'], ['en', 'English']].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-lang', pair[0]);
      b.textContent = pair[1];
      b.addEventListener('click', function () { setLang(pair[0]); menu.hidden = true; globe.setAttribute('aria-expanded', 'false'); });
      menu.appendChild(b);
    });
    globe.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      globe.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) { menu.hidden = true; globe.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { menu.hidden = true; globe.setAttribute('aria-expanded', 'false'); }
    });
    wrap.appendChild(globe);
    wrap.appendChild(menu);
    host.insertBefore(wrap, host.querySelector('.top-actions'));
  }
  var observer = null;
  function start() {
    buildSwitcher();
    apply();
    if (window.MutationObserver && !observer) {
      observer = new MutationObserver(function (muts) {
        if (lang === 'ar') return;
        muts.forEach(function (m) {
          m.addedNodes && m.addedNodes.forEach(translateNode);
          if (m.type === 'characterData') translateNode(m.target);
        });
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.PitaI18n = { setLang: setLang, getLang: function () { return lang; }, apply: apply };
})();
