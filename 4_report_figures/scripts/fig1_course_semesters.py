import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D

plt.rcParams["font.family"] = "Noto Sans CJK KR"
plt.rcParams["axes.unicode_minus"] = False

S = ['1-1', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2']
G = [
    ("수학·과학(체육 포함)", "#257de0", "o", ['수학', '물리', '화학', '생물', '지구과학', '체육']),
    ("사회과학", "#f47230", "s", ['일반사회', '역사', '지리', '윤리']),
    ("교육·특수·유아·국어·영어", "#00a888", "D", ['교육학', '특수', '유아', '국어', '영어']),
]
D = {
    '교과교육론': {'수학': 2, '물리': 4, '화학': 4, '생물': 4, '지구과학': 4, '체육': 3, '일반사회': 2, '역사': 4, '지리': 2, '윤리': 5, '교육학': 4, '특수': 3, '유아': 3, '국어': 4, '영어': 2},
    '논리및논술': {'수학': 7, '물리': 7, '화학': 4, '생물': 5, '지구과학': 7, '체육': 5, '일반사회': 6, '역사': 2, '지리': 3, '윤리': 6, '교육학': 5, '특수': 4, '국어': 1, '영어': 3},
    '교재연구및지도법': {'수학': 5, '물리': 5, '화학': 5, '생물': 4, '지구과학': 5, '체육': 4, '일반사회': 3, '역사': 5, '지리': 4, '윤리': 3, '교육학': 6, '특수': 5, '유아': 4, '국어': 6, '영어': 6},
    '평가': {'화학': 7, '지구과학': 6, '역사': 6, '지리': 5, '윤리': 7, '유아': 6, '영어': 5},
}

# y layout: group header (mean) row + dept rows, top to bottom
rows = []
for gi, (gn, c, m, ds) in enumerate(G):
    rows.append(("mean", gi, "평균"))
    for d in ds:
        rows.append(("dept", gi, d))
N = len(rows)
ypos = {i: N - 1 - i for i in range(N)}

fig, axes = plt.subplots(1, 4, figsize=(15, 6.6), sharey=True)
for ax, (sub, data) in zip(axes, D.items()):
    for i, (kind, gi, lab) in enumerate(rows):
        gn, c, m, ds = G[gi]
        y = ypos[i]
        if kind == "mean":
            v = [data[d] for d in ds if d in data]
            if v:
                mv = sum(v) / len(v)
                ax.scatter(mv, y, s=70, marker=m, facecolors="none", edgecolors=c, linewidths=1.6, zorder=3)
                ax.text(mv + 0.25, y, str(__import__("decimal").Decimal(str(mv)).quantize(__import__("decimal").Decimal("0.1"), rounding="ROUND_HALF_UP")), va="center", fontsize=8.5, color="#444")
            ax.axhspan(y - 0.5, y + 0.5, color="#f1efe8", zorder=0)
        else:
            if lab in data:
                ax.scatter(data[lab], y, s=55, marker=m, color=c, zorder=3)
    ax.set_xlim(0.5, 7.5)
    ax.set_xticks(range(1, 8))
    ax.set_xticklabels(S, fontsize=9)
    ax.set_title(sub, fontsize=12.5, pad=8)
    ax.grid(axis="x", color="#e7e7e7", linewidth=0.8)
    for b in [ypos[i] + 0.5 for i, r in enumerate(rows) if r[0] == "mean" and i > 0]:
        ax.axhline(b, color="#c2c2c2", linewidth=0.8)
    for sp in ["top", "right"]:
        ax.spines[sp].set_visible(False)
    ax.tick_params(axis="y", length=0)

axes[0].set_yticks([ypos[i] for i in range(N)])
axes[0].set_yticklabels([r[2] for r in rows], fontsize=9.5)
for t, r in zip(axes[0].get_yticklabels(), rows):
    if r[0] == "mean":
        t.set_color("#666"); t.set_fontweight("bold")
axes[0].set_ylim(-0.6, N - 0.4)

handles = [Line2D([], [], marker=m, color=c, linestyle="", markersize=8, label=gn) for gn, c, m, _ in G]
handles.append(Line2D([], [], marker="o", markerfacecolor="none", markeredgecolor="#666", linestyle="", markersize=8, label="계열 평균 학기(수치: 1-1=1 … 4-2=7)"))
fig.legend(handles=handles, loc="upper center", ncol=4, frameon=False, fontsize=10, bbox_to_anchor=(0.5, 1.0))
fig.supxlabel("개설 학년-학기", fontsize=10, y=0.045)
fig.text(0.01, 0.005, "주. 국어 '논술교육론', 영어 '영어과논술지도'는 논리및논술로 분류. 물리·생물의 '수업분석및평가'(교직)는 평가에서 제외. 유아교육과는 논리및논술 과목 없음.",
         fontsize=8.5, color="#555")
fig.tight_layout(rect=(0, 0.06, 1, 0.94))
fig.savefig("교과교육_4과목_개설학기_계열비교.png", dpi=200)
