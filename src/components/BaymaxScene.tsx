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
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 3, 5]} intensity={0.4} />
        <pointLight position={[-3, 2, 4]} intensity={0.3} color="#ffd4e0" />
        <Suspense fallback={null}>
          <BaymaxFace />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default BaymaxScene;
