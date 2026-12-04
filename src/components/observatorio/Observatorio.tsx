"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters, type JourneyState } from "./journey";
import styles from "./observatorio.module.css";

function chapterAt(progress: number) {
  return progress < 0.21 ? 0 : progress < 0.47 ? 1 : progress < 0.77 ? 2 : 3;
}

export default function Observatorio() {
  const journey = useRef<HTMLElement>(null);
  const display = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const motion = useRef<JourneyState>({ progress: 0, orbit: false, yaw: 0.5, tilt: 0.43 });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [chapter, setChapter] = useState(0);
  const [orbit, setOrbit] = useState(false);
  const [graphics, setGraphics] = useState<"pending" | "ready" | "static">("pending");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ allowed: "(prefers-reduced-motion: no-preference)", reduced: "(prefers-reduced-motion: reduce)" }, ({ conditions }) => {
      let cancelled = false;
      let release: (() => void) | undefined;
      if (conditions?.reduced) {
        motion.current.orbit = false;
        setOrbit(false);
        setGraphics("static");
        return;
      }
      setGraphics("pending");
      trigger.current = ScrollTrigger.create({
        trigger: journey.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: ({ progress }) => {
          motion.current.progress = progress;
          display.current?.style.setProperty("--journey-progress", String(progress));
          const blend = gsap.utils.clamp(0, 1, (progress - 0.012) / 0.15);
          display.current?.style.setProperty("--poster-opacity", String(1 - blend * blend * (3 - 2 * blend)));
          setChapter(chapterAt(progress));
        },
      });
      void import("./film").then(({ playObservatory }) => {
        if (cancelled || !mount.current) return;
        const result = playObservatory(mount.current, motion.current, () => setGraphics("ready"), () => setGraphics("static"));
        release = result?.dispose;
        if (!result) setGraphics("static");
      }).catch(() => { if (!cancelled) setGraphics("static"); });

      return () => {
        cancelled = true;
        release?.();
        trigger.current?.kill();
        trigger.current = null;
      };
    });
    return () => media.revert();
  }, []);

  function selectChapter(index: number) {
    const selected = chapters[index];
    motion.current.orbit = false;
    setOrbit(false);
    if (trigger.current) {
      const { start, end } = trigger.current;
      window.scrollTo({ top: start + (end - start) * selected.progress, behavior: "smooth" });
    } else {
      setChapter(index);
      display.current?.style.setProperty("--journey-progress", String(selected.progress));
    }
  }

  function toggleOrbit() {
    motion.current.orbit = !motion.current.orbit;
    setOrbit(motion.current.orbit);
  }

  function rotate(yaw: number, tilt: number) {
    motion.current.yaw += yaw;
    motion.current.tilt = Math.max(0.14, Math.min(1.16, motion.current.tilt + tilt));
  }

  return (
    <section aria-labelledby="observatorio-title" className={styles.journey} ref={journey} data-graphics={graphics} data-orbit={orbit}>
      <div className={styles.stage} ref={display}>
        <div className={styles.canvas} ref={mount} aria-hidden="true" />
        <div className={styles.posters} aria-hidden="true" data-interior={chapter === 2}>
          <Image src="/images/observatorio.webp" alt="" priority fill sizes="100vw" className={styles.exterior} />
          {chapter === 2 && <Image src="/images/observatorio-interior.webp" alt="" fill sizes="100vw" className={styles.interior} />}
        </div>
        <div className={styles.gradients} aria-hidden="true" />
        <div className={styles.frame} aria-hidden="true"><i /><i /><i /><i /></div>

        {orbit && graphics === "ready" && <div
          className={styles.orbitSurface}
          aria-hidden="true"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const previous = drag.current;
            if (previous?.id !== event.pointerId) return;
            rotate(-0.009 * (event.clientX - previous.x), 0.006 * (event.clientY - previous.y));
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onLostPointerCapture={() => { drag.current = null; }}
        />}

        <div className={styles.meta}>
          <span>Umbral / Experiencia 3D</span>
          <span>Proyecto conceptual · Costa atlántica</span>
        </div>
        <h1 className="sr-only" id="observatorio-title">Observatorio de Mareas</h1>
        <div className={styles.copy} key={chapter}>
          <p className={styles.chapter}>{String(chapter + 1).padStart(2, "0")} / {chapters[chapter].name}</p>
          <p className={styles.title} aria-hidden="true">
            {chapters[chapter].title.split("\n").map((row, index) => (
              <Fragment key={row}>{index > 0 && <br />}{index > 0 ? <i>{row}</i> : row}</Fragment>
            ))}
          </p>
          <p className={styles.caption}>{chapters[chapter].caption}</p>
        </div>

        <div className={styles.tools}>
          {graphics === "ready" && <>
            {orbit && <div className={styles.orbitControls} role="group" aria-label="Girar el modelo">
              <button type="button" onClick={() => rotate(-0.35, 0)} aria-label="Girar a la izquierda">−</button>
              <button type="button" onClick={() => rotate(0.35, 0)} aria-label="Girar a la derecha">+</button>
            </div>}
            <button className={styles.orbitButton} type="button" aria-pressed={orbit} onClick={toggleOrbit}>{orbit ? "Volver al recorrido" : "Girar maqueta"}</button>
          </>}
          <a href="#proyectos" className={styles.skip}>Ver proyectos</a>
        </div>

        <div className={styles.console}>
          <p>{orbit ? "Arrastra para girar" : graphics === "static" ? "Elige una escena" : "Desliza para recorrer"}</p>
          <div className={styles.chapters} role="group" aria-label="Escenas del observatorio">
            {chapters.map(({ name }, index) => (
              <button key={name} aria-pressed={chapter === index} onClick={() => selectChapter(index)} type="button">{name}</button>
            ))}
          </div>
          <span className={styles.progress} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
