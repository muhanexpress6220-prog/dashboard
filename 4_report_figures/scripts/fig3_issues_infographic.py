import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle, FancyArrowPatch

plt.rcParams["font.family"] = "Noto Sans CJK KR"

T = {
    "시간": ("#e8622a", "#fdeee6", "늦은 입문 · 시연 공백 · 실습 결손"),
    "사람": ("#6a4ce2", "#efebfc", "교과교육 인력 부족 · 참여의 개인 의존"),
    "연결": ("#00a888", "#e2f6f1", "과목 · 현장 · 사범대학 · 본부 사이 연결 약함"),
    "외부 제도": ("#6b6b6b", "#efefef", "기관평가 · 임용시험 기준과의 불일치"),
}
D = [
    ("교육과정", [
        ("배치 시기", "시간", "첫 교과교육 1-1 ~ 3-1로 편차,\n자연계는 내용학이 먼저 배치"),
        ("내용 편차", "연결", "같은 과목명도 교수·학과별로\n내용과 운영이 크게 다름"),
        ("시연 공백", "시간", "지도안·개별 시연 경험 없이\n교육실습에 나가는 사례"),
        ("실습 기간 학사 운영", "시간", "실습 4주 결손을 교수마다\n따로 보강해 부담 큼"),
    ]),
    ("교육실습", [
        ("교육실습 시기", "시간", "3-2 이동 제안 vs 현장 수용 곤란,\n결론 못 냄"),
        ("현장 코디네이터", "연결", "교수 현장 방문 한계, 석·박사과정\n현직교사 활용은 미제도화"),
        ("교육봉사·파견교사", "연결", "단순 업무 위주, 파견교사\n역할·배정 기준 없음"),
    ]),
    ("비교과", [
        ("참여 저조", "연결", "시연 대회 지원 1명, 상금에도\n참여 감소, 멘토링 일회성"),
        ("예산 제약", "연결", "PBL 예산 참관 사용 불가·3명 한도,\n예산 확정 늦음"),
    ]),
    ("운영 기반", [
        ("인력 편중", "사람", "교과교육 교수 1인이 학부·대학원\n수업과 논문 지도 대부분 담당"),
        ("강사 수급", "사람", "지역 강사 부족, 1.5시간×주 2회\n시간표로 출강 요청 어려움"),
        ("교육대학원", "사람", "'○○지도법'을 내용학 교수가\n내용학 위주로 강의"),
        ("기관평가", "외부 제도", "개별 시연 영상 최소 3명 요구,\n조별 실연은 감점"),
        ("임용시험", "외부 제도", "1차 교과교육+교육학 46점,\n2차 수업 실연 비중 큼"),
    ]),
]

fig = plt.figure(figsize=(16, 10.4))
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, 160); ax.set_ylim(0, 104); ax.axis("off")

ax.text(4, 99.5, "교과교육 운영의 공통 한계", fontsize=22, fontweight="bold", va="center", color="#1a1a1a")
ax.text(4, 95.2, "4개 영역 14개 쟁점을 시간 · 사람 · 연결의 세 가지 문제로 묶어 보기", fontsize=12.5, va="center", color="#555")

counts = {k: 0 for k in T}
for _, items in D:
    for _, t, _ in items:
        counts[t] += 1

bx, bw, gap = 4, 36.5, 1.8
for i, (k, (c, bg, desc)) in enumerate(T.items()):
    x = bx + i * (bw + gap)
    ax.add_patch(FancyBboxPatch((x, 81), bw, 10.5, boxstyle="round,pad=0,rounding_size=1.2", fc=bg, ec="none"))
    ax.text(x + 2.2, 88.3, k, fontsize=15, fontweight="bold", color=c, va="center")
    ax.text(x + bw - 2.2, 88.3, f"{counts[k]}개 쟁점", fontsize=12, color=c, va="center", ha="right", fontweight="bold")
    ax.text(x + 2.2, 83.8, desc, fontsize=10.2, color="#333", va="center")

cx0, cw, cg = 4, 36.5, 1.8
top = 77
ch, cgap = 11.2, 1.4
for j, (dom, items) in enumerate(D):
    x = cx0 + j * (cw + cg)
    ax.add_patch(Rectangle((x, top - 1.2), cw, 4.2, fc="#2c2c2a", ec="none"))
    ax.text(x + cw / 2, top + 0.9, f"{dom}  ·  {len(items)}", fontsize=12.5, color="white", ha="center", va="center", fontweight="bold")
    for k, (name, t, body) in enumerate(items):
        c, bg, _ = T[t]
        y = top - 2.6 - (k + 1) * ch - k * cgap + ch
        y0 = y - ch
        ax.add_patch(Rectangle((x, y0), cw, ch, fc="white", ec="#dcdcdc", lw=0.8))
        ax.add_patch(Rectangle((x, y0), 1.1, ch, fc=c, ec="none"))
        ax.text(x + 2.6, y - 2.4, name, fontsize=11.8, fontweight="bold", color="#1a1a1a", va="center")
        tw = len(t) * 1.55 + 2.2
        ax.add_patch(FancyBboxPatch((x + cw - tw - 1.4, y - 3.6), tw, 2.5, boxstyle="round,pad=0,rounding_size=1.1", fc=bg, ec="none"))
        ax.text(x + cw - 1.4 - tw / 2, y - 2.35, t, fontsize=9.2, color=c, ha="center", va="center", fontweight="bold")
        ax.text(x + 2.6, y0 + 3.6, body, fontsize=9.9, color="#444", va="center", linespacing=1.45)

ax.add_patch(FancyBboxPatch((4, 2.6), 151.5, 8.6, boxstyle="round,pad=0,rounding_size=1.2", fc="#f4f3ee", ec="none"))
ax.text(7, 6.9, "학과의 요구", fontsize=12.5, fontweight="bold", color="#1a1a1a", va="center")
ax.text(26, 6.9, "하나의 표준안 일괄 적용", fontsize=12, color="#999", va="center")
ax.plot([26, 46.2], [6.9, 6.9], color="#999", lw=1.2)
ax.add_patch(FancyArrowPatch((49, 6.9), (58, 6.9), arrowstyle="-|>", mutation_scale=16, color="#555", lw=1.4))
ax.text(61, 6.9, "공통으로 지킬 최소 기준", fontsize=12.5, fontweight="bold", color="#1a1a1a", va="center")
ax.text(87.5, 6.9, "+", fontsize=15, color="#555", va="center", ha="center")
ax.text(91, 6.9, "이를 뒷받침할 사범대학 차원의 지원", fontsize=12.5, fontweight="bold", color="#1a1a1a", va="center")

ax.text(4, 0.9, "주. <표 3>과 본문 해석(시간·사람·연결)을 바탕으로 재구성. 쟁점별 문제 유형 분류와 '외부 제도'는 작성자가 덧붙인 구분임.", fontsize=9, color="#777", va="center")
fig.savefig("표3_공통한계_인포그래픽_초안.png", dpi=200)
