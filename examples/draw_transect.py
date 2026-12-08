"""Regenerate the two fictional coastal-transect panels (NumPy, Matplotlib, Pillow)."""
from pathlib import Path
import numpy as np
from matplotlib import pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from PIL import Image

HERE = Path(__file__).resolve().parent
INK, PINE, RUST = "#203a34", "#28685b", "#ac4c30"


def elevation(x, y):
    bank = 0.27 + 0.36*x + 0.12*np.sin(7*x) - 0.06*np.cos(14*x)
    return (bank-y)*5.2 + 0.38*np.sin(12*x + 6*y) + 0.13*np.cos(21*y - 9*x)


def sheet():
    fig = plt.figure(figsize=(6, 3.9), dpi=180, facecolor="white")
    ax = fig.add_axes([.11, .20, .84, .66])
    return fig, ax


def save(fig, name):
    path = HERE / name
    fig.savefig(path, dpi=180, facecolor="white")
    plt.close(fig)
    with Image.open(path) as img:
        img.convert("RGB").save(path, optimize=True, dpi=(180, 180))


def main():
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9, "text.color": INK,
                         "axes.labelcolor": INK, "xtick.color": INK, "ytick.color": INK})
    x = np.linspace(0, 1, 360)
    xx, yy = np.meshgrid(x, np.linspace(0, 1, 240))
    z = elevation(xx, yy)
    cmap = LinearSegmentedColormap.from_list("coast", ["#34695d", "#80a99b", "#c2d3bb", "#eee8cc", "#d6bb96"])
    fig, ax = sheet()
    ax.contourf(xx, yy, z, levels=np.linspace(-6, 5, 30), cmap=cmap, extend="both")
    ax.contour(xx, yy, z, levels=np.arange(-5, 4.5, .26), colors="#46695d", linewidths=.35, alpha=.70, linestyles="solid")
    sx = np.linspace(.12, .88, 7)
    sy = .78 - .54*sx
    ax.plot(sx, sy, "--", color="white", lw=3)
    ax.plot(sx, sy, "--", color=RUST, lw=1.25)
    ax.scatter(sx, sy, s=18, c=RUST, edgecolor="white", linewidth=.7, zorder=5)
    ax.set(xticks=[], yticks=[], xlim=(0, 1), ylim=(0, 1))
    for spine in ax.spines.values():
        spine.set_visible(False)
    ax.text(.04, .09, "S1  —  S7", transform=ax.transAxes, size=8, color="white", weight="bold",
            bbox={"facecolor": PINE, "edgecolor": "none", "pad": 3})
    fig.text(.11, .9, "Coastal relief", weight="bold", fontsize=14)
    fig.text(.11, .09, "PLAN VIEW    /    SEVEN STATIONS", fontsize=8, color=PINE)
    save(fig, "transect-map.png")

    fig, ax = sheet()
    track = np.linspace(sx[0], sx[-1], 360)
    vals = elevation(track, .78-.54*track)
    distance = (track - sx[0]) / (sx[-1]-sx[0]) * 60
    ax.set_axisbelow(True)
    ax.grid(axis="y", color="#dce4dd", lw=.7)
    ax.axhline(0, color="#8b988b", linestyle="--", lw=.8)
    ax.fill_between(distance, vals, -3.5, color="#d6e5d9")
    ax.plot(distance, vals, color=PINE, lw=2.3)
    ax.scatter(np.arange(7)*10, elevation(sx, sy), s=30, c=RUST, edgecolor="white", linewidth=1, zorder=5)
    ax.set(xlim=(0, 60), ylim=(-3.5, 2.0), xticks=[0, 20, 40, 60], yticks=[-3, -2, -1, 0, 1, 2])
    for name, spine in ax.spines.items():
        if name in ["top", "right"]:
            spine.set_visible(False)
        else:
            spine.set_color("#97a99c")
    ax.tick_params(length=3, width=.6)
    fig.text(.11, .9, "Elevation along transect", weight="bold", fontsize=14)
    fig.text(.11, .055, "DISTANCE (m)    /    ELEVATION (m)", fontsize=8, color=PINE)
    save(fig, "transect-profile.png")


if __name__ == "__main__":
    main()
