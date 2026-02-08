import { useRef, useMemo, useState, useEffect, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Baymax Eye - solid black circle, no pupil
const BaymaxEye = ({
  position,
  mouseTarget,
}: {
  position: [number, number, number];
  mouseTarget: React.MutableRefObject<{ x: number; y: number }>;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [blinkScale, setBlinkScale] = useState(1);
  const blinkTarget = useRef(1);

  // Natural blinking
  useEffect(() => {
    const blink = () => {
      blinkTarget.current = 0.04;
      setTimeout(() => {
        blinkTarget.current = 1;
      }, 120);
    };

    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 3000;
      const timeout = setTimeout(() => {
        blink();
        // Occasional double blink
        if (Math.random() > 0.75) {
          setTimeout(blink, 280);
        }
        scheduleBlink();
      }, delay);
      return timeout;
    };

    const timeout = scheduleBlink();
    return () => clearTimeout(timeout);
  }, []);

  useFrame(() => {
    if (groupRef.current) {
      // Smooth blink
      const currentY = groupRef.current.scale.y;
      groupRef.current.scale.y = THREE.MathUtils.lerp(currentY, blinkTarget.current, 0.35);

      // Eye follows mouse slightly (whole eye moves)
      const tx = mouseTarget.current.x * 0.06;
      const ty = mouseTarget.current.y * 0.04;
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        position[0] + tx,
        0.06
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        position[1] + ty,
        0.06
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh>
        <circleGeometry args={[0.32, 64]} />
        <meshBasicMaterial color="#0a0a0a" />
      </mesh>
    </group>
  );
};

// Thin line connecting the two eyes
const EyeConnector = ({
  mouseTarget,
}: {
  mouseTarget: React.MutableRefObject<{ x: number; y: number }>;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      const tx = mouseTarget.current.x * 0.06;
      const ty = mouseTarget.current.y * 0.04;
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, tx, 0.06);
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        0.0 + ty,
        0.06
      );
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -0.001]}>
      <planeGeometry args={[1.58, 0.04]} />
      <meshBasicMaterial color="#0a0a0a" />
    </mesh>
  );
};

// Mouth: horizontal line with small upturned ends (matching reference exactly)
const BaymaxMouth = () => {
  const groupRef = useRef<THREE.Group>(null);

  // The mouth shape from the reference:
  // A straight horizontal line with small upward hooks at each end
  const mouthShape = useMemo(() => {
    const shape = new THREE.Shape();

    // Left upturned end
    shape.moveTo(-0.48, 0.08);
    shape.quadraticCurveTo(-0.46, 0.0, -0.42, -0.01);

    // Straight bottom line
    shape.lineTo(0.42, -0.01);

    // Right upturned end
    shape.quadraticCurveTo(0.46, 0.0, 0.48, 0.08);

    // Top edge of right upturn
    shape.lineTo(0.44, 0.08);
    shape.quadraticCurveTo(0.42, 0.02, 0.39, 0.02);

    // Straight top line back
    shape.lineTo(-0.39, 0.02);

    // Top edge of left upturn
    shape.quadraticCurveTo(-0.42, 0.02, -0.44, 0.08);

    shape.closePath();
    return shape;
  }, []);

  return (
    <group ref={groupRef} position={[0, -0.65, 0]}>
      <mesh>
        <shapeGeometry args={[mouthShape]} />
        <meshBasicMaterial color="#2a2a2a" />
      </mesh>
    </group>
  );
};

// Blush circles - soft pink, fades in/out
const BlushCircle = ({
  position,
  delay,
}: {
  position: [number, number, number];
  delay: number;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetOpacity = useRef(0);

  useEffect(() => {
    const triggerBlush = () => {
      setTimeout(() => {
        targetOpacity.current = 0.5;
        setTimeout(() => {
          targetOpacity.current = 0;
        }, 3000);
      }, delay);
    };
    const interval = setInterval(triggerBlush, 9000 + Math.random() * 5000);
    const timeout = setTimeout(triggerBlush, 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [delay]);

  useFrame(() => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity.current, 0.03);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <circleGeometry args={[0.22, 48]} />
      <meshBasicMaterial color="#ff8a9e" transparent opacity={0} />
    </mesh>
  );
};

// Main Baymax Face
const BaymaxFace = () => {
  const groupRef = useRef<THREE.Group>(null);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouseTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseTarget.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      // Breathing
      const breathe = Math.sin(state.clock.elapsedTime * 0.7) * 0.008;
      groupRef.current.scale.set(
        baseScale + breathe,
        baseScale + breathe,
        baseScale
      );

      // Subtle float
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.03;

      // Face follows mouse very subtly
      const rotX = mouseTarget.current.y * 0.04;
      const rotY = mouseTarget.current.x * 0.06;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        rotX,
        0.025
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        rotY,
        0.025
      );
    }
  });

  // Scale to fit viewport nicely
  const baseScale = Math.min(viewport.width, viewport.height) * 0.42;

  return (
    <group ref={groupRef} scale={[baseScale, baseScale, baseScale]}>
      {/* Eyes */}
      <BaymaxEye position={[-0.79, 0, 0]} mouseTarget={mouseTarget} />
      <BaymaxEye position={[0.79, 0, 0]} mouseTarget={mouseTarget} />

      {/* Connector line */}
      <EyeConnector mouseTarget={mouseTarget} />

      {/* Mouth */}
      <BaymaxMouth />

      {/* Blush */}
      <BlushCircle position={[-1.0, -0.35, 0]} delay={0} />
      <BlushCircle position={[1.0, -0.35, 0]} delay={150} />
    </group>
  );
};

export default BaymaxFace;
