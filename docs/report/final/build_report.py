import json, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH as A
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
data=json.loads((HERE/'report_data.json').read_text(encoding='utf-8'))
FONT='C:/Windows/Fonts/times.ttf'
def figure(number,boxes,edges):
 im=Image.new('RGB',(1500,1000),'white');d=ImageDraw.Draw(im)
 f=ImageFont.truetype(FONT,31)
 coords={}
 for key,label,x,y,w,h,kind in boxes:
  coords[key]=(x,y,w,h)
  fill={'app':'#E3F2FD','infra':'#F5F5F5','outside':'white'}[kind]
  d.rounded_rectangle((x,y,x+w,y+h),radius=10,fill=fill,outline='#424242',width=3)
  lines='\n'.join(textwrap.wrap(label,22,break_long_words=False));bb=d.multiline_textbbox((0,0),lines,font=f,align='center',spacing=8)
  d.multiline_text((x+(w-(bb[2]-bb[0]))/2,y+(h-(bb[3]-bb[1]))/2-5),lines,font=f,fill='black',align='center',spacing=8)
 for a,b in edges:
  x,y,w,h=coords[a];xx,yy,ww,hh=coords[b]
  if yy>=y+h:
   start=(x+w/2,y+h);end=(xx+ww/2,yy);mid=(start[1]+end[1])/2
   points=[start,(start[0],mid),(end[0],mid),end];tip=[(end[0]-8,end[1]-14),end,(end[0]+8,end[1]-14)]
  else:
   start=(x+w,y+h/2);end=(xx,yy+hh/2);mid=(start[0]+end[0])/2
   points=[start,(mid,start[1]),(mid,end[1]),end];tip=[(end[0]-14,end[1]-8),end,(end[0]-14,end[1]+8)]
  d.line(points,fill='#424242',width=3);d.line(tip,fill='#424242',width=3)
 im.save(HERE/f'figure-{number}.png')

figure(1,[('a','Выбор и корзина',100,80,440,110,'outside'),('b','Контакты и подтверждение',100,270,440,110,'outside'),('c','Проверка цены и наличия',100,460,440,110,'app'),('d','Заказ и резерв',100,650,440,110,'app'),('e','Обработка менеджером',850,650,480,110,'outside'),('f','Отмена: снять резерв',850,840,480,110,'app')],[('a','b'),('b','c'),('c','d'),('d','e'),('e','f')])
figure(2,[('a','Браузер HTML CSS JS',500,30,500,110,'outside'),('b','Nginx',500,220,500,100,'infra'),('c','Catalog Service Java',100,430,530,130,'app'),('d','Order Service Java',860,430,530,130,'app'),('e','catalog_db PostgreSQL',100,760,530,130,'infra'),('f','orders_db PostgreSQL',860,760,530,130,'infra')],[('a','b'),('b','c'),('b','d'),('c','e'),('d','f')])
figure(3,[('a','categories / brands',80,70,570,110,'infra'),('b','products',80,320,570,110,'app'),('c','product_characteristics',80,580,570,110,'app'),('d','carts / cart_items',850,70,570,110,'app'),('e','orders / order_items',850,320,570,110,'app'),('f','stock / reservations',850,580,570,110,'infra'),('g','order_status_history',850,830,570,110,'infra')],[('a','b'),('b','c'),('d','e'),('e','f'),('f','g')])
figure(4,[('a','Исходный список',480,40,550,100,'outside'),('b','Длина < 2: вернуть копию',480,220,550,110,'app'),('c','Иначе: разделить пополам',480,410,550,110,'app'),('d','Рекурсивная сортировка половин',480,600,550,110,'app'),('e','Слияние: меньший элемент и хвост',480,800,550,130,'app')],[('a','b'),('b','c'),('c','d'),('d','e')])
figure(5,[('a','PricingService',100,70,500,120,'app'),('b','DiscountPolicy apply()',850,70,520,120,'app'),('c','AbstractDiscountPolicy round()',850,350,520,140,'app'),('d','NoDiscountPolicy',100,760,550,130,'app'),('e','ThresholdDiscountPolicy',850,760,550,130,'app')],[('a','b'),('b','c'),('c','d'),('c','e')])
figure(6,[('a','Catalog / Order Micrometer',90,70,580,150,'app'),('b','Prometheus: опрос 10 с',830,70,580,150,'infra'),('c','История метрик 15 дней',830,420,580,130,'infra'),('d','Grafana: 16 виджетов',830,770,580,130,'app'),('e','Пользователь мониторинга',90,770,580,130,'outside')],[('a','b'),('b','c'),('c','d'),('e','d')])

