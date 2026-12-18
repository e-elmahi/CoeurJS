import { useEffect, useRef } from 'react';
import { HeartScene } from '../engine/heartScene.js';
import { AnimationController } from '../engine/animationController.js';
import { isMobileDevice } from '../utils/device.js';

// Radians per pixel dragged, and per wheel unit scrolled.
const DRAG_SENSITIVITY = 0.008;
const WHEEL_SENSITIVITY = 0.0015;
// Zoom per wheel unit when Ctrl is held (trackpad pinch also sends Ctrl + wheel).
const ZOOM_WHEEL_SENSITIVITY = 0.01;
const BUTTON_ZOOM_STEP = 1.2;

export default function HeartCanvas() {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    const scene = new HeartScene(canvas, { isMobile: isMobileDevice() });
    sceneRef.current = scene;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      scene.resize(rect.width, rect.height);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    // Active pointers, used to tell a one-finger turn from a two-finger pinch.
    const pointers = new Map();
    let lastX = 0;
    let lastY = 0;
    let pinchStartDistance = 0;
    let pinchStartZoom = 1;

    const pinchDistance = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onPointerDown = (event) => {
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.classList.add('is-dragging');

      if (pointers.size === 1) {
        lastX = event.clientX;
        lastY = event.clientY;
      }
      if (pointers.size === 2) {
        pinchStartDistance = pinchDistance();
        pinchStartZoom = scene.zoomTarget;
      }
    };

    const onPointerMove = (event) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size >= 2) {
        if (pinchStartDistance > 0) {
          scene.zoomTo(pinchStartZoom * (pinchDistance() / pinchStartDistance));
        }
        return;
      }

      // One pointer: horizontal movement spins, vertical movement tilts (top away when dragging up).
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      scene.spinBy(dx * DRAG_SENSITIVITY, true);
      scene.tiltBy(-dy * DRAG_SENSITIVITY, true);
    };

    const endPointer = (event) => {
      pointers.delete(event.pointerId);
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      if (pointers.size === 1) {
        // Continue the one-finger turn from the remaining finger, without a jump.
        const [remaining] = pointers.values();
        lastX = remaining.x;
        lastY = remaining.y;
      }
      if (pointers.size === 0) canvas.classList.remove('is-dragging');
    };

    const onWheel = (event) => {
      event.preventDefault();
      if (event.ctrlKey) {
        scene.zoomBy(Math.exp(-event.deltaY * ZOOM_WHEEL_SENSITIVITY));
        return;
      }
      if (event.shiftKey) {
        scene.tiltBy(-event.deltaY * WHEEL_SENSITIVITY);
        return;
      }
      scene.spinBy((event.deltaY + event.deltaX) * WHEEL_SENSITIVITY);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const controller = new AnimationController((t, dt) => scene.render(t, dt));
    controller.start();

    return () => {
      controller.stop();
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endPointer);
      canvas.removeEventListener('pointercancel', endPointer);
      canvas.removeEventListener('wheel', onWheel);
      scene.destroy();
      sceneRef.current = null;
    };
  }, []);

  const withScene = (action) => () => {
    if (sceneRef.current) action(sceneRef.current);
  };

  return (
    <div className="heart-wrap">
      <canvas
        ref={canvasRef}
        className="heart-canvas"
        role="img"
        aria-label="Animated heart made of floating typography particles. Drag, scroll or pinch to turn and zoom it."
      />
      <div className="view-controls" role="group" aria-label="Contrôles de la vue">
        <button type="button" onClick={withScene((s) => s.zoomBy(BUTTON_ZOOM_STEP))} aria-label="Zoomer">
          +
        </button>
        <button type="button" onClick={withScene((s) => s.zoomBy(1 / BUTTON_ZOOM_STEP))} aria-label="Dézoomer">
          −
        </button>
        <button type="button" onClick={withScene((s) => s.flip())} aria-label="Retourner vers le haut">
          ↕
        </button>
        <button type="button" onClick={withScene((s) => s.reset())} aria-label="Réinitialiser la vue">
          ⟲
        </button>
      </div>
    </div>
  );
}
