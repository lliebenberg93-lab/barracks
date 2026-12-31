import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// Turns the puddles into soft mirrors. The tar around them is left rough.
const shader = {
  name: 'Puddle',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    strength: { value: 0.5 }, // how bright the reflections are
    blur: { value: 0.006 },   // how soft they are
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    void main() {
      vMirror = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float strength;
    uniform float blur;
    varying vec4 vMirror;
    void main() {
      vec2 mirror = vMirror.xy / vMirror.w;
      vec3 sum = vec3(0.0);
      for (int i = -4; i <= 4; i++) {
        sum += texture2D(tDiffuse, mirror + vec2(0.0, float(i) / 4.0) * blur).rgb;
      }
      gl_FragColor = vec4(sum / 9.0 * strength, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function createPuddles(puddles: THREE.Mesh): Reflector {
  // Reflector expects an upright shape, so stand the puddles up, then lay the mirror flat
  const shape = puddles.geometry.clone().rotateX(Math.PI / 2);
  const mirror = new Reflector(shape, { textureWidth: 1024, textureHeight: 1024, shader });
  const material = mirror.material as THREE.ShaderMaterial;
  material.transparent = true;
  material.blending = THREE.AdditiveBlending;
  material.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = 0.004; // just above the road
  return mirror;
}