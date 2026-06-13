import { Suspense, Component, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import BaymaxFace from "./BaymaxFace";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("WebGL/Canvas rendering failed:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
          <p className="text-slate-400 text-sm">3D view unavailable</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const BaymaxScene = () => {
  return (
    <div className="absolute inset-0 w-full h-full">
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={1} />
          <Suspense fallback={null}>
            <BaymaxFace />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};

export default BaymaxScene;
