import { useEffect, useRef } from "react";

export function AudioVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const bars = 96;
    const phases = Array.from({ length: bars }, () => Math.random() * Math.PI * 2);
    const freqs = Array.from({ length: bars }, (_, i) => 0.5 + (i / bars) * 1.5);
    let raf = 0;
    const start = Date.now();

    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const t = (Date.now() - start) * 0.002;
      const barW = w / bars;

      for (let i = 0; i < bars; i++) {
        const n = Math.sin(t * freqs[i] + phases[i]) * 0.5 + 0.5;
        const env = Math.sin((i / bars) * Math.PI);
        const amp = n * env * (h * 0.7) + 6;
        const x = i * barW;
        const grad = ctx.createLinearGradient(0, h / 2 - amp / 2, 0, h / 2 + amp / 2);
        grad.addColorStop(0, "rgba(192, 132, 252, 0.9)");
        grad.addColorStop(0.5, "rgba(124, 92, 252, 1)");
        grad.addColorStop(1, "rgba(176, 110, 255, 0.9)");
        ctx.fillStyle = grad;
        ctx.fillRect(x + 1, h / 2 - amp / 2, barW - 2, amp);
      }

      // Center line
      ctx.fillStyle = "rgba(124,92,252,0.15)";
      ctx.fillRect(0, h / 2 - 0.5, w, 1);

      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-[400px] block" aria-label="Audio visualizer" />;
}
