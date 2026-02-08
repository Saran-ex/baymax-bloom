import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import BaymaxFace from "./BaymaxFace";

const BaymaxScene = () => {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Minimal lighting - using meshBasicMaterial so lights aren't needed much */}
        <ambientLight intensity={1} />
        <Suspense fallback={null}>
          <BaymaxFace />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default BaymaxScene;
