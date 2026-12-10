"use client";

import { useRef, useCallback, useEffect, useState, useMemo } from "react";

interface HarpLineProps {
  pathData: string;
  midX: number;
  midY: number;
  nx: number;
  ny: number;
  index: number;
  totalLines: number;
}

const PATH_REGEX =
  /M ([\d.-]+) ([\d.-]+) Q ([\d.-]+) ([\d.-]+) ([\d.-]+) ([\d.-]+)/;

export default function HarpLine({
  pathData,
  nx,
  ny,
  index,
  totalLines,
}: HarpLineProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const hitPathRef = useRef<SVGPathElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const animFrameRef = useRef<number>(0);
  const velocityRef = useRef(0);
  const positionRef = useRef(0);
  const targetRef = useRef(0);
  const springAnimateRef = useRef<() => void>(() => {});

  const parsedPoints = useMemo(() => {
    const match = pathData.match(PATH_REGEX);
    if (!match) return null;
    const [, startX, startY, origCx, origCy, endX, endY] = match.map(Number);
    return { startX, startY, origCx, origCy, endX, endY };
  }, [pathData]);

  // Spring physics constants - looser, more bouncy
  const STIFFNESS = 250;
  const DAMPING = 50;
  const MASS = 1;

  const updatePathDOM = useCallback(
    (bow: number) => {
      let d = pathData;
      if (parsedPoints && Math.abs(bow) > 0.1) {
        const bowedCx = parsedPoints.origCx + nx * bow * 10;
        const bowedCy = parsedPoints.origCy + ny * bow * 10;
        d = `M ${parsedPoints.startX} ${parsedPoints.startY} Q ${bowedCx} ${bowedCy} ${parsedPoints.endX} ${parsedPoints.endY}`;
      }
      if (pathRef.current) pathRef.current.setAttribute("d", d);
      if (hitPathRef.current) hitPathRef.current.setAttribute("d", d);
    },
    [nx, ny, parsedPoints, pathData]
  );

  const springAnimate = useCallback(() => {
    const dt = 0.016; // ~60fps

    const springForce = -STIFFNESS * (positionRef.current - targetRef.current);
    const dampingForce = -DAMPING * velocityRef.current;
    const acceleration = (springForce + dampingForce) / MASS;

    velocityRef.current += acceleration * dt;
    positionRef.current += velocityRef.current * dt;

    updatePathDOM(positionRef.current);

    if (
      Math.abs(velocityRef.current) > 0.01 ||
      Math.abs(positionRef.current - targetRef.current) > 0.01
    ) {
      animFrameRef.current = requestAnimationFrame(() =>
        springAnimateRef.current()
      );
    }
  }, [updatePathDOM]);

  useEffect(() => {
    springAnimateRef.current = springAnimate;
  }, [springAnimate]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    targetRef.current = 2;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(springAnimate);
  }, [springAnimate]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    targetRef.current = 0;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(springAnimate);
  }, [springAnimate]);

  const hue = (index / totalLines) * 360;
  const hoverColor = `hsl(${hue}, 100%, 60%)`;
  const currentColor = isHovered ? hoverColor : "#555";

  return (
    <g
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ cursor: "pointer" }}
    >
      {/* Invisible thick path for easier hover detection */}
      <path
        ref={hitPathRef}
        d={pathData}
        stroke="transparent"
        strokeWidth={40}
        fill="none"
        style={{ pointerEvents: "stroke" }}
        strokeLinecap="round"
      />

      {/* Visible string */}
      <path
        ref={pathRef}
        d={pathData}
        stroke={currentColor}
        strokeWidth={isHovered ? 2.5 : 1.5}
        fill="none"
        style={{
          transition: isHovered
            ? "stroke 0.1s ease, stroke-width 0.1s ease"
            : "stroke 3s cubic-bezier(0.25, 1, 0.5, 1), stroke-width 0.8s ease",
          pointerEvents: "none",
        }}
        strokeLinecap="round"
      />
    </g>
  );
}
