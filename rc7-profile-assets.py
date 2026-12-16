from pathlib import Path
from PIL import Image,ImageOps
import hashlib,json
root=Path("assets/img/profile")
dest=Path("assets/img/profile-rc7")
dest.mkdir(exist_ok=True)
manifest={}
for src in sorted(root.glob("profile*.webp")):
    original=src.read_bytes()
    with Image.open(src) as im:
        image=ImageOps.exif_transpose(im).convert("RGBA" if "A" in im.getbands() else "RGB")
        variants=[]
        for size in (480,960):
            copy=image.copy()
            copy.thumbnail((size,size*2),Image.Resampling.LANCZOS)
            name=src.stem+"-"+str(copy.width)+"w-"+hashlib.sha256(original).hexdigest()[:12]+".webp"
            path=dest/name
            copy.save(path,"WEBP",quality=84,method=6)
            if path.stat().st_size>=len(original):
                path.unlink(missing_ok=True)
                continue
            if any(v["width"]==copy.width for v in variants):continue
            variants.append({"path":path.as_posix(),"width":copy.width,"height":copy.height,"bytes":path.stat().st_size})
        manifest[src.as_posix()]={"original_bytes":len(original),"width":image.width,"height":image.height,"variants":variants}
Path("profile-rc7-manifest.json").write_text(json.dumps(manifest,indent=2))
print(json.dumps(manifest))