# History is dependent on orders, not on stock. Route the relation outside boxes.
figure(3,[('a','categories / brands',80,70,570,110,'infra'),('b','products',80,320,570,110,'app'),('c','product_characteristics',80,580,570,110,'app'),('d','carts / cart_items',850,70,570,110,'app'),('e','orders / order_items',850,320,570,110,'app'),('f','stock / reservations',850,580,570,110,'infra'),('g','order_status_history',80,830,570,110,'infra')],[('a','b'),('b','c'),('d','e'),('e','f')])
im=Image.open(HERE/'figure-3.png');dr=ImageDraw.Draw(im);dr.line([(850,375),(750,375),(750,885),(650,885)],fill='#424242',width=3);dr.line([(664,877),(650,885),(664,893)],fill='#424242',width=3);im.save(HERE/'figure-3.png')
figure(1,[('a','Выбор и корзина',50,50,500,110,'outside'),('b','Контакты и подтверждение',50,230,500,110,'outside'),('c','Проверка цены и наличия',50,410,500,110,'app'),('d','Заказ и резерв',50,590,500,110,'app'),('e','Обработка менеджером',900,590,500,110,'outside'),('f','Отмена: снять резерв',600,820,400,130,'app'),('g','Отгрузка и завершение',1050,820,400,130,'app')],[('a','b'),('b','c'),('c','d'),('d','e'),('e','f'),('e','g')])

captions=['Основные этапы обработки заказа','Компоненты приложения и базы данных','Группы сущностей каталога и заказов','Этапы сортировки слиянием','Контракт расчета стоимости и политики скидки','Контур сбора и отображения метрик']
doc=Document();s=doc.sections[0];s.page_width=Cm(21);s.page_height=Cm(29.7)
s.top_margin=s.bottom_margin=Cm(2);s.left_margin=Cm(3);s.right_margin=Cm(1.5)
for name in ['Normal','Heading 1','Heading 2','Title']:
 st=doc.styles[name];st.font.name='Times New Roman';st.font.size=Pt(14);st.font.color.rgb=RGBColor(0,0,0)
 st.paragraph_format.line_spacing=1.5;st.paragraph_format.space_before=Pt(0);st.paragraph_format.space_after=Pt(0)
 st.paragraph_format.first_line_indent=Cm(0 if name!='Normal' else 1.25)
doc.styles['Normal'].paragraph_format.alignment=A.JUSTIFY
doc.styles['Heading 1'].paragraph_format.alignment=A.CENTER
doc.styles['Heading 2'].paragraph_format.alignment=A.LEFT
footer=s.footer.paragraphs[0];footer.alignment=A.CENTER
fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');footer._p.append(fld)
def para(text,style=None):
 p=doc.add_paragraph(text,style);p.paragraph_format.widow_control=True;return p
def table(rows,terms=False):
 t=doc.add_table(rows=0,cols=len(rows[0]));t.autofit=False
 widths=[4,12.5] if len(rows[0])==2 else [4,6.25,6.25]
 for col,w in zip(t.columns,widths):col.width=Cm(w)
 borders=OxmlElement('w:tblBorders')
 for e in ['top','left','bottom','right','insideH','insideV']:
  b=OxmlElement('w:'+e);b.set(qn('w:val'),'nil' if terms else 'single');b.set(qn('w:sz'),'4');b.set(qn('w:color'),'424242');borders.append(b)
 t._tbl.tblPr.append(borders)
 for idx,row in enumerate(rows):
  cells=t.add_row().cells
  for c,txt in zip(cells,row):
   p=c.paragraphs[0];p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.line_spacing=1.1;p.paragraph_format.space_after=Pt(4);p.paragraph_format.space_before=Pt(4)
   r=p.add_run(str(txt));r.font.size=Pt(12 if not terms else 14)
   if idx==0 and not terms:p.alignment=A.CENTER;r.bold=True
  trPr=cells[0]._tc.getparent().get_or_add_trPr();cant=OxmlElement('w:cantSplit');trPr.append(cant)
  if idx==0 and not terms:trPr.append(OxmlElement('w:tblHeader'))
 return t
