export const CandleFlameShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    
    void main() {
      vUv = uv;
      vPosition = position;
      vec3 pos = position;
      if (pos.y > 0.0) {
        pos.x += sin(uTime * 12.0 + pos.y * 3.0) * 0.08 * pos.y;
        pos.z += cos(uTime * 10.0 + pos.y * 3.0) * 0.08 * pos.y;
      }
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    
    void main() {
      float distToCenter = length(vUv - vec2(0.5, 0.2));
      float shape = smoothstep(0.5, 0.0, vUv.y) * smoothstep(0.0, 0.4, vUv.y);
      float lateralCut = smoothstep(0.4, 0.0, abs(vUv.x - 0.5));
      float intensity = shape * lateralCut;
      
      vec3 coreColor = vec3(1.0, 1.0, 1.0);
      vec3 bodyColor = vec3(1.0, 0.8, 0.1);
      vec3 edgeColor = vec3(1.0, 0.2, 0.0);
      
      vec3 color = mix(edgeColor, bodyColor, intensity * 2.0);
      color = mix(color, coreColor, smoothstep(0.12, 0.0, distToCenter) * intensity);
      
      float alpha = smoothstep(0.0, 0.15, intensity);
      gl_FragColor = vec4(color, alpha);
    }
  `
};

export const VolumetricLightShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    uniform vec3 uColor;
    uniform float uTime;
    
    void main() {
      float intensity = pow(0.6 - dot(vNormal, vec3(0, 0, 1.0)), 3.0);
      float shimmer = sin(vUv.y * 20.0 + uTime * 3.0) * 0.05 + 1.0;
      gl_FragColor = vec4(uColor, intensity * shimmer * 0.4);
    }
  `
};

export const BubbleGlowShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    uniform vec3 uColor;
    
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
      vec3 irisColor = vec3(
        sin(fresnel * 3.14 + 0.0) * 0.5 + 0.5,
        sin(fresnel * 3.14 + 1.0) * 0.5 + 0.5,
        sin(fresnel * 3.14 + 2.0) * 0.5 + 0.5
      );
      vec3 finalColor = mix(uColor, irisColor, 0.6);
      gl_FragColor = vec4(finalColor, fresnel * 0.7 + 0.1);
    }
  `
};
