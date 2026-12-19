// MediaPipe 的 x、z 以画面宽度为单位，y 以高度为单位。统一坐标后再比较手指长度。
export function readHand(landmarks, width, height) {
  const aspect = width && height ? height / width : 1;
  const points = landmarks.map(p => ({ x: p.x, y: p.y * aspect, z: (p.z || 0) * 0.55 }));
  const d = (a, b) => Math.hypot(points[a].x - points[b].x,
    points[a].y - points[b].y, points[a].z - points[b].z);
  const palm = Math.max(0.015, d(0, 9), d(5, 17) * 0.9);

  // 同时检查指节是否舒展和指尖离掌根的距离，避免侧手时把弯曲的指节当成竖起的手指。
  function extended(base) {
    const pip = base + 1, tip = base + 3;
    const length = d(base, pip) + d(pip, tip - 1) + d(tip - 1, tip);
    return d(base, tip) > 0.82 * length && d(tip, 0) > d(pip, 0) + 0.075 * palm;
  }
  const [index, middle, ring, pinky] = [5, 9, 13, 17].map(extended);
  const fingers = Number(index) + Number(middle) + Number(ring) + Number(pinky);
  const thumb = d(4, 17) > 1.03 * palm;
  const pinchDistance = d(4, 8) / palm;
  const pinch = Math.max(0, Math.min(1, (0.69 - pinchDistance) / 0.44));

  // 沿手腕指向中指根的方向判断抬起，允许左右手倾斜比心。
  const dx = points[9].x - points[0].x, dy = points[9].y - points[0].y;
  const along = i => ((points[i].x - points[0].x) * dx +
    (points[i].y - points[0].y) * dy) / Math.max(0.001, Math.hypot(dx, dy));
  const raised = Math.max(along(4), along(8)) > Math.max(along(5), along(12)) + 0.035 * palm;
  const crossed = Math.min(d(4, 8), d(4, 7), d(3, 8)) < 0.49 * palm && pinchDistance < 0.66;
  const heart = !middle && !ring && !(pinky && index) && raised && crossed &&
    Math.max(d(4, 0), d(8, 0)) > palm && d(8, 0) > d(6, 0) * 0.82;

  // 点赞按手掌大小判断方向与伸展，不限制手在镜头里的绝对位置或大小。
  const rise = points[2].y - points[4].y;
  const thumbsUp = fingers === 0 && rise > 0.26 * palm &&
    rise > Math.abs(points[4].x - points[2].x) * 0.72 &&
    d(4, 17) > 0.94 * palm && d(4, 0) > 0.98 * palm && d(4, 5) > 0.38 * palm;
  return {
    openness: (fingers + Number(thumb)) / 5, pinch, heart, thumbsUp,
    peace: index && middle && !ring && !pinky,
    oneFinger: index && !middle && !ring && !pinky
  };
}

// 按识别回调的真实间隔计时。短暂抖动保留进度，但丢失的帧不算作保持手势。
export function createHoldTimer() {
  let previous, lastMatch, target;
  return {
    reset() { previous = lastMatch = target = undefined; },
    sample(stage, matches, now, value) {
      const gap = previous == null ? 0 : now - previous;
      if (target !== stage || gap > 450) {
        value = 0;
        lastMatch = undefined;
      }
      target = stage;
      previous = now;
      const dt = Math.min(0.18, Math.max(0, gap / 1000));
      if (matches) {
        const next = lastMatch == null ? 0 : value + dt;
        lastMatch = now;
        return next;
      }
      if (lastMatch == null || now - lastMatch > 450) {
        lastMatch = undefined;
        return 0;
      }
      return now - lastMatch <= 150 ? value : Math.max(0, value - dt);
    }
  };
}
