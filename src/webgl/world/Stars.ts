import type { Experience } from "@webgl";
import { abs, distance, instancedArray, mix, smoothstep, time, uniform, uv, vec2 } from "three/tsl";
import * as THREE from 'three/webgpu';

const numberOfStars = 1000;
const spread = 50

export default class Stars {
    experience: Experience;

    constructor(experience: Experience) {
        this.experience = experience;

        /* ======================
        * Uniforms
        ====================== */
        const uStarColorSmall = uniform(new THREE.Color(0xffab14))
        const uStarColorBig = uniform(new THREE.Color(0xfffdb3))
        const uScaleAmplitude = uniform(1.42);
        const uFadeStart = uniform(0.4);
        const uFadeEnd = uniform(1.0);



        /* ======================
        * Debug
        ====================== */
        if (this.experience.debug.active) {
            const debugObject = { colorSmall: '#8143ff', colorBig: '#fffdb3' }
            const debugFolder = this.experience.debug.instance!.addFolder({ title: '⭐ Stars', expanded: false })

            debugFolder.addBinding(uScaleAmplitude, 'value', { min: 0, max: 5, step: 0.01, label: 'Scale Amplitude' })
            debugFolder.addBinding(uFadeStart, 'value', { min: 0, max: 1, step: 0.01, label: 'Fade Start' })
            debugFolder.addBinding(uFadeEnd, 'value', { min: 0, max: 1, step: 0.01, label: 'Fade End' })
            debugFolder.addBinding(debugObject, 'colorSmall', { label: 'Small Star Color' })
                .on('change', (e) => uStarColorSmall.value = new THREE.Color(e.value))
            debugFolder.addBinding(debugObject, 'colorBig', { label: 'Big Star Color' })
                .on('change', (e) => uStarColorBig.value = new THREE.Color(e.value))
        }

        const material = new THREE.SpriteNodeMaterial({ depthWrite: false, blending: THREE.AdditiveBlending });
        const geometry = new THREE.PlaneGeometry(0.1, 0.1, 1, 1);
        const positions = new Float32Array(numberOfStars * 3);
        const sizes = new Float32Array(numberOfStars);

        for (let i = 0; i < numberOfStars; i++) {
            const i3 = i * 3;
            positions[i3 + 0] = (Math.random() * spread) - (spread / 2);
            positions[i3 + 1] = (Math.random() * spread) - (spread / 2);
            positions[i3 + 2] = (Math.random() * spread) - (spread / 2);

            sizes[i] = Math.random();
        }

        const positionAttribute = instancedArray(positions, 'vec3').toAttribute();
        const sizesAttribute = instancedArray(sizes, 'float').toAttribute();

        const scale = abs(sizesAttribute.mul(time).sin().mul(uScaleAmplitude).sin());
        const distanceToCenter = distance(uv(), vec2(0.5));
        const fade = smoothstep(uFadeStart, uFadeEnd, distanceToCenter.oneMinus().pow2());
        const color = mix(uStarColorSmall, uStarColorBig, scale);
        material.positionNode = positionAttribute;
        material.scaleNode = scale;
        material.colorNode = color;
        material.opacityNode = fade;


        const mesh = new THREE.Mesh(geometry, material);
        mesh.count = numberOfStars;

        this.experience.scene.add(mesh)
    }
}
