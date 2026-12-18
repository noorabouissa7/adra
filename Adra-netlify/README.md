# أدرى — رفع الموقع على Netlify (مجانًا)

## مفتاح واحد مجاني: Gemini من Google
aistudio.google.com ← سجلي بحساب Google ← Get API key ← Create API key ← انسخيه.
هذا المفتاح يشغّل الفحص وتفريغ صوت الفيديو.

(اختياري لتفريغ أدق: مفتاح Groq المجاني من console.groq.com ← API Keys. إذا أضفتيه يُستخدم للتفريغ بدل Gemini.)

## الرفع
1. github.com ← سجلي ← New repository ← الاسم adra ← Create.
2. في صفحة المستودع: uploading an existing file ← اسحبي كل الملفات والمجلدات بعد فك الضغط (index.html لازم يكون في أول مستوى) ← Commit changes.
3. netlify.com ← Sign up with GitHub ← Add new project ← Import an existing project ← GitHub ← adra ← Deploy.
4. Project configuration ← Environment variables ← Add a variable:
   - GEMINI_API_KEY = مفتاح Gemini
   - (اختياري) GROQ_API_KEY = مفتاح Groq
5. Deploys ← Trigger deploy ← Deploy project without cache.
6. غيري اسم الرابط من Project configuration ← Change project name.

## مهم
- لا ترفعين بالسحب في Netlify Drop: الصفحات تطلع لكن الفحص والفيديو ما يشتغلون.
- لا تحطين المفاتيح داخل أي ملف، فقط في Environment variables.
- النسخة المجانية من Gemini لها حد طلبات في الدقيقة واليوم؛ يكفي للعرض والتجربة.
- Google تستخدم بيانات النسخة المجانية لتحسين منتجاتها، فلا ترفعين فيها شيئًا سريًا.
- إذا حبيتوا لاحقًا تستخدمون Claude: أضيفي ANTHROPIC_API_KEY واحذفي GEMINI_API_KEY.
- الفيديو: حتى 10 دقائق، mp4 أو mov أو m4a، من متصفح Chrome أو Safari.
- رموز أدرى تنحفظ في متصفح من أصدرها فقط.
