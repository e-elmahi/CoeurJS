import { useEffect, useRef } from 'react';
import { HeartScene } from '../engine/heartScene.js';
import { AnimationController } from '../engine/animationController.js';
import { isMobileDevice } from '../utils/device.js';

// Radians of rotation per pixel dragged, and per wheel unit scrolled.
const DRAG_SENSITIVITY = 0.008;
const WHEEL_SENSITIVITY = 0.0015;

export default function HeartCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    const scene = new HeartScene(canvas, { isMobile: isMobileDevice() });

    const resize = () => {
      const rect = container.getBoundingClientRect();
      scene.resize(rect.width, rect.height);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    // Drag (mouse) or swipe (touch) to turn the heart.
    let dragging = false;
    let lastX = 0;

    const onPointerDown = (event) => {
      dragging = true;
      lastX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('is-dragging');
    };

    const onPointerMove = (event) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      scene.spinBy(dx * DRAG_SENSITIVITY, true);
    };

    const endDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      canvas.classList.remove('is-dragging');
    };

    // Mouse wheel or trackpad scroll turns the heart. preventDefault stops the page from moving.
    const onWheel = (event) => {
      event.preventDefault();
      const delta = event.deltaY + event.deltaX;
      scene.spinBy(delta * WHEEL_SENSITIVITY);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const controller = new AnimationController((t, dt) => scene.render(t, dt));
    controller.start();

    return () => {
      controller.stop();
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('wheel', onWheel);
      scene.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="heart-canvas"
      role="img"
      aria-label="Animated heart made of floating typography particles. Drag or scroll to turn it."
    />
  );
}
