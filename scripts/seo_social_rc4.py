"""Generate dedicated social images without modifying source product photography."""
from pathlib import Path
from hashlib import sha256
from PIL import Image, ImageOps, ImageDraw, ImageFont

SIZE=(1200,630)
def card_image(source,output,title,brand,brand_color="#b91c1c"):
    source,output=Path(source),Path(output)
    with Image.open(source) as raw:
        pic=ImageOps.exif_transpose(raw).convert("RGBA")
        pic.thumbnail((540,550),Image.Resampling.LANCZOS)
    canvas=Image.new("RGB",SIZE,"#f5f6f8")
    draw=ImageDraw.Draw(canvas)
    draw.rounded_rectangle((28,28,610,602),radius=24,fill="white")
    canvas.paste(pic,(319-pic.width//2,315-pic.height//2),pic)
    draw.rectangle((655,76,735,82),fill=brand_color)
    def font(size,bold=False):
        try: return ImageFont.truetype("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf",size)
        except OSError: return ImageFont.load_default(size=size)
    def fit_lines(text,f,width,limit):
        text=" ".join(str(text).split())
        lines=[];current=""
        # Break long tokens, not just spaces, so the card never overflows.
        for word in text.split():
            trial=(current+" "+word).strip()
            if draw.textlength(trial,font=f)<=width:
                current=trial
            else:
                if current: lines.append(current)
                current=""
                for char in word:
                    if draw.textlength(current+char,font=f)>width:
                        lines.append(current);current=""
                    current+=char
        if current:lines.append(current)
        if len(lines)>limit:
            lines=lines[:limit]
            while lines[-1] and draw.textlength(lines[-1]+"…",font=f)>width:lines[-1]=lines[-1][:-1]
            lines[-1]+="…"
        return lines
    title_font=font(42,True)
    for i,line in enumerate(fit_lines(title,title_font,495,6)):
        draw.text((655,150+i*55),line,font=title_font,fill="#172033")
    brand_font=font(24,True)
    for i,line in enumerate(fit_lines(brand,brand_font,495,2)):
        draw.text((655,510+i*31),line,font=brand_font,fill=brand_color)
    output.parent.mkdir(parents=True,exist_ok=True)
    canvas.save(output,"JPEG",quality=83,optimize=True,progressive=True)
    return output
def social_path(page_path):
    return "assets/social/rc4-"+sha256(str(page_path).encode()).hexdigest()[:20]+".jpg"
