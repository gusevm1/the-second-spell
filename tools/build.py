"""Rebuild the offline viewer's data and the GitHub take index. Python 3.10+."""
import argparse
import csv
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def check_movie(stem, count):
    path = ROOT / "media" / (stem + ".mp4")
    result = subprocess.check_output([
        "ffprobe", "-v", "error", "-of", "json", "-show_entries",
        "stream=codec_type,nb_frames,r_frame_rate", path
    ])
    streams = json.loads(result)["streams"]
    assert len(streams) == 1 and streams[0]["codec_type"] == "video", path
    assert streams[0]["r_frame_rate"] == "24/1" and int(streams[0]["nb_frames"]) == count, path


def build(verify=False):
    takes = json.loads((ROOT / "takes.json").read_text(encoding="utf8"))
    ids = {item["id"] for item in takes}
    assert len(ids) == len(takes) == 24
    used_inputs = {name for t in takes for name in t["inputs"] if name.endswith(".png")}
    assert used_inputs == {p.name for p in (ROOT / "inputs").iterdir() if not p.name.startswith(".")}
    assert len(used_inputs) == 52
    with (ROOT / "timeline.csv").open(encoding="utf8") as source:
        scenes = list(csv.DictReader(source))
    lengths = {t["id"]: t["frames"] for t in takes}
    end = 0
    for scene in scenes:
        start = scene["start"] = int(scene["start"])
        scene["frames"] = int(scene["frames"])
        scene["takes"] = scene["takes"].split()
        assert scene["takes"] and set(scene["takes"]) <= ids
        assert start == end and scene["frames"] > 0
        assert scene["timecode"] == f"00:{start//1440:02}:{start//24%60:02}:{start%24:02}"
        parts = []
        for key, spec in zip(scene["takes"], scene.pop("ranges").split(), strict=True):
            frames, offset = spec.split("@")
            first, last = map(int, frames.split("-"))
            assert 0 <= first <= last < lengths[key]
            assert 0 <= int(offset) < scene["frames"]
            if parts:
                assert int(offset) > parts[-1]["offset"]
            else:
                assert int(offset) == 0
            parts.append(dict(id=key, first=first, last=last, offset=int(offset)))
        scene["parts"] = parts
        end += scene["frames"]
    assert len(scenes) == 29 and end == 1560
    assert len({key for s in scenes for key in s["takes"]}) == 16
    if verify:
        check_movie("edit", end)
    md = ["# Take index", "", "Click a still for the silent MP4. Times point to related sections of the finished edit at 24 fps. A take can contribute just a few frames.", "",
          "| Preview | Take and submitted prompt | Editorial decision |", "|---|---|---|"]
    for i, take in enumerate(takes, 1):
        key = take["id"]
        assert key.isalpha() and (ROOT / "stills" / (key + ".jpg")).is_file()
        if verify:
            check_movie(key, take["frames"])
        assert len(take["inputs"]) == (take["refs"] or 2)
        for name in take["inputs"]:
            if name.endswith(".png"):
                assert Path(name).name == name and (ROOT / "inputs" / name).is_file()
        p = f"prompts/{key}.txt"
        take["prompt"] = (ROOT / p).read_text(encoding="utf8").strip()
        take["sections"] = [j for j, scene in enumerate(scenes) if key in scene["takes"]]
        marks = ", ".join(scenes[j]["timecode"][3:] for j in take["sections"]) or "Alternate"
        mode = f'{take["refs"]} references' if take["refs"] else 'Start and end frames'
        md.append(f'| [<img width="212" alt="{take["title"]}" src="stills/{key}.jpg">](media/{key}.mp4) | **{i:02} · [{take["title"]}]({p})**<br>{mode}<br>{take["frames"]} frames | {take["note"]}<br><br>{marks} |')
    data = json.dumps(dict(takes=takes, scenes=scenes), ensure_ascii=False, indent=2)
    (ROOT / "archive.js").write_text("const archive = " + data + ";\n", encoding="utf8")
    (ROOT / "TAKES.md").write_text("\n".join(md) + "\n", encoding="utf8")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--verify", action="store_true", help="also check every MP4 with ffprobe")
    build(cli.parse_args().verify)