md=[]
for index,page in enumerate(data):
 if index:doc.add_page_break()
 title=page['title'];level=1 if title.isupper() or title.startswith('Глава') else 2
 h=para(title,'Heading '+str(level));h.paragraph_format.keep_with_next=True
 md.extend(['\n<!-- page -->',('## ' if level==1 else '### ')+title,''])
 if page.get('toc'):
  p=doc.add_paragraph();p.paragraph_format.first_line_indent=Cm(0)
  field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'TOC \\o "1-1" \\h \\z \\u');p._p.append(field)
  # Cached display provides readable navigation before Word updates the field.
  for label,num in [('РЕФЕРАТ',1),('ТЕРМИНЫ И ОПРЕДЕЛЕНИЯ',3),('ВВЕДЕНИЕ',4),('Глава 1. Исследование предметной области',5),('Глава 2. Проектирование программного решения',13),('Глава 3. Реализация и проверка приложения',24),('ЗАКЛЮЧЕНИЕ',32),('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ',33),('ПРИЛОЖЕНИЕ',35)]:
   r=OxmlElement('w:r');tt=OxmlElement('w:t');tt.text=f'{label} … {num}';r.append(tt);field.append(r);br=OxmlElement('w:r');br.append(OxmlElement('w:br'));field.append(br)
 for line in page['text'].split('\n'):
  if not line:continue
  if index in [4,12,23] and line.startswith(('1.1.','2.1.','3.1.')):para(line,'Heading 2')
  else:para(line)
  md.extend([line,''])
 if 'terms' in page:
  table(page['terms'],True)
  md.extend(['| '+' | '.join(row)+' |' for row in page['terms']])
 if 'table' in page:
  caption,header,rows=page['table'];p=para(caption);p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.keep_with_next=True
  table([header]+rows);md.extend([caption,'']+['| '+' | '.join(row)+' |' for row in [header]+rows])
 if 'figure' in page:
  n=page['figure'];p=doc.add_paragraph();p.alignment=A.CENTER;p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.keep_with_next=True
  p.add_run().add_picture(str(HERE/f'figure-{n}.png'),width=Cm(16),height=Cm(10.67))
  p=para(f'Рисунок {n} - {captions[n-1]}');p.alignment=A.CENTER;p.paragraph_format.first_line_indent=Cm(0)
  for r in p.runs:r.italic=True
  md.extend([f'![{captions[n-1]}](figure-{n}.png)',f'Рисунок {n} - {captions[n-1]}',''])
 if 'code' in page:
  caption,path=page['code'];code=(ROOT/path).read_text(encoding='utf-8')
  p=para(caption);p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.keep_with_next=True
  for r in p.runs:r.italic=True
  t=doc.add_table(rows=1,cols=1);t.style='Table Grid';p=t.cell(0,0).paragraphs[0];p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.line_spacing=1
  # Break long Java source lines at whitespace without changing tokens.
  formatted=[]
  for line in code.splitlines():formatted.extend(textwrap.wrap(line,width=88,replace_whitespace=False,drop_whitespace=False) or [''])
  r=p.add_run('\n'.join(formatted));r.font.name='Courier New';r.font.size=Pt(10)
  md.extend([caption,'```',code,'```'])
 if 'sources' in page:
  for i,(title,year,url) in enumerate(page['sources'],page['start']):
   text=f'{i}. {title} [Электронный ресурс]. – {year}. – Режим доступа: {url} (дата обращения: 05.12.2026).'
   p=para(text);p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.space_after=Pt(10)
   md.append(text)
settings=doc.settings.element;update=OxmlElement('w:updateFields');update.set(qn('w:val'),'true');settings.append(update)
doc.core_properties.title='Интернет-торговля бытовой электроникой';doc.core_properties.subject='Отчет по учебной практике'
doc.save(HERE/'Отчет_учебная_практика.docx')
(HERE/'report.md').write_text('\n'.join(md),encoding='utf-8')
print('Created',len(data),'planned pages')
