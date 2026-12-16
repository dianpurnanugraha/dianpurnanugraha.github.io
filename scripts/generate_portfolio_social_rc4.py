"""Generate static, per-page social sharing JPEG cards from approved public images."""
from pathlib import Path
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from xml.etree import ElementTree as ET
import re
from PIL import Image
from seo_social_rc4 import card_image, social_path
ROOT=Path(__file__).resolve().parent.parent
BASE='https://dianpurnanugraha.my.id'
class Metadata(HTMLParser):
 def __init__(self):
  super().__init__();self.meta={}
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta':
   k=a.get('property') or a.get('name')
   if k:self.meta[k]=a.get('content','')
urls=[el.text for el in ET.parse(ROOT/'sitemap.xml').getroot().findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert len(urls)==len(set(urls))
count=0
for url in urls:
 assert url.startswith(BASE+'/'),url
 rel=urlsplit(url).path.lstrip('/') or 'index.html'
 path=ROOT/rel
 original=path.read_text(encoding='utf-8')
 match=re.search(r'<head\b[^>]*>[\s\S]*?</head>',original,re.I)
 assert match,rel
 head=match.group(); p=Metadata();p.feed(head)
 title=p.meta['og:title'].split(' — Dian Purna Nugraha')[0]
 source_url=p.meta['og:image']
 assert source_url.startswith(BASE+'/assets/'),source_url
 source=(ROOT/unquote(urlsplit(source_url).path.lstrip('/'))).resolve()
 assert source.is_relative_to(ROOT/'assets') and source.is_file(),source
 # Retain original sources and permit repeat runs.
 if source.parent==ROOT/'assets/social':
  source=ROOT/'assets/img/profile/profile.webp'
 image_rel=social_path(rel)
 card_image(source,ROOT/image_rel,title,'Dian Purna Nugraha | Portfolio','#0f2a4d')
 image_url=BASE+'/'+image_rel
 updates={'og:image':image_url,'og:image:alt':title,'og:image:width':'1200','og:image:height':'630','og:image:type':'image/jpeg','twitter:image':image_url,'twitter:image:alt':title}
 def remove(m):
  q=Metadata();q.feed(m.group())
  return '' if any(k in updates for k in q.meta) else m.group()
 head=re.sub(r'<meta\b[^>]*>',remove,head,flags=re.I)
 tags='\n'.join('<meta '+('property' if k.startswith('og:') else 'name')+'="'+k+'" content="'+escape(v,quote=True)+'">' for k,v in updates.items())
 head=re.sub(r'</head>',lambda m:'\n'+tags+'\n'+m.group(),head,flags=re.I)
 result=original[:match.start()]+head+original[match.end():]
 assert result.split('</head>',1)[1]==original.split('</head>',1)[1],rel
 check=Metadata();check.feed(head)
 assert all(check.meta[k]==v for k,v in updates.items()),rel
 with Image.open(ROOT/image_rel) as im:
  assert im.size==(1200,630) and im.format=='JPEG'
 path.write_text(result,encoding='utf-8')
 count+=1
print('Generated',count,'unique social preview cards.')
