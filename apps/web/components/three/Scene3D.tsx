"use client";

import Image from "next/image";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

class Boundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

type Props = {
  /** Still picture of the scene. Shown while 3D loads, and kept if 3D can't run. */
  poster: string;
  priority?: boolean;
  /** Keep annotations aligned with the reference pose during inspection. */
  showPoster?: boolean;
  className?: string;
  children: (onReady: () => void) => ReactNode;
};

/** Loads a 3D scene only when it is about to be seen, then fades it in over its still picture. */
export function Scene3D({ poster, priority, showPoster, className, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const initialPoster = useRef(poster);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "flat">("loading");
  const live = state === "ready" && !showPoster;
  const ready = useCallback(() => setState("ready"), []);
  const fail = useCallback(() => setState("flat"), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (hasWebGL()) setNear(true);
        else fail();
      },
      { rootMargin: "300px" },
    );
    const element = box.current;
    if (element) observer.observe(element);
    // The loss event doesn't bubble. Capture it before the canvas becomes blank.
    element?.addEventListener("webglcontextlost", fail, true);
    return () => {
      observer.disconnect();
      element?.removeEventListener("webglcontextlost", fail, true);
    };
  }, [fail]);

  return (
    <div ref={box} className={className} data-3d={state} aria-hidden="true">
      <div className="relative size-full">
        <Image
          src={state === "flat" ? poster : initialPoster.current}
          unoptimized
          alt=""
          fill
          preload={priority}
          sizes="(min-width: 768px) 50vw, 100vw"
          className={`object-contain transition-opacity duration-300 ${live ? "opacity-0" : ""}`}
        />
        {near && state !== "flat" && (
          <div className={`absolute inset-0 transition-opacity duration-300 ${live ? "" : "opacity-0"}`}>
            <Boundary onFail={fail}>{children(ready)}</Boundary>
          </div>
        )}
      </div>
    </div>
  );
}
