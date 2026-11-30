from pathlib import Path
import asyncio
import json
import math
import os
import random
import subprocess
import wave

import edge_tts
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter


ROOT = Path(r"C:\Users\User\shoppad_website")
APP = Path(r"C:\Users\User\pos_app")
OUT = ROOT / "video-output" / "ShopPad_Premium_Demo_Review"
FRAMES = OUT / "source" / "frames"
AUDIO = OUT / "source" / "audio"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H = 1920, 1080

NAVY = (20, 44, 78)
BLUE = (21, 93, 252)
BLUE_DARK = (15, 75, 214)
CYAN = (5, 134, 162)
ICE = (228, 241, 255)
WHITE = (255, 255, 255)
INK = (31, 55, 86)
MUTED = (99, 123, 150)
PALE = (245, 248, 252)
GREEN = (35, 157, 116)
GOLD = (232, 178, 77)

SEGOE = r"C:\Windows\Fonts\segoeui.ttf"
SEGOE_SB = r"C:\Windows\Fonts\segoeuib.ttf"
SEGOE_LIGHT = r"C:\Windows\Fonts\segoeuil.ttf"


segments = [
    ("opening", 10,
     "Your phone. Your store. Your POS. Meet ShopPad, a mobile point of sale designed for small retail businesses."),
    ("problem", 14,
     "Running a store takes focus. Traditional checkouts can mean expensive hardware, long setup times, manual stock records, and slow lines."),
    ("solution", 12,
     "ShopPad brings the counter into the palm of your hand. Your smartphone becomes a connected workspace for selling and managing your store."),
    ("accounts", 14,
     "Start with owner and cashier accounts. Owners can create the store, invite cashiers, and choose each cashier's product and stock permissions."),
    ("scan", 16,
     "At the counter, scan a barcode with the phone camera or a compatible reader. ShopPad searches the catalogue and adds the item to the live sale."),
    ("catalogue", 13,
     "Add products, set prices, organize categories, and track stock from the same mobile workspace. Search by name or barcode when you need it."),
    ("checkout", 15,
     "Review quantities and totals, apply discounts where needed, and complete the sale with a supported payment method. ShopPad uses three decimal Bahraini dinar pricing."),
    ("vat_receipt", 14,
     "Store settings determine the receipt format. When VAT is configured, eligible transactions can show VAT and a digital receipt is ready to review or share."),
    ("reports", 14,
     "Owners can explore sales reports, payment summaries, product performance, and sales history. The dashboard turns store activity into a clearer picture."),
    ("offline", 16,
     "Work can continue through connectivity interruptions. Cash sales can remain saved on the device, then synchronize when the connection is available."),
    ("retail", 20,
     "In a real store, the flow stays simple. Scan bottled water, fresh juice, milk, chips, biscuits, and chocolate. Review the cart, complete the sale, and keep stock in view."),
    ("bilingual", 14,
     "Move naturally between English and Arabic. ShopPad supports both languages, with the interface designed around everyday retail workflows."),
    ("closing", 10,
     "Affordable. Simple. Mobile. ShopPad. Your phone. Your store. Your POS."),
]


def font(size, bold=False, light=False):
    path = SEGOE_SB if bold else SEGOE_LIGHT if light else SEGOE
    return ImageFont.truetype(path, size)


def fit_text(draw, text, box_width, size, bold=False, light=False):
    f = font(size, bold, light)
    while f.size > 12:
        b = draw.textbbox((0, 0), text, font=f)
        if b[2] - b[0] <= box_width:
            return f
        f = font(f.size - 2, bold, light)
    return f


def draw_text(draw, xy, text, size=40, fill=INK, bold=False, light=False, anchor=None, spacing=8):
    f = fit_text(draw, text, W - xy[0] - 120, size, bold, light)
    draw.multiline_text(xy, text, font=f, fill=fill, spacing=spacing, anchor=anchor)


def rounded_text_card(base, xy, wh, title, subtitle="", accent=BLUE, dark=False):
    x, y = xy
    w, h = wh
    d = ImageDraw.Draw(base)
    fill = NAVY if dark else WHITE
    d.rounded_rectangle((x, y, x+w, y+h), radius=28, fill=fill)
    d.rounded_rectangle((x+28, y+28, x+38, y+38), radius=5, fill=accent)
    d.text((x+52, y+18), title, font=font(26, bold=True), fill=WHITE if dark else INK)
    if subtitle:
        d.text((x+52, y+64), subtitle, font=font(18), fill=(210, 225, 245) if dark else MUTED)


