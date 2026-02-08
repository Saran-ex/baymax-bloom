import { useRef, useMemo, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Baymax Eye component
const BaymaxEye = ({ position, mouseTarget }: { position: [number, number, number]; mouseTarget: React.MutableRefObject<{ x: number; y: number }> }) => {
  const eyeRef = useRef<THREE.Group>(null);
  const pupilRef = useRef<THREE.Mesh>(null);
  const blinkRef = useRef<THREE.Mesh>(null);
  const [blinkScale, setBlinkScale] = useState(1);

  // Blink animation
  useEffect(() => {
    const blink = () => {
      setBlinkScale(0.05);
      setTimeout(() => setBlinkScale(1), 150);
    };
    const interval = setInterval(() => {
      blink();
      // Sometimes double blink
      if (Math.random() > 0.7) {
        setTimeout(blink, 300);
      }
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);

  useFrame(() => {
    if (pupilRef.current) {
      const targetX = mouseTarget.current.x * 0.15;
      const targetY = mouseTarget.current.y * 0.1;
      pupilRef.current.position.x = THREE.MathUtils.lerp(pupilRef.current.position.x, targetX, 0.08);
      pupilRef.current.position.y = THREE.MathUtils.lerp(pupilRef.current.position.y, targetY, 0.08);
    }
    if (eyeRef.current) {
      const currentScaleY = eyeRef.current.scale.y;
      eyeRef.current.scale.y = THREE.MathUtils.lerp(currentScaleY, blinkScale, 0.3);
    }
  });

  return (
    <group ref={eyeRef} position={position}>
      {/* Eye outer */}
      <mesh>
        <circleGeometry args={[0.38, 64]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      {/* Pupil highlight */}
      <mesh ref={pupilRef} position={[0.08, 0.08, 0.01]}>
        <circleGeometry args={[0.08, 32]} />
        <meshStandardMaterial color="#444444" />
      </mesh>
    </group>
  );
};

// Connecting line between eyes
const EyeConnector = () => {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    pts.push(new THREE.Vector3(-0.85, 0.15, 0));
    pts.push(new THREE.Vector3(0.85, 0.15, 0));
    return pts;
  }, []);

  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    return geometry;
  }, [points]);

  return (
    <mesh position={[0, 0, -0.01]}>
      <planeGeometry args={[1.7, 0.06]} />
      <meshStandardMaterial color="#1a1a1a" />
    </mesh>
  );
};

// Baymax mouth
const BaymaxMouth = () => {
  const mouthRef = useRef<THREE.Group>(null);
  const [mouthOpen, setMouthOpen] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      // Occasionally "speak" or smile
      if (Math.random() > 0.6) {
        setMouthOpen(0.3 + Math.random() * 0.3);
        setTimeout(() => setMouthOpen(0), 800 + Math.random() * 500);
      }
    }, 5000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, []);

  useFrame(() => {
    if (mouthRef.current) {
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, 1 + mouthOpen, 0.1);
    }
  });

  const mouthShape = useMemo(() => {
    const shape = new THREE.Shape();
    // Curved mouth line with upturned ends (like reference image)
    shape.moveTo(-0.55, 0.04);
    shape.quadraticCurveTo(-0.5, 0.12, -0.45, 0.04);
    shape.lineTo(0.45, 0.04);
    shape.quadraticCurveTo(0.5, 0.12, 0.55, 0.04);
    shape.lineTo(0.55, -0.02);
    shape.quadraticCurveTo(0.5, 0.06, 0.45, -0.02);
    shape.lineTo(-0.45, -0.02);
    shape.quadraticCurveTo(-0.5, 0.06, -0.55, -0.02);
    shape.closePath();
    return shape;
  }, []);

  return (
    <group ref={mouthRef} position={[0, -0.7, 0]}>
      <mesh>
        <shapeGeometry args={[mouthShape]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      {/* Main mouth line */}
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[0.9, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
};

// Blush circles
const BlushCircle = ({ position, delay }: { position: [number, number, number]; delay: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const triggerBlush = () => {
      setTimeout(() => {
        setOpacity(0.6);
        setTimeout(() => setOpacity(0), 2500);
      }, delay);
    };
    const interval = setInterval(triggerBlush, 8000 + Math.random() * 4000);
    // Initial blush after a short delay
    const timeout = setTimeout(triggerBlush, 2000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [delay]);

  useFrame(() => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      material.opacity = THREE.MathUtils.lerp(material.opacity, opacity, 0.05);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <circleGeometry args={[0.25, 32]} />
      <meshStandardMaterial
        color="#ff8fa3"
        transparent
        opacity={0}
      />
    </mesh>
  );
};

// Main Baymax Face
const BaymaxFace = () => {
  const groupRef = useRef<THREE.Group>(null);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  // Mouse tracking
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouseTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseTarget.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Breathing animation
  useFrame((state) => {
    if (groupRef.current) {
      const breathe = Math.sin(state.clock.elapsedTime * 0.8) * 0.012;
      groupRef.current.scale.set(1 + breathe, 1 + breathe, 1);

      // Subtle floating
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;

      // Very subtle rotation following mouse
      const targetRotX = mouseTarget.current.y * 0.05;
      const targetRotY = mouseTarget.current.x * 0.08;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.03);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.03);
    }
  });

  // Scale based on viewport
  const scale = Math.min(viewport.width, viewport.height) * 0.35;

  return (
    <group ref={groupRef} scale={[scale, scale, scale]}>
      {/* Baymax head shape - soft oval */}
      <mesh position={[0, 0, -0.1]}>
        <circleGeometry args={[2.2, 128]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>

      {/* Inner subtle highlight */}
      <mesh position={[0, 0.1, -0.05]}>
        <circleGeometry args={[1.8, 128]} />
        <meshStandardMaterial color="#fafafa" />
      </mesh>

      {/* Eyes */}
      <BaymaxEye position={[-0.85, 0.15, 0]} mouseTarget={mouseTarget} />
      <BaymaxEye position={[0.85, 0.15, 0]} mouseTarget={mouseTarget} />

      {/* Eye connector line */}
      <EyeConnector />

      {/* Mouth */}
      <BaymaxMouth />

      {/* Blush circles */}
      <BlushCircle position={[-1.1, -0.35, 0]} delay={0} />
      <BlushCircle position={[1.1, -0.35, 0]} delay={200} />
    </group>
  );
};

export default BaymaxFace;
