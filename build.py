# ينسخ نفس ملفات البرنامج إلى docs/ ويضيف طبقة Firebase
import shutil,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for f in('app.css','calc.js','app.js','skin.js','skin.css'): shutil.copy(f,'docs/'+f)
s=open('index.html').read()
s=s.replace('</head>','<link rel="stylesheet" href="cloud.css">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="robots" content="noindex">\n</head>')
s=s.replace('<script src="calc.js">','\n'.join(f'<script src="{x}"></script>' for x in('vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js','config.js','cloud.js'))+'\n<script src="calc.js">')
import re,hashlib
s=re.sub(r'(src|href)="((?!http|manifest)[\w./-]+\.(?:js|css))"',lambda m:f'{m[1]}="{m[2]}?v={hashlib.sha1(open("docs/"+m[2],"rb").read()).hexdigest()[:8]}"',s)
open('docs/index.html','w').write(s)
# النسخة التجريبية بالشكل الجديد: نفس الملفات والبيانات مع skin.css و skin.js
v=lambda f:hashlib.sha1(open('docs/'+f,'rb').read()).hexdigest()[:8]
n=re.sub(r'(src|href)="((?!http)[\w./-]+\.(?:js|css|webmanifest)(?:\?v=\w+)?)"',r'\1="../\2"',s)
n=n.replace('</head>',f'<link rel="stylesheet" href="../skin.css?v={v("skin.css")}">\n</head>')
n=re.sub(r'(<script src="\.\./app\.js)',lambda m:f'<script src="../skin.js?v={v("skin.js")}"></script>\n'+m[1],n)
os.makedirs('docs/new',exist_ok=True);open('docs/new/index.html','w').write(n)
