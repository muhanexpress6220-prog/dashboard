"""두 대시보드의 QR 이미지를 다시 만드는 스크립트.
사용: pip install qrcode pillow && python3 make_qr.py
URL이 바뀌면 ITEMS의 주소만 고치면 된다. 한글 글꼴(Noto Sans CJK 등) 경로를 FONT에 맞춘다."""
import qrcode
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
ITEMS = [
    ("QR_교과교육_운영현황_대시보드.png", "https://claude.ai/artifact/1H5k2gYh1k3UjDQ2n1FRbS",
     "교과교육 운영 현황 대시보드", "보고서 표 1~3 한눈에 보기"),
    ("QR_교과교육_공통한계_소통보드.png", "https://claude.ai/artifact/FFTrjpmp4ihmmLaqxe5JY6",
     "교과교육 공통 한계 소통 보드", "쟁점별 학과 상황·해결 제안 남기기"),
]
font, small = ImageFont.truetype(FONT, 40), ImageFont.truetype(FONT, 26)
imgs = []
for fn, url, title, sub in ITEMS:
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=14, border=3)
    q.add_data(url); q.make(fit=True)
    qi = q.make_image(fill_color="black", back_color="white").convert("RGB")
    W, H = max(qi.width, 760), qi.height + 170
    c = Image.new("RGB", (W, H), "white"); c.paste(qi, ((W - qi.width) // 2, 10))
    d = ImageDraw.Draw(c)
    d.text((W / 2, qi.height + 40), title, font=font, fill="#111", anchor="mm")
    d.text((W / 2, qi.height + 95), sub, font=small, fill="#555", anchor="mm")
    c.save(fn); imgs.append(c)
sheet = Image.new("RGB", (sum(i.width for i in imgs) + 60, max(i.height for i in imgs) + 40), "white")
x = 20
for i in imgs:
    sheet.paste(i, (x, 20)); x += i.width + 20
sheet.save("QR_대시보드_2종_안내.png")
