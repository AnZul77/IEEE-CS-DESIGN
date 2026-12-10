"use client";

import {
  Canvas,
  useFrame,
} from "@react-three/fiber";
import {
  Image as DreiImage,
  Text,
  useCursor,
  RoundedBox,
} from "@react-three/drei";
import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { FEATURED_CARDS, PortfolioProject } from "@/data/portfolio";
import ProjectDialog from "./ProjectDialog";

class CardMediaBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface CardProps {
  project: PortfolioProject;
  index: number;
  count: number;
  radius: number;
  setHovered: (hovered: boolean) => void;
  onSelect: (id: number) => void;
}

function Card({
  project,
  index,
  count,
  radius,
  setHovered,
  onSelect,
}: CardProps) {
  const cardGroupRef = useRef<THREE.Group>(null);
  const boxMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const imageRef = useRef<THREE.Mesh>(null);
  const [localHovered, setLocalHovered] = useState(false);

  useCursor(localHovered);

  const theta = (index / count) * Math.PI * 2;
  const x = Math.sin(theta) * radius;
  const z = Math.cos(theta) * radius;
  const rotationY = theta;

  const worldPos = useRef(new THREE.Vector3());
  const targetScaleVec = useRef(new THREE.Vector3(1, 1, 1));

  useFrame((_, delta) => {
    const group = cardGroupRef.current;
    if (!group) return;

    group.getWorldPosition(worldPos.current);
    const wz = worldPos.current.z;

    const minZ = -radius;
    const maxZ = radius;
    const normalized = THREE.MathUtils.clamp(
      (wz - minZ) / (maxZ - minZ),
      0,
      1
    );

    const targetOpacity = THREE.MathUtils.lerp(0.45, 1.0, normalized * normalized);
    const baseScale = THREE.MathUtils.lerp(0.8, 1.0, normalized);
    const targetScale = localHovered ? baseScale * 1.06 : baseScale;
    const targetY = localHovered ? 0.1 : 0;

    targetScaleVec.current.set(targetScale, targetScale, targetScale);
    group.scale.lerp(targetScaleVec.current, Math.min(1, delta * 10));
    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      targetY,
      Math.min(1, delta * 10)
    );

    if (boxMaterialRef.current) {
      boxMaterialRef.current.opacity = targetOpacity;
      boxMaterialRef.current.transparent = targetOpacity < 0.99;
    }
    if (imageRef.current) {
      const mat = imageRef.current.material as THREE.Material & {
        opacity?: number;
        transparent?: boolean;
      };
      if (mat) {
        mat.transparent = targetOpacity < 0.99;
        mat.opacity = targetOpacity;
      }
    }
  });

  const fallbackPlane = (
    <mesh position={[0, 0.1, 0.036]}>
      <planeGeometry args={[1.28, 1.48]} />
      <meshStandardMaterial color={project.colors[0]} roughness={0.4} />
    </mesh>
  );

  return (
    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
      <group
        ref={cardGroupRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          setLocalHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          setLocalHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project.id);
        }}
      >
        {/* Card Frame */}
        <RoundedBox args={[1.38, 1.82, 0.06]} radius={0.055} smoothness={4}>
          <meshStandardMaterial
            ref={boxMaterialRef}
            color="#111111"
            roughness={0.28}
            metalness={0.25}
            transparent
            opacity={0.95}
          />
        </RoundedBox>

        {/* Full-bleed Design Preview (top-cropped for UI, center for Graphics) */}
        <CardMediaBoundary fallback={fallbackPlane}>
          <Suspense fallback={fallbackPlane}>
            <DreiImage
              ref={imageRef}
              url={project.thumb}
              position={[0, 0.1, 0.036]}
              scale={[1.28, 1.48]}
              radius={0.04}
              transparent
            />
          </Suspense>
        </CardMediaBoundary>

        {/* Minimal Design Title */}
        <Text
          position={[-0.62, -0.71, 0.042]}
          color="#ffffff"
          fontSize={0.088}
          anchorX="left"
          anchorY="top"
          maxWidth={1.24}
          material-toneMapped={false}
        >
          {project.title}
        </Text>
      </group>
    </group>
  );
}

interface RigProps {
  children: ReactNode;
  isPaused: boolean;
  dragVelocityRef: React.MutableRefObject<number>;
}

function Rig({
  children,
  isPaused,
  isHovered,
  dragVelocityRef,
}: RigProps & { isHovered: boolean }) {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;

    // Apply pointer drag inertia
    if (Math.abs(dragVelocityRef.current) > 0.0001) {
      group.current.rotation.y += dragVelocityRef.current;
      dragVelocityRef.current *= 0.92;
    } else if (!isPaused) {
      const speed = isHovered ? 0.08 : 0.55;
      group.current.rotation.y += delta * speed;
    }
  });

  return <group ref={group}>{children}</group>;
}

export default function Carousel3D({
  className = "",
  active = true,
}: {
  className?: string;
  active?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  const isDraggingRef = useRef(false);
  const lastPointerXRef = useRef(0);
  const dragVelocityRef = useRef(0);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const selectedIndex = FEATURED_CARDS.findIndex(
    (item) => item.id === selectedId
  );
  const selectedItem =
    selectedIndex >= 0 ? FEATURED_CARDS[selectedIndex] : null;

  const handlePrev = () => {
    if (selectedIndex < 0) return;
    const prevIdx =
      (selectedIndex - 1 + FEATURED_CARDS.length) % FEATURED_CARDS.length;
    setSelectedId(FEATURED_CARDS[prevIdx].id);
  };

  const handleNext = () => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % FEATURED_CARDS.length;
    setSelectedId(FEATURED_CARDS[nextIdx].id);
  };

  return (
    <div
      className={`w-full h-full relative overflow-hidden ${className}`}
      onPointerDown={(e) => {
        isDraggingRef.current = true;
        lastPointerXRef.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - lastPointerXRef.current;
        lastPointerXRef.current = e.clientX;
        dragVelocityRef.current = dx * 0.005;
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
      }}
    >
      {/* 3D Scene */}
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{
          position: [0, 0, isMobile ? 13 : 9],
          fov: isMobile ? 45 : 35,
        }}
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[5, 8, 10]} intensity={1.6} />
        <pointLight position={[-8, -6, 6]} intensity={0.8} color="#F5A623" />

        <Suspense fallback={null}>
          <group
            position={[-0.05, -0.05, 0]}
            rotation={[0.08, 0, 0.42]}
            scale={isMobile ? 0.48 : isTablet ? 0.7 : 0.95}
          >
            <Rig
              isPaused={!!selectedId}
              isHovered={hovered}
              dragVelocityRef={dragVelocityRef}
            >
              {FEATURED_CARDS.map((card, i) => (
                <Card
                  key={card.id}
                  project={card}
                  index={i}
                  count={FEATURED_CARDS.length}
                  radius={2.75}
                  setHovered={setHovered}
                  onSelect={(id) => setSelectedId(id)}
                />
              ))}
            </Rig>
          </group>
        </Suspense>
      </Canvas>

      {/* Native Accessible Case Study Modal */}
      <ProjectDialog
        project={selectedItem}
        onClose={() => setSelectedId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </div>
  );
}
