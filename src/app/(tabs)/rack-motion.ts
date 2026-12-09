type Spring = { position: number; velocity: number };
type Drag = {
  id: number;
  startX: number;
  startY: number;
  startPosition: number;
  lastTime: number;
  velocity: number;
  moving: boolean;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function stepSpring(spring: Spring, target: number, stiffness: number, damping: number, time: number) {
  spring.velocity += (stiffness * (target - spring.position) - damping * spring.velocity) * time;
  spring.position += spring.velocity * time;
}

function atRest(spring: Spring, target: number, tolerance: number) {
  return Math.abs(spring.position - target) < tolerance && Math.abs(spring.velocity) < tolerance * 8;
}

export function attachRackMotion(track: HTMLDivElement, initialIndex: number, onSelect: (index: number) => void) {
  const garments = Array.from(track.children) as HTMLElement[];
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listener = { signal: events.signal };
  const rail: Spring = { position: 0, velocity: 0 };
  const swings = garments.map(() => ({ position: 0, velocity: 0 }));
  const transforms: string[] = [];
  let stops: number[] = [];
  let measuredWidth = -1;
  let max = 0;
  let spacing = 1;
  let selected = initialIndex;
  let destination: number | null = null;
  let drag: Drag | null = null;
  let suppressClick = false;
  let animationFrame = 0;
  let lastTime = 0;
  let lastPosition = 0;
  let speed = 0;

  function schedule() {
    if (!animationFrame) animationFrame = requestAnimationFrame(tick);
  }

  function closest(position: number) {
    return stops.reduce((best, stop, index) =>
      Math.abs(stop - position) < Math.abs(stops[best] - position) ? index : best, 0);
  }

  function updateSelection() {
    const index = closest(rail.position);
    if (index === selected) return;
    selected = index;
    onSelect(index);
  }

  function draw() {
    const offset = clamp(rail.position, 0, max);
    // Keep the scroll position in bounds and let the hangers give at either end.
    const shift = motionPreference.matches ? 0 : offset - rail.position;
    if (destination !== null || drag?.moving) track.scrollLeft = offset;
    const trackShift = `${shift.toFixed(2)}px`;
    if (track.style.getPropertyValue("--rack-shift") !== trackShift) track.style.setProperty("--rack-shift", trackShift);
    for (const [index, garment] of garments.entries()) {
      // React Bits Depth Carousel projection, adapted to the rack's spring position.
      const depth = clamp((stops[index] - rail.position) / spacing, -1, 1);
      const swing = Math.abs(stops[index] - offset) <= measuredWidth ? swings[index].position : 0;
      const pose = `translateZ(${(-Math.abs(depth) * 42).toFixed(1)}px) rotateY(${(-depth * 25).toFixed(1)}deg) rotateZ(${swing.toFixed(1)}deg)`;
      if (transforms[index] === pose) continue;
      transforms[index] = pose;
      garment.style.setProperty("--rack-pose", pose);
    }
    updateSelection();
  }

  function placeAt(index: number) {
    track.dataset.motion = "";
    track.scrollLeft = stops[index];
    rail.position = lastPosition = track.scrollLeft;
    rail.velocity = speed = 0;
    delete track.dataset.motion;
    draw();
  }

  function tick(now: number) {
    animationFrame = 0;
    const elapsed = lastTime ? clamp((now - lastTime) / 1000, .001, .032) : 1 / 60;
    lastTime = now;
    if (!drag?.moving && destination === null) rail.position = track.scrollLeft;

    const target = destination === null ? null : stops[destination];
    if (target !== null) {
      const steps = Math.ceil(elapsed / .008);
      for (let i = 0; i < steps; i++) stepSpring(rail, target, 190, 25, elapsed / steps);
    }

    const instantaneous = (rail.position - lastPosition) / elapsed;
    speed += (instantaneous - speed) * (1 - Math.exp(-elapsed * 19));
    lastPosition = rail.position;
    const lean = motionPreference.matches ? 0 : clamp(-speed * .010, -13, 13);
    let stillSwinging = false;
    for (const [index, swing] of swings.entries()) {
      // Slightly different responses keep the garments from moving in lockstep.
      const weightVariation = index % 3;
      stepSpring(swing, lean, 130 - weightVariation * 14, 11 - weightVariation, elapsed);
      stillSwinging ||= !atRest(swing, 0, .04);
    }

    if (destination !== null && target !== null && atRest(rail, target, .25)) {
      const index = destination;
      destination = null;
      placeAt(index);
    } else {
      draw();
    }

    if (destination !== null || stillSwinging || Math.abs(speed) > 1) schedule();
    else lastTime = 0;
  }

  function measure() {
    const width = track.clientWidth;
    if (width === measuredWidth) return;
    measuredWidth = width;
    const keepSelected = destination ?? selected;
    max = Math.max(0, track.scrollWidth - width);
    stops = garments.map(garment =>
      clamp(garment.offsetLeft - (width - garment.offsetWidth) / 2, 0, max));
    spacing = Math.max(1, stops[1] - stops[0] || width);
    destination = null;
    if (!drag?.moving) placeAt(keepSelected);
  }

  function moveTo(index: number, velocity = 0) {
    if (stops[index] === undefined) return;
    if (motionPreference.matches) {
      destination = null;
      placeAt(index);
      return;
    }
    destination = index;
    rail.velocity = velocity;
    track.dataset.motion = "";
    schedule();
  }

  function startDrag(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    // Touch and trackpad scrolling use the browser's native momentum and snap.
    if (event.pointerType === "touch") {
      if (destination !== null) {
        destination = null;
        rail.position = lastPosition = track.scrollLeft;
        rail.velocity = 0;
        delete track.dataset.motion;
      }
      return;
    }
    if (garments.length < 2) return;
    drag = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      startPosition: track.scrollLeft, lastTime: performance.now(), velocity: 0, moving: false,
    };
  }

  function dragRack(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = drag.startX - event.clientX;
    if (!drag.moving) {
      const vertical = Math.abs(drag.startY - event.clientY);
      if (vertical > 8 && vertical > Math.abs(distance)) { drag = null; return; }
      if (Math.abs(distance) < 7) return;
      drag.moving = suppressClick = true;
      drag.startPosition = track.scrollLeft;
      rail.position = drag.startPosition;
      destination = null;
      track.dataset.motion = "";
      track.dataset.dragging = "";
      track.setPointerCapture(event.pointerId);
    }
    const proposed = drag.startPosition + distance;
    const edge = clamp(proposed, 0, max);
    const excess = proposed - edge;
    const position = motionPreference.matches ? edge : edge + 42 * excess / (100 + Math.abs(excess));
    const now = performance.now();
    const seconds = Math.max(.008, (now - drag.lastTime) / 1000);
    const velocity = clamp((position - rail.position) / seconds, -2500, 2500);
    drag.velocity += (velocity - drag.velocity) * (1 - Math.exp(-seconds * 25));
    drag.lastTime = now;
    rail.position = position;
    schedule();
  }

  function finishDrag(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const gesture = drag;
    drag = null;
    if (!gesture.moving) return;
    delete track.dataset.dragging;
    const elapsed = (performance.now() - gesture.lastTime) / 1000;
    const velocity = event.type === "pointerup" && !motionPreference.matches
      ? gesture.velocity * Math.exp(-elapsed * 15)
      : 0;
    // Project the release briefly so a quick flick travels farther than a slow drag.
    const projected = rail.position + clamp(velocity * .16, -spacing, spacing);
    moveTo(closest(projected), velocity);
  }

  track.addEventListener("scroll", schedule, { ...listener, passive: true });
  track.addEventListener("pointerdown", startDrag, listener);
  track.addEventListener("pointermove", dragRack, listener);
  track.addEventListener("pointerup", finishDrag, listener);
  track.addEventListener("pointercancel", finishDrag, listener);
  track.addEventListener("lostpointercapture", finishDrag, listener);
  track.addEventListener("pointerleave", () => { if (!drag?.moving) drag = null; }, listener);
  track.addEventListener("click", event => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.stopPropagation();
  }, { ...listener, capture: true });
  motionPreference.addEventListener("change", () => moveTo(selected), listener);
  const size = new ResizeObserver(measure);
  size.observe(track);
  measure();

  return {
    moveTo,
    dispose() {
      events.abort();
      size.disconnect();
      cancelAnimationFrame(animationFrame);
      delete track.dataset.motion;
      delete track.dataset.dragging;
    },
  };
}