def add_brand_header(base, section, dark=False):
    d = ImageDraw.Draw(base)
    logo = Image.open(ROOT / "assets" / "shoppad-logo.png").convert("RGBA")
    logo.thumbnail((58, 58))
    base.alpha_composite(logo, (70, 55))
    d.text((145, 58), "ShopPad", font=font(34, bold=True), fill=WHITE if dark else NAVY)
    d.text((1800, 64), section.upper(), font=font(16, bold=True), fill=(195, 211, 231) if dark else MUTED)


def phone_frame(base, screenshot, x, y, pw=520, ph=920, angle=0):
    shot = Image.open(screenshot).convert("RGBA")
    shot.thumbnail((pw-28, ph-32))
    frame = Image.new("RGBA", (pw, ph), (255, 255, 255, 0))
    fd = ImageDraw.Draw(frame)
    fd.rounded_rectangle((0, 0, pw-1, ph-1), radius=54, fill=(250, 252, 255, 255), outline=(205, 216, 230, 255), width=4)
    fd.rounded_rectangle((14, 14, pw-15, ph-15), radius=44, fill=(20, 44, 78, 255))
    sw, sh = shot.size
    frame.alpha_composite(shot, ((pw-sw)//2, (ph-sh)//2))
    if angle:
        frame = frame.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    base.alpha_composite(frame, (x, y))


def create_product_image(name, kind, price, barcode, size=(360, 360)):
    im = Image.new("RGBA", size, (245, 248, 252, 255))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((15, 15, size[0]-15, size[1]-15), radius=38, fill=(255,255,255,255), outline=(225,233,242,255), width=3)
    cx = size[0]//2
    if kind == "water":
        d.rounded_rectangle((cx-70,80,cx+70,305), radius=34, fill=(155,205,232,255), outline=(91,151,190,255), width=5)
        d.rounded_rectangle((cx-45,48,cx+45,94), radius=12, fill=(45,65,82,255))
        d.rounded_rectangle((cx-55,160,cx+55,245), radius=12, fill=(255,255,255,220))
        d.text((cx,202),"PURE",anchor="mm",font=font(28,bold=True),fill=(35,85,125,255))
    elif kind == "juice":
        d.polygon([(cx-95,70),(cx+95,70),(cx+65,310),(cx-65,310)],fill=(255,165,68,255),outline=(194,111,38,255))
        d.rounded_rectangle((cx-72,120,cx+72,220),radius=18,fill=(255,244,220,255))
        d.text((cx,170),"SUNRISE",anchor="mm",font=font(28,bold=True),fill=(170,82,25,255))
    elif kind == "milk":
        d.polygon([(cx-100,85),(cx+100,85),(cx+78,300),(cx-78,300)],fill=(245,250,255,255),outline=(170,190,211,255))
        d.polygon([(cx-100,85),(cx-55,35),(cx+55,35),(cx+100,85)],fill=(220,235,246,255),outline=(170,190,211,255))
        d.rounded_rectangle((cx-72,145,cx+72,225),radius=14,fill=(90,155,205,255))
        d.text((cx,185),"FRESH",anchor="mm",font=font(25,bold=True),fill=WHITE)
    elif kind in ("chips","biscuits","chocolate"):
        colors={"chips":((232,181,48),(160,112,24),"CRUNCH"),"biscuits":((176,125,72),(104,67,43),"GOLDEN"),"chocolate":((91,55,48),(48,31,28),"COCOA")}
        c1,c2,label=colors[kind]
        d.rounded_rectangle((cx-110,70,cx+110,300),radius=28,fill=c1,outline=c2,width=5)
        d.rounded_rectangle((cx-82,125,cx+82,230),radius=16,fill=(255,247,229,235))
        d.text((cx,178),label,anchor="mm",font=font(25,bold=True),fill=c2)
    d.text((cx,330),f"{name}  •  BD {price}",anchor="mm",font=font(18,bold=True),fill=INK)
    d.text((cx,350),barcode,anchor="mm",font=font(11),fill=MUTED)
    return im


def base_frame(dark=False):
    im = Image.new("RGBA", (W,H), NAVY if dark else PALE)
    if not dark:
        d = ImageDraw.Draw(im)
        d.ellipse((1180,-260,2100,700),fill=(225,238,255,255))
        d.ellipse((-380,600,550,1300),fill=(232,246,248,255))
    return im


def save_scene(name, duration, renderer):
    im = renderer()
    path = FRAMES / f"{name}.png"
    im.save(path)
    scene = OUT / "source" / f"{name}.mp4"
    cmd = [
        FFMPEG, "-y", "-loop", "1", "-i", str(path), "-vf",
        f"zoompan=z='min(zoom+0.00025,1.055)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={duration*30}:s=1920x1080:fps=30",
        "-t", str(duration), "-an", "-r", "30", "-pix_fmt", "yuv420p",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", str(scene),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return scene


async def make_voice():
    AUDIO.mkdir(parents=True, exist_ok=True)
    for name, duration, text in segments:
        wav = AUDIO / f"{name}.wav"
        mp3 = AUDIO / f"{name}.mp3"
        communicate = edge_tts.Communicate(text, "en-US-AriaNeural", rate="+2%", volume="+2%", pitch="-2Hz")
        await communicate.save(str(mp3))
        subprocess.run([FFMPEG, "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(wav)],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def concat_audio():
    parts = []
    start = 0
    timings = []
    for name, duration, text in segments:
        wav = AUDIO / f"{name}.wav"
        padded = AUDIO / f"{name}-padded.wav"
        subprocess.run([
            FFMPEG, "-y", "-i", str(wav), "-af",
            f"apad=whole_dur={duration},atrim=0:{duration}",
            "-ar", "48000", "-ac", "1", str(padded)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        parts.append(padded)
        timings.append((start, start+duration, text))
        start += duration
    concat = AUDIO / "voice-list.txt"
    concat.write_text("\n".join(f"file '{p.as_posix()}'" for p in parts), encoding="utf-8")
    voice = AUDIO / "voiceover-full.wav"
    subprocess.run([FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(concat), "-c:a", "pcm_s16le", str(voice)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    (OUT / "source" / "scene-timing.json").write_text(json.dumps(timings, indent=2), encoding="utf-8")
    return voice, timings


def make_music(duration):
    sr = 48000
    t = np.arange(duration*sr, dtype=np.float32)/sr
    rng = np.random.default_rng(42)
    chords = [(110,164.81,220),(98,146.83,196),(123.47,185,246.94),(82.41,123.47,164.81)]
    y = np.zeros_like(t)
    sec_per = 4
    for i in range(math.ceil(duration/sec_per)):
        freqs = chords[(i//2)%len(chords)]
        seg = np.arange(min(sec_per*sr, len(t)-i*sec_per*sr), dtype=np.float32)/sr
        env = np.clip(seg*2,0,1)*np.exp(-seg*0.18)
        for f in freqs:
            y[i*sec_per*sr:i*sec_per*sr+len(seg)] += 0.018*np.sin(2*np.pi*f*seg)*env
    beat = 0.012*np.sin(2*np.pi*55*t)*((np.sin(2*np.pi*0.5*t)>0).astype(float))
    noise = rng.normal(0,0.002,len(t))
    y = np.clip((y+beat+noise)*0.7,-1,1)
    stereo = np.column_stack([y,y]).astype(np.float32)
    mp3 = AUDIO / "background-music.wav"
    with wave.open(str(mp3),"wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes((stereo*32767).astype(np.int16).tobytes())
    return mp3


def make_captions(timings):
    srt = OUT / "source" / "ShopPad-Premium-Demo-EN.srt"
    def stamp(v):
        h=int(v//3600); m=int(v%3600//60); s=int(v%60); ms=int(round((v-int(v))*1000))
        return f"{h:02}:{m:02}:{s:02},{ms:03}"
    lines=[]
    for i,(start,end,text) in enumerate(timings,1):
        words=text.split()
        chunks=[" ".join(words[j:j+9]) for j in range(0,len(words),9)]
        chunkdur=(end-start)/len(chunks)
        for k,c in enumerate(chunks):
            cs=start+k*chunkdur; ce=min(end,cs+chunkdur)
            lines += [str(i),f"{stamp(cs)} --> {stamp(ce)}",c,""]
    srt.write_text("\n".join(lines),encoding="utf-8")
    return srt


def render_opening():
    im = base_frame(dark=True)
    d = ImageDraw.Draw(im)
    logo = Image.open(ROOT/"assets"/"shoppad-logo.png").convert("RGBA")
    logo.thumbnail((210,210))
    im.alpha_composite(logo,(855,220))
    d.text((960,470),"ShopPad",anchor="ma",font=font(82,bold=True),fill=WHITE)
    d.text((960,570),"Your phone.  Your store.  Your POS.",anchor="ma",font=font(38),fill=(199,217,242))
    d.rounded_rectangle((790,690,1130,700),radius=5,fill=BLUE)
    d.text((960,760),"MOBILE POINT OF SALE",anchor="ma",font=font(20,bold=True),fill=(176,198,230))
    return im


def render_problem():
    im=base_frame()
    add_brand_header(im,"The everyday challenge")
    d=ImageDraw.Draw(im)
    d.text((110,180),"Small shops face big friction.",font=font(58,bold=True),fill=NAVY)
    cards=[
        ("01","EXPENSIVE HARDWARE","Dedicated equipment increases startup cost."),
        ("02","MANUAL INVENTORY","Stock records take time and can fall behind."),
        ("03","INEFFICIENT CHECKOUT","More steps mean slower customer lines."),
    ]
    for i,(num,title,body) in enumerate(cards):
        x=110+i*570
        d.rounded_rectangle((x,330,x+520,820),radius=32,fill=WHITE,outline=(220,230,242),width=3)
        d.text((x+38,365),num,font=font(18,bold=True),fill=BLUE)
        d.rounded_rectangle((x+38,430,x+482,470),radius=20,fill=(232,240,252))
        d.text((x+56,441),title,font=font(18,bold=True),fill=NAVY)
        lines=body.split(". ")[0]
        d.text((x+38,520),lines+".",font=font(27,bold=True),fill=INK)
        d.text((x+38,580),("Dedicated setup" if i==0 else "Counting and updates" if i==1 else "Search and review"),font=font(20),fill=MUTED)
    return im


def render_solution():
    im=base_frame(dark=True)
    add_brand_header(im,"The mobile solution",dark=True)
    d=ImageDraw.Draw(im)
    d.text((110,180),"One smartphone.",font=font(68,bold=True),fill=WHITE)
    d.text((110,260),"A connected store.",font=font(68,light=True),fill=(185,210,241))
    d.text((110,390),"SELL",font=font(22,bold=True),fill=(147,181,232))
    d.text((110,425),"Scan · review · pay",font=font(28,bold=True),fill=WHITE)
    d.text((110,525),"MANAGE",font=font(22,bold=True),fill=(147,181,232))
    d.text((110,560),"Products · stock · team",font=font(28,bold=True),fill=WHITE)
    d.text((110,660),"UNDERSTAND",font=font(22,bold=True),fill=(147,181,232))
    d.text((110,695),"Sales · receipts · reports",font=font(28,bold=True),fill=WHITE)
    phone_frame(im,ROOT/"assets"/"screens"/"scan.png",1280,105,520,920,-2)
    return im


def render_accounts():
    im=base_frame()
    add_brand_header(im,"Accounts and stores")
    d=ImageDraw.Draw(im)
    d.text((110,170),"The right access for every role.",font=font(52,bold=True),fill=NAVY)
    d.rounded_rectangle((110,290,820,820),radius=34,fill=WHITE,outline=(220,230,242),width=3)
    d.text((160,340),"OWNER",font=font(20,bold=True),fill=BLUE)
    d.text((160,390),"Store control",font=font(42,bold=True),fill=INK)
    for y,txt in [(500,"Create a store"),(575,"Invite and manage cashiers"),(650,"Control product and stock permissions")]:
        d.rounded_rectangle((160,y,178,y+18),radius=9,fill=BLUE)
        d.text((205,y-8),txt,font=font(25),fill=MUTED)
    d.rounded_rectangle((900,290,1810,820),radius=34,fill=NAVY)
    d.text((950,340),"CASHIER",font=font(20,bold=True),fill=(135,178,244))
    d.text((950,390),"Focused selling",font=font(42,bold=True),fill=WHITE)
    for y,txt in [(500,"Daily checkout"),(575,"Barcode scanning"),(650,"Permissions stay visible")]:
        d.ellipse((950,y,968,y+18),fill=CYAN)
        d.text((995,y-8),txt,font=font(25),fill=(215,228,242))
    return im


def render_scan():
    im=base_frame(dark=True)
    add_brand_header(im,"Barcode checkout",dark=True)
    phone_frame(im,ROOT/"assets"/"screens"/"scan.png",145,70,650,950,0)
    d=ImageDraw.Draw(im)
    d.text((930,220),"From scan to sale.",font=font(58,bold=True),fill=WHITE)
    steps=[("1","POINT","Use the phone camera"),("2","IDENTIFY","Match the catalogue"),("3","ADD","Review the live cart")]
    for i,(n,t,b) in enumerate(steps):
        y=360+i*170
        d.ellipse((930,y,998,y+68),fill=BLUE)
        d.text((964,y+34),n,anchor="mm",font=font(26,bold=True),fill=WHITE)
        d.text((1030,y-4),t,font=font(20,bold=True),fill=(157,190,235))
        d.text((1030,y+38),b,font=font(28,bold=True),fill=WHITE)
    return im


def render_catalogue():
    im=base_frame()
    add_brand_header(im,"Product management")
    d=ImageDraw.Draw(im)
    d.text((110,170),"Every product, clearly managed.",font=font(52,bold=True),fill=NAVY)
    phone_frame(im,ROOT/"assets"/"screens"/"products.png",180,270,560,760,0)
    d.rounded_rectangle((850,290,1810,830),radius=34,fill=WHITE,outline=(220,230,242),width=3)
    items=[("PRODUCT","Name and category"),("PRICE","Three-decimal BHD"),("BARCODE","Camera or reader"),("STOCK","Quantity and alerts")]
    for i,(title,body) in enumerate(items):
        x=900+(i%2)*430; y=350+(i//2)*220
        d.rounded_rectangle((x,y,x+390,y+170),radius=24,fill=(245,248,252))
        d.text((x+28,y+28),title,font=font(17,bold=True),fill=BLUE)
        d.text((x+28,y+74),body,font=font(26,bold=True),fill=INK)
    return im


def render_checkout():
    im=base_frame(dark=True)
    add_brand_header(im,"Checkout",dark=True)
    d=ImageDraw.Draw(im)
    d.text((110,180),"Smooth at the counter.",font=font(58,bold=True),fill=WHITE)
    d.rounded_rectangle((110,320,1170,760),radius=38,fill=(246,249,252))
    d.text((160,370),"CURRENT SALE",font=font(18,bold=True),fill=BLUE)
    products=[("Pure water","1 × BD 0.250"),("Fresh juice","2 × BD 0.850"),("Milk","1 × BD 0.650")]
    for i,(name,price) in enumerate(products):
        y=430+i*92
        d.rounded_rectangle((160,y,1120,y+72),radius=14,fill=WHITE)
        d.text((185,y+18),name,font=font(24,bold=True),fill=INK)
        d.text((1095,y+18),price,anchor="ra",font=font(24,bold=True),fill=NAVY)
    d.rounded_rectangle((1240,320,1810,760),radius=38,fill=WHITE)
    d.text((1290,370),"PAYMENT",font=font(18,bold=True),fill=MUTED)
    d.rounded_rectangle((1290,430,1760,510),radius=18,fill=(232,240,252))
    d.text((1320,470),"Cash",anchor="lm",font=font(26,bold=True),fill=NAVY)
    d.rounded_rectangle((1290,540,1760,620),radius=18,fill=(232,240,252))
    d.text((1320,580),"BenefitPay",anchor="lm",font=font(26,bold=True),fill=NAVY)
    d.text((1290,690),"TOTAL",font=font(16,bold=True),fill=MUTED)
    d.text((1760,690),"BD 2.600",anchor="ra",font=font(38,bold=True),fill=BLUE)
    return im


def render_vat_receipt():
    im=base_frame()
    add_brand_header(im,"VAT and digital receipts")
    d=ImageDraw.Draw(im)
    d.text((110,170),"Clear totals. A digital trail.",font=font(52,bold=True),fill=NAVY)
    d.rounded_rectangle((110,300,820,830),radius=34,fill=WHITE,outline=(220,230,242),width=3)
    d.text((160,350),"VAT CONFIGURATION",font=font(18,bold=True),fill=BLUE)
    d.text((160,410),"Receipt format",font=font(36,bold=True),fill=INK)
    d.text((160,470),"Configured from store settings",font=font(22),fill=MUTED)
    d.rounded_rectangle((160,540,770,610),radius=18,fill=(238,245,255))
    d.text((190,575),"VAT detail can appear in eligible receipts",anchor="lm",font=font(21,bold=True),fill=INK)
    d.rounded_rectangle((900,300,1810,830),radius=34,fill=NAVY)
    d.text((950,350),"DIGITAL RECEIPT",font=font(18,bold=True),fill=(153,187,232))
    d.text((950,420),"SHOPPAD RECEIPT",font=font(26,bold=True),fill=WHITE)
    d.text((950,500),"Items reviewed",font=font(22),fill=(213,225,240))
    d.text((950,550),"Discount reflected",font=font(22),fill=(213,225,240))
    d.text((950,600),"Payment recorded",font=font(22),fill=(213,225,240))
    d.rounded_rectangle((950,690,1760,770),radius=18,fill=BLUE)
    d.text((1355,730),"Review or share",anchor="mm",font=font(24,bold=True),fill=WHITE)
    return im


def render_reports():
    im=base_frame(dark=True)
    add_brand_header(im,"Sales reports",dark=True)
    d=ImageDraw.Draw(im)
    d.text((110,170),"Know the shape of the day.",font=font(54,bold=True),fill=WHITE)
    d.rounded_rectangle((110,300,1810,840),radius=38,fill=(246,249,252))
    d.text((160,350),"OWNER DASHBOARD",font=font(17,bold=True),fill=BLUE)
    cards=[("SALES","Today / week / month"),("PAYMENTS","Cash and BenefitPay"),("PRODUCTS","Sales history"),("STOCK","Performance view")]
    for i,(title,body) in enumerate(cards):
        x=160+i*410
        d.rounded_rectangle((x,420,x+380,650),radius=24,fill=WHITE,outline=(220,230,242),width=3)
        d.text((x+28,450),title,font=font(16,bold=True),fill=MUTED)
        d.text((x+28,500),body,font=font(25,bold=True),fill=INK)
        bars=[65,95,78,125,105]
        for j,bh in enumerate(bars):
            d.rounded_rectangle((x+28+j*52,610-bh,x+64+j*52,610),radius=8,fill=BLUE if j==3 else (166,195,246))
    d.text((160,720),"Dashboard data comes from the store's own sales and product records.",font=font(21),fill=MUTED)
    return im


def render_offline():
    im=base_frame()
    add_brand_header(im,"Offline and sync")
    d=ImageDraw.Draw(im)
    d.text((110,170),"The sale stays in motion.",font=font(54,bold=True),fill=NAVY)
    d.rounded_rectangle((110,330,820,820),radius=34,fill=NAVY)
    d.ellipse((160,390,250,480),fill=(54,70,95))
    d.text((205,435),"OFF",anchor="mm",font=font(20,bold=True),fill=WHITE)
    d.text((290,395),"WITHOUT CONNECTION",font=font(17,bold=True),fill=(157,190,235))
    d.text((290,445),"Cash sale remains saved",font=font(25,bold=True),fill=WHITE)
    d.text((290,490),"on this device",font=font(25),fill=(213,225,240))
    d.rounded_rectangle((900,330,1810,820),radius=34,fill=WHITE,outline=(220,230,242),width=3)
    d.ellipse((950,390,1040,480),fill=(226,244,238))
    d.text((995,435),"ON",anchor="mm",font=font(20,bold=True),fill=GREEN)
    d.text((1080,395),"WHEN ONLINE",font=font(17,bold=True),fill=GREEN)
    d.text((1080,445),"Pending sales synchronize",font=font(25,bold=True),fill=INK)
    d.text((1080,490),"as connectivity returns",font=font(25),fill=MUTED)
    d.rounded_rectangle((950,575,1760,615),radius=20,fill=(230,237,246))
    d.rounded_rectangle((950,575,1510,615),radius=20,fill=BLUE)
    d.text((950,660),"Synchronization status stays visible.",font=font(21),fill=MUTED)
    return im


def render_retail():
    im=base_frame(dark=True)
    d=ImageDraw.Draw(im)
    d.text((80,55),"SHOPPAD  /  REALISTIC RETAIL DEMO",font=font(16,bold=True),fill=(180,202,232))
    d.rounded_rectangle((70,120,1850,920),radius=38,fill=(18,34,58))
    products=[
        ("Pure Water","0.250","water"),
        ("Sunrise Juice","0.850","juice"),
        ("Fresh Milk","0.650","milk"),
        ("Crunchy Chips","0.500","chips"),
        ("Golden Biscuits","0.750","biscuits"),
        ("Cocoa Chocolate","0.400","chocolate"),
    ]
    barcodes=["628100100001","628100100002","628100100003","628100100004","628100100005","628100100006"]
    for i,(name,price,kind) in enumerate(products):
        x=95+(i%3)*585; y=145+(i//3)*375
        card=Image.new("RGBA",(540,320),(255,255,255,255))
        cd=ImageDraw.Draw(card)
        cd.rounded_rectangle((0,0,539,319),radius=28,fill=(248,250,253,255),outline=(224,232,242,255),width=3)
        pic=create_product_image(name,kind,float(price),barcodes[i],(300,300)).convert("RGBA")
        card.alpha_composite(pic,(15,10))
        cd=ImageDraw.Draw(card)
        cd.text((330,80),name,font=font(23,bold=True),fill=NAVY)
        cd.text((330,125),"BD "+price,font=font(28,bold=True),fill=BLUE)
        cd.text((330,170),"Stock  18",font=font(20),fill=MUTED)
        cd.rounded_rectangle((330,220,500,270),radius=16,fill=(232,240,252))
        cd.text((415,245),"Scan",anchor="mm",font=font(18,bold=True),fill=BLUE)
        im.alpha_composite(card,(x,y))
    d.text((960,990),"Scan  •  Review  •  Pay  •  Receive",anchor="ma",font=font(26,bold=True),fill=WHITE)
    return im


def render_bilingual():
    im=base_frame()
    add_brand_header(im,"English and Arabic")
    d=ImageDraw.Draw(im)
    d.text((110,170),"Built for the way you work.",font=font(54,bold=True),fill=NAVY)
    d.rounded_rectangle((110,320,900,800),radius=34,fill=WHITE,outline=(220,230,242),width=3)
    d.text((160,370),"ENGLISH",font=font(18,bold=True),fill=BLUE)
    d.text((160,430),"Your phone.",font=font(46,bold=True),fill=INK)
    d.text((160,500),"Your store.",font=font(46,bold=True),fill=INK)
    d.text((160,570),"Your POS.",font=font(46,bold=True),fill=INK)
    d.rounded_rectangle((1010,320,1810,800),radius=34,fill=NAVY)
    d.text((1760,370),"العربية",anchor="ra",font=font(22,bold=True),fill=(157,190,235))
    d.text((1760,440),"هاتفك.",anchor="ra",font=font(46,bold=True),fill=WHITE)
    d.text((1760,510),"متجرك.",anchor="ra",font=font(46,bold=True),fill=WHITE)
    d.text((1760,580),"نقاط بيعك.",anchor="ra",font=font(46,bold=True),fill=WHITE)
    d.text((960,870),"One app. Two languages. One clearer workflow.",anchor="ma",font=font(24,bold=True),fill=MUTED)
    return im


def render_closing():
    im=base_frame(dark=True)
    d=ImageDraw.Draw(im)
    logo=Image.open(ROOT/"assets"/"shoppad-logo.png").convert("RGBA")
    logo.thumbnail((180,180))
    im.alpha_composite(logo,(870,170))
    d.text((960,390),"ShopPad",anchor="ma",font=font(76,bold=True),fill=WHITE)
    d.text((960,520),"Affordable. Simple. Mobile.",anchor="ma",font=font(38),fill=(197,216,241))
    d.text((960,650),"Your phone.  Your store.  Your POS.",anchor="ma",font=font(34,bold=True),fill=WHITE)
    d.rounded_rectangle((690,760,1230,774),radius=7,fill=BLUE)
    d.text((960,845),"SHOPPAD",anchor="ma",font=font(18,bold=True),fill=(155,184,223))
    return im


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/"source").mkdir(parents=True,exist_ok=True)
    FRAMES.mkdir(parents=True,exist_ok=True)
    AUDIO.mkdir(parents=True,exist_ok=True)
    asyncio.run(make_voice())
    voice,timings=concat_audio()

    renderers={
        "opening":render_opening,"problem":render_problem,"solution":render_solution,
        "accounts":render_accounts,"scan":render_scan,"catalogue":render_catalogue,
        "checkout":render_checkout,"vat_receipt":render_vat_receipt,"reports":render_reports,
        "offline":render_offline,"retail":render_retail,"bilingual":render_bilingual,"closing":render_closing,
    }
    scenes=[]
    for name,duration,_ in segments:
        scenes.append(save_scene(name,duration,renderers[name]))
    srt=make_captions(timings)

    # Concatenate scenes with smooth dissolves.
    concat=OUT/"source"/"visual-list.txt"
    concat.write_text("\n".join(f"file '{p.as_posix()}'" for p in scenes),encoding="utf-8")
    visual=OUT/"source"/"ShopPad-Premium-Visuals.mp4"
    subprocess.run([FFMPEG,"-y","-f","concat","-safe","0","-i",str(concat),
                    "-vf","fps=30,format=yuv420p","-c:v","libx264","-preset","medium","-crf","18",
                    str(visual)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

    total=sum(d for _,d,_ in segments)
    music=make_music(total)
    mixed=AUDIO/"mix.wav"
    subprocess.run([
        FFMPEG,"-y","-i",str(voice),"-i",str(music),
        "-filter_complex","[1:a]volume=0.22,afade=t=in:d=2,afade=t=out:st=%d:d=3[m];[0:a]loudnorm=I=-16:LRA=7:TP=-1.5[v];[v][m]amix=inputs=2:duration=longest:dropout_transition=2[a]"
        % (total-3),
        "-map","[a]","-c:a","pcm_s16le",str(mixed)
    ],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

    final_mp4=OUT/"ShopPad-Premium-Demo-1080p.mp4"
    ass=OUT/"source"/"ShopPad-Captions.ass"
    # Generate ASS captions with a clean, readable lower-third style.
    def ass_time(v):
        h=int(v//3600); m=int(v%3600//60); s=int(v%60); cs=int(round((v-int(v))*100))
        return f"{h}:{m:02}:{s:02}.{cs:02}"
    ass_lines=[
        "[Script Info]","Title=ShopPad Premium Demo","ScriptType=v4.00+","WrapStyle=0","ScaledBorderAndShadow=yes","YCbCr Matrix=TV.709","",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: ShopPad,Segoe UI,38,&H00FFFFFF,&H000000FF,&H00142C4E,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,100,100,55,1","",
        "[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for i,(start,end,text) in enumerate(timings):
        words=text.split(); chunks=[" ".join(words[j:j+9]) for j in range(0,len(words),9)]
        chunkdur=(end-start)/len(chunks)
        for k,c in enumerate(chunks):
            cs=start+k*chunkdur; ce=min(end,cs+chunkdur)
            ass_lines.append(f"Dialogue: 0,{ass_time(cs)},{ass_time(ce)},ShopPad,,0,0,0,,{c}")
    ass.write_text("\n".join(ass_lines),encoding="utf-8")

    subprocess.run([
        FFMPEG,"-y","-i",str(visual),"-i",str(mixed),
        "-vf",f"ass={ass.as_posix().replace(':','\\\\:')}",
        "-map","0:v:0","-map","1:a:0","-t",str(total),
        "-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p",
        "-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",
        str(final_mp4)
    ],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

    (OUT/"EDITABLE_SOURCE.txt").write_text(
        "ShopPad premium demo editable source\n\n"
        f"Script and scene renderers: {ROOT/'build_shopPad_premium_demo.py'}\n"
        f"Voice-over WAV: {AUDIO/'voiceover-full.wav'}\n"
        f"Mixed audio WAV: {AUDIO/'mix.wav'}\n"
        f"Visual sequence: {OUT/'source'/'ShopPad-Premium-Visuals.mp4'}\n"
        f"Captions: {srt}\n"
        f"ASS captions: {ass}\n"
        f"Original product mockups: generated in the build script\n"
        f"Real application screenshots: {ROOT/'assets'/'screens'}\n",
        encoding="utf-8")
    print(json.dumps({"video":str(final_mp4),"duration":total,"captions":str(srt)},indent=2))


if __name__=="__main__":
    main()

