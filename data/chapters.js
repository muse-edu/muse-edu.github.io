/* Lesson data: subjects, chapter lists, video sources, notes, board PDFs, icons.
   Loaded before the main script. Add a chapter here, not in index.html. */
const subjects = [
{
slug: 'madkhal',
name: 'مدخل العلوم التربوية والنفسية',
chapters: [
{ slug: 'ch1', title: 'الحياة الجامعية', from: 5, to: 13 },
{ slug: 'ch2', title: 'التربية', from: 14, to: 41 },
{ slug: 'ch3', title: 'مهنة التعليم', from: 42, to: 57 },
{ slug: 'ch4', title: 'المعلم النوعي وتحقيق التربية الوجدانية', from: 58, to: 113 },
{ slug: 'ch5', title: 'كليات التربية النوعية وتحقيق التنافسية', from: 114, to: 199 },
{ slug: 'ch6', title: 'نحو دور فعال للمؤسسات الإيوائية في تربية الأطفال المعرضين للانحراف (دراسة حالة)', from: 200, to: 220 },
],
},
{
slug: 'tarikh',
name: 'تاريخ الموسيقى العالمية',
chapters: [
{ slug: 'ch1', title: 'الموسيقى البدائية' },
{ slug: 'ch2', title: 'نشأة الآلات الموسيقية وتطورها' },
{ slug: 'ch3', title: 'الحضارة المصرية القديمة' },
{ slug: 'ch4', title: 'الحضارة الآشورية والبابلية القديمة' },
{ slug: 'ch5', title: 'الحضارة اليونانية القديمة' },
{ slug: 'ch6', title: 'الموسيقى القبطية وآلاتها' },
{ slug: 'ch7', title: 'الموسيقى في العصور الوسطى' },
{ slug: 'ch8', title: 'عصر الفن القديم وعصر الفن الحديث والموسيقى الشعبية' },
],
},
{
slug: 'manahij',
name: 'المناهج وتنظيماتها',
chapters: [
{ slug: 'ch1', title: 'تطور مفهوم المنهج' },
{ slug: 'ch2', title: 'تنظيم المنهج وأسس بنائه' },
{ slug: 'ch3', title: 'أنواع المناهج الدراسية' },
{ slug: 'ch4', title: 'عناصر بناء المنهج' },
],
},
{
slug: 'nazariya',
name: 'قواعد الموسيقى النظرية',
chapters: [
{ slug: 'ch1', title: 'المقدمة', from: 5, to: 6 },
{ slug: 'ch2', title: 'التدوين الموسيقي', from: 7, to: 22 },
{ slug: 'ch3', title: 'السلالم الكبيرة والصغيرة', from: 23, to: 51 },
{ slug: 'ch4', title: 'تمارين على السلالم', from: 52, to: 67 },
{ slug: 'ch5', title: 'المسافات الموسيقية', from: 68, to: 83 },
{ slug: 'ch6', title: 'التآلفات الثلاثية وانتساباتها', from: 84, to: 88 },
{ slug: 'ch7', title: 'إشارات الاختصار', from: 89, to: 105 },
{ slug: 'ch8', title: 'الإيقاع والموازين', from: 106, to: 118 },
{ slug: 'ch9', title: 'تدريبات على ما سبق دراسته', from: 119, to: 141 },
],
},
{
slug: 'arabiyya',
name: 'قواعد الموسيقى العربية (١)',
chapters: [
{ slug: 'ch1', title: 'تمهيد وعلامات التحويل' },
{ slug: 'ch2', title: 'الموسيقى العربية: الأبعاد الصوتية', from: 10, to: 15 },
{ slug: 'ch3', title: 'تقسيم البعد الصوتي إلى أرباع الدرجات', from: 16, to: 22 },
{ slug: 'ch4', title: 'الأجناس الموسيقية العربية', from: 26, to: 37 },
{ slug: 'ch5', title: 'المقام والجمع', from: 38, to: 43 },
{ slug: 'ch6', title: 'المقامات الأساسية في الموسيقى العربية', from: 44, to: 67 },
{ slug: 'ch7', title: 'الأوزان (الضروب أو الأصول)', from: 68, to: 84 },
],
},
{
slug: 'urud',
name: 'عروض موسيقى',
chapters: [
{ slug: 'ch1', title: 'مقدمة علم العروض وموسيقى الشعر', from: 3, to: 9 },
{ slug: 'ch2', title: 'الموازين الشعرية والكتابة العروضية', from: 10, to: 19 },
{ slug: 'ch3-p1', title: 'التفاعيل وأوزان الشعر — جزء ١', from: 20, to: 22 },
{ slug: 'ch3-p2', title: 'الأوزان من الطويل للرجز — جزء ٢', from: 23, to: 30 },
{ slug: 'ch3-p3', title: 'من السريع للمقتضب — جزء ٣', from: 31, to: 39 },
{ slug: 'ch4', title: 'دوائر البحور', from: 40, to: 62 },
{ slug: 'ch5', title: 'إخضاع الموازين الشعرية للموازين الموسيقية الشائعة', from: 63, to: 69 },
],
},
];
function findSubject(slug) {
return subjects.find((subject) => subject.slug === slug);
}
function findChapter(subject, slug) {
return subject.chapters.find((chapter) => chapter.slug === slug);
}
const notes = {};
function notesFor(subject, chapter) {
return notes[`${subject}/${chapter}`] ?? [];
}
const videos = {
'arabiyya/ch2': {
captions: 'https://muse-edu.github.io/videos/captions/arabiyya-ch2.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/arabiyya-ch2-720.mp4' },
],
},
'arabiyya/ch1': {
captions: 'https://muse-edu.github.io/videos/captions/ar-ch1.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-ch1/arabiyya-ch1-720.mp4' },
],
},
'arabiyya/ch3': {
captions: 'https://muse-edu.github.io/videos/captions/arabiyya-ch3.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/arabiyya-ch3-720.mp4' },
],
},
'arabiyya/ch4': {
captions: 'https://muse-edu.github.io/videos/captions/arabiyya-ch4.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/arabiyya-ch4-720.mp4' },
],
},
'arabiyya/ch5': {
captions: 'https://muse-edu.github.io/videos/captions/arabiyya-ch5.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/arabiyya-ch5-720.mp4' },
],
},
'arabiyya/ch6': {
captions: 'https://muse-edu.github.io/videos/captions/arabiyya-ch6.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/arabiyya-ch6-720.mp4' },
],
},
'arabiyya/ch7': {
captions: 'https://muse-edu.github.io/videos/captions/arabiyya-ch7.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/arabiyya-ch7-720.mp4' },
],
},
'madkhal/ch1': {
captions: 'https://muse-edu.github.io/videos/captions/madkhal-ch1.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch1-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch1-480.mp4' },
],
},
'madkhal/ch2': {
captions: 'https://muse-edu.github.io/videos/captions/madkhal-ch2.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch2-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch2-480.mp4' },
],
},
'madkhal/ch3': {
captions: 'https://muse-edu.github.io/videos/captions/madkhal-ch3.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch3-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch3-480.mp4' },
],
},
'madkhal/ch4': {
captions: 'https://muse-edu.github.io/videos/captions/madkhal-ch4.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch4-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch4-480.mp4' },
],
},
'madkhal/ch5': {
captions: 'https://muse-edu.github.io/videos/captions/madkhal-ch5.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch5-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch5-480.mp4' },
],
},
'madkhal/ch6': {
captions: 'https://muse-edu.github.io/videos/captions/madkhal-ch6.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/madkhal-ch6-720.mp4' },
],
},
'manahij/ch1': {
captions: 'https://muse-edu.github.io/videos/captions/manahij-ch1.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/manahij-ch1-720.mp4' },
],
},
'manahij/ch2': {
captions: 'https://muse-edu.github.io/videos/captions/manahij-ch2.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/manahij-ch2-720.mp4' },
],
},
'manahij/ch3': {
captions: 'https://muse-edu.github.io/videos/captions/manahij-ch3.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/manahij-ch3-720.mp4' },
],
},
'manahij/ch4': {
captions: 'https://muse-edu.github.io/videos/captions/manahij-ch4.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/manahij-ch4-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/manahij-ch4-480.mp4' },
],
},
'nazariya/ch1': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch1.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch1-720.mp4' },
],
},
'nazariya/ch2': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch2.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch2-720.mp4' },
],
},
'nazariya/ch3': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch3.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch3-720.mp4' },
],
},
'nazariya/ch4': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch4.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch4-720.mp4' },
],
},
'nazariya/ch5': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch5.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch5-720.mp4' },
],
},
'nazariya/ch6': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch6.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch6-720.mp4' },
],
},
'nazariya/ch7': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch7.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch7-720.mp4' },
],
},
'nazariya/ch8': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch8.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch8-720.mp4' },
],
},
'nazariya/ch9': {
captions: 'https://muse-edu.github.io/videos/captions/nazariya-ch9.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/nazariya-ch9-720.mp4' },
],
},
'urud/ch1': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch1.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/urood-ch1-720.mp4' },
],
},
'urud/ch2': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch2.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/urood-ch2-720.mp4' },
],
},
'urud/ch3-p1': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch3a.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-ch3/urood-ch03a-720.mp4' },
],
},
'urud/ch3-p2': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch3b.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/urood-ch03b-720.mp4' },
],
},
'urud/ch3-p3': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch3c.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/urood-ch03c-720.mp4' },
],
},
'urud/ch4': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch4.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/urood-ch4-720.mp4' },
],
},
'urud/ch5': {
captions: 'https://muse-edu.github.io/videos/captions/urud-ch5.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-ch2/1-urood-ch5-0de9dc0e.mp4' },
],
},
'tarikh/ch1': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch1.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch1-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch1-480.mp4' },
],
},
'tarikh/ch2': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch2.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch2-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch2-480.mp4' },
],
},
'tarikh/ch3': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch3.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch3-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch3-480.mp4' },
],
},
'tarikh/ch4': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch4.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch4-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch4-480.mp4' },
],
},
'tarikh/ch5': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch5.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch5-720.mp4' },
{ label: '480p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch5-480.mp4' },
],
},
'tarikh/ch6': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch6.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch6-720.mp4' },
],
},
'tarikh/ch7': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch7.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch7-720.mp4' },
],
},
'tarikh/ch8': {
captions: 'https://muse-edu.github.io/videos/captions/tarikh-ch8.vtt',
sources: [
{ label: '720p', src: 'https://github.com/muse-edu/muse-edu.github.io/releases/download/videos-v1/tarikh-ch8b-720.mp4' },
],
},
};
function videoFor(subject, chapter) {
return videos[`${subject}/${chapter}`];
}
const subjectNotes = {
tarikh: 'https://muse-edu.github.io/files/notes-tarikh.pdf',
manahij: 'https://muse-edu.github.io/files/notes-manahij.pdf',
nazariya: 'https://muse-edu.github.io/files/notes-nazariya.pdf',
madkhal: 'https://muse-edu.github.io/files/notes-madkhal.pdf',
arabiyya: 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
urud: 'https://muse-edu.github.io/files/notes-urud.pdf',
};
const chapterNotes = {
'arabiyya/ch2': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'arabiyya/ch1': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'arabiyya/ch3': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'arabiyya/ch4': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'arabiyya/ch5': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'arabiyya/ch6': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'arabiyya/ch7': 'https://muse-edu.github.io/files/notes-arabiyya.pdf',
'nazariya/ch9': 'https://muse-edu.github.io/files/notes-nazariya.pdf',
'urud/ch1': 'https://muse-edu.github.io/files/notes-urud.pdf',
'urud/ch2': 'https://muse-edu.github.io/files/notes-urud.pdf',
'urud/ch3-p1': 'https://muse-edu.github.io/files/notes-urud.pdf',
'urud/ch3-p2': 'https://muse-edu.github.io/files/notes-urud.pdf',
'urud/ch3-p3': 'https://muse-edu.github.io/files/notes-urud.pdf',
'urud/ch4': 'https://muse-edu.github.io/files/notes-urud.pdf',
'urud/ch5': 'https://muse-edu.github.io/files/notes-urud.pdf',
'madkhal/ch1': 'https://muse-edu.github.io/files/notes-madkhal.pdf',
'madkhal/ch2': 'https://muse-edu.github.io/files/notes-madkhal.pdf',
'madkhal/ch3': 'https://muse-edu.github.io/files/notes-madkhal.pdf',
'madkhal/ch4': 'https://muse-edu.github.io/files/notes-madkhal.pdf',
'madkhal/ch5': 'https://muse-edu.github.io/files/notes-madkhal.pdf',
'madkhal/ch6': 'https://muse-edu.github.io/files/notes-madkhal.pdf',
};
const chapterBoards = {
'arabiyya/ch2': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/board-arabiyya-ch2.pdf',
'arabiyya/ch1': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-ch1/board-arabiyya-ch1.pdf',
'arabiyya/ch3': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/board-arabiyya-ch3.pdf',
'arabiyya/ch4': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/board-arabiyya-ch4.pdf',
'arabiyya/ch5': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/board-arabiyya-ch5.pdf',
'arabiyya/ch6': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/board-arabiyya-ch6.pdf',
'arabiyya/ch7': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/arabiyya-v1/board-arabiyya-ch7.pdf',
'madkhal/ch1': 'https://muse-edu.github.io/files/board-madkhal-ch1.pdf',
'madkhal/ch2': 'https://muse-edu.github.io/files/board-madkhal-ch2.pdf',
'madkhal/ch3': 'https://muse-edu.github.io/files/board-madkhal-ch3.pdf',
'madkhal/ch4': 'https://muse-edu.github.io/files/board-madkhal-ch4.pdf',
'madkhal/ch5': 'https://muse-edu.github.io/files/board-madkhal-ch5-v2.pdf',
'madkhal/ch6': 'https://muse-edu.github.io/files/board-madkhal-ch6-v2.pdf',
'manahij/ch1': 'https://muse-edu.github.io/files/board-manahij-ch1-v2.pdf',
'manahij/ch2': 'https://muse-edu.github.io/files/board-manahij-ch2-v2.pdf',
'manahij/ch3': 'https://muse-edu.github.io/files/board-manahij-ch3.pdf',
'manahij/ch4': 'https://muse-edu.github.io/files/board-manahij-ch4.pdf',
'nazariya/ch1': 'https://muse-edu.github.io/files/board-nazariya-ch1.pdf',
'nazariya/ch2': 'https://muse-edu.github.io/files/board-nazariya-ch2.pdf',
'nazariya/ch3': 'https://muse-edu.github.io/files/board-nazariya-ch3.pdf',
'nazariya/ch4': 'https://muse-edu.github.io/files/board-nazariya-ch4.pdf',
'nazariya/ch5': 'https://muse-edu.github.io/files/board-nazariya-ch5.pdf',
'nazariya/ch6': 'https://muse-edu.github.io/files/board-nazariya-ch6.pdf',
'nazariya/ch7': 'https://muse-edu.github.io/files/board-nazariya-ch7.pdf',
'nazariya/ch8': 'https://muse-edu.github.io/files/board-nazariya-ch8.pdf',
'nazariya/ch9': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/board-nazariya-ch9.pdf',
'urud/ch1': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/nazariya-v1/board-urud-ch1.pdf',
'urud/ch2': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/board-urud-ch2.pdf',
'urud/ch3-p1': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-ch3/board-urud-ch03a.pdf',
'urud/ch3-p2': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/board-urud-ch03b.pdf',
'urud/ch3-p3': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/board-urud-ch03c.pdf',
'urud/ch4': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-v1/board-urud-ch4.pdf',
'urud/ch5': 'https://github.com/muse-edu/muse-edu.github.io/releases/download/urood-ch2/2-urood-ch5-board-5d370d1b.pdf',
'tarikh/ch1': 'https://muse-edu.github.io/files/board-tarikh-ch1.pdf',
'tarikh/ch2': 'https://muse-edu.github.io/files/board-tarikh-ch2.pdf',
'tarikh/ch3': 'https://muse-edu.github.io/files/board-tarikh-ch3.pdf',
'tarikh/ch4': 'https://muse-edu.github.io/files/board-tarikh-ch4.pdf',
'tarikh/ch5': 'https://muse-edu.github.io/files/board-tarikh-ch5-v3.pdf',
'tarikh/ch6': 'https://muse-edu.github.io/files/board-tarikh-ch6-v2.pdf',
'tarikh/ch7': 'https://muse-edu.github.io/files/board-tarikh-ch7-v2.pdf',
'tarikh/ch8': 'https://muse-edu.github.io/files/board-tarikh-ch8-v4.pdf',
};
function boardPdfFor(subject, chapter) {
return chapterBoards[`${subject}/${chapter}`] || '';
}
function notesPdfFor(subject, chapter) {
return chapterNotes[`${subject}/${chapter}`] || subjectNotes[subject];
}
// ---- in-page chapter assistant (no third-party service, data loaded on demand) ----
