import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.patches import Rectangle

plt.rcParams["font.family"] = "Noto Sans CJK KR"

S = ['2-1', '2-2', '3-1', '3-2', '4-1', '4-2']
IDX = {s: i for i, s in enumerate(S)}
G = [
    ("수학·과학(체육 포함)", "#257de0", "o", [
        ("수학", ['2-2', '3-2', '4-1', '4-2'], [], "모의수업 계획·실행·성찰 매 학기 반복", "교생실습 전후 과목 운영"),
        ("물리", ['3-2'], ['4-1'], "자체 개발 교재로 마이크로티칭", "과학관·체험관 교안 활동"),
        ("생물", ['3-2'], [], "수업 설계 후 시연(시간 부족)", None),
        ("지구과학", ['3-1', '3-2', '4-2'], [], "조별 → 개별 마이크로티칭 확대", "교생실습 중 학습평가 자료 수집"),
        ("체육", ['3-1'], [], "지도안 작성 후 마이크로티칭", "학교 현장 이야기로 수업 비평"),
    ]),
    ("사회과학", "#f47230", "s", [
        ("일반사회", ['2-2', '4-1'], [], "실연 영상 과제, 실습 직전 실연", None),
        ("역사", ['3-2'], [], "전원 실연·참관, 수업 분석·비평", "졸업생 교사 탐방, 현직교사 피드백"),
        ("지리", ['2-1', '4-2'], [], "기말 실연(조별 보완), 자료 제작 후 실연", None),
        ("윤리", ['2-1', '2-2', '3-2', '4-2'], [], "마이크로티칭 → 전체 수업 시연 확대", None),
    ]),
    ("교육·특수·유아·국어·영어", "#00a888", "D", [
        ("국어", ['2-1', '2-2', '3-2', '4-1'], [], "단원 골라 개별 시연, 4학년 시연 중심", None),
        ("영어", ['3-1', '3-2', '3-2'], [], "시연 2회, 녹화·전사 분석, 자기평가", "현직교사 피드백·멘토링"),
        ("특수", ['2-2', '3-1', '3-2'], [], "실연 과제, 설계·시연, 모의수업", None),
        ("유아", ['2-2'], [], "실제 수업 분석·평가(시연 대신)", "참관 → 봉사·보육실습 → 교육실습"),
        ("교육학", ['4-1'], [], "지도안 작성·발표", None),
    ]),
]

rows = []
for gi, g in enumerate(G):
    rows.append(("head", gi, None))
    for d in g[3]:
        rows.append(("dept", gi, d))
N = len(rows)

X_CNT, X_WAY, X_FLD = 6.5, 7.7, 12.6
fig, ax = plt.subplots(figsize=(17, 8.6))
ax.set_xlim(-1.9, 17.4)
ax.set_ylim(-0.7, N + 0.9)
ax.axis("off")

ytop = N + 0.15
for i, s in enumerate(S):
    ax.text(i, ytop, s, ha="center", va="bottom", fontsize=10, color="#444")
ax.text(2.5, ytop + 0.55, "시연 학기", ha="center", va="bottom", fontsize=11.5, fontweight="bold")
ax.text(X_CNT, ytop + 0.55, "과목 수", ha="center", va="bottom", fontsize=11.5, fontweight="bold")
ax.text(X_WAY, ytop + 0.55, "시연 방식·피드백", ha="left", va="bottom", fontsize=11.5, fontweight="bold")
ax.text(X_FLD, ytop + 0.55, "현장 연계", ha="left", va="bottom", fontsize=11.5, fontweight="bold")
ax.plot([-1.9, 17.4], [N - 0.45, N - 0.45], color="#888", lw=0.9)
for i in range(len(S)):
    ax.plot([i, i], [-0.5, N - 0.45], color="#ececec", lw=0.8, zorder=0)

for r, (kind, gi, d) in enumerate(rows):
    y = N - 1 - r
    gn, c, m, ds = G[gi]
    if kind == "head":
        ax.add_patch(Rectangle((-1.9, y - 0.5), 19.3, 1.0, color="#f1efe8", zorder=0, lw=0))
        firsts = [IDX[x[1][0]] if x[1] else None for x in ds]
        mean_first = sum(firsts) / len(firsts)
        ax.text(-1.8, y, gn, ha="left", va="center", fontsize=11, fontweight="bold", color=c)
        ax.scatter(mean_first, y, s=85, marker=m, facecolors="none", edgecolors=c, linewidths=1.8, zorder=3)
        ax.text(mean_first + 0.18, y, "첫 시연 평균", va="center", fontsize=8.5, color="#555")
        nf = sum(1 for x in ds if x[4])
        ax.text(X_FLD, y, f"{len(ds)}개 학과 중 {nf}개", va="center", fontsize=10, color="#333", fontweight="bold")
        tot = sum(len(x[1]) + len(x[2]) for x in ds)
        ax.text(X_CNT, y, f"평균 {tot/len(ds):.1f}", ha="center", va="center", fontsize=9.5, color="#333", fontweight="bold")
        continue
    name, sem, kyo, way, fld = d
    ax.text(-0.75, y, name, ha="right", va="center", fontsize=10.5)
    allx = [IDX[x] for x in sem + kyo]
    ax.plot([min(allx), max(allx)], [y, y], color=c, lw=2.2, alpha=0.35, solid_capstyle="round", zorder=1)
    seen = {}
    for x in sem:
        seen[x] = seen.get(x, 0) + 1
    for x, k in seen.items():
        ax.scatter(IDX[x], y, s=80, marker=m, color=c, zorder=3)
        if k > 1:
            ax.text(IDX[x] + 0.17, y + 0.08, f"×{k}", fontsize=8.5, color=c, va="center")
    for x in kyo:
        ax.scatter(IDX[x], y, s=80, marker=m, facecolors="white", edgecolors=c, linewidths=1.5, zorder=3)
    n = len(sem) + len(kyo)
    ax.add_patch(Rectangle((X_CNT - 0.5, y - 0.22), n * 0.25, 0.44, color=c, alpha=0.8, lw=0))
    ax.text(X_CNT - 0.5 + n * 0.25 + 0.08, y, str(n), va="center", fontsize=9.5, color="#333")
    ax.text(X_WAY, y, way, va="center", fontsize=9.8, color="#222")
    if fld:
        ax.text(X_FLD, y, "● " + fld, va="center", fontsize=9.8, color="#222")
    else:
        ax.text(X_FLD, y, "– 없음", va="center", fontsize=9.8, color="#aaa")

handles = [Line2D([], [], marker=m, color=c, linestyle="", markersize=9, label=gn) for gn, c, m, _ in G]
handles += [
    Line2D([], [], marker="o", markerfacecolor="white", markeredgecolor="#666", linestyle="", markersize=9, label="교직 과목 시연 / 회색 띠의 빈 기호는 계열 첫 시연 평균"),
    Line2D([], [], color="#999", lw=2.2, alpha=0.5, label="첫 시연 ~ 마지막 시연 기간"),
]
fig.legend(handles=handles, loc="upper center", ncol=5, frameon=False, fontsize=9.8, bbox_to_anchor=(0.5, 0.995))
fig.text(0.012, 0.012, "주. <표 2>를 계열별로 재구성. 화학교육과는 <표 2>에 자료 없음. 영어 3-2는 2과목(×2). 과목 수는 교직 과목 포함.",
         fontsize=9, color="#555")
fig.subplots_adjust(left=0.01, right=0.99, top=0.93, bottom=0.04)
fig.savefig("수업시연_운영특징_계열비교.png", dpi=200)
