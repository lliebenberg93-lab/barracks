import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// A mirror laid just above the road. It adds a blurred reflection of the scene
// on top of the tar: sharp where the road is smooth (wet), smeared where it is rough.
const shader = {
  name: 'WetRoad',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    roughnessMap: { value: null },
    strength: { value: 0.55 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vMirror = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D roughnessMap;
    uniform float strength;
    varying vec4 vMirror;
    varying vec2 vUv;
    void main() {
      vec2 mirror = vMirror.xy / vMirror.w;
      float rough = texture2D(roughnessMap, vUv).g;
      float blur = rough * 0.16;
      vec3 sum = vec3(0.0);
      float total = 0.0;
      for (int i = -8; i <= 8; i++) {
        float t = float(i) / 8.0;
        float weight = 1.0 - abs(t) * 0.8;
        vec2 offset = vec2(sin(float(i) * 2.4) * 0.12, t) * blur;
        sum += texture2D(tDiffuse, mirror + offset).rgb * weight;
        total += weight;
      }
      float wetness = mix(1.0, 0.35, smoothstep(0.05, 0.4, rough));
      gl_FragColor = vec4(sum / total * strength * wetness, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function createWetRoad(roughnessMap: THREE.Texture | null): Reflector {
  const mirror = new Reflector(new THREE.PlaneGeometry(12, 8), {
    textureWidth: 1024,
    textureHeight: 1024,
    shader,
  });
  const material = mirror.material as THREE.ShaderMaterial;
  material.uniforms.roughnessMap.value = roughnessMap;
  material.transparent = true;
  material.blending = THREE.AdditiveBlending;
  material.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2; // lay it flat
  mirror.position.y = 0.012;        // just above the road
  return mirror;
}