# ينسخ نفس ملفات البرنامج إلى docs/ ويضيف طبقة Firebase
import shutil,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for f in('app.css','calc.js','excel.js','pdf.js','app.js'): shutil.copy(f,'docs/'+f)
s=open('index.html').read()
s=s.replace('</head>','<link rel="stylesheet" href="cloud.css">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="robots" content="noindex">\n</head>')
s=s.replace('<script src="calc.js">','\n'.join(f'<script src="{x}"></script>' for x in('vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js','config.js','cloud.js'))+'\n<script src="calc.js">')
import re,hashlib
s=re.sub(r'(src|href)="((?!http|manifest)[\w./-]+\.(?:js|css))"',lambda m:f'{m[1]}="{m[2]}?v={hashlib.sha1(open("docs/"+m[2],"rb").read()).hexdigest()[:8]}"',s)
open('docs/index.html','w').write(s)
# النسخة التجريبية: نفس ملفات البرنامج مع الشكل الجديد، والكتابة فيها لا تُحفظ
v=lambda f:hashlib.sha1(open('docs/'+f,'rb').read()).hexdigest()[:8]
t=re.sub(r'(src|href)="((?!http|manifest)[\w./-]+\.(?:js|css)\?v=\w+)"',r'\1="../\2"',s)
t=re.sub(r'<link rel="manifest"[^>]*>\n','',t).replace('</title>',' - تجريبي</title>')
t=t.replace('</head>',f'<link rel="stylesheet" href="ui2.css?v={v("trial/ui2.css")}">\n</head>')
t=t.replace('<script src="../calc.js',f'<script src="sandbox.js?v={v("trial/sandbox.js")}"></script>\n<script src="../calc.js').replace('<script src="../app.js',f'<script src="ui2.js?v={v("trial/ui2.js")}"></script>\n<script src="../app.js')
t=t.replace('<main class="wrap">','<main class="wrap">\n  <div class="tr"><span><b>نسخة تجريبية.</b> جرّب كما تحب، أي تعديل هنا لا يُحفظ ويختفي عند تحديث الصفحة.</span><a href="../">البرنامج الحالي</a></div>')
open('docs/trial/index.html','w').write(t)
