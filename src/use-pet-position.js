import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';

const corner = { x: 1, y: 1 };
const arrowKeys = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function restorePosition(positionKey) {
  try {
    const { x, y } = JSON.parse(window.localStorage.getItem(positionKey)) || corner;
    if (Number.isFinite(x) && Number.isFinite(y)) {
      return { x: clamp(x, 0, 1), y: clamp(y, 0, 1) };
    }
  } catch { /* Storage may be inaccessible. */ }
  return corner;
}

export function usePetPosition(pet, positionKey) {
  const point = shallowRef(null);
  const dragging = ref(false);
  const tilt = ref(0);
  const nearLeft = ref(false);
  const nearTop = ref(false);
  const positionStyle = computed(() => point.value && {
    '--pet-x': `${point.value.x}px`,
    '--pet-y': `${point.value.y}px`,
  });

  let anchor = corner;
  let bounds;
  let viewport;
  let gesture;
  let suppressClick = false;

  function moveTo(x, y) {
    const { left, right, top, bottom } = bounds;
    point.value = { x: clamp(x, left, right), y: clamp(y, top, bottom) };
    nearLeft.value = point.value.x < (left + right) / 2;
    nearTop.value = point.value.y < (top + bottom) / 2;
  }

  function reflowPet() {
    if (!pet.value?.offsetWidth) return;
    const width = viewport?.width ?? document.documentElement.clientWidth;
    const height = viewport?.height ?? document.documentElement.clientHeight;
    const left = (viewport?.offsetLeft ?? 0) + 12;
    const top = (viewport?.offsetTop ?? 0) + 12;
    bounds = {
      left, top,
      right: Math.max(left, left + width - pet.value.offsetWidth - 24),
      bottom: Math.max(top, top + height - pet.value.offsetHeight - 24),
    };
    if (gesture) moveTo(point.value.x, point.value.y);
    else moveTo(left + anchor.x * (bounds.right - left), top + anchor.y * (bounds.bottom - top));
  }

  function savePosition() {
    const { left, right, top, bottom } = bounds;
    anchor = {
      x: right === left ? anchor.x : (point.value.x - left) / (right - left),
      y: bottom === top ? anchor.y : (point.value.y - top) / (bottom - top),
    };
    try { window.localStorage.setItem(positionKey, JSON.stringify(anchor)); }
    catch { /* Position still lasts through route changes. */ }
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0 || !point.value) return;
    const { clientX: x, clientY: y, pointerId: id } = event;
    gesture = { id, x, y, origin: point.value, lastX: x };
    suppressClick = false;
    event.currentTarget.setPointerCapture(id);
  }

  function moveDrag(event) {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const threshold = event.pointerType === 'touch' ? 9 : 5;
    if (!dragging.value && Math.hypot(dx, dy) < threshold) return;

    dragging.value = true;
    tilt.value = clamp((event.clientX - gesture.lastX) * 0.65, -14, 14);
    gesture.lastX = event.clientX;
    moveTo(gesture.origin.x + dx, gesture.origin.y + dy);
  }

  function endDrag(event) {
    if (gesture?.id !== event.pointerId) return;
    gesture = undefined;
    suppressClick = dragging.value;
    dragging.value = false;
    tilt.value = 0;
    if (suppressClick) savePosition();
  }

  function wasDragClick(event) {
    const skip = suppressClick && (event.detail > 0 || Boolean(event.pointerType));
    suppressClick = false;
    return skip;
  }

  function resetPosition() {
    anchor = corner;
    reflowPet();
    if (bounds) savePosition();
  }

  function moveByKey(event) {
    if (!point.value || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Home') {
      event.preventDefault();
      resetPosition();
      return;
    }
    const direction = arrowKeys[event.key];
    if (!direction) return;

    event.preventDefault();
    const step = event.shiftKey ? 64 : 16;
    moveTo(point.value.x + direction[0] * step, point.value.y + direction[1] * step);
    savePosition();
  }

  function placeAt({ clientX, clientY }) {
    moveTo(clientX - pet.value.offsetWidth / 2, clientY - pet.value.offsetHeight / 2);
    savePosition();
  }

  onMounted(() => {
    viewport = window.visualViewport;
    anchor = restorePosition(positionKey);
    reflowPet();
    window.addEventListener('resize', reflowPet);
    viewport?.addEventListener('resize', reflowPet);
    viewport?.addEventListener('scroll', reflowPet);
  });
  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') window.removeEventListener('resize', reflowPet);
    viewport?.removeEventListener('resize', reflowPet);
    viewport?.removeEventListener('scroll', reflowPet);
  });

  return {
    dragging, tilt, nearLeft, nearTop, positionStyle,
    startDrag, moveDrag, endDrag, wasDragClick, moveByKey, resetPosition, placeAt, reflowPet,
  };
}
