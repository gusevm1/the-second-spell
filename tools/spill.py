"""See how the spell-light pass changes a take. Requires numpy, OpenCV and FFmpeg."""
import argparse
from pathlib import Path
import subprocess

import cv2 as cv
import numpy as np


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def relight(frame, strength=1):
    # Work in BGR. Estimate emissive color at low resolution before scattering.
    h, w = frame.shape[:2]
    plate = cv.resize(frame, (240, 135), interpolation=cv.INTER_AREA).astype(np.float32)
    lum = plate @ np.float32([.14, .60, .26])
    peak = plate.max(axis=2)
    emitter = smooth((peak - 166) / 80) * smooth((lum - 60) / 95)
    pigment = plate / np.maximum(peak[..., None], 8)
    source = emitter[..., None] * pigment ** 1.72
    near = cv.GaussianBlur(source, (0, 0), 2.1)
    far = cv.GaussianBlur(source, (0, 0), 10.5)

    # Protect dark outlines and stop the brightest white cores blowing out.
    material = (.26 + .74 * smooth((lum - 6) / 65)) * (1 - smooth((lum - 100) / 137))
    light = (14 * near + 20 * far) * material[..., None]

    # A reflection specific to the flooded hall in the opening shot.
    columns = cv.GaussianBlur(source[:99].max(axis=0)[None], (0, 0), 6)
    y = np.arange(135, dtype=np.float32)[:, None]
    floor = smooth((y - 96) / 20) * (1 - smooth((y - 122) / 15))
    wet = smooth((lum - 14) / 71) * (1 - smooth((lum - 116) / 113))
    light += columns * (floor * wet * 11)[..., None]
    return cv.add(frame, cv.resize(np.clip(light * strength + .5, 0, 255).astype('uint8'), (w, h)))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('output', type=Path, help='New MP4 path')
    p.add_argument('--strength', type=float, default=1, help='Try 3 for a more obvious effect')
    args = p.parse_args()
    if args.output.exists() or args.output.suffix.lower() != '.mp4':
        p.error('Choose an unused output filename ending in .mp4')
    source = Path(__file__).resolve().parents[1] / 'media/duel.mp4'
    video = cv.VideoCapture(str(source))
    if not video.isOpened():
        raise RuntimeError('Cannot decode duel.mp4')
    cmd = ['ffmpeg', '-v', 'error', '-n', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
           '-s', '1280x360', '-r', '24', '-i', '-', '-an', '-c:v', 'libx264',
           '-pix_fmt', 'yuv420p', '-crf', '15', str(args.output)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as enc:
        for i in range(168):
            ok, frame = video.read()
            if not ok:
                raise RuntimeError(f'Decode stopped at frame {i}')
            panel = np.hstack([frame, relight(frame, args.strength)])
            enc.stdin.write(panel.tobytes())
    video.release()
    if enc.returncode:
        raise SystemExit(enc.returncode)


if __name__ == '__main__':
    main()
